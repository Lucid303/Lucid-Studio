/* v1.34: one clipboard and one undo history for the whole studio.
   - every copy is kept in S.clips (the studio file), shown with Ctrl+Alt+V
   - undo/redo survives switching boards (2D plans, 3D builds, boards, worlds)
   - World boards get the + menu, undo/redo, zoom, copy/paste and a right-click menu */
(function(){
 const clone=o=>JSON.parse(JSON.stringify(o)),$$=s=>document.querySelector(s);
 const typingNow=()=>{try{return typeof typing=='function'&&typing()}catch(e){return false}};
 const plural=(n,w)=>n+' '+w+(n==1?'':'s');

 /* ---------- the clipboard list ---------- */
 let big=[];                                   /* very large copies stay in memory only */
 const stored=()=>S.clips||(S.clips=[]);
 const all=()=>stored().concat(big).sort((a,b)=>b.t-a.t);
 let mute=0;
 function label(type,d){
  if(type=='cards'){const c=d.clip||[],n=c.length,first=c[0]||{},tx=String(first.text||first.name||first.title||'').replace(/\s+/g,' ').trim().slice(0,38);
   if(c.length&&c.every(x=>x.d3))return plural(c.reduce((a,x)=>a+x.d3.parts.length,0),'3D part')+' (kept on a card)';
   if(c.length&&c.every(x=>x.d2))return '2D plan items (kept on a card)';
   return plural(n,'card')+(tx?': '+tx:'')}
  if(type=='build'){const names=d.parts.map(p=>p.name||p.shape).slice(0,3).join(', ');return plural(d.parts.length,'3D part')+(names?': '+names:'')}
  if(type=='plan'){const n=d.f.length+d.l.length+d.w.length+d.p.length,bits=[];if(d.f.length)bits.push(plural(d.f.length,'furniture piece'));if(d.w.length)bits.push(plural(d.w.length,'wall/door/window'));if(d.l.length)bits.push(plural(d.l.length,'label'));if(d.p.length)bits.push(plural(d.p.length,'shape'));return bits.join(', ')||plural(n,'item')}
  if(type=='world'){return plural(d.ents.length,'world entr'+(d.ents.length==1?'y':'ies')).replace('entrys','entries')+': '+d.ents.slice(0,3).map(e=>e.name).join(', ')}
  return type}
 window.CBpush=function(type,data){if(mute)return;try{
  const e={id:uid(),type,t:Date.now(),from:(B()||{}).id,fromName:(B()||{}).name||'',data:clone(data)};e.label=label(type,e.data);
  const L=stored();const js=JSON.stringify(e.data);
  const last=all()[0];if(last&&last.type==type&&JSON.stringify(last.data)==js){last.t=e.t;try{save()}catch(x){}return}
  if(js.length>1.5e6){big.unshift(e);big=big.slice(0,4)}else{L.unshift(e);while(L.length>25)L.pop();let n=0;for(let i=0;i<L.length;i++){n+=JSON.stringify(L[i].data).length;if(n>5e6){L.length=i;break}}}
  try{save()}catch(x){}}catch(x){console.warn('clipboard',x)}};

 /* copies made by Duplicate should not fill the list */
 const quiet=n=>{const f=window[n];if(typeof f!='function')return;window[n]=function(){mute++;try{return f.apply(this,arguments)}finally{mute--}}};
 quiet('dupSel');
 const _cc=window.copyCards;
 window.copyCards=function(){const r=_cc.apply(this,arguments);if(r&&!mute)CBpush('cards',{clip:clip,lines:clipLines});return r};

 /* ---------- 3D parts and 2D items carried on a card ---------- */
 const d3Text=d=>plural(d.parts.length,'3D part')+': '+d.parts.map(p=>p.name||p.shape).slice(0,4).join(', ');
 function toCard(e){ /* a 3D or 2D copy pasted onto a normal board becomes a note that keeps the data */
  if(e.type=='build'){const it=newItem('note',{text:'3D parts\n'+d3Text(e.data)+'\n(copy this card and paste it into a 3D Build to get the parts back)'});it.d3=clone(e.data);it.w=Math.max(it.w||0,240);save();return it}
  if(e.type=='plan'){const it=newItem('note',{text:'2D plan items\n'+e.label+'\n(copy this card and paste it into a 2D Build to get them back)'});it.d2=clone(e.data);it.w=Math.max(it.w||0,240);save();return it}}

 /* ---------- what can go where ---------- */
 function how(e){
  const cur=B().type;
  if(cur=='board'){if(e.type=='cards')return{ok:1};if(e.type=='build'||e.type=='plan')return{ok:1,note:'becomes a note card that keeps the data'};return{ok:0,note:'World entries only paste into a World board'}}
  if(cur=='plan'){if(e.type=='plan')return{ok:1};if(e.type=='cards'){const c=e.data.clip;if(c.some(x=>x.d2))return{ok:1,note:'the plan items on the card'};if(c.some(x=>(x.text||x.name)&&!x.d3))return{ok:1,note:'text becomes labels'};return{ok:0,note:'nothing on these cards can go on a floor plan'}}return{ok:0,note:e.type=='build'?'3D parts cannot go in a floor plan (use Save as furniture in 3D Build)':'only plans, or cards holding plan items'}}
  if(cur=='build'){if(e.type=='build')return{ok:1};if(e.type=='cards'&&e.data.clip.some(x=>x.d3))return{ok:1,note:'the 3D parts on the card'};return{ok:0,note:e.type=='plan'?'2D plan items cannot go in a 3D Build':'only 3D parts, or cards holding 3D parts'}}
  if(cur=='world'){return e.type=='world'?{ok:1}:{ok:0,note:'only World entries paste into a World board'}}
  return{ok:0}}
 function pasteEntry(e){const cur=B().type;mute++;try{
  if(cur=='board'){if(e.type=='cards'){clip=clone(e.data.clip);clipLines=clone(e.data.lines||[]);pasteCards(null)}else toCard(e);return}
  if(cur=='plan'){
   if(e.type=='plan'){window.__pclip=clone(e.data);window.__pclip.n=0;planClip.paste();return}
   const c=e.data.clip,d2=c.filter(x=>x.d2);
   if(d2.length){const m={from:null,f:[],l:[],w:[],p:[],n:0};d2.forEach(x=>['f','l','w','p'].forEach(k=>m[k].push(...clone(x.d2[k]||[]))));window.__pclip=m;planClip.paste();return}
   const tx=c.filter(x=>(x.text||x.name)&&!x.d3);const m={from:null,f:[],l:[],w:[],p:[],n:0};const cx=((window.V&&V.ox!=null)?0:0);
   tx.forEach((x,i)=>m.l.push({t:String(x.text||x.name).split('\n')[0].slice(0,60),x:1+i*0,y:1+i*.8,s:14}));window.__pclip=m;planClip.paste();return}
  if(cur=='build'){let d=e.data;if(e.type=='cards'){const c=e.data.clip.filter(x=>x.d3);d={from:null,parts:[],models:[],textures:[]};c.forEach(x=>{d.parts.push(...clone(x.d3.parts));d.models.push(...clone(x.d3.models||[]));d.textures.push(...clone(x.d3.textures||[]))})}
   window.__d3clip=clone(d);buildTab.paste();return}
  if(cur=='world'){wPaste(e.data);return}}finally{mute--}}

 /* ---------- the Ctrl+Alt+V window ---------- */
 const ICON={cards:'Cards',plan:'2D Build',build:'3D Build',world:'World'};
 function ago(t){const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':new Date(t).toLocaleDateString()}
 function openClip(){
  document.querySelectorAll('.cbpanel').forEach(x=>x.closest('.mback')&&x.closest('.mback').remove());
  const M=modal('Clipboard (everything you copied)','560px');M.box.classList.add('cbpanel');
  const draw=()=>{M.body.innerHTML='';const L=all();
   if(!L.length){const d=document.createElement('div');d.style.cssText='padding:14px;color:var(--mut)';d.textContent='Nothing copied yet. Copy or cut cards, 2D plan items, 3D parts or world entries and they show up here, from any board.';M.body.append(d);return}
   L.forEach(e=>{const how1=how(e),r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid var(--line)';
    const b=document.createElement('span');b.textContent=ICON[e.type]||e.type;b.style.cssText='font-size:11px;padding:2px 8px;border-radius:99px;background:var(--hov,rgba(128,128,128,.18));white-space:nowrap';
    const m=document.createElement('div');m.style.cssText='flex:1;min-width:0';const t1=document.createElement('div');t1.textContent=e.label;t1.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    const t2=document.createElement('div');t2.style.cssText='font-size:11px;color:var(--mut)';t2.textContent=ago(e.t)+(e.fromName?' \u00b7 from '+e.fromName:'')+(big.includes(e)?' \u00b7 too big to keep after closing the app':'')+(how1.note?' \u00b7 '+how1.note:'');m.append(t1,t2);
    const p=document.createElement('button');p.textContent='Paste here';p.disabled=!how1.ok;p.title=how1.ok?'Paste into this board':how1.note;p.onclick=()=>{M.close();pasteEntry(e)};
    const x=document.createElement('button');x.textContent='\u00d7';x.title='Remove from the list';x.onclick=()=>{S.clips=stored().filter(y=>y!==e);big=big.filter(y=>y!==e);try{save()}catch(q){}draw()};
    r.append(b,m,p,x);M.body.append(r)});};
  draw();const cl=document.createElement('button');cl.textContent='Clear all';cl.onclick=()=>{S.clips=[];big=[];try{save()}catch(q){}draw()};M.foot.append(cl);
  const h=document.createElement('span');h.style.cssText='font-size:11px;color:var(--mut);margin-right:auto';h.textContent='Ctrl+Alt+V opens this. Only copies that fit this kind of board can be pasted into it.';M.foot.prepend(h)};
 window.openClipboard=openClip;
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.altKey&&(e.code=='KeyV'||e.key=='v'||e.key=='V')&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();openClip()}},true);

 /* ---------- undo that survives switching boards: 2D plans ---------- */
 (function(){const H=new Map(),key=()=>{const b=B();return b&&b.type=='plan'?b.id+':'+(b.cl||0):null};let cur=null;
  const _snap=window.snap;window.snap=function(){const r=_snap.apply(this,arguments);const k=key();if(k)H.set(k,hist);return r};
  const _show=window.show;window.show=function(){const k=key();const r=_show.apply(this,arguments);const k2=key();if(k2!==cur){if(k2)hist=H.get(k2)||(H.set(k2,[]),H.get(k2));cur=k2}return r}})();

 /* ---------- World boards ---------- */
 const WH=new Map();let wlast=new Map(),wtimer=null;
 const wsnapJ=()=>JSON.stringify({e:B().ents||[],l:B().links||[]});
 const wh=()=>{const id=B().id;if(!WH.has(id))WH.set(id,{u:[],r:[],last:null});return WH.get(id)};
 function wsnap(){const b=B();if(!b||b.type!='world')return;const h=wh(),j=wsnapJ();if(j==h.last)return;if(h.last!==null){h.u.push(h.last);if(h.u.length>80)h.u.shift();h.r=[]}h.last=j}
 function wrestore(j){const d=JSON.parse(j),b=B();b.ents=d.e;b.links=d.l;wmsel.clear();wsel=null;save();wMap();wSide()}
 function wundo(){wsnap();const h=wh();if(!h.u.length)return;h.r.push(h.last);h.last=h.u.pop();wrestore(h.last)}
 function wredo(){const h=wh();if(!h.r.length)return;h.u.push(h.last);h.last=h.r.pop();wrestore(h.last)}
 const _save=window.save;window.save=function(){const r=_save.apply(this,arguments);if(B()&&B().type=='world'){clearTimeout(wtimer);wtimer=setTimeout(wsnap,450)}return r};
 addEventListener('keydown',e=>{if(B().type!='world'||typingNow()||!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k=='z'){e.preventDefault();e.shiftKey?wredo():wundo()}else if(k=='y'){e.preventDefault();wredo()}},true);

 const selIds=()=>wmsel.size?[...wmsel]:(wsel?[wsel]:[]);
 function wCopy(){const ids=selIds(),b=B();if(!ids.length)return false;const ents=b.ents.filter(x=>ids.includes(x.id)).map(clone),links=b.links.filter(l=>ids.includes(l.a)&&ids.includes(l.b)).map(clone);
  window.__wclip={from:b.id,ents,links,n:0};CBpush('world',window.__wclip);stat('Copied '+plural(ents.length,'entry').replace('entrys','entries'));return true}
 function wPaste(c){c=c||window.__wclip;if(!c)return;const b=B(),same=c.from===b.id,d=same?40*(++c.n):0,m={};
  const add=c.ents.map(x=>{const o=clone(x);m[x.id]=o.id=uid();o.x+=d;o.y+=d;b.ents.push(o);return o});
  c.links.forEach(l=>{const o=clone(l);o.a=m[l.a];o.b=m[l.b];if(o.a&&o.b){if(o.id!=null)o.id=uid();b.links.push(o)}});
  wmsel.clear();add.forEach(o=>wmsel.add(o.id));wsel=add[add.length-1]&&add[add.length-1].id;save();wMap();wSide();stat('Pasted '+plural(add.length,'entry').replace('entrys','entries')+(same?'':' from another world'))}
 const wok=()=>B().type=='world'&&!typingNow();
 addEventListener('copy',e=>{if(!wok()||!selIds().length)return;e.preventDefault();wCopy()});
 addEventListener('cut',e=>{if(!wok()||!selIds().length)return;e.preventDefault();if(wCopy()){const ids=selIds(),b=B();b.ents=b.ents.filter(x=>!ids.includes(x.id));b.links=b.links.filter(l=>!ids.includes(l.a)&&!ids.includes(l.b));wmsel.clear();wsel=null;save();wMap();wSide()}});
 addEventListener('paste',e=>{if(!wok()||!window.__wclip)return;e.preventDefault();wPaste()});
 addEventListener('keydown',e=>{if(!wok()||!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;const k=e.key.toLowerCase();if((k=='c'||k=='x')&&selIds().length){e.preventDefault();e.stopImmediatePropagation();if(wCopy()&&k=='x'){const ids=selIds(),b=B();b.ents=b.ents.filter(x=>!ids.includes(x.id));b.links=b.links.filter(l=>!ids.includes(l.a)&&!ids.includes(l.b));wmsel.clear();wsel=null;save();wMap();wSide()}}else if(k=='v'&&window.__wclip){e.preventDefault();e.stopImmediatePropagation();wPaste()}},true);
 window.worldClip={copy:wCopy,paste:wPaste,undo:wundo,redo:wredo};

 /* toolbar: + menu, undo/redo, zoom, like a normal board */
 function wZoom(k){const s=$$('#wsvg');if(!s)return;const r=s.getBoundingClientRect(),mx=r.width/2,my=r.height/2,nk=Math.max(.3,Math.min(3,k));wv.x=mx-(mx-wv.x)*nk/wv.k;wv.y=my-(my-wv.y)*nk/wv.k;wv.k=nk;wMap();const z=$$('#wzl');if(z)z.textContent=Math.round(wv.k*100)+'%'}
 function wFit(){const L=B().ents||[],s=$$('#wsvg');if(!L.length||!s)return;const r=s.getBoundingClientRect(),x0=Math.min(...L.map(e=>e.x))-60,x1=Math.max(...L.map(e=>e.x))+60,y0=Math.min(...L.map(e=>e.y))-60,y1=Math.max(...L.map(e=>e.y))+60;const k=Math.max(.3,Math.min(3,Math.min(r.width/(x1-x0),r.height/(y1-y0))));wv.k=k;wv.x=(r.width-(x1-x0)*k)/2-x0*k;wv.y=(r.height-(y1-y0)*k)/2-y0*k;wMap();const z=$$('#wzl');if(z)z.textContent=Math.round(wv.k*100)+'%'}
 const _tools=window.tools;
 window.tools=function(){const r=_tools.apply(this,arguments);if(B().type!='world')return r;const t=$$('#tools');if(!t||t.querySelector('#wplus'))return r;
  const mk=(txt,f,ti,id)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=f;if(ti)b.title=ti;if(id)b.id=id;return b};
  const has=typeof IC!='undefined';
  const ub=mk('',wundo,'Undo (Ctrl+Z)');ub.className='ibtn';ub.innerHTML=has?IC.undo:'Undo';const rb=mk('',wredo,'Redo (Ctrl+Y)');rb.className='ibtn';rb.innerHTML=has?IC.redo:'Redo';
  const plus=t.querySelector('button');if(plus&&plus.textContent=='+'){plus.id='wplus';plus.title='Add an entry (or right-click empty space)';plus.after(ub,rb)}else t.prepend(ub,rb);
  const sp=document.createElement('span');sp.style.cssText='margin-left:auto;display:inline-flex;gap:6px;align-items:center';
  const zl=mk(Math.round(wv.k*100)+'%',()=>wZoom(1),'Reset zoom to 100%','wzl');sp.append(mk('\u2212',()=>wZoom(wv.k/1.2),'Zoom out'),zl,mk('+',()=>wZoom(wv.k*1.2),'Zoom in'),mk('Fit',wFit,'Fit everything on screen'));
  const hint=t.querySelector('.hint');t.append(sp);return r};

 /* right-click on empty space in a World: the same + menu, plus paste */
 document.addEventListener('contextmenu',e=>{if(B().type!='world'||!e.target.closest||!e.target.closest('#wsvg')||e.target.closest('[data-id]'))return;
  if(typeof wpan!='undefined'&&wpan){return}
  e.preventDefault();e.stopImmediatePropagation();const s=$$('#wsvg'),r=s.getBoundingClientRect(),px=(e.clientX-r.left-wv.x)/wv.k,py=(e.clientY-r.top-wv.y)/wv.k;
  const place=()=>{const x=B().ents[B().ents.length-1];if(x){x.x=Math.round(px);x.y=Math.round(py);save();wMap()}};
  const clipOk=!!window.__wclip;
  showMenu(e.clientX,e.clientY,[{h:'Add to this world'},...Object.keys(WT).map(k=>({t:k[0].toUpperCase()+k.slice(1),f:()=>{wNew(k);place()}})),{sep:1},
   {t:'Paste',f:()=>{if(clipOk)wPaste();else openClip()}},{t:'Clipboard history (Ctrl+Alt+V)',f:openClip},{sep:1},{t:'Auto-arrange',f:wArrange},{t:'Fit everything on screen',f:wFit}])},true);
 /* the right-click menu on an entry: add copy and cut */
 const _sm=window.showMenu;window.showMenu=function(x,y,items){try{if(B().type=='world'&&Array.isArray(items)&&items.length&&items[0].t=='Duplicate'&&!items.some(i=>i.t=='Copy')){items=[{t:'Copy',f:wCopy},{t:'Cut',f:()=>document.execCommand('cut')},...items]}}catch(q){}return _sm.call(this,x,y,items)};

 /* load clips that older sessions kept */
 try{stored()}catch(e){}
})();
