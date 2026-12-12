// Smoke test: load all sources in a stub DOM, evaluate every article, check references.
// Usage: node tools/smoke.js            (from web3-handbook/)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sh = fs.readFileSync(path.join(root, 'build.sh'), 'utf8');
const ls = pre => fs.readdirSync(path.join(root, 'src')).filter(f => f.startsWith(pre) && f.endsWith('.js')).sort().map(f => 'src/' + f);
const files = ['src/core.js', 'src/labs-a.js', 'src/labs-b.js', 'src/labs-c.js', ...ls('labs-m'), 'src/ch-intro.js', 'src/ch-a.js', 'src/ch-b.js', 'src/ch-c.js', 'src/ch-d.js', ...ls('sub-m'), ...ls('stage-'), 'src/desk.js'];
const stubEl = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
const ctx = { console, document: stubEl, window: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), unescape, encodeURIComponent, performance: { now: () => 0 }, setTimeout, clearTimeout, setInterval, clearInterval, matchMedia: () => ({ addEventListener() {} }) };
vm.createContext(ctx);
let src = '';
for (const f of files) src += fs.readFileSync(path.join(root, f), 'utf8') + '\n;\n';
src += `

function lintArt(html, id, problems) {
  const num = v => +v;
  for (const m of html.matchAll(/<svg class="fk-art" viewBox="0 0 (\\d+) (\\d+)"[^>]*>([\\s\\S]*?)<\\/svg>/g)) {
    const W = num(m[1]), Hh = num(m[2]); let body = m[3];
    if (!/data-mw/.test(body)) continue;              // hand-written raw SVG from before the kit: not linted
    const P = msg => problems.push(id + ': figure (' + W + 'x' + Hh + ') ' + msg);
    if (W < 560 || W > 700) P('width should be 560-700');
    if (Hh > 460) P('height should be <= 460');
    body = body.replace(/<g transform="translate\\([^"]*\\) scale\\([^"]*\\)"[^>]*>[\\s\\S]*?<\\/g>/g, '');
    const rects = [];
    for (const r of body.matchAll(/<rect x="([\\d.-]+)" y="([\\d.-]+)" width="([\\d.-]+)" height="([\\d.-]+)"([^>]*)>/g)) {
      const [x, y, w, h] = [r[1], r[2], r[3], r[4]].map(num), attr = r[5];
      const zone = /fill-opacity="\\.55"/.test(attr), label = /fill="var\\(--paper\\)" stroke="var\\(--rule\\)" stroke-width="1"\\//.test(attr) && /rx="6"/.test(attr);
      rects.push({ x, y, w, h, zone, label });
      if (x < -1 || y < -1 || x + w > W + 1 || y + h > Hh + 1) P('shape outside the canvas at (' + x + ',' + y + ')');
    }
    const boxes = rects.filter(r => !r.zone);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const ow = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oh = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ow > 3 && oh > 3) {
        const inA = b.x >= a.x - 1 && b.y >= a.y - 1 && b.x + b.w <= a.x + a.w + 1 && b.y + b.h <= a.y + a.h + 1, inB = a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
        if (!inA && !inB) P('boxes overlap near (' + Math.round(Math.max(a.x, b.x)) + ',' + Math.round(Math.max(a.y, b.y)) + ')');
      }
    }
    const tw = (str, size) => [...str].reduce((t, c) => t + (/[\\u2e80-\\u9fff\\uff00-\\uffef]/.test(c) ? size : size * 0.58), 0);
    for (const t of body.matchAll(/<text x="([\\d.-]+)" y="([\\d.-]+)"([^>]*)>([\\s\\S]*?)<\\/text>/g)) {
      const x = num(t[1]), y = num(t[2]), attr = t[3], fs = num((attr.match(/font-size="([\\d.]+)"/) || [0, 13])[1]), anc = (attr.match(/text-anchor="(\\w+)"/) || [0, 'start'])[1];
      const mw = num((attr.match(/data-mw="([\\d.]+)"/) || [0, 1e9])[1]), hasBox = /data-bx=/.test(attr);
      const lines = t[4].split(/<tspan[^>]*>/).filter(Boolean).map(l => l.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, 'x'));
      const wid = Math.min(Math.max(...lines.map(l => tw(l, fs))), mw), hgt = lines.length * fs * 1.32;
      const x0 = anc === 'middle' ? x - wid / 2 : anc === 'end' ? x - wid : x, x1 = x0 + wid, y0 = y - fs, y1 = y0 + hgt;
      if (fs < 11) P('text smaller than 11px: ' + lines[0].slice(0, 12));
      if (x0 < -1 || x1 > W + 1 || y0 < -2 || y1 > Hh + 2) P('text outside the canvas: ' + lines[0].slice(0, 12));
      if (!hasBox) for (const b of boxes) {
        const ow = Math.min(x1, b.x + b.w) - Math.max(x0, b.x), oh = Math.min(y1, b.y + b.h) - Math.max(y0, b.y);
        const inside = x0 >= b.x - 1 && x1 <= b.x + b.w + 1 && y0 >= b.y - 3 && y1 <= b.y + b.h + 3;
        if (ow > 4 && oh > 4 && !inside && !b.label) { P('text crosses a box edge: ' + lines[0].slice(0, 12)); break; }
      }
    }
    for (const p of body.matchAll(/<path d="(M[^"]+)" fill="none"/g)) for (const n of p[1].matchAll(/(-?[\\d.]+) (-?[\\d.]+)/g)) { if (num(n[1]) < -1 || num(n[1]) > W + 1 || num(n[2]) < -1 || num(n[2]) > Hh + 1) { P('line leaves the canvas'); break; } }
    if (!/aria-label="[^"]{4,}"/.test(m[0])) P('missing aria-label');
  }
}

const okRef = (r, mod) => { const ids = Array.isArray(r) ? r : r ? [r] : []; return ids.length > 0 && ids.every(x => H.byId[x] && (!mod || H.byId[x].mod === mod)); };
const range = (n, lo, hi) => n >= lo && n <= hi;
function checkSummary(c, problems) {
  const d = c.sum || {}, P = m => problems.push(c.id + ': summary ' + m);
  const core = (d.core || []).flatMap(g => g[1] || []);
  if (!range(core.length, 8, 12)) P('core has ' + core.length + ' items (8-12)');
  core.forEach(([t, r], i) => { if (!t || !okRef(r, c.mod)) P('core ' + (i + 1) + ' needs text and a ref inside the module'); });
  if (!range((d.mistakes || []).length, 5, 8)) P('mistakes has ' + (d.mistakes || []).length + ' (5-8)');
  (d.mistakes || []).forEach(([a, b, r], i) => { if (!a || !b || !okRef(r, c.mod)) P('mistake ' + (i + 1) + ' needs both sides and a ref inside the module'); });
  if (!range((d.pitfalls || []).length, 5, 8)) P('pitfalls has ' + (d.pitfalls || []).length + ' (5-8)');
  (d.pitfalls || []).forEach((p, i) => { if (!p.t || !p.sym || !p.cause || !p.fix || !okRef(p.ref, c.mod)) P('pitfall ' + (i + 1) + ' needs t, sym, cause, fix and a ref inside the module'); });
  if (!range((d.cando || []).length, 3, 5)) P('cando has ' + (d.cando || []).length + ' (3-5)');
  if (!H.byId[c.mod + '-quiz']) P('module has no stage quiz');
}
function checkInterview(c, problems) {
  const L = c.iq || [], P = m => problems.push(c.id + ': interview ' + m), general = c.track === 'all';
  if (!c.track || !(general || [].concat(c.track).every(id => TRACKS.some(t => t.id === id)))) P('unknown track ' + c.track);
  const dom = JOB_DOMAINS.find(d => d.bank === c.id);
  if (!general && !dom) P('no JOB_DOMAINS entry');
  if (dom) {
    if (String(dom.tracks) !== String([].concat(c.track))) P('track should be ' + dom.tracks);
    for (const x of L) if (!dom.roles.some(r => r.n === x.g)) P('group ' + x.g + ' is not a role of ' + dom.name);
    for (const r of dom.roles) if (L.filter(x => x.g === r.n).length < (dom.roles.length === 1 ? 20 : 3)) P('role ' + r.n + ' has too few questions');
  }
  const min = general ? 30 : 22, max = general ? 36 : 30;
  if (!range(L.length, min, max)) P(L.length + ' questions (' + min + '-' + max + ')');
  L.forEach((x, i) => {
    const Q = m => P('Q' + (i + 1) + ' ' + m);
    if (!x.q) Q('no question');
    if (!IQ_LV.includes(x.lv)) Q('level ' + x.lv);
    if (!IQ_TYPE.includes(x.type)) Q('type ' + x.type);
    if (!range((x.pts || []).length, 3, 5)) Q('needs 3-5 points');
    if (!range((x.fu || []).length, 1, 3)) Q('needs 1-3 follow-ups');
    if (!x.trap) Q('no trap');
    if (!okRef(x.ref)) Q('bad ref ' + x.ref);
  });
  const share = lv => L.filter(x => x.lv === lv).length / (L.length || 1);
  if (share('初') < 0.25 || share('中') < 0.25 || share('高') < 0.12) P('level mix should be about 4:4:2');
  if (!general) for (const t of ['系统设计', '场景排障']) if (L.filter(x => x.type === t).length < 3) P('needs at least 3 ' + t + ' questions');
}
const problems = [];
const ids = new Set(H.ch.map(c => c.id));
for (const c of H.ch) {
  const html = typeof c.html === 'function' ? c.html() : c.html;
  if (!c.title) problems.push(c.id + ': missing title');
  for (const m of html.matchAll(/data-lab="([^"]+)"/g)) if (!H.labs[m[1]]) problems.push(c.id + ': unknown lab ' + m[1]);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) { const t = m[1]; if (t.startsWith('lab-') ? !H.labs[t.slice(4)] : !ids.has(t) && !['labs','glossary','home','roles'].includes(t)) problems.push(c.id + ': broken link #' + t); }
  lintArt(html, c.id, problems);
  if (c.kind === 'stage') { c._kb = (html.length / 1024).toFixed(1); const n = (html.match(/class="quiz"/g) || []).length; if (n < 6) problems.push(c.id + ': stage quiz has only ' + n + ' questions'); for (const m of html.matchAll(/data-a="(\\d+)"><div class="qq">[\\s\\S]*?<div class="qo">([\\s\\S]*?)<\\/div>/g)) if (+m[1] >= (m[2].match(/data-qi=/g) || []).length) problems.push(c.id + ': answer index out of range'); }
  else if (c.kind === 'summary') { c._kb = (html.length / 1024).toFixed(1); checkSummary(c, problems); }
  else if (c.kind === 'interview') { c._kb = (html.length / 1024).toFixed(1); checkInterview(c, problems); }
  else if (c.sub > 0) {
    if (!/class="quiz"/.test(html)) problems.push(c.id + ': no quiz');
    if (!/class="mmd"/.test(html)) problems.push(c.id + ': no diagram');
    if (!c.desc) problems.push(c.id + ': no desc');
    c._kb = (html.length / 1024).toFixed(1);
  }
}
for (const m of H.ch.filter(c => c.mod && c.sub === 0 && c.mod !== 'm16')) if (!H.byId[m.mod + '-sum']) problems.push(m.mod + ': module has no chapter summary');
for (const t of TRACKS) if (!H.ch.some(c => c.kind === 'interview' && [].concat(c.track).includes(t.id))) problems.push('track ' + t.id + ': no interview bank');
for (const d of JOB_DOMAINS) {
  if (!H.byId[d.bank]) problems.push('domain ' + d.id + ': no bank ' + d.bank);
  for (const r of d.roles) {
    const P = m => problems.push('role ' + r.n + ': ' + m);
    if (!TRACKS.some(t => t.id === r.tr)) P('unknown track ' + r.tr);
    if (!d.tracks.includes(r.tr)) P('track ' + r.tr + ' missing from domain tracks');
    for (const m of r.mods) if (!H.byId[m] || H.byId[m].sub) P('unknown module ' + m);
    for (const x of r.proj) if (!H.byId[x]) P('unknown article ' + x);
    if (!['多', '中', '少'].includes(r.freq)) P('freq ' + r.freq);
    if (!r.req.length || !r.can.length || !r.src.length || !r.test) P('missing req/can/src/test');
  }
}
for (const [id, L] of Object.entries(H.labs)) { if (!H.byId[L.ch]) problems.push('lab ' + id + ': unknown chapter ' + L.ch); if (typeof L.mount !== 'function') problems.push('lab ' + id + ': no mount'); }
const subs = H.ch.filter(c => c.sub > 0).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
console.log('articles:', H.ch.length, 'sub-articles:', subs.length, 'labs:', Object.keys(H.labs).length, 'diagrams:', H.mmd.length, 'terms:', H.terms.length);
console.log(subs.map(c => c.id + ' ' + c._kb + 'KB ' + (c.nav || '')).join('\\n'));
console.log(problems.length ? 'PROBLEMS:\\n' + problems.join('\\n') : 'OK: no problems');
`;
try { vm.runInContext(src, ctx, { filename: 'bundle.js' }); } catch (e) { console.error('RUNTIME ERROR:', e.stack); process.exit(1); }
