(function(){const s=document.createElement('style');s.textContent=`#world{position:absolute;inset:0;display:flex}#wsvg{flex:1;min-width:0;background:#eceae3 radial-gradient(#cfcabd 1px,transparent 1px) 0 0/24px 24px;touch-action:none;cursor:grab}
#wside{width:330px;flex:none;overflow:auto;background:#fff;border-left:1px solid var(--line);padding:12px}#wside input,#wside select,#wside textarea{width:100%;font:inherit;padding:6px;border:1px solid var(--line);border-radius:6px;margin:3px 0 8px}
#wside textarea{min-height:160px;resize:vertical}.chip{display:inline-block;padding:2px 9px;margin:2px;border-radius:99px;border:1px solid var(--line);cursor:pointer;font-size:12px}.chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.wl{display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px solid #eee;font-size:13px}.wl a{cursor:pointer;color:var(--acc)}.wi{cursor:pointer;padding:5px 0;border-bottom:1px solid #eee}`;document.head.append(s);
 if(window.api)window.prompt=(m,d)=>api.prompt(m,d);document.getElementById('addW').onclick=()=>{S.boards.push({id:uid(),name:'World',type:'world',ents:[],links:[]});S.cur=S.boards.length-1;save();show()}})();

/* ---------- World tab ---------- */
const WT={character:'#c0392b',place:'#2e8b57',kingdom:'#7d3c98',item:'#b7950b',event:'#d35400',other:'#5d6d7e'},WTAGS=['WIP','Draft','Canon','Final'],WP=['rules','lives in','member of','allied with','enemy of','born in','owns','located in'];
let wsel=null,wq='',wv={x:0,y:0,k:1},wd=null;
const E=id=>B().ents.find(e=>e.id==id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),wHit=e=>!wq||(e.name+' '+e.type+' '+e.tags.join(' ')).toLowerCase().includes(wq);
const wp=e=>{const r=$('#wsvg').getBoundingClientRect();return[(e.clientX-r.left-wv.x)/wv.k,(e.clientY-r.top-wv.y)/wv.k]};
function worldTools(add,hint){add('New entry',wNew);const q=document.createElement('input');q.placeholder='Search by name, type or tag';q.value=wq;q.style.cssText='padding:5px 8px;border:1px solid var(--line);border-radius:6px';q.oninput=()=>{wq=q.value.toLowerCase();wMap();wSide()};$('#tools').append(q);hint('Drag entries on the map. Click one to edit its page and links. Drag the background to pan, scroll to zoom.')}
function wNew(){const e={id:uid(),type:'character',name:'New entry',img:'',bio:'',tags:['WIP'],x:(300-wv.x)/wv.k+Math.random()*160,y:(220-wv.y)/wv.k+Math.random()*120};B().ents.push(e);wsel=e.id;save();wMap();wSide()}
function showWorld(){const b=B();b.ents=b.ents||[];b.links=b.links||[];$('#main').innerHTML='<div id="world"><svg id="wsvg"></svg><aside id="wside"></aside></div>';const s=$('#wsvg');
 s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);const n=e.target.closest('[data-id]');if(n){const en=E(n.dataset.id),p=wp(e);wsel=en.id;wd={en,dx:p[0]-en.x,dy:p[1]-en.y};wSide()}else wd={pan:1,x:e.clientX,y:e.clientY}};
 s.onpointermove=e=>{if(!wd)return;if(wd.pan){wv.x+=e.clientX-wd.x;wv.y+=e.clientY-wd.y;wd.x=e.clientX;wd.y=e.clientY}else{const p=wp(e);wd.en.x=p[0]-wd.dx;wd.en.y=p[1]-wd.dy}wMap()};
 s.onpointerup=()=>{if(wd&&!wd.pan)save();wd=null;wMap()};
 s.onwheel=e=>{e.preventDefault();const r=s.getBoundingClientRect(),nk=Math.max(.3,Math.min(3,wv.k*(e.deltaY<0?1.1:1/1.1))),mx=e.clientX-r.left,my=e.clientY-r.top;wv.x=mx-(mx-wv.x)*nk/wv.k;wv.y=my-(my-wv.y)*nk/wv.k;wv.k=nk;wMap()};wMap();wSide()}
