import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useClothStore } from "../../store/clothStore";
import { useOutfitStore } from "../../store/outfitStore";
import { useDailyWearStore } from "../../store/dailyWearStore";
import { WeeklyCalendarStrip } from "../../components/layout/WeeklyCalendarStrip";
import { ClothGridSelect } from "../../components/cloth/ClothGridSelect";
import { Button } from "../../components/ui/Button";
import { ScreenHeader } from "../../components/layout/ScreenHeader";
import { scheduleWashReminder } from "../../lib/notifications";
import { formatRelativeDay, toDateKey as dateKey } from "../../lib/date";
import { getLastWornByCloth, getOutfitLastWornMap } from "../../lib/selectors/wearHistory";

type Segment = "clothes" | "outfits";

// "Bugün Ne Giydim" ekranı: kullanıcı ya tek tek kıyafet seçer ya da kayıtlı bir
// kombin seçer. "Kaydet ve Sayaçları Güncelle" dendiğinde iki şey olur:
// 1) dailyWearStore'a o günün kaydı eklenir (recordDailyWear).
// 2) Seçilen kıyafetlerin giyim sayacı clothStore.incrementWearCount ile +1 artırılır.
// Sayaç, wearsBeforeWash limitine ulaşınca kıyafet otomatik olarak Sepet ekranında görünür
// (bu, basketSelectors.ts içindeki hesaplama sayesinde ekstra bir işlem gerektirmez).
export default function BugunScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const incrementWearCount = useClothStore((s) => s.incrementWearCount);
  const decrementWearCount = useClothStore((s) => s.decrementWearCount);
  const outfits = useOutfitStore((s) => s.outfits);
  const dailyWears = useDailyWearStore((s) => s.dailyWears);
  const recordDailyWear = useDailyWearStore((s) => s.recordDailyWear);
  const undoDailyWear = useDailyWearStore((s) => s.undoDailyWear);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [segment, setSegment] = useState<Segment>("clothes");
  const [selectedClothIds, setSelectedClothIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [undoing, setUndoing] = useState(false);

  const markedDateKeys = useMemo(() => new Set(dailyWears.map((d) => d.date)), [dailyWears]);
  const lastWornMap = useMemo(() => getLastWornByCloth(dailyWears), [dailyWears]);
  const outfitLastWorn = useMemo(() => getOutfitLastWornMap(outfits, dailyWears), [outfits, dailyWears]);

  const selectedClothes = useMemo(
    () => clothes.filter((c) => selectedClothIds.includes(c.id)),
    [clothes, selectedClothIds]
  );

  // Seçili tarihte daha önce kaydedilmiş (zaten giyildiği işaretlenmiş) kıyafetlerin
  // id'leri — bunlar grid'de soluk gösterilir (bkz. ClothCard "dimmed" prop'u).
  const alreadyWornIds = useMemo(() => {
    const record = dailyWears.find((d) => d.date === dateKey(selectedDate));
    return record?.clothIds ?? [];
  }, [dailyWears, selectedDate]);

  function toggleCloth(clothId: string) {
    // Aynı gün zaten giyildiği kaydedilmiş kıyafet tekrar seçilemez.
    if (alreadyWornIds.includes(clothId)) return;
    setSelectedClothIds((prev) =>
      prev.includes(clothId) ? prev.filter((id) => id !== clothId) : [...prev, clothId]
    );
  }

  function selectOutfit(outfitClothIds: string[]) {
    // Kombin seçerken de o gün zaten giyilmiş kıyafetler seçime dahil edilmez.
    setSelectedClothIds(outfitClothIds.filter((id) => !alreadyWornIds.includes(id)));
  }

  async function handleSave() {
    if (selectedClothIds.length === 0) return;
    setSaving(true);
    // Limit aşımını tespit edebilmek için sayaç artırılmadan önceki değerleri sakla.
    const countsBefore = new Map(
      clothes.filter((c) => selectedClothIds.includes(c.id)).map((c) => [c.id, c.currentWearCount])
    );
    await recordDailyWear(dateKey(selectedDate), selectedClothIds);
    await incrementWearCount(selectedClothIds);
    // Bu kayıtla birlikte yıkama limitine yeni ulaşan kıyafetler için hatırlatıcı planla.
    const reachedLimit = useClothStore
      .getState()
      .clothes.filter(
        (c) =>
          selectedClothIds.includes(c.id) &&
          c.currentWearCount >= c.wearsBeforeWash &&
          (countsBefore.get(c.id) ?? 0) < c.wearsBeforeWash
      );
    if (reachedLimit.length > 0) {
      scheduleWashReminder(
        reachedLimit.map((c) => c.name),
        reachedLimit.map((c) => c.id)
      ).catch(() => {});
    }
    setSaving(false);
    setSelectedClothIds([]);
  }

  async function handleUndo(clothId: string) {
    if (undoing) return;
    setUndoing(true);
    try {
      await undoDailyWear(dateKey(selectedDate), [clothId]);
      await decrementWearCount([clothId]);
    } catch (error) {
      console.warn("[bugun] geri alma hatası:", error instanceof Error ? error.message : error);
    } finally {
      setUndoing(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 160 }}>
        <ScreenHeader title="Bugün Ne Giydim" />
        <WeeklyCalendarStrip
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          markedDateKeys={markedDateKeys}
        />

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

        {alreadyWornIds.length > 0 ? (
          <View className="bg-gray-50 rounded-xl border border-gray-200 p-3 mb-4">
            <Text className="text-xs font-semibold text-gray-500 mb-2">
              Bu tarihte giyildiği kaydedilenler (yanlış eklediysen geri al):
            </Text>
            <View style={{ gap: 6 }}>
              {alreadyWornIds.map((clothId) => {
                const cloth = clothes.find((c) => c.id === clothId);
                return (
                  <View key={clothId} className="flex-row items-center justify-between">
                    <Text className="text-sm text-gray-700 flex-1">{cloth?.name ?? "Kıyafet"}</Text>
                    <Pressable
                      onPress={() => handleUndo(clothId)}
                      disabled={undoing}
                      hitSlop={8}
                      className="flex-row items-center bg-white rounded-full px-3 py-1.5 border border-gray-200"
                    >
                      <Ionicons name="arrow-undo" size={13} color="#F87171" />
                      <Text className="text-xs font-medium text-error ml-1">Geri Al</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {segment === "clothes" ? (
          <ClothGridSelect
            clothes={clothes}
            selectedIds={selectedClothIds}
            onToggle={toggleCloth}
            dimmedIds={alreadyWornIds}
            lastWornMap={lastWornMap}
          />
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
                  <Text className="text-xs text-gray-500 mt-1">
                    {outfit.clothIds.length} kıyafet ·{" "}
                    {outfitLastWorn.get(outfit.id)
                      ? `Son giyilme: ${formatRelativeDay(outfitLastWorn.get(outfit.id)!)}`
                      : "Henüz giyilmedi"}
                  </Text>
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
