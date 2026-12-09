import { handleUpload } from "@vercel/blob/client";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "Stockage vidéo non configuré. Ajoutez un stockage privé Vercel Blob avant d'activer l'import." }, { status: 503 });
  }

  let supabase;
  let user;
  try {
    supabase = await createClient();
    const auth = await supabase.auth.getUser();
    user = auth.data.user;
  } catch {
    return Response.json({ error: "Authentification non configurée. Ajoutez les variables Supabase dans Vercel." }, { status: 503 });
  }
  if (!user) {
    return Response.json({ error: "Connectez-vous avant d'importer une vidéo." }, { status: 401 });
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    return Response.json({ error: "Origine de la requête non vérifiée." }, { status: 403 });
  }
  try {
    const originUrl = new URL(origin);
    if (originUrl.host !== host || !["https:", "http:"].includes(originUrl.protocol)) {
      return Response.json({ error: "Origine non autorisée." }, { status: 403 });
    }
  } catch {
    return Response.json({ error: "Origine invalide." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname || !pathname.startsWith("cineflow/source/")) {
          throw new Error("Chemin de stockage non autorisé.");
        }
        return {
          access: "private",
          addRandomSuffix: true,
          allowedContentTypes: ["video/mp4", "video/quicktime", "video/webm"],
          maximumSizeInBytes: 2 * 1024 * 1024 * 1024,
          tokenPayload: JSON.stringify({ userId: user.id }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const completed = JSON.parse(tokenPayload || "{}");
        if (completed.userId !== user.id || !blob.pathname.startsWith("cineflow/source/")) {
          throw new Error("Le propriétaire du fichier n'a pas pu être vérifié.");
        }
      },
    });
    return Response.json(jsonResponse);
  } catch (error) {
    return Response.json({ error: error.message || "Impossible de préparer l'import vidéo." }, { status: 400 });
  }
}
