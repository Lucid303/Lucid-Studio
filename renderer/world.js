(function(){const s=document.createElement('style');s.textContent=`#world{position:absolute;inset:0;display:flex}#wsvg{flex:1;min-width:0;background:#eceae3 radial-gradient(#cfcabd 1px,transparent 1px) 0 0/24px 24px;touch-action:none;cursor:grab}
#wside{width:330px;flex:none;overflow:auto;background:#fff;border-left:1px solid var(--line);padding:12px}#wside input,#wside select,#wside textarea{width:100%;font:inherit;padding:6px;border:1px solid var(--line);border-radius:6px;margin:3px 0 8px}
#wside textarea{min-height:160px;resize:vertical}.chip{display:inline-block;padding:2px 9px;margin:2px;border-radius:99px;border:1px solid var(--line);cursor:pointer;font-size:12px}.chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.wl{display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px solid #eee;font-size:13px}.wl a{cursor:pointer;color:var(--acc)}.wi{cursor:pointer;padding:5px 0;border-bottom:1px solid #eee}`;document.head.append(s);
 if(window.api){window.prompt=(m,d)=>api.prompt(m,d);window.confirm=m=>api.confirm(m);window.alert=m=>api.alert(m)}})();

/* ---------- World tab ---------- */
const WT={character:'#c0392b',place:'#2e8b57',kingdom:'#7d3c98',item:'#b7950b',event:'#d35400',other:'#5d6d7e'},WTAGS=['WIP','Draft','Canon','Final'],WP=['rules','lives in','member of','allied with','enemy of','born in','owns','located in'];
let wView='map',wHide=false,wsel=null,wq='',wtype='',wv={x:0,y:0,k:1},wd=null;
const E=id=>B().ents.find(e=>e.id==id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),wHit=e=>(!wtype||e.type==wtype)&&(!wq||(e.name+' '+e.type+' '+e.tags.join(' ')).toLowerCase().includes(wq));
const wp=e=>{const r=$('#wsvg').getBoundingClientRect();return[(e.clientX-r.left-wv.x)/wv.k,(e.clientY-r.top-wv.y)/wv.k]};
function worldTools(add,hint){add('Auto-arrange',wArrange);add(wView=='map'?'Timeline view':'Map view',()=>{wView=wView=='map'?'time':'map';tools();wMap()});add(wHide?'Show secrets':'Hide secrets',()=>{wHide=!wHide;tools();wSide()});const ts=document.createElement('select');ts.style.cssText='padding:5px;border:1px solid var(--line);border-radius:6px';ts.add(new Option('All types',''));Object.keys(WT).forEach(k=>ts.add(new Option(k,k)));ts.value=wtype;ts.onchange=()=>{wtype=ts.value;wMap();wSide()};$('#tools').append(ts);const q=document.createElement('input');q.placeholder='Search by name, type or tag';q.value=wq;q.style.cssText='padding:5px 8px;border:1px solid var(--line);border-radius:6px';q.oninput=()=>{wq=q.value.toLowerCase();wMap();wSide()};$('#tools').append(q);hint('Drag entries on the map. Click one to edit its page and links. Drag the background to pan, scroll to zoom.')}
function wNew(ty){const e={id:uid(),type:typeof ty=='string'?ty:'character',name:'New entry',img:'',bio:'',tags:['WIP'],x:(300-wv.x)/wv.k+Math.random()*160,y:(220-wv.y)/wv.k+Math.random()*120};B().ents.push(e);wsel=e.id;save();wMap();wSide()}
function showWorld(){const b=B();b.ents=b.ents||[];b.links=b.links||[];$('#main').innerHTML='<div id="world"><svg id="wsvg"></svg><aside id="wside"></aside></div>';const s=$('#wsvg');
 s.oncontextmenu=e=>{e.preventDefault();const n=e.target.closest('[data-id]');if(!n)return;const en=E(n.dataset.id);wsel=en.id;wMap();wSide();showMenu(e.clientX,e.clientY,[{t:'Duplicate',f:()=>{const c=JSON.parse(JSON.stringify(en));c.id=uid();c.x+=50;c.y+=50;c.name+=' copy';B().ents.push(c);wsel=c.id;save();wMap();wSide()}},{t:'Delete',f:()=>{if(confirm('Delete "'+en.name+'" and its links?')){B().ents=B().ents.filter(x=>x!=en);B().links=B().links.filter(l=>l.a!=en.id&&l.b!=en.id);wsel=null;save();wMap();wSide()}}}])};
 s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);const n=e.target.closest('[data-id]');if(n){const en=E(n.dataset.id),p=wp(e);wsel=en.id;wd={en,dx:p[0]-en.x,dy:p[1]-en.y};wSide()}else wd={pan:1,x:e.clientX,y:e.clientY}};
 s.onpointermove=e=>{if(!wd)return;if(wd.pan){wv.x+=e.clientX-wd.x;wv.y+=e.clientY-wd.y;wd.x=e.clientX;wd.y=e.clientY}else{const p=wp(e);wd.en.x=p[0]-wd.dx;wd.en.y=p[1]-wd.dy}wMap()};
 s.onpointerup=()=>{if(wd&&!wd.pan)save();wd=null;wMap()};
 s.onwheel=e=>{e.preventDefault();const r=s.getBoundingClientRect(),nk=Math.max(.3,Math.min(3,wv.k*(e.deltaY<0?1.1:1/1.1))),mx=e.clientX-r.left,my=e.clientY-r.top;wv.x=mx-(mx-wv.x)*nk/wv.k;wv.y=my-(my-wv.y)*nk/wv.k;wv.k=nk;wMap()};wMap();wSide()}
function wMap(){const b=B(),s=$('#wsvg');if(!s)return;if(wView=='time')return wTime(b,s);let h=`<g transform="translate(${wv.x},${wv.y}) scale(${wv.k})">`;
 b.links.forEach(l=>{const a=E(l.a),c=E(l.b);if(!a||!c)return;h+=`<g opacity="${wHit(a)&&wHit(c)?1:.15}"><line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}" stroke="#7a8794" stroke-width="2"/><text x="${(a.x+c.x)/2}" y="${(a.y+c.y)/2-5}" font-size="11" fill="#4a5662" text-anchor="middle">${esc(l.t||'')}</text></g>`});
 b.ents.forEach(e=>{const sl=e.id==wsel;h+=`<g data-id="${e.id}" opacity="${wHit(e)?1:.2}" style="cursor:pointer"><clipPath id="cp${e.id}"><circle cx="${e.x}" cy="${e.y}" r="28"/></clipPath><circle cx="${e.x}" cy="${e.y}" r="${sl?33:30}" fill="${WT[e.type]||WT.other}" stroke="${sl?'#17202b':'#fff'}" stroke-width="3"/>`+
  (e.img?`<image href="${e.img}" x="${e.x-28}" y="${e.y-28}" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${e.id})"/>`:`<text x="${e.x}" y="${e.y+6}" text-anchor="middle" font-size="18" fill="#fff">${esc((e.name||'?')[0])}</text>`)+
  `<text x="${e.x}" y="${e.y+48}" text-anchor="middle" font-size="13" font-weight="600" fill="#17202b">${esc(e.name)}</text>`+(e.tags.length?`<text x="${e.x}" y="${e.y+62}" text-anchor="middle" font-size="10" fill="#5b6673">${esc(e.tags.join(', '))}</text>`:'')+'</g>'});s.innerHTML=h+'</g>'}
