import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { useAuthStore } from "../../store/authStore";
import { useClothStore } from "../../store/clothStore";
import { useDailyWearStore } from "../../store/dailyWearStore";
import { useOutfitStore } from "../../store/outfitStore";
import { useStatsStore } from "../../store/statsStore";
import { useFamilyStore } from "../../store/familyStore";
import { Avatar } from "../../components/ui/Avatar";
import { StatCard } from "../../components/ui/StatCard";

// Profil ekranı, Figma tasarımındaki "isim + istatistikler" bölümüne yakın
// tasarlandı: yeşil kart içinde ortalanmış avatar/isim/üyelik rozeti, altında
// 3'lü istatistik kartı. İstatistikler kalıcı veriden anlık hesaplanıyor:
// - "Bu ay yıkama" -> statsStore'daki yıkama geçmişinden
// - "En çok giyilen" -> dailyWearStore'daki günlük giyim kayıtlarından
// - "En çok kullanılan kombin" -> outfitStore + dailyWearStore eşleştirmesinden
// Bildirim ve yıkama ayarları artık ayrı "Ayarlar" ekranında (app/ayarlar.tsx).
export default function ProfilScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const clothes = useClothStore((s) => s.clothes);
  const dailyWears = useDailyWearStore((s) => s.dailyWears);
  const outfits = useOutfitStore((s) => s.outfits);
  const washEvents = useStatsStore((s) => s.washEvents);
  const family = useFamilyStore((s) => s.family);
  const members = useFamilyStore((s) => s.members);

  const mostWorn = useMemo(() => {
    const wearCountByClothId = new Map<string, number>();
    for (const dailyWear of dailyWears) {
      for (const clothId of dailyWear.clothIds) {
        wearCountByClothId.set(clothId, (wearCountByClothId.get(clothId) ?? 0) + 1);
      }
    }
    let bestClothId: string | null = null;
    let bestCount = 0;
    for (const [clothId, count] of wearCountByClothId) {
      if (count > bestCount) {
        bestClothId = clothId;
        bestCount = count;
      }
    }
    const cloth = clothes.find((c) => c.id === bestClothId);
    return cloth ? { name: cloth.name, days: bestCount } : null;
  }, [clothes, dailyWears]);

  // En çok kullanılan kombin: bir kombin, o günkü kayıtta tüm kıyafetleri
  // birlikte giyildiyse "kullanılmış" sayılır; en çok eşleşen kombin seçilir.
  const mostUsedOutfit = useMemo(() => {
    let best: { name: string; count: number } | null = null;
    for (const outfit of outfits) {
      const count = dailyWears.filter((d) =>
        outfit.clothIds.every((id) => d.clothIds.includes(id))
      ).length;
      if (count > 0 && (!best || count > best.count)) {
        best = { name: outfit.name, count };
      }
    }
    return best;
  }, [outfits, dailyWears]);

  const washesThisMonth = useMemo(() => {
    const now = new Date();
    return washEvents.filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [washEvents]);

  const memberSinceLabel = user?.memberSince
    ? (() => {
        const label = format(new Date(user.memberSince), "MMMM yyyy", { locale: tr });
        return label.charAt(0).toUpperCase() + label.slice(1);
      })()
    : "-";

  function handleLogout() {
    logout();
    router.replace("/(auth)");
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <LinearGradient
          colors={["#38C99E33", "#38C99E14"]}
          style={{ borderRadius: 24, paddingVertical: 28, paddingHorizontal: 20, alignItems: "center" }}
        >
          <Avatar name={user?.name ?? "?"} size={72} imageUri={user?.avatarUrl} />
          <Text className="text-gray-900 text-lg font-bold mt-3">{user?.name}</Text>
          <Text className="text-gray-500 text-sm mt-0.5">{user?.email}</Text>
          <View className="flex-row items-center bg-white rounded-full px-3 py-1.5 mt-3">
            <Ionicons name="star" size={12} color="#38C99E" />
            <Text className="text-xs font-medium text-gray-700 ml-1.5">Üye {memberSinceLabel}</Text>
          </View>
        </LinearGradient>

        <View className="flex-row mt-4" style={{ gap: 10 }}>
          <StatCard emoji="🧺" value={String(washesThisMonth)} unit="kez" label="Bu ay yıkama" />
          <StatCard
            emoji="👖"
            value={mostWorn ? mostWorn.name : "-"}
            unit={mostWorn ? `${mostWorn.days} gün` : ""}
            label="En çok giyilen"
          />
          <StatCard
            emoji="👕"
            value={mostUsedOutfit ? mostUsedOutfit.name : "-"}
            unit={mostUsedOutfit ? `${mostUsedOutfit.count} kez` : ""}
            label="En çok kullanılan kombin"
          />
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">AİLEM</Text>
          {family ? (
            <Pressable
              onPress={() => router.push("/aile")}
              className="bg-white rounded-2xl border border-gray-100 px-4 py-3.5"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <View className="w-9 h-9 rounded-xl bg-primary/10 items-center justify-center">
                    <Ionicons name="home" size={18} color="#38C99E" />
                  </View>
                  <View className="ml-3">
                    <Text className="text-gray-900 font-medium">{family.name}</Text>
                    <Text className="text-xs text-gray-400 mt-0.5">{members.length} üye</Text>
                  </View>
                </View>
                <View className="flex-row items-center">
                  <View className="flex-row -space-x-2">
                    {members.slice(0, 3).map((member) => (
                      <View key={member.id} className="border-2 border-white rounded-full">
                        <Avatar name={member.name} size={26} imageUri={member.avatarUrl} />
                      </View>
                    ))}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#D1D5DB" className="ml-2" />
                </View>
              </View>
            </Pressable>
          ) : (
            <View className="flex-row" style={{ gap: 10 }}>
              <Pressable
                onPress={() => router.push("/aile")}
                className="flex-1 bg-primary/10 rounded-2xl py-3.5 items-center"
              >
                <Ionicons name="home-outline" size={20} color="#38C99E" />
                <Text className="text-primary font-semibold mt-1">Aile Kur</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/aile")}
                className="flex-1 bg-gray-100 rounded-2xl py-3.5 items-center"
              >
                <Ionicons name="people-outline" size={20} color="#374151" />
                <Text className="text-gray-800 font-semibold mt-1">Aileye Katıl</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">AYARLAR</Text>
          <View className="bg-white rounded-2xl border border-gray-100">
            <Pressable
              onPress={() => router.push("/ayarlar")}
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-100"
            >
              <View className="flex-row items-center">
                <Ionicons name="settings-outline" size={18} color="#374151" />
                <Text className="text-gray-800 ml-3">Ayarlar</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>
            <Pressable
              onPress={() => router.push("/profili-duzenle")}
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-100"
            >
              <View className="flex-row items-center">
                <Ionicons name="create-outline" size={18} color="#374151" />
                <Text className="text-gray-800 ml-3">Profili Düzenle</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>
            <Pressable
              onPress={() => router.push("/gizlilik-politikasi")}
              className="flex-row items-center justify-between px-4 py-3.5"
            >
              <View className="flex-row items-center">
                <Ionicons name="person-outline" size={18} color="#374151" />
                <Text className="text-gray-800 ml-3">Gizlilik Politikası</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          className="flex-row items-center justify-center py-3.5 rounded-xl border border-error/40 bg-error/10 mt-6"
        >
          <Ionicons name="log-out-outline" size={18} color="#F87171" />
          <Text className="text-error font-semibold ml-2">Çıkış Yap</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
