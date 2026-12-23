/* Lucid Studio v1.23.0 - Floors panel for the 2D planner (works like a layers panel).
   Every visible floor is drawn, bottom floor first, each with its own transparency, so a see-through upper floor
   shows the one below it. Floors can be hidden, renamed, faded, re-ordered, copied and deleted here. */
(function(){
 const $=s=>document.querySelector(s);
 const ico={eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyex:'<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6a9.6 9.6 0 0 1 1.4-.1c6.4 0 10 6.1 10 6.1a17 17 0 0 1-3.2 3.7M6.6 7.7A16.6 16.6 0 0 0 2 12s3.6 6.5 10 6.5a9.7 9.7 0 0 0 4-.9"/></svg>',
  up:'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',dn:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  dup:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  del:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',pen:'<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
 const st=document.createElement('style');st.textContent=`
 #flp{position:fixed;z-index:50;width:300px;max-height:70vh;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.28)}
 #flp .fh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line,#ddd);font-weight:700}#flp .fh span{flex:1}
 #flp button{border:0;background:rgba(127,127,127,.16);border-radius:7px;padding:0;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:inherit;flex:none}
 #flp button:hover{background:rgba(127,127,127,.3)}#flp button:disabled{opacity:.3;cursor:default}
 #flp svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 #flp .fl{overflow:auto;padding:6px}#flp .fr{border:1px solid transparent;border-radius:10px;padding:7px 8px;margin-bottom:4px;cursor:pointer}
 #flp .fr:hover{background:rgba(127,127,127,.1)}#flp .fr.cur{border-color:var(--acc,#2a6fdb);background:rgba(42,111,219,.1)}#flp .fr.off .nm{opacity:.45;text-decoration:line-through}
 #flp .r1{display:flex;align-items:center;gap:6px}#flp .nm{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #flp .nm input{width:100%;font:inherit;padding:2px 4px;box-sizing:border-box}
 #flp .r2{display:flex;align-items:center;gap:6px;margin-top:6px;padding-left:34px}#flp .r2 input[type=range]{flex:1;padding:0;min-width:0}#flp .r2 b{width:38px;text-align:right;font-size:12px;font-weight:600}
 #flp .ft{padding:8px 12px;border-top:1px solid var(--line,#ddd);font-size:11px;opacity:.7}`;
 document.head.append(st);
 const P=()=>B(),p0=P;
 const lv=()=>{lvInit();lvSync();return P().lv};
 const refresh=(sv)=>{draw();if(sv)save();render()};
 function setCur(i){const p=P();lvSync();const l=p.lv[i];if(!l||l.hide)return;p.cl=i;hist=[];lvInit();save();draw();render();try{tools()}catch(e){}}
 function move(i,d){const p=P();lvSync();const j=i+d;if(j<0||j>=p.lv.length)return;const cur=p.lv[p.cl];[p.lv[i],p.lv[j]]=[p.lv[j],p.lv[i]];p.cl=p.lv.indexOf(cur);hist=[];lvInit();refresh(1)}
 async function del(i){const p=P();lvSync();if(p.lv.length<2)return;const l=p.lv[i];if(!(await askYes('Delete "'+(l.n||'this floor')+'" and everything drawn on it?')))return;
  p.lv.splice(i,1);if(i<p.cl)p.cl--;p.cl=Math.min(p.cl,p.lv.length-1);hist=[];lvInit();save();draw();render();try{tools()}catch(e){}}
 function dup(i){const p=P();lvSync();const c=JSON.parse(JSON.stringify(p.lv[i]));c.n=(c.n||'Floor')+' copy';
  ['walls','furn','polys','labels'].forEach(k=>(c[k]||[]).forEach(o=>{o.id='e'+Math.random().toString(36).slice(2,9)}));
  p.lv.splice(i+1,0,c);p.cl=i+1;hist=[];lvInit();save();draw();render();try{tools()}catch(e){}}
 function rename(i,nm){const p=P(),l=p.lv[i];const inp=document.createElement('input');inp.value=l.n||'Floor '+(i+1);nm.textContent='';nm.append(inp);inp.focus();inp.select();
  const done=ok=>{if(done.d)return;done.d=1;const v=inp.value.trim();if(ok&&v){l.n=v;save()}render()};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')done(1);else if(e.key=='Escape')done(0)};inp.onblur=()=>done(1);inp.onclick=e=>e.stopPropagation();inp.ondblclick=e=>e.stopPropagation()}
 function render(){const pn=$('#flp');if(!pn)return;if(!P()||P().type!='plan'){pn.remove();return}
  const L=lv(),list=pn.querySelector('.fl');list.innerHTML='';
  for(let i=L.length-1;i>=0;i--){const l=L[i],cur=i==P().cl,row=document.createElement('div');row.className='fr'+(cur?' cur':'')+(l.hide?' off':'');
   const r1=document.createElement('div');r1.className='r1';
   const eye=document.createElement('button');eye.innerHTML=l.hide?ico.eyex:ico.eye;eye.title=l.hide?'Show this floor':'Hide this floor';eye.disabled=!l.hide&&L.filter(q=>!q.hide).length<2;eye.onclick=e=>{e.stopPropagation();if(l.hide){delete l.hide;refresh(1);return}
    /* a hidden floor can't be the one you are drawing on: hand the selection to the nearest visible floor */
    if(cur){let best=-1;L.forEach((q,k)=>{if(k!=i&&!q.hide&&(best<0||Math.abs(k-i)<Math.abs(best-i)))best=k});if(best<0)return;lvSync();p0().cl=best;hist=[];lvInit();try{tools()}catch(x){}}
    l.hide=true;refresh(1)};
   const nm=document.createElement('div');nm.className='nm';nm.textContent=l.n||'Floor '+(i+1);nm.title='Double-click to rename';nm.ondblclick=e=>{e.stopPropagation();rename(i,nm)};
   const pen=document.createElement('button');pen.innerHTML=ico.pen;pen.title='Rename';pen.onclick=e=>{e.stopPropagation();rename(i,nm)};
   const bu=document.createElement('button');bu.innerHTML=ico.up;bu.title='Move up (higher floor)';bu.disabled=i==L.length-1;bu.onclick=e=>{e.stopPropagation();move(i,1)};
   const bd=document.createElement('button');bd.innerHTML=ico.dn;bd.title='Move down (lower floor)';bd.disabled=i==0;bd.onclick=e=>{e.stopPropagation();move(i,-1)};
   r1.append(eye,nm,pen,bu,bd);row.append(r1);
   const r2=document.createElement('div');r2.className='r2';
   const rg=document.createElement('input');rg.type='range';rg.min=5;rg.max=100;rg.value=Math.round((l.op==null?1:l.op)*100);rg.title='Transparency of this floor';
   const pc=document.createElement('b');pc.textContent=rg.value+'%';rg.oninput=()=>{l.op=rg.value/100;pc.textContent=rg.value+'%';draw()};rg.onchange=()=>save();rg.onclick=e=>e.stopPropagation();rg.onpointerdown=e=>e.stopPropagation();
   const cp=document.createElement('button');cp.innerHTML=ico.dup;cp.title='Duplicate this floor';cp.onclick=e=>{e.stopPropagation();dup(i)};
   const dl=document.createElement('button');dl.innerHTML=ico.del;dl.title='Delete this floor';dl.disabled=L.length<2;dl.onclick=e=>{e.stopPropagation();del(i)};
   r2.append(rg,pc,cp,dl);row.append(r2);row.onclick=()=>{if(!cur&&!l.hide)setCur(i)};if(l.hide)row.title='Hidden floors can not be selected. Show it first.';list.append(row)}}
 function open(){let pn=$('#flp');if(pn){pn.remove();return}
  if(!P()||P().type!='plan')return;
  pn=document.createElement('div');pn.id='flp';
  pn.innerHTML='<div class="fh"><span>Floors</span><button class="add" title="Add a floor on top">'+ico.plus+'</button><button class="cl" title="Close">'+ico.x+'</button></div><div class="fl"></div><div class="ft">Top of the list is the highest floor. Click a floor to draw on it. Lower the transparency of a floor to see the one beneath it.</div>';
  pn.querySelector('.add').onclick=()=>{addLevel();render()};pn.querySelector('.cl').onclick=()=>pn.remove();
  document.body.append(pn);const m=$('#main')||document.body,r=m.getBoundingClientRect();pn.style.top=(r.top+10)+'px';pn.style.left=Math.max(8,r.right-310)+'px';render()}
 window.floorsBtn=function(){const t=$('#tools');if(!t)return;const b=document.createElement('button');b.textContent='Floors';b.title='Show, hide, rename and fade floors';b.onclick=open;if($('#flp'))b.classList.add('on');t.append(b)};
 window.curHidden=()=>{const p=B();return !!(p&&p.lv&&p.lv[p.cl||0]&&p.lv[p.cl||0].hide)};
 /* draw every visible floor, lowest first */
 window.floorsDraw=function(g,T,one){const p=B();
  if(!p.lv||p.lv.length<2){window.__fop=null;if(curHidden())return;g.globalAlpha=curOp();drawPolys(g,T);drawFurn(g,T);p.walls.forEach(w=>one(w));g.globalAlpha=1;return}
  lvSync();const keep={w:p.walls,f:p.furn,l:p.labels,p:p.polys};
  try{p.lv.forEach((l,i)=>{if(l.hide)return;const cur=i==p.cl;
   window.__fop=l.op==null?1:l.op;
   if(!cur){p.walls=l.walls||[];p.furn=l.furn||[];p.labels=l.labels||[];p.polys=l.polys||[];window.__noSel=true;window.__noDim=true}
   g.globalAlpha=window.__fop;drawPolys(g,T);drawFurn(g,T);(p.walls||[]).forEach(w=>one(w));g.globalAlpha=1;
   if(!cur){g.globalAlpha=window.__fop;g.fillStyle=TC().acc;(p.labels||[]).forEach(q=>{const pt=T([q.x,q.y]),fs=q.s||14;g.font='600 '+fs+'px Inter,Segoe UI,system-ui,sans-serif';g.textAlign='center';g.fillText(q.t,pt[0],pt[1])});g.globalAlpha=1;
    p.walls=keep.w;p.furn=keep.f;p.labels=keep.l;p.polys=keep.p;window.__noSel=false;window.__noDim=false}
   window.__fop=null})}
  finally{p.walls=keep.w;p.furn=keep.f;p.labels=keep.l;p.polys=keep.p;window.__noSel=false;window.__noDim=false;window.__fop=null;g.globalAlpha=1}};
 /* blueprint pictures of every visible floor, each with its floor's transparency */
 window.floorsUnder=function(g){const p=B();if(!p.lv||p.lv.length<2){window.__fop=null;if(!curHidden())underDraw(g);return}
  p.lv.forEach((l,i)=>{if(l.hide)return;window.__fop=l.op==null?1:l.op;underDraw(g,l.under);window.__fop=null})};
 const _show=window.show;window.show=function(){const r=_show.apply(this,arguments);try{if(!B()||B().type!='plan'){const pn=$('#flp');if(pn)pn.remove()}else render()}catch(e){}return r};
 try{if(typeof B=='function'&&B()&&B().type=='plan'&&typeof tools=='function')tools()}catch(e){}
})();
