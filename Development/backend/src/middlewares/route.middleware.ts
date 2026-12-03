/* src\middlewares\route.middleware.ts */

import { Router } from "express";
import officerRouter from "../api/routes/officer.route";
import contractorRouter from "../api/routes/contractor.route";

const apiMiddleware = Router();

apiMiddleware.use("/officer", officerRouter);
apiMiddleware.use("/contractor", contractorRouter);

export default apiMiddleware;
