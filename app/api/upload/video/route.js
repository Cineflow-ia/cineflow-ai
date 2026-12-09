import { createHmac, timingSafeEqual } from "node:crypto";
import { handleUpload } from "@vercel/blob/client";

export const runtime = "nodejs";

function verifySession(request) {
  const secret = process.env.CINEFLOW_SESSION_SECRET;
  if (!secret) return null;

  const cookieHeader = request.headers.get("cookie") || "";
  const sessionCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("cineflow_session="));
  if (!sessionCookie) return null;

  const token = decodeURIComponent(sessionCookie.slice("cineflow_session=".length));
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  const expected = createHmac("sha256", secret).update(payload).digest();
  let received;
  try {
    received = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!session.sub || !Number.isInteger(session.exp) || session.exp <= Math.floor(Date.now() / 1000)) return null;
    return session;
  } catch {
    return null;
  }
}

export async function POST(request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "Stockage vidéo non configuré. Ajoutez un stockage privé Vercel Blob avant d'activer l'import." }, { status: 503 });
  }

  const session = verifySession(request);
  if (!session) {
    return Response.json({ error: "Connexion requise pour importer une vidéo. L'authentification sécurisée doit être activée." }, { status: 401 });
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
          tokenPayload: JSON.stringify({ userId: session.sub }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const completed = JSON.parse(tokenPayload || "{}");
        if (completed.userId !== session.sub || !blob.pathname.startsWith("cineflow/source/")) {
          throw new Error("Le propriétaire du fichier n'a pas pu être vérifié.");
        }
      },
    });
    return Response.json(jsonResponse);
  } catch (error) {
    return Response.json({ error: error.message || "Impossible de préparer l'import vidéo." }, { status: 400 });
  }
}