function wSide(){const a=$('#wside');if(!a)return;const b=B(),e=wsel&&E(wsel);
 if(!e){a.innerHTML='<b>World entries</b><div style="margin:8px 0;color:var(--mut)">'+(b.ents.length?'Click an entry to open its page.':'Press New entry to start. Add characters, places, kingdoms and items, then link them together.')+'</div>'+b.ents.filter(wHit).map(x=>`<div class="wi" data-o="${x.id}"><b style="color:${WT[x.type]}">${esc(x.type)}</b> ${esc(x.name)} <small>${esc(x.tags.join(', '))}</small></div>`).join('');a.querySelectorAll('[data-o]').forEach(n=>n.onclick=()=>{wsel=n.dataset.o;wMap();wSide()});return}
 const tags=[...new Set([...WTAGS,...e.tags])],links=b.links.filter(l=>l.a==e.id||l.b==e.id);
 a.innerHTML=`<button id="wb">All entries</button> <button id="wdel" style="float:right;color:#a3341a">Delete</button><label>Name<input id="wn" value="${esc(e.name)}"></label><label>Type<select id="wt">${Object.keys(WT).map(k=>`<option ${k==e.type?'selected':''}>${k}</option>`).join('')}</select></label>${wFields(e)}${e.img?`<img src="${e.img}" style="width:100%;border-radius:6px;margin-bottom:6px">`:''}<button id="wi">${e.img?'Change picture':'Add picture'}</button><label style="display:block;margin-top:8px">Backstory and notes<textarea id="wbio">${esc(e.bio)}</textarea></label>${wSecret(e)}<div>Tags</div><div>${tags.map(t=>`<span class="chip ${e.tags.includes(t)?'on':''}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div><input id="wnt" placeholder="New tag, press Enter" style="margin-top:6px"><div><b>Links</b></div>`+
  links.map(l=>{const o=E(l.a==e.id?l.b:l.a);return o?`<div class="wl"><span>${l.a==e.id?'':esc(o.name)+' '}<i>${esc(l.t||'linked to')}</i>${l.a==e.id?' '+esc(o.name):' this'}</span><a data-d="${b.links.indexOf(l)}">remove</a></div>`:''}).join('')+
  `<select id="wlt" style="margin-top:8px"><option value="">Link to...</option>${b.ents.filter(x=>x.id!=e.id).map(x=>`<option value="${x.id}">${esc(x.name)} (${x.type})</option>`).join('')}</select><input id="wlr" list="wlp" placeholder="How? e.g. rules, lives in, member of"><datalist id="wlp">${WP.map(p=>`<option>${p}</option>`).join('')}</datalist><button id="wla">Add link</button>`;
 const q=s=>a.querySelector(s),re=()=>{save();wMap();wSide()};
 q('#wb').onclick=()=>{wsel=null;wMap();wSide()};q('#wdel').onclick=()=>{if(confirm('Delete "'+e.name+'" and its links?')){b.ents=b.ents.filter(x=>x!=e);b.links=b.links.filter(l=>l.a!=e.id&&l.b!=e.id);wsel=null;re()}};
 q('#wn').oninput=v=>{e.name=v.target.value;save();wMap()};q('#wt').onchange=v=>{e.type=v.target.value;save();wMap();wSide()};q('#wbio').oninput=v=>{e.bio=v.target.value;save()};const sc=q('#wsec');if(sc)sc.oninput=v=>{e.secret=v.target.value;save()};a.querySelectorAll('[data-f]').forEach(i=>i.oninput=()=>{(e.fields=e.fields||{})[i.dataset.f]=i.value;save()});
 a.querySelectorAll('[data-t]').forEach(c=>c.onclick=()=>{const t=c.dataset.t;e.tags=e.tags.includes(t)?e.tags.filter(x=>x!=t):[...e.tags,t];re()});
 q('#wnt').onkeydown=v=>{if(v.key=='Enter'&&v.target.value.trim()){e.tags.push(v.target.value.trim());re()}};
 a.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{b.links.splice(+x.dataset.d,1);re()});
 q('#wla').onclick=()=>{const t=q('#wlt').value;if(t){b.links.push({a:e.id,b:t,t:q('#wlr').value.trim()});re()}};
 q('#wi').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);e.img=c.toDataURL('image/jpeg',.85);re()};im.src=r.result};r.readAsDataURL(f.files[0])};f.click()}}

/* ---------- importers (desktop app only) ---------- */
const needApp=()=>{if(!window.api){alert('This import works in the desktop app (Studio.exe), not in a browser.');return 1}};
function imgData(src,x,y){const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const w=260;newItem('img',{src:c.toDataURL('image/jpeg',.85),x,y,w,h:Math.round(w*im.height/im.width)+20})};im.src=src}
async function impPin(){if(needApp())return;const u=prompt('Paste the Pinterest board link');if(!u)return;stat('Log in in the Pinterest window, open your board, then click the blue Collect button');
 try{const L=await api.pinterest(u);L.forEach((s,i)=>imgData(s,60+(i%4)*290,40+Math.floor(i/4)*270));stat('Imported '+L.length+' pins')}catch(e){stat('Pinterest import failed',1);alert(e.message)}}
async function impG(){if(needApp())return;const u=prompt('Paste the Google Doc, Sheet or Slides link');if(!u)return;stat('Importing...');
 try{const r=await api.google(u);newItem('note',{text:r.kind+'\n\n'+r.text,w:380,h:320,c:'#ffffff'});stat('Imported '+r.kind)}catch(e){stat('Google import failed',1);alert(e.message)}}
/* impPlan is defined further down (v1.9) */
const UC={};

/* ---------- Google connection and note <-> Google Doc sync ---------- */
async function gConnect(){if(needApp())return;const id=prompt('Google OAuth client ID (see README step "Google")');if(!id)return;const sc=prompt('Google OAuth client secret');if(!sc)return;stat('Finish signing in, in your browser...');
 try{await api.gConnect(id.trim(),sc.trim());stat('Google connected')}catch(e){stat('Google connection failed',1);alert(e.message)}}
function linkDoc(it,btn){if(needApp())return;const u=prompt('Paste the Google Doc link. Use a doc made just for this note (plain text only; clear the box to unlink).',it.gdoc?'https://docs.google.com/document/d/'+it.gdoc:'');if(u===null)return;
 if(!u.trim()){delete it.gdoc;gripLabel(it);save();return}const m=u.match(/\/d\/([\w-]+)/);if(!m)return alert('That is not a Google Doc link.');it.gdoc=m[1];it.last=null;gripLabel(it);save();syncNow()}
function gripLabel(it){const g=document.querySelector('.it[data-id="'+it.id+'"] .grip');if(g)g.textContent=it.gdoc?'Synced with a Google Doc':''}
let syncing=0;
async function syncNow(){if(!window.api||syncing)return;let n=0;syncing=1;
 try{for(const b of S.boards)for(const it of b.items||[]){if(!it.gdoc)continue;n++;const d=await api.gDocRead(it.gdoc);let ch=1;
  if(it.last==null){if(d.text)it.text=d.text;else await api.gDocWrite(it.gdoc,it.text||'');it.last=it.text||''}
  else if(d.text!==it.last){it.text=d.text;it.last=d.text}
  else if((it.text||'')!==it.last){await api.gDocWrite(it.gdoc,it.text||'');it.last=it.text}
  else ch=0;
  if(ch){save();const ta=document.querySelector('.it[data-id="'+it.id+'"] textarea');if(ta&&document.activeElement!==ta)ta.value=it.text}}
  if(n)stat('Google Doc sync ok at '+new Date().toLocaleTimeString())}catch(e){stat('Doc sync: '+e.message,1)}syncing=0}
setInterval(syncNow,15000);

/* ---------- World: auto-arrange ---------- */
function wArrange(){const L=B().ents;if(!L.length)return;const cx=420,cy=300;L.forEach((e,i)=>{const a=i/L.length*6.283,r=60+L.length*18;e.x=cx+Math.cos(a)*r;e.y=cy+Math.sin(a)*r});
 for(let n=0;n<300;n++)L.forEach(a=>{let fx=0,fy=0;L.forEach(b=>{if(a==b)return;const dx=a.x-b.x,dy=a.y-b.y,q=dx*dx+dy*dy+.01,d=Math.sqrt(q),f=9000/q;fx+=dx/d*f;fy+=dy/d*f});
  B().links.forEach(l=>{const o=l.a==a.id?E(l.b):l.b==a.id?E(l.a):null;if(!o)return;const dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-160)*.02;fx+=dx/d*f;fy+=dy/d*f});
  fx+=(cx-a.x)*.002;fy+=(cy-a.y)*.002;a.x+=Math.max(-8,Math.min(8,fx));a.y+=Math.max(-8,Math.min(8,fy))});
 wv={x:0,y:0,k:1};save();wMap()}

/* ---------- Floor plan furniture ---------- */
const FU={Bed:[1.6,2,.5],Sofa:[2,.9,.8],Table:[1.4,.8,.75],Chair:[.5,.5,.9],Desk:[1.4,.7,.75],Wardrobe:[1.2,.6,2],Fridge:[.7,.7,1.8],Stove:[.6,.6,.9],Sink:[.6,.5,.9],Toilet:[.4,.7,.4],Bathtub:[1.7,.75,.55],'TV unit':[1.5,.4,.5],Stairs:[1,2.6,2.7]};
let fsel='Bed',frot=0;
function furnSel(){const t=$('#tools'),s=document.createElement('select');s.style.cssText='padding:5px;border:1px solid var(--line);border-radius:6px';Object.keys(FU).forEach(k=>s.add(new Option(k)));s.value=fsel;s.onchange=()=>{fsel=s.value;tool='furn';tools()};
 const b=document.createElement('button');b.textContent='Rotate (R)';b.onclick=()=>{frot^=1;tool='furn';tools()};if(frot)b.className='on';t.append(s,b)}
function placeFurn(w){const d=FU[fsel];snap();(B().furn=B().furn||[]).push({k:fsel,x:sn(w[0]),y:sn(w[1]),w:frot?d[1]:d[0],d:frot?d[0]:d[1],h:d[2]});save();draw()}
function eraseFurn(w){const L=B().furn||[],i=L.findIndex(f=>Math.abs(w[0]-f.x)<=f.w/2&&Math.abs(w[1]-f.y)<=f.d/2);if(i<0)return false;L.splice(i,1);return true}
function drawFurn(g,T){(B().furn||[]).forEach(f=>{const p=T([f.x-f.w/2,f.y-f.d/2]),w=f.w*V.s,d=f.d*V.s;g.fillStyle='#ecdfc6';g.strokeStyle='#8a7350';g.lineWidth=1.5;g.fillRect(p[0],p[1],w,d);g.strokeRect(p[0],p[1],w,d);
 if(w>34){g.fillStyle='#5b4a2e';g.font='10px system-ui';g.textAlign='center';g.fillText(f.k,p[0]+w/2,p[1]+d/2+3)}})}
