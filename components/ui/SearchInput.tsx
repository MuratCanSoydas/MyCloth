import { TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchInput({ value, onChangeText, placeholder = "Kıyafet ara..." }: SearchInputProps) {
  return (
    <View className="flex-row items-center bg-gray-100 rounded-xl px-3 py-2.5">
      <Ionicons name="search" size={18} color="#9CA3AF" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        className="ml-2 flex-1 text-gray-900"
      />
    </View>
  );
}
