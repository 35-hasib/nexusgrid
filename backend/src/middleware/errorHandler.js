const ApiError = require("../utils/ApiError");

function errorHandler(err, req, res, _next) {
  if (err.message && err.message.startsWith("CORS blocked")) {
    return res.status(403).json({
      error: { message: "CORS error: origin not allowed" },
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        ...(err.details && { details: err.details }),
      },
    });
  }

  if (err.code === "P2002") {
    const field = err.meta?.target?.[0] || "field";
    return res.status(409).json({
      error: { message: `A record with this ${field} already exists` },
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      error: { message: "Record not found" },
    });
  }

  if (err.code === "P2003") {
    return res.status(400).json({
      error: { message: "Related record not found" },
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    error: { message: "Internal server error" },
  });
}

module.exports = errorHandler;
