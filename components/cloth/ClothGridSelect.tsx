import { View } from "react-native";
import { Cloth } from "../../types/cloth";
import { ClothCard } from "./ClothCard";

interface ClothGridSelectProps {
  clothes: Cloth[];
  selectedIds: string[];
  onToggle: (clothId: string) => void;
}

// Bugün Ne Giydim ve Kombin Oluşturma ekranlarında ortak kullanılan çoklu seçim grid'i.
// Aynı `ClothCard` bileşenini "selected" moduyla kullanır, böylece Dolabım ekranıyla
// görsel tutarlılık korunur.
export function ClothGridSelect({ clothes, selectedIds, onToggle }: ClothGridSelectProps) {
  return (
    <View className="flex-row flex-wrap justify-between">
      {clothes.map((cloth) => (
        <ClothCard
          key={cloth.id}
          cloth={cloth}
          selected={selectedIds.includes(cloth.id)}
          onPress={() => onToggle(cloth.id)}
        />
      ))}
    </View>
  );
}
