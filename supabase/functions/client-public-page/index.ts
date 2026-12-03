// client-public-page: read-only, password protected client pages.
// GET ?slug=x   -> the static page shell (no client data), used for hosting imports
// POST { slug, password } -> { client, brand, content, leads, sync }
//   sync.url is the client's brand-sync link (with its key) for their own AI
//   agents, shown on the Brand kit tab. Only someone with the password sees it.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function sha256hex(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const cleanSlug = (s: unknown) => String(s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  if (req.method === "GET") {
    const slug = cleanSlug(new URL(req.url).searchParams.get("slug")) || "costamesajiujitsu";
    const { data } = await db.from("client_public_pages").select("shell_html").eq("slug", slug).maybeSingle();
    if (!data?.shell_html) return json({ error: "not found" }, 404);
    return new Response(data.shell_html, { headers: { ...CORS, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  let body: { slug?: string; password?: string };
  try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const slug = cleanSlug(body.slug);
  const password = String(body.password || "").slice(0, 200);
  if (!slug || !password) return json({ error: "missing" }, 400);

  const { data: page } = await db.from("client_public_pages").select("slug,client_id,pass_salt,pass_hash,content,updated_at").eq("slug", slug).maybeSingle();
  const hash = await sha256hex((page?.pass_salt || "x") + ":" + password.trim().toLowerCase());
  if (!page || !safeEq(hash, page.pass_hash)) {
    await new Promise((r) => setTimeout(r, 600));
    return json({ error: "wrong password" }, 401);
  }
  const [{ data: client }, { data: leads }, { data: sync }] = await Promise.all([
    db.from("clients").select("id,name,brand").eq("id", page.client_id).maybeSingle(),
    db.from("site_leads").select("id,ts,data").eq("client_id", page.client_id).order("ts", { ascending: false }).limit(2000),
    db.from("brand_sync").select("key").eq("client_id", page.client_id).maybeSingle(),
  ]);
  const clean = (leads || [])
    .filter((l: any) => !l.data?.hidden && l.data?.status !== "spam")
    .map((l: any) => {
      const { backfilled, ...d } = l.data || {};
      return { id: l.id, ts: l.ts, ...d };
    });
  const syncUrl = sync?.key
    ? Deno.env.get("SUPABASE_URL")!.replace(/\/$/, "") + "/functions/v1/brand-sync?key=" + sync.key
    : null;
  return json({
    client: { id: client?.id, name: client?.name },
    brand: client?.brand || {},
    content: page.content || {},
    leads: clean,
    sync: syncUrl ? { url: syncUrl } : null,
    updated_at: page.updated_at,
    now: Date.now(),
  });
});
