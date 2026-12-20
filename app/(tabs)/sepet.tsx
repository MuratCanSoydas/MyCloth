import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useClothStore } from "../../store/clothStore";
import { useStatsStore } from "../../store/statsStore";
import { useSettingsStore } from "../../store/settingsStore";
import { useAuthStore } from "../../store/authStore";
import { useFamilyStore } from "../../store/familyStore";
import { getDeferredClothes, getLaundryBasketGroups } from "../../lib/selectors/basketSelectors";
import { BasketGroupCard } from "../../components/basket/BasketGroupCard";
import { ScreenHeader } from "../../components/layout/ScreenHeader";
import { LoadingView } from "../../components/ui/LoadingView";
import { cancelWashRemindersForCloths } from "../../lib/notifications";

// Çamaşır Sepeti ekranı. Kalıcı bir "sepet" verisi YOK — her render'da
// `getLaundryBasketGroups` fonksiyonu, güncel kıyafet listesinden hangi
// kıyafetlerin yıkanma zamanı geldiğini hesaplayıp aynı yıkama koşulu +
// renk grubuna göre gruplar. "Bu Grubu Yıkadım" dendiğinde o gruptaki
// kıyafetlerin sayacı sıfırlanır ve otomatik olarak sepetten çıkar (çünkü
// bir sonraki hesaplamada artık limiti aşmıyor olacaklar).
//
// İki sekme vardır:
// - "Sepet": yıkanmayı bekleyen aktif kıyafetler. Bir kıyafet buradan
//   "ertelenebilir" (sepetten çıkarılır) — giyim sayacı sıfırlanmaz.
// - "Ertelenenler": sepetten çıkarılmış kıyafetler. İstenirse tekrar
//   sepete geri alınır (kaldığı sayıdan devam eder).
//
// Aile üyesiyken sepet ORTAKTIR: ailedeki herkesin yıkanmayı bekleyen
// kıyafetleri burada görünür ve her parçanın sahibi küçük profil fotoğrafı
// rozetiyle belirtilir. Dolap ise her zaman yalnızca kendi kıyafetlerini gösterir.
type BasketTab = "sepet" | "ertelenenler";

