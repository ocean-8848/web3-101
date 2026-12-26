#!/usr/bin/env node
// Job-ad freshness check for the interview part (M18–M25).
// 1. Age: flags title cards whose newest source JD is older than --months (default 12).
// 2. Links (with --links): requests every title-card source, JOB_DOMAINS src and guide source URL and lists the ones that fail.
//    Greenhouse postings are checked through the board API: a closed one still answers 200 on the web page.
//    A Lever or Ashby page that returns 404 is checked again through the board API before it is reported.
// Usage: node tools/jobcheck.js [--months 12] [--links]
// Run it every quarter; after fixing the cards, update CARDS_CHECKED in src/core.js.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const MONTHS = +arg('--months', 12), LINKS = process.argv.includes('--links');
const ls = pre => fs.readdirSync(path.join(root, 'src')).filter(f => f.startsWith(pre) && f.endsWith('.js')).sort().map(f => 'src/' + f);
const files = ['src/core.js', 'src/labs-a.js', 'src/labs-b.js', 'src/labs-c.js', ...ls('labs-m'), 'src/ch-intro.js', ...ls('sub-m'), ...ls('stage-'),'src/job-history.js','src/practice.js', 'src/desk.js'];
const stub = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
const ctx = { console, document: stub, window: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), unescape, encodeURIComponent, decodeURIComponent, setTimeout, clearTimeout, history: { replaceState() {} } };
vm.createContext(ctx);
let src = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
src += '\n;globalThis.__out = { guides: H.ch.filter(c => c.rg).map(c => ({ id: c.id, rg: c.rg })), domains: JOB_DOMAINS };';
vm.runInContext(src, ctx, { filename: 'bundle.js' });
const { guides, domains } = ctx.__out;

// Sites that set a cookie and redirect to themselves: scripts loop, browsers are fine.
const BROWSER_ONLY = /mokahr\.com|docs\.polymarket\.com|learnblockchain\.cn/;
const now = new Date(), age = ym => { const [y, m] = ym.split('-').map(Number); return (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m); };
const old = [];
for (const g of guides) for (const t of g.rg.titles || []) {
  const newest = t.src.map(x => x[2]).sort().pop();
  if (age(newest) > MONTHS) old.push(`${g.id} ${t.id}: newest JD ${newest} (${age(newest)} months)`);
}
for (const d of domains) for (const r of d.roles) if (r.grp) {
  const newest = r.src.map(x => x[2]).sort().pop();
  if (!newest || age(newest) > MONTHS) old.push(`${r.id} ${r.n}: newest JD ${newest} (${newest ? age(newest) : '?'} months)`);
}
console.log(old.length ? `Title cards with no JD newer than ${MONTHS} months:\n` + old.join('\n') : `All title cards and title articles have a JD from the last ${MONTHS} months.`);
if (!LINKS) { console.log('Add --links to check every source URL.'); return; }

const urls = new Map();
const add = (u, where) => { if (/^https?:/.test(u)) (urls.get(u) || urls.set(u, []).get(u)).push(where); };
for (const g of guides) {
  for (const t of g.rg.titles || []) for (const [n, u] of t.src) if (!/（已下线）/.test(n)) add(u, `${g.id} card ${t.id}`);
  for (const [n, u] of g.rg.sources || []) if (!/（已下线）/.test(n)) add(u, `${g.id} sources`);
}
for (const d of domains) for (const r of d.roles) for (const [n, u] of r.src) if (!/（已下线）/.test(n)) add(u, `${r.id} role src`);
(async () => {
  const bad = [], manual = [], list = [...urls.keys()];
  let i = 0;
  const one = async u => {
    try {
      // A closed Greenhouse posting redirects to the company's job list with status 200, so ask the board API instead.
      const gh = u.match(/greenhouse\.io\/([\w-]+)\/jobs\/(\d+)/);
      if (gh && !u.includes('web.archive.org')) { const api = await fetch(`https://boards-api.greenhouse.io/v1/boards/${gh[1]}/jobs/${gh[2]}`, { signal: AbortSignal.timeout(20000) }); if (api.status === 404) bad.push([404, u]); return; }
      const res = await fetch(u, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (res.status === 404 || res.status === 410 || res.status >= 500) {
        // Some companies (e.g. Gate) hide their public Lever board by region; the posting is still live in Lever's API.
        const lv = u.match(/^https:\/\/jobs\.(?:eu\.)?lever\.co\/([^/]+)\/([0-9a-f-]{36})/);
        if (lv) { const api = await fetch(`https://api${u.includes('.eu.') ? '.eu' : ''}.lever.co/v0/postings/${lv[1]}/${lv[2]}`, { signal: AbortSignal.timeout(20000) }).catch(() => null); if (api && api.ok) return; }
        const ab = u.match(/^https:\/\/jobs\.ashbyhq\.com\/([^/]+)\/([0-9a-f-]{36})/);
        if (ab) { const api = await fetch(`https://api.ashbyhq.com/posting-api/job-board/${ab[1]}`, { signal: AbortSignal.timeout(20000) }).then(r => r.text()).catch(() => ''); if (api.includes(ab[2])) return; }
        bad.push([res.status, u]);
      }
    } catch (e) { (BROWSER_ONLY.test(u) ? manual : bad).push(['ERR ' + (e.name || ''), u]); }
  };
  const workers = Array.from({ length: 24 }, async () => { while (i < list.length) await one(list[i++]); });
  await Promise.all(workers);
  console.log(`Checked ${list.length} URLs; ${bad.length} failed (403/429 are treated as OK because many job boards block scripts).`);
  for (const [st, u] of bad) console.log(`${st}  ${u}\n      used in: ${urls.get(u).join(', ')}`);
  if (bad.length) console.log('\nJob ads are samples: for a closed one, add （已下线） to its label (kept in the data, not listed on the page, skipped here). No replacement is needed while the article still has a recent JD.');
  if (manual.length) console.log(`\n${manual.length} URLs need a browser (cookie redirects); open a few by hand:\n` + manual.map(([, u]) => '  ' + u).join('\n'));
})();
