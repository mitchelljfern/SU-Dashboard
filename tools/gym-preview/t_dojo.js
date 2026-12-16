// DOJO (martial arts, round 2): dark-first, card-based. Portrait hero photo with a live "next class" card,
// program cards with their own times, a week grid that marks today, pricing, and a free-class form.
const L = require('./lib');
const BELT = { white: '#EDEBE6', blue: '#3B63F0', purple: '#8A4FD8', brown: '#8A5A2B', black: '#5C5C5C' };
module.exports = (d, theme) => {
  const tag = {}; d.programs.forEach(p => (tag[p.name] = p.tag)); tag['Open Mat'] = 'black';
  const days = L.byDay(d.schedule); const used = L.DAYS.filter(x => days[x].length);
  const today = d.today || 'Wed';
  const next = days[today][days[today].length - 1] || d.schedule[0].slice(1);
  const times = name => L.DAYS.map(x => [x, days[x].filter(c => c[1] === name).map(c => c[0])]).filter(r => r[1].length);
  const css = `
${L.font('Archivo', 'archivo', [400, 500, 600, 700, 800, 900])}
:root{--bg:#F4F3F0;--ink:#0F1012;--mute:#5E5F63;--line:#DEDCD7;--card:#FFFFFF;--card2:#ECEAE5;--acc:#D92B26;--on-acc:#fff;--map-bg:#E3E1DC;--map-road:#fff;--map-st:#D5D2CB;--bn-bg:#0F1012;--bn-ink:#F4F3F0;--shadow:0 1px 0 rgba(0,0,0,.04)}
[data-theme=dark]{--bg:#0B0C0E;--ink:#F2F1EE;--mute:#9A9BA0;--line:#24262A;--card:#141518;--card2:#1B1D21;--acc:#F0342E;--on-acc:#fff;--map-bg:#16171A;--map-road:#2A2C31;--map-st:#1E2024;--bn-bg:#F2F1EE;--bn-ink:#0B0C0E}
body{background:var(--bg);color:var(--ink);font-family:Archivo,sans-serif;font-size:17px;line-height:1.5}
.w{max-width:1600px;margin:0 auto;padding:0 clamp(20px,4vw,64px)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;background:var(--acc);color:var(--on-acc);text-decoration:none;font-weight:700;font-size:16px;border-radius:10px;border:0;cursor:pointer}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
header{display:flex;align-items:center;justify-content:space-between;height:88px}
.logo{display:flex;align-items:center;gap:12px;font-weight:900;font-size:20px;text-transform:uppercase;letter-spacing:.01em;text-decoration:none}
.logo{white-space:nowrap;font-size:clamp(14px,4.4vw,20px)}.logo i{flex:none;width:34px;height:34px;border-radius:9px;background:linear-gradient(90deg,${BELT.black} 0 70%,var(--acc) 70% 86%,${BELT.black} 86%)}
header nav{display:flex;gap:34px;align-items:center;font-weight:600;font-size:16px}
header nav a{text-decoration:none}
.H{font-weight:900;text-transform:uppercase;letter-spacing:-.01em;line-height:.92}
.hero{display:grid;grid-template-columns:minmax(340px,4.4fr) 7fr;gap:clamp(28px,4vw,72px);align-items:center;padding:8px 0 clamp(56px,6vw,96px)}
.ph{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:4/5;background:url(${L.abs(d.photos.hero)}) center 30%/cover}
.nx{position:absolute;left:16px;right:16px;bottom:16px;background:rgba(11,12,14,.82);backdrop-filter:blur(10px);color:#F2F1EE;border-radius:12px;padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.nx small{display:flex;align-items:center;gap:8px;font-size:14px;color:#B9BABE}
.nx small::before{content:"";width:8px;height:8px;border-radius:50%;background:#3DDC84;box-shadow:0 0 0 4px rgba(61,220,132,.2)}
.nx b{display:block;font-size:22px;font-weight:800;margin-top:2px}
.nx span{font-size:15px;color:#D7D8DB}
.ht h1{font-size:calc(clamp(56px,8.6vw,124px)*var(--f,1))}
.ht p{font-size:clamp(19px,1.5vw,23px);color:var(--mute);max-width:40ch;margin:28px 0 36px}
.ht .cta{display:flex;gap:12px;flex-wrap:wrap}
.addr{display:flex;align-items:center;gap:10px;margin-top:34px;color:var(--mute);font-size:16px}.addr svg{color:var(--acc)}
section{padding:clamp(64px,7vw,112px) 0}
h2{font-size:clamp(40px,4.4vw,76px);margin-bottom:40px}
.pg{display:grid;grid-template-columns:repeat(${d.programs.length === 4 ? 2 : d.programs.length},1fr);gap:clamp(14px,1.6vw,24px)}
.pc{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.pc .im{aspect-ratio:16/10;background-size:cover;background-position:center}
.pc .bd{padding:24px 24px 26px;display:flex;flex-direction:column;gap:12px;flex:1}
.lv{align-self:flex-start;display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--mute)}
.lv i{width:28px;height:8px;border-radius:2px;background:var(--c);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.pc h3{font-size:30px;font-weight:900;text-transform:uppercase;line-height:1}
.pc p{color:var(--mute)}
.tl{margin:6px 0 10px;border-top:1px solid var(--line)}
.tl div{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line);font-size:16px}
.tl div span:last-child{font-weight:700;font-variant-numeric:tabular-nums}
.pc .btn{margin-top:auto;align-self:flex-start}
.wk{display:grid;grid-template-columns:repeat(${used.length},1fr);gap:10px}
.dy{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;min-height:250px}
.dy.on{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
.dy h4{font-size:20px;font-weight:900;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;padding:2px 2px 6px}
.dy h4 em{font-style:normal;font-size:12px;font-weight:700;background:var(--acc);color:var(--on-acc);padding:3px 8px;border-radius:99px;text-transform:none}
.ch{background:var(--card2);border-radius:9px;padding:10px 12px 11px;border-left:4px solid var(--c)}
.ch b{display:block;font-size:14px;color:var(--mute);font-weight:700;font-variant-numeric:tabular-nums}.ch span{font-size:16px;font-weight:700}
.key{display:flex;flex-wrap:wrap;gap:22px;margin-top:20px;color:var(--mute);font-size:15px}
.key span{display:flex;align-items:center;gap:8px}.key i{width:22px;height:8px;border-radius:2px;background:var(--c);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.pr{display:grid;grid-template-columns:repeat(${Math.max(1, d.plans.length)},1fr);gap:clamp(14px,1.6vw,24px)}
.pl{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:30px 28px;display:flex;flex-direction:column;gap:14px}
.pl.top{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
.pl h3{font-size:22px;font-weight:900;text-transform:uppercase}
.pl .amt{display:flex;align-items:baseline;gap:8px}.pl .amt b{font-size:clamp(48px,4vw,64px);font-weight:900;letter-spacing:-.03em;line-height:1}.pl .amt span{color:var(--mute)}
.pl p{color:var(--mute);flex:1}
.pl .btn{width:100%}
.pl:not(.top) .btn{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.tr{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,5vw,96px);align-items:center}
.tr ul{list-style:none;display:flex;flex-direction:column;gap:14px;margin-top:28px;font-size:19px;font-weight:600}
.tr li{display:flex;gap:12px;align-items:center}.tr li::before{content:"";width:10px;height:10px;border-radius:50%;border:3px solid var(--acc)}
.fm{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:clamp(22px,2.4vw,36px);display:grid;grid-template-columns:1fr 1fr;gap:16px}
.fm label{display:flex;flex-direction:column;gap:8px;font-size:15px;font-weight:600}
.fm .full{grid-column:1/-1}
.fm .in{height:52px;border-radius:10px;border:1px solid var(--line);background:var(--bg);display:flex;align-items:center;padding:0 14px;color:var(--mute);font-weight:500}
.fm .btn{grid-column:1/-1;width:100%;min-height:56px;font-size:17px}
.co{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:clamp(14px,1.6vw,24px);align-items:stretch}
.cc{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.cc img{width:100%;aspect-ratio:4/3;object-fit:cover}
.cc div{padding:20px 22px 24px}.cc h3{font-size:24px;font-weight:900;text-transform:uppercase}.cc p{color:var(--mute)}
.cc .bl{height:8px;width:96px;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(128,128,128,.45);margin:12px 0 0;background:linear-gradient(90deg,var(--b) 0 72%,#C62828 72% 88%,var(--b) 88%)}
.cn{background:var(--acc);color:var(--on-acc);border-radius:16px;padding:clamp(24px,2.6vw,40px);display:flex;flex-direction:column;justify-content:space-between;gap:24px}
.cn p{font-size:clamp(24px,2vw,32px);font-weight:800;line-height:1.15}
.cn .btn{background:var(--on-acc);color:var(--acc);align-self:flex-start}
.visit{display:grid;grid-template-columns:1.3fr 1fr;gap:clamp(24px,3vw,48px)}
.map{min-height:440px;border-radius:16px}
.vi{display:flex;flex-direction:column;gap:24px;justify-content:center}
.vi .row{display:flex;gap:14px;font-size:19px;font-weight:600}.vi .row svg{flex:none;margin-top:3px;color:var(--acc)}
.hrs{width:100%;border-collapse:collapse;font-size:18px}.hrs td{padding:12px 0;border-bottom:1px solid var(--line)}.hrs td:last-child{text-align:right;font-weight:700}
.faqw{display:grid;grid-template-columns:1fr 1.6fr;gap:clamp(32px,4vw,72px)}
footer{border-top:1px solid var(--line);padding:40px 0 48px;color:var(--mute);font-size:15px}
footer .w{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}
${L.mapCss}${L.faqCss}${L.bottomNavCss}
@media (max-width:1180px){.wk{grid-template-columns:repeat(3,1fr)}.co{grid-template-columns:1fr 1fr}.cn{grid-column:1/-1}}
@media (max-width:760px){
  header{height:68px}header nav{display:none}
  .hero{grid-template-columns:1fr;gap:28px;padding-top:0}.ph{aspect-ratio:4/4.4}
  .ht h1{font-size:clamp(46px,13vw,64px)}.ht p{margin:18px 0 24px}.ht .cta{flex-direction:column}.ht .btn{width:100%}
  h2{margin-bottom:28px}
  .pg,.pr{grid-template-columns:1fr}
  .wk{grid-template-columns:1fr}.dy{min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}.dy h4{grid-column:1/-1}
  .tr{grid-template-columns:1fr}.fm{grid-template-columns:1fr}
  .co{grid-template-columns:1fr 1fr;gap:12px}.cc h3{font-size:19px}.cc div{padding:14px 14px 18px}.cc p{font-size:14px}
  .visit,.faqw{grid-template-columns:1fr}.map{min-height:260px}
  .faq-i summary{font-size:17px}
}`;
  const prog = p => `<article class="pc"><div class="im" style="background-image:url(${L.abs(p.photo)})" role="img" aria-label="${L.esc(p.name)} class"></div><div class="bd">
<span class="lv" style="--c:${BELT[p.tag]}"><i></i>${L.esc(p.level)}</span><h3>${L.esc(p.name)}</h3><p>${L.esc(p.blurb)}</p>
<div class="tl">${times(p.name).map(([x, t]) => `<div><span>${L.FULL[x]}</span><span>${t.join(', ')}</span></div>`).join('')}</div>
<a class="btn" href="#offer">${L.esc(d.navCta)}</a></div></article>`;
  return `${L.head(d, css)}<body data-theme="${theme}"><script>document.documentElement.dataset.theme="${theme}"</script>
<div class="w"><header><a class="logo" href="#"><i aria-hidden="true"></i>${L.esc(d.name)}</a><nav><a href="#classes">Classes</a><a href="#schedule">Schedule</a>${d.has.plans ? '<a href="#pricing">Pricing</a>' : ''}<a href="#visit">Visit</a><a class="btn" href="#offer">${L.esc(d.navCta)}</a></nav></header>
<div class="hero"><div class="ph" role="img" aria-label="Students training jiu jitsu"><div class="nx"><div><small>Next class, ${L.FULL[today]}</small><b>${next[0]}</b></div><span>${L.esc(next[1])}</span></div></div>
<div class="ht"><h1 class="H" style="--f:${Math.max(.66,Math.min(1,19/d.hero.h.length)).toFixed(2)}">${L.esc(d.hero.h)}</h1><p>${L.esc(d.hero.p)}</p><div class="cta"><a class="btn" href="#offer">${L.esc(d.offer.cta)}</a><a class="btn ghost" href="#schedule">See Class Times</a></div>
<div class="addr">${L.ic.pin}<span>${L.esc(d.address)}</span></div></div></div></div>
<section id="classes" style="padding-top:0"><div class="w"><h2 class="H">Find Your Class</h2><div class="pg">${d.programs.map(prog).join('')}</div></div></section>
<section id="schedule" style="padding-top:0"><div class="w"><h2 class="H">Class Times</h2>
<div class="wk">${used.map(x => `<div class="dy${x === today ? ' on' : ''}"><h4>${L.FULL[x]}${x === today ? '<em>Today</em>' : ''}</h4>${days[x].map(([t, c]) => `<div class="ch" style="--c:${BELT[tag[c]] || BELT.black}"><b>${t}</b><span>${L.esc(c)}</span></div>`).join('')}</div>`).join('')}</div>
<div class="key">${[...d.programs.map(p => [p.name, BELT[p.tag]]), ['Open Mat', BELT.black]].map(([n, c]) => `<span style="--c:${c}"><i></i>${L.esc(n)}</span>`).join('')}</div></div></section>
<section id="pricing" style="padding-top:0"><div class="w"><h2 class="H">Pricing</h2><div class="pr">
${d.plans.map(p => `<div class="pl${p.top ? ' top' : ''}"><h3>${L.esc(p.name)}</h3><div class="amt"><b>${p.price}</b><span>${p.per}</span></div><p>${L.esc(p.note)}</p><a class="btn" href="#offer">${L.esc(p.cta)}</a></div>`).join('')}
</div></div></section>
<section id="offer" style="padding-top:0"><div class="w tr"><div><h2 class="H" style="margin:0">${L.esc(d.offer.h)}</h2><ul>${d.trial.map(t => `<li>${L.esc(t)}</li>`).join('')}</ul></div>
<form class="fm" onsubmit="return false"><label>Name<span class="in"></span></label><label>Phone<span class="in"></span></label><label class="full">Email<span class="in"></span></label>
<label class="full">Which class first?<span class="in">Choose a class</span></label><button class="btn" type="submit">${L.esc(d.offer.cta)}</button></form></div></section>
<section id="coaches" style="padding-top:0"><div class="w"><h2 class="H">Your Coaches</h2><div class="co">
${d.coaches.map((c, i) => `<div class="cc"><img src="${L.abs(c.photo)}" alt="${L.esc(c.name)}"><div><h3>${L.esc(c.name)}</h3><p>${L.esc(c.role)}</p><div class="bl" style="--b:${i ? BELT.brown : '#111'}"></div></div></div>`).join('')}
<div class="cn"><p>${L.esc(d.coachNote)}</p><a class="btn" href="#offer">${L.esc(d.navCta)}</a></div></div></div></section>
<section id="visit" style="padding-top:0"><div class="w visit">${L.mapTile()}<div class="vi"><h2 class="H" style="margin:0">Visit Us</h2>
<div class="row">${L.ic.pin}<span>${L.esc(d.address)}</span></div><div class="row">${L.ic.phone}<span>${L.esc(d.phone)}</span></div>
<table class="hrs">${d.hours.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
<div><a class="btn ghost" href="#">Get Directions</a></div></div></div></section>
<section style="padding-top:0"><div class="w faqw"><h2 class="H">Questions</h2><div>${L.faq(d.faq)}</div></div></section>
<footer><div class="w"><span>${L.esc(d.name)}, ${L.esc(d.address)}</span><span>${L.esc(d.phone)}</span></div></footer>
${L.bottomNav(d.navCta)}</body></html>`;
};
