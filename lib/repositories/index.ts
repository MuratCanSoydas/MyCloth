// Şu an "local" (AsyncStorage tabanlı) implementasyonlar kullanılıyor.
// İleride Supabase'e geçilirken sadece bu dosyadaki importlar
// (örn. `supabaseClothRepository`) ile değiştirilecek; store'lar ve
// ekranlar bu dosyadan export edilen isimleri kullandığı için
// başka hiçbir yerde değişiklik yapmaya gerek kalmayacak.

import { localClothRepository } from "./clothRepository.local";
import { localOutfitRepository } from "./outfitRepository.local";
import { localDailyWearRepository } from "./dailyWearRepository.local";

export const clothRepository = localClothRepository;
export const outfitRepository = localOutfitRepository;
export const dailyWearRepository = localDailyWearRepository;

export * from "./types";
