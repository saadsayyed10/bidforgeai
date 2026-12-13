import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface Authentication {
  token: string | null;
  setToken: (token: string) => void;

  // hydrate: () => void;
  logout: () => void;
}

// export const useAuth = create<Authentication>((set) => ({
//   token: null,

//   setToken: (token) => {
//     localStorage.setItem("token", token);
//     set({ token });
//   },

//   hydrate: () => {
//     if (typeof window === "undefined") return;

//     const token = localStorage.getItem("token");
//     set({ token });
//   },

//   logout: () => {
//     localStorage.removeItem("token");

//     set({ token: null });
//   },
// }));

// if (typeof window !== "undefined") {
//   useAuth.getState().hydrate();
// }

export const useAuth = create<Authentication>()(
  persist(
    (set) => ({
      token: null,

      setToken: (token) => set({ token }),

      logout: () => set({ token: null }),
    }),
    {
      name: "bidforge-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
