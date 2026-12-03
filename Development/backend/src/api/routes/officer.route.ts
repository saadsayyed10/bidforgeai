/* src\api\routes\officer.route.ts */

import { Router } from "express";
import { registerOfficerController } from "../controllers/officer.controller";

const officerRouter = Router();

officerRouter.post("/signup", registerOfficerController);

export default officerRouter;
