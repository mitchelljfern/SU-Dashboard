// brand-sync: one keyed URL that outside AI agents (first one: CMJJ's GrokBot)
// read before making anything and write to when the brand changes, so Social
// Upgrades and the client always work from the same brand kit.
//
// GET  ?key=...                    -> the brand kit as JSON (plus how to update it)
// POST { key, by, note, set: {} }  -> update fields, log before/after, return the kit
//      (the key can also go in an "x-brand-key" header or "Authorization: Bearer")
//
// Fields an agent may set (anything else is ignored):
//   palette   [{ name, hex, role? }]          clients.brand.palette (+ roles in content.color_roles)
//   fonts     [{ name, use, href? }]          client_public_pages.content.fonts
//   rules     ["..."]                         client_public_pages.content.brand_rules
//   voice     "..."                           clients.brand.voice
//   logos     [{ name, href, type?, light?, thumb? }]  Logos group of content.files
// Every change is written to public.brand_changes, so it can be undone.
// New logos (PNG, JPG or WebP up to 2 MB) are also copied into the brand-assets
// bucket and clients.brand.logos, the dashboard's own brand kit.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info, x-brand-key",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const str = (v: unknown, max = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const isUrl = (s: string) => /^https:\/\/[^\s"'<>]+$/i.test(s);
const HEX = /^#?([0-9a-f]{6})$/i;

