// gym-preview: backend for the instant gym website preview at /build.
//
// POST { action: "code", email, turnstile? }        emails a 6 digit code (or, if they already built one, the link to it)
// POST { action: "verify", email, code }            -> { token }  (a signed 2 hour pass for this email)
// POST { action: "generate", token, input, design, theme } -> { id, key }  one Claude Haiku call writes the copy
// GET  ?id=<uuid>                                   -> the saved preview (form facts + copy), for /build/p/<id>
// POST { action: "save", id, key, design, theme }   owner switches design or light/dark (no AI)
// POST { action: "rewrite", id, key }               owner gets one fresh set of words (one more Haiku call)
//
// Guards, because the page is public and every preview costs money:
//   - socialupgrades.com origins only (plus Netlify deploy previews and localhost)
//   - email code first; throwaway inbox domains refused; one preview per email (gmail dots and +tags folded)
//   - per hashed IP: 5 code emails and 2 previews a day; 300 previews a day overall; 5 tries per code
//   - Cloudflare Turnstile on the code step once the TURNSTILE_SECRET secret is set
//   - no raw IPs stored; tables are closed to anon and signed-in users (service role only)
//   - the hard backstop is the monthly spend limit on the Anthropic key
// Secrets: GYM_PREVIEW_ANTHROPIC_KEY (own Console workspace) or falls back to ANTHROPIC_API_KEY;
// Resend key comes from trial_secret('trial_resend_key') like the trial emails. Deploy with verify_jwt off.
import Anthropic from "npm:@anthropic-ai/sdk@1.17.0";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.17.0/helpers/zod";
import { z } from "npm:zod@4.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { check, type Copy, type Input, PERKS, repair, SYSTEM, userMessage } from "./prompt.ts";
import { DISPOSABLE } from "./disposable.ts";

const LIMIT = { codesPerIpDay: 5, codesPerEmailHour: 3, previewsPerIpDay: 2, previewsPerDay: 300, codeTries: 5, rewrites: 1 };
const CODE_MIN = 10, TOKEN_HOURS = 2, PREVIEW_DAYS = 14;
// Marko is off the alerts for now (Mitchell, Dec 18 2026); add "marko@socialupgrades.com" back before soft launch.
const TEAM = ["mitchell@socialupgrades.com"];
const FROM = "Social Upgrades <hello@dashboard.socialupgrades.com>";
const DASH = "https://dashboard.socialupgrades.com";
const BUCKET = "gym-previews";

const ALLOWED = [
  /^https:\/\/([a-z0-9-]+\.)*socialupgrades\.com$/,
  /^https:\/\/deploy-preview-\d+--su-dashboard\.netlify\.app$/,
  /^http:\/\/localhost(:\d+)?$/,
];
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": ALLOWED.some((r) => r.test(origin)) ? origin : DASH,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Vary": "Origin",
});

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const SALT = sha((Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "") + ":gym-preview");
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function hmac(s: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(await SALT), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(s))));
}
const randKey = () => b64u(crypto.getRandomValues(new Uint8Array(24)));
const since = (ms: number) => new Date(Date.now() - ms).toISOString();
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// ---------- email ----------
function normEmail(raw: string) {
  const e = raw.trim().toLowerCase();
  const m = /^([^\s@]+)@([a-z0-9.-]+\.[a-z]{2,})$/.exec(e);
  if (!m || e.length > 120) return null;
  let [, local, domain] = m;
  if (domain === "googlemail.com") domain = "gmail.com";
  local = local.split("+")[0];
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return { email: e, norm: `${local}@${domain}`, domain };
}
let resendKey = "";
async function sendEmail(to: string | string[], subject: string, html: string, replyTo = "mitchell@socialupgrades.com") {
  if (!resendKey) {
    const { data } = await db.rpc("trial_secret", { p_name: "trial_resend_key" });
    resendKey = String(data ?? "");
  }
  if (!resendKey) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to, subject, html, reply_to: replyTo }),
  });
  if (!r.ok) console.error("resend", r.status, await r.text());
  return r.ok;
}
const shell = (inner: string) =>
  `<div style="font:15px/1.6 Arial,sans-serif;color:#0F1633;max-width:540px">${inner}<p style="color:#5f6675;font-size:13px;margin-top:26px">Social Upgrades, Costa Mesa, CA. Month to month, pause or cancel anytime.</p></div>`;
const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#1FB264;color:#fff;text-decoration:none;padding:13px 22px;border-radius:10px;font-weight:bold;font-size:16px">${esc(label)}</a>`;

