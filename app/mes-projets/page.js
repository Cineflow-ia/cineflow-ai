"use client";

import { useEffect, useState } from "react";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/projects")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Chargement impossible.");
        setProjects(data.projects || []);
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setBusy(false));
  }, []);

  const statusLabels = {
    draft: "Brouillon",
    uploaded: "Vidéo importée",
    analyzing: "Analyse",
    queued: "En attente",
    processing: "En cours",
    completed: "Terminé",
    failed: "Échec",
  };

  return (
    <main style={{ minHeight: "100vh", background: "#090b12", color: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "28px 18px" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <a href="/" style={{ color: "#c4b5fd", textDecoration: "none", fontSize: 13 }}>← Retour au studio</a>
        <h1 style={{ fontSize: 34, margin: "24px 0 8px" }}>Mes projets</h1>
        <p style={{ color: "#aab3c5", marginTop: 0 }}>Vos projets CineFlow AI enregistrés sur votre compte.</p>
        {busy && <p style={{ color: "#c4b5fd" }}>Chargement de vos projets...</p>}
        {!busy && message && <div style={{ padding: 16, border: "1px solid #594b85", borderRadius: 12, color: "#ddd6fe" }}>{message} <a href="/connexion" style={{ color: "white" }}>Se connecter</a></div>}
        {!busy && !message && projects.length === 0 && (
          <div style={{ marginTop: 24, padding: 24, border: "1px solid #30384a", borderRadius: 16, background: "rgba(255,255,255,.04)" }}>
            <h2 style={{ marginTop: 0 }}>Aucun projet pour le moment</h2>
            <p style={{ color: "#aab3c5" }}>Vos projets apparaîtront ici après leur création.</p>
            <a href="/" style={{ display: "inline-block", marginTop: 8, padding: "12px 16px", borderRadius: 10, background: "#6d4aff", color: "white", textDecoration: "none", fontWeight: 700 }}>Créer un projet</a>
          </div>
        )}
        <div style={{ display: "grid", gap: 12, marginTop: 22 }}>
          {projects.map((project) => (
            <article key={project.id} style={{ padding: 18, border: "1px solid #30384a", borderRadius: 14, background: "rgba(255,255,255,.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong>{project.title}</strong>
                <span style={{ color: "#c4b5fd", fontSize: 12 }}>{statusLabels[project.status] || project.status}</span>
              </div>
              <div style={{ color: "#9aa4b7", fontSize: 12, marginTop: 8 }}>{project.mode === "film" ? "Film-to-Film" : "Prompt-to-Film"} · {new Date(project.created_at).toLocaleString("fr-FR")}</div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
