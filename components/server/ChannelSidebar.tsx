"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Avatar from "@/components/ui/Avatar";

interface Channel { id: string; name: string; type: string; }
interface Server { id: string; name: string; icon: string; owner_id: string; }
interface Profile { id: string; username: string; avatar_color: string; status: string; }

interface Props {
  server: Server;
  channels: Channel[];
  activeChannelId: string;
  profile: Profile;
  onSelectChannel: (id: string) => void;
  onRefresh: () => void;
  onLogout: () => void;
  onEditProfile: () => void;
  onEditServer: () => void;
  onInvite: () => void;
}

export default function ChannelSidebar({
  server, channels, activeChannelId, profile,
  onSelectChannel, onRefresh, onLogout, onEditProfile, onEditServer, onInvite,
}: Props) {
  const [showCreateCh, setShowCreateCh] = useState(false);
  const [newChName, setNewChName] = useState("");
  const [newChType, setNewChType] = useState<"text" | "voice">("text");
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const textChannels = channels.filter(c => c.type === "text");
  const voiceChannels = channels.filter(c => c.type === "voice");
  const isOwner = server.owner_id === profile.id;

  async function handleCreateChannel() {
    if (!newChName.trim()) return;
    const { data } = await supabase.from("channels").insert({
      server_id: server.id,
      name: newChName.trim().toLowerCase().replace(/\s+/g, "-"),
      type: newChType,
      position: channels.length,
    }).select().single();
    if (data) { onRefresh(); onSelectChannel(data.id); }
    setNewChName(""); setShowCreateCh(false);
  }

  return (
    <>
      <div style={{
        width: 240, background: "#2b2d31", display: "flex",
        flexDirection: "column", flexShrink: 0, position: "relative",
      }}>
        {/* Server header */}
        <div
          onClick={() => setShowServerMenu(v => !v)}
          style={{
            padding: "0 16px", height: 48, borderBottom: "1px solid #1e1f22",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            cursor: "pointer", flexShrink: 0,
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#35373c"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
        >
          <h2 style={{
            color: "#fff", fontSize: 15, fontWeight: 700,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1,
          }}>
            {server.icon} {server.name}
          </h2>
          <span style={{ color: "#b5bac1", fontSize: 16, marginLeft: 8 }}>
            {showServerMenu ? "✕" : "⌄"}
          </span>
        </div>

        {/* Server dropdown menu */}
        {showServerMenu && (
          <div style={{
            position: "absolute", top: 48, left: 8, right: 8,
            background: "#111214", borderRadius: 6, padding: 6,
            boxShadow: "0 8px 16px rgba(0,0,0,0.5)", zIndex: 100,
          }}>
            <MenuItem icon="👥" label="Convidar pessoas" onClick={() => { onInvite(); setShowServerMenu(false); }} />
            {isOwner && <MenuItem icon="✏️" label="Editar servidor" onClick={() => { onEditServer(); setShowServerMenu(false); }} />}
            <MenuItem icon="➕" label="Criar canal" onClick={() => { setShowCreateCh(true); setShowServerMenu(false); }} />
            {!isOwner && (
              <MenuItem icon="🚪" label="Sair do servidor" color="#f23f43" onClick={async () => {
                await supabase.from("server_members").delete()
                  .eq("server_id", server.id).eq("user_id", profile.id);
                onRefresh(); setShowServerMenu(false);
              }} />
            )}
          </div>
        )}

        {/* Channels */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {textChannels.length > 0 && (
            <ChannelCategory label="Canais de Texto" onAdd={isOwner ? () => setShowCreateCh(true) : undefined} />
          )}
          {textChannels.map(ch => (
            <ChannelItem key={ch.id} channel={ch} active={activeChannelId === ch.id}
              onClick={() => onSelectChannel(ch.id)} />
          ))}

          {voiceChannels.length > 0 && (
            <ChannelCategory label="Canais de Voz" onAdd={isOwner ? () => { setNewChType("voice"); setShowCreateCh(true); } : undefined} />
          )}
          {voiceChannels.map(ch => (
            <ChannelItem key={ch.id} channel={ch} active={activeChannelId === ch.id}
              onClick={() => onSelectChannel(ch.id)} />
          ))}
        </div>

        {/* User panel */}
        <div style={{
          padding: "8px", background: "#232428", display: "flex",
          alignItems: "center", gap: 8, flexShrink: 0,
        }}>
          <div onClick={() => setShowUserMenu(v => !v)} style={{ cursor: "pointer" }}>
            <Avatar name={profile.username} color={profile.avatar_color}
              size={32} status={profile.status} showStatus />
          </div>
          <div style={{ flex: 1, overflow: "hidden", cursor: "pointer" }}
            onClick={() => setShowUserMenu(v => !v)}>
            <div style={{
              color: "#fff", fontSize: 13, fontWeight: 600,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>{profile.username}</div>
            <div style={{ color: "#b5bac1", fontSize: 11 }}>
              {profile.status === "online" ? "🟢 Online"
                : profile.status === "idle" ? "🟡 Ausente"
                : profile.status === "dnd" ? "🔴 Não perturbe"
                : "⚫ Invisível"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            <IconBtn title="Editar perfil" onClick={onEditProfile}>⚙️</IconBtn>
            <IconBtn title="Sair" onClick={onLogout}>⏻</IconBtn>
          </div>
        </div>

        {/* User menu */}
        {showUserMenu && (
          <div style={{
            position: "absolute", bottom: 60, left: 8, right: 8,
            background: "#111214", borderRadius: 6, padding: 6,
            boxShadow: "0 8px 16px rgba(0,0,0,0.5)", zIndex: 100,
          }}>
            <div style={{ padding: "4px 8px 8px", borderBottom: "1px solid #2b2d31", marginBottom: 4 }}>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{profile.username}</div>
            </div>
            {(["online","idle","dnd","offline"] as const).map(s => (
              <MenuItem key={s} icon={s === "online" ? "🟢" : s === "idle" ? "🟡" : s === "dnd" ? "🔴" : "⚫"}
                label={s === "online" ? "Online" : s === "idle" ? "Ausente" : s === "dnd" ? "Não perturbe" : "Invisível"}
                onClick={async () => {
                  await supabase.from("profiles").update({ status: s }).eq("id", profile.id);
                  setShowUserMenu(false);
                  window.location.reload();
                }}
              />
            ))}
            <div style={{ borderTop: "1px solid #2b2d31", marginTop: 4, paddingTop: 4 }}>
              <MenuItem icon="✏️" label="Editar perfil" onClick={() => { onEditProfile(); setShowUserMenu(false); }} />
              <MenuItem icon="🚪" label="Sair" color="#f23f43" onClick={onLogout} />
            </div>
          </div>
        )}
      </div>

      {/* Create channel modal */}
      {showCreateCh && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
        }} onClick={() => setShowCreateCh(false)}>
          <div style={{
            background: "#313338", borderRadius: 8, padding: 32, width: 460,
            boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Criar canal</h2>
            <p style={{ color: "#b5bac1", fontSize: 14, marginBottom: 20 }}>em {server.name}</p>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Tipo de canal
              </label>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                {(["text","voice"] as const).map(t => (
                  <button key={t} onClick={() => setNewChType(t)} style={{
                    flex: 1, padding: "10px", borderRadius: 4, cursor: "pointer",
                    background: newChType === t ? "#5865f2" : "#2b2d31",
                    color: "#fff", border: "none", fontWeight: 600, fontSize: 14,
                  }}>
                    {t === "text" ? "# Texto" : "🔊 Voz"}
                  </button>
                ))}
              </div>
            </div>

            <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Nome do canal
            </label>
            <input autoFocus value={newChName} onChange={e => setNewChName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleCreateChannel()}
              placeholder={newChType === "text" ? "novo-canal" : "Voz Geral"}
              style={{
                width: "100%", padding: "10px 12px", background: "#1e1f22",
                border: "none", borderRadius: 4, color: "#dcddde", fontSize: 16,
                outline: "none", marginTop: 8, marginBottom: 20,
              }}
            />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowCreateCh(false)} style={{
                padding: "10px 20px", background: "transparent", color: "#fff",
                border: "none", borderRadius: 4, cursor: "pointer",
              }}>Cancelar</button>
              <button onClick={handleCreateChannel} style={{
                padding: "10px 20px", background: "#5865f2", color: "#fff",
                border: "none", borderRadius: 4, cursor: "pointer", fontWeight: 600,
              }}>Criar canal</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MenuItem({ icon, label, onClick, color }: { icon: string; label: string; onClick: () => void; color?: string }) {
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 8, padding: "6px 8px",
      borderRadius: 4, cursor: "pointer", color: color ?? "#dcddde", fontSize: 14,
    }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = color ? "rgba(242,63,67,0.1)" : "#35373c"}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
    >
      <span>{icon}</span><span>{label}</span>
    </div>
  );
}

function ChannelCategory({ label, onAdd }: { label: string; onAdd?: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "16px 8px 4px 16px", gap: 4 }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <span style={{ color: "#949ba4", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", flex: 1 }}>
        {label}
      </span>
      {hovered && onAdd && (
        <button onClick={onAdd} style={{
          background: "none", border: "none", color: "#949ba4",
          cursor: "pointer", fontSize: 18, padding: "0 4px",
        }} title="Criar canal">+</button>
      )}
    </div>
  );
}

function ChannelItem({ channel, active, onClick }: { channel: Channel; active: boolean; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "6px 8px 6px 16px", margin: "1px 8px", borderRadius: 4, cursor: "pointer",
        background: active ? "#404249" : hovered ? "#35373c" : "transparent",
        color: active ? "#fff" : hovered ? "#dcddde" : "#949ba4",
        fontSize: 15, fontWeight: active ? 600 : 400, transition: "background 0.1s, color 0.1s",
      }}>
      <span style={{ fontSize: channel.type === "voice" ? 14 : 18, color: active ? "#dcddde" : "#72767d" }}>
        {channel.type === "voice" ? "🔊" : "#"}
      </span>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {channel.name}
      </span>
    </div>
  );
}

function IconBtn({ title, onClick, children }: { title: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={title} style={{
      background: "none", border: "none", color: "#b5bac1",
      cursor: "pointer", fontSize: 16, padding: 4, borderRadius: 4,
    }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#fff"}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#b5bac1"}
    >{children}</button>
  );
}
