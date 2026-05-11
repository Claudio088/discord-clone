"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { getAvatarColor } from "@/lib/utils";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (mode === "register" && username.trim().length < 2) {
      setError("Nome de usuário deve ter pelo menos 2 caracteres."); return;
    }
    if (password.length < 6) {
      setError("Senha deve ter pelo menos 6 caracteres."); return;
    }
    setLoading(true);

    if (mode === "register") {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) { setError(signUpError.message); setLoading(false); return; }
      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          username: username.trim(),
          avatar_color: getAvatarColor(username.trim()),
          status: "online",
        });
        if (profileError) {
          if (profileError.message.includes("unique")) {
            setError("Nome de usuário já está em uso.");
          } else {
            setError(profileError.message);
          }
          setLoading(false); return;
        }
        setSuccess("Conta criada! Verifique seu email para confirmar.");
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError("Email ou senha incorretos.");
        setLoading(false); return;
      }
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #5865f2 0%, #3b3f8c 40%, #23272a 100%)",
    }}>
      <div style={{
        background: "#313338", borderRadius: 8, padding: "32px 40px",
        width: "100%", maxWidth: 480, boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%", background: "#5865f2",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 12px", fontSize: 32,
          }}>💬</div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            {mode === "login" ? "Bem-vindo de volta!" : "Criar uma conta"}
          </h1>
          <p style={{ color: "#b5bac1", fontSize: 14 }}>
            {mode === "login" ? "Ficamos felizes em te ver de novo!" : "Junte-se aos seus amigos"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <Input
              label="Nome de usuário"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="seunome"
              required
            />
          )}
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          {error && (
            <div style={{
              background: "rgba(242,63,67,0.1)", border: "1px solid #f23f43",
              borderRadius: 4, padding: "8px 12px", color: "#f23f43",
              fontSize: 14, marginBottom: 16,
            }}>{error}</div>
          )}
          {success && (
            <div style={{
              background: "rgba(35,165,90,0.1)", border: "1px solid #23a55a",
              borderRadius: 4, padding: "8px 12px", color: "#23a55a",
              fontSize: 14, marginBottom: 16,
            }}>{success}</div>
          )}

          <Button type="submit" loading={loading} style={{ width: "100%", justifyContent: "center" }}>
            {mode === "login" ? "Entrar" : "Criar conta"}
          </Button>
        </form>

        <div style={{ marginTop: 16, fontSize: 14, color: "#b5bac1" }}>
          {mode === "login" ? (
            <>Não tem uma conta?{" "}
              <button onClick={() => { setMode("register"); setError(""); }}
                style={{ color: "#00a8fc", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}>
                Registre-se
              </button>
            </>
          ) : (
            <>Já tem uma conta?{" "}
              <button onClick={() => { setMode("login"); setError(""); }}
                style={{ color: "#00a8fc", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}>
                Entrar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
