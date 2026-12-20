import { Cloth, NewCloth } from "../../types/cloth";
import { getItem, setItem } from "../storage";
import { IClothRepository } from "./types";

const STORAGE_KEY = "mycloth:clothes";

async function readAll(): Promise<Cloth[]> {
  return (await getItem<Cloth[]>(STORAGE_KEY)) ?? [];
}

async function writeAll(clothes: Cloth[]): Promise<void> {
  await setItem(STORAGE_KEY, clothes);
}

export const localClothRepository: IClothRepository = {
  async getAll() {
    return readAll();
  },

  async getFamilyClothes() {
    // Yerel modda aile yok: sepet yalnızca kendi kıyafetlerini görür.
    return readAll();
  },

  async add(newCloth: NewCloth) {
    const clothes = await readAll();
    const cloth: Cloth = {
      ...newCloth,
      id: Date.now().toString(),
      userId: "",
      currentWearCount: 0,
      deferred: false,
      createdAt: new Date().toISOString(),
    };
    await writeAll([...clothes, cloth]);
    return cloth;
  },

  async update(id, changes) {
    const clothes = await readAll();
    await writeAll(clothes.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  },

  async remove(id) {
    const clothes = await readAll();
    await writeAll(clothes.filter((c) => c.id !== id));
  },

  async incrementWearCount(clothIds) {
    const clothes = await readAll();
    await writeAll(
      clothes.map((c) =>
        clothIds.includes(c.id) ? { ...c, currentWearCount: c.currentWearCount + 1 } : c
      )
    );
  },

  async decrementWearCount(clothIds) {
    const clothes = await readAll();
    await writeAll(
      clothes.map((c) =>
        clothIds.includes(c.id)
          ? { ...c, currentWearCount: Math.max(0, c.currentWearCount - 1) }
          : c
      )
    );
  },

  async resetWearCount(clothIds) {
    const clothes = await readAll();
    await writeAll(
      clothes.map((c) => (clothIds.includes(c.id) ? { ...c, currentWearCount: 0 } : c))
    );
  },

  async setDeferred(id, deferred) {
    const clothes = await readAll();
    await writeAll(clothes.map((c) => (c.id === id ? { ...c, deferred } : c)));
  },
};