// ---------- signed pass after the code step ----------
async function makeToken(email: string, norm: string) {
  const body = b64u(enc.encode(JSON.stringify({ e: email, n: norm, x: Date.now() + TOKEN_HOURS * 36e5 })));
  return `${body}.${await hmac(body)}`;
}
async function readToken(t: unknown): Promise<{ e: string; n: string } | null> {
  const [body, sig] = String(t ?? "").split(".");
  if (!body || !sig || (await hmac(body)) !== sig) return null;
  try {
    const p = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    return p.x > Date.now() ? p : null;
  } catch { return null; }
}

// ---------- the visitor's form ----------
const TYPES = ["martial_arts", "strength", "yoga", "cycling_hiit", "open_gym"];
const DESIGNS = ["dojo", "foundry", "stillwater", "pulse", "eastside"];
const OFFERS = ["free_class", "free_week", "day_pass", "free_intro", "free_ride"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PERS = ["/ month", "/ week", "per class", "one time", "/ year"];
const str = (v: unknown, max: number) =>
  String(v ?? "").replace(/[\u2013\u2014]/g, "-").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const IMG = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMG = 900_000; // base64 chars, about 650 KB; the page sends 1600px JPEGs

type Photos = Record<string, string>;
function cleanInput(raw: any): { input: Input & Record<string, unknown>; photos: Photos; error?: string } {
  const photos: Photos = {};
  const bad = (error: string) => ({ input: {} as any, photos, error });
  if (!raw || typeof raw !== "object") return bad("Missing form");
  const type = TYPES.includes(raw.type) ? raw.type : "";
  const name = str(raw.name, 48), city = str(raw.city, 60), address = str(raw.address, 100), phone = str(raw.phone, 24);
  if (!name || !type || !city || !address || !phone) return bad("Fill in your gym's name, type, city, address, and phone.");
  const programs = (Array.isArray(raw.programs) ? raw.programs : []).slice(0, 4)
    .map((p: any) => ({ name: str(p?.name, 32), level: str(p?.level, 32) })).filter((p: any) => p.name);
  if (!programs.length) return bad("Add at least one class.");
  const schedule = (Array.isArray(raw.schedule) ? raw.schedule : []).slice(0, 40)
    .map((r: any) => [DAYS.includes(r?.[0]) ? r[0] : "", /^(1[0-2]|[1-9]):[0-5]\d [AP]M$/.test(r?.[1]) ? r[1] : "", str(r?.[2], 32)])
    .filter((r: string[]) => r[0] && r[1] && r[2]);
  if (!schedule.length) return bad("Add at least one class time.");
  const hours = (Array.isArray(raw.hours) ? raw.hours : []).slice(0, 3).map((h: any) => [str(h?.[0], 24), str(h?.[1], 30)]).filter((h: string[]) => h[0] && h[1]);
  if (!hours.length) return bad("Add your opening hours.");
  const plans = (Array.isArray(raw.plans) ? raw.plans : []).slice(0, 3).map((p: any) => {
    const m = /^\$?\s*(\d{1,5}(?:\.\d{2})?)$/.exec(String(p?.price ?? "").replace(/,/g, "").trim());
    return { name: str(p?.name, 28), price: m ? "$" + m[1] : "", per: PERS.includes(p?.per) ? p.per : "/ month" };
  }).filter((p: any) => p.name && p.price);
  const coaches = (Array.isArray(raw.coaches) ? raw.coaches : []).slice(0, 3).map((c: any, i: number) => {
    const ok = typeof c?.photo === "string" && IMG.test(c.photo) && c.photo.length < MAX_IMG;
    if (ok) photos[`coach${i}`] = c.photo;
    return { name: str(c?.name, 40), role: str(c?.role, 40), photo: ok ? `coach${i}` : "" };
  }).filter((c: any) => c.name && c.photo);
  for (const k of ["hero", "a", "b", "c"]) {
    const v = raw.photos?.[k];
    if (typeof v === "string" && IMG.test(v) && v.length < MAX_IMG) photos[k] = v;
  }
  const input = {
    name, type, typeLabel: str(raw.typeLabel, 30), city, address, phone,
    offer: OFFERS.includes(raw.offer) ? raw.offer : "free_class",
    programs, schedule, hours, plans, coaches,
    perks: (Array.isArray(raw.perks) ? raw.perks : []).filter((k: string) => k in PERKS).slice(0, 11),
    notes: str(raw.notes, 300),
  };
  return { input: input as any, photos };
}

async function storePhotos(id: string, photos: Photos) {
  const urls: Photos = {};
  for (const [slot, data] of Object.entries(photos)) {
    const bytes = Uint8Array.from(atob(IMG.exec(data)![1]), (c) => c.charCodeAt(0));
    const path = `${id}/${slot}.jpg`;
    const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: true });
    if (error) { console.error("upload", slot, error.message); continue; }
    urls[slot] = db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  return urls;
}

