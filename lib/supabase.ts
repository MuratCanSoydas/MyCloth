import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Anahtarlar .env dosyasindan okunur (Expo, EXPO_PUBLIC_ ile baslayanlari
// uygulamaya gomulur). .env icindeki EXPO_PUBLIC_SUPABASE_ANON_KEY dolu olmali.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn("[supabase] .env icinde EXPO_PUBLIC_SUPABASE_ANON_KEY bos — uygulama yerel (offline) modda calismaya devam eder ama Supabase cagrilari hata verir.");
}

// Session AsyncStorage'da tutulur: uygulama kapanip acildiginda oturum hatirlanir.
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// OAuth dönüş URL'sinden (mycloth://auth-callback#access_token=... veya
// ...?code=...) oturum bilgisini çözüp Supabase oturumunu kurar.
// Sürümden bağımsız çalışır: implicit (#access_token) ve PKCE (?code) akışlarını destekler.
export async function handleOAuthReturnUrl(url: string): Promise<void> {
  const hashIndex = url.indexOf("#");
  const queryIndex = url.indexOf("?");
  const firstIndex = hashIndex >= 0 ? hashIndex : queryIndex;
  const raw = firstIndex >= 0 ? url.slice(firstIndex + 1) : "";
  const params = new URLSearchParams(raw);

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  const code = params.get("code");

  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error) throw error;
    return;
  }
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }
  throw new Error("Geçersiz OAuth yanıtı");
}
