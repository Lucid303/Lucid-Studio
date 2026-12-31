/* v1.41.0: Map card rebuilt as an interactive map: pan and zoom, search, pins with notes, distance measuring, 4 map styles */
(function(){
 const LAYERS={streets:['Streets','https://tile.openstreetmap.org/{z}/{x}/{y}.png',19],dark:['Dark','https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',19],terrain:['Terrain','https://tile.opentopomap.org/{z}/{x}/{y}.png',17],sat:['Satellite','https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',18]};
 const PC=['#e03131','#f08c00','#2f9e44','#1971c2','#7048e8','#17202b'];
 const css=document.createElement('style');css.textContent=`
 .mpw{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;position:relative;background:var(--card,#fff)}
 .mpb{display:flex;flex-wrap:wrap;align-items:center;gap:3px;padding:3px 4px;border-bottom:1px solid var(--line);flex:none}
 .mpb input[type=search],.mpb input.mq{flex:1;min-width:90px;padding:4px 8px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:var(--ink);font:inherit;font-size:12.5px;height:26px;box-sizing:border-box}
 .mpb button{padding:2px 8px!important;min-height:0!important;width:auto!important;height:26px!important;font-size:12px;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--ink)}
 .mpb button:hover{background:var(--line)}.mpb button.on{background:var(--acc);color:#fff}
 .mpb .sep{width:1px;height:18px;background:var(--line);margin:0 2px}
 .mpm{position:relative;flex:1;min-height:0;overflow:hidden;background:#cfd8dc;cursor:grab;touch-action:none;user-select:none}
 .mpm.pin{cursor:crosshair}.mpm.ms{cursor:crosshair}.mpm.drag{cursor:grabbing}
 .mpm .tl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
 .mpm .tl img{position:absolute;max-width:none;user-select:none;-webkit-user-drag:none}
 .mpm svg.ov{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}
 .mpm .mk{position:absolute;width:28px;height:36px;margin:-34px 0 0 -14px;cursor:pointer;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}
 .mpm .mk.sel{z-index:5;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 2px 2px rgba(0,0,0,.5))}
 .mpm .mk span{position:absolute;left:50%;top:-2px;transform:translate(-50%,-100%);white-space:nowrap;font:600 11px system-ui;background:rgba(255,255,255,.93);color:#17202b;border-radius:5px;padding:1px 5px;max-width:140px;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
 .mpm .zb{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:1px;z-index:6}
 .mpm .zb button{width:28px!important;height:28px!important;min-height:0!important;padding:0!important;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);font-size:16px;line-height:1}
 .mpm .att{position:absolute;right:4px;bottom:2px;font-size:10px;background:rgba(255,255,255,.75);padding:0 4px;border-radius:4px;color:#333;z-index:6;pointer-events:none}
 .mpm .ro{position:absolute;left:6px;bottom:4px;font-size:11px;background:rgba(255,255,255,.9);color:#17202b;border-radius:6px;padding:2px 7px;z-index:6;pointer-events:none}
 .mpm .off{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(255,255,255,.95);color:#17202b;border-radius:10px;padding:10px 14px;font-size:12.5px;text-align:center;z-index:6;max-width:80%;display:none}
 .mpm .pop{position:absolute;z-index:8;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3);padding:8px;width:210px;display:flex;flex-direction:column;gap:6px;cursor:default}
 .mpm .pop input,.mpm .pop textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:7px;padding:4px 6px;font:inherit;font-size:12.5px;background:var(--card,#fff);color:var(--ink)}
 .mpm .pop textarea{height:64px;resize:none}.mpm .pop .cr{display:flex;gap:5px;align-items:center}.mpm .pop .cr i{width:16px;height:16px;border-radius:50%;cursor:pointer;border:2px solid transparent;box-shadow:0 0 0 1px var(--line)}.mpm .pop .cr i.on{border-color:var(--acc)}
 .mpm .pop .br{display:flex;gap:4px;justify-content:space-between}.mpm .pop button{padding:2px 8px;font-size:12px}
 .mpm .sr{position:absolute;left:6px;top:6px;z-index:7;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3);width:min(300px,calc(100% - 60px));max-height:60%;overflow:auto}
 .mpm .sr button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:6px 10px;font-size:12px;color:var(--ink);border-radius:0}.mpm .sr button:hover{background:var(--line)}
 .mpside{width:240px;flex:none;border-left:1px solid var(--line);overflow:auto;padding:6px;display:flex;flex-direction:column;gap:6px;background:var(--card,#fff);color:var(--ink)}
 .mpside .pi{border:1px solid var(--line);border-radius:9px;padding:6px 8px;cursor:pointer}.mpside .pi.on{border-color:var(--acc)}.mpside .pi b{font-size:12.5px;display:flex;align-items:center;gap:6px}.mpside .pi b i{width:10px;height:10px;border-radius:50%;flex:none}.mpside .pi small{display:block;color:var(--mut);font-size:11px;white-space:pre-wrap}
 .mpside h4{margin:2px 2px 0;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}
 .mpfull .modal{width:min(1180px,95vw)!important;height:min(820px,92vh);display:flex;flex-direction:column;max-width:none}.mpfull .mbody{flex:1;min-height:0;display:flex;padding:0;overflow:hidden}`;
 document.head.append(css);
 const TS=256,RAD=Math.PI/180;
 const px=(lat,lon,z)=>{const n=TS*Math.pow(2,z),s=Math.sin(Math.max(-.9999,Math.min(.9999,Math.sin(lat*RAD)))*1);const y=(1-Math.log((1+Math.sin(lat*RAD))/(1-Math.sin(lat*RAD)))/(2*Math.PI))/2;return[(lon+180)/360*n,y*n]};
 const ll=(x,y,z)=>{const n=TS*Math.pow(2,z),lon=x/n*360-180,m=Math.PI*(1-2*y/n),lat=Math.atan(Math.sinh(m))/RAD;return[lat,lon]};
 const hav=(a,b)=>{const R=6371008.8,dl=(b[0]-a[0])*RAD,dn=(b[1]-a[1])*RAD,h=Math.sin(dl/2)**2+Math.cos(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
 const fmtD=m=>m<1000?Math.round(m)+' m ('+Math.round(m*3.28084)+' ft)':(m/1000).toFixed(m<1e4?2:1)+' km ('+(m/1609.344).toFixed(m<1e4?2:1)+' mi)';
 const pinSVG=c=>'<svg viewBox="0 0 28 36" width="28" height="36"><path d="M14 35C14 35 2 21 2 13.5a12 12 0 0 1 24 0C26 21 14 35 14 35z" fill="'+c+'" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13.5" r="4.5" fill="#fff"/></svg>';
 function ensure(it){if(!it.view){it.view={lat:20,lon:0,z:2};if(it.lat!=null){it.view={lat:it.lat,lon:it.lon,z:14}}}
  if(!it.pins)it.pins=[];if(it.lat!=null&&!it.pins.length&&it.text){it.pins.push({id:uid(),lat:it.lat,lon:it.lon,t:it.text.split(',')[0],n:'',c:PC[0]})}
  if(!it.layer)it.layer='streets';return it}
 async function geocode(q){const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q='+encodeURIComponent(q));if(!r.ok)throw 0;return r.json()}
 function mount(d,it,opts){opts=opts||{};const full=!!opts.full;ensure(it);
  const st={mode:'pan',sel:null,route:(it.route||[]).map(p=>p.slice()),ok:0,err:0};
  const root=document.createElement('div');root.className='mpw';d.append(root);
  const bar=document.createElement('div');bar.className='mpb';root.append(bar);
  const row=document.createElement('div');row.style.cssText='display:flex;flex:1;min-height:0';root.append(row);
  const map=document.createElement('div');map.className='mpm';map.style.flex='1';map.style.minWidth='0';row.append(map);
  const tl=document.createElement('div');tl.className='tl';map.append(tl);
  const ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.setAttribute('class','ov');map.append(ov);
  const mks=document.createElement('div');map.append(mks);
  const ro=document.createElement('div');ro.className='ro';map.append(ro);
  const att=document.createElement('div');att.className='att';map.append(att);
  const off=document.createElement('div');off.className='off';off.innerHTML='Map pictures need an internet connection.<br>Your pins and notes still work.';map.append(off);
  const zb=document.createElement('div');zb.className='zb';map.append(zb);
  const zin=document.createElement('button');zin.textContent='+';zin.title='Zoom in';const zout=document.createElement('button');zout.textContent='\u2212';zout.title='Zoom out';zb.append(zin,zout);
  let sr=null;const closeSR=()=>{if(sr){sr.remove();sr=null}};
  const V=it.view,W=()=>map.clientWidth||300,H=()=>map.clientHeight||200;
  const tiles=new Map();
  const toScreen=(lat,lon)=>{const c=px(V.lat,V.lon,V.z),p=px(lat,lon,V.z);return[p[0]-c[0]+W()/2,p[1]-c[1]+H()/2]};
  const fromScreen=(x,y)=>{const c=px(V.lat,V.lon,V.z);return ll(c[0]+x-W()/2,c[1]+y-H()/2,V.z)};
  const clampV=()=>{V.z=Math.max(1,Math.min(LAYERS[it.layer][2],V.z));V.lat=Math.max(-84,Math.min(84,V.lat));V.lon=((V.lon+540)%360)-180};
  let raf=0;const draw=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})};
  function render(){clampV();const w=W(),h=H(),zi=Math.floor(V.z),k=Math.pow(2,V.z-zi),ts=TS*k,c=px(V.lat,V.lon,zi),n=Math.pow(2,zi);
   const x0=Math.floor((c[0]-w/2/k)/TS),x1=Math.floor((c[0]+w/2/k)/TS),y0=Math.max(0,Math.floor((c[1]-h/2/k)/TS)),y1=Math.min(n-1,Math.floor((c[1]+h/2/k)/TS));
   const want=new Set(),L=LAYERS[it.layer];
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const wx=((x%n)+n)%n,key=it.layer+'/'+zi+'/'+x+'/'+y;want.add(key);let im=tiles.get(key);
    if(!im){im=new Image();im.draggable=false;im.crossOrigin='anonymous';im.onload=()=>{st.ok++;off.style.display='none'};im.onerror=()=>{st.err++;im.style.visibility='hidden';setTimeout(()=>{if(!st.ok&&st.err>2)off.style.display='block'},800)};im.src=L[1].replace('{z}',zi).replace('{x}',wx).replace('{y}',y);tl.append(im);tiles.set(key,im)}
    im.style.width=im.style.height=ts+0.6+'px';im.style.left=Math.round((x*TS-c[0])*k+w/2)+'px';im.style.top=Math.round((y*TS-c[1])*k+h/2)+'px'}
   [...tiles.keys()].forEach(key=>{if(!want.has(key)){tiles.get(key).remove();tiles.delete(key)}});
   att.textContent=it.layer=='sat'?'Imagery \u00A9 Esri':it.layer=='dark'?'\u00A9 OpenStreetMap, CARTO':it.layer=='terrain'?'\u00A9 OpenStreetMap, OpenTopoMap':'\u00A9 OpenStreetMap contributors';
   /* overlay: measure line */
   let o='';const rp=(it.route&&!st.measuring?it.route:st.route);
   if(rp&&rp.length){const pts=rp.map(p=>toScreen(p[0],p[1]));o+='<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#e8590c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 5"/>';pts.forEach(p=>{o+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#fff" stroke="#e8590c" stroke-width="2"/>'})}
   ov.innerHTML=o;
   /* pins */
   mks.innerHTML='';it.pins.forEach(p=>{const s=toScreen(p.lat,p.lon);if(s[0]<-40||s[0]>w+40||s[1]<-20||s[1]>h+60)return;const m=document.createElement('div');m.className='mk'+(st.sel==p.id?' sel':'');m.style.left=s[0]+'px';m.style.top=s[1]+'px';m.innerHTML=pinSVG(p.c||PC[0])+(p.t?'<span></span>':'');if(p.t)m.querySelector('span').textContent=p.t;m.title=p.t||'Pin';
    m.onpointerdown=e=>{e.stopPropagation();if(e.button!=0)return;pinDrag(e,p,m)};mks.append(m)});
   const rt=route();ro.textContent=(st.measuring||rt?'Distance: '+fmtD(rt)+'   ':'')+V.lat.toFixed(4)+', '+V.lon.toFixed(4)+'  zoom '+V.z.toFixed(1);
   if(side)renderSide()}
  const route=()=>{const r=st.measuring?st.route:(it.route||[]);let t=0;for(let i=1;i<r.length;i++)t+=hav(r[i-1],r[i]);return r.length>1?t:0};
  /* pan, zoom */
  let pan=null,moved=0;
  map.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.closest('.zb,.pop,.sr'))return;if(e.button!=0&&e.button!=1)return;closeSR();pan={x:e.clientX,y:e.clientY,lat:V.lat,lon:V.lon,at:fromScreen(e.clientX-map.getBoundingClientRect().left,e.clientY-map.getBoundingClientRect().top)};moved=0;map.setPointerCapture(e.pointerId);map.classList.add('drag')});
  map.addEventListener('pointermove',e=>{if(!pan)return;const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(Math.abs(dx)+Math.abs(dy)>3)moved=1;if(!moved)return;const c=px(pan.lat,pan.lon,V.z),n=ll(c[0]-dx,c[1]-dy,V.z);V.lat=n[0];V.lon=n[1];draw()});
  map.addEventListener('pointerup',e=>{if(!pan)return;const was=pan;pan=null;map.classList.remove('drag');
   if(!moved){const r=map.getBoundingClientRect(),at=fromScreen(e.clientX-r.left,e.clientY-r.top);
    if(st.mode=='pin'){addPin(at[0],at[1])}else if(st.mode=='measure'){st.measuring=true;st.route.push(at);draw()}else if(st.sel){st.sel=null;closePop();draw()}}
   else{save()}});
  map.addEventListener('dblclick',e=>{if(e.target.closest('.zb,.pop,.sr,.mk'))return;if(st.mode=='measure'){e.preventDefault();return}zoomAt(e,1)});
  map.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();const r=map.getBoundingClientRect(),at=fromScreen(e.clientX-r.left,e.clientY-r.top);
   showMenu(e.clientX,e.clientY,[{t:'Drop a pin here',f:()=>addPin(at[0],at[1])},{t:'Center map here',f:()=>{V.lat=at[0];V.lon=at[1];save();draw()}},{t:'Copy coordinates',f:()=>{try{navigator.clipboard.writeText(at[0].toFixed(6)+', '+at[1].toFixed(6));stat('Coordinates copied')}catch(x){}}},{t:'Open here in Google Maps',f:()=>open('https://www.google.com/maps/@'+at[0].toFixed(6)+','+at[1].toFixed(6)+','+Math.round(V.z)+'z','_blank')}])});
  function zoomAt(e,dz){const r=map.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,a=fromScreen(x,y);V.z+=dz;clampV();const c=px(a[0],a[1],V.z);const t=px(V.lat,V.lon,V.z);/* keep point under cursor */
   const nc=[c[0]-(x-W()/2),c[1]-(y-H()/2)];const n=ll(nc[0],nc[1],V.z);V.lat=n[0];V.lon=n[1];save();draw()}
  map.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoomAt(e,-Math.sign(e.deltaY)*.5)},{passive:false});
  zin.onclick=e=>{e.stopPropagation();V.z+=1;save();draw()};zout.onclick=e=>{e.stopPropagation();V.z-=1;save();draw()};
  zin.onpointerdown=zout.onpointerdown=e=>e.stopPropagation();
  /* pins */
  function addPin(lat,lon,t){const p={id:uid(),lat,lon,t:t||'',n:'',c:PC[it.pins.length%PC.length]};it.pins.push(p);st.sel=p.id;save();draw();setTimeout(()=>popFor(p,true),30);return p}
  function pinDrag(e,p,m){const sx=e.clientX,sy=e.clientY;let mv=0;const s0=toScreen(p.lat,p.lon);m.setPointerCapture(e.pointerId);
   m.onpointermove=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>4)mv=1;if(!mv)return;const n=fromScreen(s0[0]+dx,s0[1]+dy);p.lat=n[0];p.lon=n[1];m.style.left=(s0[0]+dx)+'px';m.style.top=(s0[1]+dy)+'px'};
   m.onpointerup=ev=>{m.onpointermove=m.onpointerup=null;if(mv){save();draw()}else{st.sel=p.id;draw();popFor(p)}}}
  let pop=null;const closePop=()=>{if(pop){pop.remove();pop=null}};
  function popFor(p,focus){closePop();const s=toScreen(p.lat,p.lon);pop=document.createElement('div');pop.className='pop';pop.onpointerdown=e=>e.stopPropagation();pop.ondblclick=e=>e.stopPropagation();pop.oncontextmenu=e=>e.stopPropagation();
   const ti=document.createElement('input');ti.placeholder='Name this place';ti.value=p.t||'';const no=document.createElement('textarea');no.placeholder='Notes';no.value=p.n||'';
   ti.oninput=()=>{p.t=ti.value;save();draw2()};no.oninput=()=>{p.n=no.value;save();if(side)renderSide()};
   const cr=document.createElement('div');cr.className='cr';PC.forEach(c=>{const i=document.createElement('i');i.style.background=c;if(p.c==c)i.className='on';i.onclick=()=>{p.c=c;save();cr.querySelectorAll('i').forEach(x=>x.classList.toggle('on',x==i));draw2()};cr.append(i)});
   const br=document.createElement('div');br.className='br';const del=document.createElement('button');del.textContent='Delete';del.onclick=()=>{it.pins=it.pins.filter(x=>x!=p);st.sel=null;closePop();save();draw()};
   const gm=document.createElement('button');gm.textContent='Google Maps';gm.onclick=()=>open('https://www.google.com/maps/search/?api=1&query='+p.lat.toFixed(6)+','+p.lon.toFixed(6),'_blank');const ok=document.createElement('button');ok.textContent='Done';ok.onclick=closePop;br.append(del,gm,ok);
   pop.append(ti,no,cr,br);map.append(pop);const pw=210,ph=pop.offsetHeight;pop.style.left=Math.max(4,Math.min(W()-pw-4,s[0]-pw/2))+'px';pop.style.top=Math.max(4,Math.min(H()-ph-4,s[1]+6))+'px';if(focus)ti.focus()}
  function draw2(){const keep=pop;pop=null;draw();pop=keep}
  /* toolbar */
  const q=document.createElement('input');q.type='search';q.className='mq';q.placeholder='Search a place or address';q.value=it.text||'';q.onpointerdown=e=>e.stopPropagation();q.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')go()};q.oninput=()=>{it.text=q.value;save()};bar.append(q);
  const bt=(t,tip,f)=>{const b=document.createElement('button');b.textContent=t;b.title=tip;b.onclick=e=>{e.stopPropagation();f(e,b)};bar.append(b);return b};
  async function go(){const s=q.value.trim();if(!s)return;closeSR();
   const m=s.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);if(m){V.lat=+m[1];V.lon=+m[2];V.z=Math.max(V.z,13);save();draw();return}stat('Searching...');
   try{const R=await geocode(s);if(!R.length){stat('No place found for that search',1);return}stat(R.length==1?'Found it':R.length+' places found. Pick one.');
    if(R.length==1)pickR(R[0]);else{sr=document.createElement('div');sr.className='sr';R.forEach(r=>{const b=document.createElement('button');b.textContent=r.display_name;b.onclick=e=>{e.stopPropagation();pickR(r);closeSR()};sr.append(b)});sr.onpointerdown=e=>e.stopPropagation();map.append(sr)}}
   catch(e){stat('Search needs an internet connection',1)}}
  function pickR(r){V.lat=+r.lat;V.lon=+r.lon;V.z=r.boundingbox?Math.max(3,Math.min(17,Math.log2(360/Math.max(.0005,Math.abs(+r.boundingbox[3]-+r.boundingbox[2])))-Math.log2(W()/TS)+.2)):15;it.lat=V.lat;it.lon=V.lon;
   const name=(r.display_name||'').split(',')[0];if(!it.pins.some(p=>Math.abs(p.lat-V.lat)<1e-4&&Math.abs(p.lon-V.lon)<1e-4))addPin(V.lat,V.lon,name);else{save();draw()}}
  const goB=bt('Go','Search',go);bar.append(Object.assign(document.createElement('span'),{className:'sep'}));
  const mp=bt('Pan','Drag to move the map',()=>setMode('pan')),mpi=bt('Pin','Click the map to drop a pin',()=>setMode('pin')),mm=bt('Measure','Click points to measure a distance (double-click or Enter to finish)',()=>setMode('measure'));
  const lb=bt(LAYERS[it.layer][0],'Map style',(e,b)=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,Object.keys(LAYERS).map(k=>({t:(it.layer==k?'\u2713 ':'')+LAYERS[k][0],f:()=>{it.layer=k;lb.textContent=LAYERS[k][0];tiles.forEach(i=>i.remove());tiles.clear();save();draw()}})))});
  const fit=bt('Fit pins','Zoom to show every pin',()=>fitPins());
  let side=null,sideEl=null;
  if(!full)bt('\u26F6','Open the big map',()=>openFull(it));
  function setMode(m){st.mode=m;[mp,mpi,mm].forEach((b,i)=>b.classList.toggle('on',['pan','pin','measure'][i]==m));map.classList.toggle('pin',m=='pin');map.classList.toggle('ms',m=='measure');
   if(m!='measure'&&st.measuring)finishMeasure(false);if(m=='measure'&&!st.measuring){st.route=[];st.measuring=false}draw()}
  function finishMeasure(keep){if(keep&&st.route.length>1){it.route=st.route.map(p=>p.slice());save()}st.measuring=false;draw()}
  map.addEventListener('dblclick',e=>{if(st.mode=='measure'&&st.route.length>1){st.route.pop();finishMeasure(true);setMode('pan')}});
  function fitPins(){const P=it.pins;if(!P.length){stat('No pins yet');return}if(P.length==1){V.lat=P[0].lat;V.lon=P[0].lon;V.z=Math.max(V.z,14)}else{let a=90,b=-90,c=180,dd=-180;P.forEach(p=>{a=Math.min(a,p.lat);b=Math.max(b,p.lat);c=Math.min(c,p.lon);dd=Math.max(dd,p.lon)});V.lat=(a+b)/2;V.lon=(c+dd)/2;
    for(let z=17;z>=1;z--){V.z=z;const s1=toScreen(b,c),s2=toScreen(a,dd);if(Math.abs(s2[0]-s1[0])<W()-120&&Math.abs(s2[1]-s1[1])<H()-120)break}}save();draw()}
  root.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;e.stopPropagation();if(e.key=='Escape'){closePop();closeSR();if(st.measuring){finishMeasure(false)}setMode('pan')}
   if(e.key=='Enter'&&st.mode=='measure'&&st.route.length>1){finishMeasure(true);setMode('pan')}
   if((e.key=='Delete'||e.key=='Backspace')&&st.sel){it.pins=it.pins.filter(p=>p.id!=st.sel);st.sel=null;closePop();save();draw()}
   if(e.key=='+'||e.key=='='){V.z+=1;save();draw()}if(e.key=='-'){V.z-=1;save();draw()}});
  root.tabIndex=0;root.style.outline='none';map.addEventListener('pointerdown',()=>root.focus({preventScroll:true}),true);
  /* measuring extras */
  const clr=bt('Clear line','Remove the measured line',()=>{it.route=[];st.route=[];st.measuring=false;save();draw()});
  /* big view side panel */
  function renderSide(){if(!sideEl)return;sideEl.innerHTML='<h4>Pins ('+it.pins.length+')</h4>';
   if(!it.pins.length){const e=document.createElement('small');e.style.color='var(--mut)';e.textContent='Search for a place, or choose Pin and click the map.';sideEl.append(e)}
   it.pins.forEach(p=>{const c=document.createElement('div');c.className='pi'+(st.sel==p.id?' on':'');c.innerHTML='<b><i></i><span></span></b><small></small>';c.querySelector('i').style.background=p.c||PC[0];c.querySelector('span').textContent=p.t||'(unnamed pin)';c.querySelector('small').textContent=p.n||(p.lat.toFixed(4)+', '+p.lon.toFixed(4));
    c.onclick=()=>{st.sel=p.id;V.lat=p.lat;V.lon=p.lon;V.z=Math.max(V.z,13);draw();setTimeout(()=>popFor(p),20)};sideEl.append(c)});
   const rt=route();if(rt){const e=document.createElement('div');e.innerHTML='<h4>Measured line</h4>';const s=document.createElement('small');s.style.fontSize='12px';s.textContent=fmtD(rt)+', '+(it.route||st.route).length+' points';e.append(s);sideEl.append(e)}}
  if(full){side=true;sideEl=document.createElement('div');sideEl.className='mpside';row.append(sideEl)}
  new ResizeObserver(()=>draw()).observe(map);
  setMode('pan');draw();
  return{root,draw,fitPins,go,st,addPin};
 }
 function openFull(it){const back=document.createElement('div');back.className='mback mpfull';const box=document.createElement('div');box.className='modal';back.append(box);
  const h=document.createElement('h3');h.textContent='Map';const x=document.createElement('button');x.textContent='Done';h.append(x);box.append(h);const body=document.createElement('div');body.className='mbody';box.append(body);document.body.append(back);
  mount(body,it,{full:true});const close=()=>{back.remove();save();try{rebuild(it)}catch(e){}};x.onclick=close;back.onpointerdown=e=>{if(e.target==back)close()}}
 window.__mapMount=function(d,it){return mount(d,it,{})};window.__mapOpenFull=openFull;window.__mapMath={px,ll,hav,fmtD};
})();
