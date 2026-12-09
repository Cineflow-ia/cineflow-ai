const SOCIAL_HOSTS = [
  { name: "TikTok", hosts: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com"] },
  { name: "Instagram", hosts: ["instagram.com", "www.instagram.com"] },
  { name: "Facebook", hosts: ["facebook.com", "www.facebook.com", "fb.watch"] },
  { name: "YouTube", hosts: ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"] },
];

function isPrivateIpv4(host) {
  const parts = host.split(".");
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) return false;
  const nums = parts.map(Number);
  if (nums.some((n) => n < 0 || n > 255)) return true;
  return nums[0] === 10 ||
    nums[0] === 127 ||
    nums[0] === 0 ||
    (nums[0] === 169 && nums[1] === 254) ||
    (nums[0] === 172 && nums[1] >= 16 && nums[1] <= 31) ||
    (nums[0] === 192 && nums[1] === 168) ||
    nums[0] >= 224;
}

function classifyHost(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  const social = SOCIAL_HOSTS.find(({ hosts }) => hosts.includes(host));
  if (social) return { kind: "social", platform: social.name };
  return { kind: "direct_url", platform: null };
}

export async function POST(request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 16_384) {
      return Response.json({ error: "Requête trop volumineuse." }, { status: 413 });
    }

    const body = await request.json();
    const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
    const rightsConfirmed = body.rightsConfirmed === true;

    if (!rawUrl) {
      return Response.json({ error: "Collez le lien de la vidéo." }, { status: 400 });
    }
    if (rawUrl.length > 2048) {
      return Response.json({ error: "Le lien est trop long." }, { status: 400 });
    }
    if (!rightsConfirmed) {
      return Response.json(
        { error: "Confirmez que vous possédez les droits ou l'autorisation d'utiliser cette vidéo." },
        { status: 400 }
      );
    }

    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return Response.json({ error: "Lien invalide. Vérifiez l'adresse copiée." }, { status: 400 });
    }

    if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
      return Response.json({ error: "Seuls les liens HTTPS publics sont acceptés." }, { status: 400 });
    }
    if (parsed.port && parsed.port !== "443") {
      return Response.json({ error: "Port réseau non autorisé." }, { status: 400 });
    }

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      isPrivateIpv4(host) ||
      host.includes(":")
    ) {
      return Response.json({ error: "Cette adresse réseau n'est pas autorisée." }, { status: 400 });
    }

    const classification = classifyHost(host);
    return Response.json({
      accepted: true,
      source: {
        url: parsed.toString(),
        ...classification,
        status: classification.kind === "social" ? "social_link_needs_official_access" : "direct_link_needs_file_check",
      },
      message: classification.kind === "social"
        ? `Lien ${classification.platform} reconnu. L'aperçu ou l'accès au fichier dépendra des autorisations officielles de la plateforme. Aucun téléchargement n'a été effectué.`
        : "Lien HTTPS reçu. Le serveur n'a pas encore téléchargé ni vérifié le fichier vidéo.",
      nextStep: "storage_and_media_validation",
    });
  } catch {
    return Response.json({ error: "Impossible de traiter cette demande." }, { status: 400 });
  }
}