// Each cleaner returns the new value, or a string describing what is wrong.
const CLEAN: Record<string, (v: unknown) => unknown | string> = {
  palette(v) {
    if (!Array.isArray(v) || !v.length || v.length > 20) return "palette must be a list of 1 to 20 colors";
    const out = [];
    for (const p of v as any[]) {
      const m = HEX.exec(str(p?.hex, 7));
      const name = str(p?.name, 40);
      if (!m || !name) return "each color needs a name and a 6 digit hex like #10D2E6";
      const c: Record<string, string> = { id: "pal-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, hex: "#" + m[1].toLowerCase() };
      const role = str(p?.role, 80);
      if (role) c.role = role;
      out.push(c);
    }
    return out;
  },
  fonts(v) {
    if (!Array.isArray(v) || !v.length || v.length > 10) return "fonts must be a list of 1 to 10 fonts";
    const out = [];
    for (const f of v as any[]) {
      const name = str(f?.name, 60), use = str(f?.use, 120);
      if (!name || !use) return "each font needs a name and what it is used for";
      const href = str(f?.href, 300) || "https://fonts.google.com/specimen/" + encodeURIComponent(name).replace(/%20/g, "+");
      if (!isUrl(href)) return "font links must start with https://";
      out.push({ name, use, href });
    }
    return out;
  },
  rules(v) {
    if (!Array.isArray(v) || !v.length || v.length > 30) return "rules must be a list of 1 to 30 short rules";
    const out = (v as unknown[]).map((r) => str(r, 300)).filter(Boolean);
    return out.length ? out : "rules must not be empty";
  },
  voice(v) {
    const s = String(v ?? "").trim().slice(0, 2000);
    return s || "voice must not be empty";
  },
  logos(v) {
    if (!Array.isArray(v) || !v.length || v.length > 20) return "logos must be a list of 1 to 20 logo files";
    const out = [];
    for (const l of v as any[]) {
      const name = str(l?.name, 80), href = str(l?.href, 500), thumb = str(l?.thumb, 500);
      if (!name || !isUrl(href)) return "each logo needs a name and an https:// link to the file";
      if (thumb && !isUrl(thumb)) return "logo thumbnails must start with https://";
      const ext = (href.split("?")[0].split(".").pop() || "").toUpperCase().slice(0, 5);
      const o: Record<string, unknown> = { name, href, type: str(l?.type, 10) || ext || "File", group: "Logos" };
      if (thumb) o.thumb = thumb;
      if (l?.light) o.light = true;
      if (l?.fav) o.fav = true;
      out.push(o);
    }
    return out;
  },
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

// Copy an image into the brand-assets bucket. Returns null if it is not a
// small PNG, JPG or WebP, so a bad link never blocks the rest of the update.
async function mirror(db: any, clientId: string, href: string): Promise<{ src: string; ext: string } | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(href, { signal: ctl.signal });
    clearTimeout(t);
    const type = (r.headers.get("content-type") || "").split(";")[0].trim();
    const ext = EXT[type];
    if (!r.ok || !ext) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > 2 * 1024 * 1024) return null;
    const path = `${clientId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("brand-assets").upload(path, buf, { contentType: type, upsert: false });
    if (error) { console.error("mirror upload", error.message); return null; }
    return { src: db.storage.from("brand-assets").getPublicUrl(path).data.publicUrl, ext };
  } catch (e) {
    console.error("mirror", String(e));
    return null;
  }
}

function guide(url: string) {
  return {
    read: `GET ${url}?key=YOUR_KEY returns this kit. Read it before you design or write anything for this brand.`,
    update: `POST ${url} with JSON { "key": "YOUR_KEY", "by": "who is changing it", "note": "why", "set": { ...only the fields that changed } }`,
    fields: {
      palette: '[{ "name": "Tentacle Cyan", "hex": "#10D2E6", "role": "Buttons, links" }] (send the full list)',
      fonts: '[{ "name": "Montserrat", "use": "Headlines, ExtraBold uppercase", "href": "https://fonts.google.com/..." }] (send the full list)',
      rules: '["Rule one.", "Rule two."] (send the full list)',
      voice: '"How the brand sounds, in a few sentences."',
      logos: '[{ "name": "Primary logo", "href": "https://.../logo.png", "light": false }] (send the full list; light = needs a light background)',
    },
    notes: "Lists replace the old list, so send every item, not just the new one. Every change is logged with the old version, so nothing is lost.",
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET" && req.method !== "POST") return json({ ok: false, error: "use GET to read or POST to update" }, 405);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const url = new URL(req.url);
  const self = Deno.env.get("SUPABASE_URL")!.replace(/\/$/, "") + "/functions/v1/brand-sync";

  let body: Record<string, any> = {};
  if (req.method === "POST") {
    try { body = await req.json(); } catch { return json({ ok: false, error: "send JSON" }, 400); }
  }
  const auth = req.headers.get("authorization") || "";
  const key = str(
    url.searchParams.get("key") || req.headers.get("x-brand-key") || (auth.startsWith("Bearer bk_") ? auth.slice(7) : "") || body.key,
    100,
  );
  if (!/^bk_[a-f0-9]{32,80}$/.test(key)) return json({ ok: false, error: "missing or bad key", how: guide(self) }, 401);

  const { data: rows } = await db.from("brand_sync").select("client_id,key");
  const hit = (rows || []).find((r: any) => safeEq(r.key, key));
  if (!hit) {
    await new Promise((r) => setTimeout(r, 600));
    return json({ ok: false, error: "unknown key" }, 401);
  }
  const clientId = hit.client_id as string;

  const load = async () => {
    const [{ data: client }, { data: page }, { data: changes }] = await Promise.all([
      db.from("clients").select("id,name,brand").eq("id", clientId).maybeSingle(),
      db.from("client_public_pages").select("slug,content,updated_at").eq("client_id", clientId).maybeSingle(),
      db.from("brand_changes").select("ts,by,note,field").eq("client_id", clientId).order("ts", { ascending: false }).limit(15),
    ]);
    return { client, page, changes: changes || [] };
  };
  const view = (s: Awaited<ReturnType<typeof load>>) => {
    const b = (s.client?.brand || {}) as Record<string, any>;
    const c = (s.page?.content || {}) as Record<string, any>;
    const files = (c.files || []) as any[];
    return {
      ok: true,
      client: s.client?.name || clientId,
      updated_at: s.changes[0]?.ts || s.page?.updated_at || null,
      palette: (b.palette || []).map((p: any) => (c.color_roles?.[p.hex] ? { ...p, role: c.color_roles[p.hex] } : p)),
      fonts: c.fonts || [],
      rules: c.brand_rules || [],
      voice: b.voice || "",
      logos: files.filter((f) => f.group === "Logos" || f.group === "Icons").map(({ fav: _f, group, ...f }) => ({ ...f, group })),
      recent_changes: s.changes,
      how_to_use: guide(self),
    };
  };

  if (req.method === "GET") return json(view(await load()));

  // ---- update ----
  const set = body.set && typeof body.set === "object" ? body.set : {};
  const by = str(body.by, 80) || "unknown agent";
  const note = str(body.note, 500);
  const fields = Object.keys(set).filter((k) => k in CLEAN);
  if (!fields.length) return json({ ok: false, error: "nothing to update; put changes in \"set\"", how: guide(self) }, 400);

  const clean: Record<string, unknown> = {};
  for (const f of fields) {
    const v = CLEAN[f](set[f]);
    if (typeof v === "string") return json({ ok: false, error: `${f}: ${v}` }, 400);
    clean[f] = v;
  }

  const s = await load();
  if (!s.client) return json({ ok: false, error: "client not found" }, 404);
  const brand = { ...(s.client.brand || {}) } as Record<string, any>;
  const content = { ...(s.page?.content || {}) } as Record<string, any>;
  const log: Array<{ field: string; before: unknown; after: unknown }> = [];
  let mirrored = false;

  if ("palette" in clean) {
    // The brand column keeps only id, name and hex; what each color is for lives on the page content.
    const pal = clean.palette as Array<Record<string, string>>;
    const roles: Record<string, string> = { ...(content.color_roles || {}) };
    pal.forEach((p) => { if (p.role) roles[p.hex] = p.role; });
    const before = (brand.palette || []).map((p: any) => ({ ...p, ...(content.color_roles?.[p.hex] ? { role: content.color_roles[p.hex] } : {}) }));
    log.push({ field: "palette", before, after: pal });
    brand.palette = pal.map(({ role: _r, ...p }) => p);
    if (s.page) content.color_roles = roles;
  }
  if ("voice" in clean) { log.push({ field: "voice", before: brand.voice ?? null, after: clean.voice }); brand.voice = clean.voice; }
  if ("fonts" in clean) { log.push({ field: "fonts", before: content.fonts ?? null, after: clean.fonts }); content.fonts = clean.fonts; }
  if ("rules" in clean) { log.push({ field: "rules", before: content.brand_rules ?? null, after: clean.rules }); content.brand_rules = clean.rules; }
  if ("logos" in clean) {
    const files = (content.files || []) as any[];
    const before = files.filter((f) => f.group === "Logos");
    log.push({ field: "logos", before, after: clean.logos });
    const firstAt = files.findIndex((f) => f.group === "Logos");
    const rest = files.filter((f) => f.group !== "Logos");
    rest.splice(firstAt < 0 ? 0 : Math.min(firstAt, rest.length), 0, ...(clean.logos as any[]));
    content.files = rest;
    // New logos are also copied into the dashboard's own brand kit (brand-assets
    // bucket + clients.brand.logos), so the team side and the portal show them too.
    const knownHrefs = new Set(before.map((f: any) => f.href));
    const kit = [...(brand.logos || [])] as any[];
    for (const l of clean.logos as any[]) {
      if (knownHrefs.has(l.href) || kit.some((k) => k.name === l.name) || kit.length >= 24) continue;
      const m = await mirror(db, clientId, l.href);
      if (m) kit.push({ id: slug(l.name), name: l.name, ext: m.ext.toUpperCase(), src: m.src, plate: l.light ? "light" : "dark" });
    }
    if (kit.length !== (brand.logos || []).length) { brand.logos = kit; mirrored = true; }
  }
  // Drop entries that did not actually change.
  const real = log.filter((l) => JSON.stringify(l.before) !== JSON.stringify(l.after));
  if (!real.length) return json({ ...view(s), changed: [] });

  const touchesBrand = mirrored || real.some((l) => l.field === "palette" || l.field === "voice");
  const touchesPage = !!s.page && real.some((l) => ["palette", "fonts", "rules", "logos"].includes(l.field));
  if (!s.page && real.some((l) => ["fonts", "rules", "logos"].includes(l.field))) return json({ ok: false, error: "this client has no brand page yet for fonts, rules or logos" }, 409);

  const { error: logErr } = await db.from("brand_changes").insert(real.map((l) => ({ client_id: clientId, by, note, ...l })));
  if (logErr) { console.error("brand_changes", logErr.message); return json({ ok: false, error: "could not save" }, 500); }
  if (touchesBrand) {
    const { error } = await db.from("clients").update({ brand }).eq("id", clientId);
    if (error) { console.error("clients.brand", error.message); return json({ ok: false, error: "could not save" }, 500); }
  }
  if (touchesPage) {
    const { error } = await db.from("client_public_pages").update({ content, updated_at: new Date().toISOString() }).eq("client_id", clientId);
    if (error) { console.error("client_public_pages", error.message); return json({ ok: false, error: "could not save" }, 500); }
  }
  return json({ ...view(await load()), changed: real.map((l) => l.field) });
});
