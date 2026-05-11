"use client";

import { useState } from "react";
import { Channel, Server, User, createChannel, logoutUser } from "@/lib/store";
import Avatar from "./Avatar";

interface ChannelSidebarProps {
  server: Server;
  channels: Channel[];
  activeChannelId: string;
  onSelectChannel: (id: string) => void;
  onChannelsChange: () => void;
  currentUser: User;
  onLogout: () => void;
}

export default function ChannelSidebar({
  server,
  channels,
  activeChannelId,
  onSelectChannel,
  onChannelsChange,
  currentUser,
  onLogout,
}: ChannelSidebarProps) {
  const [showModal, setShowModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);

  const textChannels = channels.filter((c) => c.type === "text");
  const voiceChannels = channels.filter((c) => c.type === "voice");

  function handleCreateChannel() {
    if (!newChannelName.trim()) return;
    const ch = createChannel(newChannelName.trim().toLowerCase().replace(/\s+/g, "-"), server.id);
    onChannelsChange();
    onSelectChannel(ch.id);
    setNewChannelName("");
    setShowModal(false);
  }

  function handleLogout() {
    logoutUser();
    onLogout();
  }

  return (
    <>
      <div
        style={{
          width: 240,
          background: "#2b2d31",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        {/* Server header */}
        <div
          style={{
            padding: "16px",
            borderBottom: "1px solid #1e1f22",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <h2 style={{ color: "#fff", fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {server.icon} {server.name}
          </h2>
          <span style={{ color: "#b5bac1", fontSize: 18 }}>⌄</span>
        </div>

        {/* Channels list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {/* Text channels */}
          <ChannelCategory
            label="Canais de Texto"
            onAdd={() => setShowModal(true)}
          />
          {textChannels.map((ch) => (
            <ChannelItem
              key={ch.id}
              channel={ch}
              active={activeChannelId === ch.id}
              onClick={() => onSelectChannel(ch.id)}
            />
          ))}

          {/* Voice channels */}
          {voiceChannels.length > 0 && (
            <>
              <ChannelCategory label="Canais de Voz" onAdd={() => {}} />
              {voiceChannels.map((ch) => (
                <ChannelItem
                  key={ch.id}
                  channel={ch}
                  active={activeChannelId === ch.id}
                  onClick={() => onSelectChannel(ch.id)}
                />
              ))}
            </>
          )}
        </div>

        {/* User panel */}
        <div
          style={{
            padding: "8px",
            background: "#232428",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Avatar
            name={currentUser.username}
            color={currentUser.avatar}
            size={32}
            status={currentUser.status}
            showStatus
          />
          <div style={{ flex: 1, overflow: "hidden" }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {currentUser.username}
            </div>
            <div style={{ color: "#b5bac1", fontSize: 11 }}>Online</div>
          </div>
          <button
            onClick={handleLogout}
            title="Sair"
            style={{
              background: "none",
              border: "none",
              color: "#b5bac1",
              cursor: "pointer",
              fontSize: 16,
              padding: 4,
              borderRadius: 4,
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#fff")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#b5bac1")}
          >
            ⏻
          </button>
        </div>
      </div>

      {/* Create channel modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              background: "#313338",
              borderRadius: 8,
              padding: 32,
              width: 440,
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
              Criar canal
            </h2>
            <p style={{ color: "#b5bac1", fontSize: 14, marginBottom: 24 }}>
              em {server.name}
            </p>
            <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Nome do canal
            </label>
            <input
              autoFocus
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateChannel()}
              placeholder="novo-canal"
              style={{
                width: "100%",
                padding: "10px 12px",
                background: "#1e1f22",
                border: "none",
                borderRadius: 4,
                color: "#dcddde",
                fontSize: 16,
                outline: "none",
                marginTop: 8,
                marginBottom: 20,
              }}
            />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowModal(false)}
                style={{ padding: "10px 20px", background: "transparent", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14 }}
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateChannel}
                style={{ padding: "10px 20px", background: "#5865f2", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14, fontWeight: 600 }}
              >
                Criar canal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ChannelCategory({ label, onAdd }: { label: string; onAdd: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "16px 8px 4px 16px",
        gap: 4,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={{ color: "#949ba4", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", flex: 1 }}>
        {label}
      </span>
      {hovered && (
        <button
          onClick={onAdd}
          style={{
            background: "none",
            border: "none",
            color: "#949ba4",
            cursor: "pointer",
            fontSize: 18,
            lineHeight: 1,
            padding: "0 4px",
          }}
          title="Criar canal"
        >
          +
        </button>
      )}
    </div>
  );
}

function ChannelItem({ channel, active, onClick }: { channel: Channel; active: boolean; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const icon = channel.type === "voice" ? "🔊" : "#";

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 8px 6px 16px",
        margin: "1px 8px",
        borderRadius: 4,
        cursor: "pointer",
        background: active ? "#404249" : hovered ? "#35373c" : "transparent",
        color: active ? "#fff" : hovered ? "#dcddde" : "#949ba4",
        fontSize: 15,
        fontWeight: active ? 600 : 400,
        transition: "background 0.1s, color 0.1s",
      }}
    >
      <span style={{ fontSize: channel.type === "voice" ? 14 : 18, color: active ? "#dcddde" : "#72767d" }}>
        {icon}
      </span>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {channel.name}
      </span>
    </div>
  );
}
