/* Lucid Studio v1.17.0 - split views.
   Up to 4 boards side by side (like Firefox split view). Every pane is the whole app in an iframe
   showing one board, so every board type works (board, plan, world, 3D build). The main window owns
   saving and backups; panes send the boards they changed to it and it relays them to the other panes,
   which is how a 3D build and its floor plan stay in step even when both are on screen. */
(function(){
 const PANE=/[?&]pane=/.test(location.search);
 const $=s=>document.querySelector(s);
 const meta=()=>{const m={};Object.keys(S).forEach(k=>{if(k!='boards'&&k!='cur'&&k!='t')m[k]=S[k]});return m};
 const seen={},known=new Set();
 const changed=()=>S.boards.filter(b=>!known.has(b.id)||(b.mt||0)>(seen[b.id]||0));
 const mark=bs=>bs.forEach(b=>{known.add(b.id);seen[b.id]=b.mt||0});
 /* merge boards that arrived from another frame. Returns the boards that were replaced or added. */
 function merge(inc,keepNames){const done=[];(inc||[]).forEach(nb=>{const i=S.boards.findIndex(b=>b.id==nb.id);
  if(i<0){S.boards.push(nb);done.push(nb)}
  else if((nb.mt||0)>(S.boards[i].mt||0)){if(keepNames){const o=S.boards[i];nb.name=o.name;nb.fid=o.fid;nb.icon=o.icon;if(nb.fid===undefined)delete nb.fid;if(nb.icon===undefined)delete nb.icon}S.boards[i]=nb;done.push(nb)}});
  mark(inc||[]);return done}

 /* =============================== PANE (inside an iframe) =============================== */
 if(PANE){
  const q=new URLSearchParams(location.search);let pid=q.get('b');mark(S.boards);
  window.backup=function(){};
  const _save=window.save;let tm=0,lastMeta='';
  const flush=()=>{tm=0;const bs=changed(),mj=JSON.stringify(meta());const msg={lucid:'sync',cur:pid};
   if(bs.length)msg.boards=bs;if(mj!=lastMeta){msg.meta=JSON.parse(mj);lastMeta=mj}
   mark(bs);if(msg.boards||msg.meta)parent.postMessage(msg,'*')};
  window.save=function(){try{const b=B();if(b)b.mt=Date.now()}catch(e){}S.t=Date.now();const r=_save.apply(this,arguments);clearTimeout(tm);tm=setTimeout(flush,250);return r};
  const _show=window.show;
  window.show=function(){const r=_show.apply(this,arguments);try{const id=B()&&B().id;if(id&&id!=pid){pid=id;parent.postMessage({lucid:'cur',cur:pid},'*')}}catch(e){}return r};
  const goTo=()=>{const i=S.boards.findIndex(b=>b.id==pid);if(i>=0)S.cur=i};
  addEventListener('message',e=>{const m=e.data;if(!m||m.lucid!='state')return;
   const own=S.boards[S.cur]&&S.boards[S.cur].id;
   const was=S.boards.find(b=>b.id==pid);let rep;if(m.full){S.boards=m.boards;mark(S.boards);rep=S.boards}else rep=merge(m.boards,false);
   if(m.meta){const pr=S.profile;Object.assign(S,m.meta);lastMeta=JSON.stringify(meta());if(pr!=S.profile){try{applyTheme()}catch(e){}}}
   goTo();
   const ownNew=rep.find(b=>b.id==pid);
   if(m.full||ownNew||(was&&S.boards[S.cur]&&S.boards[S.cur]!==was&&false)){try{_show()}catch(e){console.error(e)}}
   else if(B()&&B().type=='build'&&B().link&&rep.find(b=>b.id==B().link)){try{buildTab.refresh()}catch(e){console.error(e)}}
   try{tabs()}catch(e){}});
  parent.postMessage({lucid:'hello',cur:pid},'*');
  return;
 }

 /* =============================== MAIN WINDOW =============================== */
 const KEYL='lucid-split';
 /* grid areas for each layout; letters a-d are the panes in reading order */
 const LAY={
  c2:{n:2,a:['a b'],t:'Two columns'},r2:{n:2,a:['a','b'],t:'Two rows'},
  c3:{n:3,a:['a b c'],t:'Three columns'},r3:{n:3,a:['a','b','c'],t:'Three rows'},
  t2:{n:3,a:['a b','c c'],t:'Two on top, one long strip below'},b2:{n:3,a:['a a','b c'],t:'One long strip on top, two below'},
  l1:{n:3,a:['a b','a c'],t:'One tall on the left, two on the right'},r1:{n:3,a:['a c','b c'],t:'Two on the left, one tall on the right'},
  g4:{n:4,a:['a b','c d'],t:'Four in a grid'},c4:{n:4,a:['a b c d'],t:'Four columns'},r4:{n:4,a:['a','b','c','d'],t:'Four rows'},
  bl:{n:4,a:['a b','a c','a d'],t:'One big on the left, three on the right'},bt:{n:4,a:['a a a','b c d'],t:'One big on top, three below'}};
 const ORDER=[['Two views',['c2','r2']],['Three views',['c3','r3','t2','b2','l1','r1']],['Four views',['g4','c4','r4','bl','bt']]];
 let SP={on:false,layout:'c3',ids:[],cf:null,rf:null,active:0};
 try{Object.assign(SP,JSON.parse(localStorage.getItem(KEYL)||'{}'))}catch(e){}
 const store=()=>{try{localStorage.setItem(KEYL,JSON.stringify(SP))}catch(e){}};
 const grid=l=>LAY[l].a.map(r=>r.split(' '));
 const dims=l=>{const g=grid(l);return[g[0].length,g.length]};
 const ones=n=>Array(n).fill(1);

 const css=document.createElement('style');css.textContent=`
 #splitb{display:flex;align-items:center;gap:6px}#splitb svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 #splitb.on{background:var(--acs,#e8f1fb);color:var(--acc);border-color:var(--acc)}
 body.split #col,body.split #rside,body.split #redge{display:none!important}
 #splitv{display:none;flex:1;min-width:0;min-height:0;position:relative;overflow:hidden}
 body.split #splitv{display:grid}
 .spn{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;margin:3px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--paper)}
 .spn.act{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
 .sph{flex:none;height:34px;display:flex;align-items:center;gap:6px;padding:0 6px 0 10px;border-bottom:1px solid var(--line);background:var(--card,#fff);font-size:13px}
 .sph select{flex:1;min-width:0;max-width:100%;height:26px;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-weight:600;border-radius:6px;padding:0 4px}
 .sph select:hover{border-color:var(--line)}
 .sph button{width:26px;height:26px;padding:0;display:flex;align-items:center;justify-content:center;border:0;background:transparent;color:var(--mut)}
 .sph button:hover{background:rgba(127,127,127,.15)}
 .spn iframe{flex:1;border:0;width:100%;min-height:0;background:var(--paper)}
 .spn .emp{flex:1;display:flex;align-items:center;justify-content:center;color:var(--mut);font-size:13px;padding:16px;text-align:center}
 .spn.drop::after{content:'Drop here';position:absolute;inset:34px 0 0 0;background:rgba(31,79,216,.14);border:2px dashed var(--acc);display:flex;align-items:center;justify-content:center;color:var(--acc);font-weight:600;z-index:5}
 .sdv{position:absolute;z-index:8;width:10px;margin-left:-5px;cursor:col-resize}.sdh{position:absolute;z-index:8;height:10px;margin-top:-5px;cursor:row-resize}
 .sdv:hover,.sdh:hover,.sdv.d,.sdh.d{background:var(--acc);opacity:.45;border-radius:4px}
 body.sdragging iframe{pointer-events:none}
 #spop{position:fixed;z-index:60;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:12px;box-shadow:0 12px 36px rgba(0,0,0,.25);width:300px;font-size:13px}
 #spop h4{margin:8px 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}#spop h4:first-child{margin-top:0}
 #spop .tl{display:flex;flex-wrap:wrap;gap:8px}
 html body #spop .tile{width:62px;height:46px;min-height:0;padding:4px;display:block!important;border-radius:8px;border:1px solid var(--line);background:transparent}
 html body #spop .tile .mini{display:grid;gap:3px;width:100%;height:100%}
 html body #spop .tile i:hover{background:var(--acc);opacity:1}html body #spop .tile i{display:block;min-width:0;min-height:0;background:var(--mut,#8a93a0);opacity:.55;border-radius:3px}
 #spop .tile:hover{border-color:var(--acc)}#spop .tile.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}html body #spop .tile.on i,html body #spop .tile:hover i{background:var(--acc);opacity:.85}
 #spop .off{margin-top:10px;width:100%}`;
 document.head.append(css);

 const sv=document.createElement('div');sv.id='splitv';$('#wrap').append(sv);
 const hd=$('header'),gear=$('#gear');
 const sb=document.createElement('button');sb.id='splitb';sb.title='Split view';
 sb.innerHTML='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M12 4v16M12 12h9"/></svg><span>Split</span>';
 sb.style.display='none';sb.hidden=true;(gear&&gear.parentNode?gear.before(sb):hd.append(sb));

 const panes=[]; /* {el,key,fr,sel,bid} for each slot, by slot index */
 const bname=id=>{const b=S.boards.find(x=>x.id==id);return b?b.name||'Untitled':''};
 const bsrc=id=>new URL('index.html',location.href).href+'?pane=1&b='+encodeURIComponent(id);
 const frames=()=>panes.map(p=>p&&p.fr).filter(Boolean);
 const toPanes=(msg,except)=>frames().forEach(f=>{if(f.contentWindow&&f.contentWindow!==except){try{f.contentWindow.postMessage(msg,'*')}catch(e){}}});

 function relayout(){
  const [nc,nr]=dims(SP.layout),g=grid(SP.layout);
  if(!SP.cf||SP.cf.length!=nc)SP.cf=ones(nc);if(!SP.rf||SP.rf.length!=nr)SP.rf=ones(nr);
  sv.style.gridTemplateColumns=SP.cf.map(f=>f+'fr').join(' ');sv.style.gridTemplateRows=SP.rf.map(f=>f+'fr').join(' ');
  sv.style.gridTemplateAreas=g.map(r=>'"'+r.join(' ')+'"').join(' ');
  handles();}
 function handles(){
  sv.querySelectorAll('.sdv,.sdh').forEach(e=>e.remove());
  const g=grid(SP.layout),nc=g[0].length,nr=g.length,sc=SP.cf.reduce((a,b)=>a+b,0),sr=SP.rf.reduce((a,b)=>a+b,0);
  const cum=(arr,i)=>arr.slice(0,i+1).reduce((a,b)=>a+b,0);
  for(let c=0;c<nc-1;c++){let r=0;while(r<nr){if(g[r][c]!=g[r][c+1]){let r2=r;while(r2+1<nr&&g[r2+1][c]!=g[r2+1][c+1])r2++;
    const h=document.createElement('div');h.className='sdv';h.style.left=(cum(SP.cf,c)/sc*100)+'%';h.style.top=(cum(SP.rf,r-1)/sr*100*(r?1:0))+'%';h.style.height=((cum(SP.rf,r2)-(r?cum(SP.rf,r-1):0))/sr*100)+'%';
    drag(h,'c',c);sv.append(h);r=r2+1}else r++}}
  for(let r=0;r<nr-1;r++){let c=0;while(c<nc){if(g[r][c]!=g[r+1][c]){let c2=c;while(c2+1<nc&&g[r][c2+1]!=g[r+1][c2+1])c2++;
    const h=document.createElement('div');h.className='sdh';h.style.top=(cum(SP.rf,r)/sr*100)+'%';h.style.left=((c?cum(SP.cf,c-1):0)/sc*100)+'%';h.style.width=((cum(SP.cf,c2)-(c?cum(SP.cf,c-1):0))/sc*100)+'%';
    drag(h,'r',r);sv.append(h);c=c2+1}else c++}}}
 function drag(h,ax,i){h.onpointerdown=e=>{e.preventDefault();h.setPointerCapture(e.pointerId);h.classList.add('d');document.body.classList.add('sdragging');
  const R=sv.getBoundingClientRect(),arr=ax=='c'?SP.cf:SP.rf,tot=arr.reduce((a,b)=>a+b,0),before=arr.slice(0,i).reduce((a,b)=>a+b,0),pair=arr[i]+arr[i+1],MIN=.15;
  h.onpointermove=ev=>{const f=ax=='c'?(ev.clientX-R.left)/R.width:(ev.clientY-R.top)/R.height;let a=f*tot-before;a=Math.max(MIN,Math.min(pair-MIN,a));arr[i]=a;arr[i+1]=pair-a;relayout()};
  h.onpointerup=()=>{h.classList.remove('d');document.body.classList.remove('sdragging');h.onpointermove=h.onpointerup=null;store()}}}

 function paneEl(slot,id){
  const el=document.createElement('div');el.className='spn';
  const hh=document.createElement('div');hh.className='sph';
  const sel=document.createElement('select');sel.title='Board shown in this pane';
  const x=document.createElement('button');x.title='Close this pane';x.innerHTML='&#10005;';
  hh.append(sel,x);el.append(hh);
  const p={el,sel,bid:null,fr:null,emp:null};
  sel.onchange=()=>assign(panes.indexOf(p),sel.value||null);
  x.onclick=()=>closePane(panes.indexOf(p));
  hh.onpointerdown=()=>setActive(panes.indexOf(p));
  el.ondragover=e=>{if(dragId){e.preventDefault();el.classList.add('drop')}};el.ondragleave=()=>el.classList.remove('drop');
  el.ondrop=e=>{e.preventDefault();el.classList.remove('drop');if(dragId)assign(panes.indexOf(p),dragId)};
  return p}
 function fillSel(p){p.sel.innerHTML='';const o0=document.createElement('option');o0.value='';o0.textContent='Choose a board...';p.sel.append(o0);
  S.boards.forEach(b=>{const o=document.createElement('option');o.value=b.id;o.textContent=(b.name||'Untitled')+'  ('+({plan:'plan',world:'world',build:'3d'}[b.type]||'board')+')';p.sel.append(o)});p.sel.value=p.bid||''}
 function setBoard(p,id){
  if(p.bid==id&&(id?p.fr:p.emp)){fillSel(p);return}
  p.bid=id;if(p.fr){p.fr.remove();p.fr=null}if(p.emp){p.emp.remove();p.emp=null}
  if(id){const f=document.createElement('iframe');f.src=bsrc(id);f.setAttribute('allow','clipboard-read; clipboard-write');p.fr=f;p.el.append(f);
   f.addEventListener('load',()=>{try{f.contentWindow.addEventListener('pointerdown',()=>setActive(panes.indexOf(p)),true)}catch(e){}})}
  else{const e=document.createElement('div');e.className='emp';e.textContent='Pick a board for this pane from the list above, or drag one from the Library.';p.emp=e;p.el.append(e)}
  fillSel(p)}
 function render(){
  const n=LAY[SP.layout].n;SP.ids=(SP.ids||[]).slice(0,n);while(SP.ids.length<n)SP.ids.push(null);
  /* reuse existing pane elements by board id so iframes are never reloaded just for moving */
  const old=panes.slice(),next=[];
  SP.ids.forEach((id,i)=>{let p=id?old.find(o=>o&&o.bid==id):null;if(p){old[old.indexOf(p)]=null}else{p=old.find(o=>o&&!o.bid);if(p)old[old.indexOf(p)]=null}
   if(!p){p=paneEl(i,id);sv.append(p.el)}next.push(p)});
  old.forEach(o=>{if(o){o.el.remove()}});
  panes.length=0;next.push&&next.forEach(p=>panes.push(p));
  panes.forEach((p,i)=>{p.el.style.gridArea='abcd'[i];setBoard(p,SP.ids[i]);p.el.classList.toggle('act',i==SP.active)});
  relayout();sb.classList.toggle('on',SP.on);store()}
 function setActive(i){if(i<0||i>=panes.length)return;SP.active=i;panes.forEach((p,k)=>p.el.classList.toggle('act',k==i));
  const id=SP.ids[i];if(id){const k=S.boards.findIndex(b=>b.id==id);if(k>=0&&S.cur!=k){S.cur=k;try{tabs()}catch(e){}crumb()}}store()}
 const crumb=()=>{const c=$('#bcrumb');if(c&&B())c.textContent='/ '+(B().name||'Untitled')};
 function assign(slot,id){if(slot<0)return;const prev=SP.ids.indexOf(id);if(id&&prev>=0&&prev!=slot){SP.ids[prev]=SP.ids[slot]}SP.ids[slot]=id;render();setActive(slot)}
 function closePane(slot){if(slot<0)return;SP.ids.splice(slot,1);const n=SP.ids.length;
  if(n<2){off();return}
  SP.layout=n==2?'c2':n==3?'c3':SP.layout;SP.cf=SP.rf=null;SP.active=Math.min(SP.active,n-1);render()}
 let dragId=null;

 function on(layout){
  if(!SP.on){
   try{if(window.buildTab&&buildTab.teardown)buildTab.teardown()}catch(e){}
   const m=$('#main');if(m)m.innerHTML='';const t=$('#tools');if(t)t.innerHTML='';
   const cur=B()&&B().id;const n=LAY[layout].n;const ids=[cur];S.boards.forEach(b=>{if(ids.length<n&&b.id!=cur)ids.push(b.id)});
   SP.ids=ids;SP.active=0;SP.cf=SP.rf=null;SP.on=true;document.body.classList.add('split');
  }else{const n=LAY[layout].n;SP.ids=(SP.ids||[]).slice(0,n);if(SP.ids.length<n){S.boards.forEach(b=>{if(SP.ids.length<n&&!SP.ids.includes(b.id))SP.ids.push(b.id)})}SP.cf=SP.rf=null;SP.active=Math.min(SP.active,n-1)}
  SP.layout=layout;render();setActive(SP.active);try{tabs()}catch(e){}}
 function off(){
  SP.on=false;document.body.classList.remove('split');const id=SP.ids[SP.active]||SP.ids.find(Boolean);
  panes.forEach(p=>p.el.remove());panes.length=0;
  if(id){const k=S.boards.findIndex(b=>b.id==id);if(k>=0)S.cur=k}
  sb.classList.remove('on');store();_show();try{tabs()}catch(e){}}

 /* routing: choosing a board in the Library puts it in the active pane while split view is on */
 const _show=window.show;
 window.show=function(){
  if(!SP.on)return _show.apply(this,arguments);
  if(!B()){S.cur=0}const id=B()&&B().id;
  /* picking a board that is not part of the split leaves split view (the group stays pinned in the Library) */
  if(id&&!SP.ids.includes(id)){leave();return}
  if(id&&SP.ids[SP.active]!=id){assign(SP.active,id)}
  try{tabs()}catch(e){}crumb();};
 /* leave split view but keep the group so it can be reopened; the board now selected in the Library is shown */
 function leave(){
  SP.on=false;document.body.classList.remove('split');
  panes.forEach(p=>p.el.remove());panes.length=0;sb.classList.remove('on');store();_show();try{tabs()}catch(e){}}
 /* bring the pinned group back */
 function resume(focusId){
  const ids=(SP.ids||[]).filter(id=>S.boards.some(b=>b.id==id));if(ids.length<2||!LAY[SP.layout])return;
  SP.ids=ids;const n=LAY[SP.layout].n;while(SP.ids.length<n)SP.ids.push(null);SP.ids=SP.ids.slice(0,n);
  try{if(window.buildTab&&buildTab.teardown)buildTab.teardown()}catch(e){}
  const m=$('#main');if(m)m.innerHTML='';const t=$('#tools');if(t)t.innerHTML='';
  SP.on=true;document.body.classList.add('split');
  const k=focusId?SP.ids.indexOf(focusId):-1;SP.active=k>=0?k:Math.min(SP.active||0,SP.ids.length-1);
  render();setActive(SP.active);try{tabs()}catch(e){}}
 function forget(){if(SP.on)leave();SP.ids=[];store();try{tabs()}catch(e){}}

 /* popover with the layout tiles */
 function pop(){
  const old=$('#spop');if(old){old.remove();return}
  const p=document.createElement('div');p.id='spop';
  ORDER.forEach(([h,ks])=>{const e=document.createElement('h4');e.textContent=h;p.append(e);const tl=document.createElement('div');tl.className='tl';p.append(tl);
   ks.forEach(k=>{const l=LAY[k],g=grid(k),b=document.createElement('button');b.className='tile'+(SP.on&&SP.layout==k?' on':'');b.title=l.t;
    const mn=document.createElement('div');mn.className='mini';mn.style.gridTemplateColumns='repeat('+g[0].length+',1fr)';mn.style.gridTemplateRows='repeat('+g.length+',1fr)';mn.style.gridTemplateAreas=g.map(r=>'"'+r.join(' ')+'"').join(' ');
    for(let i=0;i<l.n;i++){const c=document.createElement('i');c.style.gridArea='abcd'[i];mn.append(c)}b.append(mn);
    b.onclick=()=>{on(k);p.remove()};tl.append(b)})});
  if(SP.on){const o=document.createElement('button');o.className='off';o.textContent='Close split view';o.onclick=()=>{off();p.remove()};p.append(o)}
  document.body.append(p);const r=sb.getBoundingClientRect();p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(innerWidth-310,r.right-300))+'px';
  setTimeout(()=>{const away=e=>{if(!p.contains(e.target)&&!sb.contains(e.target)){p.remove();document.removeEventListener('pointerdown',away,true)}};document.addEventListener('pointerdown',away,true)},0)}
 sb.onclick=pop;

 /* Library items can be dragged onto a pane */
 document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('#tabs button');if(!b||!SP.on)return;const i=b.dataset.i!==undefined?+b.dataset.i:[...$('#tabs').children].indexOf(b);const bd=S.boards[i];if(!bd)return;dragId=bd.id;try{e.dataTransfer.setData('text/plain',bd.name||'')}catch(x){}
  document.body.classList.add('sdragging')},true);
 document.addEventListener('dragend',()=>{dragId=null;document.body.classList.remove('sdragging');panes.forEach(p=>p.el.classList.remove('drop'))},true);
 const mk=()=>{if(!window.__tabsDrag){window.__tabsDrag=1;const t=$('#tabs');new MutationObserver(()=>{t.querySelectorAll('button').forEach(b=>b.draggable=true)}).observe(t,{childList:true});t.querySelectorAll('button').forEach(b=>b.draggable=true)}};mk();

 /* messages from panes */
 addEventListener('message',e=>{const m=e.data;if(!m||!m.lucid||!SP.on)return;
  const slot=panes.findIndex(p=>p.fr&&p.fr.contentWindow===e.source);if(slot<0)return;
  if(m.lucid=='hello'){e.source.postMessage({lucid:'state',full:true,boards:S.boards,meta:meta()},'*');return}
  if(m.lucid=='cur'){if(m.cur&&SP.ids[slot]!=m.cur){const prev=SP.ids.indexOf(m.cur);if(prev>=0&&prev!=slot)SP.ids[prev]=SP.ids[slot];SP.ids[slot]=m.cur;panes[slot].bid=m.cur;fillSel(panes[slot]);
    const k=S.boards.findIndex(b=>b.id==m.cur);if(slot==SP.active&&k>=0){S.cur=k;try{tabs()}catch(x){}crumb()}store()}return}
  if(m.lucid=='sync'){
   const rep=merge(m.boards,true);let mm=false;
   if(m.meta){Object.assign(S,m.meta);mm=true;try{if(m.meta.profile!==undefined)applyTheme()}catch(x){}}
   S.t=Date.now();lastNames=names();save();try{tabs()}catch(x){}
   toPanes({lucid:'state',boards:m.boards,meta:m.meta},e.source);
   panes.forEach(p=>fillSel(p))}});

 /* the main window's own edits (renaming, adding or deleting boards) are relayed too */
 let lastNames='';const names=()=>S.boards.map(b=>b.id+'='+b.name).join('|');
 const _save=window.save;
 window.save=function(){
  if(SP.on){const cur=names();if(cur!=lastNames){lastNames=cur}}
  const r=_save.apply(this,arguments);return r};
 /* rename detection: bump mt on a board whose name changed, then relay */
 const nameMap={};S.boards.forEach(b=>nameMap[b.id]=b.name);
 const _tabs=window.tabs;
 /* the boards in the split are pinned at the top of the Library, whether split view is on or not */
 const gst=document.createElement('style');gst.textContent=`#tabs .sgrp{margin:0 0 8px;border:1px solid var(--acc,#2a6fdb);border-radius:10px;background:var(--acs,rgba(42,111,219,.08));padding:4px;flex:none}
 #tabs .sgrp .sgh{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;cursor:pointer;font-weight:700}
 #tabs .sgrp .sgh:hover{background:rgba(127,127,127,.15)}#tabs .sgrp .sgh svg{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 #tabs .sgrp .sgh span{flex:1;min-width:0}#tabs .sgrp .sgh small{font-weight:600;opacity:.7}
 #tabs .sgrp .sgh button,#tabs .sgrp .sgx{border:0;background:rgba(127,127,127,.2);border-radius:6px;padding:3px 8px;font-size:12px;width:auto;cursor:pointer;color:inherit}
 #tabs .sgrp .sgm{display:flex;align-items:center;gap:8px;padding:5px 8px 5px 30px;border-radius:8px;cursor:pointer;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #tabs .sgrp .sgm:hover{background:rgba(127,127,127,.15)}#tabs .sgrp .sgm.act{background:rgba(42,111,219,.18);font-weight:600}`;
 document.head.append(gst);
 function pinGroup(){const t=$('#tabs');if(!t)return;t.querySelectorAll('.sgrp').forEach(x=>x.remove());
  const ids=(SP.ids||[]).filter(id=>id&&S.boards.some(b=>b.id==id));if(ids.length<2)return;
  const g=document.createElement('div');g.className='sgrp';
  const h=document.createElement('div');h.className='sgh';h.title=SP.on?'Click to leave split view':'Click to reopen split view';
  const gg=grid(SP.layout||'c2'),ic='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M12 4v16M12 12h9"/></svg>';
  h.innerHTML=ic+'<span>Split view <small>'+ids.length+' boards</small></span>';
  const act=document.createElement('button');act.textContent=SP.on?'Exit':'Open';act.title=h.title;h.append(act);
  const x=document.createElement('button');x.textContent='\u2715';x.title='Remove this split group';x.onclick=e=>{e.stopPropagation();forget()};h.append(x);
  h.onclick=()=>{if(SP.on)leave();else resume()};g.append(h);
  ids.forEach(id=>{const b=S.boards.find(q=>q.id==id),m=document.createElement('div');m.className='sgm'+(SP.on&&SP.ids[SP.active]==id?' act':'');m.textContent=({plan:'\u25A6 ',world:'\u25CE ',build:'\u25C7 '}[b.type]||'\u25A1 ')+(b.name||'Untitled');m.title=b.name||'';
   m.onclick=()=>{if(SP.on){const k=SP.ids.indexOf(id);setActive(k);tabs()}else resume(id)};g.append(m)});
  t.prepend(g)}
 window.tabs=function(){const r=_tabs.apply(this,arguments);
  try{pinGroup()}catch(e){console.error(e)}
  if(SP.on){const bs=[];S.boards.forEach(b=>{if(nameMap[b.id]!==undefined&&nameMap[b.id]!==b.name){b.mt=Date.now();bs.push(b)}nameMap[b.id]=b.name});
   const nw=S.boards.filter(b=>!known.has(b.id)&&!b.__s);nw.forEach(b=>{b.__s=1;bs.push(b)});
   if(bs.length){mark(bs);bs.forEach(b=>delete b.__s);toPanes({lucid:'state',boards:bs})}
   panes.forEach(p=>fillSel(p))}return r};
 mark(S.boards);

 /* restore from last time */
 if(SP.on&&SP.ids&&SP.ids.length&&LAY[SP.layout]){
  SP.ids=SP.ids.map(id=>S.boards.some(b=>b.id==id)?id:null);
  if(SP.ids.filter(Boolean).length){
   try{if(window.buildTab&&buildTab.teardown)buildTab.teardown()}catch(e){}
   const m=$('#main');if(m)m.innerHTML='';const t=$('#tools');if(t)t.innerHTML='';
   document.body.classList.add('split');render();setActive(Math.min(SP.active||0,SP.ids.length-1))}
  else{SP.on=false;store()}}
 else if(SP.on){SP.on=false;store()}
 /* right-click a board > Split view: every layout, click a slot to put that board there */
 function place(id,layout,slot){if(!SP.on||SP.layout!=layout)on(layout);assign(slot,id)}
 function placePop(id,x,y){
  const old=$('#spop');if(old)old.remove();
  const p=document.createElement('div');p.id='spop';p.style.width='330px';
  const t=document.createElement('h4');t.textContent='Choose a spot for this board';p.append(t);
  ORDER.forEach(([h,ks])=>{const e=document.createElement('h4');e.textContent=h;p.append(e);const tl=document.createElement('div');tl.className='tl';p.append(tl);
   ks.forEach(k=>{const l=LAY[k],g=grid(k),b=document.createElement('div');b.className='tile pl';b.title=l.t;b.style.cssText='width:70px;height:52px;padding:4px';
    const mn=document.createElement('div');mn.className='mini';mn.style.gridTemplateColumns='repeat('+g[0].length+',1fr)';mn.style.gridTemplateRows='repeat('+g.length+',1fr)';mn.style.gridTemplateAreas=g.map(r=>'"'+r.join(' ')+'"').join(' ');
    for(let i=0;i<l.n;i++){const c=document.createElement('i');c.style.gridArea='abcd'[i];c.style.cursor='pointer';c.dataset.slot=i;c.title=l.t+': spot '+(i+1);c.onclick=ev=>{ev.stopPropagation();place(id,k,i);p.remove()};mn.append(c)}b.append(mn);tl.append(b)})});
  if(SP.on){const o=document.createElement('button');o.className='off';o.textContent='Turn off split view';o.onclick=()=>{off();p.remove()};p.append(o)}
  document.body.append(p);p.style.top=Math.max(8,Math.min(innerHeight-p.offsetHeight-8,y))+'px';p.style.left=Math.max(8,Math.min(innerWidth-340,x))+'px';
  setTimeout(()=>{const away=e=>{if(!p.contains(e.target)){p.remove();document.removeEventListener('pointerdown',away,true)}};document.addEventListener('pointerdown',away,true)},0)}
 window.splitView={on,off,leave,resume,forget,state:()=>SP,assign,place,placePop};
})();
