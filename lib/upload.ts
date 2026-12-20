import * as FileSystem from "expo-file-system/legacy";
import { supabase } from "./supabase";

// Telefonda secilen bir fotoyu Supabase Storage'daki "clothes" bucket'ina yukler
// ve herkesin erisebilecegi genel URL'ini dondurur.
//
// ONEMLI: React Native'de `fetch(localUri).blob()` ile Supabase'e yukleme
// yapmak bozuk/0 byte'lik dosyalar olusturuyor (RN'nin Blob/FormData koprusu
// binary veriyi duzgun tasimiyor). Bu yuzden dosya once base64 olarak okunup
// ArrayBuffer'a cevriliyor ve upload buna gore yapiliyor — Supabase'in resmi
// React Native rehberinde onerilen yontem budur.
// Hermes (React Native'in JS motoru) `atob` sağlamadığı için base64 çözme
// işlemi elle yapılıyor.
const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
  const byteLength = Math.floor((clean.length * 3) / 4) - (clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0);
  const bytes = new Uint8Array(byteLength);

  let byteIndex = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(clean[i]);
    const c1 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c2 = BASE64_CHARS.indexOf(clean[i + 2]);
    const c3 = BASE64_CHARS.indexOf(clean[i + 3]);

    const triplet = (c0 << 18) | (c1 << 12) | ((c2 & 0x3f) << 6) | (c3 & 0x3f);

    if (byteIndex < byteLength) bytes[byteIndex++] = (triplet >> 16) & 0xff;
    if (byteIndex < byteLength) bytes[byteIndex++] = (triplet >> 8) & 0xff;
    if (byteIndex < byteLength) bytes[byteIndex++] = triplet & 0xff;
  }

  return bytes.buffer;
}

export async function uploadClothImage(localUri: string): Promise<string> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Fotograf yuklemek icin giris yapmalisin");

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const arrayBuffer = base64ToArrayBuffer(base64);

  const ext = localUri.split("?")[0].split(".").pop()?.toLowerCase() ?? "jpg";
  const normalizedExt = ext === "jpeg" ? "jpg" : ext;
  const contentType = normalizedExt === "jpg" ? "image/jpeg" : `image/${normalizedExt}`;
  const path = `${userData.user.id}/${Date.now()}.${normalizedExt}`;

  const { error } = await supabase.storage.from("clothes").upload(path, arrayBuffer, { contentType });
  if (error) throw error;

  const { data } = supabase.storage.from("clothes").getPublicUrl(path);
  return data.publicUrl;
}

// Profil fotoğrafını Storage'dan siler (avatar.* dosyaları). Kullanıcı
// "Fotoğrafı Kaldır" dediğinde çağrılır; dosya bulunamazsa hata fırlatmaz.
export async function deleteAvatarImage(userId: string): Promise<void> {
  const { data: files, error } = await supabase.storage.from("clothes").list(userId);
  if (error) return;

  const avatarFiles = (files ?? [])
    .filter((f) => f.name.startsWith("avatar."))
    .map((f) => `${userId}/${f.name}`);
  if (avatarFiles.length === 0) return;

  await supabase.storage.from("clothes").remove(avatarFiles);
}

// Profil fotoğrafı: aynı bucket'a kullanıcı başına sabit "avatar.jpg" adıyla
// yüklenir (üzerine yazılır, eski fotoğraflar birikmez).
export async function uploadAvatarImage(localUri: string): Promise<string> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Fotograf yuklemek icin giris yapmalisin");

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const arrayBuffer = base64ToArrayBuffer(base64);

  const ext = localUri.split("?")[0].split(".").pop()?.toLowerCase() ?? "jpg";
  const normalizedExt = ext === "jpeg" ? "jpg" : ext;
  const contentType = normalizedExt === "jpg" ? "image/jpeg" : `image/${normalizedExt}`;
  const path = `${userData.user.id}/avatar.${normalizedExt}`;

  const { error } = await supabase.storage.from("clothes").upload(path, arrayBuffer, {
    contentType,
    upsert: true,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("clothes").getPublicUrl(path);
  return data.publicUrl;
}
