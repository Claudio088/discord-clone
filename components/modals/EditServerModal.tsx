"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

interface Server { id: string; name: string; icon: string; }
interface Props { server: Server; onClose: () => void; onSave: () => void; }

const ICONS = ["🎮","🎵","🎨","📚","🏆","🌟","🔥","💎","⚡","🎯","🚀","🌈","🎃","🎄","🎉","🏠","🌍","🐉"];

export default function EditServerModal({ server, onClose, onSave }: Props) {
  const [name, setName] = useState(server.name);
  const [icon, setIcon] = useState(server.icon);
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  async function handleSave() {
    if (!name.trim()) return;
    setLoading(true);
    await supabase.from("servers").update({ name: name.trim(), icon }).eq("id", server.id);
    onSave(); onClose();
    setLoading(false);
  }

  async function handleDelete() {
    setLoading(true);
    await supabase.from("servers").delete().eq("id", server.id);
    onSave(); onClose();
    setLoading(false);
  }

  return (
    <Modal title="Configurações do servidor" onClose={onClose} width={480}>
      <div style={{ marginBottom: 20 }}>
        <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Ícone
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {ICONS.map(ic => (
            <button key={ic} onClick={() => setIcon(ic)} style={{
              width: 44, height: 44, borderRadius: "50%", fontSize: 22,
              background: icon === ic ? "#5865f2" : "#2b2d31",
              border: icon === ic ? "2px solid #fff" : "2px solid transparent",
              cursor: "pointer", transition: "all 0.15s",
            }}>{ic}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 8 }}>
          Nome do servidor
        </label>
        <input value={name} onChange={e => setName(e.target.value)}
          style={{
            width: "100%", padding: "10px 12px", background: "#1e1f22",
            border: "1px solid #1e1f22", borderRadius: 4, color: "#dcddde",
            fontSize: 16, outline: "none",
          }}
          onFocus={e => (e.target.style.borderColor = "#5865f2")}
          onBlur={e => (e.target.style.borderColor = "#1e1f22")}
        />
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center" }}>
        <Button variant="danger" onClick={() => setShowDelete(true)}>Deletar servidor</Button>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={loading} onClick={handleSave}>Salvar</Button>
        </div>
      </div>

      {showDelete && (
        <div style={{
          marginTop: 16, background: "rgba(242,63,67,0.1)",
          border: "1px solid #f23f43", borderRadius: 4, padding: 16,
        }}>
          <p style={{ color: "#fff", marginBottom: 12 }}>
            Tem certeza? Esta ação é irreversível e vai deletar todos os canais e mensagens.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" size="sm" onClick={() => setShowDelete(false)}>Cancelar</Button>
            <Button variant="danger" size="sm" loading={loading} onClick={handleDelete}>
              Sim, deletar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