function wMap(){const b=B(),s=$('#wsvg');if(!s)return;let h=`<g transform="translate(${wv.x},${wv.y}) scale(${wv.k})">`;
 b.links.forEach(l=>{const a=E(l.a),c=E(l.b);if(!a||!c)return;h+=`<g opacity="${wHit(a)&&wHit(c)?1:.15}"><line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}" stroke="#7a8794" stroke-width="2"/><text x="${(a.x+c.x)/2}" y="${(a.y+c.y)/2-5}" font-size="11" fill="#4a5662" text-anchor="middle">${esc(l.t||'')}</text></g>`});
 b.ents.forEach(e=>{const sl=e.id==wsel;h+=`<g data-id="${e.id}" opacity="${wHit(e)?1:.2}" style="cursor:pointer"><clipPath id="cp${e.id}"><circle cx="${e.x}" cy="${e.y}" r="28"/></clipPath><circle cx="${e.x}" cy="${e.y}" r="${sl?33:30}" fill="${WT[e.type]||WT.other}" stroke="${sl?'#17202b':'#fff'}" stroke-width="3"/>`+
  (e.img?`<image href="${e.img}" x="${e.x-28}" y="${e.y-28}" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${e.id})"/>`:`<text x="${e.x}" y="${e.y+6}" text-anchor="middle" font-size="18" fill="#fff">${esc((e.name||'?')[0])}</text>`)+
  `<text x="${e.x}" y="${e.y+48}" text-anchor="middle" font-size="13" font-weight="600" fill="#17202b">${esc(e.name)}</text>`+(e.tags.length?`<text x="${e.x}" y="${e.y+62}" text-anchor="middle" font-size="10" fill="#5b6673">${esc(e.tags.join(', '))}</text>`:'')+'</g>'});s.innerHTML=h+'</g>'}
function wSide(){const a=$('#wside');if(!a)return;const b=B(),e=wsel&&E(wsel);
 if(!e){a.innerHTML='<b>World entries</b><div style="margin:8px 0;color:var(--mut)">'+(b.ents.length?'Click an entry to open its page.':'Press New entry to start. Add characters, places, kingdoms and items, then link them together.')+'</div>'+b.ents.filter(wHit).map(x=>`<div class="wi" data-o="${x.id}"><b style="color:${WT[x.type]}">${esc(x.type)}</b> ${esc(x.name)} <small>${esc(x.tags.join(', '))}</small></div>`).join('');a.querySelectorAll('[data-o]').forEach(n=>n.onclick=()=>{wsel=n.dataset.o;wMap();wSide()});return}
 const tags=[...new Set([...WTAGS,...e.tags])],links=b.links.filter(l=>l.a==e.id||l.b==e.id);
 a.innerHTML=`<button id="wb">All entries</button> <button id="wdel" style="float:right;color:#a3341a">Delete</button><label>Name<input id="wn" value="${esc(e.name)}"></label><label>Type<select id="wt">${Object.keys(WT).map(k=>`<option ${k==e.type?'selected':''}>${k}</option>`).join('')}</select></label>${e.img?`<img src="${e.img}" style="width:100%;border-radius:6px;margin-bottom:6px">`:''}<button id="wi">${e.img?'Change picture':'Add picture'}</button><label style="display:block;margin-top:8px">Backstory and notes<textarea id="wbio">${esc(e.bio)}</textarea></label><div>Tags</div><div>${tags.map(t=>`<span class="chip ${e.tags.includes(t)?'on':''}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div><input id="wnt" placeholder="New tag, press Enter" style="margin-top:6px"><div><b>Links</b></div>`+
  links.map(l=>{const o=E(l.a==e.id?l.b:l.a);return o?`<div class="wl"><span>${l.a==e.id?'':esc(o.name)+' '}<i>${esc(l.t||'linked to')}</i>${l.a==e.id?' '+esc(o.name):' this'}</span><a data-d="${b.links.indexOf(l)}">remove</a></div>`:''}).join('')+
  `<select id="wlt" style="margin-top:8px"><option value="">Link to...</option>${b.ents.filter(x=>x.id!=e.id).map(x=>`<option value="${x.id}">${esc(x.name)} (${x.type})</option>`).join('')}</select><input id="wlr" list="wlp" placeholder="How? e.g. rules, lives in, member of"><datalist id="wlp">${WP.map(p=>`<option>${p}</option>`).join('')}</datalist><button id="wla">Add link</button>`;
 const q=s=>a.querySelector(s),re=()=>{save();wMap();wSide()};
 q('#wb').onclick=()=>{wsel=null;wMap();wSide()};q('#wdel').onclick=()=>{if(confirm('Delete "'+e.name+'" and its links?')){b.ents=b.ents.filter(x=>x!=e);b.links=b.links.filter(l=>l.a!=e.id&&l.b!=e.id);wsel=null;re()}};
 q('#wn').oninput=v=>{e.name=v.target.value;save();wMap()};q('#wt').onchange=v=>{e.type=v.target.value;save();wMap()};q('#wbio').oninput=v=>{e.bio=v.target.value;save()};
 a.querySelectorAll('[data-t]').forEach(c=>c.onclick=()=>{const t=c.dataset.t;e.tags=e.tags.includes(t)?e.tags.filter(x=>x!=t):[...e.tags,t];re()});
 q('#wnt').onkeydown=v=>{if(v.key=='Enter'&&v.target.value.trim()){e.tags.push(v.target.value.trim());re()}};
 a.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{b.links.splice(+x.dataset.d,1);re()});
 q('#wla').onclick=()=>{const t=q('#wlt').value;if(t){b.links.push({a:e.id,b:t,t:q('#wlr').value.trim()});re()}};
 q('#wi').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);e.img=c.toDataURL('image/jpeg',.85);re()};im.src=r.result};r.readAsDataURL(f.files[0])};f.click()}}

