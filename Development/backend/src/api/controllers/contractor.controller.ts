/* src\api\controllers\contractor.controller.ts */

import { Request, Response } from "express";
import * as contractorServices from "../services/contractor.service";

/*
Method: POST
Endpoint: /api/contractor/signup
Header: None
Authentication: Not Required
*/
export const registerContractorController = async (
  req: Request,
  res: Response,
) => {
  const {
    name,
    email,
    contact,
    username,
    agency,
    password,
    profilePictureUrl,
  } = req.body;

  const data = {
    name,
    email,
    contact,
    username,
    agency,
    password,
    profilePictureUrl,
  };

  try {
    await contractorServices.registerContractorService(data);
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
Endpoint: /api/contractor/signin
Header: None
Authentication: Not Required
*/
export const loginContractorController = async (
  req: Request,
  res: Response,
) => {
  const { email, username, password } = req.body;

  const data = {
    email,
    username,
    password,
  };

  try {
    const token = await contractorServices.loginContractorService(data);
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
Endpoint: /api/contractor/profile
Header: Authorization: Bearer <token>
Authentication: Required
*/
export const getContractorProfileController = async (
  req: Request,
  res: Response,
) => {
  const contractorId = (req as any).user.id;

  try {
    const contractor =
      await contractorServices.getContractorProfileService(contractorId);
    res.status(200).json({
      success: true,
      data: contractor,
    });
  } catch (error: any) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/*
Method: GET
Endpoint: /api/contractor/username/:username
Header: None
Authentication: Not Required
*/
export const checkContractorUsernameController = async (
  req: Request,
  res: Response,
) => {
  const { username } = req.params;

  try {
    const exists = await contractorServices.checkContractorUsernameService(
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
Endpoint: /api/contractor/profile/reset-password
Header: Authorization
Authentication: Required
*/
export const resetContractorPasswordController = async (
  req: Request,
  res: Response,
) => {
  const { password, newPassword } = req.body;

  try {
    const contractorId = (req as any).user.id;
    if (!contractorId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Contractor ID was not found in token",
      });
    }

    await contractorServices.resetContractorPasswordService(
      contractorId,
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
Endpoint: /api/contractor/profile/
Header: Authorization
Authentication: Required
*/
export const updateContractorController = async (
  req: Request,
  res: Response,
) => {
  const { name, username, contact, agency, profilePictureUrl } = req.body;

  const data = { name, username, contact, agency, profilePictureUrl };

  try {
    const contractorId = (req as any).user.id;
    if (!contractorId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Officer ID was not found in token",
      });
    }

    await contractorServices.updateOfficerService(contractorId, data);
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
Method: DELETE
Endpoint: /api/contractor/profile
Header: Authorization
Authentication: Required
*/
export const deleteContractorController = async (
  req: Request,
  res: Response,
) => {
  try {
    const contractorId = (req as any).user.id;
    if (!contractorId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: Contractor ID was not found in token",
      });
    }

    await contractorServices.deleteContractorService(contractorId);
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
