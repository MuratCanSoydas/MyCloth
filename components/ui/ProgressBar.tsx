import { View } from "react-native";

interface ProgressBarProps {
  progress: number;
  color?: string;
}

// 0-1 arası bir oran alır ("X/Y giyim" veya sepet doluluk yüzdesi için kullanılır).
export function ProgressBar({ progress, color = "#38C99E" }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
      <View style={{ width: `${clamped * 100}%`, backgroundColor: color }} className="h-full rounded-full" />
    </View>
  );
}
