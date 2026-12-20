import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import logger from "./middleware/logger.js";
import gameRoutes from "./routes/gameRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandlers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.join(__dirname, "../../client");

const app = express();

app.use(express.json());
app.use(logger);

app.use(express.static(clientDir));

app.use("/api/games", gameRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;