import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useClothStore } from "../../../store/clothStore";
import { useOutfitStore } from "../../../store/outfitStore";
import { ClothGridSelect } from "../../../components/cloth/ClothGridSelect";
import { Button } from "../../../components/ui/Button";

// Kombin Oluşturma / Düzenleme ekranı. `id` query parametresi varsa (Kombinlerim
// ekranındaki düzenle ikonundan gelindiyse) mevcut kombin bilgileriyle form
// dolduruluyor, yoksa yeni kombin oluşturuluyor.
export default function KombinOlusturScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const clothes = useClothStore((s) => s.clothes);
  const outfits = useOutfitStore((s) => s.outfits);
  const addOutfit = useOutfitStore((s) => s.addOutfit);
  const updateOutfit = useOutfitStore((s) => s.updateOutfit);

  const existingOutfit = useMemo(() => outfits.find((o) => o.id === id), [outfits, id]);

  const [name, setName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Düzenlenen kombin değiştiğinde formu onun verisiyle doldur. Effect yerine
  // "render sırasında state ayarlama" deseni kullanılır (React önerisi) —
  // böylece setState-in-effect lint hatası da oluşmaz.
  const [prevOutfitId, setPrevOutfitId] = useState<string | undefined>(undefined);
  if (existingOutfit && existingOutfit.id !== prevOutfitId) {
    setPrevOutfitId(existingOutfit.id);
    setName(existingOutfit.name);
    setSelectedIds(existingOutfit.clothIds);
  }

  const selectedClothes = useMemo(
    () => clothes.filter((c) => selectedIds.includes(c.id)),
    [clothes, selectedIds]
  );

  function toggleCloth(clothId: string) {
    setSelectedIds((prev) =>
      prev.includes(clothId) ? prev.filter((id) => id !== clothId) : [...prev, clothId]
    );
  }

  const canSave = name.trim().length > 0 && selectedIds.length > 0;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    if (existingOutfit) {
      await updateOutfit(existingOutfit.id, { name: name.trim(), clothIds: selectedIds });
    } else {
      await addOutfit({ name: name.trim(), clothIds: selectedIds });
    }
    setSaving(false);
    router.back();
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">
          {existingOutfit ? "Kombini Düzenle" : "Yeni Kombin"}
        </Text>
        <Pressable onPress={handleSave} disabled={!canSave || saving}>
          <Text className={`font-semibold ${canSave ? "text-primary" : "text-gray-300"}`}>Kaydet</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="always">
        {selectedClothes.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
            {selectedClothes.map((cloth) => (
              <View key={cloth.id} className="w-16 h-16 rounded-xl bg-gray-100 mr-2 overflow-hidden relative">
                {cloth.imageUri ? (
                  <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
                ) : null}
                <Pressable
                  onPress={() => toggleCloth(cloth.id)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-error items-center justify-center"
                >
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        ) : null}

        <Text className="text-sm font-medium text-gray-700 mb-2">Kombin Adı</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Örn. Ofis Kombini"
          placeholderTextColor="#9CA3AF"
          className="bg-gray-100 rounded-xl px-4 py-3.5 mb-6 text-gray-900"
        />

        <Text className="text-base font-semibold text-gray-900 mb-3">Dolabından Seç</Text>
        <ClothGridSelect clothes={clothes} selectedIds={selectedIds} onToggle={toggleCloth} />
      </ScrollView>

      <View className="p-4 border-t border-gray-100">
        <Button label="Kaydet" onPress={handleSave} disabled={!canSave} loading={saving} />
      </View>
    </SafeAreaView>
  );
}
