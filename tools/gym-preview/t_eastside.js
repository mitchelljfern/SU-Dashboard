// EASTSIDE: friendly neighborhood gym. Open-now status card, member photo mosaic, plan comparison.
const L = require('./lib');
module.exports = (d, theme) => {
  const days = L.byDay(d.schedule); const used = L.DAYS.filter(x => days[x].length);
  const icons = [L.ic.dumbbell, L.ic.group, L.ic.coach, L.ic.cal];
  const css = `
${L.font('Plus Jakarta Sans', 'plus-jakarta-sans', [400, 500, 600, 700, 800])}
:root{--bg:#F6F5F1;--ink:#14213D;--mute:#59627A;--line:#DEDCD4;--card:#FFFFFF;--acc:#2C52D6;--on-acc:#fff;--soft:#E7ECFB;--ok:#1E8E4E;--map-bg:#E9E7E0;--map-road:#FFFFFF;--map-st:#DCD9D0;--bn-bg:#FFFFFF;--bn-ink:#14213D}
[data-theme=dark]{--bg:#0D1426;--ink:#EEF1F8;--mute:#9AA3BB;--line:#25304B;--card:#151F38;--acc:#7090FF;--on-acc:#0D1426;--soft:#1B2847;--ok:#4CCB84;--map-bg:#141D33;--map-road:#24304D;--map-st:#1B253F;--bn-bg:#1B2745;--bn-ink:#EEF1F8}
body{background:var(--bg);color:var(--ink);font-family:'Plus Jakarta Sans',sans-serif;font-size:17px;line-height:1.55}
.w{max-width:1660px;margin:0 auto;padding:0 clamp(20px,4vw,72px)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 28px;background:var(--acc);color:var(--on-acc);text-decoration:none;font-weight:700;font-size:16px;border-radius:12px}
.btn.ghost{background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
header{display:flex;align-items:center;justify-content:space-between;height:88px}
.logo{font-weight:800;font-size:23px;letter-spacing:-.02em;text-decoration:none}
header nav{display:flex;gap:32px;align-items:center;font-weight:600}header nav a{text-decoration:none}
.hero{display:grid;grid-template-columns:1fr 1.15fr;gap:clamp(32px,4vw,80px);align-items:center;padding:clamp(24px,3vw,48px) 0 clamp(56px,6vw,96px)}
.hero h1{font-size:clamp(48px,4.8vw,88px);line-height:1.02;font-weight:800;letter-spacing:-.035em;margin-bottom:22px}
.hero p{font-size:21px;color:var(--mute);max-width:34ch;margin-bottom:32px}
.btns{display:flex;gap:12px;flex-wrap:wrap}
.open{display:flex;align-items:center;gap:18px;margin-top:40px;padding:18px 22px;background:var(--card);border-radius:16px;width:max-content;max-width:100%;box-shadow:0 1px 0 var(--line)}
.open .dot{width:12px;height:12px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 6px color-mix(in srgb,var(--ok) 18%,transparent);flex:none}
.open b{display:block;font-size:17px}.open span{color:var(--mute);font-size:15px}
.mosaic{display:grid;grid-template-columns:1.2fr 1fr;grid-template-rows:1fr 1fr;gap:12px;height:clamp(520px,44vw,780px)}
.mosaic div{border-radius:20px;background:center/cover}.mosaic div:first-child{grid-row:1/3}
section{padding:clamp(72px,8vw,128px) 0}
h2{font-size:clamp(38px,3.4vw,60px);line-height:1.05;font-weight:800;letter-spacing:-.03em;margin-bottom:44px}
.feat{display:grid;grid-template-columns:repeat(${d.programs.length},1fr);gap:clamp(24px,3vw,56px);border-top:1.5px solid var(--line);padding-top:44px}
.feat i{display:grid;place-items:center;width:60px;height:60px;border-radius:16px;background:var(--soft);color:var(--acc);margin-bottom:22px}
.feat h3{font-size:24px;font-weight:700;margin-bottom:8px;letter-spacing:-.015em}.feat p{color:var(--mute);font-size:18px;max-width:32ch}
.plans{display:grid;grid-template-columns:repeat(${Math.max(1, d.plans.length)},1fr);gap:16px;align-items:stretch}
.pl{background:var(--card);border-radius:22px;padding:34px;display:flex;flex-direction:column;gap:18px;box-shadow:0 1px 0 var(--line)}
.pl.main{background:var(--acc);color:var(--on-acc)}
.pl h3{font-size:20px;font-weight:700}.pl .pr{font-size:56px;font-weight:800;letter-spacing:-.04em;line-height:1}.pl .pr span{font-size:17px;font-weight:500;letter-spacing:0;opacity:.75;margin-left:6px}
.pl ul{list-style:none;display:flex;flex-direction:column;gap:10px;font-size:17px;flex:1}
.pl li{display:flex;gap:10px}.pl li::before{content:"";width:18px;height:18px;border-radius:50%;flex:none;margin-top:4px;background:var(--soft) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232C52D6' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/12px no-repeat}
.pl.main li::before{background-color:rgba(255,255,255,.22);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E")}
.pl .btn{width:100%}.pl.main .btn{background:var(--on-acc);color:var(--acc)}
.sched{display:grid;grid-template-columns:1fr 1.6fr;gap:clamp(32px,4vw,80px);align-items:start}
.sl{background:var(--card);border-radius:22px;padding:8px 28px}
.sr{display:grid;grid-template-columns:130px 1fr;gap:16px;padding:18px 0;border-bottom:1px solid var(--line);font-size:17px}.sr:last-child{border:0}
.sr b{font-weight:700}.sr div{display:flex;flex-wrap:wrap;gap:8px 22px}.sr em{font-style:normal;color:var(--mute);margin-right:6px}
.sched .side img{border-radius:22px;width:100%;aspect-ratio:4/5;object-fit:cover}
.team{display:grid;grid-template-columns:repeat(${d.coaches.length},1fr) 1.3fr;gap:16px}
.tm{background:var(--card);border-radius:22px;overflow:hidden}.tm img{width:100%;aspect-ratio:4/3;object-fit:cover;object-position:center 25%}
.tm div{padding:20px 24px 24px}.tm h3{font-size:22px;font-weight:700}.tm p{color:var(--mute)}
.tnote{background:var(--soft);border-radius:22px;padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:24px}
.tnote p{font-size:clamp(24px,1.9vw,32px);font-weight:700;letter-spacing:-.02em;line-height:1.25}
.offer .box{background:var(--ink);color:var(--bg);border-radius:28px;padding:clamp(44px,5vw,88px);display:grid;grid-template-columns:1.3fr auto;gap:40px;align-items:center}
.offer h2{margin:0 0 12px;font-size:clamp(44px,4.4vw,80px)}.offer p{font-size:20px;opacity:.8}
.offer .btn{min-height:62px;font-size:18px;padding:0 36px}
[data-theme=dark] .offer .box{background:var(--acc);color:var(--on-acc)}[data-theme=dark] .offer .btn{background:var(--on-acc);color:var(--acc)}
.visit{display:grid;grid-template-columns:1fr 1.3fr;gap:16px}
.vi{background:var(--card);border-radius:22px;padding:clamp(28px,3vw,48px);display:flex;flex-direction:column;gap:24px}
.vi h2{margin:0}.vi .row{display:flex;gap:14px;font-size:19px;font-weight:600}.vi .row svg{flex:none;margin-top:3px;color:var(--acc)}
.hrs{width:100%;border-collapse:collapse;font-size:18px}.hrs td{padding:12px 0;border-bottom:1px solid var(--line)}.hrs td:last-child{text-align:right;font-weight:700}
.map{min-height:460px;border-radius:22px}
.faqw{display:grid;grid-template-columns:1fr 1.6fr;gap:clamp(32px,4vw,80px)}
.faq-i summary{font-size:20px;font-weight:700}
footer{padding:40px 0 52px;color:var(--mute);font-size:15px}footer .w{display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;border-top:1px solid var(--line);padding-top:32px}
${L.mapCss}${L.faqCss}${L.bottomNavCss}
@media (max-width:1100px){.team{grid-template-columns:1fr 1fr}.tnote{grid-column:1/-1}.plans{grid-template-columns:1fr}}
@media (max-width:760px){
  header nav{display:none}header{height:70px}
  .hero{grid-template-columns:1fr;gap:28px;padding-top:12px}.open{margin-top:28px;width:auto}.mosaic{height:380px;order:-1}
  .feat{grid-template-columns:1fr;gap:28px}
  .sched{grid-template-columns:1fr}.sched .side{display:none}.sl{padding:4px 20px}.sr{grid-template-columns:1fr;gap:6px}
  .team{grid-template-columns:1fr 1fr;gap:10px}.tm div{padding:14px}.tm h3{font-size:17px}.tm p{font-size:14px}
  .offer .box{grid-template-columns:1fr;padding:40px 24px}.offer .btn{justify-self:start}
  .visit,.faqw{grid-template-columns:1fr}.map{min-height:260px}
}`;
  return `${L.head(d, css)}<body data-theme="${theme}">
<div class="w"><header><a class="logo" href="#">${L.esc(d.name)}</a><nav><a href="#classes">Gym</a>${d.has.plans ? '<a href="#plans">Plans</a>' : ''}<a href="#schedule">Classes</a><a href="#visit">Visit</a><a class="btn" href="#offer">${L.esc(d.navCta)}</a></nav></header>
<div class="hero"><div><h1>${L.esc(d.hero.h)}</h1><p>${L.esc(d.hero.p)}</p><div class="btns"><a class="btn" href="#offer">${L.esc(d.offer.cta)}</a>${d.has.plans ? '<a class="btn ghost" href="#plans">See Plans</a>' : '<a class="btn ghost" href="#schedule">See Classes</a>'}</div>
<div class="open"><span class="dot"></span><div><b>${L.esc(d.hours[0].join(', '))}</b><span>${L.esc(d.hours.slice(1).map(h => h.join(', ')).join(' · '))}</span></div></div></div>
<div class="mosaic"><div style="background-image:url(${L.abs(d.photos.hero)})"></div><div style="background-image:url(${L.abs(d.photos.b)})"></div><div style="background-image:url(${L.abs(d.photos.d)})"></div></div></div></div>
<section id="classes" style="padding-top:0"><div class="w"><div class="feat">${d.programs.map((p, i) => `<div><i>${icons[i]}</i><h3>${L.esc(p.name)}</h3><p>${L.esc(p.blurb)}</p></div>`).join('')}</div></div></section>
<section id="plans" style="padding-top:0"><div class="w"><h2>Pick A Plan</h2><div class="plans">
${d.plans.map(p => `<div class="pl ${p.main ? 'main' : ''}"><h3>${p.name}</h3><div class="pr">${p.price}<span>${p.per}</span></div><ul>${p.items.map(x => `<li>${L.esc(x)}</li>`).join('')}</ul><a class="btn" href="#offer">Join ${p.name}</a></div>`).join('')}
</div></div></section>
<section id="schedule" style="padding-top:0"><div class="w sched"><div class="side"><h2>Group Classes</h2><img src="${L.abs(d.photos.a)}" alt="Members training together"></div>
<div><div class="sl">${used.map(x => `<div class="sr"><b>${L.FULL[x]}</b><div>${days[x].map(([t, c]) => `<span><em>${t}</em>${L.esc(c)}</span>`).join('')}</div></div>`).join('')}</div></div></div></section>
<section id="team" style="padding-top:0"><div class="w"><h2>Meet The Team</h2><div class="team">
${d.coaches.map(c => `<div class="tm"><img src="${L.abs(c.photo)}" alt="${L.esc(c.name)}"><div><h3>${L.esc(c.name)}</h3><p>${L.esc(c.role)}</p></div></div>`).join('')}
<div class="tnote"><p>${L.esc(d.coachNote)}</p><div><a class="btn" href="#offer">${L.esc(d.navCta)}</a></div></div></div></div></section>
<section class="offer" id="offer" style="padding-top:0"><div class="w"><div class="box"><div><h2>${L.esc(d.offer.h)}</h2><p>${L.esc(d.offer.p)}</p></div><a class="btn" href="#">${L.esc(d.offer.cta)}</a></div></div></section>
<section id="visit" style="padding-top:0"><div class="w visit"><div class="vi"><h2>Visit Us</h2>
<div class="row">${L.ic.pin}<span>${L.esc(d.address)}</span></div><div class="row">${L.ic.phone}<span>${L.esc(d.phone)}</span></div>
<table class="hrs">${d.hours.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><div><a class="btn ghost" href="#">Get Directions</a></div></div>${L.mapTile()}</div></section>
<section style="padding-top:0"><div class="w faqw"><h2>Questions</h2><div>${L.faq(d.faq)}</div></div></section>
<footer><div class="w"><span>${L.esc(d.name)}, ${L.esc(d.address)}</span><span>${L.esc(d.phone)}</span></div></footer>
${L.bottomNav(d.navCta)}</body></html>`;
};
