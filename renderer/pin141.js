/* v1.41.0: Pinterest import with live progress, a preview grid where you choose the pins, and layout options */
(function(){
 const css=document.createElement('style');css.textContent=`
 .pnl{display:flex;flex-direction:column;gap:10px}
 .pnl label{display:flex;gap:8px;align-items:center;font-size:13px}.pnl input[type=text]{width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:var(--ink);font:inherit}
 .pnl .stp{font-size:12.5px;color:var(--mut);line-height:1.5}.pnl .stp b{color:var(--ink)}
 .pnl .bar{height:8px;background:var(--line);border-radius:6px;overflow:hidden}.pnl .bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .25s}
 .pnl .big{font-size:15px;font-weight:600}
 .pgt{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}.pgt button{padding:4px 10px;border-radius:999px;font-size:12px}.pgt button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
 .pgg{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;max-height:46vh;overflow:auto;padding:2px}
 .pgg .pt{position:relative;border-radius:8px;overflow:hidden;cursor:pointer;aspect-ratio:3/4;background:var(--line);outline:2px solid transparent}
 .pgg .pt img{width:100%;height:100%;object-fit:cover;display:block;opacity:.45;transition:opacity .15s}
 .pgg .pt.on{outline-color:var(--acc)}.pgg .pt.on img{opacity:1}
 .pgg .pt i{position:absolute;right:5px;top:5px;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;color:#fff}
 .pgg .pt.on i{background:var(--acc);border-color:var(--acc)}
 .pgg .pt small{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;padding:2px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .pgo{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:13px}.pgo select{padding:4px 6px;border-radius:7px;border:1px solid var(--line);background:var(--card,#fff);color:var(--ink)}`;
 document.head.append(css);
 const _old=window.impPin;
 const el=(t,o,p)=>{const e=document.createElement(t);Object.assign(e,o||{});if(p)p.append(e);return e};
 const origin=()=>{try{return placeAtView()}catch(e){return{x:60,y:40}}};
 async function place(groups,opt){const o=origin();let gx=o.x,y0=o.y;const made=[];
  const load=async s=>{try{return await pinLoad(s)}catch(e){return null}};
  if(opt.layout=='grid'){const CW=250,GAP=12,COLS=5;let top=y0;
   for(const g of groups){const hd=newItem('head',{text:g.name,x:o.x,y:top,w:CW*COLS+GAP*(COLS-1),h:56});top+=70;const hs=new Array(COLS).fill(top);
    for(const p of g.pins){const d=await load(p.src);if(!d)continue;const c=hs.indexOf(Math.min(...hs)),h=Math.round(CW*d.ar)+20+(opt.caps&&p.title?24:0);
     const it=newItem('img',{src:d.src,x:o.x+c*(CW+GAP),y:hs[c],w:CW,h,ar:d.ar});if(opt.caps&&p.title)it.cap=p.title;hs[c]+=h+GAP;made.push(it)}
    top=Math.max(...hs)+40}}
  else{for(const g of groups){const col=newItem('col',{x:gx,y:y0,text:g.name,w:310,h:120});gx+=350;
    for(const p of g.pins){const d=await load(p.src);if(!d)continue;const w=286,it=newItem('img',{src:d.src,x:col.x+12,y:col.y+70+made.length%5,w,h:Math.round(w*d.ar)+20+(opt.caps&&p.title?24:0),ar:d.ar,col:col.id});if(opt.caps&&p.title)it.cap=p.title;made.push(it)}
    relayout(col)}}
  save();return made.length}
 window.__pinPlace=place;
 /* the selection window */
 function chooser(groups){return new Promise(res=>{const M=modal('Choose the pins to import','min(980px,95vw)');const body=M.body;body.classList.add('pnl');
  const sel=groups.map(g=>new Set(g.pins.map(p=>p.id)));let cur=0;
  const tabs=el('div',{className:'pgt'},body),grid=el('div',{className:'pgg'},body);
  const opts=el('div',{className:'pgo'},body);
  const ls=el('select',{},el('label',{textContent:'Layout: '},opts));[['cols','One column per board or section'],['grid','One big grid']].forEach(([v,t])=>el('option',{value:v,textContent:t},ls));
  const capL=el('label',{},opts),cap=el('input',{type:'checkbox'},capL);capL.append(' Use pin titles as captions');
  const total=()=>sel.reduce((a,s)=>a+s.size,0);
  const imp=el('button',{className:'on'},M.foot);
  const draw=()=>{tabs.innerHTML='';groups.forEach((g,i)=>{const b=el('button',{className:i==cur?'on':'',textContent:g.name+' ('+sel[i].size+'/'+g.pins.length+')',onclick:()=>{cur=i;draw()}},tabs)});
   el('button',{textContent:'Select all',onclick:()=>{groups[cur].pins.forEach(p=>sel[cur].add(p.id));draw()}},tabs);el('button',{textContent:'Select none',onclick:()=>{sel[cur].clear();draw()}},tabs);
   grid.innerHTML='';groups[cur].pins.forEach(p=>{const t=el('div',{className:'pt'+(sel[cur].has(p.id)?' on':'')},grid);const im=el('img',{loading:'lazy',src:p.t||p.u,alt:''},t);im.onerror=()=>{im.style.opacity=.2};el('i',{textContent:'\u2713'},t);if(p.title)el('small',{textContent:p.title},t);
    t.onclick=()=>{if(sel[cur].has(p.id))sel[cur].delete(p.id);else sel[cur].add(p.id);t.classList.toggle('on');tabs.querySelectorAll('button')[cur].textContent=groups[cur].name+' ('+sel[cur].size+'/'+groups[cur].pins.length+')';up()}});up()};
  const up=()=>{imp.textContent='Import '+total()+' pin'+(total()==1?'':'s');imp.disabled=!total()};
  el('button',{textContent:'Cancel',onclick:()=>{M.close();res(null)}},M.foot);
  imp.onclick=()=>{const out=groups.map((g,i)=>({name:g.name,pins:g.pins.filter(p=>sel[i].has(p.id))})).filter(g=>g.pins.length);M.close();res({groups:out,layout:ls.value,caps:cap.checked})};
  M.back.onpointerdown=e=>{if(e.target==M.back){M.close();res(null)}};M.box.querySelector('h3 button').onclick=()=>{M.close();res(null)};
  draw()})}
 window.impPin=async function(){
  if(!window.api||!api.pin2)return _old?_old():0;
  const M=modal('Import from Pinterest','520px');const body=M.body;body.classList.add('pnl');
  const link=el('input',{type:'text',placeholder:'Paste the Pinterest board link (pinterest.com/name/board)'},body);
  const l1=el('label',{},body),sec=el('input',{type:'checkbox',checked:true},l1);l1.append(' Include the board\u2019s sections');
  const l2=el('label',{},body);l2.append('Most pins to collect: ');const mx=el('select',{},l2);[50,100,200,300,600].forEach(n=>el('option',{value:n,textContent:n,selected:n==300},mx));
  el('div',{className:'stp',innerHTML:'<b>How it works:</b> a Pinterest window opens. Log in if you need to, open the board, and click the blue <b>Collect</b> button. Then you pick which pins to bring in. Nothing is downloaded until you choose.'},body);
  const cancel=el('button',{textContent:'Cancel',onclick:()=>{M.close()}},M.foot),go=el('button',{className:'on',textContent:'Open Pinterest'},M.foot);
  link.focus();
  go.onclick=async()=>{let u=link.value.trim();if(!u)return;if(!/^https?:\/\//i.test(u))u='https://'+(/pinterest\./.test(u)?'':'www.pinterest.com/')+u.replace(/^\/+/,'');
   body.innerHTML='';M.foot.innerHTML='';const msg=el('div',{className:'big',textContent:'Opening Pinterest...'},body),sub=el('div',{className:'stp'},body),bar=el('div',{className:'bar'},body),fill=el('i',{},bar);
   el('button',{textContent:'Cancel',onclick:()=>{try{api.pinCancel()}catch(e){}}},M.foot);
   api.onPinProgress(m=>{if(m.phase=='wait'){msg.textContent='Waiting for you in the Pinterest window';sub.innerHTML='Log in, open the board, then click the blue <b>Collect pins from this page</b> button at the bottom right of that window.'}
    else if(m.phase=='collect'){msg.textContent='Found '+m.n+' pin'+(m.n==1?'':'s');sub.textContent=m.label?'In: '+m.label+'. Keep the Pinterest window open.':'Keep the Pinterest window open.';fill.style.width=Math.min(100,m.n/ +mx.value*100)+'%'}
    else if(m.phase=='section'){msg.textContent='Section '+m.n+' of '+m.of;sub.textContent=m.label||''}
    else if(m.phase=='download'){msg.textContent='Downloading '+m.n+' of '+m.of;fill.style.width=(m.n/m.of*100)+'%'}});
   let groups;try{groups=await api.pin2(u,{max:+mx.value,sections:sec.checked})}catch(e){M.close();const t=String(e.message||e);if(/Cancelled/i.test(t))stat('Pinterest import cancelled');else{stat('Pinterest import failed',1);alert(t.replace(/^Error invoking remote method '[^']+': (Error: )?/,''))}return}
   M.close();if(!groups||!groups.length){stat('No pins were found on that page',1);alert('No pins were found. Make sure the board is open and its pins are showing in the Pinterest window before you click Collect.');return}
   const pick=await chooser(groups.map(g=>({name:g.name,pins:g.pins})));if(!pick)return;
   const D=modal('Importing pins','420px');D.body.classList.add('pnl');const m2=el('div',{className:'big',textContent:'Downloading...'},D.body),b2=el('div',{className:'bar'},D.body),f2=el('i',{},b2);D.foot.innerHTML='';el('button',{textContent:'Cancel',onclick:()=>{try{api.pinCancel()}catch(e){}}},D.foot);
   api.onPinProgress(m=>{if(m.phase=='download'){m2.textContent='Downloading '+m.n+' of '+m.of;f2.style.width=(m.n/m.of*100)+'%'}});
   try{const flat=pick.groups.flatMap(g=>g.pins),data=await api.pinFetch(flat.map(p=>p.u));let k=0;pick.groups.forEach(g=>g.pins.forEach(p=>{p.src=data[k++]}));
    pick.groups.forEach(g=>g.pins=g.pins.filter(p=>p.src));m2.textContent='Placing cards on the board...';
    const n=await place(pick.groups,pick);D.close();stat('Imported '+n+' pin'+(n==1?'':'s')+(n<flat.length?' ('+(flat.length-n)+' could not be downloaded)':''))}
   catch(e){D.close();const t=String(e.message||e);if(/Cancelled/i.test(t))stat('Download cancelled');else{stat('Pinterest download failed',1);alert(t)}}}};
})();
/* the board that was open at start-up was drawn before these files loaded: draw it once more so Sketch, Map, Row and Timeline cards appear */
try{const b=B();if(b&&b.type=='board'&&(b.items||[]).some(i=>i.t=='draw'||i.t=='map'||i.tl||i.row))show()}catch(e){}
