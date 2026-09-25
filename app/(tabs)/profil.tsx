import { useMemo } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../../store/authStore";
import { useClothStore } from "../../store/clothStore";
import { useSettingsStore } from "../../store/settingsStore";
import { Avatar } from "../../components/ui/Avatar";

// Profil ekranı. İstatistikler (bu ay yıkama sayısı, en çok giyilen kıyafet)
// clothStore'daki mevcut veriden anlık hesaplanıyor — ayrı bir istatistik
// tablosu tutmuyoruz. "Tahmini tasarruf" şimdilik basit bir varsayıma dayanıyor
// (yıkama başına ortalama maliyet); ileride gerçek verilerle iyileştirilebilir.
export default function ProfilScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const clothes = useClothStore((s) => s.clothes);
  const { pushNotificationsEnabled, washReminderEnabled, togglePushNotifications, toggleWashReminder } =
    useSettingsStore();

  const mostWornCloth = useMemo(() => {
    if (clothes.length === 0) return null;
    return clothes.reduce((max, c) => (c.currentWearCount > max.currentWearCount ? c : max), clothes[0]);
  }, [clothes]);

  const memberSince = user?.memberSince ? new Date(user.memberSince).toLocaleDateString("tr-TR") : "-";

  function handleLogout() {
    logout();
    router.replace("/(auth)");
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <LinearGradient colors={["#38C99E", "#2AA98A"]} style={{ padding: 24, paddingTop: 32 }}>
          <Avatar name={user?.name ?? "?"} />
          <Text className="text-white text-lg font-bold mt-3">{user?.name}</Text>
          <Text className="text-white/80 text-sm">{user?.email}</Text>
          <Text className="text-white/70 text-xs mt-1">Üyelik: {memberSince}</Text>
        </LinearGradient>

        <View className="px-5 -mt-6">
          <View className="bg-white rounded-2xl shadow border border-gray-100 flex-row p-4" style={{ gap: 12 }}>
            <View className="flex-1 items-center">
              <Text className="text-xl font-bold text-gray-900">{clothes.length}</Text>
              <Text className="text-xs text-gray-500 text-center mt-1">Toplam Kıyafet</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-xl font-bold text-gray-900" numberOfLines={1}>
                {mostWornCloth ? mostWornCloth.name : "-"}
              </Text>
              <Text className="text-xs text-gray-500 text-center mt-1">En Çok Giyilen</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-xl font-bold text-gray-900">
                {clothes.reduce((sum, c) => sum + c.currentWearCount, 0)}
              </Text>
              <Text className="text-xs text-gray-500 text-center mt-1">Toplam Giyim</Text>
            </View>
          </View>
        </View>

        <View className="px-5 mt-6">
          <Text className="text-sm font-semibold text-gray-500 mb-3">BİLDİRİMLER</Text>
          <View className="bg-white rounded-2xl border border-gray-100">
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-100">
              <Text className="text-gray-800">Push Bildirimleri</Text>
              <Switch value={pushNotificationsEnabled} onValueChange={togglePushNotifications} trackColor={{ true: "#38C99E" }} />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3.5">
              <Text className="text-gray-800">Yıkama Hatırlatıcısı</Text>
              <Switch value={washReminderEnabled} onValueChange={toggleWashReminder} trackColor={{ true: "#38C99E" }} />
            </View>
          </View>
        </View>

        <View className="px-5 mt-6">
          <Text className="text-sm font-semibold text-gray-500 mb-3">HESAP</Text>
          <View className="bg-white rounded-2xl border border-gray-100">
            <Pressable className="px-4 py-3.5 border-b border-gray-100">
              <Text className="text-gray-800">Profili Düzenle</Text>
            </Pressable>
            <Pressable className="px-4 py-3.5">
              <Text className="text-gray-800">Gizlilik Politikası</Text>
            </Pressable>
          </View>
        </View>

        <View className="px-5 mt-6">
          <Pressable onPress={handleLogout} className="items-center py-3.5 rounded-xl border border-error">
            <Text className="text-error font-semibold">Çıkış Yap</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
