"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Channel, Message, User, getMessages, sendMessage } from "@/lib/store";
import Avatar from "./Avatar";

interface ChatAreaProps {
  channel: Channel;
  currentUser: User;
}

function formatTime(ts: number) {
  const d = new Date(ts);
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Hoje";
  if (d.toDateString() === yesterday.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export default function ChatArea({ channel, currentUser }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadMessages = useCallback(() => {
    setMessages(getMessages(channel.id));
  }, [channel.id]);

  useEffect(() => {
    loadMessages();
    inputRef.current?.focus();
  }, [channel.id, loadMessages]);

  useEffect(() => {
    function onNewMessage(e: Event) {
      const msg = (e as CustomEvent<Message>).detail;
      if (msg.channelId === channel.id) {
        setMessages((prev) => [...prev, msg]);
      }
    }
    window.addEventListener("new-message", onNewMessage);
    return () => window.removeEventListener("new-message", onNewMessage);
  }, [channel.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    const content = input.trim();
    if (!content) return;
    sendMessage(channel.id, content, currentUser);
    setInput("");
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // Group messages by author + time proximity
  const grouped: { date: string; messages: Message[] }[] = [];
  let currentDate = "";
  messages.forEach((msg) => {
    const date = formatDate(msg.timestamp);
    if (date !== currentDate) {
      currentDate = date;
      grouped.push({ date, messages: [msg] });
    } else {
      grouped[grouped.length - 1].messages.push(msg);
    }
  });

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#313338", overflow: "hidden" }}>
      {/* Channel header */}
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid #1e1f22",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <span style={{ color: "#72767d", fontSize: 22, fontWeight: 300 }}>#</span>
        <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{channel.name}</h3>
        <span style={{ color: "#72767d", fontSize: 14, marginLeft: 8 }}>
          Bem-vindo ao canal #{channel.name}
        </span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
        {messages.length === 0 ? (
          <div style={{ padding: "40px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
            <h3 style={{ color: "#fff", fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              Bem-vindo ao #{channel.name}!
            </h3>
            <p style={{ color: "#b5bac1", fontSize: 14 }}>
              Este é o início do canal #{channel.name}. Mande uma mensagem!
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.date}>
              {/* Date divider */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 16px",
                  gap: 8,
                }}
              >
                <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
                <span style={{ color: "#949ba4", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
                  {group.date}
                </span>
                <div style={{ flex: 1, height: 1, background: "#3f4147" }} />
              </div>

              {group.messages.map((msg, i) => {
                const prev = group.messages[i - 1];
                const isGrouped =
                  prev &&
                  prev.authorId === msg.authorId &&
                  msg.timestamp - prev.timestamp < 5 * 60 * 1000;

                return (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    isGrouped={isGrouped}
                    isOwn={msg.authorId === currentUser.id}
                  />
                );
              })}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "0 16px 24px" }}>
        <div
          style={{
            background: "#383a40",
            borderRadius: 8,
            display: "flex",
            alignItems: "flex-end",
            padding: "0 16px",
            gap: 8,
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Mensagem #${channel.name}`}
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#dcddde",
              fontSize: 15,
              resize: "none",
              padding: "12px 0",
              maxHeight: 200,
              lineHeight: "1.5",
              fontFamily: "inherit",
            }}
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 200) + "px";
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            style={{
              background: "none",
              border: "none",
              cursor: input.trim() ? "pointer" : "default",
              color: input.trim() ? "#5865f2" : "#4e5058",
              fontSize: 20,
              padding: "8px 0",
              transition: "color 0.15s",
            }}
            title="Enviar mensagem"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageItem({
  message,
  isGrouped,
  isOwn,
}: {
  message: Message;
  isGrouped: boolean;
  isOwn: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        gap: 16,
        padding: isGrouped ? "2px 16px" : "8px 16px",
        background: hovered ? "#2e3035" : "transparent",
        transition: "background 0.1s",
      }}
    >
      {/* Avatar or spacer */}
      <div style={{ width: 40, flexShrink: 0, paddingTop: isGrouped ? 0 : 2 }}>
        {!isGrouped ? (
          <Avatar name={message.authorName} color={message.authorAvatar} size={40} />
        ) : (
          hovered && (
            <span style={{ color: "#72767d", fontSize: 10, display: "block", textAlign: "right", paddingTop: 4 }}>
              {formatTime(message.timestamp)}
            </span>
          )
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {!isGrouped && (
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
            <span
              style={{
                color: isOwn ? "#5865f2" : "#fff",
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              {message.authorName}
            </span>
            <span style={{ color: "#72767d", fontSize: 11 }}>
              {formatTime(message.timestamp)}
            </span>
          </div>
        )}
        <p
          style={{
            color: "#dcddde",
            fontSize: 15,
            lineHeight: "1.5",
            wordBreak: "break-word",
            whiteSpace: "pre-wrap",
          }}
        >
          {message.content}
        </p>
      </div>
    </div>
  );
}
