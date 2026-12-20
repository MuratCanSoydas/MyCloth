import { DailyWear } from "../../types/dailyWear";
import { Outfit } from "../../types/outfit";

// Giyim geçmişi, günlük kayıtlardan (daily_wears) anlık olarak hesaplanır;
// ayrı bir "son giyilme" alanı tutulmaz. Kayıtlar "yyyy-MM-dd" formatında
// olduğu için string karşılaştırması tarih sırasıyla aynıdır.

// Her kıyafet için en son giyildiği tarih (clothId -> "yyyy-MM-dd").
export function getLastWornByCloth(dailyWears: DailyWear[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const record of dailyWears) {
    for (const clothId of record.clothIds) {
      const prev = map.get(clothId);
      if (!prev || record.date > prev) map.set(clothId, record.date);
    }
  }
  return map;
}

// Bir kombin, kombindeki TÜM kıyafetlerin aynı gün giyildiği en son tarihte
// giyilmiş sayılır (kombin ayrıca kaydedilmediği için günlük kayıtlardan türetilir).
export function getOutfitLastWorn(outfit: Outfit, dailyWears: DailyWear[]): string | null {
  if (outfit.clothIds.length === 0) return null;
  let last: string | null = null;
  for (const record of dailyWears) {
    if (last && record.date <= last) continue;
    if (outfit.clothIds.every((id) => record.clothIds.includes(id))) last = record.date;
  }
  return last;
}

export function getOutfitLastWornMap(outfits: Outfit[], dailyWears: DailyWear[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const outfit of outfits) {
    const last = getOutfitLastWorn(outfit, dailyWears);
    if (last) map.set(outfit.id, last);
  }
  return map;
}
