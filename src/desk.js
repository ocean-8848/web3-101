/* ---------- 学习台：进度、测验与下一步 ---------- */
CUR = 'desk';
addCh({ id: 'desk', code: 'DESK', group: 'start', nav: '学习台 · 进度总览', title: '学习台：进度、测验与下一步', plain: true, html: () => {
  const all = H.ch.filter(isCounted);
  const arts = all.filter(c => c.sub > 0 && !isAux(c));
  const doneAll = all.filter(c => DONE.has(c.id));
  const doneArts = arts.filter(c => DONE.has(c.id));
  const pct = all.length ? Math.round(doneAll.length / all.length * 100) : 0;

  const stages = all.filter(c => c.kind === 'stage');
  const tried = stages.filter(c => quizInfo(c.mod));
  const passed = stages.filter(c => { const q = quizInfo(c.mod); return q && q.pass; });
  const trackName = curTrack ? curTrack.name : '全部内容';
  const trackCount = curTrack ? H.ch.filter(c => isReading(c) && trackHas(curTrack, c)).length : 0;
  const last = H.byId[LAST];
  const pool = (curTrack ? arts.filter(c => trackHas(curTrack, c)) : arts).filter(c => !DONE.has(c.id));
  const next = pool.slice(0, 3);
  const mods = all.filter(c => c.sub === 0);
  const partOf = n => (BOOK_PARTS.find(p => n >= p.from && n <= p.to) || {}).name || '';
  const card = (c, from, label) => `<a class="card" href="#${c.id}"><span class="from">${from}</span><span class="t">${label || c.nav || c.title}</span><span class="d">${c.code}</span></a>`;

  return `<h1>学习台</h1>${jobRecovery()}${careerDesk()}
<p>进度、测验成绩和清单勾选只保存在这台设备的浏览器里（localStorage），不上传，也不需要登录。换设备或清空浏览器数据前，先在本页底部导出备份。</p>

<div class="kpis">
  <div class="kpi"><div class="k">已学完</div><div class="v">${doneAll.length}<span class="small muted"> / ${all.length} 篇</span></div><div class="pb"><i style="width:${pct}%"></i></div><div class="s">${pct}% · 子文章 ${doneArts.length}/${arts.length}</div></div>
  <div class="kpi"><div class="k">未标记完成</div><div class="v">${all.length - doneAll.length}<span class="small muted"> 篇</span></div><div class="s">按文章完成标记统计</div></div>
  <div class="kpi${stages.length && passed.length === stages.length ? ' ok' : ''}"><div class="k">阶段测验</div><div class="v">${passed.length}<span class="small muted"> / ${stages.length} 通过</span></div><div class="s">已作答 ${tried.length} 套 · 首答正确率 80% 过关</div></div>
  <div class="kpi"><div class="k">当前方向</div><div class="v" style="font-size:18px">${esc(trackName)}</div><div class="s">${curTrack ? `必修 ${trackCount} 篇 · ` : ''}<a href="#home">在首页切换方向</a></div></div>
</div>

<h2>下一站</h2>
${last ? `<div class="cards">${card(last, '继续上次 · ' + (H.byId[last.mod] ? H.byId[last.mod].code + ' ' + (H.byId[last.mod].nav || '') : last.code), last.nav || last.title)}</div>` : ''}
${next.length ? `<p class="muted small">${curTrack ? `按“${esc(trackName)}”路线，接下来读这三篇：` : '按目录顺序，接下来读这三篇：'}</p>
<div class="cards">${next.map((c, i) => card(c, `下一步 ${i + 1} · ${c.code}`)).join('')}</div>`
  : `<p class="muted">${curTrack ? '这条路线上的文章都读完了。' : '全部文章都读完了。'}接下来可以去 <a href="#m15">M15 应用实现 Demo</a> 跑通你所选领域的 Demo，再做 <a href="#m16">M16 综合毕业项目</a>，或者用 <a href="#labs">交互实验室</a> 重做实验、用 <a href="#m00-quiz">阶段测验</a> 复习。</p>`}

${Object.keys(WRONG).length ? `<div class="cards"><a class="card" href="#review"><span class="from">错题本 · ${Object.keys(WRONG).length} 题</span><span class="t">重做答错的题</span><span class="d">答对一题，它就从错题本移除</span></a></div>` : ''}

<h2>各模块进度</h2>
${tbl(['模块', '学习进度', '阶段测验'], mods.map(m => {
  const list = all.filter(c => c.mod === m.mod);
  const d = list.filter(c => DONE.has(c.id)).length;
  const p = Math.round(d / list.length * 100);
  const q = quizInfo(m.mod);
  return [
    `<a href="#${m.id}"><strong>${m.code}</strong> ${m.nav || m.title}</a><div class="small muted">${partOf(coursePosition(m.modNo))}</div>`,
    `<div class="small">${d} / ${list.length} 篇 · ${p}%</div><div class="pb"><i style="width:${p}%"></i></div>`,
    q ? `${q.pass ? '<span class="good">✓ 通过</span>' : '<span class="bad">未过关</span>'} <span class="small muted">${q.r}/${q.n} · ${q.pct}%</span>`
      : H.byId[m.id + '-quiz'] ? `<a class="small" href="#${m.id}-quiz">去测验</a>` : '—'
  ];
}))}

<h2>工具与资料</h2>
<div class="cards">
  <a class="card" href="#labs"><span class="from">LAB · ${Object.keys(H.labs).length} 个实验</span><span class="t">交互实验室</span><span class="d">改参数、看结果，把机制亲手跑一遍</span></a>
  <a class="card" href="#glossary"><span class="from">GLO · ${H.terms.length || H.termCount} 条术语</span><span class="t">术语总表</span><span class="d">按关键词过滤，点击出处跳回文章</span></a>
  <a class="card" href="#roles"><span class="from">ROLE · ${JOB_DOMAINS.reduce((n, d) => n + d.roles.length, 0)} 个岗位</span><span class="t">岗位能力地图</span><span class="d">每个岗位做什么、学什么、用哪个项目证明</span></a>
  <a class="card" href="slides.html"><span class="from">SLIDES · 动画讲稿</span><span class="t">Slides 幻灯库</span><span class="d">回顾一章要点，可当复习</span></a>
</div>

<h2>学习记录</h2>
<p class="muted small">标记“已学完”、做完阶段测验、勾选过关清单，都会自动记在这台设备上。“继续上次”和本页的进度也来自这些记录。</p>
<div class="job-actions"><button type="button" class="btn primary" data-desk-export>导出备份</button><button type="button" class="btn" data-desk-import>从备份恢复</button><button type="button" class="btn" data-desk-reset>清除本机学习记录</button><input type="file" accept="application/json,.json" hidden data-desk-file aria-label="选择备份文件"></div>
<p class="muted small" role="status" data-desk-msg>备份是一个 JSON 文件，包含面试练习笔记，请自己保管好。</p>`;
}, after(view) {
  const msg = t => { $('[data-desk-msg]', view).textContent = t; }, file = $('[data-desk-file]', view);
  $('[data-desk-export]', view).onclick = () => {
    const data = {}; for (const k of Object.keys(BACKUP)) { try { const v = localStorage.getItem(k); if (v != null) data[k] = v; } catch (e) {} }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'web3-101', v: 1, data }, null, 1)], { type: 'application/json' }));
    a.download = 'web3-101-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    msg('已导出 web3-101-backup.json。在另一台设备打开本页，点“从备份恢复”。');
  };
  $('[data-desk-import]', view).onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    const data = readBackup(await f.text());
    if (!data) return msg('这个文件不是本站的备份，没有改动任何记录。');
    if (!confirm('用备份替换这台浏览器里的学习记录？现有记录会被覆盖。')) return;
    try { for (const k of Object.keys(BACKUP)) k in data ? localStorage.setItem(k, data[k]) : localStorage.removeItem(k); } catch (e) { return msg('浏览器拒绝保存，恢复没有完成。'); }
    location.reload();
  };
  const b = $('[data-desk-reset]', view);
  if (b) b.addEventListener('click', () => {
    if (!confirm('清除这台浏览器里的学习进度、测验成绩、清单勾选、错题本、面试笔记和练习记录、“继续上次”？此操作不能撤销。')) return;
    ['w3hb-done', 'w3hb-quiz', 'w3hb-ck', 'w3hb-last', 'w3hb-practice', 'w3hb-wrong'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    location.reload();
  });
} });

