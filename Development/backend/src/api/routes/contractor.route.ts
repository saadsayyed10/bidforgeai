/* src\api\routes\contractor.route.ts */

import { Router } from "express";
import {
  loginContractorController,
  registerContractorController,
  getContractorProfileController,
} from "../controllers/contractor.controller";
import { protectContractorRoute } from "../../middlewares/auth.middleware";

const contractorRouter = Router();

contractorRouter.post("/signup", registerContractorController);
contractorRouter.post("/signin", loginContractorController);
contractorRouter.get(
  "/profile",
  protectContractorRoute,
  getContractorProfileController,
);

export default contractorRouter;
