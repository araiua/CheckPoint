import {
  VALID_STATUSES,
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
} from "../models/gameModel.js";


function validateGamePayload(payload, { isCreate = false } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return "Request body must be a JSON object";
  }

  if (isCreate || payload.title !== undefined) {
    if (typeof payload.title !== "string" || payload.title.trim().length === 0) {
      return "Field 'title' is required and must be a non-empty string";
    }
  }

  if (isCreate || payload.platform !== undefined) {
    if (
      typeof payload.platform !== "string" ||
      payload.platform.trim().length === 0
    ) {
      return "Field 'platform' is required and must be a non-empty string";
    }
  }

  if (payload.year !== undefined) {
    if (
      typeof payload.year !== "number" ||
      !Number.isInteger(payload.year) ||
      payload.year < 1970 ||
      payload.year > 2030
    ) {
      return "Field 'year' must be an integer between 1970 and 2030";
    }
  }

  if (payload.status !== undefined) {
    if (
      typeof payload.status !== "string" ||
      !VALID_STATUSES.includes(payload.status)
    ) {
      return `Field 'status' must be one of: ${VALID_STATUSES.join(", ")}`;
    }
  }

  if (payload.rating !== undefined) {
    if (
      typeof payload.rating !== "number" ||
      Number.isNaN(payload.rating) ||
      payload.rating < 0 ||
      payload.rating > 10 ||
      Math.round(payload.rating * 2) !== payload.rating * 2
    ) {
      return "Field 'rating' must be a number between 0 and 10 in 0.5 increments";
    }
  }


  if (payload.coverUrl !== undefined && typeof payload.coverUrl !== "string") {
    return "Field 'coverUrl' must be a string";
  }

  if (payload.review !== undefined && typeof payload.review !== "string") {
    return "Field 'review' must be a string";
  }

  return null;
}

export function listGames(req, res) {
  const { search, status, limit } = req.query;
  let parsedLimit;

  if (limit !== undefined && limit !== "") {
    parsedLimit = Number(limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
      return res
        .status(400)
        .json({ error: "Query parameter 'limit' must be a positive integer" });
    }
  }

  const results = getAllGames({
    search: typeof search === "string" ? search : undefined,
    status: typeof status === "string" ? status : undefined,
    limit: parsedLimit,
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
  const validationError = validateGamePayload(req.body, { isCreate: true });

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const created = createGame(req.body);
  return res.status(201).json(created);
}

export function editGame(req, res) {
  const isPut = req.method === "PUT";
  const validationError = validateGamePayload(req.body, { isCreate: isPut });

  if (validationError) {
    return res.status(400).json({ error: validationError });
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
