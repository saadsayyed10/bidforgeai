import express from "express";
import { envConfig } from "./config/env.config";

const app = express();
const PORT = envConfig.PORT;

app.listen(PORT, () => {
  console.log(`Server running on PORT: ${PORT}`);
});
