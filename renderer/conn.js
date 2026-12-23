/* Lucid Studio v1.20.0 - connectors, draw.io style.
   A connector is its own object: spawn it from the + menu (or from the arrows around a card), then drag its
   blue end points onto the connection points (the small x marks) of any cards. Elbow lines have rounded corners
   and a handle in the middle of a segment; a small toolbar floats above the selected connector. */
(function(){
 const NS='http://www.w3.org/2000/svg',GAP=22;
 const V=[[0,-1],[1,0],[0,1],[-1,0]];            /* side 0 top, 1 right, 2 bottom, 3 left */
 const heads=['none','arrow','open','dot','diamond'],HN={none:'No arrowhead',arrow:'Arrow',open:'Open arrow',dot:'Dot',diamond:'Diamond'};
 const dashes=['','dash','dot'],DN={'':'Solid','dash':'Dashed','dot':'Dotted'};
 const types=['elbow','','curve'],TN={'elbow':'Elbow','':'Straight','curve':'Curved'};
 const cardOf=id=>B().items.find(x=>x.id==id);
 const mid=c=>[c.x+c.w/2,c.y+c.h/2];
 const sidePt=(c,s)=>s==0?[c.x+c.w/2,c.y]:s==1?[c.x+c.w,c.y+c.h/2]:s==2?[c.x+c.w/2,c.y+c.h]:[c.x,c.y+c.h/2];
 const autoSide=(c,o)=>{const m=mid(c),dx=o[0]-m[0],dy=o[1]-m[1];return Math.abs(dx)*c.h>Math.abs(dy)*c.w?(dx>0?1:3):(dy>0?2:0)};
 const num=v=>typeof v=='number'&&isFinite(v);
 /* end points of a connector; a card that was deleted leaves the end where it was */
 function ends(l){
  const A=l.a&&cardOf(l.a),C=l.b&&cardOf(l.b);
  if(l.a&&!A){l.a=null;l.pa=undefined}if(l.b&&!C){l.b=null;l.pb=undefined}
  let pa=A?null:[num(l.ax)?l.ax:0,num(l.ay)?l.ay:0],pb=C?null:[num(l.bx)?l.bx:0,num(l.by)?l.by:0];
  const sA=A?(num(+l.pa)&&l.pa!==''&&l.pa!=null&&l.pa!=='auto'?+l.pa:autoSide(A,pb||mid(C))):null;
  const sB=C?(num(+l.pb)&&l.pb!==''&&l.pb!=null&&l.pb!=='auto'?+l.pb:autoSide(C,pa||(A?sidePt(A,sA):mid(A)))):null;
  if(A)pa=sidePt(A,sA);if(C)pb=sidePt(C,sB);
  if(A){l.ax=pa[0];l.ay=pa[1]}if(C){l.bx=pb[0];l.by=pb[1]}
  return {p:pa,q:pb,sa:sA,sb:sB,A,C}}
 const dedupe=pts=>{const o=[];pts.forEach(p=>{const q=o[o.length-1];if(!q||Math.abs(q[0]-p[0])>.5||Math.abs(q[1]-p[1])>.5)o.push(p)});
  for(let i=1;i<o.length-1;){const a=o[i-1],b=o[i],c=o[i+1];if((Math.abs(a[0]-b[0])<.5&&Math.abs(b[0]-c[0])<.5)||(Math.abs(a[1]-b[1])<.5&&Math.abs(b[1]-c[1])<.5))o.splice(i,1);else i++}return o};
 function route(e,l){
  const {p,q}=e,off=l.off||0;
  let sd=e.sa!=null?V[e.sa]:null,ed=e.sb!=null?V[e.sb]:null;
  const dom=(a,b)=>Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?[Math.sign(b[0]-a[0])||1,0]:[0,Math.sign(b[1]-a[1])||1];
  if(!sd)sd=ed&&(ed[0]!=0)==(Math.abs(q[0]-p[0])>=Math.abs(q[1]-p[1]))?dom(p,q):dom(p,q);
  if(!ed)ed=dom(q,p);
  const P=[p[0]+sd[0]*GAP,p[1]+sd[1]*GAP],Q=[q[0]+ed[0]*GAP,q[1]+ed[1]*GAP],hzS=sd[0]!=0,hzE=ed[0]!=0;
  let pts;
  if(hzS&&hzE){
   if(sd[0]*(q[0]-p[0])>0&&ed[0]*(p[0]-q[0])>0){const mx=(p[0]+q[0])/2+off;pts=[p,[mx,p[1]],[mx,q[1]],q]}
   else if(sd[0]==ed[0]){const x=sd[0]>0?Math.max(P[0],Q[0])+off:Math.min(P[0],Q[0])+off;pts=[p,[x,p[1]],[x,q[1]],q]}
   else{const my=(p[1]+q[1])/2+off;pts=[p,P,[P[0],my],[Q[0],my],Q,q]}}
  else if(!hzS&&!hzE){
   if(sd[1]*(q[1]-p[1])>0&&ed[1]*(p[1]-q[1])>0){const my=(p[1]+q[1])/2+off;pts=[p,[p[0],my],[q[0],my],q]}
   else if(sd[1]==ed[1]){const y=sd[1]>0?Math.max(P[1],Q[1])+off:Math.min(P[1],Q[1])+off;pts=[p,[p[0],y],[q[0],y],q]}
   else{const mx=(p[0]+q[0])/2+off;pts=[p,P,[mx,P[1]],[mx,Q[1]],Q,q]}}
  else if(hzS){ /* leaves sideways, arrives vertically */
   if(sd[0]*(q[0]-p[0])>0&&ed[1]*(p[1]-q[1])>0)pts=[p,[q[0],p[1]],q];else pts=[p,P,[P[0],Q[1]],Q,q]}
  else{
   if(sd[1]*(q[1]-p[1])>0&&ed[0]*(p[0]-q[0])>0)pts=[p,[p[0],q[1]],q];else pts=[p,P,[Q[0],P[1]],Q,q]}
  return dedupe(pts)}
 function rounded(pts,r){
  if(pts.length<3||!r)return 'M'+pts.map(p=>p[0]+','+p[1]).join('L');
  let d='M'+pts[0][0]+','+pts[0][1];
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.min(r,l1/2,l2/2);
   const p1=[b[0]+(a[0]-b[0])/l1*k,b[1]+(a[1]-b[1])/l1*k],p2=[b[0]+(c[0]-b[0])/l2*k,b[1]+(c[1]-b[1])/l2*k];d+='L'+p1[0]+','+p1[1]+'Q'+b[0]+','+b[1]+' '+p2[0]+','+p2[1]}
  const z=pts[pts.length-1];return d+'L'+z[0]+','+z[1]}
 function shape(l,e){
  const st=l.st||'';let d,pts=null,c=null;
  if(st=='elbow'){pts=route(e,l);d=rounded(pts,l.rd==null?12:l.rd)}
  else if(st=='curve'){const m=[(e.p[0]+e.q[0])/2,(e.p[1]+e.q[1])/2];c=l.cp?[m[0]+l.cp[0],m[1]+l.cp[1]]:null;
   if(c)d='M'+e.p+'Q'+c+' '+e.q;else{const hz=Math.abs(e.q[0]-e.p[0])>=Math.abs(e.q[1]-e.p[1]),mx=(e.p[0]+e.q[0])/2,my=(e.p[1]+e.q[1])/2;d=hz?`M${e.p}C${mx},${e.p[1]} ${mx},${e.q[1]} ${e.q}`:`M${e.p}C${e.p[0]},${my} ${e.q[0]},${my} ${e.q}`}}
  else d='M'+e.p+'L'+e.q;
  /* where the label and the middle handle go */
  let lab=[(e.p[0]+e.q[0])/2,(e.p[1]+e.q[1])/2],hm=lab.slice(),hax=null;
  if(pts){let best=0,bi=0;for(let i=0;i<pts.length-1;i++){const L=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);if(L>best){best=L;bi=i}}
   hm=[(pts[bi][0]+pts[bi+1][0])/2,(pts[bi][1]+pts[bi+1][1])/2];hax=pts[bi][0]==pts[bi+1][0]?'x':'y';lab=hm.slice()}
  else if(c){hm=[.25*e.p[0]+.5*c[0]+.25*e.q[0],.25*e.p[1]+.5*c[1]+.25*e.q[1]];lab=hm.slice()}
  return {d,pts,hm,hax,lab}}
 const headOf=(l,end)=>end?(l.ah||(l.arrow?'arrow':'none')):(l.sh||(l.s0?'arrow':'none'));
 const defs=()=>{const mk=(id,body,w,h,rx,ry)=>`<marker id="${id}" viewBox="0 0 12 12" refX="${rx}" refY="${ry||6}" markerWidth="${w}" markerHeight="${h}" orient="auto-start-reverse" markerUnits="strokeWidth">${body}</marker>`;
  return '<defs>'+mk('cn-arrow','<path d="M1,1L11,6L1,11z" fill="context-stroke"/>',4.5,4.5,10)+mk('cn-open','<path d="M1,1L10,6L1,11" fill="none" stroke="context-stroke" stroke-width="1.8"/>',4.5,4.5,10)+mk('cn-dot','<circle cx="6" cy="6" r="4.5" fill="context-stroke"/>',4,4,6)+mk('cn-diamond','<path d="M1,6L6,1L11,6L6,11z" fill="context-stroke"/>',5,5,6)+'</defs>'};
 const mref=h=>h&&h!='none'?`url(#cn-${h})`:'';
 const k=()=>1/(Math.max(.3,window.bz||1));
 let lastDrag=false;
 window.__connDrag=null;

 function ensure(){
  const st=document.getElementById('stage');if(!st)return null;
  let sv=st.querySelector('#lines');
  if(sv&&!sv.dataset.cn){sv.remove();sv=null}
  if(!sv){sv=document.createElementNS(NS,'svg');sv.id='lines';sv.dataset.cn='1';sv.style.cssText='position:absolute;left:0;top:0;width:8000px;height:6000px;pointer-events:none;z-index:1;overflow:visible';st.prepend(sv)
   sv.addEventListener('pointerdown',e=>{const t=e.target;if(t.dataset&&t.dataset.l!=null&&e.button==0){const i=+t.dataset.l;e.stopPropagation();lineSel=i;draw();startMove(i,e)}})}
  let ov=st.querySelector('#lineov');
  if(!ov){ov=document.createElementNS(NS,'svg');ov.id='lineov';ov.style.cssText='position:absolute;left:0;top:0;width:8000px;height:6000px;pointer-events:none;z-index:2147483000;overflow:visible';st.append(ov);
   ov.addEventListener('pointerdown',onOv)}
  else if(ov!==st.lastElementChild)st.append(ov);
  return {sv,ov}}

 function draw(){
  const st=document.getElementById('stage');if(!st||B().type!='board'){tb(null);return}
  const o=ensure();if(!o)return;const b=B(),L=b.lines=b.lines||[],kk=k();
  let h=defs(),oh='';
  const dark=document.documentElement.dataset.theme=='dark';
  L.forEach((l,i)=>{const e=ends(l),s=shape(l,e),col=l.lc||'currentColor',wd=l.lw||2.5,ds=l.ds||(l.dash?'dash':'');
   const he=mref(headOf(l,1)),hs=mref(headOf(l,0));
   const da=ds=='dash'?'stroke-dasharray="9 6"':ds=='dot'?'stroke-dasharray="1.5 6" stroke-linecap="round"':'';
   h+=`<path d="${s.d}" fill="none" stroke="${col}" stroke-width="${wd}" ${da} ${he?`marker-end="${he}"`:''} ${hs?`marker-start="${hs}"`:''} stroke-linejoin="round"/>`;
   h+=`<path data-l="${i}" d="${s.d}" fill="none" stroke="transparent" stroke-width="16" style="pointer-events:stroke;cursor:pointer"/>`;
   if(l.t)h+=`<text x="${s.lab[0]}" y="${s.lab[1]-6}" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor" stroke="${dark?'#1c2128':'#f3f1ec'}" stroke-width="4" paint-order="stroke" style="pointer-events:none">${esc(l.t)}</text>`;
   if(i==lineSel){
    const dr=window.__connDrag;
    oh+=`<circle data-ep="a" cx="${e.p[0]}" cy="${e.p[1]}" r="${6*kk}" fill="${e.A?'#1f4fd8':'#fff'}" stroke="#1f4fd8" stroke-width="${2*kk}" style="pointer-events:all;cursor:crosshair"/>`+
        `<circle data-ep="b" cx="${e.q[0]}" cy="${e.q[1]}" r="${6*kk}" fill="${e.C?'#1f4fd8':'#fff'}" stroke="#1f4fd8" stroke-width="${2*kk}" style="pointer-events:all;cursor:crosshair"/>`;
    if(!dr)oh+=`<rect data-mid="1" x="${s.hm[0]-5*kk}" y="${s.hm[1]-5*kk}" width="${10*kk}" height="${10*kk}" rx="${2*kk}" fill="#fff" stroke="#1f4fd8" stroke-width="${2*kk}" style="pointer-events:all;cursor:${s.hax=='x'?'ew-resize':s.hax=='y'?'ns-resize':'move'}"/>`;
    h+=`<g data-sel="1"></g>`;window.__connSel={l,i,e,s}}});
  /* connection points on every card while an end is being dragged */
  const dr=window.__connDrag;
  if(dr)b.items.forEach(c=>{if(c.t=='col'&&false)return;[0,1,2,3].forEach(sd=>{const q=sidePt(c,sd),on=dr.tg&&dr.tg.id==c.id&&dr.tg.side==sd,r=(on?6:4)*kk;
   oh+=`<g style="pointer-events:none"><circle cx="${q[0]}" cy="${q[1]}" r="${r+2*kk}" fill="${on?'#1f4fd8':'#fff'}" fill-opacity="${on?1:.85}" stroke="#1f4fd8" stroke-width="${1.5*kk}"/><path d="M${q[0]-r*.6},${q[1]-r*.6}L${q[0]+r*.6},${q[1]+r*.6}M${q[0]+r*.6},${q[1]-r*.6}L${q[0]-r*.6},${q[1]+r*.6}" stroke="${on?'#fff':'#1f4fd8'}" stroke-width="${1.4*kk}"/></g>`})});
  /* arrows around the selected card: click one to start a connector from that side */
  else if(sel&&sel.id&&lineSel<0&&b.items.includes(sel)&&!document.querySelector('.it.editing')){
   const c=sel,g=22*kk;[0,1,2,3].forEach(sd=>{const q=sidePt(c,sd),v=V[sd],cx=q[0]+v[0]*g,cy=q[1]+v[1]*g,s=7*kk,px=-v[1],py=v[0];
    oh+=`<path data-chev="${sd}" d="M${cx-v[0]*s*.6+px*s},${cy-v[1]*s*.6+py*s}L${cx+v[0]*s*.8},${cy+v[1]*s*.8}L${cx-v[0]*s*.6-px*s},${cy-v[1]*s*.6-py*s}" fill="none" stroke="#1f4fd8" stroke-width="${3*kk}" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:stroke;cursor:pointer"/>`;
    oh+=`<circle data-chev="${sd}" cx="${cx}" cy="${cy}" r="${13*kk}" fill="transparent" style="pointer-events:all;cursor:pointer"/>`})}
  o.sv.innerHTML=h;o.ov.innerHTML=oh;
  if(lineSel>=0&&L[lineSel]&&!window.__connDrag)tb(window.__connSel);else tb(null)}

 /* ---------- dragging ---------- */
 function target(pt,l,end){ /* nearest connection point of a card, within reach */
  let best=null,bd=1e9;const R=28;
  B().items.forEach(c=>{if((end=='a'?l.b:l.a)==c.id&&false)return;
   const inside=pt[0]>=c.x-R&&pt[0]<=c.x+c.w+R&&pt[1]>=c.y-R&&pt[1]<=c.y+c.h+R;if(!inside)return;
   [0,1,2,3].forEach(sd=>{const q=sidePt(c,sd),d=Math.hypot(q[0]-pt[0],q[1]-pt[1]);if(d<bd&&(d<R*1.6||(pt[0]>=c.x&&pt[0]<=c.x+c.w&&pt[1]>=c.y&&pt[1]<=c.y+c.h))){bd=d;best={id:c.id,side:sd}}})});
  return best}
 function dragEnd(i,end,ev){
  const l=B().lines[i];if(!l)return;window.__connDrag={i,end,tg:null};
  const mv=e=>{const pt=at(e),tg=target(pt,l,end);window.__connDrag.tg=tg;
   if(tg){if(end=='a'){l.a=tg.id;l.pa=tg.side}else{l.b=tg.id;l.pb=tg.side}}
   else{if(end=='a'){l.a=null;l.pa=undefined;l.ax=pt[0];l.ay=pt[1]}else{l.b=null;l.pb=undefined;l.bx=pt[0];l.by=pt[1]}}
   draw()};
  const up=()=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);window.__connDrag=null;save();draw()};
  addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true);if(ev&&ev.clientX!=null)mv(ev)}
 function dragMid(i,ev){
  const l=B().lines[i];if(!l)return;const S0=window.__connSel;
  const mv=e=>{const pt=at(e),e0=ends(l);
   if(l.st=='elbow'){const s=shape(l,e0);if(s.pts&&s.hax){const cur=s.hax=='x'?s.hm[0]:s.hm[1],want=s.hax=='x'?pt[0]:pt[1];l.off=(l.off||0)+(want-cur)}}
   else{const m=[(e0.p[0]+e0.q[0])/2,(e0.p[1]+e0.q[1])/2];l.st='curve';l.cp=[2*(pt[0]-m[0]),2*(pt[1]-m[1])]}
   draw()};
  const up=()=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);save();draw()};
  addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true)}
 function startMove(i,ev){ /* a connector with both ends loose can be dragged as a whole */
  const l=B().lines[i];if(!l||l.a||l.b)return;const p0=at(ev),a0=[l.ax,l.ay],b0=[l.bx,l.by];let moved=false;
  const mv=e=>{const p=at(e);if(!moved&&Math.hypot(p[0]-p0[0],p[1]-p0[1])<4)return;moved=true;l.ax=a0[0]+p[0]-p0[0];l.ay=a0[1]+p[1]-p0[1];l.bx=b0[0]+p[0]-p0[0];l.by=b0[1]+p[1]-p0[1];draw()};
  const up=()=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);if(moved)save()};
  addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true)}
 function onOv(e){const t=e.target;if(e.button!=0||!t.dataset)return;
  if(t.dataset.ep){e.preventDefault();e.stopPropagation();dragEnd(lineSel,t.dataset.ep,e)}
  else if(t.dataset.mid){e.preventDefault();e.stopPropagation();dragMid(lineSel,e)}
  else if(t.dataset.chev!=null){e.preventDefault();e.stopPropagation();spawnFrom(sel,+t.dataset.chev,e)}}

 /* ---------- creating connectors ---------- */
 function add(l){const b=B();b.lines=b.lines||[];b.lines.push(l);lineSel=b.lines.length-1;try{if(typeof clearSel=='function'){const s=lineSel;clearSel();lineSel=s}}catch(e){}save();draw();return lineSel}
 window.newConnector=function(card,side){
  const base={st:'elbow',rd:12,ah:'arrow',arrow:1,dash:0,t:''};
  if(card){const sd=side!=null?side:(card.w>=card.h?1:2),v=V[sd],p=sidePt(card,sd);
   return add({...base,a:card.id,pa:sd,b:null,bx:p[0]+v[0]*160,by:p[1]+v[1]*160})}
  const o=(typeof placeAtView=='function'?placeAtView():{x:160,y:160});
  return add({...base,a:null,b:null,ax:o.x+40,ay:o.y+40,bx:o.x+260,by:o.y+40})};
 function spawnFrom(card,sd,ev){if(!card)return;const i=window.newConnector(card,sd);dragEnd(i,'b',ev)}
 window.startLine=function(from){window.newConnector(from||null)};

 /* ---------- the floating toolbar ---------- */
 const IC={
  elbow:'<path d="M4 18V8h8v8h8"/>',straight:'<path d="M4 18L20 6"/>',curve:'<path d="M4 18C4 8 20 16 20 6"/>',
  dash:'<path d="M3 12h4M10 12h4M17 12h4"/>',dot:'<path d="M4 12h.5M9 12h.5M14 12h.5M19 12h.5" stroke-width="3"/>',solid:'<path d="M3 12h18"/>',
  end:'<path d="M3 12h13M13 8l5 4-5 4"/>',start:'<path d="M21 12H8M11 8L6 12l5 4"/>',corner:'<path d="M5 19V10a5 5 0 0 1 5-5h9"/>',
  font:'<path d="M6 19l6-14 6 14M8.5 14h7"/>',more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>',
  sharp:'<path d="M5 19V6h14"/>'};
 const svg=(n)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">${IC[n]||''}</svg>`;
 let tbEl=null;
 function tb(S0){
  if(!S0){if(tbEl){tbEl.remove();tbEl=null}return}
  const {l,i,s}=S0;if(!tbEl){tbEl=document.createElement('div');tbEl.id='lntb';document.body.append(tbEl)}
  const ds=l.ds||(l.dash?'dash':''),ty=l.st||'',ah=headOf(l,1),sh=headOf(l,0);
  const items=[
   ['type',svg(ty=='elbow'?'elbow':ty=='curve'?'curve':'straight'),'Line type: '+TN[ty]+' (click to change)',()=>{l.st=types[(types.indexOf(ty)+1)%3];if(l.st!='curve')delete l.cp;if(l.st=='curve')delete l.cp;ok()}],
   ['dash',svg(ds=='dash'?'dash':ds=='dot'?'dot':'solid'),'Line style: '+DN[ds]+' (click to change)',()=>{const n=dashes[(dashes.indexOf(ds)+1)%3];l.ds=n;l.dash=n?1:0;ok()}],
   ['start',svg('start'),'Start: '+HN[sh]+' (click to change)',()=>{const n=heads[(heads.indexOf(sh)+1)%heads.length];l.sh=n;l.s0=n!='none'?1:0;ok()}],
   ['end',svg('end'),'End: '+HN[ah]+' (click to change)',()=>{const n=heads[(heads.indexOf(ah)+1)%heads.length];l.ah=n;l.arrow=n!='none'?1:0;ok()}]];
  if(ty=='elbow')items.push(['corner',svg(l.rd===0?'sharp':'corner'),l.rd===0?'Corners: sharp (click for rounded)':'Corners: rounded (click for sharp)',()=>{l.rd=l.rd===0?12:0;ok()}]);
  items.push(['text',svg('font'),'Text on the line',async()=>{const t=await askText('Text on the line',l.t||'');if(t!==null){l.t=t;ok()}}],
   ['more',svg('more'),'More options',e=>{if(typeof lineMenu=='function')lineMenu(e,i)}],
   ['del',svg('trash'),'Delete the connector',()=>{B().lines.splice(i,1);lineSel=-1;save();draw()}]);
  tbEl.innerHTML='';
  items.forEach(([id,ic,tip,fn])=>{const b=document.createElement('button');b.innerHTML=ic;b.title=tip;if(id=='del')b.className='dng';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();fn(e)};tbEl.append(b)});
  const col=document.createElement('input');col.type='color';col.value=/^#[0-9a-f]{6}$/i.test(l.lc||'')?l.lc:'#56606b';col.title='Line color';col.oninput=()=>{l.lc=col.value;save();drawOnly()};col.onpointerdown=e=>e.stopPropagation();tbEl.insertBefore(col,tbEl.children[items.findIndex(x=>x[0]=='text')]);
  const ovh=document.querySelector('#lineov [data-mid]')||document.querySelector('#lineov [data-ep]');
  if(ovh){const r=ovh.getBoundingClientRect(),w=tbEl.offsetWidth||260;tbEl.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tbEl.style.top=Math.max(8,r.top-46)+'px'}}
 const ok=()=>{save();draw()};
 const drawOnly=()=>{draw()};

 const css=document.createElement('style');css.textContent=`#lntb{position:fixed;z-index:99990;display:flex;align-items:center;gap:2px;padding:4px;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
 #lntb button{width:30px;height:30px;padding:0;display:flex;align-items:center;justify-content:center;border:0;background:transparent;border-radius:7px;color:inherit}#lntb button:hover{background:rgba(127,127,127,.18)}
 #lntb input[type=color]{width:26px;height:26px;padding:0;border:1px solid var(--line);border-radius:6px;background:none;margin:0 3px;cursor:pointer}`;document.head.append(css);

 const _sv=window.save;window.save=function(){const r=_sv.apply(this,arguments);setTimeout(()=>{try{draw()}catch(e){}},0);return r};
 window.drawLines=draw;
 window.lineClick=()=>{};
 /* keyboard: Delete removes the selected connector; clicking empty board space deselects */
 addEventListener('keydown',e=>{if(lineSel<0||B().type!='board')return;if((e.key=='Delete'||e.key=='Backspace')&&!(typeof typing=='function'&&typing())){e.preventDefault();e.stopImmediatePropagation();B().lines.splice(lineSel,1);lineSel=-1;save();draw()}else if(e.key=='Escape'){lineSel=-1;draw()}},true);
 addEventListener('pointerdown',e=>{if(lineSel<0)return;const t=e.target;if(t.closest&&(t.closest('#lntb')||t.closest('#lineov')||t.closest('[data-l]')||t.closest('.mback')))return;lineSel=-1;setTimeout(draw,0)},true);
 addEventListener('pointerup',()=>setTimeout(()=>{if(window.__connDrag)return;try{draw()}catch(e){}},0),true);
 addEventListener('wheel',()=>setTimeout(()=>{if(lineSel>=0)draw()},30),{passive:true});
 document.addEventListener('scroll',()=>{if(lineSel>=0)draw()},true);
 window.LucidConn={draw,ends,route};
})();
