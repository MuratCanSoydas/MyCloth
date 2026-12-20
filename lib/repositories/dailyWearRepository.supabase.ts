import { DailyWear } from "../../types/dailyWear";
import { supabase } from "../supabase";
import { IDailyWearRepository } from "./types";

// Gúnlu giyim kayıtları: her (kullanici, tarih) icin en fazla bir satir.
// Ayni tarihe tekrar kayit eklenirse cloth_ids listesi birlestirilir (union).
interface DailyWearRow {
  id: string;
  wear_date: string;
  cloth_ids: string[];
}

function rowToDailyWear(row: DailyWearRow): DailyWear {
  return { id: row.id, date: row.wear_date, clothIds: row.cloth_ids };
}

export const supabaseDailyWearRepository: IDailyWearRepository = {
  async getAll() {
    const { data, error } = await supabase
      .from("daily_wears")
      .select("id, wear_date, cloth_ids")
      .order("wear_date", { ascending: true });
    if (error) throw error;
    return (data as DailyWearRow[]).map(rowToDailyWear);
  },

  async recordForDate(date, clothIds) {
    const { data: existingRows, error: selectError } = await supabase
      .from("daily_wears")
      .select("id, wear_date, cloth_ids")
      .eq("wear_date", date);
    if (selectError) throw selectError;

    const existing = (existingRows as DailyWearRow[])[0];
    const merged = Array.from(new Set([...(existing?.cloth_ids ?? []), ...clothIds]));

    if (existing) {
      const { error } = await supabase
        .from("daily_wears")
        .update({ cloth_ids: merged })
        .eq("id", existing.id);
      if (error) throw error;
      return { id: existing.id, date, clothIds: merged };
    }

    const { data, error } = await supabase
      .from("daily_wears")
      .insert({ wear_date: date, cloth_ids: merged })
      .select()
      .single();
    if (error) throw error;
    return rowToDailyWear(data as DailyWearRow);
  },

  // "Geri al" işlemi: o tarihteki kayıttan verilen kıyafetleri çıkar.
  // Kalan liste boşsa kaydın tamamı silinir (o gün hiçbir şey giyilmemiş sayılır).
  async removeClothsFromDate(date, clothIds) {
    const { data: existingRows, error: selectError } = await supabase
      .from("daily_wears")
      .select("id, wear_date, cloth_ids")
      .eq("wear_date", date);
    if (selectError) throw selectError;

    const existing = (existingRows as DailyWearRow[])[0];
    if (!existing) return null;

    const remaining = existing.cloth_ids.filter((id) => !clothIds.includes(id));

    if (remaining.length === 0) {
      const { error } = await supabase.from("daily_wears").delete().eq("id", existing.id);
      if (error) throw error;
      return null;
    }

    const { error } = await supabase
      .from("daily_wears")
      .update({ cloth_ids: remaining })
      .eq("id", existing.id);
    if (error) throw error;
    return { id: existing.id, date, clothIds: remaining };
  },
};
