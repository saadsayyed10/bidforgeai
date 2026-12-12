/* src\api\services\officer.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";

import type {
  LoginOfficerType,
  RegisterOfficerType,
  UpdateOfficerType,
} from "../../types/officer.type";

import { generateOfficerToken } from "../../lib/token";

// Short alias so we don't have to type prisma.officer and prisma.contractor everywhere below
const officerORM = prisma.officer;
const contractorORM = prisma.contractor;

// Handles officer registration - creates a new account if one doesn't already exist
export const registerOfficerService = async (data: RegisterOfficerType) => {
  // Check if an officer is already registered with this email or username
  const existingOfficer = await officerORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  // If found, tell them to login instead of registering again
  if (existingOfficer)
    throw new Error(
      "Your account already exists on this application, please login",
    );

  const [existingOfficerUsername, existingContractorUsername] =
    await Promise.all([
      officerORM.findFirst({
        where: {
          username: data.username,
        },
        select: {
          id: true,
        },
      }),
      contractorORM.findFirst({
        where: {
          username: data.username,
        },
        select: {
          id: true,
        },
      }),
    ]);

  if (existingOfficerUsername || existingContractorUsername) {
    throw new Error("This username is already taken");
  }

  const [existingOfficerContact, existingContractorContact] = await Promise.all(
    [
      officerORM.findFirst({
        where: {
          contact: data.contact,
        },
        select: {
          id: true,
        },
      }),
      contractorORM.findFirst({
        where: {
          contact: data.contact,
        },
        select: {
          id: true,
        },
      }),
    ],
  );

  if (existingOfficerContact || existingContractorContact) {
    throw new Error(
      "This mobile number has already been used by another account",
    );
  }

  // Hash the password before saving it - we never store it in plain text
  const hashPassword = await bcrypt.hash(data.password, 10);

  // Save the new officer to the database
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

// Handles officer login - verifies the account and password, then returns a token
export const loginOfficerService = async (data: LoginOfficerType) => {
  // Look up the officer by email or username (whichever they entered)
  const officer = await officerORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  // No matching account found, so they need to register first
  if (!officer)
    throw new Error(
      "No account was found with this information. Please create your account",
    );

  // Compare the entered password with the hashed password stored in the DB
  const isValidPassword = await bcrypt.compare(data.password, officer.password);
  if (!isValidPassword)
    throw new Error(
      "Entered password is incorrect. If you have forgetten your password, please reset your password",
    );

  // Password is correct, generate a token for this session
  const token = generateOfficerToken(officer.id);

  return token;
};

// Fetches an officer's profile details by their id
export const getOfficerProfileService = async (officerId: string) => {
  // Only select the fields we want to return - note the password is deliberately left out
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
      type: true,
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

// Checks whether a username is already taken - used before registration
export const checkOfficerUsernameService = async (username: string) => {
  // We only need the id here, just to know if a matching officer exists
  const officer = await officerORM.findUnique({
    where: {
      username,
    },
    select: {
      id: true,
    },
  });

  // Return true if found, false otherwise
  return !!officer;
};

// Handles resetting an officer's password - they have to enter their current password first
export const resetOfficerPasswordService = async (
  officerId: string,
  password: string,
  newPassword: string,
) => {
  // Get the officer so we can check their current password against the one they entered
  const officer = await officerORM.findUnique({
    where: {
      id: officerId,
    },
  });

  // Compare the entered current password with the hashed password stored in the DB
  const isValidPassword = await bcrypt.compare(password, officer?.password!);
  if (!isValidPassword) {
    throw new Error("Entered password does not match the current password");
  }

  // Current password matches, so hash the new one before saving it
  const hashPassword = await bcrypt.hash(newPassword, 10);

  // Update the officer's password in the database
  await officerORM.update({
    where: {
      id: officerId,
    },
    data: {
      password: hashPassword,
    },
  });
};

// Handles updating an officer's profile details
export const updateOfficerService = async (
  officerId: string,
  data: UpdateOfficerType,
) => {
  // Check if another account already uses this username - we exclude this officer
  // themselves (id: { not: officerId }) so keeping their own username is not a problem.
  // We check both officers and contractors, and run the two lookups together to save time
  const [existingOfficerUsername, existingContractorUsername] =
    await Promise.all([
      officerORM.findFirst({
        where: {
          username: data.username,
          id: { not: officerId },
        },
        select: {
          id: true,
        },
      }),
      contractorORM.findFirst({
        where: {
          username: data.username,
        },
        select: {
          id: true,
        },
      }),
    ]);

  if (existingOfficerUsername || existingContractorUsername) {
    throw new Error("This username is already taken");
  }

  // Same check for the mobile number - make sure no other officer or contractor is using it
  const [existingOfficerContact, existingContractorContact] = await Promise.all(
    [
      officerORM.findFirst({
        where: {
          contact: data.contact,
          id: { not: officerId },
        },
        select: {
          id: true,
        },
      }),
      contractorORM.findFirst({
        where: {
          contact: data.contact,
        },
        select: {
          id: true,
        },
      }),
    ],
  );

  if (existingOfficerContact || existingContractorContact) {
    throw new Error(
      "This mobile number has already been used by another account",
    );
  }

  // Both checks passed, so save the updated details
  await officerORM.update({
    where: {
      id: officerId,
    },
    data: {
      name: data.name,
      username: data.username,
      contact: data.contact,
      region: data.region,
      branch: data.branch,
      profilePictureUrl: data.profilePictureUrl,
    },
  });
};

// Handles permanet deletion of an officer's account
export const deleteOfficerService = async (officerId: string) => {
  // Get the ID from the token and delete the user from the database
  await officerORM.delete({
    where: {
      id: officerId,
    },
  });
};
