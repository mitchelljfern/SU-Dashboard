// Renders the 20 sample gyms with Playwright to check layouts after a design change.
// Setup (outside the repo): npm i playwright @fontsource/{archivo,plus-jakarta-sans,oswald,inter-tight,bricolage-grotesque,manrope,figtree}
// and put the Unsplash photos named in samples.js in IMG. Then: NODE_PATH=... node render-samples.js [ids...] [--wide]
// Writes OUT/<id>-<w>.jpg and OUT/s-<id>.html, and prints copy-rule and layout problems.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const L=require('./lib');
const IMG=process.env.IMG||'/tmp/gp/', FONTS=process.env.FONTS||'/tmp/gp/node_modules/@fontsource', OUT=process.env.OUT||'/tmp/gp/s3';
L.BASE='file://'+IMG; L.fontUrl=(pkg,w)=>`file://${FONTS}/${pkg}/files/${pkg}-latin-${w}-normal.woff2`;
fs.mkdirSync(OUT,{recursive:true});
const S=require('./samples');const build=require('./build.js');const P=require('./prompt.js');
const args=process.argv.slice(2);const wide=args.includes('--wide');const ids=args.filter(a=>!a.startsWith('--'));
const list=(Array.isArray(S)?S:S.samples).filter(s=>!ids.length||ids.includes(s.id));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const s of list){const pr=P.check(s.copy,s.input);if(pr.length)console.log('COPY',s.id,pr);
 const {html}=build(s.input,s.copy,{design:s.design,theme:s.theme,today:'Wed'});
 const file=path.join(OUT,`s-${s.id}.html`);fs.writeFileSync(file,html);
 for(const w of (wide?[2560]:[1440,390])){
  const p=await b.newPage({viewport:{width:w,height:w>500?900:844},deviceScaleFactor:w>500?1:2});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+file);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const out=[];const W=innerWidth;
   if(document.documentElement.scrollWidth>W)out.push('page overflow '+(document.documentElement.scrollWidth-W));
   for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.display==='none'||cs.position==='fixed')continue;
    const rc=el.getBoundingClientRect();if(rc.width&&rc.right>W+1&&!el.closest('[style*=overflow],.mq'))out.push('wide '+el.tagName+'.'+el.className+' '+Math.round(rc.right-W));
    if(/^(H1|H2|H3|P|A|BUTTON|SPAN|LI)$/.test(el.tagName)&&el.scrollWidth>el.clientWidth+1&&cs.overflow!=='visible'&&cs.overflowX!=='auto')out.push('clip '+el.tagName+' '+el.textContent.slice(0,30));}
   for(const h of document.querySelectorAll('h1,h2')){if(!h.offsetParent)continue;const rg=document.createRange();rg.selectNodeContents(h);const tops=new Set([...rg.getClientRects()].filter(r=>r.width>2).map(r=>Math.round(r.bottom/8)));const n=tops.size;
    if(n>(h.tagName==='H1'?(innerWidth<500?4:2):(innerWidth<500?3:2)))out.push(h.tagName+' '+n+' lines: '+h.textContent.slice(0,40));}
   return [...new Set(out)].slice(0,12);});
  if(r.length||errs.length)console.log('LAYOUT',s.id,w,r,errs);
  const o=OUT;
  if(w<500){await p.screenshot({path:`${o}/${s.id}-390-top.jpg`,quality:82,type:'jpeg'});await p.addStyleTag({content:'.bn{display:none!important}body{padding-bottom:0!important}'});}
  await p.screenshot({path:`${o}/${s.id}-${w}.jpg`,fullPage:true,quality:80,type:'jpeg'});await p.close();}
 console.log('ok',s.id,s.design,s.theme);}
await b.close();})();
