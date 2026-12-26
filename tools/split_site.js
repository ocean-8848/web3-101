/* Write the split site into dist/: a small app.js with titles only, one file per page, and a search index.
   Usage: node tools/split_site.js        (build.sh runs it after index.html is assembled)

   dist/app.js        core, labs, page registry (no article text), learning desk, start-up
   dist/c/<id>.js     H.put('<id>', { html, mmd })            loaded when the page is opened
   dist/c/glossary.js H.put('glossary', { terms })
   dist/search.js     H.text (plain text per page) + H.terms  loaded on the first search
   Every page is rendered here once, from the same sources as the single-file index.html. */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const list = process.argv.slice(2);                       // the same file order build.sh concatenates, without tail.js
const el = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
const ctx = { console, URL, document: el, window: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), performance: { now: () => 0 }, setTimeout, clearTimeout, setInterval, clearInterval, matchMedia: () => ({ addEventListener() {} }) };
vm.createContext(ctx);
vm.runInContext(list.map(read).join('\n;\n') + `
sortCh();
globalThis.OUT = {
  pages: H.ch.map(c => ({ c, html: pageHtml(c) + refsHtml(c.id), pre: c.mod && c.sub > 0 ? preIds(c) : undefined })),
  mmd: H.mmd, terms: H.terms, text: Object.fromEntries(H.ch.filter(isSearched).map(c => [c.id, plainText(pageHtml(c))])),
  data: { projectPaths, studyOrder, workflows }, fns: [projectStrip, flowMap].map(String), ALIAS, PART
};`, ctx, { filename: 'bundle.js' });
const O = ctx.OUT, js = x => JSON.stringify(x).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const LIVE = new Set(['home', 'desk', 'review']);          // drawn in the browser: they read progress, or are the first page
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);

fs.mkdirSync(path.join(dist, 'c'), { recursive: true });
let total = 0;
const pages = O.pages.filter(p => !LIVE.has(p.c.id)).map(({ c, html, pre }) => {
  const mmd = {}; for (const m of html.matchAll(/class="mmd-body" data-k="(\d+)"/g)) mmd[m[1]] = O.mmd[+m[1]];
  const s = `H.put(${js(c.id)},${js({ html, mmd })})`;
  fs.writeFileSync(path.join(dist, 'c', c.id + '.js'), s); total += s.length;
  const meta = { lazy: hash(s), html: '', pre };
  for (const k of ['id', 'code', 'mod', 'modNo', 'sub', 'group', 'nav', 'title', 'desc', 'kind', 'track', 'role', 'citation', 'workshop', 'plain']) if (c[k] !== undefined) meta[k] = c[k];
  if (c.rg && c.rg.uid) meta.rg = { uid: c.rg.uid };
  if (c.after) throw new Error(c.id + ': pages with after() must be listed in LIVE');
  return meta;
});
const gl = `H.put('glossary',${js({ terms: O.terms })})`;
fs.writeFileSync(path.join(dist, 'c', 'glossary.js'), gl);
const search = `H.text=${js(O.text)};H.terms=${js(O.terms)};`;
fs.writeFileSync(path.join(dist, 'search.js'), search);

const registry = `H.split=${js(hash(search + gl))};H.termCount=${O.terms.length};H.mmd.length=${O.mmd.length};
Object.assign(ALIAS,${js(O.ALIAS)});Object.assign(PART,${js(O.PART)});
const projectPaths=${js(O.data.projectPaths)},studyOrder=${js(O.data.studyOrder)},workflows=${js(O.data.workflows)};
${O.fns.join('\n')}
for(const c of ${js(pages)}){H.ch.push(c);H.byId[c.id]=c;}`;
const keep = list.filter(f => !/^src\/(sub-m|stage-)/.test(f));
keep.splice(keep.indexOf('src/ch-intro.js') + 1, 0, 'src/sub-m30-labs.js');       // its sliders belong to the app, its article edits are already in the pages
const app = keep.map(f => (f === 'src/sub-m30-labs.js' ? registry + '\n;\n' : '') + read(f)).concat(read('src/tail.js')).join('\n;\n');
new vm.Script(app, { filename: 'app.js' });
fs.writeFileSync(path.join(dist, 'app.js'), app);
fs.cpSync(path.join(root, 'vendor'), path.join(dist, 'vendor'), { recursive: true });

// index.html: page skeleton and styles only
const f = path.join(dist, 'index.html');
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<!--APP-->', () => `<script src="app.js?v=${hash(app)}"></script>`));
console.log(`split: app.js ${Math.round(app.length / 1024)}K chars, ${pages.length} pages (${Math.round(total / 1024)}K chars), search.js ${Math.round(search.length / 1024)}K chars`);
