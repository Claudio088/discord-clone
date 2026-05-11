"use client";
import { useEffect } from "react";

interface ModalProps {
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}

export default function Modal({ title, onClose, children, width = 440 }: ModalProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#313338", borderRadius: 8, width, maxWidth: "95vw",
          maxHeight: "90vh", overflow: "auto",
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
        }}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div style={{
            padding: "16px 16px 0", display: "flex",
            alignItems: "center", justifyContent: "space-between",
          }}>
            <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700 }}>{title}</h2>
            <button onClick={onClose} style={{
              background: "none", border: "none", color: "#b5bac1",
              fontSize: 20, cursor: "pointer", lineHeight: 1, padding: 4,
            }}>✕</button>
          </div>
        )}
        <div style={{ padding: 16 }}>{children}</div>
      </div>
    </div>
  );
}
