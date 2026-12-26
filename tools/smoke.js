// Smoke test: load all sources in a stub DOM, evaluate every article, check references.
// Usage: node tools/smoke.js            (from web3-handbook/)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sh = fs.readFileSync(path.join(root, 'build.sh'), 'utf8');
const ls = pre => fs.readdirSync(path.join(root, 'src')).filter(f => f.startsWith(pre) && f.endsWith('.js')).sort().map(f => 'src/' + f);
const files = ['src/core.js', 'src/labs-a.js', 'src/labs-b.js', 'src/labs-c.js', ...ls('labs-m'), 'src/ch-intro.js', ...ls('sub-m'), ...ls('stage-'),'src/job-history.js','src/practice.js', 'src/desk.js'];
const stubEl = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
const ctx = { console, document: stubEl, window: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), unescape, encodeURIComponent, performance: { now: () => 0 }, setTimeout, clearTimeout, setInterval, clearInterval, matchMedia: () => ({ addEventListener() {} }) };
vm.createContext(ctx);
ctx.DOCS = { 'README.md': fs.readFileSync(path.join(root, 'README.md'), 'utf8'), 'build.sh': sh };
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
function checkQs(L, P) {
  L.forEach((x, i) => {
    const Q = m => P('Q' + (i + 1) + ' ' + m);
    if (!x.q) Q('no question');
    if (!IQ_LV.includes(x.lv)) Q('level ' + x.lv);
    if (!IQ_TYPE.includes(x.type)) Q('type ' + x.type);
    if (!range((x.pts || []).length, 3, 7)) Q('needs 3-7 points');
    if (!range((x.fu || []).length, 1, 4)) Q('needs 1-4 follow-ups');
    if (!x.trap) Q('no trap');
    if (!okRef(x.ref)) Q('bad ref ' + x.ref);
  });
  const qs = new Set(); for (const x of L) { if (qs.has(x.q)) P('duplicate question ' + x.q.slice(0, 20)); qs.add(x.q); }
}
const ROLE_QS = { '多': [18, 20], '中': [12, 15], '少': [10, 12] };
/* one-title articles (def.duties, no def.titles) */
const TITLE_QS = { '多': [12, 18], '中': [10, 18], '少': [8, 18] }; // merged two-title articles run up to 18
function checkInterview(c, problems) {
  const L = c.iq || [], P = m => problems.push(c.id + ': interview ' + m), general = c.track === 'all';
  if (!c.track || !(general || [].concat(c.track).every(id => TRACKS.some(t => t.id === id)))) P('unknown track ' + c.track);
  checkQs(L, P);
  const share = lv => L.filter(x => x.lv === lv).length / (L.length || 1);
  if (c.indMap) {
    for (const d of INDUSTRY_DEFS) { const Q = m => P('industry ' + d.ind + ': ' + m); if (!JOB_INDUSTRIES.some(x => x.id === d.ind)) Q('unknown industry'); if (!range((d.common || []).length, 5, 8)) Q((d.common || []).length + ' common questions (5-8)'); checkQs(d.common || [], Q); }
    for (const x of JOB_INDUSTRIES) if (!INDUSTRY_DEFS.some(d => d.ind === x.id)) P('industry ' + x.id + ' has no section');
    return;
  }
  if (c.dom) {
    const d = JOB_DOMAINS.find(x => x.id === c.dom);
    if (!d || d.mod !== c.id) return P('no JOB_DOMAINS entry with mod ' + c.id);
    if (!range(L.length, 5, 8)) P(L.length + ' common questions (5-8)');
    return;
  }
  if (c.role) {
    const r = roleOf(c.role), g = c.rg;
    if (!r) return P('unknown role ' + c.role);
    if (r.id !== c.id || r.dom.mod !== c.mod) P('role ' + r.n + ' should have id ' + c.id + ' in domain ' + c.mod);
    const one = !g.titles && !!g.duties;
    const [lo, hi] = (one ? TITLE_QS : ROLE_QS)[r.freq]; if (!range(L.length, lo, hi)) P(L.length + ' questions (' + lo + '-' + hi + ' for freq ' + r.freq + ')');
    if (share('初') < 0.15 || share('中') < 0.25 || share('高') < 0.15) P('level mix: need some of each level');
    if (L.filter(x => x.type === '系统设计' || x.type === '场景排障').length < 3) P('needs at least 3 system-design or troubleshooting questions');
    const rows = (k, v, lo, hi, w) => { if (!Array.isArray(v) || !range(v.length, lo, hi)) P(k + ' needs ' + lo + '-' + hi + ' items'); else if (w) v.forEach((x, i) => { if (!Array.isArray(x) || x.length !== w || x.some(y => y === '' || y == null)) P(k + ' row ' + (i + 1) + ' needs ' + w + ' cells'); }); };
    if (one) {
      const Q = m => P('title ' + r.n + ': ' + m);
      if (!r.grp) Q('role entry needs grp (nav group)');
      if (!r.en || !r.what || !g.not) Q('needs en, what, not');
      if (!Array.isArray(g.alias) || !g.alias.length) Q('needs alias');
      if (g.thin !== undefined && (typeof g.thin !== 'string' || !g.thin)) Q('thin must be a non-empty string');
      if (!Array.isArray(g.week) || !range(g.week.length, 3, 7)) Q('week needs 3-7 items');
      rows('duties', g.duties, 3, 8, 4);
      if (!Array.isArray(g.lv) || g.lv.length !== 2 || g.lv.some(x => !x)) Q('lv needs 2 items');
      if (g.jd || g.must || g.study) Q('one-title articles drop jd, must and study');
      if (!Array.isArray(r.src) || r.src.length < 3 || r.src.some(x => x.length !== 3 || !/^https?:/.test(x[1]) || !/^20[0-9][0-9]-[01][0-9]$/.test(x[2]) || x[2] < '2025-12')) Q('role src needs 3+ JDs [label, url, YYYY-MM] from 2025-12 on');
    } else rows('jd', g.jd, 5, 8, 3);
    rows('rounds', g.rounds, 4, 6, 4);
    rows('plan.focused', g.plan && g.plan.focused, 4, 6, 3); rows('plan.project', g.plan && g.plan.project, 4, 6, 3);
    for (const w of ['focused', 'project']) for (const x of (g.plan && g.plan[w]) || []) if (!okRef(x[2])) P('plan.' + w + ' bad ids ' + x[2]);
    rows('hands', g.hands, 1, 3); for (const h of g.hands || []) if (!h.t || !h.prompt || !h.ans || !(h.rubric || []).length) P('hands needs t, prompt, ans, rubric');
    rows('proj.best', g.proj && g.proj.best, 2, 5, 3); for (const x of (g.proj && g.proj.best) || []) if (!okRef(x[2])) P('proj bad ids ' + x[2]);
    if (!g.proj || !g.proj.resume) P('no resume example'); rows('proj.avoid', g.proj && g.proj.avoid, 3, 6);
    rows('mock.turns', g.mock && g.mock.turns, 8, 16); for (const t of (g.mock && g.mock.turns) || []) { if (!['面', '好', '差'].includes(t[0])) P('mock who ' + t[0]); if (t[0] !== '面' && !t[2]) P('mock answer needs a comment'); }
    if (!g.mock || !g.mock.scene || !g.mock.turns.some(t => t[0] === '好') || !g.mock.turns.some(t => t[0] === '差')) P('mock needs a scene and both good and bad answers');
    rows('ask', g.ask, 4, 7); rows('red', g.red, 3, 6); rows('check', g.check, 6, 12); rows('sources', g.sources, 4, 10, 2);
    if (g.en) P('English interview sections were removed (2026-12): drop en');
    if (g.titles) {
      rows('titles', g.titles, 1, 8);
      const tid = new Set();
      for (const t of g.titles) {
        const Q = m => P('title ' + (t.n || '?') + ': ' + m);
        if (!t.id || !/^[a-z0-9-]+$/.test(t.id) || tid.has(t.id)) Q('needs a unique ascii id'); tid.add(t.id);
        if (!t.n || !t.en || !t.who || !t.not) Q('needs n, en, who, not');
        if (!Array.isArray(t.alias) || !t.alias.length) Q('needs alias');
        if (t.thin !== undefined && (typeof t.thin !== 'string' || !t.thin)) Q('thin must be a non-empty string');
        if (!Array.isArray(t.week) || !range(t.week.length, 3, 5)) Q('week needs 3-5 items');
        if (!Array.isArray(t.duties) || !range(t.duties.length, 3, 5) || t.duties.some(x => !Array.isArray(x) || x.length !== 4 || x.some(y => !y))) Q('duties need 3-5 rows of 4');
        if (!Array.isArray(t.lv) || t.lv.length !== 2 || t.lv.some(x => !x)) Q('lv needs 2 items');
        if (!Array.isArray(t.must) || t.must.length !== 3) Q('must needs 3 questions');
        if (!okRef(t.study || [])) Q('bad study ids ' + t.study);
        if (!Array.isArray(t.src) || t.src.length < 3 || t.src.some(x => x.length !== 3 || !/^https?:/.test(x[1]) || !/^20[0-9][0-9]-[01][0-9]$/.test(x[2]) || x[2] < '2025-12')) Q('src needs 3+ JDs [label, url, YYYY-MM] from 2025-12 on');
      }
    }
    return;
  }
  if (!general) return P('a question bank must be the general bank (track all)');
  if (!range(L.length, 30, 36)) P(L.length + ' questions (30-36)');
  if (share('初') < 0.25 || share('中') < 0.25 || share('高') < 0.12) P('level mix should be about 4:4:2');
}
const problems = [];
const ids = new Set(H.ch.map(c => c.id));
if(ids.size!==H.ch.length) problems.push('duplicate chapter id');
for(const [mod,,,seq] of independentCourses){
  for(const [i,id] of seq.split(' ').entries()){
    const c=H.byId[id];
    if(['m28','m29','m30'].includes(mod) && c.html.split('class="practicum"').length!==2) problems.push('missing or duplicate practicum '+id);
    if(c.mod!==mod || c.sub!==i+1 || c.code!==mod.toUpperCase()+'.'+(i+1)) problems.push('course order '+id);
  }
}
for(const c of H.ch.filter(c=>c.workshop)){
  if(!H.labs['work-'+c.id] || !c.html.includes('data-lab="work-'+c.id+'"')) problems.push('workshop missing lab '+c.id);
}
for (const c of H.ch) {
  const html = pageHtml(c);
  for (const m of html.matchAll(/<!--ch:([^>]*)-->/g)) problems.push(c.id + ': link to unknown article ' + m[1]);
  if (!c.title) problems.push(c.id + ': missing title');
  for (const m of html.matchAll(/data-lab="([^"]+)"/g)) if (!H.labs[m[1]]) problems.push(c.id + ': unknown lab ' + m[1]);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) { const t = m[1]; if (t.startsWith('lab-') ? !H.labs[t.slice(4)] : !ids.has(t) && !['labs','glossary','home','roles'].includes(t)) problems.push(c.id + ': broken link #' + t); }
  lintArt(html, c.id, problems);
  if (c.kind === 'stage') { c._kb = (html.length / 1024).toFixed(1); const n = (html.match(/class="quiz"/g) || []).length; if (n < 6) problems.push(c.id + ': stage quiz has only ' + n + ' questions'); for (const m of html.matchAll(/data-a="(\\d+)"><div class="qq">[\\s\\S]*?<div class="qo">([\\s\\S]*?)<\\/div>/g)) if (+m[1] >= (m[2].match(/data-qi=/g) || []).length) problems.push(c.id + ': answer index out of range'); }
  else if (c.kind === 'summary') { c._kb = (html.length / 1024).toFixed(1); checkSummary(c, problems); }
  else if (c.kind === 'interview') { c._kb = (html.length / 1024).toFixed(1); checkInterview(c, problems); }
  else if (c.sub > 0) {
    if (!isCareerModule(c.modNo) && !/class="quiz"/.test(html)) problems.push(c.id + ': no quiz');
    if (isCareerModule(c.modNo) && !/class="ex"/.test(html)) problems.push(c.id + ': job article needs exercises');
    if (!/class="mmd"/.test(html)) problems.push(c.id + ': no diagram');
    if (!c.desc) problems.push(c.id + ': no desc');
    c._kb = (html.length / 1024).toFixed(1);
  }
}
for (const m of H.ch.filter(c => c.mod && c.sub === 0 && !isCareerModule(c.modNo))) if (!H.byId[m.mod + '-sum']) problems.push(m.mod + ': module has no chapter summary');
for (const t of TRACKS) if (!H.ch.some(c => c.kind === 'interview' && [].concat(c.track).includes(t.id))) problems.push('track ' + t.id + ': no interview bank');
for (const t of TRACKS) {
  const ws = t.works || [];
  if (ws.length < 2 || ws.length > 3) problems.push('track ' + t.id + ': needs 2-3 works');
  for (const w of ws) {
    if (!w.n || !w.proves || !H.byId[w.final]) problems.push('track ' + t.id + ': work ' + w.n + ' needs n, proves and a real final');
    if (!w.parts || !w.parts.length) problems.push('track ' + t.id + ': work ' + w.n + ' needs parts');
    for (const [id, what] of w.parts || []) if (!H.byId[id] || !what) problems.push('track ' + t.id + ': work ' + w.n + ' bad part ' + id);
  }
}
for (const d of JOB_DOMAINS) {
  const m = H.byId[d.mod];
  if (!m || m.dom !== d.id) problems.push('domain ' + d.id + ': no overview page ' + d.mod);
  for (const x of d.learn || []) if (!H.byId[x] || H.byId[x].sub) problems.push('domain ' + d.id + ': unknown course module ' + x);
  for (const r of d.roles) if (!r.id || !H.byId[r.id] || H.byId[r.id].role !== r.n) problems.push('domain ' + d.id + ': role ' + r.n + ' has no guide page');
  for (const r of d.roles) {
    const P = m => problems.push('role ' + r.n + ': ' + m);
    if (!Array.isArray(r.ind) || !r.ind.length || r.ind.some(i => !JOB_INDUSTRIES.some(x => x.id === i))) P('ind must list industries from JOB_INDUSTRIES');
    if (!TRACKS.some(t => t.id === r.tr)) P('unknown track ' + r.tr);
    if (!d.tracks.includes(r.tr)) P('track ' + r.tr + ' missing from domain tracks');
    for (const m of r.mods) if (!H.byId[m] || H.byId[m].sub) P('unknown module ' + m);
    for (const x of r.proj) if (!H.byId[x]) P('unknown article ' + x);
    if (!['多', '中', '少'].includes(r.freq)) P('freq ' + r.freq);
    if (!r.req.length || !r.can.length || !r.src.length || !r.test) P('missing req/can/src/test');
    if (!r.entry || !r.entry.proof || !r.entry.first) P('needs entry { proof, first }');
    for (const m of [].concat(r.entry ? [r.entry.proof, r.entry.first] : []).join(' ').match(/href="#[a-z0-9-]+"/g) || []) { const x = m.slice(7, -1); if (!H.byId[x]) P('entry links unknown article ' + x); }
  }
}
for (const [id, L] of Object.entries(H.labs)) { if (!H.byId[L.ch]) problems.push('lab ' + id + ': unknown chapter ' + L.ch); if (typeof L.mount !== 'function') problems.push('lab ' + id + ': no mount'); }
// every course article opens for a beginner and closes with a check; the engineering units go through enrich()
for (const c of H.ch.filter(c => isReading(c) && !isAux(c))) {
  if (c.html.length < 10000) problems.push(c.id + ': only ' + (c.html.length / 1024).toFixed(1) + 'KB, needs a full article (see enrich in core.js)');
  if (c.workshop && !c.enriched) problems.push(c.id + ': engineering unit without enrich()');
}
for (const c of H.ch.filter(c => c.mod && c.sub === 0 && c.kind !== 'interview')) if (!/class="oneliner"/.test(c.html) && c.id !== 'm15' && c.id !== 'm17') problems.push(c.id + ': module overview has no one-line idea');
// two-option questions are too easy to guess
for (const c of H.ch.filter(c => c.kind === 'stage')) for (const m of c.html().matchAll(/<div class="qo">([\\s\\S]*?)<\\/div>/g)) if ((m[1].match(/data-qi=/g) || []).length < 3) problems.push(c.id + ': question with fewer than 3 options');
// the right option must not give itself away by being clearly the longest one
for (const c of H.ch.filter(c => c.mod)) for (const m of (typeof c.html === 'function' ? c.html() : c.html).matchAll(/<div class="quiz" data-a="(\\d+)">[\\s\\S]*?Q(\\d+)<\\/span>[\\s\\S]*?<div class="qo">([\\s\\S]*?)<\\/div>/g)) {
  const L = [...m[3].matchAll(/<button[^>]*>([\\s\\S]*?)<\\/button>/g)].map(x => x[1].replace(/<[^>]+>/g, '').length), a = +m[1], rest = Math.max(...L.filter((_, i) => i !== a));
  if (!(a in L)) problems.push(c.id + ': quiz Q' + m[2] + ' has no option ' + a);
  if (L[a] > rest * 1.25 + 3) problems.push(c.id + ': quiz Q' + m[2] + ' right answer is much longer than the others (' + L.join('/') + ')');
}
// numbers quoted outside the registry must match it
{ const mods = H.ch.filter(c => c.mod), n = mods.length + ' 篇文章', m = mods.filter(c => c.sub === 0).length + ' 个模块', l = Object.keys(H.labs).length + ' 个交互实验';
  for (const [f, t] of Object.entries(DOCS)) for (const x of [n, m, l]) if (!t.includes(x)) problems.push(f + ': should say ' + x); }
const subs = H.ch.filter(c => c.sub > 0).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
console.log('articles:', H.ch.length, 'sub-articles:', subs.length, 'labs:', Object.keys(H.labs).length, 'diagrams:', H.mmd.length, 'terms:', H.terms.length);
console.log(subs.map(c => c.id + ' ' + c._kb + 'KB ' + (c.nav || '')).join('\\n'));
console.log(problems.length ? 'PROBLEMS:\\n' + problems.join('\\n') : 'OK: no problems');
`;
try { vm.runInContext(src, ctx, { filename: 'bundle.js' }); } catch (e) { console.error('RUNTIME ERROR:', e.stack); process.exit(1); }