/* ---------- importers (desktop app only) ---------- */
const needApp=()=>{if(!window.api){alert('This import works in the desktop app (Studio.exe), not in a browser.');return 1}};
function imgData(src,x,y){const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const w=260;newItem('img',{src:c.toDataURL('image/jpeg',.85),x,y,w,h:Math.round(w*im.height/im.width)+20})};im.src=src}
async function impPin(){if(needApp())return;const u=prompt('Paste the Pinterest board link');if(!u)return;stat('Collecting pins, this can take a minute...');
 try{const L=await api.pinterest(u);L.forEach((s,i)=>imgData(s,60+(i%4)*290,40+Math.floor(i/4)*270));stat('Imported '+L.length+' pins')}catch(e){stat('Pinterest import failed',1);alert(e.message)}}
async function impG(){if(needApp())return;const u=prompt('Paste the Google Doc, Sheet or Slides link');if(!u)return;stat('Importing...');
 try{const r=await api.google(u);newItem('note',{text:r.kind+'\n\n'+r.text,w:380,h:320,c:'#ffffff'});stat('Imported '+r.kind)}catch(e){stat('Google import failed',1);alert(e.message)}}
function impPlan(){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const r=new FileReader();r.onload=()=>{const w=parseFloat(prompt('How wide is this plan in real life, in meters?','10'));if(w>0){B().under={src:r.result,w};save();draw()}};r.readAsDataURL(f.files[0])};f.click()}
const UC={};function underDraw(g){const u=B().under;if(!u)return;let im=UC[u.src];if(!im){im=UC[u.src]=new Image();im.onload=draw;im.src=u.src;return}if(!im.complete)return;g.globalAlpha=.55;g.drawImage(im,V.ox,V.oy,u.w*V.s,u.w*V.s*im.height/im.width);g.globalAlpha=1}

/* ---------- Google connection and note <-> Google Doc sync ---------- */
async function gConnect(){if(needApp())return;const id=prompt('Google OAuth client ID (see README step "Google")');if(!id)return;const sc=prompt('Google OAuth client secret');if(!sc)return;stat('Finish signing in, in your browser...');
 try{await api.gConnect(id.trim(),sc.trim());stat('Google connected')}catch(e){stat('Google connection failed',1);alert(e.message)}}
function linkDoc(it,btn){if(needApp())return;const u=prompt('Paste the Google Doc link. Use a doc made just for this note (plain text only; clear the box to unlink).',it.gdoc?'https://docs.google.com/document/d/'+it.gdoc:'');if(u===null)return;
 if(!u.trim()){delete it.gdoc;btn.textContent='Link doc';save();return}const m=u.match(/\/d\/([\w-]+)/);if(!m)return alert('That is not a Google Doc link.');it.gdoc=m[1];it.last=null;btn.textContent='Linked';save();syncNow()}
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
