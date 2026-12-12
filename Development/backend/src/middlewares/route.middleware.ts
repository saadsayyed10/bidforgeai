/* src\middlewares\route.middleware.ts */

import { Router } from "express";
import officerRouter from "../api/routes/officer.route";
import contractorRouter from "../api/routes/contractor.route";
import healthRouter from "../api/routes/health.route";

const apiMiddleware = Router();

apiMiddleware.use("/officer", officerRouter);
apiMiddleware.use("/contractor", contractorRouter);
apiMiddleware.use("/health", healthRouter);

export default apiMiddleware;
