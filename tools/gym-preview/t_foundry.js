// FOUNDRY: industrial, square corners, full-bleed hero with a heavy bar, the schedule as a training board.
const L = require('./lib');
module.exports = (d, theme) => {
  const days = L.byDay(d.schedule); const used = L.DAYS.filter(x => days[x].length);
  const times = [...new Set(d.schedule.map(s => s[1]))].sort((a, b) => toMin(a) - toMin(b));
  function toMin(t) { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + m; }
  const main = d.programs[0].name;
  const css = `
${L.font('Oswald', 'oswald', [500, 600, 700])}
${L.font('Inter Tight', 'inter-tight', [400, 500, 600, 700])}
:root{--bg:#E7E5E0;--ink:#151515;--mute:#56544F;--line:#C9C6BE;--card:#F3F2EE;--board:#1A1A1A;--on-board:#EDEBE6;--acc:#E8501A;--on-acc:#fff;--map-bg:#D9D6CF;--map-road:#F3F2EE;--map-st:#CBC8C0;--bn-bg:#151515;--bn-ink:#EDEBE6}
[data-theme=dark]{--bg:#121212;--ink:#ECEAE5;--mute:#9D9A93;--line:#2B2A28;--card:#1B1B1A;--board:#EDEBE6;--on-board:#151515;--acc:#FF6224;--on-acc:#111;--map-bg:#1C1C1B;--map-road:#2F2E2C;--map-st:#252423;--bn-bg:#ECEAE5;--bn-ink:#151515}
body{background:var(--bg);color:var(--ink);font-family:'Inter Tight',sans-serif;font-size:17px;line-height:1.5}
.w{max-width:1720px;margin:0 auto;padding:0 clamp(20px,4vw,72px)}
.h{font-family:Oswald,sans-serif;text-transform:uppercase;letter-spacing:.005em;line-height:.95;font-weight:700}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 28px;background:var(--acc);color:var(--on-acc);text-decoration:none;font-family:Oswald;font-weight:600;font-size:18px;letter-spacing:.03em;text-transform:uppercase}
.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.hero{position:relative;height:min(92vh,860px);min-height:640px;background:#111 url(${L.abs(d.photos.hero)}) center 60%/cover;color:#fff;display:flex;flex-direction:column}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 50%,rgba(0,0,0,.35))}
header{position:relative;display:flex;align-items:center;justify-content:space-between;height:88px}
.logo{font-family:Oswald;font-weight:700;font-size:26px;text-transform:uppercase;text-decoration:none;letter-spacing:.02em}
header nav{display:flex;gap:34px;align-items:center;font-weight:600}header nav a{text-decoration:none}
.bar{position:relative;margin-top:auto;background:var(--bg);color:var(--ink);width:min(980px,72%);padding:clamp(32px,3.4vw,56px) clamp(20px,4vw,72px) clamp(32px,3.4vw,52px)}
.bar h1{font-size:clamp(52px,7.4vw,132px)}
.bar .sub{display:flex;align-items:center;gap:32px;margin-top:26px;flex-wrap:wrap}.bar p{font-size:20px;color:var(--mute);max-width:34ch}
section{padding:clamp(72px,8vw,128px) 0}
h2{font-size:clamp(44px,4.4vw,80px);margin-bottom:44px}
.bento{display:grid;grid-template-columns:1.25fr 1fr;grid-template-rows:repeat(${Math.max(1, d.programs.length - 1)},1fr);gap:16px;min-height:640px}
.tile{position:relative;background:#222 center/cover;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:30px}
.tile::before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,0) 62%)}
.tile>*{position:relative}.tile:first-child{grid-row:1/${Math.max(2, d.programs.length)}}
.tile h3{font-size:clamp(34px,3vw,52px)}.tile p{font-size:18px;opacity:.88;max-width:36ch;margin-top:8px}
.tile.plain{background:var(--card);color:var(--ink)}.tile.plain::before{display:none}.tile.plain p{color:var(--mute);opacity:1}
.board{background:var(--board);color:var(--on-board);padding:clamp(28px,3vw,48px)}
.board table{width:100%;border-collapse:collapse;table-layout:fixed}
.board th{font-family:Oswald;font-weight:600;text-transform:uppercase;font-size:20px;text-align:left;padding:0 10px 18px}
.board th:first-child{width:110px}
.board td{border-top:1px solid color-mix(in srgb,var(--on-board) 18%,transparent);padding:16px 10px;font-weight:600;font-size:16px;vertical-align:top}
.board td:first-child{font-family:Oswald;font-size:18px;opacity:.7;font-weight:500}
.board .m{color:var(--acc)}
.blegend{display:flex;gap:26px;margin-top:22px;font-size:15px;opacity:.75}.blegend b{color:var(--acc)}
.mob-board{display:none}
.coaches{display:grid;grid-template-columns:1fr 1fr 1.1fr;gap:16px}
.co{position:relative}.co img{width:100%;aspect-ratio:1;object-fit:cover}
.co div{position:absolute;left:0;bottom:0;background:var(--bg);padding:16px 22px 14px 0}
.co h3{font-size:30px}.co p{color:var(--mute);font-size:16px}
.co-txt{background:var(--card);padding:36px;display:flex;flex-direction:column;justify-content:space-between}
.co-txt p{font-size:22px;line-height:1.4;max-width:24ch;font-weight:500}
.offer{background:var(--acc);color:var(--on-acc);padding:clamp(64px,7vw,112px) 0}
.offer .w{display:grid;grid-template-columns:1fr auto;align-items:end;gap:40px}
.offer h2{margin:0;font-size:clamp(56px,6.4vw,120px)}.offer p{font-size:20px;margin-top:14px;max-width:44ch}
.offer .btn{background:var(--ink);color:var(--bg);min-height:64px;font-size:20px;padding:0 36px}
[data-theme=dark] .offer .btn{background:#111;color:#fff}
.visit{display:grid;grid-template-columns:1fr 1.25fr;gap:16px}
.vi{background:var(--card);padding:clamp(28px,3vw,48px);display:flex;flex-direction:column;gap:26px}
.vi h2{margin:0}.vi .row{display:flex;gap:14px;font-size:19px;font-weight:600}.vi .row svg{flex:none;margin-top:3px;color:var(--acc)}
.hrs{width:100%;border-collapse:collapse;font-size:18px}.hrs td{padding:12px 0;border-bottom:1px solid var(--line)}.hrs td:last-child{text-align:right;font-weight:600}
.map{min-height:480px}
.faqw{display:grid;grid-template-columns:1fr 1.5fr;gap:clamp(32px,4vw,72px)}
.faq-i summary{font-size:20px}
footer{background:var(--board);color:var(--on-board);padding:44px 0}
footer .w{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;font-size:15px}footer .logo{font-size:22px}
${L.mapCss}${L.faqCss}${L.bottomNavCss}
@media (max-width:1100px){.bar{width:88%}.coaches{grid-template-columns:1fr 1fr}.co-txt{grid-column:1/-1}}
@media (max-width:760px){
  header nav{display:none}header{height:70px}
  .hero{height:auto;min-height:0;padding-top:0}.hero-sp{height:300px}
  .bar{width:100%;padding:30px 20px 34px}.bar .sub{gap:18px}
  .bento{grid-template-columns:1fr;grid-template-rows:auto;min-height:0}.tile{min-height:280px}.tile:first-child{grid-row:auto}.tile.plain{min-height:0}
  .board table{display:none}.mob-board{display:block}
  .md{display:grid;grid-template-columns:64px 1fr;padding:14px 0;border-top:1px solid color-mix(in srgb,var(--on-board) 18%,transparent)}
  .md h4{font-family:Oswald;text-transform:uppercase;font-size:19px}.md p{font-weight:600;font-size:16px;line-height:1.7}.md span{opacity:.65;display:inline-block;width:82px;font-weight:500}
  .coaches{grid-template-columns:1fr}.co div{padding:12px 18px 10px 0}
  .offer .w,.visit,.faqw{grid-template-columns:1fr}.offer .btn{justify-self:start}.map{min-height:260px}
}`;
  const cell = c => c ? `<span class="${c === main ? 'm' : ''}">${L.esc(c)}</span>` : '';
  const tiles = d.programs.map((p, i) => i < 2
    ? `<div class="tile" style="background-image:url(${L.abs(i ? d.photos.b : d.photos.a)})${i ? '' : ';background-position:center 30%'}"><h3 class="h">${L.esc(p.name)}</h3><p>${L.esc(p.blurb)}</p></div>`
    : `<div class="tile plain"><h3 class="h">${L.esc(p.name)}</h3><p>${L.esc(p.blurb)}</p></div>`);
  return `${L.head(d, css)}<body data-theme="${theme}">
<div class="hero"><div class="w" style="width:100%"><header><a class="logo" href="#">${L.esc(d.name)}</a><nav><a href="#classes">Classes</a><a href="#schedule">Schedule</a>${d.has.coaches ? '<a href="#coaches">Coaches</a>' : ''}<a href="#visit">Visit</a><a class="btn" href="#offer">${L.esc(d.navCta)}</a></nav></header></div>
<div class="hero-sp"></div>
<div class="bar"><h1 class="h">${L.esc(d.hero.h)}</h1><div class="sub"><a class="btn" href="#offer">${L.esc(d.offer.cta)}</a><p>${L.esc(d.hero.p)}</p></div></div></div>
<section id="classes"><div class="w"><h2 class="h">Train With Us</h2><div class="bento">${tiles.join('')}</div></div></section>
<section id="schedule" style="padding-top:0"><div class="w"><h2 class="h">The Board</h2><div class="board">
<table><tr><th></th>${used.map(x => `<th>${x}</th>`).join('')}</tr>
${times.map(t => `<tr><td>${t}</td>${used.map(x => `<td>${cell((days[x].find(c => c[0] === t) || [])[1])}</td>`).join('')}</tr>`).join('')}</table>
<div class="mob-board">${used.map(x => `<div class="md"><h4>${x}</h4><p>${days[x].map(([t, c]) => `<span>${t}</span>${cell(c)}`).join('<br>')}</p></div>`).join('')}</div>
<div class="blegend"><span><b>Orange</b> is ${L.esc(main)}</span></div></div></div></section>
<section id="coaches" style="padding-top:0"><div class="w"><h2 class="h">Coaches</h2><div class="coaches">
${d.coaches.map(c => `<div class="co"><img src="${L.abs(c.photo)}" alt="${L.esc(c.name)}"><div><h3 class="h">${L.esc(c.name)}</h3><p>${L.esc(c.role)}</p></div></div>`).join('')}
<div class="co-txt"><p>${L.esc(d.coachNote)}</p><div><a class="btn ghost" href="#offer">${L.esc(d.navCta)}</a></div></div></div></div></section>
<section class="offer" id="offer"><div class="w"><div><h2 class="h">${L.esc(d.offer.h)}</h2><p>${L.esc(d.offer.p)}</p></div><a class="btn" href="#">${L.esc(d.offer.cta)}</a></div></section>
<section id="visit"><div class="w visit"><div class="vi"><h2 class="h">Find Us</h2>
<div class="row">${L.ic.pin}<span>${L.esc(d.address)}</span></div><div class="row">${L.ic.phone}<span>${L.esc(d.phone)}</span></div>
<table class="hrs">${d.hours.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><div><a class="btn ghost" href="#">Get Directions</a></div></div>${L.mapTile()}</div></section>
<section style="padding-top:0"><div class="w faqw"><h2 class="h">Questions</h2><div>${L.faq(d.faq)}</div></div></section>
<footer><div class="w"><span class="logo h">${L.esc(d.name)}</span><span>${L.esc(d.address)} &nbsp; ${L.esc(d.phone)}</span></div></footer>
${L.bottomNav(d.navCta)}</body></html>`;
};
