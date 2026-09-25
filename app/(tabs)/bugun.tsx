import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useClothStore } from "../../store/clothStore";
import { useOutfitStore } from "../../store/outfitStore";
import { useDailyWearStore } from "../../store/dailyWearStore";
import { WeeklyCalendarStrip } from "../../components/layout/WeeklyCalendarStrip";
import { ClothGridSelect } from "../../components/cloth/ClothGridSelect";
import { Button } from "../../components/ui/Button";
import { ScreenHeader } from "../../components/layout/ScreenHeader";

type Segment = "clothes" | "outfits";

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

// "Bugün Ne Giydim" ekranı: kullanıcı ya tek tek kıyafet seçer ya da kayıtlı bir
// kombin seçer. "Kaydet ve Sayaçları Güncelle" dendiğinde iki şey olur:
// 1) dailyWearStore'a o günün kaydı eklenir (recordDailyWear).
// 2) Seçilen kıyafetlerin giyim sayacı clothStore.incrementWearCount ile +1 artırılır.
// Sayaç, wearsBeforeWash limitine ulaşınca kıyafet otomatik olarak Sepet ekranında görünür
// (bu, basketSelectors.ts içindeki hesaplama sayesinde ekstra bir işlem gerektirmez).
export default function BugunScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const incrementWearCount = useClothStore((s) => s.incrementWearCount);
  const outfits = useOutfitStore((s) => s.outfits);
  const recordDailyWear = useDailyWearStore((s) => s.recordDailyWear);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [segment, setSegment] = useState<Segment>("clothes");
  const [selectedClothIds, setSelectedClothIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const selectedClothes = useMemo(
    () => clothes.filter((c) => selectedClothIds.includes(c.id)),
    [clothes, selectedClothIds]
  );

  function toggleCloth(clothId: string) {
    setSelectedClothIds((prev) =>
      prev.includes(clothId) ? prev.filter((id) => id !== clothId) : [...prev, clothId]
    );
  }

  function selectOutfit(outfitClothIds: string[]) {
    setSelectedClothIds(outfitClothIds);
  }

  async function handleSave() {
    if (selectedClothIds.length === 0) return;
    setSaving(true);
    await recordDailyWear(dateKey(selectedDate), selectedClothIds);
    await incrementWearCount(selectedClothIds);
    setSaving(false);
    setSelectedClothIds([]);
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 160 }}>
        <ScreenHeader title="Bugün Ne Giydim" />
        <WeeklyCalendarStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />

        <View className="flex-row bg-gray-100 rounded-xl p-1 mb-5">
          <Pressable
            onPress={() => setSegment("clothes")}
            className={`flex-1 items-center py-2.5 rounded-lg ${segment === "clothes" ? "bg-white" : ""}`}
          >
            <Text className={segment === "clothes" ? "font-semibold text-gray-900" : "text-gray-500"}>
              Kıyafetler
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSegment("outfits")}
            className={`flex-1 items-center py-2.5 rounded-lg ${segment === "outfits" ? "bg-white" : ""}`}
          >
            <Text className={segment === "outfits" ? "font-semibold text-gray-900" : "text-gray-500"}>
              Kombinler
            </Text>
          </Pressable>
        </View>

        {segment === "clothes" ? (
          <ClothGridSelect clothes={clothes} selectedIds={selectedClothIds} onToggle={toggleCloth} />
        ) : (
          <View>
            {outfits.length === 0 ? (
              <Text className="text-gray-400 text-center py-10">Henüz kaydedilmiş kombin yok</Text>
            ) : (
              outfits.map((outfit) => (
                <Pressable
                  key={outfit.id}
                  onPress={() => selectOutfit(outfit.clothIds)}
                  className="bg-gray-50 rounded-xl p-4 mb-3 border border-gray-200"
                >
                  <Text className="font-semibold text-gray-900">{outfit.name}</Text>
                  <Text className="text-xs text-gray-500 mt-1">{outfit.clothIds.length} kıyafet</Text>
                </Pressable>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-semibold text-gray-900">
            Bugünkü Kombinim ({selectedClothes.length})
          </Text>
          {selectedClothes.length > 0 ? (
            <Pressable onPress={() => setSelectedClothIds([])}>
              <Text className="text-error text-sm">Temizle</Text>
            </Pressable>
          ) : null}
        </View>
        <Button
          label={`Kaydet ve Sayaçları Güncelle (${selectedClothes.length} kıyafet)`}
          onPress={handleSave}
          disabled={selectedClothes.length === 0}
          loading={saving}
        />
      </View>
    </SafeAreaView>
  );
}
