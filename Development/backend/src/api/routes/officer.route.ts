/* src\api\routes\officer.route.ts */

import { Router } from "express";
import {
  loginOfficerController,
  registerOfficerController,
  getOfficerProfileController,
  checkOfficerUsernameController,
  resetOfficerPasswordController,
  updateOfficerController,
  deleteOfficerController,
} from "../controllers/officer.controller";

import { protectOfficerRoute } from "../../middlewares/auth.middleware";

const officerRouter = Router();

officerRouter.post("/signup", registerOfficerController);
officerRouter.post("/signin", loginOfficerController);

officerRouter.get("/profile", protectOfficerRoute, getOfficerProfileController);
officerRouter.get("/check/username/:username", checkOfficerUsernameController);

officerRouter.put(
  "/profile/reset-password",
  protectOfficerRoute,
  resetOfficerPasswordController,
);
officerRouter.put("/profile", protectOfficerRoute, updateOfficerController);

officerRouter.delete("/profile", protectOfficerRoute, deleteOfficerController);

export default officerRouter;