addEventListener('keydown',e=>{if((e.key=='r'||e.key=='R')&&B().type=='plan'&&!e.ctrlKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){frot^=1;tools()}});

/* ---------- Board mouse: right-drag pans, left-drag on empty space selects a box ---------- */
const msel=new Set();let panned=false;
(function(){const s=document.createElement('style');s.textContent='.rb{position:absolute;border:1px solid var(--acc);background:rgba(31,79,216,.12);z-index:99999;pointer-events:none}';document.head.append(s)})();
function clearSel(){msel.clear();document.querySelectorAll('.it.sel').forEach(n=>n.classList.remove('sel'));sel=null}
function boardMouse(v,st){msel.clear();drawLines();bsnap();const sx=document.getElementById('srch');if(sx)sx.value='';st.addEventListener('contextmenu',e=>{const l=e.target.closest&&e.target.closest('[data-l]');if(l){e.preventDefault();lineMenu(e,+l.dataset.l)}});
 v.oncontextmenu=e=>{if(panned){e.preventDefault();panned=false}};
 v.addEventListener('pointerdown',e=>{
  if(e.button==2){panned=false;const sx=e.clientX,sy=e.clientY,l=v.scrollLeft,t=v.scrollTop;v.setPointerCapture(e.pointerId);
   v.onpointermove=ev=>{if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>4)panned=true;v.scrollLeft=l-(ev.clientX-sx);v.scrollTop=t-(ev.clientY-sy)};
   v.onpointerup=()=>{v.onpointermove=null;v.onpointerup=null};return}
  if(e.button!=0||(e.target!=v&&e.target!=st))return;
  clearSel();const r=v.getBoundingClientRect(),ox=v.scrollLeft+e.clientX-r.left,oy=v.scrollTop+e.clientY-r.top,rb=document.createElement('div');rb.className='rb';st.append(rb);v.setPointerCapture(e.pointerId);
  v.onpointermove=ev=>{const x=v.scrollLeft+ev.clientX-r.left,y=v.scrollTop+ev.clientY-r.top;rb.style.cssText='left:'+Math.min(ox,x)+'px;top:'+Math.min(oy,y)+'px;width:'+Math.abs(x-ox)+'px;height:'+Math.abs(y-oy)+'px'};
  v.onpointerup=ev=>{const x=v.scrollLeft+ev.clientX-r.left,y=v.scrollTop+ev.clientY-r.top,x0=Math.min(ox,x),x1=Math.max(ox,x),y0=Math.min(oy,y),y1=Math.max(oy,y);rb.remove();v.onpointermove=null;v.onpointerup=null;
   B().items.forEach(it=>{if(it.x<x1&&it.x+it.w>x0&&it.y<y1&&it.y+it.h>y0){msel.add(it);const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el)el.classList.add('sel')}})}})}

/* ---------- menus: + button, right-click on cards, tabs and world entries ---------- */
(function(){const s=document.createElement('style');s.textContent=`body{flex-direction:column}#wrap{flex:1;min-height:0;display:flex}#side{width:200px;flex:none;background:#e7e5df;border-right:1px solid var(--line);overflow:auto;padding:8px 6px}
#tabs{display:flex;flex-direction:column;flex-wrap:nowrap;gap:2px}#tabs button{width:100%;text-align:left;border:0;background:transparent;padding:8px 10px;border-radius:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tabs button:hover{background:#d8d5cc}#tabs button.on{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.18);font-weight:600}
#col{flex:1;min-width:0;display:flex;flex-direction:column}#menu{position:fixed;z-index:999999;min-width:200px;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);padding:4px}
#menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 12px;border-radius:5px}#menu button:hover{background:#e8eefc}#menu b{display:block;padding:6px 12px 2px;font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.5px}#menu hr{border:0;border-top:1px solid var(--line);margin:4px 0}`;document.head.append(s)})();
function closeMenu(){const m=document.getElementById('menu');if(m)m.remove()}
addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#menu')))closeMenu()},true);addEventListener('keydown',e=>{if(e.key=='Escape')closeMenu()});
function showMenu(x,y,items){closeMenu();const m=document.createElement('div');m.id='menu';
 items.forEach(i=>{if(i.sep){m.append(document.createElement('hr'));return}if(i.h){const b=document.createElement('b');b.textContent=i.h;m.append(b);return}const b=document.createElement('button');b.textContent=i.t;b.onclick=()=>{closeMenu();i.f()};m.append(b)});
 document.body.append(m);m.style.left=Math.max(4,Math.min(x,innerWidth-m.offsetWidth-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-m.offsetHeight-4))+'px'}
function addTab(type){const n=S.boards.filter(b=>b.type==type).length+1;S.boards.push(type=='plan'?{id:uid(),name:'Floor plan '+n,type,walls:[],labels:[],furn:[]}:type=='world'?{id:uid(),name:'World '+n,type,ents:[],links:[]}:{id:uid(),name:'Board '+n,type:'board',items:[]});S.cur=S.boards.length-1;hist=[];save();show()}
function plusMenu(btn){const r=btn.getBoundingClientRect(),ty=B().type,it=[];
 if(ty=='board')it.push({h:'Add to this board'},{t:'Note',f:()=>newItem('note')},{t:'Comment',f:()=>newItem('comment',{c:'#d6ecff'})},{t:'To-do list',f:()=>newItem('todo')},{t:'Heading',f:()=>newItem('head')},{t:'Document',f:()=>newItem('doc')},{t:'Table',f:()=>newItem('table')},{t:'Column',f:()=>newItem('col')},{t:'Color',f:()=>newItem('color')},{t:'Link card',f:()=>newItem('link')},{t:'Map',f:()=>newItem('map')},{t:'Sketch',f:()=>newItem('draw')},{t:'Sub-board',f:newBoardCard},{t:'Line between two cards',f:()=>startLine()},{sep:1},{h:'Files'},{t:'Image',f:()=>$('#fi').click()},{t:'Upload file, audio or video',f:uploadFile},{t:'Export this board as a web page',f:exportBoard},{sep:1},{h:'Import'},{t:'Pinterest board',f:impPin},{t:'Google Doc, Sheet or Slides',f:impG},{t:'Connect Google',f:gConnect});
 if(ty=='world')it.push({h:'Add to this world'},...Object.keys(WT).map(k=>({t:k[0].toUpperCase()+k.slice(1),f:()=>wNew(k)})));
 if(ty=='plan')it.push({h:'Add to this plan'},{t:'Another floor',f:addLevel},{t:'Stairs',f:()=>{fsel='Stairs';tool='furn';tools()}},{sep:1},{h:'Import'},{t:'Plan image (PNG or JPG)',f:impPlan},{t:'Space Planner export (DXF, pick one or more floors)',f:impSP},{t:'Other DXF drawing (lines only)',f:impDxf});
 it.push({sep:1},{h:'New tab'},{t:'Board',f:()=>addTab('board')},{t:'Floor plan',f:()=>addTab('plan')},{t:'World',f:()=>addTab('world')});showMenu(r.left,r.bottom+4,it)}
function ctxItem(it,d,e){const T=msel.has(it)?[...msel]:[it],n=T.length>1?' '+T.length+' cards':'';
 const items=[{t:'Duplicate'+n,f:()=>{T.forEach(o=>{const c=JSON.parse(JSON.stringify(o));c.id=uid();c.x+=30;c.y+=30;delete c.gdoc;delete c.last;B().items.push(c);$('#stage').append(mk(c))});save()}},
  {t:'Delete'+n,f:()=>{trashAdd(T);B().items=B().items.filter(i=>!T.includes(i));T.forEach(o=>{const el=document.querySelector('.it[data-id="'+o.id+'"]');if(el)el.remove()});msel.clear();sel=null;save()}},{sep:1},
  {t:'Bring to front',f:()=>{if(it.t!='col')d.style.zIndex=++Z}},{t:'Send to back',f:()=>{d.style.zIndex=0}}];
 if(['note','col','todo','doc','comment'].includes(it.t))items.push({sep:1},{h:'Color'},...COLN.map(([n,c])=>({t:n,f:()=>{it.c=c;d.style.background=c;d.classList.add('pc');save()}})),{t:'No color',f:()=>{it.c='';d.style.background='';d.classList.remove('pc');save()}});
 if(it.t=='note')items.push({sep:1},{t:it.gdoc?'Change linked Google Doc':'Link to a Google Doc',f:()=>linkDoc(it,{})});
 if(it.t=='table')items.push({sep:1},{t:'Remove last row',f:()=>{if(it.rows.length>1){it.rows.pop();save();rebuild(it)}}},{t:'Remove last column',f:()=>{if(it.rows[0].length>1){it.rows.forEach(r=>r.pop());save();rebuild(it)}}});
 if(it.t=='draw')items.push({sep:1},{t:'Clear sketch',f:()=>{it.src='';save();rebuild(it)}});
 items.push({sep:1},{t:'Draw a line to another card',f:()=>startLine(it)});
 showMenu(e.clientX,e.clientY,items)}
