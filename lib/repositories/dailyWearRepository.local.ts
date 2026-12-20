import { DailyWear } from "../../types/dailyWear";
import { getItem, setItem } from "../storage";
import { IDailyWearRepository } from "./types";

const STORAGE_KEY = "mycloth:dailyWears";

async function readAll(): Promise<DailyWear[]> {
  return (await getItem<DailyWear[]>(STORAGE_KEY)) ?? [];
}

async function writeAll(dailyWears: DailyWear[]): Promise<void> {
  await setItem(STORAGE_KEY, dailyWears);
}

export const localDailyWearRepository: IDailyWearRepository = {
  async getAll() {
    return readAll();
  },

  async recordForDate(date, clothIds) {
    const dailyWears = await readAll();
    const existing = dailyWears.find((d) => d.date === date);

    if (existing) {
      const merged = Array.from(new Set([...existing.clothIds, ...clothIds]));
      const updated: DailyWear = { ...existing, clothIds: merged };
      await writeAll(dailyWears.map((d) => (d.id === existing.id ? updated : d)));
      return updated;
    }

    const created: DailyWear = { id: Date.now().toString(), date, clothIds };
    await writeAll([...dailyWears, created]);
    return created;
  },

  async removeClothsFromDate(date, clothIds) {
    const dailyWears = await readAll();
    const existing = dailyWears.find((d) => d.date === date);
    if (!existing) return null;

    const remaining = existing.clothIds.filter((id) => !clothIds.includes(id));
    if (remaining.length === 0) {
      await writeAll(dailyWears.filter((d) => d.id !== existing.id));
      return null;
    }

    const updated: DailyWear = { ...existing, clothIds: remaining };
    await writeAll(dailyWears.map((d) => (d.id === existing.id ? updated : d)));
    return updated;
  },
};
