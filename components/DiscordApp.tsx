"use client";

import { useState, useEffect, useCallback } from "react";
import {
  User,
  Server,
  Channel,
  Member,
  getServers,
  getChannels,
  getMembers,
  joinServer,
} from "@/lib/store";
import ServerSidebar from "./ServerSidebar";
import ChannelSidebar from "./ChannelSidebar";
import ChatArea from "./ChatArea";
import MembersSidebar from "./MembersSidebar";

interface DiscordAppProps {
  currentUser: User;
  onLogout: () => void;
}

export default function DiscordApp({ currentUser, onLogout }: DiscordAppProps) {
  const [servers, setServers] = useState<Server[]>([]);
  const [activeServerId, setActiveServerId] = useState("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState("");
  const [members, setMembers] = useState<Member[]>([]);

  const loadServers = useCallback(() => {
    const s = getServers();
    setServers(s);
    if (s.length > 0 && !activeServerId) {
      setActiveServerId(s[0].id);
    }
  }, [activeServerId]);

  const loadChannels = useCallback(
    (serverId: string) => {
      const chs = getChannels(serverId);
      setChannels(chs);
      const textChs = chs.filter((c) => c.type === "text");
      if (textChs.length > 0) {
        setActiveChannelId(textChs[0].id);
      }
    },
    []
  );

  const loadMembers = useCallback((serverId: string) => {
    setMembers(getMembers(serverId));
  }, []);

  useEffect(() => {
    loadServers();
  }, []);

  useEffect(() => {
    if (activeServerId) {
      joinServer(activeServerId, currentUser);
      loadChannels(activeServerId);
      loadMembers(activeServerId);
    }
  }, [activeServerId, currentUser, loadChannels, loadMembers]);

  // Poll members every 5s to show status updates
  useEffect(() => {
    if (!activeServerId) return;
    const interval = setInterval(() => loadMembers(activeServerId), 5000);
    return () => clearInterval(interval);
  }, [activeServerId, loadMembers]);

  function handleSelectServer(id: string) {
    setActiveServerId(id);
    setActiveChannelId("");
  }

  const activeServer = servers.find((s) => s.id === activeServerId);
  const activeChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Server list */}
      <ServerSidebar
        servers={servers}
        activeServerId={activeServerId}
        onSelectServer={handleSelectServer}
        onServersChange={loadServers}
        currentUserId={currentUser.id}
      />

      {/* Channel list */}
      {activeServer && (
        <ChannelSidebar
          server={activeServer}
          channels={channels}
          activeChannelId={activeChannelId}
          onSelectChannel={setActiveChannelId}
          onChannelsChange={() => loadChannels(activeServerId)}
          currentUser={currentUser}
          onLogout={onLogout}
        />
      )}

      {/* Chat area */}
      {activeChannel ? (
        <ChatArea channel={activeChannel} currentUser={currentUser} />
      ) : (
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#313338",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <span style={{ fontSize: 64 }}>💬</span>
          <p style={{ color: "#b5bac1", fontSize: 16 }}>Selecione um canal para começar</p>
        </div>
      )}

      {/* Members sidebar */}
      {activeServer && (
        <MembersSidebar members={members} currentUserId={currentUser.id} />
      )}
    </div>
  );
}
