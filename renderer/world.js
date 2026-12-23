(function(){const s=document.createElement('style');s.textContent=`#world{position:absolute;inset:0;display:flex}#wsvg{flex:1;min-width:0;background:#eceae3 radial-gradient(#cfcabd 1px,transparent 1px) 0 0/24px 24px;touch-action:none;cursor:grab}
#wside{width:330px;flex:none;overflow:auto;background:var(--card,#fff);border-left:1px solid var(--line);padding:12px}#wside input,#wside select,#wside textarea{width:100%;font:inherit;padding:6px;border:1px solid var(--line);border-radius:8px;margin:3px 0 8px}
#wside textarea{min-height:160px;resize:vertical}.chip{display:inline-block;padding:2px 9px;margin:2px;border-radius:99px;border:1px solid var(--line);cursor:pointer;font-size:12px}.chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.wl{display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px solid #eee;font-size:14px}.wl a{cursor:pointer;color:var(--acc)}.wi{cursor:pointer;padding:5px 0;border-bottom:1px solid #eee}`;document.head.append(s);
 if(window.api){window.prompt=(m,d)=>api.prompt(m,d);window.confirm=m=>api.confirm(m);window.alert=m=>api.alert(m)}})();

/* ---------- World tab ---------- */
const WT={character:'#c0392b',place:'#2e8b57',kingdom:'#7d3c98',item:'#b7950b',event:'#d35400',other:'#5d6d7e'},WTAGS=['WIP','Draft','Canon','Final'],WP=['rules','lives in','member of','allied with','enemy of','born in','owns','located in'];
const wmsel=new Set();let wpan=false;let wView='map',wsel=null,wq='',wtype='',wv={x:0,y:0,k:1},wd=null;
const E=id=>B().ents.find(e=>e.id==id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),wHit=e=>(!wtype||e.type==wtype)&&(!wq||(e.name+' '+e.type+' '+e.tags.join(' ')).toLowerCase().includes(wq));
const wp=e=>{const r=$('#wsvg').getBoundingClientRect();return[(e.clientX-r.left-wv.x)/wv.k,(e.clientY-r.top-wv.y)/wv.k]};
function worldTools(add,hint){add('Auto-arrange',wArrange);add(wView=='map'?'Timeline view':'Map view',()=>{wView=wView=='map'?'time':'map';tools();wMap()});const ts=document.createElement('select');ts.style.cssText='padding:5px;border:1px solid var(--line);border-radius:8px';ts.add(new Option('All types',''));Object.keys(WT).forEach(k=>ts.add(new Option(k,k)));ts.value=wtype;ts.onchange=()=>{wtype=ts.value;wMap();wSide()};$('#tools').append(ts);const q=document.createElement('input');q.placeholder='Search by name, type or tag';q.value=wq;q.style.cssText='padding:5px 8px;border:1px solid var(--line);border-radius:8px';q.oninput=()=>{wq=q.value.toLowerCase();wMap();wSide()};$('#tools').append(q);hint('Drag entries on the map. Click one to edit its page and links. Drag the background to pan, scroll to zoom.')}
function wNew(ty){const e={id:uid(),type:typeof ty=='string'?ty:'character',name:'New entry',img:'',bio:'',tags:['WIP'],x:(300-wv.x)/wv.k+Math.random()*160,y:(220-wv.y)/wv.k+Math.random()*120};B().ents.push(e);wsel=e.id;save();wMap();wSide()}
function showWorld(){const b=B();b.ents=b.ents||[];b.links=b.links||[];$('#main').innerHTML='<div id="world"><svg id="wsvg"></svg><aside id="wside"></aside></div>';const s=$('#wsvg');
 s.oncontextmenu=e=>{e.preventDefault();if(wpan){wpan=false;return}const n=e.target.closest('[data-id]');if(!n)return;const en=E(n.dataset.id);wsel=en.id;wMap();wSide();showMenu(e.clientX,e.clientY,[{t:'Duplicate',f:()=>{const c=JSON.parse(JSON.stringify(en));c.id=uid();c.x+=50;c.y+=50;c.name+=' copy';B().ents.push(c);wsel=c.id;save();wMap();wSide()}},{t:'Delete',f:async ()=>{if((await askYes('Delete "'+en.name+'" and its links?'))){B().ents=B().ents.filter(x=>x!=en);B().links=B().links.filter(l=>l.a!=en.id&&l.b!=en.id);wsel=null;wmsel.delete(en.id);save();wMap();wSide()}}}])};
 s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);if(e.button==2){wpan=false;wd={pan:1,x:e.clientX,y:e.clientY};return}const n=e.target.closest('[data-id]'),p=wp(e);
  if(n){const en=E(n.dataset.id);if(e.shiftKey||e.ctrlKey){wmsel.has(en.id)?wmsel.delete(en.id):wmsel.add(en.id)}else if(!wmsel.has(en.id)){wmsel.clear();wmsel.add(en.id)}wsel=en.id;wd={grp:[...wmsel].map(id=>E(id)).filter(Boolean).map(x=>({en:x,dx:p[0]-x.x,dy:p[1]-x.y}))};wSide();wMap();return}
  if(!e.shiftKey)wmsel.clear();wsel=null;wd={band:1,x0:p[0],y0:p[1],x1:p[0],y1:p[1]};wSide();wMap()};
 s.onpointermove=e=>{if(!wd)return;if(wd.pan){const dx=e.clientX-wd.x,dy=e.clientY-wd.y;if(Math.abs(dx)+Math.abs(dy)>3)wpan=true;wv.x+=dx;wv.y+=dy;wd.x=e.clientX;wd.y=e.clientY;wMap();return}const p=wp(e);if(wd.band){wd.x1=p[0];wd.y1=p[1];wMap();return}wd.grp.forEach(m=>{m.en.x=p[0]-m.dx;m.en.y=p[1]-m.dy});wMap()};
 s.onpointerup=()=>{if(wd&&wd.band){const x0=Math.min(wd.x0,wd.x1),x1=Math.max(wd.x0,wd.x1),y0=Math.min(wd.y0,wd.y1),y1=Math.max(wd.y0,wd.y1);if(x1-x0>3||y1-y0>3)B().ents.forEach(e=>{if(e.x>=x0&&e.x<=x1&&e.y>=y0&&e.y<=y1)wmsel.add(e.id)})}else if(wd&&wd.grp)save();wd=null;wMap()};
 s.onwheel=e=>{e.preventDefault();const r=s.getBoundingClientRect(),nk=Math.max(.3,Math.min(3,wv.k*(e.deltaY<0?1.1:1/1.1))),mx=e.clientX-r.left,my=e.clientY-r.top;wv.x=mx-(mx-wv.x)*nk/wv.k;wv.y=my-(my-wv.y)*nk/wv.k;wv.k=nk;wMap()};wMap();wSide()}
function wMap(){const b=B(),s=$('#wsvg');if(!s)return;if(wView=='time')return wTime(b,s);let h=`<g transform="translate(${wv.x},${wv.y}) scale(${wv.k})">`;
 b.links.forEach(l=>{const a=E(l.a),c=E(l.b);if(!a||!c)return;h+=`<g opacity="${wHit(a)&&wHit(c)?1:.15}"><line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}" stroke="${TC().mut}" stroke-width="2"/><text x="${(a.x+c.x)/2}" y="${(a.y+c.y)/2-5}" font-size="12" fill="${TC().mut}" text-anchor="middle">${esc(l.t||'')}</text></g>`});
 b.ents.forEach(e=>{const sl=e.id==wsel||wmsel.has(e.id);h+=`<g data-id="${e.id}" opacity="${wHit(e)?1:.2}" style="cursor:pointer"><clipPath id="cp${e.id}"><circle cx="${e.x}" cy="${e.y}" r="28"/></clipPath><circle cx="${e.x}" cy="${e.y}" r="${sl?33:30}" fill="${WT[e.type]||WT.other}" stroke="${sl?TC().ink:'#fff'}" stroke-width="3"/>`+
  (e.img?`<image href="${e.img}" x="${e.x-28}" y="${e.y-28}" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${e.id})"/>`:`<text x="${e.x}" y="${e.y+6}" text-anchor="middle" font-size="16" fill="#fff">${esc((e.name||'?')[0])}</text>`)+
  `<text x="${e.x}" y="${e.y+48}" text-anchor="middle" font-size="14" font-weight="600" fill="${TC().ink}">${esc(e.name)}</text>`+(e.tags.length?`<text x="${e.x}" y="${e.y+62}" text-anchor="middle" font-size="12" fill="${TC().mut}">${esc(e.tags.join(', '))}</text>`:'')+'</g>'});if(wd&&wd.band)h+=`<rect x="${Math.min(wd.x0,wd.x1)}" y="${Math.min(wd.y0,wd.y1)}" width="${Math.abs(wd.x1-wd.x0)}" height="${Math.abs(wd.y1-wd.y0)}" fill="rgba(31,79,216,.12)" stroke="${TC().acc}"/>`;s.innerHTML=h+'</g>'}
function wSide(){const a=$('#wside');if(!a)return;const b=B(),e=wsel&&E(wsel);
 if(!e){a.innerHTML='<b>World entries</b><div style="margin:8px 0;color:var(--mut)">'+(b.ents.length?'Click an entry to open its page.':'Press New entry to start. Add characters, places, kingdoms and items, then link them together.')+'</div>'+b.ents.filter(wHit).map(x=>`<div class="wi" data-o="${x.id}"><b style="color:${WT[x.type]}">${esc(x.type)}</b> ${esc(x.name)} <small>${esc(x.tags.join(', '))}</small></div>`).join('');a.querySelectorAll('[data-o]').forEach(n=>n.onclick=()=>{wsel=n.dataset.o;wMap();wSide()});return}
 const tags=[...new Set([...WTAGS,...e.tags])],links=b.links.filter(l=>l.a==e.id||l.b==e.id);
 a.innerHTML=`<button id="wb">All entries</button> <button id="wdel" style="float:right;color:#a3341a">Delete</button><label>Name<input id="wn" value="${esc(e.name)}"></label><label>Type<select id="wt">${Object.keys(WT).map(k=>`<option ${k==e.type?'selected':''}>${k}</option>`).join('')}</select></label>${wFields(e)}${e.img?`<img src="${e.img}" style="width:100%;border-radius:8px;margin-bottom:6px">`:''}<button id="wi">${e.img?'Change picture':'Add picture'}</button><label style="display:block;margin-top:8px">Backstory and notes<textarea id="wbio">${esc(e.bio)}</textarea></label><div>Tags</div><div>${tags.map(t=>`<span class="chip ${e.tags.includes(t)?'on':''}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div><input id="wnt" placeholder="New tag, press Enter" style="margin-top:6px"><div><b>Links</b></div>`+
  links.map(l=>{const o=E(l.a==e.id?l.b:l.a);return o?`<div class="wl"><span>${l.a==e.id?'':esc(o.name)+' '}<i>${esc(l.t||'linked to')}</i>${l.a==e.id?' '+esc(o.name):' this'}</span><a data-d="${b.links.indexOf(l)}">remove</a></div>`:''}).join('')+
  `<select id="wlt" style="margin-top:8px"><option value="">Link to...</option>${b.ents.filter(x=>x.id!=e.id).map(x=>`<option value="${x.id}">${esc(x.name)} (${x.type})</option>`).join('')}</select><input id="wlr" list="wlp" placeholder="How? e.g. rules, lives in, member of"><datalist id="wlp">${WP.map(p=>`<option>${p}</option>`).join('')}</datalist><button id="wla">Add link</button>`;
 const q=s=>a.querySelector(s),re=()=>{save();wMap();wSide()};
 q('#wb').onclick=()=>{wsel=null;wMap();wSide()};q('#wdel').onclick=async ()=>{if((await askYes('Delete "'+e.name+'" and its links?'))){b.ents=b.ents.filter(x=>x!=e);b.links=b.links.filter(l=>l.a!=e.id&&l.b!=e.id);wsel=null;re()}};
 q('#wn').oninput=v=>{e.name=v.target.value;save();wMap()};q('#wt').onchange=v=>{e.type=v.target.value;save();wMap();wSide()};q('#wbio').oninput=v=>{e.bio=v.target.value;save()};a.querySelectorAll('[data-f]').forEach(i=>i.oninput=()=>{(e.fields=e.fields||{})[i.dataset.f]=i.value;save()});
 a.querySelectorAll('[data-t]').forEach(c=>c.onclick=()=>{const t=c.dataset.t;e.tags=e.tags.includes(t)?e.tags.filter(x=>x!=t):[...e.tags,t];re()});
 q('#wnt').onkeydown=v=>{if(v.key=='Enter'&&v.target.value.trim()){e.tags.push(v.target.value.trim());re()}};
 a.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{b.links.splice(+x.dataset.d,1);re()});
 q('#wla').onclick=()=>{const t=q('#wlt').value;if(t){b.links.push({a:e.id,b:t,t:q('#wlr').value.trim()});re()}};
 q('#wi').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);e.img=c.toDataURL('image/jpeg',.8);re()};im.src=r.result};r.readAsDataURL(f.files[0])};f.click()}}

/* ---------- importers (desktop app only) ---------- */
const needApp=()=>{if(!window.api){alert('This import works in the desktop app (Studio.exe), not in a browser.');return 1}};
function imgData(src,x,y){const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const w=260;newItem('img',{src:c.toDataURL('image/jpeg',.8),x,y,w,h:Math.round(w*im.height/im.width)+20,ar:im.height/im.width})};im.src=src}
function pinLoad(src){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({src:c.toDataURL('image/jpeg',.8),ar:im.height/im.width})};im.onerror=()=>res(null);im.src=src})}
async function pinGroups(G){let gx=60;for(const g of G){const col=newItem('col',{x:gx,y:40,text:g.name,w:310,h:120});gx+=350;const kids=[];for(const s of g.imgs){const d=await pinLoad(s);if(!d)continue;const w=286;kids.push(newItem('img',{src:d.src,x:col.x+12,y:col.y+46+kids.length*5,w,h:Math.round(w*d.ar)+20,ar:d.ar,col:col.id}))}relayout(col)}save()}
async function impPin(){if(needApp())return;const u=(await askText('Paste the Pinterest board link'));if(!u)return;stat('Log in in the Pinterest window, open your board, then click the blue Collect button');
 try{let G=await api.pinterest(u);if(G.length&&typeof G[0]=='string')G=[{name:'Pinterest',imgs:G}];await pinGroups(G);stat('Imported '+G.reduce((a,g)=>a+g.imgs.length,0)+' pins in '+G.length+' column'+(G.length==1?'':'s'))}catch(e){stat('Pinterest import failed',1);alert(e.message)}}
