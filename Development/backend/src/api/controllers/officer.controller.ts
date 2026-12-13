/* src\api\controllers\officer.controller.ts */

import { Request, Response } from "express";
import * as officerServices from "../services/officer.service";

/*
Method: POST
Endpoint: /api/officer/signup
Header: None
Authentication: Not Required
*/
export const registerOfficerController = async (
  req: Request,
  res: Response,
) => {
  const {
    name,
    email,
    contact,
    username,
    region,
    branch,
    password,
    profilePictureUrl,
  } = req.body;

  const data = {
    name,
    email,
    contact,
    username,
    region,
    branch,
    password,
    profilePictureUrl,
  };

  try {
    await officerServices.registerOfficerService(data);
    res.status(201).json({
      success: true,
      message:
        "Your account has been created successfully. Please wait until our Team verify you",
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: POST
Endpoint: /api/officer/signin
Header: None
Authentication: Not Required
*/
export const loginOfficerController = async (req: Request, res: Response) => {
  const { email, username, password } = req.body;

  const data = {
    email,
    username,
    password,
  };

  try {
    const token = await officerServices.loginOfficerService(data);
    res.status(200).json({
      success: true,
      token,
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: GET
Endpoint: /api/officer/profile
Header: Authorization: Bearer <token>
Authentication: Required
*/
export const getOfficerProfileController = async (
  req: Request,
  res: Response,
) => {
  const officerId = (req as any).user.id;

  try {
    const officer = await officerServices.getOfficerProfileService(officerId);
    res.status(200).json({
      success: true,
      data: officer,
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: GET
Endpoint: /api/officer/check/username/:username
Header: None
Authentication: Not Required
*/
export const checkOfficerUsernameController = async (
  req: Request,
  res: Response,
) => {
  const { username } = req.params;

  try {
    const exists = await officerServices.checkOfficerUsernameService(
      username as string,
    );
    res.status(200).json({
      success: true,
      data: { exists },
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: PUT
Endpoint: /api/officer/profile/reset-password
Header: Authorization
Authentication: Required
*/
export const resetOfficerPasswordController = async (
  req: Request,
  res: Response,
) => {
  const { password, newPassword } = req.body;

  try {
    const officerId = (req as any).user.id;
    if (!officerId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Officer ID was not found in token",
      });
    }

    await officerServices.resetOfficerPasswordService(
      officerId,
      password,
      newPassword,
    );
    res.status(200).json({
      success: true,
      message: "Your password has been changed successfully",
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: PUT
Endpoint: /api/officer/profile
Header: Authorization
Authentication: Required
*/
export const updateOfficerController = async (req: Request, res: Response) => {
  const { name, username, contact, region, branch, profilePictureUrl } =
    req.body;

  const data = { name, username, contact, region, branch, profilePictureUrl };

  try {
    const officerId = (req as any).user.id;
    if (!officerId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Officer ID was not found in token",
      });
    }

    await officerServices.updateOfficerService(officerId, data);
    res.status(200).json({
      success: true,
      message: "Your profile has been updated successfully",
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: DELELTE
Endpoint: /api/officer/profile
Header: Authorization
Authentication: Required
*/
export const deleteOfficerController = async (req: Request, res: Response) => {
  try {
    const officerId = (req as any).user.id;
    if (!officerId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Officer ID was not found in token",
      });
    }

    await officerServices.deleteOfficerService(officerId);
    res.status(200).json({
      success: true,
      message:
        "Your profile has been deleted permanently and will not be recovered in any circumstances",
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};
