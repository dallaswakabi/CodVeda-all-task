const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, enum: ["message", "system"], default: "message" },
  text: { type: String, required: true, maxlength: 300 },
  readAt: { type: Date, default: null },
  relatedMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);
