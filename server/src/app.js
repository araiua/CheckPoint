import express from "express";
import logger from "./middleware/logger.js";
import gameRoutes from "./routes/gameRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandlers.js";

const app = express();

app.use(express.json());
app.use(logger);

app.use("/api/games", gameRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;