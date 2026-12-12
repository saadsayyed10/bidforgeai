/* src\types\contractor.type.ts */

export type RegisterContractorType = {
  name: string;
  email: string;
  contact: number;
  username: string;
  agency: {
    name: string;
    yoe: number;
    location: string;
  };
  password: string;
  profilePictureUrl?: string;
};

export type LoginContractorType = {
  email: string;
  username: string;
  password: string;
};

export type UpdateContractorType = {
  name: string;
  contact: number;
  username: string;
  agency: {
    name: string;
    yoe: number;
    location: string;
  };
  profilePictureUrl?: string;
};
