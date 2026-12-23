/* Lucid Studio v1.31.0: every toolbar button has a name, 2D distance ruler, crash safety and the autosave list */
(function(){
 const css=document.createElement('style');css.textContent=`
 .pw{display:inline-flex;flex-direction:column;align-items:center;gap:3px;margin:0 2px}.pw .lb{font-size:11px;line-height:1;color:var(--mut)}
 #menu button .mimg,#menu .msub button .mimg{width:30px;height:30px;margin-right:10px;vertical-align:middle;border-radius:7px;flex:none;background:rgba(127,127,127,.12)}
 #menu button:has(.mimg){display:flex;align-items:center;min-height:38px}
 #tools .rbn .lb{display:block!important}
 #tools .rbn{min-width:46px}`;
 document.head.append(css);
 /* a name under every toolbar button that has only a picture */
 const nameFrom=b=>{const t=(b.title||b.getAttribute('aria-label')||'').split(/[:(\n]/)[0].trim().replace(/\.$/,'');return t.length>14?t.split(' ').slice(0,2).join(' ').slice(0,14):t};
 let lq=0;const label=()=>{lq=0;const t=document.getElementById('tools');if(!t)return;t.querySelectorAll('.rbn').forEach(b=>{if(b.querySelector('.lb'))return;const n=nameFrom(b);if(!n)return;const s=document.createElement('span');s.className='lb';s.textContent=n;b.append(s)})};
 const lblLater=()=>{if(!lq)lq=requestAnimationFrame(label)};
 const bindT=()=>{const t=document.getElementById('tools');if(!t||t.__lb)return;t.__lb=1;new MutationObserver(lblLater).observe(t,{childList:true});lblLater()};
 bindT();setInterval(bindT,1500);

 /* ---------- 2D distance ruler ---------- */
 const R2={on:false,a:null,b:null};
 const world=(c,e)=>{try{return wx(c,e)}catch(x){return null}};
 const snapPt=w=>{let best=null,bd=.2;try{(B().walls||[]).forEach(o=>[o.a,o.b].forEach(q=>{const d=Math.hypot(q[0]-w[0],q[1]-w[1]);if(d<bd){bd=d;best=q}}));(B().furn||[]).forEach(f=>{const d=Math.hypot(f.x-w[0],f.y-w[1]);if(d<bd){bd=d;best=[f.x,f.y]}})}catch(e){}return best?best.slice():[Math.round(w[0]*100)/100,Math.round(w[1]*100)/100]};
 const redraw=()=>{try{draw()}catch(e){}};
 const clear2=()=>{R2.a=R2.b=null;redraw()};
 const setOn=v=>{R2.on=v;if(!v){R2.a=R2.b=null}const c=document.getElementById('c2');if(c)c.style.cursor=v?'crosshair':'';document.querySelectorAll('#tools [data-ruler]').forEach(b=>b.classList.toggle('on',v));redraw()};
 const addBtn=()=>{try{if(B().type!='plan'){R2.on=false;return}}catch(e){return}
  const t=document.getElementById('tools');if(!t||t.querySelector('[data-ruler]'))return;const wall=[...t.querySelectorAll('.rbn')].find(x=>{const l=x.querySelector('.lb');return l&&l.textContent=='Wall'});
  const b=document.createElement('button');b.className='rbn'+(R2.on?' on':'');b.dataset.ruler=1;b.title='Measure a distance: click two points (Esc clears)';b.innerHTML=LI('ruler')+'<span class="lb">Ruler</span>';b.onclick=ev=>{ev.stopPropagation();setOn(!R2.on)};
  if(wall)wall.before(b);else t.append(b)};
 const _t=window.tools;window.tools=function(){const r=_t.apply(this,arguments);addBtn();return r};
 document.addEventListener('click',e=>{if(!R2.on)return;const b=e.target.closest&&e.target.closest('#tools .rbn');if(b&&!b.dataset.ruler)setOn(false)},true);
 const grab=e=>{if(!R2.on)return;const c=document.getElementById('c2');if(!c||e.target!==c)return;e.stopImmediatePropagation();e.preventDefault();if(e.type!='pointerdown'||e.button!=0)return;const w=world(c,e);if(!w)return;const p=snapPt(w);if(!R2.a||R2.b){R2.a=p;R2.b=null}else R2.b=p;
  if(R2.a&&R2.b){try{stat('Distance: '+U.fmt(Math.hypot(R2.b[0]-R2.a[0],R2.b[1]-R2.a[1])))}catch(x){}}redraw()};
 ['pointerdown','mousedown','mouseup','click','dblclick','pointerup'].forEach(n=>addEventListener(n,grab,true));
 addEventListener('mousemove',e=>{if(!R2.on||!R2.a||R2.b)return;const c=document.getElementById('c2');if(!c)return;const w=world(c,e);if(!w)return;R2.m=snapPt(w);redraw()},true);
 addEventListener('keydown',e=>{if(R2.on&&e.key=='Escape'){if(R2.a)clear2();else setOn(false)}},true);
 const _bd=window.bandDraw;window.bandDraw=function(g,T){if(_bd)_bd.apply(this,arguments);try{if(!R2.on&&!R2.a)return;if(B().type!='plan'||!R2.a)return;const b=R2.b||R2.m;const A=T(R2.a);g.save();g.strokeStyle='#e5533d';g.fillStyle='#e5533d';g.lineWidth=2;g.setLineDash([]);g.beginPath();g.arc(A[0],A[1],4,0,7);g.fill();
   if(b){const Bp=T(b);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(Bp[0],Bp[1]);g.stroke();g.beginPath();g.arc(Bp[0],Bp[1],4,0,7);g.fill();const d=Math.hypot(b[0]-R2.a[0],b[1]-R2.a[1]),txt=U.fmt(d),mx=(A[0]+Bp[0])/2,my=(A[1]+Bp[1])/2;g.font='700 14px Inter,Segoe UI,sans-serif';const w=g.measureText(txt).width+16;g.fillStyle='rgba(20,20,24,.88)';g.beginPath();g.roundRect?g.roundRect(mx-w/2,my-30,w,24,8):g.rect(mx-w/2,my-30,w,24);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(txt,mx,my-13)}
   g.restore()}catch(e){}};

 /* ---------- crash safety ---------- */
 let lastSafe=0;const safeSave=why=>{const n=Date.now();if(n-lastSafe<3000)return;lastSafe=n;try{if(typeof flushSave=='function')flushSave()}catch(e){}try{if(typeof backup=='function')backup()}catch(e){}if(why&&window.api&&api.autosaveNow)try{api.autosaveNow()}catch(e){}};
 addEventListener('error',()=>safeSave());addEventListener('unhandledrejection',()=>safeSave());
 let warned=false;setInterval(()=>{try{const m=performance&&performance.memory;if(!m)return;const f=m.usedJSHeapSize/m.jsHeapSizeLimit;if(f>.8){safeSave(1);if(!warned){warned=true;stat('Memory is getting full. Your work was saved. Close and reopen Lucid Studio soon to free it.',1)}}else if(f<.6)warned=false}catch(e){}},5000);
 if(window.api&&api.crashInfo)setTimeout(async()=>{try{const c=await api.crashInfo();if(c&&c.unclean){const when=c.time?' (last copy: '+new Date(c.time).toLocaleString()+')':'';alert('Lucid Studio did not close normally last time. Your work was restored from the most recent automatic copy'+when+'. If anything looks wrong, Settings > Autosaves has copies from the last 7 days.')}}catch(e){}},2500);

 /* ---------- Settings > Autosaves ---------- */
 const _os=window.openSettings;
 window.openSettings=function(tab){const r=_os.apply(this,arguments);try{if(!(window.api&&api.listAutosaves))return r;const bar=document.querySelector('.modal .stabs');if(!bar||bar.querySelector('[data-k=autosaves]'))return r;
  const btn=document.createElement('button');btn.textContent='Autosaves';btn.dataset.k='autosaves';const ver=bar.querySelector('[data-k=ver]');ver?ver.before(btn):bar.append(btn);
  const render=async()=>{const body=document.querySelector('.modal .mbody');if(!body)return;[...bar.children].forEach(b=>b.classList.toggle('on',b===btn));body.innerHTML='';
   const s=document.createElement('div');s.className='sec';s.innerHTML='<b>Automatic copies on this computer</b><div style="color:var(--mut);margin-bottom:8px">Lucid Studio keeps copies of your work for 7 days: every 10 minutes for the last 2 hours, then hourly for a day, then every 6 hours. Restoring one first saves your current work as a copy, so you can come back.</div>';body.append(s);
   const L=await api.listAutosaves();if(!L.length){s.insertAdjacentHTML('beforeend','<div>No copies yet. The first one is made a few minutes after you start working.</div>')}
   L.forEach(f=>{const row=document.createElement('div');row.className='row';row.style.cssText='align-items:center;gap:10px;margin:6px 0';const d=new Date(f.time);row.innerHTML='<span style="flex:1"><b style="display:inline;margin:0">'+d.toLocaleString()+'</b>'+(f.tag?' <span style="color:var(--mut)">('+f.tag+')</span>':'')+'<br><span style="color:var(--mut);font-size:12px">'+(f.size/1024<1024?Math.round(f.size/1024)+' KB':(f.size/1048576).toFixed(1)+' MB')+' packed</span></span>';
    const b=document.createElement('button');b.textContent='Restore';b.onclick=async()=>{if(!(await askYes('Go back to the copy from '+d.toLocaleString()+'? Your current work is saved as a copy first.')))return;const txt=await api.readAutosave(f.name);if(!txt)return alert('Could not read that copy.');try{JSON.parse(txt)}catch(e){return alert('That copy is damaged.')}
     try{flushSave()}catch(e){}try{await api.autosaveNow()}catch(e){}try{localStorage.setItem(KEY,txt)}catch(e){return alert('Could not restore: storage is full.')}try{await api.backup(txt)}catch(e){}saveDirty=0;clearTimeout(saveTm);location.reload()};row.append(b);s.append(row)});
   const o=document.createElement('div');o.className='row';const ob=document.createElement('button');ob.textContent='Open the autosave folder';ob.onclick=()=>api.openAutosaves();o.append(ob);body.append(o)};
  btn.onclick=render;if(tab==='autosaves')render()}catch(e){console.error(e)}return r};
})();
