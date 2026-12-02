const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const User = require("../models/User");

async function authenticateSocket(socket, next) {
  try {
    const cookies = cookie.parse(socket.handshake.headers.cookie || "");
    const token = cookies.token;
    if (!token) return next(new Error("Authentication required"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id name email");
    if (!user) return next(new Error("User no longer exists"));
    socket.user = user;
    next();
  } catch (_error) {
    next(new Error("Invalid or expired authentication token"));
  }
}

module.exports = { authenticateSocket };
