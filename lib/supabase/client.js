import { createBrowserClient } from "@supabase/ssr";

let client;

export function createClient() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase n'est pas configuré. Ajoutez les variables publiques Supabase dans Vercel.");
  }

  client = createBrowserClient(url, key);
  return client;
}
