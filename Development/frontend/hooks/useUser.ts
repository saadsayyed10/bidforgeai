import { AgencyType } from "@/types/contractor.type";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface User {
  id: string | null;
  setId: (id: string) => void;

  name: string | null;
  setName: (name: string) => void;

  email: string | null;
  setEmail: (email: string) => void;

  username: string | null;
  setUsername: (username: string) => void;

  contact: number | null;
  setContact: (contact: number) => void;

  region: string | null;
  setRegion: (region: string) => void;

  branch: string | null;
  setBranch: (branch: string) => void;

  agency: AgencyType | null;
  setAgency: (agency: AgencyType) => void;

  profilePictureUrl: string | null;
  setProfilePictureUrl: (profilePictureUrl: string) => void;

  type: string | null;
  setType: (type: string) => void;

  verification: boolean | null;
  setVerification: (verification: boolean) => void;

  createdAt: string | null;
  setCreatedAt: (createdAt: string) => void;

  reset: () => void;
}

// Standalone keys written by the previous manual localStorage code.
// Kept only so existing sessions can be migrated into the persisted
// store below (and so reset() can clean them up).
const LEGACY_KEYS = [
  "id",
  "name",
  "email",
  "username",
  "contact",
  "region",
  "branch",
  "agency",
  "profilePictureUrl",
  "type",
  "verification",
  "createdAt",
] as const;

export const useUser = create<User>()(
  persist(
    (set) => ({
      id: null,
      name: null,
      email: null,
      username: null,
      contact: null,
      region: null,
      branch: null,
      agency: null,
      profilePictureUrl: null,
      type: null,
      verification: null,
      createdAt: null,

      setId: (id) => set({ id }),
      setName: (name) => set({ name }),
      setEmail: (email) => set({ email }),
      setUsername: (username) => set({ username }),
      setContact: (contact) => set({ contact }),
      setRegion: (region) => set({ region }),
      setBranch: (branch) => set({ branch }),
      setAgency: (agency) => set({ agency }),
      setProfilePictureUrl: (profilePictureUrl) => set({ profilePictureUrl }),
      setType: (type) => set({ type }),
      setVerification: (verification) => set({ verification }),
      setCreatedAt: (createdAt) => set({ createdAt }),

      reset: () => {
        if (typeof window !== "undefined") {
          LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
        }

        set({
          id: null,
          name: null,
          email: null,
          username: null,
          contact: null,
          region: null,
          branch: null,
          agency: null,
          profilePictureUrl: null,
          type: null,
          verification: null,
          createdAt: null,
        });
      },
    }),
    {
      name: "bidforge-user",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        id: state.id,
        name: state.name,
        email: state.email,
        username: state.username,
        contact: state.contact,
        region: state.region,
        branch: state.branch,
        agency: state.agency,
        profilePictureUrl: state.profilePictureUrl,
        type: state.type,
        verification: state.verification,
        createdAt: state.createdAt,
      }),

      // One-time migration: fold the old per-field localStorage keys
      // into this store, then remove them so they don't linger or
      // resurrect the user after a reset().
      onRehydrateStorage: () => (state, error) => {
        if (error || !state || typeof window === "undefined") return;

        if (state.id) {
          // Already migrated / using the persisted store — just
          // clean up any stale legacy keys.
          LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
          return;
        }

        const id = localStorage.getItem("id");
        const name = localStorage.getItem("name");
        const email = localStorage.getItem("email");
        const username = localStorage.getItem("username");
        const contact = localStorage.getItem("contact");
        const region = localStorage.getItem("region");
        const branch = localStorage.getItem("branch");
        const profilePictureUrl = localStorage.getItem("profilePictureUrl");
        const type = localStorage.getItem("type");
        const verification = localStorage.getItem("verification");
        const createdAt = localStorage.getItem("createdAt");

        const hasLegacyData = [
          id,
          name,
          email,
          username,
          contact,
          region,
          branch,
          profilePictureUrl,
          type,
          verification,
          createdAt,
        ].some((value) => value !== null);
        if (!hasLegacyData) return;

        // The old code stored agency via String(agency), which produced
        // "[object Object]" for the object value. Only a JSON object
        // string can be recovered; anything else is unusable.
        let agency: AgencyType | null = null;
        const legacyAgency = localStorage.getItem("agency");
        if (legacyAgency?.startsWith("{")) {
          try {
            agency = JSON.parse(legacyAgency) as AgencyType;
          } catch {
            agency = null;
          }
        }

        if (id) state.setId(id);
        if (name) state.setName(name);
        if (email) state.setEmail(email);
        if (username) state.setUsername(username);
        if (contact !== null) state.setContact(Number(contact));
        if (region) state.setRegion(region);
        if (branch) state.setBranch(branch);
        if (agency) state.setAgency(agency);
        if (profilePictureUrl) state.setProfilePictureUrl(profilePictureUrl);
        if (type) state.setType(type);
        if (verification !== null) {
          state.setVerification(verification === "true");
        }
        if (createdAt) state.setCreatedAt(createdAt);

        LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
      },
    },
  ),
);
