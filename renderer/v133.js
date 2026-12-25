/* v1.33: copy, cut and paste in the 2D Build plan, and copy from one plan into another plan */
(function(){
 const clone=o=>JSON.parse(JSON.stringify(o)),KEYS={f:'furn',l:'labels',w:'walls',p:'polys'};
 const typingNow=()=>{try{return typeof typing=='function'&&typing()}catch(e){return false}};
 const fresh=o=>{if(o&&typeof o=='object'){if(o.id!=null)o.id=uid();if(Array.isArray(o.parts))o.parts.forEach(q=>{if(q&&q.id!=null)q.id=uid()})}return o};
 function pCopy(){const it=selItems();if(!it.length)return false;const c={from:B().id,f:[],l:[],w:[],p:[]};
  KEYS&&['f','l','w','p'].forEach(k=>{it.filter(o=>o.k==k).map(o=>o.i).sort((a,b)=>a-b).forEach(i=>{const o=(B()[KEYS[k]]||[])[i];if(o)c[k].push(clone(o))})});
  const n=c.f.length+c.l.length+c.w.length+c.p.length;if(!n)return false;c.n=0;window.__pclip=c;if(window.CBpush&&!window.__noClipLog)CBpush('plan',c);stat('Copied '+n+' item'+(n>1?'s':''));return true}
 function pPaste(){const c=window.__pclip;if(!c)return;snap();const same=c.from===B().id,d=same?.5*(++c.n):0,add=[];
  ['f','l','w','p'].forEach(k=>{const L=(B()[KEYS[k]]=B()[KEYS[k]]||[]);c[k].forEach(src=>{const o=fresh(clone(src));
   if(k=='f'||k=='l'){o.x=+(o.x+d).toFixed(3);o.y=+(o.y+d).toFixed(3)}
   else if(k=='w'){o.a=[+(o.a[0]+d).toFixed(3),+(o.a[1]+d).toFixed(3)];o.b=[+(o.b[0]+d).toFixed(3),+(o.b[1]+d).toFixed(3)]}
   else o.p=o.p.map(q=>[+(q[0]+d).toFixed(3),+(q[1]+d).toFixed(3)]);
   L.push(o);add.push({k,i:L.length-1})})});
  selS=add[0]||null;selX=add.slice(1);save();try{draw()}catch(e){}try{inspector()}catch(e){}stat('Pasted '+add.length+' item'+(add.length>1?'s':'')+(same?'':' from another plan'))}
 const ok=e=>B().type=='plan'&&!typingNow();
 addEventListener('copy',e=>{if(!ok(e)||!selItems().length)return;e.preventDefault();pCopy();e.clipboardData&&e.clipboardData.setData('text/plain','lucid-plan')});
 addEventListener('cut',e=>{if(!ok(e)||!selItems().length)return;e.preventDefault();if(pCopy()){e.clipboardData&&e.clipboardData.setData('text/plain','lucid-plan');deleteSel()}});
 addEventListener('paste',e=>{if(!ok(e))return;const cd=e.clipboardData||{};if([...(cd.files||[])].some(f=>f.type.startsWith('image/')))return;if(!window.__pclip)return;e.preventDefault();pPaste()});
 /* some systems do not send a copy event when nothing in the page is highlighted, so Ctrl+C and Ctrl+X are also read from the keyboard */
 addEventListener('keydown',e=>{if(!ok(e)||!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;const k=e.key.toLowerCase();if((k=='c'||k=='x')&&selItems().length){e.preventDefault();e.stopImmediatePropagation();if(pCopy()&&k=='x')deleteSel()}},true);
 window.planClip={copy:pCopy,paste:pPaste};
})();
