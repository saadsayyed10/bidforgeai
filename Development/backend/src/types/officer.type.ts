/* src\types\officer.type.ts */

export type RegisterOfficerType = {
  name: string;
  email: string;
  contact: number;
  username: string;
  region: string;
  branch: string;
  password: string;
  profilePictureUrl?: string;
};

export type LoginOfficerType = {
  email: string;
  username: string;
  password: string;
};

export type UpdateOfficerType = {
  name: string;
  username: string;
  contact: number;
  region: string;
  branch: string;
  profilePictureUrl: string;
};
