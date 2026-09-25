import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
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
import { Category } from "../../types/cloth";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

// "Dolabım" = uygulamanın ana ekranı. Burada kullanıcı tüm kıyafetlerini görür,
// arayabilir, kategoriye göre filtreleyebilir ve + butonuyla yeni kıyafet ekleyebilir.
// Üstteki iki kart, günlük özet bilgisi verir: bugün kaç kıyafet giyildi ve
// kaç kıyafet yıkanmayı bekliyor (bu ikinci sayı basketSelectors'dan geliyor).
export default function DolabimScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const user = useAuthStore((s) => s.user);
  const dailyWears = useDailyWearStore((s) => s.dailyWears);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "Tümü">("Tümü");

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
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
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

        {filteredClothes.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Ionicons name="shirt-outline" size={40} color="#D1D5DB" />
            <Text className="text-gray-400 mt-3">Henüz kıyafet eklemedin</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between mt-2">
            {filteredClothes.map((cloth) => (
              <ClothCard key={cloth.id} cloth={cloth} />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push("/kiyafet-ekle")}
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}
