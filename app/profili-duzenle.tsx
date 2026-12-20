import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { LoadingView } from "../components/ui/LoadingView";
import { Avatar } from "../components/ui/Avatar";
import { deleteAvatarImage, uploadAvatarImage } from "../lib/upload";

// Profil düzenleme ekranı: ad/e-posta güncelleme, profil fotoğrafı yükleme/
// kaldırma, şifre değiştirme ve hesap silme. Hepsi Supabase Auth üzerinden gerçekleşir.
export default function ProfiliDuzenleScreen() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const canSave = name.trim().length > 0 && email.trim().length > 0;
  const canChangePassword =
    newPassword.length >= 6 && newPassword === confirmPassword;

  async function handlePickAvatar() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled || result.assets.length === 0) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatarImage(result.assets[0].uri);
      await updateProfile({ avatarUrl: url });
      setAvatarUrl(url);
    } catch (error) {
      Alert.alert("Fotoğraf yüklenemedi", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    if (!user) return;
    setUploadingAvatar(true);
    try {
      // Storage'daki avatar dosyasını sil ve profili fotoğrafsız hale getir.
      await deleteAvatarImage(user.id);
      await updateProfile({ avatarUrl: null });
      setAvatarUrl(null);
    } catch (error) {
      Alert.alert("Fotoğraf kaldırılamadı", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user || deletingAccount) return;
    // İki aşamalı onay: hesap silme geri alınamaz.
    Alert.alert(
      "Hesabı Sil",
      "Hesabın, kıyafetlerin, kombinlerin ve tüm verilerin kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam etmek istiyor musun?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Evet, Sil",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Son onay",
              "Bu işlem geri alınamaz. Hesabını gerçekten silmek istiyor musun?",
              [
                { text: "Vazgeç", style: "cancel" },
                {
                  text: "Hesabımı Sil",
                  style: "destructive",
                  onPress: async () => {
                    setDeletingAccount(true);
                    try {
                      await deleteAccount();
                      router.replace("/(auth)");
                    } catch (error) {
                      Alert.alert(
                        "Hesap silinemedi",
                        error instanceof Error ? error.message : "Bilinmeyen hata"
                      );
                      setDeletingAccount(false);
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }

  async function handleSave() {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      router.back();
    } catch (error) {
      Alert.alert("Profil güncellenemedi", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    if (!canChangePassword || changingPassword) return;
    setChangingPassword(true);
    try {
      await changePassword(newPassword);
      Alert.alert("Şifre değiştirildi", "Yeni şifrenle giriş yapabilirsin.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      Alert.alert("Şifre değiştirilemedi", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">Profili Düzenle</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="always">
        <View className="items-center mb-6">
          <Pressable onPress={handlePickAvatar} disabled={uploadingAvatar}>
            <Avatar name={user?.name ?? "?"} size={88} imageUri={avatarUrl} />
            <View className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1.5 border-2 border-white">
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </Pressable>
          <Text className="text-xs text-gray-400 mt-2">
            {uploadingAvatar ? "Yükleniyor..." : "Fotoğraf eklemek için dokun"}
          </Text>
          {avatarUrl ? (
            <Pressable onPress={handleRemoveAvatar} disabled={uploadingAvatar} className="mt-2">
              <Text className="text-xs font-medium text-error">Fotoğrafı Kaldır</Text>
            </Pressable>
          ) : null}
        </View>

        <Text className="text-sm font-medium text-gray-700 mb-2">Ad Soyad</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ad Soyad"
          placeholderTextColor="#9CA3AF"
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-5 text-gray-900"
        />

        <Text className="text-sm font-medium text-gray-700 mb-2">E-posta</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="E-posta"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          keyboardType="email-address"
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-6 text-gray-900"
        />

        <Button label="Kaydet" onPress={handleSave} disabled={!canSave} loading={saving} />

        <View className="h-px bg-gray-100 my-6" />

        <Text className="text-sm font-medium text-gray-700 mb-2">Yeni Şifre</Text>
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="En az 6 karakter"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-3 text-gray-900"
        />
        <Text className="text-sm font-medium text-gray-700 mb-2">Şifre (Tekrar)</Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Yeni şifreni tekrar yaz"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-5 text-gray-900"
        />
        <Button
          label="Şifreyi Değiştir"
          variant="outline"
          onPress={handleChangePassword}
          disabled={!canChangePassword}
          loading={changingPassword}
        />

        <View className="h-px bg-gray-100 my-6" />

        <Pressable
          onPress={handleDeleteAccount}
          disabled={deletingAccount}
          className="flex-row items-center justify-center py-3.5 rounded-xl border border-error/40 bg-error/10"
        >
          <Ionicons name="trash-outline" size={18} color="#F87171" />
          <Text className="text-error font-semibold ml-2">
            {deletingAccount ? "Siliniyor..." : "Hesabı Sil"}
          </Text>
        </Pressable>
        <Text className="text-xs text-gray-400 text-center mt-2">
          Hesabını ve tüm verilerini kalıcı olarak siler.
        </Text>
      </ScrollView>

      {saving || uploadingAvatar || deletingAccount ? (
        <LoadingView variant="overlay" label="Kaydediliyor..." />
      ) : null}
    </SafeAreaView>
  );
}