function tabMenu(e,i){e.preventDefault();const b=S.boards[i],mv=(a,c)=>{[S.boards[a],S.boards[c]]=[S.boards[c],S.boards[a]];S.cur=c;save();show()};
 showMenu(e.clientX,e.clientY,[{t:'Rename',f:()=>{const n=prompt('Rename',b.name);if(n){b.name=n;save();tabs()}}},
  {t:'Duplicate',f:()=>{lvSync();const c=JSON.parse(JSON.stringify(b));c.id=uid();c.name+=' copy';(c.items||[]).forEach(x=>{delete x.gdoc;delete x.last});S.boards.splice(i+1,0,c);S.cur=i+1;save();show()}},
  {t:'Export as web page',f:()=>{S.cur=i;save();show();setTimeout(exportBoard,60)}},{t:'Move up',f:()=>{if(i>0)mv(i,i-1)}},{t:'Move down',f:()=>{if(i<S.boards.length-1)mv(i,i+1)}},{sep:1},{t:'Delete',f:()=>delTab(i)}])}
function delTab(i){if(!confirm('Delete "'+S.boards[i].name+'"?'))return;S.boards.splice(i,1);if(!S.boards.length)S.boards.push({id:uid(),name:'Ideas',type:'board',items:[]});S.cur=Math.min(S.cur,S.boards.length-1);save();show()}

/* ---------- World: entry templates, secret notes, timeline ---------- */
const WF={character:['Age','Race or species','Role','Home'],place:['Region','Population','Ruler'],kingdom:['Ruler','Capital','Founded','Government'],item:['Owner','Origin','Powers'],event:['When','Where','Who was involved'],other:[]};
const wFields=e=>(WF[e.type]||[]).map(k=>`<label>${k}<input data-f="${k}" value="${esc((e.fields||{})[k]||'')}"></label>`).join('');
const wSecret=e=>`<label style="display:block">Secret notes (hide them with the Hide secrets button)<textarea id="wsec" ${wHide?'disabled placeholder="Hidden"':''}>${wHide?'':esc(e.secret||'')}</textarea></label>`;
function wTime(b,s){const L=b.ents.filter(e=>wHit(e)&&e.fields&&e.fields.When).map(e=>({e,n:parseFloat(String(e.fields.When).replace(/[^0-9.\-]/g,''))})).sort((a,c)=>(isNaN(a.n)?1e12:a.n)-(isNaN(c.n)?1e12:c.n)||String(a.e.fields.When).localeCompare(String(c.e.fields.When)));
 let h=`<g transform="translate(${wv.x},${wv.y}) scale(${wv.k})">`;
 if(!L.length)h+='<text x="40" y="60" font-size="14" fill="#5b6673">Give entries a When value (Event entries have one) and they appear here in order.</text>';
 else{h+=`<line x1="150" y1="30" x2="150" y2="${40+L.length*84}" stroke="#7a8794" stroke-width="3"/>`;L.forEach((o,i)=>{const e=o.e,y=60+i*84;h+=`<g data-id="${e.id}" style="cursor:pointer"><text x="130" y="${y+5}" text-anchor="end" font-size="13" fill="#5b6673">${esc(e.fields.When)}</text><circle cx="150" cy="${y}" r="${e.id==wsel?13:10}" fill="${WT[e.type]||WT.other}" stroke="#fff" stroke-width="3"/><text x="175" y="${y+5}" font-size="15" font-weight="600" fill="#17202b">${esc(e.name)}</text><text x="175" y="${y+22}" font-size="11" fill="#5b6673">${esc(e.tags.join(', '))}</text></g>`})}
 s.innerHTML=h+'</g>'}

/* ---------- Floor plan: floors, roof, ghost of other floors, DXF import ---------- */
function lvInit(){const p=B();if(!p.lv)p.lv=[{n:'Floor 1',walls:p.walls||[],labels:p.labels||[],furn:p.furn||[],polys:p.polys||[]}];p.cl=Math.min(p.cl||0,p.lv.length-1);const l=p.lv[p.cl];l.polys=l.polys||[];if(p.under){if(!l.under)l.under=p.under;delete p.under}p.walls=l.walls;p.labels=l.labels;p.furn=l.furn;p.polys=l.polys}
function lvSync(){const p=B();if(p.lv){const l=p.lv[p.cl||0];if(l){l.walls=p.walls;l.labels=p.labels;l.furn=p.furn||[];l.polys=p.polys||[]}}}
function lvAll(){lvSync();const p=B();return p.lv||[{walls:p.walls,furn:p.furn||[]}]}
function allWalls(){return lvAll().flatMap(l=>[...l.walls,...(l.polys||[]).filter(q=>q.k=='w').flatMap(q=>q.p.map(a=>({a,b:a})))])}
function addLevel(){lvInit();const p=B();lvSync();p.lv.push({n:'Floor '+(p.lv.length+1),walls:[],labels:[],furn:[]});p.cl=p.lv.length-1;hist=[];lvInit();save();tools();draw()}
function levelSel(){lvInit();const p=B(),s=document.createElement('select');s.style.cssText='padding:5px;border:1px solid var(--line);border-radius:6px';p.lv.forEach((l,i)=>s.add(new Option(l.n,i)));s.value=p.cl;s.onchange=()=>{lvSync();p.cl=+s.value;hist=[];lvInit();save();tools();draw()};$('#tools').append(s)}
function roofSel(){const p=B(),s=document.createElement('select');s.style.cssText='padding:5px;border:1px solid var(--line);border-radius:6px';['none','flat','gable'].forEach(k=>s.add(new Option('Roof: '+k,k)));s.value=p.roof||'none';s.onchange=()=>{p.roof=s.value;save();draw()};$('#tools').append(s)}
function ghost(g,T){const p=B();if(!p.lv||p.lv.length<2)return;lvSync();g.globalAlpha=.18;g.strokeStyle='#17202b';g.lineWidth=.12*V.s;p.lv.forEach((l,i)=>{if(i==p.cl)return;l.walls.forEach(w=>{const a=T(w.a),b=T(w.b);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()})});g.globalAlpha=1}
function impDxf(){if(B().type!='plan')return;const f=document.createElement('input');f.type='file';f.accept='.dxf';f.onchange=()=>{const r=new FileReader();r.onload=()=>{
 const k={mm:.001,cm:.01,m:1}[(prompt('What unit is the drawing in? Type mm, cm or m','mm')||'').trim().toLowerCase()];if(!k)return alert('Unit not recognised.');
 const L=r.result.split(/\r?\n/),SG=[];let c=null;
 const fl=()=>{if(!c)return;if(c.t=='LINE'){if(c.v.length==2)SG.push([c.v[0].slice(),c.v[1].slice()])}else{for(let j=0;j<c.v.length-1;j++)SG.push([c.v[j].slice(),c.v[j+1].slice()]);if(c.cl&&c.v.length>2)SG.push([c.v[c.v.length-1].slice(),c.v[0].slice()])}c=null};
 for(let i=0;i+1<L.length;i+=2){const code=L[i].trim(),v=L[i+1].trim();if(code=='0'){fl();if(v=='LINE'||v=='LWPOLYLINE')c={t:v,v:[],cl:0};continue}if(!c)continue;
  if(c.t=='LINE'){if(code=='10')c.v[0]=[+v,0];if(code=='20'&&c.v[0])c.v[0][1]=+v;if(code=='11')c.v[1]=[+v,0];if(code=='21'&&c.v[1])c.v[1][1]=+v}
  else{if(code=='10')c.v.push([+v,0]);if(code=='20'&&c.v.length)c.v[c.v.length-1][1]=+v;if(code=='70')c.cl=(+v)&1}}
 fl();if(!SG.length)return alert('No lines found. This importer reads LINE and LWPOLYLINE shapes from text (ASCII) DXF files.');
 let mx=1e18,my=1e18;SG.forEach(s=>s.forEach(q=>{q[0]*=k;q[1]*=-k;mx=Math.min(mx,q[0]);my=Math.min(my,q[1])}));
 snap();SG.slice(0,5000).forEach(s=>{const a=[+(s[0][0]-mx+1).toFixed(2),+(s[0][1]-my+1).toFixed(2)],b=[+(s[1][0]-mx+1).toFixed(2),+(s[1][1]-my+1).toFixed(2)];if(a[0]!=b[0]||a[1]!=b[1])B().walls.push({a,b,k:'w'})});
 save();draw();stat('Imported '+Math.min(SG.length,5000)+' lines as walls')};r.readAsText(f.files[0])};f.click()}

