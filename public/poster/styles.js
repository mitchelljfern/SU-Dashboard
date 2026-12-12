// Poster style engine. Each style turns one event into a 1080x1350 HTML poster.
// Shared by the free poster tool (index.html). Proofs: /mnt/project-files/poster-tool on the project side.
// Rules every style keeps: real fonts (no AI text), one headline, one info block, one QR, small credit line.
(function () {
const FONT_FILES = [
  ['Archivo', 500, 'archivo-latin-500-normal'], ['Archivo', 700, 'archivo-latin-700-normal'], ['Archivo', 900, 'archivo-latin-900-normal'],
  ['Archivo Black', 400, 'archivo-black-latin-400-normal'], ['Anton', 400, 'anton-latin-400-normal'],
  ['Space Grotesk', 400, 'space-grotesk-latin-400-normal'], ['Space Grotesk', 500, 'space-grotesk-latin-500-normal'], ['Space Grotesk', 700, 'space-grotesk-latin-700-normal'],
  ['Fredoka', 500, 'fredoka-latin-500-normal'], ['Fredoka', 600, 'fredoka-latin-600-normal'], ['Fredoka', 700, 'fredoka-latin-700-normal'],
  ['DM Sans', 400, 'dm-sans-latin-400-normal'], ['DM Sans', 500, 'dm-sans-latin-500-normal'], ['DM Sans', 600, 'dm-sans-latin-600-normal'], ['DM Sans', 700, 'dm-sans-latin-700-normal'],
  ['Inter', 400, 'inter-latin-400-normal'], ['Inter', 500, 'inter-latin-500-normal'], ['Inter', 600, 'inter-latin-600-normal'],
  ['Instrument Serif', 400, 'InstrumentSerif-400-normal'], ['Instrument Serif', 400, 'InstrumentSerif-400-italic', 'italic'],
  ['Fraunces', 400, 'fraunces-latin-400-normal'], ['Fraunces', 600, 'fraunces-latin-600-normal'], ['Fraunces', 400, 'fraunces-latin-400-italic', 'italic'],
  ['Playfair Display', 700, 'playfair-display-latin-700-normal'], ['Playfair Display', 900, 'playfair-display-latin-900-normal'], ['Playfair Display', 400, 'playfair-display-latin-400-italic', 'italic'],
  ['Bricolage Grotesque', 400, 'bricolage-grotesque-latin-400-normal'], ['Bricolage Grotesque', 600, 'bricolage-grotesque-latin-600-normal'], ['Bricolage Grotesque', 800, 'bricolage-grotesque-latin-800-normal'],
  ['Syne', 700, 'syne-latin-700-normal'], ['Syne', 800, 'syne-latin-800-normal'],
  ['Unbounded', 500, 'unbounded-latin-500-normal'], ['Unbounded', 800, 'unbounded-latin-800-normal'],
  ['Space Mono', 400, 'space-mono-latin-400-normal'], ['Space Mono', 700, 'space-mono-latin-700-normal'],
  ['Poiret One', 400, 'poiret-one-latin-400-normal'], ['Marcellus', 400, 'marcellus-latin-400-normal'],
  ['Alfa Slab One', 400, 'alfa-slab-one-latin-400-normal'], ['Graduate', 400, 'graduate-latin-400-normal'],
  ['Barlow Condensed', 500, 'barlow-condensed-latin-500-normal'], ['Barlow Condensed', 600, 'barlow-condensed-latin-600-normal'], ['Barlow Condensed', 700, 'barlow-condensed-latin-700-normal'],
  ['Cormorant Garamond', 400, 'cormorant-garamond-latin-400-normal'], ['Cormorant Garamond', 500, 'cormorant-garamond-latin-500-normal'], ['Cormorant Garamond', 600, 'cormorant-garamond-latin-600-normal'], ['Cormorant Garamond', 500, 'cormorant-garamond-latin-500-italic', 'italic'],
  ['DM Serif Display', 400, 'dm-serif-display-latin-400-normal'], ['DM Serif Display', 400, 'dm-serif-display-latin-400-italic', 'italic'],
  ['Bebas Neue', 400, 'bebas-neue-latin-400-normal'],
  ['Old Standard TT', 400, 'old-standard-tt-latin-400-normal'], ['Old Standard TT', 700, 'old-standard-tt-latin-700-normal'], ['Old Standard TT', 400, 'old-standard-tt-latin-400-italic', 'italic'],
];
const fontCss = (root) => FONT_FILES.map(([f, w, file, st]) => `@font-face{font-family:'${f}';font-weight:${w};font-style:${st || 'normal'};src:url('${root}fonts/${file}.woff2') format('woff2');}`).join('\n');

async function qr(link, dark, light) {
  if (!link) return '';
  const svg = await QRCode.toString(link, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark, light } });
  return svg.replace('<svg ', '<svg class="qrsvg" ');
}
const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
.p{width:1080px;height:1350px;position:relative;overflow:hidden}
.ln{display:block;white-space:nowrap;width:max-content}
.qr{display:block}.qr svg{display:block;width:100%;height:100%}
.credit{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:500 15px 'Inter';letter-spacing:.04em;opacity:.55}
`;
// fits .ln lines inside #t to width W. mode 'each' = every line full width, 'shared' = one size.
const FIT = (W, maxH, mode, cap, pre = '') => `
<script>
document.fonts.ready.then(()=>{
  const els=[...document.querySelectorAll('#t .ln')];
  let s=els.map(e=>{e.style.fontSize='100px';return 100*${W}/e.getBoundingClientRect().width;});
  s=s.map((x,i)=>Math.min(x,+els[i].dataset.cap||${cap}));
  if('${mode}'==='shared'){const m=Math.min(...s);s=s.map(()=>m);}
  els.forEach((e,i)=>e.style.fontSize=s[i]+'px');
  const t=document.getElementById('t');const h=t.getBoundingClientRect().height;
  if(h>${maxH}){const k=${maxH}/h;els.forEach((e,i)=>e.style.fontSize=(s[i]*k)+'px');}
  ${pre}
  document.querySelectorAll('[data-fit]').forEach(b=>{let z=+b.dataset.fit;b.style.fontSize=z+'px';while(b.scrollHeight>b.clientHeight+1&&z>13){z-=.5;b.style.fontSize=z+'px';}});
  document.body.dataset.ready='1';
});
</script>`;
const lines = (arr, f = (x) => x) => arr.map((l, i) => `<span class="ln">${f(l, i)}</span>`).join('');
const BELTS = [['#F4F4F2', null], ['#1E4FA8', null], ['#5B2C83', null], ['#6B4226', null], ['#151515', '#C8281E']];
const beltStrip = (h, gap, edge) => `<div class="belts">${BELTS.map(([c, t]) => `<i style="background:${c};height:${h}px;${edge ? `box-shadow:inset 0 0 0 1.5px ${edge}` : ''}">${t ? `<b style="background:${t}"></b>` : ''}</i>`).join('')}</div>`;

// detail lists shared by the detail-heavy styles
const fz = (n, big, mid, small) => (n <= 3 ? big : n <= 6 ? mid : small);
const schedRows = (e) => e.sched.map((r) => `<div class="row"><b>${r.when}</b><span>${r.what}</span></div>`).join('');
const extraList = (e, withSched) => {
  const xs = e.extra.length ? e.extra : (withSched ? [] : [e.note || 'Add details to fill this card.']);
  return xs.length ? `<div class="ex"${withSched ? '' : ' style="margin-top:0;padding-top:0;border-top:0"'}>${xs.map((x) => `<div>${x}</div>`).join('')}</div>` : '';
};
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4))); return .2126 * r + .7152 * g + .0722 * b; };

const STYLES = {
  // GIG: duotone photo, huge condensed headline
  async gig(e, dark) {
    const a = e.c.gig, ink = e.c.gigInk, cream = '#F4EEE2';
    const bg = dark ? ink : cream, fg = dark ? cream : ink;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk'}
.ph{position:absolute;inset:92px 0 380px 0;background:${dark ? a : cream}}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};filter:grayscale(1) contrast(1.25) brightness(1.05);mix-blend-mode:multiply}
.tint{position:absolute;inset:92px 0 380px 0;background:${dark ? ink : a};mix-blend-mode:lighten}
.fade{position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(to top,${bg} 0%,${bg} 42%,transparent 100%)}
.bar{position:absolute;left:0;right:0;top:0;height:92px;background:${a};color:${dark ? ink : '#fff'};display:flex;align-items:center;justify-content:space-between;padding:0 60px;font:700 30px 'Space Grotesk';letter-spacing:.1em;text-transform:uppercase}
#t{position:absolute;left:60px;bottom:262px;font-family:'Anton';text-transform:uppercase;line-height:.98;letter-spacing:.005em}
#t .ln{margin-top:6px}
.foot{position:absolute;left:60px;right:60px;bottom:64px;height:170px;border-top:4px solid ${a};padding-top:24px;display:flex;justify-content:space-between;align-items:flex-start}
.foot .big{font:400 66px/1 'Anton';text-transform:uppercase;color:${dark ? a : ink};letter-spacing:.01em}
.foot .sm{font:500 25px/1.35 'Space Grotesk';margin-top:12px}
.qr{width:128px;height:128px;background:${dark ? cream : '#fff'};padding:10px;margin-top:6px}
.credit{color:${fg}}
</style><div class="p">
<div class="ph"><img src="${e.photo}"></div><div class="tint"></div><div class="fade"></div>
<div class="bar"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="foot"><div><div class="big">${e.dowS} ${e.monS} ${e.day} &nbsp;/&nbsp; ${e.time}</div><div class="sm">${e.address}<br>${e.note}</div></div>
<div class="qr">${await qr(e.link, ink, dark ? cream : '#ffffff')}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(960, 500, 'each', 300)}`;
  },

  // EDITORIAL: serif, white space, framed photo
  async editorial(e, dark) {
    const a = dark ? e.c.edD : e.c.ed;
    const bg = dark ? '#15140F' : '#F5F1E8', fg = dark ? '#EFE8D8' : '#1A1814', sub = dark ? '#A9A293' : '#4A463E';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.top{position:absolute;left:84px;right:84px;top:72px;display:flex;justify-content:space-between;font:500 19px 'Inter';letter-spacing:.22em;text-transform:uppercase}
.img{position:absolute;left:84px;top:140px;width:912px;height:470px;overflow:hidden}
.img img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};filter:saturate(.75) contrast(1.03)}
#t{position:absolute;left:84px;top:650px;font-family:'Instrument Serif';line-height:.95;letter-spacing:-.02em}
#t .em{font-style:italic;color:${a}}
.rule{position:absolute;left:84px;right:84px;bottom:268px;border-top:1.5px solid ${fg}}
.info{position:absolute;left:84px;right:84px;bottom:86px;display:grid;grid-template-columns:1fr 1fr 120px;gap:40px;align-items:start}
.lab{font:500 15px 'Inter';letter-spacing:.22em;text-transform:uppercase;color:${a};margin-bottom:12px}
.val{font:400 38px/1.12 'Instrument Serif'}
.sub{font:400 20px/1.4 'Inter';margin-top:8px;color:${sub}}
.qr{width:120px;height:120px}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div class="img"><img src="${e.photo}"></div>
<div id="t">${lines(e.title, (l, i) => i === e.titleEm ? `<span class="em">${l}</span>` : l)}</div>
<div class="rule"></div>
<div class="info"><div><div class="lab">When</div><div class="val">${e.dow}, ${e.mon} ${e.day}</div><div class="sub">${e.time}. ${e.note}</div></div>
<div><div class="lab">Where</div><div class="val">${e.host}</div><div class="sub">${e.address}<br>${e.url}</div></div>
<div class="qr">${await qr(e.link, fg, bg)}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(912, 400, 'shared', 210)}`;
  },

  // NIGHT: one bright colour, outlined date
  async night(e, dark) {
    const a = e.c.night, hl = dark ? e.c.night : e.c.nightL;
    const bg = dark ? '#0A0A10' : '#F1F0EA', fg = dark ? '#F4F4F6' : '#0A0A10', sub = dark ? '#C9C9D2' : '#4A4A55';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk'}
.ring{position:absolute;border:3px solid ${hl};border-radius:50%;opacity:.9}
.r1{width:900px;height:900px;right:-330px;top:-250px}
.r2{width:640px;height:640px;right:-200px;top:-120px;opacity:.55}
.r3{width:380px;height:380px;right:-70px;top:10px;background:${dark ? a : hl};border:0;opacity:1}
.num{position:absolute;right:54px;top:92px;width:260px;text-align:center;font:400 190px/1 'Archivo Black';color:${dark ? '#0A0A10' : '#fff'};letter-spacing:-.04em}
.mon{position:absolute;right:54px;top:284px;width:260px;text-align:center;font:700 34px 'Space Grotesk';letter-spacing:.3em;text-transform:uppercase;color:${dark ? '#0A0A10' : '#fff'};padding-left:.3em}
.top{position:absolute;left:64px;top:68px;font:700 24px 'Space Grotesk';letter-spacing:.24em;text-transform:uppercase;color:${hl}}
.host{position:absolute;left:64px;top:108px;font:500 24px 'Space Grotesk';letter-spacing:.24em;text-transform:uppercase}
#t{position:absolute;left:64px;bottom:330px;font-family:'Archivo Black';text-transform:uppercase;line-height:.92;letter-spacing:-.03em}
#t .ln:last-child{color:${hl}}
.foot{position:absolute;left:64px;right:64px;bottom:76px;display:flex;justify-content:space-between;align-items:flex-end;border-top:2px solid ${dark ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.2)'};padding-top:30px}
.when{font:700 46px/1.1 'Space Grotesk';letter-spacing:-.01em}
.sm{font:400 25px/1.4 'Space Grotesk';margin-top:12px;color:${sub}}
.qr{width:128px;height:128px}
.credit{color:${fg}}
</style><div class="p">
<div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
<div class="num">${e.day}</div><div class="mon">${e.monS}</div>
<div class="top">${e.kicker}</div><div class="host">${e.host}</div>
<div id="t">${lines(e.title)}</div>
<div class="foot"><div><div class="when">${e.dow} ${e.time}</div><div class="sm">${e.address}<br>${e.note}</div></div>
<div class="qr">${await qr(e.link, dark ? a : fg, bg)}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(952, 470, 'shared', 230)}`;
  },

  // COMMUNITY: warm, rounded, friendly
  async community(e, dark) {
    const [a, b, c] = e.c.comm;
    const bg = dark ? '#2B211B' : '#FFF4E2', fg = dark ? '#FFF4E2' : '#2B2118';
    const card = dark ? '#1C1511' : '#ffffff', sub = dark ? '#CDBFAE' : '#5A4B3C';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.sh1{position:absolute;right:-120px;top:-120px;width:520px;height:520px;border-radius:50%;background:${b}}
.sh2{position:absolute;left:-130px;bottom:-110px;width:420px;height:420px;border-radius:50%;background:${c};opacity:.9}
.ph{position:absolute;right:72px;top:96px;width:470px;height:470px;border-radius:50%;overflow:hidden;border:12px solid ${bg}}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos}}
.tag{position:absolute;left:72px;top:96px;background:${a};color:#fff;font:700 24px 'DM Sans';letter-spacing:.06em;text-transform:uppercase;padding:14px 26px;border-radius:999px}
.host{position:absolute;left:72px;top:176px;font:700 30px 'DM Sans'}
#t{position:absolute;left:72px;top:610px;font-family:'Fredoka';font-weight:700;line-height:.98;letter-spacing:-.015em;color:${dark ? b : a}}
.card{position:absolute;left:72px;right:72px;bottom:76px;background:${card};border-radius:36px;padding:34px 38px;display:flex;justify-content:space-between;align-items:center}
.when{font:700 44px/1.1 'Fredoka'}
.sm{font:500 25px/1.4 'DM Sans';margin-top:10px;color:${sub}}
.qr{width:128px;height:128px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="sh1"></div><div class="sh2"></div>
<div class="ph"><img src="${e.photo}"></div>
<div class="tag">${e.kicker}</div><div class="host">${e.host}</div>
<div id="t">${lines(e.title)}</div>
<div class="card"><div><div class="when">${e.dowS}, ${e.monS} ${e.day} at ${e.time}</div><div class="sm">${e.address}<br>${e.note}</div></div>
<div class="qr">${await qr(e.link, fg, card)}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(936, 400, 'shared', 190)}`;
  },

  // CEREMONY: formal, centred, arched photo, belt rank strip
  async ceremony(e, dark) {
    const bg = dark ? '#0F0E0C' : '#F6F2E9', fg = dark ? '#F3ECDD' : '#16140F', gold = dark ? '#C9A24E' : '#9A7531', sub = dark ? '#A79F8D' : '#5A5446';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.f1{position:absolute;inset:40px;border:1.5px solid ${gold}}
.f2{position:absolute;inset:52px;border:1px solid ${gold};opacity:.45}
.host{position:absolute;left:0;right:0;top:92px;text-align:center;font:600 21px 'Inter';letter-spacing:.32em;text-transform:uppercase;padding-left:.32em}
.kick{position:absolute;left:0;right:0;top:130px;text-align:center;font:italic 400 30px 'Instrument Serif';color:${gold}}
.arch{position:absolute;left:290px;top:186px;width:500px;height:480px;border-radius:250px 250px 0 0;overflow:hidden;border:1.5px solid ${gold};padding:10px;}
.arch img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};filter:grayscale(1) contrast(1.08);border-radius:240px 240px 0 0;display:block}
#t{position:absolute;left:0;right:0;top:700px;text-align:center;font-family:'Instrument Serif';line-height:.92;letter-spacing:-.015em}
#t .ln{margin:0 auto}
#t .em{font-style:italic;color:${gold}}
.belts{position:absolute;left:190px;right:190px;bottom:296px;display:flex;gap:14px}
.belts i{flex:1;position:relative;border-radius:2px}
.belts b{position:absolute;right:10%;top:0;bottom:0;width:26%}
.row{position:absolute;left:96px;right:96px;bottom:96px;display:grid;grid-template-columns:1fr 1fr 118px;gap:36px;align-items:end;border-top:1px solid ${gold};padding-top:30px}
.lab{font:600 14px 'Inter';letter-spacing:.26em;text-transform:uppercase;color:${gold};margin-bottom:10px}
.val{font:400 36px/1.1 'Instrument Serif'}
.sub{font:400 19px/1.45 'Inter';color:${sub};margin-top:8px}
.qr{width:118px;height:118px}
.credit{bottom:12px;color:${fg}}
</style><div class="p"><div class="f1"></div><div class="f2"></div>
<div class="host">${e.host}</div><div class="kick">${e.kicker}</div>
<div class="arch"><img src="${e.photo}"></div>
<div id="t">${lines(e.title, (l, i) => i === e.titleEm ? `<span class="em">${l}</span>` : l)}</div>
${beltStrip(20, 14, dark ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.18)')}
<div class="row"><div><div class="lab">When</div><div class="val">${e.dow}, ${e.mon} ${e.day}</div><div class="sub">${e.time}. ${e.note}</div></div>
<div><div class="lab">Where</div><div class="val">${e.host}</div><div class="sub">${e.address}</div></div>
<div class="qr">${await qr(e.link, fg, bg)}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(820, 290, 'shared', 175)}`;
  },

  // ARENA: fight card energy, slanted photo, belt rank bar
  async arena(e, dark) {
    const a = e.c.arena;
    const bg = dark ? '#0B0B0B' : '#F2F0EB', fg = dark ? '#FFFFFF' : '#0B0B0B', sub = dark ? '#B9B9B9' : '#4A4A4A';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk'}
.ph{position:absolute;left:0;right:0;top:0;height:720px;clip-path:polygon(0 0,100% 0,100% 82%,0 100%);background:#000}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};filter:grayscale(1) contrast(1.35) brightness(.92)}
.host{position:absolute;left:56px;top:56px;background:${bg};color:${fg};font:700 21px 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;padding:12px 20px}
.date{position:absolute;right:0;top:470px;background:${a};color:#fff;padding:22px 60px 22px 70px;clip-path:polygon(28px 0,100% 0,100% 100%,0 100%);text-align:right}
.date .k{font:700 20px 'Space Grotesk';letter-spacing:.2em;text-transform:uppercase;opacity:.9}
.date .d{font:400 80px/1 'Anton';text-transform:uppercase;margin-top:6px}
#t{position:absolute;left:60px;top:740px;font-family:'Anton';text-transform:uppercase;line-height:.94;transform:skewX(-7deg);transform-origin:left bottom}
#t .ln:nth-child(2){color:${a}}
.belts{position:absolute;left:60px;right:60px;bottom:212px;display:flex;gap:0}
.belts i{flex:1;position:relative}
.belts b{position:absolute;right:12%;top:0;bottom:0;width:16%}
.foot{position:absolute;left:60px;right:60px;bottom:66px;display:flex;justify-content:space-between;align-items:flex-end}
.when{font:400 50px/1 'Anton';text-transform:uppercase}
.sm{font:500 24px/1.4 'Space Grotesk';color:${sub};margin-top:12px}
.qr{width:124px;height:124px}
.credit{color:${fg}}
</style><div class="p">
<div class="ph"><img src="${e.photo}"></div>
<div class="host">${e.host}</div>
<div class="date"><div class="k">${e.kicker}</div><div class="d">${e.dowS} ${e.monS} ${e.day}</div></div>
<div id="t">${lines(e.title)}</div>
${beltStrip(14, 0, dark ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.25)')}
<div class="foot"><div><div class="when">${e.time} &nbsp;/&nbsp; ${e.host}</div><div class="sm">${e.address}. ${e.note}</div></div>
<div class="qr">${await qr(e.link, fg, bg)}</div></div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(930, 375, 'shared', 280)}`;
  },
  // CARDS: everything in rounded tiles, bento layout
  async cards(e, dark) {
    const a = e.c.card;
    const bg = dark ? '#0E0E10' : '#ECE9E3', card = dark ? '#1C1C21' : '#FFFFFF', fg = dark ? '#F4F4F6' : '#141414', sub = dark ? '#9A9AA5' : '#6B6B6B';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans';padding:44px 44px 0}
.g{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:500px 410px 262px;gap:18px}
.c{background:${card};border-radius:34px;position:relative;overflow:hidden}
.head{grid-column:1/4;background:${a};color:#fff;padding:40px 46px}
.pill{display:inline-block;background:rgba(255,255,255,.2);font:700 21px 'DM Sans';letter-spacing:.1em;text-transform:uppercase;padding:12px 22px;border-radius:999px}
.host{position:absolute;right:46px;top:52px;font:600 24px 'DM Sans';opacity:.9}
#t{position:absolute;left:46px;bottom:34px;font-family:'DM Sans';font-weight:700;line-height:.92;letter-spacing:-.045em}
.ph{grid-column:1/3}.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.date{display:flex;flex-direction:column;justify-content:space-between;padding:36px 38px}
.mo{font:700 24px 'DM Sans';letter-spacing:.14em;text-transform:uppercase;color:${a}}
.day{font:700 190px/0.82 'DM Sans';letter-spacing:-.06em}
.dt{font:600 28px/1.25 'DM Sans'}.dt span{color:${sub};font-weight:500}
.loc{grid-column:1/3;padding:38px 42px;display:flex;flex-direction:column;justify-content:center}
.lab{font:700 17px 'DM Sans';letter-spacing:.16em;text-transform:uppercase;color:${a};margin-bottom:14px}
.lh{font:700 42px/1.1 'DM Sans';letter-spacing:-.02em}
.la{font:500 26px/1.4 'DM Sans';color:${sub};margin-top:8px}
.qrc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.qr{width:150px;height:150px}
.url{font:600 18px 'DM Sans';color:${sub}}
.credit{color:${fg};bottom:16px}
</style><div class="p"><div class="g">
<div class="c head"><span class="pill">${e.kicker}</span><span class="host">${e.host}</span><div id="t">${lines(e.title)}</div></div>
<div class="c ph"><img src="${e.photo}"></div>
<div class="c date"><div class="mo">${e.mon}</div><div class="day">${e.day}</div><div class="dt">${e.dow}<br><span>${e.time}</span></div></div>
<div class="c loc"><div class="lab">Where</div><div class="lh">${e.host}</div><div class="la">${e.address}<br>${e.note}</div></div>
<div class="c qrc"><div class="qr">${await qr(e.link, fg, card)}</div><div class="url">${e.url}</div></div>
</div><div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(900, 330, 'shared', 175)}`;
  },
  // ---------- Detail-heavy styles: schedule rows (e.sched) and extra lines (e.extra) fit their box automatically.
  // AGENDA: cards with a full schedule column
  async agenda(e, dark) {
    const a = e.c.card;
    const bg = dark ? '#0E0E10' : '#ECE9E3', card = dark ? '#1C1C21' : '#FFFFFF', fg = dark ? '#F4F4F6' : '#141414', sub = dark ? '#9A9AA5' : '#6B6B6B', line = dark ? '#2C2C33' : '#E7E3DC';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans';padding:44px 44px 0}
.g{display:grid;grid-template-columns:600px 1fr;grid-template-rows:340px 300px 250px 300px;gap:18px}
.c{background:${card};border-radius:34px;position:relative;overflow:hidden}
.head{grid-column:1/3;background:${a};color:#fff;padding:38px 46px}
.pill{display:inline-block;background:rgba(255,255,255,.2);font:700 20px 'DM Sans';letter-spacing:.1em;text-transform:uppercase;padding:11px 20px;border-radius:999px}
.host{position:absolute;right:46px;top:50px;font:600 24px 'DM Sans';opacity:.9}
#t{position:absolute;left:46px;bottom:32px;font-weight:700;line-height:.92;letter-spacing:-.045em}
.sch{grid-row:2/5;padding:38px 40px 34px}
.box{position:absolute;left:40px;right:40px;top:92px;bottom:34px;overflow:hidden}
.lab{font:700 17px 'DM Sans';letter-spacing:.16em;text-transform:uppercase;color:${a}}
.row{display:grid;grid-template-columns:5.6em 1fr;gap:.8em;padding:.62em 0;border-top:1.5px solid ${line};font-size:1em;line-height:1.22}
.row:first-child{border-top:0;padding-top:0}
.row b{font-weight:700;color:${a};white-space:nowrap}.row span{font-weight:600}
.ex{margin-top:1.1em;padding-top:1em;border-top:3px solid ${fg}}
.ex div{font-weight:500;color:${sub};line-height:1.3;padding:.22em 0 .22em 1.1em;position:relative}
.ex div:before{content:'';position:absolute;left:0;top:.72em;width:.42em;height:.42em;border-radius:50%;background:${a}}
.date{padding:36px 38px;display:flex;flex-direction:column;justify-content:space-between}
.day{font:700 118px/.85 'DM Sans';letter-spacing:-.05em}
.dt{font:600 27px/1.25 'DM Sans'}.dt span{color:${sub};font-weight:500}
.loc{padding:34px 38px;display:flex;flex-direction:column;justify-content:center}
.lh{font:700 34px/1.12 'DM Sans';letter-spacing:-.02em;margin-top:12px}
.la{font:500 23px/1.4 'DM Sans';color:${sub};margin-top:6px}
.qrc{display:flex;align-items:center;gap:26px;padding:0 38px}
.qr{width:140px;height:140px;flex:none}
.url{font:600 22px/1.35 'DM Sans';color:${sub};min-width:0}.url b{display:block;color:${fg};font-size:28px;margin-bottom:6px}
.credit{color:${fg};bottom:16px}
</style><div class="p"><div class="g">
<div class="c head"><span class="pill">${e.kicker}</span><span class="host">${e.host}</span><div id="t">${lines(e.title)}</div></div>
<div class="c sch"><div class="lab">${e.sched.length ? 'Schedule' : 'Details'}</div><div class="box" data-fit="${fz(e.sched.length + e.extra.length, 46, 40, 34)}">${schedRows(e)}${extraList(e, e.sched.length > 0)}</div></div>
<div class="c date"><div class="lab">${e.mon}</div><div class="day">${e.day}</div><div class="dt">${e.dow}<br><span>${e.time}</span></div></div>
<div class="c loc"><div class="lab">Where</div><div class="lh">${e.host}</div><div class="la">${e.address}</div></div>
<div class="c qrc">${e.link ? `<div class="qr">${await qr(e.link, fg, card)}</div><div class="url"><b>Scan for info</b>${e.url.length > 15 ? '' : e.url}</div>` : `<div class="url"><b>${e.note || e.host}</b>${e.address}</div>`}</div>
</div><div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(900, 200, 'shared', 150)}`;
  },

  // BENTO: tiles for every fact, photo tile, two-column details
  async bento(e, dark) {
    const a = e.c.card, ink = e.c.cardInk;
    const bg = dark ? '#0F1012' : '#F2EFEA', card = dark ? '#1B1D21' : '#FFFFFF', fg = dark ? '#F2F2F2' : '#151515', sub = dark ? '#9C9EA6' : '#6A6A6A', line = dark ? '#2B2E34' : '#ECE8E1';
    const tone = dark ? a : ink;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk';padding:44px 44px 0}
.g{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:440px 200px 554px;gap:16px}
.c{background:${card};border-radius:28px;position:relative;overflow:hidden;padding:30px 32px}
.head{grid-column:1/3;background:${tone};color:#fff}
.k{font:700 19px 'Space Grotesk';letter-spacing:.14em;text-transform:uppercase;opacity:.75}
.host{font:500 23px 'Space Grotesk';margin-top:10px;opacity:.9}
#t{position:absolute;left:32px;bottom:28px;font-weight:700;line-height:.9;letter-spacing:-.04em}
.ph{padding:0}.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.lab{font:700 15px 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;color:${dark ? a : tone};margin-bottom:10px}
.big{font:700 54px/1 'Space Grotesk';letter-spacing:-.03em}
.sm{font:500 21px/1.3 'Space Grotesk';color:${sub};margin-top:8px}
.tile{display:flex;flex-direction:column;justify-content:space-between}
.addr{font:600 26px/1.22 'Space Grotesk';letter-spacing:-.01em}
.det{grid-column:1/3;padding:30px 32px}
.box{position:absolute;left:32px;right:32px;top:76px;bottom:28px;overflow:hidden;display:grid;align-content:start;column-gap:1.6em;${e.sched.length + e.extra.length > 7 ? `grid-auto-flow:column;grid-template-columns:1fr 1fr;grid-template-rows:repeat(${Math.ceil((e.sched.length + e.extra.length) / 2)},auto)` : ''}}
.two .row{display:block}.two .row b{display:block;margin-bottom:.15em}
.row{break-inside:avoid;display:flex;gap:.7em;padding:.5em 0;border-bottom:1.5px solid ${line};line-height:1.2}
.row b{font-weight:700;color:${dark ? a : tone};min-width:4.4em;white-space:nowrap}.row span{font-weight:500}
.exi{break-inside:avoid;padding:.5em 0 .5em 1em;border-bottom:1.5px solid ${line};line-height:1.25;font-weight:500;position:relative}
.exi:before{content:'+';position:absolute;left:0;color:${dark ? a : tone};font-weight:700}
.qrc{background:${a};color:${lum(a) > .4 ? '#111' : '#fff'};display:flex;flex-direction:column;justify-content:space-between}
.qrc .lab{color:inherit;opacity:.8}
.qr{width:200px;height:200px;background:#fff;padding:14px;border-radius:16px}
.u{font:700 ${e.url.length > 18 ? Math.max(15, Math.round(24 * 18 / e.url.length)) : 24}px/1.25 'Space Grotesk';overflow-wrap:anywhere}
.credit{color:${fg};bottom:16px}
</style><div class="p"><div class="g">
<div class="c head"><div class="k">${e.kicker}</div><div class="host">${e.host}</div><div id="t">${lines(e.title)}</div></div>
<div class="c ph"><img src="${e.photo}"></div>
<div class="c tile"><div class="lab">Date</div><div><div class="big">${e.monS} ${e.day}</div><div class="sm">${e.dow}</div></div></div>
<div class="c tile"><div class="lab">Time</div><div><div class="big">${e.time || 'TBA'}</div><div class="sm">${e.note}</div></div></div>
<div class="c tile"><div class="lab">Where</div><div class="addr">${e.address || e.host}</div></div>
<div class="c det"><div class="lab">${e.sched.length ? 'The plan' : 'Details'}</div><div class="box${e.sched.length + e.extra.length > 7 ? ' two' : ''}" data-fit="${fz(e.sched.length + e.extra.length, 40, 34, 30)}">${e.sched.map((r) => `<div class="row"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}${e.extra.map((x) => `<div class="exi">${x}</div>`).join('')}${!e.sched.length && !e.extra.length ? `<div class="exi">${e.note || 'Add details to fill this card.'}</div>` : ''}</div></div>
<div class="c qrc"><div class="lab">${e.link ? 'Scan for info' : 'Hosted by'}</div>${e.link ? `<div class="qr">${await qr(e.link, '#111111', '#ffffff')}</div><div class="u">${e.url}</div>` : `<div class="u">${e.host}</div>`}</div>
</div><div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(560, 250, 'shared', 130)}`;
  },

  // PROGRAM: printed-program look, serif headline, ruled schedule and notes
  async program(e, dark) {
    const a = dark ? e.c.edD : e.c.ed;
    const bg = dark ? '#14130F' : '#F6F2E9', fg = dark ? '#EEE7D6' : '#191713', sub = dark ? '#A8A192' : '#57524A', line = dark ? '#3A372F' : '#D8D1C2';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter';padding:0 76px}
.top{display:flex;justify-content:space-between;align-items:flex-end;padding-top:66px;padding-bottom:16px;border-bottom:5px solid ${fg};font:600 19px 'Inter';letter-spacing:.2em;text-transform:uppercase}
#t{margin-top:34px;font-family:'Instrument Serif';line-height:.92;letter-spacing:-.02em}
#t .em{font-style:italic;color:${a}}
.meta{display:flex;gap:0;margin-top:30px;border-top:1.5px solid ${fg};border-bottom:1.5px solid ${fg}}
.meta div{flex:1;padding:18px 0 16px;font:500 23px/1.3 'Inter'}
.meta div+div{border-left:1.5px solid ${line};padding-left:22px}
.meta b{display:block;font:500 14px 'Inter';letter-spacing:.2em;text-transform:uppercase;color:${a};margin-bottom:6px}
.cols{position:absolute;left:76px;right:76px;top:var(--top);bottom:70px;display:grid;grid-template-columns:1fr 250px;gap:46px}
.lab{font:500 15px 'Inter';letter-spacing:.22em;text-transform:uppercase;color:${a};margin-bottom:14px}
.box{position:absolute;left:0;right:0;top:34px;bottom:0;overflow:hidden}
.L,.R{position:relative}
.row{display:grid;grid-template-columns:4.4em 1fr;gap:.9em;padding:.55em 0;border-bottom:1px solid ${line};line-height:1.25}
.row b{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:1.25em;line-height:1.05;color:${a};white-space:nowrap}
.row span{font-weight:500}
.ex div{padding:.5em 0;border-bottom:1px solid ${line};line-height:1.3;color:${sub}}
.ex.solo div{color:${fg};font-weight:500}
.qrw{position:absolute;left:0;bottom:0;width:250px}
.qr{width:170px;height:170px}
.url{font:500 17px 'Inter';color:${sub};margin-top:12px;word-break:break-all}
.credit{color:${fg}}
</style><div class="p" style="--top:${0}px">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title, (l, i) => i === e.titleEm ? `<span class="em">${l}</span>` : l)}</div>
<div class="meta"><div><b>When</b>${e.dow}, ${e.monS} ${e.day}${e.time ? `, ${e.time}` : ''}</div><div><b>Where</b>${e.address || e.host}</div></div>
<div class="cols" id="cols">
${e.sched.length ? `<div class="L"><div class="lab">Program</div><div class="box" data-fit="${fz(e.sched.length, 40, 36, 30)}">${e.sched.map((r) => `<div class="row"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}</div></div>
<div class="R"><div class="lab">Good to know</div><div class="box ex" data-fit="26" style="bottom:${e.link ? 250 : 0}px">${(e.extra.length ? e.extra : [e.note]).filter(Boolean).map((x) => `<div>${x}</div>`).join('')}</div>${e.link ? `<div class="qrw"><div class="qr">${await qr(e.link, fg, bg)}</div><div class="url">${e.url}</div></div>` : ''}</div>`
: `<div class="L"><div class="lab">Details</div><div class="box ex solo" data-fit="${fz(e.extra.length, 44, 38, 30)}">${(e.extra.length ? e.extra : [e.note || 'Add details to fill this column.']).map((x) => `<div>${x}</div>`).join('')}</div></div>
<div class="R">${e.link ? `<div class="qrw"><div class="qr">${await qr(e.link, fg, bg)}</div><div class="url">${e.url}</div></div>` : ''}</div>`}
</div>
<div class="credit">Made free at socialupgrades.com</div>
</div>${FIT(928, 330, 'shared', 200, `const m=document.querySelector('.meta').getBoundingClientRect();document.getElementById('cols').style.top=(m.bottom+40)+'px';`)}`;
  },

};


window.PosterStyles = { STYLES, fontCss, _h: { BASE, FIT, qr, lines, lum } };
})();
