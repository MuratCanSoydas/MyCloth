export type Category =
  | "Tişört"
  | "Pantolon"
  | "Kazak"
  | "Ceket"
  | "Elbise"
  | "Etek"
  | "Şort"
  | "Ayakkabı";

export type FabricType = "Pamuk" | "Yün" | "Sentetik" | "Keten" | "İpek" | "Denim";

export type WashCondition = "30" | "40" | "60" | "Elde Yıkama" | "Kuru Temizleme";

export type ColorGroup = "Beyaz-Açık" | "Renkli" | "Koyu-Siyah";

export interface Cloth {
  id: string;
  name: string;
  imageUri: string | null;
  category: Category;
  fabricType: FabricType;
  washCondition: WashCondition;
  colorGroup: ColorGroup;
  wearsBeforeWash: number;
  currentWearCount: number;
  createdAt: string;
}

export type NewCloth = Omit<Cloth, "id" | "currentWearCount" | "createdAt">;