export default function SepetScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const familyClothes = useClothStore((s) => s.familyClothes);
  const resetWearCount = useClothStore((s) => s.resetWearCount);
  const setDeferred = useClothStore((s) => s.setDeferred);
  const logWash = useStatsStore((s) => s.logWash);
  const washGroupingModes = useSettingsStore((s) => s.washGroupingModes);
  const machineCapacity = useSettingsStore((s) => s.machineCapacity);
  const user = useAuthStore((s) => s.user);
  const family = useFamilyStore((s) => s.family);
  const members = useFamilyStore((s) => s.members);
  const [isWashing, setIsWashing] = useState(false);
  const [tab, setTab] = useState<BasketTab>("sepet");

  // Aile üyesiysek ortak sepette ailedeki HERKESİN kıyafetleri görünür;
  // değilse yalnızca kendi kıyafetlerimiz.
  const basketClothes = family ? familyClothes : clothes;

  // Kategorileme ayarı değiştiğinde sepetin anında yeniden gruplanması için
  // ayarlar da memo bağımlılıklarına eklenmeli (yoksa yeni kıyafet eklenene
  // kadar eski gruplama görünür kalıyordu).
  const groups = useMemo(
    () => getLaundryBasketGroups(basketClothes, washGroupingModes, machineCapacity),
    [basketClothes, washGroupingModes, machineCapacity]
  );

  // Sepetten çıkarılmış (ertelenmiş) kıyafetler — "Ertelenenler" sekmesi.
  const deferredClothes = useMemo(() => getDeferredClothes(basketClothes), [basketClothes]);

  // Kıyafet sahibi -> ad + profil fotoğrafı eşlemesi (sepet rozetleri için).
  const ownerMap = useMemo(() => {
    const map: Record<string, { name: string; avatarUrl?: string | null }> = {};
    if (user) map[user.id] = { name: user.name, avatarUrl: user.avatarUrl };
    for (const member of members) {
      map[member.id] = { name: member.name, avatarUrl: member.avatarUrl };
    }
    return map;
  }, [user, members]);

  function handleMarkAsWashed(clothIds: string[]) {
    setIsWashing(true);
    // Gerçek bir yıkama/senkronizasyon işlemi yokken bile kullanıcıya işlemin
    // "tamamlandığını" hissettirmek için kısa bir bekleme ile LoadingView gösteriliyor.
    setTimeout(() => {
      resetWearCount(clothIds);
      logWash(clothIds.length);
      // Bu kıyafetler için bekleyen yıkama hatırlatıcılarını iptal et (artık temizler).
      cancelWashRemindersForCloths(clothIds).catch(() => {});
      setIsWashing(false);
    }, 400);
  }

  // Kıyafeti sepetten çıkar (erteler). Sayaç sıfırlanmaz; "Ertelenenler"
  // sekmesinden tekrar sepete alınabilir.
  function handleDeferCloth(clothId: string) {
    setDeferred(clothId, true).catch(() => {});
  }

  function handleRestoreCloth(clothId: string) {
    setDeferred(clothId, false).catch(() => {});
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      {isWashing ? <LoadingView variant="overlay" label="Yıkandı olarak işaretleniyor..." /> : null}

      <View className="px-5 pt-3">
        <ScreenHeader
          title="Çamaşır Sepeti"
          subtitle={
            tab === "sepet"
              ? `${groups.length} grup yıkama bekliyor`
              : `${deferredClothes.length} kıyafet ertelendi`
          }
        />

        <View className="flex-row bg-gray-100 rounded-xl p-1 mb-4">
          <Pressable
            onPress={() => setTab("sepet")}
            className={`flex-1 py-2 rounded-lg items-center ${
              tab === "sepet" ? "bg-white shadow-sm" : ""
            }`}
          >
            <Text className={`text-sm font-semibold ${tab === "sepet" ? "text-primary" : "text-gray-500"}`}>
              Sepet
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("ertelenenler")}
            className={`flex-1 py-2 rounded-lg items-center ${
              tab === "ertelenenler" ? "bg-white shadow-sm" : ""
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                tab === "ertelenenler" ? "text-primary" : "text-gray-500"
              }`}
            >
              Ertelenenler
            </Text>
          </Pressable>
        </View>
      </View>

      {tab === "sepet" ? (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, paddingBottom: 100 }}>
          {groups.length === 0 ? (
            <View className="items-center justify-center py-16">
              <Ionicons name="basket-outline" size={40} color="#D1D5DB" />
              <Text className="text-gray-400 mt-3">Sepet boş, harika gidiyorsun!</Text>
            </View>
          ) : (
            groups.map((group) => (
              <BasketGroupCard
                key={group.key}
                group={group}
                ownerMap={ownerMap}
                onMarkAsWashed={() => handleMarkAsWashed(group.clothes.map((c) => c.id))}
                onDeferCloth={handleDeferCloth}
              />
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, paddingBottom: 100 }}>
          {deferredClothes.length === 0 ? (
            <View className="items-center justify-center py-16">
              <Ionicons name="time-outline" size={40} color="#D1D5DB" />
              <Text className="text-gray-400 mt-3">Ertelenen kıyafet yok</Text>
            </View>
          ) : (
            deferredClothes.map((cloth) => {
              const owner = ownerMap[cloth.userId];
              return (
                <View
                  key={cloth.id}
                  className="flex-row items-center bg-white rounded-2xl border border-gray-200 p-3 mb-3"
                >
                  <View className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden">
                    {cloth.imageUri ? (
                      <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
                    ) : null}
                  </View>
                  <View className="flex-1 ml-3">
                    <Text numberOfLines={1} className="font-semibold text-gray-900">
                      {cloth.name}
                    </Text>
                    <Text className="text-xs text-gray-500 mt-0.5">
                      {cloth.currentWearCount}/{cloth.wearsBeforeWash} giyim
                      {owner ? ` · ${owner.name}` : ""}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => handleRestoreCloth(cloth.id)}
                    className="bg-primary/10 rounded-xl px-3 py-2"
                  >
                    <Text className="text-primary text-xs font-semibold">Sepete Geri Al</Text>
                  </Pressable>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
