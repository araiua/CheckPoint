export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  console.error("Unhandled server error:", err.message);
  return res.status(500).json({ error: "Internal server error" });
}