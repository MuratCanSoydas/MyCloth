import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { LaundryBasketGroup } from "../../types/basket";
import { ProgressBar } from "../ui/ProgressBar";
import { Button } from "../ui/Button";

interface BasketGroupCardProps {
  group: LaundryBasketGroup;
  ownerMap?: Record<string, { name: string; avatarUrl?: string | null }>;
  onMarkAsWashed: () => void;
  onDeferCloth?: (clothId: string) => void;
}

// Çamaşır Sepeti ekranındaki, aynı gruba (renk / kumaş / sıcaklık — kullanıcı
// ayarına göre) sahip kıyafetlerin gruplandığı kart. "Bu Grubu Yıkadım" butonu,
// bu gruptaki tüm kıyafetlerin giyim sayacını sıfırlar (bkz. clothStore.resetWearCount).
// Aile üyelerinin kıyafetleri de sepette göründüğünde, her parçanın sahibi
// küçük profil fotoğrafı rozetiyle (ownerMap) belirtilir.
// Her parçanın sol üstündeki "×" butonu, o kıyafeti sepetten çıkarır (erteler);
// sayaç sıfırlanmaz, "Ertelenenler" sekmesinden geri alınabilir.
export function BasketGroupCard({ group, ownerMap, onMarkAsWashed, onDeferCloth }: BasketGroupCardProps) {
  const count = group.clothes.length;
  const fillRatio = count / group.idealCapacity;
  const remaining = Math.max(0, group.idealCapacity - count);

  return (
    <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
      <Text className="font-semibold text-gray-900 text-base mb-1">
        {group.label}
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
        {group.clothes.map((cloth) => {
          const owner = ownerMap?.[cloth.userId];
          return (
            <View key={cloth.id} className="w-14 h-14 rounded-lg bg-gray-100 mr-2 overflow-hidden">
              {cloth.imageUri ? (
                <Image source={{ uri: cloth.imageUri }} className="w-full h-full" resizeMode="cover" />
              ) : null}
              {onDeferCloth ? (
                <Pressable
                  onPress={() => onDeferCloth(cloth.id)}
                  hitSlop={6}
                  className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-gray-900/70 items-center justify-center"
                >
                  <Text className="text-white text-[11px] font-bold leading-4">×</Text>
                </Pressable>
              ) : null}
              {owner ? (
                <View className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white bg-primary overflow-hidden">
                  {owner.avatarUrl ? (
                    <Image source={{ uri: owner.avatarUrl }} className="w-full h-full" resizeMode="cover" />
                  ) : (
                    <Text className="text-white text-[9px] font-bold text-center leading-5">
                      {owner.name.trim().charAt(0).toUpperCase() || "?"}
                    </Text>
                  )}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      <Button label="Bu Grubu Yıkadım" onPress={onMarkAsWashed} />
    </View>
  );
}
