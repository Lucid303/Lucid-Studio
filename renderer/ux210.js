/* Lucid Studio v2.1.0: undo toast, World undo/redo, align and distribute, board templates, board versions, palette extras, tooltips */
(function(){
 const css=document.createElement('style');css.textContent=`
 #utoast{position:fixed;left:50%;bottom:38px;transform:translateX(-50%);z-index:1600;display:none;align-items:center;gap:12px;background:var(--ink,#222);color:var(--paper,#fff);padding:9px 14px;border-radius:10px;box-shadow:0 8px 26px rgba(0,0,0,.3);font-size:13px}
 #utoast.on{display:flex}#utoast button{min-height:0!important;padding:3px 10px;border-radius:7px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer;font-weight:600}
 #selbar .sep{width:1px;align-self:stretch;background:var(--line,#ccc);margin:3px 2px}`;
 document.head.append(css);
 const toastEl=document.createElement('div');toastEl.id='utoast';document.body.append(toastEl);let tt=0;
 function toast(msg,label,fn){toastEl.innerHTML='';const s=document.createElement('span');s.textContent=msg;toastEl.append(s);if(fn){const b=document.createElement('button');b.textContent=label||'Undo';b.onclick=()=>{toastEl.classList.remove('on');fn()};toastEl.append(b)}toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),6500)}
 window.undoToast=toast;
 const key=(k,o)=>document.body.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{})));
 /* ---- 2: deleting cards shows an Undo toast ---- */
 const _ta=window.trashAdd;
 if(_ta)window.trashAdd=function(L){const r=_ta.apply(this,arguments);try{const n=L.length,ids=L.map(i=>i.id),bid=B().id;if(n)toast('Deleted '+n+(n==1?' card':' cards'),'Undo',()=>{const b=S.boards.find(x=>x.id==bid)||B();const tr=(S.trash||[]);const back=[];ids.forEach(id=>{const k=tr.map(t=>t.it.id).lastIndexOf(id);if(k>=0){back.push(tr.splice(k,1)[0].it)}});back.forEach(it=>{if(!b.items.some(x=>x.id==it.id))b.items.push(it)});save();try{show()}catch(e){}})}catch(e){}return r};
 /* ---- 1: World boards get undo and redo ---- */
 const WH=new Map();window.__WH=WH;let wt=0;
 const wjson=b=>JSON.stringify({e:b.ents||[],l:b.links||[]});
 function wsnap(){const b=B();if(!b||b.type!='world')return;let h=WH.get(b.id);const j=wjson(b);if(!h){WH.set(b.id,{u:[],r:[],last:j});return}if(j==h.last)return;h.u.push(h.last);if(h.u.length>60)h.u.shift();h.r=[];h.last=j}
 const wsched=()=>{clearTimeout(wt);wt=setTimeout(wsnap,350)};
 ['pointerup','keyup','input','change','click'].forEach(ev=>document.addEventListener(ev,()=>{if(B()&&B().type=='world')wsched()},true));
 setInterval(()=>{if(B()&&B().type=='world')wsnap()},1200);
 function wapply(j){const d=JSON.parse(j),b=B();b.ents=d.e;b.links=d.l;save();try{show()}catch(e){}}
 const wsig=j=>{try{const d=JSON.parse(j);return JSON.stringify([d.e.map(e=>[e.id,e.name,e.type,Math.round(e.x||0),Math.round(e.y||0),(e.tags||[]).join(','),JSON.stringify(e.fields||{}),e.notes||e.desc||'']),d.l.map(l=>[l.a,l.b,l.t||l.label||''])])}catch(x){return j}};
 function wundo(){wsnap();const b=B(),h=WH.get(b.id);if(!h){toast('Nothing to undo');return}const cur=wsig(h.last);let n=null;while(h.u.length){const c=h.u.pop();if(wsig(c)!=cur){n=c;break}}if(n===null){toast('Nothing to undo');return}h.r.push(h.last);h.last=n;wapply(n);h.last=wjson(B())}
 function wredo(){const b=B(),h=WH.get(b.id);if(!h)return;const cur=wsig(h.last);let n=null;while(h.r.length){const c=h.r.pop();if(wsig(c)!=cur){n=c;break}}if(n===null)return;h.u.push(h.last);h.last=n;wapply(n);h.last=wjson(B())}
 window.worldUndo=wundo;window.worldRedo=wredo;
 /* an entry deleted in a World board gets the same Undo toast */
 let lastN=-1,lastB=null;setInterval(()=>{const b=B();if(!b||b.type!='world'){lastN=-1;return}const n=(b.ents||[]).length;if(lastB==b.id&&lastN>n&&!window.__wundoing)toast('Entry deleted','Undo',()=>wundo());lastN=n;lastB=b.id},500);
 /* ---- 4: align and distribute (selection bar + palette) ---- */
 const sel=()=>{const b=B();return b&&b.type=='board'?b.items.filter(i=>msel.has(i.id)):[]};
 function moveTo(it,x,y){const dx=x-it.x,dy=y-it.y;it.x=Math.round(x);it.y=Math.round(y);try{applyGeom(it)}catch(e){}if(it.t=='col'){B().items.filter(k=>k.col==it.id).forEach(k=>{k.x+=dx;k.y+=dy;try{applyGeom(k)}catch(e){}})}}
 function align(mode){const L=sel().filter(i=>!i.col);if(L.length<2)return;const minX=Math.min(...L.map(i=>i.x)),maxR=Math.max(...L.map(i=>i.x+i.w)),minY=Math.min(...L.map(i=>i.y)),maxB=Math.max(...L.map(i=>i.y+i.h)),cx=(minX+maxR)/2,cy=(minY+maxB)/2;
  L.forEach(i=>{if(mode=='l')moveTo(i,minX,i.y);if(mode=='r')moveTo(i,maxR-i.w,i.y);if(mode=='c')moveTo(i,cx-i.w/2,i.y);if(mode=='t')moveTo(i,i.x,minY);if(mode=='b')moveTo(i,i.x,maxB-i.h);if(mode=='m')moveTo(i,i.x,cy-i.h/2)});fin()}
 function dist(axis){const L=sel().filter(i=>!i.col);if(L.length<3){toast('Select 3 or more cards to space them evenly');return}const H=axis=='h';L.sort((a,b)=>H?a.x-b.x:a.y-b.y);const first=L[0],last=L[L.length-1];const total=H?(last.x+last.w-first.x):(last.y+last.h-first.y),sum=L.reduce((s,i)=>s+(H?i.w:i.h),0),gap=(total-sum)/(L.length-1);let p=H?first.x:first.y;L.forEach(i=>{if(H)moveTo(i,p,i.y);else moveTo(i,i.x,p);p+=(H?i.w:i.h)+gap});fin()}
 function tidy(){const L=sel().filter(i=>!i.col);if(L.length<2)return;const minX=Math.min(...L.map(i=>i.x)),minY=Math.min(...L.map(i=>i.y)),cols=Math.ceil(Math.sqrt(L.length));L.sort((a,b)=>a.y-b.y||a.x-b.x);const cw=Math.max(...L.map(i=>i.w))+24;let x=0,y=0,rowH=0,k=0;L.forEach(i=>{if(k&&k%cols==0){x=0;y+=rowH+24;rowH=0}moveTo(i,minX+x,minY+y);x+=cw;rowH=Math.max(rowH,i.h);k++});fin()}
 function fin(){try{drawLines()}catch(e){}try{bsched()}catch(e){}save()}
 window.cardAlign=align;window.cardDist=dist;window.cardTidy=tidy;
 const bar=document.getElementById('selbar');
 if(bar){const mo=new MutationObserver(()=>{if(!bar.classList.contains('on')||bar.querySelector('.al'))return;const sp=document.createElement('div');sp.className='sep al';bar.insertBefore(sp,bar.children[1]);let ref=sp.nextSibling;[['\u21E4','Align left',()=>align('l')],['\u2194','Align centers left-right',()=>align('c')],['\u21E5','Align right',()=>align('r')],['\u21A5','Align tops',()=>align('t')],['\u2195','Align centers up-down',()=>align('m')],['\u21A7','Align bottoms',()=>align('b')],['\u22EF','Space evenly left-right',()=>dist('h')],['\u22EE','Space evenly up-down',()=>dist('v')],['Tidy','Arrange in a neat grid',()=>tidy()]].forEach(([t,ti,f])=>{const b=document.createElement('button');b.textContent=t;b.title=ti;b.classList.add('al');b.onclick=f;bar.insertBefore(b,ref)});const s2=document.createElement('div');s2.className='sep al';bar.insertBefore(s2,ref)});mo.observe(bar,{childList:true})}
 /* ---- 5: board templates ---- */
 const TPL={
  'Story outline':[['head','Story outline',40,30,520,60],['col','Act 1: Setup',40,120,300,420],['col','Act 2: Conflict',380,120,300,420],['col','Act 3: Resolution',720,120,300,420],['note','Premise: one sentence',40,570,330,150],['note','Theme',410,570,330,150]],
  'Character sheet':[['head','Character',40,30,420,60],['note','Name and age',40,110,300,120],['note','Looks',40,250,300,170],['note','Personality',380,110,320,150],['note','Goals and fears',380,280,320,140],['note','Backstory',40,440,660,180]],
  'House project':[['head','House project',40,30,420,60],['col','To do',40,110,300,460],['col','Doing',380,110,300,460],['col','Done',720,110,300,460],['note','Budget',40,600,300,150],['note','Measurements',380,600,300,150]],
  'Mood board':[['head','Mood board',40,30,420,60],['note','Colors',40,110,300,200],['note','Words and feeling',380,110,300,200],['note','Drop pictures here',40,340,640,300]],
  'Weekly plan':[['head','This week',40,30,420,60],['col','Mon',40,110,200,380],['col','Tue',260,110,200,380],['col','Wed',480,110,200,380],['col','Thu',700,110,200,380],['col','Fri',920,110,200,380],['note','Goals for the week',40,520,420,160]]};
 function fromTemplate(name){const spec=TPL[name];addTab('board');const b=B();b.name=name;spec.forEach(([t,text,x,y,w,h])=>{try{newItem(t,{text,x,y,w,h})}catch(e){}});try{tabs&&tabs()}catch(e){}save();show()}
 window.boardTemplates=()=>TPL;window.newFromTemplate=fromTemplate;
 /* ---- 6: board versions already exist (v139 Version history, automatic); the palette just opens it ---- */
 /* ---- 8: palette extras ---- */
 const TABS=[['Backup and storage','backup'],['Keyboard shortcuts','keys'],['Updates','updates'],['Claude connector','claude']];
 (window.__cmdExtra=window.__cmdExtra||[]).push(q=>{const out=[],add=(g,t,f,h,kb)=>out.push({g,t,f,h,kb});const b=B(),onBoard=b&&b.type=='board';
  Object.keys(TPL).forEach(n=>add('New board from template',n,()=>fromTemplate(n),'Starts with ready-made cards'));
  add('Board','Version history (restore an earlier version)...',()=>window.openBoardHistory&&openBoardHistory(),'Saved automatically');if(onBoard){
   [['Align left','l'],['Align right','r'],['Align tops','t'],['Align bottoms','b'],['Center left-right','c'],['Center up-down','m']].forEach(([t,m])=>add('Selected cards',t,()=>align(m)));add('Selected cards','Space evenly left-right',()=>dist('h'));add('Selected cards','Space evenly up-down',()=>dist('v'));add('Selected cards','Arrange in a neat grid',tidy)}
  if(b&&b.type=='world'){add('World','Undo',wundo,null,'Ctrl+Z');add('World','Redo',wredo,null,'Ctrl+Y');(b.ents||[]).forEach(e=>{if(q&&q.length>=2&&String(e.name||'').toLowerCase().includes(q.toLowerCase()))add('Found in your boards',e.name,()=>{try{wsel=e.id;wMap();wSide()}catch(x){}},'World entry')})}
  S.boards.forEach((bb,i)=>{if(bb.type=='world'&&q&&q.length>=2)(bb.ents||[]).forEach(e=>{if(bb!==b&&String(e.name||'').toLowerCase().includes(q.toLowerCase()))add('Found in your boards',e.name,()=>{S.cur=i;save();show();setTimeout(()=>{try{wsel=e.id;wMap();wSide()}catch(x){}},80)},bb.name)})});
  TABS.forEach(([t,k])=>add('App','Settings: '+t,()=>openSettings(k)));
  const pm=window.__paintLast;if(document.querySelector('.pfull')&&pm&&pm.d){const P=pm;
   [['Brush','brush'],['Eraser','eraser'],['Fill with color','fill'],['Color picker','pick'],['Text','text'],['Select a rectangle','select'],['Free-form select','lasso'],['Magic wand','wand'],['Line','line'],['Curve','curve'],['Polygon','poly'],['Magnifier','zoom'],['Move the canvas','hand']].forEach(([t,k])=>add('Sketch',t,()=>P.setTool(k)));
   add('Sketch','New layer',()=>P.layerOp('New layer',()=>{const l=__paintCore.mkLayer(P.d.W,P.d.H,'Layer '+(P.d.layers.length+1));P.d.layers.splice(P.d.act+1,0,l);P.d.act++}));add('Sketch','Select all',()=>P.allSel());add('Sketch','Invert selection',()=>P.invSel());add('Sketch','Crop to selection',()=>P.cropSel());add('Sketch','Flip picture left-right',()=>P.transformAll([-1,0,0,1],'Flip'));add('Sketch','Flip picture up-down',()=>P.transformAll([1,0,0,-1],'Flip'));add('Sketch','Rotate picture right',()=>P.transformAll([0,1,-1,0],'Rotate'));add('Sketch','Fit picture in window',()=>P.fitView());
   Object.keys(__paintCore.ADJ).forEach(k=>add('Sketch','Adjust: '+__paintCore.ADJ[k].n,()=>P.adjustFlow(k)))}
  return out});
 /* ---- 9 and tooltips: every icon-only button gets a tooltip ---- */
 function tip(el){if(el.title||el.dataset.noTip)return;let t=el.getAttribute('aria-label')||'';if(!t){const tx=(el.textContent||'').trim();if(tx&&tx.length>1&&tx.length<40)return;t=({'\u00D7':'Close','\u2715':'Close','x':'Close','+':'Add','\u2212':'Remove','-':'Remove','\u22EF':'More','\u2026':'More'})[tx]||''}if(!t){const id=(el.id||'').replace(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').trim();if(id&&id.length>2)t=id.charAt(0).toUpperCase()+id.slice(1)}if(t)el.title=t}
 let tq=0;const sweep=()=>{tq=0;document.querySelectorAll('button:not([title]),[role=button]:not([title])').forEach(tip)};
 new MutationObserver(()=>{if(!tq)tq=setTimeout(sweep,400)}).observe(document.body,{childList:true,subtree:true});setTimeout(sweep,1500);
})();
