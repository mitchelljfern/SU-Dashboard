// Poster styles, set two: 20 more styles plus the facts the detail picker needs (META).
// Loads after styles.js and adds to window.PosterStyles. Same rules: real fonts, one headline, light and dark on every style.
// Extra event fields used here: e.price, e.lineup [{name, role}], e.contact, e.sponsors [], e.hasPhoto.
(function () {
const P = window.PosterStyles;
const { BASE, FIT, qr, lines, lum } = P._h;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
// colours every style here works from: a accent, ink deep partner, aOn text on accent, aText accent readable on paper, aLight accent readable on ink
const col = (e) => {
  const a = e.c.gig, ink = e.c.gigInk, L = lum(a);
  return { a, ink, aOn: L > .4 ? '#141414' : '#FFFFFF', aText: L > .4 ? mix(a, '#000000', .42) : L > .2 ? mix(a, '#000000', .15) : a, aLight: L < .16 ? mix(a, '#FFFFFF', .42) : a };
};
const dot = (...p) => p.filter(Boolean).join(' &middot; ');
const CREDIT = '<div class="credit">Made free at socialupgrades.com</div>';
const qrBox = async (e, d, l) => (e.link ? `<div class="qr">${await qr(e.link, d, l)}</div>` : '');
const em = (e) => (l, i) => (i === e.titleEm ? `<span class="em">${l}</span>` : l);
const fz = (n, big, mid, small) => (n <= 3 ? big : n <= 6 ? mid : small);
const pz = (s, a, b, c) => (s.length <= 5 ? a : s.length <= 11 ? b : c);
const MAST = (W, cap) => `const m=document.getElementById('m');if(m){m.style.fontSize='100px';m.style.fontSize=Math.min(${cap},100*${W}/m.getBoundingClientRect().width)+'px';}`;

const S = {
  // PAPERBACK: three bands like a classic book cover
  async paperback(e, dark) {
    const c = col(e);
    const band = dark ? c.ink : c.a, on = dark ? '#F3EDE0' : c.aOn, mid = dark ? c.a : '#F6F1E6', midFg = dark ? c.aOn : '#191713';
    return `<style>${BASE}
.p{background:${band};color:${on};font-family:'Inter'}
.bp{position:absolute;left:0;right:0;top:0;height:400px;background:${band}}
.bp img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block;filter:grayscale(1) contrast(1.15);mix-blend-mode:multiply}
.bp:after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.3)}
.host,.date,.dow{${e.hasPhoto ? 'color:#fff' : ''}}
.host{position:absolute;left:76px;right:76px;top:64px;display:flex;justify-content:space-between;font:600 21px 'Inter';letter-spacing:.24em;text-transform:uppercase}
.date{position:absolute;left:72px;top:176px;font:400 170px/1 'Fraunces';letter-spacing:-.035em}
.date i{font-style:italic}
.dow{position:absolute;right:76px;top:236px;text-align:right;font:600 22px/1.7 'Inter';letter-spacing:.22em;text-transform:uppercase}
.mid{position:absolute;left:0;right:0;top:400px;height:540px;background:${mid};color:${midFg};display:flex;flex-direction:column;justify-content:center;padding:0 76px}
.mid:before,.mid:after{content:'';position:absolute;left:76px;right:76px;border-top:3px solid ${midFg}}
.mid:before{top:26px}.mid:after{bottom:26px}
.kick{font:italic 400 36px 'Fraunces';margin-bottom:16px}
#t{font-family:'Fraunces';font-weight:600;line-height:.98;letter-spacing:-.03em}
.bot{position:absolute;left:76px;right:76px;top:940px;bottom:50px;display:flex;justify-content:space-between;align-items:center;gap:40px}
.ad{font:400 46px/1.1 'Fraunces';letter-spacing:-.01em}
.sm{font:500 23px/1.5 'Inter';margin-top:14px;opacity:.88}
.qr{width:150px;height:150px;background:#fff;padding:12px;flex:none}
.credit{color:${on}}
</style><div class="p">
${e.hasPhoto ? `<div class="bp"><img src="${e.photo}"></div>` : ''}
<div class="host"><span>${e.host}</span><span>${e.price}</span></div>
<div class="date"><i>${e.monS}</i> ${e.day}</div>
<div class="dow">${e.dow}<br>${e.time}</div>
<div class="mid"><div class="kick">${e.kicker}</div><div id="t">${lines(e.title)}</div></div>
<div class="bot"><div><div class="ad">${e.host}</div><div class="sm">${e.address}<br>${dot(e.note, e.contact)}</div></div>${await qrBox(e, '#141414', '#ffffff')}</div>
${CREDIT}</div>${FIT(928, 330, 'shared', 170)}`;
  },

  // ECHO: the name repeated in outline, one row filled
  async echo(e, dark) {
    const c = col(e);
    const bg = dark ? '#0C0C0C' : c.a, fg = dark ? c.aLight : c.aOn, tx = dark ? '#F2F2F2' : c.aOn;
    return `<style>${BASE}
.p{background:${bg};color:${tx};font-family:'Space Grotesk'}
.top{position:absolute;left:60px;right:60px;top:58px;display:flex;justify-content:space-between;font:700 24px 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase}
#t{position:absolute;left:60px;bottom:292px;font-family:'Anton';text-transform:uppercase;line-height:1.04}
#t .ln{color:transparent;-webkit-text-stroke:2.5px ${fg};opacity:.55}
#t .ln.on{color:${fg};opacity:1;-webkit-text-stroke:0}
.foot{position:absolute;left:60px;right:60px;bottom:66px;height:196px;border-top:5px solid ${fg};padding-top:26px;display:flex;justify-content:space-between;align-items:flex-start}
.big{font:400 62px/1 'Anton';text-transform:uppercase;letter-spacing:.01em}
.sm{font:500 25px/1.35 'Space Grotesk';margin-top:14px}
.qr{width:136px;height:136px;background:#fff;padding:10px;flex:none}
.credit{color:${tx}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t"><span class="ln">${e.title.join(' ')}</span></div>
<div class="foot"><div><div class="big">${e.dowS} ${e.monS} ${e.day}${e.time ? ` &nbsp;/&nbsp; ${e.time}` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price)}</div></div>${await qrBox(e, '#111111', '#ffffff')}</div>
${CREDIT}</div>${FIT(960, 800, 'shared', 300, `const r=t.firstElementChild,n=Math.max(3,Math.min(10,Math.floor(840/r.getBoundingClientRect().height)));for(let i=1;i<n;i++)t.appendChild(r.cloneNode(true));t.children[Math.floor(n/2)].classList.add('on');`)}`;
  },

  // INVITE: formal, centred, lots of air
  async invite(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F7F3EA', fg = dark ? '#F1EADB' : '#1B1915', ac = dark ? c.aLight : c.aText, sub = dark ? '#B9B1A1' : '#57524A';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.f1{position:absolute;inset:44px;border:1.5px solid ${ac}}.f2{position:absolute;inset:58px;border:1px solid ${ac};opacity:.4}
.w{position:absolute;left:100px;right:100px;top:110px;bottom:${e.link ? 270 : 120}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.host{font:600 21px 'Inter';letter-spacing:.34em;text-transform:uppercase;padding-left:.34em}
.kick{font:italic 500 40px 'Cormorant Garamond';color:${ac};margin-top:26px}
#t{font-family:'Cormorant Garamond';font-weight:500;line-height:.98;letter-spacing:-.01em;margin-top:34px}
#t .ln{margin:0 auto}#t .em{font-style:italic;color:${ac}}
.orn{display:flex;align-items:center;gap:18px;margin:44px 0 40px}
.orn i{width:150px;border-top:1.5px solid ${ac}}.orn b{width:13px;height:13px;background:${ac};transform:rotate(45deg)}
.when{font:600 56px/1.05 'Cormorant Garamond'}
.time{font:600 22px 'Inter';letter-spacing:.3em;text-transform:uppercase;margin-top:20px;padding-left:.3em}
.ad{font:400 23px/1.5 'Inter';color:${sub};margin-top:22px}
.note{font:italic 500 32px 'Cormorant Garamond';color:${ac};margin-top:16px}
.qr{position:absolute;left:480px;bottom:122px;width:120px;height:120px}
.credit{bottom:70px;color:${fg}}
</style><div class="p"><div class="f1"></div><div class="f2"></div>
<div class="w"><div class="host">${e.host}</div><div class="kick">${e.kicker}</div>
<div id="t">${lines(e.title, em(e))}</div>
<div class="orn"><i></i><b></b><i></i></div>
<div class="when">${e.dow}, ${e.mon} ${e.day}</div>
<div class="time">${dot(e.time, e.price)}</div>
<div class="ad">${dot(e.address, e.contact)}</div>
${e.note ? `<div class="note">${e.note}</div>` : ''}</div>
${await qrBox(e, fg, bg)}
${CREDIT}</div>${FIT(800, 400, 'shared', 190)}`;
  },

  // RAYS: retro sunburst, rising sun date
  async rays(e, dark) {
    const c = col(e);
    const cream = '#FBF5E6';
    const r1 = dark ? c.ink : cream, r2 = dark ? mix(c.ink, c.a, .2) : mix(cream, c.a, .28);
    const tx = dark ? cream : c.ink, panel = dark ? '#0B0B0B' : c.ink;
    return `<style>${BASE}
.p{background:${r1};color:${tx};font-family:'DM Sans'}
.rays{position:absolute;left:-460px;top:-10px;width:2000px;height:2040px;background:repeating-conic-gradient(from 0deg at 50% 50%,${r1} 0 7.5deg,${r2} 7.5deg 15deg)}
.top{position:absolute;left:0;right:0;top:66px;text-align:center;font:700 23px 'DM Sans';letter-spacing:.24em;text-transform:uppercase;padding-left:.24em}
.tw{position:absolute;left:0;right:0;top:120px;height:600px;display:flex;align-items:center;justify-content:center}
#t{font-family:'Alfa Slab One';text-transform:uppercase;line-height:1.02;letter-spacing:.005em;text-align:center}
#t .ln{margin:0 auto}
.sun{position:absolute;left:300px;top:770px;width:480px;height:480px;border-radius:50%;background:${c.a};color:${c.aOn};text-align:center}
.sun .m{font:700 27px 'DM Sans';letter-spacing:.3em;text-transform:uppercase;padding-left:.3em;margin-top:38px}
.sun .d{font:400 138px/1 'Alfa Slab One';margin-top:2px}
.badge{position:absolute;left:748px;top:716px;width:176px;height:176px;border-radius:50%;background:${cream};color:${c.ink};border:5px solid ${c.ink};display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(10deg);font:400 ${pz(e.price, 46, 30, 23)}px/1.05 'Alfa Slab One';text-transform:uppercase;padding:14px}
.panel{position:absolute;left:0;right:0;top:1010px;bottom:0;background:${panel};color:${cream};padding:44px 64px 0;display:flex;justify-content:space-between;align-items:flex-start;gap:30px}
.when{font:400 46px/1.05 'Alfa Slab One';text-transform:uppercase}
.sm{font:500 25px/1.4 'DM Sans';margin-top:14px;opacity:.9}
.qr{width:136px;height:136px;background:${cream};padding:10px;flex:none}
.credit{color:${cream}}
</style><div class="p"><div class="rays"></div>
<div class="top">${dot(e.host, e.kicker)}</div>
<div class="tw"><div id="t">${lines(e.title)}</div></div>
<div class="sun"><div class="m">${e.mon}</div><div class="d">${e.day}</div></div>
${e.price ? `<div class="badge">${e.price}</div>` : ''}
<div class="panel"><div><div class="when">${dot(e.dow, e.time)}</div><div class="sm">${e.address}<br>${dot(e.note, e.contact)}</div></div>${await qrBox(e, '#141414', cream)}</div>
${CREDIT}</div>${FIT(900, 520, 'shared', 210)}`;
  },

  // BAUHAUS: geometric tiles, the date as a shape
  async bauhaus(e, dark) {
    const c = col(e);
    const bg = dark ? '#141414' : '#F3EEE3', fg = dark ? '#F3EEE3' : '#161616', A = dark ? c.aLight : c.a, C = mix(A, bg, .55), on = lum(A) > .4 ? '#141414' : '#fff', lab = dark ? c.aLight : c.aText, sub = dark ? '#B4AFA5' : '#55514A';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.g{position:absolute;left:76px;top:76px;display:grid;grid-template-columns:repeat(4,232px);grid-template-rows:232px 232px}
.g>div{position:relative;overflow:hidden}
.g i{position:absolute;display:block}
.num{background:${fg};color:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center}
.num b{font:800 132px/.9 'Syne';letter-spacing:-.04em}.num span{font:700 22px 'Syne';letter-spacing:.26em;text-transform:uppercase;margin-top:10px;padding-left:.26em}
.host{position:absolute;left:76px;right:76px;top:586px;font:700 21px 'DM Sans';letter-spacing:.22em;text-transform:uppercase;display:flex;justify-content:space-between}
#t{position:absolute;left:76px;top:636px;height:400px;display:flex;flex-direction:column;justify-content:center;font-family:'Bricolage Grotesque';font-weight:800;line-height:.92;letter-spacing:-.045em}
.info{position:absolute;left:76px;right:76px;bottom:84px;height:176px;border-top:4px solid ${fg};padding-top:26px;display:grid;grid-template-columns:1fr 1fr ${e.link ? '124px' : ''};gap:38px}
.lab{font:700 16px 'DM Sans';letter-spacing:.22em;text-transform:uppercase;color:${lab};margin-bottom:10px}
.val{font:800 36px/1.1 'Bricolage Grotesque';letter-spacing:-.02em}
.sub{font:500 21px/1.4 'DM Sans';color:${sub};margin-top:8px}
.qr{width:124px;height:124px}
.credit{color:${fg}}
</style><div class="p">
<div class="g">
<div style="background:${A}"><i style="inset:0;border-radius:50%;background:${fg};overflow:hidden">${e.hasPhoto ? `<img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block">` : ''}</i></div>
<div><i style="inset:0;border-radius:100% 0 0 0;background:${A}"></i></div>
<div class="num"><b>${e.day}</b><span>${e.monS}</span></div>
<div style="background:${C}"><i style="inset:0;background:repeating-linear-gradient(90deg,${fg} 0 29px,transparent 29px 58px)"></i></div>
<div><i style="inset:0;border-radius:0 0 100% 0;background:${fg}"></i></div>
<div style="background:${C}"><i style="left:0;right:0;bottom:0;height:116px;border-radius:116px 116px 0 0;background:${A}"></i></div>
<div><i style="left:0;right:0;top:0;height:116px;border-radius:116px 116px 0 0;background:${A}"></i><i style="left:0;right:0;bottom:0;height:116px;border-radius:0 0 116px 116px;background:${fg}"></i></div>
<div style="background:${A}"><i style="inset:0;border-radius:0 100% 0 0;background:${fg}"></i></div>
</div>
<div class="host"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="info"><div><div class="lab">When</div><div class="val">${e.dowS}, ${e.monS} ${e.day}</div><div class="sub">${dot(e.time, e.price)}</div></div>
<div><div class="lab">Where</div><div class="val">${e.host}</div><div class="sub">${e.address}${e.note ? `<br>${e.note}` : ''}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(928, 390, 'shared', 200)}`;
  },

  // DEAL: the price or offer is the hero
  async deal(e, dark) {
    const c = col(e);
    const bg = dark ? '#0D0D0D' : c.a, fg = dark ? '#F4F4F2' : c.aOn, hero = dark ? c.aLight : c.aOn, panel = dark ? c.a : c.ink, pfg = dark ? c.aOn : '#F6F1E7';
    const w = (e.price || 'Free').split(/\s+/), pl = w.length > 1 ? [w[0], w.slice(1).join(' ')] : w;
    const xs = e.extra.slice(0, 3);
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.top{position:absolute;left:60px;right:60px;top:58px;display:flex;justify-content:space-between;font:700 24px 'Archivo';letter-spacing:.16em;text-transform:uppercase}
#t{position:absolute;left:60px;bottom:650px;font-family:'Archivo Black';text-transform:uppercase;line-height:.86;letter-spacing:-.045em;color:${hero}}
#t .ln+.ln{margin-top:14px}
.name{position:absolute;left:60px;right:60px;top:724px;height:172px;overflow:hidden;font-family:'Archivo';font-weight:900;text-transform:uppercase;line-height:1;letter-spacing:-.02em;display:flex;align-items:center}
.panel{position:absolute;left:0;right:0;bottom:0;height:420px;background:${panel};color:${pfg};padding:44px 60px 0;display:flex;justify-content:space-between;gap:34px}
.when{font:400 46px/1.05 'Archivo Black';text-transform:uppercase;letter-spacing:-.02em}
.ad{font:500 26px/1.4 'Archivo';margin-top:14px}
.xs{margin-top:16px;font:500 23px/1.35 'Archivo';opacity:.92}
.xs div{padding-left:1.1em;position:relative}.xs div:before{content:'+';position:absolute;left:0;font-weight:900}
.qr{width:150px;height:150px;background:#fff;padding:11px;flex:none}
.credit{color:${pfg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(pl)}</div>
<div class="name" data-fit="78"><div>${e.title.join(' ')}</div></div>
<div class="panel"><div><div class="when">${dot(`${e.dowS}, ${e.monS} ${e.day}`, e.time)}</div><div class="ad">${dot(e.address, e.contact)}</div>
<div class="xs">${(xs.length ? xs : [e.note].filter(Boolean)).map((x) => `<div>${x}</div>`).join('')}</div></div>${await qrBox(e, '#111111', '#ffffff')}</div>
${CREDIT}</div>${FIT(960, 540, 'each', 470)}`;
  },

  // MENU: centred serif with dotted leaders
  async menu(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#FAF6EC', fg = dark ? '#F2EBDD' : '#1E1B16', ac = dark ? c.aLight : c.aText, sub = dark ? '#B8B0A0' : '#5A554C';
    const rows = [...e.sched.map((r) => [r.what, r.when]), ...e.lineup.map((r) => [r.name, r.role])];
    const n = rows.length + e.extra.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.f1{position:absolute;inset:40px;border:2px solid ${fg}}.f2{position:absolute;inset:52px;border:1px solid ${fg};opacity:.5}
.head{position:absolute;left:110px;right:110px;top:104px;text-align:center}
.host{font:600 20px 'Inter';letter-spacing:.32em;text-transform:uppercase;padding-left:.32em}
#t{font-family:'DM Serif Display';line-height:1;letter-spacing:-.01em;margin:26px auto 0}
#t .ln{margin:0 auto}#t .em{font-style:italic;color:${ac}}
.kick{font:italic 400 34px 'DM Serif Display';color:${ac};margin-top:18px}
.orn{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:26px}
.orn i{width:120px;border-top:1.5px solid ${fg}}.orn b{width:11px;height:11px;background:${ac};transform:rotate(45deg)}
.box{position:absolute;left:124px;right:124px;bottom:300px;overflow:hidden;display:flex;flex-direction:column}
.in{margin:auto 0;width:100%}
.r{display:flex;align-items:baseline;padding:.34em 0;font-family:'DM Serif Display';line-height:1.15}
.r u{flex:1;border-bottom:.09em dotted ${fg};opacity:.45;margin:0 .45em;transform:translateY(-.22em);min-width:1em;text-decoration:none}
.r b{font:600 .6em 'Inter';letter-spacing:.08em;text-transform:uppercase;color:${ac};white-space:nowrap}
.x{text-align:center;font:italic 400 .78em/1.3 'DM Serif Display';color:${sub};padding:.3em 0}
.x:first-of-type{margin-top:.7em}
.foot{position:absolute;left:110px;right:110px;bottom:92px;height:176px;border-top:2px solid ${fg};padding-top:26px;display:flex;justify-content:space-between;align-items:flex-start;gap:30px}
.when{font:400 42px/1.1 'DM Serif Display'}
.sm{font:400 22px/1.5 'Inter';color:${sub};margin-top:10px}
.qr{width:120px;height:120px;flex:none}
.credit{bottom:60px;color:${fg}}
</style><div class="p"><div class="f1"></div><div class="f2"></div>
<div class="head" id="head"><div class="host">${e.host}</div><div id="t">${lines(e.title, em(e))}</div><div class="kick">${e.kicker}</div><div class="orn"><i></i><b></b><i></i></div></div>
<div class="box" id="box" data-fit="${fz(n, 58, 52, 46)}"><div class="in">${rows.map(([a, b]) => `<div class="r"><span>${a}</span><u></u><b>${b}</b></div>`).join('')}${(n ? e.extra : [e.note || 'Add a schedule or notes to fill this list.']).map((x) => `<div class="x">${x}</div>`).join('')}</div></div>
<div class="foot"><div><div class="when">${dot(`${e.dow}, ${e.mon} ${e.day}`, e.time)}</div><div class="sm">${dot(e.address, e.price)}<br>${dot(n ? e.note : '', e.contact, e.sponsors.length ? `Sponsors: ${e.sponsors.join(', ')}` : '')}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(820, 230, 'shared', 140, `document.getElementById('box').style.top=(document.getElementById('head').getBoundingClientRect().bottom+30)+'px';`)}`;
  },

  // COVER: magazine cover, your business as the masthead
  async cover(e, dark) {
    const c = col(e);
    const bg = dark ? '#101010' : '#F6F2EA', fg = dark ? '#F4F1EA' : '#141414', ac = dark ? c.aLight : c.aText, sub = dark ? '#ABA79E' : '#56524B';
    const side = e.extra.length ? e.extra.slice(0, 4) : [e.note].filter(Boolean);
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.ph{position:absolute;left:0;right:0;top:0;height:800px;background:#222}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.sc{position:absolute;left:0;right:0;top:0;height:380px;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,0))}
.strip{position:absolute;left:60px;right:60px;top:40px;display:flex;justify-content:space-between;font:700 20px 'DM Sans';letter-spacing:.2em;text-transform:uppercase;color:#fff}
#m{position:absolute;left:60px;top:74px;font-family:'Bebas Neue';line-height:.95;color:#fff;white-space:nowrap;letter-spacing:.01em}
.burst{position:absolute;right:56px;top:598px;width:172px;height:172px;border-radius:50%;background:${c.a};color:${c.aOn};display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(8deg);font:400 ${pz(e.price, 60, 38, 28)}px/1 'Bebas Neue';letter-spacing:.02em;padding:16px;text-transform:uppercase}
#t{position:absolute;left:60px;top:838px;font-family:'Playfair Display';font-weight:900;line-height:.98;letter-spacing:-.02em}
#t .em{color:${ac}}
.side{position:absolute;right:60px;top:846px;width:306px;height:262px;overflow:hidden}
.side div{border-top:3px solid ${ac};padding:.5em 0 .62em;font-weight:700;line-height:1.2}
.foot{position:absolute;left:60px;right:60px;bottom:62px;height:150px;border-top:2px solid ${fg};padding-top:22px;display:flex;justify-content:space-between;align-items:flex-start;gap:30px}
.when{font:700 38px/1.1 'DM Sans';letter-spacing:-.02em}
.sm{font:500 23px/1.4 'DM Sans';color:${sub};margin-top:8px}
.qr{width:118px;height:118px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="ph"><img src="${e.photo}"></div><div class="sc"></div>
<div class="strip"><span>${e.kicker}</span><span>${e.dowS} ${e.monS} ${e.day}</span></div>
<span id="m">${e.host}</span>
${e.price ? `<div class="burst">${e.price}</div>` : ''}
<div id="t">${lines(e.title, em(e))}</div>
${side.length ? `<div class="side" data-fit="27">${side.map((x) => `<div>${x}</div>`).join('')}</div>` : ''}
<div class="foot"><div><div class="when">${dot(`${e.dow}, ${e.mon} ${e.day}`, e.time)}</div><div class="sm">${dot(e.address, e.contact)}${e.extra.length && e.note ? `<br>${e.note}` : ''}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(side.length ? 610 : 960, 250, 'shared', 132, MAST(960, 250))}`;
  },

  // SPLIT: colour column with a giant date, full-height photo
  async split(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : c.a, fg = dark ? '#F3EFE6' : c.aOn, hl = dark ? c.aLight : c.aOn;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Bricolage Grotesque'}
.ph{position:absolute;left:430px;right:0;top:0;bottom:0;background:#222}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.sc{position:absolute;left:430px;right:0;bottom:0;height:820px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.84))}
.host{position:absolute;left:54px;top:64px;width:330px;font:800 26px/1.2 'Bricolage Grotesque';letter-spacing:.1em;text-transform:uppercase}
.kick{font:600 21px 'Bricolage Grotesque';letter-spacing:.1em;margin-top:10px;opacity:.85}
.mon{position:absolute;left:54px;top:300px;font:800 44px 'Bricolage Grotesque';letter-spacing:.22em;text-transform:uppercase}
.day{position:absolute;left:44px;top:340px;font:800 330px/1 'Bricolage Grotesque';letter-spacing:-.07em;color:${hl}}
.dow{position:absolute;left:54px;top:690px;font:600 42px/1.25 'Bricolage Grotesque';letter-spacing:-.01em}
.ad{position:absolute;left:54px;width:330px;bottom:${e.link ? 232 : 76}px;font:400 24px/1.42 'Bricolage Grotesque'}
.qr{position:absolute;left:54px;bottom:76px;width:132px;height:132px;background:#fff;padding:10px}
.pill{position:absolute;right:50px;top:56px;background:#fff;color:#111;font:800 27px 'Bricolage Grotesque';padding:13px 26px;border-radius:999px;text-transform:uppercase;letter-spacing:.04em}
#t{position:absolute;left:480px;bottom:92px;font-weight:800;line-height:.94;letter-spacing:-.04em;color:#fff}
.credit{left:430px;color:#fff}
</style><div class="p">
<div class="ph"><img src="${e.photo}"></div><div class="sc"></div>
<div class="host">${e.host}<div class="kick">${e.kicker}</div></div>
<div class="mon">${e.monS}</div><div class="day">${e.day}</div>
<div class="dow">${e.dow}<br>${e.time}</div>
<div class="ad">${e.address}${e.note ? `<br>${e.note}` : ''}${e.contact ? `<br>${e.contact}` : ''}</div>
${await qrBox(e, '#111111', '#ffffff')}
${e.price ? `<div class="pill">${e.price}</div>` : ''}
<div id="t">${lines(e.title)}</div>
${CREDIT}</div>${FIT(546, 520, 'shared', 150)}`;
  },

  // STUDIO: soft serif, tall capsule photo
  async studio(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F5EFE6', fg = dark ? '#F2ECE0' : '#23201B', ac = dark ? c.aLight : c.aText, circ = dark ? mix(c.ink, c.a, .4) : mix('#F5EFE6', c.a, .34), line = dark ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.25)', sub = dark ? '#B9B2A4' : '#5A554C';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.circ{position:absolute;width:660px;height:660px;border-radius:50%;right:-130px;top:290px;background:${circ}}
.cap{position:absolute;right:88px;top:96px;width:424px;height:790px;border-radius:212px;overflow:hidden;background:#222}
.cap img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.L{position:absolute;left:80px;top:104px;width:440px;bottom:${e.note || e.contact ? 372 : 340}px;display:flex;flex-direction:column}
.host{font:600 20px/1.5 'Inter';letter-spacing:.26em;text-transform:uppercase}
.kick{font:italic 400 36px 'Fraunces';color:${ac};margin-top:16px}
#t{font-family:'Fraunces';font-weight:400;line-height:1;letter-spacing:-.035em;margin:auto 0}
#t .em{font-style:italic;color:${ac}}
.rows{position:absolute;left:80px;width:520px;bottom:84px}
.rows div{border-top:1.5px solid ${line};padding:17px 0;font:400 40px/1.1 'Fraunces';letter-spacing:-.015em}
.rows .sm{font:400 22px/1.45 'Inter';letter-spacing:0;color:${sub}}
.qw{position:absolute;right:88px;width:424px;bottom:96px;display:flex;flex-direction:column;align-items:center;gap:14px}
.qr{width:140px;height:140px}
.url{font:500 19px 'Inter';color:${sub}}
.credit{color:${fg}}
</style><div class="p"><div class="circ"></div>
<div class="cap"><img src="${e.photo}"></div>
<div class="L"><div class="host">${e.host}</div><div class="kick">${e.kicker}</div><div id="t">${lines(e.title, em(e))}</div></div>
<div class="rows"><div>${e.dow}, ${e.mon} ${e.day}</div><div>${dot(e.time, e.price)}</div><div class="sm">${e.address}${e.note || e.contact ? `<br>${dot(e.note, e.contact)}` : ''}</div></div>
${e.link ? `<div class="qw">${await qrBox(e, fg, bg)}<div class="url">${e.url}</div></div>` : ''}
${CREDIT}</div>${FIT(440, 520, 'shared', 150)}`;
  },

  // BROADSIDE: letterpress show bill, every line set to full width
  async broadside(e, dark) {
    const c = col(e);
    const bg = dark ? '#121110' : '#F4EEDF', fg = dark ? '#EFE7D4' : '#17140F', ac = dark ? c.aLight : c.aText;
    const L = (txt, cls, cap) => (txt ? `<span class="ln ${cls}" data-cap="${cap}">${txt}</span>` : '');
    const names = e.lineup.slice(0, 4);
    return `<style>${BASE}
.p{background:${bg};color:${fg}}
.f1{position:absolute;inset:34px;border:6px solid ${fg}}.f2{position:absolute;inset:48px;border:1.5px solid ${fg}}
.w{position:absolute;inset:78px 84px 84px;display:flex;align-items:center;justify-content:center}
#t{display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center}
#t .ln{margin:0 auto;line-height:1.02}
.h{font-family:'Archivo';font-weight:700;letter-spacing:.3em;text-transform:uppercase;padding-left:.3em}
.k{font-family:'Playfair Display';font-style:italic;color:${ac}}
.tt{font-family:'Anton';text-transform:uppercase;line-height:1 !important}
.tt.alt{color:${ac}}
.d{font-family:'Alfa Slab One';text-transform:uppercase}
.tm{font-family:'Anton';text-transform:uppercase;color:${ac};letter-spacing:.02em}
.n{font-family:'Playfair Display';font-weight:900}
.wi{font-family:'Playfair Display';font-style:italic}
.a{font-family:'Archivo';font-weight:700;text-transform:uppercase;letter-spacing:.1em}
.rl{width:912px;border-top:5px solid ${fg};margin:14px 0 12px;flex:none}
.rl.dbl{border-bottom:1.5px solid ${fg};height:9px}
.qr{width:104px;height:104px;margin-top:14px;flex:none}
.credit{bottom:54px;color:${fg}}
</style><div class="p"><div class="f1"></div><div class="f2"></div>
<div class="w"><div id="t">
${L(e.host, 'h', 30)}<div class="rl"></div>
${L(e.kicker, 'k', 58)}
${e.title.map((l, i) => L(l, 'tt' + (i % 2 ? ' alt' : ''), 340)).join('')}
<div class="rl dbl"></div>
${L(`${e.dow} ${e.mon} ${e.day}`, 'd', 110)}
${L(dot(e.time, e.price), 'tm', 120)}
${names.length ? `<div class="rl"></div>${L('with', 'wi', 34)}${names.map((r) => L(r.name, 'n', 74)).join('')}` : ''}
<div class="rl"></div>
${L(e.address, 'a', 31)}
${L(dot(e.note, e.contact), 'k', 36)}
${await qrBox(e, fg, bg)}
</div></div>
${CREDIT}</div>${FIT(912, 1130, 'each', 340, `if(t.getBoundingClientRect().height<1150)t.style.height='1150px';`)}`;
  },

  // TICKET: the whole poster is an oversized admit-one ticket
  async ticket(e, dark) {
    const c = col(e);
    const page = dark ? '#0E0E0E' : c.a, card = dark ? '#1C1C1F' : '#FBF8F1', fg = dark ? '#F2F0EA' : '#151515', ac = dark ? c.aLight : c.aText, sub = dark ? '#A5A39C' : '#5C5952', line = dark ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.2)';
    const cells = [['Date', `${e.dowS}, ${e.monS} ${e.day}`], e.time && ['Time', e.time], e.price && ['Admission', e.price]].filter(Boolean);
    const ph = e.hasPhoto;
    return `<style>${BASE}
.p{background:${page};color:${fg};font-family:'Bricolage Grotesque'}
.tk{position:absolute;left:80px;right:80px;top:70px;bottom:90px;background:${card};border-radius:36px}
.ph{position:absolute;left:0;right:0;top:0;height:330px;border-radius:36px 36px 0 0;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.tc{position:absolute;left:54px;right:54px;top:${ph ? 372 : 60}px}
.rw{display:flex;justify-content:space-between;align-items:center;gap:20px}
.pill{background:${c.a};color:${c.aOn};font:800 20px 'Bricolage Grotesque';letter-spacing:.12em;text-transform:uppercase;padding:11px 20px;border-radius:999px}
.host{font:600 23px 'Bricolage Grotesque';color:${sub}}
#t{font-weight:800;line-height:.94;letter-spacing:-.045em;margin-top:${ph ? 26 : 60}px}
.cells{position:absolute;left:54px;right:54px;top:676px;height:150px;display:flex;border-top:2px solid ${fg}}
.cells div{flex:1;padding:22px 0 0 24px;border-left:2px solid ${line}}
.cells div:first-child{border-left:0;padding-left:0}
.lab{font:600 15px 'Space Mono';letter-spacing:.14em;text-transform:uppercase;color:${ac};margin-bottom:10px}
.val{font:800 ${cells.some((x) => x[1].length > 13) ? 31 : 40}px/1.05 'Bricolage Grotesque';letter-spacing:-.03em}
.perf{position:absolute;left:44px;right:44px;top:858px;border-top:4px dashed ${line}}
.n1,.n2{position:absolute;top:828px;width:64px;height:64px;border-radius:50%;background:${page}}
.n1{left:-32px}.n2{right:-32px}
.stub{position:absolute;left:54px;right:54px;top:900px;bottom:44px;display:flex;align-items:center;gap:34px}
.qr{width:190px;height:190px;background:#fff;padding:14px;border-radius:14px;flex:none}
.st{flex:1}.st b{display:block;font:800 42px/1.1 'Bricolage Grotesque';letter-spacing:-.03em}
.st span{display:block;font:400 26px/1.4 'Bricolage Grotesque';color:${sub};margin-top:10px}
.bars{width:92px;height:210px;flex:none;background:repeating-linear-gradient(0deg,${fg} 0 3px,transparent 3px 8px,${fg} 8px 14px,transparent 14px 17px,${fg} 17px 19px,transparent 19px 26px)}
.credit{color:${dark ? '#F2F0EA' : c.aOn}}
</style><div class="p"><div class="tk">
${ph ? `<div class="ph"><img src="${e.photo}"></div>` : ''}
<div class="tc"><div class="rw"><span class="pill">${e.kicker}</span><span class="host">${e.host}</span></div><div id="t">${lines(e.title)}</div></div>
<div class="cells">${cells.map(([a, b]) => `<div><div class="lab">${a}</div><div class="val">${b}</div></div>`).join('')}</div>
<div class="perf"></div><div class="n1"></div><div class="n2"></div>
<div class="stub">${await qrBox(e, '#111111', '#ffffff')}<div class="st"><b>${e.host}</b><span>${e.address}${e.note ? `<br>${e.note}` : ''}${e.contact ? `<br>${e.contact}` : ''}</span></div><div class="bars"></div></div>
</div>${CREDIT}</div>${FIT(812, ph ? 210 : 440, 'shared', ph ? 120 : 190)}`;
  },

  // DECO: gala night, fan of fine lines
  async deco(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F4EFE3', fg = dark ? '#F1EADA' : '#1A1A1A', g = dark ? c.aLight : c.aText, sub = dark ? '#B7AF9F' : '#58534A';
    const cx = 540, cy = 452, R = 330;
    let fan = '';
    for (let i = 0; i <= 24; i++) { const t = Math.PI * i / 24; fan += `<line x1="${(cx - 96 * Math.cos(t)).toFixed(1)}" y1="${(cy - 96 * Math.sin(t)).toFixed(1)}" x2="${(cx - R * Math.cos(t)).toFixed(1)}" y2="${(cy - R * Math.sin(t)).toFixed(1)}"/>`; }
    const arc = (r) => `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}"/>`;
    const names = e.lineup.slice(0, 3);
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Marcellus'}
.f1{position:absolute;inset:40px;border:2px solid ${g}}.f2{position:absolute;inset:54px;border:1px solid ${g};opacity:.55}
.host{position:absolute;left:0;right:0;top:84px;text-align:center;font:400 21px 'Marcellus';letter-spacing:.42em;text-transform:uppercase;padding-left:.42em}
svg.fan{position:absolute;left:0;top:0}
svg.fan *{stroke:${g};stroke-width:2;fill:none}
.core{position:absolute;left:444px;top:356px;width:192px;height:96px;border-radius:96px 96px 0 0;background:${g};color:${bg};text-align:center;font:400 62px/118px 'Marcellus'}
.dl{position:absolute;left:0;right:0;top:486px;text-align:center;font:400 26px 'Marcellus';letter-spacing:.3em;text-transform:uppercase;padding-left:.3em}
.w{position:absolute;left:110px;right:110px;top:556px;bottom:${e.link ? 270 : 220}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.kick{font:italic 500 40px 'Cormorant Garamond';color:${g}}
#t{font-family:'Poiret One';text-transform:uppercase;letter-spacing:.07em;line-height:1.08;margin-top:14px}
#t .ln{margin:0 auto;padding-left:.07em}
.nm{margin-top:26px;font:400 31px/1.4 'Marcellus';letter-spacing:.04em}
.nm i{display:inline-block;width:9px;height:9px;background:${g};transform:rotate(45deg);margin:0 18px 6px}
.bot{position:absolute;left:96px;right:96px;bottom:96px;display:grid;grid-template-columns:1fr ${e.link ? '116px' : '14px'} 1fr;gap:34px;align-items:center}
.bot .l{text-align:right}.bot b{display:block;font:400 32px/1.2 'Marcellus';letter-spacing:.03em}
.bot span{display:block;font:400 22px/1.45 'Inter';color:${sub};margin-top:6px}
.qr{width:116px;height:116px}
.dia{width:14px;height:14px;background:${g};transform:rotate(45deg)}
.credit{bottom:62px;color:${fg}}
</style><div class="p"><div class="f1"></div><div class="f2"></div>
<div class="host">${e.host}</div>
<svg class="fan" width="1080" height="470">${fan}${arc(R)}${arc(R - 14)}${arc(96)}<line x1="150" y1="${cy}" x2="930" y2="${cy}"/></svg>
<div class="core">${e.day}</div>
<div class="dl">${dot(e.dow, `${e.mon} ${e.day}`, e.time)}</div>
<div class="w"><div class="kick">${e.kicker}</div><div id="t">${lines(e.title)}</div>
${names.length ? `<div class="nm">${names.map((r) => r.name).join('<i></i>')}</div>` : ''}</div>
<div class="bot"><div class="l"><b>${e.host}</b><span>${e.address}</span></div>${e.link ? await qrBox(e, fg, bg) : '<div class="dia"></div>'}<div><b>${e.price || e.note || e.time}</b><span>${dot(e.price ? e.note : '', e.contact)}</span></div></div>
${CREDIT}</div>${FIT(800, names.length ? 250 : 330, 'shared', 150)}`;
  },

  // LINEUP: festival bill, names in tiers
  async lineup(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F6EFE0', fg = dark ? '#F6EFE0' : c.ink, ac = dark ? c.aLight : c.aText;
    const n = e.lineup, t1 = n.slice(0, n.length > 4 ? 2 : 1), t2 = n.slice(t1.length, t1.length + 4), t3 = n.slice(t1.length + 4);
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Bricolage Grotesque'}
.sun{position:absolute;right:-150px;top:-150px;width:540px;height:540px;border-radius:50%;background:${c.a};box-shadow:0 0 0 44px ${mix(c.a, bg, .45)},0 0 0 88px ${mix(c.a, bg, .72)}}
.sun{overflow:hidden}.sun img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block;filter:grayscale(1) contrast(1.15);mix-blend-mode:multiply}
.sun:after{content:'';position:absolute;inset:0;border-radius:50%;background:rgba(0,0,0,${e.hasPhoto ? .28 : 0})}
.dt{position:absolute;right:52px;top:58px;width:250px;text-align:center;color:${e.hasPhoto ? '#fff' : c.aOn}}
.dt b{display:block;font:800 124px/1 'Unbounded';letter-spacing:-.05em}
.dt span{display:block;font:500 28px 'Unbounded';letter-spacing:.24em;text-transform:uppercase;padding-left:.24em}
.host{position:absolute;left:64px;top:66px;width:520px;font:800 25px/1.3 'Bricolage Grotesque';letter-spacing:.14em;text-transform:uppercase}
.host span{display:block;font-weight:600;opacity:.75}
.hd{position:absolute;left:64px;right:64px;top:400px}
#t{font-family:'Unbounded';font-weight:800;text-transform:uppercase;line-height:1.02;letter-spacing:-.03em}
.bar{display:inline-block;margin-top:26px;background:${fg};color:${bg};font:800 25px 'Bricolage Grotesque';letter-spacing:.12em;text-transform:uppercase;padding:13px 22px}
.box{position:absolute;left:64px;right:64px;bottom:240px;overflow:hidden;text-align:center;display:flex;flex-direction:column}
.in{margin:auto 0;width:100%}
.a1{font:800 1.5em/1.08 'Unbounded';text-transform:uppercase;letter-spacing:-.03em;color:${ac};margin-bottom:.12em}
.a1 small{display:block;font:600 .3em 'Bricolage Grotesque';letter-spacing:.2em;color:${fg};margin:.3em 0 .7em}
.a2{font:800 1em/1.3 'Bricolage Grotesque';letter-spacing:-.01em;margin-top:.25em;display:flex;flex-wrap:wrap;justify-content:center;gap:0 1.3em}
.a3{font:600 .7em/1.4 'Bricolage Grotesque';margin-top:.5em;opacity:.85;display:flex;flex-wrap:wrap;justify-content:center;gap:0 1.5em}
.a2 span,.a3 span{white-space:nowrap}
.foot{position:absolute;left:64px;right:64px;bottom:66px;height:154px;border-top:4px solid ${fg};padding-top:20px;display:flex;justify-content:space-between;gap:30px}
.ad{font:800 30px/1.2 'Bricolage Grotesque';letter-spacing:-.01em}
.sm{font:400 22px/1.45 'Bricolage Grotesque';margin-top:6px}
.qr{width:124px;height:124px;flex:none}
.credit{color:${fg}}
</style><div class="p"><div class="sun">${e.hasPhoto ? `<img src="${e.photo}">` : ''}</div>
<div class="dt"><b>${e.day}</b><span>${e.monS}</span></div>
<div class="host">${e.host}<span>${e.kicker}</span></div>
<div class="hd" id="hd"><div id="t">${lines(e.title)}</div><div class="bar">${dot(e.dow, e.time, e.price)}</div></div>
<div class="box" id="box" data-fit="62"><div class="in">
${t1.map((r) => `<div class="a1">${r.name}${r.role ? `<small>${r.role}</small>` : ''}</div>`).join('')}
${t2.length ? `<div class="a2">${t2.map((r) => `<span>${r.name}</span>`).join('')}</div>` : ''}
${t3.length ? `<div class="a3">${t3.map((r) => `<span>${r.name}</span>`).join('')}</div>` : ''}
${n.length ? '' : '<div class="a2">Add your lineup, one name per line.</div>'}
</div></div>
<div class="foot"><div><div class="ad">${e.address}</div><div class="sm">${dot(e.note, e.contact)}${e.sponsors.length ? `<br>Sponsors: ${e.sponsors.join(', ')}` : ''}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(952, 250, 'shared', 180, `document.getElementById('box').style.top=(document.getElementById('hd').getBoundingClientRect().bottom+26)+'px';`)}`;
  },

  // VARSITY: game day, jersey number date
  async varsity(e, dark) {
    const c = col(e);
    const cream = '#FBF6EA';
    const bg = dark ? c.ink : c.a, fg = dark ? cream : (c.aOn === '#FFFFFF' ? cream : '#141414'), num = dark ? c.aLight : fg, edge = dark ? cream : c.ink, panel = dark ? mix(c.ink, '#FFFFFF', .1) : cream, pfg = dark ? cream : '#161616', ac = dark ? c.aLight : c.aText;
    const hasL = e.sched.length || e.lineup.length;
    const rows = e.sched.length ? e.sched.map((r) => `<div class="r"><b>${r.when}</b><span>${r.what}</span></div>`).join('') : e.lineup.map((r) => `<div class="r"><span>${r.name}</span><b>${r.role}</b></div>`).join('');
    const tags = e.sched.length && e.lineup.length ? `<div class="tg">${e.lineup.map((r) => r.name).join(' &middot; ')}</div>` : '';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.host{position:absolute;left:0;right:0;top:66px;text-align:center;font:400 27px 'Graduate';letter-spacing:.18em;text-transform:uppercase;padding-left:.18em}
.tw{position:absolute;left:0;right:0;top:124px;height:290px;display:flex;align-items:center;justify-content:center}
#t{font-family:'Alfa Slab One';text-transform:uppercase;line-height:1.02;text-align:center}
#t .ln{margin:0 auto}
.band{position:absolute;left:0;right:0;top:440px;height:330px;border-top:26px solid ${fg};border-bottom:26px solid ${fg};display:flex;align-items:center;justify-content:center;gap:44px}
.band:before,.band:after{content:'';position:absolute;left:0;right:0;border-top:8px solid ${fg}}
.band:before{top:14px}.band:after{bottom:14px}
.band span{font:400 74px 'Graduate';letter-spacing:.04em;width:250px}
.band span:first-child{text-align:right}
.band b{font:400 250px/1 'Graduate';color:${num};-webkit-text-stroke:5px ${edge};text-shadow:9px 9px 0 ${edge};letter-spacing:.02em}
.tm{position:absolute;left:0;right:0;top:796px;text-align:center;font:400 31px 'Graduate';letter-spacing:.14em;text-transform:uppercase;padding-left:.14em}
.panel{position:absolute;left:60px;right:60px;top:872px;bottom:74px;background:${panel};color:${pfg};padding:34px 40px;display:flex;gap:36px}
.box{flex:1;min-width:0;overflow:hidden;display:flex;flex-direction:column}
.in{margin:auto 0;width:100%}
.r{display:flex;gap:1em;${e.sched.length ? '' : 'justify-content:space-between;'}padding:.4em 0;border-bottom:2px solid ${dark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.12)'};line-height:1.2;font-weight:700}
.r:last-of-type{border-bottom:0}
.r b{font:400 .84em 'Graduate';color:${ac};white-space:nowrap;min-width:6em}
.tg{font-weight:600;font-size:.72em;line-height:1.35;padding-top:.6em;opacity:.8}
.big{font:400 50px/1.15 'Alfa Slab One';text-transform:uppercase}
.sm{font:500 28px/1.45 'DM Sans';margin-top:14px}
.side{width:${hasL ? 250 : 150}px;flex:none;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;text-align:right}
.side .ad{font:700 22px/1.35 'DM Sans'}.side .ad span{display:block;font-weight:500;opacity:.75}
.qr{width:140px;height:140px}
.credit{color:${fg}}
</style><div class="p">
<div class="host">${dot(e.host, e.kicker)}</div>
<div class="tw"><div id="t">${lines(e.title)}</div></div>
<div class="band"><span>${e.monS}</span><b>${e.day}</b><span>${e.dowS}</span></div>
<div class="tm">${dot(e.dow, e.time, e.price)}</div>
<div class="panel">${hasL ? `<div class="box" data-fit="${fz(Math.max(e.sched.length, 1) + (tags ? 1 : 0), 38, 32, 28)}"><div class="in">${rows}${tags}</div></div>
<div class="side"><div class="ad">${e.address}<span>${dot(e.note, e.contact)}</span></div>${await qrBox(e, pfg, panel)}</div>`
    : `<div class="box"><div class="in"><div class="big">${e.address || e.host}</div><div class="sm">${dot(e.note, e.contact)}</div></div></div><div class="side" style="justify-content:center">${await qrBox(e, pfg, panel)}</div>`}</div>
${CREDIT}</div>${FIT(940, 280, 'shared', 150)}`;
  },

  // TRAIL: map contours for runs, hikes, rides and outdoor days
  async trail(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F1EDE2', fg = dark ? '#EEE9DC' : c.ink, ln = dark ? mix(c.ink, c.aLight, .6) : mix('#F1EDE2', c.a, .62), ac = dark ? c.aLight : c.aText, sub = dark ? '#B5B0A4' : mix(c.ink, '#F1EDE2', .3);
    let paths = '';
    for (let k = 1; k <= 17; k++) {
      const r = 26 + k * 50; let d = '';
      for (let i = 0; i <= 72; i++) { const t = Math.PI * 2 * i / 72, w = 1 + .13 * Math.sin(3 * t + k * .21) + .07 * Math.sin(5 * t - k * .37) + .04 * Math.sin(9 * t + k); d += `${i ? 'L' : 'M'}${(720 + r * w * Math.cos(t) * 1.25).toFixed(1)} ${(310 + r * w * Math.sin(t)).toFixed(1)}`; }
      paths += `<path d="${d}Z"${k % 5 === 0 ? ' stroke-width="4"' : ''}/>`;
    }
    const cells = [['Date', `${e.dowS} ${e.monS} ${e.day}`], ['Start', e.time || 'TBA'], [e.price ? 'Entry' : 'Meet at', e.price || e.host]];
    const hasL = e.sched.length + e.extra.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Barlow Condensed'}
svg.map{position:absolute;left:0;top:0}svg.map path{fill:none;stroke:${ln};stroke-width:2}
.fade{position:absolute;left:0;right:0;top:440px;height:320px;background:linear-gradient(${bg}00,${bg})}
.tp{position:absolute;left:0;right:0;top:0;height:700px}.tp img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.tp:after{content:'';position:absolute;inset:0;background:linear-gradient(${bg}ee 0,${bg}00 27%,${bg}00 34%,${bg}e6 56%,${bg} 74%)}
.pk{position:absolute;left:706px;top:292px;width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-bottom:24px solid ${ac}}
.host{position:absolute;left:70px;top:66px;font:600 29px 'Barlow Condensed';letter-spacing:.18em;text-transform:uppercase}
.kick{position:absolute;left:70px;top:116px;font:700 15px 'Space Mono';letter-spacing:.16em;text-transform:uppercase;border:2px solid ${fg};padding:7px 12px}
#t{position:absolute;left:70px;bottom:612px;font-weight:700;text-transform:uppercase;line-height:.9;letter-spacing:-.005em}
.cells{position:absolute;left:70px;right:70px;top:764px;height:158px;display:flex;border-top:4px solid ${fg};border-bottom:4px solid ${fg}}
.cells div{flex:1;padding:20px 0 0 26px;border-left:2px solid ${fg}}.cells div:first-child{border-left:0;padding-left:0}
.lab{font:700 15px 'Space Mono';letter-spacing:.16em;text-transform:uppercase;color:${ac};margin-bottom:6px}
.val{font:700 56px/1.02 'Barlow Condensed';text-transform:uppercase;height:80px;overflow:hidden;padding-right:10px}
.low{position:absolute;left:70px;right:70px;top:954px;bottom:78px;display:flex;gap:40px}
.box{flex:1;min-width:0;min-height:0;overflow:hidden}
.r{display:flex;gap:.9em;padding:.13em 0;font-weight:600;line-height:1.14}
.wh{font:700 31px/1.2 'Barlow Condensed';text-transform:uppercase;letter-spacing:.04em;margin-bottom:10px}
.lc{flex:1;min-width:0;display:flex;flex-direction:column}
.r b{font:700 .62em/1.95 'Space Mono';color:${ac};white-space:nowrap;min-width:6.4em}
.big{font:700 54px/1.05 'Barlow Condensed';text-transform:uppercase}
.sm{font:500 29px/1.35 'Barlow Condensed';color:${sub};margin-top:10px}
.side{width:230px;flex:none;display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;text-align:right}
.side span{font:400 18px/1.5 'Space Mono';color:${sub}}
.qr{width:136px;height:136px}
.credit{color:${fg}}
</style><div class="p">
${e.hasPhoto ? `<div class="tp"><img src="${e.photo}"></div>` : `<svg class="map" width="1080" height="762" viewBox="0 0 1080 762">${paths}</svg><div class="fade"></div><div class="pk"></div>`}
<div class="host">${e.host}</div><div class="kick">${e.kicker}</div>
<div id="t">${lines(e.title)}</div>
<div class="cells">${cells.map(([a, b]) => `<div><div class="lab">${a}</div><div class="val" data-fit="56">${b}</div></div>`).join('')}</div>
<div class="low">${hasL ? `<div class="lc"><div class="wh">${dot(e.address, e.note)}</div><div class="box" data-fit="${fz(hasL, 46, 42, 38)}">${e.sched.map((r) => `<div class="r"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}${e.extra.map((x) => `<div class="r"><b>+</b><span>${x}</span></div>`).join('')}</div></div>`
    : `<div class="box"><div class="big">${e.address || e.host}</div><div class="sm">${dot(e.note, e.contact)}</div></div>`}
<div class="side">${await qrBox(e, fg, bg)}<span>${hasL && e.contact ? e.contact : e.url}</span></div></div>
${CREDIT}</div>${FIT(940, 350, 'shared', 230)}`;
  },

  // DAYBOOK: tear-off calendar page
  async daybook(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : mix('#FFFFFF', c.a, .14), fg = dark ? '#F3F0EA' : '#1B1B1F', paper = dark ? '#F7F4EE' : '#FFFFFF', ac = dark ? c.aLight : c.aText, sub = dark ? '#B9B5AC' : '#5B5A60', line = dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.14)';
    const n = e.sched.length + e.extra.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Bricolage Grotesque'}
.top{position:absolute;left:76px;right:76px;top:66px;display:flex;justify-content:space-between;font:800 22px 'Bricolage Grotesque';letter-spacing:.16em;text-transform:uppercase}
#t{position:absolute;left:76px;top:118px;font-weight:800;line-height:.95;letter-spacing:-.04em}
.pg{position:absolute;left:76px;top:410px;width:430px;height:560px;border-radius:30px;background:${paper}}
.pg.b{transform:rotate(4deg);opacity:.5}
.cal{color:#1B1B1F;overflow:hidden;box-shadow:0 26px 50px rgba(0,0,0,.2);text-align:center}
.cal .m{height:118px;background:${c.a};color:${c.aOn};font:800 40px/118px 'Bricolage Grotesque';letter-spacing:.16em;text-transform:uppercase;padding-left:.16em}
.cal .d{font:800 296px/1 'Bricolage Grotesque';letter-spacing:-.06em;margin-top:22px}
.cal .w{font:600 32px 'Bricolage Grotesque';letter-spacing:.2em;text-transform:uppercase;color:${c.aText};padding-left:.2em;margin-top:-6px}
.R{position:absolute;left:556px;right:76px;top:410px;height:560px;display:flex;flex-direction:column}
.lab{font:800 16px 'Bricolage Grotesque';letter-spacing:.2em;text-transform:uppercase;color:${ac}}
.time{font:800 ${e.time.length > 6 ? 70 : 88}px/1 'Bricolage Grotesque';letter-spacing:-.05em;margin:6px 0 18px}
.box{flex:1;min-height:0;overflow:hidden;border-top:3px solid ${fg};padding-top:14px}
.r{display:flex;gap:.8em;padding:.34em 0;border-bottom:1.5px solid ${line};line-height:1.2;font-weight:600}
.r b{font-weight:800;color:${ac};white-space:nowrap;min-width:4.6em}
.x{padding:.34em 0;line-height:1.25;font-weight:400;color:${sub}}
.big{font:600 38px/1.2 'Bricolage Grotesque';letter-spacing:-.02em;padding-top:10px}
.foot{position:absolute;left:76px;right:76px;bottom:70px;height:178px;border-top:3px solid ${fg};padding-top:24px;display:flex;justify-content:space-between;gap:30px}
.h{font:800 38px/1.1 'Bricolage Grotesque';letter-spacing:-.03em}
.sm{font:400 25px/1.4 'Bricolage Grotesque';color:${sub};margin-top:8px}
.pill{display:inline-block;background:${c.a};color:${c.aOn};font:800 22px 'Bricolage Grotesque';padding:7px 16px;border-radius:999px;margin-left:14px;vertical-align:6px;letter-spacing:.02em}
.qr{width:140px;height:140px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="pg b"></div>
<div class="pg cal"><div class="m">${e.mon}</div><div class="d">${e.day}</div><div class="w">${e.dow}</div></div>
<div class="R"><div class="lab">Starts</div><div class="time">${e.time || 'TBA'}</div>
<div class="box" ${n ? `data-fit="${fz(n, 36, 31, 27)}"` : ''}>${n ? e.sched.map((r) => `<div class="r"><b>${r.when}</b><span>${r.what}</span></div>`).join('') + e.extra.map((x) => `<div class="x">${x}</div>`).join('') : `<div class="big">${e.note || e.address}</div>`}</div></div>
<div class="foot"><div><div class="h">${e.host}${e.price ? `<span class="pill">${e.price}</span>` : ''}</div><div class="sm">${e.address}<br>${dot(n ? e.note : '', e.contact, e.sponsors.length ? `Sponsors: ${e.sponsors.join(', ')}` : '')}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(928, 240, 'shared', 150)}`;
  },

  // TRANSIT: the schedule as a rail line
  async transit(e, dark) {
    const c = col(e);
    const bg = dark ? '#111113' : '#F4F3EF', fg = dark ? '#F2F2F0' : '#141414', sign = dark ? '#000000' : '#141414', sub = dark ? '#A9A9A6' : '#55554F', A = dark ? c.aLight : c.a, on = lum(A) > .4 ? '#141414' : '#fff';
    const n = e.sched.length, xs = e.extra.slice(0, 4);
    const sz = n <= 4 ? 46 : n <= 6 ? 39 : n <= 8 ? 33 : 29;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.sign{position:absolute;left:0;right:0;top:0;height:416px;background:${sign};color:#fff;border-bottom:16px solid ${A}}
.sp{position:absolute;inset:0;overflow:hidden}.sp img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block;opacity:.38;filter:grayscale(1)}
.bul{position:absolute;left:64px;top:58px;width:112px;height:112px;border-radius:50%;background:${A};color:${on};font:900 66px/112px 'Archivo';text-align:center;text-transform:uppercase}
.hk{position:absolute;left:204px;top:70px;font:700 25px/1.5 'Archivo';letter-spacing:.14em;text-transform:uppercase}
.hk span{display:block;font-weight:500;opacity:.7}
.dt{position:absolute;right:64px;top:62px;text-align:right;font:900 46px/1.1 'Archivo';letter-spacing:-.02em;text-transform:uppercase}
.dt span{display:block;font:500 25px 'Archivo';letter-spacing:.1em;opacity:.75;margin-top:6px}
#t{position:absolute;left:64px;top:204px;height:176px;display:flex;flex-direction:column;justify-content:center;font-weight:900;line-height:.96;letter-spacing:-.035em}
.line{position:absolute;left:64px;right:64px;top:462px;bottom:${(xs.length ? 330 : 270) + (e.sponsors.length ? 30 : 0)}px;display:flex;flex-direction:column;font-size:${sz}px}
.s{position:relative;flex:1;display:flex;align-items:center;padding-left:92px;gap:.7em;line-height:1.12}
.s:before{content:'';position:absolute;left:14px;top:0;bottom:0;width:18px;background:${A}}
.s:first-child:before{top:50%}.s:last-child:before{bottom:50%}
.s i{position:absolute;left:0;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:50%;background:${bg};border:9px solid ${fg}}
.s:last-child i{background:${fg}}
.s b{font-weight:900;letter-spacing:-.02em}
.s span{margin-left:auto;font:700 .62em 'Space Mono';color:${sub};white-space:nowrap}
.foot{position:absolute;left:64px;right:64px;bottom:76px;height:${(xs.length ? 226 : 166) + (e.sponsors.length ? 30 : 0)}px;border-top:4px solid ${fg};padding-top:22px;display:flex;justify-content:space-between;gap:30px}
.ad{font:900 31px/1.15 'Archivo';letter-spacing:-.02em}
.sm{font:500 23px/1.4 'Archivo';color:${sub};margin-top:6px}
.xs{margin-top:12px;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;font:500 23px/1.35 'Archivo'}
.xs div{padding-left:22px;position:relative}.xs div:before{content:'';position:absolute;left:0;top:.42em;width:11px;height:11px;border-radius:50%;background:${A}}
.qr{width:${xs.length ? 150 : 124}px;height:${xs.length ? 150 : 124}px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="sign">${e.hasPhoto ? `<div class="sp"><img src="${e.photo}"></div>` : ''}<div class="bul">${(e.title[0] || 'E').replace(/&[^;]+;/g, '').slice(0, 1)}</div>
<div class="hk">${e.host}<span>${e.kicker}</span></div>
<div class="dt">${e.dowS} ${e.monS} ${e.day}<span>${dot(e.time, e.price)}</span></div>
<div id="t">${lines(e.title)}</div></div>
<div class="line">${(n ? e.sched : [{ when: e.time, what: 'Add schedule lines that start with a time.' }]).map((r) => `<div class="s"><i></i><b>${r.what}</b><span>${r.when}</span></div>`).join('')}</div>
<div class="foot"><div><div class="ad">${dot(e.host, e.address)}</div><div class="sm">${dot(e.note, e.contact)}${e.sponsors.length ? `<br>Sponsors: ${e.sponsors.join(', ')}` : ''}</div>${xs.length ? `<div class="xs">${xs.map((x) => `<div>${x}</div>`).join('')}</div>` : ''}</div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(952, 176, 'shared', 116)}`;
  },

  // GAZETTE: front page news, room for everything
  async gazette(e, dark) {
    const c = col(e);
    const bg = dark ? '#151412' : '#F3EEE2', fg = dark ? '#ECE5D6' : '#1A1815', ac = dark ? c.aLight : c.aText, sub = dark ? '#B1AA9B' : '#4D4840', line = dark ? '#4A463E' : '#BDB5A4';
    const ph = e.hasPhoto, nR = e.sched.length || e.lineup.length;
    const sec = (t) => `<div class="sec">${t}</div>`;
    const names = e.lineup.map((r) => `<div class="r"><span>${r.name}</span><b>${r.role}</b></div>`).join('');
    const right = e.sched.length ? sec('Schedule') + `<div class="box" data-fit="${fz(e.sched.length, 30, 27, 24)}">${e.sched.map((r) => `<div class="r"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}</div>` : e.lineup.length ? sec('Featuring') + `<div class="box" data-fit="30">${names}</div>` : '';
    const feat = e.sched.length && e.lineup.length ? `<p><i>Featuring</i> ${e.lineup.map((r) => r.name).join(', ')}.</p>` : '';
    const good = e.extra.length || feat ? sec('Good to know') + `<div class="box ex" data-fit="${ph ? 26 : 32}">${e.extra.map((x) => `<p>${x}</p>`).join('')}${feat}</div>` : `<div class="box lede">${e.note || e.kicker}</div>`;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Old Standard TT';padding:54px 64px 0}
.mw{height:120px;display:flex;align-items:center;justify-content:center;border-top:1.5px solid ${fg}}
#m{font-family:'Playfair Display';font-weight:900;white-space:nowrap;line-height:1;letter-spacing:-.01em}
.dl{display:flex;justify-content:space-between;border-top:4px solid ${fg};border-bottom:1.5px solid ${fg};padding:11px 2px 10px;font:700 18px 'Old Standard TT';letter-spacing:.14em;text-transform:uppercase}
.hw{height:${e.title.length > 2 ? 300 : 250}px;display:flex;flex-direction:column;align-items:center;justify-content:center}
#t{font-family:'Playfair Display';font-weight:900;line-height:.98;letter-spacing:-.025em;text-align:center}
#t .ln{margin:0 auto}
.deck{text-align:center;font:italic 400 30px/1.2 'Old Standard TT';color:${sub};border-top:1.5px solid ${fg};border-bottom:1.5px solid ${fg};padding:13px 0 14px}
.cols{position:absolute;left:64px;right:64px;top:${e.title.length > 2 ? 560 : 510}px;bottom:${e.sponsors.length ? 118 : 70}px;display:grid;grid-template-columns:${nR ? '1.5fr 1fr' : '1fr 300px'};gap:0}
.col{display:flex;flex-direction:column;min-height:0;min-width:0;padding-top:22px}
.col+.col{border-left:1.5px solid ${line};padding-left:28px;margin-left:28px}
.ph{height:${nR ? 330 : 420}px;flex:none;overflow:hidden;margin-bottom:8px}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block;filter:grayscale(1) contrast(1.1)}
.capn{font:italic 400 19px 'Old Standard TT';color:${sub};margin-bottom:16px;flex:none}
.sec{font:700 17px 'Old Standard TT';letter-spacing:.2em;text-transform:uppercase;border-bottom:1.5px solid ${fg};padding-bottom:8px;margin-bottom:10px;flex:none;color:${ac}}
.box{flex:1;min-height:0;overflow:hidden}
.ex p{line-height:1.3;padding:.3em 0;border-bottom:1px solid ${line}}.ex i{color:${ac}}
.lede{font:400 44px/1.15 'Playfair Display';font-style:italic}
.r{display:flex;gap:.7em;padding:.36em 0;border-bottom:1px solid ${line};line-height:1.22}
.r b{font-weight:700;color:${ac};white-space:nowrap}
.box:not(.ex) .r b:first-child{min-width:4.7em}
.dt{border:2px solid ${fg};padding:16px 18px 18px;margin-bottom:20px;flex:none}
.dt b{display:block;font:700 15px 'Old Standard TT';letter-spacing:.2em;text-transform:uppercase;color:${ac}}
.dt span{display:block;font:700 27px/1.15 'Playfair Display';margin:4px 0 12px}
.dt span:last-child{margin-bottom:0}.dt small{display:block;font:400 19px/1.3 'Old Standard TT';color:${sub};margin-top:4px}
.qw{flex:none;display:flex;align-items:center;gap:16px;padding-top:16px}
.qr{width:112px;height:112px;flex:none}
.qw span{font:italic 400 17px/1.35 'Old Standard TT';color:${sub};overflow-wrap:anywhere;min-width:0}
.sp{position:absolute;left:64px;right:64px;bottom:66px;border-top:1.5px solid ${fg};padding-top:10px;text-align:center;font:700 16px 'Old Standard TT';letter-spacing:.14em;text-transform:uppercase}
.credit{color:${fg};bottom:18px}
</style><div class="p">
<div class="mw"><span id="m">${e.host}</span></div>
<div class="dl"><span>${e.dow}, ${e.mon} ${e.day}</span><span>${e.kicker}</span><span>${e.price || e.time}</span></div>
<div class="hw"><div id="t">${lines(e.title)}</div></div>
${(e.extra.length || feat) && e.note ? `<div class="deck">${e.note}</div>` : '<div class="deck" style="padding:0"></div>'}
<div class="cols"><div class="col">${ph ? `<div class="ph"><img src="${e.photo}"></div><div class="capn">${dot(e.host, e.address)}</div>` : ''}${good}</div>
<div class="col"><div class="dt"><b>When</b><span>${e.dowS}, ${e.monS} ${e.day}${e.time ? `<small>${e.time}</small>` : ''}</span><b>Where</b><span>${e.host}<small>${e.address}</small></span></div>
${right}${right ? '' : '<div class="box"></div>'}
${e.link || e.contact ? `<div class="qw">${await qrBox(e, fg, bg)}<span>${[e.url, e.contact].filter(Boolean).join('<br>')}</span></div>` : ''}</div></div>
${e.sponsors.length ? `<div class="sp">Sponsors: ${e.sponsors.join(' &middot; ')}</div>` : ''}
${CREDIT}</div>${FIT(940, e.title.length > 2 ? 280 : 225, 'shared', 132, MAST(952, 96) + `document.querySelector('.cols').style.top=(document.querySelector('.deck').getBoundingClientRect().bottom)+'px';`)}`;
  },

  // RECEIPT: everything as line items on a till receipt
  async receipt(e, dark) {
    const c = col(e);
    const page = dark ? '#101012' : c.a, paper = '#FDFCF8', fg = '#1A1A1A';
    let zig = '0 0,100% 0';
    for (let i = 0; i <= 36; i++) zig += `,${(100 - i * 100 / 36).toFixed(2)}% ${i % 2 ? 'calc(100% - 20px)' : '100%'}`;
    const r = (a, b) => `<div class="r"><span>${a}</span><b>${b}</b></div>`;
    const items = [r('Date', `${e.dowS} ${e.monS} ${e.day}`), e.time && r('Time', e.time), e.price && r('Admission', e.price)].filter(Boolean).join('');
    const n = 3 + e.sched.length + e.lineup.length + e.extra.length + (e.sponsors.length ? 1 : 0);
    return `<style>${BASE}
.p{background:${page};font-family:'Space Mono'}
.sh{position:absolute;left:130px;right:130px;top:54px;bottom:74px;filter:drop-shadow(0 24px 34px rgba(0,0,0,.3))}
.pp{position:absolute;inset:0;background:${paper};color:${fg};clip-path:polygon(${zig});padding:52px 52px 60px;display:flex;flex-direction:column;text-align:center}
.host{font:700 30px/1.2 'Space Mono';text-transform:uppercase;letter-spacing:.04em}
.sm{font:400 19px/1.5 'Space Mono';margin-top:6px}
.da{border-top:3px dashed ${fg};margin:22px 0;flex:none}
#t{font-family:'Space Mono';font-weight:700;text-transform:uppercase;line-height:1.05;letter-spacing:-.03em}
#t .ln{margin:0 auto}
.kick{font:700 19px 'Space Mono';letter-spacing:.2em;text-transform:uppercase;margin-top:12px}
.box{flex:1;min-height:0;overflow:hidden;text-align:left}
.r{display:flex;justify-content:space-between;gap:1em;padding:.1em 0;line-height:1.3}
.r span{text-transform:uppercase}.r b{font-weight:700;text-align:right;white-space:nowrap}
.r.w b{white-space:normal}
.x{padding:.1em 0 .1em 1.2em;text-indent:-1.2em;line-height:1.3}
.box .da{margin:.5em 0}
.note{font:700 24px/1.3 'Space Mono';text-transform:uppercase;letter-spacing:.06em}
.qr{width:${n > 9 ? 104 : 150}px;height:${n > 9 ? 104 : 150}px;margin:18px auto 0;flex:none}
.url{font:400 18px 'Space Mono';margin-top:10px}
.credit{color:${dark ? '#F2F2F2' : c.aOn}}
</style><div class="p"><div class="sh"><div class="pp">
<div class="host">${e.host}</div><div class="sm">${e.address}${e.contact ? `<br>${e.contact}` : ''}</div>
<div class="da"></div>
<div id="t">${lines(e.title)}</div><div class="kick">${e.kicker}</div>
<div class="da"></div>
<div class="box" data-fit="${n <= 5 ? 34 : n <= 9 ? 31 : 26}">${items}
${e.sched.length ? `<div class="da"></div>${e.sched.map((s) => r(s.what, s.when)).join('')}` : ''}
${e.lineup.length ? `<div class="da"></div>${e.lineup.map((s) => r(s.name, s.role)).join('')}` : ''}
${e.extra.length ? `<div class="da"></div>${e.extra.map((x) => `<div class="x">* ${x}</div>`).join('')}` : ''}
${e.sponsors.length ? `<div class="da"></div><div class="r w"><span>Sponsors</span><b>${e.sponsors.join(', ')}</b></div>` : ''}</div>
${e.note ? `<div class="da"></div><div class="note">${e.note}</div>` : ''}
${e.link ? `${await qrBox(e, fg, paper)}<div class="url">${e.url}</div>` : ''}
</div></div>${CREDIT}</div>${FIT(712, n > 9 ? 112 : 180, 'shared', 100)}`;
  },
};

// What each style can hold. The detail picker hides a style when a ticked detail does not fit it.
// photo/note/price/contact/sponsors/qr: 1 = has a place for it. sched/extra/lineup: most rows it takes. list: most sched + extra rows together.
// needs: details that must be ticked for the style to make sense. needsAny: at least one of these.
const M = (name, fits, needs, needsAny) => ({ name, fits, needs: needs || [], needsAny: needsAny || [] });
// styles where a long name reads better on four short lines than three long ones
const TALL = ['studio', 'split', 'ticket', 'bauhaus', 'broadside', 'rays', 'invite', 'deco', 'paperback', 'varsity', 'trail', 'lineup'];
const META = {
  cards: M('Cards', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  agenda: M('Agenda', { note: 1, price: 1, qr: 1, sched: 9, extra: 6, list: 10 }, [], ['sched', 'extra']),
  bento: M('Bento', { photo: 1, note: 1, price: 1, qr: 1, sched: 10, extra: 8, list: 14 }, ['photo'], ['sched', 'extra']),
  program: M('Program', { note: 1, price: 1, qr: 1, sched: 9, extra: 6, list: 13 }, [], ['sched', 'extra']),
  gig: M('Gig', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  editorial: M('Editorial', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  night: M('Night', { note: 1, price: 1, qr: 1 }),
  community: M('Community', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  ceremony: M('Ceremony', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  arena: M('Arena', { photo: 1, note: 1, price: 1, qr: 1 }, ['photo']),
  paperback: M('Paperback', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }),
  echo: M('Echo', { note: 1, price: 1, qr: 1 }),
  invite: M('Invite', { note: 1, price: 1, contact: 1, qr: 1 }),
  rays: M('Rays', { note: 1, price: 1, contact: 1, qr: 1 }),
  bauhaus: M('Bauhaus', { photo: 1, note: 1, price: 1, qr: 1 }),
  deal: M('Deal', { note: 1, price: 1, contact: 1, qr: 1, extra: 3 }, ['price']),
  menu: M('Menu', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 8, extra: 4, lineup: 8, list: 9 }, [], ['sched', 'extra', 'lineup']),
  cover: M('Cover', { photo: 1, note: 1, price: 1, contact: 1, qr: 1, extra: 4 }, ['photo']),
  split: M('Split', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
  studio: M('Studio', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
  broadside: M('Broadside', { note: 1, price: 1, contact: 1, qr: 1, lineup: 4 }),
  ticket: M('Ticket', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }),
  deco: M('Deco', { note: 1, price: 1, contact: 1, qr: 1, lineup: 3 }),
  lineup: M('Lineup', { photo: 1, note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, lineup: 14 }, ['lineup']),
  varsity: M('Varsity', { note: 1, price: 1, contact: 1, qr: 1, sched: 5, lineup: 5 }),
  trail: M('Trail', { photo: 1, note: 1, price: 1, contact: 1, qr: 1, sched: 5, extra: 4, list: 6 }),
  daybook: M('Daybook', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 6, extra: 4, list: 8 }),
  transit: M('Transit', { photo: 1, note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 9, extra: 4 }, ['sched']),
  gazette: M('Gazette', { photo: 1, note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 8, extra: 6, lineup: 6 }, [], ['sched', 'extra', 'lineup']),
  receipt: M('Receipt', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 8, extra: 5, lineup: 6, list: 12 }),
};
// want: { photo, note, price, contact, sponsors, qr: true/false, sched, extra, lineup: row counts (0 = not ticked) }
function fitsStyle(key, want) {
  const m = META[key]; if (!m) return false;
  for (const k of ['photo', 'note', 'price', 'contact', 'sponsors', 'qr']) if (want[k] && !m.fits[k]) return false;
  for (const k of ['sched', 'extra', 'lineup']) if (want[k] && (m.fits[k] || 0) < want[k]) return false;
  if (m.fits.list && (want.sched || 0) + (want.extra || 0) > m.fits.list) return false;
  if (m.needs.some((k) => !want[k])) return false;
  if (m.needsAny.length && !m.needsAny.some((k) => want[k])) return false;
  return true;
}
TALL.forEach((k) => { META[k].lines = 4; });
Object.assign(P.STYLES, S);
P.META = META; P.fitsStyle = fitsStyle;
})();
