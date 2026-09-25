import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useClothStore } from "../../store/clothStore";
import { getLaundryBasketGroups } from "../../lib/selectors/basketSelectors";
import { BasketGroupCard } from "../../components/basket/BasketGroupCard";
import { ScreenHeader } from "../../components/layout/ScreenHeader";

// Çamaşır Sepeti ekranı. Kalıcı bir "sepet" verisi YOK — her render'da
// `getLaundryBasketGroups` fonksiyonu, güncel kıyafet listesinden hangi
// kıyafetlerin yıkanma zamanı geldiğini hesaplayıp aynı yıkama koşulu +
// renk grubuna göre gruplar. "Bu Grubu Yıkadım" dendiğinde o gruptaki
// kıyafetlerin sayacı sıfırlanır ve otomatik olarak sepetten çıkar (çünkü
// bir sonraki hesaplamada artık limiti aşmıyor olacaklar).
export default function SepetScreen() {
  const clothes = useClothStore((s) => s.clothes);
  const resetWearCount = useClothStore((s) => s.resetWearCount);

  const groups = useMemo(() => getLaundryBasketGroups(clothes), [clothes]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <ScreenHeader title="Çamaşır Sepeti" subtitle={`${groups.length} grup yıkama bekliyor`} />

        {groups.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Ionicons name="basket-outline" size={40} color="#D1D5DB" />
            <Text className="text-gray-400 mt-3">Sepet boş, harika gidiyorsun!</Text>
          </View>
        ) : (
          groups.map((group) => (
            <BasketGroupCard
              key={group.key}
              group={group}
              onMarkAsWashed={() => resetWearCount(group.clothes.map((c) => c.id))}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
