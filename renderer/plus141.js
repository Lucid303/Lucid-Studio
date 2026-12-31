/* v1.41.0: the + menu on boards, regrouped into sections with icons and a search box */
(function(){
 const svg=p=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const IC={
  note:svg('<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>'),
  todo:svg('<path d="M4 6l2 2 3-3M4 14l2 2 3-3"/><path d="M12 7h8M12 15h8"/>'),
  head:svg('<path d="M5 5v14M19 5v14M5 12h14"/>'),
  doc:svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  table:svg('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 10h18M9 5v14M15 5v14"/>'),
  col:svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  row:svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 8v8M15 8v8"/>'),
  tl:svg('<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="14" cy="12" r="2"/><path d="M7 10V6M14 14v4"/>'),
  entry:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  link:svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  img:svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>'),
  sketch:svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'),
  paint:svg('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2.5 1.5-2.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>'),
  color:svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 14h16"/>'),
  map:svg('<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  line:svg('<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M6.5 16.5l11-9"/>'),
  pin:svg('<path d="M12 3a9 9 0 0 0-3.3 17.4c-.1-.8-.2-2 0-2.9l1.1-4.6s-.3-.6-.3-1.4c0-1.3.8-2.3 1.7-2.3.8 0 1.1.6 1.1 1.3 0 .8-.5 2-.8 3.1-.2.9.5 1.6 1.4 1.6 1.7 0 3-1.8 3-4.3 0-2.3-1.6-3.8-4-3.8-2.7 0-4.3 2-4.3 4.1 0 .8.3 1.7.7 2.1"/>'),
  g:svg('<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M12 12h8"/>'),
  up:svg('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>'),
  web:svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  pdf:svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'),
  more:svg('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>')};
 const css=document.createElement('style');css.textContent=`
 #menu.pm{width:316px;padding:0;max-height:min(620px,calc(100vh - 16px));display:flex;flex-direction:column;overflow:hidden}
 #menu.pm .pms{padding:9px 9px 6px;border-bottom:1px solid var(--line)}
 #menu.pm .pms input{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card,#fff);color:var(--ink);font:inherit;outline:none}
 #menu.pm .pms input:focus{border-color:var(--acc)}
 #menu.pm .pmb{overflow:auto;padding:4px 6px 8px;flex:1}
 #menu.pm .pmh{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);padding:10px 8px 4px;font-weight:700}
 #menu.pm .pmi{display:flex!important;align-items:center;gap:10px;width:100%;text-align:left;padding:6px 8px!important;min-height:0!important;border-radius:8px;background:transparent;border:0;color:var(--ink)}
 #menu.pm .pmi .pic{flex:none;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--acc) 11%,transparent);color:var(--acc)}
 #menu.pm .pmi .pt{flex:1;min-width:0}
 #menu.pm .pmi .pt b{display:block;font-weight:600;font-size:13px;text-transform:none;letter-spacing:0;padding:0;margin:0;color:var(--ink);background:none}
 #menu.pm .pmi .pt i{display:block;font-style:normal;font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #menu.pm .pmi:hover,#menu.pm .pmi.on{background:var(--acs,var(--line))}#menu.pm .pmi:hover .pt b,#menu.pm .pmi.on .pt b{color:var(--acc)}
 #menu.pm .pmsh{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:2px 6px 4px}
 #menu.pm .pmsh button{min-height:0!important;width:auto!important;padding:4px;border-radius:8px;border:1px solid var(--line);background:transparent;display:flex;align-items:center;justify-content:center;height:34px}
 #menu.pm .pmsh button:hover,#menu.pm .pmsh button.on{background:var(--line)}
 #menu.pm .pmsh svg{width:22px;height:22px;stroke:var(--ink);fill:none;stroke-width:5;vector-effect:non-scaling-stroke}
 #menu.pm .pme{padding:18px 10px;text-align:center;color:var(--mut);font-size:12.5px}`;
 document.head.append(css);
 const _p=window.plusMenu;
 window.plusMenu=function(ref,pos){
  if(B().type!='board')return _p.apply(this,arguments);
  const p=pos||(()=>{const r=ref.getBoundingClientRect();return{x:r.left,y:r.bottom+4}})();
  const H=plusHooks,run=a=>a.flatMap(f=>{try{return f()||[]}catch(e){return[]}});
  const placeAt=()=>{try{return placeAtView()}catch(e){return{x:120,y:120}}};
  const S1=[],push=(sec,ic,t,hint,f,kw)=>S1.push({sec,ic,t,hint,f,kw:(kw||'')+' '+t+' '+(hint||'')});
  push('Write',IC.note,'Note','Sticky note for quick text',()=>newItem('note'),'text sticky');
  push('Write',IC.todo,'To-do list','Checkbox list',()=>newItem('todo'),'checklist tasks');
  push('Write',IC.head,'Heading','Big title text',()=>newItem('head'),'title label');
  push('Write',IC.doc,'Document','Longer rich text page',()=>newItem('doc'),'text page write');
  push('Write',IC.table,'Table','Rows and columns',()=>newItem('table'),'grid spreadsheet');
  push('Organize',IC.col,'Column','Stack cards top to bottom',()=>newItem('col'),'list lane group');
  push('Organize',IC.row,'Row','Line cards up side by side',()=>window.newRow?newRow(placeAt()):newItem('col',{text:'Row'}),'horizontal strip');
  push('Organize',IC.tl,'Timeline','Events in order, with dates',()=>newTimeline(placeAt()),'history schedule dates events');
  push('Organize',IC.entry,'Entry','Character, place or item',()=>{const it=newItem('entry',{name:'New entry',kind:defKindName(),tags:['WIP'],fields:{}});openEntry(it)},'character place item profile world');
  push('Organize',IC.link,'Link card','A web address with a preview',()=>newItem('link'),'url website');
  push('Visual',IC.img,'Image','Pick a picture from your computer',()=>$q('#fi').click(),'picture photo');
  push('Visual',IC.sketch,'Sketch','Draw with pens, shapes and layers of undo',()=>newItem('draw'),'draw pen doodle');
  push('Visual',IC.paint,'Painting','Full-size paint window',()=>openPaint(null,s=>{const im=new Image();im.onload=()=>{const w=260,o=placeAt(),it=newItem('img',{src:s,x:o.x,y:o.y,w,h:Math.round(w*im.height/im.width)+20,ar:im.height/im.width});save()};im.src=s}),'draw brush canvas');
  push('Visual',IC.color,'Color swatch','Save a color',()=>newItem('color'),'colour palette');
  push('Visual',IC.map,'Map','Search places, drop pins, measure',()=>newItem('map'),'location place pins route');
  push('Bring in',IC.pin,'Pinterest board','Pick which pins to import',()=>impPin(),'pinterest import pins');
  push('Bring in',IC.g,'Google Doc, Sheet or Slides','Paste a link',()=>impG(),'google drive');
  push('Bring in',IC.g,'Connect Google','Sign in once for private files',()=>gConnect(),'google account');
  push('Bring in',IC.up,'Upload file, audio or video','Up to 3 MB each',()=>uploadFile(),'attach mp3 mp4 pdf');
  push('Export',IC.web,'Web page','Save this board as a page',()=>exportBoard(),'html');
  push('Export',IC.img,'PNG image','Picture of the whole board',()=>exportImage('png'),'picture');
  push('Export',IC.pdf,'PDF','Print-ready file',()=>exportImage('pdf'),'print');
  /* anything other modules added */
  const have=new Set(S1.map(i=>i.t.toLowerCase()));
  const extra=(list,sec)=>list.forEach(i=>{if(!i||i.sep||i.h||!i.t||have.has(String(i.t).toLowerCase()))return;if(i.sub){i.sub.forEach(j=>{if(j&&j.t&&j.f&&!have.has(String(j.t).toLowerCase())){have.add(String(j.t).toLowerCase());push(sec,IC.more,j.t,i.t,j.f)}});return}if(!i.f)return;have.add(String(i.t).toLowerCase());push(sec,IC.more,i.t,'',i.f)});
  extra(run(H.add),'More');extra(run(H.files),'Bring in');extra(run(H.imp),'Bring in');extra(run(H.exp),'Export');
  /* shapes */
  const SH=Object.keys(SHP).map(k=>({k,t:SHP[k][0],g:SHP[k][1],f:()=>newItem('shape',{shape:k,text:k=='text'?'Text':'',c:k=='text'?'':'#cfe6f7',sw:k=='text'?0:2})}));
  const conn={t:'Connector',f:()=>newConnector()};
  closeMenu();
  const m=document.createElement('div');m.id='menu';m.className='pm';
  const sw=document.createElement('div');sw.className='pms';const inp=document.createElement('input');inp.placeholder='Search: note, table, map, pins...';inp.setAttribute('aria-label','Search the add menu');sw.append(inp);m.append(sw);
  const body=document.createElement('div');body.className='pmb';m.append(body);
  let rows=[];
  const close=()=>{closeMenu();document.removeEventListener('keydown',kd,true);document.removeEventListener('pointerdown',pd,true)};
  const pick=f=>{close();try{f()}catch(e){console.error(e)}};
  const mkItem=i=>{const b=document.createElement('button');b.className='pmi';b.innerHTML='<span class="pic">'+i.ic+'</span><span class="pt"><b></b>'+(i.hint?'<i></i>':'')+'</span>';b.querySelector('b').textContent=i.t;if(i.hint)b.querySelector('i').textContent=i.hint;b.onclick=()=>pick(i.f);return b};
  const draw=q=>{body.innerHTML='';rows=[];q=(q||'').trim().toLowerCase();const terms=q.split(/\s+/).filter(Boolean);const ok=s=>terms.every(w=>s.toLowerCase().includes(w));let any=0,last='';
   const secs=[...new Set(S1.map(i=>i.sec))],order=['Write','Organize','Visual','Shapes and lines','Bring in','Export','More'];secs.push('Shapes and lines');
   const list=[...new Set(secs)].sort((a,b)=>order.indexOf(a)-order.indexOf(b));
   list.forEach(sec=>{
    if(sec=='Shapes and lines'){const sh=SH.filter(s=>!terms.length||ok(s.t+' shape')),cn=!terms.length||ok('connector line arrow attach');
     if(!sh.length&&!cn)return;any=1;const h=document.createElement('div');h.className='pmh';h.textContent=sec;body.append(h);
     if(sh.length){const g=document.createElement('div');g.className='pmsh';sh.forEach(s=>{const b=document.createElement('button');b.title=s.t;b.innerHTML='<svg viewBox="0 0 100 100">'+s.g+'</svg>';b.onclick=()=>pick(s.f);g.append(b);rows.push(b)});body.append(g)}
     if(cn){const b=mkItem({ic:IC.line,t:'Connector',hint:'A line you attach to cards',f:conn.f});body.append(b);rows.push(b)}return}
    const L=S1.filter(i=>i.sec==sec&&(!terms.length||ok(i.kw)));if(!L.length)return;any=1;
    const h=document.createElement('div');h.className='pmh';h.textContent=sec;body.append(h);L.forEach(i=>{const b=mkItem(i);body.append(b);rows.push(b)})});
   if(!any){const e=document.createElement('div');e.className='pme';e.textContent='Nothing matches "'+q+'"';body.append(e)}
   act=rows.length?0:-1;mark()};
  let act=-1;const mark=()=>{rows.forEach((r,i)=>r.classList.toggle('on',i==act));if(rows[act])rows[act].scrollIntoView({block:'nearest'})};
  inp.oninput=()=>draw(inp.value);
  function kd(e){if(!document.getElementById('menu')||document.getElementById('menu')!==m){document.removeEventListener('keydown',kd,true);return}
   if(e.key=='Escape'){e.preventDefault();close();return}
   if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(rows.length){act=(act+(e.key=='ArrowDown'?1:-1)+rows.length)%rows.length;mark()}return}
   if(e.key=='Enter'){e.preventDefault();if(rows[act])rows[act].click();return}
   if(document.activeElement!==inp&&e.key.length==1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){inp.focus()}}
  function pd(e){if(!m.contains(e.target))close()}
  document.body.append(m);draw('');
  const w=m.offsetWidth,h=m.offsetHeight;m.style.position='fixed';m.style.left=Math.max(4,Math.min(p.x,innerWidth-w-4))+'px';m.style.top=Math.max(4,Math.min(p.y,innerHeight-h-4))+'px';m.style.zIndex=1000000;
  setTimeout(()=>{document.addEventListener('keydown',kd,true);document.addEventListener('pointerdown',pd,true)},0);
  inp.focus();
 };
})();
