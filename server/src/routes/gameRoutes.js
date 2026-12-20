import { Router } from "express";
import validateId from "../middleware/validateId.js";
import {
  listGames,
  getGame,
  addGame,
  editGame,
  removeGame,
} from "../controllers/gameController.js";

const router = Router();

router.get("/", listGames);
router.post("/", addGame);
router.get("/:id", validateId, getGame);
router.patch("/:id", validateId, editGame);
router.put("/:id", validateId, editGame);
router.delete("/:id", validateId, removeGame);

export default router;
