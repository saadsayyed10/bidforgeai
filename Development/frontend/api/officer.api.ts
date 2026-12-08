import { RegisterOfficerType } from "@/types/officer.type";
import axios from "axios";
import { apiUrl } from "./apiUrl";

export const registerOfficerAccountAPI = async (data: RegisterOfficerType) => {
  return axios.post(`${apiUrl}/officer/signup`, data);
};
