/* src\types\officer.type.ts */

export interface RegisterOfficerType {
  name: string;
  email: string;
  contact: number;
  username: string;
  region: string;
  branch: string;
  password: string;
  profilePictureUrl?: string;
}

export interface LoginOfficerType {
  email: string;
  username: string;
  password: string;
}
