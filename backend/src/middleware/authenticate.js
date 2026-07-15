const ApiError = require("../utils/ApiError");
const { verifyToken } = require("../utils/jwt");

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return next(ApiError.unauthorized("Missing authentication token"));
  }

  try {
    const payload = verifyToken(token);
    req.auth = { userId: payload.userId };
    return next();
  } catch {
    return next(ApiError.unauthorized("Invalid or expired token"));
  }
}

module.exports = authenticate;
