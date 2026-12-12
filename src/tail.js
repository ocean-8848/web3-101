/* ---------- 工具页：实验室、术语表；启动 ---------- */
sortCh();
CUR = 'labs';
addCh({ id: 'labs', code: 'LAB', group: 'tools', nav: `交互实验室（${Object.keys(H.labs).length} 个）`, title: '交互实验室', html: (() => {
  const mods = H.ch.filter(c => c.mod && c.sub === 0);
  return `<h1>交互实验室</h1>
<p>${Object.keys(H.labs).length} 个实验覆盖全部 ${mods.length} 个模块。每个实验都能单独打开，也嵌在对应文章里。读结论之前，先亲手改一次参数。</p>
${call('info', '<p>实验中的数字是示例值，用于演示机制。真实协议的参数会变化。</p>')}
${mods.map(c => { const ls = Object.entries(H.labs).filter(([, L]) => H.byId[L.ch] && H.byId[L.ch].mod === c.mod); return ls.length ? `<h2>${c.code} ${c.nav || c.title}</h2><div class="cards">${ls.map(([id, L]) => `<a class="card" href="#lab-${id}"><span class="from">LAB · ${H.byId[L.ch].code}</span><span class="t">${L.title}</span><span class="d">${L.desc}</span></a>`).join('')}</div>` : ''; }).join('')}`;
})() });

CUR = 'glossary';
addCh({ id: 'glossary', code: 'GLO', group: 'tools', nav: '术语总表', title: '术语总表', html: (() => {
  const seen = new Set();
  const list = H.terms.filter(x => { const k = x.t.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  return `<h1>术语总表</h1>
<p>全部文章的术语，共 ${list.length} 条。输入关键词过滤，点击文章编号跳转。</p>
<input class="search" id="gq" type="search" placeholder="过滤术语，例如：Gas、清算、MPC" style="max-width:420px">
${tbl(['术语', '英文', '定义', '出处'], list.map(x => [`<strong>${x.t}</strong>`, x.en, x.d, `<a href="#${x.ch}">${H.byId[x.ch] ? H.byId[x.ch].code : x.ch}</a>`]))}`;
})(),
  after(view) {
    const q = $('#gq', view);
    q.addEventListener('input', () => { const s = q.value.trim().toLowerCase(); $$('tbody tr', view).forEach(tr => { tr.hidden = s && !tr.textContent.toLowerCase().includes(s); }); });
  }
});

/* role map: what each Web3 job does, the abilities it needs, where the handbook teaches them, and the project that proves them */
CUR = 'roles';
addCh({ id: 'roles', code: 'ROLE', group: 'tools', nav: '岗位能力地图', title: '岗位能力地图', html: () => {
  const L = id => H.byId[id] ? `<a href="#${id}">${H.byId[id].code}${H.byId[id].sub ? ' ' + (H.byId[id].nav || '') : ''}</a>` : '';
  const Ls = ids => ids.map(L).filter(Boolean).join('、');
  const trName = id => (TRACKS.find(t => t.id === id) || {}).name || '';
  const EXT = { '合约审计与安全研究员': '深入内容见姊妹手册 <a href="https://claude.ai/artifact/AuMf2iv5HSYVzvQiBEE6pA" target="_blank" rel="noopener noreferrer">《Web3 安全手册》</a>。' };
  const src = r => r.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('、');
  const role = r => `<h3>${r.n}</h3><p class="small muted">${r.en} · 招聘量：${r.freq}</p><p>${r.what}${EXT[r.n] ? ' ' + EXT[r.n] : ''}</p>
${tbl(['要求', '内容'], [['必备', `<ul>${r.req.map(x => `<li>${x}</li>`).join('')}</ul>`], ['加分', r.plus.join('；')], ['面试怎么考', r.test], ['能力自检', `<ul>${r.can.map(x => `<li>${x}</li>`).join('')}</ul>`]])}
<p class="small muted">在哪学：${Ls(r.mods)}；阶段测验：${r.mods.map(m => H.byId[m + '-quiz'] ? L(m + '-quiz') : '').filter(Boolean).join('、') || '—'}；作品：${Ls(r.proj)}；面试题：${Ls(['m17-1', r.dom.bank])}；招聘信息样例：${src(r)}</p>`;
  return `<h1>岗位能力地图</h1>
<p>本页先按<strong>应用领域</strong>（在哪类公司、做哪类产品），再按<strong>岗位</strong>，把 Web3 常见技术岗位和本手册对应起来：每个岗位做什么、招聘要求里反复出现哪些技能、面试怎么考、在哪里学、用哪个项目证明。“具备初步实战能力”的标准是：<strong>读完必读模块、做完对应的阶段测验（首答正确率 ≥ 80%）、交付至少一个作品项目</strong>。</p>
${call('info', `<p>任职要求依据 2025–2026 年各公司招聘页和招聘报告整理（每个岗位末尾附招聘信息样例；招聘页随时会下线），是学习规划用的参照，不是招聘标准。招聘量是同一领域内的相对多少。行业整体数据见 ${JOB_SOURCES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('、')}。</p>`)}
<h2>总览</h2>
${tbl(['应用领域', '岗位', '招聘量', '对应学习路线', '题库'], JOB_DOMAINS.flatMap(d => d.roles.map((r, i) => [i ? '' : `<strong>${d.name}</strong>`, `<a href="#roles" data-jump="${r.n}">${r.n}</a>`, r.freq, `<button type="button" class="btn" data-role-track="${r.tr}">${trName(r.tr)}</button>`, i ? '' : L(d.bank)])))}
${JOB_DOMAINS.map(d => `<h2>${d.name}</h2><p>${d.what}典型雇主：${d.who}。</p>${d.roles.map(r => role(Object.assign({ dom: d }, r))).join('')}`).join('')}
<h2>跨领域：Web3 产品经理</h2>
<p>选赛道、定方案，平衡体验、安全与合规。本手册没有单独的题库，但下面几项能力是产品岗面试的高频话题：</p>
<ul><li>说清主要应用赛道的商业模式和依赖的基础设施</li><li>判断一个功能会带来哪些合规义务</li><li>读懂代币经济、治理和激励设计</li><li>和工程团队一起写威胁模型与上线清单</li></ul>
<p class="small muted">在哪学：${Ls(['m00', 'm05', 'm14', 'm12'])}；作品：${Ls(['m16-1'])}</p>
<h2>所有岗位的共同底座</h2>
<ul><li>${Ls(['m00', 'm01'])}：信任模型、哈希、签名、交易与节点。</li><li>${Ls(['m00-6'])}：安全第一课。所有岗位都会接触私钥或资金。</li><li>${Ls(['m15'])}：在本地跑通你所选领域的 Demo，读懂它的测试。</li><li>${Ls(['m16'])}：用毕业项目把多个模块串起来，这是最有说服力的作品。</li></ul>`;
}, after(view) {
  $$('[data-role-track]', view).forEach(b => b.addEventListener('click', () => { setTrack(b.dataset.roleTrack); b.textContent = '✓ 已切换'; }));
  $$('[data-jump]', view).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const h = $$('h3', view).find(x => x.textContent === a.dataset.jump); if (h) { h.style.scrollMarginTop = '72px'; h.scrollIntoView({ block: 'start' }); } }));
} });

