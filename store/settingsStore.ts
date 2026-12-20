import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Çamaşır sepetinin kıyafetleri hangi boyutlara göre gruplayacağı:
// - "color"       -> Renk grubuna göre (Beyaz-Açık / Renkli / Koyu-Siyah)
// - "fabric"      -> Kumaş türüne göre (Pamuk / Yün / Sentetik / ...)
// - "temperature" -> Yıkama sıcaklığına göre (30° / 40° / 60° / Elde / Kuru)
// Kullanıcı birden fazla boyut seçebilir (örn. Renk + Sıcaklık); sepet o
// boyutların birleşimine göre gruplanır. En az bir boyut seçili kalmalıdır.
export type WashGroupingMode = "color" | "fabric" | "temperature";
export const WASH_GROUPING_MODES: WashGroupingMode[] = ["color", "fabric", "temperature"];

export const MACHINE_CAPACITY_OPTIONS = [4, 6, 8, 10, 12];
export const WASH_REMINDER_DELAY_OPTIONS = [1, 2, 4, 8, 12, 24];

interface SettingsState {
  pushNotificationsEnabled: boolean;
  washReminderEnabled: boolean;
  washGroupingModes: WashGroupingMode[];
  machineCapacity: number;
  washReminderDelayHours: number;
  togglePushNotifications: () => void;
  toggleWashReminder: () => void;
  toggleWashGroupingMode: (mode: WashGroupingMode) => void;
  setPushNotificationsEnabled: (enabled: boolean) => void;
  setWashReminderEnabled: (enabled: boolean) => void;
  setWashGroupingModes: (modes: WashGroupingMode[]) => void;
  setMachineCapacity: (capacity: number) => void;
  setWashReminderDelayHours: (hours: number) => void;
}

// Ayarlar (bildirim tercihleri, yıkama kategorileme modu, makine kapasitesi vb.)
// basit değerler olduğu için repository katmanına gerek yok; doğrudan zustand'ın
// "persist" middleware'i ile AsyncStorage'a yazılıp okunuyor.
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      pushNotificationsEnabled: true,
      washReminderEnabled: true,
      washGroupingModes: ["color"],
      machineCapacity: 8,
      washReminderDelayHours: 1,

      togglePushNotifications: () =>
        set((state) => ({ pushNotificationsEnabled: !state.pushNotificationsEnabled })),

      toggleWashReminder: () =>
        set((state) => ({ washReminderEnabled: !state.washReminderEnabled })),

      toggleWashGroupingMode: (mode) =>
        set((state) => {
          const has = state.washGroupingModes.includes(mode);
          // En az bir boyut seçili kalmalı: son seçili olanı kapatmaya izin verme.
          if (has && state.washGroupingModes.length === 1) return state;
          return {
            washGroupingModes: has
              ? state.washGroupingModes.filter((m) => m !== mode)
              : [...state.washGroupingModes, mode],
          };
        }),

      setMachineCapacity: (capacity) => set({ machineCapacity: capacity }),

      setWashReminderDelayHours: (hours) => set({ washReminderDelayHours: hours }),

      setPushNotificationsEnabled: (enabled) => set({ pushNotificationsEnabled: enabled }),

      setWashReminderEnabled: (enabled) => set({ washReminderEnabled: enabled }),

      setWashGroupingModes: (modes) =>
        set({ washGroupingModes: modes.length > 0 ? modes : ["color"] }),
    }),
    {
      name: "mycloth-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
