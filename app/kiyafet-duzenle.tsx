import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useClothStore } from "../store/clothStore";
import { uploadClothImage } from "../lib/upload";
import { Chip } from "../components/ui/Chip";
import { Stepper } from "../components/ui/Stepper";
import { Button } from "../components/ui/Button";
import { LoadingView } from "../components/ui/LoadingView";
import {
  CATEGORY_OPTIONS,
  COLOR_GROUP_OPTIONS,
  FABRIC_OPTIONS,
  WASH_OPTIONS,
} from "../constants/options";
import { Category, ColorGroup, FabricType, WashCondition } from "../types/cloth";

// Kıyafet düzenleme ekranı: kiyafet-ekle ile aynı form, ancak alanlar mevcut
// kıyafetin değerleriyle dolu gelir. Kaydedince clothStore.updateCloth() çağrılır.
// Dolabım ekranında karta uzun basıp "Düzenle" seçilerek açılır.
export default function KiyafetDuzenleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cloth = useClothStore((s) => s.clothes.find((c) => c.id === id));
  const updateCloth = useClothStore((s) => s.updateCloth);

  const [imageUri, setImageUri] = useState<string | null>(cloth?.imageUri ?? null);
  const [name, setName] = useState(cloth?.name ?? "");
  const [category, setCategory] = useState<Category | null>(cloth?.category ?? null);
  const [fabricType, setFabricType] = useState<FabricType | null>(cloth?.fabricType ?? null);
  const [washCondition, setWashCondition] = useState<WashCondition | null>(cloth?.washCondition ?? null);
  const [colorGroup, setColorGroup] = useState<ColorGroup | null>(cloth?.colorGroup ?? null);
  const [wearsBeforeWash, setWearsBeforeWash] = useState(cloth?.wearsBeforeWash ?? 3);
  const [saving, setSaving] = useState(false);

  // Kıyafet bulunamadıysa (silinmiş olabilir) geri dön.
  if (!cloth) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <Text className="text-gray-500">Kıyafet bulunamadı</Text>
        <View className="mt-4">
          <Button label="Geri Dön" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }
  const clothId = cloth.id;

  const canSave =
    name.trim().length > 0 && category && fabricType && washCondition && colorGroup;

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!canSave || !category || !fabricType || !washCondition || !colorGroup) return;
    setSaving(true);
    try {
      // Yeni fotoğraf seçildiyse buluta yüklenir; mevcut (uzak) fotoğraf aynen korunur.
      let remoteUri: string | null = imageUri;
      if (imageUri && !imageUri.startsWith("http")) {
        remoteUri = await uploadClothImage(imageUri);
      }
      await updateCloth(clothId, {
        name: name.trim(),
        imageUri: remoteUri,
        category,
        fabricType,
        washCondition,
        colorGroup,
        wearsBeforeWash,
      });
      router.back();
    } catch (error) {
      Alert.alert("Kıyafet güncellenemedi", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">Kıyafeti Düzenle</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="always">
        <Pressable
          onPress={pickImage}
          className="w-full h-44 rounded-2xl bg-gray-100 items-center justify-center mb-5 overflow-hidden"
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <View className="items-center">
              <Ionicons name="camera-outline" size={32} color="#9CA3AF" />
              <Text className="text-gray-400 mt-2">Fotoğraf Ekle</Text>
            </View>
          )}
        </Pressable>

        <Text className="text-sm font-medium text-gray-700 mb-2">Kıyafet Adı</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Örn. Mavi Kot Pantolon"
          placeholderTextColor="#9CA3AF"
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-5 text-gray-900"
        />

        <Text className="text-sm font-medium text-gray-700 mb-2">Kategori</Text>
        <View className="flex-row flex-wrap mb-4">
          {CATEGORY_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              selected={category === opt.value}
              onPress={() => setCategory(opt.value)}
            />
          ))}
        </View>

        <Text className="text-sm font-medium text-gray-700 mb-2">Kumaş Türü</Text>
        <View className="flex-row flex-wrap mb-4">
          {FABRIC_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              selected={fabricType === opt.value}
              onPress={() => setFabricType(opt.value)}
            />
          ))}
        </View>

        <Text className="text-sm font-medium text-gray-700 mb-2">Yıkama Sıcaklığı</Text>
        <View className="flex-row flex-wrap mb-4">
          {WASH_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              selected={washCondition === opt.value}
              onPress={() => setWashCondition(opt.value)}
            />
          ))}
        </View>

        <Text className="text-sm font-medium text-gray-700 mb-2">Renk Grubu</Text>
        <View className="flex-row flex-wrap mb-5">
          {COLOR_GROUP_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              selected={colorGroup === opt.value}
              onPress={() => setColorGroup(opt.value)}
            />
          ))}
        </View>

        <Text className="text-sm font-medium text-gray-700 mb-2">Kaç Giyimde Bir Yıkansın</Text>
        <View className="mb-6">
          <Stepper value={wearsBeforeWash} onChange={setWearsBeforeWash} />
        </View>

        <Button label="Değişiklikleri Kaydet" onPress={handleSave} disabled={!canSave} loading={saving} />
      </ScrollView>

      {saving ? <LoadingView variant="overlay" label="Kaydediliyor..." /> : null}
    </SafeAreaView>
  );
}
