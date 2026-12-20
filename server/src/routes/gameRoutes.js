import { Router } from "express";
import validateId from "../middleware/validateId.js";
import { listGames, getGame, addGame } from "../controllers/gameController.js";

const router = Router();

router.get("/", listGames);
router.post("/", addGame);
router.get("/:id", validateId, getGame);

export default router;
