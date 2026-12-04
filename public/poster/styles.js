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
const FIT = (W, maxH, mode, cap) => `
<script>
document.fonts.ready.then(()=>{
  const els=[...document.querySelectorAll('#t .ln')];
  let s=els.map(e=>{e.style.fontSize='100px';return 100*${W}/e.getBoundingClientRect().width;});
  s=s.map(x=>Math.min(x,${cap}));
  if('${mode}'==='shared'){const m=Math.min(...s);s=s.map(()=>m);}
  els.forEach((e,i)=>e.style.fontSize=s[i]+'px');
  const t=document.getElementById('t');const h=t.getBoundingClientRect().height;
  if(h>${maxH}){const k=${maxH}/h;els.forEach((e,i)=>e.style.fontSize=(s[i]*k)+'px');}
  document.body.dataset.ready='1';
});
</script>`;
const lines = (arr, f = (x) => x) => arr.map((l, i) => `<span class="ln">${f(l, i)}</span>`).join('');
const BELTS = [['#F4F4F2', null], ['#1E4FA8', null], ['#5B2C83', null], ['#6B4226', null], ['#151515', '#C8281E']];
const beltStrip = (h, gap, edge) => `<div class="belts">${BELTS.map(([c, t]) => `<i style="background:${c};height:${h}px;${edge ? `box-shadow:inset 0 0 0 1.5px ${edge}` : ''}">${t ? `<b style="background:${t}"></b>` : ''}</i>`).join('')}</div>`;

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
};


window.PosterStyles = { STYLES, fontCss };
})();
