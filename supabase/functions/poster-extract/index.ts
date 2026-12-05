// poster-extract: reads an old event poster (image) and returns clean fields
// for the free poster tool at /poster. One Claude Haiku 5.5 call per request,
// about a tenth of a cent each.
//
// POST { image: "data:image/jpeg;base64,..." }  -> { fields, style }
//
// Guards, because the page is public and every call costs money:
//   - only socialupgrades.com origins (and localhost for testing)
//   - images up to about 1.5 MB (the page downsizes to 1600px JPEG first)
//   - PER_IP_DAY reads per hashed IP per day, DAILY_CAP reads per day overall,
//     logged in public.poster_ai_calls (no raw IPs are stored)
//   - the hard backstop is the monthly spend limit on the Anthropic key
// Needs the ANTHROPIC_API_KEY secret. Deploy with verify_jwt off: the page has
// no login yet.
import Anthropic from "npm:@anthropic-ai/sdk@1.17.0";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.17.0/helpers/zod";
import { z } from "npm:zod@4.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const PER_IP_DAY = 6;
const DAILY_CAP = 400;
const MAX_B64 = 2_000_000; // about 1.5 MB of image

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

const Fields = z.object({
  found: z.boolean().describe("false if the image is not an event poster or flyer"),
  title: z.string().describe("Event name, 2 to 5 words, max 40 characters. Use \\n for a line break only if it reads better on two lines."),
  kicker: z.string().describe("Type of event, 1 to 3 words, max 24 characters, e.g. Live music, Belt promotion, Grand opening"),
  host: z.string().describe("Business or group hosting it, max 32 characters"),
  date: z.string().describe("YYYY-MM-DD if a date is shown, otherwise empty. Assume the next upcoming year if the year is missing."),
  time: z.string().describe("24 hour HH:MM start time if shown, otherwise empty"),
  address: z.string().describe("Street address or venue, max 48 characters, otherwise empty"),
  note: z.string().describe("The single most useful extra detail, max 44 characters, e.g. Free entry, All ages, Tickets $15. Empty if nothing useful."),
  link: z.string().describe("Website or ticket URL starting with https:// if shown, otherwise empty"),
  details: z.array(z.string()).describe("Every other useful detail, one short line each, max 12 lines of 60 characters. Schedule lines start with the time, e.g. 10:30 AM Kids belts. Then prices, what to bring, parking, age limits. Skip anything already in another field."),
  style: z.enum(["cards", "agenda", "bento", "program", "gig", "editorial", "night", "community", "ceremony", "arena"]).describe(
    "Best preset. If there are 4 or more details: agenda for schedules, program for talks, classes and formal events, bento for markets, races and anything with prices. Otherwise: gig for concerts and bands, night for parties and late events, editorial for talks and launches, community for markets and family events, ceremony for belt or graduation ceremonies, arena for fights and tournaments, cards for anything else",
  ),
});

const SYSTEM = `You read event posters and flyers for local businesses and pull out the facts for a clean redesign.
Rules:
- Copy facts exactly. Never invent a date, time, price, address or link that is not on the poster.
- Tighten wording: cut filler, hype and exclamation marks. Sentence case, except names.
- Plain ASCII only: no em dashes, no emoji, no accented letters (write cafe, not the accented spelling).
- Stay within each field's character limit.
- If the image is not an event poster, set found to false and leave the other text fields empty.`;

const LIMITS: Record<string, number> = { title: 60, kicker: 24, host: 32, address: 48, note: 44, link: 200 };
const clean = (s: string, max: number) =>
  s.replace(/[–—]/g, "-").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7E\n]/g, "").trim().slice(0, max);

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return out({ error: "POST only" }, 405);
  if (!ALLOWED.some((r) => r.test(origin))) return out({ error: "Not allowed from this site" }, 403);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return out({ error: "Poster reading is not turned on yet" }, 503);

  let image = "";
  try { image = String((await req.json())?.image ?? ""); } catch { /* handled below */ }
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!m) return out({ error: "Send a JPG, PNG or WebP image" }, 400);
  if (m[2].length > MAX_B64) return out({ error: "That image is too big. Try a smaller one." }, 413);

  // Usage limits
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = await sha(ip + (Deno.env.get("POSTER_SALT") ?? "su-poster"));
  const since = new Date(Date.now() - 864e5).toISOString();
  const [mine, all] = await Promise.all([
    db.from("poster_ai_calls").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since),
    db.from("poster_ai_calls").select("id", { count: "exact", head: true }).gte("created_at", since),
  ]);
  if (mine.error || all.error) return out({ error: "Try again in a minute" }, 503);
  if ((mine.count ?? 0) >= PER_IP_DAY) return out({ error: "You've hit today's limit for reading posters. You can still fill in the details by hand." }, 429);
  if ((all.count ?? 0) >= DAILY_CAP) return out({ error: "Poster reading is busy today. Fill in the details by hand for now." }, 429);

  const client = new Anthropic();
  let res;
  try {
    res = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 1500,
      system: SYSTEM,
      thinking: { type: "disabled" },
      output_config: { effort: "low", format: zodOutputFormat(Fields) },
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } },
          { type: "text", text: `Today is ${new Date().toISOString().slice(0, 10)}. Pull the event details from this poster.` },
        ],
      }],
    });
  } catch (e) {
    console.error("anthropic", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return out({ error: "Couldn't read that poster. Fill in the details by hand for now." }, 502);
  }

  await db.from("poster_ai_calls").insert({
    ip_hash: ipHash,
    input_tokens: res.usage?.input_tokens ?? null,
    output_tokens: res.usage?.output_tokens ?? null,
    ok: !!res.parsed_output?.found,
  });

  const p = res.parsed_output;
  if (res.stop_reason === "refusal" || !p) return out({ error: "Couldn't read that poster. Fill in the details by hand for now." }, 422);
  if (!p.found) return out({ error: "That doesn't look like an event poster." }, 422);

  const fields: Record<string, string | string[]> = {};
  for (const k of ["title", "kicker", "host", "address", "note", "link"] as const) fields[k] = clean(p[k], LIMITS[k]);
  fields.details = (p.details ?? []).map((d) => clean(d, 70)).filter(Boolean).slice(0, 12);
  fields.date = /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : "";
  fields.time = /^\d{2}:\d{2}$/.test(p.time) ? p.time : "";
  if (fields.link && !/^https:\/\/[^\s"'<>]+$/i.test(fields.link as string)) fields.link = "";
  return out({ fields, style: p.style });
});
