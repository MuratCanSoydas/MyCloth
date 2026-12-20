import "../global.css";
import { useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LoadingView } from "../components/ui/LoadingView";
import { useAuthStore } from "../store/authStore";
import { useClothStore } from "../store/clothStore";
import { useOutfitStore } from "../store/outfitStore";
import { useDailyWearStore } from "../store/dailyWearStore";
import { useFamilyStore } from "../store/familyStore";
import { syncNotificationSettings } from "../lib/notifications";

// Bildirime dokunulduğunda ilgili ekrana yönlendirir: yıkama hatırlatıcısı
// Sepet'e, günlük hatırlatıcı Bugün sekmesine götürür.
function navigateFromNotification(response: Notifications.NotificationResponse) {
  const kind = response.notification.request.content.data?.kind;
  if (kind === "wash") {
    router.push("/(tabs)/sepet");
  } else if (kind === "daily") {
    router.push("/(tabs)/bugun");
  }
}

// Uygulama açılışında AsyncStorage'daki veriler henüz store'lara yüklenmemiş olabilir.
// Bu yüzden tüm store'ların `load()` fonksiyonları ve authStore'un persist
// rehydration'ı bitene kadar paylaşılan LoadingView bileşenini gösteriyoruz;
// aksi halde ekranlar boş dizilerle (henüz veri gelmeden) render olup kullanıcı
// "dolabım boş" gibi yanlış bir an görebilir ya da giriş yapmışken bile
// yanlışlıkla giriş ekranına yönlendirilebilir.
export default function RootLayout() {
  const [isDataReady, setIsDataReady] = useState(false);
  const isAuthHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    async function hydrate() {
      // Önce oturumu yükle (AsyncStorage'dan). Veri kaynakları kullanıcı kimliğini
      // `supabase.auth.getUser()` ile aldığı için, oturum hazır olmadan load() çağrılırsa
      // boş dizi döner ve ekranlar boş kalır (yarış koşulu). Bu yüzden sıralı:
      // önce auth, sonra veriler.
      await useAuthStore.getState().init();
      const user = useAuthStore.getState().user;
      if (user) {
        await Promise.all([
          useClothStore.getState().load(),
          useOutfitStore.getState().load(),
          useDailyWearStore.getState().load(),
          useFamilyStore.getState().load(),
        ]);
      }
      setIsDataReady(true);
      // Bildirim ayarlarını senkronize et (günlük hatırlatıcıyı planla/iptal et).
      // Açılışı geciktirmemek için beklenmez.
      syncNotificationSettings().catch(() => {});

      // Uygulama bir bildirime dokunularak açıldıysa (soğuk başlangıç) ilgili ekrana git.
      const lastResponse = await Notifications.getLastNotificationResponseAsync();
      if (lastResponse) {
        navigateFromNotification(lastResponse);
      }
    }
    hydrate();

    // Uygulama açıkken/arka plandayken bir bildirime dokunulursa ilgili ekrana git.
    const subscription = Notifications.addNotificationResponseReceivedListener(navigateFromNotification);
    return () => subscription.remove();
  }, []);

  if (!isDataReady || !isAuthHydrated) {
    return <LoadingView label="MyCloth yükleniyor..." />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
