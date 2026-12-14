import {risk,replay,order,first,last,position} from './models.mjs';
console.log('position',risk(position));
for(const blocks of [[first],[first,last],[first,{...last,hash:'z',logs:[]}]]) console.log('payment',replay(blocks,order));
