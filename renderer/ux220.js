/* Lucid Studio v2.2.0: select by type, plan right-click menu, search filters, [[board links]], quick capture receiver */
(function(){
 const say=m=>{try{window.undoToast?undoToast(m):stat(m)}catch(e){}};
 const key=(k,o)=>document.body.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{})));
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ');
 const goBoard=i=>{if(i<0)return;S.cur=i;try{save()}catch(e){}show()};
 const TYPE_NAMES={note:'notes',todo:'to-do lists',head:'headings',doc:'documents',table:'tables',col:'columns',link:'link cards',img:'images',draw:'sketches',color:'color swatches',map:'maps',entry:'entries',shape:'shapes',bl:'blocks',audio:'audio cards',video:'video cards',file:'files',comment:'comments'};
 /* ---------- select by type ---------- */
 function pickCards(list){try{clearSel()}catch(e){msel.clear()}list.forEach(it=>{msel.add(it);const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el)el.classList.add('sel')});document.dispatchEvent(new Event('keyup'));say(list.length+(list.length==1?' card selected':' cards selected'))}
 window.selectCardsOfType=t=>{const b=B();if(b.type=='board')pickCards(b.items.filter(i=>i.t==t))};
 window.invertCardSelection=()=>{const b=B();if(b.type!='board')return;const cur=new Set([...msel]);pickCards(b.items.filter(i=>!cur.has(i)))};
 /* ---------- plan right-click menu ---------- */
 let planCtx=null;
 document.addEventListener('contextmenu',e=>{const b=B();planCtx=null;if(!b||b.type!='plan')return;const c=document.getElementById('c2');if(!c||e.target!==c)return;let w=null;try{w=wx(c,e)}catch(x){}planCtx={t:Date.now(),w}},true);
 const _sm=window.showMenu;
 window.showMenu=function(x,y,items,up){try{if(planCtx&&Date.now()-planCtx.t<80&&Array.isArray(items)){const extra=planItems(planCtx.w);planCtx=null;if(extra.length)items=extra.concat([{sep:1}],items)}}catch(e){console.error(e)}return _sm.call(this,x,y,items,up)};
 function planItems(w){const p=B(),out=[];if(!w)return out;const F=p.furn||[];let hit=-1;for(let i=F.length-1;i>=0;i--){try{if(inFurn(F[i],w)){hit=i;break}}catch(e){}}
  let wallHit=-1;if(hit<0&&p.walls){const tol=Math.max(.18,8/V.s);let bd=1e9;p.walls.forEach((q,i)=>{const d=segDist(q.a,q.b,w);if(d<=tol&&d<bd){bd=d;wallHit=i}})}
  const redo=()=>{try{save();draw();inspector()}catch(e){}};
  if(hit>=0){const f=F[hit];if(!(typeof isSel=='function'&&isSel('f',hit))){selS={k:'f',i:hit};selX=[]}try{draw();inspector()}catch(e){}
   const sf=()=>[selS].concat(selX).filter(o=>o&&o.k=='f').map(o=>(p.furn||[])[o.i]).filter(Boolean);
   out.push({h:(f.k||'Piece')+(selX.length?' + '+selX.length+' more':'')},
    {t:'Turn 90\u00B0 right',f:()=>{snap();sf().forEach(o=>o.r=(((o.r||0)+90)%360));redo()}},
    {t:'Turn 90\u00B0 left',f:()=>{snap();sf().forEach(o=>o.r=(((o.r||0)+270)%360));redo()}},
    {t:'Duplicate',f:()=>{snap();const add=sf().map(o=>Object.assign(JSON.parse(JSON.stringify(o)),{x:Math.round((o.x+.4)*100)/100,y:Math.round((o.y+.4)*100)/100}));const n0=p.furn.length;p.furn.push(...add);selS={k:'f',i:n0};selX=add.slice(1).map((_,k)=>({k:'f',i:n0+1+k}));redo()}},
    {t:'Select every '+(f.k||'piece')+' on this floor',f:()=>{const ix=[];(p.furn||[]).forEach((o,i)=>{if(o.k==f.k&&!o.h2)ix.push(i)});selS={k:'f',i:ix[0]};selX=ix.slice(1).map(i=>({k:'f',i}));redo()}},
    {t:'Delete',f:()=>{snap();const idx=new Set([selS].concat(selX).filter(o=>o&&o.k=='f').map(o=>o.i));[...idx].sort((x,y)=>y-x).forEach(i=>p.furn.splice(i,1));selS=null;selX=[];redo()}})}
  else if(wallHit>=0){const q=p.walls[wallHit];out.push({h:q.k=='d'?'Door':q.k=='n'?'Window':'Wall'},{t:'Delete',f:()=>{snap();p.walls.splice(wallHit,1);selS=null;selX=[];redo()}})}
  else{out.push({t:'Select all pieces',f:()=>{const ix=(p.furn||[]).map((o,i)=>i).filter(i=>!p.furn[i].h2);if(!ix.length)return;selS={k:'f',i:ix[0]};selX=ix.slice(1).map(i=>({k:'f',i}));redo()}},{t:'Undo',f:()=>key('z',{ctrlKey:true})})}
  return out}
 /* ---------- search with filters ---------- */
 const texts=it=>[it.text,it.title,it.name,it.caption,it.kind,strip(it.html),(it.tags||[]).join(' '),it.fields?Object.entries(it.fields).map(([k,v])=>k+' '+v).join(' '):'',(it.items||[]).map(x=>x.t).join(' '),(it.rows||[]).map(r=>r.join(' ')).join(' ')].filter(Boolean).join(' ');
 function run(q,f){q=q.trim().toLowerCase();const R=[];if(!q)return R;
  S.boards.forEach((b,bi)=>{if(f.board!=='all'&&String(bi)!==f.board)return;const nm=b.name||'Board';
   if((f.kind=='all'||f.kind=='boards')&&nm.toLowerCase().includes(q))R.push({bi,l:nm,s:'Board name',t:'board'});
   if(f.kind=='all'||f.kind=='cards')(b.items||[]).forEach(it=>{if(f.ctype&&f.ctype!=='all'&&it.t!==f.ctype)return;const t=texts(it),i=t.toLowerCase().indexOf(q);if(i>=0)R.push({bi,id:it.id,l:(it.name||it.title||it.text||it.t||'').toString().slice(0,60)||it.t,s:'...'+t.slice(Math.max(0,i-25),i+55).replace(/\s+/g,' ')+'...',t:it.t})});
   if(f.kind=='all'||f.kind=='plans')(b.lv||[b]).forEach(lv=>{(lv.labels||[]).forEach(l=>{if(String(l.t||'').toLowerCase().includes(q))R.push({bi,l:l.t,s:'Room label',t:'label'})});(lv.furn||[]).forEach(fu=>{if(String(fu.k||'').toLowerCase().includes(q))R.push({bi,l:fu.k,s:'Furniture',t:'furn'})})});
   if(f.kind=='all'||f.kind=='entries')(b.ents||[]).forEach(e=>{const t=Object.values(e).filter(v=>typeof v=='string').concat(Object.values(e.fields||{}),e.tags||[]).join(' '),i=t.toLowerCase().indexOf(q);if(i>=0)R.push({bi,eid:e.id,l:e.name||'Entry',s:'...'+t.slice(Math.max(0,i-25),i+55)+'...',t:'entry'})})});
  return R.slice(0,200)}
 function searchAll2(){const M=modal('Search everything','640px');const inp=document.createElement('input');inp.type='search';inp.placeholder='Search every board, card, entry, floor plan label...';inp.style.cssText='width:100%;font-size:16px;padding:10px;box-sizing:border-box';M.body.append(inp);
  const f={kind:'all',board:'all',ctype:'all'};const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 4px';M.body.append(bar);
  const chips=[['all','Everything'],['cards','Cards'],['entries','Entries'],['boards','Board names'],['plans','Plans']];const cb=[];
  chips.forEach(([k,t])=>{const b=document.createElement('button');b.textContent=t;b.dataset.k=k;b.style.cssText='min-height:0;padding:3px 10px;border-radius:99px';b.onclick=()=>{f.kind=k;paint();upd()};bar.append(b);cb.push(b)});
  const bs=document.createElement('select');bs.title='Only search one board';bs.innerHTML='<option value="all">All boards</option>'+S.boards.map((b,i)=>'<option value="'+i+'">'+esc(b.name||'Board')+'</option>').join('');bs.onchange=()=>{f.board=bs.value;upd()};bar.append(bs);
  const types=[...new Set(S.boards.flatMap(b=>(b.items||[]).map(i=>i.t)))].filter(Boolean);const ts=document.createElement('select');ts.title='Only one kind of card';ts.innerHTML='<option value="all">Any card type</option>'+types.map(t=>'<option value="'+t+'">'+esc(TYPE_NAMES[t]||t)+'</option>').join('');ts.onchange=()=>{f.ctype=ts.value;upd()};bar.append(ts);
  const cnt=document.createElement('div');cnt.style.cssText='font-size:12px;opacity:.65;margin-bottom:4px';M.body.append(cnt);
  const out=document.createElement('div');out.style.cssText='max-height:52vh;overflow:auto';M.body.append(out);
  const paint=()=>cb.forEach(b=>{const on=b.dataset.k==f.kind;b.style.background=on?'var(--acc,#1f4fd8)':'transparent';b.style.color=on?'#fff':'inherit'});
  const go=r=>{M.close();S.cur=r.bi;save();show();setTimeout(()=>{if(r.eid){try{wsel=r.eid;wMap();wSide()}catch(e){}}else{const s=document.getElementById('srch');if(s&&r.id){s.value=inp.value;s.oninput&&s.oninput();s.dispatchEvent(new Event('input'))}}},80)};
  const upd=()=>{out.innerHTML='';const R=run(inp.value,f);cnt.textContent=inp.value.trim()?(R.length?R.length+(R.length>=200?'+':'')+' found':''):'';ts.style.display=(f.kind=='all'||f.kind=='cards')?'':'none';if(!inp.value.trim())return;if(!R.length){out.textContent='Nothing found.';return}
   R.forEach(r=>{const d=document.createElement('div');d.style.cssText='padding:8px;border-radius:8px;cursor:pointer';d.onmouseenter=()=>d.style.background='var(--acs,#e8f1fb)';d.onmouseleave=()=>d.style.background='';d.innerHTML='<b>'+esc(r.l)+'</b> <span style="color:var(--mut);font-size:12px">in '+esc(S.boards[r.bi].name||'Board')+(r.t?' ('+esc(TYPE_NAMES[r.t]?TYPE_NAMES[r.t].replace(/s$/,''):r.t)+')':'')+'</span><div style="font-size:12px;color:var(--mut)">'+esc(r.s)+'</div>';d.onclick=()=>go(r);out.append(d)})};
  inp.oninput=upd;paint();inp.focus();setTimeout(()=>inp.focus(),50)}
 window.searchAll=searchAll2;
 /* ---------- [[board links]] ---------- */
 const targets=()=>{const L=[];S.boards.forEach((b,i)=>{L.push({n:b.name||'Board',bi:i,kind:b.type=='world'?'World':b.type=='plan'?'2D Build':b.type=='build'?'3D Build':'Board'});(b.ents||[]).forEach(e=>L.push({n:e.name||'Entry',bi:i,eid:e.id,kind:'Entry in '+(b.name||'World')}))});return L};
 const LINKRE=/\[\[([^\]\n]{1,60})\]\]/g;
 function openLink(name){const n=name.trim().toLowerCase();const t=targets().find(x=>x.n.toLowerCase()==n);if(!t){say('No board or entry named "'+name+'"');return false}goBoard(t.bi);if(t.eid)setTimeout(()=>{try{wsel=t.eid;wMap();wSide()}catch(e){}},80);return true}
 window.openBoardLink=openLink;
 let pick=null;
 const closePick=()=>{if(pick){pick.el.remove();pick=null}};
 function showPick(host,q,coords){const L=targets().filter(t=>!q||t.n.toLowerCase().includes(q.toLowerCase())).slice(0,8);if(!L.length){closePick();return}
  if(!pick){const el=document.createElement('div');el.id='lkpick';el.style.cssText='position:fixed;z-index:2000100;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:4px;min-width:220px;max-width:340px';document.body.append(el);pick={el,act:0}}
  pick.host=host;pick.L=L;pick.q=q;pick.act=Math.min(pick.act,L.length-1);const el=pick.el;el.style.left=Math.min(coords.x,innerWidth-350)+'px';el.style.top=Math.min(coords.y+6,innerHeight-L.length*34-20)+'px';el.innerHTML='';
  L.forEach((t,i)=>{const r=document.createElement('div');r.style.cssText='padding:6px 9px;border-radius:7px;cursor:pointer;display:flex;gap:10px;justify-content:space-between'+(i==pick.act?';background:var(--acs,rgba(31,79,216,.14))':'');r.innerHTML='<span>'+esc(t.n)+'</span><i style="font-style:normal;opacity:.55;font-size:11.5px">'+esc(t.kind)+'</i>';r.onmousedown=ev=>{ev.preventDefault();choose(i)};el.append(r)})}
 function choose(i){if(!pick)return;const t=pick.L[i],h=pick.host;closePick();insertLink(h,t.n)}
 function insertLink(h,name){const tok='[[' + name + ']]';
  if(h.tagName=='TEXTAREA'){const p=h.selectionStart,v=h.value,before=v.slice(0,p),m=/\[\[([^\]\n]{0,40})$/.exec(before);if(!m)return;h.value=before.slice(0,m.index)+tok+v.slice(p);const np=m.index+tok.length;h.setSelectionRange(np,np);h.dispatchEvent(new Event('input',{bubbles:true}));return}
  const sel=getSelection();if(!sel.rangeCount)return;const r=sel.getRangeAt(0),n=r.startContainer;if(n.nodeType!=3)return;const before=n.textContent.slice(0,r.startOffset),m=/\[\[([^\]\n]{0,40})$/.exec(before);if(!m)return;n.textContent=before.slice(0,m.index)+tok+n.textContent.slice(r.startOffset);const rg=document.createRange(),np=m.index+tok.length;rg.setStart(n,Math.min(np,n.textContent.length));rg.collapse(true);sel.removeAllRanges();sel.addRange(rg);h.dispatchEvent(new Event('input',{bubbles:true}))}
 document.addEventListener('input',e=>{const h=e.target;if(!h||!(h.isContentEditable||h.tagName=='TEXTAREA')||!h.closest||!h.closest('.it,.mback,#view'))return;
  let before='',coords={x:100,y:100};if(h.tagName=='TEXTAREA'){before=h.value.slice(0,h.selectionStart);const r=h.getBoundingClientRect();coords={x:r.left+20,y:r.top+30}}
  else{const sel=getSelection();if(!sel.rangeCount)return;const r=sel.getRangeAt(0);if(r.startContainer.nodeType!=3){closePick();return}before=r.startContainer.textContent.slice(0,r.startOffset);const rr=r.getBoundingClientRect();coords={x:rr.left||h.getBoundingClientRect().left,y:rr.bottom||h.getBoundingClientRect().top+20}}
  const m=/\[\[([^\]\n]{0,40})$/.exec(before);if(!m){closePick();return}showPick(h,m[1],coords)},true);
 document.addEventListener('keydown',e=>{if(!pick)return;if(e.key=='Escape'){e.preventDefault();e.stopPropagation();closePick();return}
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();e.stopPropagation();pick.act=(pick.act+(e.key=='ArrowDown'?1:-1)+pick.L.length)%pick.L.length;showPick(pick.host,pick.q,{x:parseFloat(pick.el.style.left),y:parseFloat(pick.el.style.top)-6});return}
  if(e.key=='Enter'||e.key=='Tab'){e.preventDefault();e.stopPropagation();choose(pick.act)}},true);
 document.addEventListener('pointerdown',e=>{if(pick&&!pick.el.contains(e.target))closePick()},true);
 document.addEventListener('click',e=>{if(!(e.ctrlKey||e.metaKey))return;const h=e.target;let tok=null;
  if(h.tagName=='TEXTAREA'){const p=h.selectionStart,v=h.value;let m;LINKRE.lastIndex=0;while((m=LINKRE.exec(v))){if(p>=m.index&&p<=m.index+m[0].length){tok=m[1];break}}}
  else{let rg=null;try{rg=document.caretRangeFromPoint(e.clientX,e.clientY)}catch(x){}if(rg&&rg.startContainer.nodeType==3){const v=rg.startContainer.textContent,p=rg.startOffset;let m;LINKRE.lastIndex=0;while((m=LINKRE.exec(v))){if(p>=m.index&&p<=m.index+m[0].length){tok=m[1];break}}}}
  if(tok){e.preventDefault();e.stopPropagation();openLink(tok)}},true);
 function backlinks(){const b=B();if(!b)return[];const name=(b.name||'').toLowerCase(),out=[];if(!name)return out;S.boards.forEach((bb,bi)=>{if(bb===b)return;(bb.items||[]).forEach(it=>{const t=JSON.stringify(it,(k,v)=>k=='src'?undefined:v).toLowerCase();if(t.includes('[['+name+']]'))out.push({bb,bi,it})});(bb.ents||[]).forEach(en=>{if(JSON.stringify(en).toLowerCase().includes('[['+name+']]'))out.push({bb,bi,en})})});return out}
 /* ---------- quick capture receiver ---------- */
 function capture(d){try{const name=String((d&&d.board)||'Inbox').trim()||'Inbox',text=String((d&&d.text)||'').trim();if(!text)return;const prev=S.cur;let i=S.boards.findIndex(b=>b.type=='board'&&String(b.name).toLowerCase()==name.toLowerCase());if(i<0){S.boards.push({id:uid(),name,type:'board',items:[],lines:[]});i=S.boards.length-1}
  S.cur=i;show();const b=B();const y=b.items.reduce((m,it)=>Math.max(m,(it.y||0)+(it.h||0)),0)+30;newItem('note',{text,x:60,y:Math.max(60,y),w:300,h:160});S.cur=prev>=S.boards.length?0:prev;try{if(typeof tabs=='function')tabs()}catch(e){}save();show();say('Saved a note to '+name)}catch(e){console.error(e)}}
 window.quickCapture=capture;
 try{if(window.api&&api.onQuickCapture)api.onQuickCapture(capture)}catch(e){}
 /* ---------- palette ---------- */
 (window.__cmdExtra=window.__cmdExtra||[]).push(q=>{const out=[],add=(g,t,f,h,kb)=>out.push({g,t,f,h,kb});const b=B();
  if(b&&b.type=='board'){const types=[...new Set(b.items.map(i=>i.t))].filter(Boolean);types.forEach(t=>add('Select',"Select all "+(TYPE_NAMES[t]||t),()=>selectCardsOfType(t)));if(b.items.length)add('Select','Invert the selection',()=>invertCardSelection())}
  add('Capture','Quick note to Inbox...',async()=>{const v=await askText('Quick note (saved to the Inbox board)','');if(v)capture({text:v,board:'Inbox'})},null,'Ctrl+Alt+N anywhere');
  add('Links','How to link boards',()=>say('Type [[ in a note to pick a board or entry. Ctrl+click a [[link]] to open it.'));
  backlinks().forEach(x=>add('Links to this board',(x.bb.name||'Board')+': '+String((x.it&&(x.it.text||x.it.name||x.it.title))||(x.en&&x.en.name)||'item').replace(/<[^>]*>/g,' ').slice(0,50),()=>{goBoard(x.bi);setTimeout(()=>{try{if(x.it){msel.clear();msel.add(x.it);const el=document.querySelector('.it[data-id="'+x.it.id+'"]');if(el){el.classList.add('sel');el.scrollIntoView({block:'center',inline:'center'})}}else if(x.en){wsel=x.en.id;wMap();wSide()}}catch(e){}},80)}));
  targets().forEach(t=>{if(q&&q.length>=1&&t.n.toLowerCase().includes(q.toLowerCase())&&!t.eid&&S.boards[t.bi]===B())return});
  return out});
})();
