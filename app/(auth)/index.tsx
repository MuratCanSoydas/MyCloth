import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../../components/ui/Button";
import { LoadingView } from "../../components/ui/LoadingView";

type Mode = "login" | "register";

// Gerçek Supabase e-posta/şifre girişi. "Giriş Yap" signInWithPassword,
// "Kayıt Ol" signUp çağırır. Supabase'in varsayılan ayarında kayıt sonrası
// e-posta onayı istenir; onay linkine dokunulmadan giriş yapılamaz.
// "Google/Apple ile Devam Et" butonları gerçek OAuth akışını başlatır
// (expo-web-browser ile tarayıcıda oturum açılır).
export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const signInWithProvider = useAuthStore((s) => s.signInWithProvider);

  const isRegister = mode === "register";
  const canSubmit = email.trim().length > 0 && password.trim().length > 0 && (!isRegister || name.trim().length > 0);

  async function handleProvider(provider: "google" | "apple") {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await signInWithProvider(provider);
      router.replace("/(tabs)");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Bilinmeyen hata";
      if (message !== "Giriş iptal edildi") {
        Alert.alert("Giriş başarısız", message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmit() {
    if (!canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
        // Onay kapalıysa signUp anında oturum döndürür -> doğrudan ana ekrana geç.
        // Onay açıksa register() "ONAY_GEREKLI" hatası fırlatır (aşağıda yakalanır).
        if (useAuthStore.getState().user) {
          router.replace("/(tabs)");
        } else {
          Alert.alert("Onay e-postası gönderildi", "E-postandaki onay linkine dokunduktan sonra giriş yapabilirsin.");
          setMode("login");
        }
      } else {
        await login(email.trim(), password);
        router.replace("/(tabs)");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Bilinmeyen hata";
      if (message === "ONAY_GEREKLI") {
        Alert.alert("Onay e-postası gönderildi", "E-postandaki onay linkine dokunduktan sonra giriş yapabilirsin.");
        setMode("login");
      } else if (isRegister && /already registered/i.test(message)) {
        // Bu e-postayla daha önce hesap açılmış: onay maili yerine "zaten
        // kayıtlı" bildirimi göster ve kullanıcıyı giriş moduna yönlendir.
        Alert.alert("Bu e-posta zaten kayıtlı", "Bu e-postayla bir hesap zaten var. Giriş yaparak devam edebilirsin.");
        setMode("login");
      } else {
        Alert.alert(isRegister ? "Kayıt başarısız" : "Giriş başarısız", message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ padding: 24, paddingTop: 80 }}
      keyboardShouldPersistTaps="always"
    >
      <Text className="text-3xl font-bold text-gray-900 mb-1">MyCloth</Text>
      <Text className="text-gray-500 mb-8">Dijital dolabına hoş geldin</Text>

      <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
        <Pressable
          onPress={() => setMode("login")}
          className={`flex-1 items-center py-2.5 rounded-lg ${mode === "login" ? "bg-white" : ""}`}
        >
          <Text className={mode === "login" ? "font-semibold text-gray-900" : "text-gray-500"}>Giriş Yap</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode("register")}
          className={`flex-1 items-center py-2.5 rounded-lg ${mode === "register" ? "bg-white" : ""}`}
        >
          <Text className={mode === "register" ? "font-semibold text-gray-900" : "text-gray-500"}>Kayıt Ol</Text>
        </Pressable>
      </View>

      {isRegister ? (
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ad Soyad"
          placeholderTextColor="#9CA3AF"
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-3 text-gray-900"
        />
      ) : null}

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="E-posta"
        placeholderTextColor="#9CA3AF"
        autoCapitalize="none"
        keyboardType="email-address"
        className="bg-gray-100 rounded-xl px-4 py-3.5 mb-3 text-gray-900"
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Şifre"
        placeholderTextColor="#9CA3AF"
        secureTextEntry
        className="bg-gray-100 rounded-xl px-4 py-3.5 mb-5 text-gray-900"
      />

      <Button
        label={isRegister ? "Kayıt Ol" : "Giriş Yap"}
        onPress={handleSubmit}
        disabled={!canSubmit || isSubmitting}
      />

      <View className="flex-row items-center my-6">
        <View className="flex-1 h-px bg-gray-200" />
        <Text className="mx-3 text-gray-400 text-xs">veya</Text>
        <View className="flex-1 h-px bg-gray-200" />
      </View>

      <View style={{ gap: 12 }}>
        <Button label="Google ile Devam Et" variant="outline" onPress={() => handleProvider("google")} disabled={isSubmitting} />
        <Button label="Apple ile Devam Et" variant="outline" onPress={() => handleProvider("apple")} disabled={isSubmitting} />
      </View>
    </ScrollView>
    {isSubmitting ? <LoadingView variant="overlay" label="Giriş yapılıyor..." /> : null}
    </View>
  );
}
