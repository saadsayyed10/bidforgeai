/* src\api\services\contractor.service.ts */

import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import {
  LoginContractorType,
  RegisterContractorType,
  UpdateContractorType,
} from "../../types/contractor.type";
import { generateContractorToken } from "../../lib/token";

// Short alias so we don't have to type prisma.contractor and prisma.officer everywhere below
const contractorORM = prisma.contractor;
const officerORM = prisma.officer;

// Handles contractor registration - creates a new account if one doesn't already exist
export const registerContractorService = async (
  data: RegisterContractorType,
) => {
  // Check if a contractor is already registered with this email or username
  const existingContractor = await contractorORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  // If found, tell them to login instead of registering again
  if (existingContractor)
    throw new Error(
      "Your account already exists on this application, please login",
    );

  const [existingOfficerUsername, existingContractorUsername] =
    await Promise.all([
      contractorORM.findFirst({
        where: {
          username: data.username,
        },
        select: {
          id: true,
        },
      }),
      officerORM.findFirst({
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
      contractorORM.findFirst({
        where: {
          contact: data.contact,
        },
        select: {
          id: true,
        },
      }),
      officerORM.findFirst({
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

  // Save the new contractor to the database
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

// Handles contractor login - verifies the account and password, then returns a token
export const loginContractorService = async (data: LoginContractorType) => {
  // Look up the contractor by email or username (whichever they entered)
  const contractor = await contractorORM.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  // No matching account found, so they need to register first
  if (!contractor)
    throw new Error(
      "No account was found with this information. Please create your account",
    );

  // Compare the entered password with the hashed password stored in the DB
  const isValidPassword = await bcrypt.compare(
    data.password,
    contractor.password,
  );
  if (!isValidPassword)
    throw new Error(
      "Entered password is incorrect. If you have forgetten your password, please reset your password",
    );

  // Password is correct, generate a token for this session
  const token = generateContractorToken(contractor.id);

  return token;
};

// Fetches a contractor's profile details by their id
export const getContractorProfileService = async (contractorId: string) => {
  // Only select the fields we want to return - note the password is deliberately left out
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
      type: true,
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

// Checks whether a username is already taken - used before registration
export const checkContractorUsernameService = async (username: string) => {
  // We only need the id here, just to know if a matching contractor exists
  const contractor = await contractorORM.findUnique({
    where: {
      username,
    },
    select: {
      id: true,
    },
  });

  // Return true if found, false otherwise
  return !!contractor;
};

// Handles resetting a contractor's password - they have to enter their current password first
export const resetContractorPasswordService = async (
  contractorId: string,
  password: string,
  newPassword: string,
) => {
  // Get the contractor so we can check their current password against the one they entered
  const contractor = await contractorORM.findUnique({
    where: {
      id: contractorId,
    },
  });

  // Compare the entered current password with the hashed password stored in the DB
  const isValidPassword = await bcrypt.compare(password, contractor?.password!);
  if (!isValidPassword) {
    throw new Error("Entered password does not match the current password");
  }

  // Current password matches, so hash the new one before saving it
  const hashPassword = await bcrypt.hash(newPassword, 10);

  // Update the contractor's password in the database
  await contractorORM.update({
    where: {
      id: contractorId,
    },
    data: {
      password: hashPassword,
    },
  });
};

// Handles updating an contractors's profile details
export const updateOfficerService = async (
  contractorId: string,
  data: UpdateContractorType,
) => {
  // Check if another account already uses this username - we exclude this officer
  // themselves (id: { not: officerId }) so keeping their own username is not a problem.
  // We check both officers and contractors, and run the two lookups together to save time
  const [existingOfficerUsername, existingContractorUsername] =
    await Promise.all([
      contractorORM.findFirst({
        where: {
          username: data.username,
          id: { not: contractorId },
        },
        select: {
          id: true,
        },
      }),
      officerORM.findFirst({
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
      contractorORM.findFirst({
        where: {
          contact: data.contact,
          id: { not: contractorId },
        },
        select: {
          id: true,
        },
      }),
      officerORM.findFirst({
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
  await contractorORM.update({
    where: {
      id: contractorId,
    },
    data: {
      name: data.name,
      username: data.username,
      contact: data.contact,
      agency: data.agency,
      profilePictureUrl: data.profilePictureUrl,
    },
  });
};

// Handles permanent deletion of a contractor's account
export const deleteContractorService = async (contractorId: string) => {
  // Get the ID from the token and delete the user from the database
  await contractorORM.delete({
    where: {
      id: contractorId,
    },
  });
};
