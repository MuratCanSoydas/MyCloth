import { supabase } from "../supabase";
import { Family, FamilyMember } from "../../types/family";
import { IFamilyRepository } from "./types";

// Supabase satirlari snake_case, uygulama tipleri camelCase.
interface FamilyRow {
  id: string;
  name: string;
  join_code: string;
  created_by: string;
  created_at: string;
}

interface ProfileRow {
  id: string;
  name: string;
  avatar_url: string | null;
  created_at: string;
}

function rowToFamily(row: FamilyRow): Family {
  return {
    id: row.id,
    name: row.name,
    joinCode: row.join_code,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

function rowToMember(row: ProfileRow): FamilyMember {
  return {
    id: row.id,
    name: row.name,
    avatarUrl: row.avatar_url,
    joinedAt: row.created_at,
  };
}

// Karışıklık yaratmayan karakterlerden 6 haneli katılım kodu (0/O, 1/I yok).
const JOIN_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateJoinCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += JOIN_CODE_CHARS[Math.floor(Math.random() * JOIN_CODE_CHARS.length)];
  }
  return code;
}

async function fetchFamily(familyId: string): Promise<{ family: Family; members: FamilyMember[] }> {
  const { data: familyData, error: familyError } = await supabase
    .from("families")
    .select("*")
    .eq("id", familyId)
    .single();
  if (familyError) throw familyError;

  const { data: membersData, error: membersError } = await supabase
    .from("profiles")
    .select("id, name, avatar_url, created_at")
    .eq("family_id", familyId)
    .order("created_at", { ascending: true });
  if (membersError) throw membersError;

  return {
    family: rowToFamily(familyData as FamilyRow),
    members: (membersData as ProfileRow[]).map(rowToMember),
  };
}

export const supabaseFamilyRepository: IFamilyRepository = {
  async getMyFamily() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("family_id")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (!profile?.family_id) return null;

    return fetchFamily(profile.family_id);
  },

  async createFamily(name) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw new Error("Aile kurmak için giriş yapmalısın");

    // Benzersiz kod bulana kadar dene (nadir çakışma durumunda yeniden üret).
    let familyRow: FamilyRow | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data, error } = await supabase
        .from("families")
        .insert({ name, join_code: generateJoinCode(), created_by: userData.user.id })
        .select()
        .single();
      if (!error) {
        familyRow = data as FamilyRow;
        break;
      }
      if (attempt === 4) throw error;
    }
    if (!familyRow) throw new Error("Aile oluşturulamadı");

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ family_id: familyRow.id })
      .eq("id", userData.user.id);
    if (profileError) throw profileError;

    return fetchFamily(familyRow.id);
  },

  async joinFamily(code) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw new Error("Aileye katılmak için giriş yapmalısın");

    // Kodla aile bulma ve üyelik bağlama, RLS'yi aşan join_family RPC'sinde yapılır
    // (kullanıcı henüz o ailenin üyesi olmadığı için normal select çalışmaz).
    const { data: familyId, error } = await supabase.rpc("join_family", { p_code: code.trim() });
    if (error) throw error;
    if (!familyId) throw new Error("Bu kodla bir aile bulunamadı");

    return fetchFamily(familyId as string);
  },

  async leaveFamily() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ family_id: null })
      .eq("id", userData.user.id);
    if (error) throw error;
  },
};
