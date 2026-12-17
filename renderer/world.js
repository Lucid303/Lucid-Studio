(function(){const s=document.createElement('style');s.textContent=`#world{position:absolute;inset:0;display:flex}#wsvg{flex:1;min-width:0;background:#eceae3 radial-gradient(#cfcabd 1px,transparent 1px) 0 0/24px 24px;touch-action:none;cursor:grab}
#wside{width:330px;flex:none;overflow:auto;background:#fff;border-left:1px solid var(--line);padding:12px}#wside input,#wside select,#wside textarea{width:100%;font:inherit;padding:6px;border:1px solid var(--line);border-radius:6px;margin:3px 0 8px}
#wside textarea{min-height:160px;resize:vertical}.chip{display:inline-block;padding:2px 9px;margin:2px;border-radius:99px;border:1px solid var(--line);cursor:pointer;font-size:12px}.chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.wl{display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px solid #eee;font-size:13px}.wl a{cursor:pointer;color:var(--acc)}.wi{cursor:pointer;padding:5px 0;border-bottom:1px solid #eee}`;document.head.append(s);
 if(window.api)window.prompt=(m,d)=>api.prompt(m,d)})();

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
function impPlan(){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const w=parseFloat(prompt('How wide is this plan in real life, in meters?','10'));if(w>0){B().under={src:r.result,w};save();draw()}};r.readAsDataURL(f.files[0])};f.click()}
const UC={};function underDraw(g){const u=B().under;if(!u)return;let im=UC[u.src];if(!im){im=UC[u.src]=new Image();im.onload=draw;im.src=u.src;return}if(!im.complete)return;g.globalAlpha=.55;g.drawImage(im,V.ox,V.oy,u.w*V.s,u.w*V.s*im.height/im.width);g.globalAlpha=1}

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
function boardMouse(v,st){msel.clear();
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
 if(ty=='board')it.push({h:'Add to this board'},{t:'Note',f:()=>newItem('note')},{t:'Image',f:()=>$('#fi').click()},{t:'Link card',f:()=>newItem('link')},{t:'Column',f:()=>newItem('col')},{sep:1},{h:'Import'},{t:'Pinterest board',f:impPin},{t:'Google Doc, Sheet or Slides',f:impG},{t:'Connect Google',f:gConnect});
 if(ty=='world')it.push({h:'Add to this world'},...Object.keys(WT).map(k=>({t:k[0].toUpperCase()+k.slice(1),f:()=>wNew(k)})));
 if(ty=='plan')it.push({h:'Add to this plan'},{t:'Another floor',f:addLevel},{t:'Stairs',f:()=>{fsel='Stairs';tool='furn';tools()}},{sep:1},{h:'Import'},{t:'Plan image (PNG or JPG)',f:impPlan},{t:'DXF drawing',f:impDxf});
 it.push({sep:1},{h:'New tab'},{t:'Board',f:()=>addTab('board')},{t:'Floor plan',f:()=>addTab('plan')},{t:'World',f:()=>addTab('world')});showMenu(r.left,r.bottom+4,it)}
function ctxItem(it,d,e){const T=msel.has(it)?[...msel]:[it],n=T.length>1?' '+T.length+' cards':'';
 const items=[{t:'Duplicate'+n,f:()=>{T.forEach(o=>{const c=JSON.parse(JSON.stringify(o));c.id=uid();c.x+=30;c.y+=30;delete c.gdoc;delete c.last;B().items.push(c);$('#stage').append(mk(c))});save()}},
  {t:'Delete'+n,f:()=>{B().items=B().items.filter(i=>!T.includes(i));T.forEach(o=>{const el=document.querySelector('.it[data-id="'+o.id+'"]');if(el)el.remove()});msel.clear();sel=null;save()}},{sep:1},
  {t:'Bring to front',f:()=>{if(it.t!='col')d.style.zIndex=++Z}},{t:'Send to back',f:()=>{d.style.zIndex=0}}];
 if(it.t=='note')items.push({sep:1},{t:'Change color',f:()=>{it.c=COLS[(COLS.indexOf(it.c)+1)%COLS.length];d.style.background=it.c;save()}},{t:it.gdoc?'Change linked Google Doc':'Link to a Google Doc',f:()=>linkDoc(it,{})});
 showMenu(e.clientX,e.clientY,items)}
function tabMenu(e,i){e.preventDefault();const b=S.boards[i],mv=(a,c)=>{[S.boards[a],S.boards[c]]=[S.boards[c],S.boards[a]];S.cur=c;save();show()};
 showMenu(e.clientX,e.clientY,[{t:'Rename',f:()=>{const n=prompt('Rename',b.name);if(n){b.name=n;save();tabs()}}},
  {t:'Duplicate',f:()=>{lvSync();const c=JSON.parse(JSON.stringify(b));c.id=uid();c.name+=' copy';(c.items||[]).forEach(x=>{delete x.gdoc;delete x.last});S.boards.splice(i+1,0,c);S.cur=i+1;save();show()}},
  {t:'Move up',f:()=>{if(i>0)mv(i,i-1)}},{t:'Move down',f:()=>{if(i<S.boards.length-1)mv(i,i+1)}},{sep:1},{t:'Delete',f:()=>delTab(i)}])}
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
function lvInit(){const p=B();if(!p.lv)p.lv=[{n:'Floor 1',walls:p.walls||[],labels:p.labels||[],furn:p.furn||[]}];p.cl=Math.min(p.cl||0,p.lv.length-1);const l=p.lv[p.cl];p.walls=l.walls;p.labels=l.labels;p.furn=l.furn}
function lvSync(){const p=B();if(p.lv){const l=p.lv[p.cl||0];if(l){l.walls=p.walls;l.labels=p.labels;l.furn=p.furn||[]}}}
function lvAll(){lvSync();const p=B();return p.lv||[{walls:p.walls,furn:p.furn||[]}]}
function allWalls(){return lvAll().flatMap(l=>l.walls)}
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
