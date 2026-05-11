"use client";
import { useState } from "react";
import Avatar from "@/components/ui/Avatar";

interface Member {
  user_id: string; username: string; avatar_color: string; status: string;
}
interface Props { members: Member[]; currentUserId: string; }

export default function MembersSidebar({ members, currentUserId }: Props) {
  const online = members.filter(m => m.status !== "offline");
  const offline = members.filter(m => m.status === "offline");

  return (
    <div style={{
      width: 240, background: "#2b2d31", flexShrink: 0,
      overflowY: "auto", padding: "16px 8px",
    }}>
      {online.length > 0 && (
        <>
          <SectionLabel>Online — {online.length}</SectionLabel>
          {online.map(m => <MemberItem key={m.user_id} member={m} isMe={m.user_id === currentUserId} />)}
        </>
      )}
      {offline.length > 0 && (
        <>
          <SectionLabel style={{ marginTop: 16 }}>Offline — {offline.length}</SectionLabel>
          {offline.map(m => <MemberItem key={m.user_id} member={m} isMe={m.user_id === currentUserId} />)}
        </>
      )}
      {members.length === 0 && (
        <p style={{ color: "#72767d", fontSize: 13, textAlign: "center", padding: 8 }}>
          Nenhum membro
        </p>
      )}
    </div>
  );
}

function SectionLabel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      color: "#949ba4", fontSize: 11, fontWeight: 700,
      textTransform: "uppercase", letterSpacing: "0.05em",
      padding: "0 8px 8px", ...style,
    }}>{children}</div>
  );
}

function MemberItem({ member, isMe }: { member: Member; isMe: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 10, padding: "6px 8px",
        borderRadius: 4, cursor: "pointer",
        background: hovered ? "#35373c" : "transparent",
        transition: "background 0.1s",
      }}
    >
      <Avatar name={member.username} color={member.avatar_color}
        size={32} status={member.status} showStatus />
      <div>
        <div style={{
          color: member.status === "offline" ? "#72767d" : "#dcddde",
          fontSize: 14, fontWeight: isMe ? 600 : 400,
        }}>
          {member.username}
          {isMe && <span style={{ color: "#72767d", fontSize: 11, marginLeft: 4 }}>(você)</span>}
        </div>
      </div>
    </div>
  );
}
