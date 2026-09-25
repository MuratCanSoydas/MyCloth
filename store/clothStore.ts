import { create } from "zustand";
import { Cloth, NewCloth } from "../types/cloth";
import { clothRepository } from "../lib/repositories";

interface ClothState {
  clothes: Cloth[];
  isLoaded: boolean;
  load: () => Promise<void>;
  addCloth: (cloth: NewCloth) => Promise<void>;
  updateCloth: (id: string, changes: Partial<Cloth>) => Promise<void>;
  removeCloth: (id: string) => Promise<void>;
  incrementWearCount: (clothIds: string[]) => Promise<void>;
  resetWearCount: (clothIds: string[]) => Promise<void>;
}

// Bu store, "kıyafet" verisinin uygulama genelinde tek doğru kaynağıdır (single source of truth).
// Ekranlar doğrudan AsyncStorage veya repository'yi çağırmaz; hepsi bu store üzerinden okur/yazar.
// Her action, önce repository'de (kalıcı depoda) değişikliği yapar, sonra bellekteki `clothes`
// dizisini günceller ki ekranlar anında yeniden render olsun.
export const useClothStore = create<ClothState>((set, get) => ({
  clothes: [],
  isLoaded: false,

  load: async () => {
    const clothes = await clothRepository.getAll();
    set({ clothes, isLoaded: true });
  },

  addCloth: async (newCloth) => {
    const cloth = await clothRepository.add(newCloth);
    set({ clothes: [...get().clothes, cloth] });
  },

  updateCloth: async (id, changes) => {
    await clothRepository.update(id, changes);
    set({
      clothes: get().clothes.map((c) => (c.id === id ? { ...c, ...changes } : c)),
    });
  },

  removeCloth: async (id) => {
    await clothRepository.remove(id);
    set({ clothes: get().clothes.filter((c) => c.id !== id) });
  },

  incrementWearCount: async (clothIds) => {
    await clothRepository.incrementWearCount(clothIds);
    set({
      clothes: get().clothes.map((c) =>
        clothIds.includes(c.id) ? { ...c, currentWearCount: c.currentWearCount + 1 } : c
      ),
    });
  },

  resetWearCount: async (clothIds) => {
    await clothRepository.resetWearCount(clothIds);
    set({
      clothes: get().clothes.map((c) =>
        clothIds.includes(c.id) ? { ...c, currentWearCount: 0 } : c
      ),
    });
  },
}));
