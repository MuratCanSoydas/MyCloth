import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useClothStore } from "../../store/clothStore";
import { useAuthStore } from "../../store/authStore";
import { useDailyWearStore } from "../../store/dailyWearStore";
import { SearchInput } from "../../components/ui/SearchInput";
import { CategoryFilterChips } from "../../components/cloth/CategoryFilterChips";
import { ClothCard } from "../../components/cloth/ClothCard";
import { getTotalClothesWaitingForWash } from "../../lib/selectors/basketSelectors";
import { getLastWornByCloth } from "../../lib/selectors/wearHistory";
import { cancelWashRemindersForCloths } from "../../lib/notifications";
import { todayKey } from "../../lib/date";
import { Category, Cloth } from "../../types/cloth";

// "Dolabım" = uygulamanın ana ekranı. Burada kullanıcı tüm kıyafetlerini görür,
// arayabilir, kategoriye göre filtreleyebilir ve + butonuyla yeni kıyafet ekleyebilir.
// Üstteki iki kart, günlük özet bilgisi verir: bugün kaç kıyafet giyildi ve
// kaç kıyafet yıkanmayı bekliyor (bu ikinci sayı basketSelectors'dan geliyor).
// "Seç" moduna geçince kıyafetler tek tek seçilip toplu olarak "Sepete At"
// (doğrudan çamaşır sepetine) ya da "Temizlendi" (giyim sayacını sıfırla) yapılabilir.
export default function DolabimScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const removeCloth = useClothStore((s) => s.removeCloth);
  const user = useAuthStore((s) => s.user);
  const dailyWears = useDailyWearStore((s) => s.dailyWears);
  const sendToBasket = useClothStore((s) => s.sendToBasket);
  const markClean = useClothStore((s) => s.markClean);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "Tümü">("Tümü");
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const lastWornMap = useMemo(() => getLastWornByCloth(dailyWears), [dailyWears]);

  function exitSelectMode() {
    setSelectMode(false);
    setSelectedIds([]);
  }

  function toggleSelected(clothId: string) {
    setSelectedIds((prev) =>
      prev.includes(clothId) ? prev.filter((id) => id !== clothId) : [...prev, clothId]
    );
  }

  async function handleSendToBasket() {
    if (selectedIds.length === 0 || busy) return;
    setBusy(true);
    try {
      await sendToBasket(selectedIds);
      exitSelectMode();
    } catch {
      Alert.alert("İşlem başarısız", "Kıyafetler sepete atılamadı. Tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  function handleMarkClean() {
    if (selectedIds.length === 0 || busy) return;
    const ids = selectedIds;
    Alert.alert(
      "Temizlendi olarak işaretle",
      `${ids.length} kıyafetin giyim sayacı sıfırlansın mı?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sıfırla",
          onPress: async () => {
            setBusy(true);
            try {
              await markClean(ids);
              // Artık temiz oldukları için bekleyen yıkama hatırlatıcılarını iptal et.
              cancelWashRemindersForCloths(ids).catch(() => {});
              exitSelectMode();
            } catch {
              Alert.alert("İşlem başarısız", "Sayaçlar sıfırlanamadı. Tekrar deneyin.");
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  }

  // Karta uzun basınca düzenleme/silme menüsü göster. Kıyafet, kombinlerden ve
  // giyim geçmişinden de kaldırılır (store'daki removeCloth bunu yönetir).
  function handleClothActions(cloth: Cloth) {
    Alert.alert(cloth.name, "Ne yapmak istersin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Düzenle", onPress: () => router.push(`/kiyafet-duzenle?id=${cloth.id}`) },
      {
        text: "Sil",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Kıyafeti Sil",
            `"${cloth.name}" dolabından silinsin mi? Bu işlem geri alınamaz.`,
            [
              { text: "Vazgeç", style: "cancel" },
              {
                text: "Sil",
                style: "destructive",
                onPress: () => {
                  removeCloth(cloth.id).catch(() => {
                    Alert.alert("Silinemedi", "Kıyafet silinirken bir hata oluştu. Tekrar deneyin.");
                  });
                },
              },
            ]
          );
        },
      },
    ]);
  }

  const todayWearCount = useMemo(() => {
    const today = dailyWears.find((d) => d.date === todayKey());
    return today?.clothIds.length ?? 0;
  }, [dailyWears]);

  const waitingForWashCount = useMemo(() => getTotalClothesWaitingForWash(clothes), [clothes]);

  const filteredClothes = useMemo(() => {
    return clothes.filter((c) => {
      const matchesCategory = category === "Tümü" || c.category === category;
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [clothes, category, search]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: selectMode ? 140 : 100 }}>
        <Text className="text-2xl font-bold text-gray-900 mb-4">
          Merhaba, {user?.name ?? "Kullanıcı"}
        </Text>

        <View className="flex-row mb-5" style={{ gap: 12 }}>
          <View className="flex-1 bg-primary/10 rounded-2xl p-4">
            <Text className="text-2xl font-bold text-primary">{todayWearCount}</Text>
            <Text className="text-xs text-gray-600 mt-1">Bugün Giyilen</Text>
          </View>
          <View className="flex-1 bg-warning/10 rounded-2xl p-4">
            <Text className="text-2xl font-bold text-warning">{waitingForWashCount}</Text>
            <Text className="text-xs text-gray-600 mt-1">Yıkama Bekliyor</Text>
          </View>
        </View>

        <View className="mb-3">
          <SearchInput value={search} onChangeText={setSearch} />
        </View>

        <CategoryFilterChips selected={category} onSelect={setCategory} />

        {clothes.length > 0 ? (
          <View className="flex-row items-center justify-between mt-1 mb-1">
            <Text className="text-xs text-gray-500">
              {selectMode ? `${selectedIds.length} kıyafet seçildi` : `${filteredClothes.length} kıyafet`}
            </Text>
            <View className="flex-row" style={{ gap: 8 }}>
              {selectMode ? (
                <Pressable
                  onPress={() =>
                    setSelectedIds(
                      selectedIds.length === filteredClothes.length ? [] : filteredClothes.map((c) => c.id)
                    )
                  }
                  hitSlop={6}
                  className="px-3 py-1.5 rounded-lg bg-gray-100"
                >
                  <Text className="text-xs font-medium text-gray-700">
                    {selectedIds.length === filteredClothes.length ? "Seçimi Kaldır" : "Tümünü Seç"}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
                hitSlop={6}
                className={`px-3 py-1.5 rounded-lg ${selectMode ? "bg-gray-900" : "bg-primary/10"}`}
              >
                <Text className={`text-xs font-semibold ${selectMode ? "text-white" : "text-primary"}`}>
                  {selectMode ? "İptal" : "Seç"}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {filteredClothes.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Ionicons name="shirt-outline" size={40} color="#D1D5DB" />
            <Text className="text-gray-400 mt-3">Henüz kıyafet eklemedin</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between mt-2">
            {filteredClothes.map((cloth) => (
              <ClothCard
                key={cloth.id}
                cloth={cloth}
                selected={selectMode && selectedIds.includes(cloth.id)}
                onPress={selectMode ? () => toggleSelected(cloth.id) : undefined}
                onLongPress={selectMode ? undefined : () => handleClothActions(cloth)}
                lastWorn={lastWornMap.get(cloth.id) ?? null}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {selectMode ? (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 flex-row" style={{ gap: 10 }}>
          <Pressable
            onPress={handleSendToBasket}
            disabled={selectedIds.length === 0 || busy}
            style={{ opacity: selectedIds.length === 0 || busy ? 0.5 : 1 }}
            className="flex-1 flex-row items-center justify-center rounded-xl py-3.5 bg-warning"
          >
            <Ionicons name="basket-outline" size={18} color="#fff" />
            <Text className="text-white font-semibold ml-1.5">Sepete At</Text>
          </Pressable>
          <Pressable
            onPress={handleMarkClean}
            disabled={selectedIds.length === 0 || busy}
            style={{ opacity: selectedIds.length === 0 || busy ? 0.5 : 1 }}
            className="flex-1 flex-row items-center justify-center rounded-xl py-3.5 bg-primary"
          >
            <Ionicons name="sparkles-outline" size={18} color="#fff" />
            <Text className="text-white font-semibold ml-1.5">Temizlendi</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={() => router.push("/kiyafet-ekle")}
          className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg"
        >
          <Ionicons name="add" size={28} color="#fff" />
        </Pressable>
      )}
    </SafeAreaView>
  );
}