/* backup keys and the shape each one must have; anything else in the file is ignored */
const BACKUP = (() => {
  const strs = v => Array.isArray(v) && v.every(x => typeof x === 'string' && /^[\w:-]{1,80}$/.test(x)), obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const word = { raw: true, ok: v => /^[\w-]{0,40}$/.test(v) };
  return { 'w3hb-done': { ok: strs }, 'w3hb-ck': { ok: strs }, 'w3hb-last': word, 'w3hb-track': word, 'w3hb-theme': word,
    'w3hb-quiz': { ok: v => obj(v) && Object.values(v).every(q => obj(q) && Number.isFinite(q.r) && Number.isFinite(q.n)) },
    'w3hb-wrong': { ok: v => obj(v) && strs(Object.keys(v)) && strs(Object.values(v)) },
    'w3hb-practice': { ok: v => obj(v) && Object.values(v).every(obj) } };
})();
function readBackup(text) {
  try {
    const j = JSON.parse(text); if (j.app !== 'web3-101' || !j.data) return null;
    const out = {};
    for (const [k, d] of Object.entries(BACKUP)) if (k in j.data) { const v = j.data[k]; if (typeof v !== 'string' || !d.ok(d.raw ? v : JSON.parse(v))) return null; out[k] = v; }
    return out;
  } catch (e) { return null; }
}

