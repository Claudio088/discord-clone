"use client";

import { useState } from "react";
import { Server, createServer } from "@/lib/store";
import Avatar from "./Avatar";

interface ServerSidebarProps {
  servers: Server[];
  activeServerId: string;
  onSelectServer: (id: string) => void;
  onServersChange: () => void;
  currentUserId: string;
}

export default function ServerSidebar({
  servers,
  activeServerId,
  onSelectServer,
  onServersChange,
  currentUserId,
}: ServerSidebarProps) {
  const [showModal, setShowModal] = useState(false);
  const [newServerName, setNewServerName] = useState("");

  function handleCreate() {
    if (!newServerName.trim()) return;
    const s = createServer(newServerName.trim(), currentUserId);
    onServersChange();
    onSelectServer(s.id);
    setNewServerName("");
    setShowModal(false);
  }

  return (
    <>
      <div
        style={{
          width: 72,
          background: "#1e1f22",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "12px 0",
          gap: 8,
          overflowY: "auto",
          flexShrink: 0,
        }}
      >
        {/* Home button */}
        <ServerIcon
          label="Início"
          active={false}
          onClick={() => {}}
        >
          <span style={{ fontSize: 22 }}>🏠</span>
        </ServerIcon>

        <div style={{ width: 32, height: 2, background: "#35373c", borderRadius: 1, margin: "4px 0" }} />

        {servers.map((server) => (
          <div key={server.id} style={{ position: "relative" }}>
            {activeServerId === server.id && (
              <div
                style={{
                  position: "absolute",
                  left: -12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 4,
                  height: 40,
                  background: "#fff",
                  borderRadius: "0 4px 4px 0",
                }}
              />
            )}
            <ServerIcon
              label={server.name}
              active={activeServerId === server.id}
              onClick={() => onSelectServer(server.id)}
            >
              <span style={{ fontSize: 22 }}>{server.icon}</span>
            </ServerIcon>
          </div>
        ))}

        {/* Add server */}
        <ServerIcon label="Adicionar Servidor" active={false} onClick={() => setShowModal(true)} isAdd>
          <span style={{ fontSize: 24, color: "#23a55a", fontWeight: 300 }}>+</span>
        </ServerIcon>
      </div>

      {/* Create server modal */}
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
            <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginBottom: 8, textAlign: "center" }}>
              Criar um servidor
            </h2>
            <p style={{ color: "#b5bac1", fontSize: 14, textAlign: "center", marginBottom: 24 }}>
              Dê um nome ao seu servidor
            </p>
            <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Nome do servidor
            </label>
            <input
              autoFocus
              value={newServerName}
              onChange={(e) => setNewServerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Meu servidor incrível"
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
                style={{
                  padding: "10px 20px",
                  background: "transparent",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                style={{
                  padding: "10px 20px",
                  background: "#5865f2",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ServerIcon({
  children,
  label,
  active,
  onClick,
  isAdd,
}: {
  children: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  isAdd?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 48,
        height: 48,
        borderRadius: active || hovered ? 16 : "50%",
        background: isAdd
          ? hovered ? "#23a55a" : "#2b2d31"
          : active
          ? "#5865f2"
          : hovered
          ? "#5865f2"
          : "#2b2d31",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "border-radius 0.15s, background 0.15s",
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  );
}
