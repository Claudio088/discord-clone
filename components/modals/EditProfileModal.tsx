"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { AVATAR_COLORS } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

interface Profile { id: string; username: string; avatar_color: string; status: string; about_me: string | null; }
interface Props { profile: Profile; onClose: () => void; onSave: () => void; }

export default function EditProfileModal({ profile, onClose, onSave }: Props) {
  const [username, setUsername] = useState(profile.username);
  const [aboutMe, setAboutMe] = useState(profile.about_me ?? "");
  const [color, setColor] = useState(profile.avatar_color);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    if (username.trim().length < 2) { setError("Nome muito curto."); return; }
    setLoading(true);
    const { error: err } = await supabase.from("profiles").update({
      username: username.trim(),
      avatar_color: color,
      about_me: aboutMe.trim() || null,
    }).eq("id", profile.id);
    if (err) {
      if (err.message.includes("unique")) setError("Nome de usuário já em uso.");
      else setError(err.message);
      setLoading(false); return;
    }
    onSave(); onClose();
    setLoading(false);
  }

  return (
    <Modal title="Editar perfil" onClose={onClose} width={480}>
      <div style={{ display: "flex", gap: 24, marginBottom: 20 }}>
        <div>
          <Avatar name={username || "?"} color={color} size={80} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Cor do avatar
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {AVATAR_COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width: 28, height: 28, borderRadius: "50%", background: c,
                border: color === c ? "3px solid #fff" : "3px solid transparent",
                cursor: "pointer", transition: "border 0.15s",
              }} />
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 8 }}>
          Nome de usuário
        </label>
        <input value={username} onChange={e => setUsername(e.target.value)}
          style={{
            width: "100%", padding: "10px 12px", background: "#1e1f22",
            border: "1px solid #1e1f22", borderRadius: 4, color: "#dcddde",
            fontSize: 16, outline: "none",
          }}
          onFocus={e => (e.target.style.borderColor = "#5865f2")}
          onBlur={e => (e.target.style.borderColor = "#1e1f22")}
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 8 }}>
          Sobre mim
        </label>
        <textarea value={aboutMe} onChange={e => setAboutMe(e.target.value)}
          placeholder="Conte algo sobre você..."
          rows={3}
          style={{
            width: "100%", padding: "10px 12px", background: "#1e1f22",
            border: "1px solid #1e1f22", borderRadius: 4, color: "#dcddde",
            fontSize: 15, outline: "none", resize: "vertical", fontFamily: "inherit",
          }}
          onFocus={e => (e.target.style.borderColor = "#5865f2")}
          onBlur={e => (e.target.style.borderColor = "#1e1f22")}
        />
      </div>

      {error && <p style={{ color: "#f23f43", fontSize: 14, marginBottom: 12 }}>{error}</p>}

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button loading={loading} onClick={handleSave}>Salvar</Button>
      </div>
    </Modal>
  );
}
