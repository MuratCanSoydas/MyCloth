import { Pressable, Text, ActivityIndicator } from "react-native";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  disabled?: boolean;
  loading?: boolean;
}

// Uygulama genelindeki büyük aksiyon butonları ("Kıyafeti Kaydet", "Kaydet ve
// Sayaçları Güncelle" vb.) için ortak bileşen. `variant="outline"` ikincil
// aksiyonlar için (örn. "Google ile Devam Et").
export function Button({ label, onPress, variant = "primary", disabled, loading }: ButtonProps) {
  const isPrimary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`items-center justify-center rounded-xl py-3.5 ${
        isPrimary ? "bg-primary" : "bg-white border border-gray-300"
      } ${disabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? "#fff" : "#38C99E"} />
      ) : (
        <Text className={`font-semibold text-base ${isPrimary ? "text-white" : "text-gray-800"}`}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
