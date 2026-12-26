/* Lucid Studio v1.15.0 - 3D build tab (Roblox Studio style, without scripting) */
(function(){
 const VEND=['three.min.js','OrbitControls.js','TransformControls.js','OBJExporter.js','STLExporter.js'];
 let impP=null;const loadImporters=()=>impP||(impP=['GLTFLoader.js','OBJLoader.js','STLLoader.js','PLYLoader.js'].reduce((p,f)=>p.then(()=>new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/'+f;sc.onload=res;sc.onerror=()=>rej(new Error('Could not load '+f));document.head.append(sc)})),Promise.resolve()));
 let vendP=null;const loadVendor=()=>vendP||(vendP=VEND.reduce((p,f)=>p.then(()=>new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/'+f;s.onload=res;s.onerror=()=>rej(new Error('Could not load '+f));document.head.append(s)})),Promise.resolve()));
 const MATS={Plastic:{r:.55,m:0},'Smooth plastic':{r:.2,m:0},Wood:{r:.8,m:0,tex:'wood'},Metal:{r:.32,m:.9},Concrete:{r:.95,m:0,tex:'concrete'},Brick:{r:.9,m:0,tex:'brick'},Glass:{r:.05,m:0,op:.4},Neon:{r:.4,m:0,em:1},Grass:{r:1,m:0,tex:'grass'},Sand:{r:1,m:0,tex:'concrete'},Marble:{r:.18,m:0,tex:'marble'},Fabric:{r:1,m:0,tex:'fabric'},Ice:{r:.08,m:0,op:.65}};
 const SHAPES={block:'Block',ball:'Sphere',cyl:'Cylinder',wedge:'Wedge',cwedge:'Corner wedge',cone:'Cone',human:'Human (scale reference)'},ICON=new Proxy({},{get:(o,k)=>LI(k=='union'?'union3':k=='poly'?'poly':k)});
 const PALETTE=['#a3a2a5','#f2f0ea','#2b2b2e','#c8a06a','#6b4a32','#a5523a','#d9534f','#f0ad4e','#f7d94c','#8fa58b','#4caf50','#2f4468','#4a90d9','#8fb7d8','#9b59b6','#d9a3a3'];
 const DEF_ENV={sky:'#bcd7f2',ground:'#7ea66a',sun:14,grid:true,shadows:true,snap:.25,rsnap:15,ground_on:true,gy:0};
 let T=null; /* three.js namespace once loaded */
 /* ---------- CSG (BSP) for Union / Negate / Intersect ---------- */
 const CSG=(()=>{const EPS=1e-5,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  class Plane{constructor(n,w){this.n=n;this.w=w}static from(a,b,c){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-12)return null;const u=[n[0]/l,n[1]/l,n[2]/l];return new Plane(u,dot(u,a))}
   flip(){this.n=[-this.n[0],-this.n[1],-this.n[2]];this.w=-this.w}
   split(poly,cf,cb,f,b){let pt=0;const ty=[];for(const v of poly.v){const t=dot(this.n,v)-this.w,k=t<-EPS?2:t>EPS?1:0;pt|=k;ty.push(k)}
    if(pt==0){(dot(this.n,poly.plane.n)>0?cf:cb).push(poly)}else if(pt==1)f.push(poly);else if(pt==2)b.push(poly);else{const F=[],Bk=[];for(let i=0;i<poly.v.length;i++){const j=(i+1)%poly.v.length,ti=ty[i],tj=ty[j],vi=poly.v[i],vj=poly.v[j];if(ti!=2)F.push(vi);if(ti!=1)Bk.push(vi);if((ti|tj)==3){const t=(this.w-dot(this.n,vi))/dot(this.n,sub(vj,vi)),v=lerp(vi,vj,t);F.push(v);Bk.push(v)}}if(F.length>=3){const p=mk(F);p&&f.push(p)}if(Bk.length>=3){const p=mk(Bk);p&&b.push(p)}}}}
  const mk=v=>{const pl=Plane.from(v[0],v[1],v[2]);return pl?{v,plane:pl}:null};
  class Node{constructor(p){this.plane=null;this.front=null;this.back=null;this.polys=[];if(p&&p.length)this.build(p)}
   invert(){this.polys.forEach(p=>{p.v.reverse();p.plane.flip()});if(this.plane)this.plane.flip();if(this.front)this.front.invert();if(this.back)this.back.invert();const t=this.front;this.front=this.back;this.back=t}
   clip(polys){if(!this.plane)return polys.slice();let f=[],b=[];polys.forEach(p=>this.plane.split(p,f,b,f,b));if(this.front)f=this.front.clip(f);b=this.back?this.back.clip(b):[];return f.concat(b)}
   clipTo(o){this.polys=o.clip(this.polys);if(this.front)this.front.clipTo(o);if(this.back)this.back.clipTo(o)}
   all(){let p=this.polys.slice();if(this.front)p=p.concat(this.front.all());if(this.back)p=p.concat(this.back.all());return p}
   build(polys){if(!polys.length)return;if(!this.plane)this.plane=new Plane(polys[0].plane.n.slice(),polys[0].plane.w);const f=[],b=[];polys.forEach(p=>this.plane.split(p,this.polys,this.polys,f,b));if(f.length){if(!this.front)this.front=new Node();this.front.build(f)}if(b.length){if(!this.back)this.back=new Node();this.back.build(b)}}}
  const clone=ps=>ps.map(p=>({v:p.v.map(x=>x.slice()),plane:new Plane(p.plane.n.slice(),p.plane.w)}));
  const op=(kind,A,B)=>{const a=new Node(clone(A)),b=new Node(clone(B));
   if(kind=='u'){a.clipTo(b);b.clipTo(a);b.invert();b.clipTo(a);b.invert();a.build(b.all())}
   else if(kind=='s'){a.invert();a.clipTo(b);b.clipTo(a);b.invert();b.clipTo(a);b.invert();a.build(b.all());a.invert()}
   else{a.invert();b.clipTo(a);b.invert();a.clipTo(b);b.clipTo(a);a.build(b.all());a.invert()}
   return a.all()};
  return{op,mk}})();
 /* ---------- helpers ---------- */
 const uid2=()=>'p'+Math.random().toString(36).slice(2,9);
 const r4=v=>Math.round(v*10000)/10000,deg=r=>r*180/Math.PI;
 const env=b=>Object.assign({},DEF_ENV,b.env||{});
 /* ---------- procedural textures ---------- */
 const texCache={};
 function tex(name){if(texCache[name])return texCache[name];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);const rnd=(n)=>Math.random()*n;
  if(name=='wood'){for(let y=0;y<128;y++){const v=215+Math.sin(y*.35+Math.sin(y*.05)*4)*22+rnd(10);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(0,y,128,1)}}
  else if(name=='brick'){g.fillStyle='#e8e8e8';g.fillRect(0,0,128,128);g.fillStyle='#bdbdbd';for(let r=0;r<8;r++){g.fillRect(0,r*16,128,2);const o=r%2?0:16;for(let x=o;x<128+32;x+=32)g.fillRect(x%128,r*16,2,16)}}
  else if(name=='grass'){for(let i=0;i<2500;i++){const v=170+rnd(85);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(rnd(128),rnd(128),2,3)}}
  else if(name=='marble'){g.fillStyle='#f0f0f0';g.fillRect(0,0,128,128);g.strokeStyle='#b8b8b8';for(let i=0;i<6;i++){g.beginPath();let x=rnd(128),y=0;g.moveTo(x,y);for(let k=0;k<10;k++){x+=rnd(14)-7;y+=13;g.lineTo(x,y)}g.stroke()}}
  else if(name=='fabric'){for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){const v=((x+y)/2%4<2?232:210)+rnd(12);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x,y,2,2)}}
  else{for(let i=0;i<4000;i++){const v=185+rnd(70);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(rnd(128),rnd(128),2,2)}}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;return texCache[name]=t}
 /* ---------- geometry ---------- */
 const geoCache={};
 /* a simple person, 1.75 m tall, used to judge how big things are. Built from rounded pieces, then squeezed into a unit box so the part's size sets the person's size */
 let HUMAN_SIZE=null;
 function humanGeo(){const parts=[],add=(g,x,y,z,sx,sy,sz,rz)=>{g=g.toNonIndexed();const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,0,rz||0)),new T.Vector3(sx||1,sy||1,sz||1));g.applyMatrix4(m);parts.push(g)};
  add(new T.SphereGeometry(.105,20,14),0,1.645,0,.92,1.1,1);                       /* head */
  add(new T.CylinderGeometry(.045,.05,.09,12),0,1.52,0);                           /* neck */
  add(new T.CylinderGeometry(.19,.15,.56,20),0,1.22,0,1,1,.6);                     /* chest and belly */
  add(new T.CylinderGeometry(.15,.17,.22,20),0,.84,0,1,1,.62);                      /* hips */
  [-1,1].forEach(k=>{add(new T.CylinderGeometry(.078,.058,.80,14),k*.09,.43,0);       /* legs */
   add(new T.BoxGeometry(.095,.06,.25),k*.09,.03,.05);                                /* feet */
   add(new T.CylinderGeometry(.048,.04,.58,12),k*.245,1.24,0,1,1,1,k*.07);            /* arms */
   add(new T.SphereGeometry(.045,10,8),k*.265,.9,0)});                                /* hands */
  let n=0;parts.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;parts.forEach(g=>{pos.set(g.attributes.position.array,o);nor.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3;g.dispose()});
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<pos.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],pos[i+k]);mx[k]=Math.max(mx[k],pos[i+k])}
  const sz=[0,1,2].map(k=>mx[k]-mn[k]);for(let i=0;i<pos.length;i+=3){for(let k=0;k<3;k++){pos[i+k]=(pos[i+k]-mn[k])/sz[k]-.5;nor[i+k]=nor[i+k]/sz[k]}const l=Math.hypot(nor[i],nor[i+1],nor[i+2])||1;nor[i]/=l;nor[i+1]/=l;nor[i+2]/=l}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));const fr=1.75/sz[1];HUMAN_SIZE=sz.map(v=>Math.round(v*fr*1000)/1000);return g}
 function unitGeo(shape){if(geoCache[shape])return geoCache[shape];let g;
  if(shape=='human'){g=humanGeo();return geoCache[shape]=g}
  if(shape=='ball')g=new T.SphereGeometry(.5,32,20);else if(shape=='cyl')g=new T.CylinderGeometry(.5,.5,1,32);else if(shape=='cone')g=new T.ConeGeometry(.5,1,32);
  else if(shape=='wedge'){const P=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[.5,.5,-.5],[.5,.5,.5]],tri=[[0,2,1],[0,3,2],[1,2,5],[1,5,4],[0,1,4],[3,5,2],[0,4,5],[0,5,3]],pos=[],ctr=[.1,-.2,0];tri.forEach(t=>{const a=P[t[0]],b=P[t[1]],c=P[t[2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],mx=(a[0]+b[0]+c[0])/3-ctr[0],my=(a[1]+b[1]+c[1])/3-ctr[1],mz=(a[2]+b[2]+c[2])/3-ctr[2],o=n[0]*mx+n[1]*my+n[2]*mz>0?t:[t[0],t[2],t[1]];o.forEach(i=>pos.push(...P[i]))});g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()}
  else if(shape=='cwedge'){const A=[-.5,-.5,-.5],Bq=[.5,-.5,-.5],C=[.5,-.5,.5],D=[-.5,-.5,.5],Tp=[-.5,.5,-.5],tri=[[A,Bq,C],[A,C,D],[A,Bq,Tp],[A,D,Tp],[Bq,C,Tp],[C,D,Tp]],ctr=[-.1,-.1,-.1],pos=[];tri.forEach(t=>{const u=[t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]],v=[t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],cx=(t[0][0]+t[1][0]+t[2][0])/3-ctr[0],cy=(t[0][1]+t[1][1]+t[2][1])/3-ctr[1],cz=(t[0][2]+t[1][2]+t[2][2])/3-ctr[2],o=n[0]*cx+n[1]*cy+n[2]*cz>0?t:[t[0],t[2],t[1]];o.forEach(q=>pos.push(...q))});g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()}
  else g=new T.BoxGeometry(1,1,1);return geoCache[shape]=g}
 function b64u8(t){const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
 function partGeo(p){if(p.shape=='mesh'&&p.mesh){const u=b64u8(p.mesh),q=new Int16Array(u.buffer,u.byteOffset,u.byteLength>>1),a=new Float32Array(q.length);for(let i=0;i<q.length;i++)a[i]=q[i]/65534;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.computeVertexNormals();if(p.uv&&p.uvr){const w=b64u8(p.uv),r=new Uint16Array(w.buffer,w.byteOffset,w.byteLength>>1),n=Math.min(r.length>>1,a.length/3),uv=new Float32Array(n*2),[u0,v0,u1,v1]=p.uvr;for(let i=0;i<n;i++){uv[i*2]=u0+r[i*2]/65535*(u1-u0);uv[i*2+1]=v0+r[i*2+1]/65535*(v1-v0)}g.setAttribute('uv',new T.BufferAttribute(uv,2))}return g}
  if(p.shape=='union'){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.geo,3));g.computeVertexNormals();return g}
  if(p.shape=='poly'){const sh=new T.Shape(p.poly.map(q=>new T.Vector2(q[0],-q[1])));const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.rotateX(-Math.PI/2);return g}
  if(p.tex&&(p.shape||'block')=='block'){const g=new T.BoxGeometry(1,1,1),uv=g.attributes.uv,ts=p.texScale||1,d=p.size,f=[[d[2],d[1]],[d[2],d[1]],[d[0],d[2]],[d[0],d[2]],[d[0],d[1]],[d[0],d[1]]];for(let face=0;face<6;face++)for(let i=0;i<4;i++){const k=face*4+i;uv.setXY(k,uv.getX(k)*f[face][0]/ts,uv.getY(k)*f[face][1]/ts)}return g}
  return unitGeo(p.shape||'block')}
 const itg={};function imgTexG(id){if(itg[id])return itg[id];const L=(E&&E.b.textures)||[],e=L.find(x=>x.id==id);if(!e)return null;const t=new T.TextureLoader().load(e.src,()=>{if(E)E.dirty=true});t.flipY=false;t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return itg[id]=t}
 const itc={};function imgTex(id){if(itc[id])return itc[id];const L=(E&&E.b.textures)||[],e=L.find(x=>x.id==id);if(!e)return null;const t=new T.TextureLoader().load(e.src,()=>{if(E)E.dirty=true});t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return itc[id]=t}
 function material(p){const M=MATS[p.mat]||MATS.Plastic,col=new T.Color(p.color||'#a3a2a5');const m=new T.MeshStandardMaterial({color:col,roughness:M.r,metalness:M.m});
  if(M.tex){m.map=tex(M.tex).clone();m.map.needsUpdate=true;const s=p.size||[1,1,1];m.map.repeat.set(Math.max(1,Math.round(Math.max(s[0],s[2])/1.2)),Math.max(1,Math.round(s[1]/1.2)))}
  if(p.tex&&p.shape=='mesh'&&p.uv){const t=imgTexG(p.tex);if(t){m.map=t.clone();m.map.needsUpdate=true}}
  else if(p.tex){const t=imgTex(p.tex);if(t){m.map=t.clone();m.map.needsUpdate=true;m.map.wrapS=m.map.wrapT=T.RepeatWrapping;if((p.shape||'block')!='block'){const s=p.size||[1,1,1],ts=p.texScale||1;m.map.repeat.set(Math.max(1,Math.round(Math.max(s[0],s[2])/ts)),Math.max(1,Math.round(s[1]/ts)))}else m.map.repeat.set(1,1)}}
  if(m.map){const o=p.tOff||[0,0],r=p.tRep||[1,1];m.map.offset.set(o[0]||0,o[1]||0);m.map.repeat.set(m.map.repeat.x*(r[0]||1),m.map.repeat.y*(r[1]||1));m.map.center.set(.5,.5);m.map.rotation=(p.tRot||0)*Math.PI/180;m.map.needsUpdate=true}
  if(M.em){m.emissive=col.clone();m.emissiveIntensity=.9}
  let op=1-(p.tr||0);if(M.op)op*=M.op;if(p.neg){m.color=new T.Color('#e5533d');op=.35}
  if(op<1){m.transparent=true;m.opacity=op;m.depthWrite=false}return m}
 /* little pictures for the Part and Material menus, drawn once with three.js */
 const thumbs={};let TR=null;
 function thumb(kind,name){const key=kind+':'+name;if(thumbs[key])return thumbs[key];try{
  if(!TR){TR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setSize(56,56);TR.setPixelRatio(1);TR.setClearColor(0x000000,0)}
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,20);sc.add(new T.HemisphereLight(0xffffff,0x5a6070,.55));const dl=new T.DirectionalLight(0xffffff,.75);dl.position.set(2,3,2.5);sc.add(dl);
  let mesh;if(kind=='shape'){mesh=new T.Mesh(unitGeo(name),new T.MeshStandardMaterial({color:'#8fa6c4',roughness:.55}));mesh.rotation.y=-.5}else{const PC={Plastic:'#8d9db5','Smooth plastic':'#6f8fc4',Wood:'#c8a06a',Metal:'#c3c8d2',Concrete:'#b0b0b0',Brick:'#b5624a',Glass:'#bfe6f5',Neon:'#39ff88',Grass:'#7ea66a',Sand:'#e3d29c',Marble:'#f2f2f2',Fabric:'#b86a6a',Ice:'#cfeaf5'};mesh=new T.Mesh(new T.SphereGeometry(.5,28,18),material({mat:name,color:PC[name]||'#8d9db5',size:[1,1,1],tr:0}));if(mesh.material.metalness>.35)mesh.material.metalness=.35;if(mesh.material.emissive&&name=='Neon')mesh.material.emissiveIntensity=.35;if(mesh.material.map){mesh.material.map=mesh.material.map.clone();mesh.material.map.repeat.set(2,1.5);mesh.material.map.needsUpdate=true}}
  sc.add(mesh);cam.position.set(1.7,1.25,1.9);cam.lookAt(0,0,0);TR.render(sc,cam);const url=TR.domElement.toDataURL('image/png');mesh.geometry!==unitGeo(name)&&mesh.geometry.dispose();return thumbs[key]=url}catch(e){return''}}
 /* ---------- the editor ---------- */
 let E=null; /* current editor instance */
 window.__build3d=()=>E;window.__b3vendor=()=>loadVendor();window.__b3rb=a=>readBack(a);window.__b3re=()=>rebuildAll();
 function teardown(){if(!E)return;try{const H=window.__d3h||(window.__d3h=new Map());if(E.b&&E.b.id&&(E.undo.length||E.redo.length)){H.delete(E.b.id);H.set(E.b.id,{undo:E.undo,redo:E.redo,ist:E.ist});while(H.size>8)H.delete(H.keys().next().value)}}catch(e){}try{cancelAnimationFrame(E.raf);removeEventListener('keydown',E.key,true);if(E.lb)removeEventListener('pointerdown',E.lb,true);removeEventListener('keyup',E.keyup,true);E.ro&&E.ro.disconnect();try{E.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(x=>{['map','normalMap','roughnessMap','bumpMap'].forEach(k=>x[k]&&x[k].dispose&&x[k].dispose());x.dispose()})})}catch(e){}E.renderer.dispose();E.renderer.forceContextLoss&&E.renderer.forceContextLoss()}catch(e){}E=null}
 const _show=window.show;
 window.show=function(){if(B().type=='build'){teardown();tabs();tools();showBuild();return}teardown();return _show.apply(this,arguments)};
 const _tools=window.tools;window.tools=function(){if(B().type=='build')return buildTools();return _tools.apply(this,arguments)};
 const _addTab=window.addTab;window.addTab=function(type){if(type!='build')return _addTab.apply(this,arguments);const n=S.boards.filter(b=>b.type=='build').length+1;S.boards.push({id:uid(),name:'3D Build '+n,type:'build',parts:[],models:[],env:{}});S.cur=S.boards.length-1;hist=[];save();show()};
 function showBuild(){const m=$('#main');m.innerHTML='<div id="b3"><div id="b3v"><div id="b3msg" style="padding:20px">Loading 3D...</div></div><div id="b3r"><div id="b3e"><h4>Explorer<button id="b3nf" class="b3nf" title="New folder">+ Folder</button></h4><div id="b3el"></div></div><div id="b3p"><h4>Properties</h4><div id="b3pl"></div></div></div></div>';
  loadVendor().then(()=>{T=THREE;if(B().type!='build'||!$('#b3v'))return;init(B())}).catch(e=>{const x=$('#b3msg');if(x)x.textContent='Could not start 3D: '+e.message})}
 /* ---------- scene setup ---------- */
 function init(b){b.parts=b.parts||[];b.models=b.models||[];b.env=Object.assign({},DEF_ENV,b.env||{});
  const host=$('#b3v');host.innerHTML='';const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;host.append(renderer.domElement);host.addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files'))e.preventDefault()});host.addEventListener('drop',e=>{const fl=e.dataTransfer&&e.dataTransfer.files,f=fl&&fl[0];if(!f||!/\.(glb|gltf|obj|stl|ply|dxf)$/i.test(f.name))return;e.preventDefault();if(/\.dxf$/i.test(f.name))importPlanFiles(fl);else importModel(f)});renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.05,2000),hemi=new T.HemisphereLight(0xffffff,0x888888,.6),sun=new T.DirectionalLight(0xffffff,1);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=200;sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
  scene.add(hemi,sun,sun.target);
  const ground=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshStandardMaterial({color:b.env.ground,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.y=-.002;scene.add(ground);
  const grid=new T.GridHelper(200,200,0x000000,0x000000);grid.material.transparent=true;grid.material.opacity=.14;scene.add(grid);
  const orbit=new T.OrbitControls(camera,renderer.domElement);orbit.mouseButtons={LEFT:-1,MIDDLE:T.MOUSE.PAN,RIGHT:-1};orbit.zoomSpeed=1.1;orbit.maxPolarAngle=Math.PI*.99;orbit.screenSpacePanning=true;
  const cam=b.cam||{p:[8,7,10],t:[0,.5,0]};camera.position.fromArray(cam.p);orbit.target.fromArray(cam.t);orbit.update();
  const tc=new T.TransformControls(camera,renderer.domElement);scene.add(tc);const pivot=new T.Object3D();scene.add(pivot);
  E={b,renderer,scene,camera,hemi,sun,ground,grid,orbit,tc,pivot,meshes:new Map(),sel:[],tool:'select',space:'world',undo:[],redo:[],dirty:true,keys:{},clip:[],rmb:false};try{const h=window.__d3h&&window.__d3h.get(b.id);if(h){E.undo=h.undo;E.redo=h.redo;E.ist=h.ist}}catch(e){}
  tc.addEventListener('dragging-changed',e=>{orbit.enabled=!e.value;E.dragging=e.value});
  orbit.addEventListener('change',()=>{E.dirty=true;b.cam={p:camera.position.toArray().map(r4),t:orbit.target.toArray().map(r4)}});
  tc.addEventListener('change',()=>{E.dirty=true});
  tc.addEventListener('mouseDown',()=>{E.pre=snapshot();if(E.sel.length>1)startMulti();cStart()});
  tc.addEventListener('objectChange',()=>{if(E.sel.length>1)stepMulti();cFix();readBack(false);props()});
  tc.addEventListener('mouseUp',()=>{E.c=null;if(E.pre){pushUndo(E.pre);E.pre=null}readBack(true);props();save()});
  const ro=new ResizeObserver(()=>resize());ro.observe(host);E.ro=ro;resize();
  pointerSetup(host);
  E.key=keydown;E.keyup=e=>{const n=e.key==' '?'space':e.key=='Control'?'ctrl':e.key.toLowerCase();if(E)delete E.keys[n]};addEventListener('keydown',E.key,true);addEventListener('keyup',E.keyup,true);
  if(b.link)syncPlan(b,true);
  rebuildAll();lighting();applySnap();setTool('select');explorer();props();buildTools();sidePanel();loop()}
 function resize(){const h=$('#b3v');if(!h||!E)return;const w=h.clientWidth,hh=h.clientHeight;E.renderer.setSize(w,hh,false);E.camera.aspect=w/Math.max(1,hh);E.camera.updateProjectionMatrix();E.dirty=true}
 function loop(){if(!E)return;const k=E.keys;if(E.rmb&&Object.keys(k).length){const sp=(k.ctrl?3:k.alt?.25:1)*.12,d=new T.Vector3();E.camera.getWorldDirection(d);const r=new T.Vector3().crossVectors(d,E.camera.up).normalize(),mv=new T.Vector3();
   if(k.w)mv.add(d);if(k.s)mv.sub(d);if(k.d)mv.add(r);if(k.a)mv.sub(r);if(k.e||k.space)mv.y+=1;if(k.q||k.shift)mv.y-=1;mv.multiplyScalar(sp);E.camera.position.add(mv);E.orbit.target.add(mv);E.orbit.update();E.dirty=true}
  if(E.dirty){E.dirty=false;updateScaleHandles();E.renderer.render(E.scene,E.camera)}E.raf=requestAnimationFrame(loop)}
 function lighting(){const e=E.b.env,h=((e.sun%24)+24)%24,el=Math.sin((h-6)/12*Math.PI),az=(h-6)/12*Math.PI;const pos=new T.Vector3(Math.cos(az)*50,Math.max(el,.03)*60+3,30);E.sun.position.copy(pos);E.sun.intensity=Math.max(.04,el)*.85;E.sun.castShadow=!!e.shadows&&el>.02;
  const f=Math.max(0,Math.min(1,el*3+.15)),sky=new T.Color('#0b1020').lerp(new T.Color(e.sky),f);if(el>0&&el<.3)sky.lerp(new T.Color('#f2a35e'),(.3-el)/.3*.5);E.scene.background=sky;E.hemi.color.copy(sky).lerp(new T.Color('#ffffff'),.5);E.hemi.intensity=.18+.32*Math.max(0,el);
  E.ground.material.color.set(e.ground);E.ground.position.y=(e.gy||0)-.002;E.grid.position.y=(e.gy||0)+.001;E.ground.visible=!!e.ground_on;E.grid.visible=!!e.grid;E.renderer.shadowMap.enabled=true;E.dirty=true}
 function applySnap(){const s=E.b.env.snap||0,rs=E.b.env.rsnap!==undefined?(+E.b.env.rsnap||0):(s?(s>=1?45:s>=.5?15:5):0);E.tc.setTranslationSnap(s||null);E.tc.setRotationSnap(rs?T.MathUtils.degToRad(rs):null);E.tc.setScaleSnap(s?Math.max(.01,s):null);E.dirty=true}
 /* ---------- meshes ---------- */
 function makeMesh(p){const g0=partGeo(p),m=new T.Mesh(g0,material(p));m.userData.own=!Object.values(geoCache).includes(g0);m.userData.id=p.id;m.castShadow=!p.neg&&(MATS[p.mat]||{}).op==null;m.receiveShadow=true;m.rotation.order='YXZ';m.position.fromArray(p.pos);m.rotation.set(T.MathUtils.degToRad(p.rot[0]),T.MathUtils.degToRad(p.rot[1]),T.MathUtils.degToRad(p.rot[2]));m.scale.fromArray(p.size);m.visible=!p.hide;return m}
 function rebuildAll(){E.meshes.forEach(m=>{E.scene.remove(m);disposeMesh(m)});E.meshes.clear();E.b.parts.forEach(p=>{const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m)});E.dirty=true}
 function disposeMesh(m){if(m.userData.edge){m.remove(m.userData.edge)}if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose()}if(m.geometry&&(m.userData.own))m.geometry.dispose()}
 function refreshPart(p){const old=E.meshes.get(p.id);if(old){E.scene.remove(old);disposeMesh(old)}const m=makeMesh(p);if(p.shape=='union'||p.shape=='poly')m.userData.own=1;E.scene.add(m);E.meshes.set(p.id,m);if(E.sel.includes(p.id))outline();E.dirty=true;return m}
 const part=id=>E.b.parts.find(p=>p.id==id);
 function snapshot(){const st=E.ist||(E.ist={a:[],m:new Map(),o:new Map()});
  return JSON.stringify({parts:E.b.parts,models:E.b.models,folders:E.b.folders||[]},function(k,v){if((k=='mesh'||k=='uv')&&typeof v=='string'&&v.length>64){let i=st.m.get(v);if(i===undefined){i=st.a.length;st.a.push(v);st.m.set(v,i)}return '\u0001S'+i}
   if((k=='geo'||k=='poly')&&Array.isArray(v)&&v.length>64){let i=st.o.get(v);if(i===undefined){i=st.a.length;st.a.push(v);st.o.set(v,i)}return '\u0001S'+i}return v})}
 function unsnap(s){const st=E.ist;return JSON.parse(s,(k,v)=>typeof v=='string'&&v.charCodeAt(0)==1&&st?(Array.isArray(st.a[+v.slice(2)])?st.a[+v.slice(2)].slice():st.a[+v.slice(2)]):v)}
 const lockedSel=(ids)=>(ids||E.sel).some(id=>{const p=part(id);return p&&p.locked});
 const lockMsg=()=>{try{stat('Locked parts can be selected but not edited. Unlock them first (Ctrl+L).')}catch(e){}};
 function pushUndo(s){E.undo.push(s||snapshot());E.redo=[];let n=0;for(let i=E.undo.length-1;i>=0;i--){n+=E.undo[i].length;if(n>6e8){E.undo.splice(0,i+1);break}}}
 function restore(s){const d=unsnap(s);E.b.parts=d.parts;E.b.models=d.models;E.b.folders=d.folders||[];E.sel=E.sel.filter(id=>part(id));rebuildAll();select(E.sel);explorer();save()}
 function undo(){if(!E.undo.length)return;E.redo.push(snapshot());restore(E.undo.pop())}
 function redo(){if(!E.redo.length)return;E.undo.push(snapshot());restore(E.redo.pop())}
 function readBack(final){E.sel.forEach(id=>{const m=E.meshes.get(id),p=part(id);if(!m||!p)return;p.pos=m.position.toArray().map(r4);const q=new T.Euler().setFromQuaternion(m.quaternion,'YXZ');p.rot=[deg(q.x),deg(q.y),deg(q.z)].map(v=>r4(v));if(Math.abs(Math.abs(p.rot[0])-180)<.01&&Math.abs(Math.abs(p.rot[2])-180)<.01){const y=180-p.rot[1];p.rot=[0,r4(y>180?y-360:y<-180?y+360:y),0]} /* a plain turn past 90 degrees comes out of Euler as [180,y,180]; keep it a plain turn so the floor plan reads the right heading */p.size=m.scale.toArray().map(r4);if(final&&E.b.env.snap&&E.tool=='scale'){const s=Math.max(.05,E.b.env.snap/4);p.size=p.size.map(v=>Math.max(.05,Math.round(v/s)*s))}});if(final){E.sel.forEach(id=>{const p=part(id);if(p)refreshPart(p)});attachGizmo()}}

 /* ---------- Collisions (like Roblox Studio): a part you move, turn or resize stops where it touches another part ---------- */
 const CEPS=.004;
 function cBox(m){m.updateMatrixWorld(true);const me=m.matrixWorld,g=m.geometry;let bb=null;if(g){if(!g.boundingBox)g.computeBoundingBox();bb=g.boundingBox}
  if(!bb||!isFinite(bb.min.x)){const b=new T.Box3().setFromObject(m);if(b.isEmpty())return null;const c=b.getCenter(new T.Vector3()),h=b.getSize(new T.Vector3()).multiplyScalar(.5);return{c,a:[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)],h:[h.x,h.y,h.z]}}
  const c=bb.getCenter(new T.Vector3()).applyMatrix4(me),e=me.elements,a=[new T.Vector3(e[0],e[1],e[2]),new T.Vector3(e[4],e[5],e[6]),new T.Vector3(e[8],e[9],e[10])],sz=bb.getSize(new T.Vector3()),h=[];
  a.forEach((v,i)=>{const l=v.length()||1;h.push(Math.max(0,sz.getComponent(i)*.5*l-CEPS));v.divideScalar(l)});return{c,a,h}}
 function cOverlap(A,B){const d=new T.Vector3().subVectors(B.c,A.c);const R=A.a.map(x=>B.a.map(y=>x.dot(y))),AR=R.map(r=>r.map(Math.abs));const dA=A.a.map(x=>d.dot(x)),a=A.h,b=B.h,eps=1e-6;
  for(let i=0;i<3;i++){if(Math.abs(dA[i])>a[i]+b[0]*AR[i][0]+b[1]*AR[i][1]+b[2]*AR[i][2])return false}
  for(let j=0;j<3;j++){const dj=Math.abs(d.dot(B.a[j]));if(dj>b[j]+a[0]*AR[0][j]+a[1]*AR[1][j]+a[2]*AR[2][j])return false}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const i1=(i+1)%3,i2=(i+2)%3,j1=(j+1)%3,j2=(j+2)%3;const ra=a[i1]*(AR[i2][j]+eps)+a[i2]*(AR[i1][j]+eps),rb=b[j1]*(AR[i][j2]+eps)+b[j2]*(AR[i][j1]+eps);if(Math.abs(dA[i2]*R[i1][j]-dA[i1]*R[i2][j])>ra+rb)return false}
  return true}
 const cOn=()=>!!(E&&E.b&&E.b.env&&E.b.env.collide);
 function cState(){return E.sel.map(id=>{const m=E.meshes.get(id);return{m,p:m.position.clone(),q:m.quaternion.clone(),s:m.scale.clone()}})}
 function cStart(){E.c=null;if(!cOn()||!E.sel.length)return;const sel=new Set(E.sel),sb=E.sel.map(id=>E.meshes.get(id)).filter(Boolean).map(cBox).filter(Boolean),obs=[];
  E.meshes.forEach((m,id)=>{if(sel.has(id)||!m.visible)return;const p=part(id);if(!p||p.hide||p.nocol||p.neg)return;const bx=cBox(m);if(!bx)return;if(sb.some(x=>cOverlap(x,bx)))return;/* already inside it: free to pull out */obs.push(bx)});
  E.c={ok:cState(),obs}}
 function cHit(){const c=E.c;if(!c.obs.length)return false;for(const id of E.sel){const m=E.meshes.get(id);if(!m)continue;const A=cBox(m);if(!A)continue;for(const o of c.obs){if(A.c.distanceTo(o.c)>A.h.reduce((x,y)=>x+y,0)+o.h.reduce((x,y)=>x+y,0))continue;if(cOverlap(A,o))return true}}return false}
 function cSet(a,b,t){a.forEach((x,i)=>{const y=b[i];x.m.position.lerpVectors(x.p,y.p,t);x.m.quaternion.copy(x.q).slerp(y.q,t);x.m.scale.lerpVectors(x.s,y.s,t)})}
 function cFix(){const c=E.c;if(!c||!cOn())return;const cur=cState();
  /* walk from the last good spot to where the mouse is, so a fast drag cannot jump through a thin wall */
  let far=0;cur.forEach((y,i)=>{const x=c.ok[i];far=Math.max(far,x.p.distanceTo(y.p)+x.q.angleTo(y.q)*Math.max(x.s.x,x.s.y,x.s.z)+x.s.distanceTo(y.s))});
  const steps=Math.min(60,Math.max(1,Math.ceil(far/.15)));let lo=0,hi=1,hitAt=-1;
  for(let i=1;i<=steps;i++){cSet(c.ok,cur,i/steps);if(cHit()){hitAt=i;break}}
  if(hitAt<0){cSet(c.ok,cur,1);c.ok=cur;return}
  lo=(hitAt-1)/steps;hi=hitAt/steps;for(let i=0;i<9;i++){const mid=(lo+hi)/2;cSet(c.ok,cur,mid);if(cHit())hi=mid;else lo=mid}cSet(c.ok,cur,lo);
  const same=cur.every((y,i)=>y.q.angleTo(c.ok[i].q)<1e-5&&y.s.distanceTo(c.ok[i].s)<1e-5);
  if(same){/* slide along what it hit, one direction at a time */let base=cState();[0,2,1].forEach(ax=>{let l=0,h=1;const tgt=cur.map(y=>y.p.getComponent(ax)),st=base.map(x=>x.p.getComponent(ax)),put=t=>base.forEach((x,i)=>x.m.position.setComponent(ax,st[i]+(tgt[i]-st[i])*t));const dist=Math.max(...tgt.map((v,i)=>Math.abs(v-st[i]))),n=Math.min(40,Math.max(1,Math.ceil(dist/.15)));let hi2=-1;for(let k=1;k<=n;k++){put(k/n);if(cHit()){hi2=k;break}}if(hi2<0){put(1);base=cState();return}l=(hi2-1)/n;h=hi2/n;for(let i=0;i<8;i++){const mid=(l+h)/2;put(mid);if(cHit())h=mid;else l=mid}put(l);base=cState()})}
  c.ok=cState()}
 function toggleCollide(){const e=E.b.env;e.collide=!e.collide;E.c=null;const b=document.querySelector('#tools [data-col]');if(b)b.classList.toggle('on',!!e.collide);try{toastMsg('Collisions '+(e.collide?'on: parts stop when they touch another part':'off'))}catch(x){}save()}
 /* ---------- multi-select pivot ---------- */
 function startMulti(){E.pivot.updateMatrixWorld(true);const inv=new T.Matrix4().copy(E.pivot.matrixWorld).invert();E.rel=E.sel.map(id=>{const m=E.meshes.get(id);m.updateMatrixWorld(true);return new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)})}
 function stepMulti(){E.pivot.updateMatrix();E.sel.forEach((id,i)=>{const m=E.meshes.get(id),M=new T.Matrix4().multiplyMatrices(E.pivot.matrix,E.rel[i]);M.decompose(m.position,m.quaternion,m.scale)})}
 /* ---------- selection ---------- */
 function select(ids,keep){E.sel=ids.filter((x,i)=>ids.indexOf(x)==i&&part(x));outline();attachGizmo();explorer();props();E.dirty=true;buildToolsState();sidePanel()}
 /* Explorer and Properties only show while parts are selected, or when pinned open with the Panels button */
 function sidePanel(){const b=$('#b3');if(!b||!E)return;b.classList.toggle('pn',!!(E.pin||E.sel.length));const bt=document.querySelector('#tools [data-pn]');if(bt)bt.classList.toggle('on',!!E.pin)}
 function outline(){E.meshes.forEach(m=>{if(m.userData.edge){m.remove(m.userData.edge);m.userData.edge.geometry.dispose();m.userData.edge=null}});E.sel.forEach(id=>{const m=E.meshes.get(id);if(!m)return;const l=new T.LineSegments(new T.EdgesGeometry(m.geometry,20),new T.LineBasicMaterial({color:0x0d9dff,depthTest:false,transparent:true}));l.renderOrder=999;m.add(l);m.userData.edge=l})}
 function attachGizmo(){const tc=E.tc;scaleHandles();if(!E.sel.length||E.tool=='select'||E.tool=='ruler'||DRAW[E.tool]||lockedSel()||(E.tool=='scale'&&E.sel.length==1&&E.sh)){tc.detach();E.dirty=true;return}tc.setMode(E.tool=='move'?'translate':E.tool=='rotate'?'rotate':'scale');tc.setSpace(E.sel.length>1?'world':E.space);
  if(E.sel.length==1){tc.attach(E.meshes.get(E.sel[0]))}else{const c=new T.Box3();E.sel.forEach(id=>c.expandByObject(E.meshes.get(id)));const v=new T.Vector3();c.getCenter(v);E.pivot.position.copy(v);E.pivot.rotation.set(0,0,0);E.pivot.scale.set(1,1,1);E.pivot.updateMatrix();tc.attach(E.pivot)}
  tc.size=.9;E.dirty=true}

 /* ---------- Roblox-style scale: grab a face and only that face moves ---------- */
 function scaleHandles(){if(E.sh){E.sh.forEach(h=>{E.scene.remove(h);h.geometry.dispose();h.material.dispose()});E.sh=null}
  if(E.tool!='scale'||E.sel.length!=1||!E.meshes.get(E.sel[0])||lockedSel())return;
  E.sh=[];[[0,1,0xe03030],[0,-1,0xe03030],[1,1,0x30b030],[1,-1,0x30b030],[2,1,0x3070e0],[2,-1,0x3070e0]].forEach(([ax,sg,col])=>{const h=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:col,depthTest:false,transparent:true}));h.renderOrder=1001;h.userData.sh={ax,sg};E.scene.add(h);E.sh.push(h)});updateScaleHandles()}
 function updateScaleHandles(){if(!E.sh)return;const m=E.meshes.get(E.sel[0]);if(!m){return}m.updateMatrixWorld(true);E.sh.forEach(h=>{const {ax,sg}=h.userData.sh,v=new T.Vector3();v.setComponent(ax,sg*.5);v.applyMatrix4(m.matrixWorld);h.position.copy(v);h.scale.setScalar(E.camera.position.distanceTo(v)*.022)})}
 function startScaleDrag(e,ray){if(!E.sh)return null;const hit=ray.intersectObjects(E.sh,false);if(!hit.length)return null;const {ax,sg}=hit[0].object.userData.sh,id=E.sel[0],m=E.meshes.get(id),p=part(id);
  const dir=new T.Vector3();dir.setComponent(ax,1);dir.applyQuaternion(m.quaternion).normalize();const org=m.position.clone(),face=dir.clone().multiplyScalar(sg);
  const along=r=>{const w0=r.origin.clone().sub(org),b=r.direction.dot(dir),d=r.direction.dot(w0),ee=dir.dot(w0),den=1-b*b;return den<1e-6?0:(ee-b*d)/den};
  cStart();return {ax,sg,id,p,m,dir,face,org,size0:p.size.slice(),t0:along(ray.ray),along,pre:snapshot(),sym:e.ctrlKey}}
 function doScaleDrag(d,ray){const t=d.along(ray.ray),delta=(t-d.t0)*d.sg;let ns=Math.max(.05,d.size0[d.ax]+delta);const sn=E.b.env.snap||0;if(sn){const q=Math.max(.01,sn);ns=Math.max(.05,d.size0[d.ax]+Math.round(delta/q)*q)}
  const grow=ns-d.size0[d.ax];d.m.scale.setComponent(d.ax,ns);if(d.sym){d.m.scale.setComponent(d.ax,d.size0[d.ax]+grow*2);d.m.position.copy(d.org)}else d.m.position.copy(d.org).addScaledVector(d.face,grow/2);
  cFix();readBack(false);updateScaleHandles();E.dirty=true;props()}
 const DRAW={wall:1,door:1,win:1,stairs:1};
 function setTool(t){E.tool=t;if(t!='ruler'&&E.rulerClear)E.rulerClear();attachGizmo();buildToolsState();const m=$('#b3v');if(m)m.style.cursor=(DRAW[t]||t=='ruler')?'crosshair':''}
 const modelOf=p=>p.model?E.b.models.find(m=>m.id==p.model):null;
 function expandModels(ids){const out=new Set(ids);ids.forEach(id=>{const p=part(id);if(p&&p.model)E.b.parts.forEach(q=>{if(q.model==p.model)out.add(q.id)})});return[...out]}
 /* ---------- pointer: click select, box select, drag on ground ---------- */
 function pointerSetup(host){const el=E.renderer.domElement,ray=new T.Raycaster(),box=document.createElement('div');box.style.cssText='position:absolute;border:1px solid #0d9dff;background:#0d9dff22;pointer-events:none;display:none;z-index:5';host.style.position='relative';host.append(box);
  const ndc=e=>{const r=el.getBoundingClientRect();return new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1)};
  const pick=e=>{ray.setFromCamera(ndc(e),E.camera);const ms=[];E.meshes.forEach((m,id)=>{const p=part(id);if(p&&!p.hide)ms.push(m)});const h=ray.intersectObjects(ms,false);return h.length?h[0]:null};
  let st=null;
  el.addEventListener('contextmenu',e=>e.preventDefault());
  /* OrbitControls grabs the pointer on every button, which pins the cursor inside the viewer during a right-drag. Ignore its grab for the right button. */
  let lastBtn=0;const _lb=e=>{lastBtn=e.button};addEventListener('pointerdown',_lb,true);E.lb=_lb;const _spc=el.setPointerCapture.bind(el);el.setPointerCapture=id=>{if(lastBtn==2)return;_spc(id)};
  /* Studio style: right-drag turns the camera where it stands. Listens on the window, so the mouse is never captured. */
  /* right-click (no drag) on a part: choose whether it also shows in the 2D plan */
  const planFurn=p=>{const pl=S.boards.find(x=>x.id==E.b.link&&x.type=='plan');if(!pl||!p.ref||p.ref.k!='f')return null;for(const lv of (pl.lv||[pl])){const f=(lv.furn||[]).find(o=>o.id==p.ref.id);if(f)return f}return null};
  /* one menu for the 3D view and the Explorer */
  function partItems(id){const p=part(id);if(!p)return[];const f=planFurn(p),ids=E.sel.length?E.sel:[id],one=ids.length==1,items=[];
   const sp=ids.map(part).filter(Boolean),anyMdl=sp.some(q=>q.model),isU=one&&p.src;
   items.push({t:'Save piece',f:()=>savePiece()});
   items.push({sep:1});
   items.push({t:'Material',sub:Object.keys(MATS).map(m=>({t:m,img:thumb('mat',m),f:()=>{pushUndo();setProp('mat',m,ids);props()}}))});
   items.push({t:'Color',sub:[{t:'Pick a color...',f:()=>colorDialog(p.color||'#a3a2a5',c=>{pushUndo();setProp('color',c,ids);props()})}].concat(PALETTE.slice(0,12).map(c=>({t:c,sw:c,f:()=>{pushUndo();setProp('color',c,ids);props()}})))});
   items.push({sep:1});
   if(sp.length&&!sp.some(q=>q.gen)){const fl=E.b.folders||[],home=sp.map(q=>{const m=q.model&&E.b.models.find(x=>x.id==q.model);return(m?m.folder:q.folder)||''});
    items.push({t:'Move to folder',sub:[{t:'New folder...',f:()=>newFolder('',true)},{sep:1},{t:'Workspace (no folder)',f:()=>moveTo(ids,'')}].concat(fl.map(f=>({t:fPath(f.id),f:()=>moveTo(ids,f.id)})))});items.push({sep:1})}
   if(ids.length>1)items.push({t:'Group',f:()=>group()});
   if(anyMdl)items.push({t:'Ungroup',f:()=>ungroup()});
   if(ids.length>1){items.push({t:'Union',f:()=>csg('u')});items.push({t:'Intersect',f:()=>csg('i')})}
   if(isU)items.push({t:'Split union',f:()=>separate()});
   items.push({t:sp.every(q=>q.neg)?'Stop negating':'Negate (cuts when you Union)',f:()=>negateSel()});
   items.push({sep:1});
   items.push({t:'Duplicate',f:()=>dup()});
   if(one)items.push({t:'Rename...',f:async()=>{const n=await askText('Rename',p.name);if(n){p.name=n;explorer();props();save()}}});
   items.push({t:sp.every(q=>q.locked)?'Unlock':'Lock',f:()=>lockSel()});
   items.push({t:sp.every(q=>q.hide)?'Show in 3D':'Hide in 3D',f:()=>{const v=!sp.every(q=>q.hide);sp.forEach(q=>{q.hide=v;const m=E.meshes.get(q.id);if(m)m.visible=!v});E.dirty=true;explorer();save()}});
   if(f)items.push({t:f.h2?'Show in the 2D plan':'Hide in 2D',f:()=>{if(f.h2)delete f.h2;else f.h2=1;save();if(window.stat)stat(f.h2?'Hidden from the 2D plan':'Showing in the 2D plan again')}});
   else if(!p.gen)items.push({t:p.noplan?'Show in the 2D plan':'Hide in 2D',f:()=>{const v=!p.noplan;sp.forEach(q=>{if(!q.gen){if(v)q.noplan=1;else delete q.noplan}});save();if(window.stat)stat(v?'Kept out of the 2D plan':'Allowed in the 2D plan')}});
   items.push({sep:1});
   items.push({t:'Delete',f:()=>deleteSel()});
   return items}
  function partMenu(e){const h=pick(e);if(!h)return;const id=h.object.userData.id,p=part(id);if(!p)return;if(!E.sel.includes(id))select(expandModels([id]));
   showMenu(e.clientX,e.clientY,partItems(id))}
  E.partItems=partItems;
  /* distance ruler: click two points, it draws a line and tells you how far apart they are */
  {const rl={objs:[],a:null,b:null},rc=new T.Raycaster(),clear=()=>{rl.objs.forEach(o=>{E.scene.remove(o);if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});rl.objs=[];rl.a=rl.b=null;E.dirty=true};E.rulerClear=clear;
   const pt=e=>{const r=el.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),E.camera);const ms=[];E.meshes.forEach((m,id)=>{const p=part(id);if(p&&!p.hide)ms.push(m)});const h=rc.intersectObjects(ms,false)[0];let p;
    if(h){p=h.point.clone();const b=new T.Box3().setFromObject(h.object),best={d:.25,v:null};[b.min.x,b.max.x].forEach(x=>[b.min.y,b.max.y].forEach(y=>[b.min.z,b.max.z].forEach(z=>{const c=new T.Vector3(x,y,z),d=c.distanceTo(p);if(d<best.d){best.d=d;best.v=c}})));if(best.v)p=best.v}
    else{const q=new T.Vector3();if(!rc.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-(E.b.env.gy||0)),q))return null;p=q}return p};
   const dot=p=>{const m=new T.Points(new T.BufferGeometry().setFromPoints([p]),new T.PointsMaterial({color:0xe5533d,size:11,sizeAttenuation:false,depthTest:false}));m.renderOrder=999;E.scene.add(m);rl.objs.push(m)};
   const label=(a,b)=>{const d=a.distanceTo(b),h=Math.hypot(b.x-a.x,b.z-a.z),txt=U.fmt(d),sub=Math.abs(b.y-a.y)>.01&&h>.01?'flat '+U.fmt(h)+'  |  up '+U.fmt(Math.abs(b.y-a.y)):'',c=document.createElement('canvas');c.width=360;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(20,20,24,.86)';g.beginPath();g.roundRect?g.roundRect(4,4,352,88,14):g.rect(4,4,352,88);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='700 38px Inter,Segoe UI,sans-serif';g.fillText(txt,180,sub?48:62);if(sub){g.font='400 20px Inter,Segoe UI,sans-serif';g.fillStyle='#ccc';g.fillText(sub,180,78)}
    const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,sizeAttenuation:false}));sp.scale.set(.2,.0533,1);sp.center.set(.5,-.4);sp.position.copy(a).add(b).multiplyScalar(.5);sp.renderOrder=1000;E.scene.add(sp);rl.objs.push(sp);try{stat('Distance: '+txt)}catch(x){}};
   el.addEventListener('pointerdown',e=>{if(E.tool!='ruler'||e.button!=0)return;e.stopImmediatePropagation();e.preventDefault();const p=pt(e);if(!p)return;
    if(!rl.a||rl.b){clear();rl.a=p;dot(p)}else{rl.b=p;dot(p);const dd=rl.a.distanceTo(p),ln=new T.Mesh(new T.CylinderGeometry(1,1,1,8),new T.MeshBasicMaterial({color:0xe5533d,depthTest:false}));{const mid=rl.a.clone().add(p).multiplyScalar(.5),r=Math.max(.004,E.camera.position.distanceTo(mid)*.0035);ln.position.copy(mid);ln.scale.set(r,Math.max(dd,1e-4),r);ln.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.clone().sub(rl.a).normalize())}ln.renderOrder=998;E.scene.add(ln);rl.objs.push(ln);label(rl.a,p)}E.dirty=true},true)}
  const look=e=>{
   const off=E.orbit.target.clone().sub(E.camera.position),len=Math.max(off.length(),4),sp=new T.Spherical().setFromVector3(off);sp.theta-=e.movementX*.0045;sp.phi=Math.max(.06,Math.min(Math.PI-.06,sp.phi+e.movementY*.0045));sp.radius=len;off.setFromSpherical(sp);E.orbit.target.copy(E.camera.position).add(off);E.orbit.update();E.dirty=true};
  el.addEventListener('pointerdown',e=>{if(e.button==2){E.rmb=true;let locked=false,moved=0,first=true;const t0=performance.now(),mv=ev=>{if(first){first=false;return}moved+=Math.abs(ev.movementX||0)+Math.abs(ev.movementY||0);if(document.pointerLockElement!==el&&!(ev.buttons&2)){if(performance.now()-t0>300&&(ev.movementX||ev.movementY))end();return}look(ev)},up=ev=>{if(ev.button==2){const click=moved<8;end();if(click)try{partMenu(e)}catch(x){console.error(x)}}},lc=()=>{if(document.pointerLockElement===el){locked=true;return}if(locked){locked=false;end()}},end=()=>{E.rmb=false;E.keys={};E.lockTried=false;removeEventListener('mousemove',mv,true);removeEventListener('pointerup',up,true);removeEventListener('mouseup',up,true);removeEventListener('blur',end);document.removeEventListener('pointerlockchange',lc);try{if(document.pointerLockElement===el)document.exitPointerLock()}catch(x){}};
   /* Roblox style: the mouse is locked to the viewer while you look around, so it can go on turning without leaving the window */
   try{document.addEventListener('pointerlockchange',lc);E.lockTried=true;const pr=el.requestPointerLock({unadjustedMovement:true});if(pr&&pr.catch)pr.catch(()=>{try{el.requestPointerLock()}catch(x){}})}catch(x){}
   
   addEventListener('mousemove',mv,true);addEventListener('pointerup',up,true);addEventListener('mouseup',up,true);addEventListener('blur',end);return}if(e.button!=0)return;if(DRAW[E.tool]){startDraw(e);return}if(E.tool=='scale'&&E.sh){ray.setFromCamera(ndc(e),E.camera);const sd=startScaleDrag(e,ray);if(sd){st={x:e.clientX,y:e.clientY,scale:sd,moved:true};el.setPointerCapture(e.pointerId);return}}if(E.tc.axis!=null&&E.tool!='select')return;
   const h=pick(e);st={x:e.clientX,y:e.clientY,h,moved:false,shift:e.shiftKey||e.ctrlKey||e.metaKey,single:e.shiftKey&&!e.ctrlKey&&!e.metaKey,alt:e.altKey};
   if(h){const id=h.object.userData.id,p=part(id);let ids=(st.alt||st.single)?[id]:expandModels([id]);if(st.shift){const has=E.sel.includes(id);select(has?E.sel.filter(x=>!ids.includes(x)):E.sel.concat(ids))}else if(!E.sel.includes(id))select(ids);
    if(E.tool=='select'&&E.sel.includes(id)&&!lockedSel()){st.drag={plane:new T.Plane(new T.Vector3(0,1,0),-h.point.y),start:h.point.clone(),orig:E.sel.map(i=>E.meshes.get(i).position.clone()),pre:snapshot()};cStart()}}
   el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!st)return;if(st.scale){ray.setFromCamera(ndc(e),E.camera);doScaleDrag(st.scale,ray);return}const dx=e.clientX-st.x,dy=e.clientY-st.y;if(!st.moved&&Math.hypot(dx,dy)<4)return;st.moved=true;
   if(st.drag){ray.setFromCamera(ndc(e),E.camera);const pt=new T.Vector3();if(ray.ray.intersectPlane(st.drag.plane,pt)){const d=pt.sub(st.drag.start),s=E.b.env.snap||0;if(s){d.x=Math.round(d.x/s)*s;d.z=Math.round(d.z/s)*s}d.y=0;E.sel.forEach((id,i)=>{E.meshes.get(id).position.copy(st.drag.orig[i]).add(d)});cFix();readBack(false);E.dirty=true;props()}return}
   if(!st.h){const r=host.getBoundingClientRect();box.style.display='block';box.style.left=Math.min(st.x,e.clientX)-r.left+'px';box.style.top=Math.min(st.y,e.clientY)-r.top+'px';box.style.width=Math.abs(dx)+'px';box.style.height=Math.abs(dy)+'px'}});
  el.addEventListener('pointerup',e=>{if(e.button==2)return;if(!st)return;box.style.display='none';E.c=null;if(st.scale){pushUndo(st.scale.pre);readBack(true);save();st=null;return}
   if(st.drag&&st.moved){pushUndo(st.drag.pre);readBack(true);save()}
   else if(!st.moved){if(!st.h&&!st.shift)select([]);}
   else if(!st.h&&st.moved){const r=el.getBoundingClientRect(),x0=Math.min(st.x,e.clientX),x1=Math.max(st.x,e.clientX),y0=Math.min(st.y,e.clientY),y1=Math.max(st.y,e.clientY),ids=[];E.b.parts.forEach(p=>{if(p.hide)return;const m=E.meshes.get(p.id),v=m.getWorldPosition(new T.Vector3()).project(E.camera),sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height;if(v.z<1&&sx>=x0&&sx<=x1&&sy>=y0&&sy<=y1)ids.push(p.id)});select(st.shift?E.sel.concat(expandModels(ids)):expandModels(ids))}
   st=null});
  el.addEventListener('dblclick',e=>{const h=pick(e);if(h){const id=h.object.userData.id;select([id])}})}
 /* ---------- actions ---------- */
 /* new parts appear where the camera is pointing: the spot where the middle of the screen meets the baseplate */
 function spawnAt(){const e=E.b.env,gy=e.gy||0,s=e.snap||.05,ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),E.camera);const pl=new T.Plane(new T.Vector3(0,1,0),-gy),hit=new T.Vector3();let x,z;
  if(ray.ray.intersectPlane(pl,hit)&&hit.distanceTo(E.camera.position)<90){x=hit.x;z=hit.z}else{const d=new T.Vector3();E.camera.getWorldDirection(d);d.y=0;if(d.lengthSq()<1e-6)d.set(0,0,-1);d.normalize();x=E.camera.position.x+d.x*8;z=E.camera.position.z+d.z*8}
  return{x:Math.round(x/s)*s,z:Math.round(z/s)*s,y:gy}}
 function texFromSrc(src,name,b){b=b||E.b;b.textures=b.textures||[];let t=b.textures.find(x=>x.src==src);if(!t){t={id:uid2(),name:name||'Texture',src};b.textures.push(t)}return t.id}
 function meshExtra(p,b){return p.shape=='mesh'&&p.mesh?{shape:'mesh',mesh:p.mesh,uv:p.uv,uvr:p.uvr,tex:p.tx?texFromSrc(p.tx,'Piece texture',b):undefined,tOff:p.tOff,tRep:p.tRep,tRot:p.tRot,tr:p.tr||0}:{}}
 function newPart(shape,over){const e=E.b.env,t=spawnAt(),sz=shape=='ball'?[1.5,1.5,1.5]:shape=='cyl'||shape=='cone'?[1.5,2,1.5]:shape=='wedge'?[2,1,2]:shape=='human'?(unitGeo('human'),HUMAN_SIZE.slice()):[2,1,2];const s=e.snap||0.05;
  const p=Object.assign({id:uid2(),name:SHAPES[shape],shape,pos:[t.x,t.y+sz[1]/2,t.z],rot:[0,0,0],size:sz,color:shape=='human'?'#d9a98a':(E.color||'#a3a2a5'),mat:E.mat||'Plastic',tr:0},over||{});return p}
 function addPart(shape){pushUndo();const p=newPart(shape);E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);select([p.id]);save()}
 function deleteSel(){if(!E.sel.length)return;if(lockedSel())return lockMsg();pushUndo();const ids=new Set(E.sel);E.b.parts=E.b.parts.filter(p=>!ids.has(p.id));E.b.models=E.b.models.filter(m=>E.b.parts.some(p=>p.model==m.id));ids.forEach(id=>{const m=E.meshes.get(id);if(m){E.scene.remove(m);disposeMesh(m);E.meshes.delete(id)}});select([]);save()}
 function dup(){if(!E.sel.length)return;pushUndo();const s=E.b.env.snap||.5,mm={},out=[];E.sel.forEach(id=>{const p=JSON.parse(JSON.stringify(part(id)));p.id=uid2();p.pos[0]=r4(p.pos[0]+Math.max(s,.5));if(p.model){if(!mm[p.model]){const o=E.b.models.find(m=>m.id==p.model);mm[p.model]={id:uid2(),name:o?o.name:'Model'};E.b.models.push(mm[p.model])}p.model=mm[p.model].id}delete p.gen;delete p.ref;E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);out.push(p.id)});select(out);save()}
 /* the 3D clipboard lives outside the editor, so a copied part survives switching to another 3D board */
 function copy(){const ps=E.sel.map(id=>JSON.parse(JSON.stringify(part(id)))).filter(Boolean);if(!ps.length)return;const mids=new Set(ps.map(p=>p.model).filter(Boolean)),tids=new Set(ps.map(p=>p.tex).filter(Boolean));
  window.__d3clip={from:E.b.id,parts:ps,models:(E.b.models||[]).filter(m=>mids.has(m.id)).map(m=>JSON.parse(JSON.stringify(m))),textures:(E.b.textures||[]).filter(t=>tids.has(t.id)).map(t=>({...t}))};E.clip=ps;stat('Copied '+ps.length+' part'+(ps.length>1?'s':''));if(window.CBpush)CBpush('build',window.__d3clip)}
 function paste(){const C=window.__d3clip;if(!C||!C.parts.length)return;pushUndo();const out=[],mm={},same=C.from===E.b.id;
  (C.textures||[]).forEach(t=>{E.b.textures=E.b.textures||[];if(!E.b.textures.some(x=>x.id==t.id))E.b.textures.push({...t})});
  C.parts.forEach(c=>{const p=JSON.parse(JSON.stringify(c));p.id=uid2();if(same)p.pos[0]=r4(p.pos[0]+1);if(p.model){if(!mm[p.model]){const src=(C.models||[]).find(m=>m.id==p.model);mm[p.model]={id:uid2(),name:src?src.name:'Model'};E.b.models.push(mm[p.model])}p.model=mm[p.model].id}delete p.gen;delete p.ref;E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);out.push(p.id)});select(out);save();if(!same)stat('Pasted '+out.length+' part'+(out.length>1?'s':'')+' from another board')}
 async function group(){if(E.sel.length<2)return alert('Select two or more parts first.');if(lockedSel())return lockMsg();pushUndo();const name=((await askText('Name for this model','Model'))||'').trim();if(!name)return;const m={id:uid2(),name};E.b.models.push(m);E.sel.forEach(id=>part(id).model=m.id);E.b.models=E.b.models.filter(x=>E.b.parts.some(p=>p.model==x.id));select(E.sel);save()}
 function ungroup(){if(lockedSel())return lockMsg();pushUndo();const ms=new Set(E.sel.map(id=>part(id).model).filter(Boolean));E.b.parts.forEach(p=>{if(ms.has(p.model))delete p.model});E.b.models=E.b.models.filter(m=>!ms.has(m.id));explorer();save()}
 function focus(){const bx=new T.Box3(),ids=E.sel.length?E.sel:E.b.parts.map(p=>p.id);if(!ids.length)return;ids.forEach(id=>bx.expandByObject(E.meshes.get(id)));const c=new T.Vector3(),s=new T.Vector3();bx.getCenter(c);bx.getSize(s);const d=Math.max(s.x,s.y,s.z,1)*1.8+2,dir=E.camera.position.clone().sub(E.orbit.target).normalize();E.orbit.target.copy(c);E.camera.position.copy(c).add(dir.multiplyScalar(d));E.orbit.update();E.dirty=true}
 function worldPolys(id){const m=E.meshes.get(id);m.updateMatrixWorld(true);const g=m.geometry,pos=g.attributes.position,idx=g.index,polys=[],v=i=>{const q=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);return[q.x,q.y,q.z]};
  const n=idx?idx.count:pos.count;for(let i=0;i<n;i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;const q=CSG.mk([v(a),v(b),v(c)]);if(q)polys.push(q)}return polys}
 function csg(kind){const sel=E.sel.map(part).filter(Boolean);if(sel.length<2)return alert('Select two or more parts first.');if(lockedSel())return lockMsg();
  let pos=sel.filter(p=>!p.neg),neg=sel.filter(p=>p.neg);if(!pos.length)return alert('All selected parts are negative. Select at least one normal part.');
  if(kind=='i'&&sel.length!=2)return alert('Intersect works on exactly two parts.');
  pushUndo();let A=worldPolys(pos[0].id);for(let i=1;i<pos.length;i++)A=CSG.op('u',A,worldPolys(pos[i].id));
  if(kind=='i'){A=CSG.op('i',worldPolys(sel[0].id),worldPolys(sel[1].id))}else{neg.forEach(n=>{A=CSG.op('s',A,worldPolys(n.id))})}
  if(!A.length){alert('Nothing left after that operation.');restore(E.undo.pop());return}
  const tri=[],bb=new T.Box3();A.forEach(p=>{for(let i=1;i<p.v.length-1;i++)tri.push(p.v[0],p.v[i],p.v[i+1])});tri.forEach(v=>bb.expandByPoint(new T.Vector3(...v)));const c=new T.Vector3();bb.getCenter(c);
  const geo=[];tri.forEach(v=>geo.push(r4(v[0]-c.x),r4(v[1]-c.y),r4(v[2]-c.z)));
  const u={id:uid2(),name:'Union',shape:'union',geo,pos:[r4(c.x),r4(c.y),r4(c.z)],rot:[0,0,0],size:[1,1,1],color:pos[0].color,mat:pos[0].mat,tr:pos[0].tr||0,src:JSON.parse(JSON.stringify(sel))};
  const ids=new Set(sel.map(p=>p.id));E.b.parts=E.b.parts.filter(p=>!ids.has(p.id));ids.forEach(id=>{const m=E.meshes.get(id);E.scene.remove(m);disposeMesh(m);E.meshes.delete(id)});E.b.parts.push(u);const m=makeMesh(u);m.userData.own=1;E.scene.add(m);E.meshes.set(u.id,m);select([u.id]);save()}
 function separate(){const p=E.sel.length==1&&part(E.sel[0]);if(!p||!p.src)return alert('Select one Union to separate.');if(lockedSel())return lockMsg();pushUndo();E.b.parts=E.b.parts.filter(x=>x.id!=p.id);const m=E.meshes.get(p.id);E.scene.remove(m);disposeMesh(m);E.meshes.delete(p.id);const ids=[];p.src.forEach(s=>{E.b.parts.push(s);const mm=makeMesh(s);E.scene.add(mm);E.meshes.set(s.id,mm);ids.push(s.id)});select(ids);save()}
 function setProp(k,v,ids){ids=ids||E.sel;if(k!='locked'&&lockedSel(ids))return lockMsg();ids.forEach(id=>{const p=part(id);if(p){p[k]=v;refreshPart(p)}});explorer();save()}
 /* ---------- floor plan link ---------- */
 /* ---------- floor plan <-> 3D build, both directions ----------
    Every plan element gets a stable id; every generated part remembers which element it came from (ref),
    so editing a generated part writes the change back into the plan (pushBack) and the plan rebuilds the parts (syncPlan). */
 function stairParts(w,d,h){const n=Math.max(3,Math.round(h/.2)),o=[];for(let i=0;i<n;i++)o.push({ox:0,oy:-d/2+(i+.5)*d/n,oz:0,w,d:d/n,h:h*(i+1)/n,r:0,shape:'box'});return o}
 function ensureIds(plan){if(plan.lv){const l=plan.lv[plan.cl||0];if(l){l.walls=plan.walls||l.walls;l.labels=plan.labels||l.labels;l.furn=plan.furn||l.furn||[];l.polys=plan.polys||l.polys||[]}}const seen=new Set();(plan.lv||[plan]).forEach(lv=>{['walls','furn','polys','labels'].forEach(k=>{(lv[k]||[]).forEach(o=>{if(!o.id||seen.has(o.id))o.id='e'+Math.random().toString(36).slice(2,9);seen.add(o.id)})})})}
 const GK=(li,k,id)=>li+'|'+k+'|'+id,N360=v=>((v%360)+360)%360;
 /* the best-fitting rectangle round a door or window shape: its long side becomes the opening, the short side the wall thickness */
 function shapeOpening(q){let best=null;const P=q.p;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)continue;const ux=dx/l,uz=dz/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;P.forEach(r=>{const u=(r[0]-a[0])*ux+(r[1]-a[1])*uz,v=-(r[0]-a[0])*uz+(r[1]-a[1])*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)});const area=(u1-u0)*(v1-v0);if(!best||area<best.area)best={area,ux,uz,ax:a[0],az:a[1],u0,u1,v0,v1}}
  if(!best)return null;let {ux,uz,ax,az,u0,u1,v0,v1}=best,L=u1-u0,T=v1-v0;if(T>L){/* turn it so the long side runs along the wall */const nx=-uz,nz=ux;const t0=u0,t1=u1;[ux,uz]=[nx,nz];const nu0=v0,nu1=v1;/* in the new frame u is the old v and v is the old -u */u0=nu0;u1=nu1;v0=-t1;v1=-t0;[L,T]=[T,L]}
  const vm=(v0+v1)/2,um0=u0,um1=u1;const px=(u)=>[ax+u*ux+vm*(-uz),az+u*uz+vm*ux];
  if(L<.3)return null;return{id:q.id,k:q.k,ps:1,a:px(um0),b:px(um1),t:Math.max(.1,Math.min(.4,T)),open:q.open,hg:q.hg,sw:q.sw}}

 /* rooms found from the walls: every closed loop of walls gets a floor and a ceiling, so editing a wall resizes them */
 function autoFaces(lv){
  const S0=[];(lv.walls||[]).forEach(w=>{if(!w.a||!w.b)return;if(w.k&&w.k!='w'&&w.k!='d'&&w.k!='n')return;if(Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])>.05)S0.push([w.a[0],w.a[1],w.b[0],w.b[1]])});
  if(S0.length<3||S0.length>1500)return[];
  const eps=.06,cuts=S0.map(()=>[0,1]);
  const onSeg=(px,pz,s)=>{const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz,t=((px-s[0])*dx+(pz-s[1])*dz)/L2;if(t<=0||t>=1)return -1;const qx=s[0]+t*dx-px,qz=s[1]+t*dz-pz;return qx*qx+qz*qz<eps*eps?t:-1};
  for(let i=0;i<S0.length;i++)for(let j=0;j<S0.length;j++){if(i==j)continue;const s=S0[i],u=S0[j];
   [[u[0],u[1]],[u[2],u[3]]].forEach(p=>{const t=onSeg(p[0],p[1],s);if(t>0)cuts[i].push(t)});
   if(j>i){const d1x=s[2]-s[0],d1z=s[3]-s[1],d2x=u[2]-u[0],d2z=u[3]-u[1],den=d1x*d2z-d1z*d2x;if(Math.abs(den)>1e-9){const t=((u[0]-s[0])*d2z-(u[1]-s[1])*d2x)/den,v=((u[0]-s[0])*d1z-(u[1]-s[1])*d1x)/den;if(t>0&&t<1&&v>0&&v<1){cuts[i].push(t);cuts[j].push(v)}}}}
  const nodes=[],grid=new Map(),nid=(x,z)=>{const cx=Math.round(x/.1),cz=Math.round(z/.1);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=grid.get((cx+a)+','+(cz+c));if(L)for(const i of L)if(Math.hypot(nodes[i][0]-x,nodes[i][1]-z)<eps)return i}const i=nodes.length;nodes.push([x,z]);const k=cx+','+cz;(grid.get(k)||grid.set(k,[]).get(k)).push(i);return i};
  const adj=[],eset=new Set(),addE=(a,b)=>{if(a==b)return;const k=a<b?a+'_'+b:b+'_'+a;if(eset.has(k))return;eset.add(k);(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)};
  S0.forEach((s,i)=>{const ts=[...new Set(cuts[i].map(t=>Math.round(t*1e4)/1e4))].sort((a,b)=>a-b);let prev=null;ts.forEach(t=>{const n=nid(s[0]+t*(s[2]-s[0]),s[1]+t*(s[3]-s[1]));if(prev!=null)addE(prev,n);prev=n})});
  for(let i=0;i<nodes.length;i++)if(!adj[i])adj[i]=[];
  let ch=true;while(ch){ch=false;adj.forEach((l,i)=>{if(l.length==1){const o=l[0];adj[o]=adj[o].filter(x=>x!=i);adj[i]=[];ch=true}})}
  const ang=(a,b)=>Math.atan2(nodes[b][1]-nodes[a][1],nodes[b][0]-nodes[a][0]);adj.forEach((l,i)=>l.sort((a,b)=>ang(i,a)-ang(i,b)));
  const used=new Set(),faces=[];
  adj.forEach((l,u0)=>l.forEach(v0=>{if(used.has(u0+'>'+v0))return;const poly=[];let u=u0,v=v0,g=0;while(!used.has(u+'>'+v)&&g++<6000){used.add(u+'>'+v);poly.push(nodes[u]);const L=adj[v],i=L.indexOf(u);const nx=L[(i-1+L.length)%L.length];u=v;v=nx}if(poly.length>=3)faces.push(poly)}));
  const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
  const pip=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const inner=P=>{let cz=0;P.forEach(p=>cz+=p[1]);cz/=P.length;const xs=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>cz)!=(b[1]>cz))xs.push((b[0]-a[0])*(cz-a[1])/(b[1]-a[1])+a[0])}xs.sort((a,b)=>a-b);let best=null;for(let i=0;i+1<xs.length;i+=2)if(!best||xs[i+1]-xs[i]>best[1]-best[0])best=[xs[i],xs[i+1]];return best?[(best[0]+best[1])/2,cz]:P[0]};
  let out=faces.map(P=>({P,a:area(P)})).filter(f=>f.a>.8&&f.a<3000);
  out.forEach(f=>{const P=f.P,K=[];for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length];if(Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>1e-6)K.push(b)}f.P=K.length>=3?K:P;f.c=inner(f.P)});
  /* a loop inside another loop that is not joined to it is already covered by the bigger floor */
  out=out.filter(f=>!out.some(g=>g!==f&&g.a>f.a&&pip(f.c[0],f.c[1],g.P)));
  return out.map(f=>({p:f.P,c:f.c,a:f.a}))}
 function syncPlan(b,quiet){const plan=S.boards.find(x=>x.id==b.link&&x.type=='plan');if(!plan){return}ensureIds(plan);
  const old={};(b.parts||[]).forEach(p=>{if(p.gen)old[p.id]=p});
  b.parts=(b.parts||[]).filter(p=>!p.gen);b.models=(b.models||[]).filter(m=>!m.gen);const P=b.parts,Mo=b.models,gl={};
  const add=(o,key)=>{const q=Object.assign({id:uid2(),gen:1,rot:[0,0,0],mat:'Plastic',tr:0},o),ol=old[q.id];if(ol)['mat','tr','tex','texScale','locked','hide','name'].forEach(k=>{if(ol[k]!==undefined)q[k]=ol[k]});if(key)(gl[key]||(gl[key]=[])).push(q.id);P.push(q);return q};
  const levels=plan.lv||[plan];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const wallsModel={id:'g-walls',name:'Walls',gen:1};Mo.push(wallsModel);const floorsModel={id:'g-floors',name:'Floors',gen:1};Mo.push(floorsModel);const ceilsModel={id:'g-ceils',name:'Ceilings',gen:1};Mo.push(ceilsModel);
  /* openings: the door or window you saved in your Toolbox (a piece named Door / Window), else a built-in design */
  const myOpening=k=>{const L=S.myFurn||[],re=k=='d'?/door/i:/window/i;for(let i=L.length-1;i>=0;i--)if(re.test(L[i].name||'')&&L[i].parts&&L[i].parts.length)return L[i];return null};
  const deco=(w,li,o,mine)=>{const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],L=Math.hypot(dx,dz);if(L<.3)return;const t=w.t||.15,ux=dx/L,uz=dz/L,zx=-uz,zz=ux,mx=(w.a[0]+w.b[0])/2,mz=(w.a[1]+w.b[1])/2,ry=r4(-Math.atan2(dz,dx)*180/Math.PI),base=o+(w.z||0),skip=w.xd||[],isD=w.k=='d',y0=isD?0:.9,H=isD?2.1:1.2;let n=0;
   const mo={id:'g-wd-'+w.id,name:isD?'Door':'Window',gen:1};let made=0;
   const OF=(w.open>0&&!mine)?20:0,put=q=>{const i=n++ +OF;if(skip.includes(i))return;made++;add({id:'g-'+li+'-wd-'+w.id+'-'+i,ref:{lv:li,k:'wd',id:w.id,n:i},name:q.nm,model:mo.id,shape:q.sh||'block',pos:[r4(mx+q.lx*ux+(q.lz||0)*zx),r4(base+q.y+q.h/2),r4(mz+q.lx*uz+(q.lz||0)*zz)],rot:[0,r4(ry+(q.rr||0)),0],size:[r4(q.sx),r4(q.h),r4(q.sz)],color:q.col,mat:q.mat||'Plastic',tr:q.tr||0},GK(li,'wd',w.id))};
   if(mine){const kx=L/Math.max(.1,mine.w),ky=H/Math.max(.1,mine.h),kz=Math.max(.2,Math.min(3,(t+.02)/Math.max(.02,mine.d)));
    mine.parts.forEach(q=>{const col=q.col?'#'+q.col.map(v=>v.toString(16).padStart(2,'0')).join(''):(mine.col||'#d4b88c');put({nm:mine.name,lx:(q.ox||0)*kx,lz:(q.oy||0)*kz,y:y0+(q.oz||0)*ky,h:q.h*ky,sx:q.w*kx,sz:q.d*kz,col,rr:-(q.r||0),sh:q.shape=='cyl'?'cyl':q.shape=='wedge'?'wedge':'block'})})}
   else if(isD&&w.open>0){const fc='#f4f1ea',tt=t+.03,jw=.06,th=Math.min(110,w.open)*Math.PI/180,hv=w.hg=='r'?1:-1,sw=w.sw=='b'?-1:1,Wd=Math.max(.2,L-2*jw),hx=hv*(L/2-jw),ax=-hv*Math.cos(th),az=sw*Math.sin(th),rr=r4(-Math.atan2(az,ax)*180/Math.PI),at=(s,off)=>({lx:hx+s*ax-(off||0)*az,lz:s*az+(off||0)*ax});
    put({nm:'Door jamb',lx:-L/2+jw/2,y:0,h:2.1,sx:jw,sz:tt,col:fc});put({nm:'Door jamb',lx:L/2-jw/2,y:0,h:2.1,sx:jw,sz:tt,col:fc});
    put(Object.assign({nm:'Door leaf',y:0,h:2.1,sx:Wd,sz:.05,col:'#8a5a2b',mat:'Wood',rr},at(Wd/2)));
    put(Object.assign({nm:'Door panel',y:1.15,h:.75,sx:Math.max(.2,Wd-.2),sz:.075,col:'#74481f',mat:'Wood',rr},at(Wd/2)));put(Object.assign({nm:'Door panel',y:.2,h:.75,sx:Math.max(.2,Wd-.2),sz:.075,col:'#74481f',mat:'Wood',rr},at(Wd/2)));
    put(Object.assign({nm:'Door handle',y:.98,h:.05,sx:.12,sz:.12,col:'#c9a227',mat:'Metal',rr},at(Math.max(.1,Wd-.12),.06)))}
   else if(isD){const fc='#f4f1ea',tt=t+.03,jw=.06;
    put({nm:'Door jamb',lx:-L/2+jw/2,y:0,h:2.1,sx:jw,sz:tt,col:fc});put({nm:'Door jamb',lx:L/2-jw/2,y:0,h:2.1,sx:jw,sz:tt,col:fc});
    put({nm:'Door panel',lx:0,y:1.15,h:.75,sx:Math.max(.2,L-.3),sz:.075,col:'#74481f',mat:'Wood'});put({nm:'Door panel',lx:0,y:.2,h:.75,sx:Math.max(.2,L-.3),sz:.075,col:'#74481f',mat:'Wood'});
    put({nm:'Door handle',lx:L/2-.16,y:.98,h:.05,sx:.12,sz:.12,col:'#c9a227',mat:'Metal'})}
   else if(w.open>0){const fc='#f4f1ea',tt=t+.03,fw=.05,th=Math.min(90,w.open)*Math.PI/180,hv=w.hg=='r'?1:-1,sw=w.sw=='b'?-1:1,Wd=Math.max(.2,L-2*fw),hx=hv*(L/2-fw),ax=-hv*Math.cos(th),az=sw*Math.sin(th),rr=r4(-Math.atan2(az,ax)*180/Math.PI);
    put({nm:'Window frame',lx:0,y:y0,h:fw,sx:L,sz:tt,col:fc});put({nm:'Window frame',lx:0,y:y0+H-fw,h:fw,sx:L,sz:tt,col:fc});
    put({nm:'Window frame',lx:-L/2+fw/2,y:y0+fw,h:H-2*fw,sx:fw,sz:tt,col:fc});put({nm:'Window frame',lx:L/2-fw/2,y:y0+fw,h:H-2*fw,sx:fw,sz:tt,col:fc});
    put({nm:'Window sash',lx:hx+Wd/2*ax,lz:Wd/2*az,y:y0+fw,h:H-2*fw,sx:Wd,sz:.04,col:'#cfe8f5',tr:.55,rr})}
   else{const fc='#f4f1ea',tt=t+.03,fw=.05;
    put({nm:'Window frame',lx:0,y:y0,h:fw,sx:L,sz:tt,col:fc});put({nm:'Window frame',lx:0,y:y0+H-fw,h:fw,sx:L,sz:tt,col:fc});
    put({nm:'Window frame',lx:-L/2+fw/2,y:y0+fw,h:H-2*fw,sx:fw,sz:tt,col:fc});put({nm:'Window frame',lx:L/2-fw/2,y:y0+fw,h:H-2*fw,sx:fw,sz:tt,col:fc});
    put({nm:'Window bar',lx:0,y:y0+fw,h:H-2*fw,sx:.03,sz:tt,col:fc});put({nm:'Window bar',lx:0,y:y0+H/2-.015,h:.03,sx:L-2*fw,sz:tt,col:fc})}
   if(made>1)Mo.push(mo);else if(made==1){const q=P[P.length-1];delete q.model}};

  levels.forEach((lv,li)=>{const o=li*2.8;(lv.walls||[]).forEach(w=>{[w.a,w.b].forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])})});(lv.polys||[]).forEach(q=>q.p.forEach(c=>{x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1])}));
   const seg=(w,pt,ya,yb,col,mat,tr,nm,tt)=>{const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],L=Math.hypot(dx,dz),t=w.t||.15;if(L<.01)return;add({id:'g-'+li+'-w-'+w.id+'-'+pt,ref:{lv:li,k:w.ps?'q':'w',id:w.id,pt},name:nm||'Wall',model:wallsModel.id,shape:'block',pos:[r4((w.a[0]+w.b[0])/2),r4(o+(w.z||0)+(ya+yb)/2),r4((w.a[1]+w.b[1])/2)],rot:[0,r4(-Math.atan2(dz,dx)*180/Math.PI),0],size:[r4(L+t),r4(yb-ya),tt||t],color:col,mat,tr},GK(li,w.ps?'q':'w',w.id))};
   /* doors and windows that came in as shapes (Space Planner import) become openings like drawn ones */
   const opens=(lv.polys||[]).filter(q=>(q.k=='d'||q.k=='n')&&q.p&&q.p.length>=3).map(shapeOpening).filter(Boolean);
   /* the floor and ceiling slabs sit between one storey's walls and the next, so a strip of wall goes over their edges (no see-through band) */
   const fh=li<levels.length-1?.2:.1,ex=w=>(w.z||(w.h&&Math.abs(w.h-2.6)>.004)||fh<=0)?0:fh;
   (lv.walls||[]).concat(opens).forEach(w=>{const col=w.col||'#e8e4da';if(w.k=='w')seg(w,0,0,(w.h||2.6)+ex(w),col,'Plastic',0);else{const mine=myOpening(w.k);if(w.k=='d'){seg(w,0,2.1,2.6+ex(w),col,'Plastic',0,'Door frame');if(!mine&&!(w.open>0))seg(w,1,0,2.1,'#8a5a2b','Wood',0,'Door',.05)}else{seg(w,0,0,.9,col,'Plastic',0,'Window sill');seg(w,1,2.1,2.6+ex(w),col,'Plastic',0,'Window top');if(!mine&&!(w.open>0))seg(w,2,.9,2.1,'#ffffff','Plastic',.7,'Window glass',.05)}if(!w.nd)deco(w,li,o,mine)}});
   (lv.polys||[]).forEach(q=>{if(q.k!='w'||!q.p||q.p.length<3)return;const cx=q.p.reduce((s,c)=>s+c[0],0)/q.p.length,cz=q.p.reduce((s,c)=>s+c[1],0)/q.p.length;add({id:'g-'+li+'-q-'+q.id,ref:{lv:li,k:'q',id:q.id},name:'Wall',model:wallsModel.id,shape:'poly',poly:q.p.map(c=>[r4(c[0]-cx),r4(c[1]-cz)]),pos:[r4(cx),r4(o+(q.z||0)),r4(cz)],size:[1,2.6+(q.z||fh<=0?0:fh),1],color:'#e8e4da'},GK(li,'q',q.id))});
   (lv.furn||[]).forEach(f=>{if(f.h3)return;const mo={id:'g-m-'+f.id,name:f.k,gen:1};const rr=(f.r||0)*Math.PI/180,cs=Math.cos(rr),sn=Math.sin(rr);const parts=f.parts&&f.parts.length?f.parts:(f.k=='Stairs'?stairParts(f.w,f.d,f.h):[{ox:0,oy:0,oz:0,w:f.w,d:f.d,h:f.h,r:0,shape:f.shape||'box'}]);/* one piece on its own does not need a group */const one=parts.length==1;if(!one)Mo.push(mo);
    parts.forEach((p,pi)=>{const cx=f.x+(p.ox||0)*cs-(p.oy||0)*sn,cz=f.y+(p.ox||0)*sn+(p.oy||0)*cs,sh=p.shape=='cyl'?'cyl':p.shape=='wedge'?'wedge':'block',col=p.col?'#'+p.col.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''):(f.col||'#d4b88c');
     add(Object.assign({id:'g-'+li+'-f-'+f.id+'-'+pi,ref:{lv:li,k:'f',id:f.id,pi},name:f.k,model:one?undefined:mo.id,shape:sh,pos:[r4(cx),r4(o+(f.z||0)+(p.oz||0)+p.h/2),r4(cz)],rot:[0,r4(-((f.r||0)+(p.r||0))),0],size:[r4(p.w),r4(p.h),r4(p.d)],color:col},meshExtra(p,b)),GK(li,'f',f.id))})});});
  if(x0<x1){const pad=.4;levels.forEach((lv,li)=>{const o=li*2.8;(lv.polys||[]).forEach(q=>{if(q.k!='r'||!q.p||q.p.length<3)return;const cx=q.p.reduce((a,c)=>a+c[0],0)/q.p.length,cz=q.p.reduce((a,c)=>a+c[1],0)/q.p.length,poly=q.p.map(c=>[r4(c[0]-cx),r4(c[1]-cz)]),nm=q.n||'Room';
    if(!q.nf)add({id:'g-'+li+'-rf-'+q.id,ref:{lv:li,k:'rf',id:q.id},name:nm+' floor',model:floorsModel.id,shape:'poly',poly,pos:[r4(cx),r4(o+(lv.fz||0)-.1),r4(cz)],size:[1,.1,1],color:q.fcol||lv.fc||'#c9c4b8'},GK(li,'rf',q.id));
    if(!q.nc)add({id:'g-'+li+'-rc-'+q.id,ref:{lv:li,k:'rc',id:q.id},name:nm+' ceiling',model:ceilsModel.id,shape:'poly',poly,pos:[r4(cx),r4(o+2.6),r4(cz)],size:[1,.1,1],color:q.ccol||'#f2efe8'},GK(li,'rc',q.id))})});
   if(b.autoRooms!==false)levels.forEach((lv,li)=>{const o=li*2.8,rs=(lv.polys||[]).filter(q=>q.k=='r'&&q.p&&q.p.length>=3);autoFaces(lv).forEach((f,i)=>{if(rs.some(q=>{let c=false,P=q.p,x=f.c[0],z=f.c[1];for(let a=0,j=P.length-1;a<P.length;j=a++){const A=P[a],B=P[j];if((A[1]>z)!=(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])c=!c}return c}))return;
     const cx=f.p.reduce((a,c)=>a+c[0],0)/f.p.length,cz=f.p.reduce((a,c)=>a+c[1],0)/f.p.length,poly=f.p.map(c=>[r4(c[0]-cx),r4(c[1]-cz)]),id='af'+i;
     add({id:'g-'+li+'-rf-'+id,ref:{lv:li,k:'rf',id},name:'Floor',model:floorsModel.id,shape:'poly',poly,pos:[r4(cx),r4(o+(lv.fz||0)-.1),r4(cz)],size:[1,.1,1],color:lv.fc||'#c9c4b8'},GK(li,'rf',id));
     add({id:'g-'+li+'-rc-'+id,ref:{lv:li,k:'rc',id},name:'Ceiling',model:ceilsModel.id,shape:'poly',poly,pos:[r4(cx),r4(o+2.6),r4(cz)],size:[1,.1,1],color:'#f2efe8'},GK(li,'rc',id))})});
   const top=(levels.length-1)*2.8+2.6;if(plan.roof=='flat')add({id:'g-roof',name:'Roof',shape:'block',pos:[r4((x0+x1)/2),r4(top+.1),r4((y0+y1)/2)],size:[r4(x1-x0+.8),.2,r4(y1-y0+.8)],color:'#9e5c48'});
   else if(plan.roof=='gable'){const rh=Math.min(x1-x0,y1-y0)*.3,w=(x1-x0+.8)/2,cx=(x0+x1)/2;add({id:'g-roofa',name:'Roof A',shape:'wedge',pos:[r4(cx-w/2),r4(top+rh/2),r4((y0+y1)/2)],size:[r4(w),r4(rh),r4(y1-y0+.8)],color:'#9e5c48'});add({id:'g-roofb',name:'Roof B',shape:'wedge',pos:[r4(cx+w/2),r4(top+rh/2),r4((y0+y1)/2)],rot:[0,180,0],size:[r4(w),r4(rh),r4(y1-y0+.8)],color:'#9e5c48'})}}
  if(x0<x1&&!b.cam){const cx=(x0+x1)/2,cz=(y0+y1)/2,d=Math.max(x1-x0,y1-y0,4)*1.4;b.cam={p:[cx+d,d*.9,cz+d],t:[cx,1,cz]}}
  /* a group of one (a single wall, the floor of a one-storey plan) is just a part */
  {const cnt={};P.forEach(p=>{if(p.model)cnt[p.model]=(cnt[p.model]||0)+1});P.forEach(p=>{if(p.model&&cnt[p.model]==1&&/^g-/.test(p.model))delete p.model});for(let i=Mo.length-1;i>=0;i--){const m=Mo[i];if(m.gen&&/^g-/.test(m.id)&&!(cnt[m.id]>1))Mo.splice(i,1)}}
  b.gl=gl;b.synced=Date.now();if(!quiet){}}
 /* edits made to generated parts in the 3D build go back into the floor plan */
 function pushBack(b){const plan=S.boards.find(x=>x.id==b.link&&x.type=='plan');if(!plan||!b.gl)return false;ensureIds(plan);
  const lvls=plan.lv||[plan];let ch=false;const by={};b.gdel=b.gdel||{};
  /* parts drawn in 3D that are not generated yet become furniture in the plan */
  const idmap={};(b.parts||[]).slice().forEach(p=>{if(p.gen||p.ref||p.model||p.noplan||/^_/.test(p.name||'')||!p.pos||!p.size||!p.rot)return;const shp=p.shape=='cyl'?'cyl':p.shape=='wedge'?'wedge':p.shape=='block'||p.shape=='box'?'box':null;if(!shp)return;if(Math.abs(p.rot[0])>1||Math.abs(p.rot[2])>1)return;
   const bot=p.pos[1]-p.size[1]/2,li=Math.max(0,Math.min(lvls.length-1,Math.floor((bot+.3)/2.8))),lv=lvls[li];if(!lv)return;lv.furn=lv.furn||[];
   const fid='e'+Math.random().toString(36).slice(2,9),nm=p.name||'Block',f={id:fid,k:nm,x:r4(p.pos[0]),y:r4(p.pos[2]),z:Math.max(0,r4(bot-li*2.8)),w:r4(p.size[0]),d:r4(p.size[2]),h:r4(p.size[1]),r:r4(N360(-p.rot[1])),col:p.color||'#d4b88c'};if(shp!='box')f.shape=shp;
   lv.furn.push(f);if(plan.furn&&plan.lv&&lv!==plan.lv[plan.cl||0]){}
   const nid='g-'+li+'-f-'+fid+'-0';idmap[p.id]=nid;p.id=nid;p.gen=1;p.ref={lv:li,k:'f',id:fid,pi:0};(b.gl[GK(li,'f',fid)]=[nid]);ch=true});
  if(Object.keys(idmap).length){try{if(E&&E.b===b){E.sel=E.sel.map(i=>idmap[i]||i)}}catch(e){}b.__adopted=true}
(b.parts||[]).forEach(p=>{if(p.gen&&p.ref)(by[GK(p.ref.lv,p.ref.k,p.ref.id)]||(by[GK(p.ref.lv,p.ref.k,p.ref.id)]=[])).push(p)});
  /* things you deleted in 3D stay deleted: the plan remembers it, so a rebuild never brings them back */
  Object.keys(b.gl).forEach(key=>{const[li,k,id]=key.split('|'),lv=lvls[+li];if(!lv)return;const have=new Set((by[key]||[]).map(p=>p.id)),miss=(b.gl[key]||[]).filter(i=>!have.has(i));if(!miss.length)return;
   if(k=='wd'){const w=(lv.walls||[]).find(o=>o.id==id);if(w){w.xd=(w.xd||[]).concat(miss.map(i=>+String(i).split('-').pop()));ch=true}b.gl[key]=b.gl[key].filter(i=>have.has(i))}
   else if(k=='rf'||k=='rc'){const q=(lv.polys||[]).find(o=>o.id==id);if(q){q[k=='rf'?'nf':'nc']=1;b.gdel[key]={li:+li,k,flag:1,id};ch=true}delete b.gl[key]}
   else if(k=='f'&&by[key]){const f=(lv.furn||[]).find(o=>o.id==id);if(f&&f.parts&&f.parts.length>1){const gone=miss.map(i=>+String(i).split('-').pop()),keepI=f.parts.map((_,i)=>i).filter(i=>!gone.includes(i)),mp={};keepI.forEach((o,n)=>mp[o]=n);if(keepI.length&&keepI.length<f.parts.length){b.gdel[key+'#p']={li:+li,id,parts:JSON.parse(JSON.stringify(f.parts)),ids:(b.gl[key]||[]).concat(miss)};f.parts=keepI.map(i=>f.parts[i]);by[key].forEach(p=>{if(mp[p.ref.pi]!==undefined)p.ref.pi=mp[p.ref.pi]});b.gl[key]=by[key].map(p=>p.id);ch=true}}}});
  Object.keys(b.gl).forEach(key=>{if(by[key])return;const[li,k,id]=key.split('|'),lv=lvls[+li];if(!lv)return;const arr=k=='w'?lv.walls:k=='f'?lv.furn:lv.polys;if(!arr)return;const i=arr.findIndex(o=>o.id==id);if(i>=0){b.gdel[key]={li:+li,k,el:JSON.parse(JSON.stringify(arr[i])),i};arr.splice(i,1);ch=true}delete b.gl[key]});
  /* a deleted part came back (undo): put its plan element back too */
  Object.keys(b.gdel).forEach(dk=>{if(!/#p$/.test(dk))return;const key=dk.slice(0,-2),d=b.gdel[dk],lv=lvls[d.li];if(!lv||!by[key]){delete b.gdel[dk];return}const f=(lv.furn||[]).find(o=>o.id==d.id);if(!f){delete b.gdel[dk];return}const have=new Set(by[key].map(p=>p.id));if(d.ids.every(i=>have.has(i))&&by[key].length>=d.parts.length){f.parts=d.parts;b.gl[key]=d.ids.slice();delete b.gdel[dk];ch=true}});
  Object.keys(by).forEach(key=>{if(b.gl[key]||!b.gdel[key])return;const d=b.gdel[key],lv=lvls[d.li];if(!lv)return;if(d.flag){const q=(lv.polys||[]).find(o=>o.id==d.id);if(q)delete q[d.k=='rf'?'nf':'nc'];b.gl[key]=by[key].map(p=>p.id);delete b.gdel[key];ch=true;return}const arr=d.k=='w'?(lv.walls=lv.walls||[]):d.k=='f'?(lv.furn=lv.furn||[]):(lv.polys=lv.polys||[]);if(!arr.some(o=>o.id==d.el.id))arr.splice(Math.min(d.i,arr.length),0,d.el);b.gl[key]=by[key].map(p=>p.id);delete b.gdel[key];ch=true});
  Object.keys(by).forEach(key=>{const[li,k,id]=key.split('|'),lv=lvls[+li];if(!lv)return;const ps=by[key],o=(+li)*2.8;
   if(k=='wd'){const w=(lv.walls||[]).find(x=>x.id==id);if(w&&w.xd){const have=new Set(ps.map(p=>p.ref.n)),n0=w.xd.length;w.xd=w.xd.filter(i=>!have.has(i));if(w.xd.length!=n0){ch=true;if(!w.xd.length)delete w.xd;b.gl[key]=ps.map(p=>p.id)}}return}
   if(k=='rf'||k=='rc'){const q=(lv.polys||[]).find(x=>x.id==id),p=ps[0];if(!q||!p)return;const def=k=='rf'?(lv.fc||'#c9c4b8'):'#f2efe8',fld=k=='rf'?'fcol':'ccol',cur=q[fld]||def;if(p.color&&p.color!=cur){q[fld]=p.color;ch=true}return}
   if(k=='w'){const w=(lv.walls||[]).find(x=>x.id==id);if(!w)return;const mcx=(w.a[0]+w.b[0])/2,mcz=(w.a[1]+w.b[1])/2,mth=-Math.atan2(w.b[1]-w.a[1],w.b[0]-w.a[0])*180/Math.PI,YA={w:{0:0},d:{0:2.1,1:0},n:{0:0,1:2.1,2:.9}},yaOf=p=>((YA[w.k]||YA.w)[p.ref.pt||0])||0,movedP=p=>p.pos&&p.rot&&(Math.abs(p.pos[1]-(o+(w.z||0)+yaOf(p)+p.size[1]/2))>.004||Math.abs(p.pos[0]-mcx)>.004||Math.abs(p.pos[2]-mcz)>.004||Math.abs(((p.rot[1]-mth)+540)%360-180)>.05||Math.abs(p.size[0]-(Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])+(w.t||.15)))>.004),m=ps.find(movedP)||ps.find(p=>p.ref.pt==0)||ps[0];if(!m.pos||!m.size||!m.rot)return;const t=Math.max(.02,m.size[2]),L=Math.max(.05,m.size[0]-(w.t||.15)),th=-m.rot[1]*Math.PI/180,dx=Math.cos(th)*L/2,dz=Math.sin(th)*L/2,cx=m.pos[0],cz=m.pos[2];
    const na=[r4(cx-dx),r4(cz-dz)],nb=[r4(cx+dx),r4(cz+dz)],nz=r4(m.pos[1]-m.size[1]/2-o-yaOf(m));if(Math.abs(nz-(w.z||0))>.004){if(Math.abs(nz)<.004)delete w.z;else w.z=nz;ch=true;ps.forEach(p=>{if(p===m)return;p.pos[1]=r4(o+(w.z||0)+yaOf(p)+p.size[1]/2);refreshPart(p)})}
    if(Math.hypot(na[0]-w.a[0],na[1]-w.a[1])+Math.hypot(nb[0]-w.b[0],nb[1]-w.b[1])>.004){w.a=na;w.b=nb;ch=true;
     ps.forEach(p=>{if(p===m)return;p.pos[0]=r4(cx);p.pos[2]=r4(cz);p.rot=[p.rot[0],m.rot[1],p.rot[2]];p.size=[r4(L+t),p.size[1],p.size[2]];refreshPart(p)})}
    if(w.k=='w'){const h=m.size[1];if(Math.abs(h-(w.h||2.6))>.004){if(Math.abs(h-2.6)<.004)delete w.h;else w.h=r4(h);ch=true}
     if(Math.abs(t-(w.t||.15))>.002){if(Math.abs(t-.15)<.002)delete w.t;else w.t=r4(t);m.size=[r4(L+t),m.size[1],m.size[2]];refreshPart(m);ch=true}}
    if(m.color&&m.color!=(w.col||'#e8e4da')){w.col=m.color;ch=true}}
   else if(k=='f'){const f=(lv.furn||[]).find(x=>x.id==id);if(!f)return;
    if(!(f.parts&&f.parts.length)){const p=ps[0];if(!p.pos||!p.size||!p.rot)return;const nx=r4(p.pos[0]),ny=r4(p.pos[2]),nz=r4(p.pos[1]-o-p.size[1]/2),nr=r4(N360(-p.rot[1])),dr=Math.abs(((nr-N360(f.r||0))+540)%360-180);
     if(Math.abs(nx-f.x)>.004||Math.abs(ny-f.y)>.004||Math.abs(nz-(f.z||0))>.004||dr>.05||Math.abs(p.size[0]-f.w)>.004||Math.abs(p.size[2]-f.d)>.004||Math.abs(p.size[1]-f.h)>.004){f.x=nx;f.y=ny;f.z=Math.max(0,nz);f.r=nr;f.w=r4(p.size[0]);f.d=r4(p.size[2]);f.h=r4(p.size[1]);ch=true}
     if(p.color&&p.color!=(f.col||'#d4b88c')){f.col=p.color;ch=true}}
    else{const rr=(f.r||0)*Math.PI/180,cs=Math.cos(rr),sn=Math.sin(rr);let diff=false;
     ps.forEach(p=>{const q=f.parts[p.ref.pi];if(!q||!p.pos)return;const ex=f.x+(q.ox||0)*cs-(q.oy||0)*sn,ez=f.y+(q.ox||0)*sn+(q.oy||0)*cs;if(Math.abs(ex-p.pos[0])>.004||Math.abs(ez-p.pos[2])>.004||Math.abs(p.size[0]-q.w)>.004||Math.abs(p.size[2]-q.d)>.004||Math.abs(p.size[1]-q.h)>.004||Math.abs(N360(-p.rot[1]-(f.r||0))-N360(q.r||0))>.05||Math.abs(p.pos[1]-o-(f.z||0)-(q.oz||0)-q.h/2)>.004)diff=true});
     if(diff){const mx=ps.reduce((s,p)=>s+p.pos[0],0)/ps.length,mz=ps.reduce((s,p)=>s+p.pos[2],0)/ps.length;f.x=r4(mx);f.y=r4(mz);
      ps.forEach(p=>{const q=f.parts[p.ref.pi];if(!q)return;const dx=p.pos[0]-f.x,dz=p.pos[2]-f.y;q.ox=r4(dx*cs+dz*sn);q.oy=r4(-dx*sn+dz*cs);q.oz=r4(p.pos[1]-o-(f.z||0)-p.size[1]/2);q.w=r4(p.size[0]);q.d=r4(p.size[2]);q.h=r4(p.size[1]);q.r=r4(N360(-p.rot[1]-(f.r||0)))});ch=true}}}
   else if(k=='q'){const q=(lv.polys||[]).find(x=>x.id==id);if(!q||!q.p||!q.p.length)return;const p=ps[0],cx=q.p.reduce((s,c)=>s+c[0],0)/q.p.length,cz=q.p.reduce((s,c)=>s+c[1],0)/q.p.length,dx=p.pos[0]-cx,dz=p.pos[2]-cz;
    if(Math.abs(dx)>.004||Math.abs(dz)>.004){q.p=q.p.map(c=>[r4(c[0]+dx),r4(c[1]+dz)]);ch=true}const nzq=r4(p.pos[1]-o);if(Math.abs(nzq-(q.z||0))>.004){if(Math.abs(nzq)<.004)delete q.z;else q.z=nzq;ch=true}}
   else if(k=='s'){const p=ps[0];if(!p||!p.pos)return;const fz=r4(p.pos[1]-((+li)*2.8-.05));if(Math.abs(fz-(lv.fz||0))>.004){if(Math.abs(fz)<.004)delete lv.fz;else lv.fz=fz;ch=true}}});
  if(b.__adopted){delete b.__adopted;try{if(E&&E.b===b){rebuildAll();select(E.sel)}}catch(e){console.error(e)}}
  if(ch)plan.mt=Date.now();return ch}
 function refreshFromPlan(){if(!E||!E.b||!E.b.link)return;const keep=E.sel.slice();syncPlan(E.b,true);rebuildAll();select(keep)}
 /* ---------- explorer / properties / toolbar ---------- */
 const esc2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* Shift-click in the Explorer: select every row between the last one you clicked and this one */
 function rowKey(r){return r.dataset.id?'p:'+r.dataset.id:r.dataset.m?'m:'+r.dataset.m:r.dataset.f?'f:'+r.dataset.f:null}
 function rowIds(r){return r.dataset.id?[r.dataset.id]:r.dataset.m?E.b.parts.filter(p=>p.model==r.dataset.m).map(p=>p.id):r.dataset.f?folderIds(r.dataset.f):[]}
 function rangePick(r,e){const rows=[...document.querySelectorAll('#b3el .b3r')],a=rows.findIndex(x=>rowKey(x)==E.anchor),b=rows.indexOf(r);if(a<0||b<0)return false;const lo=Math.min(a,b),hi=Math.max(a,b),ids=new Set(e.ctrlKey||e.metaKey?E.sel:[]);rows.slice(lo,hi+1).forEach(x=>rowIds(x).forEach(i=>ids.add(i)));select([...ids]);return true}
 function setGroupHidden(mid,v){const ps=E.b.parts.filter(p=>p.model==mid);if(!ps.length)return;if(v===undefined)v=!ps.every(p=>p.hide);pushUndo();ps.forEach(p=>{p.hide=v;const m=E.meshes.get(p.id);if(m)m.visible=!v});E.dirty=true;explorer();save()}
 /* ---------- folders ---------- */
 const GEN_FOLDERS=[['gf-walls','Walls'],['gf-floors','Floors'],['gf-ceils','Ceilings'],['gf-doors','Doors and windows'],['gf-furn','Furniture'],['gf-other','Other plan parts']];
 function genKind(p){const m=p.model||'',k=p.ref&&p.ref.k;if(m=='g-walls'||k=='w')return 'gf-walls';if(m=='g-floors'||k=='rf')return 'gf-floors';if(m=='g-ceils'||k=='rc')return 'gf-ceils';if(/^g-wd-/.test(m)||k=='wd')return 'gf-doors';if(/^g-m-/.test(m)||k=='f')return 'gf-furn';return 'gf-other'}
 const fOf=id=>(E.b.folders||[]).find(f=>f.id==id);
 /* where a part lives: a user folder id, or a built-in plan folder id, or '' for the workspace */
 function homeOf(p){if(p.gen)return genKind(p);const m=p.model&&E.b.models.find(x=>x.id==p.model);const f=m?m.folder:p.folder;return f&&fOf(f)?f:''}
 function kidsOf(fid){return(E.b.folders||[]).filter(f=>(f.parent&&fOf(f.parent)?f.parent:'')==fid)}
 function folderIds(fid){const out=[],seen=new Set();const walk=id=>{if(seen.has(id))return;seen.add(id);E.b.parts.forEach(p=>{const h=homeOf(p);if(h==id||(id=='gf-plan'&&/^gf-/.test(h)))out.push(p.id)});kidsOf(id).forEach(k=>walk(k.id))};walk(fid);return[...new Set(out)]}
 const isOpen=(id)=>{const f=fOf(id);if(f)return !f.closed;const st=(E.b.fst||{})[id];return st===undefined?id=='gf-plan':!!st};
 function setOpen(id,v){const f=fOf(id);if(f)f.closed=!v;else(E.b.fst=E.b.fst||{})[id]=!!v}
 function fPath(id){const out=[];let f=fOf(id),n=0;while(f&&n++<20){out.unshift(f.name);f=f.parent&&fOf(f.parent)}return out.join(' / ')}
 function descendants(fid){const out=new Set([fid]);let ch=true;while(ch){ch=false;(E.b.folders||[]).forEach(f=>{if(f.parent&&out.has(f.parent)&&!out.has(f.id)){out.add(f.id);ch=true}})}return out}
 function moveTo(ids,fid){const ps=ids.map(part).filter(p=>p&&!p.gen);if(!ps.length)return stat('Parts that come from the floor plan cannot be moved. Use Keep as mine first.');pushUndo();const seen=new Set();ps.forEach(p=>{const m=p.model&&E.b.models.find(x=>x.id==p.model);if(m&&!m.gen){if(fid)m.folder=fid;else delete m.folder}else if(!m){if(fid)p.folder=fid;else delete p.folder}});if(fid){const f=fOf(fid);if(f)f.closed=false}explorer();save()}
 async function newFolder(parent,withSel){const name=((await askText('Name for the new folder','New folder'))||'').trim();if(!name)return null;pushUndo();const f={id:uid2(),name};if(parent)f.parent=parent;(E.b.folders=E.b.folders||[]).push(f);if(withSel){const ids=E.sel.slice();if(ids.length){E.b.folders=E.b.folders||[];moveTo(ids,f.id);return f}}if(parent){const pf=fOf(parent);if(pf)pf.closed=false}explorer();save();return f}
 function setHiddenIds(ids,v){const ps=ids.map(part).filter(Boolean);if(!ps.length)return;if(v===undefined)v=!ps.every(p=>p.hide);pushUndo();ps.forEach(p=>{p.hide=v;const m=E.meshes.get(p.id);if(m)m.visible=!v});E.dirty=true;explorer();save()}
 function delFolder(fid,all){const f=fOf(fid);if(!f)return;pushUndo();const ds=descendants(fid);if(all){const ids=new Set(folderIds(fid).filter(i=>!part(i).gen));E.b.parts=E.b.parts.filter(p=>!ids.has(p.id)||p.gen);ids.forEach(id=>{const m=E.meshes.get(id);if(m){E.scene.remove(m);E.meshes.delete(id)}});E.b.models=E.b.models.filter(m=>!ds.has(m.folder)||m.gen);E.b.folders=E.b.folders.filter(x=>!ds.has(x.id));E.sel=E.sel.filter(id=>part(id));E.dirty=true;select(E.sel)}else{const up=f.parent&&fOf(f.parent)?f.parent:'';E.b.parts.forEach(p=>{if(p.folder==fid){if(up)p.folder=up;else delete p.folder}});E.b.models.forEach(m=>{if(m.folder==fid){if(up)m.folder=up;else delete m.folder}});E.b.folders.forEach(x=>{if(x.parent==fid){if(up)x.parent=up;else delete x.parent}});E.b.folders=E.b.folders.filter(x=>x.id!=fid)}explorer();save()}
 function folderMenu(id,x,y){const f=fOf(id),ids=folderIds(id),allH=ids.length&&ids.every(i=>part(i).hide),items=[{t:allH?'Show everything in this folder':'Hide everything in this folder',f:()=>setHiddenIds(ids,!allH)}];
  if(f){items.push({t:'Rename folder...',f:async()=>{const n=(await askText('Rename folder',f.name)||'').trim();if(n){pushUndo();f.name=n;explorer();save()}}},{t:'New folder inside',f:()=>newFolder(id)},{sep:1},{t:'Delete folder (keep what is inside)',f:()=>delFolder(id,false)},{t:'Delete folder and everything in it',f:async()=>{if(await askYes('Delete the folder "'+f.name+'" and the '+folderIds(id).length+' part(s) in it?'))delFolder(id,true)}})}
  else if(E.b.link)items.push({sep:1},{t:'Sync from floor plan now',f:()=>{syncPlan(E.b);rebuildAll();select([]);save()}},{t:'Keep as mine (stop syncing)',f:()=>{try{E.partItems(ids[0]).find(i=>/Keep as mine/.test(i.t||'')).f()}catch(e){}}});
  showMenu(x,y,items)}
 function explorer(){const L=$('#b3el');if(!L||!E)return;const b=E.b;let h='';
  const row=(p,ind)=>`<div class="b3r${E.sel.includes(p.id)?' on':''}" data-id="${p.id}" ${p.gen?'':'draggable="true"'} style="padding-left:${6+ind*14}px"><span class="ic">${ICON[p.shape]||'\u25A2'}</span><span class="nm">${esc2(p.name)}</span><span class="ey" data-e="${p.id}" title="Show / hide">${LI(p.hide?'eyeoff':'eye')}</span><span class="lk" data-l="${p.id}" title="Lock" style="opacity:${p.locked?1:.25}">${LI('lock')}</span></div>`;
  const mrow=(m,ind)=>{const ch=b.parts.filter(p=>p.model==m.id);if(!ch.length)return '';const open=!m.closed;let o=`<div class="b3r mdl${ch.every(p=>E.sel.includes(p.id))?' on':''}" data-m="${m.id}" ${m.gen?'':'draggable="true"'} style="padding-left:${6+ind*14}px"><span class="ic tg${open?' open':''}" data-t="${m.id}">${open?'\u25BE':'\u25B8'}</span><span class="nm">${LI('model')} ${esc2(m.name)} <small>(${ch.length})</small></span><span class="ey" data-me="${m.id}" title="Show / hide the whole group">${LI(ch.every(p=>p.hide)?'eyeoff':'eye')}</span></div>`;if(open)ch.forEach(p=>o+=row(p,ind+1));return o};
  const pm=new Map(b.parts.map(p=>[p.id,p])),selS=new Set(E.sel);const frow=(id,name,ind,n,ids,gen)=>{const open=isOpen(id);return `<div class="b3r fld${ids.length&&ids.every(i=>selS.has(i))?' on':''}" data-f="${id}" style="padding-left:${6+ind*14}px"><span class="ic tg${open?' open':''}" data-ft="${id}">${open?'\u25BE':'\u25B8'}</span><span class="nm">${LI('folder')} ${esc2(name)} <small>(${n})</small></span><span class="ey" data-fe="${id}" title="Show / hide everything in this folder">${LI(ids.length&&ids.every(i=>pm.get(i).hide)?'eyeoff':'eye')}</span></div>`};
  /* sort every part into the folder it lives in, once */
  const byHome=new Map(),modelsAt=new Map();b.parts.forEach(p=>{const hm=homeOf(p),m=p.model&&b.models.find(x=>x.id==p.model);if(m&&!m.gen){return}if(p.gen&&p.model&&b.models.find(x=>x.id==p.model&&x.gen&&!/^g-(walls|floors|ceils)$/.test(x.id)))return;const k=hm||'';(byHome.get(k)||byHome.set(k,[]).get(k)).push(p)});
  b.models.forEach(m=>{if(!b.parts.some(p=>p.model==m.id))return;let k;if(m.gen){if(/^g-(walls|floors|ceils)$/.test(m.id))return;k=/^g-wd-/.test(m.id)?'gf-doors':/^g-m-/.test(m.id)?'gf-furn':'gf-other'}else k=m.folder&&fOf(m.folder)?m.folder:'';(modelsAt.get(k)||modelsAt.set(k,[]).get(k)).push(m)});
  const count=id=>folderIds(id).length;
  const items=(k,ind)=>{let o='';(modelsAt.get(k)||[]).forEach(m=>o+=mrow(m,ind));(byHome.get(k)||[]).forEach(p=>o+=row(p,ind));return o};
  const userFolder=(f,ind)=>{const ids=folderIds(f.id);let o=frow(f.id,f.name,ind,ids.length,ids);if(isOpen(f.id)){kidsOf(f.id).forEach(c=>o+=userFolder(c,ind+1));o+=items(f.id,ind+1)}return o};
  h+='<div class="b3h" data-root="1">Workspace</div>';
  kidsOf('').forEach(f=>h+=userFolder(f,0));
  /* the floor plan, sorted into folders */
  const genAny=b.parts.some(p=>p.gen);if(genAny){const pl=S.boards.find(x=>x.id==b.link&&x.type=='plan'),pids=folderIds('gf-plan');h+=frow('gf-plan','Floor plan'+(pl?': '+(pl.name||''):''),0,pids.length,pids,1);if(isOpen('gf-plan'))GEN_FOLDERS.forEach(([id,nm])=>{const ids=folderIds(id);if(!ids.length)return;h+=frow(id,nm,1,ids.length,ids,1);if(isOpen(id))h+=items(id,2)})}
  h+=items('',0);
  if(!b.parts.length)h+='<div style="padding:10px;color:var(--mut)">Empty. Use Part to add a block, ball and more.</div>';L.innerHTML=h;
  /* folders: click selects what is inside, arrow opens and closes, eye hides, right-click for more, drag parts onto a folder */
  L.querySelectorAll('.b3r[data-f]').forEach(r=>{const id=r.dataset.f;
   r.onclick=e=>{if(e.target.closest&&e.target.closest('[data-fe]'))return;if(e.target.dataset.ft){setOpen(id,!isOpen(id));explorer();save();return}const ids=folderIds(id);if(e.shiftKey&&E.anchor&&rangePick(r,e))return;if(e.ctrlKey||e.metaKey||e.shiftKey){const all=ids.every(i=>E.sel.includes(i));select(all?E.sel.filter(x=>!ids.includes(x)):E.sel.concat(ids))}else select(ids);E.anchor='f:'+id};
   r.ondblclick=async e=>{if(e.target.dataset.ft)return;const f=fOf(id);if(!f)return;const n=((await askText('Rename folder',f.name))||'').trim();if(n){pushUndo();f.name=n;explorer();save()}};
   r.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();const ids=folderIds(id);if(!ids.length||!ids.every(i=>E.sel.includes(i)))select(ids);folderMenu(id,e.clientX,e.clientY)};
   r.ondragover=e=>{if(!fOf(id)||!E.fdrag)return;e.preventDefault();r.classList.add('dropx')};r.ondragleave=()=>r.classList.remove('dropx');
   r.ondrop=e=>{r.classList.remove('dropx');if(!fOf(id)||!E.fdrag)return;e.preventDefault();const ids=E.fdrag;E.fdrag=null;if(fOf(id)&&ids.some(i=>{const p=part(i),m=p&&p.model&&b.models.find(x=>x.id==p.model);return m&&m.folder&&descendants(m.folder).has(id)&&false}))return;moveTo(ids,id)}});
  L.querySelectorAll('[data-fe]').forEach(x=>x.onclick=ev=>{ev.stopPropagation();setHiddenIds(folderIds(x.dataset.fe))});
  L.querySelectorAll('.b3r[draggable=true]').forEach(r=>{r.ondragstart=e=>{const id=r.dataset.id,mid=r.dataset.m;let ids=id?[id]:b.parts.filter(p=>p.model==mid).map(p=>p.id);if(!ids.every(i=>E.sel.includes(i))){select(ids)}else ids=E.sel.slice();E.fdrag=ids;try{e.dataTransfer.setData('text/plain','lucid-part');e.dataTransfer.effectAllowed='move'}catch(x){}};r.ondragend=()=>{E.fdrag=null;L.querySelectorAll('.dropx').forEach(x=>x.classList.remove('dropx'))}});
  const root=L.querySelector('[data-root]');if(root){root.ondragover=e=>{if(E.fdrag){e.preventDefault();root.classList.add('dropx')}};root.ondragleave=()=>root.classList.remove('dropx');root.ondrop=e=>{root.classList.remove('dropx');if(!E.fdrag)return;e.preventDefault();const ids=E.fdrag;E.fdrag=null;moveTo(ids,'')}}
  L.oncontextmenu=e=>{if(e.target.closest&&e.target.closest('.b3r'))return;e.preventDefault();showMenu(e.clientX,e.clientY,[{t:'New folder...',f:()=>newFolder('')}])};
  const nf=$('#b3nf');if(nf)nf.onclick=()=>newFolder('',false);
  L.querySelectorAll('.b3r[data-id]').forEach(r=>{r.onclick=e=>{if(e.target.dataset.e||e.target.dataset.l)return;const id=r.dataset.id;if(e.shiftKey&&E.anchor&&rangePick(r,e))return;if(e.ctrlKey||e.metaKey){const ids=e.altKey?[id]:expandModels([id]);select(E.sel.includes(id)?E.sel.filter(x=>!ids.includes(x)):E.sel.concat(ids));E.anchor='p:'+id}else if(e.shiftKey){const ids=[id];select(E.sel.includes(id)?E.sel.filter(x=>!ids.includes(x)):E.sel.concat(ids));E.anchor='p:'+id}else{select([id]);E.anchor='p:'+id}};r.ondblclick=async e=>{const p=part(r.dataset.id),n=(await askText('Rename',p.name));if(n){p.name=n;explorer();props();save()}}});
  L.querySelectorAll('.b3r[data-m]').forEach(r=>{r.onclick=e=>{const m=E.b.models.find(x=>x.id==r.dataset.m);if(e.target.closest&&e.target.closest('[data-me]'))return;if(e.target.dataset.t){m.closed=!m.closed;explorer();return}{const ids=E.b.parts.filter(p=>p.model==m.id).map(p=>p.id);if(e.shiftKey&&E.anchor&&rangePick(r,e))return;if(e.ctrlKey||e.shiftKey||e.metaKey){const all=ids.every(i=>E.sel.includes(i));select(all?E.sel.filter(x=>!ids.includes(x)):E.sel.concat(ids))}else select(ids);E.anchor='m:'+m.id}};r.ondblclick=async ()=>{const m=E.b.models.find(x=>x.id==r.dataset.m),n=(await askText('Rename model',m.name));if(n){m.name=n;explorer();save()}}});
  L.querySelectorAll('.b3r[data-id]').forEach(r=>{r.oncontextmenu=e=>{e.preventDefault();const id=r.dataset.id;if(!E.sel.includes(id))select([id]);showMenu(e.clientX,e.clientY,E.partItems(id))}});
  L.querySelectorAll('.b3r[data-m]').forEach(r=>{r.oncontextmenu=e=>{e.preventDefault();const m=E.b.models.find(x=>x.id==r.dataset.m);if(!m)return;const ids=E.b.parts.filter(p=>p.model==m.id).map(p=>p.id);if(!ids.every(i=>E.sel.includes(i)))select(ids);const allH=ids.every(i=>part(i).hide);showMenu(e.clientX,e.clientY,[{t:allH?'Show group':'Hide group',f:()=>setGroupHidden(m.id,!allH)},{t:'Rename group...',f:async()=>{const n=await askText('Rename model',m.name);if(n){m.name=n;explorer();save()}}},{sep:1}].concat(E.partItems(ids[0]).filter(i=>!i.t||!/^(Rename|Hide in 3D)/.test(i.t))))}});
  L.querySelectorAll('[data-me]').forEach(x=>x.onclick=ev=>{ev.stopPropagation();setGroupHidden(x.dataset.me)});
  L.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const p=part(x.dataset.e);p.hide=!p.hide;const m=E.meshes.get(p.id);m.visible=!p.hide;E.dirty=true;explorer();save()});
  L.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{const p=part(x.dataset.l);p.locked=!p.locked;explorer();save()})}
 function openingOf(p){try{if(!p||!p.ref||!E.b.link)return null;const plan=S.boards.find(x=>x.id==E.b.link&&x.type=='plan'),lv=plan&&(plan.lv||[plan])[p.ref.lv];if(!lv)return null;const k=p.ref.k;let o=null;if(k=='w'||k=='wd')o=(lv.walls||[]).find(w=>w.id==p.ref.id&&(w.k=='d'||w.k=='n'));if(!o&&(k=='q'||k=='wd'||k=='w'))o=(lv.polys||[]).find(q=>q.id==p.ref.id&&(q.k=='d'||q.k=='n'));return o?{o,li:p.ref.lv,door:o.k=='d'}:null}catch(e){return null}}
 function openingProps(){const P=$('#b3pl');if(!P||!E||E.sel.length!=1)return;const p=part(E.sel[0]),op=openingOf(p);if(!op)return;const o=op.o,d=document.createElement('details');d.open=true;d.className='b3s';
  d.innerHTML='<summary>'+(op.door?'Door':'Window')+'</summary><label>Open ('+Math.round(o.open||0)+'\u00b0)<input id="b3op" type="range" min="0" max="'+(op.door?110:90)+'" step="5" value="'+(o.open||0)+'"></label><div class="b3g"><button data-op="0">Closed</button> <button data-op="45">Half</button> <button data-op="'+(op.door?90:70)+'">Open</button></div><label>Hinge<select id="b3hg"><option value="l"'+(o.hg!='r'?' selected':'')+'>Left</option><option value="r"'+(o.hg=='r'?' selected':'')+'>Right</option></select></label><label>Swings to<select id="b3sw"><option value="a"'+(o.sw!='b'?' selected':'')+'>Side A</option><option value="b"'+(o.sw=='b'?' selected':'')+'>Side B</option></select></label><div class="b3g">Side A and B are the two faces of the wall. Uses the built-in design (not a door from your Toolbox).</div>';
  P.prepend(d);const apply=ch=>{Object.assign(o,ch);if(!o.open)delete o.open;const li=op.li,id=o.id,keep=E.sel.slice();syncPlan(E.b,true);rebuildAll();const np=E.b.parts.find(q=>q.ref&&q.ref.lv==li&&q.ref.id==id&&/leaf|sash|frame|^door$/i.test(q.name));select(np?[np.id]:keep);save()};
  d.querySelector('#b3op').onchange=e=>apply({open:+e.target.value});d.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>apply({open:+b.dataset.op}));d.querySelector('#b3hg').onchange=e=>apply({hg:e.target.value});d.querySelector('#b3sw').onchange=e=>apply({sw:e.target.value})}
 function props(){propsRaw();try{openingProps()}catch(e){console.error(e)}try{const P=$('#b3pl');if(P&&E&&lockedSel()){const n=document.createElement('div');n.className='b3g';n.style.cssText='padding:6px 10px;color:#b36b00';n.textContent='Locked: you can look at this, but not change it. Untick Locked to edit.';P.prepend(n);P.querySelectorAll('input,select,button,textarea').forEach(x=>{if(x.dataset.k!='locked')x.disabled=true})}}catch(e){console.error(e)}}
 function propsRaw(){const P=$('#b3pl');if(!P||!E)return;const sel=E.sel.map(part).filter(Boolean);if(!sel.length){const e=E.b.env;P.innerHTML='<div class="b3g">Nothing selected</div><div class="b3g">Click a part, or drag a box around several. Right-drag to look around, middle-drag to pan, scroll to zoom. Hold right mouse and press W A S D Q E to fly.</div><div class="b3t">Baseplate</div><label>Height ('+U.lu()+')<input id="b3gy" type="number" step="'+(U.imp()?.1:.05)+'" value="'+U.n(e.gy||0,3)+'"></label>';const gi=P.querySelector('#b3gy');if(gi){gi.onkeydown=ev=>ev.stopPropagation();gi.oninput=()=>{e.gy=U.m(+gi.value||0);lighting();save()}};return}
  const LEN=['px','py','pz','sx','sy','sz','texScale','hh'],p=sel[0],one=sel.length==1,num=(id,l,v,st)=>`<label>${l}<input data-k="${id}" type="number" step="${LEN.includes(id)&&U.imp()?(st?st*2:.1):(st||.05)}" value="${LEN.includes(id)?U.n(v,3):v}"></label>`;
  P.innerHTML=(one?`<details open class="b3s"><summary>Data</summary><label>Name<input data-k="name" value="${esc2(p.name)}"></label><div class="b3g">${SHAPES[p.shape]||(p.shape=='union'?'Union':'Solid')}${p.src?' (Separate to undo)':''}</div></details><details open class="b3s"><summary>Transform</summary><div class="b3t">Position (${U.lu()})</div><div class="b3x">${num('px','X',p.pos[0])}${num('py','Y',p.pos[1])}${num('pz','Z',p.pos[2])}</div>
   <div class="b3t">Orientation</div><div class="b3x">${num('rx','X',p.rot[0],1)}${num('ry','Y',p.rot[1],1)}${num('rz','Z',p.rot[2],1)}</div>
   <div class="b3t">Size (${U.lu()})</div><div class="b3x">${num('sx','X',p.size[0])}${num('sy','Y',p.size[1])}${num('sz','Z',p.size[2])}</div></details>`:`<div class="b3g">${sel.length} parts selected</div>`)+
   `${one&&p.shape=='human'?`<details open class="b3s"><summary>Person</summary>${num('hh','Height ('+U.lu()+')',p.size[1],.05)}<div class="b3g"><button data-hh="1.1">Child</button> <button data-hh="1.65">Small adult</button> <button data-hh="1.75">Average</button> <button data-hh="1.95">Tall</button></div><div class="b3g">Height changes the whole person. Width and depth are under Size.</div></details>`:''}<details open class="b3s"><summary>Appearance</summary><label>Color<input data-k="color" type="color" value="${p.color||'#a3a2a5'}"></label><div class="b3sw">${PALETTE.map(c=>`<i data-c="${c}" style="background:${c}"></i>`).join('')}</div>
   <div class="b3t">Texture</div><div class="b3g"><button id="b3tx">${p.tex?'Change image...':'Use an image...'}</button> ${p.tex?'<button id="b3tx0">Remove</button>':''}</div>${p.tex&&p.shape!='mesh'?num('texScale','Repeat every ('+U.lu()+')',p.texScale||1,.25):''}${(p.tex||(MATS[p.mat||'Plastic']||{}).tex)?`<div class="b3t">Texture placement</div><div class="b3x">${num('tox','Offset X',(p.tOff||[0,0])[0],.05)}${num('toy','Offset Y',(p.tOff||[0,0])[1],.05)}</div><div class="b3x">${num('trx','Repeat X',(p.tRep||[1,1])[0],.1)}${num('try','Repeat Y',(p.tRep||[1,1])[1],.1)}</div>${num('trot','Rotation (degrees)',p.tRot||0,5)}<div class="b3g"><button id="b3t0">Reset placement</button></div>`:''}
   <label>Material<select data-k="mat">${Object.keys(MATS).map(m=>`<option${m==(p.mat||'Plastic')?' selected':''}>${m}</option>`).join('')}</select></label>
   <label>Transparency ${(p.tr||0).toFixed(2)}<input data-k="tr" type="range" min="0" max="1" step=".05" value="${p.tr||0}"></label>
   </details><details open class="b3s"><summary>Behavior</summary><label class="b3c"><input data-k="neg" type="checkbox"${p.neg?' checked':''}> Negate (cuts when you Union)</label><label class="b3c"><input data-k="locked" type="checkbox"${p.locked?' checked':''}> Locked</label></details>`+(p.gen?'<div class="b3g">From the linked floor plan: it is replaced when the plan syncs. Use Keep as mine in the Floor plan menu to detach.</div>':'');
  const tb=P.querySelector('#b3tx');if(tb)tb.onclick=()=>texMenu(tb);P.querySelectorAll('[data-hh]').forEach(bt=>bt.onclick=()=>{pushUndo();const h=+bt.dataset.hh,r=h/p.size[1];p.size=[r4(p.size[0]*r),r4(h),r4(p.size[2]*r)];refreshPart(p);props();save()});const tr0=P.querySelector('#b3t0');if(tr0)tr0.onclick=()=>{pushUndo();sel.forEach(q=>{delete q.tOff;delete q.tRep;delete q.tRot;refreshPart(q)});props();save()};const t0=P.querySelector('#b3tx0');if(t0)t0.onclick=()=>{pushUndo();E.sel.forEach(id=>{const q=part(id);delete q.tex;refreshPart(q)});props();save()};
  let pre=null;const sv=()=>{pre=snapshot()};
  P.querySelectorAll('[data-c]').forEach(i=>i.onclick=()=>{pushUndo();setProp('color',i.dataset.c);props()});
  P.querySelectorAll('input[data-k],select[data-k]').forEach(el=>{const k=el.dataset.k;el.onfocus=sv;el.onpointerdown=sv;
   el.oninput=()=>{let v=el.type=='checkbox'?el.checked:el.type=='number'||el.type=='range'?+el.value:el.value;if(LEN.includes(k))v=U.m(v);
    if(k=='name'){p.name=v;explorer();return}
    if(k=='hh'){const h=Math.max(.2,v),r=h/p.size[1];p.size=[r4(p.size[0]*r),r4(h),r4(p.size[2]*r)];refreshPart(p);E.dirty=true;['sx','sy','sz'].forEach((kk,i)=>{const e2=P.querySelector('[data-k='+kk+']');if(e2)e2.value=U.n(p.size[i],3)});return}
    if(['px','py','pz','rx','ry','rz','sx','sy','sz'].includes(k)){const i='xyz'.indexOf(k[1]),arr=k[0]=='p'?p.pos:k[0]=='r'?p.rot:p.size;arr[i]=k[0]=='s'?Math.max(.01,v):v;if(k[0]=='s'&&p.tex){refreshPart(p);return}const m=E.meshes.get(p.id);m.position.fromArray(p.pos);m.rotation.set(T.MathUtils.degToRad(p.rot[0]),T.MathUtils.degToRad(p.rot[1]),T.MathUtils.degToRad(p.rot[2]));m.scale.fromArray(p.size);E.dirty=true;return}
    if(k=='texScale'){sel.forEach(q=>q.texScale=Math.max(.05,v));sel.forEach(refreshPart);return}
    if(['tox','toy','trx','try','trot'].includes(k)){sel.forEach(q=>{q.tOff=(q.tOff||[0,0]).slice();q.tRep=(q.tRep||[1,1]).slice();if(k=='tox')q.tOff[0]=v;if(k=='toy')q.tOff[1]=v;if(k=='trx')q.tRep[0]=v||1;if(k=='try')q.tRep[1]=v||1;if(k=='trot')q.tRot=v;refreshPart(q)});E.dirty=true;return}if(k=='locked'||k=='neg'){sel.forEach(q=>q[k]=v);if(k=='neg')sel.forEach(refreshPart);explorer();return}
    sel.forEach(q=>q[k]=v);sel.forEach(refreshPart);E.dirty=true};
   el.onchange=()=>{if(pre){pushUndo(pre);pre=null}save();if(el.type=='range'||el.tagName=='SELECT')props()}})}
 function addTexture(src,name){const E0=E;const im=new Image();im.onload=()=>{const k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const s2=c.toDataURL('image/jpeg',.85);if(E!==E0||!E.sel.length)return alert('Select a part first, then pick the image.');E.b.textures=E.b.textures||[];let t=E.b.textures.find(x=>x.src==s2);if(!t){t={id:uid2(),name:name||'Texture',src:s2};E.b.textures.push(t)}pushUndo();E.sel.forEach(id=>{const q=part(id);q.tex=t.id;q.color='#ffffff';refreshPart(q)});props();save()};im.src=src}
 function texMenu(btn){const r=btn.getBoundingClientRect();showMenu(r.left,r.bottom+2,[{t:'From a file on this computer...',f:()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>addTexture(fr.result,f.name.replace(/\.[^.]+$/,''));fr.readAsDataURL(f)};i.click()}},{t:'From an image card on a board...',f:pickBoardImage}].concat((E.b.textures||[]).map(t=>({t:'Reuse: '+t.name,f:()=>{pushUndo();E.sel.forEach(id=>{const q=part(id);q.tex=t.id;q.color='#ffffff';refreshPart(q)});props();save()}}))))}
 function pickBoardImage(){const M=modal('Pick an image','620px'),g=ek('div',{},M.body);g.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;max-height:60vh;overflow:auto';let n=0;S.boards.forEach(bd=>(bd.items||[]).forEach(it=>{if(it.t!='img'||!it.src||++n>120)return;const d=ek('div',{},g);d.style.cssText='cursor:pointer;border:1px solid var(--line);border-radius:8px;overflow:hidden';d.innerHTML='<img loading="lazy" src="'+it.src+'" style="width:100%;height:90px;object-fit:cover">';d.onclick=()=>{M.close();addTexture(it.src,it.name||it.caption||'Board image')}}));if(!n)g.textContent='No image cards yet.';ek('button',{textContent:'Cancel',onclick:M.close},M.foot)}
function buildToolsState(){const t=$('#tools');if(!t||!E)return;t.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool==E.tool));const sp=t.querySelector('[data-sp] .lb');if(sp)sp.textContent=E.space=='world'?'World':'Local';const lk=t.querySelector('[data-lock]');if(lk)lk.classList.toggle('on',!!(E.sel.length&&E.sel.every(id=>part(id)&&part(id).locked)))}
 function lockSel(){if(!E.sel.length)return;pushUndo();const v=!part(E.sel[0]).locked;E.sel.forEach(id=>part(id).locked=v);explorer();props();buildToolsState();save()}
 function buildTools(){const t=$('#tools');if(!t)return;t.innerHTML='';
  const btn=(ic,lb,tip,f,o)=>{const b=document.createElement('button');b.className='rbn';b.innerHTML=LI(ic)+'<span class="lb">'+lb+'</span>';b.title=tip||lb;b.onclick=f;if(o)Object.assign(b.dataset,o);t.append(b);return b},sep=()=>{const s=document.createElement('span');s.className='rsep';t.append(s)};
  if(!E){const m=document.createElement('span');m.textContent='3D Build';t.append(m);return}
    [['select','Select','Select tool (Ctrl+1)'],['move','Move','Move tool (Ctrl+2)'],['scale','Scale','Scale tool (Ctrl+3)'],['rotate','Rotate','Rotate tool (Ctrl+4)']].forEach(([k,l,tp])=>btn(k,l,tp,()=>setTool(k),{tool:k}));
  btn('space','World','Move and rotate along the world axes or the part\'s own axes',()=>{E.space=E.space=='world'?'local':'world';attachGizmo();buildToolsState()},{sp:1});sep();
  {const b=btn('lock','Collisions','Collisions: parts you move, turn or resize stop when they touch another part, like Roblox Studio (C)',toggleCollide,{col:1});b.classList.toggle('on',!!E.b.env.collide);const ic=b.querySelector('svg');if(ic)ic.outerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="9" width="8" height="8"/><rect x="13" y="6" width="8" height="8"/><path d="M12 4v3M5 5l2 2M19 18l-2-2" stroke-linecap="round"/></svg>'}sep();
  [['ruler','Ruler','Measure a distance: click two points (Esc clears)'],['wall','Wall','Draw walls: drag on the ground (Shift keeps it straight)'],['door','Door','Draw a door: drag along a wall'],['window','Window','Draw a window: drag along a wall'],['stairs','Stairs','Draw stairs: drag from the bottom step to the top step']].forEach(([k,l,tp])=>btn(k,l,tp,()=>setTool(k=='window'?'win':k),{tool:k=='window'?'win':k}));sep();
  btn('toolbox','Toolbox','Your saved furniture and the built-in pieces, with pictures',ev=>furnGallery({mode:'3d',title:'Toolbox',anchor:ev.currentTarget,closeOnPick:false,onPick:rec=>insertPiece(rec)}));btn('savepiece','Save piece','Save the selected parts as a piece in your Toolbox',savePiece);
  btn('panel','Panels','Show or hide the Explorer and Properties panels (they also open by themselves when you select a part)',()=>{E.pin=!E.pin;sidePanel()},{pn:1});btn('part','Part','Insert a part (block, ball, wedge...)',ev=>{const r=ev.currentTarget.getBoundingClientRect();showMenu(r.left,r.bottom+2,Object.keys(SHAPES).map(k=>({t:SHAPES[k],img:thumb('shape',k),f:()=>addPart(k)})))});
  btn('material','Material','Material for the selected parts and new parts',ev=>{const r=ev.currentTarget.getBoundingClientRect();showMenu(r.left,r.bottom+2,Object.keys(MATS).map(m=>({t:m,img:thumb('mat',m),f:()=>{E.mat=m;if(E.sel.length){pushUndo();setProp('mat',m);props()}}})).concat([{sep:1},{t:'Texture from an image...',f:()=>{if(!E.sel.length)return alert('Select a part first.');texMenu(document.querySelector('#tools button'))}}]))});
  {const c=document.createElement('label');c.className='rbn';c.title='Color for the selected parts and new parts';c.innerHTML=LI('color')+'<span class="lb">Color</span>';const ci=document.createElement('input');ci.type='color';ci.value=E.color||'#a3a2a5';const tint=()=>{c.style.color=ci.value};tint();ci.oninput=()=>{E.color=ci.value;tint();if(E.sel.length){setProp('color',ci.value);props()}};c.append(ci);t.append(c)}
  btn('group','Group','Group the selected parts into a model (Ctrl+G)',group);btn('ungroup','Ungroup','Ungroup (Ctrl+U)',ungroup);btn('lock','Lock','Lock or unlock the selected parts (Ctrl+L)',lockSel,{lock:1});sep();
  btn('union','Union','Union: join parts into one solid (Ctrl+Alt+G)',()=>csg('u'));btn('intersect','Intersect','Keep only where two parts overlap (Ctrl+Alt+I)',()=>csg('i'));
  btn('negate','Negate','Make parts cut holes when you Union (Ctrl+Alt+N)',negateSel);btn('separate','Separate','Split a Union back into its parts (Ctrl+Alt+U)',separate);sep();
  btn('del','Delete','Delete (Del)',deleteSel);btn('undo','Undo','Undo (Ctrl+Z)',undo);btn('redo','Redo','Redo (Ctrl+Y)',redo);sep();
  {const g=document.createElement('span');g.className='b3inc';g.title='Move and rotate increments. Type 0 for no snapping.';
   g.innerHTML='<span class="pw"><label class="pill" title="How far Move steps, in '+(U.imp()?'feet':'metres')+' (0 = free)">'+LI('move')+'<input data-inc="d" type="number" min="0" step="0.05"><em>'+U.lu()+'</em></label><span class="lb">Move step</span></span><span class="pw"><label class="pill" title="How far Rotate steps, in degrees (0 = free)">'+LI('rotate')+'<input data-inc="r" type="number" min="0" step="1"><em>\u00B0</em></label><span class="lb">Rotate step</span></span>';
   const env=E.b.env,di=g.querySelector('[data-inc=d]'),ri=g.querySelector('[data-inc=r]');
   di.value=U.n(env.snap||0,3);ri.value=env.rsnap!==undefined?env.rsnap:((env.snap||0)?(env.snap>=1?45:env.snap>=.5?15:5):0);
   const apply=()=>{env.snap=Math.max(0,U.m(+di.value||0));env.rsnap=Math.max(0,+ri.value||0);applySnap();save()};
   [di,ri].forEach(i=>{i.onchange=apply;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'){apply();i.blur()}}});t.append(g)}
  btn('view','View','Grid, shadows, baseplate, time of day',ev=>{const r=ev.currentTarget.getBoundingClientRect(),e=E.b.env,tog=(k)=>()=>{e[k]=!e[k];lighting();save()};showMenu(r.left,r.bottom+2,[{t:(e.grid?'\u2713 ':'')+'Grid',f:tog('grid')},{t:(e.shadows?'\u2713 ':'')+'Shadows',f:tog('shadows')},{t:(e.ground_on?'\u2713 ':'')+'Baseplate',f:tog('ground_on')},{t:'Baseplate height...',f:async()=>{const v=await askText('Baseplate height in '+U.word(),String(U.n(e.gy||0,3)));if(v!=null&&!isNaN(parseFloat(v))){e.gy=U.m(parseFloat(v));lighting();props();save()}}},{sep:1},{t:'Daytime',f:()=>{e.sun=14;lighting();save()}},{t:'Sunset',f:()=>{e.sun=18;lighting();save()}},{t:'Night',f:()=>{e.sun=23;lighting();save()}},{t:'Time of day...',f:async ()=>{const v=(await askText('Hour of day (0-24)',e.sun));if(v!=null&&!isNaN(+v)){e.sun=+v;lighting();save()}}},{t:'Sky color...',f:()=>colorPrompt('Sky color',e.sky,v=>{e.sky=v;lighting();save()})},{t:'Ground color...',f:()=>colorPrompt('Ground color',e.ground,v=>{e.ground=v;lighting();save()})},{sep:1},{t:'Focus on selection (F)',f:focus}])});
  btn('house','Floor plan','Link this build to a floor plan',ev=>{const r=ev.currentTarget.getBoundingClientRect(),plans=S.boards.filter(x=>x.type=='plan');const it=plans.map(p=>({t:(E.b.link==p.id?'\u2713 ':'')+'Link to '+p.name,f:()=>{E.b.link=p.id;syncPlan(E.b);rebuildAll();explorer();focusAll();save()}}));
   if(E.b.link)it.push({sep:1},{t:(E.b.autoRooms!==false?'\u2713 ':'')+'Floors and ceilings from the walls',f:()=>{E.b.autoRooms=E.b.autoRooms===false;syncPlan(E.b,true);rebuildAll();select([]);explorer();save();toastMsg(E.b.autoRooms===false?'Only rooms you drew get floors':'Every closed loop of walls gets a floor and ceiling')}},{t:'Sync from floor plan now',f:()=>{syncPlan(E.b);rebuildAll();select([]);save()}},{t:'Keep as mine (stop syncing)',f:()=>{E.b.parts.forEach(p=>{delete p.gen;delete p.ref});delete E.b.gl;E.b.models.forEach(m=>delete m.gen);delete E.b.link;explorer();save()}});if(!plans.length)it.push({t:'No floor plans yet',f:()=>{}});showMenu(r.left,r.bottom+2,it)});
  btn('import','Import','Import a 3D model (.glb, .gltf, .obj, .stl, .ply) or a floor plan (.dxf, one file or one per floor) and build it in 3D',importModelDialog);
  btn('export','Export','Export the model or a picture',ev=>{const r=ev.currentTarget.getBoundingClientRect(),pic=f=>()=>{E.renderer.render(E.scene,E.camera);window.saveCanvasAs(E.renderer.domElement,f,E.b.name||'build')};
   showMenu(r.left,r.bottom+2,[{h:'3D models'},{t:'GLB, for Blender, Unity, Unreal, web (.glb)',f:()=>exportMesh('glb')},{t:'OBJ (.obj)',f:()=>exportMesh('obj')},{t:'STL, for 3D printing (.stl)',f:()=>exportMesh('stl')},{t:'PLY with colors (.ply)',f:()=>exportMesh('ply')},{t:'CAD file (.dxf)',f:()=>exportMesh('dxf')},{sep:1},{h:'Pictures'},{t:'PNG (.png)',f:pic('png')},{t:'JPEG (.jpg)',f:pic('jpg')},{t:'WebP (.webp)',f:pic('webp')}])});
  buildToolsState()}
 function negateSel(){if(!E.sel.length)return;if(lockedSel())return lockMsg();pushUndo();const v=!part(E.sel[0]).neg;E.sel.forEach(id=>part(id).neg=v);E.sel.forEach(id=>refreshPart(part(id)));props();save()}
 function revealSel(){if(!E||!E.sel.length)return;E.sel.forEach(id=>{const p=E.b.parts.find(x=>x.id==id),m=p&&p.model&&E.b.models.find(x=>x.id==p.model);if(m&&m.closed)m.closed=false;const h=p&&homeOf(p);if(h){let n=0,g=h;while(g&&n++<20){setOpen(g,true);const f=fOf(g);g=f&&f.parent;if(!f&&/^gf-/.test(h))setOpen('gf-plan',true)}}});explorer();const r=document.querySelector('#b3el .b3r.on[data-id]');if(r)r.scrollIntoView({block:'center'})}
 function focusAll(){const s=E.sel;E.sel=[];focus();E.sel=s}
 function colorPrompt(title,cur,cb){const M=modal(title,'260px');const i=ek('input',{type:'color',value:cur},M.body);i.style.cssText='width:100%;height:48px';i.oninput=()=>cb(i.value);ek('button',{textContent:'Close',onclick:M.close},M.foot)}

 /* ---------- import a 3D model file (.glb .gltf .obj .stl .ply) ---------- */
 const MESH_CAP=40000;
 function simplifyTris(v,cap,uv){let tris=v.length/9;if(tris<=cap)return{v,uv};let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],v[i+k]);mx[k]=Math.max(mx[k],v[i+k])}
  const ext=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2],1e-6);let g=Math.round(Math.sqrt(cap)*1.6),out=v,outUv=uv;
  const nv=v.length/3,uq=i=>{if(!uv)return 0;const a=Math.max(0,Math.min(1999,Math.floor(uv[i*2]*24)+1000)),b=Math.max(0,Math.min(1999,Math.floor(uv[i*2+1]*24)+1000));return a*2000+b};
  for(let it=0;it<10;it++){const acc=new Map(),key=new Float64Array(nv);
   for(let i=0,n=0;i<v.length;i+=3,n++){const ix=Math.min(g-1,Math.floor((v[i]-mn[0])/ext*g)),iy=Math.min(g-1,Math.floor((v[i+1]-mn[1])/ext*g)),iz=Math.min(g-1,Math.floor((v[i+2]-mn[2])/ext*g)),k=(ix+iy*g+iz*g*g)*4e6+uq(n);key[n]=k;let a=acc.get(k);if(!a){a=[0,0,0,0,0,0];acc.set(k,a)}a[0]+=v[i];a[1]+=v[i+1];a[2]+=v[i+2];a[3]++;if(uv){a[4]+=uv[n*2];a[5]+=uv[n*2+1]}}
   const o=[],ou=[];for(let t=0;t<key.length;t+=3){const k0=key[t],k1=key[t+1],k2=key[t+2];if(k0==k1||k1==k2||k0==k2)continue;for(let c=0;c<3;c++){const a=acc.get(key[t+c]);o.push(a[0]/a[3],a[1]/a[3],a[2]/a[3]);if(uv)ou.push(a[4]/a[3],a[5]/a[3])}}
   out=Float32Array.from(o);outUv=uv?Float32Array.from(ou):null;if(out.length/9<=cap||g<8)break;g=Math.floor(g*.82)}
  return{v:out,uv:outUv}}
 function packUV(uv){let u0=1e30,v0=1e30,u1=-1e30,v1=-1e30;for(let i=0;i<uv.length;i+=2){u0=Math.min(u0,uv[i]);u1=Math.max(u1,uv[i]);v0=Math.min(v0,uv[i+1]);v1=Math.max(v1,uv[i+1])}
  const du=Math.max(1e-6,u1-u0),dv=Math.max(1e-6,v1-v0),q=new Uint16Array(uv.length);for(let i=0;i<uv.length;i+=2){q[i]=Math.round((uv[i]-u0)/du*65535);q[i+1]=Math.round((uv[i+1]-v0)/dv*65535)}
  const u=new Uint8Array(q.buffer);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return{uv:btoa(s),uvr:[u0,v0,u0+du,v0+dv]}}
 function packMesh(v){let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],v[i+k]);mx[k]=Math.max(mx[k],v[i+k])}
  const sz=[0,1,2].map(k=>Math.max(.001,mx[k]-mn[k])),q=new Int16Array(v.length);for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++)q[i+k]=Math.round(((v[i+k]-mn[k])/sz[k]-.5)*65534);
  const u=new Uint8Array(q.buffer);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return{mesh:btoa(s),size:sz,center:[0,1,2].map(k=>(mn[k]+mx[k])/2)}}

 /* ---- v1.40: a floor plan file (.dxf) straight into the 3D build, no linked 2D plan needed ---- */
 function dxfLines(txt,k){const L=txt.split(/\r?\n/),SG=[];let c=null;
  const fl=()=>{if(!c)return;if(c.t=='LINE'){if(c.v.length==2)SG.push([c.v[0].slice(),c.v[1].slice()])}else{for(let j=0;j<c.v.length-1;j++)SG.push([c.v[j].slice(),c.v[j+1].slice()]);if(c.cl&&c.v.length>2)SG.push([c.v[c.v.length-1].slice(),c.v[0].slice()])}c=null};
  for(let i=0;i+1<L.length;i+=2){const code=L[i].trim(),v=L[i+1].trim();if(code=='0'){fl();if(v=='LINE'||v=='LWPOLYLINE')c={t:v,v:[],cl:0};continue}if(!c)continue;
   if(c.t=='LINE'){if(code=='10')c.v[0]=[+v,0];if(code=='20'&&c.v[0])c.v[0][1]=+v;if(code=='11')c.v[1]=[+v,0];if(code=='21'&&c.v[1])c.v[1][1]=+v}
   else{if(code=='10')c.v.push([+v,0]);if(code=='20'&&c.v.length)c.v[c.v.length-1][1]=+v;if(code=='70')c.cl=(+v)&1}}
  fl();SG.forEach(s=>s.forEach(q=>{q[0]*=k;q[1]*=-k}));return SG.slice(0,5000)}
 async function importPlanFiles(files){
  files=[...files].filter(f=>/\.dxf$/i.test(f.name));if(!files.length||!E||!E.b)return;
  const rank=window.floorRank||(()=>0);files.sort((a,b)=>rank(a.name)-rank(b.name)||a.name.localeCompare(b.name));
  if(E.b.link&&!(await askYes('This 3D build follows a 2D floor plan, which would overwrite what you import here. Import the file anyway as separate parts?')))return;
  stat('Reading '+files.length+' floor plan file'+(files.length>1?'s':'')+'...');
  try{const R=[];let unit=null;
   for(const f of files){const txt=await f.text();let d=null,r=null;try{d=window.parseSP&&parseSP(txt);r=d&&d.hdr?spShapes(d,SPK[d.hdr.units]||.0254):null}catch(e){r=null}
    if(r&&(r.polys.length||r.furn.length))R.push({name:f.name,polys:r.polys,labels:r.labels,furn:r.furn,walls:[]});
    else{if(unit==null){const u=((await askText('What unit is the drawing in? Type mm, cm, m, ft or in','mm'))||'').trim().toLowerCase();unit={mm:.001,cm:.01,m:1,ft:.3048,in:.0254}[u];if(!unit){stat('Import cancelled');return alert('Unit not recognised.')}}
     const SG=dxfLines(txt,unit);if(!SG.length)continue;R.push({name:f.name,polys:[],labels:[],furn:[],walls:SG.map(s=>({a:s[0],b:s[1],k:'w'}))})}}
   if(!R.length){stat('Nothing to import',1);return alert('No floor plan shapes were found. This reads Space Planner files and plain LINE / LWPOLYLINE drawings saved as text (ASCII) DXF.')}
   let mx=1e18,my=1e18;R.forEach(r=>{r.polys.forEach(q=>q.p.forEach(a=>{mx=Math.min(mx,a[0]);my=Math.min(my,a[1])}));r.furn.forEach(f=>{mx=Math.min(mx,f.x);my=Math.min(my,f.y)});r.walls.forEach(w=>[w.a,w.b].forEach(a=>{mx=Math.min(mx,a[0]);my=Math.min(my,a[1])}))});
   const sx=v=>+(v-mx+1).toFixed(2),sy=v=>+(v-my+1).toFixed(2);let pre=R[0].name;R.forEach(x=>{while(!x.name.startsWith(pre))pre=pre.slice(0,-1)});if(R.length<2)pre='';
   const base=(R.length>1?pre:R[0].name).replace(/\.dxf$/i,'').replace(/[_-]+$/,'').replace(/_/g,' ').trim()||'Floor plan';
   const lv=R.map((r,i)=>({n:(r.name.slice(pre.length).replace(/\.dxf$/i,'').replace(/_/g,' ').trim()||('Floor '+(i+1))),
    walls:r.walls.map(w=>({a:[sx(w.a[0]),sy(w.a[1])],b:[sx(w.b[0]),sy(w.b[1])],k:'w'})),labels:r.labels.map(l=>({x:sx(l.x),y:sy(l.y),t:l.t})),
    furn:r.furn.map(f=>({k:f.k,x:sx(f.x),y:sy(f.y),w:+f.w.toFixed(2),d:+f.d.toFixed(2),h:f.h})),polys:r.polys.map(q=>({k:q.k,p:q.p.map(a=>[sx(a[0]),sy(a[1])])}))}));
   const tmp={id:'tmp-'+uid2(),type:'plan',name:base,lv,cl:0,walls:lv[0].walls,labels:lv[0].labels,furn:lv[0].furn,polys:lv[0].polys};
   /* build the parts in a scratch build, then keep them as ordinary parts you can move and edit */
   const scratch={id:'scratch',type:'build',name:'scratch',link:tmp.id,parts:[],models:[],env:{}};S.boards.push(tmp);
   try{syncPlan(scratch,true)}finally{S.boards.splice(S.boards.indexOf(tmp),1)}
   pushUndo();const b=E.b;b.folders=b.folders||[];b.parts=b.parts||[];b.models=b.models||[];
   const root={id:uid2(),name:base};b.folders.push(root);const sub={},fo=n=>sub[n]||(sub[n]=(()=>{const f={id:uid2(),name:n,parent:root.id};b.folders.push(f);return f})());
   const kind=p=>{const n=p.name||'';if(/ceiling/i.test(n))return'Ceilings';if(/floor|slab/i.test(n))return'Floors';if(/wall/i.test(n)&&!/door|window/i.test(n))return'Walls';if(/door|window|jamb|frame|sash|leaf|handle|panel|glass|bar|sill/i.test(n))return'Doors and windows';return'Furniture and other'};
   const mm={};scratch.models.forEach(m=>{const mine=scratch.parts.filter(p=>p.model==m.id);if(!mine.length)return;const nm={id:uid2(),name:m.name,folder:fo(kind(mine[0])).id};b.models.push(nm);mm[m.id]=nm.id});
   scratch.parts.forEach(p=>{delete p.gen;delete p.ref;p.id=uid2();if(p.model){if(mm[p.model])p.model=mm[p.model];else delete p.model}if(!p.model)p.folder=fo(kind(p)).id;b.parts.push(p)});
   const ids=scratch.parts.map(p=>p.id);rebuildAll();select(ids.slice(0,0));explorer();save();E.dirty=true;
   stat('Imported '+base+': '+ids.length+' parts in '+lv.length+' floor'+(lv.length>1?'s':'')+', in the folder "'+base+'"')}
  catch(e){console.error(e);stat('Could not import the floor plan',1);alert('Could not import that file: '+(e.message||e))}}
 async function importModel(file,at){
  if(!file)return;const ext=(file.name.split('.').pop()||'').toLowerCase();if(ext=='dxf')return importPlanFiles([file]);if(!['glb','gltf','obj','stl','ply'].includes(ext))return alert('That file type is not supported. Use .glb, .gltf, .obj, .stl, .ply or a floor plan .dxf.');
  stat('Importing '+file.name+'...');
  try{await loadImporters();
   let obj,zUp=false;
   if(ext=='glb'||ext=='gltf'){const buf=await file.arrayBuffer();obj=await new Promise((res,rej)=>new T.GLTFLoader().parse(ext=='gltf'?new TextDecoder().decode(buf):buf,'',g=>res(g.scene),e=>rej(new Error((e&&e.message)||'Could not read the model'))))}
   else if(ext=='obj'){obj=new T.OBJLoader().parse(await file.text())}
   else if(ext=='stl'){const g=new T.STLLoader().parse(await file.arrayBuffer());obj=new T.Mesh(g,new T.MeshStandardMaterial({color:0xbdbdbd}));zUp=true}
   else{const g=new T.PLYLoader().parse(await file.arrayBuffer());obj=new T.Mesh(g,new T.MeshStandardMaterial({color:g.getAttribute('color')?0xffffff:0xbdbdbd}));zUp=true}
   obj.updateMatrixWorld(true);
   const groups=new Map();let total=0;const bb=new T.Box3(),tmp=new T.Vector3();
   const imgs=new Map(),texOut=[],tpBy={};const texId=mt=>{const mp=mt&&mt.map,im=mp&&mp.image;if(!im||!(im.width||im.videoWidth))return'';if(imgs.has(im))return imgs.get(im);if(texOut.length>=8){imgs.set(im,'');return''}try{const w=im.width||im.videoWidth,h=im.height||im.videoHeight,alpha=!!(mt.alphaTest>0||mt.transparent),k=Math.min(1,(alpha?512:1024)/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const src=alpha?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.85),id=uid2();texOut.push({id,name:'Imported texture',src,flipY:!!mp.flipY});imgs.set(im,id);return id}catch(e){imgs.set(im,'');return''}};
   const addTri=(key,tr,a,b,c,m,uvs)=>{let G=groups.get(key);if(!G){const kk=key.split('|');G={col:kk[0],tr:+kk[1],tex:kk[2]||'',v:[],uv:[],tp:tpBy[key]};groups.set(key,G)}for(const pt of [a,b,c]){tmp.copy(pt).applyMatrix4(m);if(zUp){const y=tmp.y;tmp.y=tmp.z;tmp.z=-y}G.v.push(tmp.x,tmp.y,tmp.z);bb.expandByPoint(tmp)}if(uvs)G.uv.push(...uvs);total++};
   obj.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const g=o.geometry,pos=g.attributes.position,idx=g.index,m=o.matrixWorld,mats=Array.isArray(o.material)?o.material:[o.material],A=new T.Vector3(),Bv=new T.Vector3(),C=new T.Vector3();
    const uva=g.attributes.uv;const colOf=mt=>{const c=(mt&&mt.color)?'#'+mt.color.getHexString():'#bdbdbd';const tr=mt&&mt.transparent&&mt.opacity<1?Math.round((1-mt.opacity)*100)/100:0;const tid=uva?texId(mt):'',kk=c+'|'+tr+'|'+tid;if(tid&&mt.map&&!tpBy[kk]){const mp=mt.map;tpBy[kk]={o:[+(mp.offset.x||0).toFixed(4),+(mp.offset.y||0).toFixed(4)],r:[+(mp.repeat.x||1).toFixed(4),+(mp.repeat.y||1).toFixed(4)],rot:+((mp.rotation||0)*180/Math.PI).toFixed(2)}}return kk};
    const ranges=g.groups&&g.groups.length&&mats.length>1?g.groups.map(x=>({s:x.start,c:x.count,m:mats[x.materialIndex]})):[{s:0,c:idx?idx.count:pos.count,m:mats[0]}];
    ranges.forEach(r=>{const key=colOf(r.m);for(let i=r.s;i<r.s+r.c;i+=3){const i0=idx?idx.getX(i):i,i1=idx?idx.getX(i+1):i+1,i2=idx?idx.getX(i+2):i+2;A.fromBufferAttribute(pos,i0);Bv.fromBufferAttribute(pos,i1);C.fromBufferAttribute(pos,i2);const tid=key.split('|')[2],fy=tid?(texOut.find(x=>x.id==tid)||{}).flipY:false,U3=tid?[i0,i1,i2].map(ii=>[uva.getX(ii),fy?1-uva.getY(ii):uva.getY(ii)]).flat():null;addTri(key,0,A,Bv,C,m,U3)}})});
   if(!total)throw new Error('No shapes found in that file');
   let size=new T.Vector3();bb.getSize(size);const mxd=Math.max(size.x,size.y,size.z);let k=1;if(mxd>60)k=.001;if(mxd*k>40)k=4/mxd;else if(mxd*k<.05)k=1/mxd;
   const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,by=bb.min.y,sp0=spawnAt(),gy=sp0.y,px=at?at[0]:sp0.x,pz=at?at[1]:sp0.z;
   pushUndo();E.b.textures=E.b.textures||[];texOut.forEach(t=>{E.b.textures.push({id:t.id,name:t.name,src:t.src})});const base=file.name.replace(/\.[^.]+$/,''),ids=[],list=[...groups.values()].sort((a,b)=>b.v.length-a.v.length).slice(0,40);
   const mid=list.length>1?uid2():null;if(mid){E.b.models=E.b.models||[];E.b.models.push({id:mid,name:base})}
   const sumTris=list.reduce((s,x)=>s+x.v.length/9,0);let kept=0;
   list.forEach((G,gi)=>{const v=Float32Array.from(G.v);for(let i=0;i<v.length;i+=3){v[i]=(v[i]-cx)*k;v[i+1]=(v[i+1]-by)*k;v[i+2]=(v[i+2]-cz)*k}
    const cap=Math.max(300,Math.round(MESH_CAP*(v.length/9)/sumTris)),sr=simplifyTris(v,cap,G.tex&&G.uv.length==v.length/3*2?Float32Array.from(G.uv):null),sv=sr.v;if(sv.length<9)return;kept+=sv.length/9;const pk=packMesh(sv),pu=sr.uv?packUV(sr.uv):null;
    const p=newPart('block',{name:list.length>1?base+' '+(gi+1):base,shape:'mesh',mesh:pk.mesh,pos:[r4(px+pk.center[0]),r4(gy+pk.center[1]),r4(pz+pk.center[2])],size:pk.size.map(r4),rot:[0,0,0],color:G.col,mat:'Plastic',tr:G.tr||0,model:mid||undefined});if(!mid)delete p.model;if(pu&&G.tex){p.uv=pu.uv;p.uvr=pu.uvr;p.tex=G.tex;if(G.tp){if(G.tp.o[0]||G.tp.o[1])p.tOff=G.tp.o;if(G.tp.r[0]!=1||G.tp.r[1]!=1)p.tRep=G.tp.r;if(G.tp.rot)p.tRot=G.tp.rot}}
    E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);ids.push(p.id)});
   try{const ps=ids.map(part).filter(Boolean);if(ps.length){const e=makePiece(ps,base);S.myFurn=(S.myFurn||[]).filter(x=>x.name!=base).concat([e])}}catch(x){console.error(x)}
   select(ids);save();E.dirty=true;
   stat('Imported '+file.name+': '+U.n(size.x*k)+' x '+U.n(size.y*k)+' x '+U.n(size.z*k)+' '+U.lu()+(total>kept?' (simplified from '+total+' to '+kept+' triangles so it saves properly)':''))}
  catch(e){console.error(e);stat('Could not import '+file.name,1);alert('Could not import that file: '+(e.message||e)+(/draco|meshopt|compress/i.test(String(e.message))?'\nThis model uses compression. Export it again from Blender (or download another version) without Draco compression.':'')+(ext=='gltf'?'\n.gltf files that point to separate .bin or texture files cannot be read. Use the .glb version.':''))}}
 function importModelDialog(){const i=document.createElement('input');i.type='file';i.accept='.glb,.gltf,.obj,.stl,.ply,.dxf';i.multiple=true;i.onchange=()=>{const fs=[...i.files],dx=fs.filter(f=>/\.dxf$/i.test(f.name));if(dx.length)importPlanFiles(dx);else importModel(fs[0])};i.click()}
 function exportMesh(kind){const g=new T.Group();E.meshes.forEach((m,id)=>{const p=part(id);if(p&&!p.hide&&!p.neg){const c=new T.Mesh(m.geometry,m.material);c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);g.add(c)}});g.updateMatrixWorld(true);
  if(kind=='dxf'){window.exportBuildDxf(g,E.b.name);return}if(kind=='glb'){window.exportBuildGlb(g,E.b.name);return}if(kind=='ply'){window.exportBuildPly(g,E.b.name);return}const txt=kind=='obj'?new T.OBJExporter().parse(g):new T.STLExporter().parse(g);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download=(E.b.name||'build')+'.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);stat('Exported '+a.download)}

 /* ---------- draw walls, doors and windows like in the 2D planner ---------- */
 const WALL_H=2.6,DOOR_H=2.1;
 function planOf(){return E.b.link?S.boards.find(x=>x.id==E.b.link&&x.type=='plan'):null}
 function startDraw(e){const el=E.renderer.domElement,r=el.getBoundingClientRect(),plan=planOf(),y0=plan?(plan.cl||0)*2.8:0,pl=new T.Plane(new T.Vector3(0,1,0),-y0),ray=new T.Raycaster();
  const sn=E.b.env.snap>0?E.b.env.snap:.05,at=ev=>{ray.setFromCamera(new T.Vector2((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1),E.camera);const p=new T.Vector3();if(!ray.ray.intersectPlane(pl,p))return null;return[Math.round(p.x/sn)*sn,Math.round(p.z/sn)*sn]};
  const a=at(e);if(!a)return;let b=a;const kind=E.tool=='wall'?'w':E.tool=='door'?'d':E.tool=='stairs'?'s':'n',col=kind=='w'?0x222222:kind=='d'?0x8a5a2b:kind=='s'?0xc9a36a:0x4a90d9;
  const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(a[0],y0+.05,a[1]),new T.Vector3(a[0],y0+.05,a[1])]),ln=new T.Line(geo,new T.LineBasicMaterial({color:col,depthTest:false}));ln.renderOrder=999;E.scene.add(ln);
  el.setPointerCapture(e.pointerId);
  const mv=ev=>{let q=at(ev);if(!q)return;if(ev.shiftKey){if(Math.abs(q[0]-a[0])>=Math.abs(q[1]-a[1]))q=[q[0],a[1]];else q=[a[0],q[1]]}b=q;
   geo.setFromPoints([new T.Vector3(a[0],y0+.05,a[1]),new T.Vector3(b[0],y0+.05,b[1])]);E.dirty=true;try{stat(U.fmt(Math.hypot(b[0]-a[0],b[1]-a[1])))}catch(x){}};
  const up=ev=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);try{el.releasePointerCapture(ev.pointerId)}catch(x){}E.scene.remove(ln);geo.dispose();E.dirty=true;
   if(Math.hypot(b[0]-a[0],b[1]-a[1])<.1)return;addWallLike(kind,a,b,y0)};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)}
 function addWallLike(kind,a,b,y0){const plan=planOf();pushUndo();
  if(kind=='s'){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),W=1.0,H=2.8,cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;
   if(plan){ensureIds(plan);const lv=plan.lv?plan.lv[plan.cl||0]:plan;(lv.furn=lv.furn||[]).push({id:'e'+Math.random().toString(36).slice(2,9),k:'Stairs',x:r4(cx),y:r4(cz),w:W,d:r4(L),h:H,r:r4(Math.atan2(-dx,dz)*180/Math.PI),parts:stairParts(W,r4(L),H)});plan.mt=Date.now();
    const keep=E.sel.slice();syncPlan(E.b,true);rebuildAll();select(keep);save();return}
   const n=Math.max(3,Math.round(H/.2)),tread=L/n,rise=H/n,ry=r4(-Math.atan2(dz,dx)*180/Math.PI),mid=uid2();E.b.models=E.b.models||[];E.b.models.push({id:mid,name:'Stairs'});const ids=[];
   for(let i=0;i<n;i++){const t=(i+.5)*tread,p=newPart('block',{name:'Step '+(i+1),model:mid,pos:[r4(a[0]+dx/L*t),r4(y0+(i+1)*rise/2),r4(a[1]+dz/L*t)],rot:[0,ry,0],size:[r4(tread),r4((i+1)*rise),W],color:'#c9a36a',mat:'Wood'});E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);ids.push(p.id)}
   select(ids);save();return}
  if(plan){ensureIds(plan);const lv=plan.lv?plan.lv[plan.cl||0]:plan;(lv.walls=lv.walls||[]).push({id:'e'+Math.random().toString(36).slice(2,9),a:[r4(a[0]),r4(a[1])],b:[r4(b[0]),r4(b[1])],k:kind});plan.mt=Date.now();
   const keep=E.sel.slice();syncPlan(E.b,true);rebuildAll();select(keep);save();return}
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),t=.15,cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,rot=[0,r4(-Math.atan2(dz,dx)*180/Math.PI),0];
  const mid=kind=='w'?null:uid2();if(mid){E.b.models=E.b.models||[];E.b.models.push({id:mid,name:kind=='d'?'Door':'Window'})}
  const mk=(nm,ya,yb,color,tr)=>{const p=newPart('block',{name:nm,model:mid||undefined,pos:[r4(cx),r4(y0+(ya+yb)/2),r4(cz)],rot:rot.slice(),size:[r4(L+t),r4(yb-ya),t],color,tr:tr||0,mat:'Plastic'});if(!mid)delete p.model;E.b.parts.push(p);const m=makeMesh(p);E.scene.add(m);E.meshes.set(p.id,m);return p.id};
  const ids=[];
  if(kind=='w')ids.push(mk('Wall',0,WALL_H,'#e8e4da'));
  else if(kind=='d'){ids.push(mk('Door frame',DOOR_H,WALL_H,'#e8e4da'),mk('Door',0,DOOR_H,'#8a5a2b',.6))}
  else ids.push(mk('Window sill',0,.9,'#e8e4da'),mk('Window top',DOOR_H,WALL_H,'#e8e4da'),mk('Window glass',.9,DOOR_H,'#ffffff',.7));
  select(ids);save()}
 /* ---------- Toolbox pieces: insert a saved or built-in piece, save the selection as a piece ---------- */
 function insertPiece(rec){if(!E)return;pushUndo();
  const P=(rec.parts&&rec.parts.length)?rec.parts:(rec.name=='Stairs'?(()=>{const n=6,o=[];for(let i=0;i<n;i++)o.push({ox:0,oy:-rec.d/2+(i+.5)*rec.d/n,oz:0,w:rec.w,d:rec.d/n,h:rec.h*(i+1)/n,r:0,shape:'box'});return o})():[{ox:0,oy:0,oz:0,w:rec.w,d:rec.d,h:rec.h,r:0,shape:rec.shape||'box'}]);
  const sp=spawnAt(),cx=sp.x,cz=sp.z,gy=sp.y,mid=uid2(),many=P.length>1;if(many){E.b.models=E.b.models||[];E.b.models.push({id:mid,name:rec.name})}
  const ids=[];P.forEach(p=>{const sh=p.shape=='cyl'?'cyl':p.shape=='wedge'?'wedge':p.shape=='human'?'human':'block',col=p.col?'#'+p.col.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''):(rec.col&&/^#/.test(rec.col)?rec.col:'#d4b88c');
   const q=newPart(sh,Object.assign({name:p.k||rec.name,pos:[r4(cx+(p.ox||0)),r4(gy+(p.oz||0)+p.h/2),r4(cz+(p.oy||0))],rot:[0,r4(-(p.r||0)),0],size:[r4(p.w),r4(p.h),r4(p.d)],color:col},meshExtra(p)));if(many)q.model=mid;E.b.parts.push(q);const m=makeMesh(q);E.scene.add(m);E.meshes.set(q.id,m);ids.push(q.id)});
  select(ids);save()}
 /* a Toolbox entry from some parts (used by Save piece and by model imports) */
 function makePiece(ps,name){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;
  ps.forEach(p=>{const a=(p.rot[1]||0)*Math.PI/180,hx=(Math.abs(Math.cos(a))*p.size[0]+Math.abs(Math.sin(a))*p.size[2])/2,hz=(Math.abs(Math.sin(a))*p.size[0]+Math.abs(Math.cos(a))*p.size[2])/2;x0=Math.min(x0,p.pos[0]-hx);x1=Math.max(x1,p.pos[0]+hx);z0=Math.min(z0,p.pos[2]-hz);z1=Math.max(z1,p.pos[2]+hz);y0=Math.min(y0,p.pos[1]-p.size[1]/2);y1=Math.max(y1,p.pos[1]+p.size[1]/2)});
  const cx=(x0+x1)/2,cz=(z0+z1)/2,parts=ps.map(p=>{const o={k:p.name,ox:r4(p.pos[0]-cx),oy:r4(p.pos[2]-cz),oz:r4(p.pos[1]-p.size[1]/2-y0),w:r4(p.size[0]),d:r4(p.size[2]),h:r4(p.size[1]),r:r4(((-p.rot[1])%360+360)%360),shape:p.shape=='cyl'||p.shape=='ball'||p.shape=='cone'?'cyl':p.shape=='wedge'?'wedge':p.shape=='human'?'human':'box',col:(typeof hexRGB=='function'?hexRGB(p.color):[212,184,140])};
   if(p.shape=='mesh'&&p.mesh){o.shape='mesh';o.mesh=p.mesh;if(p.uv){o.uv=p.uv;o.uvr=p.uvr}if(p.tex){const t=(E.b.textures||[]).find(x=>x.id==p.tex);if(t)o.tx=t.src}if(p.tOff)o.tOff=p.tOff;if(p.tRep)o.tRep=p.tRep;if(p.tRot)o.tRot=p.tRot;if(p.tr)o.tr=p.tr}return o});
  return{name,w:r4(x1-x0),d:r4(z1-z0),h:r4(y1-y0),parts}}
 async function savePiece(){if(!E)return;const ps=E.sel.map(part).filter(Boolean);if(!ps.length)return alert('Select the parts you want to save first, then press Save piece.');
  const name=((await askText('Name for this piece (it goes in your Toolbox)',ps.length==1?ps[0].name:(ps[0].model&&(E.b.models.find(m=>m.id==ps[0].model)||{}).name)||'My piece'))||'').trim();if(!name)return;
  const e=makePiece(ps,name);S.myFurn=(S.myFurn||[]).filter(x=>x.name!=name).concat([e]);save();stat('Saved "'+name+'" in your Toolbox')}
 /* ---------- keyboard ---------- */
 function keydown(e){if(!E||B().type!='build')return;const tg=e.target&&e.target.tagName;if(tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT')return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(e.key=='Control')E.keys.ctrl=1;if(e.key=='Alt'){E.keys.alt=1;if(E.rmb)e.preventDefault()}if(e.key=='Shift')E.keys.shift=1;
  if(E.rmb&&((('wasdqe'.includes(k)&&k.length==1))||e.key==' ')){E.keys[e.key==' '?'space':k]=1;e.preventDefault();e.stopImmediatePropagation();return}
  let h=true;
  if(c&&e.altKey&&k=='g')csg('u');else if(c&&e.altKey&&k=='i')csg('i');else if(c&&e.altKey&&k=='n')negateSel();else if(c&&e.altKey&&k=='u')separate();else if(c&&k=='x'){copy();deleteSel()}else if(c&&k=='l')lockSel();
  else if(c&&k=='z'&&!e.shiftKey)undo();else if(c&&(k=='y'||(k=='z'&&e.shiftKey)))redo();else if(c&&k=='d')dup();else if(c&&k=='c')copy();else if(c&&k=='v')paste();else if(c&&k=='a')select(E.b.parts.filter(p=>!p.hide).map(p=>p.id));else if(c&&k=='g'&&!e.shiftKey)group();else if(c&&(k=='u'||(k=='g'&&e.shiftKey)))ungroup();
  else if(c&&'1234'.includes(k))setTool(['select','move','scale','rotate']['1234'.indexOf(k)]);
  else if(!c&&(e.key=='Delete'||e.key=='Backspace'))deleteSel();else if(!c&&k=='f'){focus();revealSel()}else if(!c&&k=='q')setTool('select');else if(!c&&k=='w')setTool('move');else if(!c&&k=='e')setTool('scale');else if(!c&&k=='r')setTool('rotate');else if(e.key=='Escape'){select([]);if(E.rulerClear)E.rulerClear()}
  else if(!c&&!e.altKey&&!e.shiftKey&&!e.metaKey&&e.key.toLowerCase()=='c'&&!E.rmb){e.preventDefault();toggleCollide()}
  else if(!c&&e.key.startsWith('Arrow')&&E.sel.length){if(lockedSel()){e.preventDefault();return lockMsg()}pushUndo();const s=E.b.env.snap||.25,d={ArrowLeft:[-1,0,0],ArrowRight:[1,0,0],ArrowUp:[0,0,-1],ArrowDown:[0,0,1]}[e.key];cStart();E.sel.forEach(id=>{const p=part(id);p.pos=p.pos.map((v,i)=>r4(v+d[i]*s));E.meshes.get(id).position.fromArray(p.pos)});if(E.c){cFix();E.sel.forEach(id=>{part(id).pos=E.meshes.get(id).position.toArray().map(r4)});E.c=null}props();E.dirty=true;save()}
  else h=false;if(h){e.preventDefault();e.stopImmediatePropagation()}}
 /* ---------- styles ---------- */
 const st=document.createElement('style');st.textContent=`body[data-bt=build] #tools{flex-wrap:wrap!important;row-gap:2px;height:auto!important;max-height:none!important;overflow:visible!important}.b3inc{display:inline-flex;align-items:center;gap:8px;padding:0 6px}.b3inc .pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px 0 8px;border:1px solid var(--line);border-radius:999px;background:var(--card);font-size:12px;color:var(--mut);white-space:nowrap;cursor:text;transition:border-color .12s,box-shadow .12s}.b3inc .pill:hover{border-color:var(--mut)}.b3inc .pill:focus-within{border-color:var(--acc,#2a6fdb);box-shadow:0 0 0 3px rgba(42,111,219,.18)}.b3inc .pill svg{width:15px;height:15px;opacity:.8}.b3inc .pill input{width:44px;border:0!important;background:transparent!important;box-shadow:none!important;outline:0;padding:0;text-align:right;font:600 13px/1 inherit;color:var(--ink);-moz-appearance:textfield}.b3inc .pill input::-webkit-outer-spin-button,.b3inc .pill input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}.b3inc .pill em{font-style:normal;color:var(--mut);font-size:12px}.b3r .tg{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;flex:none;font-size:17px;line-height:1;border-radius:6px;background:rgba(127,127,127,.2);color:var(--ink);font-weight:700}.b3r .tg:hover{background:var(--acc,#2a6fdb);color:#fff}.b3r .tg.open{background:rgba(13,157,255,.25)}.b3s>summary{cursor:pointer;font-weight:600;padding:7px 0;list-style:none;display:flex;align-items:center;gap:6px;border-top:1px solid var(--line)}.b3s>summary::before{content:'\\25B8';font-size:10px;color:var(--mut);transition:transform .12s}.b3s[open]>summary::before{transform:rotate(90deg)}.b3s>summary::-webkit-details-marker{display:none}#b3el .ic svg,#b3el .ey svg,#b3el .lk svg{width:15px;height:15px;display:block}#b3el .nm .li{display:inline-block;vertical-align:-3px;width:15px;height:15px}#b3el .b3r{align-items:center;gap:6px}#tools button{white-space:nowrap}#b3{display:flex;height:100%;min-height:0}#b3v{flex:1;min-width:0;position:relative;background:var(--paper)}#b3:not(.pn) #b3r{display:none}#b3r{width:270px;display:flex;flex-direction:column;border-left:1px solid var(--line);background:var(--card);min-height:0}#b3e,#b3p{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}#b3e{border-bottom:1px solid var(--line)}#b3r h4{margin:0;padding:8px 10px;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;border-bottom:1px solid var(--line)}#b3el,#b3pl{overflow:auto;flex:1;padding:4px 0;font-size:12px}#b3pl{padding:6px 10px}.b3r{display:flex;align-items:center;gap:6px;padding:3px 6px;cursor:pointer;border-radius:6px;margin:0 4px}.b3r:hover{background:var(--acs,#0001)}.b3r.on{background:var(--acs,#cfe4fa);font-weight:600}.b3r .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.b3r .ey,.b3r .lk{opacity:.7;width:14px;text-align:center}.b3h{padding:4px 10px;font-weight:600}#b3pl label{display:block;margin:5px 0;font-size:12px}#b3pl input[type=number],#b3pl input:not([type]),#b3pl select,#b3pl input[data-k=name]{width:100%;padding:4px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)}.b3x{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}.b3t{font-weight:600;margin-top:8px}.b3g{color:var(--mut);margin:6px 0;line-height:1.4}.b3sw{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.b3sw i{width:20px;height:20px;border-radius:5px;border:1px solid var(--line);cursor:pointer}.b3c{display:flex!important;gap:6px;align-items:center}.b3nf{float:right;font-size:11px;padding:1px 8px;margin-top:-2px}#b3el .fld{font-weight:600}#b3el .fld .nm small{font-weight:400;opacity:.6}#b3el .dropx{outline:2px solid var(--acc,#2a6fdb);outline-offset:-2px;background:color-mix(in srgb,var(--acc,#2a6fdb) 14%,transparent)}`;document.head.append(st);
 window.buildTab={importPlanFiles,linkSync:bd=>syncPlan(bd,true),dbg:()=>({E,cStart,cFix,toggleCollide,select,props}),copy,paste,explorer,addPart,refreshPart,spawnAt,setGroupHidden,thumb,importModel,cam:()=>E&&E.camera.quaternion.toArray(),rmb:()=>E&&E.rmb,insertPiece,savePiece,teardown:teardown,sync:syncPlan,pushBack,refresh:refreshFromPlan};
})();
