import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MACHINE_CAPACITY_OPTIONS,
  useSettingsStore,
  WASH_REMINDER_DELAY_OPTIONS,
  WashGroupingMode,
} from "../store/settingsStore";
import {
  cancelDailyReminder,
  cancelWashRemindersForCloths,
  scheduleDailyReminder,
} from "../lib/notifications";
import { useClothStore } from "../store/clothStore";

const GROUPING_OPTIONS: { label: string; value: WashGroupingMode; hint: string }[] = [
  { label: "Renk", value: "color", hint: "Beyaz-Açık / Renkli / Koyu-Siyah" },
  { label: "Kumaş", value: "fabric", hint: "Pamuk / Yün / Sentetik / ..." },
  { label: "Sıcaklık", value: "temperature", hint: "30° / 40° / 60° / Elde / Kuru" },
];

// Ayarlar ekranı: bildirim tercihleri ve yıkama/çamaşır makinesi ayarları.
// Değişiklikler önce yerel taslakta (draft) tutulur; "Kaydet"e basılınca
// store'a yazılır ve bildirim planlaması buna göre güncellenir.
export default function AyarlarScreen() {
  const {
    pushNotificationsEnabled,
    washReminderEnabled,
    washGroupingModes,
    machineCapacity,
    washReminderDelayHours,
    setPushNotificationsEnabled,
    setWashReminderEnabled,
    setWashGroupingModes,
    setMachineCapacity,
    setWashReminderDelayHours,
  } = useSettingsStore();

  const [draft, setDraft] = useState({
    pushNotificationsEnabled,
    washReminderEnabled,
    washGroupingModes,
    machineCapacity,
    washReminderDelayHours,
  });

  function toggleDraftPush() {
    setDraft((d) => ({ ...d, pushNotificationsEnabled: !d.pushNotificationsEnabled }));
  }

  function toggleDraftWashReminder() {
    setDraft((d) => ({ ...d, washReminderEnabled: !d.washReminderEnabled }));
  }

  function toggleDraftGroupingMode(mode: WashGroupingMode) {
    setDraft((d) => {
      const has = d.washGroupingModes.includes(mode);
      // En az bir boyut seçili kalmalı.
      if (has && d.washGroupingModes.length === 1) return d;
      return {
        ...d,
        washGroupingModes: has
          ? d.washGroupingModes.filter((m) => m !== mode)
          : [...d.washGroupingModes, mode],
      };
    });
  }

  function handleSave() {
    const prevPush = pushNotificationsEnabled;
    const prevWashReminder = washReminderEnabled;

    setPushNotificationsEnabled(draft.pushNotificationsEnabled);
    setWashReminderEnabled(draft.washReminderEnabled);
    setWashGroupingModes(draft.washGroupingModes);
    setMachineCapacity(draft.machineCapacity);
    setWashReminderDelayHours(draft.washReminderDelayHours);

    // Bildirim planlamasını yeni değerlere göre güncelle.
    if (draft.pushNotificationsEnabled && !prevPush) {
      scheduleDailyReminder().catch(() => {});
    } else if (!draft.pushNotificationsEnabled && prevPush) {
      cancelDailyReminder().catch(() => {});
    }
    if (!draft.washReminderEnabled && prevWashReminder) {
      cancelWashRemindersForCloths(useClothStore.getState().clothes.map((c) => c.id)).catch(() => {});
    }

    router.back();
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">Ayarlar</Text>
        <Pressable onPress={handleSave} hitSlop={8}>
          <Text className="text-primary font-semibold">Kaydet</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">BİLDİRİMLER</Text>
        <View className="bg-white rounded-2xl border border-gray-100 mb-6">
          <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-100">
            <View>
              <Text className="text-gray-900 font-medium">Push Bildirimleri</Text>
              <Text className="text-xs text-gray-400 mt-0.5">Günlük hatırlatıcılar</Text>
            </View>
            <Switch
              value={draft.pushNotificationsEnabled}
              onValueChange={toggleDraftPush}
              trackColor={{ true: "#38C99E" }}
            />
          </View>
          <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-100">
            <View>
              <Text className="text-gray-900 font-medium">Yıkama Hatırlatıcısı</Text>
              <Text className="text-xs text-gray-400 mt-0.5">Kıyafet limite ulaşınca</Text>
            </View>
            <Switch
              value={draft.washReminderEnabled}
              onValueChange={toggleDraftWashReminder}
              trackColor={{ true: "#38C99E" }}
            />
          </View>
          {draft.washReminderEnabled ? (
            <View className="px-4 py-3.5">
              <Text className="text-gray-900 font-medium mb-2">Yıkama bildirimi zamanı</Text>
              <Text className="text-xs text-gray-400 mb-3">Sepet dolduktan kaç saat sonra hatırlatılsın?</Text>
              <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                {WASH_REMINDER_DELAY_OPTIONS.map((hours) => {
                  const active = draft.washReminderDelayHours === hours;
                  return (
                    <Pressable
                      key={hours}
                      onPress={() => setDraft((d) => ({ ...d, washReminderDelayHours: hours }))}
                      className={`px-4 py-2 rounded-full border ${
                        active ? "bg-primary border-primary" : "bg-white border-gray-300"
                      }`}
                    >
                      <Text className={active ? "text-white font-medium" : "text-gray-700"}>
                        {hours} saat
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>

        <Text className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">YIKAMA</Text>
        <View className="bg-white rounded-2xl border border-gray-100 mb-6">
          <View className="px-4 py-3.5 border-b border-gray-100">
            <Text className="text-gray-900 font-medium mb-1">Sepet kategorileme</Text>
            <Text className="text-xs text-gray-400 mb-3">
              Çamaşır sepeti kıyafetleri hangi ölçütlere göre gruplasın? Birden fazla seçebilirsin.
            </Text>
            <View style={{ gap: 8 }}>
              {GROUPING_OPTIONS.map((option) => {
                const active = draft.washGroupingModes.includes(option.value);
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => toggleDraftGroupingMode(option.value)}
                    className={`flex-row items-center justify-between px-4 py-3 rounded-xl border ${
                      active ? "bg-primary/5 border-primary" : "bg-white border-gray-200"
                    }`}
                  >
                    <View>
                      <Text className={active ? "text-primary font-semibold" : "text-gray-800 font-medium"}>
                        {option.label}
                      </Text>
                      <Text className="text-xs text-gray-400 mt-0.5">{option.hint}</Text>
                    </View>
                    {active ? <Ionicons name="checkmark-circle" size={20} color="#38C99E" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View className="px-4 py-3.5">
            <Text className="text-gray-900 font-medium mb-1">Makine kapasitesi</Text>
            <Text className="text-xs text-gray-400 mb-3">Sepet kaç parçada dolu saysın?</Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {MACHINE_CAPACITY_OPTIONS.map((capacity) => {
                const active = draft.machineCapacity === capacity;
                return (
                  <Pressable
                    key={capacity}
                    onPress={() => setDraft((d) => ({ ...d, machineCapacity: capacity }))}
                    className={`px-4 py-2 rounded-full border ${
                      active ? "bg-primary border-primary" : "bg-white border-gray-300"
                    }`}
                  >
                    <Text className={active ? "text-white font-medium" : "text-gray-700"}>
                      {capacity} parça
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
