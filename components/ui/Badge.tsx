import { Text, View } from "react-native";

interface BadgeProps {
  label: string;
  tone?: "warning" | "error";
}

// Kıyafet kartlarındaki "Yıkamalı" rozeti gibi küçük uyarı etiketleri için.
export function Badge({ label, tone = "warning" }: BadgeProps) {
  const bg = tone === "error" ? "bg-error" : "bg-warning";
  return (
    <View className={`absolute top-2 right-2 px-2 py-1 rounded-full ${bg}`}>
      <Text className="text-white text-xs font-semibold">{label}</Text>
    </View>
  );
}
