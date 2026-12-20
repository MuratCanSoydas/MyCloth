import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useClothStore } from "../store/clothStore";
import { uploadClothImage } from "../lib/upload";
import { Chip } from "../components/ui/Chip";
import { Stepper } from "../components/ui/Stepper";
import { Button } from "../components/ui/Button";
import {
  CATEGORY_OPTIONS,
  COLOR_GROUP_OPTIONS,
  FABRIC_OPTIONS,
  WASH_OPTIONS,
} from "../constants/options";
import { Category, ColorGroup, FabricType, WashCondition } from "../types/cloth";

// Yeni kıyafet ekleme formu. Her seçim, `constants/options.ts` içindeki tek
// kaynaktan (chip listeleri) geliyor; kaydedince clothStore.addCloth() çağrılır,
// bu da hem AsyncStorage'a (kalıcı) hem bellekteki listeye yazar.
export default function KiyafetEkleScreen() {
  const addCloth = useClothStore((s) => s.addCloth);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [fabricType, setFabricType] = useState<FabricType | null>(null);
  const [washCondition, setWashCondition] = useState<WashCondition | null>(null);
  const [colorGroup, setColorGroup] = useState<ColorGroup | null>(null);
  const [wearsBeforeWash, setWearsBeforeWash] = useState(3);
  const [saving, setSaving] = useState(false);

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
      // Fotoğraf seçildiyse önce Supabase Storage'a yüklenir; kayıt, buluttaki
      // genel URL ile oluşturulur (böylece foto uygulama yeniden kuruls bile kaybolmaz).
      let remoteUri: string | null = null;
      if (imageUri && !imageUri.startsWith("http")) {
        remoteUri = await uploadClothImage(imageUri);
      }
      await addCloth({
        name: name.trim(),
        imageUri: remoteUri ?? imageUri,
        category,
        fabricType,
        washCondition,
        colorGroup,
        wearsBeforeWash,
      });
      router.back();
    } catch (error) {
      Alert.alert("Kıyafet kaydedilemedi", error instanceof Error ? error.message : "Bilinmeyen hata");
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
        <Text className="font-semibold text-gray-900">Kıyafet Ekle</Text>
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

        <Button label="Kıyafeti Kaydet" onPress={handleSave} disabled={!canSave} loading={saving} />
      </ScrollView>
    </SafeAreaView>
  );
}