// ---------- Claude ----------
const Out = z.object({
  hero_h: z.string(), hero_p: z.string(),
  programs: z.array(z.object({ blurb: z.string(), intensity: z.number().int() })),
  plans: z.array(z.object({ note: z.string() })),
  offer_h: z.string(), offer_p: z.string(),
  trial: z.array(z.string()), coach_note: z.string(),
  faq: z.array(z.object({ q: z.string(), a: z.string() })),
});
const toCopy = (o: z.infer<typeof Out>): Copy => ({
  hero: { h: o.hero_h, p: o.hero_p }, programs: o.programs, plans: o.plans, offer: { h: o.offer_h, p: o.offer_p },
  trial: o.trial, coachNote: o.coach_note, faq: o.faq.map((f) => [f.q, f.a] as [string, string]),
});
const fromCopy = (c: Copy) => ({
  hero_h: c.hero.h, hero_p: c.hero.p, programs: c.programs, plans: c.plans, offer_h: c.offer.h, offer_p: c.offer.p,
  trial: c.trial, coach_note: c.coachNote, faq: c.faq.map(([q, a]) => ({ q, a })),
});

async function writeCopy(input: Input, note = "") {
  const key = Deno.env.get("GYM_PREVIEW_ANTHROPIC_KEY") || Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) throw new Error("no key");
  const client = new Anthropic({ apiKey: key });
  const usage = { input: 0, output: 0 };
  const call = async (messages: Anthropic.MessageParam[]) => {
    const res = await client.messages.parse({
      model: "claude-haiku-5-5", max_tokens: 2000, system: SYSTEM, thinking: { type: "disabled" },
      output_config: { effort: "low", format: zodOutputFormat(Out) }, messages,
    });
    usage.input += res.usage?.input_tokens ?? 0; usage.output += res.usage?.output_tokens ?? 0;
    if (res.stop_reason === "refusal" || !res.parsed_output) throw new Error("no output");
    return res.parsed_output;
  };
  const first = [{ role: "user" as const, content: userMessage(input) + (note ? `\n\n${note}` : "") }];
  let copy = toCopy(await call(first));
  let problems = check(copy, input);
  if (problems.length) {
    try {
      copy = toCopy(await call([...first, { role: "assistant", content: JSON.stringify(fromCopy(copy)) },
        { role: "user", content: `That breaks these rules. Fix them and return the whole answer again:\n- ${problems.join("\n- ")}` }]));
      problems = check(copy, input);
    } catch (e) { console.error("retry", e); }
  }
  if (problems.length) copy = repair(copy, input);
  return { copy, usage, retried: problems.length > 0 };
}

