import { getAllGames, getGameById, createGame } from "../models/gameModel.js";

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

export function addGame(req, res) {
  const { title, platform } = req.body || {};

  if (typeof title !== "string" || title.trim().length === 0) {
    return res
      .status(400)
      .json({ error: "Field 'title' is required and must be a non-empty string" });
  }

  if (typeof platform !== "string" || platform.trim().length === 0) {
    return res
      .status(400)
      .json({ error: "Field 'platform' is required and must be a non-empty string" });
  }

  const created = createGame(req.body);
  return res.status(201).json(created);
}