/* home page table of contents, built from the registry */
H.byId.home.after = view => {
  const tb = $('[data-tracks]', view);
  if (tb) {
    const draw = () => {
      tb.innerHTML = `<div class="tracks">${TRACKS.map(tr => {
        const list = H.ch.filter(c => isReading(c) && trackHas(tr, c));
        const mins = list.reduce((s, c) => s + minutesOf(c), 0);
        const proj = list.filter(c => levelOf(c) === '实战').map(c => `<a href="#${c.id}">${c.code}</a>`).join(' ');
        return `<div class="track${curTrack && curTrack.id === tr.id ? ' on' : ''}"><span class="t">${tr.name}</span><span class="d">${tr.who}</span><span class="d">必修 ${list.length} 篇 · 阅读约 ${Math.round(mins / 60)} 小时</span><span class="d">实战项目：${proj || '—'}</span><button type="button" class="btn ${curTrack && curTrack.id === tr.id ? '' : 'primary'}" data-track="${tr.id}">${curTrack && curTrack.id === tr.id ? '✓ 当前方向（点击取消）' : '设为我的方向'}</button></div>`;
      }).join('')}</div>`;
      $$('[data-track]', tb).forEach(b => b.addEventListener('click', () => { setTrack(curTrack && curTrack.id === b.dataset.track ? '' : b.dataset.track); draw(); }));
    };
    draw();
  }
  const box = $('[data-toc]', view); if (!box) return;
  const mods = H.ch.filter(c => c.mod && c.sub === 0);
  box.innerHTML = mods.map(m => {
    const subs = H.ch.filter(c => c.mod === m.mod && c.sub > 0);
    const labsOf = c => Object.entries(H.labs).filter(([, L]) => L.ch === c.id).map(([id, L]) => `<a href="#lab-${id}">${L.title}</a>`).join(' · ');
    return `<h3>${m.code} <a href="#${m.id}">${m.nav || m.title}</a></h3>` + tbl(['编号', '文章', '交互实验'], [[m.code, `<a href="#${m.id}">模块总览</a>`, labsOf(m) || '—']].concat(subs.map(s => [s.code, `<a href="#${s.id}">${s.nav || s.title}</a>${s.desc ? `<div class="muted small">${s.desc}</div>` : ''}`, labsOf(s) || '—'])));
  }).join('');
};

/* boot */
(function boot() {
  buildNav();
  initViewer();
  const lc = $('#labCount'); if (lc) lc.textContent = Object.keys(H.labs).length;
  const go = () => render(location.hash.slice(1) || 'home');
  window.addEventListener('hashchange', go);
  const root = document.documentElement;
  try { const sv = localStorage.getItem('w3hb-theme'); if (sv === 'light' || sv === 'dark') root.setAttribute('data-theme', sv); } catch (e) {}
  $('#themeBtn').addEventListener('click', () => {
    const cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nx = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nx);
    try { localStorage.setItem('w3hb-theme', nx); } catch (e) {}
  });
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $('#main').addEventListener('click', () => document.body.classList.remove('menu-open'));
  $('#q').addEventListener('input', e => search(e.target.value));
  $('#results').addEventListener('click', e => { if (e.target.closest('a')) { $('#q').value = ''; search(''); } });
  const rerender = () => { mmdReady = false; const v = $('#view'); renderDiagrams(v); };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(rerender, 50)); } catch (e) {}
  new MutationObserver(() => setTimeout(rerender, 50)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  go();
})();