/* ---------- 错题本 ---------- */
CUR = 'review';
addCh({ id: 'review', code: 'REV', group: 'start', nav: '错题本', title: '错题本：重做答错的题', plain: true, html: () => `<h1>错题本</h1>
<p>自测和阶段测验里首答错误的题会自动收进来。在这里首答正确，它就从错题本移除。选项顺序每次都会变，请看内容作答。</p><div data-review><p class="muted">错题加载中…</p></div>`,
  async after(view) {
    const box = $('[data-review]', view), by = {};
    for (const [k, id] of Object.entries(WRONG)) if (H.byId[id]) (by[id] ||= new Set()).add(k);
    const ids = H.ch.filter(c => by[c.id]).map(c => c.id);
    if (!ids.length) { box.innerHTML = '<p>现在没有错题。去任意一篇文章末尾做“自测”，或打开 <a href="#desk">学习台</a> 选一套阶段测验。</p>'; return; }
    const res = await Promise.allSettled(ids.map(id => ensure(H.byId[id])));
    if (!box.isConnected) return;
    box.innerHTML = '';
    ids.forEach((id, i) => {
      const c = H.byId[id], sec = document.createElement('section');
      sec.innerHTML = `<h2><a href="#${id}">${c.title}</a></h2>`;
      if (res[i].status === 'rejected') sec.insertAdjacentHTML('beforeend', '<p class="muted">这一篇没有加载成功，刷新页面再试。</p>');
      else {
        const t = document.createElement('template'); t.innerHTML = pageHtml(c);
        const live = new Set();
        $$('.quiz', t.content).forEach(q => { const k = quizKey(id, q); if (!by[id].has(k)) return; live.add(k); q.dataset.from = id; shuffleQuiz(q); sec.append(q); });
        for (const k of by[id]) if (!live.has(k)) delete WRONG[k];   // the question was rewritten since
        if (!live.size) return;
      }
      box.append(sec);
    });
    try { localStorage.setItem('w3hb-wrong', JSON.stringify(WRONG)); } catch (e) {}
    if (!box.children.length) box.innerHTML = '<p>原来的错题已经改版，错题本清空了。</p>';
  }
});