async function impG(){if(needApp())return;const u=(await askText('Paste the Google Doc, Sheet or Slides link'));if(!u)return;stat('Importing...');
 try{const r=await api.google(u);newItem('note',{text:r.kind+'\n\n'+r.text,w:380,h:320,c:'#ffffff'});stat('Imported '+r.kind)}catch(e){stat('Google import failed',1);alert(e.message)}}
/* impPlan is defined further down (v1.9) */
const UC={};

/* ---------- Google connection and note <-> Google Doc sync ---------- */
async function gConnect(){if(needApp())return;const id=(await askText('Google OAuth client ID (see README step "Google")'));if(!id)return;const sc=(await askText('Google OAuth client secret'));if(!sc)return;stat('Finish signing in, in your browser...');
 try{await api.gConnect(id.trim(),sc.trim());stat('Google connected')}catch(e){stat('Google connection failed',1);alert(e.message)}}
async function linkDoc(it,btn){if(needApp())return;const u=(await askText('Paste the Google Doc link. Use a doc made just for this note (plain text only; clear the box to unlink).',it.gdoc?'https://docs.google.com/document/d/'+it.gdoc:''));if(u===null)return;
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
const FU={'Custom box':[1,1,1],Bed:[1.6,2,.5],Sofa:[2,.9,.8],Table:[1.4,.8,.75],Chair:[.5,.5,.9],Desk:[1.4,.7,.75],Wardrobe:[1.2,.6,2],Fridge:[.7,.7,1.8],Stove:[.6,.6,.9],Sink:[.6,.5,.9],Toilet:[.4,.7,.4],Bathtub:[1.7,.75,.55],'TV unit':[1.5,.4,.5],Stairs:[1,2.6,2.7]};
let fsel='Bed',frot=0;
function furnSel(){const t=$('#tools'),fb=[...t.querySelectorAll('button')].find(x=>x.textContent=='Furniture');if(fb){fb.textContent='Furniture: '+fsel+' \u25BE';const open=()=>furnMenu(fb);fb.onclick=open;fb.onmouseenter=open}
 const b=document.createElement('button');b.textContent='Turn (R)';b.onclick=()=>{frot^=1;tool='furn';tools()};if(frot)b.className='on';t.append(b)}
function furnMenu(btn){const r=btn.getBoundingClientRect();showMenu(r.left,r.bottom+2,Object.keys(FU).map(k=>({t:k+'  ('+FU[k][0]+' x '+FU[k][1]+' m)',f:()=>{fsel=k;tool='furn';tools()}})))}
function placeFurn(w,ev){const d=FU[fsel],sh=ev&&ev.shiftKey;snap();(B().furn=B().furn||[]).push({k:fsel,x:sh?Math.round(w[0]/.25)*.25:Math.round(w[0]*100)/100,y:sh?Math.round(w[1]/.25)*.25:Math.round(w[1]*100)/100,w:d[0],d:d[1],h:d[2],r:frot?90:0});save();draw()}
function inFurn(f,w){const a=-(f.r||0)*Math.PI/180,dx=w[0]-f.x,dy=w[1]-f.y,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(lx)<=f.w/2&&Math.abs(ly)<=f.d/2}
function rotPt(p,f){const a=(f.r||0)*Math.PI/180,dx=p[0]-f.x,dy=p[1]-f.y;return[f.x+dx*Math.cos(a)-dy*Math.sin(a),f.y+dx*Math.sin(a)+dy*Math.cos(a)]}
function eraseFurn(w){const L=B().furn||[];let i=-1;for(let j=L.length-1;j>=0;j--)if(inFurn(L[j],w)){i=j;break}if(i<0)return false;L.splice(i,1);return true}
function drawFurn(g,T){(B().furn||[]).forEach((f,i)=>{const c=T([f.x,f.y]),pw=f.w*V.s,pd=f.d*V.s;g.save();g.translate(c[0],c[1]);g.rotate((f.r||0)*Math.PI/180);g.fillStyle=f.col||'#ecdfc6';g.strokeStyle=isSel('f',i)?TC().danger:'#8a7350';g.lineWidth=isSel('f',i)?2.5:1.5;g.fillRect(-pw/2,-pd/2,pw,pd);g.strokeRect(-pw/2,-pd/2,pw,pd);
 if(pw>34){g.fillStyle='#5b4a2e';g.font='12px Inter,Segoe UI,system-ui,sans-serif';g.textAlign='center';g.fillText(f.k,0,3)}g.restore()})}
addEventListener('keydown',e=>{if((e.key=='r'||e.key=='R')&&B().type=='plan'&&!e.ctrlKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){frot^=1;tools()}});

/* ---------- Board mouse: right-drag pans, left-drag on empty space selects a box ---------- */
const msel=new Set();let panned=false;
(function(){const s=document.createElement('style');s.textContent='.rb{position:absolute;border:1px solid var(--acc);background:rgba(31,79,216,.12);z-index:99999;pointer-events:none}';document.head.append(s)})();
function clearSel(){msel.clear();document.querySelectorAll('.it.sel').forEach(n=>n.classList.remove('sel'));sel=null;if(lineSel>=0){lineSel=-1;drawLines()}}
function boardMouse(v,st){msel.clear();applyZoom();v.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setZoom(bz*(e.deltaY<0?1.1:1/1.1),e.clientX,e.clientY)}},{passive:false});drawLines();bsnap();const sx=document.getElementById('srch');if(sx)sx.value='';st.addEventListener('dblclick',e=>{const l=e.target.closest&&e.target.closest('[data-l]');if(l)editLineLabel(+l.dataset.l)});st.addEventListener('contextmenu',e=>{const l=e.target.closest&&e.target.closest('[data-l]');if(l){e.preventDefault();lineMenu(e,+l.dataset.l)}});
 v.oncontextmenu=e=>{if(panned){e.preventDefault();panned=false}};
 v.addEventListener('pointerdown',e=>{
  if(e.button==2){panned=false;const sx=e.clientX,sy=e.clientY,l=v.scrollLeft,t=v.scrollTop;v.setPointerCapture(e.pointerId);
   v.onpointermove=ev=>{if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>4)panned=true;v.scrollLeft=l-(ev.clientX-sx);v.scrollTop=t-(ev.clientY-sy)};
   v.onpointerup=()=>{v.onpointermove=null;v.onpointerup=null};return}
  if(e.button!=0||(e.target!=v&&e.target!=st))return;
  clearSel();const r=v.getBoundingClientRect(),ox=(v.scrollLeft+e.clientX-r.left)/bz,oy=(v.scrollTop+e.clientY-r.top)/bz,rb=document.createElement('div');rb.className='rb';rb.style.display='none';st.append(rb);v.setPointerCapture(e.pointerId);
  v.onpointermove=ev=>{const x=(v.scrollLeft+ev.clientX-r.left)/bz,y=(v.scrollTop+ev.clientY-r.top)/bz;rb.style.cssText='left:'+Math.min(ox,x)+'px;top:'+Math.min(oy,y)+'px;width:'+Math.abs(x-ox)+'px;height:'+Math.abs(y-oy)+'px'};
  v.onpointerup=ev=>{const x=(v.scrollLeft+ev.clientX-r.left)/bz,y=(v.scrollTop+ev.clientY-r.top)/bz,x0=Math.min(ox,x),x1=Math.max(ox,x),y0=Math.min(oy,y),y1=Math.max(oy,y);rb.remove();v.onpointermove=null;v.onpointerup=null;
   B().items.forEach(it=>{if(it.x<x1&&it.x+it.w>x0&&it.y<y1&&it.y+it.h>y0){msel.add(it);const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el)el.classList.add('sel')}})}})}

/* ---------- menus: + button, right-click on cards, tabs and world entries ---------- */
(function(){const s=document.createElement('style');s.textContent=`body{flex-direction:column}#wrap{flex:1;min-height:0;display:flex}#side{width:200px;flex:none;background:#e7e5df;border-right:1px solid var(--line);overflow:auto;padding:8px 6px}
#tabs{display:flex;flex-direction:column;flex-wrap:nowrap;gap:2px}#tabs button{width:100%;text-align:left;border:0;background:transparent;padding:8px 10px;border-radius:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tabs button:hover{background:#d8d5cc}#tabs button.on{background:var(--card,#fff);box-shadow:0 1px 2px rgba(0,0,0,.18);font-weight:600}
#col{flex:1;min-width:0;display:flex;flex-direction:column}#menu{position:fixed;z-index:999999;min-width:200px;background:var(--card,#fff);border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);padding:4px}
#menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 12px;border-radius:8px}#menu button:hover{background:#e8eefc}#menu b{display:block;padding:6px 12px 2px;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.5px}#menu hr{border:0;border-top:1px solid var(--line);margin:4px 0}`;document.head.append(s)})();
function closeMenu(){const m=document.getElementById('menu');if(m)m.remove()}
addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#menu')))closeMenu()},true);addEventListener('keydown',e=>{if(e.key=='Escape')closeMenu()});
function showMenu(x,y,items,up){closeMenu();const m=document.createElement('div');m.id='menu';
 items.forEach(i=>{if(i.sep){m.append(document.createElement('hr'));return}if(i.h){const b=document.createElement('b');b.textContent=i.h;m.append(b);return}const b=document.createElement('button');b.textContent=i.t;b.onclick=()=>{closeMenu();i.f()};m.append(b)});
 document.body.append(m);m.style.left=Math.max(4,Math.min(x,innerWidth-m.offsetWidth-4))+'px';m.style.top=Math.max(4,Math.min(up?y-m.offsetHeight:y,innerHeight-m.offsetHeight-4))+'px'}
function addTab(type){const n=S.boards.filter(b=>b.type==type).length+1;S.boards.push(type=='plan'?{id:uid(),name:'Floor plan '+n,type,walls:[],labels:[],furn:[]}:type=='world'?{id:uid(),name:'World '+n,type,ents:[],links:[]}:{id:uid(),name:'Board '+n,type:'board',items:[]});S.cur=S.boards.length-1;hist=[];save();show()}
function plusMenu(btn){const r=btn.getBoundingClientRect(),ty=B().type,it=[];
 if(ty=='board')it.push({h:'Add to this board'},{t:'Note',f:()=>newItem('note')},{t:'Entry (character, place, item, anything)',f:()=>{const it=newItem('entry',{name:'New entry',kind:defKindName(),tags:['WIP'],fields:{}});openEntry(it)}},{t:'Timeline of entries',f:timelineView},{t:'To-do list',f:()=>newItem('todo')},{t:'Heading',f:()=>newItem('head')},{t:'Document',f:()=>newItem('doc')},{t:'Table',f:()=>newItem('table')},{t:'Shapes...',f:()=>shapesMenu(r)},{t:'Column',f:()=>newItem('col')},{t:'Color',f:()=>newItem('color')},{t:'Link card',f:()=>newItem('link')},{t:'Map',f:()=>newItem('map')},{t:'Sketch',f:()=>newItem('draw')},{t:'Sub-board',f:newBoardCard},{t:'Connector (line you attach to cards)',f:()=>newConnector()},{sep:1},{h:'Files'},{t:'Image',f:()=>$('#fi').click()},{t:'Upload file, audio or video',f:uploadFile},{t:'Export as web page',f:exportBoard},{t:'Export as PNG image',f:()=>exportImage('png')},{t:'Export as PDF',f:()=>exportImage('pdf')},{sep:1},{h:'Import'},{t:'Pinterest board',f:impPin},{t:'Google Doc, Sheet or Slides',f:impG},{t:'Connect Google',f:gConnect});
 if(ty=='world')it.push({h:'Add to this world'},...Object.keys(WT).map(k=>({t:k[0].toUpperCase()+k.slice(1),f:()=>wNew(k)})));
 if(ty=='plan')it.push({h:'Add to this plan'},{t:'Another floor',f:addLevel},{t:'Stairs',f:()=>{fsel='Stairs';tool='furn';tools()}});
 showMenu(r.left,r.bottom+4,it)}
function ctxItem(it,d,e){const T=msel.has(it)?[...msel]:[it],n=T.length>1?' '+T.length+' cards':'';
 const items=[{t:'Duplicate'+n,f:()=>{clearSel();T.forEach(o=>{msel.add(o);const el=cardEl(o);if(el)el.classList.add('sel')});sel=T[T.length-1];dupSel()}},
  {t:'Delete'+n,f:()=>{trashAdd(T);B().items=B().items.filter(i=>!T.includes(i));T.forEach(o=>{const el=document.querySelector('.it[data-id="'+o.id+'"]');if(el)el.remove()});msel.clear();sel=null;save()}},{sep:1},
  {t:'Bring to front',f:()=>{if(it.t!='col'){it.zi=++Z;d.style.zIndex=it.zi;save()}}},{t:'Send to back',f:()=>{it.zi=0;d.style.zIndex=0;save()}}];
 if(['note','col','todo','doc','comment'].includes(it.t))items.push({sep:1},{h:'Color'},...COLN.map(([n,c])=>({t:n,f:()=>{it.c=c;d.style.background=c;d.classList.add('pc');save()}})),{t:'No color',f:()=>{it.c='';d.style.background='';d.classList.remove('pc');save()}});
 if(it.t=='note')items.push({sep:1},{t:it.gdoc?'Change linked Google Doc':'Link to a Google Doc',f:()=>linkDoc(it,{})});
 if(it.t=='entry')items.unshift({t:'Open entry details',f:()=>openEntry(it)},{sep:1});
 if(it.t=='table')items.push({sep:1},{t:'Remove last row',f:()=>{if(it.rows.length>1){it.rows.pop();save();rebuild(it)}}},{t:'Remove last column',f:()=>{if(it.rows[0].length>1){it.rows.forEach(r=>r.pop());save();rebuild(it)}}});
 if(it.t=='draw')items.push({sep:1},{t:'Clear sketch',f:()=>{it.src='';save();rebuild(it)}});
 if(it.t=='shape')items.push({sep:1},{t:'Edit text',f:()=>{const e=cardEl(it),x=e&&e.querySelector('.stext');if(x)x.dispatchEvent(new MouseEvent('dblclick'))}},{sep:1},{h:'Shape'},...Object.keys(SHP).map(k=>({t:SHP[k][0],f:()=>{it.shape=k;rebuild(it)}})),{sep:1},{h:'Fill'},...FILLS.map(([n,c])=>({t:n,f:()=>{it.c=c;rebuild(it)}})),{sep:1},{h:'Border color'},...BORDERS.map(([n,c])=>({t:n,f:()=>{it.sc=c;rebuild(it)}})),{sep:1},{h:'Border width'},{t:'None',f:()=>{it.sw=0;rebuild(it)}},{t:'Thin',f:()=>{it.sw=1;rebuild(it)}},{t:'Normal',f:()=>{it.sw=2;rebuild(it)}},{t:'Thick',f:()=>{it.sw=4;rebuild(it)}},{t:it.sd?'Solid border':'Dashed border',f:()=>{it.sd=it.sd?0:1;rebuild(it)}});
 if(T.length>1)items.push({sep:1},{h:'Arrange'},{t:'Align left',f:()=>alignCards('left',T)},{t:'Align center',f:()=>alignCards('center',T)},{t:'Align right',f:()=>alignCards('right',T)},{t:'Align top',f:()=>alignCards('top',T)},{t:'Align middle',f:()=>alignCards('middle',T)},{t:'Align bottom',f:()=>alignCards('bottom',T)},{t:'Distribute horizontally',f:()=>alignCards('dh',T)},{t:'Distribute vertically',f:()=>alignCards('dv',T)},{t:'Same width as first',f:()=>alignCards('sw',T)},{t:'Same height as first',f:()=>alignCards('sh',T)},{t:'Group (Ctrl+G)',f:groupSel});
 if(it.grp)items.push({sep:1},{t:'Ungroup (Ctrl+Shift+G)',f:()=>{ungroupSel(it)}});
 items.push({sep:1},{t:'Add a connector from here',f:()=>newConnector(it)});
 showMenu(e.clientX,e.clientY,items)}
