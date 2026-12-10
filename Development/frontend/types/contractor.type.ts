export type AgencyType = {
  name: string;
  yoe: string;
  location: string;
};

export interface RegisterContractorType {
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
}

export interface LoginContractorType {
  email: string;
  username: string;
  password: string;
}
