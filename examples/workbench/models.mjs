// Offline teaching models. All monetary inputs are integer minor units.
export function risk({cash, size, entry, mark, bps}) {
  if (![cash,size,entry,mark,bps].every(Number.isSafeInteger) || cash<0 || entry<=0 || mark<=0 || !size || bps<0 || bps>10000) throw Error('invalid position');
  const equity=cash+size*(mark-entry), notional=Math.abs(size)*mark;
  if (![size*(mark-entry),equity,notional* bps,notional].every(Number.isSafeInteger)) throw Error('overflow');
  const maintenance=Math.ceil(notional*bps/10000);
  return {equity,maintenance,review:equity<=maintenance};
}

// The caller supplies a canonical chain starting from a trusted anchor.
export function replay(blocks, order) {
  if (!order.id || !order.asset || !Number.isSafeInteger(order.due) || order.due<=0) throw Error('invalid order');
  const events=new Map(), hashes=new Set();
  let previous=order.anchor, paid=0;
  for (const {hash,parent,logs} of blocks) {
    if (!hash || hashes.has(hash) || parent!==previous) throw Error('broken chain');
    hashes.add(hash); previous=hash;
    for (const {index,asset,id,amount} of logs) {
      if (!Number.isSafeInteger(index)||index<0||!Number.isSafeInteger(amount)||amount<=0) throw Error('invalid log');
      const key=JSON.stringify([hash,index]), value=JSON.stringify([asset,id,amount]);
      if (events.has(key)) {
        if (events.get(key)!==value) throw Error('conflicting log');
        continue;
      }
      events.set(key,value);
      if (asset===order.asset && id===order.id) paid+=amount;
      if (!Number.isSafeInteger(paid)) throw Error('overflow');
    }
  }
  return {tip:previous,events:events.size,paid,status:paid===order.due?'matched':paid>order.due?'excess':paid?'partial':'open'};
}
export const order={id:'A',asset:'chain1/token1',due:100,anchor:'g'};
export const first={hash:'x',parent:'g',logs:[{index:0,id:'A',asset:order.asset,amount:60}]};
export const last={hash:'y',parent:'x',logs:[{...first.logs[0],amount:40}]};
export const position={cash:100,size:2,entry:500,mark:480,bps:500};
