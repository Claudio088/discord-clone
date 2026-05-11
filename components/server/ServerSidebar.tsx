"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { getAvatarColor } from "@/lib/utils";

interface Server { id: string; name: string; icon: string; }
interface Props {
  servers: Server[];
  activeId: string;
  userId: string;
  onSelect: (id: string) => void;
  onRefresh: () => void;
  onShowFriends: () => void;
}

const ICONS = ["🎮","🎵","🎨","📚","🏆","🌟","🔥","💎","⚡","🎯","🚀","🌈"];

export default function ServerSidebar({ servers, activeId, userId, onSelect, onRefresh, onShowFriends }: Props) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("🎮");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    const { data: server } = await supabase.from("servers").insert({
      name: name.trim(), icon, owner_id: userId,
    }).select().single();
    if (server) {
      await supabase.from("server_members").insert({ server_id: server.id, user_id: userId });
      await supabase.from("channels").insert([
        { server_id: server.id, name: "geral", type: "text", position: 0 },
        { server_id: server.id, name: "memes", type: "text", position: 1 },
        { server_id: server.id, name: "Voz Geral", type: "voice", position: 2 },
      ]);
      onRefresh();
      onSelect(server.id);
    }
    setName(""); setIcon("🎮"); setShowCreate(false); setLoading(false);
  }

  return (
    <>
      <div style={{
        width: 72, background: "#1e1f22", display: "flex", flexDirection: "column",
        alignItems: "center", padding: "12px 0", gap: 8, overflowY: "auto", flexShrink: 0,
      }}>
        {/* Friends / DMs */}
        <SIcon label="Mensagens Diretas" active={activeId === "friends"} onClick={onShowFriends}>
          <span style={{ fontSize: 22 }}>💬</span>
        </SIcon>
        <Divider />

        {servers.map(s => (
          <div key={s.id} style={{ position: "relative" }}>
            {activeId === s.id && <ActivePill />}
            <SIcon label={s.name} active={activeId === s.id} onClick={() => onSelect(s.id)}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </SIcon>
          </div>
        ))}

        <Divider />
        <SIcon label="Criar Servidor" active={false} onClick={() => setShowCreate(true)} isAdd>
          <span style={{ fontSize: 26, color: "#23a55a", lineHeight: 1 }}>+</span>
        </SIcon>
      </div>

      {showCreate && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
        }} onClick={() => setShowCreate(false)}>
          <div style={{
            background: "#313338", borderRadius: 8, padding: 32, width: 460,
            boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 700, textAlign: "center", marginBottom: 8 }}>
              Criar um servidor
            </h2>
            <p style={{ color: "#b5bac1", fontSize: 14, textAlign: "center", marginBottom: 24 }}>
              Dê personalidade ao seu servidor com um nome e ícone
            </p>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Ícone do servidor
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {ICONS.map(ic => (
                  <button key={ic} onClick={() => setIcon(ic)} style={{
                    width: 44, height: 44, borderRadius: "50%", fontSize: 22,
                    background: icon === ic ? "#5865f2" : "#2b2d31",
                    border: icon === ic ? "2px solid #fff" : "2px solid transparent",
                    cursor: "pointer", transition: "all 0.15s",
                  }}>{ic}</button>
                ))}
              </div>
            </div>

            <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Nome do servidor
            </label>
            <input
              autoFocus value={name} onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleCreate()}
              placeholder="Meu servidor incrível"
              style={{
                width: "100%", padding: "10px 12px", background: "#1e1f22",
                border: "none", borderRadius: 4, color: "#dcddde", fontSize: 16,
                outline: "none", marginTop: 8, marginBottom: 20,
              }}
            />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowCreate(false)} style={{
                padding: "10px 20px", background: "transparent", color: "#fff",
                border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14,
              }}>Cancelar</button>
              <button onClick={handleCreate} disabled={loading || !name.trim()} style={{
                padding: "10px 20px", background: "#5865f2", color: "#fff",
                border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14,
                fontWeight: 600, opacity: loading || !name.trim() ? 0.6 : 1,
              }}>{loading ? "Criando..." : "Criar"}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ActivePill() {
  return <div style={{
    position: "absolute", left: -12, top: "50%", transform: "translateY(-50%)",
    width: 4, height: 40, background: "#fff", borderRadius: "0 4px 4px 0",
  }} />;
}

function Divider() {
  return <div style={{ width: 32, height: 2, background: "#35373c", borderRadius: 1, margin: "2px 0" }} />;
}

function SIcon({ children, label, active, onClick, isAdd }: {
  children: React.ReactNode; label: string; active: boolean;
  onClick: () => void; isAdd?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div title={label} onClick={onClick}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        width: 48, height: 48,
        borderRadius: active || hovered ? 16 : "50%",
        background: isAdd
          ? hovered ? "#23a55a" : "#2b2d31"
          : active ? "#5865f2" : hovered ? "#5865f2" : "#2b2d31",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "border-radius 0.15s, background 0.15s", flexShrink: 0,
      }}>
      {children}
    </div>
  );
}
