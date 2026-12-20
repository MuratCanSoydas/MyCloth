import { ActivityIndicator, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

interface LoadingViewProps {
  label?: string;
  variant?: "fullscreen" | "overlay";
}

// Uygulama genelinde kullanılan tek "yükleniyor" bileşeni. İki modu var:
// - "fullscreen": tüm ekranı kaplar, arka plan opak (örn. uygulama ilk açılışında
//   veriler AsyncStorage'dan okunurken).
// - "overlay": mevcut ekranın ÜZERİNE yarı saydam bir katman olarak biner (örn.
//   giriş yapılırken veya bir kayıt işlemi sürerken); altındaki içerik hafifçe görünür.
// Her iki modda da aynı spinner + opsiyonel metin kullanılır, böylece uygulamadaki
// tüm "bekleme" anları görsel olarak tutarlı olur.
export function LoadingView({ label, variant = "fullscreen" }: LoadingViewProps) {
  const isOverlay = variant === "overlay";

  return (
    <View
      pointerEvents={isOverlay ? "auto" : undefined}
      className={
        isOverlay
          ? "absolute inset-0 items-center justify-center bg-white/80"
          : "flex-1 items-center justify-center bg-white"
      }
      style={isOverlay ? { zIndex: 50 } : undefined}
    >
      <ActivityIndicator size="large" color={COLORS.primary} />
      {label ? <Text className="text-gray-500 mt-3">{label}</Text> : null}
    </View>
  );
}
