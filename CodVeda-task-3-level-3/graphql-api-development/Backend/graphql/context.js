const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { createLoaders } = require("./loaders");

async function buildContext({ req, res }) {
  const token = req.cookies?.token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  let user = null;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      user = await User.findById(decoded.id).select("_id name email role").lean();
    } catch {
      user = null;
    }
  }

  return { req, res, user, loaders: createLoaders() };
}

module.exports = { buildContext };