function tabMenu(e,i){e.preventDefault();const b=S.boards[i],mv=(a,c)=>{[S.boards[a],S.boards[c]]=[S.boards[c],S.boards[a]];S.cur=c;save();show()};
 showMenu(e.clientX,e.clientY,[{t:'Rename',f:async ()=>{const n=(await askText('Rename',b.name));if(n){b.name=n;save();tabs()}}},
  {t:'Duplicate',f:()=>{lvSync();const c=JSON.parse(JSON.stringify(b));c.id=uid();c.name+=' copy';(c.items||[]).forEach(x=>{delete x.gdoc;delete x.last});S.boards.splice(i+1,0,c);S.cur=i+1;save();show()}},
  {t:'Export as web page',f:()=>{S.cur=i;save();show();setTimeout(exportBoard,60)}},...(b.type=='world'?[{t:'Convert to a board',f:()=>worldToBoard(i)}]:[]),{t:'Move up',f:()=>{if(i>0)mv(i,i-1)}},{t:'Move down',f:()=>{if(i<S.boards.length-1)mv(i,i+1)}},{sep:1},{t:'Delete',f:()=>delTab(i)}])}
async function delTab(i){if(!(await askYes('Delete "'+S.boards[i].name+'"?')))return;const gone=S.boards[i].id;S.boards.splice(i,1);S.boards.forEach(b=>{if(b.items)b.items=b.items.filter(x=>!(x.t=='bl'&&x.target==gone))});if(!S.boards.length)S.boards.push({id:uid(),name:'Ideas',type:'board',items:[]});S.cur=Math.min(S.cur,S.boards.length-1);save();show()}

/* ---------- World: entry templates, timeline ---------- */
const WF={character:['Age','Race or species','Role','Home'],place:['Region','Population','Ruler'],kingdom:['Ruler','Capital','Founded','Government'],item:['Owner','Origin','Powers'],event:['When','Where','Who was involved'],other:[]};
const wFields=e=>(WF[e.type]||[]).map(k=>`<label>${k}<input data-f="${k}" value="${esc((e.fields||{})[k]||'')}"></label>`).join('');
function wTime(b,s){const L=b.ents.filter(e=>wHit(e)&&e.fields&&e.fields.When).map(e=>({e,n:parseFloat(String(e.fields.When).replace(/[^0-9.\-]/g,''))})).sort((a,c)=>(isNaN(a.n)?1e12:a.n)-(isNaN(c.n)?1e12:c.n)||String(a.e.fields.When).localeCompare(String(c.e.fields.When)));
 let h=`<g transform="translate(${wv.x},${wv.y}) scale(${wv.k})">`;
 if(!L.length)h+='<text x="40" y="60" font-size="14" fill="#5b6673">Give entries a When value (Event entries have one) and they appear here in order.</text>';
 else{h+=`<line x1="150" y1="30" x2="150" y2="${40+L.length*84}" stroke="${TC().mut}" stroke-width="3"/>`;L.forEach((o,i)=>{const e=o.e,y=60+i*84;h+=`<g data-id="${e.id}" style="cursor:pointer"><text x="130" y="${y+5}" text-anchor="end" font-size="14" fill="${TC().mut}">${esc(e.fields.When)}</text><circle cx="150" cy="${y}" r="${e.id==wsel?13:10}" fill="${WT[e.type]||WT.other}" stroke="#fff" stroke-width="3"/><text x="175" y="${y+5}" font-size="16" font-weight="600" fill="${TC().ink}">${esc(e.name)}</text><text x="175" y="${y+22}" font-size="12" fill="${TC().mut}">${esc(e.tags.join(', '))}</text></g>`})}
 s.innerHTML=h+'</g>'}

