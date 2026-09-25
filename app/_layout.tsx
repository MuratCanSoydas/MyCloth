import "../global.css";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS } from "../constants/colors";
import { useClothStore } from "../store/clothStore";
import { useOutfitStore } from "../store/outfitStore";
import { useDailyWearStore } from "../store/dailyWearStore";

// Uygulama açılışında AsyncStorage'daki veriler henüz store'lara yüklenmemiş olabilir.
// Bu yüzden tüm store'ların `load()` fonksiyonları bitene kadar basit bir yüklenme
// ekranı gösteriyoruz; aksi halde ekranlar boş dizilerle (henüz veri gelmeden) render olup
// kullanıcı "dolabım boş" gibi yanlış bir an görebilir.
export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function hydrate() {
      await Promise.all([
        useClothStore.getState().load(),
        useOutfitStore.getState().load(),
        useDailyWearStore.getState().load(),
      ]);
      setIsReady(true);
    }
    hydrate();
  }, []);

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
