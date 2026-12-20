import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface WashEvent {
  date: string;
  clothCount: number;
}

interface StatsState {
  washEvents: WashEvent[];
  logWash: (clothCount: number) => void;
}

// Sepet ekranında "Bu Grubu Yıkadım" dendiğinde burada bir kayıt tutulur.
// Profil ekranındaki "Bu ay yıkama" ve "Tahmini tasarruf" istatistikleri bu
// geçmişten hesaplanır. Tasarruf rakamı, kıyafetleri tek tek değil grup
// halinde yıkamanın kabaca sağladığı tasarrufa dayanan basit bir tahmindir.
export const useStatsStore = create<StatsState>()(
  persist(
    (set, get) => ({
      washEvents: [],
      logWash: (clothCount) =>
        set({ washEvents: [...get().washEvents, { date: new Date().toISOString(), clothCount }] }),
    }),
    {
      name: "mycloth-stats",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
