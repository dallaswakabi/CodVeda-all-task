const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify JWT and authenticate user
exports.protect = async (req, res, next) => {
  try {
    const token = req?.cookies?.token;
    if (!token) {
      console.log("not token")
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded?.id);
    if (!user) {
      return res.status(401).json({
        message: "User no longer exists",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.log(error.stack)
    return res.status(401).json({
      message: "Invalid or expired authentication token",
    });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};
