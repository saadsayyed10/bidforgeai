/* src\api\routes\contractor.route.ts */

import { Router } from "express";
import { registerContractorController } from "../controllers/contractor.controller";

const contractorRouter = Router();

contractorRouter.post("/signup", registerContractorController);

export default contractorRouter;
