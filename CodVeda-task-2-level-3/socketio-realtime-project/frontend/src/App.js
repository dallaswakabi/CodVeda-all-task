import React, { useEffect, useMemo, useState } from "react";
import api from "./api";
import { connectSocket, disconnectSocket } from "./socket";

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, form);
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand-mark">S</div>
        <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
        <p>Real-time messages and notifications</p>
        {mode === "register" && (
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}
        <input
          required
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          minLength="8"
          type="password"
          placeholder="Password (8+ characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {error && <div className="error">{error}</div>}
        <button className="primary full" type="submit">
          {mode === "login" ? "Sign in" : "Register"}
        </button>
        <button
          className="link-button"
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login"
            ? "Create an account"
            : "Already have an account? Sign in"}
        </button>
      </form>
    </main>
  );
}

function ChatApp({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [online, setOnline] = useState([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const socket = useMemo(() => connectSocket(), []);

  useEffect(() => {
    let alive = true;
    Promise.all([api.get("/users"), api.get("/notifications")])
      .then(([u, n]) => {
        if (!alive) return;
        setUsers(u.data.users);
        setNotifications(n.data.notifications);
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load data")
      );

    const onMessage = (message) => {
      setMessages((prev) =>
        prev.some((m) => m._id === message._id) ? prev : [...prev, message]
      );
    };
    const onNotification = (notification) =>
      setNotifications((prev) => [notification, ...prev]);
    const onInitial = (data) => setOnline(data.onlineUserIds || []);
    const onOnline = ({ userId }) =>
      setOnline((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
    const onOffline = ({ userId }) =>
      setOnline((prev) => prev.filter((id) => id !== userId));
    const onTyping = ({ userId }) => {
      if (selected?._id === userId) setTyping(true);
    };
    const onStopTyping = ({ userId }) => {
      if (selected?._id === userId) setTyping(false);
    };

    socket.on("message:new", onMessage);
    socket.on("notification:new", onNotification);
    socket.on("presence:initial", onInitial);
    socket.on("user:online", onOnline);
    socket.on("user:offline", onOffline);
    socket.on("typing:start", onTyping);
    socket.on("typing:stop", onStopTyping);
    socket.on("connect_error", (err) => setError(err.message));

    return () => {
      alive = false;
      socket.off("message:new", onMessage);
      socket.off("notification:new", onNotification);
      socket.off("presence:initial", onInitial);
      socket.off("user:online", onOnline);
      socket.off("user:offline", onOffline);
      socket.off("typing:start", onTyping);
      socket.off("typing:stop", onStopTyping);
    };
  }, [socket, selected]);

  useEffect(() => {
    if (!selected) {
      setMessages([]);
      return;
    }
    let alive = true;
    api
      .get(`/messages/${selected._id}`)
      .then(({ data }) => {
        if (alive) setMessages(data.messages);
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load conversation")
      );
    return () => {
      alive = false;
    };
  }, [selected]);

  useEffect(() => {
    if (!selected || !text.trim()) return;
    socket.emit("typing:start", { receiverId: selected._id });
    const timer = setTimeout(
      () => socket.emit("typing:stop", { receiverId: selected._id }),
      900
    );
    return () => clearTimeout(timer);
  }, [text, selected, socket]);

  async function sendMessage(event) {
    event.preventDefault();
    if (!selected || !text.trim()) return;
    const content = text.trim();
    setText("");
    socket.emit("typing:stop", { receiverId: selected._id });
    socket.emit(
      "message:send",
      { receiverId: selected._id, text: content },
      (result) => {
        if (!result?.ok) setError(result?.message || "Message failed");
      }
    );
  }

  async function markRead(notification) {
    try {
      await api.patch(`/notifications/${notification._id}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notification._id
            ? { ...n, readAt: new Date().toISOString() }
            : n
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update notification");
    }
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      disconnectSocket();
      onLogout();
    }
  }

  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark small">S</span>
          <strong>SyncSpace</strong>
        </div>
        <div className="top-user">
          <span>{user.name}</span>
          <button className="outline" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className="people-panel">
          <div className="panel-title">
            <div>
              <h2>Messages</h2>
              <p>Connect with your team</p>
            </div>
            <span className="count">{users.length}</span>
          </div>
          <div className="people-list">
            {users.map((person) => (
              <button
                key={person._id}
                className={`person ${
                  selected?._id === person._id ? "selected" : ""
                }`}
                onClick={() => {
                  setSelected(person);
                  setTyping(false);
                }}
              >
                <span className="avatar">
                  {person.name?.slice(0, 1).toUpperCase()}
                </span>
                <span className="person-info">
                  <strong>{person.name}</strong>
                  <small>{person.email}</small>
                </span>
                <i
                  className={`presence ${
                    online.includes(person._id) ? "is-online" : ""
                  }`}
                />
              </button>
            ))}
            {!users.length && (
              <p className="muted empty">
                No other users yet. Register another account to test messaging.
              </p>
            )}
          </div>
        </aside>

        <main className="conversation">
          {selected ? (
            <>
              <div className="conversation-head">
                <span className="avatar">
                  {selected.name?.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{selected.name}</strong>
                  <small>
                    {online.includes(selected._id) ? "Online" : "Offline"}
                  </small>
                </div>
              </div>
              <div className="messages">
                {messages.map((message) => {
                  const mine =
                    (message.sender?._id || message.sender) === user.id;
                  return (
                    <div
                      key={message._id}
                      className={`message-row ${mine ? "mine" : ""}`}
                    >
                      <div className="bubble">
                        {message.text}
                        <small>
                          {new Date(message.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </small>
                      </div>
                    </div>
                  );
                })}
                {typing && (
                  <div className="typing">{selected.name} is typing…</div>
                )}
              </div>
              <form className="composer" onSubmit={sendMessage}>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Message ${selected.name}…`}
                  maxLength="4000"
                />
                <button
                  className="primary"
                  type="submit"
                  disabled={!text.trim()}
                >
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="welcome">
              <div className="welcome-icon">✦</div>
              <h2>Your conversations</h2>
              <p>Select a person to start a private conversation.</p>
            </div>
          )}
        </main>

        <aside className="notifications-panel">
          <div className="panel-title">
            <div>
              <h2>Notifications</h2>
              <p>Recent activity</p>
            </div>
            <span className="count">{unread}</span>
          </div>
          <div className="notification-list">
            {notifications.map((item) => (
              <button
                key={item._id}
                className={`notification ${!item.readAt ? "unread" : ""}`}
                onClick={() => !item.readAt && markRead(item)}
              >
                <span className="notification-icon">✉</span>
                <span>
                  <strong>{item.text}</strong>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </span>
              </button>
            ))}
            {!notifications.length && (
              <p className="muted empty">No notifications yet.</p>
            )}
          </div>
        </aside>
      </div>
      {error && (
        <div className="toast" role="status">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="loading">Loading SyncSpace…</div>;
  return user ? (
    <ChatApp user={user} onLogout={() => setUser(null)} />
  ) : (
    <AuthForm onLogin={setUser} />
  );
}
