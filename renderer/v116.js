/* Lucid Studio v1.14.9 - colours and materials, room areas, links to inspiration, update check, image shrinking */
(function(){
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const MAT=[['Oak','#c8a06a'],['Walnut','#6b4a32'],['White','#f2f0ea'],['Grey fabric','#8b9099'],['Black','#2b2b2e'],['Stone','#9a9a96'],['Brick','#a5523a'],['Sage','#8fa58b'],['Navy','#2f4468'],['Blush','#d9a3a3'],['Sky','#8fb7d8'],['Sand','#e3d3b1']];
 window.wcol=w=>w.col?hexRGB(w.col):[232,228,218];
 const swatches=(cur,cb,host)=>{const r=ek('div',{},host);r.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:6px 0';
  MAT.forEach(([n,c])=>{const b=ek('button',{title:n,onclick:()=>cb(c)},r);b.style.cssText='width:24px;height:24px;padding:0;border-radius:6px;border:2px solid '+(cur==c?'var(--acc)':'var(--line)')+';background:'+c});
  const ci=ek('input',{type:'color',value:cur||'#d4b88c',title:'Any colour'},r);ci.style.cssText='width:30px;height:26px;padding:0;border:0;background:none';ci.oninput=()=>cb(ci.value);
  const x=ek('button',{textContent:'Reset',onclick:()=>cb(null)},r);x.style.cssText='font-size:12px;padding:2px 8px'};
 /* ---------- colours dialog: selected walls, this floor, ground ---------- */
 function colourDialog(){const b=B(),M=modal('Colours and materials','420px');const walls=selItems().filter(s=>s.k=='w').map(s=>b.walls[s.i]).filter(Boolean);
  const sec=(t,fn)=>{const d=ek('div',{},M.body);d.style.marginBottom='10px';ek('b',{textContent:t},d);fn(d)};
  sec(walls.length?'Selected walls ('+walls.length+')':'Walls',d=>{if(!walls.length)return void(ek('div',{textContent:'Select one or more walls with the Select tool first, then open this again.'},d).style.cssText='font-size:12px;color:var(--mut)');swatches(walls[0].col,c=>{snap();walls.forEach(w=>{if(c)w.col=c;else delete w.col});save();draw()},d)});
  sec('This floor\u2019s slab (floors above the ground)',d=>{const l=(b.lv||[b])[b.cl||0];swatches(l.fc,c=>{if(b.lv){if(c)l.fc=c;else delete l.fc}save();draw()},d)});
  sec('Ground',d=>swatches(b.gcol,c=>{if(c)b.gcol=c;else delete b.gcol;save();draw()},d));
  ek('button',{textContent:'Close',onclick:M.close},M.foot)}
 const _fs=window.furnSel;window.furnSel=function(){_fs();const t=$('#tools'),b=document.createElement('button');b.textContent='Colours...';b.onclick=colourDialog;t.append(b)};
 /* ---------- inspector extras: colour and linked inspiration ---------- */
 const itemOf=l=>{if(!l)return null;const bd=S.boards.find(x=>x.id==l.b);return bd?{bd,it:(bd.items||[]).find(i=>i.id==l.i)}:null};
 function pickCard(cb){const M=modal('Link inspiration','620px');const inp=ek('input',{placeholder:'Filter by text (optional)',type:'search'},M.body);inp.style.cssText='width:100%;padding:8px';const g=ek('div',{},M.body);g.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;max-height:55vh;overflow:auto;margin-top:8px';
  const draw1=()=>{g.innerHTML='';const q=inp.value.trim().toLowerCase();let n=0;S.boards.forEach(bd=>{if(bd.type!='board')return;(bd.items||[]).forEach(it=>{if(!['img','note','entry','head','link','doc'].includes(it.t))return;const txt=String(it.name||it.text||it.title||it.caption||'');if(q&&!txt.toLowerCase().includes(q))return;if(++n>150)return;
    const d=ek('div',{},g);d.style.cssText='border:1px solid var(--line);border-radius:8px;padding:4px;cursor:pointer;height:110px;overflow:hidden;font-size:12px';
    d.innerHTML=(it.t=='img'?'<img loading="lazy" src="'+it.src+'" style="width:100%;height:80px;object-fit:cover;border-radius:4px">':it.t=='entry'&&it.img?'<img src="'+it.img+'" style="width:100%;height:80px;object-fit:cover;border-radius:4px">':'<div style="height:80px;overflow:hidden">'+esc(txt)+'</div>')+'<div style="color:var(--mut)">'+esc(bd.name)+'</div>';d.onclick=()=>{M.close();cb({b:bd.id,i:it.id})}})});if(!n)g.textContent='No cards found. Add images or notes to a board first.'};
  inp.oninput=draw1;draw1();ek('button',{textContent:'Cancel',onclick:M.close},M.foot)}
 function openLink(l){const r=itemOf(l);if(!r||!r.it)return alert('That card no longer exists.');S.cur=S.boards.indexOf(r.bd);save();show();setTimeout(()=>{const el=document.querySelector('.it[data-id="'+l.i+'"]');if(el){el.scrollIntoView({block:'center',inline:'center'});el.style.outline='4px solid '+TC().acc;setTimeout(()=>el.style.outline='',2500)}},120)}
 const _in=window.inspector;
 window.inspector=function(){_in.apply(this,arguments);const p=document.getElementById('insp');if(!p||!selS||selS.k=='w'||selX.length)return;const o=(selS.k=='f'?B().furn:B().labels)[selS.i];if(!o)return;
  const box=document.createElement('div');box.style.cssText='margin-top:8px;border-top:1px solid var(--line);padding-top:6px';p.append(box);
  if(selS.k=='f'){const h=document.createElement('div');h.textContent='Colour / material';h.style.fontSize='12px';box.append(h);swatches(o.col,c=>{if(c)o.col=c;else delete o.col;save();draw();inspector()},box)}
  const h2=document.createElement('div');h2.textContent='Inspiration';h2.style.fontSize='12px';box.append(h2);
  const r=itemOf(o.link);
  if(r&&r.it){const t=ek('div',{},box);t.style.cssText='margin:4px 0;font-size:12px';const it=r.it;t.innerHTML=(it.t=='img'?'<img src="'+it.src+'" style="width:100%;max-height:110px;object-fit:cover;border-radius:6px">':it.t=='entry'&&it.img?'<img src="'+it.img+'" style="width:100%;max-height:110px;object-fit:cover;border-radius:6px">':esc(String(it.name||it.text||it.title||'Card').slice(0,90)));
   const row=ek('div',{},box);row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';ek('button',{textContent:'Open card',onclick:()=>openLink(o.link)},row);ek('button',{textContent:'Change',onclick:()=>pickCard(l=>{o.link=l;save();draw();inspector()})},row);ek('button',{textContent:'Unlink',onclick:()=>{delete o.link;save();draw();inspector()}},row)}
  else ek('button',{textContent:'Link inspiration...',onclick:()=>pickCard(l=>{o.link=l;save();draw();inspector()})},box)};
 /* ---------- 2D overlay: room areas and link pins ---------- */
 const cache=new Map();
 function barrier(b){const W=[];const add=(a,c)=>W.push([a,c]);(b.walls||[]).forEach(w=>add(w.a,w.b));return W}
 function roomArea(b,lx,ly){const walls=barrier(b),polys=(b.polys||[]).filter(q=>q.k=='w');if(!walls.length&&!polys.length)return null;
  const key=JSON.stringify([walls,polys.map(q=>q.p),lx,ly]);if(cache.has(key))return cache.get(key);if(cache.size>200)cache.clear();
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const pt=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};walls.forEach(w=>{pt(w[0]);pt(w[1])});polys.forEach(q=>q.p.forEach(pt));x0-=.6;y0-=.6;x1+=.6;y1+=.6;
  if(lx<x0||lx>x1||ly<y0||ly>y1){cache.set(key,null);return null}
  const res=Math.max(.05,Math.max(x1-x0,y1-y0)/700),nx=Math.ceil((x1-x0)/res)+1,ny=Math.ceil((y1-y0)/res)+1,G=new Uint8Array(nx*ny);
  const mark=(x,y)=>{const i=Math.round((x-x0)/res),j=Math.round((y-y0)/res);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const u=i+a,v=j+c;if(u>=0&&v>=0&&u<nx&&v<ny)G[v*nx+u]=1}};
  walls.forEach(([a,c])=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(L/(res*.5)));for(let k=0;k<=n;k++)mark(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n)});
  polys.forEach(q=>{let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;q.p.forEach(p=>{a0=Math.min(a0,p[0]);a1=Math.max(a1,p[0]);b0=Math.min(b0,p[1]);b1=Math.max(b1,p[1])});for(let y=b0;y<=b1;y+=res)for(let x=a0;x<=a1;x+=res){let c=false;for(let i=0,j=q.p.length-1;i<q.p.length;j=i++){const A=q.p[i],B2=q.p[j];if((A[1]>y)!=(B2[1]>y)&&x<(B2[0]-A[0])*(y-A[1])/(B2[1]-A[1])+A[0])c=!c}if(c)mark(x,y)}});
  let si=Math.round((lx-x0)/res),sj=Math.round((ly-y0)/res);if(G[sj*nx+si]){let ok=false;for(let r=1;r<=4&&!ok;r++)for(let a=-r;a<=r&&!ok;a++)for(let c=-r;c<=r&&!ok;c++){const u=si+a,v=sj+c;if(u>=0&&v>=0&&u<nx&&v<ny&&!G[v*nx+u]){si=u;sj=v;ok=true}}if(!ok){cache.set(key,null);return null}}
  const seen=new Uint8Array(nx*ny),Q=[sj*nx+si];seen[Q[0]]=1;let n=0,open=false;
  for(let h=0;h<Q.length;h++){const k=Q[h],u=k%nx,v=(k-u)/nx;n++;if(u==0||v==0||u==nx-1||v==ny-1){open=true;break}[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const m=(v+c)*nx+u+a;if(!G[m]&&!seen[m]){seen[m]=1;Q.push(m)}})}
  const r=open?null:Math.round(n*res*res*10)/10;cache.set(key,r);return r}
 window.roomAreaAt=roomArea;
 const _bd=window.bandDraw;
 window.bandDraw=function(g,T){_bd(g,T);try{const b=B();if(b.type!='plan')return;const tc=TC();g.save();g.textAlign='center';
  (b.labels||[]).forEach(l=>{const a=roomArea(b,l.x,l.y);if(a==null)return;const p=T([l.x,l.y]),fs=Math.max(11,(l.s||14)-2);g.font='400 '+fs+'px Inter,Segoe UI,system-ui,sans-serif';g.fillStyle=tc.mut;g.fillText('about '+a.toFixed(1)+' m\u00B2',p[0],p[1]+fs+4)});
  const pin=(x,y,k)=>{const p=T([x,y]);g.fillStyle=tc.acc;g.strokeStyle=tc.card;g.lineWidth=2;g.beginPath();g.arc(p[0]+k,p[1]-k,6,0,7);g.fill();g.stroke()};
  (b.furn||[]).forEach(f=>{if(f.link)pin(f.x,f.y,Math.min(40,f.w*V.s/2))});(b.labels||[]).forEach(l=>{if(l.link)pin(l.x,l.y,18)});g.restore()}catch(e){}};
 /* ---------- updates ---------- */
 const cmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0)?1:-1}return 0};
 let upd=null;
 async function checkUpdates(manual){if(!window.api||!api.checkUpdate)return manual&&alert('Update checks work in the desktop app.');
  const r=await api.checkUpdate();
  if(!r.repo){if(!manual)return;const v=prompt('GitHub repository that builds the app (for example yourname/lucid-studio). The app will check its newest release.','');if(!v)return;if(!await api.setRepo(v))return alert('That does not look like owner/name.');return checkUpdates(true)}
  if(r.error){if(manual)alert(r.error);return}
  if(r.tag&&cmp(r.tag,r.cur)>0){upd=r;showUpd()}else{upd=null;const b=document.getElementById('updb');if(b)b.remove();if(manual)alert('You have the newest version ('+r.cur+').')}}
 function showUpd(){let b=document.getElementById('updb');if(!b){b=document.createElement('button');b.id='updb';const s=document.getElementById('stat');s.after(b)}b.textContent='Update '+upd.tag+' available';b.style.cssText='background:var(--acc);color:#fff;border:0;border-radius:99px;padding:3px 10px;font-size:12px;cursor:pointer';b.onclick=()=>{api.openUrl(upd.url)}}
 if(window.api&&api.checkUpdate){setTimeout(()=>checkUpdates(false),4000);setInterval(()=>checkUpdates(false),6*3600*1000)}
 /* ---------- shrink stored images ---------- */
 function shrink(src,max){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const o=c.toDataURL('image/jpeg',.78);res(o.length<src.length*.9?o:null)};im.onerror=()=>res(null);im.src=src})}
 async function shrinkAll(){const L=[];S.boards.forEach(b=>(b.items||[]).forEach(it=>{if(it.t=='img'&&it.src&&it.src.length>250000)L.push([it,'src']);if(it.t=='entry'&&it.img&&it.img.length>250000)L.push([it,'img'])}));
  if(!L.length)return alert('No large images found. Nothing to shrink.');if(!confirm('Shrink '+L.length+' large image(s) to at most 1200 px? Photos get slightly softer; the file gets much smaller. A backup of the current data is saved first.'))return;
  if(window.api)try{await api.backup(JSON.stringify(S))}catch(e){}
  let before=0,after=0,done=0;for(const [it,k] of L){const o=await shrink(it[k],1200);before+=it[k].length;if(o){after+=o.length;it[k]=o;done++}else after+=it[k].length;stat('Shrinking images... '+(done)+'/'+L.length)}
  save();show();const mb=v=>(v/1048576).toFixed(1);stat('Saved '+mb(before-after)+' MB ('+done+' images)');alert('Done. '+done+' images shrunk, '+mb(before-after)+' MB saved (from '+mb(before)+' MB to '+mb(after)+' MB).')}
 /* lazy-load images in cards */
 new MutationObserver(m=>{m.forEach(x=>x.addedNodes.forEach(n=>{if(n.querySelectorAll)n.querySelectorAll('img:not([loading])').forEach(i=>{i.loading='lazy';i.decoding='async'})}))}).observe(document.body,{childList:true,subtree:true});
 /* big projects: the browser store is small, the app also keeps a full copy in a file; use it when it is newer */
 if(window.api&&api.loadLocal)(async()=>{try{const t=await api.loadLocal();if(!t)return;const d=JSON.parse(t);if(d&&d.boards&&(d.t||0)>(S.t||0)+1000){S=d;if(S.cur==null||S.cur>=S.boards.length)S.cur=0;show();stat('Loaded the full copy saved by the app')}}catch(e){}})();
 window.moreItems=(window.moreItems||[]).concat([{t:'Shrink stored images (saves space)',f:shrinkAll},{t:'Check for updates / set update repository',f:()=>checkUpdates(true)}]);
 window.shrinkAllImages=shrinkAll;window.checkUpdates=checkUpdates;
})();
