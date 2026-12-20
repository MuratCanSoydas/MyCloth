import { NewOutfit, Outfit } from "../../types/outfit";
import { supabase } from "../supabase";
import { IOutfitRepository } from "./types";

// Kombinler iki tabloda tutuluyor: outfits (ad) + outfit_items (kombindeki
// kıyafetler). Uygulamanın Outfit tipi clothIds dizisi bekledigi icin
// getAll'da join sonucu bu diziye cevrilir.
interface OutfitRow {
  id: string;
  name: string;
  created_at: string;
  outfit_items: { cloth_id: string }[];
}

export const supabaseOutfitRepository: IOutfitRepository = {
  async getAll() {
    const { data, error } = await supabase
      .from("outfits")
      .select("*, outfit_items(cloth_id)")
      .order("created_at", { ascending: true });
    if (error) throw error;

    return (data as OutfitRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      clothIds: row.outfit_items.map((item) => item.cloth_id),
      createdAt: row.created_at,
    }));
  },

  async add(newOutfit: NewOutfit) {
    const { data, error } = await supabase
      .from("outfits")
      .insert({ name: newOutfit.name })
      .select()
      .single();
    if (error) throw error;

    const outfitId = data.id as string;
    if (newOutfit.clothIds.length > 0) {
      const items = newOutfit.clothIds.map((clothId) => ({ outfit_id: outfitId, cloth_id: clothId }));
      const itemsError = await supabase.from("outfit_items").insert(items);
      if (itemsError.error) throw itemsError.error;
    }

    return {
      id: outfitId,
      name: data.name as string,
      clothIds: newOutfit.clothIds,
      createdAt: data.created_at as string,
    };
  },

  async update(id, changes) {
    if (changes.name !== undefined) {
      const { error } = await supabase.from("outfits").update({ name: changes.name }).eq("id", id);
      if (error) throw error;
    }
    if (changes.clothIds !== undefined) {
      // Mevcut ogeleri silip yeni listeyi yaz (tum listeyi degistirme semantiği)
      const del = await supabase.from("outfit_items").delete().eq("outfit_id", id);
      if (del.error) throw del.error;

      if (changes.clothIds.length > 0) {
        const items = changes.clothIds.map((clothId) => ({ outfit_id: id, cloth_id: clothId }));
        const ins = await supabase.from("outfit_items").insert(items);
        if (ins.error) throw ins.error;
      }
    }
  },

  async remove(id) {
    const { error } = await supabase.from("outfits").delete().eq("id", id);
    if (error) throw error;
  },
};
