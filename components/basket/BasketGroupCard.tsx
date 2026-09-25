import { Image, ScrollView, Text, View } from "react-native";
import { LaundryBasketGroup } from "../../types/basket";
import { ProgressBar } from "../ui/ProgressBar";
import { Button } from "../ui/Button";
import { WASH_OPTIONS } from "../../constants/options";

interface BasketGroupCardProps {
  group: LaundryBasketGroup;
  onMarkAsWashed: () => void;
}

// Çamaşır Sepeti ekranındaki, aynı yıkama koşulu + renk grubuna sahip kıyafetlerin
// gruplandığı kart. "Bu Grubu Yıkadım" butonu, bu gruptaki tüm kıyafetlerin
// giyim sayacını sıfırlar (bkz. clothStore.resetWearCount).
export function BasketGroupCard({ group, onMarkAsWashed }: BasketGroupCardProps) {
  const washLabel = WASH_OPTIONS.find((w) => w.value === group.washCondition)?.label ?? group.washCondition;
  const count = group.clothes.length;
  const fillRatio = count / group.idealCapacity;
  const remaining = Math.max(0, group.idealCapacity - count);

  return (
    <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
      <Text className="font-semibold text-gray-900 text-base mb-1">
        {washLabel} – {group.colorGroup}
      </Text>
      <Text className="text-xs text-gray-500 mb-3">{count} parça</Text>

      <ProgressBar progress={fillRatio} />
      {remaining > 0 ? (
        <Text className="text-xs text-gray-500 mt-1 mb-3">
          İdeal doluluk için {remaining} parça daha eklenebilir
        </Text>
      ) : (
        <Text className="text-xs text-primary mt-1 mb-3">Sepet dolu, yıkamaya hazır!</Text>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        {group.clothes.map((cloth) => (
          <View key={cloth.id} className="w-14 h-14 rounded-lg bg-gray-100 mr-2 overflow-hidden">
            {cloth.imageUri ? (
              <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
            ) : null}
          </View>
        ))}
      </ScrollView>

      <Button label="Bu Grubu Yıkadım" onPress={onMarkAsWashed} />
    </View>
  );
}
