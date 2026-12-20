import { Router } from "express";
import { listGames, getGame, addGame } from "../controllers/gameController.js";

const router = Router();

router.get("/", listGames);
router.post("/", addGame);
router.get("/:id", getGame);

export default router;
