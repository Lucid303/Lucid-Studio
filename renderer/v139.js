/* v1.39: Report a problem, version history for each board, and a readable-document export. */
(function(){
 'use strict';
 const str=v=>v==null?'':String(v);
 const esc=t=>str(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const cur=()=>{try{return B()}catch(e){return null}};
 const say=m=>{try{if(window.toastMsg)toastMsg(m);else if(window.stat)stat(m)}catch(e){}};
 const dl=(name,type,data)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 const safeName=n=>str(n||'board').replace(/[^\w \-.]+/g,'').trim().slice(0,60)||'board';

 /* ================= errors for "Report a problem" ================= */
 const ERR=[];window.__lucidErrors=ERR;
 const pushErr=(kind,msg)=>{ERR.push({t:new Date().toISOString(),kind,msg:str(msg).slice(0,600)});while(ERR.length>40)ERR.shift()};
 window.addEventListener('error',e=>pushErr('error',(e.message||'')+(e.filename?' ('+String(e.filename).split(/[\\/]/).pop()+':'+e.lineno+')':'')));
 window.addEventListener('unhandledrejection',e=>pushErr('promise',e.reason&&e.reason.stack||e.reason));
 const _ce=console.error;console.error=function(){try{pushErr('console',[].map.call(arguments,a=>a&&a.stack||(typeof a=='object'?JSON.stringify(a):a)).join(' '))}catch(e){}return _ce.apply(this,arguments)};

 async function makeReport(desc){
  let info={};try{if(window.api&&api.problemInfo)info=await api.problemInfo()}catch(e){}
  const b=cur(),sum={};
  try{S.boards.forEach(x=>{const t=x.type||'board';sum[t]=(sum[t]||0)+1})}catch(e){}
  let ver=info.version||'';try{if(!ver)ver=LOG[0][0]}catch(e){}
  const o={report:'Lucid Studio problem report',version:ver,time:new Date().toString(),whatWentWrong:str(desc).trim()||'(not described)',
   system:{electron:info.electron,chrome:info.chrome,platform:info.platform||navigator.platform,uptimeMinutes:info.uptimeMin,screen:screen.width+'x'+screen.height+' @'+(window.devicePixelRatio||1)},
   state:{boards:sum,openBoard:b?{type:b.type||'board',cards:(b.items||[]).length||undefined,entries:(b.ents||[]).length||undefined,parts:(b.parts||[]).length||undefined,levels:(b.lv||[]).length||undefined,linkedToPlan:b.link?true:undefined}:null,connector:info.connector,backupDrive:info.backupDrive},
   recentErrors:ERR.slice(-25),lastCrashLog:info.crash||''};
  return JSON.stringify(o,null,1)}

 /* ================= version history ================= */
 const mem={};/* used when there is no desktop app (a plain browser) */
 const H={
  async save(id,name,txt){if(window.api&&api.histSave)return api.histSave(id,name,txt);const a=mem[id]=mem[id]||[];a.push({ts:Date.now(),name,board:txt});while(a.length>40)a.shift();return{ts:Date.now()}},
  async list(id){if(window.api&&api.histList)return api.histList(id);return(mem[id]||[]).slice().reverse().map(x=>({ts:x.ts,name:x.name,size:x.board.length}))},
  async get(id,ts){if(window.api&&api.histGet)return api.histGet(id,ts);const x=(mem[id]||[]).find(y=>y.ts==ts);return x?x.board:null},
  async del(id,ts){if(window.api&&api.histDel)return api.histDel(id,ts);mem[id]=(mem[id]||[]).filter(y=>ts?y.ts!=ts:false)}};
 window.__hist=H;
 const last={};/* board id -> {t,sig} */
 const sigOf=t=>{let h=t.length|0;const step=Math.max(1,Math.floor(t.length/6000));for(let i=0;i<t.length;i+=step)h=(h*31+t.charCodeAt(i))|0;return h};
 const boardText=b=>{try{if(b.type=='plan'&&window.lvSync)lvSync()}catch(e){}return JSON.stringify(b)};
 async function snap(b,name,force){if(!b)return null;const txt=boardText(b);if(txt.length>12e6)return null;const sg=sigOf(txt),L=last[b.id];
  if(!force&&L&&L.sig==sg)return null;last[b.id]={t:Date.now(),sig:sg};try{return await H.save(b.id,name||'Automatic',txt)}catch(e){return null}}
 window.saveBoardVersion=async function(name){const b=cur();if(!b)return;const r=await snap(b,name||'Saved by you',true);say(r&&!r.error?'Saved a version of "'+b.name+'"':'Could not save a version')};
 let tm=null;
 const _sv=window.save;
 if(typeof _sv=='function')window.save=function(){const r=_sv.apply(this,arguments);clearTimeout(tm);tm=setTimeout(()=>{const b=cur(),L=b&&last[b.id];if(b&&(!L||Date.now()-L.t>10*60*1000))snap(b,'Automatic')},25000);return r};
 /* the state a board had when you first opened it in this run, so there is always something to go back to */
 const _show=window.show;
 if(typeof _show=='function')window.show=function(){const r=_show.apply(this,arguments);try{const b=cur();if(b&&!last[b.id]){last[b.id]={t:Date.now(),sig:0};setTimeout(()=>{const c=cur();if(c&&c.id==b.id)snap(c,'When you opened it',true)},1500)}}catch(e){}return r};
 const ago=ts=>{const s=(Date.now()-ts)/1000;if(s<90)return'just now';if(s<3600)return Math.round(s/60)+' minutes ago';if(s<86400)return Math.round(s/3600)+' hours ago';return Math.round(s/86400)+' days ago'};
 async function openHistory(b){b=b||cur();if(!b)return;const M=modal('Version history: '+b.name,'560px'),box=ek('div',{},M.body);box.style.cssText='display:flex;flex-direction:column;gap:8px;max-height:62vh;overflow:auto';
  const top=ek('div',{},M.body);top.style.cssText='display:flex;gap:8px;margin-bottom:8px;align-items:center';M.body.prepend(top);
  const nowBtn=ek('button',{textContent:'Save a version now',onclick:async()=>{const n=window.askText?await askText('Name this version (optional)',''):'';await snap(b,n||'Saved by you',true);render()}},top);
  ek('span',{textContent:'Copies are kept for this board only. The newest 40 are kept.'},top).style.cssText='color:var(--mut);font-size:12px';
  async function render(){box.innerHTML='';const L=await H.list(b.id);if(!L.length){box.textContent='No versions yet. One is saved shortly after you change this board, or press Save a version now.';return}
   L.forEach(v=>{const row=ek('div',{},box);row.style.cssText='display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:8px;padding:8px 10px';
    const tx=ek('div',{},row);tx.style.cssText='flex:1;min-width:0';tx.innerHTML='<b>'+esc(new Date(v.ts).toLocaleString())+'</b> <span style="color:var(--mut)">'+ago(v.ts)+'</span><br><span style="color:var(--mut);font-size:12px">'+esc(v.name||'Automatic')+' · '+Math.max(1,Math.round((v.size||0)/1024))+' KB</span>';
    ek('button',{textContent:'Restore',title:'Put this board back to how it was. The current state is saved as a version first.',onclick:async()=>{if(!(await askYes('Restore "'+b.name+'" to '+new Date(v.ts).toLocaleString()+'? The way it is now is saved as a version first.')))return;await restore(b,v.ts);M.close()}},row);
    ek('button',{textContent:'Open as copy',title:'Make a new board from this version and leave the current one alone',onclick:async()=>{await asCopy(b,v.ts);M.close()}},row);
    ek('button',{textContent:'\u00d7',title:'Delete this version',onclick:async()=>{await H.del(b.id,v.ts);render()}},row)})}
  render()}
 async function restore(b,ts){const txt=await H.get(b.id,ts);if(!txt)return alert('That version could not be read.');let snapB;try{snapB=JSON.parse(txt)}catch(e){return alert('That version is damaged.')}
  await snap(b,'Before restoring',true);const id=b.id;Object.keys(b).forEach(k=>delete b[k]);Object.assign(b,snapB);b.id=id;last[id]={t:Date.now(),sig:0};
  try{S.cur=S.boards.indexOf(b)}catch(e){}save();show();say('Restored "'+b.name+'"')}
 async function asCopy(b,ts){const txt=await H.get(b.id,ts);if(!txt)return alert('That version could not be read.');let c;try{c=JSON.parse(txt)}catch(e){return alert('That version is damaged.')}
  c.id=uid();c.name=b.name+' ('+new Date(ts).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+')';S.boards.splice(S.boards.indexOf(b)+1,0,c);S.cur=S.boards.indexOf(c);save();show();say('Opened the old version as a new board')}
 window.openBoardHistory=openHistory;

 /* ================= readable document export ================= */
 const imgOk=s=>typeof s=='string'&&/^data:image\//.test(s);
 const para=t=>str(t).split(/\n{2,}/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('');
 const plainFromHtml=h=>{const d=document.createElement('div');d.innerHTML=str(h).replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h\d)>/gi,'\n');return(d.textContent||'').replace(/\n{3,}/g,'\n\n').trim()};
 const docText=i=>i.text!=null&&i.text!==''?str(i.text):plainFromHtml(i.html);
 function areaOf(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a/2)}
 /* a neutral outline of the board: [{h:level,t:'text'|'list'|'table'|'img'|'fields'|..}] used by both formats */
 function outline(b){const out=[],type=b.type||'board';
  const H1=(t,l)=>out.push({k:'h',l:l||2,t:str(t)}),P=t=>{if(str(t).trim())out.push({k:'p',t:str(t)})},LIST=(a,checks)=>out.push({k:'ul',a,checks}),TBL=r=>out.push({k:'tbl',r}),IMG=(s,c)=>{if(imgOk(s))out.push({k:'img',s,c:str(c)})},KV=o=>{const e=Object.entries(o||{}).filter(x=>str(x[1]).trim());if(e.length)out.push({k:'kv',e})};
  if(type=='world'){const ents=b.ents||[],byId={};ents.forEach(e=>byId[e.id]=e);P(ents.length+' entries, '+(b.links||[]).length+' relationships.');
   const groups={};ents.forEach(e=>(groups[e.type||'other']=groups[e.type||'other']||[]).push(e));
   Object.keys(groups).forEach(g=>{H1(g.charAt(0).toUpperCase()+g.slice(1)+'s',2);groups[g].slice().sort((a,c)=>str(a.name).localeCompare(str(c.name))).forEach(e=>{H1(e.name||'Unnamed',3);if((e.tags||[]).length)P('Tags: '+e.tags.join(', '));IMG(e.img,e.name);P(e.bio);KV(e.fields);
     const rel=(b.links||[]).filter(l=>l.a==e.id||l.b==e.id).map(l=>{const o=byId[l.a==e.id?l.b:l.a];return o?(l.a==e.id?'':'(from) ')+(l.t?l.t+': ':'')+(o.name||'?'):null}).filter(Boolean);if(rel.length){P('Connected to:');LIST(rel)}})});
   return out}
  if(type=='plan'){(b.lv||[b]).forEach((l,i)=>{H1(l.n||('Floor '+(i+1)),2);const ws=(l.walls||[]).filter(w=>!w.k||w.k=='w').length,op=(l.walls||[]).filter(w=>w.k=='d'||w.k=='n').length;P(ws+' walls, '+op+' doors and windows.');
    const rooms=(l.polys||[]).filter(q=>q.k=='r'&&q.p&&q.p.length>2);if(rooms.length)LIST(rooms.map(q=>(q.n||'Room')+' - '+areaOf(q.p).toFixed(1)+' m2'));
    if((l.labels||[]).length){P('Labels:');LIST(l.labels.map(x=>str(x.t)))}
    const fc={};(l.furn||[]).forEach(f=>{const k=str(f.k||'Furniture');fc[k]=(fc[k]||0)+1});if(Object.keys(fc).length){P('Furniture:');LIST(Object.entries(fc).map(([k,n])=>n+' x '+k))}});return out}
  if(type=='build'){const ps=b.parts||[];P(ps.length+' parts'+(b.link?', linked to a floor plan':'')+'.');const fc={};ps.filter(p=>!p.gen).forEach(p=>{const k=str(p.name||p.shape);fc[k]=(fc[k]||0)+1});if(Object.keys(fc).length){H1('Parts you made',2);LIST(Object.entries(fc).map(([k,n])=>n+' x '+k))}return out}
  /* card board: reading order, with columns as sections */
  const items=(b.items||[]).filter(i=>i&&i.t!='line');const kids={};items.forEach(i=>{if(i.col)(kids[i.col]=kids[i.col]||[]).push(i)});
  const order=(a,c)=>(Math.round((a.y||0)/90)-Math.round((c.y||0)/90))||((a.x||0)-(c.x||0));
  const card=(i,lvl)=>{switch(i.t){
   case'head':H1(i.text||'Heading',Math.min(4,lvl));break;
   case'note':case'comment':P((i.tlab?'['+i.tlab+'] ':'')+(i.text||''));break;
   case'todo':if(i.text)H1(i.text,Math.min(4,lvl+1));LIST((i.items||[]).filter(x=>x.t).map(x=>x.t),(i.items||[]).filter(x=>x.t).map(x=>!!x.d));break;
   case'doc':H1(i.title||i.name||'Document',Math.min(4,lvl+1));P(docText(i));break;
   case'table':TBL((i.rows||[]).map(r=>r.map(str)));break;
   case'entry':H1(i.name||'Entry',Math.min(4,lvl+1));P(str(i.kind)+((i.tags||[]).length?' - '+i.tags.join(', '):''));IMG(i.img||i.src,i.name);KV(i.fields);break;
   case'map':H1('Map'+(i.text?': '+i.text:''),Math.min(4,lvl+1));if((i.pins||[]).length)LIST(i.pins.map(p=>(p.t||'Pin')+(p.n?' - '+p.n:'')+' ('+(+p.lat).toFixed(4)+', '+(+p.lon).toFixed(4)+')'));break;
   case'draw':IMG(i.src,'Sketch');break;
   case'img':IMG(i.src,i.name||i.caption);break;
   case'color':P('Colour '+str(i.hex));break;
   case'bl':{const t=S.boards.find(x=>x.id==i.target);P('Link to board: '+(t?t.name:'(missing)'));break}
   case'link':P(str(i.text||i.title||'')+(i.url||i.href?' ('+(i.url||i.href)+')':''));break;
   case'col':H1(i.text||i.title||'Column',Math.min(4,lvl));(kids[i.id]||[]).sort(order).forEach(k=>card(k,lvl+1));break;
   default:if(i.text)P(i.text)}};
  items.filter(i=>!i.col).sort(order).forEach(i=>card(i,2));return out}
 function toMD(b){const t=b.type||'board';let m='# '+str(b.name)+'\n\n_'+({world:'World',plan:'2D Build',build:'3D Build'}[t]||'Board')+' exported from Lucid Studio on '+new Date().toLocaleDateString()+'_\n\n';
  outline(b).forEach(o=>{if(o.k=='h')m+='\n'+'#'.repeat(Math.min(6,o.l))+' '+o.t+'\n\n';else if(o.k=='p')m+=o.t+'\n\n';
   else if(o.k=='ul')m+=o.a.map((x,i)=>(o.checks?'- ['+(o.checks[i]?'x':' ')+'] ':'- ')+x).join('\n')+'\n\n';
   else if(o.k=='kv')m+=o.e.map(([k,v])=>'- **'+k+':** '+str(v).replace(/\n/g,' ')).join('\n')+'\n\n';
   else if(o.k=='tbl'&&o.r.length){const w=Math.max(...o.r.map(r=>r.length));const row=r=>'| '+Array.from({length:w},(_,i)=>str(r[i]).replace(/\|/g,'\\|').replace(/\n/g,' ')).join(' | ')+' |';m+=row(o.r[0])+'\n|'+' --- |'.repeat(w)+'\n'+o.r.slice(1).map(row).join('\n')+'\n\n'}
   else if(o.k=='img')m+='_[picture'+(o.c?': '+o.c:'')+' - only in the web page version]_\n\n'});return m}
 function toHTML(b){const t=b.type||'board';let h='';
  outline(b).forEach(o=>{if(o.k=='h')h+='<h'+Math.min(6,o.l)+'>'+esc(o.t)+'</h'+Math.min(6,o.l)+'>';else if(o.k=='p')h+=para(o.t);
   else if(o.k=='ul')h+='<ul'+(o.checks?' class="todo"':'')+'>'+o.a.map((x,i)=>'<li>'+(o.checks?'<span class="bx">'+(o.checks[i]?'&#9745;':'&#9744;')+'</span> ':'')+esc(x)+'</li>').join('')+'</ul>';
   else if(o.k=='kv')h+='<dl>'+o.e.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v).replace(/\n/g,'<br>')+'</dd>').join('')+'</dl>';
   else if(o.k=='tbl')h+='<table>'+o.r.map((r,i)=>'<tr>'+r.map(c=>'<'+(i?'td':'th')+'>'+esc(c)+'</'+(i?'td':'th')+'>').join('')+'</tr>').join('')+'</table>';
   else if(o.k=='img')h+='<figure><img src="'+o.s+'" alt="'+esc(o.c)+'">'+(o.c?'<figcaption>'+esc(o.c)+'</figcaption>':'')+'</figure>'});
  return'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(b.name)+'</title><style>body{font:16px/1.6 Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;color:#222}h1{font-size:2em;margin-bottom:.1em}h2{margin-top:1.8em;border-bottom:1px solid #ddd;padding-bottom:.2em}h3{margin-top:1.4em}.sub{color:#777;margin-top:0}figure{margin:1em 0}img{max-width:100%;max-height:420px;border-radius:6px}figcaption{color:#777;font-size:.85em}table{border-collapse:collapse;margin:1em 0}td,th{border:1px solid #ccc;padding:4px 10px;text-align:left}th{background:#f3f3f3}dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 14px}dt{font-weight:bold;color:#555}dd{margin:0}ul.todo{list-style:none;padding-left:4px}.bx{font-size:1.1em}@media print{body{margin:0}}</style></head><body><h1>'+esc(b.name)+'</h1><p class="sub">'+({world:'World',plan:'2D Build',build:'3D Build'}[t]||'Board')+' exported from Lucid Studio on '+esc(new Date().toLocaleDateString())+'</p>'+h+'</body></html>'}
 window.exportReadable=function(fmt,b){b=b||cur();if(!b)return;try{if(b.type=='plan'&&window.lvSync)lvSync()}catch(e){}
  if(fmt=='md')dl(safeName(b.name)+'.md','text/markdown',toMD(b));else dl(safeName(b.name)+' (readable).html','text/html',toHTML(b));say('Exported "'+b.name+'" as a readable document')};
 window.__readableOutline=outline;window.__readableMD=toMD;window.__readableHTML=toHTML;

 /* ================= menus ================= */
 const _tm=window.tabMenu;
 if(typeof _tm=='function')window.tabMenu=function(e,i){const idx=i,_sm=window.showMenu;window.showMenu=function(x,y,items,up){window.showMenu=_sm;try{const b=S.boards[idx];const at=items.findIndex(m=>m&&m.t=='Export as web page');const add=[{t:'Export as readable document',sub:[{t:'Web page (with pictures)',f:()=>exportReadable('html',b)},{t:'Markdown text',f:()=>exportReadable('md',b)}]},{t:'Version history...',f:()=>openHistory(b)}];if(at>=0)items.splice(at+1,0,...add);else items.unshift(...add)}catch(er){console.error(er)}return _sm.call(this,x,y,items,up)};try{return _tm.apply(this,arguments)}finally{if(window.showMenu!==_sm)window.showMenu=_sm}};
 /* the + menu on card boards has an Export submenu */
 {const _sm0=window.showMenu;window.showMenu=function(x,y,items,up){try{(items||[]).forEach(m=>{if(m&&m.t=='Export'&&m.sub&&m.sub.some(s=>s.t=='Web page')&&!m.sub.some(s=>s.__rd)){m.sub.push({t:'Readable document (web page)',__rd:1,f:()=>exportReadable('html')},{t:'Readable document (Markdown)',__rd:1,f:()=>exportReadable('md')})}})}catch(e){}return _sm0.apply(this,arguments)}}

 /* ================= Settings > Help ================= */
 const _os=window.openSettings;
 if(typeof _os=='function')window.openSettings=function(tab){const r=_os.apply(this,arguments);try{const bar=document.querySelector('.modal .stabs');if(!bar||bar.querySelector('[data-k=help]'))return r;
  const btn=document.createElement('button');btn.textContent='Help';btn.dataset.k='help';bar.append(btn);
  const render=()=>{const body=document.querySelector('.modal .mbody');if(!body)return;[...bar.children].forEach(x=>x.classList.toggle('on',x===btn));body.innerHTML='';const s=document.createElement('div');s.className='sec';
   s.innerHTML='<b>Report a problem</b><div style="color:var(--mut);margin:6px 0 10px;line-height:1.5">If something looks wrong or breaks, describe it here and save a report file, then send me the file. It holds the app version, your computer type, the last errors the app noticed and how many boards you have. It does not contain what is written in your boards, your pictures or your passwords.</div><textarea id="rp_t" rows="5" placeholder="What did you do, and what went wrong?" style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg2,transparent);color:inherit;font:inherit"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button id="rp_s">Save report file</button><button id="rp_c">Copy report</button></div><div id="rp_m" style="margin-top:8px;color:var(--mut)"></div>'+
    '<div style="margin-top:20px"><b>Version history</b><div style="color:var(--mut);margin:6px 0 8px;line-height:1.5">Every board keeps its own earlier versions. Right-click a board tab and choose Version history, or open the current board\'s history here.</div><button id="rp_h">Open history for the current board</button></div>';
   body.append(s);const msg=t=>s.querySelector('#rp_m').textContent=t;
   s.querySelector('#rp_s').onclick=async()=>{const txt=await makeReport(s.querySelector('#rp_t').value);dl('lucid-problem-report-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.json','application/json',txt);msg('Saved to your Downloads folder. Send me that file.')};
   s.querySelector('#rp_c').onclick=async()=>{const txt=await makeReport(s.querySelector('#rp_t').value);try{await navigator.clipboard.writeText(txt);msg('Copied. Paste it into a message to me.')}catch(e){msg('Could not copy. Use Save report file instead.')}};
   s.querySelector('#rp_h').onclick=()=>{const M=document.querySelector('.modal .bx,.modal button.x');try{document.querySelector('.modal').remove()}catch(e){}openHistory()}};
  btn.onclick=render;if(tab==='help')render()}catch(e){console.warn(e)}return r};
 window.__makeProblemReport=makeReport;
})();
