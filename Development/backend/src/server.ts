import express from "express";
import cors from "cors";
import { envConfig } from "./config/env.config";
import { connectDB } from "./config/db.config";
import apiMiddleware from "./middlewares/route.middleware";

const app = express();
const PORT = envConfig.PORT;

app.use(express.json());
app.use(cors());
app.use("/api", apiMiddleware);

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on PORT: ${PORT}`);
});
