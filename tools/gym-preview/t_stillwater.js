// STILLWATER: calm and airy. Figtree light, a wide panoramic photo band, the week as quiet columns.
const L = require('./lib');
module.exports = (d, theme) => {
  const days = L.byDay(d.schedule); const used = L.DAYS.filter(x => days[x].length);
  const css = `
${L.font('Figtree', 'figtree', [300, 400, 500, 600, 700])}
:root{--bg:#EDF1F1;--ink:#1C2A30;--mute:#5D6D74;--line:#CFD8DA;--card:#FFFFFF;--tint:#DCE6E8;--acc:#3D6B7D;--on-acc:#fff;--map-bg:#E0E7E8;--map-road:#FFFFFF;--map-st:#D2DCDE;--bn-bg:#FFFFFF;--bn-ink:#1C2A30}
[data-theme=dark]{--bg:#10171A;--ink:#E4EBEE;--mute:#93A3A9;--line:#24323A;--card:#172125;--tint:#1A2A31;--acc:#86B6C8;--on-acc:#0E1A1F;--map-bg:#16211F;--map-road:#23323A;--map-st:#1C292D;--bn-bg:#1D2A2F;--bn-ink:#E4EBEE}
body{background:var(--bg);color:var(--ink);font-family:Figtree,sans-serif;font-size:18px;line-height:1.55}
.w{max-width:1640px;margin:0 auto;padding:0 clamp(20px,4.4vw,80px)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 30px;background:var(--acc);color:var(--on-acc);text-decoration:none;font-weight:600;font-size:17px;border-radius:999px}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
header{display:flex;align-items:center;justify-content:space-between;height:96px}
.logo{font-weight:600;font-size:24px;text-decoration:none;letter-spacing:-.01em}
header nav{display:flex;gap:36px;align-items:center;font-weight:500}header nav a{text-decoration:none}
.hero{display:grid;grid-template-columns:1.3fr 1fr;gap:clamp(32px,5vw,96px);align-items:end;padding:clamp(40px,5vw,88px) 0 clamp(36px,3.4vw,56px)}
.hero h1{font-size:clamp(52px,5.6vw,104px);line-height:1.02;font-weight:300;letter-spacing:-.035em}
.hero p{font-size:21px;color:var(--mute);margin-bottom:28px;max-width:36ch}
.pano{height:clamp(320px,36vw,640px);border-radius:28px;background:url(${L.abs(d.photos.hero)}) center 58%/cover}
section{padding:clamp(80px,9vw,150px) 0}
h2{font-size:clamp(38px,3.6vw,64px);line-height:1.05;font-weight:300;letter-spacing:-.03em;margin-bottom:48px}
.cls{display:grid;grid-template-columns:1fr 1.15fr;gap:clamp(40px,6vw,120px);align-items:start}
.stack{position:relative;height:clamp(460px,40vw,700px)}
.stack div{position:absolute;border-radius:24px;background:center/cover}
.stack .s1{left:0;top:0;width:72%;height:78%}.stack .s2{right:0;bottom:0;width:52%;height:52%;box-shadow:0 0 0 10px var(--bg)}
.pl{border-top:1px solid var(--line)}
.pi{display:grid;grid-template-columns:1fr 1.1fr;gap:32px;padding:34px 0;border-bottom:1px solid var(--line);align-items:baseline}
.pi h3{font-size:clamp(28px,2.4vw,40px);font-weight:400;letter-spacing:-.02em}.pi p{color:var(--mute)}
.wk{display:grid;grid-template-columns:repeat(${used.length},1fr);background:var(--card);border-radius:24px;padding:12px}
.wd{padding:22px 18px 26px}.wd+.wd{border-left:1px solid var(--line)}
.wd h4{font-weight:600;font-size:16px;margin-bottom:20px}
.wd div{margin-bottom:18px}.wd b{display:block;font-weight:600;font-size:15px;color:var(--acc)}.wd span{font-size:16px}
.mob-wk{display:none}
.tea{display:grid;grid-template-columns:repeat(${d.coaches.length},1fr) 1.2fr;gap:clamp(24px,3vw,56px);align-items:center}
.tc{display:flex;align-items:center;gap:24px}.tc img{width:132px;height:132px;border-radius:50%;object-fit:cover;object-position:center 25%;flex:none}
.tc h3{font-size:24px;font-weight:500}.tc p{color:var(--mute);font-size:16px}
.tq{font-size:clamp(24px,1.8vw,30px);font-weight:300;line-height:1.35;color:var(--mute)}
.offer .box{background:var(--tint);border-radius:28px;padding:clamp(48px,6vw,104px);display:grid;grid-template-columns:1.4fr 1fr;gap:40px;align-items:center}
.offer h2{margin:0 0 14px;font-size:clamp(44px,4.6vw,84px)}.offer p{font-size:20px;color:var(--mute)}.offer .btn{justify-self:end;min-height:62px;font-size:19px;padding:0 38px}
.visit{display:grid;grid-template-columns:1fr 1.3fr;gap:clamp(32px,4vw,72px);align-items:stretch}
.vi{display:flex;flex-direction:column;gap:26px}.vi h2{margin:0}
.vi .row{display:flex;gap:14px;font-size:19px}.vi .row svg{flex:none;margin-top:4px;color:var(--acc)}
.hrs{width:100%;border-collapse:collapse}.hrs td{padding:13px 0;border-bottom:1px solid var(--line)}.hrs td:last-child{text-align:right;font-weight:500}
.map{min-height:460px;border-radius:24px}
.faqw{max-width:1000px;margin:0 auto}.faqw h2{text-align:left}
.faq-i summary{font-weight:500;font-size:21px}
footer{padding:48px 0 56px;color:var(--mute);font-size:15px}footer .w{display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;border-top:1px solid var(--line);padding-top:36px}
${L.mapCss}${L.faqCss}${L.bottomNavCss}
@media (max-width:1100px){.tea{grid-template-columns:1fr 1fr}.tq{grid-column:1/-1}.wk{grid-template-columns:repeat(4,1fr)}.wd:nth-child(5){border-left:0}}
@media (max-width:760px){
  header nav{display:none}header{height:72px}
  .hero{grid-template-columns:1fr;gap:18px;padding:28px 0 28px}.pano{height:300px;border-radius:20px}
  .cls{grid-template-columns:1fr}.stack{height:360px}
  .pi{grid-template-columns:1fr;gap:6px;padding:24px 0}
  .wk{display:none}.mob-wk{display:block;background:var(--card);border-radius:20px;padding:6px 18px}
  .mw{display:grid;grid-template-columns:52px 1fr;padding:16px 0;border-bottom:1px solid var(--line)}.mw:last-child{border:0}
  .mw h4{font-weight:600}.mw p{line-height:1.8}.mw b{color:var(--acc);font-weight:600;display:inline-block;width:84px}
  .tea{grid-template-columns:1fr;gap:20px}.tc img{width:92px;height:92px}
  .offer .box{grid-template-columns:1fr;padding:40px 24px}.offer .btn{justify-self:start}
  .visit{grid-template-columns:1fr}.map{min-height:260px}
}`;
  return `${L.head(d, css)}<body data-theme="${theme}">
<div class="w"><header><a class="logo" href="#">${L.esc(d.name)}</a><nav><a href="#classes">Classes</a><a href="#schedule">Schedule</a>${d.has.coaches ? '<a href="#teachers">Teachers</a>' : ''}<a href="#visit">Visit</a><a class="btn" href="#offer">${L.esc(d.navCta)}</a></nav></header>
<div class="hero"><h1>${L.esc(d.hero.h)}</h1><div><p>${L.esc(d.hero.p)}</p><a class="btn" href="#offer">${L.esc(d.offer.cta)}</a></div></div>
<div class="pano" role="img" aria-label="Students in class"></div></div>
<section id="classes"><div class="w cls"><div class="stack"><div class="s1" style="background-image:url(${L.abs(d.photos.a)})"></div><div class="s2" style="background-image:url(${L.abs(d.photos.b)})"></div></div>
<div><h2>Classes</h2><div class="pl">${d.programs.map(p => `<div class="pi"><h3>${L.esc(p.name)}</h3><p>${L.esc(p.blurb)}</p></div>`).join('')}</div></div></div></section>
<section id="schedule" style="padding-top:0"><div class="w"><h2>This Week</h2>
<div class="wk">${used.map(x => `<div class="wd"><h4>${L.FULL[x]}</h4>${days[x].map(([t, c]) => `<div><b>${t}</b><span>${L.esc(c)}</span></div>`).join('')}</div>`).join('')}</div>
<div class="mob-wk">${used.map(x => `<div class="mw"><h4>${x}</h4><p>${days[x].map(([t, c]) => `<b>${t}</b>${L.esc(c)}`).join('<br>')}</p></div>`).join('')}</div></div></section>
<section id="teachers" style="padding-top:0"><div class="w"><h2>Teachers</h2><div class="tea">
${d.coaches.map(c => `<div class="tc"><img src="${L.abs(c.photo)}" alt="${L.esc(c.name)}"><div><h3>${L.esc(c.name)}</h3><p>${L.esc(c.role)}</p></div></div>`).join('')}
<p class="tq">${L.esc(d.coachNote)}</p></div></div></section>
<section class="offer" id="offer" style="padding-top:0"><div class="w"><div class="box"><div><h2>${L.esc(d.offer.h)}</h2><p>${L.esc(d.offer.p)}</p></div><a class="btn" href="#">${L.esc(d.offer.cta)}</a></div></div></section>
<section id="visit" style="padding-top:0"><div class="w visit"><div class="vi"><h2>Visit</h2>
<div class="row">${L.ic.pin}<span>${L.esc(d.address)}</span></div><div class="row">${L.ic.phone}<span>${L.esc(d.phone)}</span></div>
<table class="hrs">${d.hours.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><div><a class="btn ghost" href="#">Get Directions</a></div></div>${L.mapTile()}</div></section>
<section style="padding-top:0"><div class="w"><div class="faqw"><h2>Questions</h2>${L.faq(d.faq)}</div></div></section>
<footer><div class="w"><span>${L.esc(d.name)}, ${L.esc(d.address)}</span><span>${L.esc(d.phone)}</span></div></footer>
${L.bottomNav(d.navCta)}</body></html>`;
};
