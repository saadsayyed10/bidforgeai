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