// ---------- handler ----------
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  const site = ALLOWED.some((r) => r.test(origin)) && !origin.startsWith("http://localhost") ? origin : DASH;
  const ipHash = await sha(((req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown") + (await SALT));

  // Anyone with the link can view a preview until it expires.
  if (req.method === "GET") {
    const id = new URL(req.url).searchParams.get("id") ?? "";
    if (!/^[0-9a-f-]{36}$/.test(id)) return out({ error: "Not found" }, 404);
    const { data: p } = await db.from("gym_previews").select("input,copy,design,theme,expires_at,rewrites,views").eq("id", id).maybeSingle();
    if (!p?.copy) return out({ error: "Not found" }, 404);
    if (new Date(p.expires_at) < new Date()) return out({ error: "This preview has expired." }, 410);
    await db.from("gym_previews").update({ views: (p.views ?? 0) + 1, last_viewed_at: new Date().toISOString() }).eq("id", id);
    return out({ input: p.input, copy: p.copy, design: p.design, theme: p.theme, expiresAt: p.expires_at, rewritesLeft: Math.max(0, LIMIT.rewrites - p.rewrites) });
  }
  if (req.method !== "POST") return out({ error: "POST only" }, 405);
  if (!ALLOWED.some((r) => r.test(origin))) return out({ error: "Not allowed from this site" }, 403);
  let body: any = {};
  try { body = await req.json(); } catch { return out({ error: "Bad request" }, 400); }

  // 1. Email a code.
  if (body.action === "code") {
    const em = normEmail(String(body.email ?? ""));
    if (!em) return out({ error: "Enter a valid email address." }, 400);
    if (DISPOSABLE.has(em.domain)) return out({ error: "Use your real email so we can send your preview." }, 400);
    const ts = Deno.env.get("TURNSTILE_SECRET");
    if (ts) {
      const f = new FormData(); f.append("secret", ts); f.append("response", String(body.turnstile ?? ""));
      const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f }).then((r) => r.json()).catch(() => ({}));
      if (!v.success) return out({ error: "Please try the check again." }, 400);
    }
    const [ipN, emN] = await Promise.all([
      db.from("gym_preview_codes").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since(864e5)),
      db.from("gym_preview_codes").select("id", { count: "exact", head: true }).eq("email_norm", em.norm).gte("created_at", since(36e5)),
    ]);
    if (ipN.error || emN.error) return out({ error: "Try again in a minute." }, 503);
    if ((ipN.count ?? 0) >= LIMIT.codesPerIpDay || (emN.count ?? 0) >= LIMIT.codesPerEmailHour) return out({ error: "Too many codes. Try again later." }, 429);

    const { data: had } = await db.from("gym_previews").select("id,expires_at,input").eq("email_norm", em.norm).maybeSingle();
    if (had) {
      await db.from("gym_preview_codes").insert({ email_norm: em.norm, code_hash: "link", ip_hash: ipHash, used: true });
      const live = new Date(had.expires_at) > new Date();
      await sendEmail(em.email, "Your gym site preview", shell(live
        ? `<p>You already built a preview for ${esc((had.input as any)?.name)}. Here it is:</p><p>${button(`${site}/build/p/${had.id}`, "Open My Preview")}</p><p>Each email gets one preview. Want changes? Just reply to this email.</p>`
        : `<p>Your preview for ${esc((had.input as any)?.name)} has expired. Reply to this email and we will bring it back.</p>`));
      return out({ ok: true });
    }
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await db.from("gym_preview_codes").insert({ email_norm: em.norm, code_hash: await sha(em.norm + code + (await SALT)), ip_hash: ipHash });
    const sent = await sendEmail(em.email, `${code} is your preview code`, shell(
      `<p>Your code is</p><p style="font:bold 32px Arial,sans-serif;letter-spacing:6px;margin:8px 0">${code}</p><p>It works for ${CODE_MIN} minutes. If you did not ask for it, you can ignore this email.</p>`));
    if (!sent) return out({ error: "We couldn't send the email. Try again in a minute." }, 502);
    return out({ ok: true });
  }

  // 2. Check the code, hand back a short-lived pass.
  if (body.action === "verify") {
    const em = normEmail(String(body.email ?? ""));
    const code = String(body.code ?? "").replace(/\D/g, "");
    if (!em || code.length !== 6) return out({ error: "Enter the 6 digit code from your email." }, 400);
    const { data: row } = await db.from("gym_preview_codes").select("id,code_hash,attempts")
      .eq("email_norm", em.norm).eq("used", false).gte("created_at", since(CODE_MIN * 6e4)).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row) return out({ error: "That code expired. Send a new one." }, 400);
    if (row.attempts >= LIMIT.codeTries) return out({ error: "Too many tries. Send a new code." }, 429);
    if (row.code_hash !== (await sha(em.norm + code + (await SALT)))) {
      await db.from("gym_preview_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
      return out({ error: "That code didn't match. Check the email and try again." }, 400);
    }
    await db.from("gym_preview_codes").update({ used: true }).eq("id", row.id);
    return out({ token: await makeToken(em.email, em.norm) });
  }

  // 3. Build the preview.
  if (body.action === "generate") {
    const who = await readToken(body.token);
    if (!who) return out({ error: "Your session ran out. Enter your email again.", restart: true }, 401);
    const { input, photos, error } = cleanInput(body.input);
    if (error) return out({ error }, 400);
    const { data: had } = await db.from("gym_previews").select("id").eq("email_norm", who.n).maybeSingle();
    if (had) return out({ error: "You already built a preview with this email.", id: had.id }, 409);
    const [ipN, allN] = await Promise.all([
      db.from("gym_previews").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since(864e5)),
      db.from("gym_previews").select("id", { count: "exact", head: true }).gte("created_at", since(864e5)),
    ]);
    if (ipN.error || allN.error) return out({ error: "Try again in a minute." }, 503);
    if ((ipN.count ?? 0) >= LIMIT.previewsPerIpDay) return out({ error: "You've built the most previews allowed today from this connection." }, 429);
    if ((allN.count ?? 0) >= LIMIT.previewsPerDay) return out({ error: "The builder is busy today. Try again tomorrow." }, 429);

    const key = randKey();
    const design = DESIGNS.includes(body.design) ? body.design : null;
    const theme = body.theme === "dark" ? "dark" : "light";
    // Reserve the email first so a double click can't make two.
    const { data: row, error: insErr } = await db.from("gym_previews")
      .insert({ email: who.e, email_norm: who.n, ip_hash: ipHash, edit_key_hash: await sha(key), input, design, theme, expires_at: new Date(Date.now() + PREVIEW_DAYS * 864e5).toISOString() })
      .select("id").single();
    if (insErr || !row) return out({ error: "You already built a preview with this email." }, 409);

    let result;
    try { result = await writeCopy(input); } catch (e) {
      console.error("anthropic", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
      await db.from("gym_previews").delete().eq("id", row.id);
      return out({ error: "We couldn't build it just now. Try again in a minute." }, 502);
    }
    const urls = await storePhotos(row.id, photos);
    const finalInput = {
      ...input,
      photos: Object.fromEntries(["hero", "a", "b", "c"].filter((k) => urls[k]).map((k) => [k, urls[k]])),
      coaches: (input as any).coaches.map((c: any) => ({ ...c, photo: urls[c.photo] || "" })).filter((c: any) => c.photo),
    };
    await db.from("gym_previews").update({
      input: finalInput, copy: result.copy, input_tokens: result.usage.input, output_tokens: result.usage.output, repaired: result.retried,
    }).eq("id", row.id);

    const link = `${site}/build/p/${row.id}`;
    await Promise.all([
      sendEmail(who.e, `Your preview for ${input.name} is ready`, shell(
        `<p>Here's your new site, built from your answers:</p><p>${button(link, "Open My Preview")}</p><p>The link works for ${PREVIEW_DAYS} days. When you like it, hit Launch This Site and we'll have it live within 24 hours.</p><p>Mitchell<br>Social Upgrades</p>`)),
      sendEmail(TEAM, `New gym preview: ${input.name} (${input.city})`, shell(
        `<p><b>${esc(input.name)}</b>, ${esc(input.city)}<br>${esc(who.e)} · ${esc(input.phone)}</p><p>${button(link, "Open Preview")}</p>`), who.e),
    ]);
    return out({ id: row.id, key });
  }

  // 4. Owner changes: design and light/dark, or one rewrite.
  if (body.action === "save" || body.action === "rewrite") {
    const id = String(body.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return out({ error: "Not found" }, 404);
    const { data: p } = await db.from("gym_previews").select("edit_key_hash,input,rewrites,expires_at").eq("id", id).maybeSingle();
    if (!p || p.edit_key_hash !== (await sha(String(body.key ?? "")))) return out({ error: "Only the person who built this preview can change it." }, 403);
    if (new Date(p.expires_at) < new Date()) return out({ error: "This preview has expired." }, 410);
    if (body.action === "save") {
      const patch: Record<string, string> = {};
      if (DESIGNS.includes(body.design)) patch.design = body.design;
      if (body.theme === "dark" || body.theme === "light") patch.theme = body.theme;
      await db.from("gym_previews").update(patch).eq("id", id);
      return out({ ok: true });
    }
    if (p.rewrites >= LIMIT.rewrites) return out({ error: "You've used your rewrite." }, 429);
    const { count } = await db.from("gym_previews").select("id", { count: "exact", head: true }).gte("created_at", since(864e5));
    if ((count ?? 0) >= LIMIT.previewsPerDay) return out({ error: "The builder is busy today. Try again tomorrow." }, 429);
    await db.from("gym_previews").update({ rewrites: p.rewrites + 1 }).eq("id", id);
    try {
      const r = await writeCopy(p.input as Input, "Write a fresh version with a different headline and angle.");
      await db.from("gym_previews").update({ copy: r.copy }).eq("id", id);
      return out({ copy: r.copy, rewritesLeft: 0 });
    } catch (e) {
      console.error("rewrite", e);
      await db.from("gym_previews").update({ rewrites: p.rewrites }).eq("id", id);
      return out({ error: "We couldn't rewrite it just now. Try again in a minute." }, 502);
    }
  }
  return out({ error: "Unknown action" }, 400);
});