/* ---------- Light / dark mode ---------- */
(function(){const s=document.createElement('style');s.textContent=`.grip{font-size:11px;color:var(--mut);justify-content:flex-start;padding-left:8px}
html[data-theme=dark]{--ink:#e8ebef;--mut:#9aa5b1;--line:#3b4653;--paper:#1c2128;color-scheme:dark}
html[data-theme=dark] body{background:var(--paper);color:var(--ink)}
html[data-theme=dark] button,html[data-theme=dark] select,html[data-theme=dark] input,html[data-theme=dark] textarea{background:#2a323c;color:var(--ink);border-color:var(--line)}
html[data-theme=dark] header button{background:#2a323c}
html[data-theme=dark] #tools{background:#232a33}html[data-theme=dark] #tools button.on{background:var(--acc);color:#fff}
html[data-theme=dark] #side{background:#20262e}html[data-theme=dark] #tabs button{background:transparent}html[data-theme=dark] #tabs button:hover{background:#2c343f}html[data-theme=dark] #tabs button.on{background:#343d49}
html[data-theme=dark] #view{background:#1c2128 radial-gradient(#323a45 1px,transparent 1px) 0 0/24px 24px}
html[data-theme=dark] .it{background:#2a323c;border-color:var(--line)}html[data-theme=dark] .it.col{background:#252c35}html[data-theme=dark] .it.note{color:#17202b}html[data-theme=dark] .it.note textarea{color:#17202b;background:transparent}
html[data-theme=dark] .it textarea,html[data-theme=dark] .it input{background:transparent}html[data-theme=dark] .it img{background:#2a323c}
html[data-theme=dark] .grip{background:rgba(255,255,255,.08)}
html[data-theme=dark] #wsvg{background:#1c2128 radial-gradient(#323a45 1px,transparent 1px) 0 0/24px 24px}html[data-theme=dark] #wsvg text{fill:#e8ebef}
html[data-theme=dark] #wside{background:#232a33}html[data-theme=dark] .wl,html[data-theme=dark] .wi{border-color:var(--line)}html[data-theme=dark] .chip.on{background:var(--acc);color:#fff}
html[data-theme=dark] #menu{background:#2a323c}html[data-theme=dark] #menu button{background:transparent}html[data-theme=dark] #menu button:hover{background:#3a4552}
html[data-theme=dark] #c2{filter:invert(.92) hue-rotate(180deg)}html[data-theme=dark] #c3{filter:brightness(.78)}`;document.head.append(s);
 const KEY='lucid-theme';let t=localStorage.getItem(KEY)||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
 const b=document.createElement('button');b.id='theme';const ap=()=>{document.documentElement.dataset.theme=t;b.textContent=t=='dark'?'Light mode':'Dark mode'};
 b.onclick=()=>{t=t=='dark'?'light':'dark';localStorage.setItem(KEY,t);ap()};document.getElementById('drv').before(b);ap()})();

/* ---------- More card types (from the Milanote screenshot) ---------- */
const ek=(tag,o,p)=>{const e=document.createElement(tag);Object.assign(e,o||{});if(p)p.append(e);return e};
const COLN=[['Yellow','#fff6b8'],['Pink','#f4c2d7'],['Blue','#cfe6f7'],['Green','#d6efd2'],['Purple','#e0d4f5'],['White','#ffffff']];
addEventListener('DOMContentLoaded',()=>Object.assign(SIZE,{comment:[220,140],todo:[250,220],head:[340,56],table:[380,170],color:[170,150],bl:[150,160],doc:[330,380],draw:[320,230],file:[250,92],audio:[320,92],video:[380,260],map:[340,120]}));
function rebuild(it){const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el)el.replaceWith(mk(it));drawLines()}
function mkExtra(it,d,g){const t=it.t;if(it.c){d.style.background=it.c;d.classList.add('pc')}
 if(t=='comment'){g.textContent='Comment';const x=ek('textarea',{value:it.text||'',placeholder:'Write a comment'},d);x.oninput=()=>{it.text=x.value;save()}}
 if(t=='head'){const x=ek('input',{value:it.text||'',placeholder:'Heading'},d);x.style.cssText='font-size:26px;font-weight:700;flex:1';x.oninput=()=>{it.text=x.value;save()}}
 if(t=='doc'){const a=ek('input',{value:it.title||'',placeholder:'Document title'},d);a.style.fontWeight='700';a.oninput=()=>{it.title=a.value;save()};
  const bar=ek('div',{className:'tbar'},d);[['B','bold'],['I','italic'],['U','underline'],['Heading','formatBlock','h3'],['Text','formatBlock','p'],['Bullets','insertUnorderedList'],['Numbers','insertOrderedList']].forEach(([l,c,v])=>{const bt=ek('button',{textContent:l},bar);bt.onmousedown=e=>{e.preventDefault();document.execCommand(c,false,v||null);ed.dispatchEvent(new Event('input'))}});
  if(it.html==null)it.html=esc(it.text||'').replace(/\n/g,'<br>');const ed=ek('div',{className:'rt',contentEditable:'true'},d);ed.innerHTML=clean(it.html);ed.oninput=()=>{it.html=clean(ed.innerHTML);it.text=ed.innerText;save()}}
 if(t=='todo'){it.items=it.items||[{t:'',d:0}];const a=ek('input',{value:it.text||'',placeholder:'To-do list'},d);a.style.fontWeight='700';a.oninput=()=>{it.text=a.value;save()};const w=ek('div',{className:'todo'},d);
  const rd=foc=>{w.innerHTML='';it.items.forEach((x,i)=>{const r=ek('div',{className:'tr'},w),c=ek('input',{type:'checkbox',checked:!!x.d},r),ti=ek('input',{value:x.t,placeholder:'To-do',className:'tt'},r);ti.style.textDecoration=x.d?'line-through':'';
   c.onchange=()=>{x.d=c.checked?1:0;ti.style.textDecoration=x.d?'line-through':'';save()};ti.oninput=()=>{x.t=ti.value;save()};
   ti.onkeydown=e=>{if(e.key=='Enter'){it.items.splice(i+1,0,{t:'',d:0});save();rd(i+1)}else if(e.key=='Backspace'&&!ti.value&&it.items.length>1){e.preventDefault();it.items.splice(i,1);save();rd(Math.max(0,i-1))}}});
   if(foc!=null){const q=w.querySelectorAll('.tt')[foc];if(q)q.focus()}};rd()}
 if(t=='table'){it.rows=it.rows||[['','',''],['','','']];const w=ek('div',{className:'tbl'},d),tb=ek('table',{},w);it.rows.forEach((r,ri)=>{const tr=ek('tr',{},tb);r.forEach((v,ci)=>{const x=ek('input',{value:v},ek('td',{},tr));x.oninput=()=>{it.rows[ri][ci]=x.value;save()}})});
  const bar=ek('div',{className:'tbar'},d);ek('button',{textContent:'+ Row',onclick:()=>{it.rows.push(it.rows[0].map(()=>''));save();rebuild(it)}},bar);ek('button',{textContent:'+ Column',onclick:()=>{it.rows.forEach(r=>r.push(''));save();rebuild(it)}},bar)}
 if(t=='color'){it.hex=it.hex||'#c56b9a';const s=ek('input',{type:'color',value:it.hex},d);s.style.cssText='width:100%;height:70px;padding:0;border:0;cursor:pointer';s.oninput=()=>{it.hex=s.value;hx.textContent=s.value;save()};
  const n=ek('input',{value:it.text||'',placeholder:'Color name'},d);n.oninput=()=>{it.text=n.value;save()};const hx=ek('div',{textContent:it.hex},d);hx.style.cssText='padding:0 8px 6px;font-size:12px;color:var(--mut)'}
 if(t=='bl'){d.classList.add('bl');const b=S.boards.find(x=>x.id==it.target);const tile=ek('div',{className:'tile',textContent:b?(b.name||'?')[0].toUpperCase():'?'},d);tile.style.background=['#8ec5e6','#a8d8d0','#e6a9c4','#d9c08a','#b9b0e0'][(it.id.charCodeAt(0)||0)%5];
  ek('div',{className:'tname',textContent:b?b.name:'(deleted board)'},d);ek('div',{className:'tcnt',textContent:b?(b.items||[]).length+' cards':''},d);d.style.cursor='pointer';d.onclick=e=>{if(b&&!e.target.closest('.grip')){S.cur=S.boards.indexOf(b);hist=[];save();show()}}}
 if(t=='draw'){const c=ek('canvas',{width:it.w*2,height:(it.h-20)*2},d);c.style.cssText='flex:1;min-height:0;width:100%;background:#fff;cursor:crosshair;touch-action:none';const x=c.getContext('2d');x.lineWidth=3;x.lineCap='round';x.strokeStyle='#17202b';
  if(it.src){const im=new Image();im.onload=()=>x.drawImage(im,0,0,c.width,c.height);im.src=it.src}
  const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};let dn=0;
  c.onpointerdown=e=>{if(e.button!=0)return;dn=1;c.setPointerCapture(e.pointerId);const p=pt(e);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+.1,p[1]);x.stroke()};
  c.onpointermove=e=>{if(!dn)return;const p=pt(e);x.lineTo(p[0],p[1]);x.stroke()};c.onpointerup=()=>{if(dn){dn=0;it.src=c.toDataURL('image/png');save()}}}
 if(t=='file'){const a=ek('div',{textContent:it.name||'file'},d);a.style.cssText='padding:8px;font-weight:600;overflow:hidden;text-overflow:ellipsis';const l=ek('a',{textContent:'Save a copy',href:it.src,download:it.name||'file'},d);l.style.cssText='padding:0 8px 8px;color:var(--acc)'}
 if(t=='audio'||t=='video'){const n=ek('div',{textContent:it.name||t},d);n.style.cssText='padding:4px 8px;font-size:12px';const m=ek(t,{src:it.src,controls:true},d);m.style.cssText='width:100%;flex:1;min-height:0'}
 if(t=='map'){const x=ek('input',{value:it.text||'',placeholder:'Address or place'},d);x.oninput=()=>{it.text=x.value;save()};const r=ek('div',{className:'tbar'},d);
  ek('button',{textContent:'Show map',onclick:()=>showMap(it)},r);ek('button',{textContent:'Open in Google Maps',onclick:()=>{if(x.value.trim())open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.value.trim()),'_blank')}},r);
  if(it.lat!=null){const f=ek('iframe',{src:'https://www.openstreetmap.org/export/embed.html?bbox='+[it.lon-.012,it.lat-.007,it.lon+.012,it.lat+.007].join('%2C')+'&layer=mapnik&marker='+it.lat+'%2C'+it.lon},d);f.style.cssText='flex:1;min-height:0;border:0;width:100%'}}}
