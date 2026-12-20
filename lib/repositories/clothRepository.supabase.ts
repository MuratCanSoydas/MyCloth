import { Category, Cloth, ColorGroup, FabricType, NewCloth, WashCondition } from "../../types/cloth";
import { supabase } from "../supabase";
import { IClothRepository } from "./types";

// Supabase satirlari snake_case, uygulama tipleri camelCase oldugu icin
// iki yonlu ceviri fonksiyonlari burada yapiliyor.
interface ClothRow {
  id: string;
  user_id: string;
  name: string;
  image_uri: string | null;
  category: string;
  fabric_type: string;
  wash_condition: string;
  color_group: string;
  wears_before_wash: number;
  current_wear_count: number;
  deferred: boolean;
  created_at: string;
}

function rowToCloth(row: ClothRow): Cloth {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    imageUri: row.image_uri,
    category: row.category as Category,
    fabricType: row.fabric_type as FabricType,
    washCondition: row.wash_condition as WashCondition,
    colorGroup: row.color_group as ColorGroup,
    wearsBeforeWash: row.wears_before_wash,
    currentWearCount: row.current_wear_count,
    deferred: row.deferred ?? false,
    createdAt: row.created_at,
  };
}

function clothToRow(cloth: Partial<NewCloth> & { currentWearCount?: number; deferred?: boolean }) {
  const row: Record<string, unknown> = {};
  if (cloth.name !== undefined) row.name = cloth.name;
  if (cloth.imageUri !== undefined) row.image_uri = cloth.imageUri;
  if (cloth.category !== undefined) row.category = cloth.category;
  if (cloth.fabricType !== undefined) row.fabric_type = cloth.fabricType;
  if (cloth.washCondition !== undefined) row.wash_condition = cloth.washCondition;
  if (cloth.colorGroup !== undefined) row.color_group = cloth.colorGroup;
  if (cloth.wearsBeforeWash !== undefined) row.wears_before_wash = cloth.wearsBeforeWash;
  if (cloth.currentWearCount !== undefined) row.current_wear_count = cloth.currentWearCount;
  if (cloth.deferred !== undefined) row.deferred = cloth.deferred;
  return row;
}

export const supabaseClothRepository: IClothRepository = {
  async getAll() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return [];

    // Yalnızca kendi kıyafetlerimiz (dolap). Aile üyelerinin kıyafetleri
    // RLS ile okunabilir olsa da dolapta görünmemeli — onlar yalnızca
    // getFamilyClothes ile (ortak sepet) gelir.
    const { data, error } = await supabase
      .from("clothes")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data as ClothRow[]).map(rowToCloth);
  },

  async getFamilyClothes() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return [];

    const { data: profile } = await supabase
      .from("profiles")
      .select("family_id")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (!profile?.family_id) return [];

    // Ailedeki tüm üyelerin kıyafetleri (kendimiz dahil) — ortak sepet için.
    const { data: memberRows } = await supabase
      .from("profiles")
      .select("id")
      .eq("family_id", profile.family_id);
    const memberIds = (memberRows ?? []).map((m) => m.id);
    if (memberIds.length === 0) return [];

    const { data, error } = await supabase
      .from("clothes")
      .select("*")
      .in("user_id", memberIds)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data as ClothRow[]).map(rowToCloth);
  },

  async add(newCloth: NewCloth) {
    const { data, error } = await supabase
      .from("clothes")
      .insert(clothToRow(newCloth))
      .select()
      .single();
    if (error) throw error;
    return rowToCloth(data as ClothRow);
  },

  async update(id, changes) {
    const { error } = await supabase.from("clothes").update(clothToRow(changes)).eq("id", id);
    if (error) throw error;
  },

  async remove(id) {
    const { error } = await supabase.from("clothes").delete().eq("id", id);
    if (error) throw error;
  },

  async incrementWearCount(clothIds) {
    const { error } = await supabase.rpc("increment_wear_count", { p_ids: clothIds });
    if (error) throw error;
  },

  async decrementWearCount(clothIds) {
    const { error } = await supabase.rpc("decrement_wear_count", { p_ids: clothIds });
    if (error) throw error;
  },

  async resetWearCount(clothIds) {
    const { error } = await supabase.rpc("reset_wear_count", { p_ids: clothIds });
    if (error) throw error;
  },

  async setDeferred(id, deferred) {
    const { error } = await supabase.from("clothes").update({ deferred }).eq("id", id);
    if (error) throw error;
  },
};
