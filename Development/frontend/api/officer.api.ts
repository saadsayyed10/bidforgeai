import { LoginOfficerType, RegisterOfficerType } from "@/types/officer.type";
import axios from "axios";
import { apiUrl } from "./apiUrl";

export const registerOfficerAccountAPI = async (data: RegisterOfficerType) => {
  return axios.post(`${apiUrl}/officer/signup`, data);
};

export const loginOfficerAccountAPI = async (data: LoginOfficerType) => {
  return axios.post(`${apiUrl}/officer/signup`, data);
};

export const checkOfficerUsername = async (username: string) => {
  return axios.get(`${apiUrl}/officer/check/username/${username}`);
};
