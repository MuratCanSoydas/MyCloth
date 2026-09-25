export interface Outfit {
  id: string;
  name: string;
  clothIds: string[];
  createdAt: string;
}

export type NewOutfit = Omit<Outfit, "id" | "createdAt">;
