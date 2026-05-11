"use client";

import { Member } from "@/lib/store";
import Avatar from "./Avatar";

interface MembersSidebarProps {
  members: Member[];
  currentUserId: string;
}

export default function MembersSidebar({ members, currentUserId }: MembersSidebarProps) {
  const online = members.filter((m) => m.status !== "offline");
  const offline = members.filter((m) => m.status === "offline");

  return (
    <div
      style={{
        width: 240,
        background: "#2b2d31",
        flexShrink: 0,
        overflowY: "auto",
        padding: "16px 8px",
      }}
    >
      {online.length > 0 && (
        <>
          <div
            style={{
              color: "#949ba4",
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              padding: "0 8px 8px",
            }}
          >
            Online — {online.length}
          </div>
          {online.map((m) => (
            <MemberItem key={m.userId} member={m} isCurrentUser={m.userId === currentUserId} />
          ))}
        </>
      )}

      {offline.length > 0 && (
        <>
          <div
            style={{
              color: "#949ba4",
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              padding: "16px 8px 8px",
            }}
          >
            Offline — {offline.length}
          </div>
          {offline.map((m) => (
            <MemberItem key={m.userId} member={m} isCurrentUser={m.userId === currentUserId} />
          ))}
        </>
      )}

      {members.length === 0 && (
        <div style={{ color: "#72767d", fontSize: 13, padding: "8px", textAlign: "center" }}>
          Nenhum membro ainda
        </div>
      )}
    </div>
  );
}

function MemberItem({ member, isCurrentUser }: { member: Member; isCurrentUser: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "6px 8px",
        borderRadius: 4,
        cursor: "pointer",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#35373c")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
    >
      <Avatar
        name={member.username}
        color={member.avatar}
        size={32}
        status={member.status}
        showStatus
      />
      <div>
        <div
          style={{
            color: member.status === "offline" ? "#72767d" : "#dcddde",
            fontSize: 14,
            fontWeight: isCurrentUser ? 600 : 400,
          }}
        >
          {member.username}
          {isCurrentUser && (
            <span style={{ color: "#72767d", fontSize: 11, marginLeft: 4 }}>(você)</span>
          )}
        </div>
      </div>
    </div>
  );
}
