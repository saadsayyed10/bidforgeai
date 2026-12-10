/* src\middlewares\auth.middleware.ts */

import { NextFunction, Request, Response } from "express";
import prisma from "../lib/prisma";
import jwt from "jsonwebtoken";
import { envConfig } from "../config/env.config";

export const protectOfficerRoute = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("Token is missing");
      return res
        .status(401)
        .json({ success: false, error: "Token is missing" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as {
      userId: string;
    };

    const user = await prisma.officer.findUnique({
      where: {
        id: decoded.userId,
      },
    });
    if (!user) {
      console.log("Failed to get user payload data from token");
      return res.status(401).json({
        success: false,
        error: "Failed to get user payload data from token",
      });
    }

    (req as any).user = user;

    next();
  } catch (error: any) {
    console.log(error.message);
    return res.status(401).json({ success: false, error: error.message });
  }
};

export const protectContractorRoute = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("Token is missing");
      return res
        .status(401)
        .json({ success: false, error: "Token is missing" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as {
      userId: string;
    };

    const user = await prisma.contractor.findUnique({
      where: {
        id: decoded.userId,
      },
    });
    if (!user) {
      console.log("Failed to get user payload data from token");
      return res.status(401).json({
        success: false,
        error: "Failed to get user payload data from token",
      });
    }

    (req as any).user = user;

    next();
  } catch (error: any) {
    console.log(error.message);
    return res.status(401).json({ success: false, error: error.message });
  }
};
