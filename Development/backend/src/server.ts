import express from "express";
import cors from "cors";
import { envConfig } from "./config/env.config";
import { connectDB } from "./config/db.config";

const app = express();
const PORT = envConfig.PORT;

app.use(express.json());
app.use(cors());

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on PORT: ${PORT}`);
});