/* ---------- Floor plan: floors, roof, ghost of other floors, DXF import ---------- */
function lvInit(){const p=B();if(!p.lv)p.lv=[{n:'Floor 1',walls:p.walls||[],labels:p.labels||[],furn:p.furn||[],polys:p.polys||[]}];p.cl=Math.min(p.cl||0,p.lv.length-1);const l=p.lv[p.cl];l.polys=l.polys||[];if(p.under){if(!l.under)l.under=p.under;delete p.under}p.walls=l.walls;p.labels=l.labels;p.furn=l.furn;p.polys=l.polys}
function lvSync(){const p=B();if(p.lv){const l=p.lv[p.cl||0];if(l){l.walls=p.walls;l.labels=p.labels;l.furn=p.furn||[];l.polys=p.polys||[]}}}
function lvAll(){lvSync();const p=B();return p.lv||[{walls:p.walls,furn:p.furn||[]}]}
function allWalls(){return lvAll().flatMap(l=>[...l.walls,...(l.polys||[]).filter(q=>q.k=='w').flatMap(q=>q.p.map(a=>({a,b:a})))])}
function addLevel(){lvInit();const p=B();lvSync();p.lv.push({n:'Floor '+(p.lv.length+1),walls:[],labels:[],furn:[]});p.cl=p.lv.length-1;hist=[];lvInit();save();tools();draw()}
function levelSel(){lvInit();const p=B(),s=document.createElement('select');s.style.cssText='padding:5px;border:1px solid var(--line);border-radius:8px';p.lv.forEach((l,i)=>s.add(new Option(l.n,i)));s.value=p.cl;s.onchange=()=>{lvSync();p.cl=+s.value;hist=[];lvInit();save();tools();draw()};$('#tools').append(s);const rn=document.createElement('button');rn.textContent='Rename floor';rn.title='Rename this floor';rn.onclick=async()=>{const l=p.lv[p.cl],t=await askText('Name for this floor',l.n||'Floor '+(p.cl+1));if(t&&t.trim()){l.n=t.trim();save();tools();draw()}};$('#tools').append(rn)}
function roofSel(){const p=B(),s=document.createElement('select');s.style.cssText='padding:5px;border:1px solid var(--line);border-radius:8px';['none','flat','gable'].forEach(k=>s.add(new Option('Roof: '+k,k)));s.value=p.roof||'none';s.onchange=()=>{p.roof=s.value;save();draw()};$('#tools').append(s)}
function ghost(g,T){const p=B();if(!p.lv||p.lv.length<2)return;lvSync();g.globalAlpha=.18;g.strokeStyle=TC().ink;g.lineWidth=.12*V.s;p.lv.forEach((l,i)=>{if(i==p.cl)return;l.walls.forEach(w=>{const a=T(w.a),b=T(w.b);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()})});g.globalAlpha=1}
function impDxf(){if(B().type!='plan')return;const f=document.createElement('input');f.type='file';f.accept='.dxf';f.onchange=()=>{const r=new FileReader();r.onload=async ()=>{
 const k={mm:.001,cm:.01,m:1}[((await askText('What unit is the drawing in? Type mm, cm or m','mm'))||'').trim().toLowerCase()];if(!k)return alert('Unit not recognised.');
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
(function(){const s=document.createElement('style');s.textContent=`.grip{font-size:12px;color:var(--mut);justify-content:flex-start;padding-left:8px}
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
addEventListener('DOMContentLoaded',()=>Object.assign(SIZE,{comment:[220,140],todo:[250,220],head:[340,56],table:[380,170],color:[170,150],bl:[150,160],doc:[330,380],draw:[320,230],file:[250,92],audio:[320,92],video:[380,260],map:[340,120],entry:[130,118],shape:[150,100]}));
function rebuild(it){const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el)el.replaceWith(mk(it));drawLines()}
function mkExtra(it,d,g){const t=it.t;if(it.c&&t!='shape'&&t!='bl'&&t!='head'){d.style.background=it.c;d.classList.add('pc')}
 d.addEventListener('pointerdown',e=>{if(e.button!=0||lineSt)return;const tg=e.target;if(/INPUT|TEXTAREA|BUTTON|SELECT|CANVAS|IFRAME|VIDEO|AUDIO/.test(tg.tagName)||tg.isContentEditable||tg.closest('.grip'))return;selectCard(it,d,e.shiftKey||e.ctrlKey||e.metaKey)});
 if(t=='shape'){d.classList.add('shape');it.shape=it.shape||'rect';if(it.c==null)it.c='#cfe6f7';const hd=ek('div',{},d);hd.style.cssText='position:absolute;inset:0';hd.innerHTML=shapeSVG(it);
  const tx=ek('div',{className:'stext',textContent:it.text||''},d);tx.style.color=lum(it.c)<140?'#fff':TC().ink;
  tx.ondblclick=()=>{tx.contentEditable='true';tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg)};tx.onblur=()=>{tx.contentEditable='false'};tx.oninput=()=>{it.text=tx.innerText;save()};
  d.addEventListener('pointerdown',e=>{if(e.button!=0||tx.isContentEditable||e.target.closest('.grip'))return;const rc=d.getBoundingClientRect();if(e.clientX>rc.right-18&&e.clientY>rc.bottom-18)return;g.onpointerdown(e)})}
 if(t=='entry'){d.classList.add('entry');it.tags=it.tags||[];it.fields=it.fields||{};const sc=Math.max(.35,Math.min(it.w/130,it.h/118)),px=v=>Math.round(v*sc)+'px',av=ek('div',{className:'eav',textContent:it.img?'':(it.name||'?')[0].toUpperCase()},d);
  av.style.cssText+=';width:'+px(56)+';height:'+px(56)+';font-size:'+px(24)+';margin-top:'+px(8);av.style.background=it.img?'url('+it.img+') center/cover':(it.color||kc(it.kind||''));
  const nm=ek('div',{className:'ename',textContent:it.name||''},d);nm.style.fontSize=px(13);const kd=ek('div',{className:'ekind',textContent:it.kind||''},d);kd.style.fontSize=px(11);if(it.tags.length){const tg=ek('div',{className:'etags',textContent:it.tags.join(', ')},d);tg.style.fontSize=px(10)}
  d.ondblclick=e=>{openEntry(it)}}
 if(t=='comment'){g.textContent='Comment';const x=ek('textarea',{value:it.text||'',placeholder:'Write a comment'},d);x.oninput=()=>{it.text=x.value;save()}}
 if(t=='head'){const x=ek('input',{value:it.text||'',placeholder:'Heading'},d);x.style.cssText='font-size:24px;font-weight:600;flex:1;color:'+(it.tc||'inherit');x.oninput=()=>{it.text=x.value;save()}}
 if(t=='doc'){const a=ek('input',{value:it.title||'',placeholder:'Document title'},d);a.style.fontWeight='600';a.oninput=()=>{it.title=a.value;save()};
  const bar=ek('div',{className:'tbar'},d);[['B','bold'],['I','italic'],['U','underline'],['Heading','formatBlock','h3'],['Text','formatBlock','p'],['Bullets','insertUnorderedList'],['Numbers','insertOrderedList']].forEach(([l,c,v])=>{const bt=ek('button',{textContent:l},bar);bt.onmousedown=e=>{e.preventDefault();document.execCommand(c,false,v||null);ed.dispatchEvent(new Event('input'))}});
  if(it.html==null)it.html=esc(it.text||'').replace(/\n/g,'<br>');const ed=ek('div',{className:'rt',contentEditable:'true'},d);ed.innerHTML=clean(it.html);ed.oninput=()=>{it.html=clean(ed.innerHTML);it.text=ed.innerText;save()}}
 if(t=='todo'){it.items=it.items||[{t:'',d:0}];const a=ek('input',{value:it.text||'',placeholder:'To-do list'},d);a.style.fontWeight='600';a.oninput=()=>{it.text=a.value;save()};const w=ek('div',{className:'todo'},d);
  /* the whole list is one editable area, like a Google Doc: select and copy across lines, paste several lines at once */
  w.contentEditable='true';w.spellcheck=true;const rows=()=>[...w.querySelectorAll(':scope>.tr')];
  const caret=(i,o)=>{const r=rows()[i];if(!r)return;const sp=r.querySelector('.tt'),g=document.createRange(),tn=sp.firstChild;w.focus();if(tn)g.setStart(tn,Math.min(o,tn.length));else g.setStart(sp,0);g.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(g)};
  const rd=(fi,off)=>{w.innerHTML='';it.items.forEach(x=>{const r=ek('div',{className:'tr'},w),c=ek('input',{type:'checkbox',checked:!!x.d},r),ti=ek('span',{className:'tt'},r);c.contentEditable='false';ti.textContent=x.t||'';ti.dataset.ph='To-do';ti.style.textDecoration=x.d?'line-through':'';
   c.onchange=()=>{x.d=c.checked?1:0;ti.style.textDecoration=x.d?'line-through':'';save()}});if(fi!=null)caret(fi,off||0)};
  const pos=(n,o)=>{const rs=rows();if(n===w)return o>=rs.length?[rs.length-1,it.items[rs.length-1].t.length]:[o,0];const el=n.nodeType==1?n:n.parentNode,r=el.closest&&el.closest('.tr');if(!r)return null;const i=rs.indexOf(r),sp=r.querySelector('.tt');if(!(sp===n||sp.contains(n)))return[i,0];const g=document.createRange();g.setStart(sp,0);try{g.setEnd(n,o)}catch(e){return[i,0]}return[i,g.toString().length]};
  const sel2=()=>{const s=getSelection();if(!s.rangeCount||!w.contains(s.anchorNode))return null;const g=s.getRangeAt(0),a=pos(g.startContainer,g.startOffset),b=pos(g.endContainer,g.endOffset);return a&&b?{a,b}:null};
  const sync=()=>{const rs=rows();if(rs.length!=it.items.length){it.items=rs.map(r=>({t:r.querySelector('.tt')?r.querySelector('.tt').textContent:'',d:r.querySelector('input')&&r.querySelector('input').checked?1:0}));if(!it.items.length)it.items=[{t:'',d:0}]}else rs.forEach((r,i)=>{it.items[i].t=r.querySelector('.tt').textContent})};
  w.addEventListener('input',()=>{sync();save()});
  w.addEventListener('beforeinput',e=>{const s=sel2();if(!s)return;const [i,a]=s.a,[j,b]=s.b,cur=it.items,ty=e.inputType;if(rows().length!=cur.length)sync();
   const edit=ins=>{const head=cur[i].t.slice(0,a),tail=cur[j].t.slice(b),ls=String(ins).split(/\r?\n/),nl=ls.map((tx,k)=>({t:(k==0?head:'')+tx+(k==ls.length-1?tail:''),d:k==0?cur[i].d:0}));cur.splice(i,j-i+1,...nl);save();rd(i+ls.length-1,(ls.length==1?head.length:0)+ls[ls.length-1].length)};
   if(ty=='insertParagraph'||ty=='insertLineBreak'){e.preventDefault();edit('\n')}
   else if(ty=='insertFromPaste'||ty=='insertFromDrop'||ty=='insertReplacementText'){e.preventDefault();edit((e.dataTransfer&&e.dataTransfer.getData('text/plain'))||e.data||'')}
   else if(ty.startsWith('delete')){if(i!=j||a!=b){e.preventDefault();edit('')}
    else if(ty=='deleteContentBackward'&&a==0){e.preventDefault();if(i>0){const p=cur[i-1].t.length;cur[i-1].t+=cur[i].t;cur.splice(i,1);save();rd(i-1,p)}}
    else if(ty=='deleteContentForward'&&a==cur[i].t.length){e.preventDefault();if(i<cur.length-1){const p=cur[i].t.length;cur[i].t+=cur[i+1].t;cur.splice(i+1,1);save();rd(i,p)}}}
   else if(ty=='insertText'&&(i!=j)){e.preventDefault();edit(e.data||'')}});
  const clipTxt=e=>{const s=sel2();if(!s)return false;const cur=it.items,o=[];for(let k=s.a[0];k<=s.b[0];k++){const tx=cur[k].t;o.push(tx.slice(k==s.a[0]?s.a[1]:0,k==s.b[0]?s.b[1]:tx.length))}e.clipboardData.setData('text/plain',o.join('\n'));e.preventDefault();return true};
  w.addEventListener('copy',e=>{clipTxt(e)});w.addEventListener('cut',e=>{if(clipTxt(e))document.execCommand('delete')});
  rd()}
 if(t=='table'){it.rows=it.rows||[['','',''],['','','']];const w=ek('div',{className:'tbl'},d),tb=ek('table',{},w);it.rows.forEach((r,ri)=>{const tr=ek('tr',{},tb);r.forEach((v,ci)=>{const x=ek('input',{value:v},ek('td',{},tr));x.oninput=()=>{it.rows[ri][ci]=x.value;save()}})});
  const bar=ek('div',{className:'tbar'},d);ek('button',{textContent:'+ Row',onclick:()=>{it.rows.push(it.rows[0].map(()=>''));save();rebuild(it)}},bar);ek('button',{textContent:'+ Column',onclick:()=>{it.rows.forEach(r=>r.push(''));save();rebuild(it)}},bar)}
 if(t=='color'){it.hex=it.hex||'#c56b9a';const s=ek('input',{type:'color',value:it.hex},d);s.style.cssText='width:100%;height:70px;padding:0;border:0;cursor:pointer';s.oninput=()=>{it.hex=s.value;hx.textContent=s.value;save()};
  const n=ek('input',{value:it.text||'',placeholder:'Color name'},d);n.oninput=()=>{it.text=n.value;save()};const hx=ek('div',{textContent:it.hex},d);hx.style.cssText='padding:0 8px 6px;font-size:12px;color:var(--mut)'}
 if(t=='bl'){d.classList.add('bl');const b=S.boards.find(x=>x.id==it.target);const tile=ek('div',{className:'tile',textContent:b?(b.name||'?')[0].toUpperCase():'?'},d);tile.style.background=it.c||['#8ec5e6','#a8d8d0','#e6a9c4','#d9c08a','#b9b0e0'][(it.id.charCodeAt(0)||0)%5];
  ek('div',{className:'tname',textContent:b?b.name:'(deleted board)'},d);ek('div',{className:'tcnt',textContent:b?(b.items||[]).length+' cards':''},d);d.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();ctxItem(it,d,e)};d.style.cursor='pointer';d.onclick=e=>{if(b&&!e.target.closest('.grip')){S.cur=S.boards.indexOf(b);hist=[];save();show()}}}
 if(t=='draw'){const c=ek('canvas',{width:it.w*2,height:(it.h-20)*2},d);c.style.cssText='flex:1;min-height:0;width:100%;background:#fff;cursor:crosshair;touch-action:none';const x=c.getContext('2d');x.lineWidth=3;x.lineCap='round';x.strokeStyle=TC().ink;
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
async function newBoardCard(){const n=(await askText('Name for the new sub-board','Board '+(S.boards.length+1)));if(!n)return;const nb={id:uid(),name:n,type:'board',items:[],lines:[],parent:B().id};S.boards.push(nb);newItem('bl',{target:nb.id});tabs()}

/* ---------- Lines (arrows) between cards ---------- */
let lineSt=0,lineFrom=null;
function startLine(from){lineSt=from?2:1;lineFrom=from||null;stat(from?'Click the card to connect to (Esc cancels)':'Click the first card, then the second (Esc cancels)')}
addEventListener('pointerdown',async e=>{if(!lineSt)return;const el=e.target.closest&&e.target.closest('.it');if(!el){lineSt=0;lineFrom=null;return}e.preventDefault();e.stopPropagation();const it=B().items.find(x=>x.id==el.dataset.id);
 if(lineSt==1){lineFrom=it;lineSt=2;stat('Now click the second card');return}if(it&&it!=lineFrom){{const lb=(await askText('How are these connected? Type anything, or leave empty.',''));(B().lines=B().lines||[]).push({a:lineFrom.id,b:it.id,arrow:1,dash:0,t:lb||''});save();stat('Line added')}}lineSt=0;lineFrom=null},true);
addEventListener('keydown',e=>{if(e.key=='Escape'){lineSt=0;lineFrom=null}});
function edge(A,C){const cx=A.x+A.w/2,cy=A.y+A.h/2,dx=C.x+C.w/2-cx,dy=C.y+C.h/2-cy;if(!dx&&!dy)return[cx,cy];const k=Math.min(dx?(A.w/2+4)/Math.abs(dx):1e9,dy?(A.h/2+4)/Math.abs(dy):1e9);return[cx+dx*k,cy+dy*k]}
function portPt(A,C,side){if(side==null||side===''||side==='auto')return edge(A,C);const x=A.x,y=A.y,W=A.w,H=A.h;return side==0?[x+W/2,y]:side==1?[x+W,y+H/2]:side==2?[x+W/2,y+H]:[x,y+H/2]}
function linePath(p,q,st,cc){const dx=q[0]-p[0],dy=q[1]-p[1],hz=Math.abs(dx)>=Math.abs(dy);
 if(st=='curve'&&cc)return `M${p[0]},${p[1]}Q${cc[0]},${cc[1]} ${q[0]},${q[1]}`;
 if(st=='elbow')return hz?`M${p[0]},${p[1]}H${(p[0]+q[0])/2}V${q[1]}H${q[0]}`:`M${p[0]},${p[1]}V${(p[1]+q[1])/2}H${q[0]}V${q[1]}`;
 if(st=='curve')return hz?`M${p[0]},${p[1]}C${(p[0]+q[0])/2},${p[1]} ${(p[0]+q[0])/2},${q[1]} ${q[0]},${q[1]}`:`M${p[0]},${p[1]}C${p[0]},${(p[1]+q[1])/2} ${q[0]},${(p[1]+q[1])/2} ${q[0]},${q[1]}`;
 return `M${p[0]},${p[1]}L${q[0]},${q[1]}`}
function drawLines(){const st=document.getElementById('stage');if(!st||B().type!='board')return;let sv=st.querySelector('#lines');if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='lines';sv.style.cssText='position:absolute;left:0;top:0;width:4000px;height:3000px;pointer-events:none;z-index:1';st.prepend(sv);sv.addEventListener('pointerdown',lineClick)}
 const b=B();b.lines=(b.lines||[]).filter(l=>b.items.some(x=>x.id==l.a)&&b.items.some(x=>x.id==l.b));
 let h='<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>';
 b.lines.forEach((l,i)=>{const A=b.items.find(x=>x.id==l.a),C=b.items.find(x=>x.id==l.b),p=portPt(A,C,l.pa),q=portPt(C,A,l.pb),mid=[(A.x+A.w/2+C.x+C.w/2)/2,(A.y+A.h/2+C.y+C.h/2)/2],cc=(l.st=='curve'&&l.cp)?[mid[0]+l.cp[0],mid[1]+l.cp[1]]:null,d=linePath(p,q,l.st,cc),col=l.lc||'currentColor',wd=l.lw||2.5;
  const H=cc?[.25*p[0]+.5*cc[0]+.25*q[0],.25*p[1]+.5*cc[1]+.25*q[1]]:[(p[0]+q[0])/2,(p[1]+q[1])/2];
  h+=(l.t?`<text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2-6}" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor" stroke="${document.documentElement.dataset.theme=='dark'?'#1c2128':'#f3f1ec'}" stroke-width="4" paint-order="stroke" style="pointer-events:none">${esc(l.t)}</text>`:'')+
   `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}" ${l.dash?'stroke-dasharray="8 6"':''} ${l.arrow?'marker-end="url(#ah)"':''} ${l.s0?'marker-start="url(#ah)"':''}/><path data-l="${i}" d="${d}" fill="none" stroke="transparent" stroke-width="16" style="pointer-events:stroke;cursor:pointer"/>`+(lineSel==i?`<circle cx="${H[0]}" cy="${H[1]}" r="7" fill="#fff" stroke="${TC().acc}" stroke-width="2.5" data-h="${i}" style="pointer-events:all;cursor:move"/>`:'')});sv.innerHTML=h}
let lineSel=-1;
function lineDrag(i,ev){const l=B().lines[i];if(!l)return;
 const mv=e=>{const A=B().items.find(x=>x.id==l.a),C=B().items.find(x=>x.id==l.b);if(!A||!C)return;const pt=at(e);const mid=[(A.x+A.w/2+C.x+C.w/2)/2,(A.y+A.h/2+C.y+C.h/2)/2];const p=portPt(A,C,l.pa),q=portPt(C,A,l.pb);
  const cc=[2*pt[0]-.5*(p[0]+q[0]),2*pt[1]-.5*(p[1]+q[1])];l.cp=[cc[0]-mid[0],cc[1]-mid[1]];l.st='curve';drawLines()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);save()};
 addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function lineClick(ev){const t=ev.target;if(t.dataset&&t.dataset.h!=null){ev.preventDefault();ev.stopPropagation();lineDrag(+t.dataset.h,ev);return}if(t.dataset&&t.dataset.l!=null){lineSel=+t.dataset.l;drawLines()}}

async function editLineLabel(i){const l=B().lines[i];const t=(await askText('How are these connected?',l.t||''));if(t!==null){l.t=t;save()}}
function lineMenu(e,i){const l=B().lines[i],set=(k,v)=>()=>{l[k]=v;save()},LC=[['Default',''],['Red','#d9342b'],['Blue','#1f4fd8'],['Green','#2e8b57'],['Orange','#e67e22'],['Purple','#7d3c98'],['Gray','#7a8794']];
 showMenu(e.clientX,e.clientY,[{t:'Edit label',f:()=>editLineLabel(i)},{sep:1},{h:'Style'},{t:'Straight',f:set('st','')},{t:'Elbow (right angles)',f:set('st','elbow')},{t:'Curved',f:set('st','curve')},{sep:1},
  {t:l.dash?'Make solid':'Make dashed',f:()=>{l.dash=l.dash?0:1;save()}},{t:l.arrow?'Remove end arrow':'Add end arrow',f:()=>{l.arrow=l.arrow?0:1;save()}},{t:l.s0?'Remove start arrow':'Add start arrow',f:()=>{l.s0=l.s0?0:1;save()}},
  {sep:1},{h:'Thickness'},{t:'Thin',f:set('lw',1.5)},{t:'Normal',f:set('lw',2.5)},{t:'Thick',f:set('lw',4.5)},{sep:1},{h:'Color'},...LC.map(([n,c])=>({t:n,f:set('lc',c)})),{sep:1},{t:'Delete line',f:()=>{B().lines.splice(i,1);save()}}])}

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
(function(){const s=document.createElement('style');s.textContent=`header{background:var(--paper);color:var(--ink);border-bottom:1px solid var(--line)}header button{background:var(--card,#fff);color:var(--ink);border-color:var(--line)}#stat{color:#fff}
#srch{padding:5px 9px;border:1px solid var(--line);border-radius:8px;min-width:170px;background:var(--card,#fff);color:var(--ink);font:inherit}#menu{max-height:80vh;overflow:auto}
.it.head,.it.bl{background:transparent;border:0;box-shadow:none}.it.head .grip{background:transparent}.it.bl{resize:none;align-items:center}.tile{width:84px;height:84px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:40px;color:#17202b;margin-top:6px}.tname{font-weight:600;margin-top:6px;text-align:center}.tcnt{font-size:12px;color:var(--mut)}
.todo{flex:1;overflow:auto;padding:0 8px 8px}.tr{display:flex;align-items:center;gap:6px}.tr input[type=checkbox]{width:auto;padding:0;flex:none}.tr .tt{padding:4px;flex:1;min-height:26px;line-height:18px;white-space:pre-wrap;word-break:break-word;outline:none;display:block}.tr .tt:empty::before{content:attr(data-ph);color:var(--mut)}.todo{outline:none}.tr{user-select:text}
.tbl{flex:1;overflow:auto}.tbl table{border-collapse:collapse;width:100%}.tbl td{border:1px solid var(--line);padding:0}.tbl td input{padding:5px;width:100%}.tbar{padding:4px 8px;display:flex;gap:6px}.tbar button{padding:2px 8px}
#lines{color:#56606b}html[data-theme=dark] #lines{color:#cfd6de}html[data-theme=dark] header{background:#20262e}html[data-theme=dark] header button,html[data-theme=dark] #srch{background:#2a323c}html[data-theme=dark] .it.pc input,html[data-theme=dark] .it.pc textarea{color:#17202b}`;document.head.append(s);
 const i=document.createElement('input');i.id='srch';i.placeholder='Search this board';i.oninput=boardSearch;document.getElementById('theme').before(i)})();

/* ---------- v1.8: trash, breadcrumbs, rich text, map lookup, export ---------- */
function clean(h){const t=document.createElement('template');t.innerHTML=String(h||'');t.content.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n=>n.remove());t.content.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name)})});return t.innerHTML}
async function showMap(it){const q=(it.text||'').trim();if(!q)return;stat('Finding that place...');try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q)),j=await r.json();if(!j.length)return stat('Place not found',1);
 it.lat=+j[0].lat;it.lon=+j[0].lon;it.w=Math.max(it.w,360);it.h=Math.max(it.h,320);save();rebuild(it);stat('Map ready')}catch(e){stat('Could not load the map (needs internet)',1)}}
