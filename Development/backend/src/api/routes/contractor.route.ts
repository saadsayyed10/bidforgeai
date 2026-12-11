/* src\api\routes\contractor.route.ts */

import { Router } from "express";
import {
  loginContractorController,
  registerContractorController,
  getContractorProfileController,
  checkContractorUsernameController,
  resetContractorPasswordController,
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
contractorRouter.get(
  "/check/username/:username",
  checkContractorUsernameController,
);

contractorRouter.put(
  "/profile/reset-password",
  protectContractorRoute,
  resetContractorPasswordController,
);

export default contractorRouter;
