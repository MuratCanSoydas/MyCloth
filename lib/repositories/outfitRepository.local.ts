import { NewOutfit, Outfit } from "../../types/outfit";
import { getItem, setItem } from "../storage";
import { IOutfitRepository } from "./types";

const STORAGE_KEY = "mycloth:outfits";

async function readAll(): Promise<Outfit[]> {
  return (await getItem<Outfit[]>(STORAGE_KEY)) ?? [];
}

async function writeAll(outfits: Outfit[]): Promise<void> {
  await setItem(STORAGE_KEY, outfits);
}

export const localOutfitRepository: IOutfitRepository = {
  async getAll() {
    return readAll();
  },

  async add(newOutfit: NewOutfit) {
    const outfits = await readAll();
    const outfit: Outfit = {
      ...newOutfit,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    await writeAll([...outfits, outfit]);
    return outfit;
  },

  async update(id, changes) {
    const outfits = await readAll();
    await writeAll(outfits.map((o) => (o.id === id ? { ...o, ...changes } : o)));
  },

  async remove(id) {
    const outfits = await readAll();
    await writeAll(outfits.filter((o) => o.id !== id));
  },
};
