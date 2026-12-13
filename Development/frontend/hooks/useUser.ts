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

  // hydrate: () => void;
  reset: () => void;
}

// export const useUser = create<User>((set) => ({
//   id: null,
//   name: null,
//   email: null,
//   username: null,
//   contact: null,
//   region: null,
//   branch: null,
//   agency: null,
//   profilePictureUrl: null,
//   type: null,
//   verification: null,
//   createdAt: null,
//
//   setId: (id) => {
//     localStorage.setItem("id", id);
//     set({ id });
//   },
//
//   setName: (name) => {
//     localStorage.setItem("name", name);
//     set({ name });
//   },
//
//   setEmail: (email) => {
//     localStorage.setItem("email", email);
//     set({ email });
//   },
//
//   setUsername: (username) => {
//     localStorage.setItem("username", username);
//     set({ username });
//   },
//
//   setContact: (contact) => {
//     localStorage.setItem("contact", String(contact));
//     set({ contact });
//   },
//
//   setRegion: (region) => {
//     localStorage.setItem("region", region);
//     set({ region });
//   },
//
//   setBranch: (branch) => {
//     localStorage.setItem("branch", branch);
//     set({ branch });
//   },
//
//   setAgency: (agency) => {
//     localStorage.setItem("agency", String(agency));
//     set({ agency });
//   },
//
//   setProfilePictureUrl: (profilePictureUrl) => {
//     localStorage.setItem("profilePictureUrl", profilePictureUrl);
//     set({ profilePictureUrl });
//   },
//
//   setType: (type) => {
//     localStorage.setItem("type", type);
//     set({ type });
//   },
//
//   setVerification: (verification) => {
//     localStorage.setItem("verification", String(verification));
//     set({ verification });
//   },
//
//   setCreatedAt: (createdAt) => {
//     localStorage.setItem("createdAt", createdAt);
//     set({ createdAt });
//   },
//
//   hydrate: () => {
//     if (typeof window === "undefined") return;
//
//     const id = localStorage.getItem("id");
//     const name = localStorage.getItem("name");
//     const email = localStorage.getItem("email");
//     const username = localStorage.getItem("username");
//     const contact = localStorage.getItem("contact");
//     const region = localStorage.getItem("region");
//     const branch = localStorage.getItem("branch");
//     const profilePictureUrl = localStorage.getItem("profilePictureUrl");
//     const type = localStorage.getItem("type");
//     const verification = localStorage.getItem("verification");
//     const createdAt = localStorage.getItem("createdAt");
//
//     set({
//       id: id,
//       name: name,
//       email: email,
//       username: username,
//       contact: contact !== null ? Number(contact) : null,
//       region: region,
//       branch: branch,
//       profilePictureUrl: profilePictureUrl,
//       type: type,
//       verification: verification !== null ? verification === "true" : null,
//       createdAt: createdAt,
//     });
//   },
//
//   reset: () => {
//     localStorage.removeItem("id");
//     localStorage.removeItem("name");
//     localStorage.removeItem("email");
//     localStorage.removeItem("username");
//     localStorage.removeItem("contact");
//     localStorage.removeItem("region");
//     localStorage.removeItem("branch");
//     localStorage.removeItem("profilePictureUrl");
//     localStorage.removeItem("type");
//     localStorage.removeItem("verification");
//     localStorage.removeItem("createdAt");
//
//     set({
//       id: null,
//       name: null,
//       email: null,
//       username: null,
//       contact: null,
//       region: null,
//       branch: null,
//       profilePictureUrl: null,
//       type: null,
//       verification: null,
//       createdAt: null,
//     });
//   },
// }));
//
// if (typeof window !== "undefined") {
//   useUser.getState().hydrate();
// }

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

      reset: () =>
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
        }),
    }),
    {
      name: "bidforge-user",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
