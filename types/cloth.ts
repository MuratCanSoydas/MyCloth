export type Category =
  | "Tişört"
  | "Gömlek"
  | "Bluz"
  | "Pantolon"
  | "Kot"
  | "Şort"
  | "Etek"
  | "Elbise"
  | "Kazak"
  | "Hırka"
  | "Sweatshirt"
  | "Eşofman"
  | "Ceket"
  | "Mont"
  | "Takım Elbise"
  | "Pijama"
  | "İç Giyim"
  | "Çorap"
  | "Ayakkabı"
  | "Aksesuar"
  | "Mayo";

export type FabricType =
  | "Pamuk"
  | "Yün"
  | "Sentetik"
  | "Keten"
  | "İpek"
  | "Denim"
  | "Polyester"
  | "Naylon"
  | "Akrilik"
  | "Viskoz"
  | "Kaşmir"
  | "Deri"
  | "Süet"
  | "Kadife"
  | "Polar"
  | "Bambu"
  | "Modal"
  | "Likra"
  | "Tül"
  | "Dantel"
  | "Kumaş";

export type WashCondition =
  | "Soğuk Yıkama"
  | "20"
  | "30"
  | "40"
  | "60"
  | "90"
  | "Hassas Yıkama"
  | "Hızlı Yıkama"
  | "Elde Yıkama"
  | "Kuru Temizleme"
  | "Buharlı Temizlik";

export type ColorGroup = "Beyaz-Açık" | "Renkli" | "Koyu-Siyah";

export interface Cloth {
  id: string;
  userId: string;
  name: string;
  imageUri: string | null;
  category: Category;
  fabricType: FabricType;
  washCondition: WashCondition;
  colorGroup: ColorGroup;
  wearsBeforeWash: number;
  currentWearCount: number;
  // Sepetten geçici olarak çıkarılmış (ertelenmiş) kıyafet. Sayaç sıfırlanmaz;
  // kullanıcı istediğinde tekrar sepete alabilir.
  deferred: boolean;
  createdAt: string;
}

export type NewCloth = Omit<Cloth, "id" | "userId" | "currentWearCount" | "deferred" | "createdAt">;
