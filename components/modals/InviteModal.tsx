"use client";
import { useState } from "react";
import Modal from "@/components/ui/Modal";

interface Props { serverId: string; serverName: string; onClose: () => void; }

export default function InviteModal({ serverId, serverName, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const link = typeof window !== "undefined"
    ? `${window.location.origin}/invite/${serverId}`
    : `https://seusite.vercel.app/invite/${serverId}`;

  function handleCopy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal title={`Convidar para ${serverName}`} onClose={onClose} width={460}>
      <p style={{ color: "#b5bac1", fontSize: 14, marginBottom: 16 }}>
        Compartilhe este link para convidar pessoas para o servidor.
      </p>
      <div style={{
        background: "#1e1f22", borderRadius: 4, padding: "10px 12px",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <span style={{
          flex: 1, color: "#dcddde", fontSize: 14,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{link}</span>
        <button onClick={handleCopy} style={{
          background: copied ? "#23a55a" : "#5865f2",
          color: "#fff", border: "none", borderRadius: 4,
          padding: "6px 14px", cursor: "pointer", fontWeight: 600,
          fontSize: 14, whiteSpace: "nowrap", transition: "background 0.2s",
        }}>
          {copied ? "✓ Copiado!" : "Copiar"}
        </button>
      </div>
      <p style={{ color: "#72767d", fontSize: 12, marginTop: 8 }}>
        O link leva para a página de convite onde o usuário pode entrar no servidor.
      </p>
    </Modal>
  );
}
