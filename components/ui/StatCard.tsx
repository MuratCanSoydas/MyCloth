import { Text, View } from "react-native";

interface StatCardProps {
  emoji: string;
  value: string;
  unit: string;
  label: string;
}

// Profil ekranındaki 3'lü istatistik kartı (bu ay yıkama, en çok giyilen, tahmini tasarruf).
export function StatCard({ emoji, value, unit, label }: StatCardProps) {
  return (
    <View className="flex-1 bg-white rounded-2xl border border-gray-100 items-center py-4 px-2">
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text numberOfLines={1} className="text-base font-bold text-gray-900 mt-1.5">
        {value}
      </Text>
      <Text className="text-xs text-gray-400 mt-0.5">{unit}</Text>
      <Text className="text-[11px] text-gray-400 text-center mt-1">{label}</Text>
    </View>
  );
}
