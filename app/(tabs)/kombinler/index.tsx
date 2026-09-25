import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOutfitStore } from "../../../store/outfitStore";
import { useClothStore } from "../../../store/clothStore";
import { OutfitCard } from "../../../components/outfit/OutfitCard";

// Kombinlerim listesi. Her kart, kombine ait kıyafetlerin küçük önizlemesini
// gösterir (OutfitCard, clothStore'daki tam listeden ilgili kıyafetleri filtreler).
export default function KombinlerScreen() {
  const outfits = useOutfitStore((s) => s.outfits);
  const clothes = useClothStore((s) => s.clothes);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900">Kombinlerim</Text>
          <Pressable
            onPress={() => router.push("/(tabs)/kombinler/olustur")}
            className="flex-row items-center bg-primary px-3 py-2 rounded-lg"
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text className="text-white font-medium ml-1">Yeni</Text>
          </Pressable>
        </View>

        {outfits.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Ionicons name="albums-outline" size={40} color="#D1D5DB" />
            <Text className="text-gray-400 mt-3">Henüz kombin oluşturmadın</Text>
          </View>
        ) : (
          outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              clothes={clothes}
              onEdit={() => router.push(`/(tabs)/kombinler/olustur?id=${outfit.id}`)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