function uploadFile(){const f=document.createElement('input');f.type='file';f.multiple=true;f.onchange=()=>[...f.files].forEach((file,i)=>{if(file.type.startsWith('image/'))return addImg(file,80+i*30,60+i*30);if(file.size>3e6)return alert(file.name+' is over 3 MB, so it was not added.');
 const r=new FileReader();r.onload=()=>newItem(file.type.startsWith('audio/')?'audio':file.type.startsWith('video/')?'video':'file',{src:r.result,name:file.name,x:80+i*30,y:60+i*30});r.readAsDataURL(file)});f.click()}
function newBoardCard(){const n=prompt('Name for the new sub-board','Board '+(S.boards.length+1));if(!n)return;const nb={id:uid(),name:n,type:'board',items:[],lines:[],parent:B().id};S.boards.push(nb);newItem('bl',{target:nb.id});tabs()}

/* ---------- Lines (arrows) between cards ---------- */
let lineSt=0,lineFrom=null;
function startLine(from){lineSt=from?2:1;lineFrom=from||null;stat(from?'Click the card to connect to (Esc cancels)':'Click the first card, then the second (Esc cancels)')}
addEventListener('pointerdown',e=>{if(!lineSt)return;const el=e.target.closest&&e.target.closest('.it');if(!el){lineSt=0;lineFrom=null;return}e.preventDefault();e.stopPropagation();const it=B().items.find(x=>x.id==el.dataset.id);
 if(lineSt==1){lineFrom=it;lineSt=2;stat('Now click the second card');return}if(it&&it!=lineFrom){(B().lines=B().lines||[]).push({a:lineFrom.id,b:it.id,arrow:1,dash:0});save();stat('Line added')}lineSt=0;lineFrom=null},true);
addEventListener('keydown',e=>{if(e.key=='Escape'){lineSt=0;lineFrom=null}});
function edge(A,C){const cx=A.x+A.w/2,cy=A.y+A.h/2,dx=C.x+C.w/2-cx,dy=C.y+C.h/2-cy;if(!dx&&!dy)return[cx,cy];const k=Math.min(dx?(A.w/2+4)/Math.abs(dx):1e9,dy?(A.h/2+4)/Math.abs(dy):1e9);return[cx+dx*k,cy+dy*k]}
function drawLines(){const st=document.getElementById('stage');if(!st||B().type!='board')return;let sv=st.querySelector('#lines');if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='lines';sv.style.cssText='position:absolute;left:0;top:0;width:4000px;height:3000px;pointer-events:none;z-index:1';st.prepend(sv)}
 const b=B();b.lines=(b.lines||[]).filter(l=>b.items.some(x=>x.id==l.a)&&b.items.some(x=>x.id==l.b));
 let h='<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>';
 b.lines.forEach((l,i)=>{const A=b.items.find(x=>x.id==l.a),C=b.items.find(x=>x.id==l.b),p=edge(A,C),q=edge(C,A);
  h+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="currentColor" stroke-width="2.5" ${l.dash?'stroke-dasharray="8 6"':''} ${l.arrow?'marker-end="url(#ah)"':''}/><line data-l="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="transparent" stroke-width="16" style="pointer-events:stroke;cursor:pointer"/>`});sv.innerHTML=h}
function lineMenu(e,i){const l=B().lines[i];showMenu(e.clientX,e.clientY,[{t:l.dash?'Make solid':'Make dashed (unsure)',f:()=>{l.dash=l.dash?0:1;save()}},{t:l.arrow?'Remove arrowhead':'Add arrowhead',f:()=>{l.arrow=l.arrow?0:1;save()}},{sep:1},{t:'Delete line',f:()=>{B().lines.splice(i,1);save()}}])}

/* ---------- Board undo / redo and search ---------- */
const BHS=new Map(),SRC={};let bt=null;
const hsOf=()=>{const id=B().id;if(!BHS.has(id))BHS.set(id,{u:[],r:[],last:null});return BHS.get(id)};
function bsched(){drawLines();clearTimeout(bt);bt=setTimeout(bsnap,450)}
function bsnap(){const p=B();if(p.type!='board')return;const h=hsOf();const j=JSON.stringify({i:p.items.map(i=>{if(i.src&&i.t!='draw'){SRC[i.id]=i.src;const c={...i};delete c.src;c.hs=1;return c}return i}),l:p.lines||[]});if(j==h.last)return;if(h.last!==null){h.u.push(h.last);if(h.u.length>60)h.u.shift();h.r=[]}h.last=j}
function brestore(j){const d=JSON.parse(j),p=B();p.items=d.i.map(i=>{if(i.hs){i.src=SRC[i.id];delete i.hs}return i});p.lines=d.l;save();showBoard()}
function bundo(){bsnap();const h=hsOf();if(!h.u.length)return;h.r.push(h.last);h.last=h.u.pop();brestore(h.last)}
function bredo(){const h=hsOf();if(!h.r.length)return;h.u.push(h.last);h.last=h.r.pop();brestore(h.last)}
addEventListener('keydown',e=>{if(B().type!='board'||/INPUT|TEXTAREA/.test(document.activeElement.tagName)||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();if(k=='z'){e.preventDefault();e.shiftKey?bredo():bundo()}else if(k=='y'){e.preventDefault();bredo()}});
function boardSearch(){const q=(document.getElementById('srch').value||'').toLowerCase();document.querySelectorAll('.it').forEach(el=>{const it=B().items.find(x=>x.id==el.dataset.id);const hay=it?JSON.stringify(it,(k,v)=>k=='src'?undefined:v).toLowerCase():'';el.style.opacity=!q||hay.includes(q)?1:.2})}
(function(){const s=document.createElement('style');s.textContent=`header{background:var(--paper);color:var(--ink);border-bottom:1px solid var(--line)}header button{background:#fff;color:var(--ink);border-color:var(--line)}#stat{color:#fff}
#srch{padding:5px 9px;border:1px solid var(--line);border-radius:6px;min-width:170px;background:#fff;color:var(--ink);font:inherit}#menu{max-height:80vh;overflow:auto}
.it.head,.it.bl{background:transparent;border:0;box-shadow:none}.it.head .grip,.it.bl .grip{background:transparent}.it.bl{resize:none;align-items:center}.tile{width:84px;height:84px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:40px;color:#17202b;margin-top:6px}.tname{font-weight:600;margin-top:6px;text-align:center}.tcnt{font-size:12px;color:var(--mut)}
.todo{flex:1;overflow:auto;padding:0 8px 8px}.tr{display:flex;align-items:center;gap:6px}.tr input[type=checkbox]{width:auto;padding:0;flex:none}.tr .tt{padding:4px;flex:1}
.tbl{flex:1;overflow:auto}.tbl table{border-collapse:collapse;width:100%}.tbl td{border:1px solid var(--line);padding:0}.tbl td input{padding:5px;width:100%}.tbar{padding:4px 8px;display:flex;gap:6px}.tbar button{padding:2px 8px}
#lines{color:#56606b}html[data-theme=dark] #lines{color:#cfd6de}html[data-theme=dark] header{background:#20262e}html[data-theme=dark] header button,html[data-theme=dark] #srch{background:#2a323c}html[data-theme=dark] .it.pc input,html[data-theme=dark] .it.pc textarea{color:#17202b}`;document.head.append(s);
 const i=document.createElement('input');i.id='srch';i.placeholder='Search this board';i.oninput=boardSearch;document.getElementById('theme').before(i)})();

/* ---------- v1.8: trash, breadcrumbs, rich text, map lookup, export ---------- */
function clean(h){const t=document.createElement('template');t.innerHTML=String(h||'');t.content.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n=>n.remove());t.content.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name)})});return t.innerHTML}
async function showMap(it){const q=(it.text||'').trim();if(!q)return;stat('Finding that place...');try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q)),j=await r.json();if(!j.length)return stat('Place not found',1);
 it.lat=+j[0].lat;it.lon=+j[0].lon;it.w=Math.max(it.w,360);it.h=Math.max(it.h,320);save();rebuild(it);stat('Map ready')}catch(e){stat('Could not load the map (needs internet)',1)}}
function trashAdd(L){S.trash=S.trash||[];L.forEach(i=>S.trash.push({b:B().id,it:JSON.parse(JSON.stringify(i)),d:Date.now()}));while(S.trash.length>30)S.trash.shift()}
function trashMenu(btn){const L=S.trash||[],r=btn.getBoundingClientRect(),lab=i=>String(i.text||i.title||i.name||i.t).slice(0,28);
 const items=L.length?L.slice().reverse().slice(0,15).map(x=>({t:'Restore: '+lab(x.it),f:()=>{const b=S.boards.find(b=>b.id==x.b&&b.type=='board')||(B().type=='board'?B():null);if(!b)return alert('Open a board first.');b.items.push(x.it);S.trash.splice(S.trash.indexOf(x),1);S.cur=S.boards.indexOf(b);save();show()}})).concat([{sep:1},{t:'Empty trash',f:()=>{if(confirm('Permanently delete everything in the trash?')){S.trash=[];save()}}}]):[{h:'Trash is empty'}];showMenu(r.left,r.bottom+4,items)}
