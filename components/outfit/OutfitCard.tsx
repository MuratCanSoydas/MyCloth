import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Outfit } from "../../types/outfit";
import { Cloth } from "../../types/cloth";

interface OutfitCardProps {
  outfit: Outfit;
  clothes: Cloth[];
  onEdit: () => void;
}

// Kombinlerim ekranındaki her bir kayıtlı kombin kartı. `clothes`, bu kombine ait
// kıyafetlerin küçük görsel önizlemelerini göstermek için dışarıdan (clothStore'dan
// filtrelenerek) veriliyor.
export function OutfitCard({ outfit, clothes, onEdit }: OutfitCardProps) {
  const outfitClothes = clothes.filter((c) => outfit.clothIds.includes(c.id));
  const date = new Date(outfit.createdAt).toLocaleDateString("tr-TR");

  return (
    <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <View>
          <Text className="font-semibold text-gray-900 text-base">{outfit.name}</Text>
          <Text className="text-xs text-gray-500">
            {date} · {outfitClothes.length} kıyafet
          </Text>
        </View>
        <Pressable onPress={onEdit} className="p-2">
          <Ionicons name="create-outline" size={20} color="#38C99E" />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {outfitClothes.map((cloth) => (
          <View key={cloth.id} className="w-14 h-14 rounded-lg bg-gray-100 mr-2 overflow-hidden">
            {cloth.imageUri ? (
              <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
