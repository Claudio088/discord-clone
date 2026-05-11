"use client";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "danger" | "ghost" | "success";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const VARIANTS = {
  primary: { bg: "#5865f2", hover: "#4752c4", color: "#fff" },
  danger:  { bg: "#f23f43", hover: "#a12d2f", color: "#fff" },
  ghost:   { bg: "transparent", hover: "#35373c", color: "#dcddde" },
  success: { bg: "#23a55a", hover: "#1a7a43", color: "#fff" },
};

const SIZES = {
  sm: { padding: "6px 12px", fontSize: 13 },
  md: { padding: "10px 20px", fontSize: 14 },
  lg: { padding: "14px 28px", fontSize: 16 },
};

export default function Button({
  variant = "primary", size = "md", loading, children, disabled, style, ...props
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const isDisabled = disabled || loading;

  return (
    <button
      {...props}
      disabled={isDisabled}
      style={{
        ...s, background: v.bg, color: v.color,
        border: "none", borderRadius: 4, fontWeight: 600,
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.6 : 1,
        transition: "background 0.15s, opacity 0.15s",
        display: "inline-flex", alignItems: "center", gap: 6,
        ...style,
      }}
      onMouseEnter={e => !isDisabled && ((e.currentTarget as HTMLElement).style.background = v.hover)}
      onMouseLeave={e => !isDisabled && ((e.currentTarget as HTMLElement).style.background = v.bg)}
    >
      {loading ? "Carregando..." : children}
    </button>
  );
}
