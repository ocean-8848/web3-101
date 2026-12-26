/* ---------- core: registry, content helpers, router, diagrams, search ---------- */
const H = { ch: [], byId: {}, labs: {}, mmd: [], terms: [] };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let CUR = null; // chapter id while chapter files load (for terms)

/* Ids are the displayed numbers: module mNN is MNN, article mNN-K is MNN.K, mNN-sum / mNN-quiz close the module.
   To insert an article, give it the next number and shift the ones after it (update links with the same id map). */
/* old ids that are no longer pages: the hash is redirected */
const ALIAS = {'m18-7': 'm18-5', 'm18-8': 'm18-6', 'm19-7': 'm19-6', 'm20-5': 'm20-4', 'm21-19': 'm21-16', 'm21-20': 'm21-16', 'm21-21': 'm21-17', 'm21-22': 'm21-18', 'm21-23': 'm21-18', 'm22-8': 'm22-6', 'm22-9': 'm22-7', 'm23-9': 'm23-8', 'm24-10': 'm24-9', 'm25-14': 'm25-11', 'm25-15': 'm25-12', 'm25-16': 'm25-13', 'm26-5': 'm26-4', 'm17-5': 'm17-3', 'm17-6': 'm17-3', 'm17-7': 'm17-3', 'm17-8': 'm17-3', 'm17-9': 'm17-3', 'm01-50': 'm01-10', 'm02-50': 'm02-6', 'm02-62': 'm02-10', 'm02-66': 'm02-11', 'm02-67': 'm02-12', 'm02-69': 'm02-13', 'm07-8': 'm03-8', 'm07-9': 'm03-9', 'm07-10': 'm03-10', 'm07-50': 'm03-11', 'm07-60': 'm03-12', 'm05-50': 'm04-9', 'm05-69': 'm04-11', 'm05-72': 'm04-12', 'm05-73': 'm04-13', 'm05-74': 'm04-14', 'm02-63': 'm05-4', 'm02-64': 'm05-5', 'm02-60': 'm05-6', 'm02-61': 'm05-7', 'm02-65': 'm05-8', 'm02-68': 'm05-10', 'm02-70': 'm05-11', 'm05-60': 'm06-1', 'm05-61': 'm06-2', 'm05-62': 'm06-3', 'm05-63': 'm06-4', 'm05-75': 'm06-5', 'm05-12': 'm06-7', 'm05-70': 'm06-8', 'm05-64': 'm06-9', 'm05-65': 'm06-10', 'm05-68': 'm06-11', 'm05-71': 'm06-13', 'm03-50': 'm08-11', 'm03-60': 'm08-12', 'm03-70': 'm15-1', 'm04-70': 'm09-1', 'm04-50': 'm09-12', 'm04-80': 'm15-2', 'm04-71': 'm10-1', 'm04-72': 'm10-2', 'm04-73': 'm10-3', 'm04-74': 'm10-4', 'm04-75': 'm10-5', 'm04-76': 'm10-6', 'm04-77': 'm10-7', 'm04-78': 'm10-8', 'm04-79': 'm15-3', 'm08-50': 'm11-12', 'm08-60': 'm11-13', 'm08-61': 'm11-14', 'm08-70': 'm15-4', 'm05-66': 'm12-4', 'm05-67': 'm12-5', 'm11-70': 'm15-5', 'm06-60': 'm13-8', 'm06-50': 'm13-10', 'm06-70': 'm15-6', 'm09-70': 'm15-7'};
/* parts of the book, by displayed module number */
const BOOK_PARTS = [{ name: '第一部分 · 公共基础', from: 0, to: 7 }, { name: '第二部分 · 应用领域', from: 8, to: 14 }, { name: '第三部分 · 工程实践', from: 15, to: 16 }, { name: '第四部分 · 求职面试', from: 17, to: 26 }];
// Chapter ids are permanent citations. Course order is independent of these numbers.
const coursePosition = n => ({27:11.5,28:12.5,29:13.5,30:15.5})[n] ?? n;
const isCareerModule = n => n >= 17 && n <= 26;
const isFoundation = c => c.modNo <= 7;
/* pages that close a module (summary, stage quiz) are not articles; interview pages (M17–M25) are question banks and role guides */
const isAux = c => c.kind === 'stage' || c.kind === 'summary';
/* pages that count as reading: articles and stage quizzes, not summaries or interview banks */
const isReading = c => !!(c.mod && c.sub > 0 && c.kind !== 'summary' && c.kind !== 'interview' && !isCareerModule(c.modNo));
/* pages that count toward progress: everything in a module except summaries, and nothing from part 4 (M17–M25) */
const isCounted = c => !!(c.mod && c.kind !== 'summary' && !isCareerModule(c.modNo));
/* section headings inside a module: shown before the given article in the nav and in the overview cards */
const PART = { 'm09-1': '开篇：CEX 与 DEX 总对照', 'm09-2': '中心化交易所',
  'm04-1': '以太坊与扩容', 'm04-10': '链上数据与自动化', 'm04-12': '深入基础设施',
  'm05-1': 'DeFi 核心原语', 'm05-4': '收益、质押与协议设计', 'm05-9': '实战与协议运营',
  'm06-1': '比特币', 'm06-5': 'Solana 与 Rust', 'm06-9': '其他主流公链', 'm06-12': '跨链与链抽象',
  'm12-1': '合规规则与流程', 'm12-4': '链上数据与取证', 'm12-6': '法域、税务与实战' };
/* optional articles in the foundation part, with the scenarios that need them; every other foundation article is required */
const OPTIONAL = (() => {
  const o = {}, put = (ids, why) => ids.forEach(id => { o[id] = why; });
  put(['m01-6', 'm01-7', 'm01-8', 'm01-9', 'm01-10'], '后端 / 钱包 / 交易所开发');
  put(['m02-7', 'm02-11', 'm02-13'], '合约开发（Gas 优化、可升级架构与 Yul 底层逆向）');
  put(['m02-9', 'm02-10', 'm02-12'], '合约开发 / 安全审计 / 多签团队运营安全');
  put(['m03-9', 'm03-10', 'm03-11', 'm03-12'], '前端 / 移动端原生开发');
  put(['m04-6', 'm04-8', 'm04-9', 'm04-12', 'm04-13', 'm04-14'], '后端 / 基础设施 / 应用链 / 质押运维与协议研究');
  put(['m04-15'], '后端 / 基础设施 / 交易所运维');
  put(['m04-7', 'm04-11'], 'DeFi / 交易所 / 预言机与链上自动化');
  put(['m07-2', 'm07-3', 'm07-4', 'm07-5', 'm07-6', 'm07-7'], 'ZK Rollup / 隐私协议 / 链上身份 / 协议研究');
  /* M06: 比特币 UTXO (m06-1) and 跨链桥 (m06-12) are required; the rest are optional */
  put(['m06-2', 'm06-3', 'm06-4'], '多链钱包 / 交易所 / 比特币生态 / 协议研究');
  put(['m06-6', 'm06-7', 'm06-8'], 'Solana 工程 / 多链钱包 / 交易所 / 协议研究');
  put(['m06-9', 'm06-10'], '多链钱包 / 交易所 / 协议研究');
  put(['m06-11'], '多链钱包 / 交易所 / 稳定币支付（USDT 大量在 Tron 上流转）');
  put(['m06-13'], '跨链产品 / 钱包 / 链抽象 / 交易所 / 安全');
  put(['m04-10'], '数据分析 / 风控 / 交易所 / 基础设施');
  put(['m06-5'], 'Solana 工程 / 多链钱包 / 协议研究（Rust 是 Solana 程序的主力语言）');
  put(['m05-4', 'm05-5'], 'DeFi / 质押与收益产品 / 协议研究');
  put(['m05-6', 'm05-7', 'm05-8'], 'DeFi / 协议研究 / 投研与治理');
  put(['m05-9'], 'DeFi 合约开发 / 安全审计');
  put(['m05-10', 'm05-11'], 'DeFi 协议运营 / 增长 / 风控与司库');
  return o;
})();
function addCh(c) {
  const m = c.id.match(/^(m\d\d)(?:-(\d+))?$/);
  if (m) {
    c.mod = m[1]; c.sub = m[2] ? +m[2] : 0; c.group = 'core';
    c.modNo = +m[1].slice(1);
    if (!c.code) c.code = 'M' + String(c.modNo).padStart(2, '0') + (c.sub ? '.' + c.sub : '');
  }
  H.ch.push(c); H.byId[c.id] = c;
}
function sortCh() {
  const rank = c => c.id === 'home' ? [0, 0, 0] : c.mod ? [1, coursePosition(c.modNo), studyOrder[c.mod]?.includes(c.sub) ? studyOrder[c.mod].indexOf(c.sub)+1 : c.sub] : [2, c.id === 'labs' ? 0 : 1, 0];
  H.ch.sort((a, b) => { const x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
}

/* ---------- pages on demand ----------
   Single-file build: every page's html is already in the registry and nothing here runs.
   Split build (dist/, written by tools/split_site.js): the registry holds only titles; c.lazy pages fetch c/<id>.js, which calls H.put.
   Classic script tags instead of fetch(), so dist/ also opens from disk. */
const LOADING = {};
function loadScript(src) {
  return LOADING[src] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => { delete LOADING[src]; s.remove(); no(new Error('load ' + src)); };
    document.head.appendChild(s);
  });
}
H.put = (id, d) => {
  const c = H.byId[id];
  if (d.html != null) c.html = d.html;
  if (d.terms) H.terms = d.terms;
  Object.assign(H.mmd, d.mmd);
  c.lazy = false;
};
const ensure = c => c.lazy ? loadScript('c/' + c.id + '.js?v=' + c.lazy) : Promise.resolve();
const pageHtml = c => typeof c.html === 'function' ? c.html() : c.html;
const plainText = html => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&').replace(/图加载中…|点击图放大 ⤢/g, '').replace(/\s+/g, ' ');

/* per-viewer progress (convenience only; page works without storage) */
const DONE = (() => { try { return new Set(JSON.parse(localStorage.getItem('w3hb-done') || '[]')); } catch (e) { return new Set(); } })();
function setDone(id, v) { v ? DONE.add(id) : DONE.delete(id); try { saveDone(); } catch (e) {} updateProgress(); }
function updateProgress() {
  $$('.navlink').forEach(a => a.classList.toggle('done', DONE.has(a.dataset.id)));
  $$('[data-prog]').forEach(s => { const list = H.ch.filter(c => c.mod === s.dataset.prog && c.kind !== 'summary'); const n = list.filter(c => DONE.has(c.id)).length; s.textContent = n ? `${n}/${list.length}` : list.length + ' 篇'; s.classList.toggle('full', n === list.length); });
  const all = H.ch.filter(isCounted), n = all.filter(c => DONE.has(c.id)).length;
  const t = $('#progAll'); if (t) t.textContent = `已学完 ${n} / ${all.length} 篇`;
  const d = $('#deskCount'); if (d) d.textContent = `${n}/${all.length}`;
}

/* 学习站：最近打开的文章与阶段测验成绩（只存在本机浏览器，不上传） */
let LAST = (() => { try { return localStorage.getItem('w3hb-last') || ''; } catch (e) { return ''; } })();
function setLast(id) { LAST = id; try { lastChoices = null; localStorage.setItem('w3hb-last', jobKey(id)); } catch (e) {} }
const QUIZ = (() => { try { return JSON.parse(localStorage.getItem('w3hb-quiz') || '{}'); } catch (e) { return {}; } })();
function stageKey(mod) {return ['m11','m12','m14'].includes(mod)?mod+'-split':mod;}
function setQuiz(mod, r, n) {
  mod=stageKey(mod);
  const prev = QUIZ[mod];
  if (prev && prev.n === n && prev.r >= r) return; // keep the best attempt
  QUIZ[mod] = { r, n, t: Date.now() };
  try { localStorage.setItem('w3hb-quiz', JSON.stringify(QUIZ)); } catch (e) {}
}
function quizInfo(mod) {
  const q = QUIZ[stageKey(mod)];
  if (!q || !q.n) return null;
  return { r: q.r, n: q.n, pct: Math.round(q.r / q.n * 100), pass: q.r / q.n >= 0.8 };
}
function addLab(id, def) { H.labs[id] = def; }

/* compact SHA-256 (sync), used for block headers and the hash-chain lab */
function sha256(str) {
  const ascii = unescape(encodeURIComponent(str));
  const rr = (v, a) => (v >>> a) | (v << (32 - a));
  const mp = Math.pow, maxWord = mp(2, 32);
  let result = '', words = [], i, j;
  const bitLen = ascii.length * 8;
  let hash = sha256.h = sha256.h || [];
  const k = sha256.k = sha256.k || [];
  let pc = k.length;
  const comp = {};
  for (let cand = 2; pc < 64; cand++) {
    if (!comp[cand]) {
      for (i = 0; i < 313; i += cand) comp[i] = cand;
      hash[pc] = (mp(cand, .5) * maxWord) | 0;
      k[pc++] = (mp(cand, 1 / 3) * maxWord) | 0;
    }
  }
  let s = ascii + '\x80';
  while (s.length % 64 - 56) s += '\x00';
  for (i = 0; i < s.length; i++) { j = s.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = (bitLen / maxWord) | 0;
  words[words.length] = bitLen;
  for (j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const old = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash);
      hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? '0' : '') + b.toString(16); }
  return result;
}


/* Keccak-256 (Ethereum variant, not NIST SHA3). Input: Uint8Array or array of bytes. Output: hex string. */
const KRC = [0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n, 0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n, 0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an, 0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an, 0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n];
const KROT = [[0, 36, 3, 41, 18], [1, 44, 10, 45, 2], [62, 6, 43, 15, 61], [28, 55, 25, 21, 56], [27, 20, 39, 8, 14]];
function keccak256(input) {
  const rate = 136, M = (1n << 64n) - 1n;
  const rot = (v, n) => n === 0 ? v : ((v << BigInt(n)) | (v >> BigInt(64 - n))) & M;
  const len = input.length, padLen = rate - (len % rate);
  const buf = new Uint8Array(len + padLen); buf.set(input);
  buf[len] ^= 0x01; buf[len + padLen - 1] ^= 0x80;
  const st = new Array(25).fill(0n);
  for (let off = 0; off < buf.length; off += rate) {
    for (let i = 0; i < 17; i++) { let v = 0n; for (let b = 7; b >= 0; b--) v = (v << 8n) | BigInt(buf[off + i * 8 + b]); st[i] ^= v; }
    for (let r = 0; r < 24; r++) {
      const C = [0, 1, 2, 3, 4].map(x => st[x] ^ st[x + 5] ^ st[x + 10] ^ st[x + 15] ^ st[x + 20]);
      for (let x = 0; x < 5; x++) { const D = C[(x + 4) % 5] ^ rot(C[(x + 1) % 5], 1); for (let y = 0; y < 5; y++) st[x + 5 * y] ^= D; }
      const B = new Array(25).fill(0n);
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) B[y + 5 * ((2 * x + 3 * y) % 5)] = rot(st[x + 5 * y], KROT[x][y]);
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) st[x + 5 * y] = B[x + 5 * y] ^ ((~B[(x + 1) % 5 + 5 * y] & M) & B[(x + 2) % 5 + 5 * y]);
      st[0] ^= KRC[r];
    }
  }
  let out = '';
  for (let i = 0; i < 4; i++) { let v = st[i]; for (let b = 0; b < 8; b++) { out += Number(v & 0xffn).toString(16).padStart(2, '0'); v >>= 8n; } }
  return out;
}
const utf8Bytes = str => Array.from(unescape(encodeURIComponent(str)), c => c.charCodeAt(0));
const hexBytes = h => { const a = []; for (let i = 0; i < h.length; i += 2) a.push(parseInt(h.slice(i, i + 2), 16)); return a; };
const keccakStr = str => keccak256(Uint8Array.from(utf8Bytes(str)));

/* ---------- content helpers used by chapter files ---------- */
function meta(goals, pre, labs) {
  return `<div class="meta"><div class="k">学习目标</div><div>读完本章，你能：</div><ol>${goals.map(g => `<li>${g}</li>`).join('')}</ol>
  <div><span class="k">前置章节　</span>${pre}</div>${labs ? `<div><span class="k">交互实验　</span>${labs.map(id => `<a href="#lab-${id}">${H.labs[id] ? H.labs[id].title : id}</a>`).join(' · ')}</div>` : ''}</div>`;
}
function one(t) { return `<div class="oneliner">${t}</div>`; }
const CALL_TAG = { analogy: '打个比方', info: '注意', warn: '警告', risk: '风险', deep: '深入一点' };
function call(type, html, tag) { return `<div class="call ${type}"><span class="tag">${tag || CALL_TAG[type]}</span>${html}</div>`; }
const NOTE_TAG = { flow: '数据流', fail: '出错点', limit: '局限', risk: '风险', key: '关键' };
function mm(title, src, notes) {
  const k = H.mmd.push(src.trim()) - 1;
  return `<figure class="mmd"><div class="mmd-title"><span>${title}</span><span class="zoom">点击图放大 ⤢</span></div><div class="mmd-body" data-k="${k}"><span class="muted small">图加载中…</span></div>${notes ? `<figcaption><div class="cap">读图要点</div><ul class="notes">${notes.map(([t, s]) => `<li><span class="chip ${t}">${NOTE_TAG[t]}</span><span>${s}</span></li>`).join('')}</ul></figcaption>` : ''}</figure>`;
}
function tbl(head, rows) {
  return `<div class="table-wrap"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* 窄屏时每行堆叠成卡片，列名放在每格前面 */
function stackTbl(head, rows) {
  return `<div class="table-wrap tbl-stack"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* tiny syntax highlighter: comments, strings, numbers, keywords, types, calls. Output is escaped text wrapped in <span class="tk-*"> */
const HLK = (() => {
  const w = s => new Set(s.split(' '));
  const sol = { k: w('pragma contract interface library abstract is function modifier event error struct enum mapping public private internal external view pure payable virtual override returns return if else for while do break continue emit revert require assert new delete import from using constructor receive fallback memory storage calldata immutable constant indexed unchecked try catch assembly type anonymous true false this super'), t: /^(u?int\d*|bytes\d*|address|bool|string|bytes)$/, c: '//' };
  const go = { k: w('package import func return if else for range switch case default break continue go defer chan select struct interface map type var const nil true false'), t: /^(string|int\d*|uint\d*|bool|byte|rune|float(32|64)|error|any)$/, c: '//' };
  const ts = { k: w('import export from const let var function return if else for while of in new class extends async await try catch throw type interface as typeof true false null undefined default switch case break continue enum readonly public private'), t: /^(string|number|boolean|bigint|void|any|unknown|never|Promise|Address|Hex)$/, c: '//' };
  const rs = { k: w('use mod pub fn let mut const static struct enum impl trait for in if else match return self Self crate super where as ref move loop while break continue true false unsafe dyn async await'), t: /^(u\d+|i\d+|usize|isize|bool|str|String|Vec|Option|Result|Pubkey|Account|Context)$/, c: '//' };
  const sh = { k: w('if then else fi for do done while case esac function export cd echo curl forge cast anvil npm npx git mkdir cp cat'), t: /^$/, c: '#' };
  const sql = { k: w('SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX PRIMARY KEY NOT NULL DEFAULT UNIQUE AND OR JOIN ON GROUP BY ORDER LIMIT AS select from where insert into values update set delete create table index primary key not null default unique and or join on group by order limit as'), t: /^(BIGINT|INT|TEXT|VARCHAR|NUMERIC|TIMESTAMP|BOOLEAN|bigint|int|text|varchar|numeric|timestamp|boolean)$/, c: '--' };
  const toml = { k: w('true false'), t: /^$/, c: '#' };
  return { solidity: sol, sol, go, typescript: ts, ts, javascript: ts, js: ts, tsx: ts, rust: rs, rs, bash: sh, sh, shell: sh, sql, toml, yaml: toml, json: { k: w('true false null'), t: /^$/, c: '' } };
})();
function hl(lang, src) {
  const K = HLK[String(lang).toLowerCase()];
  if (!K) return esc(src);
  const cm = K.c === '//' ? '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' : K.c === '#' ? '#[^\\n]*' : K.c === '--' ? '--[^\\n]*' : '(?!x)x';
  const re = new RegExp('(' + cm + ')|("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')|(\\b0x[0-9a-fA-F]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:e\\d+)?\\b)|([A-Za-z_$][\\w$]*)(\\s*\\()?', 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const [all, c, s, n, id, call] = m;
    if (c) out += `<span class="tk-c">${esc(c)}</span>`;
    else if (s) out += `<span class="tk-s">${esc(s)}</span>`;
    else if (n) out += `<span class="tk-n">${esc(n)}</span>`;
    else if (K.k.has(id)) out += `<span class="tk-k">${esc(id)}</span>${call ? esc(call) : ''}`;
    else if (K.t.test(id)) out += `<span class="tk-t">${esc(id)}</span>${call ? esc(call) : ''}`;
    else if (call) out += `<span class="tk-f">${esc(id)}</span>${esc(call)}`;
    else out += esc(id);
    last = m.index + all.length;
  }
  return out + esc(src.slice(last));
}
function code(lang, src) { const t = src.trim(); return `<div class="code-wrap"><div class="code-bar"><span class="lang">${lang}</span><button type="button" class="copy-btn" data-copy>复制</button></div><pre><code>${hl(lang, t)}</code></pre></div>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const text = $('code', b.closest('.code-wrap')).textContent;
  const ok = () => { b.textContent = '已复制'; b.classList.add('done'); setTimeout(() => { b.textContent = '复制'; b.classList.remove('done'); }, 1500); };
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (err) { b.textContent = '复制失败'; } document.body.removeChild(ta); };
  try { navigator.clipboard.writeText(text).then(ok, fallback); } catch (err) { fallback(); }
});
function lab(id) { return `<div class="lab-slot" data-lab="${id}"></div>`; }
function terms(list) {
  list.forEach(([t, en, d]) => H.terms.push({ t, en, d, ch: CUR }));
  return `<h2>术语表</h2>` + tbl(['术语', '英文', '定义'], list.map(([t, en, d]) => [`<strong>${t}</strong>`, en, d]));
}
function qs(list) { return `<h2>思考题</h2><ol>${list.map(q => `<li>${q}</li>`).join('')}</ol>`; }
function steps(list) { return `<ol>${list.map(s => `<li>${s}</li>`).join('')}</ol>`; }
/* beginner helpers */
function beginner(html) { return call('start', html, '零基础先看'); }
function tryit(html) { return call('try', html, '动手练习'); }
/* 前情提要: a short reminder of something explained in full elsewhere, with a link to it */
function recall(html) { return call('recall', html, '前情提要'); }
function mistakes(list) { return `<h2>常见误区</h2>` + tbl(['误区', '事实'], list.map(([a, b]) => [`<span class="muted">✗</span> ${a}`, `<strong>✓</strong> ${b}`])); }
function recap(list) { return `<div class="recap"><div class="k">本节要点</div><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul></div>`; }
/* exercises (open questions with folded reference answers), checklist (saved in this browser), history cases (each with its own sources) */
function exercises(list) {
  return `<h2>练习题</h2><p class="muted small">先自己想，再点开看参考答案。</p>` + list.map(([q, a], i) => `<details class="ex"><summary><span class="mono">${i + 1}.</span> ${q}</summary><div class="ex-a">${a}</div></details>`).join('');
}
function exq(list) { return list.map(([q, a]) => `<details class="ex"><summary>${q}</summary><div class="ex-a">${a}</div></details>`).join(''); }
const CK = (() => { try { return new Set(JSON.parse(localStorage.getItem('w3hb-ck') || '[]')); } catch (e) { return new Set(); } })();
function checklist(list) {
  const id = CUR;
  return `<h2>过关清单</h2><p class="muted small">做到一项就勾一项。勾选状态只保存在你的浏览器里。</p><ul class="ck">${list.map((t, i) => { const k = id + ':' + i; return `<li><label><input type="checkbox" data-ck="${k}"${CK.has(k) ? ' checked' : ''}> <span>${t}</span></label></li>`; }).join('')}</ul>`;
}
document.addEventListener('change', e => {
  const b = e.target.closest('input[data-ck]'); if (!b) return;
  b.checked ? CK.add(b.dataset.ck) : CK.delete(b.dataset.ck);
  try { localStorage.setItem('w3hb-ck', JSON.stringify([...CK])); } catch (err) {}
});
function cases(list, lvl) {
  const t = lvl || 'h2';
  return `<${t}>历史案例</${t}>` + list.map(([title, when, body, srcs]) => `<div class="case"><div class="case-h"><strong>${title}</strong><span class="mono muted">${when}</span></div>${body}<div class="case-src">来源：${srcs.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`).join('；')}</div></div>`).join('');
}
/* enrich(id, def): turn a short engineering unit (h1, meta, lead paragraph, diagram, body, 过关清单, 自测) into a full article.
   def = { beginner, one, analogy, art, sections, mistakes, recap, quiz, terms }: beginner / one / analogy / art open the article,
   sections (html with its own h2s) come after the existing body, quiz replaces the one-question self-test. Runs after the unit is registered. */
function enrich(id, def) {
  const c = H.byId[id], tail = '<h2>过关清单</h2>', test = '<h2>自测</h2>';
  if (!c || typeof c.html !== 'string' || !c.html.includes(tail) || !c.html.includes(test)) throw Error('enrich: unknown or unsupported lesson ' + id);
  CUR = id;
  const fig = c.html.indexOf('<figure class="mmd'), lab = c.html.indexOf('<h2>交互实验 ·'), prac = c.html.indexOf('<section class="practicum">');
  const cut = Math.min(...[lab, prac, c.html.indexOf(tail)].filter(i => i > 0));
  const open = beginner(def.beginner) + '<h2>一句话理解</h2>' + one(def.one) + call('analogy', def.analogy) + (def.art || '');
  c.html = c.html.slice(0, fig) + open + c.html.slice(fig, cut) + def.sections
    + c.html.slice(cut, c.html.indexOf(tail)) + mistakes(def.mistakes) + recap(def.recap)
    + c.html.slice(c.html.indexOf(tail), c.html.indexOf(test)) + quiz(def.quiz) + terms(def.terms);
  c.enriched = true;
}
let quizSeq = 0;
function quiz(list) {
  return `<h2>自测</h2><p class="muted small">点击选项检查答案。答对全部题目，再标记本节为已学完。</p>` + list.map((x, i) => {
    const id = 'qz' + (++quizSeq);
    return `<div class="quiz" data-a="${x.a}"><div class="qq"><span class="mono">Q${i + 1}</span> ${x.q}</div><div class="qo">${x.o.map((o, j) => `<button type="button" data-qi="${j}" id="${id}-${j}">${String.fromCharCode(65 + j)}. ${o}</button>`).join('')}</div><div class="qwhy" hidden><b class="qres"></b> ${x.why}</div></div>`;
  }).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('.quiz button[data-qi]'); if (!b) return;
  const q = b.closest('.quiz'), ok = +b.dataset.qi === +q.dataset.a;
  $$('button', q).forEach(x => x.classList.remove('right', 'wrong'));
  b.classList.add(ok ? 'right' : 'wrong');
  $$('button', q)[+q.dataset.a].classList.add('right');
  const w = $('.qwhy', q); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad');
  $('.qres', w).textContent = ok ? '✓ 正确。' : '✗ 不对。正确答案已标出。';
  if (!q.dataset.first) { q.dataset.first = ok ? 'ok' : 'bad'; noteAnswer(q, ok); }
  const sc = q.closest('[data-stage]');
  if (sc) {
    const all = $$('.quiz', sc), done = all.filter(x => x.dataset.first), right = done.filter(x => x.dataset.first === 'ok');
    const box = $('[data-stscore]', sc);
    if (done.length === all.length && sc.dataset.stage) setQuiz(sc.dataset.stage, right.length, all.length);
    box.innerHTML = done.length < all.length ? `已作答 ${done.length} / ${all.length} 题，首答正确 ${right.length} 题。`
      : `<b>完成：首答正确 ${right.length} / ${all.length}（${Math.round(right.length / all.length * 100)}%）。</b>${right.length / all.length >= 0.8 ? '已达到 80% 过关线，可以进入下一个模块。' : '未到 80% 过关线：按每题解析里的“复习”链接回看对应文章，再做一次。'}`;
    if (done.length === all.length) box.insertAdjacentHTML('beforeend', ' <button type="button" class="btn" data-again>再做一次</button>');
    box.className = 'stscore ' + (done.length < all.length ? '' : right.length / all.length >= 0.8 ? 'ok' : 'bad');
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-again]'); if (!b) return;
  const sc = b.closest('[data-stage]');
  $$('.quiz', sc).forEach(q => { delete q.dataset.first; $('.qwhy', q).hidden = true; $$('button', q).forEach(x => x.classList.remove('right', 'wrong')); shuffleQuiz(q); });
  const box = $('[data-stscore]', sc); box.className = 'stscore'; box.textContent = `已作答 0 / ${$$('.quiz', sc).length} 题。`;
  sc.scrollIntoView({ block: 'start' });
});
/* a new option order on every visit, so the position of an answer is not worth remembering; kept as written when the explanation names options by letter */
function shuffleQuiz(q) {
  const box = $('.qo', q), bs = $$('button', box);
  if (/(^|[^A-Za-z0-9])[A-D]([^A-Za-z0-9]|$)/.test($('.qwhy', q).textContent) || bs.some(b => /以上/.test(b.textContent))) return;
  const right = bs[+q.dataset.a];
  for (let i = bs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bs[i], bs[j]] = [bs[j], bs[i]]; }
  bs.forEach((b, i) => { b.dataset.qi = i; b.firstChild.data = b.firstChild.data.replace(/^[A-Z]\. /, String.fromCharCode(65 + i) + '. '); box.append(b); });
  q.dataset.a = bs.indexOf(right);
}
/* 错题本: only the article id and a hash of the question are stored; the review page reads the current text back from the article */
const WRONG = (() => { try { const w = JSON.parse(localStorage.getItem('w3hb-wrong')); return w && typeof w === 'object' ? w : {}; } catch (e) { return {}; } })();
const quizKey = (id, q) => itemKey(id, $('.qq', q).textContent.replace(/^Q\d+\s*/, ''));
function noteAnswer(q, ok) {
  const id = q.dataset.from || (H.byId[LAST] || {}).id; if (!id) return;
  const k = quizKey(id, q);
  ok ? delete WRONG[k] : WRONG[k] = id;
  try { localStorage.setItem('w3hb-wrong', JSON.stringify(WRONG)); } catch (e) {}
}
/* stage quiz: one page per module, listed last in the module. list items: { q, o, a, why, ref: 'article id' } */
function stageQuiz(mod, list) {
  if (splitStages[mod]) return collectStage(mod, list);
  const no = +mod.slice(1), code = 'M' + String(no).padStart(2, '0');
  addCh({ id: mod + '-quiz', kind: 'stage', mod, modNo: no, sub: 999, group: 'core', code: code + ' 测验', nav: '阶段测验', title: code + ' 阶段测验', desc: `${list.length} 道综合题，覆盖本模块各篇；首答正确率 80% 过关`, html: () => {
    const m = H.byId[mod], refs = [...new Set(list.map(x => x.ref).filter(r => H.byId[r]))];
    const full = `${code} 阶段测验：${m ? m.nav || m.title : ''}`;
    return `<h1>${full}</h1>
<div class="meta"><div class="k">怎么用</div><ol><li>学完本模块的子文章后再做。每题只按第一次点击计分。</li><li>首答正确率达到 80% 就算过关；没过关，按解析里的“复习”链接回看，再刷新页面重做。</li><li>本测验覆盖 ${refs.length} 篇文章：${refs.map(r => `<a href="#${r}">${H.byId[r].code}</a>`).join(' · ')}</li></ol></div>
<div data-stage="${mod}">${quiz(list.map(x => ({ ...x, why: x.why + (x.ref && H.byId[x.ref] ? ` <span class="muted">复习：<a href="#${x.ref}">${H.byId[x.ref].code} ${H.byId[x.ref].nav || ''}</a></span>` : '') })))}
<div class="stscore" data-stscore>已作答 0 / ${list.length} 题。</div></div>`;
  } });
}

/* links back to source articles: ref is an article id or a list of ids */
const refIds = ref => (Array.isArray(ref) ? ref : ref ? [ref] : []);
const refLinks = ref => refIds(ref).filter(r => H.byId[r]).map(r => `<a href="#${r}">${H.byId[r].code} ${H.byId[r].nav || ''}</a>`).join('、');
/* chapter summary: one page per module, just before the stage quiz.
   d = { core: [[group, [[text, ref], ...]], ...], mistakes: [[wrong, right, ref], ...], pitfalls: [{ t, sym, cause, fix, ref }, ...], cando: [text, ...] } */
function chapterSummary(mod, d) {
  if (splitStages[mod]) return collectStage(mod, d);
  const no = +mod.slice(1), code = 'M' + String(no).padStart(2, '0');
  addCh({ id: mod + '-sum', kind: 'summary', mod, modNo: no, sub: 998, group: 'core', code: code + ' 总结', nav: '本章总结', title: code + ' 本章总结', sum: d,
    desc: `核心内容、${d.mistakes.length} 条常见误区、${d.pitfalls.length} 个易踩坑点和学完自检`, html: () => {
    const m = H.byId[mod];
    const sref = ref => { const l = refLinks(ref); return l ? ` <span class="sref">${l}</span>` : ''; };
    return `<h1>${code} 本章总结：${m ? m.nav || m.title : ''}</h1>
<div class="meta"><div class="k">怎么用</div><ol><li>读完本模块的子文章后再看。这一页不讲新内容，只帮你把整章串起来。</li><li>每条后面的编号是出处。哪条想不起来，就点回原文复习。</li><li>看完做 <a href="#${mod}-quiz">${code} 阶段测验</a>，首答正确率 80% 过关。</li></ol></div>
<h2>1. 本章核心内容</h2>
${d.core.map(([g, items]) => (g ? `<h3>${g}</h3>` : '') + `<ul class="sumcore">${items.map(([t, r]) => `<li>${t}${sref(r)}</li>`).join('')}</ul>`).join('')}
<h2>2. 常见误区</h2>
<p class="muted small">理解层面的错：以为是这样，实际是那样。</p>
${tbl(['以为', '实际', '出处'], d.mistakes.map(([a, b, r]) => [`<span class="muted">✗</span> ${a}`, `<strong>✓</strong> ${b}`, `<span class="sref">${refLinks(r)}</span>`]))}
<h2>3. 易踩坑点</h2>
<p class="muted small">动手时会出的事：概念懂了，代码、配置或操作仍然出错。</p>
${d.pitfalls.map((p, i) => `<div class="pit"><div class="pit-h"><span class="mono">坑 ${i + 1}</span><strong>${p.t}</strong></div><dl><dt>现象</dt><dd>${p.sym}</dd><dt>根因</dt><dd>${p.cause}</dd><dt>怎么避免</dt><dd>${p.fix}</dd></dl><div class="pit-src">出处：${refLinks(p.ref)}</div></div>`).join('')}
<h2>4. 学完自检</h2>
<p class="muted small">每条都能做到，再去做测验。勾选状态只保存在你的浏览器里。</p>
<ul class="ck">${d.cando.map((t, i) => { const k = mod + '-sum:' + i; return `<li><label><input type="checkbox" data-ck="${k}"${CK.has(k) ? ' checked' : ''}> <span>${t}</span></label></li>`; }).join('')}</ul>
<p><a class="btn primary" href="#${mod}-quiz">去做 ${code} 阶段测验 →</a></p>`;
  } });
}
/* ---------- 求职面试（M17–M26） ----------
   question items: { g?: group, sub?: topic inside the group, q, lv: 初|中|高, type: 八股|系统设计|手写代码|场景排障, pts: [...], fu: [...], trap, ref }
   interviewPage: a question bank (M17.1 通用题; g is a topic like '1. 密码学与账户').
   domainPage:    the overview of a job-function module (M18–M26): roles, which industries hire them, how to pick one, and 5–8 questions every role in the function gets.
   industry:      one industry section of M17.3 行业地图: what the industry does, its roles across functions, how to pick, and 5–8 questions every role in it gets.
   roleGuide:     one role in a function module (M18.1 …): portrait and JD, rounds, study plan, questions, a worked hands-on task, resume, mock interview, checklist. */
const IQ_LV = ['初', '中', '高'], IQ_TYPE = ['八股', '手写代码', '场景排障', '系统设计'];
const IQ_HOW = '<li>先只看题目，自己口述回答，再点开对照要点。</li><li>要点是“必须说到的点”，不是标准答案。用自己的话、结合自己的项目说出来。</li><li>答不上来，按“复习”链接回原文。追问是面试官最常接的下一句，也要准备。</li>';
const iqStats = list => { const cnt = (k, v) => list.filter(x => x[k] === v).length; return `${list.length} 题 · 难度 ${IQ_LV.map(l => `${l} ${cnt('lv', l)}`).join(' / ')} · ${IQ_TYPE.map(t => `${t} ${cnt('type', t)}`).filter(s => !/ 0$/.test(s)).join(' / ')}`; };
/* question cards; a new h3 whenever sub changes. o.n: running counter shared across calls, o.h: heading tag for sub */
function iqCards(list, o = { n: 0 }) {
  let sub = '';
  return list.map(x => {
    const h = x.sub && x.sub !== sub ? `<${o.h || 'h3'}>${x.sub}</${o.h || 'h3'}>` : ''; sub = x.sub || sub;
    return h + `<details class="ex iq"${o.uid ? ' data-qkey="' + itemKey(o.uid,x.q) + '"' : ''}><summary><span class="mono">Q${++o.n}</span> ${x.q}<span class="iqt"><span class="iqlv iqlv-${IQ_LV.indexOf(x.lv)}">${x.lv}</span><span>${x.type}</span></span></summary><div class="ex-a"><div class="iqk">答题要点</div><ol>${x.pts.map(p => `<li>${p}</li>`).join('')}</ol><div class="iqk">常见追问</div><ul>${x.fu.map(p => `<li>${p}</li>`).join('')}</ul><div class="iqk">最容易答错</div><p>${x.trap}</p>${refLinks(x.ref) ? `<div class="pit-src">复习：${refLinks(x.ref)}</div>` : ''}</div></details>`;
  }).join('');
}
const IQ_NOTE = '<p class="muted small">题目按公开招聘要求、面经和本手册内容整理，是高频题型，不是任何公司的真实原题。</p>';
const extA = (t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const chLink = id => H.byId[id] ? `<a href="#${id}">${H.byId[id].code} ${H.byId[id].nav || ''}</a>` : '';
const chLinks = ids => [].concat(ids || []).map(chLink).filter(Boolean).join('、');
function interviewPage(def) {
  const list = def.list;
  addCh({ id: def.id, kind: 'interview', track: def.track, nav: def.nav, title: def.title, desc: def.desc, iq: list, html: () => {
    const groups = [...new Set(list.map(x => x.g || ''))], o = { n: 0 };
    return `<h1>${def.title}</h1>
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}</ol><div>本篇 ${iqStats(list)}</div></div>
${def.intro || ''}
${groups.map(g => (g ? `<h2>${g}</h2>` : '') + iqCards(list.filter(x => (x.g || '') === g), o)).join('')}
${IQ_NOTE}`;
  } });
}
const domOf = id => JOB_DOMAINS.find(d => d.id === id);
/* a domain's overview is its module page; a role's guide is r.id */
const domHref = d => d.mod;
const roleHref = r => r.id;
const indOf = id => JOB_INDUSTRIES.find(x => x.id === id);
const indNames = r => (r.ind || []).map(i => (indOf(i) || {}).name || i).join('、');
const roleLink = r => `<a href="#${r.id}">${H.byId[r.id] ? H.byId[r.id].code + ' ' : ''}${r.n}</a>`;
function domainPage(def) {
  const d = domOf(def.dom), list = def.common || [];
  addCh({ id: d.mod, kind: 'interview', dom: d.id, track: d.tracks, nav: d.name, title: `${d.mod.toUpperCase()} ${d.name}：岗位与面试指导`, iq: list, html: () => {
    const trName = id => (TRACKS.find(t => t.id === id) || {}).name || '';
    return `<h1>${d.mod.toUpperCase()} ${d.name}：岗位与面试指导</h1>
${meta(['看懂这个方向在招聘时分成哪些具体岗位、各自做什么、在哪些行业招人。', '按自己的背景选一个岗位，进入它的面试指导。', `答出这个方向所有岗位都会问的 ${list.length} 道题。`], `前置：${chLinks(d.learn)}；所有岗位的基础题见 ${chLink('m17-1')}；按行业看岗位见 ${chLink('m17-3')}`)}
${def.intro || ''}
<h2>1. 这个方向做什么</h2>
<p>${d.what}</p>
<p>典型雇主：${d.who}。</p>
${def.what || ''}
<h2>2. 有哪些岗位，怎么选</h2>
${tbl(['岗位', '做什么', '所在行业', '招聘量', '核心技能', '学习路线'], d.roles.map(r => [`${roleLink(r)}<div class="small muted">${r.en}</div>`, r.what, indNames(r), r.freq, r.req[0], trName(r.tr)]))}
${def.pick || ''}
<h2>3. 这个方向都会问</h2>
<p>不管申请这个方向的哪个岗位，下面这些题都可能出现。先答通这些，再进岗位篇；目标公司所在行业的通用题，在 ${chLink('m17-3')} 里对应行业的一节。</p>
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}</ol><div>本节 ${iqStats(list)}</div></div>
${iqCards(list)}
<h2>4. 怎么用这个模块</h2>
${steps([`先刷 ${chLink('m17-1')}：所有岗位都会问的基础题。`, '再答通上一节这个方向的通用题。', `看 ${chLink('m17-3')} 里目标行业的一节，答通本行业通用题。`, '进入你的岗位篇：先看岗位画像和面试流程，按任务准备，最后做实操题和模拟面试。', `想换岗位或比较方向，看 <a href="#roles">岗位能力地图</a>。`])}
${IQ_NOTE}`;
  } });
}
/* M17.3 行业地图: each sub-m17-3-<industry>.js calls industry(); the page itself is registered in sub-m17-3.js and reads INDUSTRY_DEFS lazily */
const INDUSTRY_DEFS = [];
function industry(def) { INDUSTRY_DEFS.push(def); }
function industrySection(def, i, o) {
  const d = indOf(def.ind), list = def.common || [];
  const roles = JOB_DOMAINS.flatMap(f => f.roles.filter(r => (r.ind || []).includes(d.id)).map(r => [roleLink(r), `<a href="#${f.mod}">${f.mod.toUpperCase()} ${f.name}</a>`, r.what, r.freq]));
  return `<h2 id="ind-${d.id}">${i + 1}. ${d.name}</h2>
${def.intro || ''}
<p>${d.what}</p>
<p>典型雇主：${d.who}。对应课程：${chLinks(d.learn)}。</p>
${def.what || ''}
<h3>这个行业招哪些岗位</h3>
${tbl(['岗位', '岗位方向', '做什么', '招聘量'], roles)}
${def.pick || ''}
<h3>本行业都会问</h3>
<p>不管申请这个行业的哪个岗位，下面这些题都可能出现：面试官要确认你懂这类公司的业务和底线。</p>
<div class="meta"><div class="k">本节</div><div>${iqStats(list)}</div></div>
${iqCards(list, o)}`;
}
const MOCK_WHO = { '面': ['mock-q', '面试官'], '好': ['mock-good', '✓ 好回答'], '差': ['mock-bad', '✗ 差回答'] };
/* 真实岗位卡：一个岗位族在招聘时被拆成的具体岗位。def.titles = [{ id, n, en, alias, who, week, not, duties: [[JD 原文, 实际在做什么, 面试怎么考, 你拿什么证明]], lv: [初级, 资深], must: [3 题], study: [文章 id], src: [[公司 · 岗位名, url, 'YYYY-MM']] }] */
function entryHtml(r) {
  const e = r.entry; if (!e) return '';
  return `<strong>作品示例</strong>：${e.proof}<br><strong>第一步</strong>：${e.first}<br><span class="small muted">其他可以独立验证的证明方式，见 <a href="#m17-2">M17.2</a> 第 6 节。</span>`;
}
/* when the title cards were last checked against live job ads; update after running tools/jobcheck.js. _ is the default, per-guide ids override it */
const CARDS_CHECKED = { _: '2026-12' };
/* job ads are dated samples, not live openings: one marked （已下线） keeps company, title and month but no dead link */
const jdSamples = rows => rows.map(([t, u, d]) => { const s = t + (d ? '（' + d + '）' : ''); return /（已下线）/.test(t) ? s : extA(s, u); }).join('、');
const JD_NOTE = '这些是整理本篇时参考的<strong>招聘样例</strong>，括号里是采集或核对月份，用来说明岗位通常要求什么，不代表现在仍在招聘。职位随时会下线，投递前以公司官网招聘页为准。';
function titleCards(def) {
  const T = def.titles;
  return `<p>招聘时，这个岗位族很少用本篇标题这个名字，而是按下面 ${T.length} 个具体岗位分别招人。先用这张表找到和你经历最接近的一个，再看它的岗位卡。每张卡都从至少 3 份近 12 个月的真实 JD 归纳，来源在卡片末尾。</p>
<p class="small muted">样例最后核对：${CARDS_CHECKED[def.id] || CARDS_CHECKED._}。${JD_NOTE}</p>
${tbl(['具体岗位', '招聘时常见叫法', '核心产出'], T.map(t => [`<a href="#${def.id}" data-jump="${def.id}-${t.id}"><strong>${t.n}</strong></a>`, [t.en, ...t.alias].join('、'), t.who]))}
${T.map(t => `<h3 id="${def.id}-${t.id}">${t.n}<span class="muted small">（${t.en}）</span></h3>
<p><strong>常见叫法</strong>：${t.alias.join('、')}。<strong>一句话</strong>：${t.who}</p>
${t.thin ? call('warn', `<p><strong>样本少</strong>：${t.thin}</p>`) : ''}
<div class="iqk">一周实际在做什么</div><ul>${t.week.map(x => `<li>${x}</li>`).join('')}</ul>
${call('info', `<p><strong>不做什么、容易和谁混</strong>：${t.not}</p>`)}
${tbl(['JD 原文（摘要）', '实际在做什么', '面试怎么考', '你拿什么证明'], t.duties)}
${tbl(['职级', '面试侧重'], [['初级 / 中级', t.lv[0]], ['资深 / 负责人', t.lv[1]]])}
<div class="iqk">必会 3 题</div><ol>${t.must.map(x => `<li>${x}</li>`).join('')}</ol>
<p class="small">先读：${chLinks(t.study)}</p>
<p class="small muted">招聘样例：${jdSamples(t.src)}</p>`).join('')}`;
}
function titleGuide(def) {
  const list = def.list;
  addCh({ id: def.id, kind: 'interview', role: def.role, rg: def, track: [(roleOf(def.role) || {}).tr], nav: def.nav, title: def.title, desc: def.desc, iq: list, html: () => {
    const r = roleOf(def.role), d = r.dom, trName = (TRACKS.find(t => t.id === r.tr) || {}).name || '';
    const sib = d.roles.filter(x => x.grp && x.grp === r.grp && x.id !== r.id);
    const ans = h => typeof h.ans === 'function' ? h.ans() : h.ans;
    let hn = 0; const H2 = t => `<h2>${++hn}. ${t}</h2>`;
    return `<h1>${def.title}</h1>
${jobIntro(def,r)}<div class="meta">
<div>方向：<a href="#${d.mod}">${d.mod.toUpperCase()} ${d.name}</a> · 所在行业：${indNames(r)} · 招聘量：${r.freq} · 学习路线：${trName} · 本篇 ${iqStats(list)}</div>${sib.length ? `<div>同组岗位（${r.grp}）：${sib.map(roleLink).join('、')}</div>` : ''}</div>
${H2('岗位画像')}
<p><strong>${r.n}</strong>（${r.en}）：${r.what}</p>
<p><strong>招聘时的其他叫法</strong>：${def.alias.join('、')}。</p>
${def.thin ? call('warn', `<p><strong>样本少</strong>：${def.thin}</p>`) : ''}
<h3>一周实际在做什么</h3>
<ul>${def.week.map(x => `<li>${x}</li>`).join('')}</ul>
${call('info', `<p><strong>不做什么、容易和谁混</strong>：${def.not}</p>`)}
${tbl(['要求', '内容'], [['必备', `<ul>${r.req.map(x => `<li>${x}</li>`).join('')}</ul>`], ['加分', r.plus.join('；')], ['能力核对项', `<ul>${r.can.map(x => `<li>${x}</li>`).join('')}</ul>`], ['没有 Web3 经历时', entryHtml(r)]])}
${H2('真实 JD 拆解')}
<p>下面每一行取自一份近 12 个月的真实招聘（来源见文末），按“JD 怎么写 → 实际在做什么 → 面试怎么考 → 你拿什么证明”拆开。</p>
<p class="small muted">样例最后核对：${CARDS_CHECKED[def.id] || CARDS_CHECKED._}。${JD_NOTE}</p>
${stackTbl(['JD 原文（摘要）', '实际在做什么', '面试怎么考', '你拿什么证明'], def.duties)}
<h3>不同职级考什么</h3>
${tbl(['职级', '面试侧重'], [['初级 / 中级', def.lv[0]], ['资深 / 负责人', def.lv[1]]])}
${H2('面试流程')}
${sourceNote(def)}
${tbl(['轮次', '形式', '考什么', '常见刷人点'], def.rounds)}
${def.roundsNote || ''}
${H2('备考路线')}
${reviewTasks(def)}
<p>按任务查阅对应文章，用作品、测试结果和实操题评分点核对完成情况。</p>
<h3>专项练习</h3>
${stackTbl(['步骤', '做什么', '读哪几篇'], def.plan.focused.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
<h3>综合实践</h3>
${stackTbl(['步骤', '做什么', '读哪几篇'], def.plan.project.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
${H2('岗位练习题')}
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}<li>本篇之外，还要刷 ${chLink('m17-1')}、<a href="#${d.mod}">${d.mod.toUpperCase()} 总览</a>里这个方向的通用题，以及 ${chLink('m17-3')} 里目标行业的通用题。</li></ol><div>本篇 ${iqStats(list)}</div></div>
${practiceBank(def)}
${H2('实操题示范')}
<p>笔试、在线编程或现场白板最常考的形式。先自己做一遍，再看参考解，最后按评分点给自己打分。</p>
${def.hands.map((h, i) => `<h3>${i + 1}. ${h.t}</h3>${h.prompt}<details class="ex"><summary>参考解与讲解</summary><div class="ex-a">${ans(h)}</div></details><div class="iqk">评分点</div><ul>${h.rubric.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}
${H2('作品与简历')}
${careerExample(def)}
${tbl(['作品', '向面试官证明什么', '在本手册哪里做'], def.proj.best.map(([a, b, ids]) => [a, b, chLinks(ids) || '—']))}
<h3>简历怎么写</h3>
${def.proj.resume}
<h3>简历常见雷</h3>
<ul>${def.proj.avoid.map(x => `<li>${x}</li>`).join('')}</ul>
${H2('模拟面试')}
<p class="small muted">${def.mock.scene}。教学模拟。先口述，再展开点评；可逐轮计时。</p>
<div class="mock">${def.mock.turns.map(([w, s, c]) => { const [cls, lb] = MOCK_WHO[w]; return `<div class="mock-t ${cls}"><div class="mock-w">${lb}</div><div class="mock-s">${s}${c ? `<div class="mock-c">点评：${c}</div>` : ''}</div></div>`; }).join('')}</div>
${H2('反问、危险信号与面试前自检')}
${jobPitfalls(def)}
<h3>反问面试官</h3>
<ul>${def.ask.map(x => `<li>${x}</li>`).join('')}</ul>
<h3>危险信号</h3>
<ul>${def.red.map(x => `<li>${x}</li>`).join('')}</ul>
${call('warn', '<p><strong>求职防骗</strong>：收到要求克隆、运行代码的笔试，先通过公司官网或官方账号核实岗位；在一次性的虚拟机或容器里运行，不要在装有钱包、私钥或公司凭证的电脑上运行。</p>')}
<h3>面试前自检</h3>
<p class="muted small">先核对目标 JD 的硬性要求，不必全部勾完才投递。勾选状态只保存在你的浏览器里。</p>
<ul class="ck">${def.check.map((t, i) => { const k = itemKey(def.uid,t); return `<li><label><input type="checkbox" data-ck="${k}"${CK.has(k) ? ' checked' : ''}> <span>${t}</span></label></li>`; }).join('')}</ul>
<h2>来源</h2>
<p class="small muted">招聘样例：${jdSamples(r.src)}。流程参考与延伸阅读（不等同于同岗面经）：${def.sources.map(([t, u]) => extA(t, u)).join('、')}。招聘样例不代表现在仍在招聘；流程因公司和职级而异。</p>
${IQ_NOTE}`;
  } });
}
/* one recruiting title per article (2026-12 split). def: { id, role, nav, title, desc, alias, week, not, thin?, duties: [[JD 原文, 实际在做什么, 面试怎么考, 你拿什么证明]], lv: [初中级, 资深], rounds, roundsNote, plan, list, hands, proj, mock, ask, red, check, sources }.
   the role entry in JOB_DOMAINS carries what, req, plus, can, entry, freq, grp (nav group) and src: [[公司 · 岗位名, url, 'YYYY-MM']] (3+ JDs from the last 12 months) */
function roleGuide(def) {
  if (!def.titles && def.duties) return titleGuide(def);
  const list = def.list;
  addCh({ id: def.id, kind: 'interview', role: def.role, rg: def, track: [(roleOf(def.role) || {}).tr], nav: def.nav, title: def.title, desc: def.desc, iq: list, html: () => {
    const r = roleOf(def.role), d = r.dom, trName = (TRACKS.find(t => t.id === r.tr) || {}).name || '';
    const ans = h => typeof h.ans === 'function' ? h.ans() : h.ans;
    let hn = 0; const H2 = t => `<h2>${++hn}. ${t}</h2>`;
    return `<h1>${def.title}</h1>
<div class="meta"><div class="k">这一篇帮你</div><ol><li>看懂这个岗位招什么人、JD 里每句话面试时怎么考。</li><li>知道面试有几轮、每轮在哪里刷人，按任务准备。</li><li>刷 ${list.length} 道高频题，练一道完整的实操题和一轮模拟面试，面试前逐项自检。</li></ol>
<div>方向：<a href="#${d.mod}">${d.mod.toUpperCase()} ${d.name}</a> · 所在行业：${indNames(r)} · 招聘量：${r.freq} · 学习路线：${trName} · 本篇 ${iqStats(list)}</div></div>
${H2('岗位画像')}
<p><strong>${r.n}</strong>（${r.en}）：${r.what}</p>
${tbl(['要求', '内容'], [['必备', `<ul>${r.req.map(x => `<li>${x}</li>`).join('')}</ul>`], ['加分', r.plus.join('；')], ['能力核对项', `<ul>${r.can.map(x => `<li>${x}</li>`).join('')}</ul>`], ['没有 Web3 经历时', entryHtml(r)]])}
<h3>JD 怎么读</h3>
<p>招聘要求里的每一句，面试时都会变成具体的问题。左边是 JD 的常见写法，中间是面试官实际会怎么考，右边是你能拿出来的证明。</p>
${tbl(['JD 里常见的写法', '面试实际怎么考', '你拿什么证明'], def.jd)}
${def.titles ? H2('真实岗位拆解') + titleCards(def) : ''}
${H2('面试流程')}
${tbl(['轮次', '形式', '考什么', '常见刷人点'], def.rounds)}
${def.roundsNote || ''}
${H2('备考路线')}
<p>按任务查阅对应文章，用作品、测试结果和实操题评分点核对完成情况。</p>
<h3>专项练习</h3>
${tbl(['步骤', '做什么', '读哪几篇'], def.plan.focused.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
<h3>综合实践</h3>
${tbl(['步骤', '做什么', '读哪几篇'], def.plan.project.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
${H2('高频题')}
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}<li>本篇之外，还要刷 ${chLink('m17-1')}、<a href="#${d.mod}">${d.mod.toUpperCase()} 总览</a>里这个方向的通用题，以及 ${chLink('m17-3')} 里目标行业的通用题。</li></ol><div>本篇 ${iqStats(list)}</div></div>
${iqCards(list)}
${H2('实操题示范')}
<p>笔试、在线编程或现场白板最常考的形式。先自己做一遍，再看参考解，最后按评分点给自己打分。</p>
${def.hands.map((h, i) => `<h3>${i + 1}. ${h.t}</h3>${h.prompt}<details class="ex"><summary>参考解与讲解</summary><div class="ex-a">${ans(h)}</div></details><div class="iqk">评分点</div><ul>${h.rubric.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}
${H2('作品与简历')}
${tbl(['作品', '向面试官证明什么', '在本手册哪里做'], def.proj.best.map(([a, b, ids]) => [a, b, chLinks(ids) || '—']))}
<h3>简历怎么写</h3>
${def.proj.resume}
<h3>简历常见雷</h3>
<ul>${def.proj.avoid.map(x => `<li>${x}</li>`).join('')}</ul>
${H2('模拟面试')}
<p class="small muted">${def.mock.scene}。先遮住回答，自己接每一句，再对照好回答和差回答的点评。</p>
<div class="mock">${def.mock.turns.map(([w, s, c]) => { const [cls, lb] = MOCK_WHO[w]; return `<div class="mock-t ${cls}"><div class="mock-w">${lb}</div><div class="mock-s">${s}${c ? `<div class="mock-c">点评：${c}</div>` : ''}</div></div>`; }).join('')}</div>
${H2('反问、危险信号与面试前自检')}
<h3>反问面试官</h3>
<ul>${def.ask.map(x => `<li>${x}</li>`).join('')}</ul>
<h3>危险信号</h3>
<ul>${def.red.map(x => `<li>${x}</li>`).join('')}</ul>
${call('warn', '<p><strong>求职防骗</strong>：收到要求克隆、运行代码的笔试，先通过公司官网或官方账号核实岗位；在一次性的虚拟机或容器里运行，不要在装有钱包、私钥或公司凭证的电脑上运行。</p>')}
<h3>面试前自检</h3>
<p class="muted small">每一项都能做到再去面。勾选状态只保存在你的浏览器里。</p>
<ul class="ck">${def.check.map((t, i) => { const k = def.id + ':' + i; return `<li><label><input type="checkbox" data-ck="${k}"${CK.has(k) ? ' checked' : ''}> <span>${t}</span></label></li>`; }).join('')}</ul>
<h2>来源</h2>
<p class="small muted">面经与流程：${def.sources.map(([t, u]) => extA(t, u)).join('、')}。招聘样例：${jdSamples(r.src)}。招聘样例不代表现在仍在招聘；流程因公司和职级而异。</p>
${IQ_NOTE}`;
  } });
}

/* ---------- lab UI helpers ---------- */
function rng(p, k, label, min, max, step, val) {
  return `<label class="rng" for="${p}-${k}"><span>${label}</span><output data-o="${k}"></output><input type="range" id="${p}-${k}" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
}
function bindInputs(root, fmt, cb) {
  const ins = $$('[data-k]', root);
  const read = () => { const v = {}; ins.forEach(i => { v[i.dataset.k] = i.type === 'checkbox' ? i.checked : (i.type === 'range' || i.type === 'number') ? +i.value : i.value; }); return v; };
  const upd = () => { const v = read(); $$('[data-o]', root).forEach(o => { const k = o.dataset.o; if (k in v) o.textContent = fmt && fmt[k] ? fmt[k](v[k]) : v[k]; }); cb(v); };
  ins.forEach(i => i.addEventListener('input', upd));
  upd();
  return { read, upd, set(k, val) { const i = ins.find(x => x.dataset.k === k); if (i) { i.value = val; upd(); } } };
}
function seg(root, name, cb) {
  const box = $(`[data-seg="${name}"]`, root);
  const btns = $$('button', box);
  const pick = b => { btns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); cb(b.dataset.v); };
  btns.forEach(b => b.addEventListener('click', () => pick(b)));
  return { get: () => (btns.find(b => b.getAttribute('aria-pressed') === 'true') || btns[0]).dataset.v };
}
function segHtml(name, opts, cur) { return `<div class="seg" data-seg="${name}" role="group">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`; }
function stat(k, v, cls) { return `<div class="stat ${cls || ''}"><div class="k">${k}</div><div class="v">${v}</div></div>`; }
const fmtN = (x, d = 2) => (isFinite(x) ? Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');
const fmtP = (x, d = 2) => (isFinite(x) ? (x * 100).toFixed(d) + '%' : '—');

/* line chart: series [{pts:[[x,y]], cls}], optional markers [{x,y,cls,label}], vlines/hlines */
function lineChart(o) {
  const W = o.w || 640, Hh = o.h || 240, m = { l: 56, r: 16, t: 14, b: 32 };
  const [x0, x1] = o.xr, [y0, y1] = o.yr;
  const X = x => m.l + (o.logx ? (Math.log(x) - Math.log(x0)) / (Math.log(x1) - Math.log(x0)) : (x - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = y => m.t + (1 - (y - y0) / (y1 - y0)) * (Hh - m.t - m.b);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.label || '图表')}">`;
  (o.yticks || []).forEach(t => { s += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end">${o.fy ? o.fy(t) : t}</text>`; });
  (o.xticks || []).forEach(t => { const x = X(t), an = x < m.l + 30 ? 'start' : x > W - m.r - 30 ? 'end' : 'middle'; s += `<text x="${x}" y="${Hh - m.b + 16}" text-anchor="${an}">${o.fx ? o.fx(t) : t}</text>`; });
  s += `<line class="axis" x1="${m.l}" x2="${W - m.r}" y1="${Hh - m.b}" y2="${Hh - m.b}"/>`;
  (o.hlines || []).forEach(h => { s += `<line class="${h.cls || 's3'}" x1="${m.l}" x2="${W - m.r}" y1="${Y(h.y)}" y2="${Y(h.y)}"/>${h.label ? `<text x="${W - m.r - 4}" y="${Y(h.y) - 5}" text-anchor="end">${h.label}</text>` : ''}`; });
  (o.vlines || []).forEach(h => { s += `<line class="${h.cls || 's3'}" y1="${m.t}" y2="${Hh - m.b}" x1="${X(h.x)}" x2="${X(h.x)}"/>${h.label ? `<text x="${X(h.x) + 4}" y="${m.t + 10}">${h.label}</text>` : ''}`; });
  o.series.forEach(se => {
    const pts = se.pts.filter(p => isFinite(p[0]));
    if (!pts.length) return;
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(Math.max(y0, Math.min(y1, p[0]))).toFixed(1)}`).join('');
    if (se.area) s += `<path class="area" d="${d}L${X(pts[pts.length - 1][0])},${Y(y0)}L${X(pts[0][0])},${Y(y0)}Z"/>`;
    s += `<path class="${se.cls || 's1'}" d="${d}"/>`;
  });
  (o.markers || []).forEach(mk => {
    const cx = X(mk.x), cy = Y(Math.max(y0, Math.min(y1, mk.y)));
    s += `<circle class="${mk.cls || 'dot'}" cx="${cx}" cy="${cy}" r="5.5"/>`;
    if (mk.label) { const right = mk.left ? false : cx < W * 0.7; s += `<text class="lbl" x="${cx + (right ? 9 : -9)}" y="${mk.below ? cy + 20 : cy - 9}" text-anchor="${right ? 'start' : 'end'}">${mk.label}</text>`; }
  });
  return s + '</svg>';
}

/* ---------- router & rendering ---------- */

/* ---------- learning aids: level, reading time, tracks, reading-order graph ---------- */
/* level: entry articles per displayed module (sub <= n); titles with 实战 are projects */
/* keyed by internal module id: articles with displayed number <= n are entry level */
const ENTRY_UPTO = { m00: 99, m01: 5, m02: 6, m03: 4, m04: 2, m06: 2, m07: 1, m12: 1, m05: 2, m08: 2, m09: 3, m11: 1, m13: 1, m14: 2, m15: 0, m16: 0, m17: 99 };
function levelOf(c) {
  if (!c.mod || !c.sub) return '';
  if (c.kind === 'stage') return '测验';
  if (c.kind === 'summary') return '总结';
  if (c.kind === 'interview') return c.role ? '面试指导' : '题库';
  if (/实战/.test(c.title)) return '实战';
  return (c.sub <= (ENTRY_UPTO[c.mod] || 0) || c.id === 'm11-6' || c.id === 'm10-1') ? '入门' : '进阶';
}

/* tracks: internal ids. 'm02-*' = whole module, 'm01-1..5' = internal article numbers 1 to 5 */
const TRACKS = [
  { id: 'contract', name: '合约开发', who: '想写、测、审智能合约', must: ['m00-*', 'm01-1..5', 'm02-*', 'm03-1..6', 'm04-2', 'm04-5', 'm04-7', 'm04-11', 'm05-*', 'm06-12..13', 'm07-1..3', 'm09-1', 'm10-1..2', 'm10-4', 'm14-1', 'm14-4', 'm16-*', 'm15-3', 'm15-4', 'm15-7'], works: [{ n: '质押挖矿协议', proves: '能写出带测试和审计清单的生产级合约', final: 'm05-9', parts: [['m02-4', '搭好 Foundry 工程和测试骨架'], ['m02-5', '质押代币与授权流程'], ['m02-8', '针对常见漏洞的防护和失败用例'], ['m02-10', '审计清单和 Slither 报告']] }, { n: '链上收益金库（毕业项目）', proves: '能设计、实现并安全上线一个完整协议', final: 'm16-4', parts: [['m05-5', '金库份额模型和通胀攻击防护'], ['m02-11', '升级与权限设计'], ['m16-2', '设计文档'], ['m16-3', '合约、测试和部署脚本']] }] },
  { id: 'backend', name: '后端与钱包', who: 'Go/Rust/TS 后端，做索引、充提、签名与出入金服务', must: ['m00-*', 'm01-*', 'm02-1..5', 'm02-8', 'm02-12', 'm04-1..2', 'm04-6', 'm04-8..10', 'm04-15', 'm06-1..2', 'm06-5', 'm06-8', 'm06-11', 'm08-1..7', 'm08-9..13', 'm12-1..2', 'm12-5', 'm14-8', 'm16-*', 'm15-1', 'm15-2', 'm15-5'], works: [{ n: '链上充值监听与入账服务', proves: '能处理重组、确认数和幂等入账', final: 'm01-10', parts: [['m01-5', 'JSON-RPC 读链客户端'], ['m01-8', '可重放的索引器骨架'], ['m01-9', '设计文档：状态机和表结构']] }, { n: '多链托管钱包服务', proves: '能管好地址、nonce、Gas 和签名', final: 'm08-11', parts: [['m08-2', 'HD 地址派生'], ['m08-6', 'nonce 管理器'], ['m08-7', 'Gas 策略'], ['m08-10', '设计文档：签名与风控流程']] }, { n: '高可用 RPC 网关', proves: '能把节点做成可监控、可切换的服务', final: 'm04-9', parts: [['m04-6', '节点部署和健康检查'], ['m04-15', '监控面板和告警规则'], ['m04-8', '设计文档：路由、限流和故障切换']] }] },
  { id: 'cex', name: '交易所', who: '做 CEX 撮合与账本、期权做市，或 DEX 报价与路由', must: ['m00-*', 'm01-*', 'm02-1', 'm02-5', 'm04-6..7', 'm04-15', 'm05-2', 'm06-1', 'm06-8', 'm06-11', 'm08-1..7', 'm08-9', 'm09-*', 'm10-*', 'm11-6..9', 'm11-13..14', 'm12-1..3', 'm12-5', 'm12-8', 'm14-8', 'm16-*', 'm15-2', 'm15-3', 'm15-4'], works: [{ n: '迷你 CEX', proves: '能做撮合、账本和充提这条交易所主链路', final: 'm09-12', parts: [['m09-4', '复式账本表设计'], ['m09-5', '撮合引擎'], ['m09-7', '充提与冷热钱包流程'], ['m09-11', '设计文档和压测目标']] }, { n: 'DEX 聚合器报价与路由后端', proves: '能做低延迟报价、拆单和交易模拟', final: 'm10-8', parts: [['m10-2', '报价与路由算法'], ['m10-7', '设计文档：池子数据和路由服务']] }] },
  { id: 'frontend', name: '前端', who: '做 DApp 界面、嵌入式钱包连接、链抽象交易体验', must: ['m00-*', 'm01-1..5', 'm02-1..8', 'm03-*', 'm05-2', 'm06-13', 'm08-12', 'm09-1', 'm10-1..2', 'm14-*', 'm16-*'], works: [{ n: 'DEX 兑换前端', proves: '能完整处理钱包、精度、交易状态和前端安全', final: 'm03-11', parts: [['m03-2', '钱包连接组件'], ['m03-4', '金额与精度工具函数'], ['m03-5', '合约写入流程'], ['m03-7', '交易状态机'], ['m03-10', '设计文档']] }, { n: '链上凭证与声誉 DApp', proves: '能做签名登录和链上身份类产品', final: 'm14-7', parts: [['m03-6', '签名登录（SIWE）'], ['m14-1', '链上身份方案选型']] }] },
  { id: 'agent', name: 'Agent', who: '让 AI 代理安全地读写链', must: ['m00-*', 'm01-1..5', 'm02-1..5', 'm02-8', 'm03-1..6', 'm06-13', 'm08-1..3', 'm08-8', 'm08-12', 'm13-*', 'm14-4', 'm16-*', 'm15-6'], works: [{ n: '带策略引擎的链上交易 Agent', proves: '能让 AI 安全地读写链：权限上限、模拟和人工审批', final: 'm13-10', parts: [['m13-2', 'MCP 工具定义'], ['m13-3', '读链工具'], ['m13-4', '写链与钱包权限'], ['m13-5', '安全护栏和测试用例'], ['m13-9', '设计文档']] }, { n: '链上收益金库（毕业项目）', proves: '能把 Agent 能力接进一个完整产品', final: 'm16-4', parts: [['m16-2', '设计文档'], ['m16-3', 'keeper 与链下服务']] }] },
  { id: 'data', name: '研究与数据', who: '做链上数据分析、资金追踪、风控与行业研究', must: ['m00-*', 'm01-1..5', 'm02-1', 'm02-5', 'm04-1..2', 'm04-7', 'm04-10', 'm05-1..4', 'm05-6', 'm05-8', 'm05-10', 'm06-1', 'm06-12', 'm09-1', 'm10-1', 'm11-13..14', 'm12-*', 'm16-1', 'm16-5', 'm15-5'], works: [{ n: '协议指标看板', proves: '能提出问题、写链上 SQL 并给出可复算的结论', final: 'm12-4', parts: [['m04-10', '数据源和索引方案选型'], ['m05-2', '理解 AMM 指标的口径']] }, { n: '资金追踪复盘报告', proves: '能从链上证据还原一次事件的资金流向', final: 'm12-5', parts: [['m12-2', '制裁与反洗钱的判断依据']] }, { n: '项目研究报告', proves: '能做一个协议的完整尽调', final: 'm05-8', parts: [['m05-6', '代币经济分析'], ['m05-3', '借贷协议的风险参数']] }] },
  { id: 'protocol', name: '协议与密码学', who: '研究共识、比特币、Solana、零知识证明与跨链互操作', must: ['m00-*', 'm01-1..5', 'm02-1..5', 'm04-1..5', 'm04-11', 'm06-1..6', 'm06-8..10', 'm06-12..13', 'm07-*', 'm16-1', 'm16-5'], works: [{ n: 'Merkle 成员证明（ZK）', proves: '能写电路、生成证明并在链上验证', final: 'm07-7', parts: [['m07-1', '零知识证明的基本概念'], ['m07-3', '第一个 Circom 电路']] }, { n: '公链机制分析文章', proves: '能读懂共识、执行和网络层，并写清楚', final: 'm04-14', parts: [['m04-2', '执行层与共识层架构图'], ['m04-3', 'PoS 最终性分析'], ['m04-5', 'Rollup 证明与数据可用性分析']] }] },
  { id: 'security', name: '安全', who: '做合约审计、交易所与协议安全、链上监控与应急响应', must: ['m00-*', 'm01-1..5', 'm02-1..5', 'm02-7..13', 'm03-6', 'm03-8', 'm04-7', 'm04-11', 'm05-2..3', 'm05-5', 'm06-12', 'm07-1..3', 'm08-1..5', 'm10-6', 'm12-5', 'm13-5', 'm16-*', 'm15-1', 'm15-5', 'm15-6'], works: [{ n: '漏洞复现与审计报告', proves: '能找到漏洞、写出 PoC 并给出修复建议', final: 'm02-10', parts: [['m02-8', '复现常见漏洞的 PoC'], ['m02-9', '复现进阶漏洞的 PoC'], ['m02-13', '还原一笔攻击交易的调用过程']] }, { n: '协议上线安全手册（毕业项目）', proves: '能为一个协议做威胁模型、监控和应急', final: 'm16-4', parts: [['m02-12', '团队 OpSec 和战时室流程'], ['m16-2', '威胁模型']] }] }
];
/* Web3 行业：M17.3 行业地图按行业列出岗位与本行业通用题；role.ind 指向这里 */
const JOB_INDUSTRIES = [
  { id: 'wallet', name: '钱包与托管', learn: ['m08', 'm01'], who: 'MetaMask、Phantom、OKX Wallet、Binance Wallet、imToken、OneKey、Safe、Fireblocks、Fordefi、Cobo、BitGo、Copper',
    what: '帮用户或机构保管私钥、签名和发交易；分自托管钱包（插件、App、硬件）和机构托管 / 钱包即服务两类。稳定币支付公司（Stripe/Bridge、Circle、Paxos）的收付款后端也用同一套技能。' },
  { id: 'cex', name: '中心化交易所', learn: ['m09', 'm12'], who: 'Binance、OKX、Bybit、Bitget、Gate、Coinbase、Kraken',
    what: '撮合用户交易、托管用户资产，对稳定性、资金安全和合规要求最高；国内 Web3 工程师最大的雇主之一。' },
  { id: 'defi', name: 'DeFi 协议与 DApp', learn: ['m05', 'm10', 'm02'], who: 'Uniswap、Aave、Morpho、1inch、ether.fi、Ethena、Pendle、Hyperliquid 生态、Jupiter、Kamino',
    what: '用合约实现兑换、借贷、稳定币、收益等金融产品，再配上前端、索引和清算等链下服务。' },
  { id: 'trading', name: '交易与量化', learn: ['m11', 'm10'], who: 'GSR、Jump Crypto、Wintermute、Amber、Keyrock、Flowdesk、Flashbots、Jito，以及 Kalshi、Polymarket、Deribit 等交易所与预测市场的自营交易和交易系统团队',
    what: '站在交易场所外面做市、套利、期权交易和链上交易执行，赚价差、资金费和 MEV；交易所和永续 DEX 内部的撮合清算属于场内岗位，见 M19。' },
  { id: 'data', name: '数据与研究', learn: ['m12', 'm04'], who: 'Dune、Allium、Nansen、Token Terminal、Chainalysis、TRM、Elliptic、Messari，以及加密基金与交易所的数据和研究团队',
    what: '用链上数据回答业务、合规和投资问题：建数据和指标、追踪资金与归因、研究协议与代币。' },
  { id: 'ai', name: 'Web3 + AI', learn: ['m13'], who: 'TRM Labs、Trust Wallet、CoinMarketCap、Coinbase（x402 与 Agent 支付）、Eigen Labs、Chaos Labs；AI × Crypto 协议方向另有 Bittensor 子网团队、可验证推理与去中心化算力项目（岗位少，偏研究）',
    what: '让 AI 代理安全地读链、写链和付款（模型提议、代码授权），以及做 AI × Crypto 协议（可验证推理、Agent 身份与信誉、去中心化算力）；2026 年上半年已有过半的 Web3 招聘要求 AI 技能。' },
  { id: 'chain', name: '公链与基础设施', learn: ['m04', 'm06', 'm07'], who: 'Ethereum Foundation 与各客户端团队（Geth、Reth/Paradigm、Lighthouse、Prysm/Offchain Labs）、OP Labs、Solana/Anza、Sui、Monad、Succinct、StarkWare、Chainlink Labs、LayerZero、Wormhole、Alchemy、QuickNode、Helius、Conduit，以及 Figment、Kiln 这类质押服务商',
    what: '做链本身（客户端、共识、L2 节点与排序器、ZK 证明）和所有应用都依赖的基础设施（节点与 RPC、验证者与质押运维、跨链消息与桥）。' },
  { id: 'security', name: 'Web3 安全', learn: ['m02', 'm05'], who: 'OpenZeppelin、Trail of Bits、Spearbit/Cantina、Zellic、OtterSec、Sherlock、zkSecurity、Asymmetric Research、CertiK、慢雾、BlockSec，监控与调查方向的 Hypernative、Chainalysis（Hexagate）、TRM Labs，以及交易所、钱包和协议的安全团队',
    what: '找出会丢钱的缺陷，在出事前拦住，出事后止损和追踪；范围从合约代码延伸到私钥、签名流程和前端供应链。审计公司、安全公司和项目方安全团队都在招；交易所安全见 M19。' }
];
/* Web3 技术岗位地图：岗位方向（模块 M18–M26）→ 岗位篇。M17 总览、方向总览、岗位面试指导、M17.3 行业地图和岗位能力地图都读这一份。
   依据 2025–2026 年各公司招聘页与招聘报告整理（见每个岗位的 src）。篇名用真实招聘中出现的岗位名；role.id 是岗位篇 id，role.n 是 roleGuide 的 role 字段；role.ind 是岗位所在行业（JOB_INDUSTRIES），role.tr 是对应的学习路线；freq 是该方向内的相对招聘量。 */
const JOB_DOMAINS = [
  { id: 'backend', name: '后端开发', mod: 'm18', learn: ['m01', 'm08', 'm09'], tracks: ['backend'], who: 'Binance、OKX、Bybit、Coinbase 等交易所，MetaMask、OKX Wallet、Fireblocks、Privy（Stripe）等钱包与钱包基础设施公司，Uniswap、1inch、0x 等 DeFi 协议',
    what: 'Web3 后端做链下那一半：读链和解析交易、管理地址与 nonce、签名出金、入账对账，以及给前端和交易提供数据 API。和 Web2 后端相比多了三件事：链上数据会因重组改变，资金流水必须不重不漏，签名和私钥是最高风险点。招聘量是 Web3 技术岗里最大的一类。',
    roles: [
      { id: 'm18-1', n: '交易所钱包后端 / 公链接入开发工程师', grp: '钱包与资金后端', ind: ['cex', 'wallet'], en: 'Wallet Backend Engineer (Exchange) / Software Engineer, Blockchain Platform', tr: 'backend', freq: '多',
        what: '为交易所和托管平台的充值、提币、热钱包和归集写后端服务，并把新链和新资产接进来，产出不重不漏的入账和出款链路、统一的链适配层和逐链确认规则。',
        req: ['Java（Spring）、Go 或 Rust 后端，熟悉并发、幂等、重试、分布式锁和测试', 'MySQL / PostgreSQL 事务与索引、Redis、Kafka', '扫块与充值识别：ERC-20 日志、回执状态、确认数、链重组', '提币链路：状态机、nonce 分配、Gas 与卡单加速、签名服务隔离', '账户模型与 UTXO，至少两条链的交易结构、签名、确认规则和交易终态', '多节点和多 RPC 供应商的接入与切换'],
        plus: ['MPC、多签、HSM 等签名方案和签名服务对接', 'Tron、BTC、Solana、Move 链或 Cosmos 等非 EVM 链的充提或接入经验', '热钱包水位、归集和三方对账', '为自己的系统定义 SLO、监控，7×24 值班和资金事故处理经验', '跟进硬分叉和网络升级的经验'],
        test: '常问充值识别和恰好一次入账、提币卡单和重复出款、多实例 nonce 分配，再逐链追问交易结构、确认规则和失败判断；系统设计考提币系统、签名服务或多链适配层接口，再给一个热钱包余额不够、新链上新评估或节点供应商出问题的现场。',
        can: ['写出带重组回滚和幂等入账的扫块器', '设计不重复出款的提币状态机和多实例 nonce 分配，处理卡单、签名后崩溃、重复到账三类发送事故', '设计能容纳账户模型、UTXO 和 Solana 的链适配层，按链判断“成功且不会回滚”和“确定不会上链”', '写出新链接入评估表并说出不能上线的条件，处理节点落后、数据不一致和硬分叉', '算归集成本、定热钱包水位'],
        entry: { proof: '一个充值入账服务加一条提币链路，附重组、崩溃、卡单的故障演练记录；或一个支持 EVM 和一条非 EVM 链的适配层，附共享测试用例和一份新链评估报告', first: '做 <a href="#m15-1">M15.1 托管钱包</a> 的充值监听与提现队列，再按 <a href="#m01-10">M01.10</a> 补重组回滚和 outbox；之后按 <a href="#m08-10">M08.10</a> 的多链托管钱包设计，加一条 <a href="#m06-8">Solana</a> 或 <a href="#m06-11">Tron</a> 适配器' },
        mods: ['m09', 'm08', 'm06', 'm01', 'm04'], proj: ['m01-10', 'm15-1', 'm08-10', 'm08-11', 'm01-8', 'm04-9'],
        src: [['Bybit · Lead Blockchain Development Engineer (Java)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947347101', '2026-08'], ['Coinbase · Software Engineer, Wallets, Liquidity and Bridging Team', 'https://www.coinbase.com/careers/positions/8139750?gh_jid=8139750', '2026-11'], ['Kraken · Backend Crypto Engineer - L1（已关闭）', 'https://jobs.blockchaincapital.com/companies/kraken/jobs/83806712', '2026-06'], ['2018 年成立的欧美市场 CEX · 钱包底层 / 钱包架构师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/995', '2025-12'], ['头部交易所美国合规项目 · 资深钱包后端开发工程师（Rust / Java，rebase 招聘帖，只列岗名）', 'https://github.com/rebase-network/who-is-hiring/issues/1178', '2026-12'], ['Coinbase · Senior Software Engineer - Blockchain Network', 'https://www.coinbase.com/careers/positions/8094196?gh_jid=8094196', '2026-09'], ['Coinbase · Senior Staff Software Engineer - Blockchain Platform', 'https://www.coinbase.com/careers/positions/7366208?gh_jid=7366208', '2026-06'], ['Paxos · Staff Software Engineer, Blockchain', 'https://jobs.ashbyhq.com/paxos/1e3d91f2-ac26-4377-a2ab-f69acb8fb4a4', '2026-12'], ['Bybit · Principal/Lead Blockchain Development Engineer (Java)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947352101', '2026-09'], ['Bitget · 区块链开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/b50e2329-79ff-432c-8ea6-7d897ff463a2', '2026-10'], ['Bitget · 区块链工程师（资产托管方向）（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/ca7dbd9a-441a-4ea5-8a60-bea6a3a9ee32', '2026-11']] },
      { id: 'm18-2', n: '钱包后端开发工程师（Web3 钱包）', grp: '钱包与资金后端', ind: ['wallet'], en: 'Wallet Backend Engineer (Self-custody Wallet)', tr: 'backend', freq: '多',
        what: '为自托管钱包 App 写服务端，产出资产、代币列表、交易历史、交易构建与广播、状态跟踪和交易模拟这些接口。用户私钥在客户端，不经过它。',
        req: ['Java 或 Go（海外团队也常用 TypeScript），熟悉缓存、消息队列、幂等和补偿', 'MySQL / PostgreSQL、Redis、Kafka，处理亿级数据的存储和查询', '多链 RPC 集成与区块、交易解析：EVM 为主，加 Tron、Solana 等', '交易结构、nonce、Gas、区块标签与最终性'],
        plus: ['交易模拟与风险提示、EIP-712 签名解析', '账户抽象（ERC-4337、EIP-7702）', 'Move / Sui 等非 EVM 链经验', '日常使用 AI 编程工具并能审查它的输出'],
        test: '常考首页多链资产和交易历史怎么在 1 秒内出来、RPC 上游不可靠怎么办、交易“处理中”怎么排查，再问交易模拟和签名风险提示。',
        can: ['设计带块号钉住和缓存的多供应商 RPC 网关与多链资产聚合服务', '按 (from, nonce) 判断交易被替换、被丢弃还是卡在前一笔', '从模拟日志算出资产变化并标出危险授权', '解析 EIP-712 签名请求并翻成用户能看懂的后果'],
        entry: { proof: '一个多链资产与历史聚合服务，加交易模拟与风险提示 API，附压测数据', first: '做 <a href="#m04-9">M04.9</a> 的 RPC 网关，在它后面接一个 Multicall 批量余额接口，再补 <a href="#m13-5">M13.5</a> 的交易模拟' },
        mods: ['m08', 'm04', 'm01', 'm03'], proj: ['m04-9', 'm01-8', 'm08-11', 'm13-5'],
        src: [['OKX · Staff/Senior Java Engineer, OKX Web3 Wallet', 'https://job-boards.greenhouse.io/okx/jobs/7821268003', '2026-07'], ['Gate · Web3 研发工程师（资深）— 钱包方向', 'https://jobs.lever.co/gate/895f9630-5b85-4785-88c8-40b5ff077ef0', '2026-12'], ['区块链基础设施公司 · 资深钱包后端开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1027', '2026-01'], ['头部数字资产平台 · Web3 后端开发工程师（钱包方向）（rebase 招聘帖，只列岗名和技术栈）', 'https://github.com/rebase-network/who-is-hiring/issues/1333', '2026-12'], ['Ledger · Senior Backend Engineer（Cloud Wallet 团队）', 'https://jobs.ashbyhq.com/ledger/802e6373-8b58-4a64-b30a-74f7e84ee00c', '2026-10'], ['Binance · Backend Engineer, Java - Web 3 Wallet（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002679101', '2026-10'], ['Trust Wallet · Senior Backend Engineer (Go)（已下线）', 'https://jobs.ashbyhq.com/trust-wallet/f368ed72-a108-47dd-9599-916e20f603d4', '2025-12']] },
      { id: 'm18-3', n: '资金对账 / 账务开发工程师', grp: '钱包与资金后端', ind: ['cex'], en: 'Software Engineer, Financial Integrity', tr: 'backend', freq: '少',
        what: '保证链上余额、钱包库和用户账本三方一致，产出对账任务、差额告警、出金控制点和可审计的资金流水。',
        req: ['Java、Go 或 Python 后端，SQL 熟练（分组、窗口函数、复杂关联）', '复式记账：资产、负债、权益，冲正和幂等记账', '三方对账：同一高度快照、在途资金、差额分类与告警', '数据管道：批量或流式任务，可重跑、可审计'],
        plus: ['支付清结算或券商、银行账务系统背景', '储备金证明、审计配合经验', '用大模型做差额归因并能验证结果'],
        test: '常让你手写复式分录和冲正，现场写 SQL 定位一类差额，系统设计考准实时对账和出金控制点。',
        can: ['写出充值、提币、冲正的复式分录', '写出同一高度的三方对账 SQL 并解释两类在途', '把对账接进出金流程，设计防误报的准实时对账'],
        entry: { proof: '一条能重跑的三方对账管道，附造数据的差额实验', first: '读 <a href="#m09-4">M09.4</a> 和 <a href="#m09-9">M09.9</a>，用本页实操题的四张表造一份数据，跑出残差并定位' },
        mods: ['m09'], proj: ['m09-9', 'm09-4', 'm09-6'],
        src: [['Coinbase · Senior Software Engineer, Financial Integrity', 'https://www.coinbase.com/careers/positions/8395582?gh_jid=8395582', '2026-11'], ['一线交易所 · 资深 Java 工程师（资金安全与对账方向，rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1352', '2026-11'], ['Robinhood · Senior Software Engineer, Web3 Backend', 'https://boards.greenhouse.io/robinhood/jobs/8255840', '2026-10'], ['Coinbase · Staff Software Engineer, Backend - FinHub (Transfers)', 'https://www.coinbase.com/careers/positions/8287662?gh_jid=8287662', '2026-10']] },
      { id: 'm18-4', n: '嵌入式钱包 / 钱包基础设施后端工程师', grp: '钱包与资金后端', ind: ['wallet'], en: 'Backend Engineer, Wallet Infrastructure', tr: 'backend', freq: '少',
        what: '给别的公司的 App 提供开箱即用的钱包 API 和 SDK，产出多租户的钱包创建、签名策略、登录身份和链上抽象接口；私钥放在 TEE 或 MPC 里。',
        req: ['TypeScript 或 Go 后端，API 设计、数据库迁移和测试', '用户认证与身份：OAuth、JWT、WebAuthn / Passkey', '公钥密码学基础：签名曲线、密钥派生、密钥生命周期', '多租户系统：租户隔离、限流、幂等、可观测性'],
        plus: ['TEE（如云上 enclave）、HSM、门限签名经验', 'SDK 和开发者文档的设计经验', 'Terraform、Cloudflare、AWS 等基础设施', '账户抽象与 Gas 代付'],
        test: '常考钱包即服务 API 的系统设计（登录、恢复、签名链路、租户隔离），安全深挖问 TEE 与远程证明、策略在哪执行、私钥导出，再考服务端钱包的发送扩展。',
        can: ['设计邮箱或 Passkey 登录的钱包创建与恢复流程，并说清平台能否单方面签名', '在签名边界内实现默认拒绝的策略检查', '设计多租户 API 的幂等、限流和按租户隔离', '把服务端钱包的发送扩展到每秒数百笔'],
        entry: { proof: '一个多租户钱包 API 原型，签名前在隔离环境内执行策略，附威胁模型文档', first: '读 <a href="#m08-12">M08.12</a> 和 <a href="#m07-6">M07.6</a>，做一个带 API Key、幂等键和策略检查的建钱包 / 签名接口' },
        mods: ['m08', 'm07'], proj: ['m08-12', 'm08-11', 'm08-9'],
        src: [['Stripe · Software Engineer, Privy（2025-09 发布，仍在招）', 'https://stripe.com/jobs/search?gh_jid=7235875', '2026-12'], ['Stripe · Infrastructure Engineer, Privy', 'https://stripe.com/jobs/search?gh_jid=7462961', '2026-01'], ['Stripe · Backend Engineer, Privy（已关闭）', 'https://jobs.generalcatalyst.com/companies/stripe/jobs/89442000-backend-engineer-privy', '2026-08'], ['Turnkey · Engineering - Backend（2025-04 发布，仍在招）', 'https://jobs.ashbyhq.com/turnkey/346afd67-a6b9-4fb4-b3fb-19e54baf71e0', '2026-12'], ['Coinbase · Software Engineer, Developer (Wallets and Onchain Tools)（已关闭）', 'https://jobs.blockchaincapital.com/companies/coinbase/jobs/70029669', '2026-03']] },
      { id: 'm18-5', n: 'DEX 聚合交易与路由后端工程师', grp: 'DeFi 与链上数据后端', ind: ['defi', 'wallet'], en: 'DEX Routing / Aggregator Backend Engineer', tr: 'backend', freq: '少',
        what: '给钱包、交易 App 和自家前端提供兑换报价和可执行交易，产出报价接口、路由与拆单算法、交易状态追踪和失败排查记录。',
        req: ['Go、Rust、Java 或 TypeScript 之一，熟悉并发、超时降级和缓存', 'AMM 定价（V2、V3、V4）、多跳与拆单，链下报价和链上逐位一致', 'ABI 编解码、<code>eth_call</code> 模拟、state override、revert 解码、Gas 估算', '交易执行：nonce、加价替换、授权与 Permit2、交易状态追踪'],
        plus: ['尾延迟优化经验（火焰图、GC、锁争用）', '图搜索或混合整数规划（MILP）等路由算法', 'RFQ 做市商对接、跨链兑换或 Solana 经验', 'MEV 与私有通道的理解'],
        test: '常让你手算 getAmountOut 和拆单，问链下报价怎么和 Quoter 对上、返回前怎么模拟；场景题是 minOut 回滚、成交低于报价、行情剧烈时 p99 升高，系统设计考聚合器后端或兑换状态机。',
        can: ['写出和合约逐位一致的链下报价，并按扣 Gas 的净输出做拆单', '设计带快照、模拟和监控的聚合器报价后端', '用链上数据区分正常滑点、被夹和路由问题'],
        entry: { proof: '一个带拆单、返回前模拟和压测报告的聚合器报价服务，加一组链下报价对拍测试', first: '读 <a href="#m10-2">M10.2</a>，跑通 <a href="#m15-3">M15.3</a> 的拆单，再做本页实操题' },
        mods: ['m05', 'm10', 'm15'], proj: ['m10-7', 'm10-8', 'm15-3'],
        src: [['1inch · Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b', '2026-11'], ['0x · Senior Software Engineer, API Products', 'https://jobs.ashbyhq.com/0x/8422810e-c792-4828-8af4-083078d0911d', '2026-10'], ['OKX · Senior / Staff Engineer, DEX Trading System', 'https://job-boards.greenhouse.io/okx/jobs/8034335003', '2026-10'], ['Gate · Web3 研发工程师（资深）— 交易询价方向', 'https://chainjobs.io/jobs/ab81665b8aef-web3/', '2026-09'], ['V2EX 香港团队 · EVM 交易路由工程师', 'https://www.v2ex.com/t/1242471', '2026-09'], ['LI.FI · Web3 Senior Backend Engineer - Cross-Chain Solver', 'https://web3.career/i/3gTO3MTM', '2026-12']] },
      { id: 'm18-6', n: 'DeFi 协议后端工程师（数据 API）', grp: 'DeFi 与链上数据后端', ind: ['defi'], en: 'Backend Engineer (DeFi Protocol)', tr: 'backend', freq: '中',
        what: '给协议自家的 App 和合作方提供仓位、利率、金库等金融数据和后台服务，产出数据 API、协议索引器、金库管理和清算等资金服务。',
        req: ['TypeScript、Rust 或 Go 之一，PostgreSQL，REST 和 GraphQL', '借贷和金库数学：健康因子、利息指数、ERC-4626、WAD / RAY 与舍入方向', '协议索引器：事件解析、重组处理、幂等和链上对账', '读懂合约事件和状态，懂预言机读价和交易执行的基本坑'],
        plus: ['清算、keeper 或金库再平衡服务的生产经验', '慢查询和 GraphQL 性能优化经验', '风险参数、策展或量化同事协作经验', '远程异步协作和设计文档写作'],
        test: '常问健康因子、APY 口径、生息余额为什么没有事件也会变，现场手算；系统设计考协议索引器与数据 API、清算机器人或金库再平衡防错；场景题是余额对不上和接口变慢。',
        can: ['写出能和链上逐位对上的仓位、余额和 APY 计算', '设计可重放的协议索引器和带口径说明的数据 API', '给清算、再平衡这类动资金的服务设计链上链下的防线'],
        entry: { proof: '一个带口径文档和链上对账的仓位 / APY 接口，加一个清算净利函数', first: '读 <a href="#m05-3">M05.3</a> 和 <a href="#m05-5">M05.5</a>，把健康因子和金库 APY 写成函数，再做本页实操题' },
        mods: ['m05', 'm01', 'm16'], proj: ['m01-8', 'm05-3', 'm16-3'],
        src: [['Morpho · Staff Backend Engineer', 'https://jobs.ashbyhq.com/morpho/d420c03b-280a-4339-8f5f-2881de30eb0b', '2026-04'], ['3F Labs · Backend Engineer', 'https://freehire.me/jobs/backend-engineer-3f-labs-jqdm5q6m', '2026-08'], ['Venus Labs · DeFi Backend Engineer - Node.js & TypeScript', 'https://freehire.me/jobs/defi-backend-engineer-node-js-typescript-venus-labs-k56y3kqp', '2026-08'], ['Aave Labs · Staff Backend Engineer, Vaults（已下线）', 'https://jobs.eu.lever.co/aavelabs/e3ae823d-44fa-4f50-bd76-454c1e178cd9', '2026-08'], ['Uniswap Labs · Senior Backend Engineer（已下线）', 'https://jobs.ashbyhq.com/uniswap/cfd492ff-dd07-432a-84b8-8aef0e8984ec', '2026-03']] },
    ] },
  { id: 'contract', name: '智能合约开发', mod: 'm19', learn: ['m02', 'm05', 'm06'], tracks: ['contract'], who: 'Uniswap、Aave、Lido、Ethena 等 DeFi 协议，Circle、Ondo 等稳定币与 RWA 公司，Solana、Sui、Aptos 生态项目，以及交易所和钱包的链上产品团队',
    what: '写、测、部署和升级链上合约。EVM 生态用 Solidity 和 Foundry；Solana 用 Rust（Anchor），Sui 和 Aptos 用 Move。合约部署后直接管钱，面试最看重安全意识：常见漏洞、权限与升级设计、测试和审计流程。',
    roles: [
      { id: 'm19-1', n: 'DeFi 协议合约工程师', grp: 'EVM 合约', ind: ['defi'], en: 'Smart Contract Engineer', tr: 'contract', freq: '多',
        what: '为 DEX、借贷、金库、衍生品协议写核心合约，产出上线合约、测试套件、审计修复和机制设计文档。',
        req: ['Solidity 与 EVM 原理：存储布局、调用语义、Gas、整数与舍入', 'Foundry：单元、模糊、不变量和 fork 测试', 'DeFi 机制：AMM、借贷与清算、ERC-4626 金库、预言机接入', '可升级架构、多签与时间锁；资深岗常要 4 年以上 Solidity 生产经验，并有主网部署复杂合约系统的经历'],
        plus: ['管理过大额 TVL 的合约，处理过审计和安全事件', 'Yul / 内联汇编、Gas 与合约大小优化', '形式化验证（Certora、Halmos）', '第二门合约语言（Rust 或 Move）'],
        test: '常见流程是初筛、经理面、Solidity 现场编码或读代码、take-home（附测试）和协议设计深挖；常问舍入方向、非标准代币、预言机失效和清算参数，还要讲清自己合约上线后的改动。',
        can: ['写出常数 Gas 的质押奖励合约，并用不变量测试证明偿付能力', '说清 ERC-4626 四个函数的舍入方向和通胀攻击防法', '读预言机价格时做全检查，说出失效时哪些操作停、哪些放行', '用 Gas 快照和 trace 定位一次 Gas 退化'],
        entry: { proof: '审计竞赛的有效提交，或一个带不变量测试和部署脚本的开源协议', first: '做 <a href="#m16">M16 综合毕业项目</a> 的金库合约，补齐不变量测试' },
        mods: ['m02', 'm05', 'm10', 'm16'], proj: ['m05-9', 'm16-2', 'm16-3'],
        src: [['Uniswap Labs · Senior Smart Contract Engineer', 'https://jobs.ashbyhq.com/uniswap/9a047e27-54dd-44df-9c0c-4ca6bc2d57bf', '2026-03'], ['Morpho · Senior Protocol Engineer', 'https://jobs.ashbyhq.com/morpho/4d0d5b42-caca-47cc-8131-12cccd5691a5', '2026-11'], ['0x · Senior Smart Contract Engineer', 'https://jobs.ashbyhq.com/0x/2e757d9e-0ecc-4720-a505-c632360fe54f', '2026-12'], ['Aave Labs · Staff Smart Contract Engineer（2023 年发布，2026-12 仍在招）', 'https://jobs.eu.lever.co/aavelabs/a3f47e26-ab0a-403d-8e59-ca2d7e5b4fe7', '2026-12'], ['SynFutures · 智能合约工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/966', '2025-12'], ['CIAN · 智能合约开发工程师（上海，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1026', '2026-01'], ['Crypto.com · Solidity 工程师（新加坡 / 远程，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1254', '2026-08']] },
      { id: 'm19-2', n: '稳定币与 RWA 合约工程师', grp: 'EVM 合约', ind: ['defi'], en: 'Smart Contract Engineer (RWA / Tokenization)', tr: 'contract', freq: '中',
        what: '为稳定币发行方、代币化基金和代币化股票平台写发行合约，产出铸造、销毁、赎回、合规转账控制和运营管理工具。',
        req: ['Solidity 与 ERC-20 细节，3 年以上生产级合约经验（资深岗更多）', '权限设计：AccessControl、角色拆分、minter 额度、暂停与黑名单', '可升级代理、多签与时间锁、多链部署与部署后检查', '把合规要求写进合约：白名单转账、冻结、强制转移、登记日'],
        plus: ['ERC-3643、ERC-1400 等许可型代币标准', '跨链发行（burn-and-mint、CCTP 一类协议）与供应量对账', 'Go 后端（发行、储备记账、奖励分发服务）', '证券、基金或支付行业背景'],
        test: '常让你手写带角色、额度、暂停、黑名单的代币并写失败用例；系统设计考铸造赎回、冻结与强制转移、多链供应量控制和登记日分红；还会深挖升级流程和对账。',
        can: ['写出角色分离、带 minter 额度、暂停和黑名单的稳定币合约，并测试每个入口', '设计冻结和强制转移，并说出防滥用的护栏', '讲清多链发行时总供应量的不变量和在途金额怎么记', '完成一次 V1 → V2 升级演练和部署后检查'],
        entry: { proof: '一个权限完整、失败用例齐全的稳定币或许可型代币合约，附多链部署和对账脚本', first: '读 <a href="#m05-1">M05.1</a> 和 <a href="#m14-4">M14.4</a>，写出本篇实操题的合约再加一个 V2 升级演练' },
        mods: ['m02', 'm05', 'm14', 'm12'], proj: ['m05-1', 'm14-4', 'm16-4'],
        src: [['Ondo Finance · Blockchain Engineer', 'https://job-boards.greenhouse.io/ondofinance/jobs/4521614009', '2026-11'], ['Nasdaq · RWA Principal Protocol Engineer', 'https://web3.career/rwa-principal-protocol-engineer-nasdaq/153080', '2026-08'], ['Coinbase · Senior Software Engineer, Stablecoins', 'https://web3.career/senior-software-engineer-stablecoins-coinbase/152386', '2026-08'], ['Ihsan · Senior Smart Contract Engineer（Gold Token）', 'https://web3.career/senior-smart-contract-engineer-ihsan-gold-token-ihsan/155626', '2026-10'], ['Anchored Finance · 资深智能合约工程师（RWA/Tokenization，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1277', '2026-08'], ['深圳 DeFi × RWA 初创团队 · Solidity 智能合约工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1062', '2026-03']] },
      { id: 'm19-3', n: '钱包与账户抽象合约工程师', grp: 'EVM 合约', ind: ['wallet'], en: 'Smart Contract Engineer (Account Abstraction)', tr: 'contract', freq: '少',
        what: '为钱包和账户基础设施团队写智能账户、模块和 Paymaster 合约，产出账户实现、模块、测试，以及与 Bundler 的接口约定。',
        req: ['Solidity 与 EVM 调用语义、CREATE2、签名与重放防护', 'ERC-4337 全流程（EntryPoint、Bundler、Paymaster）和 ERC-7562 验证规则', 'EIP-7702、ERC-7579 / ERC-6900 模块化账户、ERC-1271', 'Foundry 测试和 trace 调试；Trust Wallet 一类岗位要求 1 年以上合约经验'],
        plus: ['形式化验证（Certora、Halmos）', 'Passkey / P-256 验签、社交恢复、多签（Safe 模块与守卫）', 'Rust（Bundler 或链抽象服务）', '参与过 EIP / ERC 讨论或开源账户实现'],
        test: '常问 UserOperation 全流程、验证阶段为什么受限、4337 与 7702 的区别；编码题写 validateUserOp 或会话密钥模块；安全深挖 Paymaster 白嫖、会话密钥越权和 7702 初始化抢跑。',
        can: ['写出带会话密钥的最小 4337 账户，验证阶段符合 ERC-7562', '设计不被白嫖的签名型 Paymaster', '说清 7702 委托的风险、初始化防抢跑和存储冲突', '区分验证失败和执行失败并定位原因'],
        entry: { proof: '一个带会话密钥和失败用例的 4337 账户，或给开源账户实现、模块库的 PR', first: '读 <a href="#m08-8">M08.8</a>，写出本篇实操题的账户，再补上参数检查和每日额度' },
        mods: ['m08', 'm02'], proj: ['m08-8', 'm08-12', 'm08-4'],
        src: [['Trust Wallet · Smart Contract Engineer', 'https://jobs.bnbchain.org/companies/trust-wallet/jobs/70584265-smart-contract-engineer', '2026-03'], ['Rhinestone · Senior Blockchain Engineer', 'https://jobs.coinfund.io/companies/rhinestone-2/jobs/84345285-senior-blockchain-engineer', '2026-06'], ['区块链基础设施团队 · 智能合约开发工程师（钱包 / AA 优先，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/994', '2025-12'], ['Ethereum Foundation · Developer Experience (Account Abstraction &amp; Interop)', 'https://web3.career/developer-experience-account-abstraction-interop-ethereum-foundation/142292', '2026-01']] },
      { id: 'm19-4', n: '区块链开发工程师（合约 + 链下服务）', grp: 'EVM 合约', ind: ['defi', 'trading'], en: 'Full-Stack Blockchain Engineer', tr: 'contract', freq: '中',
        what: '在小团队里同时负责合约和它周边的链下代码，产出合约、Relayer、Keeper、事件同步服务和前后端集成。',
        req: ['Solidity 开发、测试和部署', '一门后端语言（Go、TypeScript 或 Rust），会用 viem / ethers / go-ethereum 读写合约', '事件同步：确认数、重组回滚、幂等写入', '签名授权与 Relayer、Keeper：防重放、nonce 管理、卡单处理'],
        plus: ['链下撮合、链上结算的系统经验', '百万用户量级的分布式系统经验（资深岗）', 'ERC-3643、接入 Morpho 或 Uniswap 等协议', '独立负责过从部署到监控的整套上线'],
        test: '常见 take-home 是“合约 + 调用它的服务”，比如签名授权 + Relayer 提交或事件同步；系统设计考 Relayer / Keeper、事件同步和链下撮合链上结算，重点追问失败路径和幂等。',
        can: ['写出带重组回滚和幂等写入的事件同步服务', '设计防重放、防篡改、控成本的 Relayer', '写出 nonce 分配、卡单替换、空洞补齐的交易发送器', '划清链上链下边界，并说明运营方能作什么恶'],
        entry: { proof: '一个“合约 + Relayer + 事件同步”打通的小项目，附重组和失败恢复的测试', first: '做 <a href="#m16-3">M16.3</a> 的合约和索引，再加一个 Relayer 代付' },
        mods: ['m02', 'm01', 'm03', 'm08'], proj: ['m16-3', 'm01-9', 'm11-11'],
        src: [['PriorMarket · Staff Protocol Engineer, Smart Contracts', 'https://web3.career/staff-protocol-engineer-smart-contracts-priormarket/156416', '2026-11'], ['GRVT · Smart Contract / Protocol Engineer（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1255', '2026-08'], ['Hilior · 区块链开发工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1257', '2026-08'], ['Groma · Staff/Principal Full Stack Blockchain Engineer', 'https://web3.career/staff-principal-full-stack-blockchain-engineer-groma/152716', '2026-08'], ['Wormhole Labs · Full-Stack Blockchain Engineer（2025-01 发布，2026-12 仍在招）', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9', '2026-12']] },
      { id: 'm19-5', n: 'Solana 程序 / 全栈工程师', grp: 'Solana 与 Move', ind: ['defi', 'chain'], en: 'Solana Program Engineer / Full-Stack Solana Engineer', tr: 'contract', freq: '中',
        what: '给 DeFi、发币平台和代币化资产团队写 Solana 链上程序，产出账户布局、指令代码、攻击测试和可审计的升级方案；偏全栈的岗位还要在小团队里打通索引器、keeper 和前端，让交易稳定落地。',
        req: ['Rust，用 Anchor 或原生写过并上线 Solana 程序（常见要求 2 年以上 Solana 程序经验）', 'SVM 运行时：账户模型、PDA 与 CPI、租金、交易大小与 CU 限制、ALT', 'SPL Token、Token-2022 扩展与 ATA', '测试与安全：每条约束的失败用例、不变量、模糊测试，能配合审计', '全栈岗：TypeScript、@solana/web3.js 与 Anchor TS 客户端（签名、模拟、发送、确认），交易落地（blockhash 有效期、优先费、重发）', '全栈岗：链下服务，WebSocket 订阅、索引器、keeper / cranker'],
        plus: ['Pinocchio 等零拷贝底层框架、CU 优化和热点账户拆分经验', '在有真实交易量的主网程序上做过升级和账户迁移', '集成过 Jupiter、Kamino、Orca、Meteora、Drift、Raydium 等 Solana DeFi 协议的 SDK 或 CPI', 'Geyser 或服务商流式接口', 'React 前端和钱包适配器；借贷或金库产品的清算、再平衡经验', '开源 Solana 程序或工具贡献'],
        test: '常问账户模型与 EVM 的差异、账户约束漏写会被怎样攻击、热点账户和 CU 优化、Token-2022 扩展对记账的影响、升级权限放在哪；全栈岗多问交易为什么没上链、优先费怎么算、索引器怎么不丢事件、加字段时各层的发布顺序、CPI 调聚合器的结果检查。系统设计常考借贷或金库的全链路；take-home 是一个 Anchor 金库或托管程序附测试，全栈岗是一条指令加客户端和 keeper。',
        can: ['用 Anchor 写一个带 PDA 金库的程序，并为每条约束写失败用例', '说清 Solana 特有的漏洞类别和对应修法', '为高并发指令设计不抢写锁的账户布局，设计升级时的账户迁移和升级权限', '写一个先模拟、自己重发、按有效期判断过期的交易发送器', '设计不丢事件的索引器和清算 keeper，把一个借贷或金库功能从程序做到页面'],
        entry: { proof: '一个带完整失败用例的开源 Anchor 程序，附 CU 记录；偏全栈的再加 keeper、索引器和页面，附交易落地率数据', first: '做 <a href="#m06-7">M06.7</a> 的程序，为每条账户约束写一个失败用例，再按 <a href="#m06-8">M06.8</a> 给它写客户端和交易发送器' },
        mods: ['m06', 'm02', 'm05', 'm01'], proj: ['m06-7', 'm06-8', 'm01-8'],
        src: [['Solana Foundation · Solana Program Engineer（2025-11 发布，仍在招）', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3', '2026-12'], ['Baton（pump.fun）· Staff Solana Program Engineer', 'https://jobs.ashbyhq.com/batoncorporation/1b2ef7c1-b5a4-40e0-8bad-40f3ca790ed6', '2026-01'], ['Dinari · Solana Smart Contract Engineer', 'https://jobs.theblockchainassociation.org/companies/dinari-2/jobs/89025804-solana-smart-contract-engineer', '2026-08'], ['Saifuro · Web3 Smart Contract Engineer (Rust, Solana)', 'https://web3.career/smart-contract-engineer-rust-solana-saifuro/155567', '2026-10'], ['Tervanio · Senior Rust Solana Developer（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1354', '2026-11'], ['R3 · Senior Engineer, Solana', 'https://careers.r3.com/jobs/8433229-senior-engineer-solana', '2026-09'], ['Impossible Finance · Full Stack / Protocol Engineer (Rust &amp; Solana)', 'https://freehire.me/jobs/full-stack-protocol-engineer-rust-solana-impossible-finance-vit4k4td', '2026-01'], ['Propr · Software Engineer - Solana', 'https://freehire.me/jobs/software-engineer-solana-propr-limited-qbqy3kgs', '2026-05'], ['FBYT · Full-Stack Solana Developer', 'https://fbyt.io/careers#full-stack-solana-developer-d5203449', '2026-11']] },
      { id: 'm19-6', n: 'Move 合约工程师（Sui / Aptos）', grp: 'Solana 与 Move', ind: ['defi', 'chain'], en: 'Move Smart Contract Engineer', tr: 'contract', freq: '少',
        what: '在 Sui、Aptos 或 Move 系新链上写 DeFi 和资产模块，产出 Move 包、测试、形式化规格和升级方案。',
        req: ['Move 语言：能力系统、泛型、模块；写过带测试的 Move 包', 'Sui 对象模型（独占、共享、不可变）或 Aptos 资源模型与 Fungible Asset', '权限与升级：AdminCap、一次性见证、UpgradeCap、版本号迁移', 'DeFi 基础：AMM、集中流动性、锁仓投票或借贷中的至少一种'],
        plus: ['Move Prover 等形式化验证经验', '主网 Move 模块地址或审计报告（GSN 要求投递时附上）', 'Solidity 或 Rust 合约经验，能做跨生态移植', 'TypeScript SDK 与 PTB 拼装'],
        test: '常问四种能力和热土豆、Sui 与 Aptos 的状态模型、AdminCap 和包升级、共享对象和独占对象怎么划分、Prover 能证明什么；常见作业是共享池或闪电贷模块加失败用例，还会让你复盘 Cetus 事件。',
        can: ['写出校验池子 ID 的热土豆闪电贷，并为失败路径写测试', '为一个协议划分独占对象和共享对象，避免热点', '设计带版本号的包升级与迁移', '为代币模块写 Prover 规格并说出它的边界'],
        entry: { proof: '一个带失败用例和版本迁移的开源 Sui Move 包', first: '读 <a href="#m06-9">M06.9</a>，在本地网络发布共享计数器，再写热土豆闪电贷' },
        mods: ['m06', 'm05', 'm02'], proj: ['m06-9'],
        src: [['Momentum · 智能合约工程师（SUI 链 DEX · ve3,3）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1207', '2026-06'], ['Global Settlement Network · Web3 Senior Protocol Engineer (Move VM)', 'https://web3.career/senior-protocol-engineer-move-vm-globalsettlementnetwork/155675', '2026-10'], ['Mysten Labs · DeFi Engineer（已关闭）', 'https://jobs.electriccapital.com/companies/mysten-labs/jobs/65607090-defi-engineer', '2026-01'], ['Mysten Labs · Software Engineer, Partner Solutions (Greece)（已下线）', 'https://jobs.ashbyhq.com/mystenlabs/7a9c9bef-677d-4209-b305-276f31bba4d7', '2026-09']] },
    ] },
  { id: 'frontend', name: '前端与客户端', mod: 'm20', learn: ['m03', 'm08'], tracks: ['frontend'], who: 'Uniswap、Hyperliquid、Polymarket 等 DApp 与交易产品，MetaMask、Phantom、OKX Wallet 等钱包，交易所的 Web3 产品线',
    what: '做用户直接接触的那一层：DApp 网页、交易界面、浏览器插件钱包和移动端钱包。和 Web2 前端相比，多了钱包连接、签名与交易状态、链上金额精度，以及前端安全（钓鱼签名、依赖包投毒）。',
    roles: [
      { id: 'm20-1', n: 'Web3 前端开发工程师（DApp 方向）', grp: 'DApp 前端', ind: ['defi', 'wallet'], en: 'Senior Frontend Engineer (Web3 / DeFi)', tr: 'frontend', freq: '多',
        what: '给协议或交易所的链上产品做网页：连钱包、读写合约、展示资产和交易状态，产出用户每天用的兑换、质押、借贷和金库页面。',
        req: ['React / Next.js、TypeScript，有上线过、有真实用户的产品', 'wagmi + viem（部分岗位仍写 ethers.js、web3.js），TanStack Query 数据层', '钱包集成与签名标准：EIP-1193、EIP-6963、WalletConnect、EIP-712', '处理拒签、切链、加速、回滚等交易状态，金额全程 bigint', '前端安全：依赖与发布安全、签名前解释', '3 年以上前端经验（资深和专家岗 5 年以上）；不少岗位把 Web3 经验列为加分项'],
        plus: ['账户抽象：EIP-5792 批量调用、EIP-7702、ERC-1271 验签', 'RainbowKit / Reown AppKit、嵌入式钱包', '设计系统、组件库和大型依赖迁移经验', 'The Graph 等索引方案', 'E2E 测试与 CI/CD'],
        test: '常考精度与 bigint 手写、完整写入流程、交易状态与替换、链上读请求的缓存与失效、签名与授权、前端防篡改；不少团队用 2–3 小时的 take-home 代替现场编码。',
        can: ['用 wagmi + viem 连接钱包并读写合约，正确处理单位精度和交易的每个状态', '设计统一的链上数据层：去重、multicall、按区块失效', '实现 SIWE、EIP-712 和授权签名，并在签名前给出人话解释', '讲清前端被篡改的风险和分层防护，主导一次依赖升级的灰度和回滚'],
        entry: { proof: '一个线上可访问的 DApp：钱包连接、交易状态、缓存策略都完整，附 E2E 测试', first: '做 <a href="#m03-10">M03.10</a> 和 <a href="#m03-11">M03.11</a> 的兑换前端并部署到测试网' },
        mods: ['m03', 'm08', 'm14'], proj: ['m03-10', 'm03-11', 'm14-7', 'm15-7'],
        src: [['ether.fi · Senior Frontend Engineer', 'https://jobs.ashbyhq.com/ether.fi/655bb667-020e-49ae-bc37-427dcf2b9916', '2026-09'], ['SynFutures · 前端工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/960', '2025-12'], ['OK · web 前端开发专家（web3 方向）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/982', '2025-12'], ['Blockchain.com · Front-End Engineer (React)', 'https://job-boards.greenhouse.io/blockchain/jobs/7480518', '2025-12'], ['Uniswap Labs · Senior Frontend Infrastructure Engineer（已下线）', 'https://jobs.ashbyhq.com/uniswap/c9fe612e-7c29-47a4-b2a3-2a9d1185f5ef', '2026-03']] },
      { id: 'm20-2', n: 'Web3 全栈工程师', grp: 'DApp 前端', ind: ['defi', 'data'], en: 'Full Stack Engineer (Web3)', tr: 'frontend', freq: '中',
        what: '一个人把一条功能从合约事件做到页面：前端、API、索引和数据库都写，产出能直接上线的 DeFi 产品功能。',
        req: ['React / Next.js、TypeScript，加一门后端语言（Node.js 为主，也有 Go）', 'SQL 与数据建模，能写和优化 PostgreSQL 查询', '能读懂 Solidity，会用 wagmi + viem 读写合约', '至少一种索引方案：The Graph 子图、Ponder 或自建', '5 年以上经验（Staff 岗 8–10 年以上）'],
        plus: ['多链与重组处理经验', 'GraphQL API 和 SDK 设计', '可观测性：Sentry、Grafana、p95 优化', 'Chrome 扩展或 Solana 接入'],
        test: '常考读链和读 API 的划分、索引延迟与重组、uint256 跨层存储、日志回填、多链 API 设计、SIWE 与合约钱包验签，现场读一段 Solidity 说调用和事件。',
        can: ['用索引框架或自建跟块器把合约事件写进数据库，并处理重组和回填', '设计带 indexedBlock、游标分页和缓存的多链 API', '给“我的仓位”这类页面划清读链和读 API 的边界', '实现同时支持 EOA 和合约钱包的 SIWE 登录后端'],
        entry: { proof: '一个合约 + 索引 + API + 页面都齐全的作品，附重组测试', first: '做 <a href="#m16-2">M16.2</a>、<a href="#m16-3">M16.3</a> 的金库毕业项目，把历史和统计改为读自己的 API' },
        mods: ['m03', 'm04', 'm16'], proj: ['m16-2', 'm16-3', 'm16-4', 'm03-11'],
        src: [['Morpho · Staff Fullstack Engineer', 'https://jobs.ashbyhq.com/morpho/c3f651fe-5df8-4aba-8db2-e936f2cdbcf6', '2026-04'], ['VanEck · Full Stack Engineer (Web3)', 'https://web3.career/full-stack-engineer-web3-vaneck/154235', '2026-09'], ['ether.fi · Senior Full Stack Software Engineer', 'https://jobs.ashbyhq.com/ether.fi/187143a7-922b-4622-a0d2-e5b6f4b59e4c', '2026-12'], ['AI+DEX 公司 · 全栈工程师（偏前端）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1159', '2026-05']] },
      { id: 'm20-3', n: '交易前端工程师', grp: '交易前端', ind: ['trading', 'defi', 'cex'], en: 'Frontend Engineer, Trading', tr: 'frontend', freq: '中',
        what: '给永续 DEX、预测市场、交易所和钱包里的交易产品做下单界面：订单簿、K 线、下单、持仓、资金费率和强平价，要求实时、准确、不卡。',
        req: ['React + TypeScript（多数岗位还要 Next.js），3–5 年以上前端经验（Staff 岗 5 年以上）', '做过交易、交易所或金融类界面，懂订单簿、持仓和成交', 'WebSocket 实时数据：快照加增量合并、序号缺口重同步、断线重连', '高频渲染性能：按帧批量更新、虚拟列表、性能剖析，能给出延迟和渲染预算', '懂下单精度：tick size、lot size、价格与数量的字符串和大整数处理'],
        plus: ['TradingView Charting Library 二开（datafeed、图上画单）', '永续机制：标记价格、资金费率、保证金与强平', 'Hyperliquid、Polymarket 等签名下单（EIP-712 订单、代理钱包）', '自托管和嵌入式钱包的上手流程', '前端可观测性与事故复盘；React Native 移动端'],
        test: '常考订单簿快照加增量的合并、每秒数百条消息的渲染优化、断线重连后的数据一致性、强平价与盈亏计算、签名下单与乐观更新对账，系统设计考扛住 10 倍流量的永续交易页。',
        can: ['实现一个快照加增量、能处理序号缺口和交叉盘的本地订单簿', '把高频行情页优化到不掉帧，并拿出剖析前后对比', '算出并展示未实现盈亏、强平价和资金费，按品种规则取整下单参数', '做完从签名下单到成交回报的完整界面状态和对账'],
        entry: { proof: '一个接公开 WebSocket 的订单簿与 K 线页面，附渲染性能剖析前后对比', first: '按 <a href="#m09-8">M09.8</a> 做订单簿组件，再接一个永续交易所的测试网下单（<a href="#m11-10">M11.10</a>）' },
        mods: ['m09', 'm11', 'm03'], proj: ['m09-8', 'm11-7', 'm11-10', 'm11-12'],
        src: [['Polymarket · Senior Web Engineer, Perpetuals（已关闭）', 'https://jobs.generalcatalyst.com/companies/polymarket/jobs/89947208-senior-web-engineer-perps', '2026-08'], ['Jito Labs · Senior Frontend Engineer - JTX（交易 App，已关闭）', 'https://jobs.electriccapital.com/companies/jito-labs/jobs/91716985-senior-frontend-engineer-jtx', '2026-09'], ['Phantom · Staff Software Engineer, Frontend (Trading)（已关闭）', 'https://jobs.solana.com/companies/phantom/jobs/88038340-staff-software-engineer-frontend-trading', '2026-07'], ['Douro Labs · Staff Frontend Engineer（Superluminal 永续交易界面，已关闭）', 'https://freehire.me/jobs/staff-frontend-engineer-douro-labs-p3v6bxal', '2026-08'], ['Startup Talents（猎头，公司未具名）· Principal Frontend Engineer, Real-Time Trading', 'https://freehire.me/jobs/remote-principal-frontend-engineer-real-time-trading-startup-talents-aq5nivlg', '2026-04']] },
      { id: 'm20-4', n: '钱包前端 / 移动端工程师', grp: '钱包客户端', ind: ['wallet', 'cex'], en: 'Software Engineer, Frontend (Extension & Mobile) / Software Engineer, Mobile (iOS / Android)', tr: 'frontend', freq: '中',
        what: '写钱包客户端本身：用 TypeScript、React 和 React Native 做插件、网页和手机共用的业务层（资产页、交易确认页、新链接入），或用 Swift、Kotlin 做手机的原生层（密钥存储、生物识别、MPC 或硬件签名流程、设备安全）。',
        req: ['TypeScript、React / React Native，浏览器插件（Manifest V3）或跨端开发经验；走原生方向则要 Swift / Kotlin，平台基础扎实：生命周期、并发、内存', '懂助记词与 HD 派生、签名类型（personal_sign、EIP-712）和 EIP-1193 / EIP-6963', '能把交易和授权签名“翻译”给用户，懂常见钓鱼签名，能把签名流程在各端做成一致', '原生方向：Keychain / Keystore、Secure Enclave / StrongBox、生物识别、加密存储', '3–5 年以上前端或移动端经验（资深岗 5 年以上，币安资深岗要 5 年以上原生 Android；MetaMask Staff 岗 8 年以上，Block Staff 岗 12 年以上软件经验）'],
        plus: ['viem / ethers / @solana/web3.js 等多链 SDK，交易模拟与风险情报', '账户抽象（ERC-4337、EIP-7702）、Passkey 与嵌入式钱包', '永续、兑换等交易功能在钱包里的落地；设计系统与跨端组件库', '证书固定、代码混淆、Root / 越狱检测、反调试、App 证明（App Attest / Play Integrity）', 'gomobile 或 Rust（UniFFI）绑定 MPC、签名核心库', '硬件钱包或外部签名设备的集成，比特币、多签与恢复流程经验'],
        test: '常问插件钱包的进程隔离与 vault 加密、MV3 后台被回收后的状态恢复、插件和手机共用的资产控制器、签名前怎么解释交易与授权签名、加链清单、发版被投毒时怎么止损；原生方向再问助记词和分片在手机上怎么存、换机怎么迁移、Root 与 Hook 设备上的取舍、证书固定和 App 证明的边界、跨语言绑定的线程和崩溃，系统设计考 MPC 或手机 + 硬件 + 服务端的 2-of-3 恢复。',
        can: ['实现 EIP-1193 provider、EIP-6963 广播和按站点授权的最小插件钱包', '解析交易与 Permit / Permit2 签名并给出风险提示', '写出插件和手机共用、可恢复、可迁移的资产控制器，按 nonce 归组跟踪加速和取消的交易', '用 Keystore / Secure Enclave 包装密钥保护种子并绑定生物识别，把 Go 或 Rust 写的签名库安全地接进 App', '给出 Root / Hook 设备上的功能分级，设计丢手机、丢硬件、服务端停服三种情况的恢复流程'],
        entry: { proof: '一个能连接、签名、解析交易并提示钓鱼签名的插件钱包演示，或一个安全存储 Demo（包装密钥 + 生物识别签名 + 截屏防护，附威胁清单），代码开源', first: '做 <a href="#m15-1">M15.1 托管钱包</a> 的前端部分，加上签名前的交易解析与风险提示；走原生方向的读 <a href="#m03-12">M03.12</a> 和 <a href="#m08-5">M08.5</a>，再补一份丢手机的恢复流程图' },
        mods: ['m08', 'm03', 'm02', 'm00'], proj: ['m03-6', 'm03-12', 'm08-2', 'm15-1', 'm08-5', 'm08-12'],
        src: [['Phantom · Senior Software Engineer, Frontend（2025-11 发布，仍在招）', 'https://jobs.ashbyhq.com/phantom/e7b83c02-55c2-4037-9209-93deb3b7492c', '2026-12'], ['MetaMask · Senior Software Engineer: Assets', 'https://freehire.me/jobs/senior-software-engineer-assets-metamask-ryxylyx3', '2026-11'], ['MetaMask · Staff Software Engineer, Perpetuals（已关闭）', 'https://freehire.me/jobs/staff-software-engineer-perpetuals-metamask-56yp7kki', '2026-10'], ['Trust Wallet · Senior Mobile Engineer (React Native)', 'https://jobs.ashbyhq.com/trust-wallet/b9b6b77a-cd08-4063-9a72-bae133875a44', '2026-07'], ['V2EX · 区块链钱包开发工程师（远程）', 'https://v2ex.com/t/1214384', '2026-05'], ['Block · Staff iOS Software Engineer, Bitcoin（已关闭）', 'https://freehire.me/jobs/staff-ios-software-engineer-bitcoin-block-7o2s3zju', '2026-11'], ['BitGo · Senior Software Engineer - Mobile (React Native/iOS/Android)', 'https://job-boards.greenhouse.io/bitgo/jobs/8931487002', '2026-11'], ['OKX · Software Engineer, Mobile, Web3', 'https://job-boards.greenhouse.io/okx/jobs/7777043003', '2026-06'], ['Bitget · 区块链钱包 iOS 开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/42a45800-7ef1-4aa7-b314-05349ebf9570', '2026-11'], ['币安 · Senior Android Developer - Cryptographic（MPC 钱包）（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002707101', '2026-10']] },
    ] },
  { id: 'security', name: '安全', mod: 'm21', learn: ['m02', 'm05', 'm08'], tracks: ['security'], who: 'OpenZeppelin、Trail of Bits、CertiK、慢雾等安全公司，交易所和钱包的安全团队，DeFi 协议的安全团队，Chainalysis、Hypernative、Blockaid 等监控公司',
    what: 'Web3 安全岗按招聘名称分两大块。一块和 Web2 安全一脉相承：应用安全、渗透测试、安全运营、安全合规，交易所和钱包公司招得最多，看重通用安全功底再加链上知识。另一块是 Web3 特有的：智能合约审计、区块链安全、链上威胁研究，看重合约和协议层的漏洞挖掘能力。',
    roles: [
      { id: 'm21-1', n: '智能合约审计师（安全研究员）', grp: '智能合约审计', ind: ['security', 'defi'], en: 'Blockchain Security Researcher', tr: 'security', freq: '多',
        what: '在审计公司或安全团队里按项目审合约和协议，产出带 PoC 的审计报告、定级理由和修复复核。',
        req: ['Solidity 与 EVM，熟悉重入、权限与初始化、预言机与价格操纵、舍入与精度等漏洞类型', '懂 AMM、借贷与清算、ERC-4626 金库，最好也懂跨链桥', '用 Foundry 写 PoC 和不变量测试，报告写得清楚，英文读写流利', '公开的审计记录、竞赛或漏洞赏金成绩'],
        plus: ['Echidna、Medusa、Halmos 等模糊测试与符号执行工具', 'Move、Rust / Solana 等非 EVM 生态的审计经验', '会搭自己的审计辅助脚本或 AI 工作流，并能核对它的结果', 'Web2 安全（渗透、应用安全）经验', '博客、公开报告或事故复盘文章'],
        test: '很少考算法题。常见的是投递前的链上小挑战、2 小时到几天的审计作业（交报告和 PoC），终面先讲作业再现场读代码，深挖你最好的一个发现、定级理由和 AI 疑点怎么验证。',
        can: ['按威胁模型和不变量逐个检查权限、外部调用、记账与舍入、价格来源', '把漏洞写成一条命令能跑的 PoC 测试，并给出修复和定级理由', '在有限时间里排出审计优先级，并用工具和 AI 辅助审查而不让误报进报告'],
        entry: { proof: '审计竞赛的有效提交，或公开的审计报告与漏洞分析文章', first: '按 <a href="#m02-10">M02.10</a> 复现 3 个真实漏洞，再参加一场竞赛' },
        mods: ['m02', 'm05', 'm04'], proj: ['m02-10', 'm16-2', 'm16-4'],
        src: [['OpenZeppelin · Blockchain Security Researcher', 'https://openzeppelin.com/careers/opening/?gh_jid=4254142003', '2026-02'], ['CertiK · Blockchain Security Expert - Security Audit Track', 'https://jobs.lever.co/certik/d3b215da-1367-4a98-9fcf-4a63249125da', '2026-12'], ['Cantina（Spearbit）· Security Researcher', 'https://builtin.com/job/security-researcher/7255703', '2026-02'], ['Certora · Web3 Security Researcher', 'https://jobs.coinfund.io/companies/certora/jobs/72574587-web3-security-researcher-est-to-gmt-4', '2026-03'], ['Hacken · Senior Smart Contract Auditor, Solidity', 'https://freehire.me/jobs/senior-smart-contract-auditor-solidity-hacken-j4husyqv', '2026-11'], ['Ju.com · 智能合约审计工程师', 'https://github.com/rebase-network/who-is-hiring/issues/968', '2025-12'], ['慢雾科技 · 区块链安全工程师', 'https://www.liepin.com/job/1941189165.shtml', '2026-12']] },
      { id: 'm21-2', n: '形式化验证工程师', grp: '智能合约审计', ind: ['security', 'defi'], en: 'Formal Verification Researcher', tr: 'security', freq: '少',
        what: '把协议的正确性写成规则，用证明器或符号执行证明它成立或找出反例，产出规格、证明结果、假设清单和漏洞报告。',
        req: ['Solidity 与 EVM，懂金库、借贷等 DeFi 机制，能判断哪些性质出错会丢钱', '至少一种验证工具：Certora CVL、Halmos、SMT 求解器或模型检查器', '读懂反例，区分真漏洞、规格错误和建模假设', '数学、计算机或相关方向的研究生背景常见（优秀本科可考虑），3 年以上开发经验'],
        plus: ['Dafny、Lean4、Coq 等定理证明经验', 'BMC、k-induction、IC3/PDR、抽象解释等算法背景，或 POPL、CAV、FMCAD 论文', 'Z3、CVC5 等求解器的开源贡献', 'ZK 电路的约束检查（Circom、Picus）'],
        test: '常给一个金库或代币合约让你写规则、读反例；工具岗加考 SMT 编码和模型检查算法；部分公司有带回家作业，交一份写清假设的验证报告。',
        can: ['为一个 DeFi 协议选出关键性质并写成规则', '处理超时和假反例，并把每个假设记录下来', '向客户讲清证明覆盖了什么、没覆盖什么'],
        entry: { proof: '一个公开的规则仓库，附一次用规则抓到 bug 的记录', first: '按 <a href="#m05-5">M05.5</a> 理解金库数学，再用 Halmos 证明本篇实操题里的数学函数' },
        mods: ['m02', 'm05', 'm07'], proj: ['m02-10', 'm05-5', 'm16-4'],
        src: [['Certora · Senior Formal Verification Researcher', 'https://careers.certora.com/jobs/7247534-senior-formal-verification-researcher-est-to-gmt-4', '2026-02'], ['CertiK · Software Engineer (Engineer III to Principal) - Formal Methods', 'https://jobs.lever.co/certik/f8fbe497-34d2-49fa-9308-879f0ffd8fa8', '2026-12'], ['Trail of Bits · Senior Security Engineer, Research &amp; Engineering', 'https://apply.workable.com/j/82AEBAB99A', '2026-09'], ['Veridise · Formal Methods Researcher for ZK', 'https://www.builtinaustin.com/job/formal-methods-researcher-zk/9288075', '2026-07']] },
      { id: 'm21-3', n: 'ZK 与密码学审计师', grp: '智能合约审计', ind: ['security', 'chain'], en: 'Zero Knowledge / Cryptography Auditor', tr: 'security', freq: '少',
        what: '在审计公司给客户审 ZK 电路、zkVM 程序和密码学实现，产出带复现步骤的审计报告和修复建议。',
        req: ['至少一种 zkDSL：Circom、Noir、Halo2 或 Cairo，能读懂约束而不只是见证生成代码', '懂完备性、可靠性、零知识，能把漏洞对到它破坏的性质上', '有限域与椭圆曲线基础：域溢出、比特别名、点校验、Fiat–Shamir', 'Rust 要强；1 年以上密码学或 ZK 审计经验常见'],
        plus: ['zkVM（RISC Zero、SP1）或递归证明的审计经验', '公开审计报告、ZK Hack 谜题或漏洞披露', '写过约束检查或差分测试工具', '合约审计经验（验证合约和链上集成）'],
        test: '常现场给几十行 Circom 或 Noir 找欠约束并说出篡改方式，再深挖三条性质、Fiat–Shamir、点校验和 zkVM 信任边界；多有带回家作业或付费试审。',
        can: ['找出电路欠约束并写篡改见证的 PoC', '检查 Fiat–Shamir transcript 和曲线点校验', '为 zkVM 项目梳理输入、输出和程序标识三条信任边界'],
        entry: { proof: '一个 ZK 漏洞复现仓库，加一份电路自审报告', first: '读 <a href="#m07-3">M07.3</a> 写第一个电路，再从 zkbugs 复现 3 个漏洞' },
        mods: ['m07', 'm02', 'm04'], proj: ['m07-3', 'm07-7', 'm02-10'],
        src: [['Nethermind · Zero Knowledge/Cryptography Auditor（已关闭）', 'https://builtin.com/job/zero-knowledge-cryptography-auditor/8463240', '2026-03'], ['Hyphen Connect（代招）· Zero Knowledge/Cryptography Auditor（已关闭）', 'https://builtin.com/job/zero-knowledge-cryptography-auditor/9710220', '2026-07'], ['Least Authority · Security / Cryptography Researcher &amp; Engineer', 'https://leastauthority.softgarden.io/job/33113013?l=en', '2026-12'], ['Least Authority · Senior Software Security Analyst &amp; Engineer', 'https://leastauthority.softgarden.io/job/33113037?l=en', '2026-12']] },
      { id: 'm21-4', n: '安全工具与 AI 审计工程师', grp: '智能合约审计', ind: ['security', 'ai'], en: 'Security Tooling Engineer', tr: 'security', freq: '少',
        what: '给审计团队造工具：静态分析规则、编译器前端、AI 审计 Agent，产出能自动报出漏洞的检测器和评测数据。',
        req: ['Python、Rust、Go 或 TypeScript 之一，能写程序分析代码（AST、控制流图、数据依赖）', 'Solidity 与 EVM，熟悉常见漏洞模式，能判断工具报的是不是真问题', '会设计评测：正负样本、精确率和召回率、防数据泄漏', 'AI 方向：大模型工具调用、Agent 流程和上下文管理'],
        plus: ['Slither、Semgrep 检测器或编译器、分析工具的开源贡献', '编译原理、类型系统和中间表示（编译器岗要求 3 年以上编译器开发经验）', 'CTF 或审计竞赛成绩', '多模型评测和成本优化经验'],
        test: '常让你为一个真实攻击设计检测规则并说出误报来源，再考评测集怎么建、AI 审计流水线怎么设计；编译器岗加考解析、继承线性化和语义分析。',
        can: ['把一类漏洞写成检测器，并用正负样本量化效果', '建一个防泄漏的 AI 审计评测集', '设计带 PoC 验证环节的 AI 审计流水线'],
        entry: { proof: '2–3 个带评测数据的检测器，或一个带评测集的 AI 审计原型', first: '读 <a href="#m02-10">M02.10</a> 的工具链部分，写本篇实操题的 Slither 检测器' },
        mods: ['m02', 'm13'], proj: ['m02-10', 'm13-5', 'm02-13'],
        src: [['CertiK · Blockchain Security Expert - Anti Defect Track', 'https://jobs.lever.co/certik/c4ddca58-1476-438a-8eb3-8d3e05eae19a', '2026-12'], ['CertiK · Solidity Compiler Frontend Engineer（已关闭，网页存档）', 'https://web.archive.org/web/20260928161750/https://jobs.lever.co/certik/93ff3247-b56b-40a1-a4a1-daa0456663bf', '2026-12'], ['Bybit · Smart Contract Security Audit Intern (AI Audit)', 'https://jobs.dragonfly.xyz/companies/bybit/jobs/92968630-smart-contract-security-audit-intern-ai-audit', '2026-09'], ['Confidential · AI Blockchain Security Engineer', 'https://web3.career/ai-blockchain-security-engineer-confidential/150423', '2026-06'], ['AuditSmart · AI/ML Engineer, LLM Security Applications', 'https://www.auditsmart.org/careers', '2026-12']] },
      { id: 'm21-5', n: '协议安全工程师', grp: '区块链安全', ind: ['security', 'defi'], en: 'Protocol Security Engineer', tr: 'security', freq: '中',
        what: '在协议团队、公链生态或做链上业务的金融机构内部，对每一次合约发布和升级签字放行，产出威胁模型、上线清单、权限与多签流程、不变量测试和应急机制。',
        req: ['Solidity 与 EVM，能读合约源码、原始 calldata 和交易 trace；DeFi 常见失效模式（预言机、闪电贷、舍入、桥）', '可升级合约、权限分层、多签与时间锁的设计和运营', 'Foundry 测试、不变量与模糊测试、Slither 一类静态分析', '威胁建模和代码评审；3–5 年以上合约安全或合约开发经验（资深 5–8 年以上）'],
        plus: ['Rust / Solana 或 Move 合约审查', '形式化验证（Certora、Halmos）', '漏洞赏金、审计竞赛或公开的漏洞披露', '主持过应急响应或治理攻击处置', '用大模型做审查工具，并能核对它的结果'],
        test: '常给一个升级提案、一段金库代码或一笔多签交易让你审，再问放行标准怎么定、依赖协议出事怎么办、应急机制怎么预留；部分团队有 2–8 小时的带回家作业。',
        can: ['为一个协议写威胁模型、权限表和上线清单', '核验一笔多签交易能不能签', '为新集成或新抵押资产做尽调并给出放行结论', '组织一次应急响应并写复盘'],
        entry: { proof: '漏洞赏金或审计竞赛记录，加一份你写的上线安全清单和一组不变量测试', first: '按 <a href="#m16-4">M16.4</a> 给毕业项目写威胁模型、权限表和应急手册，再做本篇实操题 1 的多签核验脚本' },
        mods: ['m02', 'm05', 'm08', 'm16'], proj: ['m16-4', 'm02-12', 'm16-3'],
        src: [['BNY · Blockchain Security Engineer (Smart Contract)（web3.career）', 'https://web3.career/blockchain-security-engineer-smart-contract-bny/156461', '2026-11'], ['Rain · Senior Blockchain Security Engineer（web3.career）', 'https://web3.career/senior-blockchain-security-engineer-rain/156304', '2026-11'], ['Galaxy · VP, Senior Blockchain Security Engineer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6238217004', '2026-10'], ['Mysten Labs · Senior Security Engineer, DeFi', 'https://jobs.ashbyhq.com/mystenlabs/cd2d17ec-46a7-4f25-a5fe-aa9c51ff11b1', '2026-09'], ['Kiln · Senior Protocol Security Engineer（已关闭）', 'https://jobs.blueyard.com/companies/kiln/jobs/70564784-senior-protocol-security-engineer', '2026-03'], ['davionlabs（ApeX）· 区块链安全工程师（freehire）', 'https://freehire.me/jobs/qu-kuai-lian-an-quan-gong-cheng-shi-blockchain-security-engineer-davionlabs-svjr7uzr', '2026-11']] },
      { id: 'm21-6', n: '钱包安全工程师（托管与密钥）', grp: '区块链安全', ind: ['security', 'wallet', 'cex'], en: 'Wallet Security Engineer', tr: 'security', freq: '中',
        what: '为交易所、托管机构、银行和上市公司金库守住私钥、签名和资金流转系统：定密钥与签名的安全架构，再从攻击者角度验证它，产出签名系统威胁模型、签名侧策略、密钥仪式流程和恢复演练记录。',
        req: ['UTXO 和账户模型、HD 派生、交易签名；能读 Go、Rust 或 Java 写的签名和审批代码', '多签、MPC / TSS、HSM / KMS、TEE 各防什么、不防什么', '冷、温、热钱包架构，密钥生成、备份、轮换、销毁的全生命周期', '威胁建模和设计评审；3 年以上安全、钱包或支付系统经验（资深 8 年以上）'],
        plus: ['PSBT、多签脚本和硬件钱包测试经验', '主持过密钥仪式或恢复演练', '交易所提币风控或反欺诈规则经验', '对 MPC 或 HSM 供应商做过技术尽调'],
        test: '常问业务机器失守时签名侧怎么兜底、MPC 和 HSM 不防什么、热钱包上限怎么定，再让你设计密钥仪式或备份恢复，比特币岗加考 PSBT；国内钱包安全风控岗加考提币风控和假充值。',
        can: ['设计业务机器失守时仍转不空热钱包的签名侧校验', '设计三层钱包并算出热钱包上限', '设计密钥仪式和备份恢复演练', '对 MPC 实现或供应商做技术尽调'],
        entry: { proof: '一份签名服务威胁模型加签名侧校验代码，和一次恢复演练记录', first: '读 <a href="#m08-10">M08.10</a> 和 <a href="#m15-1">M15.1</a>，给托管钱包 Demo 补上签名侧的审批验签、账本核对和限额' },
        mods: ['m08', 'm09', 'm06'], proj: ['m08-10', 'm15-1', 'm08-9'],
        src: [['Coinbase · Staff Blockchain Security Engineer', 'https://www.coinbase.com/careers/positions/8448640?gh_jid=8448640', '2026-12'], ['Bithumb · Wallet Security Engineer（freehire）', 'https://freehire.me/jobs/wallet-security-engineer-bithumb-rfpxgeih', '2026-08'], ['Strategy · Bitcoin Security Engineer（freehire）', 'https://freehire.me/jobs/bitcoin-security-engineer-microstrategy1-2nuxvywb', '2026-11'], ['Bullish · Specialist, Digital Asset Security（已关闭）', 'https://jobs.theblockchainassociation.org/companies/bullish-2/jobs/75732519-specialist-digital-asset-security', '2026-04'], ['远程交易所 · 钱包安全风控工程师（V2EX 招聘帖）', 'https://www.v2ex.com/t/1182177', '2025-12'], ['CEX · 钱包安全风控工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/995', '2025-12']] },
      { id: 'm21-7', n: 'Web3 安全工程师（交易所）', grp: '区块链安全', ind: ['security', 'cex', 'wallet'], en: 'Web3 Security Engineer', tr: 'security', freq: '少',
        what: '在交易所的 Web3 安全组，给交易所自己的 Web3 业务（Web3 钱包、链上产品、自研合约）和待上线代币做安全审查，并把链上欺诈手法做成钱包的检测和拦截规则，产出上币安全结论、审计意见和反欺诈规则。',
        req: ['Solidity 与 EVM，能读代币合约、交易 trace 和字节码', '钱包攻击手法：授权与 Permit、EIP-7702 委托、地址投毒、貔貅盘、drainer', 'Python、Go、Rust 或 Java 之一，能写扫描、监控和数据处理工具', '3 年以上区块链安全、合约审计或钱包安全经验；开发岗另需 4–5 年后端经验'],
        plus: ['交易所上币或充提经验', 'Slither、Foundry 分叉测试、反编译工具', '漏洞赏金或审计竞赛记录', '用 AI 和数据工具整理攻击模式'],
        test: '常给一个待上线代币或一笔被盗交易让你分析，问钓鱼签名的拦截规则和误伤、貔貅盘怎么确认；开发岗按后端标准考编码和系统设计，再加授权扫描、风险库这类场景。',
        can: ['给待上线代币写带条件的上币安全结论', '为钓鱼签名和地址投毒写钱包规则并评估误伤', '拆解一个 drainer 并提取可泛化的检测特征', '设计授权扫描或代币风险扫描服务'],
        entry: { proof: '一份上币安全检查清单加两份代币审查样例，和一条带误报数据的钱包检测规则', first: '读 <a href="#m02-5">M02.5</a> 和 <a href="#m03-6">M03.6</a>，在分叉链上对 3 个真实代币模拟买入卖出并写审查结论' },
        mods: ['m02', 'm03', 'm09', 'm12'], proj: ['m02-5', 'm03-6', 'm12-5'],
        src: [['BitMart · Web3 Security Engineer（帮助中心招聘帖）', 'https://bitmart.zendesk.com/hc/en-us/articles/43534635974811-Web3-Security-Engineer', '2026-03'], ['币安 · Web3 Security Specialist（web3.career）', 'https://web3.career/web3-security-specialist-copy-binance/151833', '2026-07'], ['币安 · Web3 Security Senior Software Engineer (Java)（web3.career）', 'https://web3.career/web3-security-senior-software-engineer-java-binance/151832', '2026-07'], ['币安 · Software Engineer - Blockchain Security (Full-stack)（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002691101', '2026-12']] },
      { id: 'm21-8', n: '应用安全 / 产品安全工程师', grp: '应用安全', ind: ['security', 'cex', 'wallet', 'defi'], en: 'Application Security Engineer / Product Security Engineer', tr: 'security', freq: '多',
        what: '给交易所、钱包和协议团队的业务代码和产品线做安全：审代码、评审设计、测业务逻辑，覆盖服务端、Web、移动端、浏览器插件和构建发布链路；产出审计报告、威胁模型、修复方案、发布链路加固、安全编码规范和漏洞闭环记录。',
        req: ['Java、Go、TypeScript、Rust 等至少一门主语言的代码审计，精通 OWASP Top 10 及业务逻辑漏洞的原理、利用与修复', '懂交易所业务（充提、划转、下单、API Key）的攻击面：并发超扣、越权、精度、流程绕过', 'Web、移动端、浏览器插件的漏洞原理；钱包产品的攻击面：助记词与熵、本地存储、插件消息通道、签名流程与交易模拟', '软件供应链与发布安全：依赖投毒、CI/CD 与 GitHub Actions、商店发布凭证、前端托管与 DNS', '威胁建模、设计评审、漏洞分级与修复闭环；能把一类问题写成规范或 SAST 规则', '3–5 年以上应用安全、渗透或开发经验（架构师岗 6 年以上，Staff 岗 5 年以上，最好有开发背景）'],
        plus: ['漏洞赏金、SRC、CVE、CTF 记录或开源钱包的漏洞披露', '移动端逆向与加固（Frida、Android / iOS）', 'Semgrep、CodeQL 自定义规则', '用 AI 做代码审查和分诊，并能验证结果', '处理过供应链或发布事故'],
        test: '常现场审一段提币或划转代码，或一段插件钱包、DApp 代码，并写修复；再做一道威胁建模题（API Key、提币白名单、签名弹窗、后端代签）；问越权定级、并发超扣怎么复现、SSRF 怎么防、消息来源校验和熵来源，加问前端被换、插件发布被投毒怎么处置和预防，以及怎么推动研发修。',
        can: ['在交易所业务代码里找出并发超扣、越权、精度类漏洞，给出修复并写回归测试', '为一个新功能做威胁建模并排优先级', '为插件或移动钱包审出消息来源、熵和本地存储问题，设计签名前的交易安全检查并说清模拟的局限', '按构建、托管、DNS 三层加固并监控前端发布链路，组织一次发布被投毒的应急', '把一类漏洞写成带测试的 Semgrep 规则'],
        entry: { proof: '漏洞赏金或 SRC 有效提交，加一份对交易所业务代码或开源钱包的审计报告；或一个配好 CSP、SRI 和产物哈希监控的 DApp', first: '按审计清单审一遍 <a href="#m15-2">M15.2 迷你 CEX</a>，写出带复现步骤和修复的报告；再读 <a href="#m03-12">M03.12</a> 和 <a href="#m03-8">M03.8</a>，给一个开源插件钱包画消息链路并找出来源校验的位置' },
        mods: ['m09', 'm03', 'm15', 'm08'], proj: ['m15-2', 'm09-12', 'm09-3', 'm03-12', 'm03-8', 'm08-12'],
        src: [['Bybit · [Security] Senior Application Security Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4941261101', '2026-12'], ['币安 · Senior Application Security Architect', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002487101', '2026-12'], ['Polymarket · Staff Security Engineer, Application Security', 'https://jobs.ashbyhq.com/polymarket/4c39c946-27cd-474b-bbc3-a6b21571a1f4', '2026-12'], ['国内 Web3 / DEX 团队 · 应用安全工程师（DEX）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1141', '2026-05'], ['OneKey · 安全工程师 Web3 Security Engineer', 'https://onekeyhq.atlassian.net/wiki/x/lYBfEg', '2026-09'], ['CMC 前 15 交易所 · 移动端安全工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1014', '2026-01'], ['OKX · Staff Software Engineer, Mobile Security', 'https://job-boards.greenhouse.io/okx/jobs/7795766003', '2026-10'], ['Phantom · Staff Product Security Engineer', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80', '2026-09'], ['Jito Labs · Senior Security Engineer, Product（web3.career）', 'https://web3.career/senior-security-engineer-product-jitolabs/154895', '2026-10'], ['Ondo Finance · Senior Security Engineer - Product Security（web3.career）', 'https://web3.career/senior-security-engineer-product-security-ondofinance/152420', '2026-08'], ['Ripple · Senior Staff Security Engineer, Product Security', 'https://ripple.com/careers/all-jobs/job/7997267?gh_jid=7997267', '2026-11'], ['Galaxy · Vice President, Senior Product Security Engineer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6016777004', '2026-06'], ['Mysten Labs · Security Engineer', 'https://jobs.ashbyhq.com/mystenlabs/eb26b54f-bd8c-4bcb-ab5a-a9aafad09960', '2026-10'], ['Paxos · Senior Application Security Engineer', 'https://jobs.ashbyhq.com/paxos/df3b7383-2900-4e72-acb0-eb3c1667573c', '2026-11'], ['Uniswap Labs · Application Security Engineer（已下线）', 'https://jobs.ashbyhq.com/uniswap/1862042f-2773-4b07-a38a-5228e942ace8', '2026-11']] },
      { id: 'm21-9', n: '安全开发工程师（安全平台）', grp: '应用安全', ind: ['security', 'cex'], en: 'Security Software Engineer', tr: 'security', freq: '中',
        what: '用写后端的方式造安全产品，产出扫描门禁、供应链防护、RASP、证书和密钥服务，让研发默认走安全的路。',
        req: ['Go 或 Java 后端开发，能写高可用服务和系统设计', 'SAST、SCA、密钥扫描的原理，以及接进 CI/CD 的门禁设计', '软件供应链：依赖代理、锁文件、SBOM、制品签名与部署校验', 'CI 凭证治理：OIDC 短期凭证、密钥最小化与轮换'],
        plus: ['JVM 字节码增强（ASM、ByteBuddy）和 RASP 经验', 'KMS、HSM、证书和签名密钥基础设施', '推动几百个团队接入平台的经验和误报治理数据', '管控 AI 编码助手或用 AI 做代码审查'],
        test: '按后端开发考编码和系统设计，题目带安全场景：扫描平台怎么不拖慢构建、门禁误拦怎么处理、被投毒的依赖或 Action 怎么查影响面，资深岗加考签名服务和 RASP。',
        can: ['设计“先观察、再阻断、只拦新增”的扫描门禁并写出判定逻辑', '讲清恶意依赖在开发机、代理、CI、部署各环节的拦截点', '处置被投毒的 CI 组件：查影响面、轮换凭证、固定版本'],
        entry: { proof: '一个接进 GitHub Actions、带误报统计的扫描门禁，和一条带 SBOM 与签名校验的示例流水线', first: '读 <a href="#m04-15">M04.15</a>，给自己的仓库加密钥扫描和 SCA，再把云凭证换成 OIDC' },
        mods: ['m04', 'm03', 'm08'], proj: ['m04-15', 'm03-8', 'm08-10'],
        src: [['OKX · Senior/Staff Engineer, Security Platform Development', 'https://job-boards.greenhouse.io/okx/jobs/7795714003', '2026-07'], ['Bybit · Security Software Engineer (DevSecOps)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948720101', '2026-11'], ['Binance · Senior Software Engineer (Security) – Platform &amp; Supply Chain Security', 'https://job-boards.eu.greenhouse.io/binance/jobs/5048967101', '2026-11'], ['Coinbase · Staff Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431811?gh_jid=8431811', '2026-12'], ['Robinhood · Staff Software Engineer, Security Platform', 'https://boards.greenhouse.io/robinhood/jobs/8167546', '2026-09']] },
      { id: 'm21-10', n: 'AI 安全工程师', grp: '应用安全', ind: ['security', 'ai', 'cex'], en: 'AI Security Engineer', tr: 'security', freq: '少',
        what: '给公司内部的大模型应用和 Agent 定身份、权限和护栏，同时用 AI 做安全自动化，产出 Agent 安全框架、AI 集成评审、AI 红队用例和 AI 安全工具。',
        req: ['提示注入（直接与间接）、工具越权、上下文投毒的原理和实操', '能用 Python 或 Go 写防护代码：工具网关、权限校验、人工确认、审计日志', '熟悉 OWASP LLM Top 10、MCP 的安全风险，能评审第三方 AI 集成', '3 年以上攻防、应用安全或开发经验，资深岗 5–10 年'],
        plus: ['自己搭过 Agent 再去打它，并有可复现的评测结果', '用 MITRE ATLAS 做威胁建模', '用 LLM 做告警分诊或漏洞分析并量化效果', '交易所或钱包的资金链路知识'],
        test: '常给一个能调工具的客服或运维 Agent 让你做威胁建模和权限设计，问第三方 MCP 服务器怎么评审，再问你的 AI 安全自动化怎么统计误报和漏报。',
        can: ['设计 Agent 的身份、工具白名单和与参数绑定的人工确认', '评审一个第三方 MCP 服务器并给出带条件的结论', '用基线、标注集和抽查证明 AI 自动化没有漏掉真告警'],
        entry: { proof: '一个靶场 Agent 加一组接进 CI 的注入与越权用例，以及修复它的工具网关代码', first: '读 <a href="#m13-5">M13.5</a>，搭一个能调 3 个工具的小 Agent，写 10 条注入用例去打它' },
        mods: ['m13', 'm04'], proj: ['m13-5', 'm13-2', 'm13-4'],
        src: [['Ripple · Senior Staff Security Engineer, AI Security', 'https://ripple.com/careers/all-jobs/job/7961902?gh_jid=7961902', '2026-05'], ['Robinhood · Staff Software Engineer, AI Security', 'https://boards.greenhouse.io/robinhood/jobs/8214383', '2026-10'], ['Coins.ph · AI Security Engineer (Offensive &amp; Defensive)', 'https://jobs.lever.co/coins/d1ae5824-741f-4e97-a1bd-86ada42eea66', '2026-09'], ['Web3 / 量化交易平台 · 资深安全工程师（Senior Security Engineer，负责 AI Agent 安全边界；Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1392', '2026-12'], ['Binance · AI Security Engineer (APAC Remote)（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5030531101', '2026-11']] },
      { id: 'm21-11', n: '渗透测试 / 红队工程师', grp: '攻防', ind: ['security', 'cex', 'wallet'], en: 'Penetration Tester / Red Team Engineer', tr: 'security', freq: '少',
        what: '在交易所、钱包、安全公司或金融机构里做授权的进攻性测试：按项目测 Web、App、API、钱包模块和合约交互并写出带复现步骤的漏洞报告；或扮演真实攻击者，从外网、钓鱼或供应链一路打到资金和核心数据，产出攻击路径和检测缺口，并和开发、蓝队一起跟到修复和复测。',
        req: ['Web 与 API 渗透基本功：OWASP Top 10、OWASP API Security Top 10，越权、注入、认证缺陷、业务逻辑与竞态', '内网渗透基本功：提权、横向移动、权限维持，熟悉 Linux 和 macOS', '熟练使用 Burp Suite、Nmap 等工具，至少会一门脚本语言（Python、Go、Bash）', '熟悉 MITRE ATT&amp;CK，能把测试或演练步骤对上检测与响应', '懂授权与测试规则，知道怎么证明影响而不造成损失；社会工程与钓鱼演练有书面审批和边界', '能写清楚的渗透或演练报告：复现步骤、影响、定级、修复建议，向开发和管理层讲清风险并跟进复测'],
        plus: ['移动端渗透与逆向：证书锁定绕过、Frida', '插件钱包、DApp 与合约交互的测试经验，会用 Slither 一类工具初筛', 'OSCP、OSWE、OSEP、GPEN 等认证，SRC、漏洞赏金成绩或公开研究', '云和 SaaS 身份攻击（SSO 会话、OAuth、CI）经验', '对 AI 应用和 Agent 做注入与越权测试', '了解交易所的托管系统、热钱包、审批和签名链路'],
        test: '常给一个提币或找回密码流程让你现场列测试点，问 API Key 签名怎么测重放和权限位、竞态怎么测才不造成损失；红队方向会让你复盘一条自己打过的完整攻击链，设计一次以资金为目标的演练并说清规则和停止条件，问假招聘攻击怎么模拟、演练中发现真实后门怎么办；最后深挖你最好的一次发现和定级。',
        can: ['按地址、金额、2FA、并发、状态拆出提币接口的测试点，并写出并发竞态测试脚本和正确修复', '把漏洞写成带复现、影响、定级和修复的报告', '设计带旗子、范围、规则和停止条件的交易所演练', '讲清从钓鱼到签名链路的攻击路径和每一步的检测点', '用 MTTD 和检测缺口清单衡量演练结果并推动复测'],
        entry: { proof: '一份覆盖交易所核心流程的脱敏渗透报告和一个自己写的越权或竞态测试工具；或一份靶场演练复盘（ATT&amp;CK 对照、检测建议）加一份交易所演练规则', first: '读 <a href="#m09-3">M09.3</a> 和 <a href="#m09-7">M09.7</a>，对 <a href="#m15-2">M15.2 迷你 CEX</a> 做一次灰盒渗透并写报告；再读 <a href="#m02-12">M02.12</a> 和 <a href="#m17-2">M17.2</a> 第 7 节，把 2025 年 Bybit 事件拆成攻击步骤并标出检测点' },
        mods: ['m09', 'm02', 'm03', 'm08', 'm17'], proj: ['m09-3', 'm09-7', 'm03-8', 'm02-12', 'm09-10', 'm17-2'],
        src: [['交易所（马来西亚团队）· 渗透测试（V2EX 招聘帖）', 'https://www.v2ex.com/t/1200056', '2026-03'], ['Citi · Senior Offensive Security Penetration Tester - Crypto and Digital Assets（新加坡，freehire 转载）', 'https://freehire.me/jobs/senior-offensive-security-penetration-tester-crypto-and-digital-assets-senior-vice-president-citi-bo2xxgub', '2026-11'], ['CertiK · Sr. Security Engineer (Penetration Testing)（Lever，2022 年发布，2026-12 仍挂出）', 'https://jobs.lever.co/certik/305d508f-1b1a-4b64-ac41-903b14329764', '2026-12'], ['Coinbase · Offensive Security Engineer, Assessments (Web3)（已关闭）', 'https://builtin.com/job/offensive-security-engineer-assessments-web3/7788360', '2026-01'], ['CMC 前 15 交易所 · 移动端安全工程师（职责含 APP 渗透，Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1014', '2026-01'], ['Bybit · 红队工程师 / 攻防演练专家（TT3Labs 中文版）', 'https://tt3labs.com/job/1759845593818x689805078948741100', '2026-07'], ['Coinbase · Product Security Engineer, Offensive Security', 'https://www.coinbase.com/careers/positions/8394654?gh_jid=8394654', '2026-11'], ['DRW（含加密资产业务）· Senior Offensive Security Engineer（已关闭，网页存档）', 'https://web.archive.org/web/20261022192537/https://job-boards.greenhouse.io/drweng/jobs/8237364', '2026-10'], ['Binance · Security Engineer, Application Security & Penetration Testing', 'https://job-boards.eu.greenhouse.io/binance/jobs/5071820101', '2026-12'], ['Bybit · Principal Security Operation Engineer (Red Team)（已下线）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4941220101', '2026-08'], ['Robinhood · Senior Offensive Security Engineer（已下线）', 'https://boards.greenhouse.io/robinhood/jobs/8202858', '2026-09'], ['Robinhood · Offensive Security Engineer（已下线）', 'https://boards.greenhouse.io/robinhood/jobs/7460167', '2026-01']] },
      { id: 'm21-12', n: '安全运营 / 安全事件响应工程师', grp: '安全运营与响应', ind: ['security', 'cex', 'wallet'], en: 'Security Operations Engineer / Security Engineer, Incident Response', tr: 'security', freq: '中',
        what: '在交易所、托管机构和加密金融公司盯告警、写检测规则、接日志、做自动化，出大事时担任第一响应人或事件指挥（Incident Commander），产出检测规则库、自动化分诊流程、处置手册、演练记录和带改进项的事件复盘。',
        req: ['日志与攻击手法基本功：身份、云控制面、终端、K8s 的常见攻击在日志里长什么样', '会写 SIEM 查询和检测规则（KQL、ES|QL、SPL 或 Sigma），能评估误报', '用 Python 写富化、关联和 SOAR 自动化', '取证基本功：易失数据、隔离、证据链；云、终端和身份系统的日志', '事件分级、角色分工、预授权动作和处置手册的设计（事件响应岗和资深岗要求 5 年以上 SOC 或应急实操）', '能接受 7×24 轮值，能讲清自己处理或指挥过的告警和事件；对内对外沟通，和法务、合规、管理层配合'],
        plus: ['交易所、托管或钱包的签名服务、提币链路和热钱包的监控与处置经验', 'AWS、Kubernetes 和 macOS 终端的调查经验', '用 AI Agent 做告警分诊并能说明漏报率', 'MITRE ATT&amp;CK 覆盖矩阵和威胁狩猎记录', '与稳定币发行方、其他交易所、SEAL 911 的协作经验', '组织桌面演练并用耗时数据推动改进'],
        test: '常给一段 CloudTrail 或日志让你现场写检测，问签名请求对不上提币单、跳板机异常、开发机中招怎么处置，再问告警太多怎么降噪、怎么证明没漏掉真攻击；事件响应方向常用口头桌面推演：给一个正在发生的热钱包异常出金或签名者终端中招，逐步加信息看你怎么拍板，再问复盘改进项怎么写、演练耗时太长先改什么。',
        can: ['写出带测试数据、能控误报的检测规则', '分诊身份、终端和 K8s 告警，先控影响再定位', '设计签名服务和内部人员访问的监控', '在资金仍在流出时先止血，并说清拍板依据和恢复条件', '设计事件分级、预授权动作和演练机制，写出 SEV1 处置手册和带负责人的复盘改进项'],
        entry: { proof: '一个带测试数据和误报统计的检测规则仓库、一个分诊富化脚本，加三本按入口分类的处置手册和一次桌面演练的耗时记录', first: '读 <a href="#m09-10">M09.10</a>、<a href="#m08-9">M08.9</a> 和 <a href="#m16-4">M16.4</a>，画出交易所资金链路的日志源图，写本页第一道实操题的检测，再写一份热钱包异常出金的 SEV1 手册并自己推演一遍' },
        mods: ['m09', 'm16', 'm08', 'm02', 'm04'], proj: ['m09-10', 'm16-4', 'm04-15', 'm02-12'],
        src: [['币安 · SOC Security Engineer（Lever）', 'https://jobs.lever.co/binance/922015ad-b6fa-42e2-a8bb-2ea004b4b224', '2026-12'], ['币安 · SOC Engineer (Incident Response &amp; Python Automation)（Lever）', 'https://jobs.lever.co/binance/d364b698-90b3-4a32-ae97-653dd2735e51', '2026-12'], ['Bitpanda · Senior SOC Analyst, Security Operations', 'https://job-boards.eu.greenhouse.io/bitpanda/jobs/5012693101', '2026-12'], ['Robinhood · Senior Security Engineer, Detection &amp; Response', 'https://job-boards.greenhouse.io/robinhood/jobs/8202863', '2026-12'], ['Fireblocks · SecOps Expert（Index Ventures 招聘页）', 'https://www.indexventures.com/startup-jobs/fireblocks/secops-expert-7/', '2026-12'], ['Fireblocks · Security Operations Team Lead', 'https://www.fireblocks.com/careers/position?gh_jid=4655907006', '2026-12'], ['Ripple · Senior Security Engineer, Incident Response', 'https://ripple.com/careers/all-jobs/job/8240458?gh_jid=8240458', '2026-12'], ['BNY · Blockchain Security Engineer (Threat Detection, Security Monitoring, Incident Response, Cloud Security)（freehire 转载）', 'https://freehire.me/jobs/blockchain-security-engineer-threat-detection-security-monitoring-incident-response-cloud-security-bny-arvivvav', '2026-12'], ['Chainlink Labs · Security Response Engineer, Incident Response（已关闭）', 'https://jobs.framework.ventures/companies/chainlink/jobs/65239888-security-response-engineer-incident-response', '2026-01'], ['Asymmetric Research · Enterprise Security Engineer - Incident Response（6 个月合同，已关闭）', 'https://jobs.solana.com/companies/asymmetric-research-2/jobs/63453817', '2026-07']] },
      { id: 'm21-13', n: 'Web3 安全运营专员（链上欺诈与钓鱼）', grp: '安全运营与响应', ind: ['wallet', 'cex', 'security'], en: 'Web3 Security Operation Specialist', tr: 'security', freq: '少',
        what: '在交易所的 Web3 钱包和安全公司处理用户被钓鱼、被授权盗币、地址投毒这类案件，产出案件分析、SOP、恶意地址与域名库和拦截规则需求。',
        req: ['懂钱包、签名和授权：approve、setApprovalForAll、Permit、Permit2、EIP-7702 各授予了什么', '会用区块浏览器和授权记录还原一起被盗案件，附交易哈希写结论', '能把反复出现的手法写成 SOP 和规则需求，并估算误报', '中英文读写清楚；资深岗要 5 年以上反欺诈、风控或区块链经验'],
        plus: ['会用 Dune 或 SQL 追踪收款地址和分账合约', '跟踪过 drainer 即服务团伙，做过 OSINT', '熟悉 DeFi 和钱包产品逻辑，知道哪些正常用法容易被误报', '用 AI 工具做案件分诊并能核验结论'],
        test: '一定会给真实的链上记录让你现场判断手法和拦截点；常问黑名单入库标准、误报申诉、怎么把案件写成规则需求，资深岗问团伙关联和运营指标。',
        can: ['从“谁发起交易”出发分清授权、离线签名、7702 委托和私钥泄露', '设计黑名单的来源分级、入库标准、申诉和过期流程', '把一类案件写成有触发条件、动作、例外和误报估算的规则需求'],
        entry: { proof: '5 个附交易哈希的钓鱼案例拆解和 3 份案件 SOP', first: '读 <a href="#m03-6">M03.6</a> 和 <a href="#m02-5">M02.5</a>，在浏览器里拆 10 笔公开被盗交易，按手法分类写出拦截点' },
        mods: ['m00', 'm02', 'm03', 'm12'], proj: ['m03-6', 'm12-5', 'm12-4'],
        src: [['币安 · Web3 Security Senior Operations Specialist（Lever）', 'https://jobs.lever.co/binance/d553ca30-0d85-4a45-b70e-030eaccffa28', '2026-12'], ['币安 · Web3 Security Operation Specialist（web3.career 转载，Lever 原帖已下线）', 'https://web3.career/web3-security-operation-specialist-binance/148735', '2026-12'], ['Blockaid · Threat Intelligence Analyst（2026-01 发布，已关闭）', 'https://jobs.variant.fund/companies/blockaid/jobs/65123233-threat-intelligence-analyst', '2026-01']] },
      { id: 'm21-14', n: '云安全工程师', grp: '安全运营与响应', ind: ['cex', 'security'], en: 'Cloud Security Engineer', tr: 'security', freq: '中',
        what: '给交易所的云账号、容器和主机定规则并自动执行，产出 IAM 权限框架、安全基线、策略即代码护栏、凭证收口和云上检测，保证业务系统失守也碰不到签名服务。',
        req: ['至少一朵云（AWS 为主，常见还有阿里云、腾讯云）的 IAM、网络、日志细节', 'Kubernetes 安全：RBAC、Pod 安全、NetworkPolicy、工作负载身份', 'Terraform 和策略即代码，能用 Python 或 Go 写检查和内部工具', '能独立处理凭证泄露这类云上事件，接受轮值'],
        plus: ['多云统一管控、零常驻权限和 JIT 访问的落地经验', 'CI/CD 供应链安全：OIDC 联合身份、制品签名与来源校验', 'CIS 基线、CSPM 平台运营', '了解交易所的签名服务和热钱包架构'],
        test: '常考读 IAM 策略找提权路径、SSRF 打元数据、AK 泄露处置；系统设计考 Pod 失守如何不碰到签名服务、零常驻权限、CI/CD 防篡改，现场可能要写一条策略即代码规则。',
        can: ['读出 IAM 策略里的提权组合并给出收窄方案', '用策略即代码在合并前拦下公网端口、过宽权限和公开存储桶', '设计签名服务与业务的网络、身份和发布隔离'],
        entry: { proof: '一个带测试的策略即代码仓库，加一份长期凭证收口记录', first: '读 <a href="#m04-15">M04.15</a> 和 <a href="#m08-9">M08.9</a>，在自己的测试账号里把长期 Key 换成角色，并写出本页实操题' },
        mods: ['m04', 'm08', 'm09'], proj: ['m04-15', 'm08-9', 'm08-10'],
        src: [['Bybit · Cloud Security Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019139101', '2026-12'], ['币安 · Senior Infrastructure Security Engineer (DevSecOps) - APAC Remote', 'https://job-boards.eu.greenhouse.io/binance/jobs/5041041101', '2026-12'], ['Blockchain.com · Infrastructure Security Engineer', 'https://job-boards.greenhouse.io/blockchain/jobs/7792540', '2026-12'], ['Dex 公司 · 云安全工程师（Rebase 招聘帖，已关闭）', 'https://github.com/rebase-network/who-is-hiring/issues/1046', '2026-02']] },
      { id: 'm21-15', n: '终端安全工程师（办公网与零信任）', grp: '安全运营与响应', ind: ['cex', 'security'], en: 'Endpoint Security / Zero-Trust Platform Engineer', tr: 'security', freq: '少',
        what: '保护交易所员工的电脑、办公 SaaS、邮件和进入生产的通道，产出终端基线、设备合规标准、零信任访问策略、钓鱼演练和办公侧的漏洞治理。',
        req: ['MDM（Jamf、Intune 等）和 EDR 的实操，能定义并推行设备合规标准', '零信任访问的组件和排障；会运维承载网关的 K3s / Kubernetes 集群', '邮件安全：SPF、DKIM、DMARC，钓鱼演练', '能用 Python 或 Shell 写自动化脚本，处理设备和漏洞数据'],
        plus: ['零信任平台的高可用和灾备经验', '外包与内部人员的访问控制、数据防泄漏', '处理过员工终端中招事件', '为员工安全使用 AI 工具制定过规则'],
        test: '常考零信任与 VPN 的区别、访问故障排查、SPF / DKIM / DMARC；场景题集中在假招聘木马、外包客服访问、本地 AI 工具和在野漏洞应急，可能要现场写一段处理设备清单的脚本。',
        can: ['设计分级的设备合规标准并用脚本实现', '讲清一台开发机中招时哪些身份和访问控制在兜底', '设计外包客服的设备、数据和授权方案'],
        entry: { proof: '一个最小零信任访问演示加设备合规脚本，和一份员工中招处置手册', first: '读 <a href="#m02-12">M02.12</a>，复盘 2025 年 Bybit 事件中开发者电脑被入侵的过程，再写出本页实操题' },
        mods: ['m00', 'm02', 'm13'], proj: ['m02-12', 'm16-4', 'm13-5'],
        src: [['OKX · Security Operations Engineer（香港）', 'https://job-boards.greenhouse.io/okx/jobs/7746610003', '2026-12'], ['币安 · DevOps Engineer - Endpoint Security / Zero-Trust Platform Operations Engineer (DACS)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5059694101', '2026-12'], ['Bybit · Security Operations Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019167101', '2026-12'], ['Dex 公司 · 终端安全工程师（Rebase 招聘帖，已关闭）', 'https://github.com/rebase-network/who-is-hiring/issues/1046', '2026-02']] },
      { id: 'm21-16', n: '安全研究员 / 检测开发工程师（链上威胁检测）', grp: '链上威胁研究', ind: ['security', 'defi', 'data'], en: 'Security Researcher / Software Engineer, Detection', tr: 'security', freq: '少',
        what: '在链上监控和钱包安全公司研究正在发生的攻击，产出攻击复盘、检测启发式和规则，并把规则做成实时处理多链数据的检测服务，接上告警路由和自动暂停等响应，给所有客户用。',
        req: ['能读交易调用轨迹（trace）还原攻击步骤，并用 Foundry 在攻击前状态复现', '熟悉 DeFi 常见攻击面：预言机、借贷、DEX、权限与升级、跨链，知道误报和漏报的代价', '把攻击假设写成检测规则，能做回测和前测，用召回率和误报数评估', 'Python、Go 或 Rust 加 SQL，能写生产代码，不只写报告；工程岗要有实时或流式系统的生产经验（样本多写 5 年以上）', '链上数据：订阅与补数、重组回滚、幂等', '规则引擎或 DSL 的设计'],
        plus: ['Hypernative、Hexagate、Phalcon、Tenderly 等监控与分析工具', '字节码反编译和交易模拟', '覆盖 Solana 等非 EVM 链的经验', 'Kafka、Flink 一类流处理平台；做过 webhook、SIEM 集成或自动暂停合约的调用', '公开的攻击复盘；用大模型辅助研究或把自然语言转成规则，并能讲清怎么核验', 'on-call 和线上事故处理经验'],
        test: '研究员岗一定会给一笔真实攻击交易让你现场讲路径和损失，再追问怎么检测；常问规则回测与误报、引擎漏报后的补救、交易模拟的边界和多链差异。工程岗常考重组下的告警撤回、多链实时管道的背压和延迟预算、自动暂停的权限设计；编码题多是滑动窗口聚合、去重和链上 SQL，也会问规则 DSL 和检测效果的衡量。',
        can: ['从 trace 讲清一次攻击的路径和损失，并在攻击前状态复现', '把一类攻击写成可回测的规则，用统一口径给出检出率、误报和延迟', '写出不漏不重、能处理重组的区块接入和窗口检测', '设计告警的确认与撤回机制和自动暂停的最小权限', '说清交易模拟拦不下的场景和补充手段'],
        entry: { proof: '3 篇附 Foundry 复现的攻击复盘，加一个带回测数据的检测规则仓库；工程方向再加一个支持重组回滚的索引器', first: '按 <a href="#m02-13">M02.13</a> 还原一笔攻击交易，再给 <a href="#m16-4">M16.4</a> 的金库写检测规则；工程方向先读 <a href="#m01-8">M01.8</a>，写一个带父哈希校验和幂等写入的索引器' },
        mods: ['m02', 'm04', 'm01', 'm16', 'm06', 'm12'], proj: ['m02-13', 'm02-10', 'm16-4', 'm01-8', 'm12-4'],
        src: [['Hypernative · Security Research Engineer', 'https://www.comeet.com/jobs/hypernative/8A.00E/security-research-engineer/81.262', '2026-11'], ['Chainalysis · Senior Security Researcher', 'https://jobs.ashbyhq.com/chainalysis-careers/434a8589-184b-4e2e-bc70-0db248e1cee7', '2026-11'], ['Blockaid · Security Researcher', 'https://freehire.me/jobs/security-researcher-blockaid-tfgooc2x', '2026-06'], ['币安 · Web3 Security Specialist', 'https://jobs.lever.co/binance/4db16bfd-a8af-4ac9-b4d2-2f055a199785', '2026-12'], ['Chainalysis · Blockchain Security Software Engineer, Hexagate（已关闭）', 'https://jobs.techstars.com/companies/chainalysis/jobs/70527955-blockchain-security-software-engineer-hexagate', '2026-03'], ['Hypernative · Senior Software Engineer - Detection', 'https://www.comeet.com/jobs/hypernative/8A.00E/senior-software-engineer---detection/D1.D61', '2026-11'], ['Chainalysis · Senior Software Engineer – Threat and Program Intelligence', 'https://jobs.ashbyhq.com/chainalysis-careers/9d8d56f5-eed0-4845-a470-c8fead95ee92', '2026-12'], ['Chainalysis · Senior Software Engineer, Hexagate（已关闭）', 'https://jobs.techstars.com/companies/chainalysis/jobs/69395439-senior-software-engineer-hexagate', '2026-03']] },
      { id: 'm21-17', n: '协议安全研究员', grp: '链上威胁研究', ind: ['security', 'chain'], en: 'Protocol Security Researcher', tr: 'security', freq: '少',
        what: '给公链的节点、共识、P2P、虚拟机和客户端找漏洞，产出 fuzzer、硬分叉前审查记录和负责任披露。',
        req: ['读得懂 Go、Rust 或 C++ 写的区块链客户端，至少熟悉一个客户端的区块导入和 P2P 流程', '共识：PoS 最终性、分叉选择；Cosmos / CometBFT 的停链与不确定性问题', '模糊测试：覆盖率引导与差分测试，能自己写 fuzzer', '漏洞影响评估与负责任披露'],
        plus: ['给客户端提过 issue / PR，或有公开的 CVE、漏洞分析文章', '逆向、符号执行', '椭圆曲线与 BLS 等密码学实现经验', '用 AI 辅助找漏洞，并能讲清怎么核验结果'],
        test: '一定会深挖你自己找过的漏洞或写过的工具；常考失去最终性的排查、差分 fuzzer 设计与分歧判定、P2P 漏洞的影响评估与披露顺序、硬分叉审查优先级，现场读一段客户端代码找 DoS 或分歧。',
        can: ['写一个差分 fuzzer，并判定分歧是 bug、规格歧义还是环境问题', '评估一个客户端漏洞的可达性和影响面，排出披露顺序', '为一次硬分叉列出审查优先级和方法'],
        entry: { proof: '一个开源的差分 fuzzer，或一份附复现环境的客户端事故复盘', first: '读 <a href="#m04-3">M04.3</a> 和 <a href="#m04-14">M04.14</a>，做一次两个实现之间的差分测试' },
        mods: ['m04', 'm06', 'm07'], proj: ['m04-14', 'm04-3'],
        src: [['以太坊基金会 · Protocol Security Researcher（已关闭）', 'https://www.builtincolorado.com/job/protocol-security-researcher/10720707', '2026-08'], ['CertiK · Blockchain Security Expert - Chain Security Evaluation Track', 'https://jobs.lever.co/certik/13f095de-5cff-4ed7-a0b2-7ea0f81e485d', '2026-12'], ['MoveBit · 区块链漏洞利用研究员', 'https://freehire.me/jobs/blockchain-vulnerability-researcher-qu-kuai-lian-lou-dong-li-yong-yan-jiu-yuan-gao-cai-you-cai-iangdeng-jun-ke-movebit-6246u22v', '2026-06'], ['弦盾科技 · Web3 安全研究员', 'https://bbs.kanxue.com/thread-292824.htm', '2026-09'], ['Hashgraph · Product Security Engineer（已关闭）', 'https://freehire.me/jobs/product-security-engineer-hashgraph-xgnn3rfi', '2026-06']] },
      { id: 'm21-18', n: '安全合规工程师（GRC）/ IT 审计师', grp: '安全合规与审计', ind: ['cex', 'wallet', 'security'], en: 'Security Compliance Engineer / IT Auditor', tr: 'security', freq: '少',
        what: '在持牌或申请牌照的交易所、托管和做市公司，把 ISO 27001、SOC 2 和各地监管（香港 SFC、新加坡 MAS、欧盟 DORA 等）对安全的要求变成能执行、能审计的控制，管证据、整改、供应商风险和牌照申请里的安全部分；或在第二道、第三道防线独立测试这些技术和安全控制是否设计合理、是否真的在运行，产出审计底稿、审计报告和整改建议。',
        req: ['熟悉 ISO 27001、SOC 2，了解 NIST CSF 2.0、ITGC、COBIT、CIS Controls、PCI DSS 等框架', '理解常见安全控制的原理：IAM 与访问复核、漏洞管理、日志与 SIEM、EDR、变更管理与 CI/CD、备份与容灾、云', '独立做过审计准备或审计项目：证据整理、控制差距分析、整改跟踪；能和外部审计师、监管沟通', '审计方法：穿行测试、抽样、被审计方数据的完整性测试、底稿和发现的写法', 'SQL 或 Python，能自动化采证或用数据做全量测试', '中英文读写流利，能读英文监管文件并写安全合规文档（Bybit、OKX 的 JD 都写明）'],
        plus: ['加密交易所、支付或持牌金融机构的安全合规或审计经验', '数字资产托管、钱包基础设施或交易授权相关经验（Binance JD 写明加分）', '熟悉香港 SFC 平台指引、MAS 技术风险管理要求、DORA、MiCA 中至少一项', '审计 AI 系统或在合规、审计中使用 AI 的经验', 'CISA、CIA、CISSP、ISO 27001 主任审核员、CKA 或云厂商认证', '四大或银行内审背景'],
        test: '常深挖一次审计或认证项目；常考框架之间的区别、ITGC、三道防线、样本量、SFC 托管与网络安全要求、访问复核和系统导出数据怎么证明总体完整、一个审计发现怎么写和整改、管理层不同意怎么办、控制怎么自动化采证、供应商 SOC 2 报告怎么读、政策例外怎么审批；技术面问云和 CI/CD 怎么审，案例面给提币审批或储备金证明让你列风险、控制和测试步骤，部分公司现场写 SQL。',
        can: ['把一条监管要求拆成控制、负责人、证据和测试方法', '写脚本自动采集访问复核等证据，或用 SQL 做全量控制测试，并证明数据完整、结果可复算', '为一个数字资产流程设计审计程序：穿行、控制测试、抽样或全量', '处理审计发现和政策例外：根因、补救、补偿性控制和期限', '按条件、标准、原因、影响、建议写发现，并处理分歧'],
        entry: { proof: '一套自己整理的控制矩阵和自动化采证脚本、一份脱敏的审计底稿样本和一组 SQL 全量测试脚本，或一次完整参与的认证或审计项目复盘', first: '读 <a href="#m12-1">M12.1</a> 和 <a href="#m12-6">M12.6</a> 弄清牌照与监管，再读 <a href="#m09-7">M09.7</a> 画出提币流程，按本篇实操题 2 写一次冷却期控制的全量测试' },
        mods: ['m12', 'm09', 'm08'], proj: ['m12-8', 'm15-5', 'm12-4', 'm08-10', 'm09-9'],
        src: [['OKX · Tech Governance - Security Compliance &amp; Governance Engineer（香港 / 新加坡）', 'https://job-boards.greenhouse.io/okx/jobs/7777063003', '2026-06'], ['Flowdesk · Security Governance, Risk and Compliance Lead（伦敦）', 'https://job-boards.eu.greenhouse.io/flowdesk/jobs/5040246101', '2026-11'], ['Paxos · GRC Analyst（DCG 职位板转载，已关闭）', 'https://jobs.dcg.co/companies/paxos/jobs/89281587-grc-analyst', '2026-08'], ['亚洲数字资产主经纪商 · 信息安全 lead（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1228', '2026-07'], ['Binance · IT Auditor (APAC Remote)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5025781101', '2026-11'], ['Coinbase · Technology Controls Analyst', 'https://www.coinbase.com/careers/positions/8464288?gh_jid=8464288', '2026-12'], ['Coinbase · Manager, GRC（Technology Risk &amp; Controls）', 'https://www.coinbase.com/careers/positions/8167666?gh_jid=8167666', '2026-08'], ['OKX · Senior Management, Platform &amp; Infrastructure Audit（新加坡）', 'https://job-boards.greenhouse.io/okx/jobs/8197696003', '2026-11'], ['Ripple · Internal Audit IT Manager（纽约）', 'https://ripple.com/careers/all-jobs/job/8311707?gh_jid=8311707', '2026-10'], ['TRM Labs · GRC Engineer', 'https://jobs.ashbyhq.com/trm-labs/16fba123-ff74-4fd0-b01d-2db1aa451fb7', '2026-12'], ['Bybit · Security Compliance Engineer（迪拜，要求中英文）（已下线）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019120101', '2026-11']] },
    ] },
  { id: 'infra', name: '基础设施与运维', mod: 'm22', learn: ['m04', 'm09'], tracks: ['backend'], who: 'Binance、OKX、Bybit 等交易所的 SRE 团队，Alchemy、QuickNode、Infura 等 RPC 服务商，Figment、Kiln 等质押服务商，各 L1 与 L2 团队',
    what: '保证交易系统和链上节点 7×24 小时可用。交易所一侧有 SRE、DevOps、数据库运维（DBA）、交易系统低延迟运维和事件经理，管云、数据库、发布和应急；链一侧有 RPC 平台后端、区块链节点 SRE、验证者与质押基础设施、链上数据平台后端，管节点集群、RPC 和索引服务。共同考点是可观测性、容量规划、故障处理和变更管理，再加上链特有的同步、重组和客户端升级。',
    roles: [
      { id: 'm22-1', n: 'SRE / DevOps 工程师', grp: '基础设施与 SRE', ind: ['cex', 'trading', 'wallet'], en: 'Site Reliability Engineer / DevOps Engineer', tr: 'backend', freq: '多',
        what: '为交易、账户、资金这些核心链路定可靠性目标，维护云资源、Kubernetes 集群、CI/CD 流水线和中间件，用 SLO、发布防护、混沌实验和事故复盘把故障率和恢复时间压下来，让服务能稳定地部署、扩容和回滚。',
        req: ['Linux 与 TCP/IP 网络，能独立排查生产故障', 'Docker、Kubernetes 的日常运维与排障', 'Prometheus / Grafana 监控告警，有 SLO 实践', 'CI/CD 流水线（GitLab CI、GitHub Actions、Argo CD 等）和 Terraform 等基础设施即代码，AWS、阿里云等至少一朵云', 'Go、Python 或 Shell，能写自动化工具', '3–5 年以上运维或 SRE 经验，能 7×24 值班处理线上事故并写复盘'],
        plus: ['混沌工程与故障演练平台', '金丝雀发布、自动回滚等发布防护建设', 'Kafka、etcd、ZooKeeper、Nacos 等中间件运维', '镜像签名、密钥管理（Vault、KMS）等供应链与权限治理', '多云架构与成本优化', '交易系统或区块链节点的运维经历'],
        test: '常问一次线上事故的处理过程：怎么止血、怎么定位、怎么写复盘；排障轮给症状逐步追问到内核计数器，也常考 CrashLoopBackOff、Pending 等 Kubernetes 排障；系统设计考 SLO 告警、自动金丝雀、混沌实验、流水线和密钥注入、集群升级方案，以及 Terraform state 管理；脚本题常是日志统计或调接口巡检。',
        can: ['给核心链路定 SLI / SLO，写出多窗口燃烧率告警', '设计自动金丝雀分析和一次有安全边界的生产混沌实验', '设计带扫描、签名、审批和回滚的 CI/CD 流水线，并把生产密钥改为运行时注入', '按 runbook 完成 Kubernetes 小版本升级并准备真实可行的回退；用 Terraform 做到远端加锁、防删除和漂移检测', '用 Linux 工具分层排查连接超时、负载高等现场，并写出复盘'],
        entry: { proof: '一份在迷你 CEX 上做的 SLO 与混沌演练报告（告警规则、演练记录和复盘），加一个 RPC 网关的 IaC 与流水线仓库（Terraform、Helm、镜像签名和一键回滚）', first: '读 <a href="#m04-15">M04.15</a> 和 <a href="#m09-10">M09.10</a>，在 <a href="#m09-12">M09.12</a> 迷你 CEX 上定下单 SLO 并写燃烧率告警；再把 <a href="#m04-9">M04.9</a> 的 RPC 网关打成镜像，用流水线部署到本地 kind 集群' },
        mods: ['m04', 'm09'], proj: ['m09-12', 'm04-9', 'm15-2', 'm04-12', 'm04-8'],
        src: [['Bybit · Senior Principal Site Reliability Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948647101', '2026-08'], ['Bybit · Principal DevOps Engineer（SLO 与 Istio 方向）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5008561101', '2026-11'], ['Coinbase · Senior Software Engineer, Core Reliability', 'https://www.coinbase.com/careers/positions/8237493', '2026-11'], ['OKX · Infrastructure Stability Architect', 'https://job-boards.greenhouse.io/okx/jobs/6507075003', '2026-12'], ['Jump Trading · Site Reliability Engineer', 'https://www.jumptrading.com/hr/job?gh_jid=7564604', '2026-03'], ['Bitget · 高级SRE工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/8d2d39c0-ea34-44c9-8e14-8f065c9d04c4', '2026-10'], ['Top5 交易所（未具名）· 业务高级运维工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1196', '2026-06'], ['OKX · Staff/Senior Staff Engineer, Kubernetes', 'https://job-boards.greenhouse.io/okx/jobs/7767880003', '2026-06'], ['OKX · DevOps / Site Reliability Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7767872003', '2026-06'], ['Bybit · Principal DevOps Engineer（中间件运维）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4905676101', '2026-06'], ['Ripple · Senior DevOps Engineer', 'https://ripple.com/careers/all-jobs/job/8330754', '2026-10'], ['Fireblocks · DevOps Team Leader', 'https://www.fireblocks.com/careers/position?gh_jid=4721467006', '2026-11'], ['Bitget · 资深SRE工程师（EKS 与容器平台）（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/5215c5a2-9cc6-416b-9ca5-97adcb0115cf', '2026-12'], ['RREX · 运维工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1034', '2026-01']] },
      { id: 'm22-2', n: '数据库运维工程师（DBA）', grp: '基础设施与 SRE', ind: ['cex'], en: 'Database Administrator', tr: 'backend', freq: '中',
        what: '保证账本、订单、资产这些数据库不丢数据、不停写、不变慢：备份恢复、高可用切换、慢 SQL、容量和变更审核。',
        req: ['MySQL 或 PostgreSQL 的复制、备份恢复、索引和执行计划', '高可用方案：MGR、半同步、Orchestrator、Patroni 等，以及切换与防脑裂', '慢 SQL 优化、锁等待和复制延迟排查', '大表在线变更、权限管理与审计'],
        plus: ['分库分表与数据迁移', '用 Go 或 Python 开发数据库运维平台和工具', '了解交易所账本、资产、清算的数据流和一致性要求'],
        test: '常考复制原理与 RPO = 0 的方案、主库切换后的核对、误删数据的时间点恢复、大表在线变更、热点账户锁等待；现场给执行计划让你优化慢 SQL。',
        can: ['设计 RPO = 0、RTO 分钟级的复制与切换方案，并说清防脑裂', '做时间点恢复，把误删数据恢复到误操作前一刻且不影响线上', '读执行计划优化慢 SQL，处理热点账户和连接打满'],
        entry: { proof: '一份高可用切换演练记录和一份时间点恢复演练脚本，附耗时和核对结果', first: '读 <a href="#m09-4">M09.4</a> 和 <a href="#m09-10">M09.10</a>，本地搭 PostgreSQL + Patroni 演练一次主库失联' },
        mods: ['m09', 'm04'], proj: ['m09-4', 'm09-12', 'm15-2'],
        src: [['OKX · Database Administrator', 'https://job-boards.greenhouse.io/okx/jobs/7766919003', '2026-06'], ['Bybit · Database Development Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948701101', '2026-11'], ['WOO X · Senior DBA（Framework Ventures 职位板）', 'https://jobs.framework.ventures/companies/swell-network/jobs/77372457-senior-dba', '2026-05'], ['Coinbase · Staff Software Engineer, Infrastructure (Datastores)', 'https://www.coinbase.com/careers/positions/8286487', '2026-11'], ['RREX · DBA（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1034', '2026-01'], ['Bitget · DBA 平台开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/23c85f68-0e6a-418c-b26a-5e05710d5888', '2026-11']] },
      { id: 'm22-3', n: '交易系统运维 / 低延迟基础设施工程师', grp: '基础设施与 SRE', ind: ['trading', 'cex'], en: 'Trading Systems Infrastructure Engineer', tr: 'backend', freq: '少',
        what: '为撮合、做市、订单网关维护低延迟的机器、网络和发布流程，盯住从行情到下单的每一微秒和每一次行情丢包。',
        req: ['Linux 内核与 TCP/IP 网络，熟练使用 tcpdump、ss、perf', 'CPU 隔离、中断绑核、网卡队列等低延迟调优', 'FIX 协议和订单生命周期', '有状态交易系统的发布、切换和值班排障'],
        plus: ['组播行情、PIM / IGMP、交换机与专线运维', '硬件时间戳、PTP 时钟同步、被动抓包测延迟', '做市商、券商或期货公司交易系统背景'],
        test: '常考 isolcpus 等调优的原理、P99.9 抖动排查、有状态引擎的零停机发布、组播丢包分层排查，以及交易员报告订单被拒时的处理顺序。',
        can: ['用 CPU 隔离和中断绑核降低尾延迟，并用前后对比数据证明', '设计交易引擎的主备轮换发布和回滚', '分段测量延迟，定位抖动来自内核、网卡还是应用'],
        entry: { proof: '一份绑核前后的延迟对比报告和一份交易引擎主备切换 runbook', first: '读 <a href="#m09-5">M09.5</a> 和 <a href="#m09-8">M09.8</a>，在自己机器上做一次 CPU 隔离前后的延迟对比' },
        mods: ['m09', 'm04'], proj: ['m09-5', 'm09-12', 'm15-2'],
        src: [['FalconX · Senior Trading Systems DevOps Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4744168005', '2026-10'], ['FalconX · Trading Systems Infrastructure Staff Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4719441005', '2026-08'], ['FalconX · Senior Trading System Support Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4680827005', '2026-04'], ['Coinbase · Senior Network Engineer', 'https://www.coinbase.com/careers/positions/8179311', '2026-09'], ['Jump Trading · Network Engineer', 'https://www.jumptrading.com/hr/job?gh_jid=8398057', '2026-11']] },
      { id: 'm22-4', n: '事件经理（应急响应协调）', grp: '基础设施与 SRE', ind: ['cex'], en: 'Incident Manager', tr: 'backend', freq: '少',
        what: '大事故时当指挥官：定级、拉人、对齐信息、对管理层和监管同步进展；事后主持复盘并追踪改进项关闭。',
        req: ['事故管理流程：分级、指挥官与角色分工、升级路径', '在信息不完整时组织多团队协作并做决定', '清楚的书面和口头沟通，能写对内对外通报（常要求英文）', '能 7×24 轮值'],
        plus: ['交易所、券商或支付公司的生产运营背景', '欧盟 DORA 等监管事件报告经验', 'ITIL 等服务管理认证，或业务连续性演练经验'],
        test: '以经历深挖和情景模拟为主：按分钟复盘一次你指挥过的事故，现场模拟合作方故障的前 30 分钟，写首次对外通报，主持一次有分歧的复盘。',
        can: ['在重大事故中定级、分工、按节奏通报并推动决策', '写出只含确认事实的对内对外通报', '主持无责复盘，让改进项有负责人、有期限并真正关闭'],
        entry: { proof: '两份按时间线写的事故复盘和一套事故通报模板', first: '读 <a href="#m09-10">M09.10</a> 和 <a href="#m16-4">M16.4</a>，把自己经历过的一次事故按时间线重写成复盘' },
        mods: ['m09', 'm16'], proj: ['m09-10', 'm16-4'],
        src: [['Bybit · Incident Management Specialist — TechOps', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5044189101', '2026-12'], ['Bybit · [EU] ICT Incident Manager（已关闭，网页存档）', 'https://web.archive.org/web/20261210163443/https://job-boards.eu.greenhouse.io/bybit/jobs/4970498101', '2026-09'], ['Crypto.com · Operational Excellence &amp; Incident Response Manager, Predictions', 'https://jobs.lever.co/crypto/2f728145-d821-4e28-9359-22f59632f049', '2026-11'], ['Ju.com · 运维工程师（故障与事件管理方向）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/972', '2025-12'], ['Binance · Incident Manager', 'https://job-boards.eu.greenhouse.io/binance/jobs/5036434101', '2026-11']] },
      { id: 'm22-5', n: 'RPC 平台后端 / 节点 SRE 工程师', grp: '区块链节点与数据平台', ind: ['chain', 'cex'], en: 'Senior Software Engineer (Go), RPC Platform / Blockchain SRE / DevOps Engineer (Node Infrastructure)', tr: 'backend', freq: '中',
        what: '在 RPC 服务商或交易所负责“节点 + 节点前面那层服务”：网关、选路、缓存、限流计费和开通流程，以及背后成百上千台多链节点的部署、快照、升级、硬分叉、裸金属和 K8s；产出对外 RPC 接口的延迟、可用性数字和“节点不落后、升级不出事”的节点池。招聘时常拆成偏 Go 后端和偏节点运维两种岗。',
        req: ['用 Go（部分团队 Go + Rust）写高吞吐、低延迟的后端服务，懂并发、超时和连接池；或 3 年以上 Linux / DevOps / SRE 经验，网络、存储基本功扎实', 'JSON-RPC 与节点：方法分类、区块标签、执行层 + 共识层、同步方式、全节点和归档节点、快照、重组', '分布式系统基础：缓存一致性、熔断重试、限流，会做压测和故障注入', 'Kubernetes、Terraform / Ansible，运维有状态服务；部分公司要求裸金属（PXE、IPMI、RAID）', 'Prometheus / Grafana / Datadog、SLO 与 7×24 值班，能主导事故复盘'],
        plus: ['多租户 API 平台：按计算单位（CU）计量计费、防滥用', 'Kafka / NATS 一类消息队列', 'Solana、Cosmos、UTXO 链或 Rollup 节点的生产运维经验（多链：EVM、Solana 等）', '给客户端提过 issue 或补丁', '验证者和质押节点运维'],
        test: '后端方向常考多上游选路和参考高度、错误重试分类、缓存与重组、批量请求和订阅，系统设计考多链 RPC 网关，再给一个“某客户拖慢整个节点池”的现场；运维方向常考节点追不上链头、客户端分叉、硬分叉升级和回退、新链规格和快照，系统设计考多链节点平台，动手环节常是写小工具或评审 Terraform / Helm。',
        can: ['写出按参考高度、能力和成本选上游的网关路由', '讲清重组时哪些缓存要作废、订阅怎么补块', '用 CU 令牌桶和并发上限做多租户隔离，并设计用量计量', '按“网络 → 磁盘 → 负载”分层定位同步落后，用外部来源做同高度哈希巡检，发现“活着但错了”的节点', '写出硬分叉升级计划和可行的回退路线'],
        entry: { proof: '一个带健康检查、分池路由、CU 限流和压测报告的多上游 RPC 网关；或一套用 IaC 部署的测试网节点，附监控面板、快照恢复耗时和一致性巡检工具', first: '按 <a href="#m04-6">M04.6</a> 自建一套测试网节点并接监控、写一次从快照恢复的记录；再按 <a href="#m04-8">M04.8</a> 和 <a href="#m04-9">M04.9</a> 在它前面搭网关，用本地链制造一次重组，验证缓存和订阅的行为' },
        mods: ['m04', 'm01', 'm06'], proj: ['m04-9', 'm04-8', 'm04-6', 'm04-15', 'm01-5', 'm04-12'],
        src: [['QuickNode · Senior Software Engineer - Go（RPC Platform）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da', '2026-09'], ['Alchemy · Backend Software Engineer（Bucharest）', 'https://jobs.ashbyhq.com/alchemy/e9114029-c645-44f8-8f7e-9b718c10ad94', '2026-07'], ['Chainstack · Product Engineer (Platform)（已停招）', 'https://jobs.avax.network/companies/chainstack-2/jobs/83099386-product-engineer-platform', '2026-06'], ['Alchemy · Staff DevOps Engineer（Bucharest，web3.career）', 'https://web3.career/staff-devops-engineer-alchemy/150425', '2026-06'], ['QuickNode · Technical Operations Engineer, Web3 Core Platform（2026-04 已停招）', 'https://builtin.com/job/technical-operations-engineer-web3-core-platform/8472407', '2026-02'], ['Helius · Senior Platform Engineer, Infrastructure', 'https://jobs.ashbyhq.com/helius/ef6939bf-2f91-44fb-ae32-df9ba9272dc3', '2026-11'], ['V2EX · [远程] AWS 区块链节点运维工程师（DevOps / SRE）', 'https://www.v2ex.com/t/1210793', '2026-05'], ['Xprimz · DevOps Engineer（新马远程，要求中英文，HackQuest）', 'https://hackquest.io/jobs/539684', '2026-08'], ['Bybit · Lead DevOps Engineer（多链节点与质押）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5020274101', '2026-12']] },
      { id: 'm22-6', n: '验证者与质押基础设施工程师', grp: '区块链节点与数据平台', ind: ['chain'], en: 'Validator Engineer', tr: 'backend', freq: '少',
        what: '在质押服务商、托管机构和新公链团队运行验证者，负责出块率、防罚没、签名安全和新网络上线，产出更高的收益率和零罚没记录。',
        req: ['在至少一条 PoS 链上运行过验证者，讲得清罚没条件和迁移纪律', 'Linux、Terraform / Ansible、Kubernetes 或裸金属运维', '远程签名与密钥管理：Web3Signer、TMKMS / Horcrux、Vault 或 HSM', 'Prometheus / Grafana 监控与 7×24 值班'],
        plus: ['DVT（Obol、SSV）与 MEV-Boost 中继运维', '能读、调试执行层和共识层客户端代码（Go、Rust）', 'SOC 2 等合规经验；多链（以太坊、Cosmos、Solana）验证者'],
        test: '常考罚没条件和损失构成、安全迁移验证者的步骤、高可用为什么不能双活、证明成功率下降排障，以及给一条陌生 PoS 链的上线检查。',
        can: ['写出不会双签的验证者迁移步骤并实际演练', '对比主备、Web3Signer、DVT 三种高可用方案的风险', '实现投票的防罚没检查（双重投票、环绕投票、水位线）'],
        entry: { proof: '一份测试网验证者迁移演练记录和收益面板', first: '读 <a href="#m04-3">M04.3</a> 和 <a href="#m04-13">M04.13</a>，在测试网跑一个验证者并按纪律迁移一次' },
        mods: ['m04', 'm06'], proj: ['m04-13', 'm04-3'],
        src: [['QuickNode · Technical Operations Engineer, Validators & Rollups（2026-02 已停招）', 'https://builtin.com/job/technical-operations-engineer-validators-rollups/7479772', '2026-02'], ['P2P.org · Senior SRE (blockchain networks)（2026-05 已停招）', 'https://builtin.com/job/senior-sre-blockchain-networks/9066583', '2026-05'], ['ChainSafe · Infrastructure Engineer (Staking)（freehire，2026-11 已停招）', 'https://freehire.me/jobs/infrastructure-engineer-staking-chainsafe-systems-o5cokevv', '2026-01'], ['Ritual · Validator Engineer', 'https://job-boards.greenhouse.io/ritual/jobs/4815356007', '2026-12'], ['Figment · Senior DevOps Engineer（验证者安全方向，2026-01 已停招）', 'https://builtin.com/job/senior-devops-engineer/8018188', '2026-01'], ['Solana Company · 技术负责人 Tech Lead (Solana Infrastructure)（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1048', '2026-02']] },
      { id: 'm22-7', n: '链上数据平台后端工程师（索引与流式 API）', grp: '区块链节点与数据平台', ind: ['chain', 'data'], en: 'Backend Engineer, Data Platform', tr: 'backend', freq: '中',
        what: '在 RPC 服务商把节点数据加工成更好用的产品：历史查询 API、实时流（Streams、Webhooks）、账户索引，产出 PB 级、低延迟、数据正确的数据服务。',
        req: ['5 年左右后端经验，用 Rust（部分团队首选）、Go 或 C++ 写过生产服务', '数据库、存储与并发；会用 perf、pprof、火焰图做性能分析', '索引器工程：游标、重组回滚、幂等、回填', '流处理与投递语义：至少一次、幂等键、背压'],
        plus: ['Solana Geyser 插件、Yellowstone gRPC 等实时数据经验', 'ClickHouse、分布式 KV 或对象存储上的大规模数据系统', '数据正确性校验和 SLO 建设'],
        test: '常考重组时的撤回协议、地址历史 API 的索引和分页、漏块回填和数据校验；系统设计考实时数据流（过滤、背压、回放），编码常是处理重组的跟块器。',
        can: ['写出能处理重组、输出撤回事件的跟块器', '设计至少一次投递加幂等键的数据流和 Webhook', '用连续性、计数和 receiptsRoot 校验证明数据完整'],
        entry: { proof: '一个带重组处理、持久化游标和 Webhook 投递的流式索引服务，附延迟数字和校验报告', first: '读 <a href="#m01-8">M01.8</a>，实现带重组回滚的索引器，再加上撤回事件和逐块校验' },
        mods: ['m01', 'm04', 'm06'], proj: ['m01-8', 'm01-10', 'm04-10'],
        src: [['Helius · Senior Backend Engineer, Data Platform', 'https://jobs.ashbyhq.com/helius/fff1e597-ca3c-48aa-a171-d68c624419da', '2026-08'], ['Helius · Staff Backend Engineer, Data Platform', 'https://jobs.ashbyhq.com/helius/2548cac4-348b-4103-8f8c-79c510fbd009', '2026-08'], ['QuickNode · Senior Software Engineer - Go & Rust, Blockchain Infrastructure', 'https://jobs.ashbyhq.com/quicknode/b81545ab-8cb3-44d2-b98b-b29a8d4c15ea', '2026-09'], ['Chainstack · Product Engineer (Data Indexing)（已停招）', 'https://jobs.avax.network/companies/chainstack/jobs/77769135', '2026-05'], ['EVEDEX · 链上数据开发工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1403', '2026-12'], ['未具名链上头部交易平台 · 链上数据开发工程师（登链社区招聘）', 'https://learnblockchain.cn/job/952', '2026-10']] },
    ] },
  { id: 'protocol', name: '协议与密码学', mod: 'm23', learn: ['m04', 'm06', 'm07'], tracks: ['protocol'], who: '以太坊基金会与各客户端团队、L1 与 L2 团队，Succinct、RISC Zero 等 ZK 公司，Fireblocks、Coinbase 等 MPC 团队，LayerZero、Wormhole 等跨链协议',
    what: '做链本身和它的密码学底座：共识与执行客户端、零知识证明系统、MPC 门限签名、跨链消息协议。岗位少、门槛高，常要求系统编程（Go、Rust、C++）或密码学背景；合入主流客户端或开源库的 PR 比学历更有说服力。',
    roles: [
      { id: 'm23-1', n: '区块链底层开发工程师（共识与网络）', grp: '公链客户端', ind: ['chain'], en: 'Protocol Engineer, Consensus', tr: 'protocol', freq: '中',
        what: '给一条链的节点写共识、P2P 和同步代码，产出能上主网的客户端版本、协议改动和故障注入测试。',
        req: ['Go 或 Rust 系统编程（不少新岗位写明 Rust 优先），并发与网络编程', '共识与最终性：PoS、BFT（Tendermint、HotStuff）、分叉选择、罚没', 'P2P 网络：libp2p、devp2p、Kademlia 节点发现、GossipSub', '能读懂并实现协议规范，写多节点仿真和故障注入测试；年限从 2–3 年到 5 年以上不等'],
        plus: ['给以太坊或其他公链客户端（Lighthouse、Prysm、Agave、AvalancheGo、CometBFT 等）合入过 PR，或参加过以太坊协议学者计划（EPF）', '带过一次网络升级或硬分叉', '分布式系统测试经验：确定性仿真、Jepsen 风格的故障注入'],
        test: '常问最终性、罚没与不活跃泄漏、BFT 的法定人数，手写分叉选择；场景题考父块未知、gossip 放大和升级后的分叉。',
        can: ['手写 LMD-GHOST 分叉选择并解释提议者加成', '说清 PoS 的最终性、罚没条件与不活跃泄漏', '排查父块未知和 gossip 带宽放大', '设计共识改动的故障注入测试和激活方案'],
        entry: { proof: '共识客户端合入的 PR，或参加以太坊协议学者计划（EPF）的项目报告', first: '读 <a href="#m04-3">M04.3</a> 和 <a href="#m04-14">M04.14</a>，从共识客户端仓库里标了 good first issue 的问题开始' },
        mods: ['m04', 'm01', 'm06'], proj: ['m04-3', 'm04-14', 'm01-3'],
        src: [['Anza · Senior Software Engineer, Consensus', 'https://apply.workable.com/anza-xyz/j/D7974B0A15', '2026-01'], ['Ava Labs · Staff Engineer, AvalancheGo', 'https://jobs.ashbyhq.com/ava-labs/ca82ab76-549e-4002-8b3a-d7dc87437651', '2026-08'], ['Matter Labs · Software Engineer, Node', 'https://jobs.ashbyhq.com/matter-labs/23235c26-230f-42fe-a538-1a82dc18ca92', '2026-11'], ['BNB Chain · BlockChain Core Developer（已截止）', 'https://jobs.bnbchain.org/companies/bnb-chain/jobs/84546177-blockchain-core-developer', '2026-06'], ['CMC 前 15 交易所 · 区块链开发工程师（共识算法方向）', 'https://github.com/rebase-network/who-is-hiring/issues/998', '2025-12'], ['Arch Network · 高级区块链协议工程师（Go / Rust，中国大陆远程）', 'https://github.com/rebase-network/who-is-hiring/issues/1347', '2026-11'], ['Sei Labs · Protocol Software Engineer - Consensus（已下线）', 'https://jobs.ashbyhq.com/sei-labs/72cd8b10-46a3-4eff-a7ec-209843640ecc', '2026-12']] },
      { id: 'm23-2', n: '执行层 / EVM 客户端工程师', grp: '公链客户端', ind: ['chain'], en: 'Core Protocol Engineer (Execution Client)', tr: 'protocol', freq: '少',
        what: '改造和扩展 Geth、Reth 这类执行客户端，产出新预编译、交易处理和并行执行、定制链的执行层和对应测试。',
        req: ['Rust 或 Go 系统编程，能读懂大型客户端代码', 'EVM 内部：交易执行、Gas 计量、冷热状态访问、预编译', '执行层与共识层的分工（Engine API）、区块校验流程', '会写执行规范测试、差分测试和基准；年限多写 3–5 年'],
        plus: ['给 Reth、Geth、revm 等合入过 PR', '并行执行（Block-STM 一类）或 Cosmos SDK 状态机经验', 'OP Stack、Arbitrum 等 L2 执行层定制经验'],
        test: '常问区块校验和 Engine API、Gas 定价和确定性，系统设计考新预编译和跟上游，场景题考状态根不一致的定位和升级后的客户端分叉。',
        can: ['说出执行层校验一个区块要核对的全部字段', '给新预编译定价并证明各节点结果一致', '按回执、状态差异、opcode 三层定位状态根不一致', '讲清乐观并行执行的取舍'],
        entry: { proof: '执行客户端（Reth、Geth、revm）合入的 PR，或一个带差分测试的自定义预编译', first: '读 <a href="#m02-1">M02.1</a> 和 <a href="#m04-2">M04.2</a>，用 <code>debug_traceBlockByHash</code> 跑一个真实区块，再在 revm 上加一个玩具预编译' },
        mods: ['m04', 'm02', 'm06'], proj: ['m04-2', 'm02-1', 'm02-7'],
        src: [['Ritual · Core Protocol Engineer（2025-01 发布，2026-12 仍在招）', 'https://job-boards.greenhouse.io/ritual/jobs/4614221007', '2026-12'], ['Conduit · Reth Engineer（2026-05 下架）', 'https://builtin.com/job/reth-engineer/7213388', '2026-05'], ['Injective Labs · Golang/Blockchain Engineer', 'https://jobs.ashbyhq.com/injective/d6d572f0-dab6-4045-826a-aa5cbc78c9c8', '2026-11'], ['deltaping labs · 区块链高级开发工程师（深圳）', 'https://github.com/rebase-network/who-is-hiring/issues/1166', '2026-05']] },
      { id: 'm23-3', n: '存储与性能工程师（公链客户端）', grp: '公链客户端', ind: ['chain'], en: 'Software Engineer, Storage', tr: 'protocol', freq: '少',
        what: '负责节点里存状态的那一层和整机性能，产出更快的读写路径、更小的内存和磁盘占用、可复现的基准。',
        req: ['Rust、Go、C++ 或 Zig 系统编程', '存储引擎：LSM 树、B+ 树、追加写日志，读写放大与压缩', '操作系统：页缓存、mmap、fsync 与崩溃一致性', '性能分析：perf、火焰图、基准设计；年限从 2 年到 5 年以上不等'],
        plus: ['读过或改过某个公链客户端的存储层（AccountsDB、Geth 快照层、Reth / Erigon 的 MDBX 表）', '数据库内核或文件系统背景', 'SIMD、缓存局部性一类的底层优化经验'],
        test: '常问存储引擎取舍、MPT 与扁平存储、fsync 与崩溃一致性，场景题考索引重建慢、P99 回退和优化后状态根不一致，系统设计考状态增长和快照。',
        can: ['写出带崩溃恢复和压缩的追加写存储并测写放大', '解释 MPT 为什么慢、扁平存储怎么加速', '用可复现的基准和火焰图定位一次性能回退', '设计可校验、不影响出块的快照机制'],
        entry: { proof: '一个带崩溃测试的存储小项目，或一份客户端性能分析报告（固定数据、前后对比）', first: '读 <a href="#m04-2">M04.2</a>，做本篇实操题，再用固定的一段历史区块给某个客户端测一次导入延迟' },
        mods: ['m04', 'm01', 'm06'], proj: ['m04-2', 'm01-2', 'm06-8'],
        src: [['Anza · Software Engineer, Storage', 'https://apply.workable.com/anza-xyz/j/F834647187', '2026-11'], ['Sei Labs · Protocol Software Engineer - Storage', 'https://jobs.ashbyhq.com/sei-labs/765a0eca-f868-4ed2-a1ac-98911e1e2b7b', '2026-05'], ['Syndica · Senior Software Engineer (Zig/Rust)（Solana Jobs 2026-11 重新上架）', 'https://jobs.solana.com/companies/syndica/jobs/99283452-senior-software-engineer-zig-rust', '2026-11']] },
      { id: 'm23-4', n: 'ZK 工程师（电路与证明系统）', grp: 'ZK 与密码学', ind: ['chain'], en: 'ZK Engineer', tr: 'protocol', freq: '少',
        what: '为产品和协议写零知识电路、接入 zkVM 和证明系统，产出约束充分的电路、可上链验证的证明流水线和对应测试。',
        req: ['至少一种电路 DSL（Noir、Circom、Halo2）和一个 zkVM（SP1、RISC Zero 等）', '证明系统基础：Groth16、PLONK、STARK 的取舍，R1CS 与 Plonkish，查表', 'Rust 和 Solidity：写证明程序、部署验证合约', '能判断电路约束是否充分，写负面测试；资深岗要求有生产环境的 ZK 经验'],
        plus: ['zkTLS（Reclaim Protocol、zkPass、TLSNotary）及其信任假设', '递归、聚合或折叠；浏览器或手机端（WASM）本地证明', '开源 ZK 库贡献、公开演讲或论文'],
        test: '常问证明系统选型和算术化成本，手写小电路并解释每条约束，找漏约束；场景题考链上验证失败，系统设计考证明服务或身份证明系统。',
        can: ['写出约束充分的 IsZero、范围检查和成员证明电路', '构造伪造见证暴露漏约束的电路', '把 zkVM 证明接到链上验证并固定程序 ID', '设计证明生成服务的切分、重试和失败分类'],
        entry: { proof: '一个带负面测试和链上验证的电路作品，或 ZK 开源库的 PR', first: '做 <a href="#m07-7">M07.7</a>，补上“篡改见证必须失败”的测试，再用 SP1 或 RISC Zero 证明一段 Rust 程序' },
        mods: ['m07'], proj: ['m07-7', 'm07-3', 'm07-4'],
        src: [['EulerPhi · Senior ZK Engineer', 'https://eulerphi.com/careers/senior-zk-engineer', '2026-10'], ['Axiom · ZK Proof Engineer（已关闭）', 'https://www.jobsincrypto.xyz/jobs/axiom_zk-proof-engineer_d5d651ec', '2026-08'], ['Logos · ZK Research Engineer (Blockchain - Zones team)（已关闭）', 'https://web3.career/zk-research-engineer-blockchain-zones-team-logos/147520', '2026-03']] },
      { id: 'm23-5', n: 'GPU 证明加速工程师', grp: 'ZK 与密码学', ind: ['chain'], en: 'Senior Software Engineer, CUDA', tr: 'protocol', freq: '少',
        what: '把零知识证明和全同态加密里最慢的几步（MSM、NTT、多项式乘法、哈希）搬到 GPU 上，产出 CUDA 内核、基准报告和能接进证明服务的加速库。',
        req: ['CUDA（或 C++ 加 GPU 编程），熟悉线程层级、访存合并、共享内存和占用率', '会用 Nsight 一类剖析工具定位算力或带宽瓶颈', '有限域和大整数运算：Montgomery 乘法、多 limb 进位', '能写 CPU 参考实现和随机对拍，结果逐位正确'],
        plus: ['懂证明系统里 MSM、NTT、Merkle 哈希的位置，读过 zkVM 或证明器源码', 'Rust FFI，把 CUDA 库接进 Rust 服务', 'FHE（如 TFHE）加速或密码学论文实现经验'],
        test: '常问访存合并和 bank conflict、MSM 的 Pippenger 并行、NTT 分块、256 位模乘怎么写，再给一份“内核快 20 倍、整体只快 3 倍”的剖析结果让你找瓶颈。',
        can: ['写出 BabyBear 域的 Montgomery 乘法和 NTT 蝶形内核并对拍', '估算 MSM 的点加次数并选窗口大小', '用剖析数据和 Amdahl 定律给证明流水线排优化优先级'],
        entry: { proof: '一个带 CPU 对拍和剖析报告的 GPU NTT 或 MSM 实现', first: '读 <a href="#m07-2">M07.2</a>，先用 Rust 写一个素域 NTT 并对拍，再移植成 CUDA 内核' },
        mods: ['m07'], proj: ['m07-2', 'm07-4'],
        src: [['Provable · Senior Software Engineer, CUDA', 'https://jobs.ashbyhq.com/provable/a2553878-9523-44a4-810a-6e30b0c128f5', '2026-08'], ['Snarkify · Senior Software Engineer - CUDA', 'https://builtin.com/job/senior-software-engineer-cuda/4715535', '2026-08'], ['Fhenix · Cryptographic Engineer（GPU / FHE）', 'https://www.fhenix.io/jobs/cryptographic-engineer', '2026-12']] },
      { id: 'm23-6', n: '密码学研究员', grp: 'ZK 与密码学', ind: ['chain'], en: 'Cryptographer', tr: 'protocol', freq: '少',
        what: '为协议设计和分析密码学方案（证明系统、证明聚合、后量子签名、签名聚合），产出规范、安全证明、原型代码和论文。',
        req: ['扎实的密码学基础：安全定义、归约、随机预言机模型、Fiat–Shamir', '证明系统与多项式承诺（KZG、FRI），或签名方案（Schnorr、BLS、门限、后量子）中至少一个方向有深入研究', '能用 Rust、C++ 或 Python 写原型并做基准', '能把论文落成规范，讲清假设和取舍'],
        plus: ['密码学方向博士，或有论文、ePrint 预印本', '开源密码学库贡献、公开的攻击分析', '参与过 NIST 或 IETF 一类标准讨论'],
        test: '常要求讲自己的一篇论文，白板推 KZG 或签名方案的安全性，问 Fiat–Shamir 的坑、证明聚合选型和后量子签名上链的取舍，再给一个协议做威胁建模。',
        can: ['推导 KZG 并说出依赖的假设', '用 Schwartz–Zippel 估算可靠性误差，解释为什么挑战要在扩域里取', '演示 rogue-key 攻击并给出修复', '比较后量子签名的大小、成本和账户迁移路径'],
        entry: { proof: '一篇论文或技术报告，加一份能运行的原型或攻击演示', first: '读 <a href="#m07-2">M07.2</a>，推一遍 KZG 和 FRI 并写成笔记，再复现一篇近两年的 ePrint 论文' },
        mods: ['m07', 'm08'], proj: ['m07-2', 'm08-5'],
        src: [['LayerZero Labs · Cryptographer', 'https://web3.career/cryptographer-layerzerolabs/149178', '2026-05'], ['Binance · Binance Accelerator Program - Post-Quantum Cryptography Researcher', 'https://web3.career/binance-accelerator-program-post-quantum-cryptography-researcher-binance/148526', '2026-04'], ['Binance · Binance Accelerator Program - Software Engineer (Cryptography)', 'https://web3.career/binance-accelerator-program-software-engineer-cryptography-binance/151809', '2026-07'], ['Char Network Labs · Cryptography and Systems Researcher', 'https://web3.career/cryptography-and-systems-researcher-charnetworklabs/149309', '2026-04'], ['Logos · ZK Research Engineer (Blockchain - Zones team)', 'https://web3.career/zk-research-engineer-blockchain-zones-team-logos/147520', '2026-03']] },
      { id: 'm23-7', n: 'MPC / 密钥管理与签名平台工程师', grp: 'MPC 与密钥管理', ind: ['wallet', 'security'], en: 'Cryptography Engineer (MPC/TSS) / Software Engineer, Security Platform (Key Management)', tr: 'protocol', freq: '少',
        what: '给托管和钱包产品写门限签名协议库（DKG、签名、刷新、重分片的代码、测试向量和审计材料），并在其上提供签名和密钥服务：签名 API、策略引擎、密钥生命周期流程，以及跑在 HSM / TEE 上的运行环境。',
        req: ['门限签名（TSS）与 MPC：GG18/GG20、CGGMP21、DKLs23、FROST 中至少一种，支持 secp256k1 ECDSA 和 Ed25519；平台侧至少要懂原理和信任假设', 'Rust 或 Go 为主（Coinbase 以 Go 为主，部分团队 C++、Python 或 TypeScript），写过安全敏感的生产代码、密码学库或高可用分布式系统', '应用密码学常识：签名与验签、KMS 与 HSM、信封加密、证书与 PKI', '签名服务设计：交易意图接口、策略引擎、审批、限额、幂等与 nonce 管理', '密钥全生命周期：生成、备份恢复、刷新与轮换、销毁，以及演练；多链签名格式与 MPC 下的 HD 派生', '会写测试向量、恶意参与方测试和模糊测试，能配合外部审计'],
        plus: ['密码学方向硕博或论文（OKX 要求硕士以上）', '在 MPC 开源库上有贡献，或公开过漏洞分析', 'AWS Nitro Enclaves、SGX、SEV 等 TEE 与 KMS 集成，远程证明', 'passkey、嵌入式钱包、智能合约钱包的签名流程', '后量子与格基门限方案（NIST 2026 年 1 月发布门限方案征集）', '运维过 Tier-0 系统，配合过 SOC 2 一类审计'],
        test: '密码学侧常白板推 Shamir、DKG 与刷新，问门限 ECDSA 难在哪、FROST 为什么每人两个随机数，编码题常是 Shamir / Feldman 或门限 Schnorr，再给一段协议实现或审计发现让你找缺失的校验。平台侧常问签名接口为什么不能收任意哈希、每个节点签前验什么、重试和超时怎样不重复签名，再考一道签名服务或密钥生命周期的系统设计和一个成功率或延迟下降的排障题。',
        can: ['推导 Shamir 插值、DKG 与刷新，实现带 Feldman 校验的教学版，讲清门限 ECDSA、FROST 和预签名的风险', '设计节点内策略校验的签名服务，并写出幂等与限额的核心代码', '比较 HSM、MPC、TEE 的信任假设，设计跨信任域部署和密钥全生命周期', '排查门限签名上链被拒（low-s、v、签名哈希、Taproot tweak）和签名延迟、成功率问题', '评估审计发现，设计协议迁移和 enclave 发布与回滚'],
        entry: { proof: '在 MPC / TSS 开源库上的 PR 或公开的漏洞分析，或一个带恶意方测试的门限签名小库；平台方向是一个带节点内策略、幂等和攻击测试的签名服务，加一份密钥生命周期设计文档', first: '读 <a href="#m08-5">M08.5</a>，做本篇实操题 1；平台方向再读 <a href="#m08-9">M08.9</a> 和 <a href="#m08-10">M08.10</a>，在 <a href="#m15-1">M15.1</a> 托管钱包里加一层签名策略服务' },
        mods: ['m08', 'm07'], proj: ['m08-5', 'm08-10', 'm15-1', 'm07-6', 'm08-12'],
        src: [['RedotPay · Rust Cryptography Engineer（香港，已关闭）', 'https://jobs.accel.com/companies/redotpay-2/jobs/91525530-rust-cryptography-engineer', '2026-08'], ['OKX · Senior Staff/Staff Cryptography Engineer（香港 / 新加坡，已关闭）', 'https://builtinsingapore.com/job/senior-staff-staff-cryptography-engineer/10521158', '2026-08'], ['Silence Laboratories · Cryptography Architect', 'https://silencelaboratories.com/careers/cryptography-architect', '2026-12'], ['Coinbase · Staff Software Engineer（Security Platform，MPC 引擎，以色列）', 'https://www.coinbase.com/careers/positions/8021650?gh_jid=8021650', '2026-06'], ['Coinbase · Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431792?gh_jid=8431792', '2026-12'], ['Coinbase · Staff Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431811?gh_jid=8431811', '2026-12'], ['Rain · Software Engineer - Wallets', 'https://jobs.ashbyhq.com/rain/6393bceb-88cf-4806-a51c-401be580c59e', '2026-09'], ['BitFit · 高级 Golang 工程师（MPC 钱包开发）（V2EX 招聘帖）', 'https://www.v2ex.com/t/1200330', '2026-03'], ['Offchain（ZeroDev）· Senior Backend Engineer, ZeroDev Wallet（已下线）', 'https://jobs.lever.co/offchainlabs/ea44f500-981b-4d7e-9203-3ada1dc12365', '2026-07']] },
      { id: 'm23-8', n: '跨链协议工程师', grp: '跨链', ind: ['chain'], en: 'Protocol Engineer (Interoperability)', tr: 'protocol', freq: '少',
        what: '给桥或跨链消息协议写核心组件，产出验证合约、证明验证、中继机制、不变量测试和威胁模型。中文招聘常写作“区块链开发工程师（跨链方向）”。',
        req: ['生产级 Solidity，能在多条 EVM 链上部署、验证和维护合约', 'Go 或 Rust（验证节点、中继器、结算服务）', '能分析桥的信任模型，懂最终性、重组、消息幂等与失败重试', '至少熟悉一条非 EVM 链（Solana、Sui / Aptos 或 Cosmos）'],
        plus: ['IBC、轻客户端或 ZK 轻客户端', '不变量测试、模糊测试和形式化验证', 'OFT / NTT / xERC20 这类多链代币标准', '威胁建模、配合外部审计和漏洞赏金'],
        test: '常见流程是初筛、经理面、现场编码（算法或写接收合约）、组件设计或 take-home、系统设计和高管面；常问验证模型、历史桥事故、接入新链、EVM 与 Solana 的一致性、重复入账与供应量不一致的排障。',
        can: ['评估一座跨链桥的信任模型和最大损失', '写出带三道检查、失败重试和限额的接收合约，并用不变量测试验证', '设计多链中继服务和 EVM / Solana 一致的消息格式', '处理目标链供应量与源链锁仓不一致的事故'],
        entry: { proof: '一个跨链消息演示，附不变量测试、威胁模型和失败重试设计', first: '读 <a href="#m06-12">M06.12</a>，复盘一次跨链桥被盗事件，再写本岗位指导的接收合约' },
        mods: ['m06', 'm02', 'm01'], proj: ['m06-12', 'm06-10', 'm01-8'],
        src: [['LayerZero Labs · Protocol Engineer', 'https://builtin.com/job/protocol-engineer/7068687', '2026-11'], ['Polygon Labs · Senior Rust Engineer（Agglayer）', 'https://jobs.ashbyhq.com/polygon-labs/b07d2908-84a7-45b6-87d6-0b96f2f258d9', '2026-11'], ['Mintlayer · Interoperability Engineer', 'https://www.mintlayer.com/career/interoperability-engineer/', '2026-10'], ['Wormhole Labs · Full-Stack Blockchain Engineer', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9', '2026-12']] },
    ] },
  { id: 'trading', name: '交易系统与量化', mod: 'm24', learn: ['m09', 'm10', 'm11'], tracks: ['cex'], who: 'Binance、OKX、Bybit 等交易所，Wintermute、GSR、Jump 等做市与量化公司，Flashbots 与区块构建者、意图协议的 Solver 团队',
    what: '做低延迟、高正确性的交易链路：交易所的撮合引擎、订单与仓位系统、行情系统；量化与做市公司的交易系统和策略；链上的 MEV、区块构建和意图结算。考点是数据结构与并发、延迟优化，以及风控和资金正确性。',
    roles: [
      { id: 'm24-1', n: '撮合引擎开发工程师', grp: '交易所核心系统', ind: ['cex'], en: 'Matching Engine Engineer', tr: 'cex', freq: '中',
        what: '为交易所撮合组写和调优订单簿撮合核心，产出低延迟、可回放、能主备切换的撮合服务。',
        req: ['Java 或 C++（大交易所以这两种为主，新交易所和永续 DEX 常用 Rust），熟悉并发和内存管理', '订单簿数据结构与价格时间优先撮合，订单类型和 TIF', '低延迟技术：无锁队列、缓存行、线程绑核，会量化和排查 P99 / P999 延迟', '确定性与恢复：定序日志、快照重放、主备切换'],
        plus: ['证券、期货或高频交易系统背景', 'LMAX Disruptor、Aeron、SBE 等低延迟组件', '做过汇编或 JIT 产物级别的性能调试'],
        test: '常要求手写订单簿撮合循环，并讲单线程撮合、确定性回放、宕机恢复和主备切换，再给一个延迟抖动的现场让你排查。',
        can: ['实现价格时间优先、支持 GTC / IOC / FOK / Post-only 和 STP 的撮合引擎', '写出确定性回放测试，讲清快照、重放和主备切换', '量化并排查 P99 / P999 延迟抖动'],
        entry: { proof: '一个带确定性回放测试和延迟压测报告的撮合引擎', first: '做 <a href="#m15-2">M15.2 迷你 CEX</a>，补上 FOK 和 STP，把回放测试和压测结果写进 README' },
        mods: ['m09'], proj: ['m09-5', 'm09-12', 'm15-2'],
        src: [['OKX · Staff / Senior Staff Software Engineer, Matching Engine', 'https://job-boards.greenhouse.io/okx/jobs/6543530003', '2026-11'], ['Davion Labs · 后端开发工程师（交易系统 / 撮合方向）', 'https://freehire.me/jobs/hou-duan-kai-fa-gong-cheng-shi-jiao-yi-xi-tong-cuo-he-fang-xiang-davion-labs-32b53he5', '2026-10'], ['Top5 交易所直招（名称面试时告知）· 交易系统核心开发（撮合引擎）', 'https://github.com/rebase-network/who-is-hiring/issues/1337', '2026-11'], ['V2EX 招聘帖（公司未具名）· C++ 交易引擎系统开发工程师', 'https://www.v2ex.com/t/1254890', '2026-11'], ['Coinbase · Senior Staff Software Engineer, Institutional Exchange', 'https://freehire.me/jobs/senior-staff-software-engineer-institutional-exchange-coinbase-uhglmrts', '2026-10']] },
      { id: 'm24-2', n: '交易系统开发工程师（合约 / 交易柜台）', grp: '交易所核心系统', ind: ['cex'], en: 'Trading Systems Engineer (Derivatives)', tr: 'cex', freq: '中',
        what: '为现货和衍生品交易写订单、仓位、保证金和实时账户风控（交易柜台），产出算得对、能回放的仓位和强平结果。',
        req: ['Go、Java、C++ 或 Rust 之一，熟悉数据库事务、幂等和消息队列', '永续合约机制：保证金、标记价格、资金费率、强平、保险基金和 ADL', '双分录账本、冻结与解冻、对账', '事件驱动设计：事件顺序、幂等、故障恢复'],
        plus: ['期货公司、券商柜台或清算系统背景', '全仓、组合保证金或期权保证金经验', '定点数和十进制运算的工程经验'],
        test: '常现场算强平价，问下单冻结、成交入账和重放去重，系统设计考强平引擎或全仓风控，再给一个对账不平的现场让你排查。',
        can: ['算出逐仓和全仓的强平价、破产价', '写出幂等记账和全仓保证金检查函数', '设计强平引擎，讲清保险基金和 ADL'],
        entry: { proof: '一个带强平价计算、全仓保证金检查和对账脚本的小型合约柜台', first: '读 <a href="#m11-7">M11.7</a>–<a href="#m11-9">M11.9</a>，把强平价和保证金检查写成定点数函数并附算例' },
        mods: ['m09', 'm11'], proj: ['m09-4', 'm09-6', 'm11-9'],
        src: [['Bybit · Principal Backend Development Engineer (C++)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5013054101', '2026-10'], ['OKX · Senior/Staff Software Engineer, Trading Services（C++ 交易柜台）', 'https://job-boards.greenhouse.io/okx/jobs/8004213003', '2026-09'], ['OKX · Rust Developer, Exchange OS Trading Engine', 'https://job-boards.greenhouse.io/okx/jobs/8014194003', '2026-10'], ['Jobgether 代招（受监管衍生品交易所）· Founding Exchange Engineer', 'https://freehire.me/jobs/founding-exchange-engineer-crypto-fintech-jobgether-exdgk4mx', '2026-11'], ['Coinbase · Staff Software Engineer (Institutional, FCM)', 'https://www.coinbase.com/careers/positions/8154342?gh_jid=8154342', '2026-09'], ['EVEDEX · 高级服务端开发工程师（订单撮合、保证金或清算优先）', 'https://github.com/rebase-network/who-is-hiring/issues/1403', '2026-12']] },
      { id: 'm24-3', n: '行情系统开发工程师', grp: '交易所核心系统', ind: ['cex', 'trading'], en: 'Market Data Engineer', tr: 'cex', freq: '少',
        what: '为交易系统和外部用户提供实时行情，产出深度、成交、K 线和统一格式的行情流，以及能自检的推送协议。',
        req: ['Go、Java 或 C++，熟悉 WebSocket 和高并发网络编程', '行情协议：快照 + 增量、序列号、校验和、K 线聚合', '对接外部交易所：REST、WebSocket、FIX，断线重连与缺口回补', '容量估算：连接数、消息速率、带宽'],
        plus: ['Aeron、SBE、组播、ITCH / OUCH 等低延迟行情技术', '证券或期货行情系统背景', '链上行情：DEX 池子事件、链重组下的回补'],
        test: '常考“快照 + 增量”同步、序列号缺口、慢客户端隔离，系统设计考百万连接推送并现场算带宽，再给一个客户订单簿对不上的工单。',
        can: ['写出带缺口检测的本地订单簿同步客户端', '从成交流生成多周期 K 线并处理迟到数据', '设计百万连接的推送网关并估算机器数'],
        entry: { proof: '一个能自动重同步的订单簿客户端，和一份推送网关容量估算', first: '读 <a href="#m09-8">M09.8</a>，对接一家交易所的公开深度流，写出“快照 + 增量”同步并加缺口检测' },
        mods: ['m09'], proj: ['m09-8', 'm09-12'],
        src: [['Coinbase · Senior Market Data Engineer', 'https://www.coinbase.com/careers/positions/8180833?gh_jid=8180833', '2026-09'], ['Coinbase · Staff Data Engineer, Market Data', 'https://www.coinbase.com/careers/positions/8144836?gh_jid=8144836', '2026-08'], ['OKX · Senior/Staff Engineer - Trading Exchange Middle Platform - Market Analysis', 'https://job-boards.greenhouse.io/okx/jobs/6543531003', '2026-08'], ['V2EX 招聘帖（公司未具名）· 区块链行情开发工程师', 'https://www.v2ex.com/t/1259236', '2026-11']] },
      { id: 'm24-4', n: '量化开发 / 算法交易执行工程师', grp: '量化与做市', ind: ['trading'], en: 'Quantitative Developer / Algo Trading / SOR Developer', tr: 'cex', freq: '中',
        what: '在做市、自营交易和 OTC 机构交易台，把交易员和研究员验证过的策略写成实盘代码、维护回测和交易所接入，或建执行管理系统（EMS）和智能路由（SOR），把客户大单拆到多个场所低成本成交并保证每笔子单可对账；实盘出问题时第一个处理。',
        req: ['Rust、C++、Java 或 Python 之一写干净的生产代码（做市团队 Rust 与 C++ 居多，机构执行台多用 Java），写过事件驱动、低延迟的服务', '懂限价订单簿与做市：maker / taker、队列位置、库存风险、逆向选择、markout', '交易所接入：REST、WebSocket、FIX（会话、序号、执行回报），订单状态机、限频、断线全撤与重连对账', '回测基本功：前视偏差、成交假设、手续费与延迟建模', '执行成本口径：到达价、VWAP、implementation shortfall、滑点', '成交对账与审计'],
        plus: ['做市、高频或自营交易系统经验', '机构经纪、OTC 或交易所的执行系统经验', '期权定价与 Greeks，RFQ、内部撮合和期权执行经验', '会用 pandas / Polars / SQL 做成交和 markout 分析', 'Aeron 等低延迟消息组件', '加密经验（不少公司写明非必需）'],
        test: '常要求现场写报价器、简易回测或含费拆单，问做市盈亏、回测陷阱、执行成本、订单状态机和乱序回报、FIX 会话与消息，再给“回测赚实盘亏”“仓位对不上”“429 后断线”“成交率下降”这类现场让你排查，终面设计跨所做市和风控，或智能路由和大单切片。',
        can: ['写出带库存偏斜、post-only 保护和过期全撤的报价器，以及按含费价格拆单、处理资金约束和部分成交的路由', '找出回测里的前视偏差和过于乐观的成交假设', '算出执行落差并拆成延迟、执行和机会成本', '写出能处理乱序回报、不多买的订单状态机，按“先保护、再对账、后恢复”处理限频、断线和仓位差异', '设计跨所做市系统、独立风控模块和 EMS / SOR 与成交对账'],
        entry: { proof: '一个接测试网或回放真实行情的报价器 + 事件驱动回测，附 PnL 拆解和 markout；或一个用录制行情回放的智能路由模拟器 + 订单状态机测试', first: '读 <a href="#m11-14">M11.14</a>，用 <a href="#m15-2">M15.2</a> 的迷你 CEX 做一个报价器，写出回测和模拟盘的对比；偏执行方向的再读 <a href="#m10-2">M10.2</a> 和 <a href="#m09-5">M09.5</a>，写本篇实操的含费拆单，再加资金上限和部分成交' },
        mods: ['m11', 'm09', 'm10'], proj: ['m11-14', 'm09-5', 'm10-2', 'm15-2', 'm09-6'],
        src: [['GSR · Quant Developer', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4978886101', '2026-09'], ['Jump Trading · Quantitative Developer | Trading Team（新加坡 / 香港）', 'https://www.jumptrading.com/hr/job?gh_jid=8105914', '2026-08'], ['Galaxy · VP, Quantitative Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/5832113004', '2026-03'], ['Flowdesk · OTC Quantitative Developer', 'https://job-boards.eu.greenhouse.io/flowdesk/jobs/5007186101', '2026-10'], ['Rock Bund Capital（上海）· Quantitative Developer (C++)', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4701884101', '2026-12'], ['V2EX · 量化交易系统工程师（Rust/Kotlin/Java，香港）', 'https://www.v2ex.com/t/1254137', '2026-11'], ['Rebase who-is-hiring · Crypto 量化 Rust 工程师（香港）', 'https://github.com/rebase-network/who-is-hiring/issues/1325', '2026-10'], ['Galaxy · VP, Algo Trading / SOR Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6132329004', '2026-08'], ['Galaxy · VP, Algo/SOR Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/5793291004', '2026-02'], ['FalconX · Senior Trading Systems Developer', 'https://job-boards.greenhouse.io/falconx/jobs/4734064005', '2026-09'], ['Blockchain.com（新加坡）· Low latency Back-End Engineer, Trading Execution', 'https://job-boards.greenhouse.io/blockchain/jobs/8473678', '2026-12'], ['DRW · Senior Software Engineer - FICC Options Execution (Crypto)（已下线）', 'https://job-boards.greenhouse.io/drweng/jobs/8359461', '2026-11']] },
      { id: 'm24-5', n: '低延迟交易系统工程师', grp: '量化与做市', ind: ['trading'], en: 'Trading Systems Engineer', tr: 'cex', freq: '中',
        what: '为做市和高频团队建交易平台本身：多交易所行情接入、订单网关与 OMS、盘中风控和延迟优化，产出所有策略共用的底座。',
        req: ['Rust 或 C++ 写到生产级，熟悉并发、内存管理和 Linux', '网络编程：TCP、WebSocket、FIX，心跳、重连、限频与签名', '延迟测量与调优：分段打点、直方图、火焰图、减少分配和锁', '订单状态机、断档恢复和重启对账'],
        plus: ['高频或做市公司交易平台经验', 'kernel bypass、PTP 时钟同步、硬件时间戳', 'AWS 上延迟敏感部署', '算法竞赛背景（部分国内团队列为加分）'],
        test: '常考语言细节和 Linux 网络，现场写限频器、解析器或 OMS 状态机，追问延迟怎么测；再给断档、拒单率升高、延迟飙升这类现场让你排查，终面设计多交易所连接层或 OMS 恢复。',
        can: ['设计 tick-to-trade 分段打点，给出可信的 P99 / P999', '排查延迟飙升和内存上涨，去掉热路径分配', '处理断档、限频、拒单，并设计 OMS 重启恢复', '设计多交易所连接层的隔离、容量和故障切换'],
        entry: { proof: '一个 Rust 或 C++ 行情接入 + 限频下单模块，附分段延迟直方图和故障注入测试', first: '读 <a href="#m09-8">M09.8</a> 和 <a href="#m06-5">M06.5</a>，用 Rust 接一家交易所的深度推送，做断档检测和延迟直方图' },
        mods: ['m09', 'm06', 'm04'], proj: ['m09-8', 'm09-5', 'm15-2'],
        src: [['Wincent · Software Engineer - Trading Core Team', 'https://jobs.ashbyhq.com/wincent/a963556e-b974-4f86-8917-a2b96e128601', '2026-03'], ['Selini Capital · HFT C++ Core Systems Developer', 'https://job-boards.greenhouse.io/selinicapital/jobs/5263091008', '2026-06'], ['Rock Bund Capital（上海 / 新加坡）· Senior C++ Engineer (Low-latency Trading System)', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4823362101', '2026-03'], ['Kalshi · Trading Systems Engineer (Affiliated Trading)', 'https://jobs.ashbyhq.com/kalshi/2f849e14-a1b8-4fae-b983-67a29407dde0', '2026-09'], ['Rebase who-is-hiring · 香港加密期权团队 C++ 低延迟交易系统工程师', 'https://github.com/rebase-network/who-is-hiring/issues/1319', '2026-10'], ['V2EX · 量化交易系统工程师（杭州）', 'https://www.v2ex.com/t/1218871', '2026-06'], ['Keyrock · Rust Engineer - Trading Systems（已下线）', 'https://jobs.ashbyhq.com/Keyrock/7329eacf-83d2-419c-b519-8288659bf71b', '2026-07'], ['Keyrock · Senior Rust Engineer - High Frequency Trading (HFT)（已下线）', 'https://jobs.ashbyhq.com/Keyrock/e0cbd0a8-7acf-4513-9f0b-1536624babc6', '2026-08']] },
      { id: 'm24-6', n: '量化研究员', grp: '量化与做市', ind: ['trading', 'data'], en: 'Quantitative Researcher', tr: 'cex', freq: '中',
        what: '从逐笔行情、订单簿和链上数据里找可交易的信号，做回测和排队成交仿真，交给量化开发上线，并对信号的实盘表现负责。',
        req: ['数学、统计、计算机或相关专业背景，概率与统计扎实', 'Python 数据分析（pandas / Polars / NumPy），会处理大规模逐笔数据', '信号研究方法：IC、分档、样本外、多重检验、前视偏差', '市场微观结构：订单簿、逆向选择、markout'],
        plus: ['高频或做市研究经验、实盘 PnL 记录', '机器学习在高噪声数据上的经验', 'DeFi 与 AMM、预测市场或期权定价'],
        test: '常见流程是在线编程与数学测试、概率统计面、研究深挖或数据案例，再由团队负责人或交易员终面；常问信号检验、准确率与盈利、跨所差异、衰减与容量。',
        can: ['用 IC 和分档收益评估信号，并做扣费、延迟和样本外检验', '构造订单簿特征（不平衡、微价格、OFI）', '解释信号衰减和跨所差异，估算策略容量', '设计考虑队列位置的成交仿真'],
        entry: { proof: '一份完整的信号研究笔记 + 一个排队成交仿真，附样本外和扣费后的结果', first: '读 <a href="#m11-14">M11.14</a>，在自己录的盘口数据上做本篇实操，再扩展到多天、多个时间窗口' },
        mods: ['m11', 'm09', 'm10'], proj: ['m11-14', 'm10-5', 'm11-2'],
        src: [['Rock Bund Capital（深圳）· Quantitative Researcher', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4609554101', '2026-12'], ['Rebase who-is-hiring · 香港加密期权团队 量化策略研究员（高频与做市）', 'https://github.com/rebase-network/who-is-hiring/issues/1319', '2026-10'], ['Presto Labs · Quantitative Researcher', 'https://jobs.lever.co/prestolabs/1f16393a-6963-4c65-925b-89c4cb915e92', '2026-10'], ['Selini Capital · Experienced Quantitative Researcher', 'https://job-boards.greenhouse.io/selinicapital/jobs/4805443008', '2026-12'], ['Keyrock · DeFi Quant Research Intern (Digital Assets Market Making)', 'https://jobs.ashbyhq.com/Keyrock/4cae20e0-f315-4ccb-aa8e-df0e87969313', '2026-12'], ['Kalshi · Quant Researcher', 'https://jobs.ashbyhq.com/kalshi/a0a953d6-3769-4254-8381-d98c647c078f', '2026-06']] },
      { id: 'm24-7', n: '量化交易员', grp: '量化与做市', ind: ['trading', 'defi'], en: 'Quantitative Trader', tr: 'cex', freq: '中',
        what: '管理一组自动化做市和套利策略的实盘运行：调价差、挂单量、库存和对冲参数，管敞口和资金，对策略 PnL 负责。在做市公司里常叫做市交易员。',
        req: ['概率、期望和心算扎实，能快速做风险判断', '懂做市盈亏：价差、返佣、逆向选择、markout、库存风险', '永续与期货：资金费、基差、保证金和强平；资深岗还要期权 Greeks', '会用 Python 或 SQL 分析成交和 PnL'],
        plus: ['做市、自营或高频交易的实盘经验与可核对的 PnL 记录', 'DeFi 场所：AMM LP、借贷、RFQ 与意图交易', '跨交易所资金管理和对手方风险评估'],
        test: '常有限时心算和概率测评，交易面玩做市游戏、给盘口场景问怎么调参数，现场算资金费和期现套利，资深岗深挖自己管过的策略和亏损经历。',
        can: ['在做市游戏里随信息更新报价并识别逆向选择', '拆解做市 PnL 和 markout，给出参数调整', '算资金费与期现套利的净年化并说清风险', '在急涨、期权跳空、协议被攻击等情境下按顺序处置'],
        entry: { proof: '一份模拟盘做市或套利记录：参数调整日志、每日 PnL 拆解和 markout', first: '读 <a href="#m11-14">M11.14</a> 和 <a href="#m11-8">M11.8</a>，手算本篇实操，再在模拟盘跑一个资金费套利并记录' },
        mods: ['m11', 'm10', 'm09'], proj: ['m11-14', 'm11-8', 'm10-5'],
        src: [['B2C2 · Trader (Market Making)', 'https://job-boards.eu.greenhouse.io/b2c2/jobs/4997630101', '2026-10'], ['GSR · Quant Trader - Asia', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4711059101', '2025-12'], ['GSR · Quant Trader (DeFi)', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4873187101', '2026-05'], ['OKX（香港）· Quantitative Trader (D1 Liquidity)', 'https://job-boards.greenhouse.io/okx/jobs/7990868003', '2026-09'], ['Binance · Senior Algorithmic Trader / Liquidity Researcher', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002369101', '2026-10'], ['Flow Traders · Digital Assets Trader', 'https://job-boards.greenhouse.io/flowtraders/jobs/8278361', '2026-10'], ['Galaxy · Quantitative Trader - Onchain Trading', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6006145004', '2026-05'], ['CEX/DEX 公司（香港）· Quant Trader（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1028', '2026-01'], ['Quant/Web3 公司 · 资深量化交易专家（对冲策略）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1322', '2026-10'], ['Flow Traders（香港）· Digital Assets Trader', 'https://job-boards.greenhouse.io/flowtraders/jobs/7770955', '2026-04'], ['Wincent · Quantitative Trader（香港）（已下线）', 'https://jobs.ashbyhq.com/wincent/e807be94-fe85-47ed-b813-b9ceaae943c3', '2026-07']] },
      { id: 'm24-8', n: '区块构建与 MEV 基础设施工程师', grp: 'MEV 与意图交易', ind: ['trading', 'chain'], en: 'Block Builder Engineer', tr: 'cex', freq: '少',
        what: '给构建者、中继或验证者侧的 MEV 服务写和运维 Rust / C++ 后端，产出更快的出块管线、更高的赢块率和可信的监控数字。',
        req: ['生产级 Rust（部分团队 Go 或 C++），写过高性能、延迟敏感的网络服务', 'PBS、MEV-Boost、中继和 slot 时序，构建者的出价与时机博弈', 'EVM 执行、Gas 计量和状态访问，本地模拟（如 revm）与读写冲突', '监控与排障：赢块率、出价、模拟失败率、提交延迟'],
        plus: ['reth、geth 或 rbuilder 的代码贡献', '订单流、私有 RPC、OFA 的接入经验', '非以太坊链（Solana、Monad 等）的出块与 MEV 机制', 'SQL 和数据分析能力'],
        test: '常让你画 slot 时序、讲 MEV-Boost 各方，现场写 bundle 合并或 AMM 数学；系统设计考构建者，场景题是赢块率下降或客户的 bundle 不上链。',
        can: ['讲清 MEV-Boost 流程、构建者报价和 slot 内的出价策略', '写出带冲突检测、多种排序和重新模拟的 bundle 合并器', '用分层指标排查赢块率下降'],
        entry: { proof: '一个用 revm 实现的简化构建者，附回放数据和延迟报告', first: '读 <a href="#m04-7">M04.7</a>，画出 slot 时序图，再做本页实操题' },
        mods: ['m04', 'm06', 'm10'], proj: ['m04-7', 'm04-6', 'm06-5'],
        src: [['Adaptiq（Eureka Labs）· Block-Builder Engineer', 'https://freehire.me/jobs/software-engineer-blockchain-adaptiq-xjtcgveu', '2026-08'], ['Sigma Prime · Rust Engineer（MEV 与区块构建）', 'https://builtin.com/job/rust-engineer/9244223', '2026-06'], ['aPriori · Senior/Staff Backend Engineer – MEV Infra', 'https://builtin.com/job/senior-staff-backend-engineer-mev-infra/7367973', '2026-10']] },
      { id: 'm24-9', n: 'Solver 工程师（意图与跨链结算）', grp: 'MEV 与意图交易', ind: ['defi', 'trading', 'chain'], en: 'Software Engineer, Solvers', tr: 'cex', freq: '少',
        what: '给意图协议和聚合器写报价、路由、执行和结算系统，用自有库存替用户成交，产出能在 solver 竞赛里赢单、稳定交付并按时回款的系统。',
        req: ['TypeScript、Go 或 Rust 写后端，熟悉 PostgreSQL、Redis、WebSocket', 'AMM 数学、多跳与拆单、Gas 估算，能把一个流动性来源完整接进来', '意图协议的拍卖规则（荷兰拍卖、批量拍卖）、EIP-712 订单和签名校验', '跨链结算：垫资、回款证明、过期退款，多链 nonce 和交易提交'],
        plus: ['做市、对冲或量化交易经验', '拍卖和激励机制设计', 'MEV、私有通道和区块构建的理解', 'Solana 或其他非 EVM 链的执行经验'],
        test: '常让你算荷兰拍卖订单的出手时机和拆单，问 EIP-712 订单校验、填单后结算没确认怎么办、库存怎么再平衡；系统设计考跨链 solver，资深岗加拍卖和激励设计。',
        can: ['算出一笔意图订单在扣除全部成本后的出手时机和利润', '设计带风控、回款跟踪和库存再平衡的跨链 solver', '用事后收益定位逆向选择，改进报价'],
        entry: { proof: '一个用历史意图订单回放的 solver 原型，附胜率、事后收益和亏损单归因', first: '读 <a href="#m10-4">M10.4</a> 和 <a href="#m06-13">M06.13</a>，做本页实操题，再写一个只读回放器' },
        mods: ['m10', 'm06', 'm11'], proj: ['m10-4', 'm06-13', 'm15-3'],
        src: [['Defuse Labs · Senior Software Engineer (Solvers)', 'https://freehire.me/jobs/senior-software-engineer-solvers-defuse-labs-yr7cfqwv', '2026-06'], ['LI.FI · Web3 Senior Backend Engineer - Cross-Chain Solver', 'https://web3.career/i/3gTO3MTM', '2026-12'], ['LI.FI · Senior Backend Engineer - Intents API', 'https://builtin.com/job/senior-backend-engineer-cross-chain-solver/7312068', '2026-04'], ['mLabs · Senior Backend Engineer (Intents & Order Infrastructure)', 'https://jaabz.com/jobs/146399-senior-backend-engineer-intents-api', '2026-01'], ['Space Executive · Senior Software Engineer – Trading Solver', 'https://arc.dev/remote-jobs/j/space-executive-senior-software-engineer-200k-250k-base-blockchain-remote-mev-dexs-or-on-chain-execution-system-golang-or-rust-trading-solver-oh37smyao6', '2026-04'], ['deCircle（Dewiz）· Senior Web3 Backend Engineer', 'https://www.remoterocketship.com/company/decircle-io/jobs/senior-web3-backend-engineer-united-kingdom-remote/', '2026-05'], ['1inch · Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b', '2026-11'], ['未具名 AI+Web3 交易平台 · 高级区块链开发工程师（跨链方向）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1350', '2026-11']] },
    ] },
  { id: 'data', name: '数据、风控与研究', mod: 'm25', learn: ['m12', 'm05'], tracks: ['data'], who: 'Chainalysis、TRM Labs、Elliptic、Nansen、Dune 等数据与合规公司，交易所的风控与合规团队，Paradigm、a16z crypto 等投资与研究机构',
    what: '用链上和业务数据回答问题：链上数据分析与数据工程做指标和数据管道，风控与合规岗做实时反欺诈、反洗钱规则和市场监察，区块链调查做资金追踪、威胁情报和制裁筛查，研究与投资岗做行业研究、项目尽调和代币投研。SQL 和链上数据模型是共同底座。',
    roles: [
      { id: 'm25-1', n: '链上数据分析师（分析工程师）', grp: '链上数据', ind: ['data', 'defi'], en: 'Onchain Data Analyst', tr: 'data', freq: '多',
        what: '在数据公司或协议团队里，把解码后的链上事件变成有口径、可复查的指标模型和看板，给客户、研究员和协议团队用。',
        req: ['2 年以上生产级 SQL（DuneSQL、BigQuery 或 Snowflake），熟练使用窗口函数', '懂协议怎么赚钱（手续费、借款利息、质押奖励），能区分 Fees、Supply-side fees 与 Revenue', '能读合约，从日志和内部调用解释资金流向', '数据质量负责到底：口径文档、去重、精度、对账'],
        plus: ['dbt 分层建模与测试', 'Dune、Allium、Flipside 等数据平台，公开看板或 Spellbook 贡献', 'Python', '多链数据（Solana、比特币）'],
        test: '常见流程是初筛 → 带回家分析一个真实协议 → 讲解时被逐个数字追问来源 → 现场 SQL（解码日志、首跳去重、周留存）。',
        can: ['用 DuneSQL 从原始日志解码事件，写出日活、首跳去重成交量、留存、集中度查询', '拆解一个协议的 Fees、Supply-side fees 与 Revenue，并和外部数据源对账', '识别刷量、女巫、重复计数和精度错误，说清过滤规则的误伤', '把一个未收录协议并进统一模型，并证明不漏不重'],
        entry: { proof: '一个公开 Dune 看板或 Spellbook 贡献，口径写清、别人能复算', first: '按 <a href="#m12-4">M12.4</a> 做一个协议的核心指标看板，再加一份收入拆解' },
        mods: ['m12', 'm05', 'm04', 'm01'], proj: ['m12-4', 'm05-8', 'm05-10'],
        src: [['Token Terminal · Onchain Analytics Engineer', 'https://tokenterminal.com/careers/onchain-analytics-engineer', '2026-12'], ['Allium · Blockchain Data Wizard, Analyst or Scientist', 'https://jobs.ashbyhq.com/allium/6ad02951-721e-48a6-8a95-95a9139393a9', '2026-12'], ['Symbiotic · Trading &amp; Onchain Data Analyst', 'https://web3.career/trading-onchain-data-analyst-symbiotic/145764', '2026-02'], ['Mintlayer · On-Chain Data Analytics Engineer', 'https://freehire.me/jobs/on-chain-data-analytics-engineer-mintlayer-6w4b5umx', '2026-11'], ['未具名 Web3 + AI 团队 · 链上数据分析工程师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1056', '2026-02'], ['o1.exchange · Web3 数据分析师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1241', '2026-08']] },
      { id: 'm25-2', n: '链上数据工程师 / 链上数据开发工程师', grp: '链上数据', ind: ['data', 'cex', 'wallet', 'defi'], en: 'Data Engineer, Onchain Data / Onchain Data Engineer', tr: 'data', freq: '多',
        what: '把多条链的区块、日志、trace 和合约状态摄取、解码成一致、可追溯的数据：偏数仓的一头建多链数据仓库和流水线，处理重组和回填，给分析、风控等团队取数；偏解析服务的一头写索引器、交易解析、DEX 成交与价格、代币标签和行情接口，直接给钱包、DEX 和风控调用。',
        req: ['Go、Python、Java 或 TypeScript，熟悉 Kafka、流处理（Flink 或 Spark）、数据库索引和缓存的生产用法', '列式仓库（ClickHouse、Doris、BigQuery 等）的表设计：分区、排序键、去重、成本', '事件与 ABI 解码、trace 还原内部转账，读链 RPC 的限制和区块标签', '链上数据正确性：最终性、重组回滚、幂等写入、可重放、历史回填与对账', '数据建模与质量：分层、dbt 增量模型、测试、新鲜度 SLA', '至少一类 DEX（V2、V3 或 V4）的事件和价格模型'],
        plus: ['多链经验（比特币 UTXO、Solana 账户模型、Move 等非 EVM 链）', '自建或运维过归档节点、熟悉 RPC 供应商，或用过 The Graph、Goldsky、Ponder 等索引方案', '流计算的 Exactly-Once 实践', '价格防操纵、垃圾代币识别或地址标签经验', 'Text2SQL、给 Agent 供数等大模型数据接入', '中英双语沟通（OKX 等国际团队要求）'],
        test: '流程接近普通后端：在线编码（常带去重、游标或重组逻辑）+ 系统设计（数据管道的重组、幂等、回填、表设计、估算，或多链统一模型、防操纵的价格服务）+ 项目深挖；常问日志字段和区块标签、只看 Transfer 会漏什么，资深岗现场拿一笔真实交易让你解析；数据公司多一轮建模或 SQL，有的团队用“写一个能跑的索引器”当作业。',
        can: ['设计从节点到仓库的实时与离线管道，讲清唯一键、重组回滚和撤销消息', '写出能处理重组、幂等、可从零重放的索引器，并估算、完成一条新链的历史回填，给出完整性证据', '设计 ClickHouse 百亿行转账表，并说清去重与查询代价', '把 EVM、Solana、比特币接进同一套转账或资产变动模型', '把 DEX 事件解析成成交和价格，并防住小池子操纵'],
        entry: { proof: '一个带重组演练、从零重放验证和对账报告的索引器 + 列式仓库项目，加一个 DEX 成交解析器', first: '按 <a href="#m01-8">M01.8</a> 和本页实操题写出索引器核心，接一条测试网跑通，再把输出接进 ClickHouse，演练一次重组和一次回填' },
        mods: ['m01', 'm04', 'm06', 'm12', 'm05', 'm10'], proj: ['m01-8', 'm04-10', 'm09-8'],
        src: [['OKX · Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003', '2026-09'], ['OKX · Senior/Staff Engineer - Blockchain Parsing', 'https://job-boards.greenhouse.io/okx/jobs/8157974003', '2026-11'], ['OKX · Staff/Senior Staff Web3 Big Data Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7795773003', '2026-07'], ['OKX · Senior/Staff Engineer, Decentralize Exchange (DEX)', 'https://job-boards.greenhouse.io/okx/jobs/7611329003', '2026-01'], ['Coinbase · Software Engineer - Crypto Data Foundations', 'https://www.coinbase.com/careers/positions/8304038?gh_jid=8304038', '2026-10'], ['Phantom · Senior Engineer, Backend (Data Platform)', 'https://jobs.ashbyhq.com/phantom/b7d0a7f7-c1d0-43c3-936f-c97ff46ee72e', '2026-11'], ['Dune · Data Engineer（已关闭）', 'https://unchaindata.xyz/job/dune-data-engineer-mkqjgors', '2026-01'], ['Gate · Web3 研发工程师（资深）— 行情 / 数据中台方向（Gate 招聘页）', 'https://jobs.lever.co/gate/a98691de-7f6e-47c4-be78-1ebe7fd504c1', '2026-09'], ['Gate · Web3 研发工程师（资深）— 行情 / 数据中台方向', 'https://jobs.lever.co/gate/a98691de-7f6e-47c4-be78-1ebe7fd504c1', '2026-12'], ['未具名 Web3 + AI 团队 · 高级数据工程师（区块链数据方向）（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1052', '2026-02'], ['香港交易平台 · 链上数据开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1399', '2026-12'], ['V2EX 香港团队 · 链上数据开发工程师（Onchain Data Engineer）', 'https://www.v2ex.com/t/1242471', '2026-09'], ['NodeMeta（Lifelancer）· Backend Engineer, Blockchain Indexing & Marketplace', 'https://himalayas.app/companies/lifelancer/jobs/backend-engineer-blockchain-indexing-marketplace', '2026-12'], ['Lunar Labs（Moonwell）· Backend Engineer', 'https://ats.rippling.com/lunarlabs/jobs/8602a489-1f28-4cfb-b985-7cecfa0efff9', '2026-12']] },
      { id: 'm25-3', n: '增长数据分析师 / 数据科学家', grp: '链上数据', ind: ['cex', 'wallet'], en: 'Growth Data Analyst / Data Scientist, Product', tr: 'data', freq: '多',
        what: '在交易所、钱包和支付公司里给增长、营销、法币和产品团队定指标、建看板，评估活动、渠道和新功能的增量效果（能随机就设计 A/B 实验，不能随机就做因果推断），做指标异动的根因分析，产出能直接拍板的结论。',
        req: ['熟练 SQL（窗口函数、同期群、漏斗）和 Python，会用 BI 工具（Tableau 等），能独立取数和做深度分析', '增长指标：转化、留存、CAC、LTV、回收期、ROI，以及它们的口径陷阱', '活动和渠道评估：对照组、增量、羊毛党影响、归因', '统计推断、假设检验、回归和实验设计（样本量、护栏、样本比例检查）', '因果推断方法：双重差分、合成对照、匹配', '根因分析和结论表达，能影响业务和产品决策，能用英文工作（不少岗位要求中英双语）'],
        plus: ['交易所业务知识：KYC、法币出入金、手续费和返佣结构', '加密产品知识：钱包、稳定币支付', '方差缩减（CUPED）、序贯检验等实验方法', '预测 LTV、营销组合模型', 'Databricks、dbt 等数据栈', '用 AI 编码工具扩大分析产能并能复核结果'],
        test: '一般是 SQL 笔试或在线编码 + 业务 / 产品案例面（指标异动排查、活动 ROI、渠道取舍、指标与实验设计）+ 业务负责人面；数据科学家岗加统计与实验面（样本比例异常、新奇效应、多重检验、重尾指标），Staff 以上加方法论与影响力深挖；国际团队多用英文面试。',
        can: ['写出漏斗、同期群留存和首充转化的 SQL，不丢分母、不被 JOIN 放大', '用对照组算出活动的增量净收入，正确处理羊毛党成本，并算 CAC、LTV、回收期和法币入金净收入', '为一个加密产品功能设计实验，含安全类护栏和决策规则，算样本量并识别样本比例异常、新奇效应和偷看问题', '处理交易量这类重尾、受行情影响的指标，在无法随机时用双重差分给出可信估计', '按维度拆解指标异动，给出原因和可执行建议'],
        entry: { proof: '一份带对照组的活动复盘或完整的实验设计与复盘文档，加一份根因分析报告或因果推断小项目', first: '读 <a href="#m09-2">M09.2</a>、<a href="#m14-8">M14.8</a>、<a href="#m08-1">M08.1</a> 补交易所、法币和钱包业务，再按本篇实操题写一份活动复盘和一份实验分析' },
        mods: ['m12', 'm09', 'm14', 'm05', 'm08'], proj: ['m12-4', 'm05-10', 'm14-8', 'm05-1'],
        src: [['Bybit · Data Analysis Analyst (Growth/Marketing)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5059629101', '2026-12'], ['Bybit · Senior Data Analyst - Growth/Marketing', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4909003101', '2026-06'], ['Bybit · Senior Data Analyst（Fiat）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4975178101', '2026-10'], ['Binance · Data Analyst (12 months contract)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5004445101', '2026-10'], ['Crypto.com · Growth Data Analyst（香港）', 'https://jobs.lever.co/crypto/c7f5a76d-d079-4e07-af06-290252d475f0', '2026-04'], ['OKX · Senior Business Intelligence Project Manager (User Growth)', 'https://job-boards.greenhouse.io/okx/jobs/7762034003', '2026-06'], ['Ju.com · 数据分析师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/988', '2025-12'], ['Gate · 数据分析师（无障碍纯英文沟通）（Gate 招聘页）', 'https://jobs.lever.co/gate/f148fcd0-19c6-462a-ad5b-db65f9f62986', '2026-09'], ['Phantom · Staff Data Scientist', 'https://jobs.ashbyhq.com/phantom/2152bd2d-cdf8-418e-9c03-eae970e630a2', '2026-10'], ['Coinbase · Senior Data Scientist, Product', 'https://www.coinbase.com/careers/positions/8206668?gh_jid=8206668', '2026-09'], ['Coinbase · Senior Data Scientist, Platform', 'https://www.coinbase.com/careers/positions/8338184?gh_jid=8338184', '2026-12'], ['Kalshi · Data Scientist (Product)（2025-11 发布，仍在招）', 'https://jobs.ashbyhq.com/kalshi/b1ada97f-73f7-492e-89b7-150ebd49ad55', '2026-12'], ['Ripple · Senior Staff Data Scientist（已下线）', 'https://ripple.com/careers/all-jobs/job/8430397?gh_jid=8430397', '2026-12']] },
      { id: 'm25-4', n: '风控 / 合规研发工程师', grp: '风控与合规', ind: ['cex', 'security'], en: 'Software Engineer, Risk / Compliance Engineer', tr: 'data', freq: '多',
        what: '给风控和合规团队造“跑规则的系统”：实时决策引擎、实时特征、限额和名单服务，以及 KYC、制裁筛查、KYT、旅行规则和监管报告。风控侧要求低延迟、能热更新，合规侧要求结果确定、覆盖完整，两边都要能复现并向审计解释每一次决定。',
        req: ['Java（Spring Boot）或 Go 后端，熟悉 MySQL、Redis、Kafka，SQL 和数据建模', '实时计算：Flink 窗口、事件时间、状态与 checkpoint', '高并发下的一致性：原子扣减、幂等键、重试和超时、状态机、对账任务', '规则或决策引擎：版本化、热更新、影子模式、决策日志和只追加的审计日志', '懂 KYC、KYT、制裁筛查、旅行规则和可疑报告的基本要求', '能和策略同学、合规官沟通，把监管要求翻译成技术方案；部分岗位要求中英文'],
        plus: ['支付、银行或电商反欺诈系统背景', '对接过 Chainalysis、TRM、Elliptic 等 KYT 供应商或旅行规则协议', 'ClickHouse、Doris 等实时数仓，合规数据平台和数据质量检查', '多机房容灾和高峰扩容经验', '经历过监管检查或审计', '把 LLM 用于案件摘要、证据检索、名单消歧等辅助环节，并有评测体系'],
        test: '常考窗口计数或限额的编码题；系统设计考提币风控 / 合规决策引擎（延迟预算、热更新、最严格者胜、供应商故障时 fail-closed）或旅行规则网关，再追问幂等、特征一致性、决策复现和审计日志防篡改，以及一次线上事故；合规方向常有合规官参加一轮。',
        can: ['写出线程安全、内存有界的滑动窗口限额，并讲清 Redis + Lua 的多实例方案和幂等', '设计带影子模式、灰度和回滚的规则引擎：最严格者胜、先写审计日志再返回、全入口覆盖', '排查线上线下特征不一致和降级比例突增，处理供应商故障下的 fail-closed 和分级降级', '回答“一年前某笔提币为何放行”，并落地旅行规则门槛变更'],
        entry: { proof: '一个带规则版本、影子模式、幂等、哈希链审计日志和压测数据的风控 / 合规决策服务', first: '读 <a href="#m09-9">M09.9</a>，写出 24 小时提币限额并加并发测试，再改成 Redis + Lua 版本；然后跑通 <a href="#m15-5">M15.5 合规引擎</a>，写出本页实操题的聚合器和校验函数' },
        mods: ['m09', 'm12'], proj: ['m09-9', 'm15-5', 'm12-8', 'm09-12', 'm12-3'],
        src: [['Bybit · Principal Backend Development Engineer (Risk)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4962938101', '2026-08'], ['Bybit · Principal Risk Control Development Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019024101', '2026-12'], ['OKX · Senior/Staff Java Engineer, Fraud Risk', 'https://job-boards.greenhouse.io/okx/jobs/7678342003', '2026-03'], ['OKX · Senior/Staff Data Engineer, Risk Control', 'https://job-boards.greenhouse.io/okx/jobs/7783020003', '2026-06'], ['Coinbase · Senior Software Engineer, Backend (Consumer - Risk)', 'https://www.coinbase.com/careers/positions/8351163', '2026-11'], ['Bitget · 平台风控系统架构师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/08a8f62b-3df2-4b1c-83aa-e9c9b28108d0', '2026-11'], ['RREX · 风控后端（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1098', '2026-04'], ['OKX · Principal / Staff Engineer - Compliance', 'https://job-boards.greenhouse.io/okx/jobs/7736920003', '2026-05'], ['Binance · Java Backend Engineer, Global Travel Rule (GTR)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002673101', '2026-10'], ['OKX · Senior Data Engineer, Compliance Data Platform', 'https://job-boards.greenhouse.io/okx/jobs/7765814003', '2026-06'], ['Coinbase · Staff Software Engineer, Backend - FinHub (Financial & Compliance Control)', 'https://www.coinbase.com/careers/positions/8302189', '2026-10'], ['Coinbase · Staff Machine Learning Engineer, Compliance Automation', 'https://www.coinbase.com/careers/positions/8333165', '2026-10'], ['Bitget · 高级开发工程师-合规交易监控方向（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/60037bda-1c4d-4945-9cce-6e4ed383e35f', '2026-11']] },
      { id: 'm25-5', n: '风控策略分析师', grp: '风控与合规', ind: ['cex'], en: 'Risk Strategy Analyst', tr: 'data', freq: '中',
        what: '用 SQL 和 Python 找出盗号、诈骗、羊毛党、刷量和出入金欺诈的模式，写成规则和阈值交给系统执行，并对欺诈损失和误伤负责。',
        req: ['SQL 熟练：窗口函数、CTE、时间区间 JOIN；会用 Python 做分析', '熟悉 2–3 种以上欺诈手法：账户盗用、诈骗、羊毛党、拒付', '会评估规则：精确率、召回率、误伤成本、回测和抽样', '能和产品、客服、研发协作推动规则上线'],
        plus: ['支付、银行卡或电商反欺诈经验', '实验设计和看板搭建', '衍生品、保证金和强平机制（交易风控方向）', '链上地址分析和追踪工具'],
        test: '常有 SQL 笔试（从登录、改绑、提币表里找可疑账户），业务面给盗号、诈骗、羊毛党或出入金场景，追问规则怎么写、误伤怎么控制、效果怎么证明。',
        can: ['写出带时间区间 JOIN 的反欺诈 SQL，并说出局限', '把一个欺诈模式写成带阈值和分级动作的规则，并回测命中和误伤', '用同一把尺子比较损失和误伤，设计风控实验'],
        entry: { proof: '一份规则效果分析：命中、确认、误伤、挽回金额和阈值下方抽样', first: '读 <a href="#m09-9">M09.9</a>，用 SQL 写出本页“改绑后提币”和“快进快出”两题' },
        mods: ['m09', 'm12', 'm05'], proj: ['m09-9', 'm12-4', 'm05-10'],
        src: [['Bybit · Senior Risk Strategy Analyst', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4856962101', '2026-05'], ['OKX · Fraud Risk Strategy Expert', 'https://job-boards.greenhouse.io/okx/jobs/8012601003', '2026-11'], ['Binance · Risk Analyst (SQL), Fraud Prevention', 'https://job-boards.eu.greenhouse.io/binance/jobs/5005422101', '2026-10'], ['Gate · 交易风控策略专家', 'https://jobs.lever.co/gate/be2f5d6a-fd48-48db-89a9-1dd63cdfa3b8', '2026-06'], ['Bybit · Risk Control Operation Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019114101', '2026-12'], ['Bitget · 法币出入金风控策略分析师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/330af3a5-af9d-4c90-acc0-f4ab5412e7ac', '2026-09'], ['OKX（香港）· Fraud Risk Strategy Expert, Anti-Scam', 'https://job-boards.greenhouse.io/okx/jobs/8239904003', '2026-12'], ['Binance · Risk Analyst (SQL), KYC Fraud Prevention & Compliance Rule Analysis（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5039791101', '2026-11']] },
      { id: 'm25-6', n: '风控算法工程师', grp: '风控与合规', ind: ['cex', 'ai'], en: 'Data Scientist, Risk', tr: 'data', freq: '中',
        what: '训练和上线欺诈识别模型：提币和登录打分、关联图团伙挖掘、设备和身份可信度、人脸防伪，把模型分数和阈值表交给策略和引擎使用。',
        req: ['机器学习基础：树模型、不平衡样本、评估指标', 'Python 和 SQL，能独立完成从取数到评估的建模流程', '懂延迟标签、时间切分和数据泄漏', '能和策略、研发协作上线和监控模型'],
        plus: ['图算法：社区发现、图嵌入', '计算机视觉：活体检测、深度伪造识别', 'LLM 和 Agent 的评测经验', '硕士学历或反欺诈、信用风险建模经验'],
        test: '常考不平衡评估和延迟标签，建模案例题从样本、特征到上线讲完，追问时间泄漏、对抗绕过和给策略的交付物；部分岗位加 Python 或 SQL 编码。',
        can: ['按时间切分训练和评估，并输出带下采样还原的阈值表', '用关联图找团伙并处理公共节点和误伤', '监控分数漂移，区分数据错误、人群变化和攻击变化'],
        entry: { proof: '一个按时间切分、有阈值表和分群评估的欺诈模型项目，加一个图团伙挖掘小项目', first: '读 <a href="#m05-10">M05.10</a>，用公开的女巫数据建一张关联图，做社区发现并分析误伤' },
        mods: ['m09', 'm12', 'm05'], proj: ['m05-10', 'm12-4', 'm12-5'],
        src: [['OKX · Sr Data Scientist, Risk Strategy', 'https://job-boards.greenhouse.io/okx/jobs/7552740003', '2025-12'], ['OKX · Staff Machine Learning Engineer, Risk & AI', 'https://job-boards.greenhouse.io/okx/jobs/8201140003', '2026-11'], ['OKX · Senior AI Engineer, Identity Risk & Trust', 'https://job-boards.greenhouse.io/okx/jobs/7675050003', '2026-03'], ['Gemini · Senior Fraud Data Scientist (Credit Card)', 'https://job-boards.greenhouse.io/gemini/jobs/7905301', '2026-05'], ['Bitget · 风控算法工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/54ea3f19-bb16-48d3-bea2-b8fef787b2e8', '2026-11'], ['BITBASE · 风控算法工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1410', '2026-12'], ['Rain · Machine Learning Engineer - Fraud Risk', 'https://jobs.ashbyhq.com/rain/21bbb841-fe8c-41e3-abde-da66086e08f0', '2026-01'], ['Binance · Data Scientist, Computer Vision / AI Manipulation Detection (Risk AI)（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5032464101', '2026-11']] },
      { id: 'm25-7', n: '市场监察分析师', grp: '风控与合规', ind: ['cex', 'trading'], en: 'Market Surveillance Analyst', tr: 'data', freq: '少',
        what: '在合规部门盯交易：处理对敲、虚假挂单、拉盘砸盘、内幕交易的告警，写可复核的调查报告，需要时升级并配合向监管报告。',
        req: ['懂订单簿、撮合和衍生品（永续、标记价格、强平）', '能识别常见市场滥用：对敲、spoofing、layering、拉盘砸盘、内幕交易', '会用 SQL 或 Excel 分析订单和成交数据', '调查写作清楚，事实和推断分开；多数岗位要求 2–3 年监察或交易经验'],
        plus: ['券商、期货公司或交易所的市场监察经验', '熟悉 MAR、MiCA、CFTC 等市场滥用规则', '链上 DEX 数据分析', '用过第三方监察平台'],
        test: '核心是案例题：给一段订单和成交数据，算撤单率、关联成交占比等指标，判断像不像操纵、还缺什么证据；交叉面问报告写作、升级和监管报告义务。',
        can: ['区分正常做市和 spoofing，判断对敲并列出需要的证据', '调查上币前异常交易和跨市场操纵', '写出可复核、事实和推断分开的调查报告'],
        entry: { proof: '一份用公开或模拟成交数据写的调查报告，含时间线、计算和证据清单', first: '读 <a href="#m09-5">M09.5</a> 和 <a href="#m11-8">M11.8</a>，完成本页实操题并写成一页报告' },
        mods: ['m09', 'm11', 'm12'], proj: ['m09-5', 'm11-8', 'm12-6'],
        src: [['OKX · Compliance Analyst, Market Surveillance (San Francisco)', 'https://job-boards.greenhouse.io/okx/jobs/8231765003', '2026-12'], ['OKX · Compliance Analyst, Market Surveillance (New York)', 'https://job-boards.greenhouse.io/okx/jobs/8039601003', '2026-10'], ['Binance · Market Surveillance Investigator', 'https://job-boards.eu.greenhouse.io/binance/jobs/5032397101', '2026-11'], ['Bybit · Market Surveillance Specialist（已关闭，网页存档）', 'https://web.archive.org/web/20261210162309/https://job-boards.eu.greenhouse.io/bybit/jobs/4908991101', '2026-06'], ['Binance · Senior Risk Strategist, Market Manipulation (Trading Risk)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5011782101', '2026-10'], ['Bitget · 市场监察分析师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/c3da9a5c-a50a-4586-937b-6dc28e82aa26', '2026-10'], ['RREX · 风控分析（市场操纵调查）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1098', '2026-04'], ['OKX（香港）· Compliance Analyst, Market Surveillance', 'https://job-boards.greenhouse.io/okx/jobs/8235453003', '2026-12']] },
      { id: 'm25-8', n: '区块链调查分析师', grp: '调查与情报', ind: ['data', 'cex'], en: 'Blockchain Investigator', tr: 'data', freq: '中',
        what: '拿一个地址、一笔交易哈希或一起被盗事件，把钱追到能冻结、能调证的出口，产出资金流图、逐跳追踪表和调查报告。',
        req: ['熟练使用 Chainalysis Reactor、TRM、Elliptic 中至少一种，并能回到区块浏览器逐跳核对', '能跨 UTXO、账户模型、跨链桥、跨链兑换和混币器追踪资金，给每一跳标证据和置信度', '执法协作的基本规矩：调证请求核验、保全与披露的区别、稳定币和交易所的冻结渠道', '调查报告写作：结论先行、事实与推断分开、可复核；多数岗位要求 2–5 年调查、反欺诈或执法经验'],
        plus: ['SQL、Python、Dune，能自建批量追踪脚本', 'OSINT、执法或政府调查背景', 'CRC 等厂商认证', '中英双语（亚太岗位常写明）；会用 AI 工具初筛并能抓出它的错误'],
        test: '常让你讲一个自己主导的案件并逐跳追问证据，技能面考聚类、跨链衔接和污点口径，终面做一个限时追踪案例并答辩，部分公司单独评估 AI 使用能力。',
        can: ['用地址聚类和标签追踪一笔被盗资金，给每一跳标证据和置信度，并指出最弱的一跳', '在被盗事件中先找可冻结资产、按批次发出冻结与调证请求', '写出事实与推断分开、可复核的一页调查摘要'],
        entry: { proof: '一份公开事件的资金追踪报告：从被盗地址追到交易所或混币器，每一跳都有交易哈希、证据和置信度', first: '按 <a href="#m12-5">M12.5</a> 复盘一次公开的被盗事件，再用本篇实操题 2 的格式写一页摘要' },
        mods: ['m12', 'm06'], proj: ['m12-5', 'm12-4', 'm15-5'],
        src: [['OKX · Senior Fraud Risk Manager（Senior Analyst, Blockchain Investigations &amp; Fraud Intelligence）', 'https://job-boards.greenhouse.io/okx/jobs/8008766003', '2026-09'], ['Coinbase · Senior Onchain Investigator', 'https://www.coinbase.com/careers/positions/8051513?gh_jid=8051513', '2026-09'], ['Crypto.com · Blockchain Investigator, Financial Crimes, US', 'https://jobs.lever.co/crypto/01d75a3c-8456-4013-b827-f5df9a317c36', '2026-12'], ['Chainalysis · Investigator - ASEAN (Mandarin Speaking)（已关闭）', 'https://jobs.techstars.com/companies/chainalysis/jobs/73511566-investigator-asean-mandarin-speaking', '2026-04'], ['TRM Labs · Global Investigator, Washington DC', 'https://jobs.ashbyhq.com/trm-labs/3f1a2960-33ad-4902-aa7d-8c3b83031eb5', '2026-12'], ['TRM Labs · Global Investigator - Triage (EMEA)（已下线）', 'https://jobs.ashbyhq.com/trm-labs/2ea1ad50-1bd6-4132-b76a-620c8a0d6835', '2026-10']] },
      { id: 'm25-9', n: '反洗钱 / 制裁调查分析师', grp: '调查与情报', ind: ['cex', 'data'], en: 'AML Investigator / Sanctions Investigator', tr: 'data', freq: '多',
        what: '处理交易监控告警、名单命中和链上制裁暴露，结合 KYC 资料、交易历史和链上对手方做调查，判断关闭、上报、冻结、拒绝还是退出客户，产出有审计痕迹的案件结论和可疑交易报告（SAR / STR），并在新制裁公告后做回查。',
        req: ['AML / CFT 基础：洗钱阶段、CDD 与 EDD、可疑特征、可疑报告与保密要求', '主要制裁名单和规则：OFAC SDN、联合国、欧盟、英国；冻结与拒绝的区别和报告要求；OFAC 50% 规则和股权穿透', '名单比对：模糊匹配、音译和别名、辅助识别字段', '能读懂 Chainalysis、TRM 一类工具的暴露和评分，区分直接与间接暴露；了解旅行规则流程', '写作能力：结论先行、事实清楚的 SAR / STR 叙述；能留下完整的审计痕迹', '多数岗位要求 2–3 年以上 AML 调查、交易监控、制裁或金融犯罪经验，资深岗 5 年以上'],
        plus: ['CAMS、CGSS 等证书，Chainalysis 或 TRM 的课程认证', 'SQL，能做主动调查和规则回测', '银行、支付或券商的金融犯罪调查或制裁合规背景', '用链上追踪识别规避路径和继任平台', '多语言能力，熟悉多个法域的上报要求，以及俄语或阿拉伯语名字的音译'],
        test: '常让你讲一个自己结过的案件；给一组账户资料和流水限时判断是否上报并写叙述，或给几条名单命中和一条持股链现场判断；问报告时限、保密要求、冻结与拒绝、50% 规则、链上间接暴露和旅行规则例外；资深岗加 SQL、复核他人报告、新制裁回查方案和误报调优。',
        can: ['按固定顺序分诊告警和名单命中，用辅助字段判断真假，写出可复核的关闭或升级理由', '区分钱骡形态和受害者形态，给出不同的处置', '写出完整的 SAR 叙述和措辞中性的 RFI', '按 50% 规则做股权穿透，设计新制裁公告后的回查方案和链上暴露处置矩阵', '用 SQL 找出共用提币地址或设备的账户群，并说出误报来源'],
        entry: { proof: '两份虚构案例的 SAR 叙述样稿、三条主动调查 SQL，加三道股权穿透练习和一张处置矩阵', first: '读 <a href="#m12-2">M12.2</a>、<a href="#m12-8">M12.8</a> 和 <a href="#m12-6">M12.6</a>，照 OFAC FAQ 401 的例子算一遍，再按本篇两道实操题各限时做一遍' },
        mods: ['m12', 'm14'], proj: ['m12-2', 'm12-8', 'm12-6', 'm12-4', 'm12-3'],
        src: [['OKX · Compliance Analyst, AML Investigations（新加坡）', 'https://job-boards.greenhouse.io/okx/jobs/8200484003', '2026-11'], ['Robinhood · AML Investigator', 'https://boards.greenhouse.io/robinhood/jobs/8259642', '2026-11'], ['Bybit · Senior AML Specialist, Investigations（吉隆坡）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4976023101', '2026-09'], ['Coinbase · Compliance Investigations Associate', 'https://www.coinbase.com/careers/positions/8386659?gh_jid=8386659', '2026-11'], ['Crypto.com · Financial Crimes Analyst (Global)', 'https://jobs.lever.co/crypto/fed3b986-bdb4-4c91-af88-472de83ca384', '2026-12'], ['Robinhood · Sanctions Crypto Investigator', 'https://boards.greenhouse.io/robinhood/jobs/8162450', '2026-10'], ['Binance · Sanctions Operations Analyst (1 year contract)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5027208101', '2026-11'], ['Bybit · [EU] AML Specialist, Name Screening &amp; Travel Rule（已关闭，网页存档）', 'https://web.archive.org/web/20261210163751/https://job-boards.eu.greenhouse.io/bybit/jobs/4988006101', '2026-09'], ['OKX（新加坡）· Senior Compliance Analyst, Special Investigations', 'https://job-boards.greenhouse.io/okx/jobs/8223060003', '2026-12'], ['Binance · Special Investigations Specialist', 'https://job-boards.eu.greenhouse.io/binance/jobs/5074443101', '2026-12'], ['Blockchain.com · Travel Rule Compliance Associate', 'https://job-boards.greenhouse.io/blockchain/jobs/8392680', '2026-11'], ['Binance · Sanctions Investigator (1 year contractor)（已下线）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5012269101', '2026-10']] },
      { id: 'm25-10', n: '区块链威胁情报分析师', grp: '调查与情报', ind: ['data', 'security'], en: 'Threat Intelligence Analyst (Crypto)', tr: 'data', freq: '少',
        what: '长期盯一类犯罪主体（朝鲜相关黑客、华语洗钱网络、恐怖融资、跨国犯罪集团），产出主体画像、地址簇数据和给客户与执法的情报简报。',
        req: ['扎实的链上追踪：聚类、跨链、混币，能区分名单原文地址和分析推断', 'OSINT 和一手材料研读：法院文书、公司注册、社交平台和群聊，并能评估来源可靠性', '情报写作：关键判断先行，可能性和置信度分开写，列出收集缺口', '一门领域专长：地区、语言（如中文、俄语）或犯罪类型；资深岗多要 5 年以上'],
        plus: ['政府情报、执法或智库背景', 'SQL、Python，能做地址簇扩展和准确率评估', '能搭 AI 辅助的收集流程并证明它的准确率', '对外演讲和媒体沟通经验'],
        test: '常让你讲一条自己跟过的长线并追问证据强度，测试外语材料的提取和评估，再交一份限时情报简报并在面板上答辩。',
        can: ['写出可能性与置信度分开、事实可复核的一页情报简报', '把链下一手材料和链上地址关联起来，并按强、中、弱分级', '设计带来源、版本和撤回机制的被盗事件与主体数据集'],
        entry: { proof: '一份公开主体档案和一篇公开事件的情报简报，事实与评估分开', first: '按 <a href="#m12-5">M12.5</a> 复盘一起公开事件，再用本篇实操题的格式写一页简报' },
        mods: ['m12', 'm07'], proj: ['m12-5', 'm12-4', 'm06-12'],
        src: [['Chainalysis · Senior Intelligence Analyst, DPRK &amp; China Focus', 'https://jobs.ashbyhq.com/chainalysis-careers/94f79db2-a49a-46ec-978e-5d453841087f', '2026-10'], ['Chainalysis · Senior Intelligence Analyst - Russia &amp; Eurasia Regional Focus', 'https://jobs.ashbyhq.com/chainalysis-careers/c8d62394-dfb4-40ac-9cf7-7224f32fcf76', '2026-10'], ['TRM Labs · Threat Intelligence Analyst, Money Laundering Networks', 'https://jobs.ashbyhq.com/trm-labs/7d323d8a-c53e-449c-ad0d-b727854e84ac', '2026-12'], ['TRM Labs · Blockchain Intelligence Analyst, Transnational Crime Organizations', 'https://jobs.ashbyhq.com/trm-labs/45d1bb73-86bf-4018-9f55-fd6752f47625', '2026-11'], ['TRM Labs · Senior / Staff Threat Intelligence Analyst, Hacks', 'https://jobs.ashbyhq.com/trm-labs/db211fc3-b7d2-4834-a696-99b03baf9ad1', '2026-09'], ['Elliptic · Senior Crypto Threat Analyst - Terrorism', 'https://jobs.ashbyhq.com/elliptic/48135887-a4ed-4a12-912d-1c735418fd13', '2026-10']] },
      { id: 'm25-11', n: '研究分析师（行业研究员）', grp: '研究与投资', ind: ['data', 'defi'], en: 'Research Analyst', tr: 'data', freq: '中',
        what: '给交易所研究部、数据公司和银行研究部写研报和项目尽调，产出带出处的报告、图表、风险评估和对外数据口径。',
        req: ['DeFi 机制与代币经济：供应、解锁、价值捕获', '会用 Dune、DefiLlama、Token Terminal、Nansen 取数，能说清各平台口径', '基础 SQL 或 Python', '写作能力强，能写长文研报和一页备忘录；海外与香港岗位要求英文'],
        plus: ['宏观或传统金融研究背景（卖方研究、投行、咨询）', '能读合约权限：代理、时间锁、多签', '有被媒体引用或公开发布的研究'],
        test: '常见流程是初筛、研究面（讲自己的研究、指标口径、协议机制），再加 3–7 天的带回家研究作业和讲解追问，最后是负责人面，会问持仓披露。',
        can: ['把一个指标追到原始数据，解释两个平台为什么对不上', '核实锁仓、升级权限、时间锁和多签门限', '按固定框架写出一页可复查的尽调备忘录'],
        entry: { proof: '2–3 篇公开的协议研究：每个数字带日期和出处，有链上核对记录和红旗清单', first: '按 <a href="#m05-8">M05.8</a> 写一篇尽调备忘录，并用 <a href="#m12-4">M12.4</a> 的方法把一个核心数字回链上核对' },
        mods: ['m05', 'm12'], proj: ['m05-8', 'm05-6', 'm12-4'],
        src: [['Binance · Project Research & Due Diligence', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002761101', '2026-10'], ['Binance · Macro Research Analyst', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002503101', '2026-10'], ['RWA.xyz · Senior Research Analyst', 'https://cryptocurrencyjobs.co/other/rwa-xyz-senior-research-analyst/', '2026-08'], ['J.P. Morgan · Global Research - Crypto Analyst - Vice President', 'https://jobs.technyc.org/companies/j-p-morgan-3/jobs/77530861-global-research-crypto-analyst-vice-president', '2026-05'], ['Chainalysis · Digital Asset Research Analyst', 'https://jobs.techstars.com/companies/chainalysis/jobs/62252763-digital-assets-researcher-analyst', '2025-12'], ['Galaxy · 2027 Research Intern', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6250004004', '2026-11'], ['o1.exchange · Web3 分析师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1237', '2026-08']] },
      { id: 'm25-12', n: '投资经理 / 投资分析师（一级市场）', grp: '研究与投资', ind: ['defi', 'data'], en: 'Investment Associate (Venture)', tr: 'data', freq: '中',
        what: '给加密基金或交易所投资部找项目、做尽调、写投委会备忘录和回报模型，投后跟踪组合项目。',
        req: ['理解代币经济：分配、解锁、价值捕获', '懂一级条款：SAFE、SAFT、代币认股权证、锁仓', '财务建模：股权表、稀释、多档情景回报；部分基金要 DCF、LBO、清算瀑布', '尽调能力：链上数据核实、合约权限、参考电话；海外与香港岗位要求英文'],
        plus: ['投行、咨询、VC 或创业背景', '已有行业人脉和稳定的项目来源', '会用 Dune、Nansen 核实项目数据'],
        test: '常见流程是初筛、投资团队面（讲一个会投和一个放弃的项目、条款和代币分配表），再加案例或建模作业和投委会式陈述，最后是合伙人面。',
        can: ['现场算 SAFE 转股、后续稀释和代币份额', '用倒推法和多档情景判断一轮估值', '写出有放弃条件的投资备忘录，并列出条款核对清单'],
        entry: { proof: '一张赛道地图和两份投资备忘录（一份推进、一份放弃），附股权表和情景模型', first: '按 <a href="#m05-8">M05.8</a> 拆一个早期项目，并用 <a href="#m05-6">M05.6</a> 的方法读它的代币分配表' },
        mods: ['m05', 'm16'], proj: ['m05-8', 'm05-6', 'm05-10'],
        src: [['Gate Ventures · Senior Associate', 'https://jobs.lever.co/gate/76f72a07-c5d4-404e-af59-15b66a05297c', '2026-01'], ['Galaxy · Associate, Venture Investor', 'https://web3.career/associate-venture-investor-galaxy/151041', '2026-06'], ['Pantera Capital · Junior Partner, Venture Strategies', 'https://jobs.theblockchainassociation.org/companies/pantera-capital-2/jobs/88811812-junior-partner-venture-strategies', '2026-08'], ['Crypto.com · (Senior) Investment Associate (AI Automation & Digital Assets)', 'https://jobs.lever.co/crypto/0293d15f-836c-4489-8def-f0946c19ba0d', '2026-11'], ['hermeneutic · Strategic Investments Researcher', 'https://apply.workable.com/j/25E2665E07', '2026-11'], ['Olantra · Research Analyst（研究分析师，早期项目投研）（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1289', '2026-09']] },
      { id: 'm25-13', n: '二级代币投研（流动性代币投资分析师）', grp: '研究与投资', ind: ['trading', 'defi'], en: 'Investment Analyst, Liquid Tokens', tr: 'data', freq: '少',
        what: '给流动性代币基金、做市商和自营交易公司研究已上市代币，产出投资论点、估值与解锁分析和持仓跟踪材料。',
        req: ['代币经济与估值：供应、解锁、P/F、P/S、激励后 earnings', '市场结构：资金费率、未平仓量、基差、流动性和盘口深度', '会用 Dune、Arkham、Nansen 跟踪链上资金流；基础 SQL 或 Python', '财务建模和写作；海外岗位要求英文'],
        plus: ['投行、PE、对冲基金、卖方研究或交易经验', '在交易所、做市商、项目方有人脉', '期权和对冲基础，能讨论锁仓折价'],
        test: '常见流程是初筛、技术与研究面（现场算估值和解锁压力、看多看空论点），再加研究作业和投资会式讲解，最后是合伙人和合规面。',
        can: ['把解锁表算成月度供应曲线并量化解锁压力', '做同赛道估值对比，讨论锁仓折价是否足够', '写出带认错条件、流动性约束和退出计划的论点'],
        entry: { proof: '一张解锁压力看板和两份带认错条件的论点样稿，附 6 个月后的复盘', first: '按 <a href="#m05-6">M05.6</a> 把一个真实代币的解锁表算成月度供应曲线，再用 <a href="#m11-8">M11.8</a> 的方法记录它的资金费率' },
        mods: ['m05', 'm11', 'm12'], proj: ['m05-6', 'm11-8', 'm12-4'],
        src: [['Pantera Capital · Investment Analyst, Liquid Strategies', 'https://jobs.theblockchainassociation.org/companies/pantera-capital-2/jobs/87964074-investment-analyst-liquid-strategies', '2026-07'], ['Wintermute · Investment Associate (with focus on Liquid Strategies)', 'https://builtin.com/job/investment-associate-focus-liquid-strategies/7069247', '2026-04'], ['Digital Currency Group · Investor, Liquid Tokens', 'https://jobs.dcg.co/companies/digital-currency-group/jobs/70650679-investor-liquid-tokens', '2026-03'], ['hermeneutic · On-Chain Researcher - Alpha Generation & Market Structure', 'https://apply.workable.com/j/5BE8F57D1E', '2026-03']] },
    ] },
  { id: 'agent', name: 'AI Agent', mod: 'm26', learn: ['m13'], tracks: ['agent'], who: '交易所和钱包的 AI 产品团队，链上 Agent 框架与基础设施公司',
    what: '交易所、钱包和 AI × Crypto 协议都在招 AI 岗：Agent 应用、Agent 平台、内部 AI 提效、LLM 算法，以及去中心化训练与推理协议。和普通 AI 岗相比，多了钱包权限、交易模拟、人工审批，以及防止提示词注入造成资金损失。',
    roles: [
      { id: 'm26-1', n: 'AI Agent 应用工程师（交易与客服 Agent）', grp: 'AI Agent', ind: ['ai', 'cex', 'wallet'], en: 'AI Agent Engineer', tr: 'agent', freq: '多',
        what: '给面向用户的 Agent 写后端：交易助手、行情问答、客服机器人、Agent 付款。产出能上线的对话与执行链路，和一套效果指标。',
        req: ['3 年以上后端经验（交易所多要 Go 或 Java，也常见 Python），1 年以上生产级 LLM 应用经验：工具调用、RAG、结构化输出、多轮对话', '可靠性：超时、重试、幂等、状态机恢复；日志、链路追踪、审计', '评测：回归评测集、LLM 评审、效果指标（解决率、转人工率、幻觉率）', '会和产品、合规一起把“哪些能答、哪些要确认”写成规则'],
        plus: ['钱包与链上交易经验：签名、nonce、ERC-4337 与会话密钥', 'MCP、Agent 框架（LangGraph 等）；做过流式输出（SSE）和多模型降级', '链上支付（x402）、权限控制与人工审批流程'],
        test: '先深挖你上线过的 LLM 功能和效果数据，再考现场编码（工具循环、原子扣减）、交易或付款 Agent 的系统设计；必问下单超时、重复执行和最坏损失。',
        can: ['把链上和交易能力做成最小权限的意图工具，金额、地址不交给模型决定', '用确定性策略引擎、模拟和链上限额拦截危险交易，并算出最坏损失', '处理下单超时和重复执行：幂等键、状态机、对账', '用评测集和影子模式证明 Agent 可以上线，并按意图拆分指标排查效果下降'],
        entry: { proof: '一个能安全读写链的 Agent：有权限上限、交易模拟、人工审批和评测报告', first: '做 <a href="#m15-6">M15.6 策略交易 Agent</a>，补上原子日限额和广播超时的故障注入测试，把评测结果写进 README' },
        mods: ['m13', 'm08'], proj: ['m13-9', 'm15-6', 'm13-3', 'm13-6'],
        src: [['Binance · AI Agent Engineer', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002667101', '2026-10'], ['Coinbase · Staff Software Engineer - Backend (Consumer - Agentic Trading)', 'https://www.coinbase.com/careers/positions/8359515?gh_jid=8359515', '2026-11'], ['Bybit · Product AI Application Backend Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4987106101', '2026-10'], ['MoonPay · Software Engineer, Agents', 'https://jobs.lever.co/moonpay/6e864b20-6e5b-4918-b0b5-a7ec5a3e65ca', '2026-09'], ['OKX · Principal AI Engineer, Chatbot Development', 'https://job-boards.greenhouse.io/okx/jobs/7648781003', '2026-03'], ['Minara · AI-agent 开发（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1072', '2026-03'], ['未具名头部交易所 · Agent 创新应用算法工程师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1203', '2026-06']] },
      { id: 'm26-2', n: 'Agent 平台 / AI 提效工程师', grp: 'AI Agent', ind: ['ai', 'cex', 'wallet'], en: 'AI Platform Engineer / AI Engineer (Internal Tools)', tr: 'agent', freq: '中',
        what: '给公司内部搭 AI 底座和工具：平台方向给业务团队做 Agent 运行时、MCP 工具接入、记忆、评测发布和成本权限治理；提效方向给员工做编码 Agent、代码评审与测试生成、内部知识问答。产出别的团队天天在用的平台和工具，以及一份采用数据。',
        req: ['扎实的后端或平台经验（Python、Go、TypeScript 之一）：消息队列、缓存、数据库、K8s，能设计多租户服务；平台方向多要 5 年以上', '吃透一个 Agent 框架的内部机制（LangGraph、OpenAI Agents SDK、Eino 等）：循环、工具、状态、上下文管理', '持久化执行与可靠性：状态机、重试分类、超时、幂等、链路追踪', '把 LLM API、工具调用和 RAG 接进内部系统，熟悉 CI/CD、代码仓库和研发流程，交付过有人在用的平台或自动化工具', '评测与度量：评测集、LLM 评审校准、CI 门禁、灰度与回滚；基线、对照、采纳率、人工改回比例', '自己重度使用编码 Agent，知道它擅长什么、常在哪里出错'],
        plus: ['MCP 服务端与客户端开发，工具注册、权限和版本管理', '长期记忆、RAG 或 GraphRAG 的工程化；内部知识库问答的权限过滤和增量索引', '模型网关、按调用方的成本计量与限流', '做过代码评审、测试生成或修 CI 的 Agent', '沙箱隔离、多租户会话、权限与审计', '做过 SDK 或开放给其他团队的平台并推动过迁移，或在几百人规模推广过内部工具'],
        test: '系统设计占比高：平台方向考 Agent 运行时、工具注册与授权、长期记忆、评测门禁和模型切换，提效方向考编码 Agent 接 CI 的边界、内部问答的权限过滤、内部 Agent 的权限与沙箱；编码轮常要求写带预算和停止条件的 Agent 循环，有时允许或要求使用 AI 工具；提效方向的用人经理轮重点问“你怎么证明提效”。',
        can: ['实现带四道停止条件、可持久化恢复、能暂停等审批的 Agent 运行时', '设计工具注册、授权、调用、审计的完整流程，按任务下发工具子集，并给能读内部数据的 Agent 设计权限表、审批和沙箱', '设计长期记忆和内部知识问答：分层、写入规则、按用户权限过滤、隔离和回滚', '给编码 Agent 定能改什么、不能改什么，并写出改动守卫', '用按团队拆分的评测、“每个成功任务的成本”和基线对照评估换模型与工具效果，并说出每个指标的漏洞'],
        entry: { proof: '一个最小 Agent 运行时 + MCP 工具注册表 + 接进 CI 的评测门禁，或一个在真实仓库上跑过的评审 / 修 CI 的 Agent，附采纳率、误报样例和改动守卫', first: '照 <a href="#m13-1">M13.1</a> 和 <a href="#m13-2">M13.2</a> 写出运行时和只读 MCP 服务端，再加持久化状态机和评测门禁；或用同样的循环写一个评审 Agent 在自己的仓库上跑两周，按 <a href="#m13-5">M13.5</a> 给它画权限表；把设计文档和采纳率数据写进 README' },
        mods: ['m13', 'm04'], proj: ['m13-1', 'm13-2', 'm13-7', 'm13-5', 'm13-10'],
        src: [['Bybit · Senior Agent Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5045227101', '2026-11'], ['Bybit · AI Agent Architect', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5035675101', '2026-11'], ['OKX · Principal Engineer, Agent Infrastructure &amp; Memory Architecture', 'https://job-boards.greenhouse.io/okx/jobs/7648794003', '2026-03'], ['OKX · Senior Staff Engineer, AI Platform', 'https://job-boards.greenhouse.io/okx/jobs/7678331003', '2026-03'], ['Ripple · Staff Software Engineer, AI Platform', 'https://ripple.com/careers/all-jobs/job/8129139?gh_jid=8129139', '2026-08'], ['Coinbase · Staff Software Engineer, Core AI Infrastructure', 'https://www.coinbase.com/careers/positions/7991691?gh_jid=7991691', '2026-06'], ['Coinbase · Staff Software Engineer, AI Developer Productivity', 'https://www.coinbase.com/careers/positions/8366842?gh_jid=8366842', '2026-11'], ['Binance · AI Engineer（internal tool）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5041060101', '2026-11'], ['Phantom · AI Engineer', 'https://jobs.ashbyhq.com/phantom/f4fcc35e-bdc0-498b-a5f0-ac553d146531', '2026-10'], ['OKX · Senior/Staff Engineer, AI Agent Development', 'https://job-boards.greenhouse.io/okx/jobs/7699598003', '2026-04'], ['未具名 Web3 数据平台 · AI 自动化实习生（AI Agent 工作流方向）（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1293', '2026-09'], ['未具名 AI Agent + DEX 公司 · AI 效率工程师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1156', '2026-05'], ['Polygon Labs · AI Platform Engineer', 'https://jobs.ashbyhq.com/polygon-labs/ec7277f7-4757-4863-967c-eecaee0d0740', '2026-11'], ['Bybit · AI Engineering Productivity Engineer（已下线）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948730101', '2026-08']] },
      { id: 'm26-3', n: 'LLM 算法工程师（机器学习工程师）', grp: 'AI Agent', ind: ['ai', 'cex'], en: 'Machine Learning Engineer (LLM)', tr: 'agent', freq: '中',
        what: '对模型这一侧的效果负责：检索与排序、提示与微调、推理部署、评测指标。产出更准的检索、更低的幻觉率和能复现的实验结论。',
        req: ['NLP 或检索基础，PyTorch；理解 Transformer、注意力和常见微调方法（SFT、LoRA、DPO）', 'RAG 全链路：切块、嵌入、混合检索、重排，能用标注集量召回率和最终准确率', '评测：标注规范、LLM 评审校准、一致率（Cohen kappa）、幻觉率', 'Python 数据处理和实验管理；中英文沟通（Binance 写明要求）'],
        plus: ['vLLM、SGLang 多卡部署，量化与推理优化', 'GraphRAG、多模态检索', '受监管场景（合规、客服）的可审计性和漂移监控', '硕士及以上学历或发表过相关论文（Binance 写明硕士优先）'],
        test: '项目深挖看实验是否扎实（基线、标注集、指标）；机器学习基础问检索指标、微调方法和 KV Cache；案例题设计 RAG 或评测体系，受监管场景追问可审计性。',
        can: ['用标注集选嵌入、切块和重排方案，并给 RAG 错误做归因', '判断什么时候微调、什么时候改检索和提示，说清 SFT 与 DPO 的数据', '算出 KV Cache 显存占用，评估量化前后的效果和性能', '校准 LLM 评审：算 kappa、查偏差，设计可审计的幻觉评测'],
        entry: { proof: '一份检索实验表 + 一份 LLM 评审校准报告，附一次小模型微调记录', first: '照 <a href="#m13-3">M13.3</a> 搭一个代币资料问答，建 300 条标注集，按 <a href="#m13-7">M13.7</a> 的指标做检索实验和评审校准' },
        mods: ['m13', 'm12'], proj: ['m13-3', 'm13-7', 'm13-1'],
        src: [['Binance · LLM Applied Data Scientist (RAG/ NLP)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002635101', '2026-10'], ['Binance · LLM Data Scientist/Algorithm Engineer (Top Talent Program)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5009522101', '2026-10'], ['Coinbase · Staff Machine Learning Engineer, Compliance Automation (Platform)', 'https://www.coinbase.com/careers/positions/8333165?gh_jid=8333165', '2026-10'], ['Coinbase · Senior Machine Learning Engineer, CX', 'https://www.coinbase.com/careers/positions/8292793?gh_jid=8292793', '2026-10'], ['Coinbase · Machine Learning Engineer, CX Intelligence', 'https://www.coinbase.com/careers/positions/8031260?gh_jid=8031260', '2026-07']] },
      { id: 'm26-4', n: 'AI × Crypto 协议工程师（去中心化训练与推理）', grp: 'AI Agent', ind: ['ai', 'chain'], en: 'Research Engineer (Decentralized AI)', tr: 'agent', freq: '少',
        what: '在无许可网络里训练和运行模型：算力来自陌生人的 GPU，协议按贡献发奖励。产出能在公网上跑的训练和推理系统，以及证明“节点真的干了活”的验证机制。',
        req: ['分布式训练或推理的工程能力：PyTorch Distributed、DeepSpeed、Ray、vLLM、NCCL 之一', '理解数据、张量、流水线并行和各自的通信量', '统计与实验能力：设计有明确误报率和漏报率的验证方法，实验可复现', '能读论文，能把研究想法写成能运行的系统'],
        plus: ['发表过分布式训练、推理或安全相关的论文，或有被采用的开源成果（Pluralis 列为强信号）', '激励机制、威胁模型或密码学（TEE、ZK）背景', '写过子网的验证者或矿工代码，或写过结算合约（0G 岗位要求必要时写合约）'],
        test: '以论文或项目深挖为主，再考分布式系统和推理验证；常见设计题是“怎么证明节点用了指定模型”，追问误报率、作弊成本和抽查比例。',
        can: ['估算公网环境下数据并行和流水线并行的通信与延迟瓶颈', '列出恶意节点的威胁模型，并对比 TEE、ZK、抽样重算、乐观挑战', '用 p × d × S > G 设计抽查比例和惩罚，并控制诚实节点的误罚', '说明跨硬件浮点不确定性对验证的影响，并按硬件标定阈值'],
        entry: { proof: '一份可复现的实验报告：FP16 与量化模型输出的可区分性，或公网流水线推理的延迟分解', first: '读 <a href="#m13-8">M13.8 AI × Crypto 全景</a>，在两台机器上跑通流水线推理并公开实验记录' },
        mods: ['m13', 'm16'], proj: ['m13-8', 'm13-6'],
        src: [['Pluralis Research · Research Engineer - Decentralized Training and Inference Verification', 'https://jobs.ashbyhq.com/pluralis-research/fb000d3c-9464-4230-9876-0910f20e5109', '2026-08'], ['Pluralis Research · Research Engineer - Geo-Distributed Inference', 'https://jobs.ashbyhq.com/pluralis-research/1db0fad2-c4a4-491d-9065-03bcb40f65d0', '2026-08'], ['Bittensor（Opentensor）· Research Engineer - Distributed Training', 'https://jobs.dcg.co/companies/bittensor/jobs/83260623-research-engineer-distributed-training', '2026-06'], ['0G Labs · AI Platform Engineer', 'https://jobs.ashbyhq.com/0g/f215ac30-02c2-4145-a7aa-17ed3f87ce1b', '2026-09']] },
    ] }
];
const JOB_SOURCES = [['深潮 TechFlow：2025 Web3 招聘年终回顾', 'https://techflowpost.substack.com/p/web3-2025'], ['CoinGecko：2026 上半年加密招聘趋势', 'https://www.coingecko.com/learn/crypto-hiring-trends-h1-2026'], ['web3.career', 'https://web3.career/']];
/* nav group headings for split role articles: the first role of each grp in a module opens the group */
for (const d of JOB_DOMAINS) d.roles.forEach((r, i) => { if (r.grp && (!i || d.roles[i - 1].grp !== r.grp)) PART[r.id] = r.grp; });
const roleOf = n => { for (const d of JOB_DOMAINS) for (const r of d.roles) if (r.n === n) return Object.assign({ dom: d }, r); return null; };
function trackHas(t, c) {
  if (!c.mod) return false;
  if (c.track) return c.track === 'all' || [].concat(c.track).includes(t.id);
  if (isAux(c) || c.id === c.mod) return H.ch.some(x => x.mod === c.mod && x.sub > 0 && !isAux(x) && trackHas(t, x));
  const [pre, num] = c.id.split('-'), n = +num;
  return t.must.some(r => {
    const [m, part] = r.split('-');
    if (m !== pre) return false;
    if (part === '*') return true;
    if (part.includes('..')) { const [a, b] = part.split('..').map(Number); return n >= a && n <= b; }
    return n === +part;
  });
}
const TRACK = (() => { try { return localStorage.getItem('w3hb-track') || ''; } catch (e) { return ''; } })();
let curTrack = TRACKS.find(t => t.id === TRACK) || null;
function setTrack(id) {
  curTrack = TRACKS.find(t => t.id === id) || null;
  try { localStorage.setItem('w3hb-track', curTrack ? curTrack.id : ''); } catch (e) {}
  applyTrack();
}
function applyTrack() {
  const sel = $('#trackSel'); if (sel) sel.value = curTrack ? curTrack.id : '';
  $$('.navlink').forEach(a => { const c = H.byId[a.dataset.id]; a.classList.toggle('opt', !!(curTrack && c && c.mod && !trackHas(curTrack, c))); });
  $$('details.mod').forEach(d => { const m = H.byId[d.dataset.mod]; d.classList.toggle('opt', !!(curTrack && m && !trackHas(curTrack, m))); });
  const note = $('#trackNote');
  if (note) {
    if (!curTrack) { note.textContent = ''; return; }
    const list = H.ch.filter(c => isReading(c) && trackHas(curTrack, c));
    note.textContent = `必修 ${list.length} 篇；灰色为选修。`;
  }
}
/* portfolio thread: which track works this article builds a part of (current track only, if one is chosen) */
function workHint(c) {
  const hits = [];
  for (const t of (curTrack ? [curTrack] : TRACKS)) for (const w of t.works || []) {
    const p = w.parts.find(x => x[0] === c.id);
    if (p || w.final === c.id) hits.push({ t, w, what: p ? p[1] : '完成整个作品' });
  }
  if (!hits.length) return '';
  const seen = new Set(), rows = hits.filter(h => !seen.has(h.w.n + h.what) && seen.add(h.w.n + h.what));
  return `<div class="call info workhint"><span class="tag">作品线索</span><p>读完本篇，可以产出这些作品的一部分：</p><ul>${rows.map(h => `<li><strong>${h.w.n}</strong>：${h.what}${h.w.final === c.id ? '' : `（完整作品见 <a href="#${h.w.final}">${H.byId[h.w.final].code}</a>）`}<span class="muted small"> · ${h.t.name}路线</span></li>`).join('')}</ul><p class="small muted">每条路线要交的全部作品，见 <a href="#m00-7">M00.7</a> 第 4 节。</p></div>`;
}
function tagsHtml(c) {
  if (!c.mod || !c.sub) return '';
  const lv = levelOf(c), musts = isAux(c) || c.track === 'all' ? [] : TRACKS.filter(t => trackHas(t, c)).map(t => t.name);
  return `<div class="tags">${reqHtml(c)}<span class="lvl lvl-${lv}">${lv}</span>${musts.length ? `<span>方向路线必读：${musts.join(' · ')}</span>` : ''}</div>`;
}
/* required / optional badge: only the foundation part has optional articles; domain modules are picked by interest */
function reqOf(c) { if (!c.mod || !c.sub || isAux(c)) return ''; if (c.kind === 'interview' || isCareerModule(c.modNo)) return 'job'; if (coursePosition(c.modNo) >= 15) return 'practice'; return !isFoundation(c) ? 'domain' : OPTIONAL[c.id] ? 'opt' : 'req'; }
function reqHtml(c) {
  const r = reqOf(c);
  if (r === 'req') return '<span class="req req-must" title="公共基础：所有方向都要学">必修</span>';
  if (r === 'opt') return `<span class="req req-opt" title="按需学习">选修 · 适用：${OPTIONAL[c.id]}</span>`;
  if (r === 'domain') return '<span class="req req-dom" title="应用领域：按你的方向选择">应用领域</span>';
  if (r === 'practice') return '<span class="req req-dom" title="工程实践：跑通应用 Demo，再做综合毕业项目">工程实践</span>';
  if (r === 'job') return '<span class="req req-dom" title="求职面试：按方向选题">求职面试</span>';
  return '';
}
/* reading-order graph of one module, from each article's prerequisite links */
function preIds(c) {
  if (c.pre) return c.pre;
  const m = pageHtml(c).match(/前置章节[\s\S]*?<\/div>/);
  return m ? [...m[0].matchAll(/href="#(m\d\d(?:-\d+)?)"/g)].map(x => x[1]) : [];
}
function depGraph(c) {
  const subs = H.ch.filter(x => x.mod === c.mod && x.sub > 0 && !isAux(x));
  if (subs.length < 2 || subs.some(x => x.kind === 'interview')) return '';
  const nid = x => 'N' + x.id.replace('-', '_');
  const label = x => `${x.code}<br/>${(x.nav || x.title).replace(/["<>]/g, '')}`;
  let src = 'flowchart TB\n  OV["' + c.code + ' 模块总览"]\n';
  subs.forEach(x => { src += `  ${nid(x)}["${label(x)}"]\n`; });
  subs.forEach(x => {
    const pre = preIds(x).filter(p => H.byId[p] && H.byId[p].mod === c.mod && H.byId[p].sub > 0);
    if (!pre.length) src += `  OV --> ${nid(x)}\n`;
    pre.forEach(p => { src += `  ${nid(H.byId[p])} --> ${nid(x)}\n`; });
  });
  subs.filter(x => levelOf(x) === '实战').forEach(x => { src += `  class ${nid(x)} key\n`; });
  subs.filter(x => levelOf(x) === '入门').forEach(x => { src += `  class ${nid(x)} ok\n`; });
  return mm('本模块阅读顺序：箭头表示“先读 A 再读 B”', src, [
    ['flow', '从“模块总览”出发，沿箭头读。没有箭头相连的两篇可以按任意顺序读。'],
    ['key', '绿色是入门篇，青色是实战篇；其余是进阶篇。'],
    ['limit', '图中只画本模块内的前置关系；跨模块的前置写在每篇开头的“前置章节”里。']
  ]);
}
function buildNav() {
  const link = (c, label, code) => `<a class="navlink" href="#${c.id}" data-id="${c.id}"${c.mod && c.sub ? ` title="${reqOf(c) === 'opt' ? '选修 · 适用：' + OPTIONAL[c.id] + ' · ' : reqOf(c) === 'req' ? '必修 · ' : ''}${levelOf(c)}"` : ''}><span class="code">${code || c.code}</span><span>${label || c.nav || c.title}</span>${reqOf(c) === 'opt' ? '<span class="optmk">选</span>' : ''}</a>`;
  const mods = H.ch.filter(c => c.mod && c.sub === 0);
  $('#navGroups').innerHTML =
    `<div class="group trackbox"><h4>我的方向</h4><select id="trackSel" class="search" aria-label="选择学习方向"><option value="">全部内容</option>${TRACKS.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select><div class="small muted" id="trackNote" style="padding:2px 8px"></div></div>` +
    `<div class="group"><h4>起步</h4>${H.ch.filter(c => c.group === 'start').map(c => link(c)).join('')}<div class="small muted" id="progAll" style="padding:2px 8px"></div></div>` +
    BOOK_PARTS.map(bp => `<div class="group"><h4>${bp.name}</h4>${mods.filter(m => coursePosition(m.modNo) >= bp.from && coursePosition(m.modNo) <= bp.to).map(m => `<details class="mod" data-mod="${m.mod}"><summary><span class="code">${m.code}</span><span class="mt">${m.nav || m.title}</span><span class="prog" data-prog="${m.mod}"></span></summary>${H.ch.filter(c => c.mod === m.mod).map(c => c.sub === 0 ? link(c, '模块总览', '总览') : (PART[c.id] ? `<div class="navpart">${PART[c.id]}</div>` : '') + link(c) + projectPaths.filter(p=>p.design===c.id).map(p=>`<a class="navlink" href="#${p.demo}"><span class="code">↳</span><span>运行 Demo · ${p.name}</span></a>`).join('')).join('')}</details>`).join('')}</div>`).join('') +
    `<div class="group"><h4>工具</h4>${H.ch.filter(c => c.group === 'tools').map(c => link(c)).join('')}</div>`;
  updateProgress();
  $('#trackSel').addEventListener('change', e => setTrack(e.target.value));
  applyTrack();
}
function blockHash(c) { return '0x' + sha256(c.id + '|' + c.title).slice(0, 16); }
function blockHead(c) {
  const order = H.ch.filter(x => x.group !== 'tools');
  const i = order.indexOf(c);
  const prev = i > 0 ? blockHash(order[i - 1]) : '0x' + '0'.repeat(16);
  const where = c.mod ? (isAux(c) ? `模块 ${c.code}` : c.sub ? `模块 ${c.mod.toUpperCase()} · ${c.code}` : `模块 ${c.code} · 总览`) : c.code;
  return `<div class="blockhead" aria-label="章节区块信息"><div class="h">#${String(i).padStart(2, '0')}</div><div class="row">hash <b>${blockHash(c)}</b></div><div class="row">prev ${prev} · ${where}</div></div>`;
}
function pager(c) {
  const order = H.ch;
  const i = order.indexOf(c);
  const p = order[i - 1], n = order[i + 1];
  const done = c.mod && c.kind !== 'summary' ? `<div class="donebar"><button type="button" class="btn ${DONE.has(c.id) ? '' : 'primary'}" data-markdone="${c.id}">${DONE.has(c.id) ? '✓ 已学完（点击取消）' : '标记本篇为已学完'}</button><span class="muted small">进度只保存在你的浏览器里。</span></div>` : '';
  return done + `<nav class="pager" aria-label="翻页">${p ? `<a href="#${p.id}"><span class="k">← ${p.code}</span><span class="t">${p.title}</span></a>` : ''}${n ? `<a class="next" href="#${n.id}"><span class="k">${n.code} →</span><span class="t">${n.title}</span></a>` : ''}</nav>`;
}
function subGrid(c) {
  const subs = H.ch.filter(x => x.mod === c.mod && x.sub > 0);
  if (!subs.length) return '';
  return `<div class="subs"><div class="k">本模块共 ${subs.length} 篇子文章 · 建议先读完总览，再按顺序深入</div><div class="cards">${subs.map(x => (PART[x.id] ? `<div class="cardpart">${PART[x.id]}</div>` : '') + `<a class="card" href="#${x.id}"><span class="from">${x.code} · ${reqOf(x) === 'req' ? '必修 · ' : reqOf(x) === 'opt' ? '选修 · ' : ''}${levelOf(x)}${DONE.has(x.id) ? ' · ✓ 已学完' : ''}</span>${reqOf(x) === 'opt' ? `<span class="d">适用：${OPTIONAL[x.id]}</span>` : ''}<span class="t">${x.nav || x.title}</span>${x.desc ? `<span class="d">${x.desc}</span>` : ''}</a>`).join('')}</div></div>`;
}
function mountLab(slot, id) {
  const L = H.labs[id];
  if (!L) return;
  const chap = H.byId[L.ch];
  slot.outerHTML = `<section class="lab" id="slot-${id}" aria-label="${esc(L.title)}"><div class="lab-head"><span class="lk">LAB · ${chap ? chap.code : ''}</span><span class="lt">${L.title}</span>${location.hash.slice(1) === 'lab-' + id ? '' : `<a class="open" href="#lab-${id}">单独打开 ↗</a>`}<span class="ld">${L.desc}</span></div><div class="lab-body" data-labbody="${id}"></div></section>`;
  const body = $(`[data-labbody="${id}"]`);
  try { L.mount(body, id); } catch (e) { body.innerHTML = `<div class="verdict risk">实验加载失败：${esc(e.message)}</div>`; console.error(e); }
}
/* chapters that have an animated Slides deck (H.slides comes from slides-index.js, written by tools/make_slides.py) */
function slidesCta(c) {
  const s = H.slides && H.slides[c.id];
  return s ? `<a class="slides-cta" href="slides.html#${c.id}"><b>▶ 看 Slides</b><span>${s.pages} 页动画，回顾本章要点</span></a>` : '';
}
const hashParts = () => { const [id, ...s] = location.hash.slice(1).split('/'); let sec = s.join('/'); try { sec = decodeURIComponent(sec); } catch (e) {} return [id || 'home', sec]; };
let renderSeq = 0;
/* where: { y } restores a reading position, { sec } opens a section, { find } jumps to a search hit */
function render(id, where = {}) {
  const seq = ++renderSeq;
  id = jobsByKey.get(id)?.id || id;
  if (ALIAS[id]) { id = ALIAS[id]; history.replaceState(history.state, '', '#' + id); }
  const view = $('#view');
  { const p = H.byId[id] || (H.labs[id.slice(4)] ? null : H.ch[0]);
    if (p && p.lazy) {
      const wait = setTimeout(() => { if (seq === renderSeq) view.innerHTML = `<h1>${p.title}</h1><p class="muted" role="status">正文加载中…</p>`; }, 150);
      ensure(p).then(() => { clearTimeout(wait); if (seq === renderSeq) render(id, where); }, () => {
        clearTimeout(wait); if (seq !== renderSeq) return;
        view.innerHTML = `<h1>${p.title}</h1>${call('warn', '<p>正文没有加载成功，可能是网络断了。</p><p><button type="button" class="btn primary" data-retry>重新加载</button></p>')}`;
        $('[data-retry]', view).onclick = () => render(id, where);
      });
      return;
    }
  }
  let c = H.byId[id];
  if (id && id.startsWith('lab-') && H.labs[id.slice(4)]) {
    const lid = id.slice(4), L = H.labs[lid], chap = H.byId[L.ch];
    view.innerHTML = `<div class="blockhead"><div class="h">LAB</div><div class="row">来自 <b>${chap.code} ${chap.title}</b></div><div class="row"><a href="#${chap.id}">← 回到文章</a> · <a href="#labs">全部实验</a></div></div><h1>${L.title}</h1>${lab(lid)}`;
    c = chap;
  } else {
    if (!c) { c = H.ch[0]; id = c.id; }
    view.innerHTML = (c.group === 'tools' || c.plain ? '' : blockHead(c)) + slidesCta(c) + pageHtml(c) + refsHtml(c.id) + (c.plain ? '' : pager(c));
    if (c.mod && c.sub === 0) { const mt = $('.meta', view); if (mt) mt.insertAdjacentHTML('afterend', subGrid(c) + depGraph(c)); }
    if (c.mod && c.sub > 0) { const mt = $('.meta', view); if (mt) mt.insertAdjacentHTML('afterbegin', tagsHtml(c)); }
    if (c.mod && c.sub > 0) { const mt = $('.meta', view), wh = workHint(c); if (mt && wh) mt.insertAdjacentHTML('afterend', wh); }
  }
  const intro = $('#view .meta') || $('#view h1');
  if (intro && !id.startsWith('lab-')) intro.insertAdjacentHTML('afterend',projectStrip(c)+(['home','m15','m16'].includes(id)?flowMap():''));
  for (const a of $$('a[href^="#m"]',view)) {
    const dest=H.byId[a.getAttribute('href').slice(1)];
    if(dest?.citation && a.firstChild?.nodeType===3 && a.firstChild.data.startsWith(dest.citation))
      a.firstChild.data=dest.code+a.firstChild.data.slice(dest.citation.length);
  }
  $$('[data-ck]', view).forEach(b => { b.checked = CK.has(b.dataset.ck); });
  $$('.quiz', view).forEach(q => shuffleQuiz(q));
  $$('.lab-slot', view).forEach(s => mountLab(s, s.dataset.lab));
  if (c.mod && !String(id).startsWith('lab-')) setLast(c.id);
  if (c.rg?.uid) {
    if (location.hash === '#' + id) history.replaceState(history.state, '', '#' + c.rg.uid);
    initPractice(view);
  }
  const navId = id.startsWith('lab-') ? 'labs' : id;
  $$('.navlink').forEach(a => a.dataset.id === navId ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('details.mod').forEach(d => { if (d.dataset.mod === c.mod) d.open = true; });
  setMenu(false);
  document.title = (id.startsWith('lab-') ? H.labs[id.slice(4)].title : c.title) + (c.id === 'home' ? '' : ' · Web3 101');
  fitArt(view);
  const drawn = renderDiagrams(view);
  buildToc(view);
  if (c.after) c.after(view);
  /* go to the wanted place now, and again once the diagrams above it have their real height, unless the reader has moved */
  const goal = where.find ? findHit(view, where.find) : where.sec ? findSection(view, where.sec) : null;
  const place = () => goal ? goal.scrollIntoView({ block: where.find ? 'center' : 'start' }) : window.scrollTo(0, where.y || 0);
  place();
  if (goal || where.y) {
    let moved = false; const stop = () => { moved = true; }, ev = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    ev.forEach(e => addEventListener(e, stop, { once: true, passive: true }));
    drawn.then(() => { ev.forEach(e => removeEventListener(e, stop)); if (!moved && seq === renderSeq) place(); });
  }
  if (seq > 1) { const h = $('h1', view); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }   // screen readers announce the new page
  const next = H.ch[H.ch.indexOf(c) + 1];
  if (next && next.lazy) setTimeout(() => { if (seq === renderSeq && !(navigator.connection || {}).saveData) ensure(next).catch(() => {}); }, 2500);
}
function setMenu(open) {
  document.body.classList.toggle('menu-open', open); $('#menuBtn').setAttribute('aria-expanded', open);
}
const headText = h => (h.dataset.t ||= h.textContent.trim());
const findSection = (view, sec) => $$('h2, h3', view).find(h => headText(h) === sec) || null;
/* first place in the article that contains the search words: opened if folded, marked, scrolled to */
function findHit(view, words) {
  const w = document.createTreeWalker(view, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,button,select,.pager,.blockhead,.mmd-body') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (const q of words) {
    w.currentNode = view;
    for (let n; (n = w.nextNode());) {
      const i = n.data.toLowerCase().indexOf(q); if (i < 0 || n.parentElement.closest('h1')) continue;
      const r = document.createRange(), m = document.createElement('mark'); m.className = 'hit';
      r.setStart(n, i); r.setEnd(n, i + q.length); r.surroundContents(m);
      for (let d = m.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      return m;
    }
  }
  return null;
}
/* "on this page" table of contents + scroll spy */
let tocObs = null;
function buildToc(view) {
  const box = $('#toc'), list = $('#tocList'), fab = $('#tocFab'), main = $('#main');
  if (tocObs) { tocObs.disconnect(); tocObs = null; }
  const hs = $$('h2, h3', view).filter(h => !h.closest('.lab, .quiz, .call'));
  const ok = hs.length >= 3;
  box.hidden = !ok; fab.hidden = !ok; main.classList.toggle('has-toc', ok);
  box.classList.remove('open'); fab.setAttribute('aria-expanded', 'false');
  if (!ok) { list.innerHTML = ''; return; }
  hs.forEach((h, i) => { h.id = h.id || 'h-' + i; headText(h); });
  const base = location.hash.slice(1).split('/')[0] || 'home';
  list.innerHTML = hs.map(h => `<a href="#${base}/${encodeURIComponent(headText(h))}" data-to="${h.id}" class="${h.tagName === 'H3' ? 'l3' : 'l2'}">${esc(headText(h))}</a>`).join('');
  try {
    tocObs = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) $$('a', list).forEach(a => a.classList.toggle('on', a.dataset.to === en.target.id)); });
    }, { rootMargin: '-60px 0px -70% 0px' });
    hs.forEach(h => tocObs.observe(h));
  } catch (e) {}
}
document.addEventListener('click', e => {
  const a = e.target.closest('#tocList a');
  if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); history.replaceState(history.state, '', a.getAttribute('href')); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); $('#toc').classList.remove('open'); return; }
  if (e.target.closest('#tocFab')) { const t = $('#toc'); const o = t.classList.toggle('open'); $('#tocFab').setAttribute('aria-expanded', o); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-markdone]'); if (!b) return;
  const id = b.dataset.markdone, v = !DONE.has(id); setDone(id, v);
  b.className = 'btn ' + (v ? '' : 'primary'); b.textContent = v ? '✓ 已学完（点击取消）' : '标记本篇为已学完';
});

/* ---------- mermaid ---------- */
let mmdReady = false, mmdSeq = 0;
/* 2.7 MB, so it loads only when a page has a diagram that needs it; dist/ carries its own copy because public CDNs are unreliable in some networks */
const loadMermaid = () => window.mermaid ? Promise.resolve() : [...(H.split ? ['vendor/mermaid.min.js'] : []), 'https://cdnjs.cloudflare.com/ajax/libs/mermaid/11.6.0/mermaid.min.js'].reduce((p, u) => p.catch(() => loadScript(u)), Promise.reject());
function mmdInit() {
  if (!window.mermaid) return false;
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
  mermaid.initialize({
    startOnLoad: false, theme: 'base', securityLevel: 'strict',
    fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
    flowchart: { htmlLabels: true, curve: 'basis', padding: 10, nodeSpacing: 26, rankSpacing: 34, wrappingWidth: 180 },
    sequence: { mirrorActors: false, actorMargin: 24, width: 120, wrap: true, messageMargin: 30, boxMargin: 8 },
    state: { nodeSpacing: 34, rankSpacing: 34 },
    themeVariables: {
      background: v('--paper'), primaryColor: v('--tint'), primaryTextColor: v('--ink'), primaryBorderColor: v('--accent'),
      secondaryColor: v('--accent-soft'), tertiaryColor: v('--paper'), lineColor: v('--ink-2'), textColor: v('--ink'),
      mainBkg: v('--tint'), nodeBorder: v('--accent'), clusterBkg: v('--ground'), clusterBorder: v('--rule'), titleColor: v('--ink'),
      edgeLabelBackground: v('--paper'), noteBkgColor: v('--warn-soft'), noteTextColor: v('--ink'), noteBorderColor: v('--warn'),
      actorBkg: v('--tint'), actorBorder: v('--accent'), actorTextColor: v('--ink'), actorLineColor: v('--rule'),
      signalColor: v('--ink-2'), signalTextColor: v('--ink'), labelBoxBkgColor: v('--tint'), labelBoxBorderColor: v('--accent'),
      labelTextColor: v('--ink'), loopTextColor: v('--ink'), activationBkgColor: v('--accent-soft'), activationBorderColor: v('--accent'),
      sequenceNumberColor: v('--paper'), fontSize: '14px',
      cScale0: v('--accent-soft'), cScale1: v('--info-soft'), cScale2: v('--warn-soft'), cScale3: v('--ok-soft'), cScale4: v('--risk-soft'),
      git0: v('--accent'), git1: v('--info'), git2: v('--warn'),
      stateLabelColor: v('--ink'), altBackground: v('--ground'), stateBkg: v('--tint'), compositeBackground: v('--ground'), compositeTitleBackground: v('--tint'),
      transitionColor: v('--ink-2'), transitionLabelColor: v('--ink'), specialStateColor: v('--accent'), innerEndBackground: v('--accent')
    }
  });
  mmdReady = true;
  return true;
}


/* ---------- sources and claim labels ----------
   cite(label, url): numbered superscript; the article gets an automatic “参考来源” list at the end.
   tag('惯例' | '推断' | '待核实'): small grey label for conventions, inferences and unverified claims. */
const REFS = {};
function cite(label, url) {
  const id = CUR, list = REFS[id] || (REFS[id] = []);
  let i = list.findIndex(r => r.url === url);
  if (i < 0) { list.push({ label, url }); i = list.length - 1; }
  return `<sup class="cite"><a href="#" data-ref="ref-${id}-${i + 1}" title="${esc(label)}">[${i + 1}]</a></sup>`;
}
const TAG_TIP = {
  '惯例': '行业惯例：多数项目这样做，但没有统一标准，具体以各项目为准。',
  '推断': '推断：作者根据公开信息和机制推理得出，不是官方说法。',
  '待核实': '待核实：没有找到可靠的公开来源，请谨慎引用。'
};
function tag(k) { return `<span class="ftag" title="${TAG_TIP[k] || ''}">${k === '惯例' ? '行业惯例' : k}</span>`; }
function refsHtml(id) {
  const list = REFS[id];
  if (!list || !list.length) return '';
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  return `<h2>参考来源</h2><ol class="refs">${list.map((r, i) => `<li id="ref-${id}-${i + 1}"><a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.label}</a> <span class="muted small">${host(r.url)}</span></li>`).join('')}</ol>` +
    `<p class="muted small">标注说明：[n] 指向上面的来源；「行业惯例」「推断」「待核实」标签的含义，把鼠标停在标签上可以看到；“（示例）”表示为了讲解而设定的数字。</p>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-ref]'); if (!a) return;
  e.preventDefault();
  const t = document.getElementById(a.dataset.ref);
  if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1600); }
});

/* ---------- figure kit: friendlier HTML diagrams ----------
   Simple Mermaid sources are turned into HTML at render time (the Mermaid text stays as the source of truth):
   - a flowchart that is one straight chain of 3–9 steps  -> numbered step cards
   - a sequence diagram with at most 6 participants        -> swimlane timeline
   Everything else is still drawn by Mermaid. Authors can also call layers() / compare() directly. */
const FK_SIGN = /私钥|签名|sign|密钥|助记词/i, FK_RISK = /失败|revert|丢弃|攻击|被盗|拒绝|回滚|漏洞|超时|拉黑|清算|强平|被转走|放弃|资产损失/i, FK_OK = /成功|完成|上链|确认|finalized|入账|到账|广播|返回结果|执行/i;
function fkLabel(raw) {
  const parts = String(raw).split(/<br\s*\/?>/i).map(s => s.trim()).filter(Boolean);
  return { t: parts[0] || '', d: parts.slice(1).join('<br/>') };
}
function fkKind(text, cls) {
  if (cls) return cls === 'key' ? 'key' : cls === 'risk' ? 'risk' : cls === 'ok' ? 'ok' : cls === 'warn' ? 'warn' : '';
  if (FK_RISK.test(text)) return 'risk';
  if (FK_SIGN.test(text)) return 'sign';
  return '';
}
/* parse a flowchart; return ordered steps if it is a single chain, else null */
function fkChain(src) {
  const lines = src.split('\n').map(l => l.trim()).filter(Boolean);
  if (!/^(flowchart|graph)\s+(LR|RL|TB|TD|BT)$/.test(lines[0])) return null;
  if (lines.some(l => /^(subgraph|end$|style |linkStyle|click )/.test(l) || / & /.test(l))) return null;
  const label = {}, cls = {}, edges = [];
  const nodeRe = /([A-Za-z_][\w]*)\s*(\[\[|\[\(|\[\/|\[\\|\(\(|\(\[|\[|\(|\{\{|\{|>)\s*"?((?:[^"\]\)\}]|\](?!\s*$))*?)"?\s*(\]\]|\)\]|\/\]|\\\]|\)\)|\]\)|\]|\)|\}\}|\})(?::::(\w+))?/g;
  for (const l of lines.slice(1)) {
    let m;
    if ((m = l.match(/^class\s+([\w,]+)\s+(\w+)$/))) { m[1].split(',').forEach(id => cls[id] = m[2]); continue; }
    if (/^classDef\s/.test(l)) continue;
    // split the line into node tokens and edge tokens
    const toks = l.split(/\s*(-->|-\.->|==>|---|--\s*"[^"]*"\s*-->|-->\|[^|]*\|)\s*/);
    if (toks.length === 1) { // a pure node definition
      nodeRe.lastIndex = 0; const nm = nodeRe.exec(l);
      if (!nm) return null; label[nm[1]] = nm[3]; if (nm[5]) cls[nm[1]] = nm[5]; continue;
    }
    const ids = [];
    for (let i = 0; i < toks.length; i += 2) {
      const t = toks[i].trim(); if (!t) return null;
      nodeRe.lastIndex = 0; const nm = nodeRe.exec(t);
      if (nm && nm.index === 0) { label[nm[1]] = nm[3]; if (nm[5]) cls[nm[1]] = nm[5]; ids.push(nm[1]); }
      else if (/^[A-Za-z_]\w*(:::\w+)?$/.test(t)) { const [id, c] = t.split(':::'); if (c) cls[id] = c; ids.push(id); }
      else return null;
    }
    for (let i = 0; i + 1 < ids.length; i++) {
      const op = toks[2 * i + 1];
      const lm = op.match(/\|"?([^|"]*)"?\|/) || op.match(/--\s*"([^"]*)"/);
      edges.push({ a: ids[i], b: ids[i + 1], l: lm ? lm[1] : '' });
    }
  }
  const nodes = Object.keys(label);
  if (nodes.length < 3 || nodes.length > 9 || edges.length !== nodes.length - 1) return null;
  const outd = {}, ind = {};
  for (const e of edges) { outd[e.a] = (outd[e.a] || 0) + 1; ind[e.b] = (ind[e.b] || 0) + 1; if (!(e.a in label) || !(e.b in label)) return null; }
  if (nodes.some(n => (ind[n] || 0) > 1)) return null;
  const forks = nodes.filter(n => (outd[n] || 0) > 1);
  if (forks.length > 1) return null;                     // at most one fan-out, and only at the end of the chain
  const start = nodes.filter(n => !ind[n]); if (start.length !== 1) return null;
  const mk = (id, via) => { const L = fkLabel(label[id]); return { ...L, via, kind: fkKind(L.t + ' ' + L.d, cls[id]) }; };
  const order = []; let cur = start[0], via = '';
  while (cur && (outd[cur] || 0) <= 1) { const e = edges.find(x => x.a === cur); order.push(mk(cur, via)); via = e ? e.l : ''; cur = e ? e.b : null; }
  if (cur) {                                             // cur is the fork: all of its children must be leaves
    const kids = edges.filter(x => x.a === cur);
    if (kids.some(k => outd[k.b])) return null;
    const last = mk(cur, via); last.fan = kids.map(k => mk(k.b, k.l));
    order.push(last);
  }
  const count = order.length + (order[order.length - 1].fan || []).length;
  if (count !== nodes.length || order.length < 2) return null;
  return order;
}
function fkSteps(steps) {
  if (steps.length && !steps.some(s => s.kind)) steps[steps.length - 1].kind = FK_OK.test(steps[steps.length - 1].t) ? 'ok' : '';
  const used = new Set(steps.map(s => s.kind).filter(Boolean));
  const LEG = { sign: '用到私钥 / 签名', risk: '可能失败或有风险', ok: '完成 / 结果', key: '关键步骤', warn: '注意' };
  const cols = steps.length === 4 ? 2 : Math.min(3, steps.length);
  const fan = steps.length && steps[steps.length - 1].fan;
  if (fan) fan.forEach(f => used.add(f.kind));
  used.delete('');
  const fanHtml = fan ? `<div class="fk-fan"><div class="fk-fanh">${steps.length}. ${steps[steps.length - 1].t} 之后，分成 ${fan.length} 路：</div><div class="fk-fang" style="--f:${Math.min(fan.length, 3)}">${fan.map(f => `<div class="fk-st ${f.kind}">${f.via ? `<div class="fk-via">← ${f.via}</div>` : ''}<div class="fk-h"><b>${f.t}</b></div>${f.d ? `<div class="fk-d">${f.d}</div>` : ''}</div>`).join('')}</div></div>` : '';
  return `<div class="fk-pipe" style="--cols:${cols}">${steps.map((s, i) => `<div class="fk-st ${s.kind}${(i + 1) % cols === 0 ? ' eol' : ''}"><div class="fk-h"><span class="fk-n">${i + 1}</span><b>${s.t}</b></div>${s.via ? `<div class="fk-via">← ${s.via}</div>` : ''}${s.d ? `<div class="fk-d">${s.d}</div>` : ''}</div>`).join('')}</div>` + fanHtml +
    (used.size ? `<div class="fk-leg">${[...used].map(k => `<span><i class="fk-sw ${k}"></i>${LEG[k]}</span>`).join('')}</div>` : '');
}
/* parse a sequence diagram into a swimlane timeline, else null */
function fkSeq(src) {
  const lines = src.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines[0] !== 'sequenceDiagram') return null;
  const actors = [], name = {}, rows = []; let auto = false, n = 0;
  const add = id => { if (!(id in name)) { actors.push(id); name[id] = id; } };
  for (const l of lines.slice(1)) {
    let m;
    if ((m = l.match(/^autonumber(?:\s+(\d+))?$/))) { auto = true; if (m[1]) n = +m[1] - 1; continue; }
    if ((m = l.match(/^(participant|actor)\s+(\w+)(?:\s+as\s+(.+))?$/))) { add(m[2]); name[m[2]] = m[3] || m[2]; continue; }
    if (/^(activate|deactivate)\s/.test(l)) continue;
    if ((m = l.match(/^(\w+)\s*(-{1,2})(>>|>|x|\))\s*[+-]?\s*(\w+)\s*:\s*(.*)$/))) {
      add(m[1]); add(m[4]); n++;
      rows.push({ t: 'msg', a: m[1], b: m[4], dash: m[2] === '--', text: m[5], n }); continue;
    }
    if ((m = l.match(/^Note\s+(over|left of|right of)\s+([\w,\s]+):\s*(.*)$/i))) { rows.push({ t: 'note', who: m[2].split(',').map(s => s.trim()), text: m[3] }); continue; }
    if ((m = l.match(/^(alt|else|opt|loop|par|and|critical|break|rect)\b\s*(.*)$/))) { rows.push({ t: 'grp', k: m[1], text: m[1] === 'rect' ? '' : m[2] }); continue; }
    if (l === 'end') { rows.push({ t: 'end' }); continue; }
    return null;
  }
  if (actors.length < 2 || actors.length > 8 || !rows.some(r => r.t === 'msg')) return null;
  return { actors, name, rows, auto };
}
function fkLanes(sq) {
  const N = sq.actors.length, col = id => sq.actors.indexOf(id) + 1;
  const GK = { alt: '分支', else: '否则', opt: '可选', loop: '循环', par: '并行', and: '同时', critical: '关键区', break: '中断', rect: '' };
  let h = `<div class="fk-lanes" style="--n:${N}">`;
  h += sq.actors.map((a, i) => `<div class="fk-life" style="left:calc((${i} + .5) / var(--n) * 100%)"></div>`).join('');
  h += `<div class="fk-row fk-head">${sq.actors.map(a => `<div class="fk-actor">${sq.name[a]}</div>`).join('')}</div>`;
  for (const r of sq.rows) {
    if (r.t === 'msg') {
      const a = col(r.a), b = col(r.b), lo = Math.min(a, b), hi = Math.max(a, b), self = a === b;
      const kind = fkKind(r.text);
      h += `<div class="fk-row fk-msg ${kind}${r.dash ? ' back' : ''}">` +
        `<div class="fk-who">${r.n}. ${sq.name[r.a]} → ${sq.name[r.b]}</div>` +
        (self ? `<div class="fk-self" style="grid-column:${a} / span 1"><span class="fk-num">${r.n}</span>${r.text}</div>`
              : `<div class="fk-bar ${a < b ? 'r' : 'l'}" style="grid-column:${lo} / ${hi + 1};--span:${hi - lo + 1}"><span class="fk-txt"><span class="fk-num">${r.n}</span>${r.text}</span></div>`) +
        `</div>`;
    } else if (r.t === 'note') {
      const cs = r.who.map(col).filter(Boolean); const lo = Math.min(...cs), hi = Math.max(...cs);
      h += `<div class="fk-row"><div class="fk-note" style="grid-column:${lo} / ${hi + 1}">${r.text}</div></div>`;
    } else if (r.t === 'grp') {
      h += `<div class="fk-row"><div class="fk-grp" style="grid-column:1 / ${N + 1}">${GK[r.k] ? `<b>${GK[r.k]}</b>` : ''}${r.text}</div></div>`;
    } else if (r.t === 'end') {
      h += `<div class="fk-row"><div class="fk-gend" style="grid-column:1 / ${N + 1}"></div></div>`;
    }
  }
  return h + '</div>';
}
/* parse a flat stateDiagram-v2 (states, transitions, start/end markers); anything nested or annotated stays with Mermaid */
const FK_ST_RISK = /拒绝|失败|撤销|取消|过期|超时|回滚|作废|罚没|坏账|丢弃|Rejected|Failed|Cancel|Expired|Reverted|Slashed|Dropped/i, FK_ST_WARN = /审核|审批|挂起|暂停|异常|重试|争议|等待|Pending|Review|Approval|Paused|Dispute/i;
function fkStateParse(src) {
  const lines = src.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('%%'));
  if (lines[0] !== 'stateDiagram-v2') return null;
  const name = {}, order = [], tr = []; let start = null; const ends = new Set();
  const add = id => { if (!(id in name)) { name[id] = id; } if (!order.includes(id)) order.push(id); };
  for (const l of lines.slice(1)) {
    let m;
    if (/^direction\s/.test(l)) continue;
    if ((m = l.match(/^state\s+"([^"]+)"\s+as\s+(\w+)$/))) { name[m[2]] = m[1]; if (!order.includes(m[2])) order.push(m[2]); continue; }
    if ((m = l.match(/^(\[\*\]|\w+)\s*-->\s*(\[\*\]|\w+)(?:\s*:\s*(.*))?$/))) {
      const [, a, b, lab] = m;
      if (a === '[*]' && b === '[*]') return null;
      if (a === '[*]') { add(b); if (!start) start = b; tr.push({ a: null, b, l: lab || '' }); continue; }
      if (b === '[*]') { add(a); ends.add(a); continue; }
      add(a); add(b); tr.push({ a, b, l: lab || '' }); continue;
    }
    if ((m = l.match(/^(\w+)\s*:\s*(.+)$/))) { add(m[1]); name[m[1]] = m[2]; continue; }
    return null;   // composite states, notes, choices, forks ...
  }
  if (order.length < 2 || order.length > 14 || !tr.some(t => t.a)) return null;
  if (!start) start = order[0];
  const out = id => tr.filter(t => t.a === id && t.b !== id);
  order.forEach(id => { if (!out(id).length) ends.add(id); });
  const kind = id => id === start ? 'start' : ends.has(id) ? (FK_ST_RISK.test(name[id] + ' ' + id) ? 'risk' : 'ok') : FK_ST_RISK.test(name[id] + ' ' + id) ? 'risk' : FK_ST_WARN.test(name[id] + ' ' + id) ? 'warn' : '';
  // main path: the longest simple path from the start to a normal end state
  let best = null;
  const walk = (id, path) => {
    if (ends.has(id) && kind(id) !== 'risk' && (!best || path.length > best.length)) best = path.slice();
    for (const t of out(id)) if (!path.includes(t.b) && path.length < 12) { path.push(t.b); walk(t.b, path); path.pop(); }
  };
  walk(start, [start]);
  if (!best) { best = [start]; let cur = start; for (;;) { const t = out(cur).find(x => !best.includes(x.b)); if (!t) break; best.push(t.b); cur = t.b; } }
  return { name, order, tr, start, ends, kind, main: best };
}
function fkStateHtml(sm) {
  const pill = id => `<span class="fk-smp ${sm.kind(id)}">${sm.name[id]}</span>`;
  const lab = (a, b) => { const t = sm.tr.find(x => x.a === a && x.b === b); return t ? t.l : ''; };
  const first = sm.tr.find(t => !t.a && t.b === sm.start);
  let h = '<div class="fk-sm"><div class="fk-sm-cap">主流程</div><div class="fk-sm-path">';
  sm.main.forEach((id, i) => {
    const l = i ? lab(sm.main[i - 1], id) : (first ? first.l : '');
    h += `<span class="fk-sm-step">${i || l ? `<span class="fk-sm-arrow"><i>${l}</i><b>→</b></span>` : ''}${pill(id)}</span>`;
  });
  h += '</div>';
  const side = sm.order.filter(id => !sm.main.includes(id));
  if (side.length) h += `<div class="fk-sm-cap">分支与异常状态</div><div class="fk-sm-side">${side.map(pill).join('')}</div>`;
  h += '<div class="fk-sm-cap">状态转换表：在某个状态下，发生什么事，会进入哪个状态</div><div class="table-wrap"><table class="fk-sm-t"><thead><tr><th>当前状态</th><th>发生什么</th><th>进入状态</th></tr></thead><tbody>';
  for (const id of sm.order) {
    const ts = sm.tr.filter(t => t.a === id);
    if (!ts.length) continue;
    ts.forEach((t, i) => { h += `<tr${i === 0 ? ' class="g"' : ''}>${i === 0 ? `<td rowspan="${ts.length}">${pill(id)}</td>` : ''}<td>${t.l || '<span class="muted">（无条件）</span>'}</td><td>${t.b === id ? '<span class="fk-sm-self">↻ 留在本状态</span>' : pill(t.b)}</td></tr>`; });
  }
  h += '</tbody></table></div>';
  const used = new Set(sm.order.map(sm.kind));
  const LEG = [['start', '起始状态'], ['', '中间状态'], ['warn', '需要等待或人工处理'], ['ok', '正常结束（终态）'], ['risk', '失败或异常结束']];
  h += `<div class="fk-leg">${LEG.filter(([k]) => used.has(k)).map(([k, t]) => `<span><i class="fk-sw fk-smsw ${k}"></i>${t}</span>`).join('')}</div></div>`;
  return h;
}
/* parse any simple flowchart into nodes + edges, else null: { ids, label, dec (is a decision), cls, zone (node -> subgraph title), zones, edges } */
function fkGraph(src) {
  const lines = src.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('%%'));
  if (!/^(flowchart|graph)\s+(LR|RL|TB|TD|BT)$/.test(lines[0])) return null;
  const g = { ids: [], label: {}, dec: {}, cls: {}, zone: {}, zones: [], edges: [] }, zoneIds = new Set(), stack = [];
  const seen = id => { if (!g.ids.includes(id)) g.ids.push(id); if (stack.length && !g.zone[id]) g.zone[id] = stack[stack.length - 1]; };
  const NODE = /^([A-Za-z_]\w*)(?:(\[\[|\[\(|\[\/|\(\(|\(\[|\{\{|\[|\(|\{|>)\s*(?:"([^"]*)"|([^"\]\)\}]*))\s*(?:\]\]|\)\]|\/\]|\)\)|\]\)|\}\}|\]|\)|\}))?(?::::(\w+))?\s*/;
  const EDGE = /^(?:(<-->)\s*(?:\|\s*"?([^|"]*)"?\s*\|)?|(?:-->|-\.->|==>|---|-\.-)\s*(?:\|\s*"?([^|"]*)"?\s*\|)?|(?:--|-\.|==)\s*(?:"([^"]*)"|([^"|>-]+?))\s*(?:-->|\.->|==>))\s*/;
  for (const l of lines.slice(1)) {
    let m;
    if (/^(classDef|linkStyle|style|direction)\s/.test(l)) continue;
    if ((m = l.match(/^class\s+([\w,]+)\s+(\w+)$/))) { m[1].split(',').forEach(id => { g.cls[id] = m[2]; }); continue; }
    if ((m = l.match(/^subgraph\s+(\w+)(?:\s*\[\s*"?([^"\]]*)"?\s*\])?$/))) { zoneIds.add(m[1]); stack.push(m[2] || m[1]); g.zones.push(m[2] || m[1]); continue; }
    if (l === 'end') { stack.pop(); continue; }
    let rest = l, prev = null, via = '';
    while (rest) {
      const here = [];
      for (;;) {                                     // "A & B" lists
        if (!(m = rest.match(NODE))) return null;
        seen(m[1]); here.push(m[1]);
        if (m[2]) { g.label[m[1]] = m[3] ?? m[4]; g.dec[m[1]] = m[2] === '{' || m[2] === '{{'; }
        if (m[5]) g.cls[m[1]] = m[5];
        rest = rest.slice(m[0].length);
        if (rest[0] !== '&') break; rest = rest.slice(1).trim();
      }
      if (prev) for (const a of prev) for (const b of here) g.edges.push({ a, b, l: via });
      if (!rest) break;
      if (!(m = rest.match(EDGE))) return null;
      via = m[1] ? '⇄ ' + (m[2] || '双向') : m[3] || m[4] || m[5] || ''; prev = here; rest = rest.slice(m[0].length);
      if (!rest) return null;
    }
  }
  if (g.ids.some(id => zoneIds.has(id))) return null;   // an edge to a whole subgraph
  g.ids.forEach(id => { if (!(id in g.label)) g.label[id] = id; });
  return g;
}
const fkNode = (g, id, via) => { const L = fkLabel(g.label[id]); return { ...L, via: via || '', kind: fkKind(L.t + ' ' + L.d, g.cls[id]) }; };
/* several independent chains, one per subgraph -> one column per chain, else null */
function fkParallel(src) {
  const g = fkGraph(src);
  if (!g || g.zones.length < 2 || g.zones.length > 4 || new Set(g.zones).size !== g.zones.length || g.ids.some(id => !g.zone[id]) || g.edges.some(e => g.zone[e.a] !== g.zone[e.b])) return null;
  const cols = [];
  for (const z of g.zones) {
    const ids = g.ids.filter(id => g.zone[id] === z), es = g.edges.filter(e => g.zone[e.a] === z);
    if (ids.length < 2 || es.length !== ids.length - 1) return null;
    let cur = ids.filter(id => !es.some(e => e.b === id)), list = [], via = '';
    if (cur.length !== 1) return null;
    for (let id = cur[0]; id;) { list.push(fkNode(g, id, via)); const o = es.filter(e => e.a === id); if (o.length > 1) return null; via = o[0] ? o[0].l : ''; id = o[0] && o[0].b; }
    if (list.length !== ids.length) return null;
    cols.push({ z, list });
  }
  const card = s => `<div class="fk-st ${s.kind}"><div class="fk-h"><b>${s.t}</b></div>${s.d ? `<div class="fk-d">${s.d}</div>` : ''}</div>`;
  return `<div class="fk-par" style="--c:${cols.length}">${cols.map(c => `<div class="fk-pcol"><div class="fk-pt">${c.z}</div>${c.list.map((s, i) => (i ? `<div class="fk-down">↓${s.via ? ' ' + s.via : ''}</div>` : '') + card(s)).join('')}</div>`).join('')}</div>`;
}
/* a process with decisions -> numbered cards: the longest path is the main line, every other way out is written on the card it leaves from.
   Used only when the drawn graph would be too wide or too tall to read. Returns null when the graph is not one main line with short side exits. */
function fkFlow(src) {
  const g = fkGraph(src);
  if (!g || g.ids.length < 4 || g.ids.length > 18) return null;
  if (g.zones.length && g.edges.length > g.ids.length + 2) return null;   // a dense architecture drawing is a map, not a process
  const outs = id => g.edges.filter(e => e.a === id), ins = id => g.edges.filter(e => e.b === id);
  const starts = g.ids.filter(id => !ins(id).length);
  let best = [], budget = 20000;
  const walk = (id, path) => {
    if (budget-- < 0) return;
    if (path.length > best.length) best = path.slice();
    for (const e of outs(id)) if (!path.includes(e.b)) { path.push(e.b); walk(e.b, path); path.pop(); }
  };
  (starts.length ? starts : [g.ids[0]]).forEach(id => walk(id, [id]));
  if (budget < 0) return null;
  const pos = {}; best.forEach((id, i) => { pos[id] = i; });
  const side = g.ids.filter(id => !(id in pos));
  if (best.length < 3 || side.length > best.length * 1.5) return null;
  const drawn = new Set(), kinds = new Set();
  const jump = (to, from) => pos[to] <= from ? `↩ 回到第 ${pos[to] + 1} 步` : `→ 第 ${pos[to] + 1} 步`;
  const exit = (e, from, depth) => {
    const lab = e.l ? `<i>${e.l}</i>` : '';
    if (e.b in pos) return `<div class="fk-exit">${lab}<span>${jump(e.b, from)}</span></div>`;
    const n = fkNode(g, e.b); if (n.kind) kinds.add(n.kind);
    if (drawn.has(e.b)) return `<div class="fk-exit ${n.kind}">${lab}<span>→ <b>${n.t}</b></span></div>`;
    drawn.add(e.b);
    if (depth > 3) return '';
    return `<div class="fk-exit ${n.kind}">${lab}<span>→ <b>${n.t}</b>${n.d ? `<small>${n.d}</small>` : ''}</span>${outs(e.b).map(x => exit(x, from, depth + 1)).join('')}</div>`;
  };
  // side nodes that only feed the main line are shown as inputs of the step they enter
  const feeds = side.filter(id => !ins(id).length);
  if (feeds.some(id => outs(id).some(e => !(e.b in pos)))) return null;
  const cards = best.map((id, i) => {
    const next = i + 1 < best.length ? outs(id).find(e => e.b === best[i + 1]) : null, prev = i ? outs(best[i - 1]).find(e => e.b === id) : null;
    const s = fkNode(g, id, prev ? prev.l : ''); if (s.kind) kinds.add(s.kind);
    const inp = feeds.flatMap(f => outs(f).filter(e => e.b === id).map(e => { drawn.add(f); const n = fkNode(g, f); return `<div class="fk-exit in"><i>输入</i><span><b>${n.t}</b>${n.d ? `<small>${n.d}</small>` : ''}${e.l ? ` · ${e.l}` : ''}</span></div>`; })).join('');
    const ex = outs(id).filter(e => e !== next).map(e => exit(e, i, 1)).join('');
    return { ...s, zone: g.zone[id] && g.zone[id] !== g.zone[best[i - 1]] ? g.zone[id] : '', dec: g.dec[id], inp, ex: ex && next && next.l ? ex + `<div class="fk-exit go"><i>${next.l}</i><span>→ 第 ${i + 2} 步</span></div>` : ex };
  });
  if (side.some(id => !drawn.has(id))) return null;
  const LEG = { sign: '用到私钥 / 签名', risk: '可能失败或有风险', ok: '完成 / 结果', key: '关键步骤', warn: '注意' };
  return `<div class="fk-pipe fk-flow" style="--cols:${cards.length === 4 ? 2 : 3}">${cards.map((s, i) => `<div class="fk-st ${s.kind}${s.dec ? ' dec' : ''}${(i + 1) % (cards.length === 4 ? 2 : 3) === 0 ? ' eol' : ''}"><div class="fk-h"><span class="fk-n">${i + 1}</span><b>${s.t}</b></div>${s.zone ? `<div class="fk-zone">${s.zone}</div>` : ''}${s.via ? `<div class="fk-via">← ${s.via}</div>` : ''}${s.d ? `<div class="fk-d">${s.d}</div>` : ''}${s.inp}${s.ex}</div>`).join('')}</div>` +
    `<div class="fk-leg"><span>按编号读；菱形标记 ◆ 是判断，卡片底部写每个分支去哪里</span>${[...kinds].map(k => `<span><i class="fk-sw ${k}"></i>${LEG[k]}</span>`).join('')}</div>`;
}
function fkFromMermaid(src) {
  if (/^%%raw/.test(src)) return null;             // author asked for the plain Mermaid rendering
  const st = fkChain(src); if (st) return { html: fkSteps(st), kind: 'steps' };
  const sq = fkSeq(src); if (sq) return { html: fkLanes(sq), kind: 'lanes' };
  const sm = fkStateParse(src); if (sm) return { html: fkStateHtml(sm), kind: 'state' };
  const pr = fkParallel(src); if (pr) return { html: pr, kind: 'par' };
  return null;
}
/* hand-authored components (use inside article html like mm()) */
function figWrap(title, inner, notes) {
  return `<figure class="mmd fig-html"><div class="mmd-title"><span>${title}</span></div><div class="fig-body">${inner}</div>${notes ? `<figcaption><div class="cap">读图要点</div><ul class="notes">${notes.map(([t, s]) => `<li><span class="chip ${t}">${NOTE_TAG[t]}</span><span>${s}</span></li>`).join('')}</ul></figcaption>` : ''}</figure>`;
}
/* layers(title, [{name, sub, chips:[...], kind:'l1'|'l2'|'key'|'risk'|''}], notes, arrows:[label between rows]) */
function layers(title, rows, notes, arrows) {
  const inner = `<div class="fk-stack">${rows.map((r, i) => (i ? `<div class="fk-down">▼${arrows && arrows[i - 1] ? ' ' + arrows[i - 1] : ''}</div>` : '') + `<div class="fk-layer ${r.kind || ''}"><div class="fk-name">${r.name}${r.sub ? `<small>${r.sub}</small>` : ''}</div><div class="fk-chips">${(r.chips || []).map(c => `<span class="fk-chip">${c}</span>`).join('')}</div></div>`).join('')}</div>`;
  return figWrap(title, inner, notes);
}
/* compare(title, [{name, tag, kind, points:[...]}], notes) */
function compare(title, cols, notes) {
  const inner = `<div class="fk-cmp" style="--c:${cols.length}">${cols.map(c => `<div class="fk-col ${c.kind || ''}"><div class="fk-ch"><b>${c.name}</b>${c.tag ? `<span>${c.tag}</span>` : ''}</div><ul>${c.points.map(p => `<li>${p}</li>`).join('')}</ul></div>`).join('')}</div>`;
  return figWrap(title, inner, notes);
}
/* steps(title, [{t, d, kind}], notes): hand-authored step cards */
function steps2(title, list, notes) { return figWrap(title, fkSteps(list.map(s => ({ t: s.t, d: s.d || '', via: s.via || '', kind: s.kind || '' }))), notes); }

/* ---------- art kit: declarative hand-drawn figures ----------
   art(title, w, h, [parts], notes, aria, id) draws one explanatory SVG. Build the parts with S.*.
   Colours are semantic and theme-aware: info (blue, data / neutral), ok (green, normal / safe), key (accent, the point),
   risk (red, danger), warn (amber, caution / human step), idle (grey dashed, unused), plain (neutral ink), tint.
   Text is fitted to its box at render time (data-mw), so only the layout needs care. No transforms: use absolute coordinates. */
const ART_K = { info: ['var(--info)', 'var(--info-soft)'], ok: ['var(--ok)', 'var(--ok-soft)'], key: ['var(--accent)', 'var(--accent-soft)'], risk: ['var(--risk)', 'var(--risk-soft)'], warn: ['var(--warn)', 'var(--warn-soft)'], idle: ['var(--rule)', 'var(--paper)'], plain: ['var(--ink-2)', 'var(--paper)'], tint: ['var(--rule)', 'var(--tint)'] };
const artTw = (str, size) => [...String(str)].reduce((a, c) => a + (/[⺀-鿿＀-￯]/.test(c) ? size : size * 0.58), 0);
const ART_ICONS = {
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  block: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4 4 0 0 1 17 18z"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  hash: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><circle cx="9.5" cy="13.5" r="1.2"/><circle cx="14.5" cy="13.5" r="1.2"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/>',
  chart: '<path d="M4 20V4M4 20h16M8 15l3-4 3 2 5-7"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18.2h.01"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.6 3-6 7-6s7 2.4 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 1.8 5 4.5"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  scale: '<path d="M12 4v16M6 20h12M4 8h16M4 8l-2 6a3 3 0 0 0 6 0zM20 8l-2 6a3 3 0 0 0 6 0z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  file: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'
};
const S = {
  text(x, y, str, o = {}) {
    const size = o.size || 13, lh = size * 1.32, lines = String(str).split('\n');
    const fill = o.k ? (ART_K[o.k] || ART_K.plain)[0] : (o.fill || (o.dim ? 'var(--ink-2)' : 'var(--ink)'));
    const at = ` font-size="${size}" text-anchor="${o.anchor || 'start'}" fill="${fill}"${o.b ? ' font-weight="700"' : ''}${o.mono ? ' font-family="ui-monospace,Menlo,monospace"' : ''}${o.mw ? ` data-mw="${o.mw}"` : ''}${o.box ? ` data-bx="${o.box.join(',')}"` : ''}`;
    const body = lines.length === 1 ? esc(lines[0]) : lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('');
    return `<text x="${x}" y="${y}"${at}>${body}</text>`;
  },
  box(x, y, w, h, o = {}) {
    const [st, fi] = ART_K[o.k || 'idle'];
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 10}" fill="${fi}" stroke="${st}" stroke-width="${o.sw || 1.6}"${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
    const pad = 12, ix = o.icon ? 36 : 0, left = o.left || o.icon;
    if (o.icon) g += S.icon(o.icon, x + pad + 13, y + h / 2, 26, o.ik || o.k || 'plain');
    const cx = left ? x + pad + ix : x + w / 2, anc = left ? 'start' : 'middle', mw = Math.round(w - 2 * pad - ix);
    const ts = o.ts || 14, ss = o.ss || 12, tl = o.t ? String(o.t).split('\n').length : 0, sl = o.s ? String(o.s).split('\n').length : 0;
    const total = tl * ts * 1.32 + (sl ? sl * ss * 1.32 + 3 : 0), top = y + (h - total) / 2;
    if (o.t) g += S.text(cx, top + ts * 0.95, o.t, { size: ts, b: 1, anchor: anc, mw, box: [x, y, w, h], mono: o.mono });
    if (o.s) g += S.text(cx, top + tl * ts * 1.32 + 3 + ss * 0.95, o.s, { size: ss, dim: 1, anchor: anc, mw, box: [x, y, w, h] });
    if (o.tag) g += S.text(x + w - 8, y + 15, o.tag, { size: 11, anchor: 'end', k: o.k && o.k !== 'idle' ? o.k : 'plain', b: 1, mw: Math.round(w * 0.5), box: [x, y, w, h] });
    return g;
  },
  pill(x, y, w, h, str, o = {}) {
    const [st, fi] = ART_K[o.k || 'idle'];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fi}" stroke="${st}" stroke-width="1.4"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>` + S.text(x + w / 2, y + h / 2 + (o.size || 12.5) * 0.35, str, { size: o.size || 12.5, anchor: 'middle', mw: w - 14, box: [x, y, w, h], b: o.b });
  },
  zone(x, y, w, h, o = {}) {
    const [st] = ART_K[o.k || 'tint'];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--tint)" fill-opacity=".55" stroke="${st}" stroke-width="1.3" stroke-dasharray="6 5"/>` + (o.t ? S.text(x + 14, y + 20, o.t, { size: 12, b: 1, dim: 1, mw: w - 28 }) : '');
  },
  line(x1, y1, x2, y2, o = {}) { return S.route([[x1, y1], [x2, y2]], { ...o, head: false }); },
  arrow(x1, y1, x2, y2, o = {}) { return S.route([[x1, y1], [x2, y2]], o); },
  route(pts, o = {}) {
    const st = (ART_K[o.k || 'plain'] || ART_K.plain)[0], sw = o.w || 2, r = o.r == null ? 10 : o.r, HL = 9, HW = 4.6;
    const P = pts.map(p => [p[0], p[1]]), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    const head = (tip, dir) => { const bx = tip[0] - dir[0] * HL, by = tip[1] - dir[1] * HL; return `<path d="M${tip[0]} ${tip[1]} L${S.n(bx - dir[1] * HW)} ${S.n(by + dir[0] * HW)} L${S.n(bx + dir[1] * HW)} ${S.n(by - dir[0] * HW)} z" fill="${st}"/>`; };
    const n = P.length, endDir = unit(P[n - 2], P[n - 1]), startDir = unit(P[1], P[0]);
    const Q = P.map(p => p.slice());
    if (o.head !== false) { Q[n - 1] = [P[n - 1][0] - endDir[0] * (HL - 1), P[n - 1][1] - endDir[1] * (HL - 1)]; }
    if (o.both) { Q[0] = [P[0][0] - startDir[0] * (HL - 1), P[0][1] - startDir[1] * (HL - 1)]; }
    let d = `M${S.n(Q[0][0])} ${S.n(Q[0][1])}`;
    for (let i = 1; i < n - 1; i++) {
      const a = Q[i - 1], b = Q[i], c = Q[i + 1], r1 = Math.min(r, dist(a, b) / 2), r2 = Math.min(r, dist(b, c) / 2), u1 = unit(a, b), u2 = unit(b, c);
      d += ` L${S.n(b[0] - u1[0] * r1)} ${S.n(b[1] - u1[1] * r1)} Q${b[0]} ${b[1]} ${S.n(b[0] + u2[0] * r2)} ${S.n(b[1] + u2[1] * r2)}`;
    }
    d += ` L${S.n(Q[n - 1][0])} ${S.n(Q[n - 1][1])}`;
    let g = `<path d="${d}" fill="none" stroke="${st}" stroke-width="${sw}"${o.dash ? ' stroke-dasharray="6 5"' : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
    if (o.head !== false) g += head(P[n - 1], endDir);
    if (o.both) g += head(P[0], startDir);
    if (o.label) {
      let best = 0, bi = 0; for (let i = 0; i < n - 1; i++) { const L = dist(P[i], P[i + 1]); if (L > best) { best = L; bi = i; } }
      const mx = (P[bi][0] + P[bi + 1][0]) / 2 + (o.lx || 0), my = (P[bi][1] + P[bi + 1][1]) / 2 + (o.ly || 0), ls = o.ls || 12, tw = Math.max(20, artTw(o.label, ls) + 12);
      g += `<rect x="${S.n(mx - tw / 2)}" y="${S.n(my - ls * 0.8 - 3)}" width="${S.n(tw)}" height="${S.n(ls * 1.3 + 6)}" rx="6" fill="var(--paper)" stroke="var(--rule)" stroke-width="1"/>` + S.text(S.n(mx), S.n(my + ls * 0.35), o.label, { size: ls, anchor: 'middle', mw: Math.round(tw - 6), dim: 1 });
    }
    return g;
  },
  n(v) { return Math.round(v * 10) / 10; },
  num(x, y, n, o = {}) { const st = (ART_K[o.k || 'key'])[0]; return `<circle cx="${x}" cy="${y}" r="${o.r || 11}" fill="${st}"/>` + S.text(x, y + 4.5, String(n), { size: 12.5, b: 1, anchor: 'middle', fill: '#fff' }); },
  coin(x, y, r, str, o = {}) { const [st, fi] = ART_K[o.k || 'warn']; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fi}" stroke="${st}" stroke-width="1.6"/>` + S.text(x, y + 4.5, str, { size: Math.min(13, r), b: 1, anchor: 'middle', mono: 1, mw: Math.round(r * 1.7) }); },
  icon(name, cx, cy, size = 28, k = 'plain') {
    const st = (ART_K[k] || ART_K.plain)[0], sc = size / 24, sw = Math.max(1.5, size / 15) / sc;
    return `<g transform="translate(${S.n(cx - size / 2)} ${S.n(cy - size / 2)}) scale(${S.n(sc * 1000) / 1000})" fill="none" stroke="${st}" stroke-width="${S.n(sw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round">${ART_ICONS[name] || ''}</g>`;
  },
  /* even columns: S.cols(left, totalWidth, count, gap) -> [{x, w}, ...] */
  cols(x0, total, n, gap = 20) { const w = (total - gap * (n - 1)) / n; return Array.from({ length: n }, (_, i) => ({ x: S.n(x0 + i * (w + gap)), w: S.n(w) })); },
  /* a chain of blocks joined by short arrows: S.blocks(x, y, ['区块 1', ...], { w, h, gap, k, sub: [...] }) */
  blocks(x, y, labels, o = {}) {
    const w = o.w || 90, h = o.h || 46, gap = o.gap || 28; let g = '';
    labels.forEach((t, i) => {
      const kk = Array.isArray(o.k) ? o.k[i] : o.k;
      g += S.box(x + i * (w + gap), y, w, h, { k: kk || 'info', t, s: o.sub && o.sub[i] });
      if (i) g += S.arrow(x + i * (w + gap) - gap + 2, y + h / 2, x + i * (w + gap) - 2, y + h / 2, { k: 'plain', w: 1.8 });
    });
    return g;
  }
};
function art(title, w, h, parts, notes, aria, id) {
  const svg = `<svg class="fk-art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria || String(title).replace(/^一图看懂：/, ''))}">${parts.join('')}</svg>`;
  return figWrap(title, svg, notes).replace('class="mmd fig-html"', `class="mmd fig-html fk-artfig"${id ? ` data-art="${id}"` : ''}`);
}
/* shrink any text wider than its slot (data-mw) so CJK width guesses never overflow a box */
function fitArt(root) {
  $$('svg.fk-art text[data-mw]', root).forEach(t => {
    let len = 0; try { len = t.getBBox().width; } catch (e) { return; }
    const mw = +t.dataset.mw;
    if (len > mw && len > 0) { const fs = parseFloat(t.getAttribute('font-size')) || 13; t.setAttribute('font-size', Math.max(9, fs * mw / len).toFixed(2)); }
  });
  /* narrow screens: the figure keeps a readable minimum width and scrolls sideways, so say so */
  $$('.fk-artfig .fig-body', root).forEach(b => {
    const nx = b.nextElementSibling;
    if (b.scrollWidth > b.clientWidth + 4 && !(nx && nx.classList.contains('fk-scrollhint'))) b.insertAdjacentHTML('afterend', '<div class="fk-scrollhint">← 左右滑动查看完整图 →</div>');
  });
}

/* readable diagrams: draw a flowchart in both directions and keep the one that costs the reader least (small text, sideways scrolling, height);
   a process that is still hard to read becomes numbered cards (fkFlow); whatever shrinks below MMD_FLOOR is shown at MMD_FLOOR with horizontal scroll. */
const MMD_FLOOR = 0.75, MMD_COMFORT = 640;
const mmdCost = m => (m.s < MMD_FLOOR ? 2 + (MMD_FLOOR - m.s) * 4 : 0) + (1 - Math.max(m.s, MMD_FLOOR)) * 4 + Math.max(0, m.h * Math.max(m.s, MMD_FLOOR) - MMD_COMFORT) / 220;
const mmdPoor = m => mmdCost(m) > 0.6;
function mmdFlip(src) {
  return src.replace(/^(\s*(?:flowchart|graph)\s+)(LR|RL|TB|TD|BT)/, (m, a, d) => a + ({ LR: 'TB', RL: 'TB', TB: 'LR', TD: 'LR', BT: 'LR' }[d]));
}
/* node classes usable in any flowchart / state diagram: A:::key  B:::risk  C:::ok  D:::warn (colors follow the theme) */
function mmdStyle(src) {
  if (!(/:::\w/.test(src) || /^\s*class\s+[\w,]+\s+(key|risk|ok|warn)\s*$/m.test(src)) || !/^\s*(flowchart|graph|stateDiagram)/.test(src)) return src;
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
  const def = (n, f, s) => `\n  classDef ${n} fill:${v(f)},stroke:${v(s)},stroke-width:2px,color:${v('--ink')}`;
  return src.replace(/\s+$/, '') + def('key', '--accent-soft', '--accent') + def('risk', '--risk-soft', '--risk') + def('ok', '--ok-soft', '--ok') + def('warn', '--warn-soft', '--warn');
}
function mmdMeasure(svg, avail) {
  const m = svg.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/);
  const w = m ? +m[1] : avail, h = m ? +m[2] : 0, s = Math.min(1, avail / w);
  return { w, h, s, shownH: h * s };
}
async function mmdRender(src, avail) {
  const a = (await mermaid.render('mmd' + (++mmdSeq), src)).svg;
  let best = { svg: a, ...mmdMeasure(a, avail), flipped: false };
  if (/^\s*(flowchart|graph)\s+(LR|RL|TB|TD|BT)/.test(src) && mmdCost(best) > 0.2) {
    try {
      const b = (await mermaid.render('mmd' + (++mmdSeq), mmdFlip(src))).svg, mb = mmdMeasure(b, avail);
      if (mmdCost(mb) < mmdCost(best) - 0.15) best = { svg: b, ...mb, flipped: true };
    } catch (e) { $$('#dmmd' + mmdSeq).forEach(n => n.remove()); }
  }
  return best;
}
async function renderDiagrams(root) {
  const bodies = $$('.mmd-body', root);
  if (!bodies.length) return;
  if (document.fonts && document.fonts.status === 'loading') await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);   // measure text with the final font
  let mmOk = mmdReady;
  for (const b of bodies) {
    if (!b.isConnected) return;                    // the reader has moved on
    const src = H.mmd[+b.dataset.k], fig = b.closest('figure');
    fig.classList.remove('ready', 'wide', 'fig-html', 'fk-flowfig'); delete fig._svg;
    const fk = fkFromMermaid(src);                 // simple chains and sequences become HTML cards / swimlanes
    if (fk) { b.innerHTML = fk.html; fig.classList.add('fig-html', 'fk-' + fk.kind); continue; }
    if (!mmOk) { await loadMermaid().catch(() => {}); mmOk = mmdReady || mmdInit(); }
    if (!mmOk) { b.innerHTML = `<pre class="mmd-fallback">${esc(src)}</pre>`; continue; }
    try {
      const avail = Math.max(240, b.clientWidth - 28);
      const r = await mmdRender(mmdStyle(src), avail);
      fig.classList.add('ready');
      const zm = $('.zoom', fig); if (zm) { zm.tabIndex = 0; zm.setAttribute('role', 'button'); }
      const flow = mmdPoor(r) && fkFlow(src);        // too wide or too tall to read: numbered cards, the drawn graph stays one click away
      if (flow) { b.innerHTML = flow; fig._svg = r.svg; fig.classList.add('fk-flowfig'); continue; }
      b.innerHTML = r.svg;
      const svg = $('svg', b);
      if (svg && r.s < MMD_FLOOR) {                 // never shrink text below ~75%: scroll sideways instead
        svg.style.maxWidth = 'none';
        svg.style.width = Math.round(r.w * MMD_FLOOR) + 'px';
        svg.style.height = 'auto';
        fig.classList.add('wide');
      }
    } catch (e) {
      b.innerHTML = `<pre class="mmd-fallback">${esc(src)}</pre>`;
      console.warn('mermaid', e);
      $$('#dmmd' + mmdSeq).forEach(n => n.remove());
    }
  }
}

/* ---------- diagram viewer (pan + zoom) ---------- */
const V = { s: 1, x: 0, y: 0, w: 0, h: 0 };
function vApply() { $('#vStage').style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})`; $('#vZoom').textContent = Math.round(V.s * 100) + '%'; }
function vFit() { const p = $('#vPort').getBoundingClientRect(); V.s = Math.min((p.width - 40) / V.w, (p.height - 40) / V.h, 3); V.x = (p.width - V.w * V.s) / 2; V.y = (p.height - V.h * V.s) / 2; vApply(); }
function vZoomAt(f, cx, cy) { const ns = Math.max(.2, Math.min(6, V.s * f)); V.x = cx - (cx - V.x) * ns / V.s; V.y = cy - (cy - V.y) * ns / V.s; V.s = ns; vApply(); }
function openViewer(fig) {
  let svg = $('.mmd-body svg', fig);
  if (!svg && fig._svg) { const t = document.createElement('template'); t.innerHTML = fig._svg; svg = t.content.querySelector('svg'); }
  if (!svg) return;
  const clone = svg.cloneNode(true);
  const vb = svg.viewBox && svg.viewBox.baseVal;
  V.w = (vb && vb.width) || svg.getBoundingClientRect().width; V.h = (vb && vb.height) || svg.getBoundingClientRect().height;
  clone.setAttribute('width', V.w + 24); clone.setAttribute('height', V.h + 24); clone.style.maxWidth = 'none';
  V.w += 24; V.h += 24;
  $('#vStage').innerHTML = ''; $('#vStage').appendChild(clone);
  $('#vTitle').textContent = $('.mmd-title span', fig).textContent;
  V.back = document.activeElement;
  $('#viewer').hidden = false; document.body.style.overflow = 'hidden';
  vFit(); $('#vClose').focus();
}
function closeViewer() { $('#viewer').hidden = true; document.body.style.overflow = ''; if (V.back && V.back.isConnected) V.back.focus({ preventScroll: true }); }
function initViewer() {
  document.addEventListener('click', e => { const b = e.target.closest('figure.mmd.ready'); if (b && !e.target.closest(b.classList.contains('fk-flowfig') ? 'figcaption,.mmd-body' : 'figcaption')) openViewer(b); });
  let rw = innerWidth, rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - rw) < 60) return; rw = innerWidth; renderDiagrams($('#view')); }, 250); });   // rotated phone, resized window: choose the layout again
  $('#vClose').onclick = closeViewer; $('#vFit').onclick = vFit;
  const ctr = () => { const p = $('#vPort').getBoundingClientRect(); return [p.width / 2, p.height / 2]; };
  $('#vIn').onclick = () => vZoomAt(1.25, ...ctr()); $('#vOut').onclick = () => vZoomAt(.8, ...ctr());
  const port = $('#vPort'); let drag = null; const pts = new Map(); let pinch = 0;
  port.addEventListener('wheel', e => { e.preventDefault(); const r = port.getBoundingClientRect(); if (e.ctrlKey || e.metaKey) vZoomAt(e.deltaY < 0 ? 1.12 : .89, e.clientX - r.left, e.clientY - r.top); else { V.x -= e.deltaX; V.y -= e.deltaY; vApply(); } }, { passive: false });
  port.addEventListener('pointerdown', e => { port.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; });
  port.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const r = port.getBoundingClientRect(); if (pinch) vZoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; return; }
    if (drag) { V.x += e.clientX - drag[0]; V.y += e.clientY - drag[1]; drag = [e.clientX, e.clientY]; vApply(); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) drag = null; };
  port.addEventListener('pointerup', up); port.addEventListener('pointercancel', up);
  port.addEventListener('dblclick', e => { const r = port.getBoundingClientRect(); vZoomAt(1.6, e.clientX - r.left, e.clientY - r.top); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.zoom[role=button]')) { e.preventDefault(); openViewer(e.target.closest('figure')); return; } if ($('#viewer').hidden) return; if (e.key === 'Escape') closeViewer(); if (e.key === '+' || e.key === '=') vZoomAt(1.25, ...ctr()); if (e.key === '-') vZoomAt(.8, ...ctr()); if (e.key === '0') vFit(); });
}

/* ---------- search ----------
   Titles and descriptions answer at once; the full text follows (split build: search.js, loaded on first use). */
let IDX = null, idxWait = null, FIND = null;
function loadIndex() {
  return idxWait ||= (H.split ? loadScript('search.js?v=' + H.split) : new Promise(r => setTimeout(r, 30)).then(() => { H.text = Object.fromEntries(H.ch.filter(isSearched).map(c => [c.id, plainText(pageHtml(c))])); }))
    .then(() => { IDX = H.ch.filter(c => H.text[c.id]).map(c => [c.id, H.text[c.id].toLowerCase()]); }, e => { idxWait = null; throw e; });
}
const isSearched = c => !['desk', 'review', 'glossary', 'labs'].includes(c.id);
const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
function markWords(s, ws) {   // escape first, then mark, longest word first
  const re = new RegExp('(' + ws.slice().sort((a, b) => b.length - a.length).map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return esc(s).replace(re, '<mark>$1</mark>');
}
function searchHits(ws) {
  const phrase = ws.join(' '), text = IDX && Object.fromEntries(IDX);
  const pages = H.ch.map(c => {
    const t = c.title.toLowerCase(), d = (c.desc || '').toLowerCase(), b = (text && text[c.id]) || '';
    if (!ws.every(w => t.includes(w) || d.includes(w) || b.includes(w))) return null;
    let score = t.includes(phrase) ? 60 : 0;
    for (const w of ws) { score += (t.includes(w) ? 40 : 0) + (d.includes(w) ? 12 : 0); let n = 0; for (let i = b.indexOf(w); i >= 0 && n < 20; i = b.indexOf(w, i + w.length)) n++; score += n; }
    if (isAux(c) || c.kind === 'interview') score *= .6;   // lessons first, then quizzes and interview banks
    let i = b.indexOf(phrase); if (i < 0) i = b.indexOf(ws.find(w => b.includes(w)) ?? '\0');
    const raw = i < 0 ? c.desc || '' : H.text[c.id].slice(Math.max(0, i - 24), i + 60);
    return { id: c.id, code: c.code, title: c.title.replace(c.code + ' ', ''), raw, score };
  }).filter(Boolean);
  const labs = Object.entries(H.labs).filter(([, L]) => { const s = (L.title + ' ' + L.desc).toLowerCase(); return ws.every(w => s.includes(w)); }).map(([id, L]) => ({ id: 'lab-' + id, code: 'LAB', title: L.title, raw: L.desc, score: 15 }));
  return [...pages, ...labs].sort((a, b) => b.score - a.score);
}
function search(q) {
  const box = $('#results'), ws = words(q);
  if (!ws.length) { box.hidden = true; $('#navGroups').hidden = false; return; }
  const hits = searchHits(ws), phrase = ws.join(' '), seen = new Set();
  const terms = H.terms.map(x => ({ x, n: [x.t, x.en].map(s => plainText(String(s || '')).toLowerCase()) })).filter(({ n }) => n.some(s => s.includes(phrase)))
    .sort((a, b) => Math.min(...a.n.filter(s => s.includes(phrase)).map(s => s.length)) - Math.min(...b.n.filter(s => s.includes(phrase)).map(s => s.length)))
    .filter(({ x }) => !seen.has(x.t) && seen.add(x.t)).slice(0, 2);
  box.innerHTML = `<div class="small muted" role="status" style="padding:0 8px">${IDX ? `找到 ${hits.length} 处${hits.length > 30 ? '，显示最相关的 30 处' : ''}` : '正在加载全文，先显示标题匹配…'}</div>`
    + terms.map(({ x }) => `<a class="result term" href="#${x.ch}"><b>术语 · ${markWords(plainText(x.t), ws)}${x.en ? ` <span>${esc(plainText(x.en))}</span>` : ''}</b><span>${esc(plainText(x.d))}</span></a>`).join('')
    + hits.slice(0, 30).map(h => `<a class="result" href="#${h.id}" data-find><b>${h.code} ${markWords(h.title, ws)}</b><span>${markWords(h.raw, ws)}…</span></a>`).join('')
    + (hits.length || !IDX ? '' : '<div class="muted small" style="padding:8px">没有结果。减少关键词，或换一个说法；多个词用空格隔开，会找同时包含它们的文章。</div>');
  box.hidden = false; $('#navGroups').hidden = true;
  if (!IDX) loadIndex().then(() => { if ($('#q').value === q) search(q); }, () => { const s = $('[role=status]', box); if (s) s.textContent = '全文加载失败，只显示标题匹配。'; });
}
function initSearch() {
  const q = $('#q'), box = $('#results'); let t;
  const links = () => $$('a', box);
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => search(q.value), 120); });
  q.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') { q.value = ''; search(''); q.blur(); }
    if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); clearTimeout(t); search(q.value); const a = links()[0]; if (a) e.key === 'Enter' ? a.click() : a.focus(); }
  });
  box.addEventListener('keydown', e => {
    const l = links(), i = l.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (l[i + 1] || l[i]).focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (l[i - 1] || q).focus(); }
    if (e.key === 'Escape') { q.focus(); }
  });
  box.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return;
    if (a.dataset.find != null) { FIND = [words(q.value).join(' '), ...words(q.value)]; if (a.getAttribute('href') === location.hash) { render(location.hash.slice(1), { find: FIND }); FIND = null; } }
    q.value = ''; search('');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); $('#menuBtn').focus(); }
    const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea,select');
    if (slash || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); if ($('#viewer').hidden) { setMenu(true); q.focus(); q.select(); } }
  });
}
