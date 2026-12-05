/* src\api\routes\officer.route.ts */

import { Router } from "express";
import {
  loginOfficerController,
  registerOfficerController,
  getOfficerProfileController,
} from "../controllers/officer.controller";
import { protectOfficerRoute } from "../../middlewares/auth.middleware";

const officerRouter = Router();

officerRouter.post("/signup", registerOfficerController);
officerRouter.post("/signin", loginOfficerController);
officerRouter.get("/profile", protectOfficerRoute, getOfficerProfileController);

export default officerRouter;
