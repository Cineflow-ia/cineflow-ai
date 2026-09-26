const API_ROOT = "https://apihub.agnes-ai.com";

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.AGNES_API_KEY}`,
    "Content-Type": "application/json",
  };
}

export async function POST(request) {
  try {
    const { prompt } = await request.json();
    if (!prompt || !prompt.trim()) {
      return Response.json({ error: "Prompt manquant" }, { status: 400 });
    }

    const res = await fetch(`${API_ROOT}/v1/videos`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        model: "agnes-video-v2.0",
        prompt: prompt.trim(),
        height: 768,
        width: 1152,
        num_frames: 121,
        frame_rate: 24,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json(
        { error: data.error || data.message || "Erreur Agnes AI", details: data },
        { status: res.status }
      );
    }

    const videoId = data.video_id || data.id;
    if (!videoId) {
      return Response.json({ error: "Pas de video_id reçu", details: data }, { status: 500 });
    }
    return Response.json({ video_id: videoId });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get("video_id");
    if (!videoId) {
      return Response.json({ error: "video_id manquant" }, { status: 400 });
    }

    const res = await fetch(
      `${API_ROOT}/agnesapi?video_id=${encodeURIComponent(videoId)}`,
      { headers: { Authorization: `Bearer ${process.env.AGNES_API_KEY}` } }
    );
    const data = await res.json().catch(() => ({}));
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
