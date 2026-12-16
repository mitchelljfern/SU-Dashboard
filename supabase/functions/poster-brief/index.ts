// poster-brief: writes the words for a poster from the picks a visitor makes on
// /poster (event type, vibe, audience, cost and what goes on the poster). The
// page shows those picks as a prompt; this function rebuilds the prompt here
// from the checked values, so no free text from the page reaches the model
// except the event facts, which are short and capped.
// One Claude Haiku 5.5 call, about 400 tokens in and 200 out.
//
// POST { brief: {...} } -> { title, kicker, note, extra[], sched[] }
//
// Same guards as poster-extract, and the two share one usage log
// (public.poster_ai_calls), so the per-visitor and daily limits cover both:
//   - only socialupgrades.com origins (and Netlify previews, localhost)
//   - PER_IP_DAY calls per hashed IP per day, DAILY_CAP calls per day overall
//   - the hard backstop is the monthly spend limit on the Anthropic key
// Needs the ANTHROPIC_API_KEY secret. Deploy with verify_jwt off.
import Anthropic from "npm:@anthropic-ai/sdk@1.17.0";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.17.0/helpers/zod";
import { z } from "npm:zod@4.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const PER_IP_DAY = 6;
const DAILY_CAP = 400;

const ALLOWED = [
  /^https:\/\/([a-z0-9-]+\.)*socialupgrades\.com$/,
  /^https:\/\/deploy-preview-\d+--su-dashboard\.netlify\.app$/,
  /^http:\/\/localhost(:\d+)?$/,
];
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": ALLOWED.some((r) => r.test(origin)) ? origin : "https://dashboard.socialupgrades.com",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Vary": "Origin",
});

// the only values the page can send for the pickers
const TYPES: Record<string, string> = {
  belt: "belt promotion or graduation", class: "class or workshop", openhouse: "open house", opening: "grand opening",
  music: "live music show", party: "party or social night", market: "market or pop-up", sale: "sale or promotion",
  fundraiser: "fundraiser", tournament: "tournament or competition", talk: "talk or meetup", community: "community event", other: "event",
};
const VIBES: Record<string, string> = { bold: "bold and loud", clean: "clean and simple", elegant: "elegant and calm", playful: "fun and playful", edgy: "edgy and gritty", classic: "classic and timeless" };
const AUDIENCE: Record<string, string> = { everyone: "everyone", families: "families", kids: "kids", teens: "teens", adults: "adults", members: "members", beginners: "beginners", pros: "experienced people" };

const Out = z.object({
  title: z.string().describe("The event name as given, in Title Case, with obvious typos fixed. Never rename it or add words. Max 40 characters."),
  kicker: z.string().describe("Type of event label, 1 to 3 words, max 22 characters, e.g. Belt promotion"),
  note: z.string().describe("One short line that makes people want to come, max 40 characters, no hype words, no exclamation marks. Only facts given or safe general ones."),
  extra: z.array(z.string()).describe("Practical lines for the audience, each max 44 characters, e.g. Bring water and a towel. Empty array unless asked."),
  sched: z.array(z.object({
    time: z.string().describe("24 hour HH:MM"),
    what: z.string().describe("What happens, max 36 characters"),
  })).describe("A simple run of show starting at the start time. Empty array unless asked."),
});

const SYSTEM = `You write the words for event posters for local businesses.
Rules:
- Short and plain. Title Case for the title, sentence case for everything else except names. No hype, no exclamation marks.
- Plain ASCII only: no em dashes, no emoji, no accented letters (write cafe).
- Never invent names, prices, phone numbers, links or addresses.
- Keep the event name the user gave. Only fix capitals and obvious typos.`;

