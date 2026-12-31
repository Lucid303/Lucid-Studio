/* v1.41.0: Sketch card rebuilt as a real drawing tool.
   Drawing is kept as editable strokes (it.sk) and also flattened to a PNG (it.src) for exports. */
(function(){
 const PAL=['#17202b','#e03131','#f08c00','#f2c94c','#2f9e44','#1971c2','#7048e8','#d6336c','#868e96','#ffffff'];
 const BGS=[['White','#ffffff'],['Paper','#fbf6e9'],['Light gray','#e9ecef'],['Dark','#1c2128'],['Transparent','none']];
 const LAST={tool:'pen',c:PAL[0],w:4,fill:0};
 const svg=p=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const IC={pen:svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),marker:svg('<path d="M5 19l2-5 8-8 3 3-8 8z"/><path d="M4 21h8"/>'),hl:svg('<path d="M9 15l6-8 3 2-6 8z"/><path d="M4 20h7" stroke-width="3" opacity=".5"/>'),
  eraser:svg('<path d="M4 15l8-9 7 6-6 7H8z"/><path d="M9 11l7 6"/>'),line:svg('<path d="M5 19L19 5"/>'),arrow:svg('<path d="M5 19L19 5M10 5h9v9"/>'),rect:svg('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
  ell:svg('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),text:svg('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),sel:svg('<path d="M6 4l12 7-5 1-2 5z"/>'),
  undo:svg('<path d="M9 8L4 13l5 5"/><path d="M4 13h10a6 6 0 0 1 0 12" transform="translate(0 -6)"/>'),redo:svg('<path d="M15 8l5 5-5 5"/><path d="M20 13H10a6 6 0 0 0 0 12" transform="translate(0 -6)"/>'),
  big:svg('<path d="M4 10V4h6M20 10V4h-6M4 14v6h6M20 14v6h-6"/>'),more:svg('<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>'),fit:svg('<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M9 9h6v6H9z"/>'),
  fill:svg('<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" opacity=".35"/><rect x="5" y="5" width="14" height="14" rx="2"/>')};
 const TOOLS=[['pen','Pen (P)'],['marker','Marker (M)'],['hl','Highlighter (H)'],['eraser','Eraser: removes whole strokes (E)'],['line','Line (L)'],['arrow','Arrow (A)'],['rect','Rectangle (R)'],['ell','Ellipse (O)'],['text','Text (T)'],['sel','Select and move (V)']];
 const KEYS={p:'pen',m:'marker',h:'hl',e:'eraser',l:'line',a:'arrow',r:'rect',o:'ell',t:'text',v:'sel'};
 const css=document.createElement('style');css.textContent=`
 .skw{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;background:var(--card,#fff);outline:none}
 .skb{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:3px 4px;border-bottom:1px solid var(--line);flex:none}
 .skb button{padding:3px 5px!important;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--ink);line-height:0;min-width:26px!important;min-height:0!important;height:26px!important;width:auto!important}
 .skb button:hover{background:var(--line)}.skb button.on{background:var(--acc);color:#fff}.skb button:disabled{opacity:.35}
 .skb .sep{width:1px;height:18px;background:var(--line);margin:0 3px}
 .skb .cdot{width:16px;height:16px;border-radius:50%;border:2px solid var(--line);display:inline-block;vertical-align:middle}
 .skb input[type=range]{width:64px;height:16px;margin:0 2px}
 .skb button.sw{display:inline-block;width:18px!important;height:18px!important;min-width:0!important;padding:0!important;border-radius:50%;border:2px solid transparent;box-shadow:0 0 0 1px var(--line);margin:0 1px}.skb .sw.on{border-color:var(--acc);background-clip:padding-box}
 .skc{position:relative;flex:1;min-height:0;overflow:hidden;background:repeating-conic-gradient(#d8dce0 0 25%,#eceef0 0 50%) 0 0/16px 16px;touch-action:none}
 .skc canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}
 .skc textarea{position:absolute;margin:0;padding:0;border:1px dashed var(--acc);background:transparent;resize:none;outline:none;overflow:hidden;font-family:system-ui,sans-serif;line-height:1.2;z-index:3}
 .skpal{position:fixed;z-index:1000001;background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;padding:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);display:grid;grid-template-columns:repeat(5,22px);gap:6px}
 .skpal .sw{width:22px;height:22px;border-radius:50%;border:1px solid var(--line);padding:0;cursor:pointer}
 .skpal input{grid-column:1/-1;width:100%;height:28px;padding:0;border:0;background:none}
 .skfull .modal{width:min(1180px,95vw)!important;height:min(820px,92vh);display:flex;flex-direction:column;max-width:none}.skfull .mbody{flex:1;min-height:0;display:flex;padding:0;overflow:hidden}`;
 document.head.append(css);

 function ensure(it){if(!it.sk){const H=Math.max(200,Math.round(1200*((it.h-20)/(it.w||1))));it.sk={v:1,W:1200,H,bg:'#ffffff',grid:0,strokes:[]};if(it.src)it.sk.base=it.src;it.ar=H/1200}
  if(!it.sk.strokes)it.sk.strokes=[];return it.sk}
 const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function segDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(!l)return D(p,a);let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;t=Math.max(0,Math.min(1,t));return D(p,[a[0]+t*dx,a[1]+t*dy])}
 function bbox(s){if(s.pts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;s.pts.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});const r=s.w/2;return[x0-r,y0-r,x1+r,y1+r]}
  if(s.k=='txt'){const L=s.s.split('\n');return[s.p[0],s.p[1],s.p[0]+Math.max(...L.map(l=>l.length))*s.sz*.55+4,s.p[1]+L.length*s.sz*1.2]}
  const r=s.w/2;return[Math.min(s.a[0],s.b[0])-r,Math.min(s.a[1],s.b[1])-r,Math.max(s.a[0],s.b[0])+r,Math.max(s.a[1],s.b[1])+r]}
 function hit(s,p,r){const R=r+(s.w||0)/2;
  if(s.pts){if(s.pts.length==1)return D(p,s.pts[0])<=R;for(let i=1;i<s.pts.length;i++)if(segDist(p,s.pts[i-1],s.pts[i])<=R)return true;return false}
  if(s.k=='line'||s.k=='arrow')return segDist(p,s.a,s.b)<=R;
  if(s.k=='rect'){const x0=Math.min(s.a[0],s.b[0]),x1=Math.max(s.a[0],s.b[0]),y0=Math.min(s.a[1],s.b[1]),y1=Math.max(s.a[1],s.b[1]);
   if(s.f&&p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1)return true;return segDist(p,[x0,y0],[x1,y0])<=R||segDist(p,[x1,y0],[x1,y1])<=R||segDist(p,[x1,y1],[x0,y1])<=R||segDist(p,[x0,y1],[x0,y0])<=R}
  if(s.k=='ell'){const cx=(s.a[0]+s.b[0])/2,cy=(s.a[1]+s.b[1])/2,rx=Math.abs(s.a[0]-s.b[0])/2||1,ry=Math.abs(s.a[1]-s.b[1])/2||1,v=Math.hypot((p[0]-cx)/rx,(p[1]-cy)/ry);
   if(s.f&&v<=1)return true;return Math.abs(v-1)*Math.min(rx,ry)<=R}
  if(s.k=='txt'){const b=bbox(s);return p[0]>=b[0]-r&&p[0]<=b[2]+r&&p[1]>=b[1]-r&&p[1]<=b[3]+r}
  return false}
 function move(s,dx,dy){const n=Object.assign({},s);if(s.pts)n.pts=s.pts.map(p=>[p[0]+dx,p[1]+dy].concat(p.slice(2)));if(s.a){n.a=[s.a[0]+dx,s.a[1]+dy];n.b=[s.b[0]+dx,s.b[1]+dy]}if(s.p)n.p=[s.p[0]+dx,s.p[1]+dy];return n}
 function path(ctx,pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);if(pts.length==1){ctx.lineTo(pts[0][0]+.01,pts[0][1]);return}
  for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];ctx.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}const l=pts[pts.length-1];ctx.lineTo(l[0],l[1])}
 function paintStroke(ctx,s){ctx.save();ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineWidth=s.w;ctx.lineCap='round';ctx.lineJoin='round';
  if(s.k=='hl'){ctx.globalAlpha=.38;ctx.lineCap='square';ctx.lineWidth=s.w*3;path(ctx,s.pts);ctx.stroke()}
  else if(s.pts){const pr=s.pts.some(p=>p[2]!=null&&p[2]!==0.5);
   if(pr&&s.pts.length>1){for(let i=1;i<s.pts.length;i++){const p=s.pts[i],q=s.pts[i-1];ctx.lineWidth=s.w*(.25+(p[2]==null?.5:p[2])*1.5);ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(p[0],p[1]);ctx.stroke()}}
   else{if(s.k=='marker'){ctx.lineWidth=s.w*2.2;ctx.globalAlpha=.92}path(ctx,s.pts);ctx.stroke()}}
  else if(s.k=='line'){ctx.beginPath();ctx.moveTo(s.a[0],s.a[1]);ctx.lineTo(s.b[0],s.b[1]);ctx.stroke()}
  else if(s.k=='arrow'){const an=Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0]),h=s.w*3+10;ctx.beginPath();ctx.moveTo(s.a[0],s.a[1]);ctx.lineTo(s.b[0]-Math.cos(an)*h*.5,s.b[1]-Math.sin(an)*h*.5);ctx.stroke();
   ctx.beginPath();ctx.moveTo(s.b[0],s.b[1]);ctx.lineTo(s.b[0]-h*Math.cos(an-.45),s.b[1]-h*Math.sin(an-.45));ctx.lineTo(s.b[0]-h*Math.cos(an+.45),s.b[1]-h*Math.sin(an+.45));ctx.closePath();ctx.fill()}
  else if(s.k=='rect'){const x=Math.min(s.a[0],s.b[0]),y=Math.min(s.a[1],s.b[1]),w=Math.abs(s.a[0]-s.b[0]),h=Math.abs(s.a[1]-s.b[1]);if(s.f){ctx.globalAlpha=.22;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1}ctx.strokeRect(x,y,w,h)}
  else if(s.k=='ell'){const cx=(s.a[0]+s.b[0])/2,cy=(s.a[1]+s.b[1])/2,rx=Math.abs(s.a[0]-s.b[0])/2,ry=Math.abs(s.a[1]-s.b[1])/2;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);if(s.f){ctx.globalAlpha=.22;ctx.fill();ctx.globalAlpha=1}ctx.stroke()}
  else if(s.k=='txt'){ctx.font=s.sz+'px system-ui,Segoe UI,sans-serif';ctx.textBaseline='top';s.s.split('\n').forEach((l,i)=>ctx.fillText(l,s.p[0],s.p[1]+i*s.sz*1.2))}
  ctx.restore()}
 function paintBG(ctx,sk){if(sk.bg&&sk.bg!='none'){ctx.fillStyle=sk.bg;ctx.fillRect(0,0,sk.W,sk.H)}
  if(sk.grid){const dark=sk.bg=='#1c2128';ctx.save();ctx.strokeStyle=dark?'rgba(255,255,255,.12)':'rgba(0,0,0,.12)';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;const g=40;
   if(sk.grid=='dots'){for(let x=g;x<sk.W;x+=g)for(let y=g;y<sk.H;y+=g){ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill()}}
   else if(sk.grid=='lines'){for(let y=g;y<sk.H;y+=g){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(sk.W,y);ctx.stroke()}}
   else{for(let x=g;x<sk.W;x+=g){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,sk.H);ctx.stroke()}for(let y=g;y<sk.H;y+=g){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(sk.W,y);ctx.stroke()}}ctx.restore()}}
 const baseImgs={};
 function baseImg(sk,cb){if(!sk.base)return null;let i=baseImgs[sk.base.length+sk.base.slice(-20)];if(i)return i.complete?i:null;i=new Image();baseImgs[sk.base.length+sk.base.slice(-20)]=i;i.onload=cb;i.src=sk.base;return null}
 function paintAll(ctx,sk,list,cb){paintBG(ctx,sk);const bi=baseImg(sk,cb);if(bi)ctx.drawImage(bi,0,0,sk.W,sk.H);list.forEach(s=>paintStroke(ctx,s))}
 window.__sketch={paintAll,ensure,hit,bbox,move};
 function flat(it,sk){const c=document.createElement('canvas');c.width=sk.W;c.height=sk.H;paintAll(c.getContext('2d'),sk,sk.strokes);return c}

 function palette(anchor,cur,cb){document.querySelectorAll('.skpal').forEach(x=>x.remove());const p=document.createElement('div');p.className='skpal';
  PAL.forEach(c=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.onclick=()=>{cb(c);p.remove()};p.append(b)});
  const i=document.createElement('input');i.type='color';i.value=/^#[0-9a-f]{6}$/i.test(cur)?cur:'#000000';i.oninput=()=>cb(i.value);p.append(i);document.body.append(p);
  const r=anchor.getBoundingClientRect();p.style.left=Math.min(r.left,innerWidth-p.offsetWidth-6)+'px';p.style.top=Math.min(r.bottom+4,innerHeight-p.offsetHeight-6)+'px';
  setTimeout(()=>{const off=e=>{if(!p.contains(e.target)){p.remove();document.removeEventListener('pointerdown',off,true)}};document.addEventListener('pointerdown',off,true)},0)}

 function mount(d,it,opts){opts=opts||{};const full=!!opts.full,sk=ensure(it);
  const st={tool:LAST.tool,c:LAST.c,w:LAST.w,fill:LAST.fill,sel:-1,cur:null,s:1,ox:0,oy:0,fit:true,hist:[sk.strokes.slice()],hi:0,space:false};
  const root=document.createElement('div');root.className='skw';root.tabIndex=0;d.append(root);
  const bar=document.createElement('div');bar.className='skb';root.append(bar);
  const wrap=document.createElement('div');wrap.className='skc';root.append(wrap);
  const cv=document.createElement('canvas');wrap.append(cv);const ctx=cv.getContext('2d');
  const btn=(h,t,f,p)=>{const b=document.createElement('button');b.innerHTML=h;b.title=t;b.onclick=e=>{e.stopPropagation();f(e,b)};(p||bar).append(b);return b};
  const sep=()=>{const s=document.createElement('span');s.className='sep';bar.append(s)};
  const tb={};
  const setTool=t=>{if(st.tool=='text')endText();st.tool=t;LAST.tool=t;st.sel=-1;Object.keys(tb).forEach(k=>tb[k].classList.toggle('on',k==t));cv.style.cursor=t=='sel'?'default':t=='text'?'text':t=='eraser'?'cell':'crosshair';draw()};
  const shown=full?TOOLS:TOOLS.filter(t=>['pen','marker','hl','eraser','text','sel'].includes(t[0]));
  shown.forEach(([k,t])=>{tb[k]=btn(IC[k]||IC.pen,t,()=>setTool(k))});
  if(!full){const sb=btn(IC.rect,'Lines and shapes',(e,b)=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,[['line','Line'],['arrow','Arrow'],['rect','Rectangle'],['ell','Ellipse']].map(([k,n])=>({t:n,f:()=>{setTool(k);sb.classList.add('on')}})))});tb.shapes=sb}
  sep();
  const cd=document.createElement('span');cd.className='cdot';
  const colBtn=btn('',full?'Custom color':'Color',(e,b)=>palette(b,st.c,c=>setColor(c)));colBtn.append(cd);
  if(full){PAL.forEach(c=>{const b=btn('',c,()=>setColor(c));b.className='sw';b.style.background=c;b.dataset.c=c})}
  const wi=document.createElement('input');wi.type='range';wi.min=1;wi.max=40;wi.value=st.w;wi.title='Size';wi.oninput=()=>{st.w=+wi.value;LAST.w=st.w;if(st.sel>=0){upd(st.sel,{w:st.w},1)}};wi.onpointerdown=e=>e.stopPropagation();bar.append(wi);
  const fb=btn(IC.fill,'Fill shapes',()=>{st.fill=st.fill?0:1;LAST.fill=st.fill;fb.classList.toggle('on',!!st.fill)});fb.classList.toggle('on',!!st.fill);
  sep();
  const ub=btn(IC.undo,'Undo (Ctrl+Z)',()=>undo()),rb=btn(IC.redo,'Redo (Ctrl+Y)',()=>redo());
  const mb=btn(IC.more,'More: background, export, clear',(e,b)=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,moreItems())});
  let zl=null;
  if(full){const fi=btn(IC.fit,'Fit the drawing to the window',()=>{st.fit=true;fitView();draw()});zl=document.createElement('span');zl.style.cssText='font-size:11px;color:var(--mut);margin-left:4px';bar.append(zl)}
  else btn(IC.big,'Open big editor',()=>openFull(it));
  function setColor(c){st.c=c;LAST.c=c;if(st.sel>=0)upd(st.sel,{c},1);syncUI()}
  function syncUI(){cd.style.background=st.c;if(full)bar.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',b.dataset.c==st.c));ub.disabled=st.hi<=0;rb.disabled=st.hi>=st.hist.length-1;if(zl)zl.textContent=Math.round(st.s/fitScale()*100)+'%'}
  function moreItems(){return[{h:'Background'},...BGS.map(([n,c])=>({t:(sk.bg==c?'\u2713 ':'')+n,f:()=>{sk.bg=c;changed()}})),{sep:1},
   {t:(!sk.grid?'\u2713 ':'')+'No grid',f:()=>{sk.grid=0;changed()}},{t:(sk.grid=='grid'?'\u2713 ':'')+'Grid',f:()=>{sk.grid='grid';changed()}},{t:(sk.grid=='dots'?'\u2713 ':'')+'Dots',f:()=>{sk.grid='dots';changed()}},{t:(sk.grid=='lines'?'\u2713 ':'')+'Ruled lines',f:()=>{sk.grid='lines';changed()}},{sep:1},
   {t:'Canvas shape',sub:[['Wide 16:9',1200,675],['Landscape 4:3',1200,900],['Square',1000,1000],['Portrait 3:4',900,1200],['Tall 9:16',675,1200]].map(([n,w,h])=>({t:n,f:()=>reshape(w,h)}))},
   {t:'Fit the card to the drawing',f:()=>{it.h=Math.round(it.w*sk.H/sk.W)+20;it.ar=sk.H/sk.W;try{applyGeom(it)}catch(e){}save();if(!full)draw()}},{sep:1},
   {t:'Save as PNG...',f:()=>{const a=document.createElement('a');a.href=flat(it,sk).toDataURL('image/png');a.download=(it.name||'sketch')+'.png';a.click()}},
   {t:'Copy picture',f:()=>{flat(it,sk).toBlob(b=>{try{navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(()=>stat('Sketch copied'))}catch(e){stat('Could not copy',1)}})}},{sep:1},
   {t:'Clear everything',f:()=>{if(sk.strokes.length||sk.base){commit([]);sk.base=null;changed()}}}]}
  function reshape(w,h){const k=Math.min(w/sk.W,h/sk.H);sk.W=w;sk.H=h;it.ar=h/w;it.h=Math.round(it.w*h/w)+20;try{applyGeom(it)}catch(e){}changed();st.fit=true;fitView();draw()}
  function changed(){schedule();draw()}
  /* history */
  function commit(list){st.hist=st.hist.slice(0,st.hi+1);st.hist.push(list.slice());if(st.hist.length>120)st.hist.shift();st.hi=st.hist.length-1;sk.strokes=list;schedule();syncUI();draw()}
  function undo(){if(st.hi>0){st.hi--;sk.strokes=st.hist[st.hi].slice();st.sel=-1;schedule();syncUI();draw()}}
  function redo(){if(st.hi<st.hist.length-1){st.hi++;sk.strokes=st.hist[st.hi].slice();st.sel=-1;schedule();syncUI();draw()}}
  function upd(i,patch,hist){const n=sk.strokes.slice();n[i]=Object.assign({},n[i],patch);if(patch.c&&n[i].k=='txt')n[i].c=patch.c;hist?commit(n):(sk.strokes=n,schedule(),draw())}
  let tmr=0;function schedule(){clearTimeout(tmr);tmr=setTimeout(flush,500)}
  function flush(){clearTimeout(tmr);tmr=0;try{const c=flat(it,sk);it.src=c.toDataURL('image/png');save()}catch(e){}}
  root.__flush=flush;
  /* view */
  function fitScale(){const r=wrap.getBoundingClientRect();return Math.min((r.width-16)/sk.W,(r.height-16)/sk.H)||1}
  function fitView(){const r=wrap.getBoundingClientRect(),s=fitScale();st.s=s;st.ox=(r.width-sk.W*s)/2;st.oy=(r.height-sk.H*s)/2}
  function size(){const r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;if(!r.width)return;const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}if(st.fit)fitView()}
  let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
  function render(){size();const dpr=window.devicePixelRatio||1;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr*st.s,0,0,dpr*st.s,dpr*st.ox,dpr*st.oy);
   ctx.save();ctx.beginPath();ctx.rect(0,0,sk.W,sk.H);ctx.clip();
   if(sk.bg=='none'){/* checker shows through the card */}
   const list=st.cur?sk.strokes.concat([st.cur]):sk.strokes;paintAll(ctx,sk,list,draw);ctx.restore();
   ctx.save();ctx.lineWidth=1/st.s;ctx.strokeStyle='rgba(0,0,0,.25)';ctx.strokeRect(0,0,sk.W,sk.H);
   if(st.sel>=0&&sk.strokes[st.sel]){const b=bbox(sk.strokes[st.sel]);ctx.setLineDash([6/st.s,4/st.s]);ctx.strokeStyle='#1f4fd8';ctx.lineWidth=1.5/st.s;ctx.strokeRect(b[0]-4,b[1]-4,b[2]-b[0]+8,b[3]-b[1]+8)}ctx.restore();syncUI()}
  new ResizeObserver(()=>draw()).observe(wrap);
  /* pointer input */
  const lp=e=>{const r=wrap.getBoundingClientRect();return[(e.clientX-r.left-st.ox)/st.s,(e.clientY-r.top-st.oy)/st.s]};
  let pan=null,mv=null,tx=null;
  wrap.addEventListener('pointerdown',e=>{e.stopPropagation();root.focus({preventScroll:true});
   if(tx&&e.target!==tx)endText();
   if(full&&(e.button==1||e.button==2||st.space)){e.preventDefault();pan={x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy};wrap.setPointerCapture(e.pointerId);return}
   if(e.button!=0)return;const p=lp(e);wrap.setPointerCapture(e.pointerId);
   const t=st.tool,pr=e.pointerType=='pen'?e.pressure:null;
   if(t=='pen'||t=='marker'||t=='hl'){st.cur={k:t,c:st.c,w:st.w,pts:[[p[0],p[1]].concat(pr==null?[]:[pr])]}}
   else if(t=='eraser'){st.er={n:sk.strokes.slice(),hit:0};eraseAt(p)}
   else if(t=='text'){startText(p)}
   else if(t=='sel'){let f=-1;for(let i=sk.strokes.length-1;i>=0;i--)if(hit(sk.strokes[i],p,6/st.s)){f=i;break}st.sel=f;if(f>=0){mv={p0:p,base:sk.strokes[f],i:f,moved:0};if(sk.strokes[f].c){st.c=sk.strokes[f].c;if(sk.strokes[f].w)st.w=sk.strokes[f].w;wi.value=st.w}}draw()}
   else st.cur={k:t,c:st.c,w:st.w,f:st.fill,a:p,b:p};
   draw()});
  wrap.addEventListener('pointermove',e=>{if(pan){st.fit=false;st.ox=pan.ox+e.clientX-pan.x;st.oy=pan.oy+e.clientY-pan.y;draw();return}
   const p=lp(e);
   if(st.cur){const c=st.cur;if(c.pts){const l=c.pts[c.pts.length-1];if(D(l,p)>1.2/Math.max(1,st.s/fitScale())){c.pts.push([Math.round(p[0]*10)/10,Math.round(p[1]*10)/10].concat(e.pointerType=='pen'?[e.pressure]:[]))}}
    else{let b=p;if(e.shiftKey){const dx=p[0]-c.a[0],dy=p[1]-c.a[1];if(c.k=='line'||c.k=='arrow'){const an=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*Math.PI/12,l=Math.hypot(dx,dy);b=[c.a[0]+Math.cos(an)*l,c.a[1]+Math.sin(an)*l]}else{const m=Math.max(Math.abs(dx),Math.abs(dy));b=[c.a[0]+Math.sign(dx||1)*m,c.a[1]+Math.sign(dy||1)*m]}}c.b=b}draw()}
   else if(st.er){eraseAt(p)}
   else if(mv){const dx=p[0]-mv.p0[0],dy=p[1]-mv.p0[1];if(Math.abs(dx)+Math.abs(dy)>.5)mv.moved=1;const n=sk.strokes.slice();n[mv.i]=move(mv.base,dx,dy);sk.strokes=n;draw()}});
  const up=e=>{if(pan){pan=null;return}
   if(st.cur){const c=st.cur;st.cur=null;const ok=c.pts||D(c.a,c.b)>2;if(ok)commit(sk.strokes.concat([c]));else draw()}
   else if(st.er){const n=sk.strokes,o=st.er.n;st.er=null;if(n.length!=o.length){sk.strokes=o;commit(n)}}
   else if(mv){const m=mv;mv=null;if(m.moved){const n=sk.strokes.slice();sk.strokes=st.hist[st.hi].slice();commit(n)}}};
  wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
  wrap.addEventListener('dblclick',e=>{if(st.tool!='sel')return;const p=lp(e);for(let i=sk.strokes.length-1;i>=0;i--){const s=sk.strokes[i];if(s.k=='txt'&&hit(s,p,6)){startText(s.p,i);break}}});
  wrap.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
  wrap.addEventListener('wheel',e=>{if(!full)return;e.preventDefault();e.stopPropagation();const r=wrap.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,k=Math.exp(-e.deltaY*.0015),ns=Math.max(fitScale()*.2,Math.min(fitScale()*12,st.s*k)),f=ns/st.s;st.ox=px-(px-st.ox)*f;st.oy=py-(py-st.oy)*f;st.s=ns;st.fit=false;draw()},{passive:false});
  function eraseAt(p){const rr=Math.max(6,st.w*1.5)/Math.max(.3,st.s/fitScale());const n=sk.strokes.filter(s=>!hit(s,p,rr));if(n.length!=sk.strokes.length){sk.strokes=n;st.sel=-1;draw()}}
  function startText(p,idx){endText();const old=idx!=null?sk.strokes[idx]:null,sz=old?old.sz:Math.max(14,st.w*4+10);const a=document.createElement('textarea');a.value=old?old.s:'';a.style.left=(p[0]*st.s+st.ox)+'px';a.style.top=(p[1]*st.s+st.oy)+'px';a.style.fontSize=sz*st.s+'px';a.style.color=old?old.c:st.c;a.style.minWidth='120px';a.rows=1;a.style.height=sz*st.s*1.3+'px';a.placeholder='Type, then click away';
   const fw=()=>{a.style.width=Math.max(140,Math.max(...a.value.split('\n').map(l=>l.length))*sz*st.s*.62+24)+'px';a.style.height='auto';a.style.height=a.scrollHeight+'px'};a.oninput=fw;a.style.width='140px';a.onkeydown=ev=>{ev.stopPropagation();if(ev.key=='Escape'){tx=null;a.remove()}else if(ev.key=='Enter'&&(ev.ctrlKey||ev.metaKey))endText()};a.onpointerdown=ev=>ev.stopPropagation();a.onblur=()=>{setTimeout(()=>{if(tx===a)endText()},0)};
   wrap.append(a);tx=a;tx.__p=p;tx.__sz=sz;tx.__i=idx;tx.__c=old?old.c:st.c;setTimeout(()=>a.focus(),0)}
  function endText(){const a=tx;if(!a)return;tx=null;const s=a.value.replace(/\s+$/,'');a.remove();const n=sk.strokes.slice();
   if(a.__i!=null){if(s)n[a.__i]=Object.assign({},n[a.__i],{s});else n.splice(a.__i,1);commit(n)}else if(s)commit(n.concat([{k:'txt',s,p:a.__p,sz:a.__sz,c:a.__c,w:0}]))}
  root.addEventListener('keydown',e=>{if(e.target.tagName=='TEXTAREA')return;e.stopPropagation();const k=e.key,ctl=e.ctrlKey||e.metaKey;
   if(ctl&&k.toLowerCase()=='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(ctl&&k.toLowerCase()=='y'){e.preventDefault();redo();return}
   if((k=='Delete'||k=='Backspace')&&st.sel>=0){e.preventDefault();const n=sk.strokes.slice();n.splice(st.sel,1);st.sel=-1;commit(n);return}
   if(k=='Escape'){st.sel=-1;draw();return}
   if(k==' '&&full){st.space=true;e.preventDefault();return}
   if(!ctl&&KEYS[k.toLowerCase()]&&tb[KEYS[k.toLowerCase()]||'']){setTool(KEYS[k.toLowerCase()]);return}
   if(k=='['){st.w=Math.max(1,st.w-2);wi.value=st.w;LAST.w=st.w}if(k==']'){st.w=Math.min(40,st.w+2);wi.value=st.w;LAST.w=st.w}});
  root.addEventListener('keyup',e=>{if(e.key==' ')st.space=false});
  root.addEventListener('copy',e=>e.stopPropagation());
  setTool(tb[LAST.tool]?LAST.tool:'pen');syncUI();setTimeout(()=>{draw()},0);
  return{root,flush,st,sk,commit,undo,redo,setTool,draw,fitView};
 }
 function openFull(it){const prev=it;const back=document.createElement('div');back.className='mback skfull';const box=document.createElement('div');box.className='modal';back.append(box);
  const h=document.createElement('h3');h.textContent='Sketch';const x=document.createElement('button');x.textContent='Done';h.append(x);box.append(h);const body=document.createElement('div');body.className='mbody';box.append(body);document.body.append(back);
  const m=mount(body,it,{full:true});
  const close=()=>{m.flush();back.remove();try{rebuild(it)}catch(e){}};x.onclick=close;back.onpointerdown=e=>{if(e.target==back)close()};
  setTimeout(()=>m.root.focus(),0);return m}
 window.__sketchMount=function(d,it){const m=mount(d,it,{});d.__sk=m;return m};
 window.__sketchOpenFull=openFull;
})();
