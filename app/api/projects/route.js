import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Connexion requise." }, { status: 401 });

    const { data, error } = await supabase
      .from("projects")
      .select("id,title,mode,status,source_type,created_at,updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) return Response.json({ error: "Impossible de charger les projets." }, { status: 500 });
    return Response.json({ projects: data || [] });
  } catch {
    return Response.json({ error: "Service projets non configuré." }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Connexion requise." }, { status: 401 });

    const body = await request.json();
    const mode = body.mode === "prompt" ? "prompt" : body.mode === "film" ? "film" : null;
    if (!mode) return Response.json({ error: "Mode de projet invalide." }, { status: 400 });

    const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "Nouveau projet";
    const sourceType = ["upload", "direct_url", "social_link"].includes(body.source_type) ? body.source_type : null;
    const instructions = typeof body.instructions === "string" ? body.instructions.trim().slice(0, 12000) : null;
    const settings = body.settings && typeof body.settings === "object" && !Array.isArray(body.settings) ? body.settings : {};

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        title: title || "Nouveau projet",
        mode,
        status: body.source_blob_path ? "uploaded" : "draft",
        source_type: sourceType,
        source_url: typeof body.source_url === "string" ? body.source_url.slice(0, 2048) : null,
        source_blob_path: typeof body.source_blob_path === "string" && body.source_blob_path.startsWith("cineflow/source/") ? body.source_blob_path.slice(0, 512) : null,
        instructions,
        settings,
      })
      .select("id,title,mode,status,created_at")
      .single();

    if (error) return Response.json({ error: "Le projet n'a pas pu être enregistré." }, { status: 500 });

    if (data && typeof body.source_blob_path === "string" && body.source_blob_path.startsWith("cineflow/source/")) {
      const { error: assetError } = await supabase.from("assets").insert({
        project_id: data.id,
        user_id: user.id,
        kind: "source_video",
        storage_provider: "vercel_blob",
        storage_path: body.source_blob_path.slice(0, 512),
        mime_type: typeof body.mime_type === "string" ? body.mime_type.slice(0, 100) : null,
        size_bytes: Number.isSafeInteger(body.size_bytes) && body.size_bytes > 0 ? body.size_bytes : null,
      });
      if (assetError) {
        return Response.json({ error: "Projet créé, mais l'enregistrement de la vidéo a échoué. Contactez le support avant de relancer l'import." }, { status: 500 });
      }
    }

    return Response.json({ project: data }, { status: 201 });
  } catch {
    return Response.json({ error: "Service projets non configuré." }, { status: 503 });
  }
}
