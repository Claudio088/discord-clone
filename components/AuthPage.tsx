"use client";

import { useState } from "react";
import { loginUser, registerUser, setCurrentUser, joinServer, getServers } from "@/lib/store";

interface AuthPageProps {
  onAuth: () => void;
}

export default function AuthPage({ onAuth }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Preencha todos os campos.");
      return;
    }
    if (username.trim().length < 2) {
      setError("Nome de usuário muito curto.");
      return;
    }
    if (password.length < 4) {
      setError("Senha deve ter pelo menos 4 caracteres.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));

    if (mode === "register") {
      const user = registerUser(username.trim(), password);
      if (!user) {
        setError("Nome de usuário já está em uso.");
        setLoading(false);
        return;
      }
      setCurrentUser(user);
      // Auto-join default server
      const servers = getServers();
      servers.forEach((s) => joinServer(s.id, user));
      onAuth();
    } else {
      const user = loginUser(username.trim(), password);
      if (!user) {
        setError("Usuário ou senha incorretos.");
        setLoading(false);
        return;
      }
      setCurrentUser(user);
      const servers = getServers();
      servers.forEach((s) => joinServer(s.id, user));
      onAuth();
    }
    setLoading(false);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #5865f2 0%, #3b3f8c 50%, #23272a 100%)",
      }}
    >
      <div
        style={{
          background: "#313338",
          borderRadius: 8,
          padding: "32px 40px",
          width: "100%",
          maxWidth: 480,
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#5865f2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
              fontSize: 32,
            }}
          >
            💬
          </div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            {mode === "login" ? "Bem-vindo de volta!" : "Criar uma conta"}
          </h1>
          <p style={{ color: "#b5bac1", fontSize: 14 }}>
            {mode === "login" ? "Ficamos felizes em te ver de novo!" : "Junte-se aos seus amigos"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                color: "#b5bac1",
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 8,
              }}
            >
              Nome de usuário
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Seu nome de usuário"
              style={{
                width: "100%",
                padding: "10px 12px",
                background: "#1e1f22",
                border: "1px solid #1e1f22",
                borderRadius: 4,
                color: "#dcddde",
                fontSize: 16,
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#5865f2")}
              onBlur={(e) => (e.target.style.borderColor = "#1e1f22")}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                color: "#b5bac1",
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 8,
              }}
            >
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              style={{
                width: "100%",
                padding: "10px 12px",
                background: "#1e1f22",
                border: "1px solid #1e1f22",
                borderRadius: 4,
                color: "#dcddde",
                fontSize: 16,
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#5865f2")}
              onBlur={(e) => (e.target.style.borderColor = "#1e1f22")}
            />
          </div>

          {error && (
            <div
              style={{
                background: "#f23f4320",
                border: "1px solid #f23f43",
                borderRadius: 4,
                padding: "8px 12px",
                color: "#f23f43",
                fontSize: 14,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              background: loading ? "#4752c4" : "#5865f2",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              fontSize: 16,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => !loading && ((e.target as HTMLButtonElement).style.background = "#4752c4")}
            onMouseLeave={(e) => !loading && ((e.target as HTMLButtonElement).style.background = "#5865f2")}
          >
            {loading ? "Carregando..." : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: 14, color: "#b5bac1" }}>
          {mode === "login" ? (
            <>
              Não tem uma conta?{" "}
              <button
                onClick={() => { setMode("register"); setError(""); }}
                style={{ color: "#00a8fc", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
              >
                Registre-se
              </button>
            </>
          ) : (
            <>
              Já tem uma conta?{" "}
              <button
                onClick={() => { setMode("login"); setError(""); }}
                style={{ color: "#00a8fc", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
              >
                Entrar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
