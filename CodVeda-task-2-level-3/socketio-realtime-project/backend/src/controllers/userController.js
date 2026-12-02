const User = require("../models/User");

exports.listUsers = async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select("name email")
    .sort({ name: 1 })
    .limit(100);
  res.json({ users });
};
