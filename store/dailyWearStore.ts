import { create } from "zustand";
import { DailyWear } from "../types/dailyWear";
import { dailyWearRepository } from "../lib/repositories";

interface DailyWearState {
  dailyWears: DailyWear[];
  isLoaded: boolean;
  load: () => Promise<void>;
  recordDailyWear: (date: string, clothIds: string[]) => Promise<void>;
}

// Not: Bir kıyafeti "bugün giydim" olarak kaydetmek iki ayrı sonucu tetikler:
// 1) Bu store'a kayıt eklenir (hangi gün ne giyildiği geçmişi).
// 2) clothStore.incrementWearCount() çağrılarak kıyafetlerin giyim sayacı artırılır.
// Bu iki adım kasıtlı olarak ayrı store'larda tutuluyor; "Bugün" ekranı ikisini
// birlikte çağıracak. Böylece her store tek bir sorumluluğa sahip kalır.
export const useDailyWearStore = create<DailyWearState>((set, get) => ({
  dailyWears: [],
  isLoaded: false,

  load: async () => {
    const dailyWears = await dailyWearRepository.getAll();
    set({ dailyWears, isLoaded: true });
  },

  recordDailyWear: async (date, clothIds) => {
    const updated = await dailyWearRepository.recordForDate(date, clothIds);
    const rest = get().dailyWears.filter((d) => d.id !== updated.id);
    set({ dailyWears: [...rest, updated] });
  },
}));
