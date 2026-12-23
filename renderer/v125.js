/* Lucid Studio v1.25.0
   - 2D planner: Move / Scale / Rotate tools, World or Local steps, step boxes
   - Rooms panel: name, resize, move, recolor, add and delete rooms (also the ones a Space Planner file brings in)
   - Export buttons for boards and worlds, and Settings > Backup > Export everything / Import everything */
(function(){
 const $=s=>document.querySelector(s),r2=v=>Math.round(v*100)/100;
 window.P2=window.P2||{world:true,inc:0,rinc:15};
 try{const o=JSON.parse(localStorage.getItem('lucid-p2')||'null');if(o)Object.assign(P2,o)}catch(e){}
 const keepP2=()=>{try{localStorage.setItem('lucid-p2',JSON.stringify(P2))}catch(e){}};
 const css=document.createElement('style');css.textContent=`
 .p2inc{display:inline-flex;align-items:center;gap:6px;margin-left:4px}
 .p2inc .pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px 0 8px;border:1px solid var(--line);border-radius:999px;background:var(--card);font-size:12px;color:var(--mut);white-space:nowrap;cursor:text;transition:border-color .12s,box-shadow .12s}
 .p2inc .pill:hover{border-color:var(--mut)}.p2inc .pill:focus-within{border-color:var(--acc,#2a6fdb);box-shadow:0 0 0 3px rgba(42,111,219,.18)}
 .p2inc .pill svg{width:15px;height:15px;opacity:.8}.p2inc .pill input{width:44px;border:0!important;background:transparent!important;box-shadow:none!important;outline:0;padding:0;text-align:right;font:600 13px/1 inherit;color:var(--ink);-moz-appearance:textfield}
 .p2inc .pill input::-webkit-outer-spin-button,.p2inc .pill input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}.p2inc .pill em{font-style:normal}
 #rooms{position:fixed;z-index:60;width:420px;max-height:70vh;display:flex;flex-direction:column;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);overflow:hidden}
 #rooms>.rmrh,#rooms>.rmro{flex:none}#rooms>.rmrl{flex:1 1 auto;min-height:0}#rooms .rmrh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}#rooms .rmrh b{flex:1;font-size:14px}
 #rooms .rmro{padding:8px 12px;border-bottom:1px solid var(--line);font-size:12px;color:var(--mut);display:flex;gap:8px;align-items:center}
 #rooms .rmrl{overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:8px}
 #rooms .rmrc{border:1px solid var(--line);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:var(--paper)}
 #rooms .rmrc:hover{border-color:var(--acc,#2a6fdb)}#rooms .rmr1,#rooms .rmr2{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 #rooms input[type=text]{flex:1;min-width:120px;padding:5px 8px}#rooms input[type=number]{width:62px;padding:4px 6px;text-align:right}
 #rooms .rmr2 span{font-size:12px;color:var(--mut)}#rooms .rmr2 .rmar{margin-left:auto;font-weight:600;color:var(--ink)}
 #rooms input[type=color]{width:28px;height:28px;padding:0;border:1px solid var(--line);border-radius:8px;background:none;cursor:pointer}
 #rooms .rmem{padding:18px 12px;text-align:center;color:var(--mut);font-size:13px}`;
 document.head.append(css);

 /* ---------------- Move / Scale / Rotate in the 2D planner ---------------- */
 const _sd=window.selDrag;
 window.selDrag=function(w,ev){
  if(!drag||!drag.orig)return;const m=drag.mode||'sel';
  if(m=='sel'){return _sd(w,ev)}
  const items=drag.orig;
  if(!drag.snapC){ /* record the sizes at the start and the middle of the selection */
   drag.snapC=1;const P=[];
   drag.o2=items.map(c=>{const o=c.o;if(o.k=='f'){const f=B().furn[o.i];return{w:f.w,d:f.d,r:f.r||0}}if(o.k=='l'){const l=B().labels[o.i];return{s:l.s||14}}return{}});
   items.forEach(c=>{if(c.o.k=='p')c.pp.forEach(a=>P.push(a));else if(c.o.k=='w'){P.push(c.a,c.b)}else P.push([c.x,c.y])});
   const xs=P.map(a=>a[0]),ys=P.map(a=>a[1]);drag.ctr=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2]}
  const C=drag.ctr,sh=ev&&ev.shiftKey;
  const setPt=(c,f)=>{const o=c.o;
   if(o.k=='p'){const q=B().polys[o.i];if(q)q.p=c.pp.map(a=>f(a).map(r2))}
   else if(o.k=='w'){const q=B().walls[o.i];if(q){q.a=f(c.a).map(r2);q.b=f(c.b).map(r2)}}
   else{const L=o.k=='f'?B().furn:B().labels,v=L[o.i];if(v){const n=f([c.x,c.y]);v.x=r2(n[0]);v.y=r2(n[1])}}};
  if(m=='move'){
   let dx=w[0]-drag.start[0],dy=w[1]-drag.start[1];const inc=P2.inc>0?P2.inc:(sh?.25:0);
   if(inc>0){const c0=items[0],ref=c0.o.k=='p'?c0.pp[0]:c0.o.k=='w'?c0.a:[c0.x,c0.y];
    if(P2.world!==false){dx=Math.round((ref[0]+dx)/inc)*inc-ref[0];dy=Math.round((ref[1]+dy)/inc)*inc-ref[1]}else{dx=Math.round(dx/inc)*inc;dy=Math.round(dy/inc)*inc}}
   items.forEach(c=>setPt(c,a=>[a[0]+dx,a[1]+dy]));try{stat('Move '+U.fmt(dx)+', '+U.fmt(dy))}catch(e){}draw();return}
  if(m=='rotate'){
   const a0=Math.atan2(drag.start[1]-C[1],drag.start[0]-C[0]),a1=Math.atan2(w[1]-C[1],w[0]-C[0]);let d=(a1-a0)*180/Math.PI;
   const inc=P2.rinc>0?P2.rinc:(sh?15:0);if(inc>0)d=Math.round(d/inc)*inc;
   const th=d*Math.PI/180,cs=Math.cos(th),sn=Math.sin(th);
   items.forEach((c,i)=>{setPt(c,a=>[C[0]+(a[0]-C[0])*cs-(a[1]-C[1])*sn,C[1]+(a[0]-C[0])*sn+(a[1]-C[1])*cs]);
    if(c.o.k=='f'){const f=B().furn[c.o.i];if(f)f.r=((Math.round(drag.o2[i].r+d)%360)+360)%360}});
   try{stat('Rotate '+Math.round(d)+'\u00B0')}catch(e){}draw();return}
  if(m=='scale'){
   const d0=Math.hypot(drag.start[0]-C[0],drag.start[1]-C[1])||1,d1=Math.hypot(w[0]-C[0],w[1]-C[1]);let k=Math.max(.1,d1/d0);
   if(sh||P2.inc>0){const s=sh?.05:Math.max(.01,P2.inc/10);k=Math.max(.1,Math.round(k/s)*s)}
   items.forEach((c,i)=>{setPt(c,a=>[C[0]+(a[0]-C[0])*k,C[1]+(a[1]-C[1])*k]);
    if(c.o.k=='f'){const f=B().furn[c.o.i];if(f){f.w=r2(Math.max(.1,drag.o2[i].w*k));f.d=r2(Math.max(.1,drag.o2[i].d*k));if(f.parts){/* saved pieces scale their parts too */}}}});
   try{stat('Scale '+Math.round(k*100)+'%')}catch(e){}draw();return}
  return _sd(w,ev)};

 /* step boxes + Rooms button in the 2D toolbar */
 const _tools=window.tools;
 window.tools=function(){_tools.apply(this,arguments);try{
  if(B().type=='plan')planBar();else if(B().type=='board'||B().type=='world')exportBtn()}catch(e){console.error(e)}};
 function planBar(){const t=$('#tools');if(!t)return;
  const wb=[...t.querySelectorAll('button')].find(b=>/\b(World|Local)\b/.test(b.textContent));
  if(wb&&!t.querySelector('.p2inc')){const g=document.createElement('span');g.className='p2inc';
   g.innerHTML='<span class="pw"><label class="pill" title="How far Move steps, in '+(U.imp()?'feet':'metres')+' (0 = free)">'+LI('move')+'<input data-k="inc" type="number" min="0" step="0.05"><em>'+U.lu()+'</em></label><span class="lb">Move step</span></span><span class="pw"><label class="pill" title="How far Rotate steps, in degrees (0 = free)">'+LI('rotate')+'<input data-k="rinc" type="number" min="0" step="1"><em>\u00B0</em></label><span class="lb">Rotate step</span></span>';
   g.querySelectorAll('input').forEach(i=>{const L=i.dataset.k=='inc';i.value=L?U.n(P2.inc||0,3):(P2[i.dataset.k]||0);i.onchange=()=>{P2[i.dataset.k]=Math.max(0,L?U.m(+i.value||0):(+i.value||0));keepP2()};i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')i.blur()}});
   wb.after(g);
   const sp=document.createElement('span');sp.className='rsep';g.after(sp)}
  if(!t.querySelector('[data-rooms]')){const fl=[...t.querySelectorAll('button')].find(b=>/Floors/.test(b.textContent));
   const b=document.createElement('button');b.className='rbn'+(document.getElementById('rooms')?' on':'');b.dataset.rooms=1;b.innerHTML=LI('house')+'<span class="lb">Rooms</span>';b.title='Rooms: name, resize, move, recolor, add and delete';
   b.onclick=()=>toggleRooms(b);if(fl)fl.after(b);else t.append(b)}}
 function exportBtn(){const t=$('#tools');if(!t||t.querySelector('[data-bexp]'))return;
  const b=document.createElement('button');b.className='rbn';b.dataset.bexp=1;b.innerHTML=LI('export')+'<span class="lb">Export</span>';b.title='Export this board';
  b.onclick=()=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,boardExportItems())};
  const hint=t.querySelector('.hint');if(hint)hint.before(b);else t.append(b)}

 /* ---------------- board and world exports ---------------- */
 const dl=(name,type,data)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 const fname=b=>(b.name||'board').replace(/[^\w\- ]+/g,'-').trim()||'board';
 const plain=h=>{const t=document.createElement('template');t.innerHTML=String(h||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h\d)>/gi,'\n');return t.content.textContent.replace(/\n{3,}/g,'\n\n').trim()};
 function cardMd(it){const L=[];const add=s=>{s=plain(s);if(s)L.push(s)};
  ['title','name','text','t','caption','url','src_url','link'].forEach(k=>{if(typeof it[k]=='string'&&it[k].length<4000&&!/^data:/.test(it[k]))add(it[k])});
  if(Array.isArray(it.items))it.items.forEach(r=>{if(r&&typeof r.t=='string')L.push((it.t=='todo'?(r.d?'- [x] ':'- [ ] '):'- ')+plain(r.t));else if(typeof r=='string')L.push('- '+plain(r))});
  if(Array.isArray(it.rows))it.rows.forEach(r=>{if(Array.isArray(r))L.push('| '+r.map(plain).join(' | ')+' |')});
  if(it.bio)add(it.bio);if(it.tags&&it.tags.length)L.push('Tags: '+it.tags.join(', '));
  if(it.fields)Object.keys(it.fields).forEach(k=>{if(it.fields[k])L.push(k+': '+plain(it.fields[k]))});
  return L.join('\n')}
 function boardMd(b){let o='# '+(b.name||'Board')+'\n\n';
  if(b.type=='world'){(b.ents||[]).forEach(e=>{o+='## '+(e.name||'Entry')+' ('+(e.type||'entry')+')\n'+cardMd(e)+'\n\n'})}
  else if(b.type=='plan'){(b.lv||[{n:'Floor 1',walls:b.walls,furn:b.furn,labels:b.labels,polys:b.polys}]).forEach(l=>{o+='## '+(l.n||'Floor')+'\n- Walls: '+(l.walls||[]).length+'\n- Furniture: '+(l.furn||[]).map(f=>f.k).join(', ')+'\n- Labels: '+(l.labels||[]).map(x=>x.t).join(', ')+'\n\n'})}
  else{const items=[...(b.items||[])].sort((p,q)=>(p.y-q.y)||(p.x-q.x));items.forEach(it=>{const t=cardMd(it);if(t)o+='### '+(it.t||'card')+'\n'+t+'\n\n'});
   (b.lines||[]).forEach(l=>{if(l.label)o+='- connection: '+l.label+'\n'})}
  return o}
 window.boardMarkdown=boardMd;
 function boardExportItems(){const b=B(),run=a=>a.flatMap(f=>{try{return f()}catch(e){return[]}}),H=window.plusHooks||{exp:[]};
  const it=[];
  if(b.type=='board'){it.push({h:'Pictures and pages'},{t:'Web page (.html)',f:exportBoard},{t:'PNG image',f:()=>exportImage('png')},{t:'PDF',f:()=>exportImage('pdf')},...run(H.exp||[]),{sep:1})}
  it.push({h:'Text and data'},{t:'Text outline (.md)',f:()=>dl(fname(b)+'.md','text/markdown',boardMd(b))},{t:'Lucid board file (.json)',f:()=>dl(fname(b)+'.lucid-board.json','application/json',JSON.stringify({lucid:1,board:b},null,1))});
  return it}
 window.importBoardFile=()=>{const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());const nb=j.board;if(!nb||!nb.type)throw 0;nb.id=uid();nb.name=(nb.name||'Board')+' (imported)';S.boards.push(nb);S.cur=S.boards.length-1;save();show()}catch(e){alert('That is not a Lucid board file.')}};f.click()};

 /* ---------------- Rooms ---------------- */
 const bbox=p=>{const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
 const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
 const cent=p=>{const b=bbox(p);return[(b[0]+b[2])/2,(b[1]+b[3])/2]};
 const inPoly2=(pt,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){if((q[i][1]>pt[1])!=(q[j][1]>pt[1])&&pt[0]<(q[j][0]-q[i][0])*(pt[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c}return c};
 const rooms=()=>(B().polys||[]).map((q,i)=>({q,i})).filter(o=>o.q.k=='r'&&o.q.p&&o.q.p.length>=3);
 const AREA_ONLY=/^[\d.,]+\s*(m\u00B2|ft\u00B2)$/i;
 function carry(bb,map,skip){const inb=a=>a[0]>=bb[0]-.35&&a[0]<=bb[2]+.35&&a[1]>=bb[1]-.35&&a[1]<=bb[3]+.35,p=B();
  (p.walls||[]).forEach(w=>{if(inb(w.a)&&inb(w.b)){w.a=map(w.a);w.b=map(w.b)}});
  (p.polys||[]).forEach(q=>{if(q===skip||q.k=='r'||!q.p||!q.p.length)return;if(q.p.every(inb))q.p=q.p.map(map)});
  (p.furn||[]).forEach(f=>{if(inb([f.x,f.y])){const n=map([f.x,f.y]);f.x=n[0];f.y=n[1]}});
  (p.labels||[]).forEach(l=>{if(inb([l.x,l.y])){const n=map([l.x,l.y]);l.x=n[0];l.y=n[1]}})}
 let withStuff=true,flash=-1;
 function setRoomBox(o,X,Y,W,D){const q=o.q,bb=bbox(q.p),w0=bb[2]-bb[0]||1,d0=bb[3]-bb[1]||1;try{snap()}catch(e){}
  const sx=W/w0,sy=D/d0,map=a=>[r2(X+(a[0]-bb[0])*sx),r2(Y+(a[1]-bb[1])*sy)];
  if(withStuff)carry(bb,map,q);q.p=q.p.map(map);finish()}
 function finish(){try{lvSync()}catch(e){}try{save()}catch(e){}try{draw()}catch(e){}renderRooms()}
 function nameRoom(o,n){const q=o.q;try{snap()}catch(e){}q.n=n;
  if(n){const L=B().labels||[];for(let i=L.length-1;i>=0;i--)if(inPoly2([L[i].x,L[i].y],q.p)&&AREA_ONLY.test(String(L[i].t).trim()))L.splice(i,1)}
  try{lvSync();save();draw()}catch(e){}}
 function addRoom(){const c=$('#c2');if(!c)return;const rc=c.getBoundingClientRect(),w=wx(c,{clientX:rc.left+rc.width/2,clientY:rc.top+rc.height/2}),W=4,D=3,x=Math.round((w[0]-W/2)*4)/4,y=Math.round((w[1]-D/2)*4)/4;
  try{snap()}catch(e){}const p=B();(p.polys=p.polys||[]).push({k:'r',n:'New room',p:[[x,y],[x+W,y],[x+W,y+D],[x,y+D]]});
  if(withStuff){(p.walls=p.walls||[]);[[[x,y],[x+W,y]],[[x+W,y],[x+W,y+D]],[[x+W,y+D],[x,y+D]],[[x,y+D],[x,y]]].forEach(([a,b])=>p.walls.push({id:uid(),a,b,k:'w'}))}
  finish()}
 function delRoom(o,all){try{snap()}catch(e){}const p=B(),q=o.q,bb=bbox(q.p);
  if(all){const inb=a=>a[0]>=bb[0]-.2&&a[0]<=bb[2]+.2&&a[1]>=bb[1]-.2&&a[1]<=bb[3]+.2;
   p.walls=(p.walls||[]).filter(w=>!(inb(w.a)&&inb(w.b)));p.furn=(p.furn||[]).filter(f=>!inPoly2([f.x,f.y],q.p));
   p.polys=(p.polys||[]).filter(z=>z===q||z.k=='r'||!z.p||!z.p.every(inb))}
  p.labels=(p.labels||[]).filter(l=>!(inPoly2([l.x,l.y],q.p)&&(all||AREA_ONLY.test(String(l.t).trim()))));
  p.polys=p.polys.filter(z=>z!==q);finish()}
 function toggleRooms(btn){const old=document.getElementById('rooms');if(old){old.remove();flash=-1;try{draw()}catch(e){}tools();return}
  const d=document.createElement('div');d.id='rooms';document.body.append(d);const r=btn.getBoundingClientRect();d.style.top=(r.bottom+6)+'px';d.style.left=Math.max(8,Math.min(innerWidth-430,r.left-40))+'px';renderRooms();tools()}
 function renderRooms(){const d=document.getElementById('rooms');if(!d)return;
  if(B().type!='plan'){d.remove();return}
  const R=rooms(),fl=(B().lv&&B().lv[B().cl||0]&&B().lv[B().cl||0].n)||'this floor';
  d.innerHTML='<div class="rmrh"><b>Rooms on '+fl.replace(/[<&]/g,'')+'</b><button data-a="add">+ Add room</button><button data-a="x" title="Close">\u2715</button></div>'+
   '<div class="rmro"><label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" '+(withStuff?'checked':'')+' data-a="stuff"> Walls, doors, windows and furniture follow the room</label></div><div class="rmrl"></div>';
  const L=d.querySelector('.rmrl');
  if(!R.length)L.innerHTML='<div class="rmem">No rooms on this floor yet.<br>Press <b>+ Add room</b>, or import a Space Planner file.</div>';
  R.forEach((o,n)=>{const q=o.q,bb=bbox(q.p),W=U.n(bb[2]-bb[0]),D=U.n(bb[3]-bb[1]),c=document.createElement('div');c.className='rmrc';
   c.innerHTML='<div class="rmr1"><input type="text" placeholder="Room '+(n+1)+'" value="'+String(q.n||'').replace(/"/g,'&quot;')+'"><input type="color" title="Floor color" value="'+(q.c||'#cfd8e3')+'"><button data-a="menu" title="More">\u22EF</button></div>'+
    '<div class="rmr2"><span>Width</span><input type="number" step="0.05" min="0.3" data-f="w" value="'+W+'"><span>Depth</span><input type="number" step="0.05" min="0.3" data-f="d" value="'+D+'"><span>'+U.lu()+'</span><span class="rmar">'+U.afmt(area(q.p))+'</span></div>'+
    '<div class="rmr2"><span>Left</span><input type="number" step="0.05" data-f="x" value="'+U.n(bb[0])+'"><span>Top</span><input type="number" step="0.05" data-f="y" value="'+U.n(bb[1])+'"><span>'+U.lu()+'</span></div>';
   const nm=c.querySelector('input[type=text]');nm.onchange=()=>{nameRoom(o,nm.value.trim());renderRooms()};nm.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')nm.blur()};
   const co=c.querySelector('input[type=color]');co.oninput=()=>{q.c=co.value;try{draw()}catch(e){}};co.onchange=()=>{try{save()}catch(e){}};
   const num={};c.querySelectorAll('input[data-f]').forEach(i=>{num[i.dataset.f]=i;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')i.blur()};i.onchange=()=>setRoomBox(o,U.m(+num.x.value),U.m(+num.y.value),Math.max(.3,U.m(+num.w.value)||U.m(W)),Math.max(.3,U.m(+num.d.value)||U.m(D)))});
   c.querySelector('[data-a=menu]').onclick=ev=>{const b=ev.currentTarget.getBoundingClientRect();showMenu(b.left,b.bottom+2,[{t:'Show on the plan',f:()=>{flash=o.i;try{draw()}catch(e){}setTimeout(()=>{flash=-1;try{draw()}catch(e){}},1600)}},{t:'Duplicate',f:()=>{try{snap()}catch(e){}const k=JSON.parse(JSON.stringify(q));k.p=k.p.map(a=>[r2(a[0]+.5),r2(a[1]+.5)]);k.n=(q.n||'Room')+' copy';B().polys.push(k);finish()}},{t:'Reset floor color',f:()=>{delete q.c;finish()}},{sep:1},{t:'Delete room only',f:()=>delRoom(o,false)},{t:'Delete room and everything inside',f:()=>delRoom(o,true)}])};
   c.onmouseenter=()=>{flash=o.i;try{draw()}catch(e){}};c.onmouseleave=()=>{flash=-1;try{draw()}catch(e){}};
   L.append(c)});
  d.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(a=='x'){toggleRooms()}else if(a=='add')addRoom()};
  const st=d.querySelector('[data-a=stuff]');st.onchange=()=>{withStuff=st.checked}}
 /* names, areas and the highlight are drawn on top of the plan */
 const _bd=window.bandDraw;
 window.bandDraw=function(g,T){_bd(g,T);try{const b=B();if(b.type!='plan')return;const tc=TC();g.save();g.textAlign='center';
  (b.polys||[]).forEach((q,i)=>{if(q.k!='r'||!q.p||q.p.length<3)return;
   if(q.n){const c=T(cent(q.p)),fs=15;g.font='600 '+fs+'px Inter,Segoe UI,system-ui,sans-serif';g.fillStyle=tc.ink;g.fillText(q.n,c[0],c[1]-2);g.font='400 12px Inter,Segoe UI,system-ui,sans-serif';g.fillStyle=tc.mut;g.fillText(U.afmt(area(q.p)),c[0],c[1]+15)}
   if(flash==i){g.strokeStyle=tc.acc;g.lineWidth=3;g.setLineDash([8,5]);g.beginPath();q.p.forEach((a,j)=>{const t=T(a);j?g.lineTo(t[0],t[1]):g.moveTo(t[0],t[1])});g.closePath();g.stroke();g.setLineDash([])}});
  g.restore()}catch(e){}};

 /* ---------------- export everything ---------------- */
 const ver=()=>{try{return (window.LUCID_LOG||[])[0][0]}catch(e){return''}};
 async function gather(secrets){
  try{flushSave()}catch(e){}
  const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls[k]=localStorage.getItem(k)}
  if(!secrets)delete ls['lucid-google'];
  let cfg=null;try{if(window.api&&api.cfgExport)cfg=await api.cfgExport(!!secrets)}catch(e){}
  const readable={};(S.boards||[]).forEach(b=>{try{readable[(b.name||'board')+' ['+b.type+']']=boardMd(b)}catch(e){}});
  return{app:'Lucid Studio',version:ver(),exported:new Date().toISOString(),includesSignIns:!!secrets,
   about:'Everything from Lucid Studio: every board, floor plan, world and 3D build, your saved furniture, color profiles, layout, shortcut changes, the saved GitHub repository and the backup drive setting. Use Settings > Backup > Import everything to put it back.',
   studio:S,localStorage:ls,config:cfg,readable}}
 window.exportEverything=async function(){
  const M=modal('Export everything','460px');
  M.body.innerHTML='<div class="sec"><b>What goes in</b><div style="margin:6px 0 10px;line-height:1.5">Every board, floor plan, world and 3D build, your saved furniture, color profiles, layout, changed shortcuts, the saved GitHub repository and the backup drive setting, plus a plain text copy of each board.</div>'+
   '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="xsec" checked style="margin-top:3px"><span>Include saved sign-ins (Google client id and login). Leave this on only if the file stays somewhere private.</span></label><div class="row" style="margin-top:12px"></div></div>';
  const row=M.body.querySelector('.row');
  ek('button',{textContent:'Export',onclick:async()=>{const sec=M.body.querySelector('#xsec').checked;M.close();try{const o=await gather(sec);dl('Lucid-Studio-everything-'+new Date().toISOString().slice(0,10)+'.json','application/json',JSON.stringify(o));stat('Exported everything ('+Object.keys(o.localStorage).length+' stored settings, '+(S.boards||[]).length+' boards)')}catch(e){alert('Export failed: '+e.message)}}},row);
  ek('button',{textContent:'Cancel',onclick:()=>M.close()},row)};
 window.importEverything=function(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const o=JSON.parse(await f.files[0].text());if(o.app!='Lucid Studio'||!o.localStorage)throw 0;
  if(!(await askYes('This replaces everything in Lucid Studio with the file ('+((o.studio&&o.studio.boards)||[]).length+' boards, exported '+String(o.exported).slice(0,10)+'). Your current work is overwritten. Continue?','Import everything')))return;
  window.save=()=>{};try{saveDirty=0;clearTimeout(saveTm)}catch(e){}Object.keys(o.localStorage).forEach(k=>{try{localStorage.setItem(k,o.localStorage[k])}catch(e){}});
  if(o.config&&window.api&&api.cfgImport)await api.cfgImport(o.config);location.reload()}catch(e){alert('That is not a Lucid Studio "everything" file.')}};f.click()};
})();
