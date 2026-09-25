import { Text, View } from "react-native";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  return (
    <View className="mb-4">
      <Text className="text-2xl font-bold text-gray-900">{title}</Text>
      {subtitle ? <Text className="text-gray-500 mt-0.5">{subtitle}</Text> : null}
    </View>
  );
}
