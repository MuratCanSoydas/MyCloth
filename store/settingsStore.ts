import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface SettingsState {
  pushNotificationsEnabled: boolean;
  washReminderEnabled: boolean;
  togglePushNotifications: () => void;
  toggleWashReminder: () => void;
}

// Ayarlar (bildirim tercihleri gibi) basit boolean değerler olduğu için
// repository katmanına gerek yok; doğrudan zustand'ın "persist" middleware'i
// ile AsyncStorage'a yazılıp okunuyor.
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      pushNotificationsEnabled: true,
      washReminderEnabled: true,

      togglePushNotifications: () =>
        set((state) => ({ pushNotificationsEnabled: !state.pushNotificationsEnabled })),

      toggleWashReminder: () =>
        set((state) => ({ washReminderEnabled: !state.washReminderEnabled })),
    }),
    {
      name: "mycloth-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
