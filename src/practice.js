// Job-specific teaching examples. These are not candidate reports.
const pilots = {
 'job-exchange-wallet': [
 '支付回调去重可以复用到入账，但链上观察到的记录可能因重组消失。能拿同一批测试交易做重复回放、解释账差并展示修正记录，就可以尝试投递。',
 '熟悉 Java，做过区块链转账。','个人测试网项目：把订单和链上交易分开建模，回放重复通知与延迟确认，交付入账明细、差异表和复现脚本。','同一笔订单为什么可能对应多个交易哈希？',
 ['只演示成功转账，面试官看不出账是否正确。把回放前后的余额、流水条数放在一张表里。','把交易广播当成付款完成。面试时画出待确认状态，说明超时后用户看到什么。','想做底层研发却进了接链支持组。问清最近一个季度接新链、工单和值班各占多少时间。'],
 ['怎么证明不会重复入账？','我会让一笔测试充值重复到达两次，检查业务流水只新增一条，余额只变一次。再让进程在写账后、确认消息前退出，重启重放。只看消费成功数无法说明账是对的。'],
 ['转账超时怎么回复用户？','我会先区分请求超时和链上失败。暂时查不到结果时，页面显示处理中，保留原订单供用户查询。后台核对交易和账本后再更新结果，不能让用户靠反复提交来确认。'],
 ['新链上线怎么验收？','我先和业务约定支持的资产、最小金额和确认规则，再用测试样本核对地址、精度和手续费。最后做一次节点中断后的补扫，对比钱包变动和内部流水；差异没有解释前不开放真实资金。']],
 'job-defi-contract': [
 '金融后端的对账经验可以转成合约不变量。先补 EVM 的整数语义，再做可复现的存取款测试。能说明取整损失由谁承担，比只展示部署地址更有说服力。',
 '熟悉 Solidity 和 DeFi。','本地练习：实现份额金库，用 Foundry 对比不同存款顺序、零值和小额赎回，记录资产与份额之间的取整差。','哪条性质需要明确排除手续费？',
 ['照搬库函数但讲不清单位。先在白板标出资产数量、份额数量和各自精度。','只报测试覆盖率。补一个失败样例和修复前后的断言，说明覆盖率没有证明什么。','以为合约岗只写 Solidity。问清参数评估、上线复核、监控分别由谁负责。'],
 ['怎么选取整方向？','我先问输入固定的是资产还是份额。以不收费的金库为例，指定资产存入时，发给用户的份额向下取整；指定份额铸造时，用户需要交的资产向上取整。两种情况都要测极小金额。'],
 ['怎么解释不变量？','我会先限定一个没有收益、费用和外部转账的模型，再检查每次存取后，合约余额是否等于累计存入减去累计取出。加入收益后就要把收益单列，否则正常盈利也会让测试失败。'],
 ['怎样展示一次优化？','我固定编译器、优化参数和初始状态，分别测第一次存入与已有余额时的开销。先跑原有性质测试，再比较相同操作的 gas；如果只是把成本转到赎回方，我会把两端变化都列出来。']],
 'job-dapp': [
 'React 表单校验和异步状态管理可以直接复用。补上钱包拒签、切链和等待回执三条分支，能用录屏和测试解释界面为何这样提示，就可以开始投。',
 '用 React 对接钱包。','个人 DApp：拆分连接、等待签名、已提交和已确认状态；用模拟钱包验证拒签、切换账户和刷新恢复，提供交互录屏。','用户换账号后，上一笔交易在哪里看？',
 ['只在自己的钱包里跑通。交作业时附无插件和用户取消两种演示。','用浮点数保存转账金额。测试最小单位、超精度输入及余额刚好不足。','以为签名弹窗等于授权完成。先说明签名类型，再按业务结果决定下一步。'],
 ['用户拒签后怎么办？','我会结束等待状态，保留表单，提示用户已取消。本次没有拿到交易哈希，就不展示链上失败或扣费。用户再次确认时重新检查账户、网络和报价是否仍有效。'],
 ['切换网络如何防止旧余额闪回？','我把链、账户和资产地址一起放进查询键。切链后先显示新网络的加载状态，旧请求即使晚到也只能更新旧键。测试时故意延迟第一次请求，检查当前网络的按钮和余额是否一致。'],
 ['刷新后如何恢复交易？','拿到哈希后我保存链、发送账户和哈希，页面恢复时到原链查询回执。暂时查不到就标为待确认，不能显示成功。若用户已换账户，历史交易仍标出原账户，不混入当前余额。']],
 'job-soc': [
 '从 SRE 转入时可以复用轮值、分级和故障沟通经验。补齐证据记录、授权边界和资金业务影响评估，用虚构数据组织一次桌面演练，交出时间线和复盘。',
 '参与过重大安全事件。','桌面演练（模拟）：担任记录员，整理时间线、决策依据与交接单；跟踪整改责任人和复验日期。','你记录了什么，哪些决定不是你做的？',
 ['把桌面演练写成真实事故。明确标注模拟环境、个人职责和可验证产物。','只汇报告警数量。用一个班次说明哪些事项未解决、下一班要核实什么。','以为响应岗只做调查。问清夜班频率、跨时区交接、补休和升级支持。'],
 ['信息不全时如何更新进展？','我把已确认事实、待验证判断和下一次更新时间分开。比如已收到异常反馈，但资金影响仍在核对，就明确说范围未知，指派业务联系人核对，不把猜测写成损失数字。'],
 ['交接班最重要的是什么？','我会按影响列出未结事项，附时间、证据位置、负责人和下一步决策期限。接班人复述最紧急的一项，确认知道何时升级。涉及个人信息的材料只留受控链接。'],
 ['怎样判断复盘有效？','我选一项延误，把等待审批和实际执行时间拆开。给改进项指定负责人、期限和复验场景，下次演练按同一口径测量。速度变快但遗漏授权记录，仍不能算通过。']],
 'job-data-pipeline': [
 '数仓分区重跑可以迁移到区块区间回放。需要额外处理分叉和解码版本。能展示同一区间重跑不增行、替换区块后下游指标同步修正，就有了投递作品。',
 '熟悉 Kafka 和链上数据。','离线样本项目：保留原始日志和解码版本，模拟重复消费与区块替换，对比重算前后的事件明细和日报。','补数期间如何避免读者看到半份日报？',
 ['只用交易哈希去重，一笔交易里的多条日志会互相覆盖。准备一笔多事件样本。','把数据到达时间当成业务时间。用跨日延迟样本演示日报如何回补。','想做数仓却投了在线接口岗。问清主要考核数据完整率、产出时间还是接口延迟。'],
 ['怎么验证重跑没有重复？','我固定一段区块和解码版本，连续跑两次，比较事件键集合、分组金额以及异常记录。只比总行数会漏掉一增一减的情况，所以我还会输出逐键差异。'],
 ['重组后如何修日报？','我保留区块哈希和父哈希，定位共同祖先，把旧分支标成非主链，再补新分支。两个分支涉及的日期都要重算，先在临时分区核对，再一起发布，并记录受影响的下游报表。'],
 ['解码规则更新怎么上线？','原始日志不动，新旧解码器并行跑一段固定样本。按合约和事件类型对比差异，区分预期修正和新错误。通过后按版本切换读取，保留旧结果以便回退。']]
};
function jobIntro(d,r) {
  return `<div class="meta"><div class="k">投递速览 · ${d.list.length} 道练习</div><p><b>适合背景</b>　${r.entry.from}</p><p><b>拿什么证明</b>　${r.entry.proof}</p><p>${pilots[d.uid]?.[0] || '先对照目标 JD 核实硬性条件，再用作品证明这项能力：'+r.can[0]}</p><div class="job-actions"><button class="btn" data-jump=".job-bank">开始练题</button><button class="btn" data-jump=".mock">模拟面试</button><button class="btn" data-jump=".job-fast">考前冲刺</button><a href="#desk">选岗与 Offer 对比</a></div></div>`;
}
function sourceNote(d) {
 const notes={'job-exchange-wallet':'同类岗位参考：Binance 后端分享不能代表钱包组的固定轮次。','job-defi-contract':'招聘方流程示例：Kiln 的时间安排仅适用于所引职位。','job-dapp':'公开作业示例：Colony 的练习说明任务形式，不代表候选人实录。','job-soc':'暂无可靠的同岗面经。轮值、办公地点属于招聘条件，不能据此推断面试题。','job-data-pipeline':'相近工程岗流程参考。投递前确认考 SQL、数据建模还是在线服务设计。'};
 return call('info',`<p><b>流程表 · 备考推演</b>　轮次和用时供排练，不是公司承诺。${notes[d.uid]||'下方说明及文末链接供核对，只有招聘方明确列出的步骤才视为该职位的官方流程。'}练习题和模拟对话均非候选人逐字记录。</p>`);
}
function careerExample(d) {
 const p=pilots[d.uid];
 return p ? `<h3>转行简历 · 修改对照</h3><p>原稿：${p[1]}</p><p><b>改写示例</b>　${p[2]}</p><p>只写自己完成的部分。准备好现场回答：${p[3]}</p>` : '';
}
function jobPitfalls(d) {
 const p=pilots[d.uid];
 return p ? `<h3>三个容易踩的坑 · 教学场景</h3><ol>${p[4].map(x=>`<li>${x}</li>`).join('')}</ol>` : '';
}
function sprint(d) {
 const p=pilots[d.uid];
 return `<details class="ex job-fast"><summary>只剩 24 小时？按时间选任务</summary><div class="ex-a"><p><b>30 分钟</b>　5 分钟介绍作品，15 分钟口述${p?'下面三题':'题库中三个不同主题各一题'}，10 分钟准备反问：${d.ask[0]}</p><p><b>2 小时</b>　再用 60 分钟拆解「${d.hands[0].t}」，30 分钟按评分点复盘。</p><p><b>明天面试</b>　追加一次计时模拟，只重练标为“不会”和“需复习”的题。核对面试时区、语言和共享屏幕内容。</p>${p?p.slice(5).map(([q,a])=>`<details><summary>${q}</summary><p><b>口述示范</b>　${a}</p></details>`).join(''):''}</div></details>`;
}
function practiceBank(d) {
 return `<section class="job-bank"><div class="job-actions"><select aria-label="筛选练习">${['全部','未练','不会','需复习','已掌握','收藏'].map(x=>`<option>${x}</option>`).join('')}</select><button class="btn" data-random>随机抽题</button><span class="small" role="status"></span></div>${iqCards(d.list,{uid:d.uid,n:0})}</section>`;
}
const practice = (()=>{try{return JSON.parse(localStorage.getItem('w3hb-practice'))||{};}catch{return {};}})();
function initPractice(view) {
 const bank=$('.job-bank',view), filter=$('select',bank), cards=$$('[data-qkey]',bank);
 const state=c=>practice[c.dataset.qkey] ||= {level:'未练'};
 function refresh(){
   const f=filter.value;
   for(const c of cards){
     const s=state(c);
     c.hidden=!(f==='全部'||f===s.level||(f==='收藏'&&s.star));
     $('summary .mono',c).textContent=`Q${cards.indexOf(c)+1} · ${s.level}${s.star?' ★':''}`;
     for(const b of $$('[data-grade]',c)) b.setAttribute('aria-pressed', String(b.dataset.grade==='收藏'?!!s.star:s.level===b.dataset.grade));
   }
   for(const h of $$('h3',bank)){
     let node=h.nextElementSibling;
     while(node?.hidden && node.matches('details'))node=node.nextElementSibling;
     h.hidden=!node?.matches('details');
   }
   $('[role=status]',bank).textContent=`显示 ${cards.filter(c=>!c.hidden).length} / ${cards.length} · 已掌握 ${cards.filter(c=>state(c).level==='已掌握').length}`;
 }
 function save(){try{localStorage.setItem('w3hb-practice',JSON.stringify(practice));}catch{$('[role=status]',bank).textContent='本机保存失败，请备份笔记';}}
 for(const c of cards){
   const s=state(c);
   $('.ex-a',c).insertAdjacentHTML('beforeend',`<div class="job-actions">${['不会','需复习','已掌握','收藏'].map(x=>`<button class="btn" data-grade="${x}">${x}</button>`).join('')}</div><textarea class="job-note" aria-label="我的笔记" placeholder="我的笔记 · 仅保存在本机" maxlength="3000"></textarea>`);
   const note=$('textarea',c); note.value=s.note||'';
   note.oninput=()=>{s.note=note.value;save();};
   for(const b of $$('[data-grade]',c)) b.onclick=()=>{const g=b.dataset.grade;if(g==='收藏')s.star=!s.star;else s.level=s.level===g?'未练':g;refresh();save();};
 }
 refresh();filter.onchange=refresh;
 $('[data-random]',bank).onclick=()=>{
   const pool=cards.filter(c=>!c.hidden); if(!pool.length)return;
   cards.forEach(c=>c.open=false);
   const c=pool[Math.floor(Math.random()*pool.length)];$('summary',c).focus();c.scrollIntoView({block:'center'});
 };
 for(const b of $$('[data-jump]',view)) b.onclick=()=>{const x=$(b.dataset.jump,view);if(x.matches('details'))x.open=true;x.scrollIntoView({block:'start'});};
 const mock=$('.mock',view), prompts=$$('.mock-q',mock);
 for(const q of prompts){
   const box=document.createElement('details');box.innerHTML='<summary>查看回答与点评</summary>';
   while(q.nextElementSibling&&!q.nextElementSibling.matches('.mock-q'))box.append(q.nextElementSibling);
   if(box.children.length>1)q.after(box);
   const b=document.createElement('button');b.className='btn';b.textContent='开始计时';$('.mock-s',q).append(document.createElement('br'),b);
   let timer;
   b.onclick=()=>{
     if(timer){clearInterval(timer);timer=null;b.textContent+=' · 重来';return;}
     const start=Date.now();b.textContent='停止 · 0 秒';
     timer=setInterval(()=>{if(!b.isConnected)return clearInterval(timer);b.textContent='停止 · '+Math.floor((Date.now()-start)/1000)+' 秒';},1000);
   };
 }
}
function careerDesk(){
 return `<details class="ex"><summary>按背景选岗 · 对照转行作品</summary><div class="ex-a">${[['支付后端','exchange-wallet','ledger','risk-dev'],['前端','dapp','wallet-ui','web-full'],['合约','defi-contract','aa-contract','rwa-contract'],['运维','sre','rpc','soc'],['数据','data-pipeline','analytics','index-api'],['AI','agent','agent-platform','llm']].map(([bg,...keys])=>`<details><summary>${bg}</summary>${keys.map(k=>{const c=jobsByKey.get('job-'+k);return `<p>${chLink(c.id)}<br>${roleOf(c.role).entry.proof}</p>`;}).join('')}</details>`).join('')}</div></details><details class="ex"><summary>Offer 对比 · 签约前逐项核实</summary><div class="ex-a"><p>向双方索取书面条款。先按奖金和代币都为零比较保底收入，再单算可能兑现的部分。下表仅供临时比较，不保存。</p>${stackTbl(['核对项','Offer A','Offer B'],['签约主体、雇员或承包人、解约通知期','固定薪资、币种、到账日、兑换成本','奖金条件、代币锁定期、离职后归属','工作时区、夜班频次、补休','实际交付、试用期验收、权限责任','保险、税务与适用法（找当地专业人士核实）'].map(x=>[x,...['A','B'].map(y=>`<textarea class="job-note" aria-label="${y} ${x}"></textarea>`)]))}<p>如要求先交保证金、向指定地址转账或提交助记词，停止操作，通过独立查到的官方渠道核验。</p></div></details>`;
}
