'use client';

import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";

const panel = {
  background: "rgba(255,255,255,0.045)",
  border: "1px solid rgba(255,255,255,0.09)",
  borderRadius: 18,
};

const buttonBase = {
  border: "1px solid rgba(255,255,255,0.13)",
  borderRadius: 12,
  padding: "12px 16px",
  color: "#f8fafc",
  background: "rgba(255,255,255,0.05)",
  cursor: "pointer",
  fontWeight: 600,
};

export default function Home() {
  const [mode, setMode] = useState("film");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [sourceLink, setSourceLink] = useState("");
  const [characterMode, setCharacterMode] = useState("auto");
  const [referenceFile, setReferenceFile] = useState(null);
  const [advanced, setAdvanced] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [notice, setNotice] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [isCheckingSource, setIsCheckingSource] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedPath, setUploadedPath] = useState("");

  useEffect(() => {
    if (!videoFile) {
      setVideoUrl("");
      return;
    }
    const url = URL.createObjectURL(videoFile);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  const chooseVideo = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["video/mp4", "video/quicktime", "video/webm"].includes(file.type)) {
      setNotice("Format accepté : MP4, MOV (QuickTime) ou WebM.");
      return;
    }
    if (file.size > 2 * 1024 * 1024 * 1024) {
      setNotice("La limite actuelle d’import est de 2 Go par vidéo.");
      return;
    }
    setVideoFile(file);
    setUploadedPath("");
    setUploadProgress(0);
    setNotice("");
  };

  const chooseReference = (event) => {
    const file = event.target.files?.[0];
    if (file) setReferenceFile(file);
  };

  const startProject = async () => {
    if (mode === "film" && !rightsConfirmed) {
      setNotice("Confirmez d'abord que vous avez le droit d'utiliser cette vidéo.");
      return;
    }
    if (mode === "film" && videoFile) {
      setIsCheckingSource(true);
      setUploadProgress(0);
      setNotice("Préparation de l'envoi sécurisé...");
      try {
        const result = await upload(`cineflow/source/${videoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`, videoFile, {
          access: "private",
          handleUploadUrl: "/api/upload/video",
          multipart: true,
          onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage)),
        });
        setUploadedPath(result.pathname);
        const projectResponse = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "film",
            title: videoFile.name.replace(/\\.[^.]+$/, "").slice(0, 120) || "Nouveau projet",
            source_type: "upload",
            source_blob_path: result.pathname,
            mime_type: videoFile.type,
            size_bytes: videoFile.size,
            instructions,
            settings: { characterMode, advanced },
          }),
        });
        const projectData = await projectResponse.json();
        if (!projectResponse.ok) throw new Error(projectData.error || "Vidéo envoyée, mais le projet n'a pas pu être enregistré.");
        setNotice("Vidéo envoyée et projet enregistré. Vous pourrez le retrouver dans Mes projets.");
      } catch (error) {
        setNotice(error.message || "Échec de l'import. Vérifiez que le stockage privé et votre connexion sont configurés.");
      } finally {
        setIsCheckingSource(false);
      }
      return;
    }
    if (mode === "film" && sourceLink.trim()) {
      setIsCheckingSource(true);
      setNotice("");
      try {
        const response = await fetch("/api/source/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: sourceLink.trim(), rightsConfirmed }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Lien non accepté.");
        const projectResponse = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "film",
            title: "Projet depuis un lien vidéo",
            source_type: data.source?.kind === "social" ? "social_link" : "direct_url",
            source_url: sourceLink.trim(),
            instructions,
            settings: { characterMode, advanced },
          }),
        });
        const projectData = await projectResponse.json();
        if (!projectResponse.ok) throw new Error(projectData.error || "Lien vérifié, mais le projet n'a pas pu être enregistré.");
        setNotice(data.message + " Projet enregistré dans Mes projets. La récupération du fichier source reste soumise à un accès officiel autorisé.");
      } catch (error) {
        setNotice(error.message || "Vérification impossible.");
      } finally {
        setIsCheckingSource(false);
      }
      return;
    }
    setIsCheckingSource(true);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "prompt", title: "Nouveau film IA", instructions, settings: { characterMode, advanced } }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Projet non enregistré.");
      setNotice("Votre projet Prompt-to-Film est enregistré dans Mes projets. Le moteur de génération sera raccordé ensuite.");
    } catch (error) {
      setNotice(error.message || "Impossible d'enregistrer le projet.");
    } finally {
      setIsCheckingSource(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "#090b12", color: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "28px 18px 60px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 34 }}>
          <div>
            <div style={{ fontSize: 25, fontWeight: 800, letterSpacing: "-0.8px" }}>🎬 CineFlow <span style={{ color: "#a78bfa" }}>AI</span></div>
            <div style={{ color: "#8791a5", fontSize: 12, marginTop: 5 }}>STUDIO DE CRÉATION CINÉMATOGRAPHIQUE</div>
          </div>
          <a href="/mes-projets" style={{ ...buttonBase, textDecoration: "none", display: "inline-block" }}>Mes projets</a>
        </header>

        <section style={{ marginBottom: 28 }}>
          <div style={{ color: "#a78bfa", fontWeight: 700, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase" }}>Votre studio IA</div>
          <h1 style={{ fontSize: "clamp(30px, 5vw, 48px)", lineHeight: 1.08, margin: "10px 0 12px", letterSpacing: "-1.5px" }}>Réalisez votre film. <span style={{ color: "#a78bfa" }}>L'IA s'occupe du reste.</span></h1>
          <p style={{ color: "#aab3c5", maxWidth: 720, lineHeight: 1.7, margin: 0 }}>Transformez une vidéo existante ou créez un film à partir d'une idée. L'analyse, la transformation des scènes et le montage sont automatisés. Vous gardez le contrôle des choix importants.</p>
        </section>

        <section style={{ ...panel, padding: 8, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, marginBottom: 22 }}>
          <button type="button" onClick={() => setMode("film")} style={{ ...buttonBase, background: mode === "film" ? "#6d4aff" : "transparent", borderColor: mode === "film" ? "#8b75ff" : "transparent", textAlign: "left", padding: 16 }}>
            <div style={{ fontSize: 19, marginBottom: 7 }}>🎞️ Film-to-Film</div>
            <div style={{ fontSize: 13, fontWeight: 400, opacity: 0.85 }}>Transformez une vidéo existante</div>
          </button>
          <button type="button" onClick={() => setMode("prompt")} style={{ ...buttonBase, background: mode === "prompt" ? "#6d4aff" : "transparent", borderColor: mode === "prompt" ? "#8b75ff" : "transparent", textAlign: "left", padding: 16 }}>
            <div style={{ fontSize: 19, marginBottom: 7 }}>✨ Prompt-to-Film</div>
            <div style={{ fontSize: 13, fontWeight: 400, opacity: 0.85 }}>Créez un film à partir d'une idée</div>
          </button>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 20, alignItems: "start" }}>
          <section style={{ ...panel, padding: 22 }}>
            <div style={{ fontSize: 18, fontWeight: 750, marginBottom: 5 }}>{mode === "film" ? "1. Importer votre vidéo" : "1. Décrire votre film"}</div>
            <p style={{ color: "#9aa4b7", fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>{mode === "film" ? "Ajoutez un fichier vidéo que vous êtes autorisé à transformer." : "Décrivez l'histoire, l'univers et le résultat cinématographique souhaité."}</p>
            {mode === "film" ? (
              <>
                <label htmlFor="video-upload" style={{ display: "block", border: "1px dashed #6555a7", background: "rgba(124,92,255,0.08)", borderRadius: 15, padding: "28px 18px", textAlign: "center", cursor: "pointer" }}>
                  <div style={{ fontSize: 30, marginBottom: 8 }}>⬆️</div>
                  <div style={{ fontWeight: 700 }}>Choisir une vidéo</div>
                  <div style={{ color: "#9aa4b7", fontSize: 12, marginTop: 6 }}>MP4, MOV ou autre format vidéo pris en charge par votre navigateur</div>
                  <input id="video-upload" type="file" accept="video/*" onChange={chooseVideo} style={{ display: "none" }} />
                </label>
                {videoFile && <div style={{ marginTop: 12, color: "#c4b5fd", fontSize: 13 }}>Fichier sélectionné : {videoFile.name} · {(videoFile.size / (1024 * 1024)).toFixed(1)} Mo</div>}
                {isCheckingSource && videoFile && <div style={{ marginTop: 10, color: "#c4b5fd", fontSize: 12 }}>Transfert sécurisé : {uploadProgress}%</div>}
                {uploadedPath && <div style={{ marginTop: 8, color: "#86efac", fontSize: 12 }}>Stocké en privé : {uploadedPath}</div>}
                {videoUrl && <video src={videoUrl} controls playsInline style={{ width: "100%", marginTop: 14, borderRadius: 12, background: "#000", maxHeight: 300 }} />}
                <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 0", color: "#778196", fontSize: 12 }}>
                  <span style={{ height: 1, background: "#30384a", flex: 1 }} />OU COLLER UN LIEN<span style={{ height: 1, background: "#30384a", flex: 1 }} />
                </div>
                <label htmlFor="source-video-link" style={{ display: "block", fontSize: 13, fontWeight: 650, marginBottom: 8 }}>Lien de la vidéo (TikTok, Instagram, Facebook, YouTube ou URL directe)</label>
                <input id="source-video-link" type="url" value={sourceLink} onChange={(e) => { setSourceLink(e.target.value); setNotice(""); }} placeholder="https://..." style={{ width: "100%", boxSizing: "border-box", background: "#111522", border: "1px solid #30384a", borderRadius: 12, color: "white", padding: 14, font: "inherit" }} />
                <p style={{ color: "#9aa4b7", fontSize: 12, lineHeight: 1.6, marginBottom: 0 }}>Un lien public peut permettre l'aperçu selon les fonctions officielles de la plateforme. Pour transformer la vidéo, il faudra un fichier directement accessible ou un accès autorisé à son contenu.</p>
              </>
            ) : (
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Exemple : un court-métrage dramatique dans une ville futuriste..." rows={7} style={{ width: "100%", boxSizing: "border-box", resize: "vertical", background: "#111522", border: "1px solid #30384a", borderRadius: 12, color: "white", padding: 14, font: "inherit" }} />
            )}
            <div style={{ marginTop: 22, fontSize: 18, fontWeight: 750 }}>2. Gestion des personnages</div>
            <p style={{ color: "#9aa4b7", fontSize: 13, lineHeight: 1.6 }}>Vous pouvez laisser l'IA proposer les personnages ou personnaliser leur apparence.</p>
            <div style={{ display: "grid", gap: 9 }}>
              <button type="button" onClick={() => setCharacterMode("auto")} style={{ ...buttonBase, textAlign: "left", borderColor: characterMode === "auto" ? "#9b83ff" : "rgba(255,255,255,0.13)", background: characterMode === "auto" ? "rgba(124,92,255,0.18)" : "rgba(255,255,255,0.04)" }}>
                <div>🤖 Laisser l'IA choisir {characterMode === "auto" ? "✓" : ""}</div>
                <div style={{ color: "#aab3c5", fontSize: 12, fontWeight: 400, marginTop: 5 }}>L'IA détecte les personnages et propose des remplaçants cohérents.</div>
              </button>
              <button type="button" onClick={() => setCharacterMode("manual")} style={{ ...buttonBase, textAlign: "left", borderColor: characterMode === "manual" ? "#9b83ff" : "rgba(255,255,255,0.13)", background: characterMode === "manual" ? "rgba(124,92,255,0.18)" : "rgba(255,255,255,0.04)" }}>
                <div>🧑‍🎨 Choisir mes personnages {characterMode === "manual" ? "✓" : ""}</div>
                <div style={{ color: "#aab3c5", fontSize: 12, fontWeight: 400, marginTop: 5 }}>Importez une photo de référence ou décrivez le nouveau personnage.</div>
              </button>
            </div>
            {characterMode === "manual" && (
              <div style={{ marginTop: 12, padding: 14, borderRadius: 12, background: "#111522", border: "1px solid #30384a" }}>
                <label htmlFor="character-reference" style={{ display: "block", fontSize: 13, fontWeight: 650, marginBottom: 9 }}>Photo de référence (facultatif)</label>
                <input id="character-reference" type="file" accept="image/*" onChange={chooseReference} style={{ width: "100%", color: "#cbd5e1" }} />
                {referenceFile && <div style={{ color: "#c4b5fd", fontSize: 12, marginTop: 8 }}>{referenceFile.name}</div>}
              </div>
            )}
          </section>

          <section style={{ ...panel, padding: 22 }}>
            <div style={{ fontSize: 18, fontWeight: 750, marginBottom: 5 }}>3. Fidélité au film original</div>
            <div style={{ border: "1px solid rgba(167,139,250,0.35)", background: "rgba(124,92,255,0.09)", borderRadius: 14, padding: 16, marginTop: 12 }}>
              <div style={{ color: "#c4b5fd", fontWeight: 750 }}>Priorité : conservation maximale</div>
              <p style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.65, marginBottom: 0 }}>L'IA cherchera à préserver l'ordre des scènes, les actions, les décors, les cadrages, les mouvements de caméra, les vêtements et la continuité. Seuls les éléments demandés seront modifiés autant que le modèle le permet.</p>
            </div>
            <div style={{ marginTop: 22, fontSize: 18, fontWeight: 750 }}>4. Montage du film</div>
            <div style={{ marginTop: 10, padding: 15, borderRadius: 13, background: "#111522" }}>
              <div style={{ fontWeight: 700 }}>⚡ Montage automatique activé</div>
              <p style={{ color: "#aab3c5", fontSize: 13, lineHeight: 1.6, marginBottom: 0 }}>L'IA analyse, transforme, assemble les scènes et synchronise les éléments audio. Aucune manipulation de timeline n'est nécessaire.</p>
            </div>
            <button type="button" onClick={() => setAdvanced(!advanced)} style={{ ...buttonBase, marginTop: 12, width: "100%", textAlign: "left" }}>
              {advanced ? "− Fermer le montage avancé" : "+ Ouvrir le montage avancé (facultatif)"}
            </button>
            {advanced && <div style={{ marginTop: 10, padding: 15, border: "1px solid #30384a", borderRadius: 12, color: "#aab3c5", fontSize: 13, lineHeight: 1.6 }}>Espace avancé prévu pour consulter les scènes, réordonner ou relancer un segment et ajuster certains éléments. Il ne sera jamais obligatoire pour terminer un projet.</div>}

            <div style={{ marginTop: 22, fontSize: 18, fontWeight: 750 }}>5. Lancer votre projet</div>
            {mode === "film" && (
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "#cbd5e1", fontSize: 12, lineHeight: 1.6, margin: "10px 0 14px" }}>
                <input type="checkbox" checked={rightsConfirmed} onChange={(e) => setRightsConfirmed(e.target.checked)} style={{ marginTop: 3 }} />
                Je confirme que je possède les droits ou l'autorisation nécessaire pour utiliser cette vidéo.
              </label>
            )}
            <div style={{ color: "#9aa4b7", fontSize: 12, lineHeight: 1.6, margin: "8px 0 14px" }}>L’import utilise un stockage privé et un transfert multipartite. Aucun rendu IA ni coût de génération n’est déclenché par cet envoi.</div>
            <button type="button" onClick={startProject} disabled={isCheckingSource || (mode === "film" ? ((!videoFile && !sourceLink.trim()) || !rightsConfirmed) : !instructions.trim())} style={{ width: "100%", border: 0, borderRadius: 12, padding: 15, color: "white", fontWeight: 750, fontSize: 15, background: (mode === "film" ? ((videoFile || sourceLink.trim()) && rightsConfirmed) : instructions.trim()) ? "linear-gradient(135deg,#7c3aed,#5b5bd6)" : "#34384a", cursor: (mode === "film" ? ((videoFile || sourceLink.trim()) && rightsConfirmed) : instructions.trim()) ? "pointer" : "not-allowed" }}>
              {isCheckingSource ? "Vérification du lien..." : "Préparer mon projet"}
            </button>
            {notice && <div role="status" style={{ marginTop: 12, color: "#c4b5fd", fontSize: 13, lineHeight: 1.5 }}>{notice}</div>}
          </section>
        </div>

        <footer style={{ marginTop: 26, color: "#6f7a8f", fontSize: 12, lineHeight: 1.6 }}>
          CineFlow AI · Studio professionnel · Vos fichiers restent à utiliser uniquement avec les autorisations nécessaires. Les limites de durée, de cohérence et de qualité dépendent des fournisseurs IA.
        </footer>
      </div>
    </main>
  );
}
