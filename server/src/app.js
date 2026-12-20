import express from "express";
import logger from "./middleware/logger.js";
import gameRoutes from "./routes/gameRoutes.js";

const app = express();

app.use(express.json());
app.use(logger);

app.use("/api/games", gameRoutes);

export default app;
