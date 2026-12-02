import { io } from "socket.io-client";

let socket;

export function connectSocket() {
  if (!socket) {
    socket = io(process.env.REACT_APP_SOCKET_URL || "http://localhost:5000", {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  if (!socket.connected) socket.connect();
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
}
