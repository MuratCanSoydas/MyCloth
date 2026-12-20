import { Category, ColorGroup, FabricType, WashCondition } from "../types/cloth";

export interface ChipOption<T extends string> {
  label: string;
  value: T;
}

export const CATEGORY_OPTIONS: ChipOption<Category>[] = [
  { label: "Tişört", value: "Tişört" },
  { label: "Gömlek", value: "Gömlek" },
  { label: "Bluz", value: "Bluz" },
  { label: "Pantolon", value: "Pantolon" },
  { label: "Kot", value: "Kot" },
  { label: "Şort", value: "Şort" },
  { label: "Etek", value: "Etek" },
  { label: "Elbise", value: "Elbise" },
  { label: "Kazak", value: "Kazak" },
  { label: "Hırka", value: "Hırka" },
  { label: "Sweatshirt", value: "Sweatshirt" },
  { label: "Eşofman", value: "Eşofman" },
  { label: "Ceket", value: "Ceket" },
  { label: "Mont", value: "Mont" },
  { label: "Takım Elbise", value: "Takım Elbise" },
  { label: "Pijama", value: "Pijama" },
  { label: "İç Giyim", value: "İç Giyim" },
  { label: "Çorap", value: "Çorap" },
  { label: "Ayakkabı", value: "Ayakkabı" },
  { label: "Aksesuar", value: "Aksesuar" },
  { label: "Mayo", value: "Mayo" },
];

export const FABRIC_OPTIONS: ChipOption<FabricType>[] = [
  { label: "Pamuk", value: "Pamuk" },
  { label: "Yün", value: "Yün" },
  { label: "Sentetik", value: "Sentetik" },
  { label: "Keten", value: "Keten" },
  { label: "İpek", value: "İpek" },
  { label: "Denim", value: "Denim" },
  { label: "Polyester", value: "Polyester" },
  { label: "Naylon", value: "Naylon" },
  { label: "Akrilik", value: "Akrilik" },
  { label: "Viskoz", value: "Viskoz" },
  { label: "Kaşmir", value: "Kaşmir" },
  { label: "Deri", value: "Deri" },
  { label: "Süet", value: "Süet" },
  { label: "Kadife", value: "Kadife" },
  { label: "Polar", value: "Polar" },
  { label: "Bambu", value: "Bambu" },
  { label: "Modal", value: "Modal" },
  { label: "Likra", value: "Likra" },
  { label: "Tül", value: "Tül" },
  { label: "Dantel", value: "Dantel" },
  { label: "Kumaş", value: "Kumaş" },
];

export const WASH_OPTIONS: ChipOption<WashCondition>[] = [
  { label: "Soğuk Yıkama", value: "Soğuk Yıkama" },
  { label: "20°C", value: "20" },
  { label: "30°C", value: "30" },
  { label: "40°C", value: "40" },
  { label: "60°C", value: "60" },
  { label: "90°C", value: "90" },
  { label: "Hassas Yıkama", value: "Hassas Yıkama" },
  { label: "Hızlı Yıkama", value: "Hızlı Yıkama" },
  { label: "Elde Yıkama", value: "Elde Yıkama" },
  { label: "Kuru Temizleme", value: "Kuru Temizleme" },
  { label: "Buharlı Temizlik", value: "Buharlı Temizlik" },
];

export const COLOR_GROUP_OPTIONS: ChipOption<ColorGroup>[] = [
  { label: "Beyaz-Açık", value: "Beyaz-Açık" },
  { label: "Renkli", value: "Renkli" },
  { label: "Koyu-Siyah", value: "Koyu-Siyah" },
];

export const IDEAL_BASKET_CAPACITY = 8;
