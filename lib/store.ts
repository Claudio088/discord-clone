"use client";

// Simple in-memory store using localStorage for persistence
export interface User {
  id: string;
  username: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
}

export interface Message {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  channelId: string;
  timestamp: number;
}

export interface Channel {
  id: string;
  name: string;
  serverId: string;
  type: "text" | "voice";
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  ownerId: string;
}

export interface Member {
  userId: string;
  serverId: string;
  username: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
}

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function getAvatarColor(name: string) {
  const colors = ["#5865F2", "#57F287", "#FEE75C", "#EB459E", "#ED4245", "#3BA55D", "#FAA61A"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

// Storage helpers
function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Default data
const DEFAULT_SERVERS: Server[] = [
  { id: "server-1", name: "Meu Servidor", icon: "🎮", ownerId: "" },
];

const DEFAULT_CHANNELS: Channel[] = [
  { id: "ch-geral", name: "geral", serverId: "server-1", type: "text" },
  { id: "ch-memes", name: "memes", serverId: "server-1", type: "text" },
  { id: "ch-jogos", name: "jogos", serverId: "server-1", type: "text" },
  { id: "ch-voice", name: "Voz Geral", serverId: "server-1", type: "voice" },
];

// Auth
export function getCurrentUser(): User | null {
  return load<User | null>("currentUser", null);
}

export function setCurrentUser(user: User | null) {
  save("currentUser", user);
}

export function getUsers(): User[] {
  return load<User[]>("users", []);
}

export function registerUser(username: string, password: string): User | null {
  const users = getUsers();
  if (users.find((u) => u.username.toLowerCase() === username.toLowerCase())) return null;
  const user: User = {
    id: generateId(),
    username,
    avatar: getAvatarColor(username),
    status: "online",
  };
  const passwords = load<Record<string, string>>("passwords", {});
  passwords[user.id] = password;
  save("passwords", passwords);
  users.push(user);
  save("users", users);
  return user;
}

export function loginUser(username: string, password: string): User | null {
  const users = getUsers();
  const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  if (!user) return null;
  const passwords = load<Record<string, string>>("passwords", {});
  if (passwords[user.id] !== password) return null;
  user.status = "online";
  save("users", users);
  return user;
}

export function logoutUser() {
  const user = getCurrentUser();
  if (user) {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx].status = "offline";
      save("users", users);
    }
  }
  save("currentUser", null);
}

// Servers
export function getServers(): Server[] {
  const stored = load<Server[]>("servers", []);
  if (stored.length === 0) {
    save("servers", DEFAULT_SERVERS);
    return DEFAULT_SERVERS;
  }
  return stored;
}

export function createServer(name: string, ownerId: string): Server {
  const servers = getServers();
  const icons = ["🎮", "🎵", "🎨", "📚", "🏆", "🌟", "🔥", "💎"];
  const server: Server = {
    id: generateId(),
    name,
    icon: icons[Math.floor(Math.random() * icons.length)],
    ownerId,
  };
  servers.push(server);
  save("servers", servers);
  // Create default channel
  const channels = getChannels();
  channels.push({ id: generateId(), name: "geral", serverId: server.id, type: "text" });
  save("channels", channels);
  return server;
}

// Channels
export function getChannels(serverId?: string): Channel[] {
  const stored = load<Channel[]>("channels", []);
  if (stored.length === 0) {
    save("channels", DEFAULT_CHANNELS);
    return serverId ? DEFAULT_CHANNELS.filter((c) => c.serverId === serverId) : DEFAULT_CHANNELS;
  }
  return serverId ? stored.filter((c) => c.serverId === serverId) : stored;
}

export function createChannel(name: string, serverId: string, type: "text" | "voice" = "text"): Channel {
  const channels = getChannels();
  const channel: Channel = { id: generateId(), name, serverId, type };
  channels.push(channel);
  save("channels", channels);
  return channel;
}

// Messages
export function getMessages(channelId: string): Message[] {
  return load<Message[]>(`messages-${channelId}`, []);
}

export function sendMessage(channelId: string, content: string, author: User): Message {
  const messages = getMessages(channelId);
  const msg: Message = {
    id: generateId(),
    content,
    authorId: author.id,
    authorName: author.username,
    authorAvatar: author.avatar,
    channelId,
    timestamp: Date.now(),
  };
  messages.push(msg);
  save(`messages-${channelId}`, messages);
  // Dispatch event so other components can react
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("new-message", { detail: msg }));
  }
  return msg;
}

// Members (users who joined a server)
export function getMembers(serverId: string): Member[] {
  const stored = load<Member[]>(`members-${serverId}`, []);
  return stored;
}

export function joinServer(serverId: string, user: User) {
  const members = getMembers(serverId);
  if (!members.find((m) => m.userId === user.id)) {
    members.push({
      userId: user.id,
      serverId,
      username: user.username,
      avatar: user.avatar,
      status: user.status,
    });
    save(`members-${serverId}`, members);
  }
}

export function updateMemberStatus(serverId: string, userId: string, status: User["status"]) {
  const members = getMembers(serverId);
  const idx = members.findIndex((m) => m.userId === userId);
  if (idx !== -1) {
    members[idx].status = status;
    save(`members-${serverId}`, members);
  }
}
