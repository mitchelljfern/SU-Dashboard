// Poster styles, set three: 20 more styles (50 in all). Loads after styles2.js and adds to window.PosterStyles.
// Same rules as the other sets: real fonts, one headline, light and dark on every style, a place in META for the detail picker.
// Uses e.monN (month number, 01 to 12) and e.year as well as the fields set two uses.
(function () {
const P = window.PosterStyles;
const { BASE, FIT, qr, lines, lum } = P._h;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const rgba = (h, o) => `rgba(${hx(h).join(',')},${o})`;
// a accent, ink deep partner, aOn text on accent, aText accent readable on paper, aLight accent readable on ink
const col = (e) => {
  const a = e.c.gig, ink = e.c.gigInk, L = lum(a);
  return { a, ink, aOn: L > .4 ? '#141414' : '#FFFFFF', aText: L > .4 ? mix(a, '#000000', .42) : L > .2 ? mix(a, '#000000', .15) : a, aLight: L < .16 ? mix(a, '#FFFFFF', .42) : a };
};
const dot = (...p) => p.filter(Boolean).join(' &middot; ');
const CREDIT = '<div class="credit">Made free at socialupgrades.com</div>';
const qrBox = async (e, d, l, cls = 'qr') => (e.link ? `<div class="${cls}">${await qr(e.link, d, l)}</div>` : '');
const em = (e) => (l, i) => (i === e.titleEm ? `<span class="em">${l}</span>` : l);
const stop = (s) => (/[a-z0-9]$/i.test(s) ? s + '.' : s);
// sizes a single element #id to width W, capped
const SIZE = (id, W, cap) => `const ${id}=document.getElementById('${id}');if(${id}){${id}.style.fontSize='100px';${id}.style.fontSize=Math.min(${cap},100*${W}/${id}.getBoundingClientRect().width)+'px';}`;

const S = {
  // LETTERBOARD: felt letter board, white or black plastic letters
  async letterboard(e, dark) {
    const c = col(e);
    const felt = dark ? '#141414' : '#ECE9E3', fg = dark ? '#F4F2EE' : '#1B1B1B', acc = dark ? c.aLight : c.aText;
    const groove = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.11)';
    const wall = dark ? c.ink : mix(c.a, '#FFFFFF', .8), frame = dark ? '#2B2B2B' : '#B88A5C';
    const wallFg = dark ? '#F4F2EE' : '#1B1B1B';
    return `<style>${BASE}
.p{background:${wall};font-family:'Inter'}
.bd{position:absolute;left:56px;right:56px;top:56px;height:1050px;background:${frame};padding:22px;box-shadow:0 22px 40px rgba(0,0,0,.25)${dark ? '' : ',inset 0 0 0 2px rgba(0,0,0,.12)'}}
.fe{width:100%;height:100%;background:repeating-linear-gradient(180deg,${felt} 0 13px,${groove} 13px 15px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${fg};text-transform:uppercase;padding:40px 50px;gap:18px}
.fe *{text-shadow:0 2px 0 rgba(0,0,0,${dark ? '.6' : '.18'})}
.host{font:600 26px 'Inter';letter-spacing:.32em}
#t{font-family:'Inter';font-weight:600;line-height:1.12;letter-spacing:.06em;margin:20px 0}
#t .ln{margin:0 auto}
.acc{color:${acc};font:600 46px 'Inter';letter-spacing:.1em}
.ln2{font:600 30px/1.35 'Inter';letter-spacing:.12em}
.sm{font:600 25px/1.45 'Inter';letter-spacing:.12em;opacity:.92}
.foot{position:absolute;left:60px;right:60px;top:1130px;bottom:56px;display:flex;justify-content:space-between;align-items:center;color:${wallFg}}
.foot b{display:block;font:600 30px 'Inter'}.foot span{font:500 22px 'Inter';opacity:.8}
.qr{width:132px;height:132px;background:#fff;padding:10px;flex:none}
.credit{color:${wallFg}}
</style><div class="p"><div class="bd"><div class="fe">
<div class="host">${e.host}</div>
<div id="t">${lines(e.title)}</div>
<div class="acc">${e.dowS} ${e.monS} ${e.day}${e.time ? ` &middot; ${e.time}` : ''}</div>
<div class="ln2">${e.address}${e.price ? `<br>${e.price}` : ''}</div>
${e.note ? `<div class="sm">${e.note}</div>` : ''}
${e.extra.length ? `<div class="sm">${e.extra.join('<br>')}</div>` : ''}
</div></div>
<div class="foot"><div><b>${e.kicker}</b><span>${dot(e.contact, e.url)}</span></div>${await qrBox(e, '#141414', '#ffffff')}</div>
${CREDIT}</div>${FIT(820, e.extra.length > 1 ? 300 : 380, 'shared', 120)}`;
  },

  // RISO: two colour print, duotone photo and an offset headline
  async riso(e, dark) {
    const c = col(e);
    const paper = dark ? '#151515' : '#F3EFE6', fg = dark ? '#F3EFE6' : c.ink, ac = dark ? c.aLight : c.a;
    return `<style>${BASE}
.p{background:${paper};color:${fg};font-family:'Archivo'}
.ph{position:absolute;left:60px;right:60px;top:60px;height:640px;background:${ac};overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};filter:grayscale(1) contrast(1.3) brightness(1.08);mix-blend-mode:multiply;display:block}
.ph:after{content:'';position:absolute;inset:0;background-image:radial-gradient(circle,rgba(0,0,0,.26) 1.2px,transparent 1.7px);background-size:7px 7px}
.tag{position:absolute;left:84px;top:84px;background:${paper};color:${fg};font:700 22px 'Space Mono';letter-spacing:.08em;text-transform:uppercase;padding:8px 14px}
#t{position:absolute;left:56px;top:730px;font-family:'Archivo Black';text-transform:uppercase;line-height:.95;letter-spacing:-.01em;color:${fg};text-shadow:7px 6px 0 ${rgba(ac, dark ? .85 : .9)}}
.info{position:absolute;left:60px;right:60px;bottom:64px;display:flex;gap:34px;align-items:flex-end;border-top:4px solid ${fg};padding-top:22px}
.info>div{flex:1}
.l{font:700 17px 'Space Mono';letter-spacing:.14em;text-transform:uppercase;color:${dark ? ac : c.aText};margin-bottom:6px}
.v{font:600 25px/1.35 'Archivo'}
.qr{width:128px;height:128px;flex:none!important;background:#fff;padding:9px}
.credit{color:${fg}}
</style><div class="p">
<div class="ph"><img src="${e.photo}"></div>
<div class="tag">${dot(e.host, e.kicker)}</div>
<div id="t">${lines(e.title)}</div>
<div class="info"><div><div class="l">When</div><div class="v">${e.dowS}, ${e.monS} ${e.day}<br>${e.time}</div></div>
<div><div class="l">Where</div><div class="v">${e.address}${e.contact ? `<br>${e.contact}` : ''}</div></div>
${e.price || e.note ? `<div><div class="l">${e.price ? 'Entry' : 'Note'}</div><div class="v">${e.price || e.note}${e.price && e.note ? `<br><span style="font-weight:500">${e.note}</span>` : ''}</div></div>` : ''}
${await qrBox(e, '#141414', '#ffffff')}</div>
${CREDIT}</div>${FIT(952, 300, 'shared', 170, `const ib=document.querySelector('.info').getBoundingClientRect().top;const tb=t.getBoundingClientRect();t.style.top=(715+Math.max(0,(ib-30-715-tb.height)/2))+'px';`)}`;
  },

  // GALLERY: exhibition wall, one print and a wall label
  async gallery(e, dark) {
    const c = col(e);
    const bg = dark ? '#141414' : '#F6F5F1', fg = dark ? '#EDEBE6' : '#161616', acc = dark ? c.aLight : c.aText;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Inter'}
.top{position:absolute;left:70px;right:70px;top:58px;display:flex;justify-content:space-between;font:600 19px 'Inter';letter-spacing:.24em;text-transform:uppercase}
.ph{position:absolute;right:70px;top:130px;width:600px;height:740px;box-shadow:0 18px 36px rgba(0,0,0,${dark ? '.5' : '.16'})}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.side{position:absolute;left:70px;top:130px;width:300px;height:740px;display:flex;flex-direction:column}
.kick{font:italic 400 36px/1.15 'Instrument Serif';color:${acc}}
.d{font:400 150px/.86 'Instrument Serif';letter-spacing:-.02em;margin-top:34px}
.dt{font:500 22px/1.6 'Inter';letter-spacing:.06em;margin-top:22px;border-top:2px solid ${fg};padding-top:14px}
.nt{margin-top:auto;font:italic 400 30px/1.25 'Instrument Serif'}
#t{position:absolute;left:66px;top:918px;font-family:'Instrument Serif';font-weight:400;line-height:.98;letter-spacing:-.015em}
#t .em{font-style:italic;color:${acc}}
.foot{position:absolute;left:70px;right:70px;bottom:62px;display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
.ad{font:500 22px/1.55 'Inter'}
.qr{width:116px;height:116px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.price}</span></div>
<div class="ph"><img src="${e.photo}"></div>
<div class="side"><div class="kick">${e.kicker}</div><div class="d">${e.monS}<br>${e.day}</div><div class="dt">${e.dow}<br>${e.time}</div>${e.note ? `<div class="nt">${e.note}</div>` : ''}</div>
<div id="t">${lines(e.title, em(e))}</div>
<div class="foot"><div class="ad">${e.address}${e.contact ? `<br>${e.contact}` : ''}</div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(940, 190, 'shared', 150)}`;
  },

  // ORBIT: the date in a disc with the details running round it
  async orbit(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : mix(c.a, '#FFFFFF', .87), fg = dark ? '#F5F3EE' : c.ink;
    const ring = [e.hostName || e.host, e.kicker, `${e.dow} ${e.time}`, e.price].filter(Boolean).join(' · ') + ' · ';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk'}
svg.o{position:absolute;left:140px;top:44px;width:800px;height:800px;overflow:visible}
.o text{font-family:'Space Grotesk';font-weight:700;text-transform:uppercase;letter-spacing:.16em;fill:${fg}}
.disc{position:absolute;left:260px;top:164px;width:560px;height:560px;border-radius:50%;background:${c.a};color:${c.aOn};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.mo{font:700 34px 'Space Grotesk';letter-spacing:.34em;text-transform:uppercase;margin-left:.34em}
.dy{font:800 230px/1 'Unbounded';letter-spacing:-.04em;margin:6px 0 2px}
.tm{font:500 30px 'Space Grotesk';letter-spacing:.12em;text-transform:uppercase}
#t{position:absolute;left:0;right:0;top:880px;font-family:'Unbounded';font-weight:800;line-height:1.02;letter-spacing:-.03em;text-align:center}
#t .ln{margin:0 auto}
.foot{position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
.ad{font:500 25px/1.45 'Space Grotesk'}
.qr{width:118px;height:118px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<svg class="o" viewBox="0 0 800 800"><defs><path id="rp" d="M 400,400 m -348,0 a 348,348 0 1,1 696,0 a 348,348 0 1,1 -696,0"/></defs><text><textPath href="#rp" id="tp"></textPath></text></svg>
<div class="disc"><div class="mo">${e.monS}</div><div class="dy">${e.day}</div><div class="tm">${e.dowS}</div></div>
<div id="t">${lines(e.title)}</div>
<div class="foot"><div class="ad">${e.address}<br>${dot(e.note, e.contact)}</div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div><script>window.__ring=${JSON.stringify(ring.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'))};</script>${FIT(900, 200, 'shared', 110, `const tp=document.getElementById('tp'),tx=tp.parentNode,L=2*Math.PI*348;tp.textContent=window.__ring;tx.style.fontSize='26px';const w=tx.getComputedTextLength();const n=Math.max(1,Math.floor(L/w));tp.textContent=window.__ring.repeat(n);tx.style.fontSize=(26*L/(n*w)*.985)+'px';`)}`;
  },

  // NUMBERS: the date as huge figures across the top
  async numbers(e, dark) {
    const c = col(e);
    const bg = dark ? '#0F0F10' : '#F2F0EB', fg = dark ? '#F2F0EB' : '#121212', acc = dark ? c.aLight : c.aText;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Bricolage Grotesque'}
.top{position:absolute;left:60px;right:60px;top:56px;display:flex;justify-content:space-between;font:600 24px 'Bricolage Grotesque';letter-spacing:.04em}
#n{position:absolute;left:52px;top:92px;font:800 100px/.82 'Bricolage Grotesque';letter-spacing:-.06em;color:${acc};white-space:nowrap}
.row{position:absolute;left:60px;right:60px;display:flex;justify-content:space-between;border-top:4px solid ${fg};padding-top:16px;font:600 32px 'Bricolage Grotesque'}
#t{position:absolute;left:56px;bottom:290px;font-family:'Bricolage Grotesque';font-weight:800;line-height:.95;letter-spacing:-.04em}
.foot{position:absolute;left:60px;right:60px;bottom:64px;height:180px;display:flex;gap:40px;align-items:flex-start;border-top:2px solid ${rgba(fg, .35)};padding-top:22px}
.foot>div{flex:1;font:500 25px/1.45 'Bricolage Grotesque'}
.foot b{font-weight:800}
.qr{width:136px;height:136px;flex:none!important}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="n">${e.monN}.${e.day.padStart(2, '0')}</div>
<div class="row" id="row"><span>${e.dow}</span><span>${e.time}</span><span>${e.year}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="foot"><div><b>${e.address}</b><br>${dot(e.note, e.contact)}</div>${e.price ? `<div style="flex:none;font:800 44px/1 'Bricolage Grotesque';color:${acc}">${e.price}</div>` : ''}${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(960, 420, 'shared', 250, `${SIZE('n', 972, 520)}const rw=document.getElementById('row');rw.style.top=(n.getBoundingClientRect().bottom+26)+'px';const rb=rw.getBoundingClientRect().bottom,tb=t.getBoundingClientRect();t.style.bottom='auto';t.style.top=(rb+Math.max(30,(1036-rb-tb.height)/2))+'px';`)}`;
  },

  // PILL: every detail in a rounded capsule
  async pill(e, dark) {
    const c = col(e);
    const bg = dark ? '#121212' : mix(c.a, '#FFFFFF', .9), fg = dark ? '#F2F2F2' : c.ink;
    const pl = (t, f) => (t ? `<span class="pl${f ? ' f' : ''}">${t}</span>` : '');
    const pills = [pl(`${e.dowS}, ${e.monS} ${e.day}`, 1), pl(e.time), pl(e.price, 1), pl(e.address), pl(e.note), pl(e.contact), ...e.extra.map((x) => pl(x))].join('');
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.col{position:absolute;left:60px;right:60px;top:60px;bottom:70px;display:flex;flex-direction:column;gap:30px}
.pl{display:inline-flex;align-items:center;border:3px solid ${fg};border-radius:999px;padding:.32em .85em;font:600 28px 'DM Sans';white-space:nowrap}
.pl.f{background:${c.a};border-color:${c.a};color:${c.aOn}}
.row{display:flex;flex-wrap:wrap;gap:14px}
#t{font-family:'Unbounded';font-weight:800;line-height:1.04;letter-spacing:-.035em}
.ph{flex:1;min-height:0;border-radius:999px;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.sp{flex:1}
.foot{display:flex;gap:24px;align-items:flex-end}
.foot .row{flex:1}
.qr{width:150px;height:150px;flex:none;background:#fff;border-radius:28px;padding:16px;border:3px solid ${fg}}
.credit{color:${fg}}
</style><div class="p"><div class="col">
<div class="row">${pl(e.host)}${pl(e.kicker)}</div>
<div id="t">${lines(e.title)}</div>
${e.hasPhoto ? `<div class="ph"><img src="${e.photo}"></div>` : '<div class="sp"></div>'}
<div class="foot"><div class="row">${pills}</div>${await qrBox(e, '#141414', '#ffffff')}</div>
</div>${CREDIT}</div>${FIT(960, e.hasPhoto ? 300 : 460, 'shared', e.hasPhoto ? 130 : 160, `const r=document.querySelector('.foot .row');let z=28;while(r.getBoundingClientRect().height>${e.hasPhoto ? 260 : 330}&&z>18){z-=1;r.querySelectorAll('.pl').forEach(x=>x.style.fontSize=z+'px');}`)}`;
  },

  // BLOCK: heavy ruled grid, every detail in its own box
  async block(e, dark) {
    const c = col(e);
    const bg = dark ? '#0E0E0E' : '#F4F2EE', fg = dark ? '#F0F0F0' : '#111111';
    const ns = e.sched.length, nx = e.extra.length;
    const sched = ns ? `<div class="cl" data-fit="${ns <= 4 ? 46 : 40}"><div class="lb">Schedule</div>${e.sched.map((r) => `<div class="sr"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}</div>` : '';
    const extra = nx ? `<div class="cl" data-fit="${nx <= 3 ? 46 : 40}"><div class="lb">Good to know</div>${e.extra.map((x) => `<div class="xr">${x}</div>`).join('')}</div>` : '';
    const mid = sched || extra ? sched + extra : `<div class="cl big">${e.note || e.kicker}</div>`;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.g{position:absolute;left:40px;right:40px;top:40px;bottom:66px;border:6px solid ${fg};display:flex;flex-direction:column}
.r{display:flex;border-bottom:6px solid ${fg}}
.r>div{padding:20px 26px}
.r>div+div{border-left:6px solid ${fg}}
.hd>div{flex:1;font:700 22px 'Archivo';letter-spacing:.14em;text-transform:uppercase}
.hd>div+div{text-align:right}
.ti{padding:26px 26px 30px!important;flex:1}
#t{font-family:'Archivo Black';text-transform:uppercase;line-height:.9;letter-spacing:-.02em}
.in>div{flex:1}
.in .ac{background:${c.a};color:${c.aOn}}
.lb{font:700 17px 'Archivo';letter-spacing:.16em;text-transform:uppercase;opacity:.75;margin-bottom:8px}
.ac .lb{opacity:.85}
.bv{font:900 46px/1.02 'Archivo';text-transform:uppercase;letter-spacing:-.01em}
.mid{flex:1;min-height:0}
.cl{flex:1;overflow:hidden;font-family:'Archivo'}
.cl.big{display:flex;align-items:center;font:900 54px/1.05 'Archivo';text-transform:uppercase}
.sr{display:flex;gap:.6em;padding:.22em 0;line-height:1.22}
.sr b{font-weight:900;min-width:4.6em;flex:none}
.xr{padding:.22em 0;line-height:1.22;font-weight:500}
.xr:before{content:'+ ';font-weight:900}
.ft{border-bottom:0!important}
.ft>div:first-child{flex:1;font:500 24px/1.45 'Archivo'}
.ft b{font-weight:800}
.qr{width:150px;height:150px}
.qc{padding:20px!important;display:flex;align-items:center}
.credit{color:${fg}}
</style><div class="p"><div class="g">
<div class="r hd"><div>${e.host}</div><div>${e.kicker}</div></div>
<div class="r"><div class="ti"><div id="t">${lines(e.title)}</div></div></div>
<div class="r in"><div class="ac"><div class="lb">Date</div><div class="bv">${e.dowS} ${e.monS} ${e.day}</div></div><div><div class="lb">Time</div><div class="bv">${e.time || 'All day'}</div></div>${e.price ? `<div><div class="lb">Entry</div><div class="bv">${e.price}</div></div>` : ''}</div>
<div class="r mid">${mid.replace(/<div class="cl/g, '<div style="padding:22px 26px" class="cl')}</div>
<div class="r ft"><div><b>${e.address}</b><br>${dot(sched || extra ? e.note : '', e.contact)}${e.sponsors.length ? `<br>With ${e.sponsors.join(', ')}` : ''}</div>${e.link ? `<div class="qc">${await qrBox(e, fg, bg)}</div>` : ''}</div>
</div>${CREDIT}</div>${FIT(916, ns + nx > 5 ? 260 : 360, 'shared', 210)}`;
  },

  // CUTOUT: the photo shows through the letters of the name
  async cutout(e, dark) {
    const c = col(e);
    const bg = dark ? '#0D0D0D' : '#F1EEE7', fg = dark ? '#F1EEE7' : '#151515', acc = dark ? c.aLight : c.aText;
    const words = e.title.join(' ').split(' ');
    const veil = dark ? 'linear-gradient(rgba(255,255,255,.3),rgba(255,255,255,.3))' : 'linear-gradient(rgba(0,0,0,.18),rgba(0,0,0,.18))';
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.top{position:absolute;left:60px;right:60px;top:56px;display:flex;justify-content:space-between;font:700 22px 'Archivo';letter-spacing:.16em;text-transform:uppercase;border-bottom:3px solid ${fg};padding-bottom:16px}
#t{position:absolute;left:58px;top:130px;font-family:'Anton';text-transform:uppercase;line-height:.88;letter-spacing:.005em;color:transparent;background:${veil},url('${e.photo}');background-size:cover;background-position:${e.pos};-webkit-background-clip:text;background-clip:text}
.foot{position:absolute;left:60px;right:60px;bottom:64px;height:200px;display:flex;gap:36px;align-items:flex-end;border-top:3px solid ${fg};padding-top:20px}
.foot>div{flex:1}
.dt{font:400 60px/1 'Anton';text-transform:uppercase;color:${acc}}
.sm{font:500 24px/1.4 'Archivo';margin-top:12px}
.qr{width:130px;height:130px;flex:none!important}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(words.length <= 4 ? words : e.title)}</div>
<div class="foot"><div><div class="dt">${e.dowS} ${e.monS} ${e.day}${e.time ? ` / ${e.time}` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price, e.contact)}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(964, 880, 'each', 420, `const tb=t.getBoundingClientRect();t.style.top=(124+Math.max(0,(1086-124-tb.height)/2))+'px';`)}`;
  },

  // INDEX: numbered spec sheet, room for every detail
  async index(e, dark) {
    const c = col(e);
    const bg = dark ? '#111214' : '#FAFAF8', fg = dark ? '#EEEEEE' : '#121212', acc = dark ? c.aLight : c.aText;
    const sec = [];
    sec.push(['When', `<b>${e.dow}, ${e.mon} ${e.day}</b>${e.time ? `<br>${e.time}` : ''}`]);
    sec.push(['Where', `<b>${e.address}</b>`]);
    if (e.price) sec.push(['Entry', `<b>${e.price}</b>`]);
    if (e.sched.length) sec.push(['Schedule', e.sched.map((r) => `<div class="sr"><span>${r.when}</span>${r.what}</div>`).join('')]);
    if (e.lineup.length) sec.push(['Lineup', e.lineup.map((r) => `<div>${r.name}${r.role ? ` <i>${r.role}</i>` : ''}</div>`).join('')]);
    if (e.note || e.extra.length) sec.push(['Good to know', [e.note, ...e.extra].filter(Boolean).map((x) => `<div>${x}</div>`).join('')]);
    if (e.contact) sec.push(['Contact', e.contact]);
    if (e.sponsors.length) sec.push(['Sponsors', e.sponsors.join(', ')]);
    const n = e.sched.length + e.lineup.length + e.extra.length + sec.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Space Grotesk'}
.bar{position:absolute;left:0;right:0;top:0;height:16px;background:${c.a}}
.top{position:absolute;left:60px;right:60px;top:56px;display:flex;justify-content:space-between;font:500 21px 'Space Mono';text-transform:uppercase;letter-spacing:.04em}
#t{position:absolute;left:56px;top:104px;font-family:'Space Grotesk';font-weight:700;line-height:.98;letter-spacing:-.045em}
.kick{position:absolute;left:60px;font:500 26px 'Space Grotesk';color:${acc}}
.secs{position:absolute;left:60px;right:60px;bottom:66px;overflow:hidden}
.s{display:flex;border-top:2px solid ${fg};padding:.45em 0 .5em;line-height:1.3}
.s .k{width:8.4em;flex:none;font-family:'Space Mono';font-size:.62em;text-transform:uppercase;letter-spacing:.04em;padding-top:.3em}
.s .k em{font-style:normal;color:${acc};margin-right:.8em}
.s .v{flex:1}.s .v b{font-weight:700}.s .v i{font-style:normal;opacity:.6}
.sr span{display:inline-block;width:5.4em;font-weight:700}
.lk{display:flex;align-items:center;gap:.8em}
.qr{width:4.4em;height:4.4em;flex:none}
.credit{color:${fg}}
</style><div class="p"><div class="bar"></div>
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="secs" data-fit="${n <= 8 ? 32 : n <= 14 ? 28 : 24}">
${sec.map(([k, v], i) => `<div class="s"><div class="k"><em>${String(i + 1).padStart(2, '0')}</em>${k}</div><div class="v">${v}</div></div>`).join('')}
${e.link ? `<div class="s"><div class="k"><em>${String(sec.length + 1).padStart(2, '0')}</em>Link</div><div class="v lk">${await qrBox(e, fg, bg)}<b>${e.url}</b></div></div>` : ''}
</div>
${CREDIT}</div>${FIT(960, n > 12 ? 190 : 270, 'shared', 150, `const tb=t.getBoundingClientRect();document.querySelector('.secs').style.top=(tb.bottom+34)+'px';`)}`;
  },

  // DIPLOMA: certificate for ceremonies, awards and graduations
  async diploma(e, dark) {
    const c = col(e);
    const bg = dark ? c.ink : '#F6F1E4', fg = dark ? '#F1E9D6' : '#1E1A14', acc = dark ? c.aLight : c.aText;
    let star = '';
    for (let i = 0; i < 48; i++) { const r = i % 2 ? 46 : 50, a = i * Math.PI / 24; star += `${i ? ',' : ''}${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`; }
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Cormorant Garamond'}
.b1{position:absolute;inset:34px;border:3px solid ${acc}}
.b2{position:absolute;inset:48px;border:1px solid ${acc}}
.b3{position:absolute;inset:56px;border:1px solid ${rgba(acc, .45)}}
.col{position:absolute;left:110px;right:110px;top:120px;bottom:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.host{font:600 24px 'Cormorant Garamond';letter-spacing:.34em;text-transform:uppercase;margin-left:.34em}
.pres{font:italic 500 34px 'Cormorant Garamond';color:${acc};margin:14px 0 26px}
#t{font-family:'Cormorant Garamond';font-weight:600;line-height:.98;letter-spacing:-.01em}
#t .ln{margin:0 auto}
.orn{display:flex;align-items:center;gap:16px;margin:30px 0 24px;color:${acc}}
.orn i{display:block;width:130px;border-top:1.5px solid currentColor}
.orn b{width:10px;height:10px;background:currentColor;transform:rotate(45deg)}
.with{font:italic 500 31px/1.35 'Cormorant Garamond';max-width:820px}
.with small{display:block;font:600 18px 'Cormorant Garamond';font-style:normal;letter-spacing:.3em;text-transform:uppercase;color:${acc};margin-bottom:6px}
.when{font:500 36px/1.3 'Cormorant Garamond';margin-top:24px}
.sm{font:500 25px/1.45 'Cormorant Garamond';margin-top:8px;opacity:.9}
.foot{position:absolute;left:110px;right:110px;bottom:110px;height:200px;display:flex;align-items:center;justify-content:space-between}
.seal{width:190px;height:190px;clip-path:polygon(${star});background:${c.a};display:flex;align-items:center;justify-content:center}
.seal div{width:150px;height:150px;border-radius:50%;border:2px dashed ${rgba(c.aOn, .6)};color:${c.aOn};display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 22px 'Cormorant Garamond';letter-spacing:.24em;text-transform:uppercase}
.seal b{font:600 64px/1 'Cormorant Garamond';letter-spacing:0}
.sig{text-align:center;width:330px}
.sig .nm{font:italic 500 38px 'Cormorant Garamond';border-bottom:1.5px solid ${fg};padding-bottom:6px}
.sig small{display:block;font:600 16px 'Cormorant Garamond';letter-spacing:.3em;text-transform:uppercase;margin-top:10px;opacity:.75}
.qr{width:150px;height:150px}
.qe{width:190px;display:flex;justify-content:center}
.credit{color:${fg};bottom:60px}
</style><div class="p"><div class="b1"></div><div class="b2"></div><div class="b3"></div>
<div class="col">
<div class="host">${e.host}</div><div class="pres">${e.kicker}</div>
<div id="t">${lines(e.title)}</div>
<div class="orn"><i></i><b></b><i></i></div>
${e.lineup.length ? `<div class="with"><small>With</small>${e.lineup.map((r) => r.name).join(' &middot; ')}</div>` : ''}
<div class="when">${e.dow}, ${e.mon} ${e.day}${e.time ? ` at ${e.time}` : ''}</div>
<div class="sm">${e.address}${e.note || e.price || e.contact ? `<br>${dot(e.note, e.price, e.contact)}` : ''}</div>
</div>
<div class="foot"><div class="seal"><div>${e.monS}<b>${e.day}</b></div></div><div class="sig"><div class="nm">${e.host}</div><small>Hosted by</small></div><div class="qe">${await qrBox(e, fg, bg)}</div></div>
${CREDIT}</div>${FIT(820, e.lineup.length ? 250 : 320, 'shared', 150)}`;
  },

  // BULLETIN: community notice board flyer with tear off tabs
  async bulletin(e, dark) {
    const c = col(e);
    const page = dark ? '#0E0E0E' : c.a, paper = dark ? '#1C1C1E' : '#FFFFFF', fg = dark ? '#F2F2F2' : '#151515', acc = dark ? c.aLight : c.aText;
    const tab = e.contact || e.url || e.address, tl = tab.replace(/&[a-z#0-9]+;/gi, 'x').length;
    const fs = Math.max(14, Math.min(24, Math.round(212 / (tl * .56))));
    return `<style>${BASE}
.p{background:${page};color:${fg};font-family:'Archivo'}
.sh{position:absolute;left:90px;right:90px;top:70px;bottom:78px;background:${paper};box-shadow:0 20px 40px rgba(0,0,0,.28);display:flex;flex-direction:column}
.bd{flex:1;padding:58px 60px 30px;display:flex;flex-direction:column;min-height:0;position:relative}
.kick{font:900 38px 'Archivo';letter-spacing:.08em;text-transform:uppercase;color:${acc}}
#t{font-family:'Archivo';font-weight:900;line-height:.98;letter-spacing:-.03em;margin:16px 0 26px}
.price{position:absolute;right:56px;top:52px;background:${c.a};color:${c.aOn};font:900 28px 'Archivo';padding:10px 18px;border-radius:8px;text-transform:uppercase}
.when{font:800 52px/1.1 'Archivo';letter-spacing:-.01em}
.wh{font:500 36px/1.4 'Archivo';margin-top:14px}
.ls{margin-top:30px;font:500 34px/1.5 'Archivo'}
.ls div:before{content:'';display:inline-block;width:10px;height:10px;background:${acc};margin-right:14px;vertical-align:middle}
.bt{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
.host{font:700 26px 'Archivo'}
.qr{width:140px;height:140px;flex:none}
.tabs{height:230px;display:flex;border-top:2.5px dashed ${rgba(fg, .45)}}
.tabs div{flex:1;border-left:2.5px dashed ${rgba(fg, .45)};writing-mode:vertical-rl;transform:rotate(180deg);display:flex;align-items:center;justify-content:center;font:700 ${fs}px/1.15 'Archivo';white-space:nowrap}
.tabs div:last-child{border-left:0}
.tabs small{font:500 ${Math.max(13, fs - 6)}px 'Archivo';opacity:.7}
.credit{color:${dark ? '#F2F2F2' : c.aOn};bottom:26px}
</style><div class="p"><div class="sh"><div class="bd">
${e.price ? `<div class="price">${e.price}</div>` : ''}
<div class="kick">${e.kicker}</div>
<div id="t">${lines(e.title)}</div>
<div class="when">${e.dow}, ${e.monS} ${e.day}${e.time ? ` &middot; ${e.time}` : ''}</div>
<div class="wh">${e.address}${e.note ? `<br>${e.note}` : ''}</div>
${e.extra.length ? `<div class="ls">${e.extra.map((x) => `<div>${x}</div>`).join('')}</div>` : ''}
<div class="bt"><div class="host">${e.host}</div>${await qrBox(e, fg, paper)}</div>
</div><div class="tabs">${Array(8).fill(`<div><span>${tab}<br><small>${e.host}</small></span></div>`).join('')}</div></div>
${CREDIT}</div>${FIT(720, e.extra.length > 2 ? 300 : 380, 'shared', 190)}`;
  },

  // SCOREBOARD: game day board, lit figures and the teams
  async scoreboard(e, dark) {
    const c = col(e);
    const page = dark ? '#060606' : '#ECEAE5', pfg = dark ? '#F2F2F2' : '#151515';
    const lit = mix(c.a, '#FFFFFF', lum(c.a) < .16 ? .45 : .12);
    const pn = (l, v) => `<div class="pn"><small>${l}</small><div class="dg">${v}</div></div>`;
    const teams = e.lineup.length ? `<div class="tm">${e.lineup.map((r) => `<div class="t1"><b>${r.name}</b>${r.role ? `<small>${r.role}</small>` : ''}</div>`).join('')}</div>` : '';
    const sched = e.sched.length ? `<div class="sc" data-fit="${e.sched.length <= 3 ? 46 : 40}">${e.sched.map((r) => `<div><b>${r.when}</b><span>${r.what}</span></div>`).join('')}</div>` : '';
    return `<style>${BASE}
.p{background:${page};color:${pfg};font-family:'Barlow Condensed'}
.bd{position:absolute;left:50px;right:50px;top:50px;bottom:260px;background:#121212;border-radius:18px;padding:40px 46px;display:flex;flex-direction:column;gap:26px;color:#F4F4F4;${dark ? `box-shadow:0 0 0 3px ${rgba(lit, .35)}` : 'box-shadow:0 24px 40px rgba(0,0,0,.28)'}}
.hd{display:flex;justify-content:space-between;font:600 24px 'Barlow Condensed';letter-spacing:.24em;text-transform:uppercase;color:${lit}}
#t{font-family:'Bebas Neue';line-height:.92;letter-spacing:.01em;text-align:center}
#t .ln{margin:0 auto}
.pns{display:flex;gap:18px}
.pn{flex:1;text-align:center}
.pn small{display:block;font:600 20px 'Barlow Condensed';letter-spacing:.3em;text-transform:uppercase;opacity:.7;margin-bottom:8px}
.dg{background:#000;border-radius:10px;padding:14px 0 10px;font:700 104px/1 'Barlow Condensed';color:${lit};text-shadow:0 0 22px ${rgba(lit, .55)};box-shadow:inset 0 0 0 2px #262626;text-transform:uppercase;white-space:nowrap}
.tm{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.t1{background:#1E1E1E;border-radius:10px;padding:12px 18px;display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.t1 b{font:700 36px 'Barlow Condensed';text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t1 small{font:500 20px 'Barlow Condensed';opacity:.65;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.sc{flex:1;min-height:0;overflow:hidden;font-family:'Barlow Condensed';border-top:2px solid #2a2a2a;padding-top:10px}
.sc div{display:flex;gap:.8em;padding:.12em 0;line-height:1.2;text-transform:uppercase;font-weight:600}
.sc b{color:${lit};min-width:4.6em;font-weight:700}
.foot{position:absolute;left:60px;right:60px;bottom:66px;height:160px;display:flex;justify-content:space-between;align-items:center;gap:30px}
.ad{font:600 34px/1.15 'Barlow Condensed';text-transform:uppercase}
.ad small{display:block;font:500 25px/1.4 'Barlow Condensed';text-transform:none;opacity:.85;margin-top:6px}
.qr{width:140px;height:140px;flex:none}
.credit{color:${pfg}}
</style><div class="p"><div class="bd">
<div class="hd"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="pns">${pn('Month', e.monS)}${pn('Day', e.day)}${pn(e.dowS, e.time || 'All day')}</div>
${teams}${sched}
</div>
<div class="foot"><div class="ad">${e.address}<small>${dot(e.note, e.price, e.contact)}</small></div>${await qrBox(e, pfg, page)}</div>
${CREDIT}</div>${FIT(888, e.sched.length + e.lineup.length > 5 ? 170 : e.sched.length + e.lineup.length ? 240 : 380, 'shared', 200)}`;
  },

  // INITIAL: one giant first letter, the name set beneath
  async initial(e, dark) {
    const c = col(e);
    const bg = dark ? '#121212' : '#F4F1EA', fg = dark ? '#F4F1EA' : '#141414', acc = dark ? c.aLight : c.a;
    const ch = ((e.title.join(' ').replace(/&[a-z#0-9]+;/gi, '').match(/[A-Za-z0-9]/) || ['E'])[0]).toUpperCase();
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
#L{position:absolute;left:44px;top:40px;font:900 1000px/1 'Playfair Display';color:${acc};white-space:nowrap}
.top{position:absolute;left:60px;right:60px;font:600 21px/1.4 'DM Sans';letter-spacing:.2em;text-transform:uppercase;color:${dark ? c.aLight : c.aText}}
#t{position:absolute;left:58px;bottom:300px;font-family:'Playfair Display';font-weight:700;line-height:1;letter-spacing:-.015em}
#t .em{font-style:italic;font-weight:400}
.foot{position:absolute;left:60px;right:60px;bottom:66px;height:200px;border-top:3px solid ${fg};padding-top:22px;display:flex;gap:40px;align-items:flex-start}
.foot>div{flex:1}
.dt{font:700 40px/1.1 'Playfair Display'}
.sm{font:500 23px/1.45 'DM Sans';margin-top:10px}
.qr{width:136px;height:136px;flex:none!important}
.credit{color:${fg}}
</style><div class="p">
<div id="L">${ch}</div>
<div class="top">${dot(e.kicker, e.host)}</div>
<div id="t">${lines(e.title, em(e))}</div>
<div class="foot"><div><div class="dt">${e.dow}, ${e.monS} ${e.day}${e.time ? `, ${e.time}` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price, e.contact)}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(960, 280, 'shared', 150, `const L=document.getElementById('L');const tt=t.getBoundingClientRect().top;let z=1000;L.style.fontSize=z+'px';const fit=()=>{const r=L.getBoundingClientRect();const cap=r.height*.71;return {w:r.width,cap};};let m=fit();const k=Math.min(1,(tt-130)/m.cap, 960/m.w);z=z*k;L.style.fontSize=z+'px';L.style.top=(60-z*.235)+'px';document.querySelector('.top').style.top=(tt-50)+'px';`)}`;
  },

  // CHECKER: checkerboard bands, slab headline. Car shows, races, diners
  async checker(e, dark) {
    const c = col(e);
    const bg = dark ? '#141414' : '#F5EFE3', fg = dark ? '#F5EFE3' : '#1A1A1A', acc = dark ? c.aLight : c.aText;
    const chk = `conic-gradient(${fg} 25%,${bg} 0 50%,${fg} 0 75%,${bg} 0) 0 0/64px 64px`;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.ck{position:absolute;left:0;right:0;height:128px;background:${chk}}
.col{position:absolute;left:60px;right:60px;top:150px;bottom:340px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.hd{font:800 24px 'Archivo';letter-spacing:.22em;text-transform:uppercase;color:${acc}}
#t{font-family:'Alfa Slab One';line-height:1;letter-spacing:-.005em;margin:22px 0 28px}
#t .ln{margin:0 auto}
.band{align-self:stretch;margin:0 -60px;background:${c.a};color:${c.aOn};font:400 54px/1 'Alfa Slab One';padding:22px 0;text-transform:uppercase;letter-spacing:.01em}
.ad{font:600 36px/1.4 'Archivo';margin-top:30px}
.sm{font:500 28px/1.45 'Archivo';margin-top:6px;opacity:.9}
.sc{margin-top:22px;display:inline-grid;grid-template-columns:auto auto;gap:4px 22px;text-align:left;font:500 28px/1.3 'Archivo'}
.sc b{font-weight:800;color:${acc}}
.bt{position:absolute;left:0;right:0;bottom:-178px;display:flex;align-items:flex-end;justify-content:space-between;gap:30px;text-align:left}
.host{font:400 34px 'Alfa Slab One'}
.host small{display:block;font:500 21px 'Archivo';margin-top:6px;opacity:.8}
.qr{width:126px;height:126px;flex:none}
.credit{color:${fg};bottom:140px}
</style><div class="p"><div class="ck" style="top:0"></div><div class="ck" style="bottom:0"></div>
<div class="col">
<div class="hd">${e.kicker}</div>
<div id="t">${lines(e.title)}</div>
<div class="band">${e.dowS} ${e.monS} ${e.day}${e.time ? ` &middot; ${e.time}` : ''}</div>
<div class="ad">${e.address}</div>
${e.note || e.price ? `<div class="sm">${dot(e.note, e.price)}</div>` : ''}
${e.sched.length ? `<div class="sc">${e.sched.map((r) => `<b>${r.when}</b><span>${r.what}</span>`).join('')}</div>` : ''}
<div class="bt"><div class="host">${e.host}${e.contact || e.sponsors.length ? `<small>${dot(e.contact, e.sponsors.length ? 'With ' + e.sponsors.join(', ') : '')}</small>` : ''}</div>${await qrBox(e, fg, bg)}</div>
</div>${CREDIT}</div>${FIT(940, e.sched.length > 2 ? 230 : 330, 'shared', 170)}`;
  },

  // LETTER: a short letter on the host's letterhead
  async letter(e, dark) {
    const c = col(e);
    const bg = dark ? '#151413' : '#FBF8F1', fg = dark ? '#EDE7DB' : '#1D1B18', acc = dark ? c.aLight : c.aText;
    const paras = [`Join us on <b>${e.dow}, ${e.mon} ${e.day}</b>${e.time ? ` at <b>${e.time}</b>` : ''}. We will be at ${stop(e.address)}`];
    e.extra.forEach((x) => paras.push(stop(x)));
    if (e.note || e.price) paras.push([e.note && stop(e.note), e.price && `<b>${stop(e.price)}</b>`].filter(Boolean).join(' '));
    const n = paras.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Fraunces'}
.lh{position:absolute;left:90px;right:90px;top:72px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid ${acc};padding-bottom:22px}
.lh b{font:600 40px/1 'Fraunces';color:${acc};letter-spacing:-.01em}
.lh span{font:500 19px/1.55 'Inter';text-align:right;opacity:.85}
.kick{position:absolute;left:90px;top:206px;font:italic 400 32px 'Fraunces';color:${acc}}
#t{position:absolute;left:86px;top:258px;font-family:'Fraunces';font-weight:400;line-height:1;letter-spacing:-.03em}
#t .em{font-style:italic}
.body{position:absolute;left:90px;right:90px;bottom:300px;overflow:hidden;font-family:'Fraunces';line-height:1.42}
.body p+p{margin-top:.6em}
.body b{font-weight:600}
.sig{position:absolute;left:90px;right:90px;bottom:80px;display:flex;justify-content:space-between;align-items:flex-end}
.sig small{display:block;font:400 30px 'Fraunces';margin-bottom:10px}
.sig b{font:italic 400 54px/1 'Fraunces';color:${acc}}
.qr{width:140px;height:140px}
.credit{color:${fg}}
</style><div class="p">
<div class="lh"><b>${e.host}</b><span>${dot(e.contact, e.url)}</span></div>
<div class="kick">${e.kicker}</div>
<div id="t">${lines(e.title, em(e))}</div>
<div class="body" data-fit="${n <= 3 ? 46 : n <= 5 ? 42 : 36}">${paras.map((x) => `<p>${x}</p>`).join('')}</div>
<div class="sig"><div><small>See you there,</small><b>${e.host}</b></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(900, n > 4 ? 260 : 320, 'shared', 190, `document.querySelector('.body').style.top=(t.getBoundingClientRect().bottom+44)+'px';`)}`;
  },

  // BORDER: the details run round the edge like a frame
  async border(e, dark) {
    const c = col(e);
    const panel = dark ? '#111111' : '#F7F5F0', fg = dark ? '#F7F5F0' : '#141414';
    const run = `<span>${[e.host, e.kicker, `${e.dowS} ${e.monS} ${e.day}`, e.time].filter(Boolean).join(' &nbsp;&bull;&nbsp; ')} &nbsp;&bull;&nbsp; </span>`.repeat(6);
    const edge = (st) => `<div class="ed" style="${st}"><div class="in"><div>${run}</div></div></div>`;
    return `<style>${BASE}
.p{background:${c.a};color:${fg};font-family:'Space Grotesk'}
.ed{position:absolute;width:1350px;height:84px;transform-origin:0 0}
.ed .in{position:absolute;left:84px;right:84px;top:0;bottom:0;overflow:hidden;display:flex;align-items:center}
.ed .in div{white-space:nowrap;font:700 26px 'Space Grotesk';letter-spacing:.14em;text-transform:uppercase;color:${c.aOn}}
.pn{position:absolute;inset:84px;background:${panel};padding:50px 50px 70px;display:flex;flex-direction:column;gap:30px}
.ph{flex:1;min-height:0;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.sp{flex:1}
#t{font-family:'Space Grotesk';font-weight:700;line-height:.95;letter-spacing:-.045em}
.foot{display:flex;gap:30px;align-items:flex-end;border-top:3px solid ${fg};padding-top:22px}
.foot>div{flex:1}
.dt{font:700 38px/1.1 'Space Grotesk';letter-spacing:-.02em}
.sm{font:500 23px/1.45 'Space Grotesk';margin-top:8px}
.qr{width:124px;height:124px;flex:none!important}
.credit{color:${fg};bottom:96px}
</style><div class="p">
${edge('left:0;top:0;width:1080px')}${edge('left:1080px;top:0;transform:rotate(90deg)')}${edge('left:1080px;top:1350px;width:1080px;transform:rotate(180deg)')}${edge('left:0;top:1350px;transform:rotate(-90deg)')}
<div class="pn">
${e.hasPhoto ? `<div class="ph"><img src="${e.photo}"></div>` : '<div class="sp"></div>'}
<div id="t">${lines(e.title)}</div>
<div class="foot"><div><div class="dt">${e.dow}, ${e.mon} ${e.day}${e.time ? ` &middot; ${e.time}` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price, e.contact)}</div></div>${await qrBox(e, fg, panel)}</div>
</div>${CREDIT}</div>${FIT(812, e.hasPhoto ? 250 : 520, 'shared', e.hasPhoto ? 130 : 190)}`;
  },

  // MONTH: the whole month on a wall calendar, your day ringed
  async month(e, dark) {
    const c = col(e);
    const bg = dark ? '#121212' : '#F7F6F2', fg = dark ? '#F1F1F1' : '#151515', acc = dark ? c.aLight : c.aText;
    const y = +e.year, m = +e.monN - 1, first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), rows = Math.ceil((first + days) / 7);
    let cells = '';
    for (let i = 0; i < rows * 7; i++) { const d = i - first + 1; cells += `<div class="cd${d === +e.day ? ' on' : ''}">${d >= 1 && d <= days ? `<span>${d}</span>` : ''}</div>`; }
    const n = e.sched.length + e.extra.length;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'DM Sans'}
.top{position:absolute;left:60px;right:60px;top:56px;display:flex;justify-content:space-between;font:600 22px 'DM Sans';letter-spacing:.14em;text-transform:uppercase}
#t{position:absolute;left:57px;top:104px;font-family:'DM Sans';font-weight:700;line-height:1;letter-spacing:-.045em}
.cal{position:absolute;left:60px;right:60px;height:${rows > 5 ? 520 : 470}px;display:flex;flex-direction:column}
.ch{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid ${fg};padding-bottom:12px}
.ch b{font:700 40px 'DM Sans';letter-spacing:-.02em}.ch b span{color:${acc}}
.ch i{font:500 26px 'DM Sans';font-style:normal}
.wk,.gr{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}
.wk{font:600 18px 'DM Sans';letter-spacing:.16em;text-transform:uppercase;opacity:.6;padding:14px 0 6px}
.gr{flex:1;grid-auto-rows:1fr}
.cd{display:flex;align-items:center;justify-content:center;font:500 30px 'DM Sans';border-top:1px solid ${rgba(fg, .12)}}
.cd span{width:72px;height:72px;display:flex;align-items:center;justify-content:center;border-radius:50%}
.cd.on span{background:${c.a};color:${c.aOn};font-weight:700}
.info{position:absolute;left:60px;right:60px;bottom:66px;display:flex;gap:36px;align-items:flex-end}
.tx{flex:1;align-self:stretch;overflow:hidden;line-height:1.38}
.tx b{font-weight:700}
.sr{display:flex;gap:.7em}.sr b{min-width:5em;color:${acc}}
.xr:before{content:'';display:inline-block;width:.3em;height:.3em;border-radius:50%;background:${acc};margin-right:.6em;vertical-align:middle}
.tx .gap{height:.5em}
.qr{width:136px;height:136px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div class="top"><span>${e.host}</span><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="cal"><div class="ch"><b>${e.mon} <span>${e.year}</span></b><i>${e.dow}${e.time ? `, ${e.time}` : ''}</i></div>
<div class="wk">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div>${d}</div>`).join('')}</div><div class="gr">${cells}</div></div>
<div class="info"><div class="tx" data-fit="${n <= 2 ? 28 : n <= 5 ? 25 : 22}"><b>${e.address}</b><br>${dot(e.note, e.price, e.contact)}
${e.sched.length ? `<div class="gap"></div>${e.sched.map((r) => `<div class="sr"><b>${r.when}</b><span>${r.what}</span></div>`).join('')}` : ''}
${e.extra.length ? `<div class="gap"></div>${e.extra.map((x) => `<div class="xr">${x}</div>`).join('')}` : ''}</div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(960, 210, 'shared', 140, `const cal=document.querySelector('.cal'),ct=t.getBoundingClientRect().bottom+36;cal.style.top=ct+'px';document.querySelector('.info').style.top=(cal.getBoundingClientRect().bottom+34)+'px';`)}`;
  },

  // DUO: two colour halves, the headline sits across the seam
  async duo(e, dark) {
    const c = col(e);
    const tb = dark ? '#111111' : c.a, tf = dark ? '#F3F0E8' : c.aOn, bb = dark ? c.a : '#F3F0E8', bf = dark ? c.aOn : c.ink;
    return `<style>${BASE}
.p{font-family:'Syne'}
.L{position:absolute;inset:0}
.L1{background:${tb};color:${tf};clip-path:inset(0 0 675px 0)}
.L2{background:${bb};color:${bf};clip-path:inset(675px 0 0 0)}
.top{position:absolute;left:60px;right:60px;top:58px;display:flex;justify-content:space-between;font:700 24px 'Syne';letter-spacing:.08em;text-transform:uppercase}
.big{position:absolute;left:60px;top:130px;font:800 64px/1 'Syne';letter-spacing:-.02em}
#t,#t2{position:absolute;left:0;right:0;font-family:'Syne';font-weight:800;line-height:.98;letter-spacing:-.035em;text-align:center}
#t .ln,#t2 .ln{margin:0 auto}
.foot{position:absolute;left:60px;right:60px;bottom:62px;display:flex;gap:36px;align-items:flex-end}
.foot>div{flex:1}
.dt{font:800 46px/1.05 'Syne';letter-spacing:-.02em}
.sm{font:500 24px/1.45 'Inter';margin-top:10px}
.qr{width:136px;height:136px;flex:none!important}
.credit{color:${bf}}
</style><div class="p">
<div class="L L1"><div class="top"><span>${e.host}</span><span>${e.kicker}</span></div><div class="big">${e.dowS} ${e.monN}.${e.day.padStart(2, '0')}</div><div id="t">${lines(e.title)}</div></div>
<div class="L L2" id="L2"><div class="foot"><div><div class="dt">${e.dow}, ${e.mon} ${e.day}${e.time ? `<br>${e.time}` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price, e.contact)}</div></div>${await qrBox(e, bf, bb)}</div>
${CREDIT}</div></div>${FIT(960, 460, 'shared', 230, `const hh=t.getBoundingClientRect().height;t.style.top=(675-hh/2)+'px';const t2=t.cloneNode(true);t2.id='t2';document.getElementById('L2').appendChild(t2);`)}`;
  },

  // SPINE: the name runs up the side like a book spine
  async spine(e, dark) {
    const c = col(e);
    const bg = dark ? '#101010' : '#F2EFE8', fg = dark ? '#F2EFE8' : '#151515', acc = dark ? c.aLight : c.aText;
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
#t{position:absolute;left:0;top:0;transform-origin:0 0;font-family:'Anton';text-transform:uppercase;line-height:.92;letter-spacing:.005em}
#t .em{color:${acc}}
.pn{position:absolute;right:60px;top:60px;bottom:66px;display:flex;flex-direction:column;gap:26px}
.hd{display:flex;justify-content:space-between;font:700 21px 'Archivo';letter-spacing:.16em;text-transform:uppercase;border-bottom:3px solid ${fg};padding-bottom:14px}
.ph{flex:1;min-height:0;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:${e.pos};display:block}
.dbx{flex:1;display:flex;flex-direction:column;justify-content:center}
.dbx .m{font:400 120px/1 'Anton';text-transform:uppercase;color:${acc}}
.dbx .d{font:400 330px/.9 'Anton'}
.dt{font:400 52px/1.05 'Anton';text-transform:uppercase}
.dt span{color:${acc}}
.sm{font:500 24px/1.45 'Archivo'}
.bt{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.qr{width:128px;height:128px;flex:none}
.credit{color:${fg}}
</style><div class="p">
<div id="t">${lines(e.title, em(e))}</div>
<div class="pn" id="pn"><div class="hd"><span>${e.host}</span><span>${e.kicker}</span></div>
${e.hasPhoto ? `<div class="ph"><img src="${e.photo}"></div><div class="dt">${e.dowS} ${e.monS} ${e.day}${e.time ? ` <span>${e.time}</span>` : ''}</div>` : `<div class="dbx"><div class="m">${e.monS}</div><div class="d">${e.day}</div><div class="dt">${e.dow}${e.time ? ` <span>${e.time}</span>` : ''}</div></div>`}
<div class="bt"><div class="sm">${e.address}${e.note || e.price || e.contact ? `<br>${dot(e.note, e.price, e.contact)}` : ''}</div>${await qrBox(e, fg, bg)}</div></div>
${CREDIT}</div>${FIT(1226, 420, 'shared', 330, `const hh=t.getBoundingClientRect().height;t.style.transform='translate(56px,1290px) rotate(-90deg)';document.getElementById('pn').style.left=(56+hh+44)+'px';`)}`;
  },

  // SLICES: the photo cut into staggered strips
  async slices(e, dark) {
    const c = col(e);
    const bg = dark ? '#0F0F0F' : '#F2F0EA', fg = dark ? '#F2F0EA' : '#151515', acc = dark ? c.aLight : c.aText;
    const off = [0, 40, 80, 120];
    const strips = off.map((o, i) => `<div class="st" style="left:${60 + i * 245}px;top:${60 + o}px"><img src="${e.photo}" style="left:${-i * 245}px;top:${-o * .5}px"></div>`).join('');
    return `<style>${BASE}
.p{background:${bg};color:${fg};font-family:'Archivo'}
.st{position:absolute;width:225px;height:600px;overflow:hidden;background:${c.a}}
.st img{position:absolute;width:960px;height:660px;object-fit:cover;object-position:${e.pos}}
.hd{position:absolute;left:560px;right:60px;top:56px;text-align:right;font:700 21px/1.45 'Archivo';letter-spacing:.14em;text-transform:uppercase}
.hd span{color:${acc}}
#t{position:absolute;left:56px;top:822px;font-family:'Archivo';font-weight:900;line-height:.94;letter-spacing:-.04em}
.foot{position:absolute;left:60px;right:60px;bottom:62px;display:flex;gap:36px;align-items:flex-end;border-top:3px solid ${fg};padding-top:20px}
.foot>div{flex:1}
.dt{font:900 36px/1.1 'Archivo';letter-spacing:-.02em}
.dt span{color:${acc}}
.sm{font:500 23px/1.45 'Archivo';margin-top:8px}
.qr{width:120px;height:120px;flex:none!important}
.credit{color:${fg}}
</style><div class="p">${strips}
<div class="hd">${e.host}<br><span>${e.kicker}</span></div>
<div id="t">${lines(e.title)}</div>
<div class="foot"><div><div class="dt">${e.dow}, ${e.mon} ${e.day}${e.time ? ` <span>${e.time}</span>` : ''}</div><div class="sm">${e.address}<br>${dot(e.note, e.price, e.contact)}</div></div>${await qrBox(e, fg, bg)}</div>
${CREDIT}</div>${FIT(960, 220, 'shared', 150, `const fb=document.querySelector('.foot').getBoundingClientRect().top,hh=t.getBoundingClientRect().height;t.style.top=(800+Math.max(0,(fb-800-hh)/2))+'px';`)}`;
  },
};

const M = (name, fits, needs, needsAny) => ({ name, fits, needs: needs || [], needsAny: needsAny || [] });
Object.assign(P.META, {
  letterboard: M('Letterboard', { note: 1, price: 1, contact: 1, qr: 1, extra: 3 }),
  riso: M('Riso', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
  gallery: M('Gallery', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
  orbit: M('Orbit', { note: 1, price: 1, contact: 1, qr: 1 }),
  numbers: M('Numbers', { note: 1, price: 1, contact: 1, qr: 1 }),
  pill: M('Pill', { photo: 1, note: 1, price: 1, contact: 1, qr: 1, extra: 4 }),
  block: M('Block', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 7, extra: 5, list: 10 }),
  cutout: M('Cutout', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
  index: M('Index', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 7, extra: 5, lineup: 5, list: 10 }),
  diploma: M('Diploma', { note: 1, price: 1, contact: 1, qr: 1, lineup: 4 }),
  bulletin: M('Bulletin', { note: 1, price: 1, contact: 1, qr: 1, extra: 4 }),
  scoreboard: M('Scoreboard', { note: 1, price: 1, contact: 1, qr: 1, sched: 5, lineup: 4, list: 5 }),
  initial: M('Initial', { note: 1, price: 1, contact: 1, qr: 1 }),
  checker: M('Checker', { note: 1, price: 1, contact: 1, sponsors: 1, qr: 1, sched: 4 }),
  letter: M('Letter', { note: 1, price: 1, contact: 1, qr: 1, extra: 5 }),
  border: M('Border', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }),
  month: M('Month', { note: 1, price: 1, contact: 1, qr: 1, sched: 5, extra: 3, list: 6 }),
  duo: M('Duo', { note: 1, price: 1, contact: 1, qr: 1 }),
  spine: M('Spine', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }),
  slices: M('Slices', { photo: 1, note: 1, price: 1, contact: 1, qr: 1 }, ['photo']),
});
['letterboard', 'spine', 'diploma', 'checker', 'cutout'].forEach((k) => { P.META[k].lines = 4; });
Object.assign(P.STYLES, S);
})();
