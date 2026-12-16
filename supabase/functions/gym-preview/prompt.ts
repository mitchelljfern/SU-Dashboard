// The one Claude Haiku call per preview: the visitor's form in, copy fields out (JSON, never HTML).
// Mirrors tools/gym-preview/prompt.js, which the Node sample renderer checks the sample copy with.
// Facts (names, prices, times, address, coaches) are never written by the model; the page takes them from the form.

export const LIMITS = {
  heroH: 28, heroP: 110, blurb: 64, planNote: 60, offerH: 30, offerP: 90, trial: 28, coachNote: 56, faqQ: 44, faqA: 110,
};
export const BANNED = ["best", "#1", "number one", "guarantee", "world-class", "world class", "premier", "ultimate", "transform", "unleash",
  "elevate", "journey", "unlock", "empower", "next level", "game changer", "state of the art", "state-of-the-art", "sweat equity"];

export const PERKS: Record<string, string> = {
  no_contract: "No contract", beginners: "Beginners welcome", loaner_gear: "Loaner gear for first timers", kids: "Kids classes",
  women_only: "Women only classes", parking: "Free parking", showers: "Showers", childcare: "Childcare", open_24: "Open 24 hours",
  small_classes: "Small classes", personal_training: "Personal training",
};
export const OFFER_TEXT: Record<string, string> = {
  free_class: "first class free", free_week: "first week free", day_pass: "day pass", free_intro: "free intro session", free_ride: "first ride free",
};

export const SYSTEM = `You write the words for a one-page gym website. You only write copy. Every fact comes from the gym's form.

Rules:
- Short, plain, confident sentences, like a friendly coach talking. No hype.
- Never invent facts: no prices, numbers, years, awards, class sizes, ratings, amenities, gear, certifications, or names that are not in the form. If you would need a fact you do not have, write around it.
- Only mention perks (contracts, loaner gear, parking, childcare, and so on) that are listed in the form's perks.
- Any number you use must appear in the form.
- No em dashes or en dashes. No exclamation marks. No emoji. No accented letters (write "cafe", not the accented spelling).
- Never use these words: ${BANNED.join(", ")}.
- Use Oxford commas. US spelling.
- hero_h: 2 to 5 words, max ${LIMITS.heroH} characters, ends with a period. A promise a member would care about, not the gym's name.
- hero_p: one sentence, max ${LIMITS.heroP} characters, names the city.
- programs: one item per program in the form, same order. blurb max ${LIMITS.blurb} characters, says who it is for or what happens in class. intensity is a whole number 1 to 5.
- plans: one item per plan in the form, same order (empty list if there are none). note max ${LIMITS.planNote} characters, says who the plan suits. Do not repeat the price.
- offer_h: max ${LIMITS.offerH} characters, states the offer from the form plainly. offer_p: max ${LIMITS.offerP} characters.
- trial: exactly 3 short reasons to try it, max ${LIMITS.trial} characters each, no periods. Use the offer, the programs, and the perks.
- coach_note: one sentence about the coaching, max ${LIMITS.coachNote} characters, no names.
- faq: exactly 4 questions a nervous beginner would ask. q max ${LIMITS.faqQ} characters, a max ${LIMITS.faqA} characters. Answers use only facts from the form; if the form does not say, point them to call or visit.`;

export type Input = {
  name: string; type: string; typeLabel?: string; city: string; address: string; phone: string; offer: string;
  programs: { name: string; level?: string }[]; schedule: [string, string, string][]; hours: [string, string][];
  plans: { name: string; price: string; per?: string }[]; perks?: string[]; notes?: string;
};
export type Copy = {
  hero: { h: string; p: string }; programs: { blurb: string; intensity: number }[]; plans: { note: string }[];
  offer: { h: string; p: string }; trial: string[]; coachNote: string; faq: [string, string][];
};

export function formFacts(i: Input) {
  return {
    name: i.name, type: i.typeLabel || i.type, city: i.city, address: i.address, phone: i.phone, offer: OFFER_TEXT[i.offer] || i.offer,
    programs: i.programs.map((p) => ({ name: p.name, for: p.level || "" })),
    schedule: i.schedule.map((r) => r.join(" ")), hours: i.hours.map((h) => h.join(" ")),
    plans: (i.plans || []).map((p) => `${p.name} ${p.price} ${p.per || ""}`.trim()),
    perks: (i.perks || []).map((k) => PERKS[k]).filter(Boolean),
    about: i.notes || "",
  };
}
// Every number the form contains, as whole tokens ("$159", "159", "6:30", "12"), so "8" can't hide inside a phone number.
const NUM = /\$?\d[\d,.:]*/g;
const tok = (n: string) => n.replace(/[.,:]+$/, "").toLowerCase();
export function formNumbers(i: Input) {
  const s = new Set<string>();
  for (const n of JSON.stringify(formFacts(i)).match(NUM) || []) { const t = tok(n); s.add(t); s.add(t.replace(/^\$/, "")); }
  return s;
}
const numbersOk = (text: string, nums: Set<string>) => (text.match(NUM) || []).filter((n) => !nums.has(tok(n)));

export const userMessage = (i: Input) => `Gym form:\n${JSON.stringify(formFacts(i), null, 1)}`;

