"use client";

import { useState, useEffect } from "react";
import { User, getCurrentUser, setCurrentUser } from "@/lib/store";
import AuthPage from "@/components/AuthPage";
import DiscordApp from "@/components/DiscordApp";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getCurrentUser();
    setUser(stored);
    setLoading(false);
  }, []);

  function handleAuth() {
    const u = getCurrentUser();
    setUser(u);
  }

  function handleLogout() {
    setCurrentUser(null);
    setUser(null);
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#313338",
        }}
      >
        <div style={{ color: "#b5bac1", fontSize: 16 }}>Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuth={handleAuth} />;
  }

  return <DiscordApp currentUser={user} onLogout={handleLogout} />;
}
