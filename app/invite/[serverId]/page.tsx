"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";

export const dynamic = "force-dynamic";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const serverId = params.serverId as string;
  const [server, setServer] = useState<{ name: string; icon: string } | null>(null);
  const [status, setStatus] = useState<"loading" | "join" | "joined" | "error" | "auth">("loading");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) { setStatus("auth"); return; }
      setUserId(session.session.user.id);
      const { data } = await supabase.from("servers").select("name, icon").eq("id", serverId).single();
      if (!data) { setStatus("error"); return; }
      setServer(data);
      setStatus("join");
    }
    init();
  }, [serverId]);

  async function handleJoin() {
    if (!userId) return;
    await supabase.from("server_members").upsert({ server_id: serverId, user_id: userId });
    setStatus("joined");
    setTimeout(() => router.push("/"), 1500);
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #5865f2 0%, #23272a 100%)",
    }}>
      <div style={{
        background: "#313338", borderRadius: 8, padding: 40, maxWidth: 440, width: "100%",
        textAlign: "center", boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      }}>
        {status === "loading" && <p style={{ color: "#b5bac1" }}>Carregando...</p>}
        {status === "auth" && (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
            <h2 style={{ color: "#fff", marginBottom: 8 }}>Faça login primeiro</h2>
            <p style={{ color: "#b5bac1", marginBottom: 20 }}>Você precisa estar logado para aceitar convites.</p>
            <button onClick={() => router.push("/")} style={{
              background: "#5865f2", color: "#fff", border: "none",
              borderRadius: 4, padding: "12px 24px", cursor: "pointer", fontWeight: 600,
            }}>Ir para o login</button>
          </>
        )}
        {status === "error" && (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
            <h2 style={{ color: "#fff", marginBottom: 8 }}>Convite inválido</h2>
            <p style={{ color: "#b5bac1" }}>Este servidor não existe ou o convite expirou.</p>
          </>
        )}
        {status === "join" && server && (
          <>
            <div style={{ fontSize: 64, marginBottom: 16 }}>{server.icon}</div>
            <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
              Você foi convidado para
            </h2>
            <h3 style={{ color: "#5865f2", fontSize: 24, fontWeight: 700, marginBottom: 20 }}>
              {server.name}
            </h3>
            <button onClick={handleJoin} style={{
              background: "#5865f2", color: "#fff", border: "none",
              borderRadius: 4, padding: "14px 32px", cursor: "pointer",
              fontWeight: 700, fontSize: 16, width: "100%",
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#4752c4"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "#5865f2"}
            >
              Aceitar convite
            </button>
          </>
        )}
        {status === "joined" && (
          <>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
            <h2 style={{ color: "#fff", marginBottom: 8 }}>Bem-vindo!</h2>
            <p style={{ color: "#b5bac1" }}>Redirecionando...</p>
          </>
        )}
      </div>
    </div>
  );
}
