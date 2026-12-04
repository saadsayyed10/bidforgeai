/* src\api\routes\contractor.route.ts */

import { Router } from "express";
import {
  loginContractorController,
  registerContractorController,
} from "../controllers/contractor.controller";

const contractorRouter = Router();

contractorRouter.post("/signup", registerContractorController);
contractorRouter.post("/signin", loginContractorController);

export default contractorRouter;
