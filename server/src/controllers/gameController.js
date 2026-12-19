import { getAllGames, getGameById } from "../models/gameModel.js";

export function listGames(req, res) {
  const results = getAllGames();
  return res.status(200).json(results);
}

export function getGame(req, res) {
  const id = Number(req.params.id);
  const game = getGameById(id);

  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  return res.status(200).json(game);
}
