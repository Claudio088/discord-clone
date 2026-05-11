"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import Avatar from "@/components/ui/Avatar";
import DirectMessage from "@/components/chat/DirectMessage";

interface Profile { id: string; username: string; avatar_color: string; status: string; }
interface Friendship {
  id: string; user_id: string; friend_id: string; status: string;
  profiles: Profile | null;
  friend_profile: Profile | null;
}

interface Props { currentUser: Profile; }

export default function FriendsPage({ currentUser }: Props) {
  const [tab, setTab] = useState<"online" | "all" | "pending" | "add">("online");
  const [friends, setFriends] = useState<Profile[]>([]);
  const [pending, setPending] = useState<{ id: string; from: Profile }[]>([]);
  const [addUsername, setAddUsername] = useState("");
  const [addMsg, setAddMsg] = useState("");
  const [addError, setAddError] = useState("");
  const [dmFriend, setDmFriend] = useState<Profile | null>(null);

  const loadFriends = useCallback(async () => {
    const { data } = await supabase
      .from("friendships")
      .select("*, profiles!friendships_user_id_fkey(id,username,avatar_color,status), friend_profile:profiles!friendships_friend_id_fkey(id,username,avatar_color,status)")
      .or(`user_id.eq.${currentUser.id},friend_id.eq.${currentUser.id}`)
      .eq("status", "accepted");

    const list: Profile[] = [];
    (data ?? []).forEach((f: Friendship) => {
      if (f.user_id === currentUser.id && f.friend_profile) list.push(f.friend_profile);
      else if (f.friend_id === currentUser.id && f.profiles) list.push(f.profiles);
    });
    setFriends(list);

    const { data: pData } = await supabase
      .from("friendships")
      .select("id, user_id, profiles!friendships_user_id_fkey(id,username,avatar_color,status)")
      .eq("friend_id", currentUser.id)
      .eq("status", "pending");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setPending((pData ?? []).map((p: any) => {
      const prof = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles;
      return { id: p.id as string, from: prof as Profile };
    }).filter(p => p.from));
  }, [currentUser.id]);

  useEffect(() => { loadFriends(); }, [loadFriends]);

  async function handleAddFriend() {
    setAddMsg(""); setAddError("");
    if (!addUsername.trim()) return;
    if (addUsername.trim().toLowerCase() === currentUser.username.toLowerCase()) {
      setAddError("Você não pode adicionar a si mesmo."); return;
    }
    const { data: target } = await supabase
      .from("profiles").select("*").ilike("username", addUsername.trim()).single();
    if (!target) { setAddError("Usuário não encontrado."); return; }

    const { error } = await supabase.from("friendships").insert({
      user_id: currentUser.id, friend_id: target.id, status: "pending",
    });
    if (error) {
      if (error.message.includes("unique")) setAddError("Pedido já enviado.");
      else setAddError(error.message);
      return;
    }
    setAddMsg(`Pedido enviado para ${target.username}!`);
    setAddUsername("");
  }

  async function handleAccept(id: string) {
    await supabase.from("friendships").update({ status: "accepted" }).eq("id", id);
    loadFriends();
  }

  async function handleReject(id: string) {
    await supabase.from("friendships").delete().eq("id", id);
    loadFriends();
  }

  async function handleRemoveFriend(friendId: string) {
    if (!confirm("Remover este amigo?")) return;
    await supabase.from("friendships").delete()
      .or(`and(user_id.eq.${currentUser.id},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${currentUser.id})`);
    loadFriends();
  }

  if (dmFriend) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{
          height: 48, padding: "0 16px", borderBottom: "1px solid #1e1f22",
          display: "flex", alignItems: "center", gap: 8, flexShrink: 0,
        }}>
          <button onClick={() => setDmFriend(null)} style={{
            background: "none", border: "none", color: "#b5bac1",
            cursor: "pointer", fontSize: 20, padding: "0 8px 0 0",
          }}>←</button>
          <Avatar name={dmFriend.username} color={dmFriend.avatar_color} size={28} />
          <span style={{ color: "#fff", fontWeight: 700 }}>{dmFriend.username}</span>
        </div>
        <DirectMessage friend={dmFriend} currentUser={currentUser} />
      </div>
    );
  }

  const displayFriends = tab === "online" ? friends.filter(f => f.status !== "offline") : friends;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#313338", minWidth: 0 }}>
      {/* Header */}
      <div style={{
        height: 48, padding: "0 16px", borderBottom: "1px solid #1e1f22",
        display: "flex", alignItems: "center", gap: 16, flexShrink: 0,
      }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>👥 Amigos</span>
        <div style={{ width: 1, height: 24, background: "#3f4147" }} />
        {(["online","all","pending","add"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: tab === t ? "#404249" : "none",
            border: "none", borderRadius: 4, padding: "4px 10px",
            color: tab === t ? "#fff" : "#b5bac1",
            cursor: "pointer", fontSize: 14, fontWeight: tab === t ? 600 : 400,
          }}>
            {t === "online" ? "Online" : t === "all" ? "Todos" : t === "pending" ? `Pendente${pending.length > 0 ? ` (${pending.length})` : ""}` : "Adicionar amigo"}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
        {tab === "add" ? (
          <div style={{ maxWidth: 480 }}>
            <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
              Adicionar amigo
            </h3>
            <p style={{ color: "#b5bac1", fontSize: 14, marginBottom: 16 }}>
              Você pode adicionar amigos pelo nome de usuário deles.
            </p>
            <div style={{
              background: "#1e1f22", borderRadius: 8, padding: 16,
              display: "flex", gap: 8, alignItems: "center",
            }}>
              <input value={addUsername} onChange={e => setAddUsername(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAddFriend()}
                placeholder="Digite um nome de usuário"
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none",
                  color: "#dcddde", fontSize: 15,
                }}
              />
              <button onClick={handleAddFriend} style={{
                background: "#5865f2", color: "#fff", border: "none",
                borderRadius: 4, padding: "8px 16px", cursor: "pointer",
                fontWeight: 600, fontSize: 14, whiteSpace: "nowrap",
              }}>Enviar pedido</button>
            </div>
            {addMsg && <p style={{ color: "#23a55a", fontSize: 14, marginTop: 8 }}>{addMsg}</p>}
            {addError && <p style={{ color: "#f23f43", fontSize: 14, marginTop: 8 }}>{addError}</p>}
          </div>
        ) : tab === "pending" ? (
          <div>
            <h4 style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>
              Pedidos recebidos — {pending.length}
            </h4>
            {pending.length === 0 ? (
              <p style={{ color: "#72767d", fontSize: 14 }}>Nenhum pedido pendente.</p>
            ) : pending.map(p => (
              <div key={p.id} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                borderRadius: 8, marginBottom: 4,
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#35373c"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
              >
                <Avatar name={p.from.username} color={p.from.avatar_color} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#fff", fontWeight: 600 }}>{p.from.username}</div>
                  <div style={{ color: "#b5bac1", fontSize: 13 }}>Pedido de amizade recebido</div>
                </div>
                <button onClick={() => handleAccept(p.id)} style={{
                  background: "#23a55a", color: "#fff", border: "none",
                  borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16,
                }} title="Aceitar">✓</button>
                <button onClick={() => handleReject(p.id)} style={{
                  background: "#f23f43", color: "#fff", border: "none",
                  borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16,
                }} title="Recusar">✕</button>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <h4 style={{ color: "#b5bac1", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>
              {tab === "online" ? "Online" : "Todos os amigos"} — {displayFriends.length}
            </h4>
            {displayFriends.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40 }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>👥</div>
                <p style={{ color: "#b5bac1", fontSize: 16 }}>
                  {tab === "online" ? "Nenhum amigo online." : "Você ainda não tem amigos. Adicione alguém!"}
                </p>
              </div>
            ) : displayFriends.map(f => (
              <div key={f.id} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                borderRadius: 8, marginBottom: 4, cursor: "pointer",
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#35373c"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
              >
                <Avatar name={f.username} color={f.avatar_color} size={40} status={f.status} showStatus />
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#fff", fontWeight: 600 }}>{f.username}</div>
                  <div style={{ color: "#b5bac1", fontSize: 13 }}>
                    {f.status === "online" ? "Online" : f.status === "idle" ? "Ausente" : f.status === "dnd" ? "Não perturbe" : "Offline"}
                  </div>
                </div>
                <button onClick={() => setDmFriend(f)} style={{
                  background: "#2b2d31", color: "#b5bac1", border: "none",
                  borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 18,
                }} title="Mensagem">💬</button>
                <button onClick={() => handleRemoveFriend(f.id)} style={{
                  background: "#2b2d31", color: "#b5bac1", border: "none",
                  borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 16,
                }} title="Remover amigo">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
