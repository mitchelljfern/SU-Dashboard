// build(input, copy, {design, theme, today}) -> full HTML for one preview.
// Sections the gym has no data for are removed after the design renders.
const normalize = require('./normalize');
const T = { dojo: require('./t_dojo'), foundry: require('./t_foundry'), stillwater: require('./t_stillwater'), pulse: require('./t_pulse'), eastside: require('./t_eastside') };
const DROP = { coaches: ['coaches', 'team', 'teachers'], plans: ['plans', 'pricing'] };
module.exports = function build(input, copy, opts = {}) {
  const d = normalize(input, copy, opts);
  if (opts.design) d.design = opts.design;
  let html = (T[d.design] || T.eastside)(d, opts.theme === 'dark' ? 'dark' : 'light');
  for (const [k, ids] of Object.entries(DROP)) {
    if (d.has[k]) continue;
    for (const id of ids) {
      html = html.replace(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`), '');
      html = html.replace(new RegExp(`<a[^>]*href="#${id}"[^>]*>[^<]*</a>`, 'g'), '');
    }
  }
  // Long headlines from real gyms: shrink the hero h1 until it fits the line budget (2 on desktop, 4 on phones).
  const FIT = `<script>(function(){function lines(h){var r=document.createRange();r.selectNodeContents(h);var s={};[].forEach.call(r.getClientRects(),function(c){if(c.width>2)s[Math.round(c.bottom/8)]=1});return Object.keys(s).length}
function fit(){var h=document.querySelector('h1');if(!h)return;h.style.fontSize='';var max=innerWidth<500?4:2,base=parseFloat(getComputedStyle(h).fontSize),f=base;while(lines(h)>max&&f>base*.6){f*=.95;h.style.fontSize=f+'px'}}
document.fonts.ready.then(fit);addEventListener('resize',fit)})()</script>`;
  html = html.replace('</body>', FIT + '</body>');
  return { html, d };
};
