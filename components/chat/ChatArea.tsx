"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatTime, formatDate, formatFullDate } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";

interface Message {
  id: string; content: string; created_at: string; user_id: string;
  profiles: { username: string; avatar_color: string; } | null;
}
interface Channel { id: string; name: string; type: string; }
interface Profile { id: string; username: string; avatar_color: string; }

interface Props { channel: Channel; profile: Profile; }

export default function ChatArea({ channel, profile }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("messages")
      .select("*, profiles(username, avatar_color)")
      .eq("channel_id", channel.id)
      .order("created_at", { ascending: true })
      .limit(100);
    setMessages((data as Message[]) ?? []);
    setLoading(false);
  }, [channel.id]);

  useEffect(() => {
    loadMessages();
    inputRef.current?.focus();
  }, [channel.id, loadMessages]);

  useEffect(() => {
    const sub = supabase
      .channel(`messages:${channel.id}`)
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "messages",
        filter: `channel_id=eq.${channel.id}`,
      }, async (payload) => {
        const { data } = await supabase
          .from("messages")
          .select("*, profiles(username, avatar_color)")
          .eq("id", payload.new.id)
          .single();
        if (data) setMessages(prev => [...prev, data as Message]);
      })
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "messages",
        filter: `channel_id=eq.${channel.id}`,
      }, (payload) => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, content: payload.new.content } : m));
      })
      .on("postgres_changes", {
        event: "DELETE", schema: "public", table: "messages",
        filter: `channel_id=eq.${channel.id}`,
      }, (payload) => {
        setMessages(prev => prev.filter(m => m.id !== payload.old.id));
      })
      .subscribe();
    return () => { supabase.removeChannel(sub); };
  }, [channel.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const content = input.trim();
    if (!content) return;
    setInput("");
    await supabase.from("messages").insert({
      channel_id: channel.id, user_id: profile.id, content,
    });
  }

  async function handleEdit(id: string) {
    if (!editContent.trim()) return;
    await supabase.from("messages").update({ content: editContent.trim() }).eq("id", id);
    setEditingId(null);
  }

  async function handleDelete(id: string) {
    if (confirm("Deletar esta mensagem?")) {
      await supabase.from("messages").delete().eq("id", id);
    }
  }

  if (channel.type === "voice") {
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", background: "#313338", gap: 16,
      }}>
        <div style={{ fontSize: 64 }}>🔊</div>
        <h2 style={{ color: "#fff", fontSize: 24, fontWeight: 700 }}>{channel.name}</h2>
        <p style={{ color: "#b5bac1", fontSize: 16 }}>Canal de voz — em breve</p>
      </div>
    );
  }

  // Group messages by date
  const grouped: { date: string; msgs: Message[] }[] = [];
  let curDate = "";
  messages.forEach(m => {
    const d = formatDate(m.created_at);
    if (d !== curDate) { curDate = d; grouped.push({ date: d, msgs: [m] }); }
    else grouped[grouped.length - 1].msgs.push(m);
  });

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#313338", overflow: "hidden", minWidth: 0 }}>
      {/* Header */}
      <div style={{
        height: 48, padding: "0 16px", borderBottom: "1px solid #1e1f22",
        display: "flex", alignItems: "center", gap: 8, flexShrink: 0,
        boxShadow: "0 1px 0 rgba(0,0,0,0.2)",
      }}>
        <span style={{ color: "#72767d", fontSize: 24, fontWeight: 300 }}>#</span>
        <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{channel.name}</h3>
        <div style={{ flex: 1 }} />
        <span style={{ color: "#b5bac1", fontSize: 13 }}>
          {messages.length} mensagens
        </span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
        {loading ? (
          <div style={{ textAlign: "center", color: "#b5bac1", padding: 40 }}>Carregando...</div>
        ) : messages.length === 0 ? (
          <div style={{ padding: "40px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>💬</div>
            <h3 style={{ color: "#fff", fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              Bem-vindo ao #{channel.name}!
            </h3>
            <p style={{ color: "#b5bac1", fontSize: 14 }}>
              Este é o início do canal #{channel.name}. Mande uma mensagem!
            </p>
          </div>
        ) : (
          grouped.map(group => (
            <div key={group.date}>
              <DateDivider label={group.date} />
              {group.msgs.map((msg, i) => {
                const prev = group.msgs[i - 1];
                const isGrouped = prev && prev.user_id === msg.user_id &&
                  new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() < 5 * 60 * 1000;
                const isOwn = msg.user_id === profile.id;
                return (
                  <MessageRow
                    key={msg.id} message={msg} isGrouped={!!isGrouped} isOwn={isOwn}
                    editingId={editingId} editContent={editContent}
                    onStartEdit={() => { setEditingId(msg.id); setEditContent(msg.content); }}
                    onCancelEdit={() => setEditingId(null)}
                    onSaveEdit={() => handleEdit(msg.id)}
                    onEditChange={setEditContent}
                    onDelete={() => handleDelete(msg.id)}
                  />
                );
              })}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "0 16px 24px", flexShrink: 0 }}>
        <div style={{
          background: "#383a40", borderRadius: 8,
          display: "flex", alignItems: "flex-end", padding: "0 16px", gap: 8,
        }}>
          <textarea
            ref={inputRef} value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={`Mensagem #${channel.name}`}
            rows={1}
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              color: "#dcddde", fontSize: 15, resize: "none", padding: "12px 0",
              maxHeight: 200, lineHeight: "1.5", fontFamily: "inherit",
            }}
            onInput={e => {
              const t = e.target as HTMLTextAreaElement;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 200) + "px";
            }}
          />
          <button onClick={handleSend} disabled={!input.trim()} style={{
            background: "none", border: "none",
            cursor: input.trim() ? "pointer" : "default",
            color: input.trim() ? "#5865f2" : "#4e5058",
            fontSize: 20, padding: "8px 0", transition: "color 0.15s",
          }} title="Enviar">➤</button>
        </div>
        <div style={{ color: "#72767d", fontSize: 12, marginTop: 4, paddingLeft: 4 }}>
          Enter para enviar · Shift+Enter para nova linha
        </div>
      </div>
    </div>
  );
}

function DateDivider({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "8px 16px", gap: 8 }}>
      <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
      <span style={{ color: "#949ba4", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
    </div>
  );
}

function MessageRow({ message, isGrouped, isOwn, editingId, editContent,
  onStartEdit, onCancelEdit, onSaveEdit, onEditChange, onDelete }: {
  message: Message; isGrouped: boolean; isOwn: boolean;
  editingId: string | null; editContent: string;
  onStartEdit: () => void; onCancelEdit: () => void; onSaveEdit: () => void;
  onEditChange: (v: string) => void; onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const isEditing = editingId === message.id;
  const name = message.profiles?.username ?? "Usuário";
  const color = message.profiles?.avatar_color ?? "#5865f2";

  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", gap: 16, padding: isGrouped ? "2px 16px" : "8px 16px",
        background: hovered ? "#2e3035" : "transparent",
        transition: "background 0.1s", position: "relative",
      }}
    >
      <div style={{ width: 40, flexShrink: 0, paddingTop: isGrouped ? 0 : 2 }}>
        {!isGrouped ? (
          <Avatar name={name} color={color} size={40} />
        ) : hovered ? (
          <span style={{ color: "#72767d", fontSize: 10, display: "block", textAlign: "right", paddingTop: 4 }}>
            {formatTime(message.created_at)}
          </span>
        ) : null}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {!isGrouped && (
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
            <span style={{ color: isOwn ? "#c9cdfb" : "#fff", fontWeight: 600, fontSize: 15 }}>{name}</span>
            <span style={{ color: "#72767d", fontSize: 11 }} title={formatFullDate(message.created_at)}>
              {formatTime(message.created_at)}
            </span>
          </div>
        )}

        {isEditing ? (
          <div>
            <textarea value={editContent} onChange={e => onEditChange(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSaveEdit(); }
                if (e.key === "Escape") onCancelEdit();
              }}
              style={{
                width: "100%", background: "#383a40", border: "1px solid #5865f2",
                borderRadius: 4, color: "#dcddde", fontSize: 15, padding: "8px",
                outline: "none", resize: "none", fontFamily: "inherit",
              }}
              rows={2} autoFocus
            />
            <div style={{ fontSize: 12, color: "#b5bac1", marginTop: 4 }}>
              Esc para cancelar · Enter para salvar
            </div>
          </div>
        ) : (
          <p style={{ color: "#dcddde", fontSize: 15, lineHeight: "1.5", wordBreak: "break-word", whiteSpace: "pre-wrap" }}>
            {message.content}
          </p>
        )}
      </div>

      {/* Actions */}
      {hovered && !isEditing && isOwn && (
        <div style={{
          position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)",
          display: "flex", gap: 4, background: "#2b2d31",
          border: "1px solid #1e1f22", borderRadius: 4, padding: "2px 4px",
        }}>
          <ActionBtn title="Editar" onClick={onStartEdit}>✏️</ActionBtn>
          <ActionBtn title="Deletar" onClick={onDelete} danger>🗑️</ActionBtn>
        </div>
      )}
    </div>
  );
}

function ActionBtn({ title, onClick, danger, children }: {
  title: string; onClick: () => void; danger?: boolean; children: React.ReactNode;
}) {
  return (
    <button onClick={onClick} title={title} style={{
      background: "none", border: "none", cursor: "pointer",
      fontSize: 14, padding: "2px 6px", borderRadius: 3,
      color: danger ? "#f23f43" : "#b5bac1",
    }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = danger ? "rgba(242,63,67,0.1)" : "#35373c"}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
    >{children}</button>
  );
}
