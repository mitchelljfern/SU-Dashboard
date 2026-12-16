// The one Claude Haiku call per preview. Input: the visitor's form. Output: copy fields only, as JSON.
// check(copy, input) returns a list of problems; any problem means retry once, then fall back to safe defaults.

const LIMITS = {
  'hero.h': 28, 'hero.p': 110, 'program.blurb': 64, 'plan.note': 60,
  'offer.h': 30, 'offer.p': 90, trial: 28, coachNote: 56, 'faq.q': 44, 'faq.a': 110,
};
const BANNED = ['best', '#1', 'number one', 'guarantee', 'world-class', 'world class', 'premier', 'ultimate', 'transform', 'unleash',
  'elevate', 'journey', 'unlock', 'empower', 'next level', 'game changer', 'state of the art', 'state-of-the-art', 'sweat equity'];

const SYSTEM = `You write the words for a one-page gym website. You only write copy. Every fact comes from the gym's form.

Rules:
- Return JSON only, in exactly the shape given. No extra keys.
- Short, plain, confident sentences, like a friendly coach talking. No hype.
- Never invent facts: no prices, numbers, years, awards, class sizes, ratings, amenities, certifications, or names that are not in the form. If you would need a fact you do not have, write around it.
- Any number you use must appear in the form.
- No em dashes or en dashes. No exclamation marks. No emoji. No accented letters (write "cafe", not the accented spelling).
- Never use these words: ${BANNED.join(', ')}.
- Use Oxford commas. US spelling.
- hero.h: 2 to 5 words, max ${LIMITS['hero.h']} characters, ends with a period. A promise a member would care about, not the gym's name.
- hero.p: one sentence, max ${LIMITS['hero.p']} characters, names the city.
- programs: one item per program in the form, same order. blurb max ${LIMITS['program.blurb']} characters, says who it is for or what happens in class. intensity is a whole number 1 to 5.
- plans: one item per plan in the form, same order. note max ${LIMITS['plan.note']} characters, says who the plan suits. Do not repeat the price.
- offer.h: max ${LIMITS['offer.h']} characters, states the offer from the form plainly. offer.p: max ${LIMITS['offer.p']} characters.
- trial: exactly 3 short reasons to try it, max ${LIMITS.trial} characters each, no periods.
- coachNote: one sentence about the coaching, max ${LIMITS.coachNote} characters, no names.
- faq: exactly 4 questions a nervous beginner would ask. q max ${LIMITS['faq.q']} characters, a max ${LIMITS['faq.a']} characters. Answers use only facts from the form; if the form does not say, point them to call or visit.`;

const SHAPE = {
  hero: { h: '', p: '' }, programs: [{ blurb: '', intensity: 3 }], plans: [{ note: '' }],
  offer: { h: '', p: '' }, trial: ['', '', ''], coachNote: '', faq: [['question', 'answer']],
};

const OFFER_TEXT = { free_class: 'first class free', free_week: 'first week free', day_pass: 'day pass', free_intro: 'free intro session', free_ride: 'first ride free' };

function userMessage(input) {
  const form = {
    name: input.name, type: input.typeLabel || input.type, city: input.city, offer: OFFER_TEXT[input.offer] || input.offer,
    vibe: input.vibe || '', programs: input.programs.map(p => ({ name: p.name, level: p.level || '' })),
    schedule: input.schedule.map(r => r.join(' ')), hours: input.hours.map(h => h.join(' ')),
    plans: (input.plans || []).map(p => `${p.name} ${p.price} ${p.per || ''} ${(p.items || []).join(', ')}`.trim()),
    notes: input.notes || '',
  };
  return `Gym form:\n${JSON.stringify(form, null, 1)}\n\nReturn JSON in this shape:\n${JSON.stringify(SHAPE)}`;
}

function check(copy, input) {
  const bad = [];
  const len = (k, s, max) => { if (typeof s !== 'string' || !s.trim()) bad.push(`${k} empty`); else if (s.length > max) bad.push(`${k} too long (${s.length}/${max}): ${s}`); };
  len('hero.h', copy.hero && copy.hero.h, LIMITS['hero.h']); len('hero.p', copy.hero && copy.hero.p, LIMITS['hero.p']);
  if (!Array.isArray(copy.programs) || copy.programs.length !== input.programs.length) bad.push('programs count');
  (copy.programs || []).forEach((p, i) => { len(`programs[${i}].blurb`, p.blurb, LIMITS['program.blurb']); if (!(p.intensity >= 1 && p.intensity <= 5)) bad.push(`programs[${i}].intensity`); });
  const np = (input.plans || []).length;
  if ((copy.plans || []).length !== np) bad.push('plans count');
  (copy.plans || []).forEach((p, i) => len(`plans[${i}].note`, p.note, LIMITS['plan.note']));
  len('offer.h', copy.offer && copy.offer.h, LIMITS['offer.h']); len('offer.p', copy.offer && copy.offer.p, LIMITS['offer.p']);
  if (!Array.isArray(copy.trial) || copy.trial.length !== 3) bad.push('trial count'); else copy.trial.forEach((t, i) => len(`trial[${i}]`, t, LIMITS.trial));
  len('coachNote', copy.coachNote, LIMITS.coachNote);
  if (!Array.isArray(copy.faq) || copy.faq.length !== 4) bad.push('faq count');
  else copy.faq.forEach(([q, a], i) => { len(`faq[${i}].q`, q, LIMITS['faq.q']); len(`faq[${i}].a`, a, LIMITS['faq.a']); });
  const text = JSON.stringify(Object.assign({}, copy, { programs: (copy.programs || []).map(p => ({ blurb: p.blurb })) }));
  const plain = JSON.stringify(input).toLowerCase();
  if (/[–—]/.test(text)) bad.push('em or en dash');
  if (/!/.test(text)) bad.push('exclamation mark');
  if (/[À-ſ]/.test(text)) bad.push('accented letter');
  for (const w of BANNED) if (new RegExp(`(^|[^a-z])${w.replace(/[#-]/g, m => '\\' + m)}([^a-z]|$)`, 'i').test(text)) bad.push(`banned word: ${w}`);
  for (const n of text.match(/\$?\d[\d,.:]*/g) || []) {
    const core = n.replace(/[.,:]+$/, '');
    if (!plain.includes(core.toLowerCase())) bad.push(`number not in form: ${core}`);
  }
  return bad;
}

module.exports = { SYSTEM, SHAPE, LIMITS, BANNED, userMessage, check };
