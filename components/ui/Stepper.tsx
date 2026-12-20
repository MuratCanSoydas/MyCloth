import { Pressable, Text, View } from "react-native";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

// Kıyafet Ekle ekranındaki "Kaç Giyimde Bir Yıkansın" alanı için +/- butonlu sayaç.
// Üst sınır 100 güne kadar çıkabilir (kullanıcı isteği).
export function Stepper({ value, onChange, min = 1, max = 100 }: StepperProps) {
  return (
    <View className="flex-row items-center justify-between bg-gray-100 rounded-xl px-4 py-3">
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        className="w-10 h-10 rounded-full bg-white items-center justify-center"
      >
        <Text className="text-xl font-bold text-primary">-</Text>
      </Pressable>
      <Text className="text-lg font-semibold text-gray-900">{value} giyim</Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        className="w-10 h-10 rounded-full bg-white items-center justify-center"
      >
        <Text className="text-xl font-bold text-primary">+</Text>
      </Pressable>
    </View>
  );
}
