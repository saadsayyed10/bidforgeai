import { Router, Response } from "express";

const healthRouter = Router();

healthRouter.get("/", (_, res: Response) => {
  res
    .status(200)
    .json({ status: "ok", today: new Date().toISOString().split("T")[0] });
});

export default healthRouter;
