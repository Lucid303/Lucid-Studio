/* Lucid Studio v1.14.8 - shapes (cylinder, ramp), grouped furniture, "My furniture" */
(function(){
 window.hexRGB=h=>{h=String(h||'').replace('#','');return/^[0-9a-f]{6}$/i.test(h)?[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]:[212,184,140]};
 const RAD=Math.PI/180;
 window.partsOf=f=>f.parts&&f.parts.length?f.parts:[{ox:0,oy:0,oz:0,w:f.w,d:f.d,h:f.h,r:0,shape:f.shape||'box'}];
 window.furnFaces=function(F,f,o){const base=f.col?hexRGB(f.col):f.k=='Stairs'?[190,160,120]:[212,184,140];
  partsOf(f).forEach(p=>{const c=p.col||base,cc=rotPt([f.x+(p.ox||0),f.y+(p.oy||0)],f),a=((f.r||0)+(p.r||0))*RAD,cs=Math.cos(a),sn=Math.sin(a),y0=o+(f.z||0)+(p.oz||0),y1=y0+p.h,hw=p.w/2,hd=p.d/2;
   const L=(u,v)=>[cc[0]+u*cs-v*sn,cc[1]+u*sn+v*cs],N=(nx,nz)=>[nx*cs-nz*sn,0,nx*sn+nz*cs],V=(q,y)=>[q[0],y,q[1]];
   const sh=p.shape||'box';
   if(sh=='cyl'){const n=16,pts=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;pts.push(L(Math.cos(t)*hw,Math.sin(t)*hd))}
    for(let i=0;i<n;i++){const q=pts[i],r=pts[(i+1)%n],t=(i+.5)/n*Math.PI*2;F.push({p:[V(q,y0),V(r,y0),V(r,y1),V(q,y1)],n:N(Math.cos(t),Math.sin(t)),col:c,al:1})}
    const m=L(0,0);for(let i=0;i<n;i++){const q=pts[i],r=pts[(i+1)%n];F.push({p:[V(m,y1),V(q,y1),V(r,y1),V(r,y1)],n:[0,1,0],col:c,al:1})}
   }else if(sh=='wedge'){const A=L(-hw,-hd),B=L(hw,-hd),C=L(hw,hd),D=L(-hw,hd),sl=Math.hypot(p.w,p.h)||1,nn=N(-p.h/sl,0);
    F.push({p:[V(B,y0),V(C,y0),V(C,y1),V(B,y1)],n:N(1,0),col:c,al:1},{p:[V(A,y0),V(B,y1),V(C,y1),V(D,y0)],n:[nn[0],p.w/sl,nn[2]],col:c,al:1},
     {p:[V(A,y0),V(B,y0),V(B,y1),V(B,y1)],n:N(0,-1),col:c,al:1},{p:[V(C,y0),V(D,y0),V(C,y1),V(C,y1)],n:N(0,1),col:c,al:1},{p:[V(D,y0),V(C,y0),V(B,y0),V(A,y0)],n:[0,-1,0],col:c,al:1})
   }else{const P4=[L(-hw,-hd),L(hw,-hd),L(hw,hd),L(-hw,hd)],N4=[N(0,-1),N(1,0),N(0,1),N(-1,0)];
    for(let i=0;i<4;i++){const q=P4[i],r=P4[(i+1)%4];F.push({p:[V(q,y0),V(r,y0),V(r,y1),V(q,y1)],n:N4[i],col:c,al:1})}F.push({p:P4.map(q=>V(q,y1)),n:[0,1,0],col:c,al:1})}})};
 Object.assign(FU,{Cylinder:[1,1,1],Ramp:[1.5,1,.6]});
 const SH={Cylinder:'cyl',Ramp:'wedge'};
 const my=()=>(S.myFurn=S.myFurn||[]);
 const key=n=>'\u2605 '+n;
 const syncFU=()=>{Object.keys(FU).filter(k=>k[0]=='\u2605').forEach(k=>delete FU[k]);my().forEach(m=>FU[key(m.name)]=[m.w,m.d,m.h])};
 const _pf=window.placeFurn;
 window.placeFurn=function(w,ev){const n0=(B().furn||[]).length;_pf(w,ev);const f=B().furn[n0];if(!f)return;
  if(SH[f.k])f.shape=SH[f.k];
  if(f.k[0]=='\u2605'){const m=my().find(x=>key(x.name)==f.k);if(m){f.k=m.name;f.w=m.w;f.d=m.d;f.h=m.h;if(m.shape)f.shape=m.shape;if(m.parts)f.parts=JSON.parse(JSON.stringify(m.parts));save();draw()}}};
 const rot=(x,y,r)=>[x*Math.cos(r*RAD)-y*Math.sin(r*RAD),x*Math.sin(r*RAD)+y*Math.cos(r*RAD)];
 function flat(it,cx,cy){return partsOf(it).map(p=>{const q=rot(p.ox||0,p.oy||0,it.r||0);return{k:p.k||it.k,ox:it.x+q[0]-cx,oy:it.y+q[1]-cy,oz:(it.z||0)+(p.oz||0),w:p.w,d:p.d,h:p.h,r:(it.r||0)+(p.r||0),shape:p.shape||it.shape||'box',col:p.col||(it.col?hexRGB(it.col):undefined)}})}
 function selFurn(){return selItems().filter(s=>s.k=='f').map(s=>({s,f:B().furn[s.i]})).filter(x=>x.f)}
 async function group(){const L=selFurn();if(L.length<2)return alert('Select two or more pieces of furniture first (Shift-click, or drag a box around them with the Select tool).');
  const name=((await askText('Name for this group (for example Dining table)','Group'))||'').trim();if(!name)return;snap();
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;L.forEach(({f})=>{[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const q=rotPt([f.x+a*f.w/2,f.y+b*f.d/2],f);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])})});
  const cx=(x0+x1)/2,cy=(y0+y1)/2,parts=L.flatMap(({f})=>flat(f,cx,cy)),h=Math.max(...parts.map(p=>p.oz+p.h));
  const idx=new Set(L.map(x=>x.s.i));B().furn=B().furn.filter((_,i)=>!idx.has(i));
  B().furn.push({k:name,x:Math.round(cx*100)/100,y:Math.round(cy*100)/100,w:Math.round((x1-x0)*100)/100,d:Math.round((y1-y0)*100)/100,h,r:0,z:0,parts});
  selS={k:'f',i:B().furn.length-1};selX=[];save();draw();try{inspector()}catch(e){}}
 function ungroup(){const L=selFurn().filter(x=>x.f.parts);if(!L.length)return alert('Select a grouped piece first.');snap();
  const idx=new Set(L.map(x=>x.s.i));const add=[];L.forEach(({f})=>partsOf(f).forEach(p=>{const q=rot(p.ox||0,p.oy||0,f.r||0);add.push({k:p.k||'Custom box',x:Math.round((f.x+q[0])*100)/100,y:Math.round((f.y+q[1])*100)/100,w:p.w,d:p.d,h:p.h,r:((f.r||0)+(p.r||0))%360,z:(f.z||0)+(p.oz||0),shape:p.shape&&p.shape!='box'?p.shape:undefined})}));
  B().furn=B().furn.filter((_,i)=>!idx.has(i)).concat(add);selS=null;selX=[];save();draw();try{inspector()}catch(e){}}
 async function saveMine(){const L=selFurn();if(L.length!=1)return alert('Select one piece of furniture (or one group) first.');const f=L[0].f;
  const name=((await askText('Name for your furniture piece','My '+f.k))||'').trim();if(!name)return;
  const e={name,w:f.w,d:f.d,h:f.h};if(f.shape)e.shape=f.shape;if(f.parts)e.parts=JSON.parse(JSON.stringify(f.parts));
  S.myFurn=my().filter(x=>x.name!=name).concat([e]);syncFU();save();stat('Saved "'+name+'" in the Furniture list (starred)')}
 async function dropMine(){if(!my().length)return alert('You have not saved any furniture yet.');const n=((await askText('Type the name of the saved piece to remove:\n'+my().map(x=>x.name).join(', ')))||'').trim();if(!n)return;S.myFurn=my().filter(x=>x.name!=n);syncFU();save()}
 const _fs=window.furnSel;
 window.furnSel=function(){syncFU();_fs();const t=$('#tools');[['Group',group],['Ungroup',ungroup],['Save as my furniture',saveMine],['Remove saved...',dropMine]].forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=f;t.append(b)})};
 syncFU();document.addEventListener('DOMContentLoaded',syncFU);
 window.addEventListener('load',()=>{syncFU()});
})();
