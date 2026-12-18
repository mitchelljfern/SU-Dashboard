// PULSE: loud type, signal yellow, an intensity meter on every class and a "today" strip under the hero.
const L = require('./lib');
module.exports = (d, theme) => {
  const days = L.byDay(d.schedule); const used = L.DAYS.filter(x => days[x].length);
  const lvl = {}; d.programs.forEach(p => (lvl[p.name] = p.intensity));
  const meter = n => `<span class="mt" aria-label="Intensity ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const css = `
${L.font('Bricolage Grotesque', 'bricolage-grotesque', [500, 600, 700, 800])}
${L.font('Manrope', 'manrope', [400, 500, 600, 700])}
:root{--bg:#FFFFFF;--ink:#0F0F0F;--mute:#5A5A57;--line:#E3E1DA;--card:#F4F3EE;--acc:#FFD23F;--on-acc:#0F0F0F;--acc-ink:#0F0F0F;--map-bg:#EFEDE6;--map-road:#FFFFFF;--map-st:#E2DFD6;--bn-bg:#0F0F0F;--bn-ink:#FFFFFF}
[data-theme=dark]{--bg:#141414;--ink:#F6F5F0;--mute:#A6A59F;--line:#2C2C2A;--card:#1E1E1D;--acc:#FFD23F;--on-acc:#0F0F0F;--acc-ink:#FFD23F;--map-bg:#1C1C1B;--map-road:#2F2F2D;--map-st:#252524;--bn-bg:#F6F5F0;--bn-ink:#0F0F0F}
body{background:var(--bg);color:var(--ink);font-family:Manrope,sans-serif;font-size:17px;line-height:1.5}
.w{max-width:1700px;margin:0 auto;padding:0 clamp(20px,4vw,72px)}
.d{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.035em;line-height:.92}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:56px;padding:0 30px;background:var(--acc);color:var(--on-acc);text-decoration:none;font-weight:700;font-size:17px;border-radius:14px}
.btn.dark{background:var(--ink);color:var(--bg)}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
header{display:flex;align-items:center;justify-content:space-between;height:88px}
.logo{font-family:'Bricolage Grotesque';font-weight:800;font-size:28px;letter-spacing:-.04em;text-decoration:none}
header nav{display:flex;gap:34px;align-items:center;font-weight:600}header nav a{text-decoration:none}
.hero{display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(24px,3vw,48px);align-items:stretch;padding-top:12px}
.hl{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:40px;padding:clamp(28px,3vw,48px);background:var(--acc);color:var(--on-acc);border-radius:28px}
.hl h1{font-size:calc(clamp(76px,8.6vw,164px)*var(--f,1));font-weight:800}
.hl .sub{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap}.hl p{font-size:21px;max-width:28ch;font-weight:600}
.hl .btn{background:#0F0F0F;color:#fff}
.hp{border-radius:28px;background:#111 url(${L.abs(d.photos.hero)}) center 40%/cover;min-height:640px}
.today{display:flex;align-items:stretch;gap:12px;margin-top:16px}
.today>b{display:flex;align-items:center;padding:0 26px;border-radius:18px;background:var(--ink);color:var(--bg);font-family:'Bricolage Grotesque';font-size:22px;font-weight:700;letter-spacing:-.02em}
.tk{flex:1;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 24px;border-radius:18px;background:var(--card)}
.tk strong{font-size:19px;display:block}.tk span{color:var(--mute);font-size:15px}
.mt{display:inline-flex;gap:4px;align-items:flex-end}.mt i{width:7px;background:var(--line);border-radius:2px}
.mt i:nth-child(1){height:8px}.mt i:nth-child(2){height:12px}.mt i:nth-child(3){height:16px}.mt i:nth-child(4){height:20px}.mt i:nth-child(5){height:24px}
.mt i.on{background:var(--ink)}
section{padding:clamp(80px,8vw,136px) 0}
h2{font-size:clamp(52px,5.4vw,104px);font-weight:800;margin-bottom:48px}
.pr{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,4vw,72px);align-items:center}
.prl .row{display:grid;grid-template-columns:1fr auto;gap:10px 24px;padding:30px 0;border-top:2px solid var(--ink)}
.prl .row:last-child{border-bottom:2px solid var(--ink)}
.prl h3{font-size:clamp(32px,2.8vw,48px);font-weight:700}.prl p{grid-column:1/-1;color:var(--mute);font-size:18px}
.prl .mt i{width:9px}.prl .mt i:nth-child(1){height:12px}.prl .mt i:nth-child(2){height:18px}.prl .mt i:nth-child(3){height:24px}.prl .mt i:nth-child(4){height:30px}.prl .mt i:nth-child(5){height:36px}
.pimg{border-radius:28px;background:center/cover;aspect-ratio:4/5}
.sch{display:grid;grid-template-columns:repeat(${used.length},1fr);gap:10px}
.sd h4{font-family:'Bricolage Grotesque';font-size:26px;font-weight:700;letter-spacing:-.02em;margin-bottom:14px}
.sc{background:var(--card);border-radius:16px;padding:16px;margin-bottom:10px;display:flex;flex-direction:column;gap:10px}
.sc b{font-size:16px}.sc span{font-size:15px;color:var(--mute);margin-top:-8px}
.mob-sch{display:none}
.crew{display:grid;grid-template-columns:repeat(${d.coaches.length},1fr) 1.15fr;gap:16px}
.cw{position:relative;border-radius:24px;overflow:hidden}.cw img{width:100%;aspect-ratio:3/4;object-fit:cover}
.cw div{position:absolute;left:14px;bottom:14px;background:var(--acc);color:#0F0F0F;border-radius:14px;padding:12px 16px}
.cw h3{font-size:22px;font-weight:700;font-family:'Bricolage Grotesque';letter-spacing:-.02em}.cw p{font-size:14px;font-weight:600}
.cnote{background:var(--acc);color:#0F0F0F;border-radius:24px;padding:clamp(28px,3vw,48px);display:flex;flex-direction:column;justify-content:space-between;gap:24px}.cnote p{font-size:clamp(36px,3.2vw,60px);font-weight:800}.cnote .btn{background:#0F0F0F;color:#fff;align-self:flex-start}
.offer .box{background:var(--ink);color:var(--bg);border-radius:32px;padding:clamp(48px,6vw,104px);display:flex;justify-content:space-between;align-items:flex-end;gap:40px;flex-wrap:wrap}
.offer h2{margin:0 0 16px;color:var(--acc);font-size:clamp(56px,6.6vw,128px)}.offer p{font-size:21px;opacity:.8}
.offer .btn{min-height:66px;font-size:20px;padding:0 40px}
.visit{display:grid;grid-template-columns:1fr 1.2fr;gap:16px}
.vi{background:var(--card);border-radius:28px;padding:clamp(28px,3vw,52px);display:flex;flex-direction:column;gap:24px}
.vi h2{margin:0;font-size:clamp(44px,4vw,72px)}
.vi .row{display:flex;gap:14px;font-size:19px;font-weight:600}.vi .row svg{flex:none;margin-top:3px}
.hrs{width:100%;border-collapse:collapse;font-size:18px}.hrs td{padding:12px 0;border-bottom:1px solid var(--line)}.hrs td:last-child{text-align:right;font-weight:700}
.map{min-height:480px;border-radius:28px}.map-pin{color:#0F0F0F}
.faqw{display:grid;grid-template-columns:1fr 1.5fr;gap:clamp(32px,4vw,72px)}
.faq-i{border-color:var(--ink)}.faq-i summary{font-size:21px;font-weight:700}
footer{padding:40px 0 52px}footer .w{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;color:var(--mute);font-size:15px}
${L.mapCss}${L.faqCss}${L.bottomNavCss}
@media (max-width:1100px){.sch{grid-template-columns:repeat(4,1fr)}.crew{grid-template-columns:1fr 1fr}.cnote{grid-column:1/-1}}
@media (max-width:760px){
  header nav{display:none}header{height:70px}
  .hero{grid-template-columns:1fr;gap:12px}.hp{min-height:320px;order:-1}.hl{border-radius:22px;padding:26px 22px}
  .today{flex-direction:column}.today>b{padding:14px 20px}
  .pr{grid-template-columns:1fr}.pimg{aspect-ratio:4/3}
  .sch{display:none}.mob-sch{display:block}
  .ms{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:14px 0;border-top:2px solid var(--ink)}
  .ms h4{font-family:'Bricolage Grotesque';font-size:22px;font-weight:700}.ms p{display:flex;justify-content:space-between;align-items:center;font-weight:600;padding:4px 0}.ms p span{color:var(--mute);font-weight:500;width:84px;flex:none}.ms p em{flex:1;font-style:normal}
  .crew{grid-template-columns:1fr 1fr;gap:10px}.cw div{left:8px;bottom:8px;padding:8px 10px}.cw h3{font-size:16px}.cw p{font-size:12px}
  .offer .box{padding:40px 24px;border-radius:24px}
  .visit,.faqw{grid-template-columns:1fr}.map{min-height:260px}
}`;
  const today = days[d.today] && days[d.today].length ? days[d.today] : days.Mon;
  return `${L.head(d, css)}<body data-theme="${theme}">
<div class="w"><header><a class="logo" href="#">${L.esc(d.name)}</a><nav><a href="#classes">Classes</a><a href="#schedule">Schedule</a>${d.has.coaches ? '<a href="#coaches">Coaches</a>' : ''}<a href="#visit">Visit</a><a class="btn" href="#offer">${L.esc(d.navCta)}</a></nav></header>
<div class="hero"><div class="hl"><h1 class="d" style="--f:${Math.max(.66,Math.min(1,14/d.hero.h.length)).toFixed(2)}">${L.esc(d.hero.h)}</h1><div class="sub"><p>${L.esc(d.hero.p)}</p><a class="btn" href="#offer">${L.esc(d.offer.cta)}</a></div></div><div class="hp" role="img" aria-label="Class in progress"></div></div>
<div class="today"><b>Today</b>${today.map(([t, c]) => `<div class="tk"><div><strong>${L.esc(c)}</strong><span>${t}</span></div>${meter(lvl[c] || 3)}</div>`).join('')}</div></div>
<section id="classes"><div class="w pr"><div class="prl"><h2 class="d">Classes</h2>${d.programs.map(p => `<div class="row"><h3 class="d">${L.esc(p.name)}</h3>${meter(p.intensity)}<p>${L.esc(p.blurb)}</p></div>`).join('')}</div>
<div class="pimg" style="background-image:url(${L.abs(d.photos.c)})"></div></div></section>
<section id="schedule" style="padding-top:0"><div class="w"><h2 class="d">The Week</h2>
<div class="sch">${used.map(x => `<div class="sd"><h4>${x}</h4>${days[x].map(([t, c]) => `<div class="sc"><b>${t}</b><span>${L.esc(c)}</span>${meter(lvl[c] || 3)}</div>`).join('')}</div>`).join('')}</div>
<div class="mob-sch">${used.map(x => `<div class="ms"><h4>${x}</h4><div>${days[x].map(([t, c]) => `<p><span>${t}</span><em>${L.esc(c)}</em>${meter(lvl[c] || 3)}</p>`).join('')}</div></div>`).join('')}</div></div></section>
<section id="coaches" style="padding-top:0"><div class="w"><h2 class="d">Coaches</h2><div class="crew">
${d.coaches.map(c => `<div class="cw"><img src="${L.abs(c.photo)}" alt="${L.esc(c.name)}"><div><h3>${L.esc(c.name)}</h3><p>${L.esc(c.role)}</p></div></div>`).join('')}
<div class="cnote"><p class="d">${L.esc(d.coachNote)}</p><a class="btn dark" href="#offer">${L.esc(d.navCta)}</a></div></div></div></section>
<section class="offer" id="offer" style="padding-top:0"><div class="w"><div class="box"><div><h2 class="d">${L.esc(d.offer.h)}</h2><p>${L.esc(d.offer.p)}</p></div><a class="btn" href="#">${L.esc(d.offer.cta)}</a></div></div></section>
<section id="visit" style="padding-top:0"><div class="w visit"><div class="vi"><h2 class="d">Find Us</h2>
<div class="row">${L.ic.pin}<span>${L.esc(d.address)}</span></div><div class="row">${L.ic.phone}<span>${L.esc(d.phone)}</span></div>
<table class="hrs">${d.hours.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><div><a class="btn ghost" href="#">Get Directions</a></div></div>${L.mapTile()}</div></section>
<section style="padding-top:0"><div class="w faqw"><h2 class="d">Questions</h2><div>${L.faq(d.faq)}</div></div></section>
<footer><div class="w"><span class="logo">${L.esc(d.name)}</span><span>${L.esc(d.address)} &nbsp; ${L.esc(d.phone)}</span></div></footer>
${L.bottomNav(d.navCta)}</body></html>`;
};