function bchain(b){const c=[b];let g=0;while(c[0].parent&&g++<20){const p=S.boards.find(x=>x.id==c[0].parent);if(!p)break;c.unshift(p)}return c}
function bdepth(b){return bchain(b).length-1}
function crumbs(add){const c=bchain(B());if(c.length<2)return;const t=document.getElementById('tools');c.forEach((b,i)=>{if(i<c.length-1){add(b.name,()=>{S.cur=S.boards.indexOf(b);hist=[];save();show()});t.insertAdjacentHTML('beforeend','<span class="hint">/</span>')}else t.insertAdjacentHTML('beforeend','<b>'+esc(b.name)+'</b>')});t.insertAdjacentHTML('beforeend','<span class="sep"></span>')}
function exportBoard(){if(B().type!='board')return alert('Open a board first.');const st=document.getElementById('stage');if(!st)return;const cl=st.cloneNode(true);
 cl.querySelectorAll('input,textarea').forEach(e=>{if(e.tagName=='TEXTAREA')e.textContent=e.value;else e.setAttribute('value',e.value);e.setAttribute('readonly','');e.removeAttribute('placeholder')});
 cl.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));cl.querySelectorAll('.grip button,.tbar,.rb').forEach(e=>e.remove());
 const oc=[...st.querySelectorAll('canvas')];cl.querySelectorAll('canvas').forEach((c,i)=>{const im=document.createElement('img');im.src=oc[i].toDataURL();im.style.cssText=c.style.cssText;c.replaceWith(im)});
 cl.querySelectorAll('.it').forEach(e=>{e.style.resize='none';e.style.cursor='default'});
 const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
 const html='<!doctype html><html data-theme="'+(document.documentElement.dataset.theme||'light')+'"><head><meta charset="utf-8"><title>'+esc(B().name)+'</title><style>'+css+'\nbody{display:block;overflow:auto;height:auto}</style></head><body><div id="view" style="position:static;overflow:visible">'+cl.outerHTML+'</div></body></html>';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=B().name.replace(/[^\w\-]+/g,'-')+'.html';a.click();stat('Exported '+B().name+' as a web page')}
(function(){const s=document.createElement('style');s.textContent='.rt{flex:1;overflow:auto;padding:8px;outline:0}.rt h3{margin:.4em 0}.rt ul,.rt ol{margin:.3em 0;padding-left:1.4em}';document.head.append(s)})();

/* ---------- v1.9: blueprint image overlay (opacity, move, scale) ---------- */
function curUnder(){const p=B();if(p.type!='plan')return null;lvInit();return p.lv[p.cl].under||null}
function impPlan(file){const go=f=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,2400/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const wd=parseFloat(prompt('How wide is this plan in real life, in meters? (you can fix the scale later with Set scale)','10'))||10;lvInit();const p=B();p.lv[p.cl].under={src:c.toDataURL('image/jpeg',.88),x:Math.round((-V.ox/V.s+.5)*10)/10,y:Math.round((-V.oy/V.s+.5)*10)/10,w:wd,op:.5,mul:true};tool='imgmove';save();tools();draw()};im.src=r.result};r.readAsDataURL(f)};
 if(typeof File!='undefined'&&file instanceof File){go(file);return}const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(f.files[0])go(f.files[0])};f.click()}
function underDraw(g){const u=curUnder();if(!u||u.hide)return;let im=UC[u.src];if(!im){im=UC[u.src]=new Image();im.onload=draw;im.src=u.src;return}if(!im.complete)return;
 g.globalAlpha=u.op==null?.5:u.op;if(u.mul!==false)g.globalCompositeOperation='multiply';g.drawImage(im,V.ox+u.x*V.s,V.oy+u.y*V.s,u.w*V.s,u.w*V.s*im.height/im.width);g.globalCompositeOperation='source-over';g.globalAlpha=1}
function imgTools(add){const u=curUnder();add(u?'Replace image':'Import image',impPlan);if(!u)return;const t=document.getElementById('tools');
 const lab=document.createElement('label');lab.style.cssText='display:flex;align-items:center;gap:6px;font-size:12px';lab.append('Opacity');const r=document.createElement('input');r.type='range';r.min=5;r.max=100;r.value=Math.round((u.op==null?.5:u.op)*100);r.style.cssText='width:110px;padding:0';r.oninput=()=>{u.op=r.value/100;draw()};r.onchange=()=>save();lab.append(r);t.append(lab);
 add('Move image',()=>{tool='imgmove';calA=null;tools()},tool=='imgmove');add('Set scale',()=>{tool='imgcal';calA=null;stat('Click two points on the image whose real distance you know');tools()},tool=='imgcal');
 add('Set width',()=>{const v=parseFloat(prompt('New width of the image in meters',u.w.toFixed(2)));if(v>0){u.w=v;save();draw()}});
 add(u.mul===false?'Blend: off':'Blend: on',()=>{u.mul=u.mul===false;save();tools();draw()}).title='When on, white parts of the image become see-through';
 add(u.hide?'Show image':'Hide image',()=>{u.hide=!u.hide;save();tools();draw()});add('Remove image',()=>{if(confirm('Remove the image from this floor?')){lvInit();delete B().lv[B().cl].under;tool='wall';save();tools();draw()}})}
let calA=null;
function imgCal(w){const u=curUnder();if(!u)return;if(!calA){calA=[w[0],w[1]];stat('Now click the second point (Esc cancels)');draw();return}const d=Math.hypot(w[0]-calA[0],w[1]-calA[1]);if(d<.05)return;
 const real=parseFloat(prompt('Real distance between the two points, in meters?','3'));if(real>0){const k=real/d;u.x=calA[0]-(calA[0]-u.x)*k;u.y=calA[1]-(calA[1]-u.y)*k;u.w*=k;save();stat('Image scaled')}calA=null;draw()}
function calDraw(g,T){if(!calA)return;const t=T(calA);g.fillStyle='#d9342b';g.beginPath();g.arc(t[0],t[1],6,0,6.3);g.fill()}
addEventListener('keydown',e=>{if(e.key=='Escape'&&calA){calA=null;draw()}});
addEventListener('paste',e=>{if(B().type!='plan')return;const f=[...((e.clipboardData||{}).files||[])].find(f=>f.type.startsWith('image/'));if(f)impPlan(f)});
addEventListener('dragover',e=>{if(B().type=='plan'&&e.target.closest&&e.target.closest('#plan'))e.preventDefault()});
addEventListener('drop',e=>{if(B().type!='plan'||!(e.target.closest&&e.target.closest('#plan')))return;const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();impPlan(f)}});

/* ---------- v1.9: filled shapes (walls, rooms, doors, windows) and Space Planner import ---------- */
function drawPolys(g,T){const col={r:'rgba(200,170,130,.25)',w:'#17202b',d:'rgba(201,138,43,.85)',n:'rgba(110,170,225,.7)',f:'#8a8f96'};
 (B().polys||[]).forEach(q=>{if(q.p.length<2)return;g.beginPath();q.p.forEach((a,i)=>{const t=T(a);i?g.lineTo(t[0],t[1]):g.moveTo(t[0],t[1])});
  if(q.k=='a'){g.strokeStyle='#8a6a2a';g.lineWidth=1;g.stroke();return}g.closePath();g.fillStyle=col[q.k]||'#555';g.fill();if(q.k!='w'&&q.k!='r'){g.strokeStyle='#4a5662';g.lineWidth=1;g.stroke()}})}
