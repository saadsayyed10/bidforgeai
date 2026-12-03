/* src\middlewares\route.middleware.ts */

import { Router } from "express";
import officerRouter from "../api/routes/officer.route";

const apiMiddleware = Router();

apiMiddleware.use("/officer", officerRouter);

export default apiMiddleware;
