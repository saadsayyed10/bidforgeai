/* src\api\services\officer.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import { RegisterOfficerType } from "../../types/officer.type";

const officerORM = prisma.officer;

export const registerOfficerService = async (data: RegisterOfficerType) => {
  const existingOfficer = await officerORM.findFirst({
    where: {
      OR: [
        { email: data.email },
        { username: data.username },
        { contact: data.contact },
      ],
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