function trashAdd(L){S.trash=S.trash||[];L.forEach(i=>S.trash.push({b:B().id,it:JSON.parse(JSON.stringify(i)),d:Date.now()}));while(S.trash.length>30)S.trash.shift()}
function trashMenu(btn){const L=S.trash||[],r=btn.getBoundingClientRect(),lab=i=>String(i.text||i.title||i.name||i.t).slice(0,28);
 const items=L.length?L.slice().reverse().slice(0,15).map(x=>({t:'Restore: '+lab(x.it),f:()=>{const b=S.boards.find(b=>b.id==x.b&&b.type=='board')||(B().type=='board'?B():null);if(!b)return alert('Open a board first.');b.items.push(x.it);S.trash.splice(S.trash.indexOf(x),1);S.cur=S.boards.indexOf(b);save();show()}})).concat([{sep:1},{t:'Empty trash',f:async ()=>{if((await askYes('Permanently delete everything in the trash?'))){S.trash=[];save()}}}]):[{h:'Trash is empty'}];showMenu(r.left,r.bottom+4,items)}
function bchain(b){const c=[b];let g=0;while(c[0].parent&&g++<20){const p=S.boards.find(x=>x.id==c[0].parent);if(!p)break;c.unshift(p)}return c}
function bdepth(b){return bchain(b).length-1}
function crumbs(add){const c=bchain(B());if(c.length<2)return;const t=document.getElementById('tools');c.forEach((b,i)=>{if(i<c.length-1){add(b.name,()=>{S.cur=S.boards.indexOf(b);hist=[];save();show()});t.insertAdjacentHTML('beforeend','<span class="hint">/</span>')}else t.insertAdjacentHTML('beforeend','<b>'+esc(b.name)+'</b>')});t.insertAdjacentHTML('beforeend','<span class="sep"></span>')}
(function(){const s=document.createElement('style');s.textContent='.rt{flex:1;overflow:auto;padding:8px;outline:0}.rt h3{margin:.4em 0}.rt ul,.rt ol{margin:.3em 0;padding-left:1.4em}';document.head.append(s)})();

/* ---------- v1.9: blueprint image overlay (opacity, move, scale) ---------- */
function curUnder(){const p=B();if(p.type!='plan')return null;lvInit();return p.lv[p.cl].under||null}
function impPlan(file){const go=f=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=async ()=>{const c=document.createElement('canvas'),k=Math.min(1,2400/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const wd=parseFloat((await askText('How wide is this plan in real life, in meters? (you can fix the scale later with Set scale)','10')))||10;lvInit();const p=B();p.lv[p.cl].under={src:c.toDataURL('image/jpeg',.88),x:Math.round((-V.ox/V.s+.5)*10)/10,y:Math.round((-V.oy/V.s+.5)*10)/10,w:wd,op:.5,mul:true};tool='imgmove';save();tools();draw()};im.src=r.result};r.readAsDataURL(f)};
 if(typeof File!='undefined'&&file instanceof File){go(file);return}const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(f.files[0])go(f.files[0])};f.click()}
function underDraw(g,uu){const u=uu||curUnder();if(!u||u.hide)return;let im=UC[u.src];if(!im){im=UC[u.src]=new Image();im.onload=draw;im.src=u.src;return}if(!im.complete)return;
 g.globalAlpha=(u.op==null?.5:u.op)*(window.__fop==null?1:window.__fop);if(u.mul!==false)g.globalCompositeOperation='multiply';g.drawImage(im,V.ox+u.x*V.s,V.oy+u.y*V.s,u.w*V.s,u.w*V.s*im.height/im.width);g.globalCompositeOperation='source-over';g.globalAlpha=1}
function importMenu(b){const r=b.getBoundingClientRect(),u=curUnder();showMenu(r.left,r.bottom+2,[{h:'Import into this plan'},{t:u?'Image: replace the blueprint picture (PNG or JPG)':'Image: blueprint picture (PNG or JPG)',f:impPlan},{t:'Space Planner export (DXF, pick one or more floors)',f:impSP},{t:'Other DXF drawing (lines only)',f:impDxf}])}
function exportMenu(b){const r=b.getBoundingClientRect(),pic=f=>()=>{const keep=[selS,selX];selS=null;selX=[];draw();window.saveCanvasAs(document.getElementById('c2'),f,B().name||'plan');selS=keep[0];selX=keep[1];draw()};
 showMenu(r.left,r.bottom+2,[{h:'Drawings'},{t:'CAD file (.dxf)',f:()=>exportPlanDxf()},{t:'Vector drawing (.svg)',f:()=>exportPlanSvg()},{sep:1},{h:'Pictures'},{t:'PNG (.png)',f:pic('png')},{t:'JPEG (.jpg)',f:pic('jpg')},{t:'WebP (.webp)',f:pic('webp')}])}
function imgTools(add){const u=curUnder();const ib=add('Import',()=>importMenu(ib));ib.title='Import a picture, a Space Planner file or a DXF drawing';const eb=add('Export',()=>exportMenu(eb));eb.title='Export this plan as CAD, vector or picture';if(!u)return;const t=document.getElementById('tools');
 const lab=document.createElement('label');lab.style.cssText='display:flex;align-items:center;gap:6px;font-size:12px';lab.append('Opacity');const r=document.createElement('input');r.type='range';r.min=5;r.max=100;r.value=Math.round((u.op==null?.5:u.op)*100);r.style.cssText='width:110px;padding:0';r.oninput=()=>{u.op=r.value/100;draw()};r.onchange=()=>save();lab.append(r);t.append(lab);
 add('Move image',()=>{tool='imgmove';calA=null;tools()},tool=='imgmove');add('Set scale',()=>{tool='imgcal';calA=null;stat('Click two points on the image whose real distance you know');tools()},tool=='imgcal');
 add('Set width',async ()=>{const v=parseFloat((await askText('New width of the image in meters',u.w.toFixed(2))));if(v>0){u.w=v;save();draw()}});
 add(u.mul===false?'Blend: off':'Blend: on',()=>{u.mul=u.mul===false;save();tools();draw()}).title='When on, white parts of the image become see-through';
 add(u.hide?'Show image':'Hide image',()=>{u.hide=!u.hide;save();tools();draw()});add('Remove image',async ()=>{if((await askYes('Remove the image from this floor?'))){lvInit();delete B().lv[B().cl].under;tool='wall';save();tools();draw()}})}
let calA=null;
async function imgCal(w){const u=curUnder();if(!u)return;if(!calA){calA=[w[0],w[1]];stat('Now click the second point (Esc cancels)');draw();return}const d=Math.hypot(w[0]-calA[0],w[1]-calA[1]);if(d<.05)return;
 const real=parseFloat((await askText('Real distance between the two points, in meters?','3')));if(real>0){const k=real/d;u.x=calA[0]-(calA[0]-u.x)*k;u.y=calA[1]-(calA[1]-u.y)*k;u.w*=k;save();stat('Image scaled')}calA=null;draw()}
function calDraw(g,T){if(!calA)return;const t=T(calA);g.fillStyle=TC().danger;g.beginPath();g.arc(t[0],t[1],6,0,6.3);g.fill()}
addEventListener('keydown',e=>{if(e.key=='Escape'&&calA){calA=null;draw()}});
addEventListener('paste',e=>{if(B().type!='plan')return;const f=[...((e.clipboardData||{}).files||[])].find(f=>f.type.startsWith('image/'));if(f)impPlan(f)});
addEventListener('dragover',e=>{if(B().type=='plan'&&e.target.closest&&e.target.closest('#plan'))e.preventDefault()});
addEventListener('drop',e=>{if(B().type!='plan'||!(e.target.closest&&e.target.closest('#plan')))return;const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();impPlan(f)}});

/* ---------- v1.9: filled shapes (walls, rooms, doors, windows) and Space Planner import ---------- */
function drawPolys(g,T){const col={r:'rgba(200,170,130,.25)',w:TC().ink,d:'rgba(201,138,43,.85)',n:'rgba(110,170,225,.7)',f:'#8a8f96'};
 (B().polys||[]).forEach(q=>{if(q.p.length<2)return;g.beginPath();q.p.forEach((a,i)=>{const t=T(a);i?g.lineTo(t[0],t[1]):g.moveTo(t[0],t[1])});
  if(q.k=='a'){g.strokeStyle='#8a6a2a';g.lineWidth=1;g.stroke();return}g.closePath();g.fillStyle=q.c||col[q.k]||'#555';g.fill();if(q.k!='w'&&q.k!='r'){g.strokeStyle=TC().mut;g.lineWidth=1;g.stroke()}})}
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
function floorRank(n){n=String(n).toLowerCase();if(/basement/.test(n))return -1;if(/ground|lower/.test(n)||/\b(level|floor|lvl)[ _-]*0\b/.test(n))return 0;
 const words={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10};for(const k in words)if(n.includes(k))return words[k];
 const m=n.match(/(?:floor|level|lvl|story)[ _-]*(\d+)/)||n.match(/\d+/);return m?+(m[1]||m[0]):50}
function curOp(){if(window.__fop!=null)return window.__fop;const p=B();if(!p.lv)return 1;const l=p.lv[p.cl||0];return l&&l.op!=null?l.op:1}
function floorOpSlider(){lvInit();const l=B().lv[B().cl];const lab=document.createElement('label');lab.style.cssText='display:flex;align-items:center;gap:6px;font-size:12px';lab.append('Floor transparency');
 const r=document.createElement('input');r.type='range';r.min=5;r.max=100;r.value=Math.round((l.op==null?1:l.op)*100);r.style.cssText='width:110px;padding:0';r.oninput=()=>{l.op=r.value/100;draw()};r.onchange=()=>save();lab.append(r);$('#tools').append(lab)}
function impSP(){const f=document.createElement('input');f.type='file';f.accept='.dxf';f.multiple=true;f.onchange=async()=>{const fs=[...f.files];if(!fs.length)return;const rank=floorRank;fs.sort((a,b)=>rank(a.name)-rank(b.name)||a.name.localeCompare(b.name));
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

/* ---------- v1.10: selecting, shortcuts, columns that hold cards, entries, arrange ---------- */
const typing=()=>{const a=document.activeElement;return !!a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.isContentEditable)};
const selList=()=>msel.size?[...msel]:(sel?[sel]:[]);
function selectCard(it,d,add){if(!add&&!msel.has(it))clearSel();if(add&&msel.has(it)){msel.delete(it);d.classList.remove('sel');return}msel.add(it);d.classList.add('sel');sel=it;if(it.grp)B().items.forEach(o=>{if(o.grp==it.grp){msel.add(o);const e=cardEl(o);if(e)e.classList.add('sel')}});if(it.t=='entry'&&document.getElementById('epanel'))openEntry(it)}
const kc=k=>WT[k]||('hsl('+([...String(k)].reduce((a,c)=>a+c.charCodeAt(0),0)*37%360)+' 45% 45%)');
const cardEl=it=>document.querySelector('.it[data-id="'+it.id+'"]');
function applyGeom(it){const el=cardEl(it);if(el){el.style.left=it.x+'px';el.style.top=it.y+'px';el.style.width=it.w+'px';el.style.height=it.h+'px'}}
function dragSet(){const s=new Set(msel);msel.forEach(o=>{if(o.t=='col')B().items.forEach(c=>{if(c.col==o.id)s.add(c)})});msel.forEach(o=>{if(o.grp)B().items.forEach(c=>{if(c.grp==o.grp)s.add(c)})});return[...s]}
function colAt(it){const cx=it.x+it.w/2,cy=it.y+it.h/2,L=B().items.filter(c=>c.t=='col'&&c!=it&&cx>c.x&&cx<c.x+c.w&&cy>c.y&&cy<c.y+c.h);return L[L.length-1]||null}
function relayout(col){const b=B(),kids=b.items.filter(i=>i.col==col.id).sort((p,q)=>p.y-q.y);let y=col.y+46;
 kids.forEach(k=>{const nw=col.w-24;k.x=col.x+12;if(k.t=='img'||k.t=='draw'){k.ar=k.ar||((k.h-20)/(k.w||1));k.h=Math.round(nw*k.ar)+20}k.w=nw;k.y=y;y+=k.h+10;applyGeom(k)});col.h=Math.max(col.h,y-col.y+6);applyGeom(col)}
function relayoutAll(){const b=B();if(b.type!='board')return;b.items.forEach(i=>{if(i.col&&!b.items.some(c=>c.id==i.col))delete i.col});b.items.filter(i=>i.t=='col').forEach(relayout);drawLines()}
function dropIntoColumns(L){const b=B(),touched=new Set();L.forEach(it=>{if(it.t=='col')return;const c=colAt(it),old=it.col&&b.items.find(x=>x.id==it.col);if(c){it.col=c.id;touched.add(c)}else if(it.col)delete it.col;if(old)touched.add(old)});touched.forEach(relayout);drawLines()}
function delSel(){const D=selList();if(!D.length)return;trashAdd(D);B().items=B().items.filter(i=>!D.includes(i));D.forEach(i=>{const el=cardEl(i);if(el)el.remove()});msel.clear();sel=null;relayoutAll();save()}
let clip=[],clipLines=[],lastPt=null,shiftV=0;const curPt=()=>lastPt;
addEventListener('pointermove',e=>{const v=document.getElementById('view');if(v&&B().type=='board'&&v.contains(e.target))lastPt=at(e)},true);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()=='v'){shiftV=1;setTimeout(()=>shiftV=0,400)}},true);
function copyCards(){const L=selList();if(!L.length)return false;clip=JSON.parse(JSON.stringify(L));const ids=L.map(i=>i.id);clipLines=JSON.parse(JSON.stringify((B().lines||[]).filter(l=>ids.includes(l.a)&&ids.includes(l.b))));stat('Copied '+L.length+' card'+(L.length>1?'s':''));return true}
function pasteCards(at){if(!clip.length)return;const m={};let dx=0,dy=0;if(at){const x0=Math.min(...clip.map(o=>o.x)),y0=Math.min(...clip.map(o=>o.y));dx=Math.round(at[0]-x0);dy=Math.round(at[1]-y0)}
 const out=clip.map(o=>{const c=JSON.parse(JSON.stringify(o));m[o.id]=c.id=uid();c.x+=dx;c.y+=dy;delete c.gdoc;delete c.last;return c});
 out.forEach(c=>{if(c.col)c.col=m[c.col]||undefined;if(!c.col)delete c.col;B().items.push(c);$('#stage').append(mk(c))});(B().lines=B().lines||[]).push(...clipLines.map(l=>({...l,a:m[l.a],b:m[l.b]})));
 clearSel();out.forEach(c=>{msel.add(c);const el=cardEl(c);if(el)el.classList.add('sel')});sel=out[out.length-1];try{relayoutAll()}catch(e){}save()}
