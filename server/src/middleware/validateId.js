export default function validateId(req, res, next) {
  const raw = req.params.id;
  const id = Number(raw);

  if (!raw || !Number.isInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ error: "Invalid ID: must be a positive integer" });
  }

  req.gameId = id;
  return next();
}
