"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatTime, formatDate } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";

interface DM {
  id: string; content: string; created_at: string;
  sender_id: string; receiver_id: string;
  profiles: { username: string; avatar_color: string; } | null;
}
interface Profile { id: string; username: string; avatar_color: string; }

interface Props { friend: Profile; currentUser: Profile; }

export default function DirectMessage({ friend, currentUser }: Props) {
  const [messages, setMessages] = useState<DM[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("direct_messages")
      .select("*, profiles!direct_messages_sender_id_fkey(username, avatar_color)")
      .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${friend.id}),and(sender_id.eq.${friend.id},receiver_id.eq.${currentUser.id})`)
      .order("created_at", { ascending: true })
      .limit(100);
    setMessages((data as DM[]) ?? []);
  }, [currentUser.id, friend.id]);

  useEffect(() => { load(); inputRef.current?.focus(); }, [friend.id, load]);

  useEffect(() => {
    const sub = supabase
      .channel(`dm:${[currentUser.id, friend.id].sort().join("-")}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, async (payload) => {
        const n = payload.new;
        if ((n.sender_id === currentUser.id && n.receiver_id === friend.id) ||
          (n.sender_id === friend.id && n.receiver_id === currentUser.id)) {
          const { data } = await supabase
            .from("direct_messages")
            .select("*, profiles!direct_messages_sender_id_fkey(username, avatar_color)")
            .eq("id", n.id).single();
          if (data) setMessages(prev => [...prev, data as DM]);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(sub); };
  }, [currentUser.id, friend.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function handleSend() {
    const content = input.trim();
    if (!content) return;
    setInput("");
    await supabase.from("direct_messages").insert({
      sender_id: currentUser.id, receiver_id: friend.id, content,
    });
  }

  const grouped: { date: string; msgs: DM[] }[] = [];
  let curDate = "";
  messages.forEach(m => {
    const d = formatDate(m.created_at);
    if (d !== curDate) { curDate = d; grouped.push({ date: d, msgs: [m] }); }
    else grouped[grouped.length - 1].msgs.push(m);
  });

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#313338", overflow: "hidden", minWidth: 0 }}>
      <div style={{
        height: 48, padding: "0 16px", borderBottom: "1px solid #1e1f22",
        display: "flex", alignItems: "center", gap: 10, flexShrink: 0,
      }}>
        <Avatar name={friend.username} color={friend.avatar_color} size={28} />
        <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{friend.username}</h3>
        <span style={{ color: "#b5bac1", fontSize: 13 }}>Mensagem direta</span>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
        {messages.length === 0 ? (
          <div style={{ padding: "40px 16px", textAlign: "center" }}>
            <Avatar name={friend.username} color={friend.avatar_color} size={80} />
            <h3 style={{ color: "#fff", fontSize: 22, fontWeight: 700, marginTop: 16, marginBottom: 8 }}>
              {friend.username}
            </h3>
            <p style={{ color: "#b5bac1" }}>
              Este é o início da sua conversa com {friend.username}.
            </p>
          </div>
        ) : grouped.map(group => (
          <div key={group.date}>
            <div style={{ display: "flex", alignItems: "center", padding: "8px 16px", gap: 8 }}>
              <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
              <span style={{ color: "#949ba4", fontSize: 12, fontWeight: 600 }}>{group.date}</span>
              <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
            </div>
            {group.msgs.map((msg, i) => {
              const prev = group.msgs[i - 1];
              const isGrouped = prev && prev.sender_id === msg.sender_id &&
                new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() < 5 * 60 * 1000;
              const name = msg.profiles?.username ?? "Usuário";
              const color = msg.profiles?.avatar_color ?? "#5865f2";
              const isOwn = msg.sender_id === currentUser.id;
              return (
                <div key={msg.id} style={{
                  display: "flex", gap: 16, padding: isGrouped ? "2px 16px" : "8px 16px",
                }}>
                  <div style={{ width: 40, flexShrink: 0 }}>
                    {!isGrouped && <Avatar name={name} color={color} size={40} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    {!isGrouped && (
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
                        <span style={{ color: isOwn ? "#c9cdfb" : "#fff", fontWeight: 600, fontSize: 15 }}>{name}</span>
                        <span style={{ color: "#72767d", fontSize: 11 }}>{formatTime(msg.created_at)}</span>
                      </div>
                    )}
                    <p style={{ color: "#dcddde", fontSize: 15, lineHeight: "1.5", wordBreak: "break-word", whiteSpace: "pre-wrap" }}>
                      {msg.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{ padding: "0 16px 24px", flexShrink: 0 }}>
        <div style={{
          background: "#383a40", borderRadius: 8,
          display: "flex", alignItems: "flex-end", padding: "0 16px", gap: 8,
        }}>
          <textarea ref={inputRef} value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={`Mensagem @${friend.username}`}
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
            fontSize: 20, padding: "8px 0",
          }}>➤</button>
        </div>
      </div>
    </div>
  );
}