function dupSel(at){if(copyCards()){pasteCards(at)}}
addEventListener('copy',e=>{if(B().type!='board'||typing()||!selList().length)return;e.preventDefault();copyCards();e.clipboardData.setData('text/plain','lucid-cards')});
addEventListener('cut',e=>{if(B().type!='board'||typing()||!selList().length)return;e.preventDefault();copyCards();e.clipboardData.setData('text/plain','lucid-cards');delSel()});
addEventListener('paste',e=>{if(B().type!='board'||typing())return;const cd=e.clipboardData||{};if([...(cd.files||[])].some(f=>f.type.startsWith('image/')))return;const t=cd.getData?cd.getData('text/plain'):'';e.preventDefault();if(t=='lucid-cards'||(!t&&clip.length)){pasteCards(shiftV&&lastPt?lastPt:null)}else if(t){newItem('note',{text:t})}});
addEventListener('keydown',async e=>{const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(mod&&k=='f'){e.preventDefault();const s=document.getElementById('srch');if(s){s.focus();s.select()}return}
 if((e.key=='Delete'||e.key=='Backspace')&&B().type=='world'&&!typing()&&(wmsel.size||wsel)){e.preventDefault();const ids=wmsel.size?[...wmsel]:[wsel];if((await askYes('Delete '+ids.length+' entr'+(ids.length>1?'ies':'y')+' and their links?'))){B().ents=B().ents.filter(x=>!ids.includes(x.id));B().links=B().links.filter(l=>!ids.includes(l.a)&&!ids.includes(l.b));wmsel.clear();wsel=null;save();wMap();wSide()}return}
 if(B().type!='board'||typing())return;
 if(mod&&k=='g'){e.preventDefault();e.shiftKey?ungroupSel():groupSel()}
 else if(mod&&k=='d'){e.preventDefault();dupSel(e.shiftKey?curPt():null)}
 else if(mod&&k=='a'){e.preventDefault();B().items.forEach(i=>{msel.add(i);const el=cardEl(i);if(el)el.classList.add('sel')})}
 else if(k=='escape'){clearSel();const p=document.getElementById('epanel');if(p)p.remove()}
 else if(k=='enter'&&sel&&sel.t=='entry'){openEntry(sel)}
 else if(k.startsWith('arrow')&&selList().length){e.preventDefault();const st=e.shiftKey?50:10,dx=k=='arrowleft'?-st:k=='arrowright'?st:0,dy=k=='arrowup'?-st:k=='arrowdown'?st:0;dragSet().forEach(o=>{o.x=Math.max(0,o.x+dx);o.y=Math.max(0,o.y+dy);applyGeom(o)});drawLines();save()}});
function arrangeCards(){const b=B(),L=b.items.filter(i=>i.t!='col'&&!i.col);if(L.length<2)return;const C=L.map(i=>({i,x:i.x+i.w/2,y:i.y+i.h/2})),ix={};C.forEach(c=>ix[c.i.id]=c);const cx=520,cy=360;
 for(let n=0;n<300;n++)C.forEach(a=>{let fx=0,fy=0;C.forEach(c=>{if(a==c)return;const dx=a.x-c.x,dy=a.y-c.y,q=dx*dx+dy*dy+.01,d=Math.sqrt(q),f=60000/q;fx+=dx/d*f;fy+=dy/d*f});
  (b.lines||[]).forEach(l=>{const o=l.a==a.i.id?ix[l.b]:l.b==a.i.id?ix[l.a]:null;if(!o)return;const dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-320)*.02;fx+=dx/d*f;fy+=dy/d*f});fx+=(cx-a.x)*.0015;fy+=(cy-a.y)*.0015;a.x+=Math.max(-10,Math.min(10,fx));a.y+=Math.max(-10,Math.min(10,fy))});
 C.forEach(c=>{c.i.x=Math.max(10,Math.round(c.x-c.i.w/2));c.i.y=Math.max(10,Math.round(c.y-c.i.h/2))});save();showBoard()}
function worldToBoard(i){const b=S.boards[i];if(b.type!='world')return;b.items=(b.ents||[]).map(e=>({id:e.id,t:'entry',x:Math.max(10,Math.round(e.x*2.2)),y:Math.max(10,Math.round(e.y*2.2)),w:190,h:165,text:'',name:e.name,kind:e.type,img:e.img||'',bio:e.bio||'',tags:e.tags||[],fields:e.fields||{}}));
 b.lines=(b.links||[]).map(l=>({a:l.a,b:l.b,t:l.t||'',arrow:1,dash:0}));b.type='board';delete b.ents;delete b.links;S.cur=i;save();show()}
function timelineView(){const b=B();let p=document.getElementById('tlpanel');if(p){p.remove();return}p=ek('aside',{id:'tlpanel'},document.getElementById('main'));
 const L=b.items.filter(x=>x.t=='entry'&&x.fields&&x.fields.When).map(x=>({x,n:parseFloat(String(x.fields.When).replace(/[^0-9.\-]/g,''))})).sort((a,c)=>(isNaN(a.n)?1e12:a.n)-(isNaN(c.n)?1e12:c.n)||String(a.x.fields.When).localeCompare(String(c.x.fields.When)));
 p.innerHTML='<button id="tlx" style="float:right">Close</button><b>Timeline</b><div style="color:var(--mut);margin:6px 0">Entries with a When field, in order.</div>'+(L.length?L.map((o,i)=>`<div class="wi" data-i="${i}"><b>${esc(o.x.fields.When)}</b> ${esc(o.x.name)} <small>${esc(o.x.kind||'')}</small></div>`).join(''):'<div>Add a field called When to an entry (events have one) and it appears here.</div>');
 p.querySelector('#tlx').onclick=()=>p.remove();p.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>{const it=L[+r.dataset.i].x;clearSel();msel.add(it);sel=it;const el=cardEl(it);if(el)el.classList.add('sel');const v=document.getElementById('view');v.scrollTo(Math.max(0,it.x-120),Math.max(0,it.y-120))})}
function openEntry(it){let p=document.getElementById('epanel');if(!p)p=ek('aside',{id:'epanel'},document.getElementById('main'));const b=B();it.fields=it.fields||{};it.tags=it.tags||[];
 const kinds=kindLib(),tpl=[...new Set([...(WF[String(it.kind||'').toLowerCase()]||[]),...Object.keys(it.fields)])],
  others=b.items.filter(x=>x!=it&&x.t!='col'),lab=x=>String(x.t=='entry'?x.name:(x.text||x.title||x.name||x.t)).slice(0,32)||x.t,tags=tagLib(),
  links=(b.lines||[]).map((l,i)=>({l,i})).filter(o=>o.l.a==it.id||o.l.b==it.id);
 p.innerHTML=`<button id="ex" style="float:right">Close</button><b>Entry</b>
 <label>Name<input id="en" value="${esc(it.name||'')}"></label><div>Type</div><div>${kinds.map(k=>`<span class="chip ${it.kind==k?'on':''}" data-k="${esc(k)}">${esc(k)}</span>`).join('')}</div><input id="ek" placeholder="New type, press Enter" style="margin-top:6px">
 <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px"><button id="ei">${it.img?'Change picture':'Add picture'}</button><label style="margin:0;font-size:12px">Color <input id="ec" type="color" value="${/^#/.test(it.color||'')?it.color:'#7d3c98'}" style="width:40px;padding:0;margin:0"></label><button id="ecr">Auto color</button></div>
 ${it.img?`<img src="${it.img}" style="width:100%;border-radius:8px;margin-bottom:6px">`:''}
 ${tpl.map(k=>`<label>${esc(k)}<input data-f="${esc(k)}" value="${esc(it.fields[k]||'')}"></label>`).join('')}
 <div style="display:flex;gap:6px"><input id="efn" placeholder="Add your own field, e.g. Allegiance" style="margin-bottom:8px"><button id="efa" style="height:30px">Add</button></div>
 <label>Backstory and notes<textarea id="eb">${esc(it.bio||'')}</textarea></label>
 <div>Tags</div><div>${tags.map(t=>`<span class="chip ${it.tags.includes(t)?'on':''}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div><input id="ent" placeholder="New tag, press Enter" style="margin-top:6px">
 <div><b>Connections</b></div>${links.map(o=>{const x=b.items.find(z=>z.id==(o.l.a==it.id?o.l.b:o.l.a));return x?`<div class="wl"><span>${o.l.a==it.id?'':esc(lab(x))+' '}<i>${esc(o.l.t||'linked to')}</i>${o.l.a==it.id?' '+esc(lab(x)):' this'}</span><span><a data-le="${o.i}">edit</a> <a data-ld="${o.i}">remove</a></span></div>`:''}).join('')}
 <select id="elt" style="margin-top:8px"><option value="">Connect to...</option>${others.map(x=>`<option value="${x.id}">${esc(lab(x))} (${x.t=='entry'?esc(x.kind||'entry'):x.t})</option>`).join('')}</select><input id="elr" placeholder="How are they connected? Type anything"><button id="ela">Add connection</button>`;
 const q=s=>p.querySelector(s),ref=()=>{save();rebuild(it);const el=cardEl(it);if(el&&msel.has(it))el.classList.add('sel')},re=()=>{ref();openEntry(it)};
 q('#ex').onclick=()=>p.remove();
 q('#en').oninput=v=>{it.name=v.target.value;ref()};q('#ek').onkeydown=v=>{if(v.key=='Enter'&&v.target.value.trim()){const k=v.target.value.trim();S.kindLib=S.kindLib||[];if(!S.kindLib.includes(k))S.kindLib.push(k);S.kindDel=(S.kindDel||[]).filter(x=>x!=k);it.kind=k;re()}};p.querySelectorAll('[data-k]').forEach(c=>{c.onclick=()=>{it.kind=c.dataset.k;re()};c.oncontextmenu=e=>{e.preventDefault();kindMenu(e,c.dataset.k,it)}});q('#eb').oninput=v=>{it.bio=v.target.value;save()};
 q('#ec').oninput=v=>{it.color=v.target.value;ref()};q('#ecr').onclick=()=>{delete it.color;re()};
 p.querySelectorAll('[data-f]').forEach(i=>i.oninput=()=>{it.fields[i.dataset.f]=i.value;save()});
 q('#efa').onclick=()=>{const n=q('#efn').value.trim();if(n&&!(n in it.fields)){it.fields[n]='';save();openEntry(it)}};
 p.querySelectorAll('[data-t]').forEach(c=>{c.onclick=()=>{const t=c.dataset.t;it.tags=it.tags.includes(t)?it.tags.filter(x=>x!=t):[...it.tags,t];re()};c.oncontextmenu=e=>{e.preventDefault();tagMenu(e,c.dataset.t,it)}});q('#ent').onkeydown=v=>{if(v.key=='Enter'&&v.target.value.trim()){const tg=v.target.value.trim();it.tags.push(tg);S.tagLib=S.tagLib||[];if(!S.tagLib.includes(tg))S.tagLib.push(tg);S.tagDel=(S.tagDel||[]).filter(x=>x!=tg);re()}};
 p.querySelectorAll('[data-ld]').forEach(a=>a.onclick=()=>{b.lines.splice(+a.dataset.ld,1);save();drawLines();openEntry(it)});p.querySelectorAll('[data-le]').forEach(a=>a.onclick=()=>{editLineLabel(+a.dataset.le);openEntry(it)});
 q('#ela').onclick=()=>{const t=q('#elt').value;if(t){(b.lines=b.lines||[]).push({a:it.id,b:t,t:q('#elr').value.trim(),arrow:1,dash:0});save();drawLines();openEntry(it)}};
 q('#ei').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);it.img=c.toDataURL('image/jpeg',.8);re()};im.src=r.result};r.readAsDataURL(f.files[0])};f.click()}}
document.getElementById('newtab').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.left,r.top-6,[{t:'Board',f:()=>addTab('board')},{t:'Floor plan',f:()=>addTab('plan')},{t:'3D build (like Roblox Studio)',f:()=>addTab('build')}],true)};
(function(){const s=document.createElement('style');s.textContent=`#side{display:flex;flex-direction:column}#tabs{flex:1;overflow:auto}#newtab{margin-top:6px;width:38px;height:38px;border-radius:50%;font-size:24px;line-height:1;padding:0;align-self:flex-start;flex:none}
#view,#wsvg{user-select:none;-webkit-user-select:none}#view input,#view textarea,#view .rt{user-select:text;-webkit-user-select:text}
#epanel,#tlpanel{position:absolute;right:0;top:0;bottom:0;width:350px;background:var(--card,#fff);border-left:1px solid var(--line);overflow:auto;padding:12px;z-index:50}
#epanel input:not([type=checkbox]),#epanel select,#epanel textarea{width:100%;font:inherit;padding:6px;border:1px solid var(--line);border-radius:8px;margin:3px 0 8px}#epanel textarea{min-height:130px;resize:vertical}
.it.entry{align-items:center;text-align:center}.eav{width:64px;height:64px;border-radius:50%;margin-top:8px;display:flex;align-items:center;justify-content:center;font-size:24px;color:#fff;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.15)}.ename{font-weight:600;margin-top:6px;padding:0 6px;overflow:hidden;text-overflow:ellipsis;max-width:100%}.ekind{font-size:12px;color:var(--mut)}.etags{font-size:12px;color:var(--mut)}
html[data-theme=dark] #epanel,html[data-theme=dark] #tlpanel{background:#232a33}.it .grip,.it .tile,.it .tname,.it .tcnt,.it .eav,.it .ename,.it .ekind,.it .etags{user-select:none}`;document.head.append(s)})();

/* ---------- v1.10: select, move, resize and rotate furniture and labels ---------- */
let selS=null,selX=[];
const isSel=(k,i)=>!window.__noSel&&(selS&&selS.k==k&&selS.i==i)||selX.some(o=>o.k==k&&o.i==i);
function selItems(){return (selS?[selS]:[]).concat(selX)}
function segDist(a,b,w){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((w[0]-a[0])*dx+(w[1]-a[1])*dy)/L));return Math.hypot(w[0]-a[0]-k*dx,w[1]-a[1]-k*dy)}
function origOf(o){if(o.k=='p'){const q=(B().polys||[])[o.i];return{o,pp:q.p.map(c=>[...c])}}if(o.k=='w'){const q=B().walls[o.i];return{o,a:[...q.a],b:[...q.b]}}const L=o.k=='f'?B().furn:B().labels,v=L[o.i];return{o,x:v.x,y:v.y}}
function selPick(w,ev){const add=!!(ev&&(ev.shiftKey||ev.ctrlKey||ev.metaKey));const F=B().furn||[],Ls=B().labels||[],W=B().walls||[];let hit=null;
 for(let i=F.length-1;i>=0;i--)if(inFurn(F[i],w)){hit={k:'f',i};break}
 if(!hit)for(let i=Ls.length-1;i>=0;i--){const l=Ls[i],fs=l.s||14,hw=String(l.t).length*.3*fs/V.s,hh=fs/V.s;if(w[0]>l.x-hw-.1&&w[0]<l.x+hw+.1&&w[1]>l.y-hh&&w[1]<l.y+.4*hh){hit={k:'l',i};break}}
 if(!hit){const tol=Math.max(.18,8/V.s);let best=-1,bd=1e9;W.forEach((q,i)=>{const d=segDist(q.a,q.b,w);if(d>tol)return;const sc=d+((q.k=='d'||q.k=='n')?0:.06);if(sc<bd){bd=sc;best=i}});if(best>=0)hit={k:'w',i:best}}
 if(!hit){const PL=B().polys||[],tol=Math.max(.18,8/V.s);let best=-1,bs=1e18;PL.forEach((q,i)=>{if(!q.p||q.p.length<2||q.k=='r')return;let sc=null;if(q.k=='a'){let dm=1e9;for(let j=0;j<q.p.length-1;j++)dm=Math.min(dm,segDist(q.p[j],q.p[j+1],w));if(dm<=tol)sc=dm}else if(q.p.length>=3){if(inPoly(w,q.p)){sc=Math.abs(q.p.reduce((a,c,j)=>{const n=q.p[(j+1)%q.p.length];return a+c[0]*n[1]-n[0]*c[1]},0))/2}else{let dm=1e9;for(let j=0;j<q.p.length;j++)dm=Math.min(dm,segDist(q.p[j],q.p[(j+1)%q.p.length],w));if(dm<=tol)sc=dm}}if(sc!=null&&sc<bs){bs=sc;best=i}});if(best>=0)hit={k:'p',i:best}}
 if(!hit){if(!add){selS=null;selX=[]}drag={band:1,x0:w[0],y0:w[1],x1:w[0],y1:w[1]};draw();inspector();return}
 if(add){if(isSel(hit.k,hit.i)){if(selS&&selS.k==hit.k&&selS.i==hit.i)selS=selX.shift()||null;else selX=selX.filter(o=>!(o.k==hit.k&&o.i==hit.i));drag=null;draw();inspector();return}if(selS)selX.push(selS);selS=hit}
 else if(!isSel(hit.k,hit.i)){selS=hit;selX=[]}
 snap();drag={item:1,start:w,orig:selItems().map(origOf)};draw();inspector()}
