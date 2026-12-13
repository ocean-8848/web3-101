/* ---------- core: registry, content helpers, router, diagrams, search ---------- */
const H = { ch: [], byId: {}, labs: {}, mmd: [], terms: [] };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let CUR = null; // chapter id while chapter files load (for terms)

/* Ids are the displayed numbers: module mNN is MNN, article mNN-K is MNN.K, mNN-sum / mNN-quiz close the module.
   To insert an article, give it the next number and shift the ones after it (update links with the same id map). */
/* old ids that are no longer pages: the hash is redirected */
const ALIAS = {'m17-4': 'm17-3', 'm17-5': 'm17-3', 'm17-6': 'm17-3', 'm17-7': 'm17-3', 'm17-8': 'm17-3', 'm17-9': 'm17-3', 'm18-3': 'm23-3', 'm19-3': 'm25-2', 'm19-4': 'm22-1', 'm19-5': 'm21-3', 'm20-4': 'm18-2', 'm20-5': 'm20-2', 'm22-3': 'm25-4', 'm24-4': 'm22-2', 'm25-5': 'm21-6', 'm01-50': 'm01-10', 'm02-50': 'm02-6', 'm02-62': 'm02-10', 'm02-66': 'm02-11', 'm02-67': 'm02-12', 'm02-69': 'm02-13', 'm07-8': 'm03-8', 'm07-9': 'm03-9', 'm07-10': 'm03-10', 'm07-50': 'm03-11', 'm07-60': 'm03-12', 'm05-50': 'm04-9', 'm05-69': 'm04-11', 'm05-72': 'm04-12', 'm05-73': 'm04-13', 'm05-74': 'm04-14', 'm02-63': 'm05-4', 'm02-64': 'm05-5', 'm02-60': 'm05-6', 'm02-61': 'm05-7', 'm02-65': 'm05-8', 'm02-68': 'm05-10', 'm02-70': 'm05-11', 'm05-60': 'm06-1', 'm05-61': 'm06-2', 'm05-62': 'm06-3', 'm05-63': 'm06-4', 'm05-75': 'm06-5', 'm05-12': 'm06-7', 'm05-70': 'm06-8', 'm05-64': 'm06-9', 'm05-65': 'm06-10', 'm05-68': 'm06-11', 'm05-71': 'm06-13', 'm03-50': 'm08-11', 'm03-60': 'm08-12', 'm03-70': 'm15-1', 'm04-70': 'm09-1', 'm04-50': 'm09-12', 'm04-80': 'm15-2', 'm04-71': 'm10-1', 'm04-72': 'm10-2', 'm04-73': 'm10-3', 'm04-74': 'm10-4', 'm04-75': 'm10-5', 'm04-76': 'm10-6', 'm04-77': 'm10-7', 'm04-78': 'm10-8', 'm04-79': 'm15-3', 'm08-50': 'm11-12', 'm08-60': 'm11-13', 'm08-61': 'm11-14', 'm08-70': 'm15-4', 'm05-66': 'm12-4', 'm05-67': 'm12-5', 'm11-70': 'm15-5', 'm06-60': 'm13-8', 'm06-50': 'm13-10', 'm06-70': 'm15-6', 'm09-70': 'm15-7'};
/* parts of the book, by displayed module number */
const BOOK_PARTS = [{ name: '第一部分 · 公共基础', from: 0, to: 7 }, { name: '第二部分 · 应用领域', from: 8, to: 14 }, { name: '第三部分 · 工程实践', from: 15, to: 16 }, { name: '第四部分 · 求职面试', from: 17, to: 26 }];
const isFoundation = c => c.modNo <= 7;
/* pages that close a module (summary, stage quiz) are not articles; interview pages (M17–M25) are question banks and role guides */
const isAux = c => c.kind === 'stage' || c.kind === 'summary';
/* pages that count as reading: articles and stage quizzes, not summaries or interview banks */
const isReading = c => !!(c.mod && c.sub > 0 && c.kind !== 'summary' && c.kind !== 'interview' && c.modNo < 17);
/* pages that count toward progress: everything in a module except summaries, and nothing from part 4 (M17–M25) */
const isCounted = c => !!(c.mod && c.kind !== 'summary' && c.modNo < 17);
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
  const rank = c => c.id === 'home' ? [0, 0, 0] : c.mod ? [1, c.modNo, c.sub] : [2, c.id === 'labs' ? 0 : 1, 0];
  H.ch.sort((a, b) => { const x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
}

/* per-viewer progress (convenience only; page works without storage) */
const DONE = (() => { try { return new Set(JSON.parse(localStorage.getItem('w3hb-done') || '[]')); } catch (e) { return new Set(); } })();
function setDone(id, v) { v ? DONE.add(id) : DONE.delete(id); try { localStorage.setItem('w3hb-done', JSON.stringify([...DONE])); } catch (e) {} updateProgress(); }
function updateProgress() {
  $$('.navlink').forEach(a => a.classList.toggle('done', DONE.has(a.dataset.id)));
  $$('[data-prog]').forEach(s => { const list = H.ch.filter(c => c.mod === s.dataset.prog && c.kind !== 'summary'); const n = list.filter(c => DONE.has(c.id)).length; s.textContent = n ? `${n}/${list.length}` : list.length + ' 篇'; s.classList.toggle('full', n === list.length); });
  const all = H.ch.filter(isCounted), n = all.filter(c => DONE.has(c.id)).length;
  const t = $('#progAll'); if (t) t.textContent = `已学完 ${n} / ${all.length} 篇`;
  const d = $('#deskCount'); if (d) d.textContent = `${n}/${all.length}`;
}

/* 学习站：最近打开的文章与阶段测验成绩（只存在本机浏览器，不上传） */
let LAST = (() => { try { return localStorage.getItem('w3hb-last') || ''; } catch (e) { return ''; } })();
function setLast(id) { LAST = id; try { localStorage.setItem('w3hb-last', id); } catch (e) {} }
const QUIZ = (() => { try { return JSON.parse(localStorage.getItem('w3hb-quiz') || '{}'); } catch (e) { return {}; } })();
function setQuiz(mod, r, n) {
  const prev = QUIZ[mod];
  if (prev && prev.n === n && prev.r >= r) return; // keep the best attempt
  QUIZ[mod] = { r, n, t: Date.now() };
  try { localStorage.setItem('w3hb-quiz', JSON.stringify(QUIZ)); } catch (e) {}
}
function quizInfo(mod) {
  const q = QUIZ[mod];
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
  if (!q.dataset.first) q.dataset.first = ok ? 'ok' : 'bad';
  const sc = q.closest('[data-stage]');
  if (sc) {
    const all = $$('.quiz', sc), done = all.filter(x => x.dataset.first), right = done.filter(x => x.dataset.first === 'ok');
    const box = $('[data-stscore]', sc);
    if (done.length === all.length && sc.dataset.stage) setQuiz(sc.dataset.stage, right.length, all.length);
    box.innerHTML = done.length < all.length ? `已作答 ${done.length} / ${all.length} 题，首答正确 ${right.length} 题。`
      : `<b>完成：首答正确 ${right.length} / ${all.length}（${Math.round(right.length / all.length * 100)}%）。</b>${right.length / all.length >= 0.8 ? '已达到 80% 过关线，可以进入下一个模块。' : '未到 80% 过关线：按每题解析里的“复习”链接回看对应文章，再做一次。'}`;
    box.className = 'stscore ' + (done.length < all.length ? '' : right.length / all.length >= 0.8 ? 'ok' : 'bad');
  }
});
/* stage quiz: one page per module, listed last in the module. list items: { q, o, a, why, ref: 'article id' } */
function stageQuiz(mod, list) {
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
const IQ_HOW = '<li>先只看题目，自己出声答 1–2 分钟，再点开对照要点。</li><li>要点是“必须说到的点”，不是标准答案。用自己的话、结合自己的项目说出来。</li><li>答不上来，按“复习”链接回原文。追问是面试官最常接的下一句，也要准备。</li>';
const iqStats = list => { const cnt = (k, v) => list.filter(x => x[k] === v).length; return `${list.length} 题 · 难度 ${IQ_LV.map(l => `${l} ${cnt('lv', l)}`).join(' / ')} · ${IQ_TYPE.map(t => `${t} ${cnt('type', t)}`).filter(s => !/ 0$/.test(s)).join(' / ')}`; };
/* question cards; a new h3 whenever sub changes. o.n: running counter shared across calls, o.h: heading tag for sub */
function iqCards(list, o = { n: 0 }) {
  let sub = '';
  return list.map(x => {
    const h = x.sub && x.sub !== sub ? `<${o.h || 'h3'}>${x.sub}</${o.h || 'h3'}>` : ''; sub = x.sub || sub;
    return h + `<details class="ex iq"><summary><span class="mono">Q${++o.n}</span> ${x.q}<span class="iqt"><span class="iqlv iqlv-${IQ_LV.indexOf(x.lv)}">${x.lv}</span><span>${x.type}</span></span></summary><div class="ex-a"><div class="iqk">答题要点</div><ol>${x.pts.map(p => `<li>${p}</li>`).join('')}</ol><div class="iqk">常见追问</div><ul>${x.fu.map(p => `<li>${p}</li>`).join('')}</ul><div class="iqk">最容易答错</div><p>${x.trap}</p>${refLinks(x.ref) ? `<div class="pit-src">复习：${refLinks(x.ref)}</div>` : ''}</div></details>`;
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
${steps([`先刷 ${chLink('m17-1')}：所有岗位都会问的基础题。`, '再答通上一节这个方向的通用题。', `看 ${chLink('m17-3')} 里目标行业的一节，答通本行业通用题。`, '进入你的岗位篇：先看岗位画像和面试流程，按两周或四周路线备考，最后做实操题和模拟面试。', `想换岗位或比较方向，看 <a href="#roles">岗位能力地图</a>。`])}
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
  return `<strong>最顺的转入背景</strong>：${e.from}<br><strong>最被认可的证明</strong>：${e.proof}<br><strong>第一步</strong>：${e.first}<br><span class="small muted">其他可以独立验证的证明方式，见 <a href="#m17-2">M17.2</a> 第 6 节。</span>`;
}
/* when the title cards were last checked against live job ads; update after running tools/jobcheck.js. _ is the default, per-guide ids override it */
const CARDS_CHECKED = { _: '2026-12' };
function titleCards(def) {
  const T = def.titles;
  return `<p>招聘时，这个岗位族很少用本篇标题这个名字，而是按下面 ${T.length} 个具体岗位分别招人。先用这张表找到和你经历最接近的一个，再看它的岗位卡。每张卡都从至少 3 份近 12 个月的真实 JD 归纳，来源在卡片末尾。</p>
<p class="small muted">岗位卡最后核对：${CARDS_CHECKED[def.id] || CARDS_CHECKED._}。招聘信息变化快，卡片里的 JD 可能已经关闭；投递前以公司官网招聘页为准。</p>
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
<p class="small muted">来源 JD：${t.src.map(([a, u, d]) => extA(a + '（' + d + '）', u)).join('、')}</p>`).join('')}`;
}
function roleGuide(def) {
  const list = def.list;
  addCh({ id: def.id, kind: 'interview', role: def.role, rg: def, track: [(roleOf(def.role) || {}).tr], nav: def.nav, title: def.title, desc: def.desc, iq: list, html: () => {
    const r = roleOf(def.role), d = r.dom, trName = (TRACKS.find(t => t.id === r.tr) || {}).name || '';
    const ans = h => typeof h.ans === 'function' ? h.ans() : h.ans;
    let hn = 0; const H2 = t => `<h2>${++hn}. ${t}</h2>`;
    return `<h1>${def.title}</h1>
<div class="meta"><div class="k">这一篇帮你</div><ol><li>看懂这个岗位招什么人、JD 里每句话面试时怎么考。</li><li>知道面试有几轮、每轮在哪里刷人，按两周或四周路线备考。</li><li>刷 ${list.length} 道高频题，练一道完整的实操题和一轮模拟面试，面试前逐项自检。</li></ol>
<div>方向：<a href="#${d.mod}">${d.mod.toUpperCase()} ${d.name}</a> · 所在行业：${indNames(r)} · 招聘量：${r.freq} · 学习路线：${trName} · 本篇 ${iqStats(list)}</div></div>
${H2('岗位画像')}
<p><strong>${r.n}</strong>（${r.en}）：${r.what}</p>
${tbl(['要求', '内容'], [['必备', `<ul>${r.req.map(x => `<li>${x}</li>`).join('')}</ul>`], ['加分', r.plus.join('；')], ['学完应该能', `<ul>${r.can.map(x => `<li>${x}</li>`).join('')}</ul>`], ['没有 Web3 经历时', entryHtml(r)]])}
<h3>JD 怎么读</h3>
<p>招聘要求里的每一句，面试时都会变成具体的问题。左边是 JD 的常见写法，中间是面试官实际会怎么考，右边是你能拿出来的证明。</p>
${tbl(['JD 里常见的写法', '面试实际怎么考', '你拿什么证明'], def.jd)}
${def.titles ? H2('真实岗位拆解') + titleCards(def) : ''}
${H2('面试流程')}
${tbl(['轮次', '形式与时长', '考什么', '常见刷人点'], def.rounds)}
${def.roundsNote || ''}
${H2('备考路线')}
<p>两条路线二选一：已经有相关工作经验、只差补齐 Web3 部分的，用两周版；转行或基础薄弱的，用四周版。每一步都对应本手册的文章。</p>
<h3>两周冲刺版</h3>
${tbl(['时间', '做什么', '读哪几篇'], def.plan.w2.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
<h3>四周扎实版</h3>
${tbl(['时间', '做什么', '读哪几篇'], def.plan.w4.map(([t, w, ids]) => [t, w, chLinks(ids) || '—']))}
${H2('高频题')}
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}<li>本篇之外，还要刷 ${chLink('m17-1')}、<a href="#${d.mod}">${d.mod.toUpperCase()} 总览</a>里这个方向的通用题，以及 ${chLink('m17-3')} 里目标行业的通用题。</li></ol><div>本篇 ${iqStats(list)}</div></div>
${iqCards(list)}
${H2('实操题示范')}
<p>笔试、在线编程或现场白板最常考的形式。先按建议用时自己做一遍，再看参考解，最后按评分点给自己打分。</p>
${def.hands.map((h, i) => `<h3>${i + 1}. ${h.t}</h3><p class="small muted">建议用时：${h.time}</p>${h.prompt}<details class="ex"><summary>参考解与讲解</summary><div class="ex-a">${ans(h)}</div></details><div class="iqk">评分点</div><ul>${h.rubric.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}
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
<p class="small muted">面经与流程：${def.sources.map(([t, u]) => extA(t, u)).join('、')}。招聘信息样例：${r.src.map(([t, u]) => extA(t, u)).join('、')}。招聘页随时会下线，流程因公司和职级而异。</p>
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
    const pts = se.pts.filter(p => isFinite(p[1]));
    if (!pts.length) return;
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(Math.max(y0, Math.min(y1, p[1]))).toFixed(1)}`).join('');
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
/* reading minutes: Chinese ~400 chars/min, English ~200 words/min, code ~15 lines/min, + time for diagrams, labs and quizzes */
function minutesOf(c) {
  if (c._mins) return c._mins;
  const html = typeof c.html === 'function' ? c.html() : c.html;
  let codeLines = 0;
  for (const m of html.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)) codeLines += m[1].split('\n').length;
  const text = html.replace(/<pre><code>[\s\S]*?<\/code><\/pre>/g, ' ').replace(/<[^>]+>/g, ' ');
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (text.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z][\w-]*/g) || []).length;
  const mm = (html.match(/class="mmd"/g) || []).length, labs = (html.match(/data-lab="/g) || []).length, qz = (html.match(/class="quiz"/g) || []).length;
  const raw = cjk / 400 + words / 200 + codeLines / 15 + mm * 1 + labs * 4 + qz * 0.5;
  return (c._mins = Math.max(5, Math.round(raw / 5) * 5));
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
      { id: 'm18-1', n: '钱包后端开发工程师', ind: ['wallet', 'cex'], en: 'Wallet Backend Engineer · Software Engineer, Blockchain Platform · Software Engineer, Financial Integrity · Onchain Data Engineer · Backend Engineer, Wallet Infrastructure', tr: 'backend', freq: '多',
        what: '交易所和钱包 / 托管公司都用“钱包后端开发工程师”这个标题招人，侧重点不同：交易所钱包组管充值、提币、热钱包、归集和资金对账，核心是钱不重不漏；钱包公司（自托管钱包 App、嵌入式钱包与钱包即服务 WaaS）管多链资产与交易历史、交易构建与状态跟踪、交易模拟与风险提示。两边共用一套底子：多链 RPC 与扫块、重组、nonce 与 Gas、签名服务隔离。招聘时还会单独拆出公链接入、资金对账、多链解析、钱包基础设施几类岗，见本篇的岗位卡。',
        req: ['Java（Spring）或 Go 为主，部分团队用 Node.js（TypeScript）或 Rust；熟悉高并发、幂等、重试、消息队列和分布式锁', 'MySQL / PostgreSQL、Redis、Kafka', '多链 RPC 集成与区块、交易解析：EVM 为主，加 Tron、Solana 或 BTC；会处理重组、卡单和对账（资深岗常写成加分项：后端功底扎实可以入职后补链上知识）', '3–5 年以上后端经验，资深岗 5 年以上'],
        plus: ['MPC、多签、HSM、TEE 等签名与密钥方案', '交易模拟与风险提示、EIP-712 签名解析', '账户抽象（ERC-4337、EIP-7702）与 Gas 代付', '地址风险检测（KYT）', '日常使用 AI 编程工具并能审查它的输出（2025–2026 年的 JD 里越来越常见）'],
        test: '交易所常问卡单、重复入账、重组、nonce 管理和对账差额这类线上问题，再加一道提币系统或签名服务设计；钱包公司常问首页资产和历史怎么在多链上快速又一致地查出来、RPC 上游不可靠怎么办，以及交易模拟和风险提示。',
        can: ['用 go-ethereum 扫块、识别充值并处理重组', '设计不重不漏的入账流程、提币状态机和多实例 nonce 分配', '设计带块号钉住和缓存的多供应商 RPC 网关与多链资产聚合服务', '从模拟日志算出资产变化并标出危险授权', '说清热钱包水位、归集成本和三方对账'],
        entry: { from: '支付、清结算、账务或高并发后端', proof: '一个多链扫块与入账服务（处理重组、确认数和幂等），加提币的 nonce 分配与卡单加速，附故障演练记录和压测结果', first: '做 <a href="#m15-1">M15.1 托管钱包</a> 的充值监听与提现队列，再按 <a href="#m01-9">M01.9</a> 补对账' },
        mods: ['m08', 'm01', 'm09', 'm04', 'm06'], proj: ['m01-10', 'm15-1', 'm08-11', 'm04-9'],
        src: [['OKX · Staff/Senior Java Engineer, OKX Web3 Wallet', 'https://job-boards.greenhouse.io/okx/jobs/7821268003'], ['Bybit · Lead Blockchain Development Engineer (Java)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947347101'], ['头部交易所 · 资深钱包后端开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1178'], ['区块链基础设施公司 · 资深钱包后端开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1027'], ['Coinbase · Senior Software Engineer, Financial Integrity', 'https://www.coinbase.com/careers/positions/8395582?gh_jid=8395582']] },
      { id: 'm18-2', n: 'Web3 后端开发工程师（DeFi）', ind: ['defi'], en: 'DeFi / Backend Engineer', tr: 'backend', freq: '中',
        what: '招聘分三类：DEX 聚合交易与路由后端、链上数据开发（索引器）、DeFi 协议后端（数据 API、金库服务）；目标是给前端和用户准确的报价与链上金融数据。',
        req: ['TypeScript / Node、Go、Rust 或 Python 之一，有生产后端经验', '懂 EVM 交易、事件、交易模拟，能处理重组和幂等', '懂 AMM、借贷和清算机制，金额全程用大整数'],
        plus: ['低延迟报价路由（p99 延迟、拆单优化）', 'The Graph、Ponder 等索引方案，PostgreSQL 与 GraphQL', '跨链与账户抽象'],
        test: '常见带回家作业是写一个小索引器；面试问聚合器报价、清算机器人设计、交易回滚和余额对不上的排查。',
        can: ['写一个能处理重组、可从头重放的索引器', '实现多池报价与拆单路由，并在返回前模拟', '算出一次清算扣除滑点、闪电贷费和 Gas 后的净利'],
        entry: { from: 'Go、Rust、TypeScript 或 Python 后端', proof: '一个能处理重组、可从头重放的索引器，或一个多池报价路由服务', first: '做 <a href="#m15-3">M15.3 AMM 池与拆单路由</a> 的链下路由部分' },
        mods: ['m10', 'm05', 'm01', 'm04'], proj: ['m10-7', 'm10-8', 'm15-3', 'm01-8'],
        src: [['1inch：Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b'], ['OKX：Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003'], ['Morpho：Staff Backend Engineer', 'https://jobs.ashbyhq.com/morpho/d420c03b-280a-4339-8f5f-2881de30eb0b']] }
    ] },
  { id: 'contract', name: '智能合约开发', mod: 'm19', learn: ['m02', 'm05', 'm06'], tracks: ['contract'], who: 'Uniswap、Aave、Lido、Ethena 等 DeFi 协议，Circle、Ondo 等稳定币与 RWA 公司，Solana、Sui、Aptos 生态项目，以及交易所和钱包的链上产品团队',
    what: '写、测、部署和升级链上合约。EVM 生态用 Solidity 和 Foundry；Solana 用 Rust（Anchor），Sui 和 Aptos 用 Move。合约部署后直接管钱，面试最看重安全意识：常见漏洞、权限与升级设计、测试和审计流程。',
    roles: [
      { id: 'm19-1', n: '智能合约开发工程师（EVM）', ind: ['defi'], en: 'Smart Contract Engineer · Protocol Engineer (DeFi) · Blockchain Engineer (Tokenization)', tr: 'contract', freq: '多',
        what: '按真实岗位分四类：DeFi 协议合约工程师、稳定币与 RWA 合约工程师、钱包与账户抽象合约工程师、合约加链下服务的区块链开发工程师；审计见 M21.1。',
        req: ['Solidity 与 EVM 原理（存储布局、调用语义、Gas）', 'Foundry：单元、模糊、不变量和 fork 测试', '可升级架构、多签与时间锁，Gas 优化', '资深岗常要 4 年以上 Solidity 生产经验，并有主网部署复杂合约系统的经历'],
        plus: ['DeFi 金库份额 / NAV 记账、借贷清算、预言机接入经验', 'Yul / 内联汇编，形式化验证（Certora、Halmos）', '第二门合约语言（Rust 或 Move）'],
        test: '常见流程是初筛、经理面、Solidity 现场编码或读代码、take-home（附测试）和协议设计深挖；要结合自己的项目讲设计取舍、测试策略和安全考虑。',
        can: ['用 Solidity 写出带权限、可暂停、可升级的合约', '用 Foundry 写单元、模糊和不变量测试，并用不变量证明偿付能力', '写可重复执行的部署脚本，完成升级演练和部署后检查', '读懂 AMM、借贷、金库的核心公式'],
        entry: { from: '后端开发（有测试习惯者最顺）', proof: '审计竞赛的有效提交，或一个带不变量测试和部署脚本的开源协议', first: '做 <a href="#m16">M16 综合毕业项目</a> 的金库合约，补齐不变量测试' },
        mods: ['m02', 'm05', 'm16'], proj: ['m05-9', 'm16-2', 'm16-3'],
        src: [['Uniswap Labs · Senior Smart Contract Engineer', 'https://jobs.ashbyhq.com/uniswap/9a047e27-54dd-44df-9c0c-4ca6bc2d57bf'], ['Ondo Finance · Blockchain Engineer', 'https://job-boards.greenhouse.io/ondofinance/jobs/4521614009'], ['PriorMarket · Staff Protocol Engineer, Smart Contracts', 'https://web3.career/staff-protocol-engineer-smart-contracts-priormarket/156416'], ['Crypto.com · Solidity 工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1254']] },
      { id: 'm19-2', n: 'Solana / Move 开发工程师', ind: ['defi'], en: 'Solana Program Engineer · Move Engineer', tr: 'contract', freq: '中',
        what: '招聘时分三种：Solana 程序工程师（Rust/Anchor）、Move 合约工程师（Sui/Aptos）、Solana 全栈工程师（程序 + 索引/keeper/前端）；Solana 岗远多于 Move，Move 方向的中文招聘很少。',
        req: ['Rust，用 Anchor 或原生写过并上线 Solana 程序（常见要求 2 年以上 Solana 程序经验）', 'SVM 运行时：账户模型、PDA 与 CPI、租金、交易大小与 CU 限制、ALT', 'SPL Token、Token-2022 与 ATA', '测试与安全：攻击用例、不变量、模糊测试，能配合审计', 'Move 方向：能力系统、Sui 对象模型或 Aptos 资源模型、包升级'],
        plus: ['Pinocchio 等零拷贝底层框架、CU 优化经验', 'Jupiter、Kamino、Orca、Meteora 等 Solana DeFi 协议经验', '跨链消息（Wormhole、LayerZero）与 Solidity 基础', '开源 Solana 程序或工具贡献'],
        test: '常问账户模型与 EVM 的差异、账户约束漏写会被怎样攻击、Token-2022 扩展对记账的影响；常见 take-home 是写一个 Anchor 金库或托管程序并附测试；Move 方向问能力、热土豆和包升级。',
        can: ['用 Anchor 写一个带 PDA 金库的程序，并为每条约束写失败用例', '说清 Solana 特有的漏洞类别和对应修法', '设计程序升级时的账户迁移方案', '说清 Move 如何防止资产复制，写出热土豆闪电贷'],
        entry: { from: 'Rust 后端或系统开发', proof: '一个带完整失败用例的开源 Anchor 程序，或给 Solana 生态工具的 PR', first: '做 <a href="#m06-7">M06.7</a> 的程序，为每条账户约束写一个失败用例' },
        mods: ['m06', 'm02', 'm05'], proj: ['m06-7', 'm06-8', 'm06-9'],
        src: [['Solana Foundation：Solana Program Engineer', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3'], ['Global Settlement Network：Senior Protocol Engineer (Move VM)', 'https://web3.career/senior-protocol-engineer-move-vm-globalsettlementnetwork/155675'], ['R3：Senior Engineer, Solana', 'https://careers.r3.com/jobs/8433229-senior-engineer-solana']] }
    ] },
  { id: 'frontend', name: '前端与客户端', mod: 'm20', learn: ['m03', 'm08'], tracks: ['frontend'], who: 'Uniswap、Hyperliquid、Polymarket 等 DApp 与交易产品，MetaMask、Phantom、OKX Wallet 等钱包，交易所的 Web3 产品线',
    what: '做用户直接接触的那一层：DApp 网页、交易界面、浏览器插件钱包和移动端钱包。和 Web2 前端相比，多了钱包连接、签名与交易状态、链上金额精度，以及前端安全（钓鱼签名、依赖包投毒）。',
    roles: [
      { id: 'm20-1', n: 'Web3 前端开发工程师', ind: ['defi'], en: 'Web3 Frontend Engineer', tr: 'frontend', freq: '中',
        what: '招聘上分两类：Web3 前端（DApp 方向）做连钱包、读写合约和交易状态；Web3 全栈从合约事件做到页面。做永续、预测市场订单簿和 K 线的交易前端单独成篇，见 M20.2。',
        req: ['React / Next.js、TypeScript，有上线过的产品', 'wagmi + viem（部分岗位仍写 ethers.js、web3.js）', '钱包集成与签名标准：EIP-1193、EIP-6963、WalletConnect、EIP-712', '处理拒签、切链、加速、回滚等交易状态', '前端安全：依赖与发布安全、签名前解释', '3 年以上前端经验（资深岗 5–8 年）；不少岗位把 Web3 经验列为加分项'],
        plus: ['账户抽象：EIP-5792 批量调用、EIP-7702、ERC-1271 验签', 'RainbowKit / Reown AppKit、嵌入式钱包', 'The Graph 等索引方案', 'Solana 前端（@solana/web3.js、钱包适配器）', 'E2E 测试与 CI/CD'],
        test: '常考精度与 bigint 手写、完整写入流程、交易状态与替换、SIWE 与合约钱包验签、前端防篡改；不少团队用 2–3 小时的 take-home 代替现场编码。',
        can: ['用 wagmi + viem 连接钱包并读写合约', '正确处理单位精度和交易的每个状态', '实现 SIWE 与 EIP-712 签名，支持合约钱包验签', '讲清前端被篡改的风险和分层防护'],
        entry: { from: 'React / TypeScript 前端', proof: '一个线上可访问的 DApp：钱包连接、交易状态和签名登录都完整', first: '做 <a href="#m03-10">M03.10</a> 的项目并部署到测试网' },
        mods: ['m03', 'm08', 'm14'], proj: ['m03-10', 'm03-11', 'm14-7', 'm15-7'],
        src: [['ether.fi：Senior Frontend Engineer', 'https://jobs.ashbyhq.com/ether.fi/655bb667-020e-49ae-bc37-427dcf2b9916'], ['Polymarket：Senior Web Engineer', 'https://jobs.ashbyhq.com/polymarket/80a2f94a-2c20-492a-8878-608671bd6c35'], ['Morpho：Staff Fullstack Engineer', 'https://jobs.ashbyhq.com/morpho/c3f651fe-5df8-4aba-8db2-e936f2cdbcf6']] },
      { id: 'm20-2', n: '交易前端工程师', ind: ['defi', 'cex'], en: 'Senior Web Engineer, Perps · Trading Frontend Engineer', tr: 'frontend', freq: '中',
        what: '给永续 DEX、预测市场和交易平台做下单界面：WebSocket 订单簿、K 线、持仓、资金费率和强平价，要求实时、准确、不卡。',
        req: ['React + TypeScript，3 年以上前端经验（资深岗 5–6 年以上）', 'WebSocket 实时数据：快照加增量合并、序号缺口重同步、断线重连', '高频渲染性能：按帧批量更新、虚拟列表、性能剖析', '懂下单精度：tick size、lot size、价格与数量的大整数处理'],
        plus: ['TradingView Charting Library 二开（datafeed、图上画单）', '永续机制：标记价格、资金费率、保证金与强平', 'Hyperliquid、dYdX、Polymarket 等签名下单（EIP-712 订单）', '前端可观测性与事故复盘'],
        test: '常考订单簿组件设计、每秒数百条消息的渲染优化、断线重连后的数据一致性、强平价与盈亏计算，以及链上签名下单的状态显示。',
        can: ['实现一个快照加增量、能处理序号缺口的订单簿', '把高频行情页优化到不掉帧，并拿出剖析前后对比', '算出并展示未实现盈亏、强平价和资金费率', '做完从签名下单到成交回报的完整界面状态'],
        entry: { from: '交易类或实时数据类前端', proof: '一个接公开 WebSocket 的订单簿与 K 线页面，附渲染性能剖析前后对比', first: '按 <a href="#m09-8">M09.8</a> 做订单簿组件，再接一个永续交易所的测试网下单' },
        mods: ['m09', 'm11', 'm03'], proj: ['m09-8', 'm11-7', 'm11-9', 'm11-10'],
        src: [['Polymarket：Senior Web Engineer, Perpetuals', 'https://jobs.generalcatalyst.com/companies/polymarket/jobs/89947208-senior-web-engineer-perps'], ['Superis Labs：Software Engineer, Frontend (Solana Perp DEX)', 'https://jobs.solana.com/companies/ergonia/jobs/65168113-solana-perp-dex-superis-labs-software-engineer-frontend'], ['LI.FI：Senior Frontend Engineer, Perps', 'https://jobs.framework.ventures/companies/swell-network/jobs/73761477-senior-frontend-engineer-perps']] },
      { id: 'm20-3', n: '钱包移动端开发工程师', ind: ['wallet'], en: 'Software Engineer, Frontend (Extension & Mobile) · Software Engineer, Mobile (iOS / Android)', tr: 'frontend', freq: '中',
        what: '招聘时分两类：钱包前端（插件与 React Native，TypeScript 一套代码跑插件、网页和手机）和钱包移动端原生（iOS / Android，管密钥存储、MPC 或硬件签名和设备安全）。',
        req: ['TypeScript、React / React Native，浏览器插件（Manifest V3）或跨端开发', '懂助记词与 HD 派生、签名类型（personal_sign、EIP-712）和 EIP-1193 / EIP-6963', '3–5 年以上前端或移动端经验（资深岗常写 5 年）'],
        plus: ['viem / ethers / @solana/web3.js 等 SDK', '交易模拟与钓鱼签名识别', '账户抽象（ERC-4337、EIP-7702）、Passkey 与嵌入式钱包', 'iOS / Android 原生安全存储'],
        test: '常问插件钱包的进程隔离与 vault 加密、MV3 后台被回收后的状态恢复、签名前怎么给用户解释交易与授权签名，以及发版被投毒时怎么止损。',
        can: ['说清 BIP-39/32/44 的派生路径和多链差异', '实现 EIP-1193 provider 与 EIP-6963 多钱包发现', '解析交易与 Permit / Permit2 签名并给出风险提示', '按 nonce 归组跟踪加速和取消的交易'],
        entry: { from: '移动端、浏览器插件或 Web 前端', proof: '一个能连接、签名、模拟交易并提示钓鱼签名的钱包或插件演示，代码开源', first: '做 <a href="#m15-1">M15.1 托管钱包</a> 的前端部分，加上签名前的交易模拟与风险提示' },
        mods: ['m08', 'm03', 'm02'], proj: ['m03-6', 'm08-2', 'm08-8', 'm15-1'],
        src: [['Phantom 前端（插件与 Web）', 'https://jobs.ashbyhq.com/phantom/e7b83c02-55c2-4037-9209-93deb3b7492c'], ['币安 MPC 钱包 Android', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002707101'], ['OKX 移动端 Web3', 'https://job-boards.greenhouse.io/okx/jobs/7777043003']] }
    ] },
  { id: 'security', name: '安全', mod: 'm21', learn: ['m02', 'm05', 'm08'], tracks: ['security'], who: 'OpenZeppelin、Trail of Bits、CertiK、慢雾等安全公司，交易所和钱包的安全团队，DeFi 协议的安全团队，Chainalysis、Hypernative、Blockaid 等监控公司',
    what: 'Web3 安全岗按招聘名称分两大块。一块和 Web2 安全一脉相承：应用安全、渗透测试、安全运营、安全合规，交易所和钱包公司招得最多，看重通用安全功底再加链上知识。另一块是 Web3 特有的：智能合约审计、区块链安全、链上威胁研究，看重合约和协议层的漏洞挖掘能力。',
    roles: [
      { id: 'm21-1', n: '智能合约审计工程师', ind: ['security'], en: 'Security Researcher · Smart Contract Auditor · Formal Verification Researcher · Zero Knowledge / Cryptography Auditor', tr: 'security', freq: '多',
        what: '在审计公司做四类岗：智能合约审计师（安全研究员）按项目交带 PoC 的报告，形式化验证工程师写规则做证明，ZK 与密码学审计师审电路和 zkVM，安全工具与 AI 审计工程师造检测器和审计 Agent。',
        req: ['Solidity 与 EVM，熟悉重入、权限与初始化、预言机与价格操纵、舍入与精度等漏洞类型', '懂 AMM、借贷与清算、ERC-4626 金库，最好也懂跨链桥', '用 Foundry 写 PoC 和不变量测试，报告写得清楚，英文读写流利', '公开的审计记录、竞赛或漏洞赏金成绩'],
        plus: ['Echidna、Medusa、Halmos、Certora 等模糊测试与形式化验证工具', 'Move、Rust / Solana、Cairo；ZK 方向要会 Circom、Noir 或 Halo2 等 zkDSL', '会搭自己的审计辅助脚本或 AI 工作流', 'Web2 安全（渗透、应用安全）经验', '博客、公开报告或开源工具'],
        test: '很少考算法题。常见的是投递前的链上小挑战、2 小时到几天的审计作业（交报告和 PoC），终面先讲作业再现场读代码，深挖你最好的一个发现。',
        can: ['按威胁模型和不变量逐个检查权限、外部调用、记账与舍入、价格来源', '把漏洞写成一条命令能跑的 PoC 测试，并给出修复和定级理由', '用工具和 AI 辅助审查，并逐条判断误报'],
        entry: { from: 'Web2 安全、渗透测试或有测试习惯的后端', proof: '审计竞赛的有效提交，或公开的审计报告与漏洞分析文章', first: '按 <a href="#m02-10">M02.10</a> 复现 3 个真实漏洞，再参加一场竞赛' },
        mods: ['m02', 'm05', 'm04'], proj: ['m02-10', 'm16-2', 'm16-4'],
        src: [['OpenZeppelin · Blockchain Security Researcher', 'https://openzeppelin.com/careers/opening/?gh_jid=4254142003'], ['Certora · Senior Formal Verification Researcher', 'https://careers.certora.com/jobs/7247534-senior-formal-verification-researcher-est-to-gmt-4'], ['CertiK · Blockchain Security Expert - Anti Defect Track', 'https://jobs.lever.co/certik/c4ddca58-1476-438a-8eb3-8d3e05eae19a'], ['Least Authority · Security / Cryptography Researcher &amp; Engineer', 'https://leastauthority.softgarden.io/job/33113013?l=en']] },
      { id: 'm21-2', n: '区块链安全工程师', ind: ['security', 'cex', 'wallet', 'defi'], en: 'Blockchain Security Engineer · Protocol Security Engineer · Wallet Security Engineer · Web3 Security Engineer', tr: 'security', freq: '中',
        what: '在协议团队、托管机构和交易所内部做链上资产安全，分三类岗：协议安全工程师管合约上线审查与多签升级，钱包安全工程师管托管密钥与签名系统，交易所的 Web3 安全工程师管上币审查和 Web3 钱包反欺诈。',
        req: ['Solidity 与 EVM，能读合约源码、原始 calldata 和交易 trace；DeFi 常见失效模式（预言机、闪电贷、舍入、桥）', '密钥全生命周期与冷、温、热钱包架构；多签、MPC / TSS、HSM / KMS 各防什么、不防什么', 'Python、Go、Rust 或 Java 之一，能写分析、扫描和监控工具', '威胁建模、架构与代码评审；3 年以上安全、合约安全或钱包安全经验（资深 5–8 年以上）'],
        plus: ['不变量测试、模糊测试、形式化验证（Certora、Halmos）', '漏洞赏金、审计竞赛或公开的漏洞披露', '主持过应急响应、密钥仪式或恢复演练', '交易所充提、上币或风控经验', '用大模型做审查和检测工具，并能核对它的结果'],
        test: '常给一个升级提案、一笔多签交易或一段签名服务代码让你审，再问签名服务怎么独立兜底、MPC 实现看什么、新币上线审什么、出事后前 30 分钟做什么；部分团队有 2–8 小时的带回家作业。',
        can: ['为一个协议写威胁模型、权限表和上线清单', '核验一笔多签交易能不能签', '设计业务机器失守时仍转不空热钱包的签名侧校验', '为新集成或新上线代币做安全审查并给出结论', '组织一次应急响应或恢复演练并写复盘'],
        entry: { from: '应用安全、后端（钱包或交易所）或合约开发', proof: '漏洞赏金或审计竞赛记录，加一份你写的上线安全清单或签名服务威胁模型', first: '按 <a href="#m16-4">M16.4</a> 给毕业项目写威胁模型和应急手册，再读 <a href="#m08-10">M08.10</a> 给托管钱包写签名侧校验' },
        mods: ['m02', 'm08', 'm05', 'm09', 'm16'], proj: ['m16-4', 'm02-12', 'm08-10'],
        src: [['Coinbase · Staff Blockchain Security Engineer', 'https://www.coinbase.com/careers/positions/8448640?gh_jid=8448640'], ['BNY · Blockchain Security Engineer (Smart Contract)', 'https://web3.career/blockchain-security-engineer-smart-contract-bny/156461'], ['BitMart · Web3 Security Engineer', 'https://bitmart.zendesk.com/hc/en-us/articles/43534635974811-Web3-Security-Engineer']] },
      { id: 'm21-3', n: '应用安全工程师', ind: ['security', 'cex', 'wallet', 'defi'], en: 'Application Security Engineer · Product Security Engineer · Security Software Engineer · AI Security Engineer', tr: 'security', freq: '多',
        what: '在交易所、钱包和协议团队做“合约之外”的安全，按招聘名称分四类：应用安全工程师审业务代码和业务逻辑，产品安全工程师对钱包、DApp 等产品线整体负责，安全开发工程师造扫描与供应链防护平台，AI 安全工程师管 Agent 和大模型应用的权限与护栏。',
        req: ['Java、Go、TypeScript 等至少一门主语言的代码审计，精通 OWASP Top 10 及业务逻辑漏洞的原理、利用与修复', '懂交易所业务（充提、划转、API Key）或钱包产品（助记词、签名、插件与移动端存储）的攻击面', 'SDL：威胁建模、SAST / SCA / 密钥扫描接入 CI、漏洞分级与修复闭环', '3–5 年以上应用安全、渗透或开发经验，资深岗 6–8 年以上'],
        plus: ['漏洞赏金、SRC、CVE 或 CTF 记录', '移动端逆向与加固（Frida、Android / iOS）', '软件供应链与发布安全（依赖投毒、CI/CD、商店发布）', '用 AI 做代码审查和分诊，或对 Agent、MCP 做红队测试', '安全开发岗：能按后端标准写平台服务（Java / Go）'],
        test: '常现场审一段提币、划转或钱包代码，再做一道威胁建模题（API Key、插件钱包消息通道），并问越权定级、发布被投毒怎么处置；安全开发岗加考后端编码和系统设计。',
        can: ['在交易所业务代码里找出并发超扣、越权、精度类漏洞并给出修复', '为插件或移动钱包做威胁模型，审出消息来源、熵和本地存储问题', '设计“先观察、再阻断”的扫描门禁和依赖防护', '为一个能调工具的 AI Agent 设计权限和人工审批'],
        entry: { from: 'Web2 应用安全、渗透测试或后端开发', proof: '漏洞赏金或 SRC 有效提交，加一份对交易所业务代码或开源钱包的审计报告', first: '按审计清单审一遍 <a href="#m15-2">M15.2 迷你 CEX</a>，再读 <a href="#m03-8">M03.8</a> 给自己的 DApp 加前端与供应链防护' },
        mods: ['m09', 'm03', 'm08', 'm13'], proj: ['m15-2', 'm03-8', 'm13-5'],
        src: [['Bybit · [Security] Senior Application Security Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4941261101'], ['Phantom · Staff Product Security Engineer', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80'], ['OKX · Senior/Staff Engineer, Security Platform Development', 'https://job-boards.greenhouse.io/okx/jobs/7795714003'], ['币安 · AI Security Engineer (APAC Remote)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5030531101']] },
      { id: 'm21-4', n: '渗透测试工程师', ind: ['cex', 'wallet', 'security'], en: 'Penetration Tester · Red Team / Offensive Security Engineer', tr: 'security', freq: '中',
        what: '在交易所、钱包和安全公司做授权攻击测试，分两类岗：渗透测试工程师按版本和项目测 Web、App、API、钱包模块与合约交互，交带复现步骤的报告；红队工程师（攻防演练）模拟真实攻击者，从钓鱼或供应链一路打到资金系统，产出检测缺口和修复清单。',
        req: ['Web 与 API 渗透基本功：OWASP Top 10、OWASP API Security Top 10，越权、注入、认证缺陷、业务逻辑与竞态', '熟练使用 Burp Suite、Nmap、Metasploit 等工具，至少会一门脚本语言（Python、Go、Bash）', '能写清楚的渗透报告：复现步骤、影响、定级、修复建议，并跟进复测', '红队方向：内网渗透、钓鱼与社会工程、提权与横向移动、绕过 EDR 与 SIEM，熟悉 MITRE ATT&amp;CK'],
        plus: ['移动端渗透与逆向：证书锁定绕过、Frida、脱壳', '插件钱包、DApp 与智能合约交互的测试经验，会用 Slither 一类工具初筛', 'OSCP、OSWE、OSEP 等认证，SRC 或漏洞赏金成绩', '对 AI 应用和 Agent 做提示注入与工具越权测试，用 AI 辅助扫描并人工复核'],
        test: '常见流程是 HR 初筛、渗透基本功技术面、业务场景与项目深挖、部分公司的限时实操或报告评审、主管面；常考提币和账户找回流程怎么测、越权和竞态怎么验证、红队演练的规则与停止条件，并深挖你独立发现过的漏洞。',
        can: ['按业务流程列出提币、找回、API Key 的测试点，并安全地验证越权和竞态', '把漏洞写成带复现步骤、影响和修复建议的报告，并按业务影响定级', '设计一次有规则和停止条件的红队演练，输出检测缺口清单'],
        entry: { from: 'Web 安全、渗透测试或 SRC 白帽', proof: '一份脱敏的渗透报告或公开的漏洞赏金记录，加一个测过交易所或钱包流程的作品', first: '读 <a href="#m09-3">M09.3</a> 和 <a href="#m09-7">M09.7</a> 弄清交易所的账户与提币流程，再做 <a href="#m21-4">M21.4</a> 的实操题一' },
        mods: ['m09', 'm03', 'm02'], proj: ['m09-11', 'm03-10', 'm16-4'],
        src: [['交易所（马来西亚团队）· 渗透测试（V2EX 招聘帖）', 'https://www.v2ex.com/t/1200056'], ['CertiK · Sr. Security Engineer (Penetration Testing)', 'https://jobs.lever.co/certik/305d508f-1b1a-4b64-ac41-903b14329764'], ['Bybit · 红队工程师 / 攻防演练专家', 'https://tt3labs.com/job/1759845593818x689805078948741100'], ['Bybit · Principal Security Operation Engineer (Red Team)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4941220101'], ['Coinbase · Product Security Engineer, Offensive Security', 'https://www.coinbase.com/careers/positions/8394654?gh_jid=8394654']] },
      { id: 'm21-5', n: '安全运营工程师', ind: ['cex', 'wallet', 'security'], en: 'Security Operations Engineer · SOC Engineer · Web3 Security Operation Specialist · Cloud Security Engineer · Endpoint / Zero-Trust Security Engineer · Incident Response Engineer', tr: 'security', freq: '中',
        what: '在交易所、钱包和托管机构做五类岗：SOC（检测与响应）写规则、分诊告警、处置事件；Web3 安全运营处理链上钓鱼和授权盗币案件、维护黑名单；云安全管 IAM、K8s 和云上基线；终端安全管员工电脑、零信任和办公网；事件响应专职岗出大事时当事件指挥。',
        req: ['日志与攻击手法基本功：会在 SIEM（Elastic、Splunk、Google SecOps 等）里写查询和检测规则，能评估误报', '用 Python 写日志接入、分诊自动化和 SOAR 剧本', 'AWS 与 Kubernetes 安全：IAM、CloudTrail、元数据服务、Pod 与网络隔离', '能按“止血、定位、沟通、恢复、复盘”处置事件，接受 7×24 轮值', '懂交易所的充提、热钱包和 API Key 流程，或钱包的签名与授权，知道哪里出事会丢钱'],
        plus: ['EDR、MDM、零信任访问平台（含 K3s 集群运维）', '链上钓鱼手法与授权、Permit、EIP-7702 的链上痕迹', '用 AI Agent 做日志分析和告警分诊，并能验证它的结论', '处理过真实的凭证泄露、员工中招或盗号事件'],
        test: '常考写一条检测规则并说怎么压误报、分析一段日志找入侵痕迹；场景题集中在交易所事件：凭证泄露、跳板机异常登录、热钱包异常出金、批量盗号、API Key 滥用、假招聘木马；Web3 案件岗会给一笔被盗交易让你讲手法和拦截点。',
        can: ['为交易所的身份、云和签名链路写出可测试的检测规则，并量化误报', '按手册处置热钱包异常和凭证泄露，第一步先止血', '讲清链上钓鱼的几类手法、链上痕迹和钱包侧的拦截点'],
        entry: { from: 'Web2 的 SOC、蓝队、云安全或运维', proof: '一个带测试数据和误报统计的检测规则仓库，加两份交易所事件的处置手册和桌面演练记录', first: '按 <a href="#m09-10">M09.10</a> 复盘交易所事故，再给 <a href="#m16-4">M16.4</a> 的项目写监控规则和应急手册' },
        mods: ['m09', 'm08', 'm04', 'm03'], proj: ['m16-4', 'm09-10', 'm08-10'],
        src: [['币安 · SOC Security Engineer', 'https://jobs.lever.co/binance/922015ad-b6fa-42e2-a8bb-2ea004b4b224'], ['OKX · Security Operations Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7746610003'], ['币安 · Web3 Security Senior Operations Specialist', 'https://jobs.lever.co/binance/d553ca30-0d85-4a45-b70e-030eaccffa28'], ['Bybit · Cloud Security Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019139101']] },
      { id: 'm21-6', n: 'Web3 安全研究员', ind: ['security'], en: 'Security Researcher · Security Research Engineer · Software Engineer, Detection · Protocol Security Researcher', tr: 'security', freq: '少',
        what: '招聘分三类：监控和钱包安全公司的安全研究员研究链上攻击、写检测规则，检测开发工程师把规则做成实时多链检测服务，协议安全研究员给公链客户端、共识和 P2P 找漏洞、写 fuzzer。',
        req: ['能读交易调用轨迹（trace）还原攻击步骤，并用 Foundry 复现', '把攻击假设写成检测规则，能评估误报和漏报', 'Python、Go 或 Rust 加 SQL，能写生产代码，不只写报告', '协议方向：读得懂 Go、Rust 写的客户端，懂共识、P2P 和模糊测试', 'Hypernative、Chainalysis 的样本多要求 5 年以上安全研究或生产系统经验'],
        plus: ['Hypernative、Hexagate、Phalcon、Tenderly 等监控与分析工具', '逆向、符号执行，给客户端提过 issue 或 PR', '公开的攻击复盘、漏洞披露或 CVE', '用大模型辅助研究，并能讲清怎么核验它的结论'],
        test: '一定会给一笔真实攻击交易或一段代码让你现场分析；常见题还有写一条检测规则并说怎么压误报、设计实时检测系统或差分 fuzzer；协议岗会现场读客户端代码找 DoS 或共识分歧。',
        can: ['10 分钟内从 trace 讲清一次攻击的路径和损失，并在攻击前状态复现', '把一类攻击写成可回测的检测规则，给出召回率和误报数', '设计对比多个客户端的差分 fuzzer，并判定分歧是不是 bug'],
        entry: { from: '安全研究、Web2 检测与威胁情报，或有安全兴趣的后端', proof: '3 篇附 Foundry 复现的攻击复盘，加一个带回测数据的检测规则仓库', first: '按 <a href="#m02-13">M02.13</a> 还原一笔攻击交易，再给 <a href="#m16-4">M16.4</a> 的金库写检测规则' },
        mods: ['m02', 'm04', 'm06'], proj: ['m02-13', 'm02-10', 'm16-4', 'm04-14'],
        src: [['Hypernative · Security Research Engineer', 'https://www.comeet.com/jobs/hypernative/8A.00E/security-research-engineer/81.262'], ['Hypernative · Senior Software Engineer - Detection', 'https://www.comeet.com/jobs/hypernative/8A.00E/senior-software-engineer---detection/D1.D61'], ['CertiK · Blockchain Security Expert - Chain Security Evaluation Track', 'https://jobs.lever.co/certik/13f095de-5cff-4ed7-a0b2-7ea0f81e485d'], ['弦盾科技 · Web3 安全研究员', 'https://bbs.kanxue.com/thread-292824.htm']] },
      { id: 'm21-7', n: '安全合规工程师', ind: ['cex', 'wallet', 'trading'], en: 'Security Compliance Engineer · Security GRC Engineer · IT Auditor', tr: 'security', freq: '少',
        what: '在持牌或申请牌照的交易所、托管和做市公司，把 ISO 27001、SOC 2 和各地监管（香港 SFC、新加坡 MAS、欧盟 DORA 等）对安全的要求变成可执行、可审计的控制，分两类岗：安全合规工程师（GRC）管控制、证据、审计和牌照申请里的安全部分；IT 审计师在第二或第三道防线独立测试这些控制。和反洗钱、KYC 合规不是一回事，那是风控和调查方向。',
        req: ['熟悉 ISO 27001、SOC 2，了解 PCI DSS、NIST CSF 2.0 等框架', '理解常见安全控制的原理：IAM 与访问复核、漏洞管理、日志与 SIEM、EDR、变更管理、备份与容灾', '独立做过审计准备：证据整理、控制差距分析、整改跟踪；能和外部审计师、监管沟通', '中英文读写流利，能读英文监管文件并写安全合规文档（Bybit、OKX 的 JD 都写明）'],
        plus: ['加密交易所、支付或持牌金融机构的安全合规经验', '熟悉香港 SFC 平台指引、MAS 技术风险管理指引、DORA、MiCA 中至少一项', '会用 Python、SQL 或 API 自动化采证和持续控制监控', 'CISA、CISSP、ISO 27001 主任审核员等认证'],
        test: '常见流程是 HR 初筛、用人经理面（深挖一次审计或认证项目）、技术面（控制原理、证据、云与 IAM）、跨部门面或主管面；常考框架之间的区别、一个审计发现怎么整改、控制怎么自动化采证、政策例外怎么审批，以及托管与钱包相关的监管要求。',
        can: ['把一条监管要求拆成控制、负责人、证据和测试方法', '写脚本自动采集访问复核等证据，并保证证据可复算', '处理审计发现和政策例外：根因、补救、补偿性控制和期限'],
        entry: { from: 'IT 审计、信息安全管理（ISO 27001、SOC 2）、安全运营或云安全', proof: '一套自己整理的控制矩阵和自动化采证脚本，或一次完整参与的认证或审计项目复盘', first: '读 <a href="#m12-1">M12.1</a> 和 <a href="#m12-6">M12.6</a> 弄清牌照与监管，再读 <a href="#m09-7">M09.7</a> 的冷热钱包与提币流程' },
        mods: ['m12', 'm09', 'm08'], proj: ['m12-8', 'm15-5', 'm08-10'],
        src: [['Bybit · Security Compliance Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019120101'], ['OKX · Tech Governance - Security Compliance &amp; Governance Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7777063003'], ['Flowdesk · Security Governance, Risk and Compliance Lead', 'https://job-boards.eu.greenhouse.io/flowdesk/jobs/5040246101'], ['Binance · IT Auditor (APAC Remote)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5025781101']] }
    ] },
  { id: 'infra', name: '基础设施与运维', mod: 'm22', learn: ['m04', 'm09'], tracks: ['backend'], who: 'Binance、OKX、Bybit 等交易所的 SRE 团队，Alchemy、QuickNode、Infura 等 RPC 服务商，Figment、Kiln 等质押服务商，各 L1 与 L2 团队',
    what: '保证交易系统和链上节点 7×24 小时可用。交易所的 SRE 与 DevOps 管云、数据库、发布和应急；区块链节点运维管节点集群、RPC 平台和验证者。共同考点是可观测性、容量规划、故障处理和变更管理，再加上链特有的同步、重组和客户端升级。',
    roles: [
      { id: 'm22-1', n: 'SRE 工程师', ind: ['cex'], en: 'Site Reliability Engineer · DevOps Engineer · Database Administrator · Trading Systems Infrastructure Engineer · Incident Manager', tr: 'backend', freq: '中',
        what: '招聘分为 SRE、DevOps、DBA、交易系统低延迟运维和事件经理五类，共同目标是交易、行情和钱包系统 7×24 小时可用；专管节点集群的区块链节点运维岗见 M22.2。',
        req: ['Linux、Kubernetes、Terraform、Prometheus/Grafana', 'Go、Python 或 Shell', '3–5 年以上运维经验，资深岗 5–8 年以上；能 7×24 值班处理线上事故'],
        plus: ['以太坊或 Cosmos 节点、验证者运维', '混沌工程与故障演练', 'Vault、Consul、Nomad 等'],
        test: '常问一次线上事故的处理过程：怎么止血、怎么定位、怎么写复盘；现场排查题和命令行题也常见。',
        can: ['搭建有监控和告警的多链节点集群', '用 SLO 和燃烧率告警治理告警噪音', '按流程写一份事故复盘'],
        entry: { from: 'SRE、运维或 DBA', proof: '一份完整的节点或网关运维材料：监控面板、告警规则、runbook 和一次故障演练复盘', first: '读 <a href="#m04-15">M04.15</a>，按 <a href="#m04-8">M04.8</a> 搭一个带监控的 RPC 网关' },
        mods: ['m04', 'm09'], proj: ['m04-8'],
        src: [['Bybit · Senior Principal Site Reliability Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948647101'], ['OKX · Staff/Senior Staff Engineer, Kubernetes', 'https://job-boards.greenhouse.io/okx/jobs/7767880003'], ['OKX · Database Administrator', 'https://job-boards.greenhouse.io/okx/jobs/7766919003'], ['Bybit · Lead DevOps Engineer（多链节点与质押）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5020274101'], ['FalconX · Senior Trading Systems DevOps Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4744168005'], ['Bybit · Incident Management Specialist — TechOps', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5044189101']] },
      { id: 'm22-2', n: '区块链节点运维工程师', ind: ['chain', 'cex'], en: 'RPC Platform Engineer · Blockchain SRE (Node Infrastructure) · Validator / Staking Infrastructure Engineer · Data Platform Engineer', tr: 'backend', freq: '中',
        what: '在 RPC 服务商、质押服务商、基础设施公司和交易所（充提节点）做四类岗：RPC 平台后端（网关、限流计费）、节点 SRE（多链节点部署升级）、验证者与质押基础设施、链上数据平台后端（索引与流式 API）。',
        req: ['3–5 年以上 Linux / DevOps / SRE 或后端经验，能独立排查生产故障', 'Kubernetes、Terraform / Ansible，运维有状态服务；部分公司要求裸金属经验', '用 Go（部分团队 Go + Rust）写高吞吐服务和运维工具', 'Prometheus / Grafana / Datadog、SLO 与 7×24 值班', '理解节点架构与 JSON-RPC：执行层 + 共识层、全节点与归档节点、重组与区块标签'],
        plus: ['验证者运维：远程签名、防罚没、DVT', 'Solana、Cosmos 或 Rollup 排序器等多链节点经验', '给客户端提过 PR，或做过多租户限流与计费'],
        test: '常考节点追不上链头、客户端分叉、某个客户拖慢整个节点池怎么排查，多上游网关与节点平台的系统设计；动手环节常是写小工具、评审 Terraform / Helm 或修脚本。',
        can: ['搭建有健康检查、方法路由和监控的多上游 RPC 网关', '讲清重组对缓存和订阅的影响，以及参考高度怎么定', '用计算单位做多租户限流和隔离', '说清验证者运维的防罚没措施'],
        entry: { from: 'SRE、运维或基础设施开发', proof: '一套多客户端节点集群加 RPC 网关：监控、限流、故障切换都能演示', first: '按 <a href="#m04-6">M04.6</a> 和 <a href="#m04-8">M04.8</a> 搭建，并写一次故障演练复盘' },
        mods: ['m04', 'm01', 'm06'], proj: ['m04-8', 'm04-9', 'm04-6', 'm04-13'],
        src: [['QuickNode：Senior Software Engineer - Go（RPC Platform）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da'], ['Helius：Senior Platform Engineer, Infrastructure', 'https://jobs.ashbyhq.com/helius/ef6939bf-2f91-44fb-ae32-df9ba9272dc3'], ['Ritual：Validator Engineer', 'https://job-boards.greenhouse.io/ritual/jobs/4815356007'], ['Helius：Senior Backend Engineer, Data Platform', 'https://jobs.ashbyhq.com/helius/fff1e597-ca3c-48aa-a171-d68c624419da']] }
    ] },
  { id: 'protocol', name: '协议与密码学', mod: 'm23', learn: ['m04', 'm06', 'm07'], tracks: ['protocol'], who: '以太坊基金会与各客户端团队、L1 与 L2 团队，Succinct、RISC Zero 等 ZK 公司，Fireblocks、Coinbase 等 MPC 团队，LayerZero、Wormhole 等跨链协议',
    what: '做链本身和它的密码学底座：共识与执行客户端、零知识证明系统、MPC 门限签名、跨链消息协议。岗位少、门槛高，常要求系统编程（Go、Rust、C++）或密码学背景；合入主流客户端或开源库的 PR 比学历更有说服力。',
    roles: [
      { id: 'm23-1', n: '区块链协议工程师', ind: ['chain'], en: 'Protocol Engineer, Consensus · Core Protocol Engineer (Execution Client) · Software Engineer, Storage', tr: 'protocol', freq: '中',
        what: '开发公链节点客户端，真实岗位分三类：共识与 P2P 工程师、执行层 / EVM 客户端工程师（Reth、Geth 定制）、存储与性能工程师；L2 排序器岗位很少，多作为加分项。',
        req: ['Go 或 Rust 系统编程（不少新岗位写明 Rust 优先），并发与性能分析', 'EVM 与执行层内部：交易执行、Gas 计量、状态访问', '共识与分叉选择（PoS、BFT、LMD-GHOST）', 'P2P 网络（libp2p、devp2p、Kademlia）与 MPT 状态存储', '能读懂并实现 EIP 与协议规范；年限从 2–3 年到 5 年以上不等'],
        plus: ['给以太坊客户端（Geth、Reth、Lighthouse、Prysm 等）合入过 PR，或参加过以太坊协议学者计划（EPF）', 'OP Stack、Arbitrum 等 L2 节点与排序器经验', '性能调优（火焰图、内存与锁竞争分析）'],
        test: '常问共识与最终性、分叉选择、区块导入与 Engine API、状态存储与同步的取舍，以及升级后客户端分叉的排障。',
        can: ['手写 LMD-GHOST 分叉选择并解释提议者加成', '说清 PoS 的最终性、罚没条件与不活跃泄漏', '说出执行层与共识层通过 Engine API 怎么分工', '比较乐观与 ZK Rollup 的安全前提'],
        entry: { from: '分布式系统、数据库或网络编程', proof: '以太坊或其他公链客户端合入的 PR，或参加以太坊协议学者计划（EPF）', first: '读 <a href="#m04-3">M04.3</a>，从客户端仓库里标了 good first issue 的问题开始' },
        mods: ['m04', 'm01', 'm06'], proj: ['m04-3', 'm04-12'],
        src: [['Matter Labs · Software Engineer, Node', 'https://jobs.ashbyhq.com/matter-labs/23235c26-230f-42fe-a538-1a82dc18ca92'], ['Ritual · Core Protocol Engineer', 'https://job-boards.greenhouse.io/ritual/jobs/4614221007'], ['Anza · Software Engineer, Storage', 'https://apply.workable.com/anza-xyz/j/F834647187']] },
      { id: 'm23-2', n: 'ZK 工程师 / 密码学工程师', ind: ['chain'], en: 'Cryptographer · Senior Software Engineer, CUDA (ZK Prover) · ZK Engineer', tr: 'protocol', freq: '少',
        what: '公开招聘多是两类：GPU 证明加速工程师（CUDA）和密码学研究员；电路和 zkVM 证明器岗 2026 年公开招聘很少，多靠开源贡献和内推。',
        req: ['Rust（部分团队用 C++、Go 或 CUDA）', '证明系统：PLONK 系、STARK/FRI、多项式承诺（KZG、FRI）与查找参数', '有限域、多项式与纠错码的工程实现；能做性能剖析'],
        plus: ['Circom、Noir、Halo2、Plonky3 等框架', 'GPU（CUDA）证明器优化', '开源 ZK 库贡献或密码学论文；研究型岗位常要求硕博'],
        test: '常问证明系统和承诺方案的取舍、电路约束成本、证明器性能瓶颈；多有带讲解的 take-home 或作品深挖。',
        can: ['写出一个 Circom 电路并在链上验证', '比较 SNARK、STARK、MPC、FHE、TEE 的取舍', '用 Rust 实现 NTT 并说清证明器的主要开销'],
        entry: { from: '密码学、GPU / 高性能计算或数学背景', proof: '开源 ZK 库的贡献、公开的电路或证明器实现，或 ZK Hack 谜题解答', first: '做 <a href="#m07-7">M07.7</a>，再给一个 ZK 框架补示例或测试' },
        mods: ['m07'], proj: ['m07-7', 'm07-3', 'm07-2'],
        src: [['Provable：Senior Software Engineer, CUDA', 'https://jobs.ashbyhq.com/provable/a2553878-9523-44a4-810a-6e30b0c128f5'], ['LayerZero Labs：Cryptographer', 'https://web3.career/cryptographer-layerzerolabs/149178'], ['Snarkify：Senior Software Engineer - CUDA', 'https://builtin.com/job/senior-software-engineer-cuda/4715535']] },
      { id: 'm23-3', n: '密码学工程师（MPC）', ind: ['wallet'], en: 'Cryptography Engineer (MPC / TSS) · Software Engineer, Security Platform (Key Management)', tr: 'protocol', freq: '少',
        what: '分两类：MPC / 门限签名密码学工程师写协议库（DKG、签名、刷新）；密钥管理与签名平台工程师做签名 API、策略引擎和 HSM / TEE 运行环境。',
        req: ['门限签名（TSS）与 MPC：GG18/GG20、CGGMP21、DKLs23、FROST 中至少一种，支持 secp256k1 ECDSA 和 Ed25519', 'Rust 或 Go 为主（Coinbase 以 Go 为主，部分团队 C++），写过安全敏感的生产代码或密码学库；会写测试向量和模糊测试', '密钥全生命周期：生成仪式、备份恢复、刷新、重分片；把审批、白名单、限额绑定到签名会话', '研究型岗位（Cryptographer）常要求密码学博士或论文；工程型岗位多为本科以上加 3–5 年经验'],
        plus: ['AWS Nitro Enclaves、SGX、SEV 等 TEE 与 KMS 集成，HSM 使用经验', 'MPC 下的 HD 派生与多链签名格式（EVM、Taproot、Solana）', '配合第三方密码学审计，或在 MPC 开源库上有贡献、公开过漏洞', '后量子与格基门限方案（NIST 2026 年 1 月发布门限方案征集）'],
        test: '常问门限 ECDSA 比私钥分片强在哪、难在哪，DKG 与刷新怎么做到地址不变，签名服务每个节点签前验什么，以及密钥全生命周期怎么设计；编码题常是实现 Shamir / Feldman 或门限 Schnorr，部分公司加一轮找协议实现漏洞。',
        can: ['推导 Shamir 插值、DKG 与刷新，实现带 Feldman 校验的教学版', '比较多签、MPC、HSM、TEE，设计跨信任域的节点部署', '设计签名服务的节点内策略校验、审批与限额', '排查门限签名上链被拒（low-s、v、签名哈希、Taproot tweak）'],
        entry: { from: '密码学研究、安全工程或 KMS / HSM 平台开发', proof: '在 MPC / TSS 开源库上的 PR 或公开的漏洞分析；一个带密钥分片与刷新的签名服务演示', first: '读 <a href="#m08-5">M08.5</a> 和 <a href="#m08-10">M08.10</a>，给一个开源 MPC 库补测试或文档' },
        mods: ['m08', 'm07'], proj: ['m08-5', 'm08-10', 'm15-1'],
        src: [['Silence Laboratories · Cryptography Architect', 'https://silencelaboratories.com/careers/cryptography-architect'], ['RedotPay · Rust Cryptography Engineer（2026-08，已关闭）', 'https://jobs.accel.com/companies/redotpay-2/jobs/91525530-rust-cryptography-engineer'], ['Coinbase · Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431792?gh_jid=8431792']] },
      { id: 'm23-4', n: '跨链协议工程师', ind: ['chain'], en: 'Protocol Engineer (Interoperability) · Backend Engineer, Solvers & Intents', tr: 'protocol', freq: '少',
        what: '做两类岗：跨链协议工程师写桥和消息协议的验证合约、证明验证与中继；跨链 Solver / 意图后端写订单服务、填单执行和多链库存再平衡。中文招聘常写作“区块链开发工程师（跨链方向）”。',
        req: ['生产级 Solidity，能在多条 EVM 链上部署、验证和维护合约', 'Go 或 Rust（链下验证节点、中继器）；Solver / 意图方向多用 TypeScript 写高并发后端', '能分析桥的信任模型，懂最终性、重组、消息幂等与失败重试', '至少熟悉一条非 EVM 链（Solana、Sui / Aptos 或 Cosmos）'],
        plus: ['IBC、轻客户端或 ZK 轻客户端', '意图 / Solver 与 ERC-7683、Circle CCTP、OFT / NTT / xERC20 这类多链代币标准', '威胁建模、配合外部审计和漏洞赏金'],
        test: '常见流程是初筛、经理面、现场编码（算法或写接收合约）、组件设计或 take-home、系统设计和高管面；常问验证模型、历史桥事故、重复入账与消息积压排障。',
        can: ['评估一座跨链桥的信任模型和最大损失', '写出带三道检查、失败重试和限额的接收合约', '设计一次跨链存款的失败处理和退款路径', '处理目标链供应量与源链锁仓不一致的事故'],
        entry: { from: '分布式系统、支付清结算或合约开发', proof: '一个跨链消息或意图结算的演示，附威胁模型和失败重试设计', first: '读 <a href="#m06-12">M06.12</a> 和 <a href="#m06-13">M06.13</a>，复盘一次跨链桥被盗事件' },
        mods: ['m06', 'm02', 'm01'], proj: ['m06-12', 'm06-13', 'm06-10'],
        src: [['Polygon Labs · Senior Rust Engineer (Agglayer)', 'https://jobs.ashbyhq.com/polygon-labs/b07d2908-84a7-45b6-87d6-0b96f2f258d9'], ['Defuse Labs · Senior Software Engineer (Solvers)', 'https://freehire.me/jobs/senior-software-engineer-solvers-defuse-labs-yr7cfqwv']] }
    ] },
  { id: 'trading', name: '交易系统与量化', mod: 'm24', learn: ['m09', 'm10', 'm11'], tracks: ['cex'], who: 'Binance、OKX、Bybit 等交易所，Wintermute、GSR、Jump 等做市与量化公司，Flashbots 与区块构建者、意图协议的 Solver 团队',
    what: '做低延迟、高正确性的交易链路：交易所的撮合引擎、订单与仓位系统、行情系统；量化与做市公司的交易系统和策略；链上的 MEV、区块构建和意图结算。考点是数据结构与并发、延迟优化，以及风控和资金正确性。',
    roles: [
      { id: 'm24-1', n: '撮合引擎 / 交易系统开发工程师', ind: ['cex'], en: 'Matching Engine Engineer · Trading Systems Engineer (Derivatives) · Market Data Engineer', tr: 'cex', freq: '中',
        what: '招聘时分三类：撮合引擎开发、交易系统开发（合约 / 交易柜台：订单、仓位、保证金、强平）、行情系统开发。',
        req: ['C++、Java 或 Rust（大交易所以 Java 和 C++ 居多，新交易所和永续 DEX 常用 Rust）', '低延迟技术：无锁队列、缓存行、线程绑核、内核旁路，会量化和排查 P99/P999 延迟', '懂订单类型、双分录账本和永续合约机制', '有订单簿交易所核心经验者优先'],
        plus: ['证券、期货或高频交易系统背景', 'Aeron、SBE 等低延迟消息与序列化'],
        test: '常要求手写订单簿撮合循环，并讲单线程撮合、确定性回放、宕机恢复和主备切换。',
        can: ['实现价格时间优先的撮合引擎', '量化并排查 P99/P999 延迟抖动', '算出逐仓仓位的强平价，说清 ADL'],
        entry: { from: '证券、期货交易系统或低延迟后端', proof: '一个带撮合引擎、账本和行情推送的小交易所，附延迟与吞吐压测', first: '做 <a href="#m15-2">M15.2 迷你 CEX</a>，把压测结果写进 README' },
        mods: ['m09', 'm11'], proj: ['m09-11', 'm09-12', 'm15-2'],
        src: [['OKX · Staff / Senior Staff Software Engineer, Matching Engine', 'https://job-boards.greenhouse.io/okx/jobs/6543530003'], ['Bybit · Principal Backend Development Engineer (C++)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5013054101'], ['Coinbase · Senior Market Data Engineer', 'https://www.coinbase.com/careers/positions/8180833?gh_jid=8180833']] },
      { id: 'm24-2', n: '量化开发工程师', ind: ['trading'], en: 'Quantitative Developer · Trading Systems Engineer · Quantitative Researcher · Quantitative Trader', tr: 'cex', freq: '中',
        what: '做市和自营交易公司分五类招：量化开发、低延迟交易系统工程师、算法执行与智能路由开发、量化研究员、做市 / 量化交易员。',
        req: ['Rust 与 C++ 并列为主，机构执行台多用 Java；研究侧用 Python；有的团队面试和作业全程用 Rust', '懂限价订单簿与市场微观结构：maker / taker、队列位置、逆向选择、markout', '交易所连接：REST、WebSocket、FIX，订单状态机、限频与断线处理', '研究岗常要求数学、计算机或量化相关学位，并考概率统计'],
        plus: ['做市、高频或自营交易经验', '期权定价、Greeks 与波动率曲面', 'DeFi 连接：RPC、链上 DEX、RFQ 与意图交易', '加密货币经验（不少公司写明非必需）'],
        test: '常见流程是初筛、在线测评或 take-home、技术面和系统设计终面；常考概率与期望、做市盈亏、回测陷阱、本地订单簿与报价器代码、跨所做市与风控设计。',
        can: ['说清做市的盈亏结构，推导逆向选择的打平点', '维护本地订单簿并给出带库存偏斜和保护的报价', '拆解做市 PnL 和 markout，识别回测里的成交假设与前视偏差', '算资金费套利和期现套利的净年化'],
        entry: { from: '量化开发、高频交易或低延迟系统', proof: '回测与模拟盘记录，或一个带风控的做市机器人演示（标明不构成投资建议）', first: '读 <a href="#m11-14">M11.14</a>，用 <a href="#m15-4">M15.4</a> 的市场做一个报价策略回测' },
        mods: ['m11', 'm09', 'm10'], proj: ['m11-14', 'm15-2', 'm15-4'],
        src: [['GSR · Quant Developer', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4978886101'], ['Keyrock · Rust Engineer - Trading Systems', 'https://jobs.ashbyhq.com/Keyrock/7329eacf-83d2-419c-b519-8288659bf71b'], ['Galaxy · VP, Algo Trading / SOR Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6132329004'], ['Selini Capital · Experienced Quantitative Researcher', 'https://job-boards.greenhouse.io/selinicapital/jobs/4805443008'], ['B2C2 · Trader (Market Making)', 'https://job-boards.eu.greenhouse.io/b2c2/jobs/4997630101']] },
      { id: 'm24-3', n: 'MEV 工程师', ind: ['trading'], en: 'MEV Engineer · Block Builder Engineer · MEV Infrastructure Engineer · Solver Engineer', tr: 'cex', freq: '少',
        what: '招聘时多拆成“区块构建 / MEV 基础设施工程师”和“Solver（意图与路由）工程师”：前者用 Rust 做构建者、中继与订单流管线，后者做意图拍卖的报价、路由与结算。这个岗位名目前只见于海外招聘，英文原名 MEV Engineer / Block Builder Engineer。',
        req: ['生产级 Rust（部分团队用 Go 或 C++），写过延迟敏感的网络服务，会用火焰图和 perf 调优', '理解 MEV 供应链与 PBS：搜索者、构建者、中继、提议者、时机博弈', '熟悉 EVM 执行与 Gas 计量，能用 revm 一类执行器做本地模拟', '构建者与基础设施岗常要求 2–4 年以上区块链或 MEV 经验（资深岗更高），并能承担 on-call'],
        plus: ['跑过套利、清算或构建者等实盘系统', '开源贡献（rbuilder、reth、mev-boost 相关项目）', 'Solana 方向：Jito bundle、Yellowstone gRPC、优先费', 'HFT 或低延迟交易背景', '研究工程岗：SQL / ClickHouse 做 MEV 数据分析'],
        test: '常考 slot 时序与 MEV-Boost 流程、现场算三明治和最优套利投入量、设计构建者或套利机器人、排查 bundle 不上链；小团队常有带回家作业或付费试工。',
        can: ['说清 PBS 和 MEV-Boost 的流程与信任假设', '用整数实现 getAmountOut 并求两池套利的最优投入量', '设计一个原子套利机器人或简化构建者，讲清冲突、出价和失败路径'],
        entry: { from: '低延迟交易、系统编程（Rust）', proof: '开源的套利、清算或构建相关工具，或对 MEV 数据的公开分析', first: '用 <a href="#m15-3">M15.3</a> 的池子写一个套利发现脚本，先在本地分叉链上跑' },
        mods: ['m04', 'm10', 'm05', 'm06'], proj: ['m15-3', 'm04-7'],
        src: [['Adaptiq（Eureka Labs）区块构建工程师', 'https://freehire.me/jobs/software-engineer-blockchain-adaptiq-xjtcgveu'], ['Defuse Labs Solver 工程师', 'https://freehire.me/jobs/senior-software-engineer-solvers-defuse-labs-yr7cfqwv']] }
    ] },
  { id: 'data', name: '数据、风控与研究', mod: 'm25', learn: ['m12', 'm05'], tracks: ['data'], who: 'Chainalysis、TRM Labs、Elliptic、Nansen、Dune 等数据与合规公司，交易所的风控与合规团队，Paradigm、a16z crypto 等投资与研究机构',
    what: '用链上和业务数据回答问题：链上数据分析与数据工程做指标和数据管道，风控研发做实时反欺诈和反洗钱规则，区块链调查做资金追踪和制裁筛查，行业研究做协议尽调和投研报告。SQL 和链上数据模型是共同底座。',
    roles: [
      { id: 'm25-1', n: '链上数据分析工程师', ind: ['data'], en: 'Onchain Data Analyst · Onchain Analytics Engineer · Data Engineer (Onchain Data) · Growth Data Analyst · Data Scientist', tr: 'data', freq: '多',
        what: '招聘时拆成四类：链上数据分析师（分析工程师，SQL/dbt 建指标与看板）、链上数据工程师（多链索引与实时管道）、交易所增长数据分析师、产品数据科学家。',
        req: ['2 年以上生产级 SQL（DuneSQL、BigQuery 或 Snowflake），熟练使用窗口函数', '懂协议收入来源（手续费、借款利息、质押奖励），能区分 Fees 与 Revenue', '能读合约，从日志和内部调用解释资金流向', '数据质量负责到底：口径文档、去重、精度、对账', '数据工程岗：dbt / Airflow，Kafka、Flink 或 Spark，ClickHouse 等列式仓库，处理重组与幂等'],
        plus: ['Python、Go', 'Dune、Allium、Flipside、Nansen 等数据平台', '多链数据（Solana、比特币）', 'LLM 与 Text2SQL、RAG（2026 年交易所 JD 常见）', '公开的 Dune 看板或 Spellbook 贡献'],
        test: '分析岗常见：初筛 → 带回家分析一个真实协议并讲解 → 现场 SQL；数据工程岗多为在线编码 + 管道系统设计 + 项目深挖。',
        can: ['用 DuneSQL 从原始日志解码事件，写出日活、首跳去重成交量、留存、集中度查询', '拆解一个协议的 Fees、Supply-side fees 与 Revenue，并和外部数据源对账', '识别刷量、女巫、重复计数和精度错误', '设计带重组回滚、幂等写入和回填的链上数据管道与 dbt 增量模型'],
        entry: { from: '数据分析、数据工程或 BI', proof: '公开的 Dune 看板或 Spellbook 贡献，口径写清、别人能复算', first: '按 <a href="#m12-4">M12.4</a> 做一个协议的核心指标看板' },
        mods: ['m12', 'm04', 'm05', 'm01'], proj: ['m12-4', 'm01-8'],
        src: [['Token Terminal 链上分析工程师', 'https://tokenterminal.com/careers/onchain-analytics-engineer'], ['OKX 链上数据工程', 'https://job-boards.greenhouse.io/okx/jobs/7990958003'], ['Bybit 增长数据分析', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5059629101'], ['Phantom 数据科学家', 'https://jobs.ashbyhq.com/phantom/2152bd2d-cdf8-418e-9c03-eae970e630a2']] },
      { id: 'm25-2', n: '风控研发工程师', ind: ['cex'], en: 'Software Engineer, Risk · Risk Strategy Analyst · Compliance Engineer · Data Scientist, Risk · Market Surveillance Analyst', tr: 'data', freq: '中',
        what: '招聘分五类：风控研发工程师、合规研发工程师、风控算法工程师写系统和模型；风控策略分析师、市场监察分析师用 SQL 定规则、查告警，不写生产代码。',
        req: ['工程方向：Java 或 Go，Flink、Kafka 实时计算，规则或决策引擎；状态机、幂等、不可篡改的审计日志', '策略方向：SQL、Python，能设计规则、调阈值、处理案件；3–5 年以上风控策略经验（各家要求不同）', '懂 KYC、KYT、制裁筛查和旅行规则'],
        plus: ['机器学习异常检测、图算法', 'Chainalysis、TRM、Elliptic 等链上追踪工具', 'CAMS 证书', '用 LLM 做名单消歧、分析员辅助'],
        test: '常让你设计一条监控规则或一个合规引擎，说出误报和漏报怎么处理；策略岗常有 SQL 笔试。',
        can: ['设计充提筛查和规则引擎', '说清 KYT 的直接暴露和间接暴露', '建立案件管理与审计日志'],
        entry: { from: '支付风控、反欺诈或金融合规', proof: '一套规则加链上地址风险的风控演示，能解释每条规则拦了什么、误报多少', first: '做 <a href="#m15-5">M15.5 合规引擎</a>，用公开的被盗资金地址做一次回放' },
        mods: ['m12', 'm09'], proj: ['m12-8', 'm15-5'],
        src: [['Bybit · Principal Backend Development Engineer (Risk)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4962938101'], ['Bybit · Senior Risk Strategy Analyst', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4856962101'], ['OKX · Principal / Staff Engineer - Compliance', 'https://job-boards.greenhouse.io/okx/jobs/7736920003'], ['OKX · Sr Data Scientist, Risk Strategy', 'https://job-boards.greenhouse.io/okx/jobs/7552740003'], ['OKX · Compliance Analyst, Market Surveillance (San Francisco)', 'https://job-boards.greenhouse.io/okx/jobs/8231765003']] },
      { id: 'm25-3', n: '区块链调查分析师', ind: ['data'], en: 'Blockchain Investigator · AML Investigator · Threat Intelligence Analyst · Sanctions Investigator', tr: 'data', freq: '中',
        what: '招聘分四类：区块链调查分析师追资金、做归因；反洗钱调查专员处理告警、写 SAR；威胁情报分析师盯朝鲜黑客和洗钱网络；制裁调查分析师处理名单命中和制裁暴露。这个岗位名是海外招聘英文原名 Blockchain Investigator 的直译，中文招聘里少见。',
        req: ['熟练使用 Chainalysis Reactor、TRM、Elliptic 中至少一种', '能跨 UTXO、账户模型、跨链桥和混币器追踪资金', 'AML / CFT、制裁与可疑报告要求', '多数岗位要求 2–5 年调查或 AML 经验（入门分诊岗 1–3 年，资深情报岗 5 年以上），报告写作能力强'],
        plus: ['SQL、Python、Dune', 'OSINT、执法或政府调查背景', 'CRC、CAMS 等认证', '会用 AI 工具加速调查，并能识别它的错误'],
        test: '常见流程是招聘方初筛、用人经理深挖、技能面，终面做一个追踪案例（case study）并答辩；部分公司单独评估 AI 使用能力。',
        can: ['用地址聚类和标签追踪一笔被盗资金，并给每一跳标置信度', '写出事实与推断分开、可复核的调查报告', '说清可疑交易上报、制裁暴露和旅行规则的要求'],
        entry: { from: '反洗钱、反欺诈、执法或 OSINT', proof: '一份公开的资金追踪报告：从被盗地址追到交易所或混币器，每一跳都有链上证据', first: '按 <a href="#m12-5">M12.5</a> 复盘一次公开的被盗事件' },
        mods: ['m12', 'm06'], proj: ['m12-5', 'm15-5'],
        src: [['Coinbase 链上调查员', 'https://www.coinbase.com/careers/positions/8051513?gh_jid=8051513'], ['OKX 反洗钱调查', 'https://job-boards.greenhouse.io/okx/jobs/8200484003'], ['Chainalysis 朝鲜与华语网络情报分析', 'https://jobs.ashbyhq.com/chainalysis-careers/94f79db2-a49a-46ec-978e-5d453841087f'], ['Robinhood 加密制裁调查', 'https://boards.greenhouse.io/robinhood/jobs/8162450']] },
      { id: 'm25-4', n: '研究员 / 研究分析师', ind: ['data'], en: 'Research Analyst · Investment Associate (Venture) · Investment Analyst, Liquid Tokens', tr: 'data', freq: '中',
        what: '招聘分三类：研究分析师写研报和项目尽调；一级投资经理找项目、写投委会备忘录；二级代币投研给流动性基金出代币论点和持仓跟踪。',
        req: ['DeFi 机制与代币经济：供应、解锁、价值捕获', '会用 Dune、DefiLlama、Token Terminal、Nansen 取数，能读懂口径', '基础 SQL 或 Python', '写作能力强，能写长文研报和一页备忘录；海外与香港岗位要求英文'],
        plus: ['估值与财务建模（倍数、情景分析，部分基金岗要 DCF、IRR）', '投行、卖方研究、PE 或咨询背景', '能读合约权限：代理、时间锁、多签'],
        test: '常见流程是初筛、研究面（市场观点、代币与链上指标），再加 3–7 天的带回家研究作业和讲解追问，最后是合伙人面。',
        can: ['现场算 FDV、P/F、P/S 和激励后的 earnings，并说清口径', '读懂解锁表并量化解锁压力', '按固定框架写出一页可复查的研究备忘录'],
        entry: { from: '卖方研究、投行、咨询或财经写作', proof: '3–5 篇公开的项目研究：商业模式、代币经济、风险和数据都有出处', first: '按 <a href="#m05-8">M05.8</a> 写一篇代币经济分析，并核对合约里的权限设置' },
        mods: ['m05', 'm12'], proj: ['m05-8', 'm05-6', 'm12-4'],
        src: [['Binance 项目研究与尽调', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002761101'], ['Gate Ventures 高级投资助理', 'https://jobs.lever.co/gate/76f72a07-c5d4-404e-af59-15b66a05297c'], ['Pantera 流动性代币投资分析师', 'https://jobs.theblockchainassociation.org/companies/pantera-capital-2/jobs/87964074-investment-analyst-liquid-strategies']] }
    ] },
  { id: 'agent', name: 'AI Agent', mod: 'm26', learn: ['m13'], tracks: ['agent'], who: '交易所和钱包的 AI 产品团队，链上 Agent 框架与基础设施公司',
    what: '让 AI 代理读链、调用工具，在权限上限内自动交易或提供服务。和普通 AI 应用工程师相比，多了钱包权限、交易模拟、人工审批，以及防止提示词注入造成资金损失。',
    roles: [
      { id: 'm26-1', n: 'AI Agent 工程师', ind: ['ai'], en: 'AI Agent Engineer · Agent Platform Engineer · AI Developer Productivity Engineer · Machine Learning Engineer (LLM)', tr: 'agent', freq: '多',
        what: '真实招聘拆成五类：Agent 应用工程师（交易/客服/付款 Agent）、Agent 平台工程师、AI 提效工程师、LLM 算法工程师，以及少量去中心化训练与推理的协议工程师。',
        req: ['3–4 年以上后端或系统经验，1–2 年以上生产级 LLM / Agent 经验（工具调用、RAG、结构化输出、有状态 Agent）', 'Python、Go、Java 都常见（交易所多要 Go 或 Java）', '评测体系（evals）与发布检查；超时、重试、状态管理、链路追踪与审计'],
        plus: ['MCP、Agent 框架（LangGraph 等）、A2A，做过 SDK 或 CLI', '加密原生知识：DEX、永续、跨链风险，能读 Solidity；自托管钱包与链上交易', '链上支付（x402）、权限控制与人工审批流程'],
        test: '先深挖你上线过的 LLM 功能和效果数据，再考现场编码（Python 或 Go）、Agent 系统设计和评测方法；写链岗位必问怎么控制最坏损失。',
        can: ['把链上能力做成最小权限的工具（MCP）', '用确定性策略引擎、模拟和链上限额拦截危险交易', '设计 Agent 支付流程与预算闸门', '用评测集和影子模式证明 Agent 可以上线'],
        entry: { from: 'LLM 应用、后端或平台工程', proof: '一个能安全读写链的 Agent：有权限上限、交易模拟和人工审批', first: '做 <a href="#m15-6">M15.6 策略交易 Agent</a>，重点写清权限设计' },
        mods: ['m13', 'm08'], proj: ['m13-9', 'm15-6', 'm13-2'],
        src: [['Binance AI Agent Engineer', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002667101'], ['Bybit Senior Agent Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5045227101'], ['Coinbase AI Developer Productivity', 'https://www.coinbase.com/careers/positions/8366842?gh_jid=8366842'], ['Binance LLM Applied Data Scientist', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002635101'], ['Pluralis Inference Verification', 'https://jobs.ashbyhq.com/pluralis-research/fb000d3c-9464-4230-9876-0910f20e5109']] }
    ] }
];
const JOB_SOURCES = [['深潮 TechFlow：2025 Web3 招聘年终回顾', 'https://techflowpost.substack.com/p/web3-2025'], ['CoinGecko：2026 上半年加密招聘趋势', 'https://www.coingecko.com/learn/crypto-hiring-trends-h1-2026'], ['web3.career', 'https://web3.career/']];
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
    const mins = list.reduce((s, c) => s + minutesOf(c), 0);
    note.textContent = `必修 ${list.length} 篇，阅读约 ${Math.round(mins / 60)} 小时；灰色为选修。`;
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
  return `<div class="tags">${reqHtml(c)}<span class="lvl lvl-${lv}">${lv}</span><span>阅读约 ${minutesOf(c)} 分钟（不含动手）</span>${musts.length ? `<span>方向路线必读：${musts.join(' · ')}</span>` : ''}</div>`;
}
/* required / optional badge: only the foundation part has optional articles; domain modules are picked by interest */
function reqOf(c) { if (!c.mod || !c.sub || isAux(c)) return ''; if (c.kind === 'interview' || c.modNo >= 17) return 'job'; if (c.modNo >= 15) return 'practice'; return !isFoundation(c) ? 'domain' : OPTIONAL[c.id] ? 'opt' : 'req'; }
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
  const html = typeof c.html === 'function' ? c.html() : c.html;
  const m = html.match(/前置章节[\s\S]*?<\/div>/);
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
  const link = (c, label, code) => `<a class="navlink" href="#${c.id}" data-id="${c.id}"${c.mod && c.sub ? ` title="${reqOf(c) === 'opt' ? '选修 · 适用：' + OPTIONAL[c.id] + ' · ' : reqOf(c) === 'req' ? '必修 · ' : ''}${levelOf(c)} · 约 ${minutesOf(c)} 分钟"` : ''}><span class="code">${code || c.code}</span><span>${label || c.nav || c.title}</span>${reqOf(c) === 'opt' ? '<span class="optmk">选</span>' : ''}</a>`;
  const mods = H.ch.filter(c => c.mod && c.sub === 0);
  $('#navGroups').innerHTML =
    `<div class="group trackbox"><h4>我的方向</h4><select id="trackSel" class="search" aria-label="选择学习方向"><option value="">全部内容</option>${TRACKS.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select><div class="small muted" id="trackNote" style="padding:2px 8px"></div></div>` +
    `<div class="group"><h4>起步</h4>${H.ch.filter(c => c.group === 'start').map(c => link(c)).join('')}<div class="small muted" id="progAll" style="padding:2px 8px"></div></div>` +
    BOOK_PARTS.map(bp => `<div class="group"><h4>${bp.name}</h4>${mods.filter(m => m.modNo >= bp.from && m.modNo <= bp.to).map(m => `<details class="mod" data-mod="${m.mod}"><summary><span class="code">${m.code}</span><span class="mt">${m.nav || m.title}</span><span class="prog" data-prog="${m.mod}"></span></summary>${H.ch.filter(c => c.mod === m.mod).map(c => c.sub === 0 ? link(c, '模块总览', '总览') : (PART[c.id] ? `<div class="navpart">${PART[c.id]}</div>` : '') + link(c)).join('')}</details>`).join('')}</div>`).join('') +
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
  const where = c.mod ? (isAux(c) ? `模块 ${c.code}` : c.sub ? `模块 ${c.code.split('.')[0]} · 第 ${c.sub} 篇` : `模块 ${c.code} · 总览`) : c.code;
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
  return `<div class="subs"><div class="k">本模块共 ${subs.length} 篇子文章 · 建议先读完总览，再按顺序深入</div><div class="cards">${subs.map(x => (PART[x.id] ? `<div class="cardpart">${PART[x.id]}</div>` : '') + `<a class="card" href="#${x.id}"><span class="from">${x.code} · ${reqOf(x) === 'req' ? '必修 · ' : reqOf(x) === 'opt' ? '选修 · ' : ''}${levelOf(x)} · ${minutesOf(x)} 分钟${DONE.has(x.id) ? ' · ✓ 已学完' : ''}</span>${reqOf(x) === 'opt' ? `<span class="d">适用：${OPTIONAL[x.id]}</span>` : ''}<span class="t">${x.nav || x.title}</span>${x.desc ? `<span class="d">${x.desc}</span>` : ''}</a>`).join('')}</div></div>`;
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
  return s ? `<a class="slides-cta" href="slides.html#${c.id}"><b>▶ 看 Slides</b><span>${s.pages} 页动画，几分钟过完本章要点</span></a>` : '';
}
function render(id) {
  if (ALIAS[id]) { id = ALIAS[id]; history.replaceState(null, '', '#' + id); }
  const view = $('#view');
  let c = H.byId[id];
  if (id && id.startsWith('lab-') && H.labs[id.slice(4)]) {
    const lid = id.slice(4), L = H.labs[lid], chap = H.byId[L.ch];
    view.innerHTML = `<div class="blockhead"><div class="h">LAB</div><div class="row">来自 <b>${chap.code} ${chap.title}</b></div><div class="row"><a href="#${chap.id}">← 回到文章</a> · <a href="#labs">全部实验</a></div></div><h1>${L.title}</h1>${lab(lid)}`;
    c = chap;
  } else {
    if (!c) { c = H.ch[0]; id = c.id; }
    view.innerHTML = (c.group === 'tools' || c.plain ? '' : blockHead(c)) + slidesCta(c) + (typeof c.html === 'function' ? c.html() : c.html) + refsHtml(c.id) + (c.plain ? '' : pager(c));
    if (c.mod && c.sub === 0) { const mt = $('.meta', view); if (mt) mt.insertAdjacentHTML('afterend', subGrid(c) + depGraph(c)); }
    if (c.mod && c.sub > 0) { const mt = $('.meta', view); if (mt) mt.insertAdjacentHTML('afterbegin', tagsHtml(c)); }
    if (c.mod && c.sub > 0) { const mt = $('.meta', view), wh = workHint(c); if (mt && wh) mt.insertAdjacentHTML('afterend', wh); }
  }
  $$('.lab-slot', view).forEach(s => mountLab(s, s.dataset.lab));
  if (c.mod && !String(id).startsWith('lab-')) setLast(c.id);
  const navId = id.startsWith('lab-') ? 'labs' : id;
  $$('.navlink').forEach(a => a.dataset.id === navId ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('details.mod').forEach(d => { if (d.dataset.mod === c.mod) d.open = true; });
  document.body.classList.remove('menu-open');
  window.scrollTo(0, 0);
  fitArt(view);
  renderDiagrams(view);
  buildToc(view);
  if (c.after) c.after(view);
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
  hs.forEach((h, i) => { h.id = h.id || 'h-' + i; });
  list.innerHTML = hs.map(h => `<a href="#" data-to="${h.id}" class="${h.tagName === 'H3' ? 'l3' : 'l2'}">${esc(h.textContent)}</a>`).join('');
  try {
    tocObs = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) $$('a', list).forEach(a => a.classList.toggle('on', a.dataset.to === en.target.id)); });
    }, { rootMargin: '-60px 0px -70% 0px' });
    hs.forEach(h => tocObs.observe(h));
  } catch (e) {}
}
document.addEventListener('click', e => {
  const a = e.target.closest('#tocList a');
  if (a) { e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); $('#toc').classList.remove('open'); return; }
  if (e.target.closest('#tocFab')) { const t = $('#toc'); const o = t.classList.toggle('open'); $('#tocFab').setAttribute('aria-expanded', o); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-markdone]'); if (!b) return;
  const id = b.dataset.markdone, v = !DONE.has(id); setDone(id, v);
  b.className = 'btn ' + (v ? '' : 'primary'); b.textContent = v ? '✓ 已学完（点击取消）' : '标记本篇为已学完';
});

/* ---------- mermaid ---------- */
let mmdReady = false, mmdSeq = 0;
function mmdInit() {
  if (!window.mermaid) return false;
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
  mermaid.initialize({
    startOnLoad: false, theme: 'base', securityLevel: 'strict',
    fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
    flowchart: { htmlLabels: true, curve: 'basis', padding: 10, nodeSpacing: 34, rankSpacing: 38, wrappingWidth: 180 },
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
const FK_SIGN = /私钥|签名|sign|密钥|助记词/i, FK_RISK = /失败|revert|丢弃|攻击|被盗|拒绝|回滚|漏洞|超时|拉黑|清算|强平/i, FK_OK = /成功|完成|上链|确认|finalized|入账|到账|广播|返回结果|执行/i;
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
    if (l === 'autonumber') { auto = true; continue; }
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
  if (actors.length < 2 || actors.length > 6 || !rows.some(r => r.t === 'msg')) return null;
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
function fkFromMermaid(src) {
  if (/^%%raw/.test(src)) return null;             // author asked for the plain Mermaid rendering
  const st = fkChain(src); if (st) return { html: fkSteps(st), kind: 'steps' };
  const sq = fkSeq(src); if (sq) return { html: fkLanes(sq), kind: 'lanes' };
  const sm = fkStateParse(src); if (sm) return { html: fkStateHtml(sm), kind: 'state' };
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

/* readable diagrams: if a flowchart would shrink below MMD_MIN (or grow taller than a screen), try the other direction;
   whatever still shrinks below MMD_FLOOR is shown at MMD_FLOOR with horizontal scroll. */
const MMD_MIN = 0.6, MMD_FLOOR = 0.75, MMD_TALL = 1000;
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
  if (/^\s*(flowchart|graph)\s+(LR|RL|TB|TD|BT)/.test(src) && (best.s < MMD_MIN || best.shownH > MMD_TALL)) {
    try {
      const b = (await mermaid.render('mmd' + (++mmdSeq), mmdFlip(src))).svg, mb = mmdMeasure(b, avail);
      const better = best.s < MMD_MIN
        ? mb.s >= best.s + 0.15 && mb.shownH <= 1600            // too narrow: accept a taller but readable layout
        : mb.s >= MMD_MIN && mb.shownH < best.shownH * 0.8;     // too tall: accept a wider layout that stays readable
      if (better) best = { svg: b, ...mb, flipped: true };
    } catch (e) { $$('#dmmd' + mmdSeq).forEach(n => n.remove()); }
  }
  return best;
}
/* debug helper: measure every diagram at a given column width, e.g. await mmdAudit(790) */
async function mmdAudit(avail) {
  if (!mmdReady) mmdInit();
  const out = [];
  for (let i = 0; i < H.mmd.length; i++) {
    try { const r = await mmdRender(mmdStyle(H.mmd[i]), avail); out.push({ k: i, s: +r.s.toFixed(2), eff: +Math.max(r.s, MMD_FLOOR).toFixed(2), h: Math.round(r.h * Math.max(r.s, MMD_FLOOR)), flipped: r.flipped }); }
    catch (e) { out.push({ k: i, err: String(e).slice(0, 80) }); }
  }
  return out;
}
async function renderDiagrams(root) {
  const bodies = $$('.mmd-body', root);
  if (!bodies.length) return;
  const mmOk = mmdReady || mmdInit();
  for (const b of bodies) {
    const src = H.mmd[+b.dataset.k];
    const fk = fkFromMermaid(src);                 // simple chains and sequences become HTML cards / swimlanes
    if (fk) { b.innerHTML = fk.html; b.closest('figure').classList.add('fig-html', 'fk-' + fk.kind); continue; }
    if (!mmOk) { b.innerHTML = `<pre class="mmd-fallback">${esc(src)}</pre>`; continue; }
    try {
      const avail = Math.max(240, b.clientWidth - 28);
      const r = await mmdRender(mmdStyle(src), avail);
      b.innerHTML = r.svg;
      const fig = b.closest('figure');
      fig.classList.add('ready');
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
  const svg = $('svg', fig); if (!svg) return;
  const clone = svg.cloneNode(true);
  const vb = svg.viewBox && svg.viewBox.baseVal;
  V.w = (vb && vb.width) || svg.getBoundingClientRect().width; V.h = (vb && vb.height) || svg.getBoundingClientRect().height;
  clone.setAttribute('width', V.w + 24); clone.setAttribute('height', V.h + 24); clone.style.maxWidth = 'none';
  V.w += 24; V.h += 24;
  $('#vStage').innerHTML = ''; $('#vStage').appendChild(clone);
  $('#vTitle').textContent = $('.mmd-title span', fig).textContent;
  $('#viewer').hidden = false; document.body.style.overflow = 'hidden';
  vFit(); $('#vClose').focus();
}
function closeViewer() { $('#viewer').hidden = true; document.body.style.overflow = ''; }
function initViewer() {
  document.addEventListener('click', e => { const b = e.target.closest('figure.mmd.ready'); if (b && !e.target.closest('figcaption')) openViewer(b); });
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
  document.addEventListener('keydown', e => { if ($('#viewer').hidden) return; if (e.key === 'Escape') closeViewer(); if (e.key === '+' || e.key === '=') vZoomAt(1.25, ...ctr()); if (e.key === '-') vZoomAt(.8, ...ctr()); if (e.key === '0') vFit(); });
}

/* ---------- search ---------- */
let IDX = null;
function buildIndex() {
  const tmp = document.createElement('div');
  IDX = H.ch.map(c => { tmp.innerHTML = typeof c.html === 'function' ? c.html() : c.html; return { c, text: tmp.textContent.replace(/\s+/g, ' ') }; });
  Object.entries(H.labs).forEach(([id, L]) => IDX.push({ c: { id: 'lab-' + id, code: 'LAB', title: L.title }, text: L.title + ' ' + L.desc }));
}
function search(q) {
  const box = $('#results');
  q = q.trim();
  if (!q) { box.hidden = true; $('#navGroups').hidden = false; return; }
  if (!IDX) buildIndex();
  const ql = q.toLowerCase();
  const hits = IDX.map(({ c, text }) => {
    const i = text.toLowerCase().indexOf(ql);
    const inTitle = c.title.toLowerCase().includes(ql);
    if (i < 0 && !inTitle) return null;
    const st = Math.max(0, i - 24);
    const snip = i < 0 ? '' : esc(text.slice(st, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length, i + q.length + 40));
    return { c, snip, score: inTitle ? 0 : 1 };
  }).filter(Boolean).sort((a, b) => a.score - b.score);
  box.innerHTML = hits.length ? hits.slice(0, 30).map(h => `<a class="result" href="#${h.c.id}"><b>${h.c.code} ${esc(h.c.title)}</b><span>…${h.snip}…</span></a>`).join('') : '<div class="muted small" style="padding:8px">没有结果。换一个关键词。</div>';
  box.hidden = false; $('#navGroups').hidden = true;
}
