import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../store/authStore";
import { useFamilyStore } from "../store/familyStore";
import { useClothStore } from "../store/clothStore";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { LoadingView } from "../components/ui/LoadingView";

type Mode = "create" | "join";

// Aile (hane) yönetim ekranı: aile kurma, koda katılma, üyeleri görme ve
// aileden ayrılma. Aile üyeleri ortak çamaşır sepetini paylaşır; herkesin
// kıyafetleri sepette görünür ama dolapta yalnızca kendi kıyafetlerin yer alır.
export default function AileScreen() {
  const user = useAuthStore((s) => s.user);
  const { family, members, createFamily, joinFamily, leaveFamily } = useFamilyStore();
  const loadFamilyClothes = useClothStore((s) => s.loadFamilyClothes);

  const [mode, setMode] = useState<Mode>("create");
  const [familyName, setFamilyName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreateFamily() {
    const name = familyName.trim();
    if (!name || busy) return;
    setBusy(true);
    try {
      await createFamily(name);
      await loadFamilyClothes();
    } catch (error) {
      Alert.alert("Aile kurulamadı", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setBusy(false);
    }
  }

  async function handleJoinFamily() {
    const code = joinCode.trim();
    if (!code || busy) return;
    setBusy(true);
    try {
      await joinFamily(code);
      await loadFamilyClothes();
    } catch (error) {
      Alert.alert("Aileye katılınamadı", error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setBusy(false);
    }
  }

  function handleLeaveFamily() {
    Alert.alert("Aileden ayrıl", "Aileden ayrılınca kıyafetlerin artık ortak sepette görünmez. Emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Ayrıl",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          try {
            await leaveFamily();
            useClothStore.getState().clearFamilyClothes();
          } catch (error) {
            Alert.alert("Ayrılamadı", error instanceof Error ? error.message : "Bilinmeyen hata");
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">Ailem</Text>
        <View style={{ width: 24 }} />
      </View>

      {busy ? <LoadingView variant="overlay" label="İşleniyor..." /> : null}

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {family ? (
          <>
            <View className="bg-primary/10 rounded-2xl p-5 items-center mb-6">
              <View className="w-14 h-14 rounded-2xl bg-primary items-center justify-center mb-3">
                <Ionicons name="home" size={26} color="#fff" />
              </View>
              <Text className="text-lg font-bold text-gray-900">{family.name}</Text>
              <Text className="text-xs text-gray-500 mt-0.5">{members.length} üye</Text>
            </View>

            <Text className="text-xs font-semibold text-gray-400 mb-2 tracking-wide">KATILIM KODU</Text>
            <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-6">
              <Text className="text-2xl font-bold text-primary tracking-[6px] text-center">
                {family.joinCode}
              </Text>
              <Text className="text-xs text-gray-500 text-center mt-2">
                Bu kodu evdeki diğer kişilerle paylaş; uygulamadan Aileye Katıl bölümüyle girebilirler.
              </Text>
            </View>

            <Text className="text-xs font-semibold text-gray-400 mb-2 tracking-wide">ÜYELER</Text>
            <View className="bg-white rounded-2xl border border-gray-100 mb-6">
              {members.map((member, index) => {
                const isSelf = member.id === user?.id;
                return (
                  <View
                    key={member.id}
                    className={`flex-row items-center px-4 py-3 ${index < members.length - 1 ? "border-b border-gray-100" : ""}`}
                  >
                    <Avatar name={member.name} size={40} imageUri={member.avatarUrl} />
                    <Text className="text-gray-900 font-medium ml-3 flex-1">{member.name}</Text>
                    {isSelf ? (
                      <View className="bg-primary/10 rounded-full px-2.5 py-1">
                        <Text className="text-primary text-xs font-semibold">Sen</Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>

            <Button
              label="Aileden Ayrıl"
              variant="outline"
              onPress={handleLeaveFamily}
              disabled={busy}
            />
          </>
        ) : (
          <>
            <Text className="text-gray-500 mb-6">
              Aynı evde yaşadığınız kişilerle ortak bir çamaşır sepeti oluşturun. Herkesin kıyafetleri
              sepette görünür, dolapta yalnızca kendi kıyafetleriniz yer alır.
            </Text>

            <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
              <Pressable
                onPress={() => setMode("create")}
                className={`flex-1 items-center py-2.5 rounded-lg ${mode === "create" ? "bg-white" : ""}`}
              >
                <Text className={mode === "create" ? "font-semibold text-gray-900" : "text-gray-500"}>
                  Aile Kur
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMode("join")}
                className={`flex-1 items-center py-2.5 rounded-lg ${mode === "join" ? "bg-white" : ""}`}
              >
                <Text className={mode === "join" ? "font-semibold text-gray-900" : "text-gray-500"}>
                  Aileye Katıl
                </Text>
              </Pressable>
            </View>

            {mode === "create" ? (
              <View className="bg-white rounded-2xl border border-gray-100 p-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Aile adı</Text>
                <TextInput
                  value={familyName}
                  onChangeText={setFamilyName}
                  placeholder="Örn. Soydas Ailesi"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-100 rounded-xl px-4 py-3.5 mb-4 text-gray-900"
                />
                <Button
                  label="Aile Kur"
                  onPress={handleCreateFamily}
                  disabled={!familyName.trim() || busy}
                  loading={busy}
                />
              </View>
            ) : (
              <View className="bg-white rounded-2xl border border-gray-100 p-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Katılım kodu</Text>
                <TextInput
                  value={joinCode}
                  onChangeText={setJoinCode}
                  placeholder="6 haneli kod"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="characters"
                  className="bg-gray-100 rounded-xl px-4 py-3.5 mb-4 text-gray-900 tracking-[4px]"
                />
                <Button
                  label="Aileye Katıl"
                  onPress={handleJoinFamily}
                  disabled={!joinCode.trim() || busy}
                  loading={busy}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
