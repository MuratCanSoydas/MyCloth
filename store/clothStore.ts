import { create } from "zustand";
import { Cloth, NewCloth } from "../types/cloth";
import { clothRepository } from "../lib/repositories";

interface ClothState {
  clothes: Cloth[];
  familyClothes: Cloth[];
  isLoaded: boolean;
  load: () => Promise<void>;
  loadFamilyClothes: () => Promise<void>;
  clearFamilyClothes: () => void;
  addCloth: (cloth: NewCloth) => Promise<void>;
  updateCloth: (id: string, changes: Partial<Cloth>) => Promise<void>;
  removeCloth: (id: string) => Promise<void>;
  incrementWearCount: (clothIds: string[]) => Promise<void>;
  decrementWearCount: (clothIds: string[]) => Promise<void>;
  resetWearCount: (clothIds: string[]) => Promise<void>;
  setDeferred: (id: string, deferred: boolean) => Promise<void>;
  sendToBasket: (clothIds: string[]) => Promise<void>;
  markClean: (clothIds: string[]) => Promise<void>;
}

// Bu store, "kıyafet" verisinin uygulama genelinde tek doğru kaynağıdır (single source of truth).
// Ekranlar doğrudan AsyncStorage veya repository'yi çağırmaz; hepsi bu store üzerinden okur/yazar.
// Her action, önce repository'de (kalıcı depoda) değişikliği yapar, sonra bellekteki `clothes`
// dizisini günceller ki ekranlar anında yeniden render olsun.
// `familyClothes` aile üyelerinin TÜM kıyafetlerini tutar (kendimiz dahil) — ortak çamaşır
// sepeti bunun üzerinden hesaplanır. Dolap ise yalnızca `clothes` (kendi kıyafetlerimiz) kullanır.
export const useClothStore = create<ClothState>((set, get) => ({
  clothes: [],
  familyClothes: [],
  isLoaded: false,

  load: async () => {
    try {
      const clothes = await clothRepository.getAll();
      set({ clothes, isLoaded: true });
    } catch (error) {
      console.warn("[clothStore] load hatası:", error instanceof Error ? error.message : error);
      set({ isLoaded: true });
    }
  },

  loadFamilyClothes: async () => {
    try {
      const familyClothes = await clothRepository.getFamilyClothes();
      set({ familyClothes });
    } catch (error) {
      console.warn("[clothStore] loadFamilyClothes hatası:", error instanceof Error ? error.message : error);
    }
  },

  clearFamilyClothes: () => set({ familyClothes: [] }),

  addCloth: async (newCloth) => {
    const cloth = await clothRepository.add(newCloth);
    set({
      clothes: [...get().clothes, cloth],
      // Aile üyesiyken ortak sepet de yeni kıyafeti anında görmeli.
      familyClothes: [...get().familyClothes, cloth],
    });
  },

  updateCloth: async (id, changes) => {
    await clothRepository.update(id, changes);
    const apply = (c: Cloth) => (c.id === id ? { ...c, ...changes } : c);
    set({
      clothes: get().clothes.map(apply),
      familyClothes: get().familyClothes.map(apply),
    });
  },

  removeCloth: async (id) => {
    await clothRepository.remove(id);
    set({
      clothes: get().clothes.filter((c) => c.id !== id),
      familyClothes: get().familyClothes.filter((c) => c.id !== id),
    });
  },

  incrementWearCount: async (clothIds) => {
    await clothRepository.incrementWearCount(clothIds);
    const bump = (c: Cloth) =>
      clothIds.includes(c.id) ? { ...c, currentWearCount: c.currentWearCount + 1 } : c;
    set({
      clothes: get().clothes.map(bump),
      familyClothes: get().familyClothes.map(bump),
    });
  },

  decrementWearCount: async (clothIds) => {
    await clothRepository.decrementWearCount(clothIds);
    const bump = (c: Cloth) =>
      clothIds.includes(c.id)
        ? { ...c, currentWearCount: Math.max(0, c.currentWearCount - 1) }
        : c;
    set({
      clothes: get().clothes.map(bump),
      familyClothes: get().familyClothes.map(bump),
    });
  },

  resetWearCount: async (clothIds) => {
    await clothRepository.resetWearCount(clothIds);
    const bump = (c: Cloth) =>
      clothIds.includes(c.id) ? { ...c, currentWearCount: 0 } : c;
    set({
      clothes: get().clothes.map(bump),
      familyClothes: get().familyClothes.map(bump),
    });
  },

  // Kıyafeti doğrudan çamaşır sepetine at. Sepet, sayacın limite ulaşmasından
  // hesaplandığı için sayaç limite çekilir (zaten üstündeyse dokunulmaz) ve
  // ertelenmişse tekrar aktif sepete alınır.
  sendToBasket: async (clothIds) => {
    const all = get().clothes;
    const targets = all.filter((c) => clothIds.includes(c.id));
    await Promise.all(
      targets.map((c) =>
        clothRepository.update(c.id, {
          currentWearCount: Math.max(c.currentWearCount, c.wearsBeforeWash),
          deferred: false,
        })
      )
    );
    const apply = (c: Cloth) =>
      clothIds.includes(c.id)
        ? { ...c, currentWearCount: Math.max(c.currentWearCount, c.wearsBeforeWash), deferred: false }
        : c;
    set({
      clothes: get().clothes.map(apply),
      familyClothes: get().familyClothes.map(apply),
    });
  },

  // "Temizlendi": giyim sayacını sıfırla ve ertelenmişse "Ertelenenler"den de çıkar.
  markClean: async (clothIds) => {
    await clothRepository.resetWearCount(clothIds);
    const deferredIds = get()
      .clothes.filter((c) => clothIds.includes(c.id) && c.deferred)
      .map((c) => c.id);
    await Promise.all(deferredIds.map((id) => clothRepository.setDeferred(id, false)));
    const apply = (c: Cloth) =>
      clothIds.includes(c.id) ? { ...c, currentWearCount: 0, deferred: false } : c;
    set({
      clothes: get().clothes.map(apply),
      familyClothes: get().familyClothes.map(apply),
    });
  },

  // Kıyafeti sepetten geçici olarak çıkar (deferred=true) veya tekrar sepete al
  // (deferred=false). Giyim sayacına dokunulmaz — ertelenen kıyafet geri
  // alındığında kaldığı yerden devam eder.
  setDeferred: async (id, deferred) => {
    await clothRepository.setDeferred(id, deferred);
    const apply = (c: Cloth) => (c.id === id ? { ...c, deferred } : c);
    set({
      clothes: get().clothes.map(apply),
      familyClothes: get().familyClothes.map(apply),
    });
  },
}));
