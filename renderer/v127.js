/* Lucid Studio v1.27.0: right-click a piece in the 2D plan, and the Colors button takes the color of the selection */
(function(){
 const flat=()=>{const p=B();return p.lv?(p.lvSyncOk?p.lv:p.lv):[p]};
 const allFurn=()=>{try{lvSync()}catch(e){}const p=B();return(p.lv||[p]).flatMap(l=>l.furn||[])};
 const _sp=window.showPlan;
 window.showPlan=function(){
  const r=_sp.apply(this,arguments),c=document.getElementById('c2');if(!c)return r;
  let down=null;
  c.addEventListener('pointerdown',e=>{if(e.button==2)down={x:e.clientX,y:e.clientY}},true);
  c.addEventListener('contextmenu',e=>{
   e.preventDefault();const d=down;down=null;if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return;
   const w=wx(c,e),F=B().furn||[],items=[];let hit=-1;
   for(let i=F.length-1;i>=0;i--)if(inFurn(F[i],w)){hit=i;break}
   if(hit>=0){const f=F[hit];
    items.push({h:f.k||'Piece'},{t:'Hide from the 2D plan (stays in 3D)',f:()=>{snap();f.h2=1;selS=null;selX=[];save();draw();try{inspector()}catch(x){}}},
     {t:f.h3?'Show in 3D':'Hide from 3D (stays in the plan)',f:()=>{if(f.h3)delete f.h3;else f.h3=1;save();if(window.stat)stat(f.h3?'Hidden from 3D':'Showing in 3D again')}})}
   const hid=allFurn().filter(f=>f.h2);
   if(hid.length)items.push({sep:1},{t:'Show the '+hid.length+' piece'+(hid.length>1?'s':'')+' hidden from this plan',f:()=>{snap();hid.forEach(f=>delete f.h2);save();draw()}});
   if(items.length)showMenu(e.clientX,e.clientY,items)});
  return r};
 /* the Colors button: icon and text take the color of the selected piece */
 let q=0;const tint=()=>{q=0;const b=[...document.querySelectorAll('#tools .rbn')].find(x=>{const l=x.querySelector('.lb');return l&&l.textContent=='Colors'});if(!b)return;
  let col='';try{const o=selS&&selS.k=='f'?(B().furn||[])[selS.i]:selS&&selS.k=='p'?(B().polys||[])[selS.i]:null;col=o?(o.col||o.c||''):''}catch(e){}
  b.style.color=col||''};
 const later=()=>{if(!q)q=requestAnimationFrame(tint)};
 addEventListener('pointerup',later,true);addEventListener('keyup',later,true);
 const _sv=window.save;window.save=function(){const r=_sv.apply(this,arguments);later();return r};
 const _t=window.tools;window.tools=function(){const r=_t.apply(this,arguments);later();return r};

 /* one row toolbar for the 3D build and the 2D plan: when it does not fit, drop the labels and tighten up */
 const css=document.createElement('style');css.textContent=`body[data-bt=build] #tools,body[data-bt=plan] #tools{flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none}
 body[data-bt=build] #tools::-webkit-scrollbar,body[data-bt=plan] #tools::-webkit-scrollbar{display:none}
 body[data-bt=build] #tools>*,body[data-bt=plan] #tools>*{flex:none}
 #tools.cmp{gap:1px!important;padding-left:6px!important;padding-right:6px!important}#tools.cmp .rbn,#tools.cmp .rbn.sm{min-width:32px!important;width:32px;height:38px!important;padding:4px!important}#tools.cmp .rbn .lb{display:none!important}#tools.cmp .rbn .li{width:20px;height:20px}
 #tools.cmp .rsep{margin:0 2px!important}#tools.cmp .pill input{width:34px}#tools.cmp .pill{padding:0 8px 0 6px!important;gap:4px!important}#tools.cmp .p2inc,#tools.cmp .b3inc{gap:4px}`;
 document.head.append(css);
 let fq=0;const fit=()=>{fq=0;const t=document.getElementById('tools');if(!t)return;const bt=document.body.dataset.bt;if(bt!='build'&&bt!='plan'){t.classList.remove('cmp');return}
  t.classList.remove('cmp');if(t.scrollWidth>t.clientWidth+1)t.classList.add('cmp')};
 const fitLater=()=>{if(!fq)fq=requestAnimationFrame(fit)};
 const bind=()=>{const t=document.getElementById('tools');if(!t||t.__fit)return;t.__fit=1;new ResizeObserver(fitLater).observe(t);new MutationObserver(fitLater).observe(t,{childList:true})};
 bind();addEventListener('resize',fitLater);fitLater();
})();