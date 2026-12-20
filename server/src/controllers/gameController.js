import {
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
} from "../models/gameModel.js";

export function listGames(req, res) {
  const { search, status } = req.query;

  const results = getAllGames({
    search: typeof search === "string" ? search : undefined,
    status: typeof status === "string" ? status : undefined,
  });

  return res.status(200).json(results);
}


export function getGame(req, res) {
  const game = getGameById(req.gameId);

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

export function editGame(req, res) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }

  const updated = updateGame(req.gameId, req.body);

  if (!updated) {
    return res.status(404).json({ error: "Game not found" });
  }

  return res.status(200).json(updated);
}

export function removeGame(req, res) {
  const deleted = deleteGame(req.gameId);

  if (!deleted) {
    return res.status(404).json({ error: "Game not found" });
  }

  return res.status(204).send();
}
