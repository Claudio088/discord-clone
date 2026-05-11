"use client";

const STATUS_COLORS: Record<string, string> = {
  online: "#23a55a",
  idle: "#f0b232",
  dnd: "#f23f43",
  offline: "#80848e",
};

interface AvatarProps {
  name: string;
  color?: string;
  size?: number;
  status?: string;
  showStatus?: boolean;
  onClick?: () => void;
}

export default function Avatar({
  name, color = "#5865f2", size = 40, status, showStatus = false, onClick,
}: AvatarProps) {
  const initials = name.slice(0, 2).toUpperCase();
  const fontSize = size * 0.38;
  const statusSize = Math.max(size * 0.3, 10);
  const borderSize = Math.max(size * 0.07, 2);

  return (
    <div
      onClick={onClick}
      style={{
        position: "relative", width: size, height: size, flexShrink: 0,
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div style={{
        width: size, height: size, borderRadius: "50%", backgroundColor: color,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize, fontWeight: 700, color: "#fff", userSelect: "none",
        transition: "filter 0.15s",
      }}
        onMouseEnter={e => onClick && ((e.currentTarget as HTMLElement).style.filter = "brightness(0.85)")}
        onMouseLeave={e => onClick && ((e.currentTarget as HTMLElement).style.filter = "")}
      >
        {initials}
      </div>
      {showStatus && status && (
        <div style={{
          position: "absolute", bottom: 0, right: 0,
          width: statusSize, height: statusSize, borderRadius: "50%",
          backgroundColor: STATUS_COLORS[status] ?? STATUS_COLORS.offline,
          border: `${borderSize}px solid #2b2d31`,
        }} />
      )}
    </div>
  );
}
