/* Lucid Studio v1.20.0 - text styling for every card, and a corner setting for rectangle-like shapes. */
(function(){
 const FONTS=[['Default',''],['Sans','Arial,Helvetica,sans-serif'],['Serif','Georgia,"Times New Roman",serif'],['Mono','Consolas,"Courier New",monospace'],['Rounded','"Trebuchet MS","Segoe UI",sans-serif'],['Handwritten','"Comic Sans MS","Segoe Print",cursive'],['Display','Impact,"Arial Black",sans-serif']];
 const NOTEXT=['img','audio','video','draw','map','color','bl','file'];
 const hasText=it=>it&&!NOTEXT.includes(it.t);
 /* the shapes whose corners can be changed: rectangles and rounded rectangles only */
 const rectLike=it=>it&&it.t=='shape'&&(it.shape=='rect'||it.shape=='round'||!it.shape);
 function apply(it,d){
  if(!d||!hasText(it))return;
  const st={fontFamily:it.tf||'',fontSize:it.tsz?it.tsz+'px':'',color:it.tcol||'',fontWeight:it.tb?'700':'',fontStyle:it.ti?'italic':'',textAlign:it.ta||'',textDecoration:it.tu?'underline':''};
  const els=[d,...d.querySelectorAll('textarea,input:not([type=checkbox]):not([type=color]),.stext,.tt,td,.cap')];
  els.forEach(e=>{Object.keys(st).forEach(k=>{if(e===d||k!='fontWeight'||st[k]||!(e.tagName=='INPUT'&&e.placeholder=='To-do list'))e.style[k]=st[k]})})}
 const _mk=window.mk;
 window.mk=function(it){const d=_mk.apply(this,arguments);try{apply(it,d)}catch(e){}return d};
 function dialog(items){
  const T=items.filter(hasText);if(!T.length)return;const it=T[0];
  const M=modal('Text style','360px');const row=(l,el)=>{const r=ek('div',{className:'row'},M.body);r.style.margin='8px 0';const s=ek('span',{textContent:l},r);s.style.cssText='width:80px;flex:none';r.append(el);return r};
  const set=(k,v)=>{T.forEach(o=>{if(v===''||v===false||v==null)delete o[k];else o[k]=v;try{rebuild(o)}catch(e){}});save()};
  const fs=ek('select',{},M.body);FONTS.forEach(([n,v])=>{const o=ek('option',{textContent:n,value:v},fs);o.style.fontFamily=v});fs.value=it.tf||'';fs.onchange=()=>set('tf',fs.value);row('Font',fs);
  const sz=ek('input',{type:'number',min:6,max:200,value:it.tsz||'',placeholder:'auto'},M.body);sz.style.width='80px';sz.onchange=()=>set('tsz',sz.value?Math.max(6,Math.min(200,+sz.value)):'');row('Size (px)',sz);
  const cb=ek('input',{type:'color',value:it.tcol||'#222222'},M.body);cb.onchange=()=>set('tcol',cb.value);const cr=ek('button',{textContent:'Reset',onclick:()=>{set('tcol','')}},M.body);const cc=row('Color',cb);cc.append(cr);
  const bar=ek('div',{className:'row'},M.body);bar.style.margin='8px 0';
  [['Bold','tb'],['Italic','ti'],['Underline','tu']].forEach(([n,k])=>{const b=ek('button',{textContent:n,className:it[k]?'on':''},bar);b.onclick=()=>{const v=!it[k];set(k,v);b.classList.toggle('on',v)}});
  const al=ek('div',{className:'row'},M.body);[['Left','left'],['Center','center'],['Right','right']].forEach(([n,v])=>{const b=ek('button',{textContent:n,className:(it.ta||'')==v?'on':''},al);b.onclick=()=>{set('ta',v);[...al.children].forEach(x=>x.classList.toggle('on',x===b))}});
  const rst=ek('button',{textContent:'Reset text style'},M.foot);rst.onclick=()=>{['tf','tsz','tcol','tb','ti','tu','ta'].forEach(k=>set(k,''));M.close()};
  const ok=ek('button',{textContent:'Done',className:'on'},M.foot);ok.onclick=()=>M.close()}
 function corner(it){
  const M=modal('Corners','320px');const cur=it.shape=='round'&&it.rad==null?14:(it.rad||0);
  const r=ek('input',{type:'range',min:0,max:60,value:cur},M.body);r.style.width='100%';const lab=ek('div',{textContent:cur?cur+' px':'Square corners (90°)'},M.body);
  r.oninput=()=>{it.rad=+r.value;if(it.shape=='round'&&it.rad==0)it.shape='rect';else if(it.shape=='rect'&&it.rad>0)it.shape='round';lab.textContent=it.rad?it.rad+' px':'Square corners (90°)';try{rebuild(it)}catch(e){}};
  r.onchange=()=>save();
  const b=ek('button',{textContent:'Done',className:'on'},M.foot);b.onclick=()=>{save();M.close()}}
 /* card menu: Text style... for every card with text, Corners... only for rectangles */
 if(window.ctxExtras)ctxExtras.push((it,items,T)=>{const sel=(T&&T.length?T:[it]);
  if(hasText(it))items.push({sep:1},{t:'Text style...',f:()=>dialog(sel)});
  if(rectLike(it))items.push({t:'Corners (square or rounded)...',f:()=>corner(it)})});
 /* shape drawing honors it.rad */
 const _sv=window.shapeSVG;
 if(_sv)window.shapeSVG=function(it){let h=_sv.apply(this,arguments);
  if(rectLike(it)){const r=it.rad!=null?it.rad:(it.shape=='round'?14:0),w=Math.max(1,it.w||100),hh=Math.max(1,it.h||100),rx=Math.min(50,r/w*100),ry=Math.min(50,r/hh*100);
   h=h.replace(/<rect([^>]*?)\s(rx|ry)="[^"]*"/g,'<rect$1').replace(/<rect /,'<rect rx="'+rx.toFixed(2)+'" ry="'+ry.toFixed(2)+'" ')}
  return h};
 window.LucidText={apply,dialog,FONTS};
})();
