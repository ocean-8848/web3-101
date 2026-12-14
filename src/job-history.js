// Numeric routes before and after 78ea577. Never infer a version from the visit date.
const oldJobs = {
 "m18-1": ["job-exchange-wallet"],
 "m18-2": ["job-web-wallet"],
 "m18-3": ["job-ledger", "job-exchange-wallet"],
 "m18-4": ["job-embedded-wallet", "job-ledger"],
 "m18-5": ["job-dex-routing", "job-embedded-wallet"],
 "m18-6": ["job-defi-api", "job-data-pipeline"],
 "m18-7": ["job-dex-routing"],
 "m18-8": ["job-defi-api"],
 "m19-1": ["job-defi-contract"],
 "m19-2": ["job-rwa-contract"],
 "m19-3": ["job-aa-contract"],
 "m19-4": ["job-hybrid-chain"],
 "m19-5": ["job-solana"],
 "m19-6": ["job-move", "job-solana"],
 "m19-7": ["job-move"],
 "m20-1": ["job-dapp"],
 "m20-2": ["job-web-full"],
 "m20-3": ["job-trading-ui"],
 "m20-4": ["job-wallet-ui"],
 "m20-5": ["job-wallet-ui"],
 "m21-1": ["job-contract-audit"],
 "m21-2": ["job-formal"],
 "m21-3": ["job-zk-audit"],
 "m21-4": ["job-audit-tools"],
 "m21-5": ["job-protocol-security"],
 "m21-6": ["job-custody-security"],
 "m21-7": ["job-exchange-security"],
 "m21-8": ["job-appsec"],
 "m21-9": ["job-sec-platform", "job-appsec"],
 "m21-10": ["job-ai-security", "job-sec-platform"],
 "m21-11": ["job-red-team", "job-ai-security"],
 "m21-12": ["job-soc", "job-red-team"],
 "m21-13": ["job-fraud-ops", "job-red-team"],
 "m21-14": ["job-cloud-security", "job-soc"],
 "m21-15": ["job-endpoint", "job-soc"],
 "m21-16": ["job-detection", "job-fraud-ops"],
 "m21-17": ["job-protocol-research", "job-cloud-security"],
 "m21-18": ["job-grc", "job-endpoint"],
 "m21-19": ["job-detection"],
 "m21-20": ["job-detection"],
 "m21-21": ["job-protocol-research"],
 "m21-22": ["job-grc"],
 "m21-23": ["job-grc"],
 "m22-1": ["job-sre"],
 "m22-2": ["job-dba", "job-sre"],
 "m22-3": ["job-trading-ops", "job-dba"],
 "m22-4": ["job-incident-manager", "job-trading-ops"],
 "m22-5": ["job-rpc", "job-incident-manager"],
 "m22-6": ["job-staking", "job-rpc"],
 "m22-7": ["job-index-api", "job-rpc"],
 "m22-8": ["job-staking"],
 "m22-9": ["job-index-api"],
 "m23-1": ["job-consensus"],
 "m23-2": ["job-evm"],
 "m23-3": ["job-storage"],
 "m23-4": ["job-zk"],
 "m23-5": ["job-gpu"],
 "m23-6": ["job-crypto"],
 "m23-7": ["job-mpc"],
 "m23-8": ["job-bridges", "job-mpc"],
 "m23-9": ["job-bridges"],
 "m24-1": ["job-matching"],
 "m24-2": ["job-trading"],
 "m24-3": ["job-market-data"],
 "m24-4": ["job-execution"],
 "m24-5": ["job-low-latency"],
 "m24-6": ["job-quant-research", "job-execution"],
 "m24-7": ["job-trader", "job-quant-research"],
 "m24-8": ["job-mev", "job-trader"],
 "m24-9": ["job-solver", "job-mev"],
 "m24-10": ["job-solver"],
 "m25-1": ["job-analytics"],
 "m25-2": ["job-data-pipeline"],
 "m25-3": ["job-growth"],
 "m25-4": ["job-risk-dev", "job-growth"],
 "m25-5": ["job-risk-strategy", "job-risk-dev"],
 "m25-6": ["job-risk-model", "job-risk-strategy"],
 "m25-7": ["job-surveillance", "job-risk-dev"],
 "m25-8": ["job-investigation", "job-risk-model"],
 "m25-9": ["job-aml", "job-surveillance"],
 "m25-10": ["job-cti", "job-investigation"],
 "m25-11": ["job-research", "job-aml"],
 "m25-12": ["job-venture", "job-cti"],
 "m25-13": ["job-liquid", "job-aml"],
 "m25-14": ["job-research"],
 "m25-15": ["job-venture"],
 "m25-16": ["job-liquid"],
 "m26-1": ["job-agent"],
 "m26-2": ["job-agent-platform"],
 "m26-3": ["job-llm", "job-agent-platform"],
 "m26-4": ["job-ai-chain", "job-llm"],
 "m26-5": ["job-ai-chain"]
};
const jobsByKey = new Map(H.ch.filter(c => c.rg?.uid).map(c => [c.rg.uid,c]));
function jobKey(id) { return H.byId[id]?.rg?.uid || id; }
function saveDone() { localStorage.setItem('w3hb-done', JSON.stringify([...[...DONE].map(jobKey), ...pendingJobs])); }
function itemKey(uid,text) {
  let n = 2166136261;
  for (const c of text) n = Math.imul(n ^ c.codePointAt(0),16777619);
  return uid + ':' + (n >>> 0).toString(36);
}
const pendingJobs = new Set();
const savedIds = [...DONE];
DONE.clear();
for (const id of savedIds) {
  const keys = oldJobs[id];
  if (keys?.length > 1) pendingJobs.add(id);
  const job = jobsByKey.get(keys?.length === 1 ? keys[0] : id);
  if (!pendingJobs.has(id)) DONE.add(job ? job.id : id);
}
let lastChoices = oldJobs[LAST];
LAST = jobsByKey.get(lastChoices?.length === 1 ? lastChoices[0] : LAST)?.id || (lastChoices ? '' : LAST);
const retiredChecks = [...CK].filter(k => oldJobs[String(k).split(':')[0]]);
function jobRecovery() {
  if (!pendingJobs.size && !retiredChecks.length && !(lastChoices?.length > 1)) return '';
  return call('warn', '<p><b>旧岗位记录待核对</b> · 合并前后的编号有重叠。请按岗位名确认已读记录。旧清单按行号保存，不能可靠匹配，请在对应文章末尾重新自检。</p>' + [...pendingJobs].map(id => '<p>' + id + ' 已读：' + oldJobs[id].map(key => '<button class="btn" data-restore="'+id+'" data-job="'+key+'">'+jobsByKey.get(key).nav+'</button>').join(' ') + ' <button class="btn" data-restore="'+id+'">跳过</button></p>').join('') + (lastChoices?.length > 1 ? '<p>继续上次：'+lastChoices.map(key => chLink(jobsByKey.get(key).id)).join(' 或 ')+'</p>' : '') + (retiredChecks.length ? '<p>旧清单勾选（编号:行，从 0 开始）：'+esc(retiredChecks.join('、'))+'</p>' : ''));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-restore]');
  if (!b) return;
  pendingJobs.delete(b.dataset.restore);
  if (b.dataset.job) DONE.add(jobsByKey.get(b.dataset.job).id);
  try { saveDone(); } catch {}
  render('desk'); updateProgress();
});
