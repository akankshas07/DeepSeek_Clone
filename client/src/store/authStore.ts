import api from "@/lib/api";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  email: string;
  profilePicture: string;
  provider: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  userProfile: () => Promise<void>;
  setUser: (user: User) => void;
  setError: (error: any) => void;
}

export const userAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
  try {
    set({ error: null, isLoading: true });
    const { data } = await api.post("/auth/login", { email, password });
    set({ user: data.user, isAuthenticated: true, isLoading: false });
    return data; // ✅ IMPORTANT
  } catch (error: any) {
    set({
      error: error.response?.data?.error || "Login failed",
      isLoading: false,
    });
    throw error.response?.data?.error || "Login failed"; // ✅ REQUIRED
  }
},


     register: async (name, email, password) => {
  try {
    set({ error: null, isLoading: true });
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    set({ user: data.user, isAuthenticated: true, isLoading: false });
    return data; // ✅ IMPORTANT
  } catch (error: any) {
    set({
      error: error.response?.data?.error || "Register failed",
      isLoading: false,
    });
    throw error.response?.data?.error || "Register failed"; // ✅ REQUIRED
  }
},


      logout: async () => {
        try {
          await api.post("/auth/logout");
        } finally {
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      },

      // 👇 silent fetch (NO loading)
      userProfile: async () => {
        try {
          const { data } = await api.get("/auth/me");
          set({ user: data.user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      setUser: (user) => set({ user, isAuthenticated: true }),
      setError: (error) => set({ error }),
    }),
    {
      name: "user-storage",
      skipHydration: true,
      partialize: (state) => ({
        user: state.user,
      }),
    }
  )
);
