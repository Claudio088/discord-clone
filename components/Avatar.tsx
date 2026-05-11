"use client";

interface AvatarProps {
  name: string;
  color: string;
  size?: number;
  status?: "online" | "idle" | "dnd" | "offline";
  showStatus?: boolean;
}

const statusColors: Record<string, string> = {
  online: "#23a55a",
  idle: "#f0b232",
  dnd: "#f23f43",
  offline: "#80848e",
};

export default function Avatar({ name, color, size = 40, status, showStatus = false }: AvatarProps) {
  const initials = name.slice(0, 2).toUpperCase();
  const fontSize = size * 0.38;
  const statusSize = size * 0.32;
  const statusBorder = size * 0.08;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize,
          fontWeight: 700,
          color: "#fff",
          userSelect: "none",
        }}
      >
        {initials}
      </div>
      {showStatus && status && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: statusSize,
            height: statusSize,
            borderRadius: "50%",
            backgroundColor: statusColors[status] || statusColors.offline,
            border: `${statusBorder}px solid #2b2d31`,
          }}
        />
      )}
    </div>
  );
}