const clean = (s: unknown, max: number) =>
  String(s ?? "").replace(/[–—]/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
const label24 = (hhmm: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm); if (!m) return "";
  let h = +m[1]; const mm = m[2]; if (h > 23 || +mm > 59) return "";
  const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
  return `${h}:${mm} ${ap}`;
};

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return out({ error: "POST only" }, 405);
  if (!ALLOWED.some((r) => r.test(origin))) return out({ error: "Not allowed from this site" }, 403);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return out({ error: "Not turned on yet" }, 503);

  // read and check the picks
  let b: Record<string, unknown> = {};
  try { b = (await req.json())?.brief ?? {}; } catch { /* handled below */ }
  const type = String(b.type ?? "");
  const vibe = String(b.vibe ?? "");
  if (!TYPES[type] || !VIBES[vibe]) return out({ error: "Pick an event type and a vibe" }, 400);
  const audience = (Array.isArray(b.audience) ? b.audience : []).map(String).filter((a) => AUDIENCE[a]).slice(0, 4);
  const name = clean(b.name, 60);
  if (!name) return out({ error: "Add the event name" }, 400);
  const host = clean(b.host, 32);
  const day = clean(b.day, 30);
  const time = /^\d{2}:\d{2}$/.test(String(b.time ?? "")) ? String(b.time) : "";
  const place = clean(b.place, 48);
  const cost = b.cost === "free" ? "free" : b.cost === "paid" ? "paid" : "";
  const price = cost === "paid" ? clean(b.price, 18) : "";
  const wantExtra = b.extra === true;
  const wantSched = b.sched === true;

  // the prompt, built only from the checked values
  const lines = [
    `Event: ${name}${host ? ` by ${host}` : ""}`,
    `Type: ${TYPES[type]}`,
    `Look and tone: ${VIBES[vibe]}`,
    audience.length ? `For: ${audience.map((a) => AUDIENCE[a]).join(", ")}` : "",
    day || time ? `When: ${[day, label24(time)].filter(Boolean).join(" at ")}` : "",
    place ? `Where: ${place}` : "",
    cost === "free" ? "Cost: free" : price ? `Cost: ${price}` : "",
    "",
    "Write the title, kicker and note.",
    wantExtra ? "Also write 3 extra lines with practical tips for this audience (what to bring, what to expect). No made up facts." : "Leave extra empty.",
    wantSched ? `Also write a 4 step run of show${time ? ` starting at ${time}` : ""}, about 2 hours long, with typical steps for this type of event.` : "Leave sched empty.",
  ].filter((l, i, a) => l || a[i - 1]);

  // usage limits, shared with poster-extract
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = await sha(ip + (Deno.env.get("POSTER_SALT") ?? "su-poster"));
  const since = new Date(Date.now() - 864e5).toISOString();
  const [mine, all] = await Promise.all([
    db.from("poster_ai_calls").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since),
    db.from("poster_ai_calls").select("id", { count: "exact", head: true }).gte("created_at", since),
  ]);
  if (mine.error || all.error) return out({ error: "Try again in a minute" }, 503);
  if ((mine.count ?? 0) >= PER_IP_DAY) return out({ error: "limit" }, 429);
  if ((all.count ?? 0) >= DAILY_CAP) return out({ error: "busy" }, 429);

  const client = new Anthropic();
  let res;
  try {
    res = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 600,
      system: SYSTEM,
      thinking: { type: "disabled" },
      output_config: { effort: "low", format: zodOutputFormat(Out) },
      messages: [{ role: "user", content: lines.join("\n") }],
    });
  } catch (e) {
    console.error("anthropic", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return out({ error: "failed" }, 502);
  }

  await db.from("poster_ai_calls").insert({
    ip_hash: ipHash,
    input_tokens: res.usage?.input_tokens ?? null,
    output_tokens: res.usage?.output_tokens ?? null,
    ok: !!res.parsed_output,
  });

  const p = res.parsed_output;
  if (res.stop_reason === "refusal" || !p) return out({ error: "failed" }, 422);
  return out({
    title: clean(p.title, 60) || name,
    kicker: clean(p.kicker, 24),
    note: clean(p.note, 44),
    extra: wantExtra ? (p.extra ?? []).map((x) => clean(x, 60)).filter(Boolean).slice(0, 4) : [],
    sched: wantSched ? (p.sched ?? []).map((s) => {
      const t = label24(String(s.time ?? "")); const w = clean(s.what, 50);
      return t && w ? `${t} ${w}` : "";
    }).filter(Boolean).slice(0, 6) : [],
  });
});
