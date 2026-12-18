// Where fonts and stock photos are served from. The browser bundle uses the site paths below;
// the Node sample renderer (render-samples.js) points these at local files instead.
exports.fontUrl = (pkg, w) => `/build/fonts/${pkg}-latin-${w}-normal.woff2`;
exports.BASE = '/build/';
exports.font = (fam, pkg, weights) => weights.map(w =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:swap;src:url('${exports.fontUrl(pkg, w)}') format('woff2');}`).join('\n');

exports.DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
exports.FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
exports.byDay = s => {
  const o = {}; exports.DAYS.forEach(d => (o[d] = []));
  s.forEach(([d, t, c]) => o[d].push([t, c]));
  return o;
};
exports.esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Uploaded photos are full URLs; stock photos are paths like img/123.jpg.
exports.abs = p => /^(https?:|data:|blob:|file:)/.test(p) ? p : exports.BASE + p;

exports.ic = {
  pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  grid: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>',
  group: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14.2c3 .1 6 1.6 6 4.8"/></svg>',
  coach: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M12 14l-1.5 3L12 21l1.5-4z"/></svg>',
};

// Floating rounded bottom nav shown on phones only. Styled by each template via .bn vars.
exports.bottomNav = (cta) => `
<nav class="bn" aria-label="Sections">
  <a href="#classes">${exports.ic.grid}<span>Classes</span></a>
  <a href="#schedule">${exports.ic.cal}<span>Schedule</span></a>
  <a href="#visit">${exports.ic.pin}<span>Visit</span></a>
  <a href="#offer" class="bn-cta">${exports.esc(cta)}</a>
</nav>`;
exports.bottomNavCss = `
.bn{display:none}
@media (max-width:760px){
  .bn{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:50;align-items:center;gap:2px;padding:6px;border-radius:20px;background:var(--bn-bg);color:var(--bn-ink);box-shadow:0 8px 28px rgba(0,0,0,.22)}
  .bn a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:52px;justify-content:center;color:inherit;text-decoration:none;font-size:11px;font-weight:600}
  .bn a.bn-cta{flex:1.6;flex-direction:row;background:var(--acc);color:var(--on-acc);border-radius:14px;font-size:13px;text-align:center;padding:0 8px;line-height:1.15}
  body{padding-bottom:84px}
}`;

exports.mapTile = () => `<div class="map" role="img" aria-label="Map">
  <span class="map-pin">${exports.ic.pin}</span></div>`;
exports.mapCss = `
.map{position:relative;overflow:hidden;background-color:var(--map-bg);
  background-image:linear-gradient(var(--map-road) 0 0),linear-gradient(var(--map-road) 0 0),linear-gradient(var(--map-road) 0 0),linear-gradient(var(--map-road) 0 0),
  repeating-linear-gradient(0deg,transparent 0 58px,var(--map-st) 58px 61px),repeating-linear-gradient(90deg,transparent 0 74px,var(--map-st) 74px 77px);
  background-size:100% 12px,12px 100%,100% 8px,8px 100%,auto,auto;background-position:0 46%,38% 0,0 78%,76% 0,0 0,0 0;background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat,repeat}
.map-pin{position:absolute;left:38%;top:46%;transform:translate(-50%,-100%);width:52px;height:52px;border-radius:50% 50% 50% 0;rotate:-45deg;background:var(--acc);display:grid;place-items:center;color:var(--on-acc);box-shadow:0 6px 16px rgba(0,0,0,.25)}
.map-pin svg{rotate:45deg;width:24px;height:24px}`;

exports.faq = (items, cls = '') => items.map(([q, a], i) => `
  <details class="faq-i ${cls}" ${i === 0 ? 'open' : ''}><summary><span>${exports.esc(q)}</span><i class="fo">${exports.ic.plus}</i><i class="fc">${exports.ic.minus}</i></summary><p>${exports.esc(a)}</p></details>`).join('');
exports.faqCss = `
.faq-i{border-bottom:1px solid var(--line)}
.faq-i summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:22px 0;font-weight:600;font-size:19px;min-height:44px}
.faq-i summary::-webkit-details-marker{display:none}
.faq-i .fc{display:none}.faq-i[open] .fc{display:inline-flex}.faq-i[open] .fo{display:none}
.faq-i i{display:inline-flex;flex:none;color:var(--acc-ink,var(--acc))}
.faq-i p{padding:0 40px 22px 0;color:var(--mute);font-size:17px;line-height:1.55;max-width:62ch}`;

exports.head = (d, css) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${exports.esc(d.name)} | ${exports.esc(d.type)} in ${exports.esc(d.city)}</title>
<meta name="description" content="${exports.esc(d.hero.p)}"><meta name="robots" content="noindex">
<style>*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}img{display:block;max-width:100%}@media(min-width:1900px){html{zoom:1.3}}@media(min-width:2300px){html{zoom:1.45}}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}a{color:inherit}
button,.btn{font:inherit}:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
${css}</style></head>`;
