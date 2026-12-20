// Supabase implementasyonlari kullaniliyor. Veriler artik bulutta, kullaniciya
// özel (RLS ile korumali) tablolarda tutuluyor. Eski yerel (AsyncStorage)
// implementasyonlar *.local.ts dosyalarinda duruyor; geri donmek istenirse
// asagidaki exportlari local versiyonlarla degistirmek yeterli.

import { supabaseClothRepository } from "./clothRepository.supabase";
import { supabaseOutfitRepository } from "./outfitRepository.supabase";
import { supabaseDailyWearRepository } from "./dailyWearRepository.supabase";
import { supabaseFamilyRepository } from "./familyRepository.supabase";

export const clothRepository = supabaseClothRepository;
export const outfitRepository = supabaseOutfitRepository;
export const dailyWearRepository = supabaseDailyWearRepository;
export const familyRepository = supabaseFamilyRepository;

export * from "./types";
