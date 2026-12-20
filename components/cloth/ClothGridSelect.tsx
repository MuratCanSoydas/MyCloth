import { View } from "react-native";
import { Cloth } from "../../types/cloth";
import { ClothCard } from "./ClothCard";

interface ClothGridSelectProps {
  clothes: Cloth[];
  selectedIds: string[];
  onToggle: (clothId: string) => void;
  dimmedIds?: string[];
  lastWornMap?: Map<string, string>;
}

// Bugün Ne Giydim ve Kombin Oluşturma ekranlarında ortak kullanılan çoklu seçim grid'i.
// Aynı `ClothCard` bileşenini "selected" moduyla kullanır, böylece Dolabım ekranıyla
// görsel tutarlılık korunur. `dimmedIds`, seçili tarihte zaten giyilmiş kıyafetleri
// soluk göstermek için kullanılır (Bugün ekranı).
export function ClothGridSelect({ clothes, selectedIds, onToggle, dimmedIds = [], lastWornMap }: ClothGridSelectProps) {
  return (
    <View className="flex-row flex-wrap justify-between">
      {clothes.map((cloth) => (
        <ClothCard
          key={cloth.id}
          cloth={cloth}
          selected={selectedIds.includes(cloth.id)}
          dimmed={dimmedIds.includes(cloth.id)}
          onPress={() => onToggle(cloth.id)}
          lastWorn={lastWornMap ? (lastWornMap.get(cloth.id) ?? null) : undefined}
        />
      ))}
    </View>
  );
}
