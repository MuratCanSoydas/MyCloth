import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOutfitStore } from "../../../store/outfitStore";
import { useClothStore } from "../../../store/clothStore";
import { useDailyWearStore } from "../../../store/dailyWearStore";
import { OutfitCard } from "../../../components/outfit/OutfitCard";
import { getOutfitLastWornMap } from "../../../lib/selectors/wearHistory";
import { formatRelativeDay } from "../../../lib/date";

const RECENT_LIMIT = 5;

// Kombinlerim listesi. Her kart, kombine ait kıyafetlerin küçük önizlemesini
// gösterir (OutfitCard, clothStore'daki tam listeden ilgili kıyafetleri filtreler).
// Üstteki "Son Giyilenler" bölümü ve kartlardaki "Son giyilme" bilgisi günlük
// giyim kayıtlarından hesaplanır: kombindeki tüm kıyafetlerin aynı gün giyildiği
// en son tarih (bkz. lib/selectors/wearHistory.ts).
export default function KombinlerScreen() {
  const outfits = useOutfitStore((s) => s.outfits);
  const clothes = useClothStore((s) => s.clothes);
  const dailyWears = useDailyWearStore((s) => s.dailyWears);

  const lastWornMap = useMemo(() => getOutfitLastWornMap(outfits, dailyWears), [outfits, dailyWears]);
  const recentOutfits = useMemo(
    () =>
      outfits
        .filter((o) => lastWornMap.has(o.id))
        .sort((a, b) => (lastWornMap.get(b.id)! > lastWornMap.get(a.id)! ? 1 : -1))
        .slice(0, RECENT_LIMIT),
    [outfits, lastWornMap]
  );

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
          <>
            {recentOutfits.length > 0 ? (
              <View className="bg-primary/5 rounded-2xl border border-primary/20 p-4 mb-5">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="time-outline" size={16} color="#38C99E" />
                  <Text className="font-semibold text-gray-900 ml-1.5">Son Giyilenler</Text>
                </View>
                {recentOutfits.map((outfit) => (
                  <View key={outfit.id} className="flex-row items-center justify-between py-1.5">
                    <Text numberOfLines={1} className="text-sm text-gray-800 flex-1 mr-3">
                      {outfit.name}
                    </Text>
                    <Text className="text-xs text-gray-500">
                      {formatRelativeDay(lastWornMap.get(outfit.id)!)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Text className="text-sm font-semibold text-gray-500 mb-3">Tüm Kombinler</Text>
            {outfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                clothes={clothes}
                lastWorn={lastWornMap.get(outfit.id) ?? null}
                onEdit={() => router.push(`/(tabs)/kombinler/olustur?id=${outfit.id}`)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
