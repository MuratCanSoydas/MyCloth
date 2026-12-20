import { create } from "zustand";
import { NewOutfit, Outfit } from "../types/outfit";
import { outfitRepository } from "../lib/repositories";

interface OutfitState {
  outfits: Outfit[];
  isLoaded: boolean;
  load: () => Promise<void>;
  addOutfit: (outfit: NewOutfit) => Promise<void>;
  updateOutfit: (id: string, changes: Partial<Outfit>) => Promise<void>;
  removeOutfit: (id: string) => Promise<void>;
}

export const useOutfitStore = create<OutfitState>((set, get) => ({
  outfits: [],
  isLoaded: false,

  load: async () => {
    try {
      const outfits = await outfitRepository.getAll();
      set({ outfits, isLoaded: true });
    } catch (error) {
      console.warn("[outfitStore] load hatası:", error instanceof Error ? error.message : error);
      set({ isLoaded: true });
    }
  },

  addOutfit: async (newOutfit) => {
    const outfit = await outfitRepository.add(newOutfit);
    set({ outfits: [...get().outfits, outfit] });
  },

  updateOutfit: async (id, changes) => {
    await outfitRepository.update(id, changes);
    set({
      outfits: get().outfits.map((o) => (o.id === id ? { ...o, ...changes } : o)),
    });
  },

  removeOutfit: async (id) => {
    await outfitRepository.remove(id);
    set({ outfits: get().outfits.filter((o) => o.id !== id) });
  },
}));
