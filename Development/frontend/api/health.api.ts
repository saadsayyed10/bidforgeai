import axios from "axios";
import { apiUrl } from "./apiUrl";

export const healthCheckAPI = async () => {
  return axios.get(`${apiUrl}/health`);
};
