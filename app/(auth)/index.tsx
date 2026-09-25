import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../../components/ui/Button";

type Mode = "login" | "register";

// Gerçek Google/Apple OAuth veya Supabase Auth henüz kurulmadı. Bu ekranda
// "Giriş Yap" veya "Kayıt Ol" dendiğinde girilen isim/email ile sahte (mock) bir
// kullanıcı oluşturulup authStore'a yazılıyor; ileride bu fonksiyonlar gerçek
// auth çağrılarıyla değiştirilecek.
export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useAuthStore((s) => s.login);

  const isRegister = mode === "register";
  const canSubmit = email.trim().length > 0 && password.trim().length > 0 && (!isRegister || name.trim().length > 0);

  function handleSubmit() {
    if (!canSubmit) return;
    login(name.trim() || email.split("@")[0], email.trim());
    router.replace("/(tabs)");
  }

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24, paddingTop: 80 }}>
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
        disabled={!canSubmit}
      />

      <View className="flex-row items-center my-6">
        <View className="flex-1 h-px bg-gray-200" />
        <Text className="mx-3 text-gray-400 text-xs">veya</Text>
        <View className="flex-1 h-px bg-gray-200" />
      </View>

      <View style={{ gap: 12 }}>
        <Button label="Google ile Devam Et" variant="outline" onPress={handleSubmit} />
        <Button label="Apple ile Devam Et" variant="outline" onPress={handleSubmit} />
      </View>
    </ScrollView>
  );
}