function selDrag(w,ev){if(!drag||!drag.orig)return;let dx=w[0]-drag.start[0],dy=w[1]-drag.start[1];plGuide=null;
 if(ev&&ev.shiftKey){dx=Math.round(dx/.25)*.25;dy=Math.round(dy/.25)*.25}
 const r2=v=>Math.round(v*100)/100;
 drag.orig.forEach(c=>{if(c.o.k=='p'){const q=(B().polys||[])[c.o.i];if(q)q.p=c.pp.map(a=>[r2(a[0]+dx),r2(a[1]+dy)])}else if(c.o.k=='w'){const q=B().walls[c.o.i];if(!q)return;q.a=[r2(c.a[0]+dx),r2(c.a[1]+dy)];q.b=[r2(c.b[0]+dx),r2(c.b[1]+dy)]}else{const L=c.o.k=='f'?B().furn:B().labels,o=L[c.o.i];if(o){o.x=r2(c.x+dx);o.y=r2(c.y+dy)}}});
 draw()}
function bandPick(d){const x0=Math.min(d.x0,d.x1),x1=Math.max(d.x0,d.x1),y0=Math.min(d.y0,d.y1),y1=Math.max(d.y0,d.y1);
 if(x1-x0<.05&&y1-y0<.05){if(!d.add){selS=null;selX=[]}return}
 const found=[],inb=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
 (B().furn||[]).forEach((f,i)=>{const r=(f.r||0)*Math.PI/180,hx=(Math.abs(Math.cos(r))*(f.w||1)+Math.abs(Math.sin(r))*(f.d||1))/2,hy=(Math.abs(Math.sin(r))*(f.w||1)+Math.abs(Math.cos(r))*(f.d||1))/2;if(f.x+hx>=x0&&f.x-hx<=x1&&f.y+hy>=y0&&f.y-hy<=y1)found.push({k:'f',i})});
 (B().labels||[]).forEach((l,i)=>{if(inb(l.x,l.y))found.push({k:'l',i})});
 const segHit=(a,b)=>{let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const [p,q] of [[-dx,a[0]-x0],[dx,x1-a[0]],[-dy,a[1]-y0],[dy,y1-a[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return true};
 (B().walls||[]).forEach((q,i)=>{if(segHit(q.a,q.b))found.push({k:'w',i})});
 (B().polys||[]).forEach((q,i)=>{if(!q.p||q.k=='r')return;if(q.p.some(a=>inb(a[0],a[1]))||q.p.some((a,j)=>segHit(a,q.p[(j+1)%q.p.length])))found.push({k:'p',i})});
 const base=d.add?selItems():[];const all=base.concat(found),uniq=[];all.forEach(o=>{if(!uniq.some(u=>u.k==o.k&&u.i==o.i))uniq.push(o)});
 selS=uniq[0]||null;selX=uniq.slice(1)}
function deleteSel(){const items=selItems();if(!items.length)return;snap();
 ['f','l','w','p'].forEach(k=>{const L=k=='f'?B().furn:k=='l'?B().labels:k=='p'?B().polys:B().walls;items.filter(o=>o.k==k).map(o=>o.i).sort((a,b)=>b-a).forEach(i=>L.splice(i,1))});
 selS=null;selX=[];save();draw();inspector()}
let plGuide=null;
function guideDraw(g,T){if(!plGuide)return;g.save();g.strokeStyle=TC().danger;g.lineWidth=1;g.setLineDash([5,4]);g.beginPath();const W=(document.getElementById('c2')||{}).clientWidth||2000,H=(document.getElementById('c2')||{}).clientHeight||2000;
 if(plGuide.x!=null){const p=T([plGuide.x,0]);g.moveTo(p[0],0);g.lineTo(p[0],H)}if(plGuide.y!=null){const p=T([0,plGuide.y]);g.moveTo(0,p[1]);g.lineTo(W,p[1])}g.stroke();g.restore()}
function bandDraw(g,T){if(drag&&drag.band){const a=T([drag.x0,drag.y0]),b=T([drag.x1,drag.y1]),x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),W=Math.abs(b[0]-a[0]),H=Math.abs(b[1]-a[1]);g.fillStyle='rgba(31,79,216,.12)';g.fillRect(x,y,W,H);g.strokeStyle=TC().acc;g.lineWidth=1;g.strokeRect(x,y,W,H)}
 (B().walls||[]).forEach((q,i)=>{if(!isSel('w',i))return;const a=T(q.a),b=T(q.b);g.strokeStyle=TC().danger;g.lineWidth=3;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()});
 (B().polys||[]).forEach((q,i)=>{if(!isSel('p',i)||!q.p)return;g.strokeStyle=TC().danger;g.lineWidth=3;g.beginPath();q.p.forEach((a,j)=>{const t=T(a);j?g.lineTo(t[0],t[1]):g.moveTo(t[0],t[1])});if(q.k!='a')g.closePath();g.stroke()})}
function inspector(){let p=document.getElementById('insp');if(!selS||selS.k=='w'||selS.k=='p'||selX.length){if(p)p.remove();return}const o=(selS.k=='f'?B().furn:B().labels)[selS.i];if(!o){if(p)p.remove();return}
 if(!p)p=ek('div',{id:'insp'},document.getElementById('main'));const num=(id,l,v,st)=>`<label>${l}<input id="${id}" type="number" step="${st||.05}" value="${v}"></label>`;
 p.innerHTML=selS.k=='f'?`<b>${esc(o.k)}</b>${`<label>Name<input id="in_k" value="${esc(o.k)}"></label>`}${num('in_w','Width (m)',+o.w.toFixed(2))}${num('in_d','Depth (m)',+o.d.toFixed(2))}${num('in_h','Height (m)',+(o.h||.8).toFixed(2))}${num('in_z','Lift above floor (m)',+(o.z||0).toFixed(2))}${num('in_r','Rotation (degrees)',Math.round(o.r||0),1)}<div style="display:flex;gap:6px"><button id="in_dup">Duplicate</button><button id="in_del">Delete</button></div>`
  :`<b>Label</b><label>Text<input id="in_t" value="${esc(o.t)}"></label>${num('in_s','Text size',o.s||14,1)}<div style="display:flex;gap:6px"><button id="in_dup">Duplicate</button><button id="in_del">Delete</button></div>`;
 const q=s=>p.querySelector(s),on=(id,f)=>{const e=q(id);if(e)e.oninput=()=>{f(e);save();draw()}};
 on('#in_k',e=>{o.k=e.value});on('#in_w',e=>{o.w=Math.max(.05,+e.value||.05)});on('#in_d',e=>{o.d=Math.max(.05,+e.value||.05)});on('#in_h',e=>{o.h=Math.max(.05,+e.value||.05)});on('#in_z',e=>{o.z=Math.max(0,+e.value||0)});on('#in_r',e=>{o.r=((+e.value||0)%360+360)%360});on('#in_t',e=>{o.t=e.value});on('#in_s',e=>{o.s=Math.max(6,+e.value||14)});
 q('#in_del').onclick=()=>{deleteSel()};
 q('#in_dup').onclick=()=>{snap();const L=selS.k=='f'?B().furn:B().labels;L.push({...o,x:o.x+.5,y:o.y+.5});selS.i=L.length-1;save();draw();inspector()}}
addEventListener('keydown',e=>{if(B().type!='plan'||typing())return;if(e.key=='Delete'||e.key=='Backspace'){if(!selItems().length)return;e.preventDefault();deleteSel()}else if(e.key=='Escape'){selS=null;selX=[];draw();inspector()}});
(function(){const s=document.createElement('style');s.textContent='#insp{position:absolute;right:10px;top:10px;width:220px;background:var(--card,#fff);border:1px solid var(--line);border-radius:8px;padding:10px;z-index:60;box-shadow:0 4px 14px rgba(0,0,0,.2)}#insp label{display:block;font-size:12px;margin:4px 0}#insp input{width:100%;padding:5px;border:1px solid var(--line);border-radius:8px}html[data-theme=dark] #insp{background:#232a33}';document.head.append(s)})();

/* ---------- v1.10.1: 3D view drawn with a GPU depth buffer (fixes faces drawing over each other) ---------- */
function glInit(c){let g=null;try{g=c.getContext('webgl',{antialias:true})||c.getContext('experimental-webgl')}catch(e){}if(!g||!g.createShader)return;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec4 a_pos;attribute vec4 a_col;varying vec4 v_col;void main(){gl_Position=a_pos;v_col=a_col;}'));
 g.attachShader(pr,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec4 v_col;void main(){gl_FragColor=v_col;}'));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return;
 g.useProgram(pr);const lp=g.getAttribLocation(pr,'a_pos'),lc=g.getAttribLocation(pr,'a_col');g.enableVertexAttribArray(lp);g.enableVertexAttribArray(lc);c.__gl={g,buf:g.createBuffer(),lp,lc}}
function earClip(P){const n=P.length;if(n<3)return[];const V=[...Array(n).keys()];let area=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)V.reverse();
 const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),inT=(p,a,b,c)=>cr(a,b,p)>=0&&cr(b,c,p)>=0&&cr(c,a,p)>=0,out=[];let guard=0;
 while(V.length>3&&guard++<20000){let cut=false;for(let i=0;i<V.length;i++){const i0=V[(i+V.length-1)%V.length],i1=V[i],i2=V[(i+1)%V.length],a=P[i0],b=P[i1],c=P[i2];if(cr(a,b,c)<=1e-9)continue;let ok=true;
   for(const j of V){if(j==i0||j==i1||j==i2)continue;if(inT(P[j],a,b,c)){ok=false;break}}if(ok){out.push(i0,i1,i2);V.splice(i,1);cut=true;break}}if(!cut)V.splice(0,1)}
 if(V.length==3)out.push(V[0],V[1],V[2]);return out}
function glRender(gl,c,F,pc,L,ln,D){const g=gl.g,n=.05,Fz=D*8+500,A=(Fz+n)/(Fz-n),Bz=-2*Fz*n/(Fz-n),op=[],tr=[],lines=[];
 F.forEach(q=>{const br=.62+.38*Math.max(0,(q.n[0]*L[0]+q.n[1]*L[1]-q.n[2]*L[2])/ln),r=q.col[0]*br/255,gg=q.col[1]*br/255,b=q.col[2]*br/255,al=q.al==null?1:q.al,
   V=q.p.map(p=>{const k=pc(p);return[k[0],k[1],A*k[2]+Bz,k[2]]}),dst=al<1?tr:op;
  const idx=V.length==3?[0,1,2]:V.length==4?[0,1,2,0,2,3]:earClip(q.p.map(p=>[p[0],p[2]]));
  idx.forEach(i=>dst.push(V[i][0],V[i][1],V[i][2],V[i][3],r,gg,b,al));
  for(let i=0;i<V.length;i++){const a=V[i],e=V[(i+1)%V.length];lines.push(a[0],a[1],a[2],a[3],.09,.125,.17,.4,e[0],e[1],e[2],e[3],.09,.125,.17,.4)}});
 const draw=(arr,mode,dw,bl)=>{if(!arr.length)return;g.bindBuffer(g.ARRAY_BUFFER,gl.buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(arr),g.DYNAMIC_DRAW);g.vertexAttribPointer(gl.lp,4,g.FLOAT,false,32,0);g.vertexAttribPointer(gl.lc,4,g.FLOAT,false,32,16);
  g.depthMask(dw);if(bl)g.enable(g.BLEND);else g.disable(g.BLEND);g.drawArrays(mode,0,arr.length/8)};
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1);
 draw(op,g.TRIANGLES,true,false);draw(tr,g.TRIANGLES,false,true);g.disable(g.POLYGON_OFFSET_FILL);draw(lines,g.LINES,false,true);g.depthMask(true)}

