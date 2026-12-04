import jwt from "jsonwebtoken";
import { envConfig } from "../config/env.config";

export const generateOfficerToken = (userId: string) => {
  return jwt.sign({ userId }, envConfig.JWT_SECRET!, { expiresIn: "7d" });
};

export const generateContractorToken = (userId: string) => {
  return jwt.sign({ userId }, envConfig.JWT_SECRET!, { expiresIn: "7d" });
};
