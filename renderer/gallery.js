/* Lucid Studio v1.24.0 - furniture gallery: pictures of built-in furniture and of the pieces you saved.
   Used by the 3D "Toolbox" button and by the 2D "Furniture" button. */
(function(){
 const $=s=>document.querySelector(s);
 const KEYSTAR='\u2605 ';
 const SH={Cylinder:'cyl',Ramp:'wedge'};
 const my=()=>(S.myFurn=S.myFurn||[]);
 const hex2=a=>'#'+a.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
 function recParts(r){
  if(r.parts&&r.parts.length)return r.parts;
  if(r.name=='Stairs'||r.k=='Stairs'){const n=6,w=r.w||1,d=r.d||2.6,h=r.h||2.7,out=[];for(let i=0;i<n;i++)out.push({ox:0,oy:-d/2+(i+.5)*d/n,oz:0,w,d:d/n,h:h*(i+1)/n,r:0,shape:'box'});return out}
  return [{ox:0,oy:0,oz:0,w:r.w,d:r.d,h:r.h,r:0,shape:r.shape||'box'}]}
 /* a catalog entry as a record */
 const catalog=()=>Object.keys(FU).filter(k=>k[0]!='\u2605').map(k=>({name:k,w:FU[k][0],d:FU[k][1],h:FU[k][2],shape:SH[k]||undefined,cat:1}));
 /* ---- pictures, drawn once with three.js and kept ---- */
 const cache={};let R=null;
 const needThree=()=>window.THREE?Promise.resolve():(window.__b3vendor?window.__b3vendor():new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/three.min.js';s.onload=res;s.onerror=rej;document.head.append(s)}));
 function wedgeGeo(){const g=new THREE.BufferGeometry(),A=[-.5,0,-.5],B=[.5,0,-.5],C=[.5,0,.5],D=[-.5,0,.5],B2=[.5,1,-.5],C2=[.5,1,.5];
  const tris=[A,C,B, A,D,C, B,C,C2, B,C2,B2, A,B2,C2, A,C2,D, A,B,B2, D,C2,C];g.setAttribute('position',new THREE.Float32BufferAttribute(tris.flat(),3));g.computeVertexNormals();return g}
 function meshGeo(p){const b=atob(p.mesh),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer,0,u.byteLength>>1),a=new Float32Array(q.length);for(let i=0;i<q.length;i++)a[i]=q[i]/65534;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.computeVertexNormals();return g}
 function thumb(rec){
  const key=JSON.stringify([rec.name,rec.w,rec.d,rec.h,rec.shape,(rec.parts||[]).map(p=>p.mesh?Object.assign({},p,{mesh:p.mesh.length+p.mesh.slice(0,24),uv:0,tx:p.tx?p.tx.length:0}):p),rec.col]);if(cache[key])return cache[key];
  if(!window.THREE)return '';
  if(!R){R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(144,144);R.setPixelRatio(1);R.setClearColor(0x000000,0)}
  const sc=new THREE.Scene(),grp=new THREE.Group();sc.add(grp);
  recParts(rec).forEach(p=>{const sh=p.shape||'box';const geo=sh=='mesh'&&p.mesh?meshGeo(p):sh=='cyl'?new THREE.CylinderGeometry(.5,.5,1,22):sh=='wedge'?wedgeGeo():new THREE.BoxGeometry(1,1,1);
   const col=p.col?hex2(p.col):(rec.col&&/^#/.test(rec.col)?rec.col:'#d4b88c');
   const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.7,metalness:0}));m.scale.set(Math.max(.02,p.w),Math.max(.02,p.h),Math.max(.02,p.d));
   m.position.set(p.ox||0,(p.oz||0)+p.h/2-(sh=='wedge'?p.h/2:0),p.oy||0);if(sh=='wedge')m.position.y=(p.oz||0);m.rotation.y=-(p.r||0)*Math.PI/180;grp.add(m)});
  sc.add(new THREE.HemisphereLight(0xffffff,0x6a6a6a,.55));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(3,6,4);sc.add(dl);
  const box=new THREE.Box3().setFromObject(grp),sp=box.getBoundingSphere(new THREE.Sphere()),cam=new THREE.PerspectiveCamera(32,1,.01,200);
  const dist=Math.max(.3,sp.radius)/Math.sin(16*Math.PI/180)*1.08,dir=new THREE.Vector3(1,.85,1.15).normalize();
  cam.position.copy(sp.center).add(dir.multiplyScalar(dist));cam.lookAt(sp.center);R.render(sc,cam);
  const url=R.domElement.toDataURL('image/png');grp.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});return cache[key]=url}
 /* ---- the panel ---- */
 const st=document.createElement('style');st.textContent=`
 #fgal{position:fixed;z-index:60;width:560px;max-width:92vw;max-height:76vh;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
 #fgal .gh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line,#ddd)}#fgal .gh b{font-size:15px}
 #fgal .gh input{flex:1;padding:6px 10px;border:1px solid var(--line,#ccc);border-radius:8px;background:var(--paper,#fff);color:inherit}
 #fgal .gh button{border:0;background:rgba(127,127,127,.18);border-radius:7px;width:28px;height:28px;cursor:pointer;color:inherit}
 #fgal .gb{overflow:auto;padding:6px 12px 14px}#fgal h5{margin:14px 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:.6px;opacity:.65}
 #fgal .gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
 #fgal .gc{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 6px;border:1px solid transparent;border-radius:10px;cursor:pointer}
 #fgal .gc:hover{background:rgba(127,127,127,.12);border-color:var(--line,#ccc)}#fgal .gc img{width:84px;height:84px;object-fit:contain}
 #fgal .gc span{font-size:12px;text-align:center;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #fgal .gc .gx{position:absolute;top:2px;right:2px;display:none;width:20px;height:20px;border:0;border-radius:50%;background:#c0392b;color:#fff;font-size:11px;cursor:pointer;line-height:20px;padding:0}
 #fgal .gc:hover .gx{display:block}#fgal .gn{padding:18px;text-align:center;opacity:.6;font-size:13px}`;
 document.head.append(st);
 let cur=null;
 function close(){const g=$('#fgal');if(g)g.remove();cur=null}
 window.furnGallery=async function(o){
  if($('#fgal')){close();if(cur&&cur.mode==o.mode)return}
  cur=o;await needThree().catch(()=>{});
  const g=document.createElement('div');g.id='fgal';
  g.innerHTML='<div class="gh"><b>'+(o.title||'Furniture')+'</b><input type="search" placeholder="Search"><button title="Close">\u2715</button></div><div class="gb"></div>';
  const body=g.querySelector('.gb'),q=g.querySelector('input');g.querySelector('button').onclick=close;
  const card=(rec,saved)=>{const c=document.createElement('div');c.className='gc';c.title=rec.name+' ('+U.n(+rec.w)+' x '+U.n(+rec.d)+' x '+U.n(+rec.h)+' '+U.lu()+')';
   const im=document.createElement('img');try{im.src=thumb(rec)}catch(e){console.error(e)}const nm=document.createElement('span');nm.textContent=rec.name;c.append(im,nm);
   if(saved){const x=document.createElement('button');x.className='gx';x.textContent='\u2715';x.title='Delete this saved piece';x.onclick=async e=>{e.stopPropagation();if(await askYes('Delete your saved piece "'+rec.name+'"?')){S.myFurn=my().filter(m=>m.name!=rec.name);save();fill()}};c.append(x)}
   c.onclick=()=>{o.onPick(rec,saved);if(o.closeOnPick!==false)close()};return c};
  const fill=()=>{body.innerHTML='';const f=q.value.trim().toLowerCase(),ok=r=>!f||r.name.toLowerCase().includes(f);
   const mine=my().filter(ok);const h1=document.createElement('h5');h1.textContent='My saved pieces';body.append(h1);
   if(mine.length){const gg=document.createElement('div');gg.className='gg';mine.forEach(r=>gg.append(card(r,true)));body.append(gg)}else{const n=document.createElement('div');n.className='gn';n.textContent=my().length?'No saved piece matches.':'Nothing saved yet. In the 3D view, select parts and press Save piece.';body.append(n)}
   const h2=document.createElement('h5');h2.textContent='Furniture';body.append(h2);const gg=document.createElement('div');gg.className='gg';catalog().filter(ok).forEach(r=>gg.append(card(r,false)));body.append(gg)};
  q.oninput=fill;fill();document.body.append(g);
  const a=o.anchor&&o.anchor.getBoundingClientRect?o.anchor.getBoundingClientRect():null;
  g.style.top=Math.max(8,a?a.bottom+6:80)+'px';g.style.left=Math.max(8,Math.min(innerWidth-g.offsetWidth-8,a?a.left:innerWidth-580))+'px';
  q.focus();
  setTimeout(()=>{const away=e=>{if(!$('#fgal')){document.removeEventListener('pointerdown',away,true);return}if(!g.contains(e.target)&&!(o.anchor&&o.anchor.contains&&o.anchor.contains(e.target))&&!e.target.closest('.modal')){close();document.removeEventListener('pointerdown',away,true)}};document.addEventListener('pointerdown',away,true)},0)};
 window.furnThumb=thumb;
 /* 2D: the Furniture button opens the gallery */
 window.furnMenu=function(btn){furnGallery({mode:'2d',title:'Furniture',anchor:btn,onPick:(rec,saved)=>{fsel=saved?KEYSTAR+rec.name:rec.name;tool='furn';tools()}})};
 const _fs=window.furnSel;window.furnSel=function(){_fs();const fb=[...document.querySelectorAll('#tools button')].find(x=>/^Furniture/.test(x.textContent));if(fb)fb.onmouseenter=null};
})();
