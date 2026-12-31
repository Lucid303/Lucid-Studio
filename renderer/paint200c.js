/* v2.0.0 Part 3: the editor */
(function(){
 'use strict';
 const C=window.__paintCore,{nc,clone,BLENDS}=C,{T,BR,SH,PAL,drawShape,drawText,norm,rgba,wrapText,fillSpec}=window.__paintShared;
 let CLIP=null;
 const css=document.createElement('style');css.textContent=`
 .pw{align-items:stretch!important;justify-content:flex-start!important;display:flex;flex-direction:column;flex:1;min-height:0;width:100%;background:var(--card,#fff);color:var(--ink);outline:none;font-size:12px}
 .prib{display:flex;flex-wrap:wrap;align-items:stretch;gap:0;border-bottom:1px solid var(--line);background:var(--side,var(--card,#fff));flex:none}
 .pg{display:flex;flex-direction:column;padding:3px 7px 2px;border-right:1px solid var(--line);min-width:0}
 .pg .pgb{display:flex;gap:2px;align-items:flex-start;flex:1;flex-wrap:wrap;max-width:330px}.pg .pgt{font-size:10.5px;color:var(--mut);text-align:center;margin-top:1px}
 .pw button.pb{display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 6px!important;min-width:44px!important;min-height:0!important;height:auto!important;width:auto!important;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--ink);font-size:11px;line-height:1.15}
 .pw button.pb svg{width:20px;height:20px}.pw button.pb.sm{flex-direction:row;min-width:0!important;padding:3px 6px!important;gap:5px}.pw button.pb.sm svg{width:16px;height:16px}
 .pw button.pb:hover{background:var(--line)}.pw button.pb.on{background:var(--acc);color:#fff}.pw button.pb:disabled{opacity:.35}
.pfull .pw .opts{height:84px;box-sizing:border-box;align-content:center;overflow-y:auto;scrollbar-width:thin}
 .pfull .prib{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.pfull .pg{flex:none}.pfull .pg .pgb{flex-wrap:nowrap;max-width:none}.pfull .pw button.pb{min-width:38px!important;padding:3px 4px!important}
 .pw .opts{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;padding:4px 8px;border-bottom:1px solid var(--line);flex:none;min-height:26px}
 .pw .opts label{display:flex;align-items:center;gap:5px;white-space:nowrap}.pw .opts input[type=range]{width:90px}.pw .opts select,.pw .opts input[type=number]{padding:2px 4px;border:1px solid var(--line);border-radius:6px;background:var(--card,#fff);color:var(--ink);font:inherit}
 .pw .opts input[type=number]{width:56px}
 .pw .cbig{display:flex;gap:3px;align-items:center;padding:0 6px}
 .pw .csw{width:34px;height:34px;border-radius:6px;border:2px solid var(--line);cursor:pointer;box-shadow:inset 0 0 0 2px #fff;position:relative}.pw .csw.act{border-color:var(--acc)}
 .pw .pal{display:grid;grid-template-columns:repeat(10,15px);gap:2px;margin:0 6px}.pw .pal i{width:15px;height:15px;border-radius:3px;border:1px solid rgba(0,0,0,.25);cursor:pointer;display:block}
 .pw .rec{display:flex;gap:2px;margin:0 4px;max-width:150px;flex-wrap:wrap}.pw .rec i{width:13px;height:13px;border-radius:3px;border:1px solid rgba(0,0,0,.25);cursor:pointer}
.pbody{display:flex;flex:1;min-height:0;align-self:stretch;width:100%}.pmain{display:flex;flex-direction:column;flex:1;min-width:0}
 .pwrap{position:relative;flex:1;min-height:0;overflow:hidden;background:#8b9097;touch-action:none}.pwrap canvas.main{position:absolute;left:0;top:0;width:100%;height:100%}
 .pwrap textarea.ptx{position:absolute;margin:0;padding:0 0 0 4px;resize:none;border:1px dashed var(--acc);outline:none;overflow:hidden;line-height:1.2;z-index:3;background:transparent}
 .pstat{display:flex;gap:16px;align-items:center;padding:2px 10px;border-top:1px solid var(--line);color:var(--mut);font-size:11.5px;flex:none;flex-wrap:wrap}.pstat input[type=range]{width:110px}
 .play{width:232px;flex:none;border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0}
 .play .lh{display:flex;gap:2px;padding:4px;border-bottom:1px solid var(--line);flex-wrap:wrap}.play .ll{flex:1;overflow:auto;padding:4px}
 .play .lr{display:flex;align-items:center;gap:6px;padding:4px;border-radius:8px;border:1px solid transparent;cursor:pointer}.play .lr.on{border-color:var(--acc);background:var(--acs,rgba(31,79,216,.1))}
 .play .lr canvas{width:42px;height:30px;border:1px solid var(--line);border-radius:4px;background:repeating-conic-gradient(#ccc 0 25%,#eee 0 50%) 0 0/8px 8px;flex:none}
 .play .lr .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.play .lr .eye{cursor:pointer;width:20px;text-align:center;opacity:.9}.play .lr .eye.off{opacity:.3}
 .play .lp{padding:6px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:5px}.play .lp label{display:flex;gap:6px;align-items:center}.play .lp input[type=range]{flex:1}.play .lp select{flex:1;padding:2px;border-radius:6px;border:1px solid var(--line);background:var(--card,#fff);color:var(--ink)}
 .pcb{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:3px 4px;border-bottom:1px solid var(--line);flex:none}
 .pcb .csw{width:20px;height:20px;border-radius:50%}.pcb input[type=range]{width:60px}
 .pfull .modal{width:min(1320px,97vw)!important;height:min(900px,94vh);display:flex;flex-direction:column;max-width:none}.pfull .mbody{flex:1;min-height:0;display:flex;padding:0;overflow:hidden}
 .pdlg label{display:flex;align-items:center;gap:8px;margin:6px 0}.pdlg input[type=number]{width:80px}.pdlg input[type=range]{flex:1}`;
 document.head.append(css);
 const IC=(p,f)=>'<svg viewBox="0 0 24 24" fill="'+(f||'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const ICO={brush:IC('<path d="M4 20c3 0 4-2 4-3.5L18 6l-3-3L5 13c-1.5 0-3.5 1-1 7z"/>'),pencil:IC('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),fill:IC('<path d="M5 12l7-7 7 7-7 7z"/><path d="M19 15s2 2.5 2 4a2 2 0 0 1-4 0c0-1.500 2-4 2-4z"/>'),text:IC('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),eraser:IC('<path d="M4 15l8-9 7 6-6 7H8z"/><path d="M9 11l7 6"/>'),pick:IC('<path d="M14 5l5 5-2 2-5-5zM12 7L4 15v5h5l8-8"/>'),zoom:IC('<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5M10 7v6M7 10h6"/>'),hand:IC('<path d="M8 12V6a1.500 1.500 0 0 1 3 0v5M11 11V4a1.500 1.500 0 0 1 3 0v7M14 11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 6-5 6s-4-1-6-4l-2-3a1.500 1.500 0 0 1 2.500-1.500L8 14"/>'),
  sel:IC('<rect x="4" y="5" width="16" height="14" rx="1" stroke-dasharray="3 3"/>'),lasso:IC('<path d="M5 10c0-3 3-5 7-5s7 2 7 5-3 5-7 5c-1 0-2 0-3-.5M9 14.500c-1 2-1 4 1 5"/>'),wand:IC('<path d="M5 19L16 8M14 4v3M19 9h-3M17 3l1 1M20 6l-1-1M9 4v2M4 9h2"/>'),
  crop:IC('<path d="M7 3v14h14M3 7h14v14"/>'),resize:IC('<path d="M4 4h6M4 4v6M20 20h-6M20 20v-6M4 4l16 16"/>'),rot:IC('<path d="M20 12a8 8 0 1 1-3-6.200M20 4v5h-5"/>'),paste:IC('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2"/>'),copy:IC('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),cut:IC('<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M7.500 16L18 4M16.500 16L6 4"/>'),
  undo:IC('<path d="M9 8L4 13l5 5"/><path d="M4 13h10a6 6 0 0 1 0 6"/>'),redo:IC('<path d="M15 8l5 5-5 5"/><path d="M20 13H10a6 6 0 0 0 0 6"/>'),layers:IC('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>'),adj:IC('<circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'),file:IC('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'),grid:IC('<path d="M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16"/>'),
  shapes:IC('<rect x="3" y="11" width="9" height="9" rx="1"/><circle cx="16" cy="8" r="4.500"/>'),big:IC('<path d="M4 10V4h6M20 10V4h-6M4 14v6h6M20 14v6h-6"/>'),swap:IC('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),more:IC('<circle cx="6" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18" cy="12" r="1.500"/>'),sym:IC('<path d="M12 3v18M7 7l-3 5 3 5M17 7l3 5-3 5"/>')};
 function openFull(it){const back=document.createElement('div');back.className='mback pfull';const box=document.createElement('div');box.className='modal';back.append(box);
  const h=document.createElement('h3');h.textContent='Sketch';const x=document.createElement('button');x.textContent='Done';h.append(x);box.append(h);const body=document.createElement('div');body.className='mbody';box.append(body);document.body.append(back);
  const m=mount(body,it,{full:true});window.__paintLast=m;const close=()=>{m.destroy();back.remove();try{rebuild(it)}catch(e){}};x.onclick=close;back.onpointerdown=e=>{if(e.target==back){/* never close by accident while painting */}};
  box.onkeydown=e=>{if(e.key=='Escape'&&!m.busy()){e.stopPropagation()}};setTimeout(()=>m.root.focus(),0);return m}
 window.__sketchOpenFull=openFull;
 window.__sketchMount=function(d,it){const m=mount(d,it,{});d.__sk=m;return m};
 function mount(host,it,opts){
  const full=!!opts.full,d=C.getDoc(it);const st={z:1,ox:0,oy:0,fit:true,P:null,stroke:null,drag:null,space:false,poly:null,curve:null,cur:[0,0],last:null};
  const root=document.createElement('div');root.className='pw';root.tabIndex=0;host.append(root);
  const rib=document.createElement('div');rib.className=full?'prib':'pcb';root.append(rib);
  const optsEl=document.createElement('div');optsEl.className='opts';if(full)root.append(optsEl);
  const body=document.createElement('div');body.className='pbody';root.append(body);
  const main=document.createElement('div');main.className='pmain';body.append(main);
  const wrap=document.createElement('div');wrap.className='pwrap';main.append(wrap);
  const cv=document.createElement('canvas');cv.className='main';wrap.append(cv);const ctx=cv.getContext('2d');
  const stat=document.createElement('div');stat.className='pstat';if(full)main.append(stat);
  let layPanel=null;const act=()=>d.layers[d.act];
  const toast=m=>{try{window.stat(m)}catch(e){}};
  const sc=nc(d.W,d.H);let scW=d.W,scH=d.H;
  /* ---------- view ---------- */
  const fitScale=()=>{const r=wrap.getBoundingClientRect();return Math.max(.02,Math.min((r.width-24)/d.W,(r.height-24)/d.H))};
  function fitView(){const r=wrap.getBoundingClientRect(),s=fitScale();st.z=s;st.ox=(r.width-d.W*s)/2;st.oy=(r.height-d.H*s)/2}
  function setZoom(z,px,py){const r=wrap.getBoundingClientRect();px=px==null?r.width/2:px;py=py==null?r.height/2:py;z=Math.max(.05,Math.min(32,z));const k=z/st.z;st.ox=px-(px-st.ox)*k;st.oy=py-(py-st.oy)*k;st.z=z;st.fit=false;draw()}
  const lp=e=>{const r=wrap.getBoundingClientRect();return[(e.clientX-r.left-st.ox)/st.z,(e.clientY-r.top-st.oy)/st.z]};
  let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
  const checker=(()=>{const c=nc(16,16),x=c.getContext('2d');x.fillStyle='#d9dce0';x.fillRect(0,0,16,16);x.fillStyle='#eef0f2';x.fillRect(0,0,8,8);x.fillRect(8,8,8,8);return c})();
  function selTint(){const s=d.sel;if(!s)return null;if(!s.tint){const t=nc(d.W,d.H),x=t.getContext('2d');x.fillStyle='rgba(31,79,216,.26)';x.fillRect(0,0,d.W,d.H);x.globalCompositeOperation='destination-in';x.drawImage(s.mask,0,0);s.tint=t}return s.tint}
  function floatXf(x,F){x.translate(F.cx,F.cy);x.rotate(F.rot);x.scale(F.sx||1,F.sy||1)}
  function render(){const r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
   if(scW!=d.W||scH!=d.H){sc.width=d.W;sc.height=d.H;scW=d.W;scH=d.H}
   if(st.fit)fitView();
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.setTransform(dpr*st.z,0,0,dpr*st.z,dpr*st.ox,dpr*st.oy);ctx.imageSmoothingEnabled=st.z<2;
   ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=10;ctx.fillStyle='#fff';ctx.fillRect(0,0,d.W,d.H);ctx.restore();
   ctx.save();ctx.beginPath();ctx.rect(0,0,d.W,d.H);ctx.clip();
   if(d.bg=='none'){ctx.fillStyle=ctx.createPattern(checker,'repeat');ctx.save();ctx.scale(1/st.z*.6,1/st.z*.6);ctx.fillStyle=ctx.createPattern(checker,'repeat');ctx.restore();ctx.fillStyle=ctx.createPattern(checker,'repeat');ctx.fillRect(0,0,d.W,d.H)}else{ctx.fillStyle=d.bg;ctx.fillRect(0,0,d.W,d.H)}
   d.layers.forEach((l,i)=>{if(!l.v)return;let src=l.c;const S=st.stroke;
    if(S&&i==d.act){const q=sc.getContext('2d');q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,d.W,d.H);q.drawImage(l.c,0,0);q.save();
     if(S.erase)q.globalCompositeOperation='destination-out';else if(S.hl)q.globalCompositeOperation='multiply';else if(l.lock)q.globalCompositeOperation='source-atop';q.globalAlpha=S.alpha;q.drawImage(S.c,0,0);q.restore();src=sc}
    ctx.save();ctx.globalAlpha=l.o;ctx.globalCompositeOperation=l.b;ctx.drawImage(src,0,0);ctx.restore()});
   const P=st.P;
   if(P&&P.k=='float'){ctx.save();floatXf(ctx,P);ctx.globalAlpha=T.alpha;ctx.drawImage(P.cv,-P.w/2,-P.h/2,P.w,P.h);ctx.restore()}
   if(P&&P.k=='shape'){ctx.save();ctx.globalAlpha=T.alpha;drawShape(ctx,P.type,P.box,P.style,P.c1,P.c2,P.lw,P.ft);ctx.restore()}
   if(P&&P.k=='text'&&!P.ta){drawText(ctx,P,P.c1,P.bgc)}
   if(st.drag&&st.drag.k=='shape-new'&&st.drag.box){ctx.save();ctx.globalAlpha=T.alpha;drawShape(ctx,T.shape,st.drag.box,T.sstyle,st.drag.c1,st.drag.c2,T.size,T.ftype);ctx.restore()}
   if(st.drag&&st.drag.k=='line'){ctx.save();ctx.globalAlpha=T.alpha;ctx.strokeStyle=st.drag.c1;ctx.lineWidth=T.size;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...st.drag.a);ctx.lineTo(...st.drag.b);ctx.stroke();ctx.restore()}
   if(st.curve){const q=st.curve;ctx.save();ctx.globalAlpha=T.alpha;ctx.strokeStyle=q.c1;ctx.lineWidth=T.size;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...q.a);if(q.c)ctx.bezierCurveTo(...q.c,...(q.c2||q.c),...q.b);else ctx.lineTo(...q.b);ctx.stroke();ctx.restore()}
   if(st.poly){const q=st.poly,pts=q.pts.concat([st.cur]);ctx.save();ctx.strokeStyle=q.c1;ctx.lineWidth=T.size;ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.restore()}
   if(d.sel){const t=selTint();if(t)ctx.drawImage(t,0,0)}
   if(st.drag&&st.drag.k=='sel-new'){const b=st.drag.box;ctx.save();ctx.fillStyle='rgba(31,79,216,.15)';if(st.drag.pts){ctx.beginPath();st.drag.pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.lineWidth=1/st.z;ctx.setLineDash([5/st.z,4/st.z]);ctx.stroke()}else if(b){ctx.fillRect(...b);ctx.lineWidth=1/st.z;ctx.setLineDash([5/st.z,4/st.z]);ctx.strokeRect(...b)}ctx.restore()}
   if(d.grid){ctx.save();ctx.lineWidth=1/st.z;ctx.strokeStyle=d.bg=='#1c2128'?'rgba(255,255,255,.18)':'rgba(0,0,0,.16)';const g=d.grid;ctx.beginPath();for(let x=g;x<d.W;x+=g){ctx.moveTo(x,0);ctx.lineTo(x,d.H)}for(let y=g;y<d.H;y+=g){ctx.moveTo(0,y);ctx.lineTo(d.W,y)}ctx.stroke();ctx.restore()}
   if(st.z>=8){ctx.save();ctx.lineWidth=1/st.z;ctx.strokeStyle='rgba(128,128,128,.35)';ctx.beginPath();const x0=Math.max(0,Math.floor(-st.ox/st.z)),x1=Math.min(d.W,Math.ceil((r.width-st.ox)/st.z)),y0=Math.max(0,Math.floor(-st.oy/st.z)),y1=Math.min(d.H,Math.ceil((r.height-st.oy)/st.z));for(let x=x0;x<=x1;x++){ctx.moveTo(x,y0);ctx.lineTo(x,y1)}for(let y=y0;y<=y1;y++){ctx.moveTo(x0,y);ctx.lineTo(x1,y)}ctx.stroke();ctx.restore()}
   ctx.restore();
   /* selection outline + handles in screen space */
   ctx.setTransform(dpr,0,0,dpr,0,0);
   if(d.sel&&!P){const b=d.sel.box;ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.strokeRect(st.ox+b[0]*st.z,st.oy+b[1]*st.z,(b[2]-b[0])*st.z,(b[3]-b[1])*st.z);ctx.setLineDash([5,4]);ctx.strokeStyle='#1f4fd8';ctx.strokeRect(st.ox+b[0]*st.z,st.oy+b[1]*st.z,(b[2]-b[0])*st.z,(b[3]-b[1])*st.z);ctx.restore()}
   if(P)drawHandles(ctx);
   if(T.tool=='clone'&&st.cloneSrc){const cx0=st.ox+st.cloneSrc[0]*st.z,cy0=st.oy+st.cloneSrc[1]*st.z;ctx.save();ctx.strokeStyle='#e03131';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx0-9,cy0);ctx.lineTo(cx0+9,cy0);ctx.moveTo(cx0,cy0-9);ctx.lineTo(cx0,cy0+9);ctx.stroke();ctx.restore()}
   const sb=statEls;if(sb.pos)sb.pos.textContent=Math.round(st.cur[0])+', '+Math.round(st.cur[1])+' px';
   if(sb.size)sb.size.textContent=d.W+' x '+d.H+' px'+(d.sel?'   Selection '+Math.round(d.sel.box[2]-d.sel.box[0])+' x '+Math.round(d.sel.box[3]-d.sel.box[1]):'');
   if(sb.zoom){sb.zoom.value=Math.round(Math.log2(st.z/.05)*100)/100;sb.zt.textContent=Math.round(st.z*100)+'%'}
   syncBtns()}
  const statEls={};
  /* ---------- handles for the pending object ---------- */
  function pBox(P){if(P.k=='float')return{cx:P.cx,cy:P.cy,w:P.w*Math.abs(P.sx||1),h:P.h*Math.abs(P.sy||1),rot:P.rot};const b=norm(P.box);return{cx:b[0]+b[2]/2,cy:b[1]+b[3]/2,w:b[2],h:b[3],rot:0}}
  function handlePts(P){const b=pBox(P),hs=[],c=Math.cos(b.rot),s=Math.sin(b.rot);const L=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
   L.forEach(([hx,hy],i)=>{const lx=hx*b.w/2,ly=hy*b.h/2;hs.push({id:i,hx,hy,x:b.cx+lx*c-ly*s,y:b.cy+lx*s+ly*c})});
   if(P.k=='float'){const ly=-b.h/2-26/st.z;hs.push({id:'rot',x:b.cx-ly*s*-1*0+(0)*c-ly*s,y:b.cy+0*s+ly*c})}return{hs,b}}
  function drawHandles(x){const P=st.P,{hs,b}=handlePts(P),sx=v=>st.ox+v*st.z,sy=v=>st.oy+v*st.z;x.save();x.strokeStyle='#1f4fd8';x.lineWidth=1;x.setLineDash([4,3]);const c=hs.slice(0,8).map(h=>[sx(h.x),sy(h.y)]);x.beginPath();[0,2,4,6].forEach((k,i)=>i?x.lineTo(...c[k]):x.moveTo(...c[k]));x.closePath();x.stroke();x.setLineDash([]);
   hs.forEach(h=>{x.fillStyle=h.id=='rot'?'#2f9e44':'#fff';x.strokeStyle='#1f4fd8';x.beginPath();if(h.id=='rot')x.arc(sx(h.x),sy(h.y),5,0,7);else x.rect(sx(h.x)-4,sy(h.y)-4,8,8);x.fill();x.stroke()});x.restore()}
  function hitHandle(e){const P=st.P;if(!P)return null;const r=wrap.getBoundingClientRect(),{hs}=handlePts(P);for(const h of hs){const px=st.ox+h.x*st.z+r.left,py=st.oy+h.y*st.z+r.top;if(Math.hypot(e.clientX-px,e.clientY-py)<=9)return h}return null}
  function inside(P,p){const b=pBox(P),c=Math.cos(-b.rot),s=Math.sin(-b.rot),dx=p[0]-b.cx,dy=p[1]-b.cy,lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2}
  function resizeBy(P,h,p,keep){const b=pBox(P),c=Math.cos(-b.rot),s=Math.sin(-b.rot);const dx=p[0]-b.cx,dy=p[1]-b.cy;let lx=dx*c-dy*s,ly=dx*s+dy*c;
   let x0=-b.w/2,x1=b.w/2,y0=-b.h/2,y1=b.h/2;if(h.hx==-1)x0=lx;if(h.hx==1)x1=lx;if(h.hy==-1)y0=ly;if(h.hy==1)y1=ly;
   let nw=x1-x0,nh=y1-y0;if(keep&&h.hx&&h.hy){const k=Math.max(Math.abs(nw)/b.w,Math.abs(nh)/b.h);nw=Math.sign(nw||1)*b.w*k;nh=Math.sign(nh||1)*b.h*k;if(h.hx==1)x1=x0+nw;else x0=x1-nw;if(h.hy==1)y1=y0+nh;else y0=y1-nh}
   const mx=(x0+x1)/2,my=(y0+y1)/2,cc=Math.cos(b.rot),ss=Math.sin(b.rot),ncx=b.cx+mx*cc-my*ss,ncy=b.cy+mx*ss+my*cc;
   if(P.k=='float'){const fx=(P.sx||1)<0?-1:1,fy=(P.sy||1)<0?-1:1;P.cx=ncx;P.cy=ncy;P.w=Math.max(2,Math.abs(nw));P.h=Math.max(2,Math.abs(nh));P.sx=fx*(nw<0?-1:1)*(P.sx<0?1:1);P.sy=fy}
   else{P.box=[ncx-nw/2,ncy-nh/2,nw,nh]}}
  /* ---------- editing helpers ---------- */
  function edit(label,rect,fn){const l=act();const before=clone(l.c);fn(l.c.getContext('2d'),l);const p=C.patch(d,l,rect||[0,0,d.W,d.H],before);if(p)C.push(d,p.u,p.r,label);else draw()}
  function layerFull(label,fn){const l=act(),b=clone(l.c);fn(l.c.getContext('2d'));const a=clone(l.c),ci=d.act;C.push(d,()=>{const q=d.layers[ci].c.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,d.W,d.H);q.drawImage(b,0,0)},()=>{const q=d.layers[ci].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(a,0,0)},label)}
  function compositeOnto(l,tmp,o){o=o||{};const x=l.c.getContext('2d');x.save();x.globalAlpha=o.alpha==null?1:o.alpha;x.globalCompositeOperation=o.erase?'destination-out':o.gco||(l.lock?'source-atop':'source-over');x.drawImage(tmp,0,0);x.restore()}
  const maskIt=tmp=>{if(d.sel&&T.lockSel){const x=tmp.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(d.sel.mask,0,0);x.globalCompositeOperation='source-over'}return tmp};
  /* ---------- freehand strokes ---------- */
  const symPts=(x,y)=>{const o=[[x,y]],W=d.W,H=d.H,m=T.sym;if(m=='h'||m=='hv')o.push([W-x,y]);if(m=='v'||m=='hv')o.push([x,H-y]);if(m=='hv')o.push([W-x,H-y]);
   if(/^r\d$/.test(m)){const n=+m[1],cx=W/2,cy=H/2,dx=x-cx,dy=y-cy;for(let i=1;i<n;i++){const a=i*2*Math.PI/n;o.push([cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)])}}return o};
  function strokeStart(e,p,btn){const col=btn==2?T.bg2:T.fg,eraser=T.tool=='eraser',special=T.tool=='clone'||T.tool=='smudge',bt=eraser?'round':special?T.tool:T.brush;
   if(T.tool=='clone'&&!st.cloneSrc){toast('Alt-click the spot you want to copy from first');st.drag=null;return}
   const S=nc(d.W,d.H);if(special){const sn=T.all?C.flatten(d):clone(act().c);const D=Math.ceil(T.size)+2;
    if(T.tool=='clone'){st.stroke={c:S,x:S.getContext('2d'),erase:false,hl:false,alpha:T.alpha,col,bt,last:p,sp:p.slice(),dirty:[p[0],p[1],p[0],p[1]],pen:false,pr:1,snap:sn,off:[st.cloneSrc[0]-p[0],st.cloneSrc[1]-p[1]],tc:nc(D,D)}}
    else{const cur=clone(act().c),carry=nc(D,D);carry.getContext('2d').drawImage(cur,p[0]-D/2,p[1]-D/2,D,D,0,0,D,D);st.stroke={c:cur,x:cur.getContext('2d'),cur,carry,erase:false,hl:false,alpha:1,col,bt,last:p,sp:p.slice(),dirty:[p[0],p[1],p[0],p[1]],pen:false,pr:1,tc:nc(D,D)}}
    spDab(p,p);draw();return}
   
   st.stroke={c:S,x:S.getContext('2d'),erase:eraser,hl:bt=='hl',alpha:bt=='hl'?Math.min(1,T.alpha*.6):T.alpha,col,bt,last:p,sp:p.slice(),dirty:[p[0],p[1],p[0],p[1]],pen:e.pointerType=='pen'};
   if(!st.stroke.pen)st.stroke.pr=1;st.stroke.pr=st.stroke.pen&&T.press?Math.max(.1,e.pressure||.5):1;
   dab(p,p,st.stroke.pr,st.stroke.pr);draw()}
  function dab(a,b,pa,pb){const S=st.stroke;if(S.bt=='clone'||S.bt=='smudge'){spDab(a,b);return}const B=BR[S.bt]||BR.round,x=S.x;let dist=Math.hypot(b[0]-a[0],b[1]-a[1]);const base=T.size;const stepSize=Math.max(.7,base*B.sp);const n=Math.max(1,Math.ceil(dist/stepSize));
   for(let i=(dist==0?0:1);i<=n;i++){const t=i/n,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t,pr=pa+(pb-pa)*t,s=Math.max(1,base*(S.pen&&T.press?.15+pr*1.7:1));
    symPts(px,py).forEach(q=>{B.f(x,q[0],q[1],s,S.erase?'#000':S.col);S.dirty=[Math.min(S.dirty[0],q[0]-s),Math.min(S.dirty[1],q[1]-s),Math.max(S.dirty[2],q[0]+s),Math.max(S.dirty[3],q[1]+s)]})}}
  function spDab(a,b){const S=st.stroke,size=T.size,D=Math.ceil(size)+2,dist=Math.hypot(b[0]-a[0],b[1]-a[1]),step=Math.max(1,size*.18),n=Math.max(1,Math.ceil(dist/step));
   const soft=(cx)=>{cx.globalCompositeOperation='destination-in';const g=cx.createRadialGradient(D/2,D/2,0,D/2,D/2,D/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,0,D,D);cx.globalCompositeOperation='source-over'};
   for(let i=(dist==0?0:1);i<=n;i++){const t=i/n,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t,tc=S.tc,tx=tc.getContext('2d');tx.clearRect(0,0,D,D);
    if(S.bt=='clone'){tx.drawImage(S.snap,px+S.off[0]-D/2,py+S.off[1]-D/2,D,D,0,0,D,D);soft(tx);S.x.drawImage(tc,px-D/2,py-D/2)}
    else{const cc=S.carry.getContext('2d');tx.drawImage(S.carry,0,0);soft(tx);S.x.globalAlpha=.7;S.x.drawImage(tc,px-D/2,py-D/2);S.x.globalAlpha=1;
     tx.clearRect(0,0,D,D);tx.drawImage(S.cur,px-D/2,py-D/2,D,D,0,0,D,D);cc.globalAlpha=.3;cc.drawImage(tc,0,0);cc.globalAlpha=1}
    S.dirty=[Math.min(S.dirty[0],px-D),Math.min(S.dirty[1],py-D),Math.max(S.dirty[2],px+D),Math.max(S.dirty[3],py+D)]}}
  function strokeMove(e,raw){const S=st.stroke;if(!S)return;const k=1-Math.min(.92,T.smooth);const nxt=[S.sp[0]+(raw[0]-S.sp[0])*k,S.sp[1]+(raw[1]-S.sp[1])*k],pr=S.pen&&T.press?Math.max(.1,e.pressure||.5):1;dab(S.last,nxt,S.pr,pr);S.last=nxt;S.sp=nxt;S.pr=pr;draw()}
  function strokeEnd(){const S=st.stroke;if(!S)return;st.stroke=null;const l=act();if(S.bt=='smudge'){if(!l.v){draw();return}const before=clone(l.c),q=l.c.getContext('2d');let out=S.cur;if(d.sel){out=clone(l.c);const o=out.getContext('2d');o.globalCompositeOperation='destination-out';o.drawImage(d.sel.mask,0,0);o.globalCompositeOperation='source-over';const m=clone(S.cur);maskIt(m);o.drawImage(m,0,0)}q.clearRect(0,0,d.W,d.H);q.drawImage(out,0,0);const p=C.patch(d,l,S.dirty,before);if(p)C.push(d,p.u,p.r,'Smudge');draw();return}
   if(!l.v){toast('That layer is hidden. Show it to paint on it.');draw();return}
   const before=clone(l.c),tmp=S.c;if(!S.erase||true)maskIt(tmp);const x=l.c.getContext('2d');x.save();x.globalAlpha=S.alpha;x.globalCompositeOperation=S.erase?'destination-out':S.hl?'multiply':l.lock?'source-atop':'source-over';x.drawImage(tmp,0,0);x.restore();
   const p=C.patch(d,l,S.dirty,before);if(p)C.push(d,p.u,p.r,S.erase?'Erase':'Brush');if(!S.erase)remember(S.col);draw()}
  function remember(c){c=c.toLowerCase();T.recent=[c].concat(T.recent.filter(x=>x!=c)).slice(0,14);syncColors()}
  /* ---------- selection ---------- */
  function setSel(mask,box){if(box[2]<=box[0]||box[3]<=box[1]){d.sel=null;draw();return}d.sel={mask,box:box.map(Math.round),tint:null};draw()}
  function rectSel(b){b=[Math.max(0,b[0]),Math.max(0,b[1]),Math.min(d.W,b[2]),Math.min(d.H,b[3])].map(Math.round);const m=nc(d.W,d.H),x=m.getContext('2d');x.fillStyle='#000';x.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);setSel(m,b)}
  function pathSel(pts){if(pts.length<3)return;const m=nc(d.W,d.H),x=m.getContext('2d');x.fillStyle='#000';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();let b=[1e9,1e9,-1e9,-1e9];pts.forEach(p=>{b=[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])]});setSel(m,[Math.max(0,b[0]),Math.max(0,b[1]),Math.min(d.W,b[2]),Math.min(d.H,b[3])])}
  function allSel(){commitP();rectSel([0,0,d.W,d.H])}
  function invSel(){commitP();if(!d.sel)return allSel();const m=nc(d.W,d.H),x=m.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,d.W,d.H);x.globalCompositeOperation='destination-out';x.drawImage(d.sel.mask,0,0);setSel(m,[0,0,d.W,d.H])}
  function srcCanvas(){return T.all?C.flatten(d):act().c}
  function wandSel(p,add){const x=Math.floor(p[0]),y=Math.floor(p[1]);if(x<0||y<0||x>=d.W||y>=d.H)return;const m=C.floodMask(srcCanvas(),x,y,T.tol,T.contig,d.W,d.H),r=C.maskToCanvas(m,d.W,d.H);if(add&&d.sel){const q=r.c.getContext('2d');q.drawImage(d.sel.mask,0,0);}setSel(r.c,r.box)}
  function liftSel(copy){const s=d.sel;if(!s)return null;const l=act(),b=s.box,w=b[2]-b[0],h=b[3]-b[1],cvs=nc(w,h),x=cvs.getContext('2d');const tmp=clone(l.c),tx=tmp.getContext('2d');tx.globalCompositeOperation='destination-in';tx.drawImage(s.mask,0,0);x.drawImage(tmp,b[0],b[1],w,h,0,0,w,h);
   const before=clone(l.c);if(!copy){const q=l.c.getContext('2d');q.save();q.globalCompositeOperation='destination-out';q.drawImage(s.mask,0,0);q.restore()}
   st.P={k:'float',cv:cvs,cx:b[0]+w/2,cy:b[1]+h/2,w,h,rot:0,sx:1,sy:1,before,li:d.act,from:'sel'};d.sel=null;draw();return st.P}
  function floatFromCanvas(c,x,y){commitP();if(T.tool!='select'&&T.tool!='lasso')setTool('select');const w=c.width,h=c.height;st.P={k:'float',cv:c,cx:x==null?w/2+4:x+w/2,cy:y==null?h/2+4:y+h/2,w,h,rot:0,sx:1,sy:1,before:clone(act().c),li:d.act,from:'paste'};d.sel=null;draw()}
  function commitP(){const P=st.P;if(!P)return;st.P=null;if(P.k=='text'&&P.ta){const ta=P.ta;P.text=ta.value;P.ta=null;try{ta.remove()}catch(e){}try{root.focus({preventScroll:true})}catch(e){}}
   if(P.k=='float'){const l=d.layers[P.li]||act(),x=l.c.getContext('2d'),before=P.before||clone(l.c);x.save();floatXf(x,P);x.globalAlpha=T.alpha;x.imageSmoothingEnabled=true;x.drawImage(P.cv,-P.w/2,-P.h/2,P.w,P.h);x.restore();const a=clone(l.c),li=P.li,b0=before;
    C.push(d,()=>{const q=d.layers[li].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(b0,0,0)},()=>{const q=d.layers[li].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(a,0,0)},'Move');
    const c=Math.cos(P.rot),s=Math.sin(P.rot),hw=P.w*Math.abs(P.sx||1)/2,hh=P.h*Math.abs(P.sy||1)/2,ex=Math.abs(hw*c)+Math.abs(hh*s),ey=Math.abs(hw*s)+Math.abs(hh*c);rectSel([P.cx-ex,P.cy-ey,P.cx+ex,P.cy+ey])}
   else if(P.k=='shape'){const bb=norm(P.box);edit('Shape',[bb[0]-P.lw-2,bb[1]-P.lw-2,bb[0]+bb[2]+P.lw+2,bb[1]+bb[3]+P.lw+2],(x,l)=>{const t=nc(d.W,d.H);drawShape(t.getContext('2d'),P.type,P.box,P.style,P.c1,P.c2,P.lw,P.ft);maskIt(t);compositeOnto(l,t,{alpha:T.alpha})})}
   else if(P.k=='text'){if(P.ta){P.text=P.ta.value;P.ta.remove()}if(P.text.trim())edit('Text',[P.box[0],P.box[1],P.box[0]+P.box[2],P.box[1]+P.box[3]],(x,l)=>{const t=nc(d.W,d.H);drawText(t.getContext('2d'),P,P.c1,P.bgc);maskIt(t);compositeOnto(l,t,{alpha:T.alpha})})}
   draw()}
  function cancelP(){const P=st.P;if(!P)return;st.P=null;if(P.k=='float'&&P.from=='sel'&&P.before){const l=d.layers[P.li],q=l.c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(P.before,0,0)}if(P.ta)P.ta.remove();draw()}
  /* ---------- clipboard ---------- */
  function selCanvas(cut){let s=d.sel,P=st.P;if(P&&P.k=='float'){const c=nc(Math.round(P.w),Math.round(P.h));c.getContext('2d').drawImage(P.cv,0,0,c.width,c.height);if(cut){st.P=null;const l=d.layers[P.li];if(P.from=='sel'&&P.before){const q=l.c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(P.before,0,0);}}return c}
   if(!s)return null;const b=s.box,w=b[2]-b[0],h=b[3]-b[1],c=nc(w,h),x=c.getContext('2d'),t=clone(act().c),tx=t.getContext('2d');tx.globalCompositeOperation='destination-in';tx.drawImage(s.mask,0,0);x.drawImage(t,b[0],b[1],w,h,0,0,w,h);return c}
  function doCopy(cut){const c=selCanvas(false);if(!c){toast('Select something first');return}CLIP=c;try{c.toBlob(b=>{try{navigator.clipboard.write([new ClipboardItem({'image/png':b})]).catch(()=>{})}catch(e){}})}catch(e){}if(cut)delSel('Cut');toast(cut?'Cut':'Copied')}
  function delSel(label){if(st.P&&st.P.k=='float'){const P=st.P;st.P=null;/* removing a lifted selection keeps the hole */const l=d.layers[P.li],a=clone(l.c),b=P.before;C.push(d,()=>{const q=d.layers[P.li].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(b,0,0)},()=>{const q=d.layers[P.li].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(a,0,0)},label||'Delete');draw();return}
   if(!d.sel){layerFull('Clear layer',x=>x.clearRect(0,0,d.W,d.H));draw();return}edit(label||'Delete',d.sel.box,(x)=>{x.save();x.globalCompositeOperation='destination-out';x.drawImage(d.sel.mask,0,0);x.restore()})}
  function doPaste(){if(!CLIP){toast('Nothing copied yet');return}const c=clone(CLIP),r=wrap.getBoundingClientRect(),x0=Math.max(0,(-st.ox)/st.z+8),y0=Math.max(0,(-st.oy)/st.z+8);floatFromCanvas(c,x0,y0)}
  function importImage(file){const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);const c=nc(im.width,im.height);c.getContext('2d').drawImage(im,0,0);placeImage(c)};im.src=u}
  async function placeImage(c){if(c.width>d.W||c.height>d.H){const big=c.width>d.W||c.height>d.H;if(big&&window.askYes&&(await askYes('That picture ('+c.width+' x '+c.height+') is bigger than the canvas ('+d.W+' x '+d.H+'). Make the canvas bigger to fit it? Choose No to shrink the picture instead.'))){const nw=Math.max(d.W,c.width),nh=Math.max(d.H,c.height);resizeCanvas(nw,nh,[0,0])}else{const k=Math.min(d.W/c.width,d.H/c.height),n=nc(c.width*k,c.height*k);n.getContext('2d').drawImage(c,0,0,n.width,n.height);c=n}}floatFromCanvas(c,Math.max(0,(-st.ox)/st.z+8),Math.max(0,(-st.oy)/st.z+8))}
  /* ---------- canvas-wide operations ---------- */
  function setSize(W,H){d.W=Math.max(1,Math.round(W));d.H=Math.max(1,Math.round(H));d.sel=null;it.ar=d.H/d.W}
  function transformAll(m,label){commitP();C.structural(d,()=>{const cs=[[0,0],[d.W,0],[0,d.H],[d.W,d.H]].map(([x,y])=>[m[0]*x+m[2]*y,m[1]*x+m[3]*y]),x0=Math.min(...cs.map(c=>c[0])),y0=Math.min(...cs.map(c=>c[1])),x1=Math.max(...cs.map(c=>c[0])),y1=Math.max(...cs.map(c=>c[1])),nw=Math.max(1,Math.round(x1-x0)),nh=Math.max(1,Math.round(y1-y0));
    d.layers.forEach(l=>{const n=nc(nw,nh),x=n.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(m[0],m[1],m[2],m[3],-x0,-y0);x.drawImage(l.c,0,0);l.c=n});setSize(nw,nh)},label);fitView();st.fit=true;fixLayers();draw()}
  function resizeCanvas(W,H,anchor){commitP();C.structural(d,()=>{const ox=(W-d.W)*anchor[0],oy=(H-d.H)*anchor[1];d.layers.forEach(l=>{const n=nc(W,H);n.getContext('2d').drawImage(l.c,Math.round(ox),Math.round(oy));l.c=n});setSize(W,H)},'Resize canvas');st.fit=true;fixLayers();draw()}
  function cropSel(){if(!d.sel){toast('Select an area to crop to first');return}commitP();const b=d.sel.box,w=b[2]-b[0],h=b[3]-b[1];C.structural(d,()=>{d.layers.forEach(l=>{const n=nc(w,h);n.getContext('2d').drawImage(l.c,b[0],b[1],w,h,0,0,w,h);l.c=n});setSize(w,h)},'Crop');st.fit=true;draw()}
  const fixLayers=()=>{renderLayers()};
  window.__paintDbg=window.__paintDbg||{};
  /* ---------- tools ---------- */
  function setTool(t,brush){commitP();st.curve=null;st.poly=null;T.tool=t;if(brush)T.brush=brush;if(t=='brush'&&!brush&&T.brush=='pencil'&&false)T.brush='round';renderOpts();wrap.style.cursor=t=='hand'?'grab':t=='pick'?'copy':t=='zoom'?'zoom-in':t=='text'?'text':t=='select'||t=='lasso'||t=='wand'?'crosshair':'crosshair';syncBtns()}
  function setColor(which,c,quiet){T[which]=c;if(!quiet)remember(c);syncColors()}
  function pick(p,btn){const x=Math.floor(p[0]),y=Math.floor(p[1]);if(x<0||y<0||x>=d.W||y>=d.H)return;const src=T.all||true?C.flatten(d,true):act().c,px=src.getContext('2d').getImageData(x,y,1,1).data;let hx;if(px[3]<8)hx=d.bg=='none'?'#ffffff':d.bg;else hx=C.toHex(px[0],px[1],px[2]);setColor(btn==2?'bg2':'fg',hx);toast('Picked '+hx)}
  function doFill(p,btn){const x=Math.floor(p[0]),y=Math.floor(p[1]);if(x<0||y<0||x>=d.W||y>=d.H)return;if(d.sel&&T.lockSel&&d.sel.mask.getContext('2d').getImageData(x,y,1,1).data[3]<8)return;if(!act().v){toast('That layer is hidden');return}
   const m=C.floodMask(srcCanvas(),x,y,T.tol,T.contig,d.W,d.H),r=C.maskToCanvas(m,d.W,d.H,1),b=r.box,c1=btn==2?T.bg2:T.fg,c2=btn==2?T.fg:T.bg2,t=nc(d.W,d.H),tx=t.getContext('2d'),bb=[b[0],b[1],b[2]-b[0],b[3]-b[1]];
   tx.fillStyle=fillSpec(tx,bb,T.ftype,c1,c2);tx.fillRect(0,0,d.W,d.H);tx.globalCompositeOperation='destination-in';tx.drawImage(r.c,0,0);maskIt(t);edit('Fill',b,(q,l)=>compositeOnto(l,t,{alpha:T.alpha}));remember(c1)}
  function startTextBox(box,btn){const c1=btn==2?T.bg2:T.fg;const P={k:'text',box,text:'',font:T.font,fsize:T.fsize,bold:T.bold,italic:T.italic,under:T.under,c1,bgc:T.tbg?(btn==2?T.fg:T.bg2):null};const ta=document.createElement('textarea');ta.className='ptx';ta.placeholder='Type here';
   ta.oninput=()=>{P.text=ta.value};ta.onkeydown=ev=>{ev.stopPropagation();if(ev.key=='Escape'){cancelP()}else if(ev.key=='Enter'&&(ev.ctrlKey||ev.metaKey)){commitP();root.focus()}};ta.onpointerdown=ev=>ev.stopPropagation();ta.onwheel=ev=>ev.stopPropagation();wrap.append(ta);P.ta=ta;st.P=P;ta.focus();setTimeout(()=>ta.focus(),0);draw()}
  function placeTa(){const P=st.P;if(!P||!P.ta)return;const b=norm(P.box),ta=P.ta;P.box=b;ta.style.left=st.ox+b[0]*st.z+'px';ta.style.top=st.oy+b[1]*st.z+'px';ta.style.width=b[2]*st.z+'px';ta.style.height=b[3]*st.z+'px';ta.style.fontSize=P.fsize*st.z+'px';ta.style.fontFamily=P.font;ta.style.fontWeight=P.bold?'700':'400';ta.style.fontStyle=P.italic?'italic':'normal';ta.style.textDecoration=P.under?'underline':'none';ta.style.color=P.c1;ta.style.background=P.bgc||'transparent';ta.style.lineHeight='1.2'}
  /* ---------- pointer input ---------- */
  const lineTools=new Set(['line']);
  const sq=(a,p)=>{const dx=p[0]-a[0],dy=p[1]-a[1],m=Math.max(Math.abs(dx),Math.abs(dy));return[a[0]+Math.sign(dx||1)*m,a[1]+Math.sign(dy||1)*m]};
  function pickDown(e,p,btn){pick(p,btn)}
  wrap.addEventListener('pointerdown',e=>{e.stopPropagation();root.focus({preventScroll:true});if(e.target.tagName=='TEXTAREA')return;
   const btn=e.button;if(btn==1||st.space||T.tool=='hand'){e.preventDefault();st.drag={k:'pan',x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy};wrap.setPointerCapture(e.pointerId);wrap.style.cursor='grabbing';return}
   if(btn!=0&&btn!=2)return;const p=lp(e);st.cur=p;wrap.setPointerCapture(e.pointerId);
   if(e.altKey&&T.tool=='clone'){st.cloneSrc=p;toast('Clone source set. Now paint where you want the copy.');draw();return}if(e.altKey&&T.tool!='select'){pick(p,btn);return}
   if(T.tool=='pick'){pick(p,btn);return}
   if(T.tool=='zoom'){setZoom(st.z*(btn==2?1/1.6:1.6),e.clientX-wrap.getBoundingClientRect().left,e.clientY-wrap.getBoundingClientRect().top);return}
   if(st.P){const P=st.P,h=hitHandle(e);if(h){st.drag={k:'h',h,keep:e.shiftKey};return}
    if(P.k!='text'&&inside(P,p)){const dup=e.ctrlKey&&P.k=='float'&&P.from=='sel';if(dup&&P.before){const l=d.layers[P.li],q=l.c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(P.before,0,0);P.before=clone(l.c);}st.drag={k:'move',p0:p,c0:P.k=='float'?[P.cx,P.cy]:[P.box[0],P.box[1]]};return}
    if(P.k=='text'&&inside(P,p))return;commitP()}
   const t=T.tool;
   if(t=='brush'||t=='eraser'||t=='clone'||t=='smudge'){if(!act().v){toast('That layer is hidden. Show it to paint on it.');return}st.drag={k:'stroke',btn};strokeStart(e,p,btn);return}
   if(t=='fill'){doFill(p,btn);return}
   if(t=='text'){st.drag={k:'text-new',a:p,box:[p[0],p[1],1,1],btn};return}
   if(t=='select'||t=='lasso'){if(d.sel&&p[0]>=d.sel.box[0]&&p[0]<=d.sel.box[2]&&p[1]>=d.sel.box[1]&&p[1]<=d.sel.box[3]&&d.sel.mask.getContext('2d').getImageData(Math.max(0,Math.min(d.W-1,Math.floor(p[0]))),Math.max(0,Math.min(d.H-1,Math.floor(p[1]))),1,1).data[3]>8){const F=liftSel(e.ctrlKey);if(F){st.drag={k:'move',p0:p,c0:[F.cx,F.cy]}}return}
    d.sel=null;st.drag=t=='select'?{k:'sel-new',a:p,box:[p[0],p[1],0,0]}:{k:'sel-new',pts:[p]};draw();return}
   if(t=='wand'){wandSel(p,e.shiftKey);return}
   if(t=='line'){st.drag={k:'line',a:p,b:p,c1:btn==2?T.bg2:T.fg};return}
   if(t=='curve'){const q=st.curve;if(!q){st.drag={k:'curve0',a:p,b:p,c1:btn==2?T.bg2:T.fg}}else{st.drag={k:'curve1'};}return}
   if(t=='poly'){if(!st.poly)st.poly={pts:[p],c1:btn==2?T.bg2:T.fg,c2:btn==2?T.fg:T.bg2};else{const f=st.poly.pts[0];if(st.poly.pts.length>2&&Math.hypot(p[0]-f[0],p[1]-f[1])*st.z<8){finishPoly();return}st.poly.pts.push(p)}draw();return}
   if(t=='shape'){st.drag={k:'shape-new',a:p,box:null,c1:btn==2?T.bg2:T.fg,c2:btn==2?T.fg:T.bg2}}});
  function finishPoly(){const q=st.poly;st.poly=null;if(!q||q.pts.length<2){draw();return}let bx=[1e9,1e9,-1e9,-1e9];q.pts.forEach(p=>{bx=[Math.min(bx[0],p[0]),Math.min(bx[1],p[1]),Math.max(bx[2],p[0]),Math.max(bx[3],p[1])]});const pad=T.size+3;
   edit('Polygon',[bx[0]-pad,bx[1]-pad,bx[2]+pad,bx[3]+pad],(x,l)=>{const t=nc(d.W,d.H),tx=t.getContext('2d'),b=[bx[0],bx[1],bx[2]-bx[0],bx[3]-bx[1]];tx.beginPath();q.pts.forEach((p,i)=>i?tx.lineTo(...p):tx.moveTo(...p));tx.closePath();
    if(T.sstyle!='outline'){tx.fillStyle=fillSpec(tx,b,T.ftype,T.sstyle=='fill'?q.c1:q.c2,T.sstyle=='fill'?q.c2:q.c1);tx.fill()}if(T.sstyle!='fill'){tx.lineWidth=T.size;tx.strokeStyle=q.c1;tx.lineJoin='round';tx.stroke()}maskIt(t);compositeOnto(l,t,{alpha:T.alpha})});draw()}
  function commitCurve(){const q=st.curve;st.curve=null;if(!q)return;const pad=T.size+3,xs=[q.a[0],q.b[0],(q.c||q.a)[0],(q.c2||q.c||q.a)[0]],ys=[q.a[1],q.b[1],(q.c||q.a)[1],(q.c2||q.c||q.a)[1]];
   edit('Curve',[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad],(x,l)=>{const t=nc(d.W,d.H),tx=t.getContext('2d');tx.strokeStyle=q.c1;tx.lineWidth=T.size;tx.lineCap='round';tx.beginPath();tx.moveTo(...q.a);if(q.c)tx.bezierCurveTo(...q.c,...(q.c2||q.c),...q.b);else tx.lineTo(...q.b);tx.stroke();maskIt(t);compositeOnto(l,t,{alpha:T.alpha})});draw()}
  wrap.addEventListener('pointermove',e=>{const p=lp(e);st.cur=p;const D=st.drag;if(!D){if(st.poly||st.curve)draw();else if(statEls.pos)statEls.pos.textContent=Math.round(p[0])+', '+Math.round(p[1])+' px';return}
   if(D.k=='pan'){st.fit=false;st.ox=D.ox+e.clientX-D.x;st.oy=D.oy+e.clientY-D.y;draw();return}
   if(D.k=='stroke'){const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];(ev.length?ev:[e]).forEach(q=>strokeMove(q,lp(q)));return}
   if(D.k=='shape-new'){let b=p;if(e.shiftKey)b=sq(D.a,p);D.box=[D.a[0],D.a[1],b[0]-D.a[0],b[1]-D.a[1]];draw();return}
   if(D.k=='text-new'){D.box=[D.a[0],D.a[1],p[0]-D.a[0],p[1]-D.a[1]];draw();return}
   if(D.k=='line'){let b=p;if(e.shiftKey){const dx=p[0]-D.a[0],dy=p[1]-D.a[1],an=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*Math.PI/12,l=Math.hypot(dx,dy);b=[D.a[0]+Math.cos(an)*l,D.a[1]+Math.sin(an)*l]}D.b=b;draw();return}
   if(D.k=='curve0'){D.b=p;st.curve={a:D.a,b:p,c1:D.c1};draw();return}
   if(D.k=='curve1'){const q=st.curve;if(!q.c||!q.stage2){q.c=p;}else q.c2=p;draw();return}
   if(D.k=='sel-new'){if(D.pts){D.pts.push(p)}else{const a=D.a;D.box=[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.abs(p[0]-a[0]),Math.abs(p[1]-a[1])]}draw();return}
   if(D.k=='move'){const P=st.P;if(!P)return;const dx=p[0]-D.p0[0],dy=p[1]-D.p0[1];if(P.k=='float'){P.cx=D.c0[0]+dx;P.cy=D.c0[1]+dy}else{P.box=[D.c0[0]+dx,D.c0[1]+dy,P.box[2],P.box[3]]}draw();return}
   if(D.k=='h'){const P=st.P;if(!P)return;if(D.h.id=='rot'){const b=pBox(P);let a=Math.atan2(p[1]-b.cy,p[0]-b.cx)+Math.PI/2;if(e.shiftKey)a=Math.round(a/(Math.PI/12))*Math.PI/12;P.rot=a}else resizeBy(P,D.h,p,D.keep||e.shiftKey);draw();return}});
  const up=e=>{const D=st.drag;st.drag=null;wrap.style.cursor=T.tool=='hand'?'grab':'crosshair';if(!D)return;const p=lp(e);
   if(D.k=='stroke'){strokeEnd();return}
   if(D.k=='shape-new'&&D.box){const b=norm(D.box);if(b[2]>3&&b[3]>3){st.P={k:'shape',type:T.shape,box:b,style:T.sstyle,c1:D.c1,c2:D.c2,lw:T.size,ft:T.ftype}}draw();return}
   if(D.k=='text-new'){let b=norm(D.box);if(b[2]<30||b[3]<16)b=[D.a[0],D.a[1],Math.max(240,T.fsize*8),T.fsize*1.6+8];startTextBox(b,D.btn);return}
   if(D.k=='line'){const a=D.a,b=D.b;if(Math.hypot(b[0]-a[0],b[1]-a[1])<2){draw();return}const pad=T.size+3;edit('Line',[Math.min(a[0],b[0])-pad,Math.min(a[1],b[1])-pad,Math.max(a[0],b[0])+pad,Math.max(a[1],b[1])+pad],(x,l)=>{const t=nc(d.W,d.H),tx=t.getContext('2d');tx.strokeStyle=D.c1;tx.lineWidth=T.size;tx.lineCap='round';tx.beginPath();tx.moveTo(...a);tx.lineTo(...b);tx.stroke();maskIt(t);compositeOnto(l,t,{alpha:T.alpha})});return}
   if(D.k=='curve0'){if(Math.hypot(D.b[0]-D.a[0],D.b[1]-D.a[1])<3){st.curve=null}else st.curve.stage=1;draw();return}
   if(D.k=='curve1'){const q=st.curve;if(!q)return;if(!q.stage2){q.stage2=1;q.c2=q.c}else{commitCurve()}draw();return}
   if(D.k=='sel-new'){if(D.pts){if(D.pts.length>3)pathSel(D.pts);else draw()}else if(D.box&&D.box[2]>1&&D.box[3]>1)rectSel([D.box[0],D.box[1],D.box[0]+D.box[2],D.box[1]+D.box[3]]);else draw();return}
   draw()};
  wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
  wrap.addEventListener('dblclick',e=>{e.stopPropagation();if(T.tool=='poly'&&st.poly){st.poly.pts.pop();finishPoly()}});
  wrap.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
  wrap.addEventListener('wheel',e=>{if(!full)return;e.preventDefault();e.stopPropagation();const r=wrap.getBoundingClientRect();if(e.shiftKey){st.ox-=e.deltaY;st.fit=false;draw();return}setZoom(st.z*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  wrap.addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){e.preventDefault();e.stopPropagation()}});
  wrap.addEventListener('drop',e=>{if(!(e.dataTransfer&&e.dataTransfer.files.length))return;e.preventDefault();e.stopPropagation();[...e.dataTransfer.files].filter(f=>/^image\//.test(f.type)).forEach(importImage)});
  root.addEventListener('paste',e=>{const cd=e.clipboardData;if(e.target.tagName=='TEXTAREA'||e.target.tagName=='INPUT')return;e.preventDefault();e.stopPropagation();const f=cd&&[...cd.files||[]].find(f=>/^image\//.test(f.type));if(f)importImage(f);else if(cd&&[...cd.items||[]].some(i=>/^image\//.test(i.type))){const it2=[...cd.items].find(i=>/^image\//.test(i.type));importImage(it2.getAsFile())}else doPaste()});
  /* ---------- keyboard ---------- */
  const KEYT={b:'brush',n:'pencil',e:'eraser',g:'fill',i:'pick',t:'text',v:'select',w:'wand',l:'line',r:'rect',o:'ellipse',z:'zoom',h:'hand',q:'lasso',c:'curve',p:'poly'};
  root.addEventListener('keydown',e=>{const tg=e.target.tagName;if(tg=='TEXTAREA'||tg=='INPUT'||tg=='SELECT')return;e.stopPropagation();const k=e.key,ctl=e.ctrlKey||e.metaKey,kl=k.toLowerCase();
   if(ctl&&kl=='z'){e.preventDefault();commitPIfFloat();e.shiftKey?C.redo(d):C.undo(d);return}if(ctl&&kl=='y'){e.preventDefault();C.redo(d);return}
   if(ctl&&kl=='c'){e.preventDefault();doCopy(false);return}if(ctl&&kl=='x'){e.preventDefault();doCopy(true);return}if(ctl&&kl=='a'){e.preventDefault();allSel();setTool('select');return}
   if(ctl&&kl=='v')return; /* the paste event handles it */
   if(k=='Delete'||k=='Backspace'){e.preventDefault();if(st.P&&st.P.k=='float'||d.sel)delSel();return}
   if(k=='Escape'){if(st.poly){st.poly=null;draw();return}if(st.curve){st.curve=null;draw();return}if(st.P){cancelP();return}if(d.sel){d.sel=null;draw();return}return}
   if(k=='Enter'){if(st.poly){finishPoly();return}if(st.curve){commitCurve();return}if(st.P){commitP();return}return}
   if(k==' '){st.space=true;e.preventDefault();return}
   if(k=='['){T.size=Math.max(1,T.size-(e.shiftKey?5:1));renderOpts();return}if(k==']'){T.size=Math.min(200,T.size+(e.shiftKey?5:1));renderOpts();return}
   if(k=='+'||k=='='){setZoom(st.z*1.25);return}if(k=='-'){setZoom(st.z/1.25);return}
   if(st.P&&st.P.k=='float'&&k.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?10:1,P=st.P;if(k=='ArrowLeft')P.cx-=s;if(k=='ArrowRight')P.cx+=s;if(k=='ArrowUp')P.cy-=s;if(k=='ArrowDown')P.cy+=s;draw();return}
   if(!ctl&&kl=='x'){const a=T.fg;T.fg=T.bg2;T.bg2=a;syncColors();return}if(!ctl&&kl=='d'){T.fg='#000000';T.bg2='#ffffff';syncColors();return}
   if(!ctl&&KEYT[kl]){const t=KEYT[kl];if(t=='pencil')setTool('brush','pencil');else if(t=='rect'||t=='ellipse'){T.shape=t;setTool('shape')}else setTool(t);return}});
  root.addEventListener('keyup',e=>{if(e.key==' ')st.space=false});
  const commitPIfFloat=()=>{if(st.P)commitP()};
  /* ---------- UI pieces ---------- */
  function mkb(label,icon,fn,o){o=o||{};const b=document.createElement('button');b.className='pb'+(o.sm?' sm':'');b.innerHTML=icon+(label?'<span>'+label+'</span>':'');b.title=o.title||label;b.onclick=ev=>{ev.stopPropagation();fn(ev,b)};if(o.k)b.dataset.k=o.k;return b}
  const group=(title)=>{const g=document.createElement('div');g.className='pg';const b=document.createElement('div');b.className='pgb';g.append(b);const t=document.createElement('div');t.className='pgt';t.textContent=title;g.append(t);rib.append(g);return b};
  const menuAt=(b,items)=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,items)};
  const ck=(on,t)=>(on?'\u2713 ':'')+t;
  function syncBtns(){root.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;let on=false;if(k=='pencil')on=T.tool=='brush'&&T.brush=='pencil';else if(k=='brush')on=T.tool=='brush'&&T.brush!='pencil';else if(k.startsWith('t:'))on=T.tool==k.slice(2);b.classList.toggle('on',on)});
   const u=root.querySelector('[data-k=undo]'),r2=root.querySelector('[data-k=redo]');if(u)u.disabled=d.hi<0;if(r2)r2.disabled=d.hi>=d.hist.length-1;placeTa()}
  function syncColors(){root.querySelectorAll('.csw[data-w]').forEach(s=>{s.style.background=T[s.dataset.w]});const rc=root.querySelector('.rec');if(rc){rc.innerHTML='';T.recent.forEach(c=>{const i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=()=>setColor('fg',c,1);i.oncontextmenu=ev=>{ev.preventDefault();setColor('bg2',c,1)};rc.append(i)})}draw()}
  function pickColorDialog(which){const i=document.createElement('input');i.type='color';i.value=/^#[0-9a-f]{6}$/i.test(T[which])?T[which]:'#000000';i.style.cssText='position:fixed;left:-99px';document.body.append(i);i.oninput=()=>setColor(which,i.value,1);i.onchange=()=>{setColor(which,i.value);i.remove()};i.click()}
  const sw=(which,p)=>{const s=document.createElement('div');s.className='csw';s.dataset.w=which;s.title=(which=='fg'?'Color 1 (left mouse button)':'Color 2 (right mouse button)')+'. Click to change.';s.onclick=ev=>{ev.stopPropagation();pickColorDialog(which)};p.append(s);return s};
  const slider=(label,min,max,get,set,suffix,step)=>{const l=document.createElement('label');l.append(label+' ');const r=document.createElement('input');r.type='range';r.min=min;r.max=max;if(step)r.step=step;r.value=get();const v=document.createElement('span');v.style.minWidth='34px';v.textContent=get()+(suffix||'');r.oninput=()=>{set(+r.value);v.textContent=r.value+(suffix||'')};l.append(r,v);return l};
  const sel=(label,list,get,set)=>{const l=document.createElement('label');l.append(label+' ');const s=document.createElement('select');list.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;if(String(get())==String(v))o.selected=true;s.append(o)});s.onchange=()=>set(s.value);l.append(s);return l};
  const chk=(label,get,set)=>{const l=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.checked=!!get();c.onchange=()=>set(c.checked);l.append(c,' '+label);return l};
  const SYMS=[['off','Off'],['h','Mirror left-right'],['v','Mirror up-down'],['hv','Mirror both'],['r3','Rotate x3'],['r4','Rotate x4'],['r6','Rotate x6'],['r8','Rotate x8']];
  function renderOpts(){if(!full){syncBtns();return}optsEl.innerHTML='';const t=T.tool,o=optsEl,A=x=>o.append(x);
   if(t=='brush'||t=='eraser'||t=='clone'||t=='smudge'){if(t=='clone'||t=='smudge'){const h=document.createElement('span');h.style.color='var(--mut)';h.textContent=t=='clone'?'Alt-click to pick the source, then paint to copy it':'Drag to smear the colors';A(h)}A(slider('Size',1,200,()=>T.size,v=>T.size=v,' px'));A(slider('Opacity',5,100,()=>Math.round(T.alpha*100),v=>T.alpha=v/100,'%'));A(slider('Smoothing',0,90,()=>Math.round(T.smooth*100),v=>T.smooth=v/100,'%'));A(sel('Symmetry',SYMS,()=>T.sym,v=>T.sym=v));A(chk('Pen pressure',()=>T.press,v=>T.press=v?1:0));{let PR=[];try{PR=JSON.parse(localStorage.getItem('lucid-brush-presets')||'[]')}catch(e){}const ps=document.createElement('select');ps.title='Saved brush settings';ps.innerHTML='<option value="">Presets...</option>'+PR.map((p,i)=>'<option value="'+i+'">'+p.n.replace(/</g,'')+'</option>').join('')+'<option value="save">+ Save this brush as a preset...</option>'+(PR.length?'<option value="del">- Delete a preset...</option>':'');
   const store=()=>{try{localStorage.setItem('lucid-brush-presets',JSON.stringify(PR.slice(-20)))}catch(e){}};
   ps.onchange=async()=>{const v=ps.value;if(v=='save'){const n=await askText('Name this brush preset',T.brush+' '+T.size);if(n){PR.push({n,fg:T.fg,t:{brush:T.brush,size:T.size,alpha:T.alpha,smooth:T.smooth,sym:T.sym,press:T.press}});store();toast('Saved preset '+n)}renderOpts();return}
    if(v=='del'){const k=await askText('Delete which preset? Type its name',PR[PR.length-1].n);const ix=PR.findIndex(p=>p.n==k);if(ix>=0){PR.splice(ix,1);store()}renderOpts();return}
    const p=PR[+v];if(!p)return;Object.assign(T,p.t);setColor('fg',p.fg,1);renderOpts()};A(ps)}
   if(t=='brush')A(sel('Brush',Object.keys(BR).map(k=>[k,BR[k].n]),()=>T.brush,v=>{T.brush=v;syncBtns()}))}
   else if(t=='fill'){A(slider('Tolerance',0,255,()=>T.tol,v=>T.tol=v));A(chk('Only touching area',()=>T.contig,v=>T.contig=v?1:0));A(chk('Look at all layers',()=>T.all,v=>T.all=v?1:0));A(sel('Fill with',[['solid','Solid color'],['linear','Gradient (line)'],['radial','Gradient (round)']],()=>T.ftype,v=>T.ftype=v));A(slider('Opacity',5,100,()=>Math.round(T.alpha*100),v=>T.alpha=v/100,'%'))}
   else if(t=='wand'){A(slider('Tolerance',0,255,()=>T.tol,v=>T.tol=v));A(chk('Only touching area',()=>T.contig,v=>T.contig=v?1:0));A(chk('Look at all layers',()=>T.all,v=>T.all=v?1:0));const h=document.createElement('span');h.textContent='Shift-click adds to the selection';h.style.color='var(--mut)';A(h)}
   else if(t=='text'){A(sel('Font',[['system-ui','System'],['Arial','Arial'],['Georgia','Georgia'],['Times New Roman','Times New Roman'],['Courier New','Courier New'],['Verdana','Verdana'],['Impact','Impact'],['Comic Sans MS','Comic Sans'],['Segoe Script','Script']],()=>T.font,v=>{T.font=v;if(st.P&&st.P.k=='text'){st.P.font=v;draw()}}));A(slider('Size',8,200,()=>T.fsize,v=>{T.fsize=v;if(st.P&&st.P.k=='text'){st.P.fsize=v;draw()}},' px'));
    A(chk('Bold',()=>T.bold,v=>{T.bold=v?1:0;if(st.P&&st.P.k=='text'){st.P.bold=T.bold;draw()}}));A(chk('Italic',()=>T.italic,v=>{T.italic=v?1:0;if(st.P&&st.P.k=='text'){st.P.italic=T.italic;draw()}}));A(chk('Underline',()=>T.under,v=>{T.under=v?1:0;if(st.P&&st.P.k=='text'){st.P.under=T.under;draw()}}));A(chk('Solid background',()=>T.tbg,v=>T.tbg=v?1:0))}
   else if(t=='shape'||t=='line'||t=='curve'||t=='poly'){A(slider('Line width',1,60,()=>T.size,v=>{T.size=v;if(st.P&&st.P.k=='shape'){st.P.lw=v;draw()}},' px'));A(slider('Opacity',5,100,()=>Math.round(T.alpha*100),v=>T.alpha=v/100,'%'));
    if(t=='shape'||t=='poly'){A(sel('Style',[['outline','Outline'],['both','Outline and fill'],['fill','Filled']],()=>T.sstyle,v=>{T.sstyle=v;if(st.P&&st.P.k=='shape'){st.P.style=v;draw()}}));A(sel('Fill',[['solid','Solid'],['linear','Gradient (line)'],['radial','Gradient (round)']],()=>T.ftype,v=>{T.ftype=v;if(st.P&&st.P.k=='shape'){st.P.ft=v;draw()}}))}
    const h=document.createElement('span');h.style.color='var(--mut)';h.textContent=t=='poly'?'Click points. Double-click or Enter to finish.':t=='curve'?'Drag a line, then drag to bend it (twice for an S-curve).':t=='shape'?'Drag a shape. Handles resize it. Enter to place.':'Hold Shift for straight angles';A(h)}
   else if(t=='select'||t=='lasso'){A(chk('Painting stays inside the selection',()=>T.lockSel,v=>T.lockSel=v?1:0));const h=document.createElement('span');h.style.color='var(--mut)';h.textContent='Drag inside the selection to move it. Ctrl+drag copies. Corner handles resize, the green dot rotates.';A(h)}
   else if(t=='zoom'||t=='hand'||t=='pick'){const h=document.createElement('span');h.style.color='var(--mut)';h.textContent=t=='zoom'?'Click to zoom in, right-click to zoom out':t=='pick'?'Click a color to use it. Right-click sets Color 2. Alt-click works with any tool.':'Drag to move the canvas. Holding Space does the same.';A(h)}
   syncBtns()}
  /* ---------- layers ---------- */
  function layerOp(label,fn){commitP();C.structural(d,fn,label);renderLayers();draw()}
  function renderLayers(){if(!layPanel)return;const ll=layPanel.querySelector('.ll');ll.innerHTML='';
   for(let i=d.layers.length-1;i>=0;i--){const l=d.layers[i],r=document.createElement('div');r.className='lr'+(i==d.act?' on':'');const eye=document.createElement('span');eye.className='eye'+(l.v?'':' off');eye.textContent='\u25CF';eye.title='Show or hide';eye.onclick=ev=>{ev.stopPropagation();l.v=l.v?0:1;C.schedule(d);renderLayers();draw()};
    const th=document.createElement('canvas');th.width=42;th.height=30;const tx=th.getContext('2d');tx.drawImage(l.c,0,0,42,30);const nm=document.createElement('span');nm.className='nm';nm.textContent=l.n+(l.lock?' (locked)':'');
    r.append(eye,th,nm);r.onclick=()=>{commitP();d.act=i;renderLayers()};nm.ondblclick=async ev=>{ev.stopPropagation();const v=await askText('Layer name',l.n);if(v){l.n=v;renderLayers();C.schedule(d)}};ll.append(r)}
   const l=act(),lp2=layPanel.querySelector('.lp');lp2.innerHTML='';
   const op=document.createElement('label');op.append('Opacity ');const rg=document.createElement('input');rg.type='range';rg.min=0;rg.max=100;rg.value=Math.round(l.o*100);const ov=document.createElement('span');ov.textContent=rg.value+'%';rg.oninput=()=>{l.o=rg.value/100;ov.textContent=rg.value+'%';draw()};rg.onchange=()=>C.schedule(d);op.append(rg,ov);
   const bl=document.createElement('label');bl.append('Blend ');const bs=document.createElement('select');BLENDS.forEach(([n,v])=>{const o=document.createElement('option');o.value=v;o.textContent=n;if(l.b==v)o.selected=true;bs.append(o)});bs.onchange=()=>{l.b=bs.value;C.schedule(d);draw()};bl.append(bs);
   const lk=document.createElement('label');const lc=document.createElement('input');lc.type='checkbox';lc.checked=!!l.lock;lc.onchange=()=>{l.lock=lc.checked?1:0;renderLayers()};lk.append(lc,' Lock transparent pixels (paint only on what is already there)');lp2.append(op,bl,lk)}
  const LB=(t,fn,title)=>{const b=mkb(t,'',fn,{sm:1,title});return b};
  function buildLayers(){layPanel=document.createElement('div');layPanel.className='play';const h=document.createElement('div');h.className='lh';
   [['+ New',()=>layerOp('New layer',()=>{const l=C.mkLayer(d.W,d.H,'Layer '+(d.layers.length+1));d.layers.splice(d.act+1,0,l);d.act++}),'Add a transparent layer above this one'],
    ['Copy',()=>layerOp('Duplicate layer',()=>{const o=act(),l=C.mkLayer(d.W,d.H,o.n+' copy');l.c.getContext('2d').drawImage(o.c,0,0);l.o=o.o;l.b=o.b;d.layers.splice(d.act+1,0,l);d.act++}),'Duplicate this layer'],
    ['Merge',()=>{if(d.act==0){toast('There is no layer below to merge into');return}layerOp('Merge down',()=>{const o=act(),b=d.layers[d.act-1],x=b.c.getContext('2d');x.save();x.globalAlpha=o.o;x.globalCompositeOperation=o.b;x.drawImage(o.c,0,0);x.restore();d.layers.splice(d.act,1);d.act--})},'Merge this layer into the one below'],
    ['Up',()=>{if(d.act>=d.layers.length-1)return;layerOp('Move layer up',()=>{const l=d.layers.splice(d.act,1)[0];d.layers.splice(d.act+1,0,l);d.act++})},'Move up'],
    ['Down',()=>{if(d.act<=0)return;layerOp('Move layer down',()=>{const l=d.layers.splice(d.act,1)[0];d.layers.splice(d.act-1,0,l);d.act--})},'Move down'],
    ['Delete',()=>{if(d.layers.length<2){toast('A sketch needs at least one layer');return}layerOp('Delete layer',()=>{d.layers.splice(d.act,1);d.act=Math.max(0,d.act-1)})},'Delete this layer']].forEach(([t,f,ti])=>h.append(LB(t,f,ti)));
   const ll=document.createElement('div');ll.className='ll';const lp2=document.createElement('div');lp2.className='lp';layPanel.append(h,ll,lp2);body.append(layPanel);renderLayers()}
  /* ---------- dialogs ---------- */
  const num=(v,min,max)=>{const i=document.createElement('input');i.type='number';i.value=v;i.min=min;i.max=max;return i};
  function dlg(title,build,onOk,okText){const M=modal(title,'420px');M.body.classList.add('pdlg');const get=build(M.body);const bc=document.createElement('button');bc.textContent='Cancel';bc.onclick=()=>M.close();const bo=document.createElement('button');bo.className='on';bo.textContent=okText||'OK';bo.onclick=()=>{onOk(get());M.close()};M.foot.append(bc,bo);return M}
  function resizeDlg(){dlg('Resize canvas',b=>{b.append('Current size: '+d.W+' x '+d.H+' px');const w=num(d.W,1,8000),h=num(d.H,1,8000);const l1=document.createElement('label');l1.append('Width ',w,' px');const l2=document.createElement('label');l2.append('Height ',h,' px');b.append(l1,l2);
    const keep=document.createElement('input');keep.type='checkbox';keep.checked=true;const l3=document.createElement('label');l3.append(keep,' Keep the shape');b.append(l3);const r=d.W/d.H;w.oninput=()=>{if(keep.checked)h.value=Math.round(w.value/r)};h.oninput=()=>{if(keep.checked)w.value=Math.round(h.value*r)};
    const an=document.createElement('select');[['0,0','Top left'],['.5,0','Top'],['1,0','Top right'],['0,.5','Left'],['.5,.5','Center'],['1,.5','Right'],['0,1','Bottom left'],['.5,1','Bottom'],['1,1','Bottom right']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;if(v=='.5,.5')o.selected=true;an.append(o)});const l4=document.createElement('label');l4.append('Keep the picture at ',an);b.append(l4);
    const mode=document.createElement('select');[['crop','Crop or add empty space'],['scale','Stretch the picture to fit']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;mode.append(o)});const l5=document.createElement('label');l5.append('When the size changes ',mode);b.append(l5);return()=>({w:+w.value,h:+h.value,a:an.value.split(',').map(Number),m:mode.value})},
    v=>{if(!(v.w>=1&&v.h>=1&&v.w<=8000&&v.h<=8000))return;if(v.m=='scale')transformAll([v.w/d.W,0,0,v.h/d.H],'Stretch');else resizeCanvas(v.w,v.h,v.a)})}
  function scaleDlg(){dlg('Resize and skew the picture',b=>{const pc=num(100,1,1000),pv=num(100,1,1000),sh=num(0,-60,60),sv=num(0,-60,60);const mk=(t,i)=>{const l=document.createElement('label');l.append(t+' ',i);return l};
    b.append(mk('Horizontal size (%)',pc),mk('Vertical size (%)',pv),mk('Skew sideways (degrees)',sh),mk('Skew up-down (degrees)',sv));const lk=document.createElement('input');lk.type='checkbox';lk.checked=true;const ll=document.createElement('label');ll.append(lk,' Keep the shape');b.append(ll);pc.oninput=()=>{if(lk.checked)pv.value=pc.value};return()=>({a:+pc.value/100,b:+pv.value/100,h:+sh.value,v:+sv.value})},
    v=>{const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3]];let m=[v.a,0,0,v.b];m=mul([1,0,Math.tan(v.h*Math.PI/180),1],m);m=mul([1,Math.tan(v.v*Math.PI/180),0,1],m);transformAll(m,'Resize and skew')})}
  function angleDlg(){dlg('Rotate by any angle',b=>{const a=num(15,-360,360);const l=document.createElement('label');l.append('Degrees clockwise ',a);b.append(l);return()=>+a.value},v=>{const r=v*Math.PI/180;transformAll([Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r)],'Rotate')})}
  function skewSelDlg(){if(!(st.P&&st.P.k=='float')&&!d.sel){toast('Select an area first');return}dlg('Skew the selection',b=>{const sh=num(0,-60,60),sv=num(0,-60,60);const mk=(t,i)=>{const l=document.createElement('label');l.append(t+' ',i);return l};b.append(mk('Skew sideways (degrees)',sh),mk('Skew up-down (degrees)',sv));return()=>({h:+sh.value,v:+sv.value})},v=>{selOps(P=>{const th=Math.tan(v.h*Math.PI/180),tv=Math.tan(v.v*Math.PI/180),w=P.cv.width,h=P.cv.height,W2=Math.ceil(w+Math.abs(th)*h),H2=Math.ceil(h+Math.abs(tv)*w),c=nc(W2,H2),x=c.getContext('2d');x.setTransform(1,tv,th,1,th<0?-th*h:0,tv<0?-tv*w:0);x.drawImage(P.cv,0,0);P.cv=c;P.w=W2;P.h=H2;draw()})},'Skew')}
  function adjustFlow(key){const A=C.ADJ[key],l=act();if(!l.v){toast('That layer is hidden');return}const mask=d.sel?d.sel.mask:null;
   const apply=vals=>{const orig=l.__orig||clone(l.c);l.__orig=orig;const out=C.applyAdj(orig,key,vals,mask),q=l.c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(out,0,0);draw()};
   const finish=(commit,orig)=>{const a=commit?clone(l.c):null,ci=d.act;if(commit){const b=orig;C.push(d,()=>{const q=d.layers[ci].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(b,0,0)},()=>{const q=d.layers[ci].c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(a,0,0)},A.n)}else{const q=l.c.getContext('2d');q.clearRect(0,0,d.W,d.H);q.drawImage(orig,0,0)}l.__orig=null;draw()};
   if(!A.sl){const orig=clone(l.c);apply([]);finish(true,orig);return}
   const orig=clone(l.c);l.__orig=orig;const M=modal(A.n,'400px');M.body.classList.add('pdlg');const vals=A.sl.map(s=>s[3]);A.sl.forEach((s,i)=>{const lb=document.createElement('label');lb.append(s[0]+' ');const r=document.createElement('input');r.type='range';r.min=s[1];r.max=s[2];r.value=s[3];const v=document.createElement('span');v.textContent=s[3];r.oninput=()=>{vals[i]=+r.value;v.textContent=r.value;apply(vals)};lb.append(r,v);M.body.append(lb)});
   if(mask){const n=document.createElement('div');n.style.color='var(--mut)';n.textContent='Only the selected area changes.';M.body.append(n)}
   let closed=false;const cancel=()=>{if(closed)return;closed=true;finish(false,orig)},bc=document.createElement('button');bc.textContent='Cancel';bc.onclick=()=>{cancel();M.close()};const bo=document.createElement('button');bo.className='on';bo.textContent='Apply';bo.onclick=()=>{closed=true;finish(true,orig);M.close()};M.foot.append(bc,bo);M.back.addEventListener('DOMNodeRemoved',()=>{},false);
   const mo=new MutationObserver(()=>{if(!document.body.contains(M.back)){mo.disconnect();cancel()}});mo.observe(document.body,{childList:true});apply(vals)}
  /* ---------- menus ---------- */
  const selOps=(fn)=>{if(st.P&&st.P.k=='float')return fn(st.P);if(d.sel){const F=liftSel(false);if(F)return fn(F)}toast('Select an area first, or use the whole-picture version')};
  function rotMenu(b){const sel=d.sel||(st.P&&st.P.k=='float');const dr=(rot)=>sel?selOps(P=>{P.rot+=rot;draw()}):transformAll([Math.cos(rot),Math.sin(rot),-Math.sin(rot),Math.cos(rot)],'Rotate');
   menuAt(b,[{h:sel?'Selection':'Whole picture'},{t:'Rotate right 90\u00B0',f:()=>dr(Math.PI/2)},{t:'Rotate left 90\u00B0',f:()=>dr(-Math.PI/2)},{t:'Rotate 180\u00B0',f:()=>dr(Math.PI)},{t:'Flip left-right',f:()=>sel?selOps(P=>{P.sx=-(P.sx||1);draw()}):transformAll([-1,0,0,1],'Flip')},{t:'Flip up-down',f:()=>sel?selOps(P=>{P.sy=-(P.sy||1);draw()}):transformAll([1,0,0,-1],'Flip')},{sep:1},{t:'Rotate by any angle...',f:angleDlg},{t:'Skew the selection...',f:skewSelDlg}])}
  function fileMenu(b){menuAt(b,[{t:'Import a picture...',f:()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;f.onchange=()=>[...f.files].forEach(importImage);f.click()}},{sep:1},
   {t:'Save as PNG...',f:()=>dl('png')},{t:'Save as JPG...',f:()=>dl('jpeg')},{t:'Save as WebP...',f:()=>dl('webp')},{t:'Save the selection as PNG...',f:()=>{const F=selCanvas&&selCanvas();if(!F){toast('Select an area first');return}const c=F.canvas||F.c||F;const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=(it.name||'sketch')+' selection.png';a.click()}},{t:'Merge all visible layers into one',f:()=>{if(d.layers.length<2)return;layerOp('Merge visible',()=>{const f=C.flatten(d,true),l=C.mkLayer(d.W,d.H,'Merged');l.c.getContext('2d').drawImage(f,0,0);d.layers.splice(0,d.layers.length,l);d.act=0})}},{t:'Copy the whole picture',f:()=>{commitP();C.flatten(d).toBlob(bl=>{try{navigator.clipboard.write([new ClipboardItem({'image/png':bl})]).then(()=>toast('Picture copied'))}catch(e){toast('Could not copy',1)}})}},{sep:1},
   {h:'Canvas background'},...[['White','#ffffff'],['Paper','#fbf6e9'],['Light gray','#e9ecef'],['Dark','#1c2128'],['Transparent','none']].map(([n,c])=>({t:ck(d.bg==c,n),f:()=>{const o=d.bg;C.push(d,()=>{d.bg=o},()=>{d.bg=c},'Background');d.bg=c;C.schedule(d);draw()}})),{sep:1},
   {t:'Canvas shape',sub:[['Wide 16:9',1280,720],['Landscape 4:3',1200,900],['Square',1000,1000],['Portrait 3:4',900,1200],['Tall 9:16',720,1280],['Small icon',256,256]].map(([n,w,h])=>({t:n,f:()=>resizeCanvas(w,h,[.5,.5])}))},{t:'Fit the card to the picture',f:()=>{it.h=Math.round(it.w*d.H/d.W)+20;it.ar=d.H/d.W;try{applyGeom(it)}catch(e){}save()}},{sep:1},{t:'Clear everything',f:async()=>{if(await askYes('Clear every layer?')){commitP();C.structural(d,()=>{d.layers.forEach(l=>l.c.getContext('2d').clearRect(0,0,d.W,d.H))},'Clear');draw()}}}])}
  function dl(fmt){commitP();const c=C.flatten(d,fmt=='png'||fmt=='webp'&&d.bg=='none');if(fmt=='jpeg'){const f=nc(d.W,d.H),x=f.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.W,d.H);x.drawImage(c,0,0);var out=f}else out=c;const a=document.createElement('a');a.href=out.toDataURL('image/'+fmt,.92);a.download=(it.name||'sketch')+'.'+(fmt=='jpeg'?'jpg':fmt);a.click()}
  const shapeBtn=(p)=>{const b=mkb('Shapes',ICO.shapes,()=>{});b.onclick=ev=>{ev.stopPropagation();const r=b.getBoundingClientRect();const items=[{t:ck(T.tool=='line','Line'),f:()=>setTool('line')},{t:ck(T.tool=='curve','Curve'),f:()=>setTool('curve')},{t:ck(T.tool=='poly','Polygon (click points)'),f:()=>setTool('poly')},{sep:1},...Object.keys(SH).map(k=>({t:ck(T.tool=='shape'&&T.shape==k,SH[k][0]),f:()=>{T.shape=k;setTool('shape')}}))];showMenu(r.left,r.bottom+2,items)};b.dataset.k='shapes';return b};
  /* ---------- ribbon ---------- */
  if(full){
   let g=group('Clipboard');g.append(mkb('Paste',ICO.paste,()=>doPaste()),mkb('Cut',ICO.cut,()=>doCopy(true),{sm:1}),mkb('Copy',ICO.copy,()=>doCopy(false),{sm:1}));
   g=group('Image');g.append(mkb('Select',ICO.sel,(ev,b)=>menuAt(b,[{t:'Rectangle',f:()=>setTool('select')},{t:'Free-form',f:()=>setTool('lasso')},{t:'Magic wand (same color)',f:()=>setTool('wand')},{sep:1},{t:'Select all',f:()=>{allSel();setTool('select')}},{t:'Invert selection',f:invSel},{t:'Select nothing',f:()=>{commitP();d.sel=null;draw()}}]),{k:'t:select'}),mkb('Crop',ICO.crop,cropSel,{sm:1}),mkb('Resize',ICO.resize,(ev,b)=>menuAt(b,[{t:'Resize or change the canvas size...',f:resizeDlg},{t:'Resize and skew the picture...',f:scaleDlg}]),{sm:1}),mkb('Rotate',ICO.rot,(ev,b)=>rotMenu(b),{sm:1}));
   g=group('Tools');[['pencil','Pencil',ICO.pencil,()=>setTool('brush','pencil')],['t:fill','Fill with color (G)',ICO.fill,()=>setTool('fill')],['t:text','Text (T)',ICO.text,()=>setTool('text')],['t:eraser','Eraser (E)',ICO.eraser,()=>setTool('eraser')],['t:pick','Color picker (I)',ICO.pick,()=>setTool('pick')],['t:zoom','Magnifier (Z)',ICO.zoom,()=>setTool('zoom')],['t:hand','Move the canvas (H)',ICO.hand,()=>setTool('hand')]].forEach(([k,t,i,f])=>{g.append(mkb('',i,f,{k,title:t,sm:1}))});
   g=group('Brushes');g.append(mkb('Brushes',ICO.brush,(ev,b)=>menuAt(b,Object.keys(BR).map(k=>({t:ck(T.tool=='brush'&&T.brush==k,BR[k].n),f:()=>setTool('brush',k)})).concat([{sep:1},{t:ck(T.tool=='clone','Clone stamp (Alt-click the source)'),f:()=>setTool('clone')},{t:ck(T.tool=='smudge','Smudge'),f:()=>setTool('smudge')}])),{k:'brush'}));
   g=group('Shapes');g.append(shapeBtn());
   g=group('Colors');const cb=document.createElement('div');cb.className='cbig';const s1=sw('fg',cb),s2=sw('bg2',cb);const sp=mkb('',ICO.swap,()=>{const a=T.fg;T.fg=T.bg2;T.bg2=a;syncColors()},{sm:1,title:'Swap colors (X)'});cb.append(sp);g.append(cb);const pal=document.createElement('div');pal.className='pal';PAL.forEach(c=>{const i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=()=>setColor('fg',c);i.oncontextmenu=ev=>{ev.preventDefault();setColor('bg2',c)};pal.append(i)});g.append(pal);const rec=document.createElement('div');rec.className='rec';rec.title='Recent colors';g.append(rec);
   g=group('Picture');g.append(mkb('Adjust',ICO.adj,(ev,b)=>menuAt(b,Object.keys(C.ADJ).map(k=>({t:C.ADJ[k].n+(C.ADJ[k].sl?'...':''),f:()=>adjustFlow(k)}))),{title:'Change the colors of this layer (or the selection)'}),mkb('Grid',ICO.grid,(ev,b)=>menuAt(b,[{t:ck(!d.grid,'No grid'),f:()=>{d.grid=0;C.schedule(d);draw()}},...[16,32,64,128].map(n=>({t:ck(d.grid==n,'Grid every '+n+' px'),f:()=>{d.grid=n;C.schedule(d);draw()}}))]),{sm:1}),mkb('Layers',ICO.layers,()=>{if(layPanel){layPanel.remove();layPanel=null}else buildLayers();draw()},{sm:1,k:'layersbtn'}),mkb('File',ICO.file,(ev,b)=>fileMenu(b),{sm:1}));
   g=group('History');g.append(mkb('Undo',ICO.undo,()=>{commitPIfFloat();C.undo(d)},{k:'undo',sm:1,title:'Undo (Ctrl+Z)'}),mkb('Redo',ICO.redo,()=>C.redo(d),{k:'redo',sm:1,title:'Redo (Ctrl+Y)'}));
   /* status bar */
   statEls.pos=document.createElement('span');statEls.size=document.createElement('span');statEls.size.style.flex='1';const zl=document.createElement('span');zl.textContent='Zoom';statEls.zt=document.createElement('span');statEls.zoom=document.createElement('input');statEls.zoom.type='range';statEls.zoom.min=0;statEls.zoom.max=Math.log2(32/.05)+.01;statEls.zoom.step=.01;statEls.zoom.oninput=()=>setZoom(.05*Math.pow(2,+statEls.zoom.value));
   const fz=mkb('Fit',IC('<rect x="5" y="5" width="14" height="14"/>'),()=>{st.fit=true;draw()},{sm:1,title:'Fit the picture in the window'}),z1=mkb('100%','',()=>setZoom(1),{sm:1});stat.append(statEls.pos,statEls.size,zl,statEls.zoom,statEls.zt,fz,z1);
   buildLayers()}
  else{
   const add=(k,t,i,f)=>{const b=mkb('',i,f,{k,title:t,sm:1});rib.append(b);return b};
   add('brush','Brush',ICO.brush,()=>setTool('brush','round'));add('t:eraser','Eraser',ICO.eraser,()=>setTool('eraser'));add('t:fill','Fill with color',ICO.fill,()=>setTool('fill'));add('t:pick','Color picker',ICO.pick,()=>setTool('pick'));add('t:text','Text',ICO.text,()=>setTool('text'));add('t:select','Select an area, then move, copy or resize it',ICO.sel,()=>setTool('select'));
   const sb=mkb('',ICO.shapes,()=>{},{title:'Lines and shapes',sm:1});sb.onclick=ev=>{ev.stopPropagation();const r=sb.getBoundingClientRect();showMenu(r.left,r.bottom+2,[{t:'Line',f:()=>setTool('line')},{t:'Curve',f:()=>setTool('curve')},{t:'Polygon',f:()=>setTool('poly')},{sep:1},...['rect','round','ellipse','tri','diamond','arR','star5','heart','call'].map(k=>({t:SH[k][0],f:()=>{T.shape=k;setTool('shape')}}))])};rib.append(sb);
   const mkc=w=>{const s=document.createElement('div');s.className='csw';s.dataset.w=w;s.title=w=='fg'?'Color 1 (left mouse button)':'Color 2 (right mouse button)';s.onclick=ev=>{ev.stopPropagation();pickColorDialog(w)};rib.append(s)};mkc('fg');mkc('bg2');
   const r=document.createElement('input');r.type='range';r.min=1;r.max=80;r.value=T.size;r.title='Size';r.oninput=()=>T.size=+r.value;r.onpointerdown=ev=>ev.stopPropagation();rib.append(r);
   add('undo','Undo (Ctrl+Z)',ICO.undo,()=>{commitPIfFloat();C.undo(d)});add('redo','Redo (Ctrl+Y)',ICO.redo,()=>C.redo(d));
   const more=mkb('',ICO.more,(ev,b)=>fileMenu(b),{sm:1,title:'More: background, canvas shape, save, import'});rib.append(more);add('big','Open the big editor with layers, all tools and zoom',ICO.big,()=>openFull(it))}
  /* ---------- lifecycle ---------- */
  const onDoc=()=>{renderLayers();draw()};d.listeners.add(onDoc);
  const ro=new ResizeObserver(()=>draw());ro.observe(wrap);
  if(!d.ready)d.listeners.add(onDoc);
  syncColors();renderOpts();setTimeout(draw,0);
  const api={root,draw,st,d,T,busy:()=>!!(st.stroke||st.P||st.poly||st.curve),setTool,commitP,doFill,pick,rectSel,allSel,invSel,doCopy,doPaste,delSel,cropSel,resizeCanvas,transformAll,liftSel,floatFromCanvas,layerOp,adjustFlow,importImage,startTextBox,finishPoly,fitView:()=>{st.fit=true;draw()},setZoom,
   flush:()=>{commitP();C.persist(d,true)},destroy:()=>{try{commitP()}catch(e){}d.listeners.delete(onDoc);ro.disconnect();C.persist(d,true);if(layPanel)layPanel.remove()},get layers(){return d.layers}};
  return api;
 }
 window.__paintMount=mount;
})();
