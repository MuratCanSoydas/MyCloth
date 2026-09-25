import { Redirect } from "expo-router";
import { useAuthStore } from "../store/authStore";

// Uygulamanın ilk açıldığı yer burası. Kullanıcı giriş yapmışsa (mock) doğrudan
// sekmeli ana ekrana, yapmamışsa giriş/kayıt ekranına yönlendiriyoruz.
export default function Index() {
  const user = useAuthStore((state) => state.user);

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)" />;
}
