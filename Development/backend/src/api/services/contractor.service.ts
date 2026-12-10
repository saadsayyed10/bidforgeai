/* src\api\services\contractor.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import {
  LoginContractorType,
  RegisterContractorType,
} from "../../types/contractor.type";
import { generateContractorToken } from "../../lib/token";

const contractorORM = prisma.contractor;

export const registerContractorService = async (
  data: RegisterContractorType,
) => {
  const existingContractor = await contractorORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (existingContractor)
    throw new Error(
      "Your account already exists on this application, please login",
    );

  const hashPassword = await bcrypt.hash(data.password, 10);

  await contractorORM.create({
    data: {
      name: data.name,
      email: data.email,
      contact: data.contact,
      username: data.username,
      agency: data.agency,
      password: hashPassword,
      profilePictureUrl: data.profilePictureUrl,
    },
  });
};

export const loginContractorService = async (data: LoginContractorType) => {
  const contractor = await contractorORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (!contractor)
    throw new Error(
      "No account was found with this information. Please create your account",
    );

  const isValidPassword = await bcrypt.compare(
    data.password,
    contractor.password,
  );
  if (!isValidPassword)
    throw new Error(
      "Entered password is incorrect. If you have forgetten your password, please reset your password",
    );

  const token = generateContractorToken(contractor.id);

  return token;
};

export const getContractorProfileService = async (contractorId: string) => {
  const contractor = await contractorORM.findUnique({
    where: {
      id: contractorId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      contact: true,
      username: true,
      agency: true,
      profilePictureUrl: true,
      createdAt: true,
      verification: true,
    },
  });

  if (!contractor) {
    throw new Error("Contractor not found");
  }

  // Convert BigInt to number for JSON serialization
  return {
    ...contractor,
    contact: Number(contractor.contact),
  };
};

export const checkContractorUsernameService = async (username: string) => {
  const contractor = await contractorORM.findUnique({
    where: {
      username,
    },
    select: {
      id: true,
    },
  });

  return !!contractor;
};
