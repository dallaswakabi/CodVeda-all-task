const mongoose = require("mongoose");
const Message = require("../models/Message");

exports.getConversation = async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: "Invalid user ID" });

  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: userId },
      { sender: userId, receiver: req.user._id },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("sender", "name email")
    .populate("receiver", "name email");

  res.json({ messages: messages.reverse() });
};
