import { create } from "zustand";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { supabase, handleOAuthReturnUrl } from "../lib/supabase";
import { User } from "../types/user";
import { useFamilyStore } from "./familyStore";
import { useClothStore } from "./clothStore";
import { useOutfitStore } from "./outfitStore";
import { useDailyWearStore } from "./dailyWearStore";

// Artık gerçek Supabase Auth kullanılıyor:
// - login -> signInWithPassword (e-posta + sifre)
// - register -> signUp (ad bilgisi user_metadata'ya yazilir)
// - updateProfile -> updateUser (ad aninda; e-posta degisimi Supabase'in
//   varsayilan ayari geregi onay e-postasi isteyebilir)
// - signInWithProvider -> Google/Apple OAuth (expo-web-browser ile)
// Oturum bilgisi AsyncStorage'da saklanir; init() uygulama acilisinda
// kayitli oturumu geri yukler ve `isHydrated` ile bunu bildirir.

// OAuth akışı için tarayıcı oturumunu başlat (Supabase'in önerdiği desen).
WebBrowser.maybeCompleteAuthSession();

interface AuthState {
  user: User | null;
  isHydrated: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (changes: { name?: string; email?: string; avatarUrl?: string | null }) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  signInWithProvider: (provider: "google" | "apple") => Promise<void>;
  deleteAccount: () => Promise<void>;
}

function mapSupabaseUser(supabaseUser: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): User {
  const metadataName = typeof supabaseUser.user_metadata?.name === "string" ? supabaseUser.user_metadata.name : "";
  const metadataAvatar =
    typeof supabaseUser.user_metadata?.avatarUrl === "string" ? supabaseUser.user_metadata.avatarUrl : undefined;
  return {
    id: supabaseUser.id,
    name: metadataName || (supabaseUser.email?.split("@")[0] ?? ""),
    email: supabaseUser.email ?? "",
    memberSince: supabaseUser.created_at ?? new Date().toISOString(),
    avatarUrl: metadataAvatar,
  };
}

// Profil satırını (ad + fotoğraf) profiles tablosuna yaz — aile üyelerinin
// birbirini görebilmesi için gerekli. Idempotent (upsert), her oturumda güvenle çağrılır.
async function syncProfile(user: User): Promise<void> {
  try {
    await supabase.from("profiles").upsert({
      id: user.id,
      name: user.name,
      avatar_url: user.avatarUrl ?? null,
    });
  } catch (error) {
    console.warn("[authStore] profil senkronu hatası:", error instanceof Error ? error.message : error);
  }
}

// Giriş/oturum sonrası tüm verileri tazele: dolap, kombinler, giyim geçmişi,
// aile ve (varsa) aile kıyafetleri. Açılıştaki _layout hydrate'ından farklı olarak
// bu, giriş/Google dönüşü anında da çağrılır — aksi halde yeni oturumla ekranlar
// boş kalır (yalnızca aç-kapa ile dolardı).
async function refreshAllData(): Promise<void> {
  await Promise.all([
    useClothStore.getState().load(),
    useOutfitStore.getState().load(),
    useDailyWearStore.getState().load(),
    useFamilyStore.getState().load(),
  ]);
  if (useFamilyStore.getState().family) {
    await useClothStore.getState().loadFamilyClothes();
  }
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isHydrated: false,

  init: async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user ? mapSupabaseUser(data.session.user) : null;
    set({
      user,
      isHydrated: true,
    });
    if (user) {
      await syncProfile(user);
      await refreshAllData();
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ? mapSupabaseUser(session.user) : null;
      set({ user: nextUser });
      if (nextUser) {
        syncProfile(nextUser).catch(() => {});
      } else {
        // Çıkış yapıldı: aile ve aile kıyafetleri belleğini temizle.
        useFamilyStore.getState().reset();
        useClothStore.getState().clearFamilyClothes();
      }
    });
  },

  login: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await refreshAllData();
  },

  register: async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw error;
    // Proje ayarlarinda "Confirm email" aciksa oturum henuz olusmaz;
    // kullanici e-postasindaki onay linkine dokunmali.
    if (!data.session) {
      throw new Error("ONAY_GEREKLI");
    }
    await refreshAllData();
  },

  logout: async () => {
    await supabase.auth.signOut();
  },

  updateProfile: async (changes) => {
    const update: { data?: { name?: string; avatarUrl?: string | null }; email?: string } = {};
    if (changes.name !== undefined) update.data = { ...update.data, name: changes.name };
    if (changes.avatarUrl !== undefined) update.data = { ...update.data, avatarUrl: changes.avatarUrl };
    if (changes.email !== undefined) update.email = changes.email;

    const { error } = await supabase.auth.updateUser(update);
    if (error) throw error;

    // Store'daki kullanıcıyı da güncelle ki profil fotoğrafı/ad anında ekranlara yansısın.
    const { data: refreshed } = await supabase.auth.getUser();
    if (refreshed.user) {
      const updatedUser = mapSupabaseUser(refreshed.user);
      set({ user: updatedUser });
      // Aile üyelerinin yeni adı/fotoğrafı görebilmesi için profiles satırını senkronla.
      await syncProfile(updatedUser);
    }
  },

  changePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  signInWithProvider: async (provider) => {
    const redirectTo = Linking.createURL("auth-callback");
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        skipBrowserRedirect: true,
      },
    });
    if (error) throw error;
    if (!data.url) throw new Error("OAuth başlatılamadı");

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== "success" || !result.url) {
      throw new Error("Giriş iptal edildi");
    }

    // Google'dan dönen URL'deki oturum token'larını işle (implicit veya PKCE).
    await handleOAuthReturnUrl(result.url);
    await refreshAllData();

  },

  // Hesabı kalıcı olarak siler. Supabase'deki delete_my_account RPC'si
  // auth.users satırını siler; kıyafetler, kombinler, giyim geçmişi ve profil
  // on delete cascade ile temizlenir. Sonrasında oturum kapatılıp store'lar sıfırlanır.
  deleteAccount: async () => {
    const { error } = await supabase.rpc("delete_my_account");
    if (error) throw error;
    await supabase.auth.signOut();
    useFamilyStore.getState().reset();
    useClothStore.getState().clearFamilyClothes();
    set({ user: null });
  },
}));
