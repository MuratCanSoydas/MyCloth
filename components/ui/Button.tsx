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
// Basınca görsel geri bildirim verilir: Android'de ripple (dalga) efekti,
// iOS'ta hafif karartma + küçülme. Böylece dokunuşun algılandığı anlaşılır.
export function Button({ label, onPress, variant = "primary", disabled, loading }: ButtonProps) {
  const isPrimary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      hitSlop={6}
      android_ripple={{ color: isPrimary ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.08)" }}
      style={({ pressed }) => [
        {
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
      className={`w-full items-center justify-center rounded-xl py-3.5 ${
        isPrimary ? "bg-primary" : "bg-white border border-gray-300"
      }`}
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
