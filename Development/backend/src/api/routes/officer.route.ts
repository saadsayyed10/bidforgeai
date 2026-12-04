/* src\api\routes\officer.route.ts */

import { Router } from "express";
import {
  loginOfficerController,
  registerOfficerController,
} from "../controllers/officer.controller";

const officerRouter = Router();

officerRouter.post("/signup", registerOfficerController);
officerRouter.post("/signin", loginOfficerController);

export default officerRouter;
