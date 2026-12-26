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
addCh({ id: 'glossary', code: 'GLO', group: 'tools', nav: '术语总表', title: '术语总表', lazy: H.split, html: () => {
  const seen = new Set();
  const list = H.terms.filter(x => { const k = x.t.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  return `<h1>术语总表</h1>
<p>全部文章的术语，共 ${list.length} 条。输入关键词过滤，点击文章编号跳转。</p>
<input class="search" id="gq" type="search" placeholder="过滤术语，例如：Gas、清算、MPC" style="max-width:420px">
${tbl(['术语', '英文', '定义', '出处'], list.map(x => [`<strong>${x.t}</strong>`, x.en, x.d, `<a href="#${x.ch}">${H.byId[x.ch] ? H.byId[x.ch].code : x.ch}</a>`]))}`;
},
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
  return `<h1>岗位能力地图</h1>
<p>本页先按<strong>岗位方向</strong>（每天做哪类技术工作），再按<strong>岗位</strong>，列出 Web3 常见技术岗位：在哪些行业招人、招聘量、在本手册哪里学、对应哪条学习路线。岗位名用招聘时真实使用的名称。点岗位名进入它的面试指导，那里有岗位画像与 JD 拆解、面试流程、备考路线、高频题、实操题和模拟面试。“具备初步实战能力”的标准是：<strong>读完必读模块、做完对应的阶段测验（首答正确率 ≥ 80%）、交付至少一个作品项目</strong>。</p>
${call('info', `<p>任职要求依据 2025–2026 年各公司招聘页和招聘报告整理（每篇岗位面试指导末尾附带日期的招聘样例，不代表现在仍在招聘），是学习规划用的参照，不是招聘标准。招聘量是同一方向内的相对多少。按行业看岗位，见 <a href="#m17-3">M17.3 行业地图</a>。行业整体数据见 ${JOB_SOURCES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('、')}。</p>`)}
<h2>总览</h2>
${tbl(['岗位方向', '岗位', '所在行业', '招聘量', '在哪学', '对应学习路线'], JOB_DOMAINS.flatMap(d => d.roles.map((r, i) => [i ? '' : `<strong><a href="#${d.mod}">${d.mod.toUpperCase()} ${d.name}</a></strong>`, L(r.id), indNames(r), r.freq, Ls(r.mods), `<button type="button" class="btn" data-role-track="${r.tr}">${trName(r.tr)}</button>`])))}
<h2>跨方向：Web3 产品经理</h2>
<p>选赛道、定方案，平衡体验、安全与合规。本手册没有单独的题库，但下面几项能力是产品岗面试的高频话题：</p>
<ul><li>说清主要应用赛道的商业模式和依赖的基础设施</li><li>判断一个功能会带来哪些合规义务</li><li>读懂代币经济、治理和激励设计</li><li>和工程团队一起写威胁模型与上线清单</li></ul>
<p class="small muted">在哪学：${Ls(['m00', 'm05', 'm14', 'm12'])}；作品：${Ls(['m16-1'])}；通用题：${Ls(['m17-1'])}</p>
<h2>所有岗位的共同底座</h2>
<ul><li>${Ls(['m00', 'm01'])}：信任模型、哈希、签名、交易与节点。</li><li>${Ls(['m00-6'])}：安全第一课。所有岗位都会接触私钥或资金。</li><li>${Ls(['m15'])}：在本地跑通你所选方向的 Demo，读懂它的测试。</li><li>${Ls(['m16'])}：用毕业项目把多个模块串起来，这是最有说服力的作品。</li></ul>`;
}, after(view) {
  $$('[data-role-track]', view).forEach(b => b.addEventListener('click', () => { setTrack(b.dataset.roleTrack); b.textContent = '✓ 已切换'; }));
} });

/* home page table of contents, built from the registry */
H.byId.home.after = view => {
  const tb = $('[data-tracks]', view);
  if (tb) {
    const draw = () => {
      tb.innerHTML = `<div class="tracks">${TRACKS.map(tr => {
        const list = H.ch.filter(c => isReading(c) && trackHas(tr, c));

        const proj = list.filter(c => levelOf(c) === '实战').map(c => `<a href="#${c.id}">${c.code}</a>`).join(' ');
        return `<div class="track${curTrack && curTrack.id === tr.id ? ' on' : ''}"><span class="t">${tr.name}</span><span class="d">${tr.who}</span><span class="d">必修 ${list.length} 篇</span><span class="d">要交的作品：${(tr.works || []).map(w => `<a href="#${w.final}">${w.n}</a>`).join('、') || '—'}</span><button type="button" class="btn ${curTrack && curTrack.id === tr.id ? '' : 'primary'}" data-track="${tr.id}">${curTrack && curTrack.id === tr.id ? '✓ 当前方向（点击取消）' : '设为我的方向'}</button></div>`;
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
  /* each history entry remembers its reading position, so Back returns to the paragraph you left */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  const POS = (() => { try { return JSON.parse(sessionStorage.getItem('w3hb-pos')) || {}; } catch (e) { return {}; } })();
  let entry = '', st;
  const keep = () => { try { sessionStorage.setItem('w3hb-pos', JSON.stringify(POS)); } catch (e) {} };
  addEventListener('scroll', () => { if (entry) POS[entry] = Math.round(scrollY); clearTimeout(st); st = setTimeout(keep, 300); }, { passive: true });
  addEventListener('pagehide', keep);
  const go = () => {
    const [id, sec] = hashParts(), old = history.state && history.state.k, find = FIND, y = old && POS[old]; FIND = null;
    entry = old || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (!old) history.replaceState({ k: entry }, '');
    render(id, y != null ? { y } : { sec, find });
  };
  window.addEventListener('hashchange', go);
  const root = document.documentElement;
  try { const sv = localStorage.getItem('w3hb-theme'); if (sv === 'light' || sv === 'dark') root.setAttribute('data-theme', sv); } catch (e) {}
  $('#themeBtn').addEventListener('click', () => {
    const cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nx = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nx);
    try { localStorage.setItem('w3hb-theme', nx); } catch (e) {}
  });
  $('#menuBtn').addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $('#main').addEventListener('click', () => setMenu(false));
  $('#main').addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (!a) return; const t = document.getElementById(a.dataset.jump); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  initSearch();
  const rerender = () => { mmdReady = false; const v = $('#view'); renderDiagrams(v); };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(rerender, 50)); } catch (e) {}
  new MutationObserver(() => setTimeout(rerender, 50)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  go();
})();
