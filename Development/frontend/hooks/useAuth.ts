import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface Authentication {
  token: string | null;
  setToken: (token: string) => void;

  logout: () => void;
}

export const useAuth = create<Authentication>()(
  persist(
    (set) => ({
      token: null,

      setToken: (token) => set({ token }),

      logout: () => {
        // Clean up the pre-persist storage key so it can't be
        // mistaken for a live session by the migration below.
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }

        set({ token: null });
      },
    }),
    {
      name: "bidforge-auth",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token }),

      // One-time migration: fold the old standalone "token" key (written
      // by the previous manual localStorage code) into this store, then
      // remove it so it doesn't linger or resurrect after a logout.
      onRehydrateStorage: () => (state, error) => {
        if (error || !state || state.token || typeof window === "undefined") {
          return;
        }

        const legacyToken = localStorage.getItem("token");
        if (!legacyToken) return;

        localStorage.removeItem("token");
        state.setToken(legacyToken);
      },
    },
  ),
);
