import { Cloth, NewCloth } from "../../types/cloth";
import { NewOutfit, Outfit } from "../../types/outfit";
import { DailyWear } from "../../types/dailyWear";

export interface IClothRepository {
  getAll(): Promise<Cloth[]>;
  add(cloth: NewCloth): Promise<Cloth>;
  update(id: string, changes: Partial<Cloth>): Promise<void>;
  remove(id: string): Promise<void>;
  incrementWearCount(clothIds: string[]): Promise<void>;
  resetWearCount(clothIds: string[]): Promise<void>;
}

export interface IOutfitRepository {
  getAll(): Promise<Outfit[]>;
  add(outfit: NewOutfit): Promise<Outfit>;
  update(id: string, changes: Partial<Outfit>): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface IDailyWearRepository {
  getAll(): Promise<DailyWear[]>;
  recordForDate(date: string, clothIds: string[]): Promise<DailyWear>;
}
