/* src\api\services\contractor.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import { RegisterContractorType } from "../../types/contractor.type";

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
