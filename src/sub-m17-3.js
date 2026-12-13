/* ---------- M17 求职总览：M17.3 行业地图（各行业的内容在 sub-m17-3-<行业>.js） ---------- */
(() => {
CUR = 'm17-3';
const IND_ORDER = ['wallet', 'cex', 'defi', 'trading', 'data', 'ai', 'chain', 'security'];
const defs = () => IND_ORDER.map(id => INDUSTRY_DEFS.find(d => d.ind === id)).filter(Boolean);
addCh({ id: 'm17-3', kind: 'interview', indMap: true, track: 'all', nav: '行业地图', title: 'M17.3 行业地图：按行业看岗位与本行业通用题',
  desc: '8 个 Web3 行业各做什么、典型雇主、在招哪些岗位，以及每个行业所有岗位都会问的业务题',
  get iq() { return defs().flatMap(d => d.common || []); },
  html: () => {
    const D = defs(), o = { n: 0 };
    return `<h1>M17.3 行业地图：按行业看岗位与本行业通用题</h1>
${meta(['说清 8 个 Web3 行业各自做什么、典型雇主是谁。', '看懂同一个行业里，不同岗位方向的岗位怎么配合。', '答出目标行业所有岗位都会问的业务题。'], `前置：<a href="#m17">M17 求职总览</a>；岗位按方向分在 M18–M26`)}
${one('岗位方向决定你每天写什么代码，行业决定这些代码管的是什么钱、出事时谁受损失。面试官两样都会问。')}
<p>第四部分按岗位方向分模块（M18 后端、M19 智能合约、M20 前端与客户端……）。但同一个后端岗位，在交易所和在 DeFi 协议里，业务和面试题差别很大。本篇按行业补上这一层：每个行业一节，写它做什么、典型雇主、在招哪些岗位，以及这个行业所有岗位都会问的业务题。</p>
${tbl(['行业', '在招岗位', '通用题'], D.map((d, i) => { const x = indOf(d.ind); return [`<a href="#m17-3" data-jump="ind-${x.id}">${i + 1}. ${x.name}</a>`, JOB_DOMAINS.flatMap(f => f.roles.filter(r => (r.ind || []).includes(x.id))).length + ' 个', (d.common || []).length + ' 题']; }))}
<div class="meta"><div class="k">怎么用</div><ol>${IQ_HOW}<li>只看目标行业的一节即可；投递前再看一遍这个行业的“怎么选岗位”。</li></ol><div>本篇 ${iqStats(D.flatMap(d => d.common || []))}</div></div>
${D.map((d, i) => industrySection(d, i, o)).join('\n')}
${IQ_NOTE}`;
  } });
})();
