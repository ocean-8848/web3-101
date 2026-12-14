/* ---------- 学习台：进度、测验与下一步 ---------- */
CUR = 'desk';
addCh({ id: 'desk', code: 'DESK', group: 'start', nav: '学习台 · 进度总览', title: '学习台：进度、测验与下一步', plain: true, html: () => {
  const all = H.ch.filter(isCounted);
  const arts = all.filter(c => c.sub > 0 && !isAux(c));
  const doneAll = all.filter(c => DONE.has(c.id));
  const doneArts = arts.filter(c => DONE.has(c.id));
  const pct = all.length ? Math.round(doneAll.length / all.length * 100) : 0;
  const restMin = all.filter(c => !DONE.has(c.id)).reduce((s, c) => s + minutesOf(c), 0);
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
  const card = (c, from, label) => `<a class="card" href="#${c.id}"><span class="from">${from}</span><span class="t">${label || c.nav || c.title}</span><span class="d">${c.code} · 约 ${minutesOf(c)} 分钟</span></a>`;

  return `<h1>学习台</h1>${jobRecovery()}${careerDesk()}
<p>进度、测验成绩和清单勾选只保存在这台设备的浏览器里（localStorage）。换设备或清空浏览器数据会归零；学习记录不上传，也不需要登录。</p>

<div class="kpis">
  <div class="kpi"><div class="k">已学完</div><div class="v">${doneAll.length}<span class="small muted"> / ${all.length} 篇</span></div><div class="pb"><i style="width:${pct}%"></i></div><div class="s">${pct}% · 子文章 ${doneArts.length}/${arts.length}</div></div>
  <div class="kpi"><div class="k">剩余阅读</div><div class="v">${(restMin / 60).toFixed(1)}<span class="small muted"> 小时</span></div><div class="s">按每篇的估算阅读时间累加，不含动手练习</div></div>
  <div class="kpi${stages.length && passed.length === stages.length ? ' ok' : ''}"><div class="k">阶段测验</div><div class="v">${passed.length}<span class="small muted"> / ${stages.length} 通过</span></div><div class="s">已作答 ${tried.length} 套 · 首答正确率 80% 过关</div></div>
  <div class="kpi"><div class="k">当前方向</div><div class="v" style="font-size:18px">${esc(trackName)}</div><div class="s">${curTrack ? `必修 ${trackCount} 篇 · ` : ''}<a href="#home">在首页切换方向</a></div></div>
</div>

<h2>下一站</h2>
${last ? `<div class="cards">${card(last, '继续上次 · ' + (H.byId[last.mod] ? H.byId[last.mod].code + ' ' + (H.byId[last.mod].nav || '') : last.code), last.nav || last.title)}</div>` : ''}
${next.length ? `<p class="muted small">${curTrack ? `按“${esc(trackName)}”路线，接下来读这三篇：` : '按目录顺序，接下来读这三篇：'}</p>
<div class="cards">${next.map((c, i) => card(c, `下一步 ${i + 1} · ${c.code}`)).join('')}</div>`
  : `<p class="muted">${curTrack ? '这条路线上的文章都读完了。' : '全部文章都读完了。'}接下来可以去 <a href="#m15">M15 应用实现 Demo</a> 跑通你所选领域的 Demo，再做 <a href="#m16">M16 综合毕业项目</a>，或者用 <a href="#labs">交互实验室</a> 重做实验、用 <a href="#m00-quiz">阶段测验</a> 复习。</p>`}

<h2>各模块进度</h2>
${tbl(['模块', '学习进度', '阶段测验'], mods.map(m => {
  const list = all.filter(c => c.mod === m.mod);
  const d = list.filter(c => DONE.has(c.id)).length;
  const p = Math.round(d / list.length * 100);
  const q = quizInfo(m.mod);
  return [
    `<a href="#${m.id}"><strong>${m.code}</strong> ${m.nav || m.title}</a><div class="small muted">${partOf(m.modNo)}</div>`,
    `<div class="small">${d} / ${list.length} 篇 · ${p}%</div><div class="pb"><i style="width:${p}%"></i></div>`,
    q ? `${q.pass ? '<span class="good">✓ 通过</span>' : '<span class="bad">未过关</span>'} <span class="small muted">${q.r}/${q.n} · ${q.pct}%</span>`
      : H.byId[m.id + '-quiz'] ? `<a class="small" href="#${m.id}-quiz">去测验</a>` : '—'
  ];
}))}

<h2>工具与资料</h2>
<div class="cards">
  <a class="card" href="#labs"><span class="from">LAB · ${Object.keys(H.labs).length} 个实验</span><span class="t">交互实验室</span><span class="d">改参数、看结果，把机制亲手跑一遍</span></a>
  <a class="card" href="#glossary"><span class="from">GLO · ${H.terms.length} 条术语</span><span class="t">术语总表</span><span class="d">按关键词过滤，点击出处跳回文章</span></a>
  <a class="card" href="#roles"><span class="from">ROLE · 10 个岗位</span><span class="t">岗位能力地图</span><span class="d">每个岗位做什么、学什么、用哪个项目证明</span></a>
  <a class="card" href="slides.html"><span class="from">SLIDES · 动画讲稿</span><span class="t">Slides 幻灯库</span><span class="d">几分钟过完一章要点，可当复习</span></a>
</div>

<h2>学习记录</h2>
<p class="muted small">标记“已学完”、做完阶段测验、勾选过关清单，都会自动记在这台设备上。“继续上次”和本页的进度也来自这些记录。</p>
<button type="button" class="btn" data-desk-reset>清除本机学习记录</button>`;
}, after(view) {
  const b = $('[data-desk-reset]', view);
  if (b) b.addEventListener('click', () => {
    if (!confirm('清除这台浏览器里的学习进度、测验成绩、清单勾选、面试笔记和练习记录、“继续上次”？此操作不能撤销。')) return;
    ['w3hb-done', 'w3hb-quiz', 'w3hb-ck', 'w3hb-last', 'w3hb-practice'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    location.reload();
  });
} });
