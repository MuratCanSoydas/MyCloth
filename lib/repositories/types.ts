import { Cloth, NewCloth } from "../../types/cloth";
import { NewOutfit, Outfit } from "../../types/outfit";
import { DailyWear } from "../../types/dailyWear";
import { Family, FamilyMember } from "../../types/family";

export interface IClothRepository {
  getAll(): Promise<Cloth[]>;
  getFamilyClothes(): Promise<Cloth[]>;
  add(cloth: NewCloth): Promise<Cloth>;
  update(id: string, changes: Partial<Cloth>): Promise<void>;
  remove(id: string): Promise<void>;
  incrementWearCount(clothIds: string[]): Promise<void>;
  decrementWearCount(clothIds: string[]): Promise<void>;
  resetWearCount(clothIds: string[]): Promise<void>;
  setDeferred(id: string, deferred: boolean): Promise<void>;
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
  removeClothsFromDate(date: string, clothIds: string[]): Promise<DailyWear | null>;
}

export interface IFamilyRepository {
  getMyFamily(): Promise<{ family: Family; members: FamilyMember[] } | null>;
  createFamily(name: string): Promise<{ family: Family; members: FamilyMember[] }>;
  joinFamily(code: string): Promise<{ family: Family; members: FamilyMember[] }>;
  leaveFamily(): Promise<void>;
}