/* ---------- v1.11: shapes, zoom, align, groups, export ---------- */
const SHP={rect:['Rectangle','<rect x="1" y="1" width="98" height="98"/>'],round:['Rounded rectangle','<rect x="1" y="1" width="98" height="98" rx="14" ry="14"/>'],ellipse:['Ellipse','<ellipse cx="50" cy="50" rx="49" ry="49"/>'],
 diamond:['Diamond','<polygon points="50,1 99,50 50,99 1,50"/>'],triangle:['Triangle','<polygon points="50,1 99,99 1,99"/>'],para:['Parallelogram','<polygon points="20,1 99,1 80,99 1,99"/>'],hex:['Hexagon','<polygon points="25,1 75,1 99,50 75,99 25,99 1,50"/>'],
 penta:['Pentagon','<polygon points="50,1 99,38 80,99 20,99 1,38"/>'],cyl:['Cylinder','<path d="M1,14 A49,13 0 0 1 99,14 V86 A49,13 0 0 1 1,86 Z"/><path d="M1,14 A49,13 0 0 0 99,14" fill="none"/>'],
 cloud:['Cloud','<path d="M25,80 A18,18 0 0 1 22,45 A22,22 0 0 1 60,25 A20,20 0 0 1 90,45 A17,17 0 0 1 80,80 Z"/>'],arrow:['Arrow','<polygon points="1,30 60,30 60,5 99,50 60,95 60,70 1,70"/>'],
 star:['Star','<polygon points="50,1 61,38 99,38 68,60 79,97 50,75 21,97 32,60 1,38 39,38"/>'],doc:['Document','<path d="M1,1 H99 V85 C75,68 50,100 1,85 Z"/>'],term:['Start / end (terminator)','<rect x="1" y="1" width="98" height="98" rx="50" ry="50"/>'],
 bubble:['Speech bubble','<path d="M1,1 H99 V70 H45 L25,99 L28,70 H1 Z"/>'],cross:['Plus','<polygon points="35,1 65,1 65,35 99,35 99,65 65,65 65,99 35,99 35,65 1,65 1,35 35,35"/>'],text:['Text only','']};
const FILLS=[['White','#ffffff'],['Light gray','#eeeeee'],['Blue','#cfe6f7'],['Green','#d6efd2'],['Yellow','#fff2b3'],['Orange','#ffd9b3'],['Red','#f8cecc'],['Purple','#e1d5e7'],['Strong blue','#1f4fd8'],['Strong green','#2e8b57'],['Strong red','#c0392b'],['Black','#17202b'],['No fill','']];
const BORDERS=[['Default','#33415c'],['Black','#17202b'],['Red','#c0392b'],['Blue','#1f4fd8'],['Green','#2e8b57'],['Orange','#e67e22'],['Purple','#7d3c98'],['White','#ffffff']];
const lum=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c||'');if(!m)return 255;const n=parseInt(m[1],16);return .299*(n>>16)+.587*((n>>8)&255)+.114*(n&255)};
function shapeSVG(it){const k=SHP[it.shape]||SHP.rect,txt=it.shape=='text';return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><g fill="${txt?'none':(it.c||'none')}" stroke="${txt?'none':(it.sw==0?'none':(it.sc||TC().ink))}" stroke-width="${it.sw==null?2:it.sw}" ${it.sd?'stroke-dasharray="7 5"':''} stroke-linejoin="round">${k[1].replace(/<(rect|ellipse|polygon|path)/g,'<$1 vector-effect="non-scaling-stroke"')}</g></svg>`}
function shapesMenu(r){showMenu(r.left,r.bottom+4,Object.keys(SHP).map(k=>({t:SHP[k][0],f:()=>newItem('shape',{shape:k,text:k=='text'?'Text':'',c:k=='text'?'':'#cfe6f7',sw:k=='text'?0:2})})))}
let bz=1,snapGrid=false;const sg=v=>snapGrid?Math.round(v/20)*20:v;
function applyZoom(){const st=document.getElementById('stage');if(st)st.style.zoom=bz}
function setZoom(z,cx,cy){const v=document.getElementById('view');if(!v)return;z=Math.max(.3,Math.min(2.5,z));const k=z/bz,r=v.getBoundingClientRect(),mx=cx==null?r.width/2:cx-r.left,my=cy==null?r.height/2:cy-r.top;bz=z;applyZoom();v.scrollLeft=(v.scrollLeft+mx)*k-mx;v.scrollTop=(v.scrollTop+my)*k-my;const zl=document.getElementById('zl');if(zl)zl.textContent=Math.round(bz*100)+'%'}
function zoomFit(){const L=B().items;if(!L.length)return;const v=document.getElementById('view'),x0=Math.min(...L.map(i=>i.x)),y0=Math.min(...L.map(i=>i.y)),x1=Math.max(...L.map(i=>i.x+i.w)),y1=Math.max(...L.map(i=>i.y+i.h)),z=Math.min(1.5,Math.max(.3,Math.min(v.clientWidth/(x1-x0+80),v.clientHeight/(y1-y0+80))));bz=z;applyZoom();v.scrollLeft=(x0-40)*z;v.scrollTop=(y0-40)*z;const zl=document.getElementById('zl');if(zl)zl.textContent=Math.round(z*100)+'%'}
function zoomTools(add){add('\u2212',()=>setZoom(bz/1.2)).title='Zoom out';const zb=add(Math.round(bz*100)+'%',()=>setZoom(1));zb.id='zl';zb.title='Reset zoom to 100%';add('+',()=>setZoom(bz*1.2)).title='Zoom in (or hold Ctrl and scroll)';add('Fit',zoomFit).title='Fit everything on screen';}
function alignCards(kind,L){if(L.length<2)return;const bx=Math.min(...L.map(i=>i.x)),by=Math.min(...L.map(i=>i.y)),ex=Math.max(...L.map(i=>i.x+i.w)),ey=Math.max(...L.map(i=>i.y+i.h)),f=L[0];
 L.forEach(i=>{if(kind=='left')i.x=bx;if(kind=='right')i.x=ex-i.w;if(kind=='center')i.x=Math.round((bx+ex)/2-i.w/2);if(kind=='top')i.y=by;if(kind=='bottom')i.y=ey-i.h;if(kind=='middle')i.y=Math.round((by+ey)/2-i.h/2);if(kind=='sw')i.w=f.w;if(kind=='sh')i.h=f.h});
 if(kind=='dh'||kind=='dv'){const h=kind=='dh',s=[...L].sort((a,b)=>h?a.x-b.x:a.y-b.y),tot=s.reduce((a,i)=>a+(h?i.w:i.h),0),gap=((h?ex-bx:ey-by)-tot)/(s.length-1);let pos=h?bx:by;s.forEach(i=>{if(h)i.x=Math.round(pos);else i.y=Math.round(pos);pos+=(h?i.w:i.h)+gap})}
 L.forEach(applyGeom);relayoutAll();drawLines();save()}
function groupSel(){const L=selList();if(L.length<2)return;const g=uid();L.forEach(i=>i.grp=g);save();stat('Grouped '+L.length+' cards')}
function ungroupSel(one){const L=one?B().items.filter(i=>i.grp==one.grp):selList().flatMap(i=>i.grp?B().items.filter(o=>o.grp==i.grp):[i]);L.forEach(i=>delete i.grp);save();stat('Ungrouped')}
function boardHTML(){const st=document.getElementById('stage'),b=B();if(!st||B().type!='board'||!b.items.length)return null;const cl=st.cloneNode(true);cl.style.zoom=1;
 cl.querySelectorAll('input,textarea').forEach(e=>{if(e.tagName=='TEXTAREA')e.textContent=e.value;else e.setAttribute('value',e.value);e.setAttribute('readonly','');e.removeAttribute('placeholder')});
 cl.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));cl.querySelectorAll('.grip button,.tbar,.rb').forEach(e=>e.remove());cl.querySelectorAll('.it.sel').forEach(e=>e.classList.remove('sel'));
 const oc=[...st.querySelectorAll('canvas')];cl.querySelectorAll('canvas').forEach((c,i)=>{const im=document.createElement('img');im.src=oc[i].toDataURL();im.style.cssText=c.style.cssText;c.replaceWith(im)});
 cl.querySelectorAll('.it').forEach(e=>{e.style.resize='none';e.style.cursor='default'});
 const pad=40,x0=Math.min(...b.items.map(i=>i.x))-pad,y0=Math.min(...b.items.map(i=>i.y))-pad,x1=Math.max(...b.items.map(i=>i.x+i.w))+pad,y1=Math.max(...b.items.map(i=>i.y+i.h))+pad,W=Math.max(200,Math.round(x1-x0)),H=Math.max(200,Math.round(y1-y0));
 cl.style.position='absolute';cl.style.left=-x0+'px';cl.style.top=-y0+'px';const dark=document.documentElement.dataset.theme=='dark',css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
 return{w:W,h:H,name:b.name.replace(/[^\w\-]+/g,'-'),html:'<!doctype html><html data-theme="'+(dark?'dark':'light')+'"><head><meta charset="utf-8"><title>'+esc(b.name)+'</title><style>'+css+'\nhtml,body{height:auto;margin:0}body{display:block;overflow:hidden}</style></head><body><div style="position:relative;width:'+W+'px;height:'+H+'px;overflow:hidden;background:'+(dark?'#1c2128':'#f3f1ec')+'">'+cl.outerHTML+'</div></body></html>'}}
function exportBoard(){const o=boardHTML();if(!o)return alert('Open a board with some cards first.');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([o.html],{type:'text/html'}));a.download=o.name+'.html';a.click();stat('Exported '+o.name+' as a web page')}
async function exportImage(fmt){if(!window.api)return alert('PNG and PDF export work in the desktop app.');const o=boardHTML();if(!o)return alert('Open a board with some cards first.');stat('Exporting...');
 try{const ok=await api.exportBoard({html:o.html,w:o.w,h:o.h,fmt,name:o.name});stat(ok?'Exported as '+fmt.toUpperCase():'Export cancelled')}catch(e){stat('Export failed',1);alert(e.message)}}
(function(){const s=document.createElement('style');s.textContent=`.it.shape{background:transparent!important;border:0;box-shadow:none}.it.shape .grip{position:absolute;top:0;left:0;right:0;z-index:3;opacity:0;background:rgba(23,32,43,.15)}.it.shape:hover .grip,.it.shape.sel .grip{opacity:1}.it.shape.sel{outline:2px dashed var(--acc)}
.stext{position:absolute;inset:14% 12%;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;outline:0;overflow-wrap:anywhere;user-select:none;font-size:14px;line-height:1.25}.stext[contenteditable=true]{user-select:text;cursor:text}`;document.head.append(s)})();

/* ---------- v1.11.1: free dragging; Shift snaps to a grid, Ctrl lines up with other cards ---------- */
const GRID=20;
function clearGuides(){const s=document.getElementById('guides');if(s)s.innerHTML=''}
function showGuides(gx,gy){const st=document.getElementById('stage');if(!st)return;let s=document.getElementById('guides');if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='guides';s.style.cssText='position:absolute;left:0;top:0;width:4000px;height:3000px;pointer-events:none;z-index:999999';st.append(s)}
 s.innerHTML=(gx!=null?`<line x1="${gx}" y1="0" x2="${gx}" y2="3000" stroke="#d9342b" stroke-width="1" stroke-dasharray="5 4"/>`:'')+(gy!=null?`<line x1="0" y1="${gy}" x2="4000" y2="${gy}" stroke="#d9342b" stroke-width="1" stroke-dasharray="5 4"/>`:'')}
function dragAdjust(grp,dx,dy,ev){clearGuides();if(!ev.shiftKey&&!ev.ctrlKey&&!ev.metaKey)return[dx,dy];
 const x0=Math.min(...grp.map(m=>m.x0)),y0=Math.min(...grp.map(m=>m.y0)),x1=Math.max(...grp.map(m=>m.x0+m.o.w)),y1=Math.max(...grp.map(m=>m.y0+m.o.h));
 if(ev.shiftKey)return[Math.round((x0+dx)/GRID)*GRID-x0,Math.round((y0+dy)/GRID)*GRID-y0];
 const mine=new Set(grp.map(m=>m.o)),O=B().items.filter(i=>!mine.has(i)),thr=8/bz,X=[x0+dx,(x0+x1)/2+dx,x1+dx],Y=[y0+dy,(y0+y1)/2+dy,y1+dy];let bx=null,by=null,gx=null,gy=null;
 O.forEach(o=>{const ox=[o.x,o.x+o.w/2,o.x+o.w],oy=[o.y,o.y+o.h/2,o.y+o.h];
  X.forEach(a=>ox.forEach(b=>{const d=b-a;if(Math.abs(d)<thr&&(bx===null||Math.abs(d)<Math.abs(bx))){bx=d;gx=b}}));Y.forEach(a=>oy.forEach(b=>{const d=b-a;if(Math.abs(d)<thr&&(by===null||Math.abs(d)<Math.abs(by))){by=d;gy=b}}))});
 if(bx!==null)dx+=bx;if(by!==null)dy+=by;if(gx!==null||gy!==null)showGuides(gx,gy);return[dx,dy]}
