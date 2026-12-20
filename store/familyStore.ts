import { create } from "zustand";
import { Family, FamilyMember } from "../types/family";
import { familyRepository } from "../lib/repositories";

interface FamilyState {
  family: Family | null;
  members: FamilyMember[];
  isLoaded: boolean;
  load: () => Promise<void>;
  createFamily: (name: string) => Promise<void>;
  joinFamily: (code: string) => Promise<void>;
  leaveFamily: () => Promise<void>;
  reset: () => void;
}

// Aile (hane) verisinin tek doğru kaynağı. Aile üyeleri ortak çamaşır
// sepetini paylaşır; herkesin kıyafetleri sepette görünür ama dolapta
// yalnızca kendi kıyafetleri yer alır (bkz. clothStore.familyClothes).
export const useFamilyStore = create<FamilyState>((set) => ({
  family: null,
  members: [],
  isLoaded: false,

  load: async () => {
    try {
      const result = await familyRepository.getMyFamily();
      set({
        family: result?.family ?? null,
        members: result?.members ?? [],
        isLoaded: true,
      });
    } catch (error) {
      console.warn("[familyStore] load hatası:", error instanceof Error ? error.message : error);
      set({ family: null, members: [], isLoaded: true });
    }
  },

  createFamily: async (name) => {
    const result = await familyRepository.createFamily(name);
    set({ family: result.family, members: result.members });
  },

  joinFamily: async (code) => {
    const result = await familyRepository.joinFamily(code);
    set({ family: result.family, members: result.members });
  },

  leaveFamily: async () => {
    await familyRepository.leaveFamily();
    set({ family: null, members: [] });
  },

  reset: () => set({ family: null, members: [], isLoaded: false }),
}));
