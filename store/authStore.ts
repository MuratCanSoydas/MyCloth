import { create } from "zustand";
import { User } from "../types/user";

interface AuthState {
  user: User | null;
  isHydrated: boolean;
  setHydrated: () => void;
  login: (name: string, email: string) => void;
  logout: () => void;
}

// NOT: Gerçek Google/Apple/Supabase auth yerine şimdilik mock (sahte) giriş
// kullanılıyor. Kullanıcı bir isim/email girip "Giriş Yap" dediğinde
// burada bir User objesi oluşturulup state'e yazılıyor.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isHydrated: false,

  setHydrated: () => set({ isHydrated: true }),

  login: (name, email) =>
    set({
      user: {
        id: "mock-user-1",
        name,
        email,
        memberSince: new Date().toISOString(),
      },
    }),

  logout: () => set({ user: null }),
}));