function inPoly(pt,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>pt[1])!=(P[j][1]>pt[1])&&pt[0]<(P[j][0]-P[i][0])*(pt[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
function erasePoly(w){const L=B().polys||[];let bi=-1,ba=1e18;L.forEach((q,i)=>{if(q.k=='a'||!inPoly(w,q.p))return;const a=Math.abs(q.p.reduce((s,p,j)=>{const b=q.p[(j+1)%q.p.length];return s+p[0]*b[1]-b[0]*p[1]},0));if(a<ba){ba=a;bi=i}});if(bi<0)return false;L.splice(bi,1);return true}
function polyFaces(F,q,o){const P=q.p;if(q.k=='a'||P.length<3)return;
 const spec={w:[[0,2.6,[232,228,218],1]],f:[[0,1,[170,172,176],1]],d:[],r:[[0,.02,[200,172,140],1]],n:[[0,.9,[232,228,218],1],[2.1,2.6,[232,228,218],1],[.9,2.1,[110,170,225],.35]]}[q.k]||[];
 const area=P.reduce((s,a,i)=>{const b=P[(i+1)%P.length];return s+a[0]*b[1]-b[0]*a[1]},0),sg=area>0?1:-1;
 spec.forEach(([y0,y1,col,al])=>{if(q.k!='r')for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;F.push({p:[[a[0],o+y0,a[1]],[b[0],o+y0,b[1]],[b[0],o+y1,b[1]],[a[0],o+y1,a[1]]],n:[sg*dz/l,0,-sg*dx/l],col,al})}
  F.push({p:P.map(a=>[a[0],o+y1,a[1]]),n:[0,1,0],col,al,pr:q.k=='r'?1:0})})}
const SPK={1:.0254,2:.3048,4:.001,5:.01,6:1},SPL={SP_WALLS:'w',SP_DOORS:'d',SP_WINDOWS:'n',SP_ROOMS:'r',SP_FENCES:'f',SP_RAILINGS:'f'};
function parseSP(t){const L=t.split(/\r?\n/),P=[];for(let i=0;i+1<L.length;i+=2)P.push([L[i].trim(),L[i+1].trim()]);
 let sec='',blk=null,cur=null,hv=null;const ents=[],blocks={},hdr={};
 for(let i=0;i<P.length;i++){const c=P[i][0],v=P[i][1];
  if(c=='0'&&v=='SECTION'){sec=(P[i+1]||[])[1]||'';continue}if(c=='0'&&v=='ENDSEC'){sec='';cur=null;continue}
  if(sec=='HEADER'){if(c=='9')hv=v;else if(hv=='$INSUNITS'&&c=='70'){hdr.units=+v;hv=null}continue}
  if(sec!='ENTITIES'&&sec!='BLOCKS')continue;
  if(c=='0'){if(v=='BLOCK'){blk={g:[],e:[]};cur=blk;continue}if(v=='ENDBLK'){if(blk){const nm=(blk.g.find(x=>x[0]=='2')||[])[1];if(nm!=null)blocks[nm]=blk.e}blk=null;cur=null;continue}cur={t:v,g:[]};(sec=='ENTITIES'?ents:(blk?blk.e:[])).push(cur);continue}
  if(cur)cur.g.push([c,v])}
 return{hdr,ents,blocks}}
function blockBox(es){let a=1e18,b=1e18,c=-1e18,d=-1e18;const add=(x,y)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)};
 (es||[]).forEach(e=>{const g=k=>{const x=e.g.find(z=>z[0]==k);return x?+x[1]:null};
  if(e.t=='LINE'){add(g('10'),g('20'));add(g('11'),g('21'))}else if(e.t=='CIRCLE'||e.t=='ARC'){add(g('10')-g('40'),g('20')-g('40'));add(g('10')+g('40'),g('20')+g('40'))}
  else if(e.t=='LWPOLYLINE'){let x=null;e.g.forEach(([k,v])=>{if(k=='10')x=+v;else if(k=='20'&&x!=null){add(x,+v);x=null}})}});
 return a<1e17&&c>a&&d>b?[a,b,c,d]:null}
const spH=n=>/bed/.test(n)?.55:/sofa|couch/.test(n)?.8:/table|desk|counter|island/.test(n)?.75:/chair|stool|bench/.test(n)?.5:/storage|cabinet|wardrobe|closet|shelf|fridge|bookcase|pantry|tall|stair/.test(n)?1.8:/bath|tub|shower/.test(n)?.55:.8;
function spShapes(d,k){const o={polys:[],labels:[],furn:[]},X=v=>+v*k,Y=v=>-v*k,gv=(e,c)=>{const x=e.g.find(a=>a[0]==c);return x&&x[1]};
 d.ents.forEach(e=>{const L=gv(e,'8')||'';
  if(e.t=='LWPOLYLINE'&&SPL[L]){const v=[];let x=null;e.g.forEach(([c,val])=>{if(c=='10')x=+val;else if(c=='20'&&x!=null){v.push([X(x),Y(val)]);x=null}});if(v.length>=3)o.polys.push({k:SPL[L],p:v});else if(v.length==2&&(L=='SP_DOORS'||L=='SP_WINDOWS'))o.polys.push({k:'a',p:v})}
  else if(e.t=='ARC'&&L=='SP_DOORS'){const cx=+gv(e,'10'),cy=+gv(e,'20'),r=+gv(e,'40'),s=+gv(e,'50');let t=+gv(e,'51');if(t<s)t+=360;const p=[];for(let i=0;i<=12;i++){const a=(s+(t-s)*i/12)*Math.PI/180;p.push([X(cx+r*Math.cos(a)),Y(cy+r*Math.sin(a))])}o.polys.push({k:'a',p})}
  else if(e.t=='TEXT'&&L=='SP_ROOM_LABELS'){let t=(gv(e,'1')||'').replace(/\\+U\+([0-9A-F]{4})/gi,(m,h)=>String.fromCharCode(parseInt(h,16)));const m=t.match(/^([\d.,]+)\s*ft\u00B2$/);if(m)t=(parseFloat(m[1].replace(/,/g,''))*0.092903).toFixed(1)+' m\u00B2';
   o.labels.push({x:X(gv(e,'11')||gv(e,'10')),y:Y(gv(e,'21')||gv(e,'20')),t})}
  else if(e.t=='INSERT'&&(L=='SP_FURNITURE'||L=='SP_STAIRS')){const nm=gv(e,'2'),bb=blockBox(d.blocks[nm]);if(!bb)return;const rot=+(gv(e,'50')||0),th=rot*Math.PI/180,sx=+(gv(e,'41')||1),sy=+(gv(e,'42')||1),cx=(bb[0]+bb[2])/2*sx,cy=(bb[1]+bb[3])/2*sy;
   const wx=+gv(e,'10')+cx*Math.cos(th)-cy*Math.sin(th),wy=+gv(e,'20')+cx*Math.sin(th)+cy*Math.cos(th);let w=(bb[2]-bb[0])*Math.abs(sx)*k,dd=(bb[3]-bb[1])*Math.abs(sy)*k;if(Math.round(rot/90)%2)[w,dd]=[dd,w];if(w<.05||dd<.05)return;
   const nice=L=='SP_STAIRS'?'Stairs':String(nm).replace(/^SP_/,'').replace(/_[0-9a-f]{8}$/i,'').replace(/_/g,' ').toLowerCase().replace(/^./,c=>c.toUpperCase());o.furn.push({k:nice,x:X(wx),y:Y(wy),w,d:dd,h:L=='SP_STAIRS'?2.7:spH(nice.toLowerCase())})}});
 return o}
function impSP(){const f=document.createElement('input');f.type='file';f.accept='.dxf';f.multiple=true;f.onchange=async()=>{const fs=[...f.files];if(!fs.length)return;const rank=n=>/ground|floor_?1\b|first|level_?0/i.test(n)?0:1;fs.sort((a,b)=>rank(a.name)-rank(b.name)||a.name.localeCompare(b.name));
 try{const D=[];for(const file of fs)D.push({name:file.name,d:parseSP(await file.text())});spBuild(D)}catch(e){alert('Could not read that DXF file: '+e.message)}};f.click()}
function spBuild(D){const p=B();if(p.type!='plan')return;lvInit();lvSync();
 const R=D.map(x=>Object.assign(spShapes(x.d,SPK[x.d.hdr.units]||.0254),{name:x.name}));if(!R.some(r=>r.polys.length||r.furn.length))return alert('No Space Planner shapes were found in that file.');
 let mx=1e18,my=1e18,Mx=0,My=0;R.forEach(r=>{r.polys.forEach(q=>q.p.forEach(a=>{mx=Math.min(mx,a[0]);my=Math.min(my,a[1])}));r.furn.forEach(f=>{mx=Math.min(mx,f.x);my=Math.min(my,f.y)})});
 const sx=v=>+(v-mx+1).toFixed(2),sy=v=>+(v-my+1).toFixed(2);let pre=D[0].name;D.forEach(x=>{while(!x.name.startsWith(pre))pre=pre.slice(0,-1)});if(D.length<2)pre='';
 const empty=!p.walls.length&&!p.polys.length&&!p.furn.length,first=empty?p.cl:p.lv.length;
 R.forEach((r,i)=>{const L={n:(r.name.slice(pre.length).replace(/\.dxf$/i,'').replace(/_/g,' ').trim()||r.name.replace(/\.dxf$/i,'').replace(/_/g,' ')),walls:[],
  labels:r.labels.map(l=>({x:sx(l.x),y:sy(l.y),t:l.t})),furn:r.furn.map(f=>({k:f.k,x:sx(f.x),y:sy(f.y),w:+f.w.toFixed(2),d:+f.d.toFixed(2),h:f.h})),polys:r.polys.map(q=>({k:q.k,p:q.p.map(a=>[sx(a[0]),sy(a[1])])}))};
  r.polys.forEach(q=>q.p.forEach(a=>{Mx=Math.max(Mx,sx(a[0]));My=Math.max(My,sy(a[1]))}));
  if(i==0&&empty)Object.assign(p.lv[p.cl],L);else p.lv.push(L)});
 p.cl=first;lvInit();hist=[];const c=document.getElementById('c2'),cw=(c&&c.clientWidth)||800,ch=(c&&c.clientHeight)||600;V.s=Math.max(8,Math.min(60,Math.min(cw/(Mx+2),ch/(My+2))));V.ox=20;V.oy=20;
 save();tools();draw();stat('Imported '+R.length+' floor'+(R.length>1?'s':'')+' from Space Planner')}
