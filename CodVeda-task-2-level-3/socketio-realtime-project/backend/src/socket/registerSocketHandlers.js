const mongoose = require("mongoose");
const Message = require("../models/Message");
const Notification = require("../models/Notification");

const userRoom = (id) => `user:${id}`;

module.exports = function registerSocketHandlers(io) {
  // Track connected sockets per user so multiple tabs/devices work correctly.
  const socketsByUser = new Map();

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    socket.join(userRoom(userId));

    const count = socketsByUser.get(userId) || 0;
    socketsByUser.set(userId, count + 1);

    if (count === 0) socket.broadcast.emit("user:online", { userId });

    socket.emit("presence:initial", {
      onlineUserIds: Array.from(socketsByUser.keys()),
    });

    socket.on("message:send", async (payload = {}, callback) => {
      try {
        const receiverId = String(payload.receiverId || "");
        const text = String(payload.text || "").trim();

        if (!mongoose.isValidObjectId(receiverId) || receiverId === userId) {
          return callback?.({ ok: false, message: "Invalid recipient" });
        }
        if (!text || text.length > 4000) {
          return callback?.({ ok: false, message: "Message must be 1–4000 characters" });
        }

        const message = await Message.create({
          sender: socket.user._id,
          receiver: receiverId,
          text,
        });

        const populated = await Message.findById(message._id)
          .populate("sender", "name email")
          .populate("receiver", "name email");

        // Deliver only to the two participants, including sender's other tabs.
        io.to(userRoom(userId)).to(userRoom(receiverId)).emit("message:new", populated);

        const notification = await Notification.create({
          recipient: receiverId,
          sender: socket.user._id,
          type: "message",
          text: `${socket.user.name} sent you a message`,
          relatedMessage: message._id,
        });
        const populatedNotification = await Notification.findById(notification._id)
          .populate("sender", "name");

        io.to(userRoom(receiverId)).emit("notification:new", populatedNotification);
        callback?.({ ok: true, message: populated });
      } catch (error) {
        console.error("message:send failed:", error.message);
        callback?.({ ok: false, message: "Could not send message" });
      }
    });

    socket.on("typing:start", ({ receiverId } = {}) => {
      if (mongoose.isValidObjectId(receiverId) && receiverId !== userId) {
        socket.to(userRoom(receiverId)).emit("typing:start", { userId });
      }
    });

    socket.on("typing:stop", ({ receiverId } = {}) => {
      if (mongoose.isValidObjectId(receiverId) && receiverId !== userId) {
        socket.to(userRoom(receiverId)).emit("typing:stop", { userId });
      }
    });

    socket.on("disconnect", () => {
      const remaining = (socketsByUser.get(userId) || 1) - 1;
      if (remaining <= 0) {
        socketsByUser.delete(userId);
        io.emit("user:offline", { userId });
      } else {
        socketsByUser.set(userId, remaining);
      }
    });
  });
};
