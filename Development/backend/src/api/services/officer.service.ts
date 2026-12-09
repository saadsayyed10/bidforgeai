/* src\api\services\officer.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import {
  LoginOfficerType,
  RegisterOfficerType,
} from "../../types/officer.type";
import { generateOfficerToken } from "../../lib/token";

const officerORM = prisma.officer;

export const registerOfficerService = async (data: RegisterOfficerType) => {
  const existingOfficer = await officerORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (existingOfficer)
    throw new Error(
      "Your account already exists on this application, please login",
    );

  const hashPassword = await bcrypt.hash(data.password, 10);

  await officerORM.create({
    data: {
      name: data.name,
      email: data.email,
      contact: data.contact,
      username: data.username,
      region: data.region,
      branch: data.branch,
      password: hashPassword,
      profilePictureUrl: data.profilePictureUrl,
    },
  });
};

export const loginOfficerService = async (data: LoginOfficerType) => {
  const officer = await officerORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (!officer)
    throw new Error(
      "No account was found with this information. Please create your account",
    );

  const isValidPassword = await bcrypt.compare(data.password, officer.password);
  if (!isValidPassword)
    throw new Error(
      "Entered password is incorrect. If you have forgetten your password, please reset your password",
    );

  if (officer?.verification === false)
    throw new Error(
      "Your account is in verification, please wait until we approve it in 24 to 72 hours",
    );

  const token = generateOfficerToken(officer.id);

  return token;
};

export const getOfficerProfileService = async (officerId: string) => {
  const officer = await officerORM.findUnique({
    where: {
      id: officerId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      contact: true,
      username: true,
      region: true,
      branch: true,
      profilePictureUrl: true,
      createdAt: true,
      verification: true,
    },
  });

  if (!officer) {
    throw new Error("Officer not found");
  }

  // Convert BigInt to number for JSON serialization
  return {
    ...officer,
    contact: Number(officer.contact),
  };
};

export const checkOfficerUsernameService = async (username: string) => {
  const officer = await officerORM.findUnique({
    where: {
      username,
    },
    select: {
      id: true,
    },
  });

  return !!officer;
};
