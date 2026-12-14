// Registry runs after the original lessons. Retain published URLs for citations and slide files.
const splitStages={m11:{},m12:{},m14:{}};
function collectStage(mod,data){splitStages[mod][Array.isArray(data)?'questions':'summary']=data;}
const independentCourses = [
 ['m11','预测市场','一份 YES 究竟承诺什么？先写清可核实的事件、裁决时间和取消规则，再研究价格和兑付。','m11-1 m11-2 m11-3 m11-4 m11-5 m11-11 m11-12'],
 ['m27','衍生品与永续合约','从合约乘数、保证金和标记价推导权益。对比期权和永续的损益边界，再用逐仓样本验算风险。','m11-6 m11-7 m11-8 m11-9 m11-10 m11-13 m11-14 m11-15'],
 ['m12','合规与业务风控','从客户识别到交易审查，记录规则版本、适用法域和审查依据。真实业务须由合规负责人确认适用要求。','m12-1 m12-2 m12-3 m12-6 m12-7 m12-8'],
 ['m28','链上数据与分析','一张日报需要同时解释数据来源和指标口径。先看区块如何变成明细，再用 SQL 聚合，最后核对证据与推断。','m12-9 m12-4 m12-5'],
 ['m14','身份、社交与数字应用','从凭证持有人的权利出发，区分可验证的链上记录、外部存储与应用运营方的承诺。','m14-1 m14-2 m14-7 m14-3 m14-5 m14-6'],
 ['m29','稳定币支付与 RWA','把一笔收款拆成资产权利、付款证据、商户应结和法币清算。每一步的完成凭据不同。','m14-4 m14-9 m14-8'],
 ['m30','工程实践与生产复盘','从可复现构建到故障演练。用同一笔订单贯穿服务边界、账本、发布与恢复，每一章都留下一份可复查的工程记录。','m15-8 m15-9 m15-10 m15-11 m15-12 m15-13 m15-14 m30-8']
];
(() => {
 const demo=H.byId.m15;
 demo.nav='应用项目与代码索引';demo.title='M15 '+demo.nav;
 demo.html=demo.html.replace(/<h1>.*?<\/h1><p>.*?<\/p>/,`<h1>${demo.title}</h1><p>七个可运行项目的测试入口见下方。跨项目的发布、对账和恢复见 <a href="#m30">M30 工程实践与生产复盘</a>。</p>`);
 for(const [id,nav,desc,seq] of independentCourses){
   const ids=seq.split(' '), title=id.toUpperCase()+' '+nav;
   const overview=H.byId[id];
   const summary=`<h1>${title}</h1>${meta([desc,'交付可复查的计算、记录或测试，使用模块末尾的测验检查关键判断。'],id==='m30'?chLink('m15'):chLink('m00'))}`;
   if(overview){
     const prior=overview.html.split('</h1>')[1];
     const next={m11:'m27',m12:'m28',m14:'m29'}[id];
     Object.assign(overview,{nav,title,html:summary+`<p>关联模块　<a href="#${next}">${independentCourses.find(x=>x[0]===next)[1]}</a></p><details class="ex"><summary>跨领域背景与原理对照</summary><div class="ex-a">${prior}</div></details>`});
   }else addCh({id,nav,title,desc,html:summary});
   ids.forEach((key,i)=>{
     const c=H.byId[key];
     if(!c)throw Error('Missing lesson '+key);
     c.mod=id;c.modNo=Number(id.slice(1));c.sub=i+1;
     const display=id.toUpperCase() +'.'+(i+1);
     if(c.code!==display){
       c.citation=c.code;
       if (+id.slice(1)>=27) ALIAS[id+'-'+(i+1)]=key;
       c.title=c.title.replace(c.code,display);
       c.html=c.html.replace(/<h1>[^<]+<\/h1>/,`<h1>${c.title}</h1><p class="small muted">原文编号 ${c.code} · 旧链接仍指向本篇</p>`);
       c.code=display;
     }
   });
   delete studyOrder[id];
 }
 delete studyOrder.m15;
 PART['m15-8']='项目与系统边界'; PART['m15-10']='数据正确性与测试'; PART['m15-12']='发布、运行与治理'; PART['m30-8']='生产复盘';
})();
