import { useEffect } from "react";
import { router } from "expo-router";
import { useURL } from "expo-linking";
import { supabase, handleOAuthReturnUrl } from "../lib/supabase";
import { LoadingView } from "../components/ui/LoadingView";

// OAuth (Google/Apple) dönüş ekranı. Uygulamaya dönen derin linkin
// (mycloth://auth-callback#access_token=...) içindeki oturum bilgisi
// initializeFromUrl ile işlenir, sonra ana ekrana geçilir.
export default function AuthCallbackScreen() {
  const url = useURL();

  useEffect(() => {
    (async () => {
      if (url) {
        try {
          await handleOAuthReturnUrl(url);
        } catch (error) {
          console.warn("[auth-callback] oturum kurulamadı:", error);
        }
      }
      const { data } = await supabase.auth.getSession();
      router.replace(data?.session ? "/(tabs)" : "/(auth)");
    })();
  }, [url]);

  return <LoadingView label="Giriş tamamlanıyor..." />;
}
