import { Pressable, Text } from "react-native";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

// Kıyafet Ekle ekranındaki kategori/kumaş/yıkama/renk grubu seçimlerinde kullanılan
// tek tip, yeniden kullanılabilir "seçilebilir etiket" bileşeni.
export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-2 rounded-full border mr-2 mb-2 ${
        selected ? "bg-primary border-primary" : "bg-white border-gray-300"
      }`}
    >
      <Text className={selected ? "text-white font-medium" : "text-gray-700"}>{label}</Text>
    </Pressable>
  );
}
