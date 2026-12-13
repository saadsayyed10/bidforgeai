import { LoginOfficerType, RegisterOfficerType } from "@/types/officer.type";
import axios from "axios";
import { apiUrl } from "./apiUrl";

export const registerOfficerAccountAPI = async (data: RegisterOfficerType) => {
  return axios.post(`${apiUrl}/officer/signup`, data);
};

export const loginOfficerAccountAPI = async (data: LoginOfficerType) => {
  return axios.post(`${apiUrl}/officer/signin`, data);
};

export const fetchOfficerAccountAPI = async (token: string) => {
  return axios.get(`${apiUrl}/officer/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const resetOfficerPasswordAPI = async (
  password: string,
  newPassword: string,
  token: string,
) => {
  return axios.put(
    `${apiUrl}/officer/profile/reset-password`,
    { password, newPassword },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
};

export const deleteOfficerAccountAPI = async (token: string) => {
  return axios.delete(`${apiUrl}/officer/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
