"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import ServerSidebar from "@/components/server/ServerSidebar";
import ChannelSidebar from "@/components/server/ChannelSidebar";
import ChatArea from "@/components/chat/ChatArea";
import MembersSidebar from "@/components/server/MembersSidebar";
import FriendsPage from "@/components/friends/FriendsPage";
import EditProfileModal from "@/components/modals/EditProfileModal";
import EditServerModal from "@/components/modals/EditServerModal";
import InviteModal from "@/components/modals/InviteModal";

interface Profile { id: string; username: string; avatar_color: string; status: string; about_me: string | null; }
interface Server { id: string; name: string; icon: string; owner_id: string; }
interface Channel { id: string; name: string; type: string; }
interface Member { user_id: string; username: string; avatar_color: string; status: string; }

interface Props { userId: string; }

export default function DiscordApp({ userId }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [activeServerId, setActiveServerId] = useState<string>("friends");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showEditServer, setShowEditServer] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const loadProfile = useCallback(async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if (data) setProfile(data as Profile);
  }, [userId]);

  const loadServers = useCallback(async () => {
    const { data } = await supabase
      .from("server_members")
      .select("server_id, servers(id, name, icon, owner_id)")
      .eq("user_id", userId);
    const list = (data ?? []).map((d: { servers: Server | Server[] | null }) =>
      Array.isArray(d.servers) ? d.servers[0] : d.servers
    ).filter(Boolean) as Server[];
    setServers(list);
  }, [userId]);

  const loadChannels = useCallback(async (serverId: string) => {
    const { data } = await supabase
      .from("channels").select("*")
      .eq("server_id", serverId)
      .order("position", { ascending: true });
    const chs = (data ?? []) as Channel[];
    setChannels(chs);
    const first = chs.find(c => c.type === "text");
    if (first) setActiveChannelId(first.id);
  }, []);

  const loadMembers = useCallback(async (serverId: string) => {
    const { data } = await supabase
      .from("server_members")
      .select("user_id, profiles(username, avatar_color, status)")
      .eq("server_id", serverId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const list = (data ?? []).map((d: any) => {
      const p = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
      return {
        user_id: d.user_id as string,
        username: p?.username ?? "?",
        avatar_color: p?.avatar_color ?? "#5865f2",
        status: p?.status ?? "offline",
      };
    });
    setMembers(list);
  }, []);

  useEffect(() => { loadProfile(); loadServers(); }, [loadProfile, loadServers]);

  useEffect(() => {
    if (activeServerId && activeServerId !== "friends") {
      loadChannels(activeServerId);
      loadMembers(activeServerId);
    }
  }, [activeServerId, loadChannels, loadMembers]);

  // Poll members every 10s
  useEffect(() => {
    if (!activeServerId || activeServerId === "friends") return;
    const t = setInterval(() => loadMembers(activeServerId), 10000);
    return () => clearInterval(t);
  }, [activeServerId, loadMembers]);

  // Update own status to online on mount
  useEffect(() => {
    supabase.from("profiles").update({ status: "online" }).eq("id", userId);
    return () => { supabase.from("profiles").update({ status: "offline" }).eq("id", userId); };
  }, [userId]);

  async function handleLogout() {
    await supabase.from("profiles").update({ status: "offline" }).eq("id", userId);
    await supabase.auth.signOut();
  }

  function handleSelectServer(id: string) {
    setActiveServerId(id);
    setActiveChannelId("");
    setChannels([]);
  }

  const activeServer = servers.find(s => s.id === activeServerId);
  const activeChannel = channels.find(c => c.id === activeChannelId);

  if (!profile) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#313338" }}>
        <div style={{ color: "#b5bac1" }}>Carregando...</div>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <ServerSidebar
          servers={servers} activeId={activeServerId} userId={userId}
          onSelect={handleSelectServer}
          onRefresh={() => { loadServers(); }}
          onShowFriends={() => setActiveServerId("friends")}
        />

        {activeServerId === "friends" ? (
          <>
            {/* DM sidebar */}
            <div style={{
              width: 240, background: "#2b2d31", display: "flex",
              flexDirection: "column", flexShrink: 0,
            }}>
              <div style={{
                height: 48, padding: "0 16px", borderBottom: "1px solid #1e1f22",
                display: "flex", alignItems: "center",
              }}>
                <input placeholder="Encontrar ou iniciar conversa"
                  style={{
                    width: "100%", background: "#1e1f22", border: "none",
                    borderRadius: 4, padding: "4px 8px", color: "#dcddde",
                    fontSize: 14, outline: "none",
                  }}
                />
              </div>
              <div style={{ flex: 1, padding: "8px 0" }}>
                <div style={{ padding: "8px 16px", color: "#b5bac1", fontSize: 13, cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#35373c"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
                  onClick={() => setActiveServerId("friends")}
                >
                  👥 Amigos
                </div>
              </div>
              {/* User panel */}
              <div style={{
                padding: "8px", background: "#232428",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%",
                  background: profile.avatar_color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0,
                }}>{profile.username.slice(0, 2).toUpperCase()}</div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {profile.username}
                  </div>
                </div>
                <button onClick={() => setShowEditProfile(true)} title="Configurações" style={{
                  background: "none", border: "none", color: "#b5bac1",
                  cursor: "pointer", fontSize: 16, padding: 4,
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#fff"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#b5bac1"}
                >⚙️</button>
                <button onClick={handleLogout} title="Sair" style={{
                  background: "none", border: "none", color: "#b5bac1",
                  cursor: "pointer", fontSize: 16, padding: 4,
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#fff"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#b5bac1"}
                >⏻</button>
              </div>
            </div>
            <FriendsPage currentUser={profile} />
          </>
        ) : activeServer ? (
          <>
            <ChannelSidebar
              server={activeServer} channels={channels}
              activeChannelId={activeChannelId} profile={profile}
              onSelectChannel={setActiveChannelId}
              onRefresh={() => { loadServers(); loadChannels(activeServerId); }}
              onLogout={handleLogout}
              onEditProfile={() => setShowEditProfile(true)}
              onEditServer={() => setShowEditServer(true)}
              onInvite={() => setShowInvite(true)}
            />
            {activeChannel ? (
              <ChatArea channel={activeChannel} profile={profile} />
            ) : (
              <div style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                background: "#313338", flexDirection: "column", gap: 16,
              }}>
                <span style={{ fontSize: 64 }}>💬</span>
                <p style={{ color: "#b5bac1", fontSize: 16 }}>Selecione um canal para começar</p>
              </div>
            )}
            <MembersSidebar members={members} currentUserId={userId} />
          </>
        ) : (
          <div style={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
            background: "#313338", flexDirection: "column", gap: 16,
          }}>
            <span style={{ fontSize: 64 }}>🚀</span>
            <p style={{ color: "#b5bac1", fontSize: 16 }}>Crie ou entre em um servidor para começar</p>
          </div>
        )}
      </div>

      {showEditProfile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditProfile(false)}
          onSave={() => { loadProfile(); }}
        />
      )}
      {showEditServer && activeServer && (
        <EditServerModal
          server={activeServer}
          onClose={() => setShowEditServer(false)}
          onSave={() => { loadServers(); setActiveServerId("friends"); }}
        />
      )}
      {showInvite && activeServer && (
        <InviteModal
          serverId={activeServer.id}
          serverName={activeServer.name}
          onClose={() => setShowInvite(false)}
        />
      )}
    </>
  );
}
