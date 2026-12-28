const jwt = require("jsonwebtoken");
const { JWT_SECRET, UNAUTHORIZED } = require("../utils/config");
const createError = require("../utils/createError");

module.exports = (req, res, next) => {
  const { authorization } = req.headers;

  if (
    !authorization ||
    !(
      authorization.startsWith("Bearer ") || authorization.startsWith("bearer ")
    )
  ) {
    return next(createError(UNAUTHORIZED, "Authorization required"));
  }
  const token = authorization.replace(/^[Bb]earer\s+/, "");
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return next(createError(UNAUTHORIZED, "Authorization required"));
  }
  req.user = payload;
  return next();
};
