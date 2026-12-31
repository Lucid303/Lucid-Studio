/* v1.41.0: real Row (cards side by side, with wrapping) and a fuller Timeline (dates, scale by date, above/below layout, quick add) */
(function(){
 const css=document.createElement('style');css.textContent=`
 .it.col.tl,.it.col.rw{overflow:visible}
 .lzx{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:0}
 .lzx .ln{position:absolute;height:4px;border-radius:2px;background:var(--acc,#2a6fdb);opacity:.85}
 .lzx .ar{position:absolute;width:0;height:0;border-left:12px solid var(--acc,#2a6fdb);border-top:8px solid transparent;border-bottom:8px solid transparent;opacity:.85}
 .lzx .dt{position:absolute;width:16px;height:16px;border-radius:50%;background:var(--acc,#2a6fdb);box-shadow:0 0 0 4px var(--card,#fff)}
 .lzx .st{position:absolute;width:2px;background:var(--acc,#2a6fdb);opacity:.45}
 .lzx .lb{position:absolute;transform:translateX(-50%);white-space:nowrap;font:600 12px system-ui,sans-serif;color:var(--ink);background:var(--card,#fff);border:1px solid var(--line);border-radius:999px;padding:1px 9px;pointer-events:auto;cursor:text;max-width:180px;overflow:hidden;text-overflow:ellipsis}
 .lzx .lb.no{color:var(--mut);font-weight:500;border-style:dashed}
 .lzx .lb:hover{border-color:var(--acc)}
 .lzx .em{position:absolute;left:0;right:0;text-align:center;color:var(--mut);font-size:12px}
 .lzx .ad{position:absolute;right:12px;top:10px;pointer-events:auto;padding:3px 10px;font-size:12px;border-radius:8px;border:1px solid var(--line);background:var(--card,#fff);color:var(--ink);cursor:pointer}
 .lzx .ad:hover{border-color:var(--acc);color:var(--acc)}
 .lzx .rb{position:absolute;left:0;right:0;top:0;height:3px;background:var(--acc,#2a6fdb);opacity:.35;border-radius:3px}`;
 document.head.append(css);
 const kidsOf=col=>B().items.filter(i=>i.col==col.id);
 const NM=k=>String(k.text||k.title||k.name||'').toLowerCase();
 function parseKey(s){if(s==null)return null;s=String(s).trim();if(!s)return null;
  let m=s.match(/(-?\d{1,5})-(\d{1,2})-(\d{1,2})/);if(m)return +m[1]+(+m[2]-1)/12+(+m[3]-1)/365;
  m=s.match(/(\d{1,2})\/(\d{1,2})\/(-?\d{1,5})/);if(m)return +m[3]+(+m[1]-1)/12+(+m[2]-1)/365;
  m=s.match(/-?\d+(?:[.,]\d+)?/);if(!m)return null;let v=parseFloat(m[0].replace(',','.'));if(/\b(bc|bce)\b/i.test(s)&&v>0)v=-v;return v}
 const imgH=(k,w)=>{if(k.t=='img'||k.t=='draw'){k.ar=k.ar||((k.h-20)/(k.w||1));return Math.round(w*k.ar)+20}return Math.max(70,k.h)};
 /* ---------- Row ---------- */
 function rowLayout(col){const K=kidsOf(col),cw=col.cw||220,gap=col.gap==null?16:col.gap,PAD=14,TOP=62;
  const avgH=K.length?K.reduce((a,k)=>a+k.h,0)/K.length:120;
  const lineOf=k=>col.wrap?Math.max(0,Math.floor((k.y+k.h/2-(col.y+TOP))/(avgH+gap))):0;
  K.sort((a,b)=>lineOf(a)-lineOf(b)||(a.x+a.w/2)-(b.x+b.w/2)||a.y-b.y);
  const per=col.wrap?Math.max(1,Math.floor((Math.max(col.w,cw+PAD*2)-PAD*2+gap)/(cw+gap))):1e9;
  const lines=[];K.forEach((k,i)=>{const li=Math.floor(i/per);(lines[li]=lines[li]||[]).push(k)});
  K.forEach(k=>{k.w=cw;k.h=imgH(k,cw)});
  if(col.eq)lines.forEach(L=>{const m=Math.max(...L.map(k=>k.h));L.forEach(k=>k.h=m)});
  let y=col.y+TOP,maxRight=0;
  lines.forEach(L=>{const lh=Math.max(...L.map(k=>k.h));L.forEach((k,i)=>{k.x=col.x+PAD+i*(cw+gap);k.y=col.mid?y+(lh-k.h)/2:y;maxRight=Math.max(maxRight,k.x+k.w-col.x);applyGeom(k)});y+=lh+gap});
  if(!col.wrap)col.w=Math.max(420,maxRight+PAD);col.h=Math.max(150,(lines.length?y-col.y:TOP+90)+PAD-gap+10);applyGeom(col);overlay(col)}
 /* ---------- Timeline ---------- */
 function tlLayout(col){const K=kidsOf(col),cw=col.cw||200,GAP=26,PAD=22,alt=!!col.alt,mode=col.mode||'manual',HEAD=56;
  const key=k=>parseKey(k.tlab);
  if(mode=='manual')K.sort((a,c)=>(a.x+a.w/2)-(c.x+c.w/2)||a.y-c.y);
  else K.sort((a,c)=>{const p=key(a),q=key(c);return(p==null?1e12:p)-(q==null?1e12:q)||(a.x-c.x)});
  K.forEach(k=>{k.w=cw;k.h=imgH(k,cw)});
  const n=K.length,step=alt?(cw+GAP)/2+8:cw+GAP,cx=[];
  if(mode=='scale'&&n>1){const ks=K.map(key),vals=ks.filter(v=>v!=null);const mn=Math.min(...vals),mx=Math.max(...vals),span=Math.max(step*(n-1)*1.5,700);
   K.forEach((k,i)=>{const v=ks[i]==null?mx:ks[i];cx[i]=PAD+cw/2+(mx>mn?(v-mn)/(mx-mn):i/(n-1))*span});
   for(let i=1;i<n;i++){cx[i]=Math.max(cx[i],cx[i-1]+(alt?36:step));if(alt&&i>=2)cx[i]=Math.max(cx[i],cx[i-2]+cw+GAP)}}
  else K.forEach((k,i)=>cx[i]=PAD+cw/2+i*step);
  const top=alt?K.filter((k,i)=>i%2==0):[],bot=alt?K.filter((k,i)=>i%2==1):K;
  const hT=top.length?Math.max(...top.map(k=>k.h)):0,hB=bot.length?Math.max(...bot.map(k=>k.h)):0;
  const lyr=alt?HEAD+(hT?hT+52:30):HEAD+44;col.ly=lyr;
  K.forEach((k,i)=>{k.x=Math.round(col.x+cx[i]-cw/2);const above=alt&&i%2==0;k.y=above?col.y+lyr-44-k.h:col.y+lyr+(alt?44:40);applyGeom(k)});
  col.w=Math.max(560,(n?cx[n-1]+cw/2:PAD)+PAD+46);col.h=Math.max(200,lyr+(hB?(alt?44:40)+hB:50)+26);applyGeom(col);overlay(col)}
 /* ---------- shared overlay ---------- */
 function overlay(col,el){el=el||document.querySelector('.it[data-id="'+col.id+'"]');if(!el)return;
  let o=el.querySelector(':scope>.lzx');if(!o){o=document.createElement('div');o.className='lzx';el.prepend(o)}
  const K=kidsOf(col);let h='';
  if(col.tl){const ly=col.ly||100;h+='<div class="ln" style="left:12px;width:'+(col.w-44)+'px;top:'+(ly-2)+'px"></div><div class="ar" style="left:'+(col.w-32)+'px;top:'+(ly-6)+'px"></div>';
   K.sort((a,b)=>a.x-b.x).forEach((k,i)=>{const cx=k.x-col.x+k.w/2,above=k.y+k.h/2<col.y+ly,lab=k.tlab,col2=(k.c&&k.t!='img')?k.c:'';
    const sy=above?(k.y+k.h-col.y):(ly+8),ey=above?(ly-8):(k.y-col.y);
    h+='<div class="st" style="left:'+(cx-1)+'px;top:'+Math.min(sy,ey)+'px;height:'+Math.max(0,Math.abs(ey-sy))+'px"></div>';
    h+='<div class="dt" style="left:'+(cx-8)+'px;top:'+(ly-8)+'px'+'"></div>';
    const lt=(col.alt?(above?ly+14:ly-36):ly-38);
    h+='<div class="lb'+(lab?'':' no')+'" data-k="'+k.id+'" title="Click to set the date or label" style="left:'+cx+'px;top:'+lt+'px">'+(lab?esc(lab):'+ date')+'</div>'});
   if(!K.length)h+='<div class="em" style="top:'+(ly+30)+'px">Use + Event, or drag cards onto this timeline</div>';
   h+='<button class="ad" data-a="ev">+ Event</button>'}
  else{h+='<button class="ad" data-a="card">+ Card</button>';if(!K.length)h+='<div class="em" style="top:90px">Drag cards in, or use + Card</div>'}
  o.innerHTML=h;
  o.querySelectorAll('.lb').forEach(b=>{b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();const k=B().items.find(x=>x.id==b.dataset.k);if(k)editLab(k,col)}});
  o.querySelectorAll('.ad').forEach(b=>{b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();addTo(col)}})}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 async function editLab(k,col){const v=await askText('Date or label for this event (for example 1203, Year 5, 2024-03-15)',k.tlab||'');if(v==null)return;k.tlab=String(v).trim();if(!k.tlab)delete k.tlab;relayout(col);save()}
 async function addTo(col){let lab='';if(col.tl){lab=await askText('Date or label for the new event (you can leave it empty)','');if(lab==null)return}
  const n=newItem('note',{text:col.tl?'New event':'New card',x:col.x+col.w-120,y:col.y+col.h-80,w:col.cw||200,h:100});if(!n)return;n.col=col.id;if(col.tl&&lab)n.tlab=String(lab).trim();relayout(col);save();try{drawLines()}catch(e){}}
 /* ---------- wiring ---------- */
 const _rl=window.relayout;window.relayout=function(col){if(col&&col.tl)return tlLayout(col);if(col&&col.row)return rowLayout(col);return _rl.apply(this,arguments)};
 const _mk=window.mk;window.mk=function(it){const d=_mk.apply(this,arguments);if(it.t=='col'&&(it.tl||it.row)){d.classList.add(it.tl?'tl':'rw');overlay(it,d)}return d};
 const _ra=window.relayoutAll;if(typeof _ra=='function')window.relayoutAll=function(){const r=_ra.apply(this,arguments);try{B().items.filter(i=>i.tl||i.row).forEach(c=>relayout(c))}catch(e){}return r};
 function adopt(col,o,cards){const olds=new Set();cards.sort((a,c)=>a.x-c.x||a.y-c.y).forEach(k=>{if(k.col){const oc=B().items.find(x=>x.id==k.col);if(oc)olds.add(oc)}k.col=col.id});relayout(col);olds.forEach(c=>relayout(c));try{drawLines()}catch(e){}save()}
 window.newTimeline=function(o){o=o||{x:120,y:120};const cards=[...msel].filter(i=>i.t!='col'&&i.t!='lane');
  const tl=newItem('col',{text:'Timeline',x:o.x,y:o.y,w:640,h:240,c:'#eef1ff',tl:1});if(!tl)return;adopt(tl,o,cards);
  stat(cards.length?cards.length+' card'+(cards.length>1?'s':'')+' placed on the timeline. Click a date bubble to set it.':'Timeline added. Use + Event, or drag cards onto it.');return tl};
 window.newRow=function(o){o=o||{x:120,y:120};const cards=[...msel].filter(i=>i.t!='col'&&i.t!='lane');
  const r=newItem('col',{text:'Row',x:o.x,y:o.y,w:700,h:200,c:'#eef4ff',row:1});if(!r)return;adopt(r,o,cards);
  stat(cards.length?cards.length+' card'+(cards.length>1?'s':'')+' lined up in the row.':'Row added. Drag cards onto it, or use + Card.');return r};
 const set=(col,patch)=>{Object.assign(col,patch);Object.keys(patch).forEach(k=>{if(patch[k]===undefined||patch[k]===0&&k!='gap')delete col[k]});relayout(col);save()};
 ctxExtras.push((it,items)=>{
  if(it.t=='col'&&it.tl){const ck=m=>(it.mode||'manual')==m?'\u2713 ':'';
   items.push({sep:1},{h:'Timeline'},{t:'Add an event...',f:()=>addTo(it)},
    {t:'Spacing',sub:[{t:ck('manual')+'In the order you place them',f:()=>set(it,{mode:'manual'})},{t:ck('date')+'Sorted by date, evenly spaced',f:()=>set(it,{mode:'date'})},{t:ck('scale')+'Scaled to the dates',f:()=>set(it,{mode:'scale'})}]},
    {t:'Layout',sub:[{t:(it.alt?'':'\u2713 ')+'All cards below the line',f:()=>set(it,{alt:0})},{t:(it.alt?'\u2713 ':'')+'Alternate above and below',f:()=>set(it,{alt:1})}]},
    {t:'Card width',sub:[['Small',150],['Medium',200],['Large',280],['Extra large',380]].map(([n,w])=>({t:((it.cw||200)==w?'\u2713 ':'')+n,f:()=>set(it,{cw:w})}))},
    {t:'Reverse the order',f:()=>{const K=kidsOf(it).sort((a,b)=>a.x-b.x),xs=K.map(k=>k.x);K.forEach((k,i)=>k.x=xs[K.length-1-i]);it.mode='manual';relayout(it);save()}});
   return}
  if(it.t=='col'&&it.row){items.push({sep:1},{h:'Row'},{t:'Add a card',f:()=>addTo(it)},
    {t:'Card width',sub:[['Small',160],['Medium',220],['Large',300],['Extra large',400]].map(([n,w])=>({t:((it.cw||220)==w?'\u2713 ':'')+n,f:()=>set(it,{cw:w})}))},
    {t:'Spacing',sub:[['Tight',8],['Normal',16],['Loose',32]].map(([n,g])=>({t:((it.gap==null?16:it.gap)==g?'\u2713 ':'')+n,f:()=>set(it,{gap:g})}))},
    {t:(it.wrap?'\u2713 ':'')+'Wrap onto more lines (drag the right edge to set the width)',f:()=>set(it,{wrap:it.wrap?0:1})},
    {t:(it.eq?'\u2713 ':'')+'Make cards the same height',f:()=>set(it,{eq:it.eq?0:1})},
    {t:(it.mid?'\u2713 ':'')+'Center cards vertically',f:()=>set(it,{mid:it.mid?0:1})},
    {t:'Sort A to Z',f:()=>{const K=kidsOf(it).sort((a,b)=>NM(a).localeCompare(NM(b)));K.forEach((k,i)=>{k.x=it.x+14+i*1000;k.y=it.y+62});relayout(it);save()}},
    {t:'Reverse the order',f:()=>{const K=kidsOf(it).sort((a,b)=>b.x-a.x);K.forEach((k,i)=>{k.x=it.x+14+i*1000;k.y=it.y+62});it.wrap=0;relayout(it);save()}});
   return}
  if(it.t=='col'&&!it.tl&&!it.row)items.push({sep:1},{t:'Turn this column into a row',f:()=>{it.row=1;it.w=Math.max(it.w,600);relayout(it);save()}},{t:'Turn this column into a timeline',f:()=>{it.tl=1;it.w=Math.max(it.w,600);relayout(it);rebuild(it);save()}});
  if(it.t=='col'&&(it.tl||it.row))items.push({t:'Turn back into a plain column',f:()=>{delete it.tl;delete it.row;delete it.ly;it.w=310;const el=cardEl(it);if(el){el.classList.remove('tl','rw');const o=el.querySelector(':scope>.lzx');if(o)o.remove()}relayout(it);save()}});
  const pc=it.col&&B().items.find(x=>x.id==it.col&&(x.tl||x.row));
  if(pc){if(pc.tl)items.push({sep:1},{t:'Set date or label...',f:()=>editLab(it,pc)});
   items.push({t:'Take off the '+(pc.tl?'timeline':'row'),f:()=>{delete it.col;delete it.tlab;it.x=pc.x;it.y=pc.y+pc.h+30;applyGeom(it);relayout(pc);save()}})}});
 window.__lanes={parseKey,tlLayout,rowLayout};
})();
