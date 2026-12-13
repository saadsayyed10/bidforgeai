import axios from "axios";
import { apiUrl } from "./apiUrl";
import {
  LoginContractorType,
  RegisterContractorType,
} from "@/types/contractor.type";

export const registerContractorAccountAPI = async (
  data: RegisterContractorType,
) => {
  return axios.post(`${apiUrl}/contractor/signup`, data);
};

export const loginContractorAccountAPI = async (data: LoginContractorType) => {
  return axios.post(`${apiUrl}/contractor/signin`, data);
};

export const fetchContractorAccountAPI = async (token: string) => {
  return axios.get(`${apiUrl}/contractor/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const resetContractorPasswordAPI = async (
  password: string,
  newPassword: string,
  token: string,
) => {
  return axios.put(
    `${apiUrl}/contractor/profile/reset-password`,
    { password, newPassword },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
};

export const deleteContractorAccountAPI = async (token: string) => {
  return axios.delete(`${apiUrl}/contractor/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
