import { Category, ColorGroup, FabricType, WashCondition } from "../types/cloth";

export interface ChipOption<T extends string> {
  label: string;
  value: T;
}

export const CATEGORY_OPTIONS: ChipOption<Category>[] = [
  { label: "Tişört", value: "Tişört" },
  { label: "Pantolon", value: "Pantolon" },
  { label: "Kazak", value: "Kazak" },
  { label: "Ceket", value: "Ceket" },
  { label: "Elbise", value: "Elbise" },
  { label: "Etek", value: "Etek" },
  { label: "Şort", value: "Şort" },
  { label: "Ayakkabı", value: "Ayakkabı" },
];

export const FABRIC_OPTIONS: ChipOption<FabricType>[] = [
  { label: "Pamuk", value: "Pamuk" },
  { label: "Yün", value: "Yün" },
  { label: "Sentetik", value: "Sentetik" },
  { label: "Keten", value: "Keten" },
  { label: "İpek", value: "İpek" },
  { label: "Denim", value: "Denim" },
];

export const WASH_OPTIONS: ChipOption<WashCondition>[] = [
  { label: "30°C", value: "30" },
  { label: "40°C", value: "40" },
  { label: "60°C", value: "60" },
  { label: "Elde Yıkama", value: "Elde Yıkama" },
  { label: "Kuru Temizleme", value: "Kuru Temizleme" },
];

export const COLOR_GROUP_OPTIONS: ChipOption<ColorGroup>[] = [
  { label: "Beyaz-Açık", value: "Beyaz-Açık" },
  { label: "Renkli", value: "Renkli" },
  { label: "Koyu-Siyah", value: "Koyu-Siyah" },
];

export const IDEAL_BASKET_CAPACITY = 8;
