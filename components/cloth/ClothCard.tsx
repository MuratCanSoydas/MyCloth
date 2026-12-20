import { Image, Pressable, Text, View } from "react-native";
import { Cloth } from "../../types/cloth";
import { ProgressBar } from "../ui/ProgressBar";
import { Badge } from "../ui/Badge";
import { formatRelativeDay } from "../../lib/date";

interface ClothCardProps {
  cloth: Cloth;
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  dimmed?: boolean;
  // En son giyildiği tarih ("yyyy-MM-dd"). null = hiç giyilmedi;
  // undefined = bilgi gösterilmez.
  lastWorn?: string | null;
}

// Dolabım ekranındaki grid'de her bir kıyafeti temsil eden kart.
// `selected` prop'u, Bugün / Kombin Oluşturma ekranlarındaki çoklu seçim modunda kullanılır.
// `dimmed` prop'u, Bugün ekranında seçili tarihte zaten giyilmiş olan kıyafetleri
// soluk göstermek için kullanılır (bkz. app/(tabs)/bugun.tsx).
// `onLongPress` prop'u, Dolabım ekranında karta uzun basınca silme menüsü açar.
// `lastWorn` verilirse kartın altında "Son giyilme" bilgisi gösterilir.
export function ClothCard({ cloth, onPress, onLongPress, selected, dimmed, lastWorn }: ClothCardProps) {
  const isDueForWash = cloth.currentWearCount >= cloth.wearsBeforeWash;
  const progress = cloth.wearsBeforeWash > 0 ? cloth.currentWearCount / cloth.wearsBeforeWash : 0;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={dimmed ? { opacity: 0.45 } : undefined}
      className={`w-[47%] mb-4 rounded-2xl overflow-hidden bg-white border ${
        selected ? "border-primary border-2" : "border-gray-200"
      }`}
    >
      <View className="w-full h-32 bg-gray-100">
        {cloth.imageUri ? (
          <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
        ) : null}
        {isDueForWash ? <Badge label="Yıkamalı" /> : null}
        {selected ? (
          <View className="absolute top-2 left-2 w-6 h-6 rounded-full bg-primary items-center justify-center">
            <Text className="text-white text-xs font-bold">✓</Text>
          </View>
        ) : null}
      </View>
      <View className="p-2.5">
        <Text numberOfLines={1} className="font-semibold text-gray-900">
          {cloth.name}
        </Text>
        <Text className="text-xs text-gray-500 mb-1.5">{cloth.category}</Text>
        <ProgressBar progress={progress} color={isDueForWash ? "#F87171" : "#38C99E"} />
        <Text className="text-xs text-gray-500 mt-1">
          {cloth.currentWearCount}/{cloth.wearsBeforeWash} giyim
        </Text>
        {lastWorn !== undefined ? (
          <Text numberOfLines={1} className="text-[11px] text-gray-400 mt-0.5">
            {lastWorn ? `Son giyilme: ${formatRelativeDay(lastWorn)}` : "Henüz giyilmedi"}
          </Text>
        ) : null}
        {dimmed ? <Text className="text-[11px] text-primary mt-1">Bu tarihte giyildi</Text> : null}
      </View>
    </Pressable>
  );
}