export function check(copy: Copy, input: Input): string[] {
  const bad: string[] = [];
  const len = (k: string, s: unknown, max: number) => {
    if (typeof s !== "string" || !s.trim()) bad.push(`${k} is empty`);
    else if (s.length > max) bad.push(`${k} is too long (${s.length}, max ${max}): ${s}`);
  };
  len("hero_h", copy.hero?.h, LIMITS.heroH); len("hero_p", copy.hero?.p, LIMITS.heroP);
  if (copy.programs?.length !== input.programs.length) bad.push("programs count must match the form");
  (copy.programs || []).forEach((p, i) => len(`programs[${i}].blurb`, p.blurb, LIMITS.blurb));
  if ((copy.plans || []).length !== (input.plans || []).length) bad.push("plans count must match the form");
  (copy.plans || []).forEach((p, i) => len(`plans[${i}].note`, p.note, LIMITS.planNote));
  len("offer_h", copy.offer?.h, LIMITS.offerH); len("offer_p", copy.offer?.p, LIMITS.offerP);
  if (copy.trial?.length !== 3) bad.push("trial needs exactly 3 items"); else copy.trial.forEach((t, i) => len(`trial[${i}]`, t, LIMITS.trial));
  len("coach_note", copy.coachNote, LIMITS.coachNote);
  if (copy.faq?.length !== 4) bad.push("faq needs exactly 4 items");
  else copy.faq.forEach(([q, a], i) => { len(`faq[${i}].q`, q, LIMITS.faqQ); len(`faq[${i}].a`, a, LIMITS.faqA); });
  const text = JSON.stringify({ ...copy, programs: (copy.programs || []).map((p) => p.blurb) });
  const nums = formNumbers(input);
  if (/[\u2013\u2014]/.test(text)) bad.push("has an em or en dash");
  if (/!/.test(text)) bad.push("has an exclamation mark");
  if (/[\u00C0-\u017F]/.test(text)) bad.push("has an accented letter");
  for (const w of BANNED) if (new RegExp(`(^|[^a-z])${w.replace(/[#-]/g, (m) => "\\" + m)}([^a-z]|$)`, "i").test(text)) bad.push(`uses the banned word "${w}"`);
  for (const n of numbersOk(text, nums)) bad.push(`uses the number ${tok(n)}, which is not in the form`);
  return bad;
}

// Last resort after one retry: keep what passes, swap anything that still breaks a rule for plain safe text.
export function repair(copy: Copy, input: Input): Copy {
  const nums = formNumbers(input);
  const ok = (s: unknown, max: number) => {
    if (typeof s !== "string") return false;
    const t = s.trim();
    if (!t || t.length > max || /[\u2013\u2014!\u00C0-\u017F]/.test(t)) return false;
    if (BANNED.some((w) => new RegExp(`(^|[^a-z])${w.replace(/[#-]/g, (m) => "\\" + m)}([^a-z]|$)`, "i").test(t))) return false;
    return numbersOk(t, nums).length === 0;
  };
  const pick = (s: unknown, max: number, fb: string) => (ok(s, max) ? String(s).trim() : fb);
  const city = input.city.split(",")[0];
  const offer = OFFER_TEXT[input.offer] || "first class free";
  const faqFb: [string, string][] = [
    ["Do I need experience?", "Tell the coach it is your first time and they will help you get started."],
    ["What should I bring?", "Water and comfortable workout clothes."],
    ["How do I start?", "Pick a class on the schedule and come in a few minutes early."],
    ["Have another question?", `Call us at ${input.phone} or stop by.`],
  ];
  const faq = (copy.faq || []).slice(0, 4);
  while (faq.length < 4) faq.push(faqFb[faq.length]);
  return {
    hero: { h: pick(copy.hero?.h, LIMITS.heroH, "Train with people who care."), p: pick(copy.hero?.p, LIMITS.heroP, `${input.typeLabel || "Classes"} in ${city} for every level.`.slice(0, LIMITS.heroP)) },
    programs: input.programs.map((_, i) => ({
      blurb: pick(copy.programs?.[i]?.blurb, LIMITS.blurb, "Coached classes for every level."),
      intensity: Math.max(1, Math.min(5, Math.round(Number(copy.programs?.[i]?.intensity) || 3))),
    })),
    plans: (input.plans || []).map((_, i) => ({ note: pick(copy.plans?.[i]?.note, LIMITS.planNote, "Pick the one that fits your week.") })),
    offer: { h: pick(copy.offer?.h, LIMITS.offerH, `Your ${offer} is on us.`.slice(0, LIMITS.offerH)), p: pick(copy.offer?.p, LIMITS.offerP, "Pick a class on the schedule and come say hi.") },
    trial: [0, 1, 2].map((i) => pick(copy.trial?.[i], LIMITS.trial, ["Coached classes", "Pick any class", "Easy to get started"][i])),
    coachNote: pick(copy.coachNote, LIMITS.coachNote, "Every class is led by a coach."),
    faq: faq.map(([q, a], i) => [pick(q, LIMITS.faqQ, faqFb[i][0]), pick(a, LIMITS.faqA, faqFb[i][1])] as [string, string]),
  };
}
