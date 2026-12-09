"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function sendLink(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
      if (error) throw error;
      setMessage("Lien de connexion envoyé. Consultez votre boîte mail et vos courriers indésirables.");
    } catch (error) {
      setMessage(error.message || "Connexion impossible. Vérifiez la configuration Supabase.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#090b12", color: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: 20 }}>
      <form onSubmit={sendLink} style={{ width: "100%", maxWidth: 440, padding: 28, borderRadius: 20, background: "rgba(255,255,255,.045)", border: "1px solid rgba(255,255,255,.1)" }}>
        <div style={{ fontSize: 24, fontWeight: 800 }}>🎬 CineFlow <span style={{ color: "#a78bfa" }}>AI</span></div>
        <h1 style={{ fontSize: 26, margin: "24px 0 8px" }}>Connexion sécurisée</h1>
        <p style={{ color: "#aab3c5", lineHeight: 1.6, fontSize: 14 }}>Recevez un lien de connexion à usage unique par e-mail. Aucun mot de passe à retenir.</p>
        <label htmlFor="email" style={{ display: "block", margin: "22px 0 8px", fontSize: 13 }}>Adresse e-mail</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" style={{ width: "100%", boxSizing: "border-box", padding: 14, borderRadius: 12, border: "1px solid #30384a", background: "#111522", color: "white", font: "inherit" }} />
        <button type="submit" disabled={busy} style={{ width: "100%", marginTop: 16, padding: 14, border: 0, borderRadius: 12, background: "#6d4aff", color: "white", fontWeight: 750, cursor: busy ? "wait" : "pointer" }}>{busy ? "Envoi..." : "Recevoir mon lien de connexion"}</button>
        {message && <p role="status" style={{ color: "#c4b5fd", fontSize: 13, lineHeight: 1.6, marginTop: 14 }}>{message}</p>}
        <a href="/" style={{ display: "inline-block", color: "#aab3c5", marginTop: 20, fontSize: 13 }}>← Retour au studio</a>
      </form>
    </main>
  );
}
