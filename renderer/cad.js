/* Lucid Studio v1.22.0 - CAD (DXF) export for the 3D builder and for floor plans. */
(function(){
 const f=n=>(+n).toFixed(5).replace(/\.?0+$/,'')||'0';
 const head=()=>['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','6','0','ENDSEC','0','SECTION','2','ENTITIES'];
 const tail=['0','ENDSEC','0','EOF'];
 const download=(txt,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/dxf'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);if(window.stat)stat('Exported '+name)};
 const layer=s=>String(s||'0').replace(/[<>\/\\":;?*|=`]/g,'_').slice(0,30)||'0';
 /* 3D: every solid part becomes 3DFACE triangles (the builder is Y-up, CAD is Z-up) */
 window.exportBuildDxf=function(group,name){
  const o=head();
  group.updateMatrixWorld(true);
  group.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,pos=g.attributes.position,idx=g.index,L=layer(m.userData.layer||'PARTS');
   const e=m.matrixWorld.elements,P=i=>{const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),w=e[3]*x+e[7]*y+e[11]*z+e[15]||1,X=(e[0]*x+e[4]*y+e[8]*z+e[12])/w,Y=(e[1]*x+e[5]*y+e[9]*z+e[13])/w,Z=(e[2]*x+e[6]*y+e[10]*z+e[14])/w;return [X,-Z,Y]};
   const n=idx?idx.count:pos.count;
   for(let i=0;i<n;i+=3){const a=P(idx?idx.getX(i):i),b=P(idx?idx.getX(i+1):i+1),c=P(idx?idx.getX(i+2):i+2);
    o.push('0','3DFACE','8',L);[a,b,c,c].forEach((p,k)=>{o.push(String(10+k),f(p[0]),String(20+k),f(p[1]),String(30+k),f(p[2]))})}});
  download(o.concat(tail).join('\n'),(name||'build')+'.dxf')};
 /* 2D: walls, doors, windows, furniture and room labels, one set of layers per floor */
 window.exportPlanDxf=function(){
  const b=B();if(b.type!='plan')return;try{lvSync()}catch(e){}
  const o=head(),floors=b.lv||[{n:'Floor 1',walls:b.walls||[],furn:b.furn||[],labels:b.labels||[]}];
  const line=(L,a,c)=>o.push('0','LINE','8',L,'10',f(a[0]),'20',f(-a[1]),'30','0','11',f(c[0]),'21',f(-c[1]),'31','0');
  floors.forEach((fl,i)=>{const nm=layer(fl.n||'Floor '+(i+1));
   (fl.walls||[]).forEach(w=>line(nm+(w.k=='d'?'_DOORS':w.k=='n'?'_WINDOWS':'_WALLS'),w.a,w.b));
   (fl.furn||[]).forEach(q=>{const r=(q.r||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),hw=(q.w||1)/2,hd=(q.d||1)/2,P=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,y])=>[q.x+x*c-y*s,q.y+x*s+y*c]);
    o.push('0','POLYLINE','8',nm+'_FURNITURE','66','1','70','1');P.forEach(p=>o.push('0','VERTEX','8',nm+'_FURNITURE','10',f(p[0]),'20',f(-p[1]),'30','0'));o.push('0','SEQEND','8',nm+'_FURNITURE')});
   (fl.labels||[]).forEach(t=>{o.push('0','TEXT','8',nm+'_ROOMS','10',f(t.x),'20',f(-t.y),'30','0','40',f((t.s||14)/40),'1',String(t.t||''))})});
  download(o.concat(tail).join('\n'),(b.name||'plan')+'.dxf')};

 /* ---- more 3D formats: GLB (Blender, Unity, Unreal, web) and PLY, written here so no extra library is needed ---- */
 const saveBlob=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);if(window.stat)stat('Exported '+name)};
 function collect(group){const out=[];group.updateMatrixWorld(true);
  group.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,pa=g.attributes.position;if(!pa)return;const e=m.matrixWorld.elements,idx=g.index,n=pa.count;
   const nm=new Float32Array(9);{const a=e[0],b=e[1],c=e[2],d=e[4],ee=e[5],f=e[6],gg=e[8],h=e[9],i=e[10];const det=a*(ee*i-f*h)-d*(b*i-c*h)+gg*(b*f-c*ee)||1;
    nm.set([(ee*i-f*h)/det,(c*h-b*i)/det,(b*f-c*ee)/det,(f*gg-d*i)/det,(a*i-c*gg)/det,(c*d-a*f)/det,(d*h-ee*gg)/det,(b*gg-a*h)/det,(a*ee-b*d)/det])}
   const P=new Float32Array(n*3),N=new Float32Array(n*3),na=g.attributes.normal;
   for(let k=0;k<n;k++){const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k);P[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
    if(na){const nx=na.getX(k),ny=na.getY(k),nz=na.getZ(k);let X=nm[0]*nx+nm[3]*ny+nm[6]*nz,Y=nm[1]*nx+nm[4]*ny+nm[7]*nz,Z=nm[2]*nx+nm[5]*ny+nm[8]*nz;const l=Math.hypot(X,Y,Z)||1;N[k*3]=X/l;N[k*3+1]=Y/l;N[k*3+2]=Z/l}}
   const I=new Uint32Array(idx?idx.count:n);for(let k=0;k<I.length;k++)I[k]=idx?idx.getX(k):k;
   if(!na){for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];let X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;const l=Math.hypot(X,Y,Z)||1;[a,b,c].forEach(q=>{N[q]=X/l;N[q+1]=Y/l;N[q+2]=Z/l})}}
   const mt=Array.isArray(m.material)?m.material[0]:m.material,col=mt&&mt.color?[mt.color.r,mt.color.g,mt.color.b]:[.7,.7,.7];
   out.push({P,N,I,col,op:mt&&mt.transparent&&mt.opacity<1?mt.opacity:1,rough:mt&&mt.roughness!=null?mt.roughness:.6,metal:mt&&mt.metalness!=null?mt.metalness:0,name:m.name||'Part'})})
  return out}
 window.exportBuildGlb=function(group,name){
  const M=collect(group);if(!M.length)return alert('Nothing to export yet.');
  const bufs=[],views=[],acc=[],meshes=[],mats=[],nodes=[];let off=0;
  const push=(ta,target)=>{const bytes=new Uint8Array(ta.buffer,ta.byteOffset,ta.byteLength);views.push({buffer:0,byteOffset:off,byteLength:bytes.length,target});bufs.push(bytes);off+=bytes.length;while(off%4){bufs.push(new Uint8Array(1));off++}return views.length-1};
  M.forEach((o,i)=>{let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];for(let k=0;k<o.P.length;k+=3)for(let j=0;j<3;j++){mn[j]=Math.min(mn[j],o.P[k+j]);mx[j]=Math.max(mx[j],o.P[k+j])}
   const vp=push(o.P,34962),vn=push(o.N,34962),vi=push(o.I,34963);
   acc.push({bufferView:vp,componentType:5126,count:o.P.length/3,type:'VEC3',min:mn,max:mx});acc.push({bufferView:vn,componentType:5126,count:o.N.length/3,type:'VEC3'});acc.push({bufferView:vi,componentType:5125,count:o.I.length,type:'SCALAR'});
   const a=acc.length-3;mats.push({pbrMetallicRoughness:{baseColorFactor:[o.col[0],o.col[1],o.col[2],o.op],metallicFactor:o.metal,roughnessFactor:o.rough},alphaMode:o.op<1?'BLEND':'OPAQUE',doubleSided:o.op<1,name:'Material '+(i+1)});
   meshes.push({name:'Part '+(i+1),primitives:[{attributes:{POSITION:a,NORMAL:a+1},indices:a+2,material:i}]});nodes.push({mesh:i,name:'Part '+(i+1)})});
  const json={asset:{version:'2.0',generator:'Lucid Studio'},scene:0,scenes:[{nodes:nodes.map((n,i)=>i)}],nodes,meshes,materials:mats,accessors:acc,bufferViews:views,buffers:[{byteLength:off}]};
  let js=JSON.stringify(json);while(js.length%4)js+=' ';const jb=new TextEncoder().encode(js);
  const total=12+8+jb.length+8+off,out=new Uint8Array(total),dv=new DataView(out.buffer);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jb.length,true);dv.setUint32(16,0x4E4F534A,true);out.set(jb,20);
  let p=20+jb.length;dv.setUint32(p,off,true);dv.setUint32(p+4,0x004E4942,true);p+=8;bufs.forEach(b=>{out.set(b,p);p+=b.length});
  saveBlob(new Blob([out],{type:'model/gltf-binary'}),(name||'build')+'.glb')};
 window.exportBuildPly=function(group,name){
  const M=collect(group);if(!M.length)return alert('Nothing to export yet.');let nv=0,nf=0;M.forEach(o=>{nv+=o.P.length/3;nf+=o.I.length/3});
  const L=['ply','format ascii 1.0','comment Lucid Studio','element vertex '+nv,'property float x','property float y','property float z','property uchar red','property uchar green','property uchar blue','element face '+nf,'property list uchar int vertex_indices','end_header'];
  let base=0;const faces=[];M.forEach(o=>{const c=o.col.map(v=>Math.round(Math.max(0,Math.min(1,v))*255)).join(' ');for(let k=0;k<o.P.length;k+=3)L.push(f(o.P[k])+' '+f(o.P[k+1])+' '+f(o.P[k+2])+' '+c);
   for(let k=0;k<o.I.length;k+=3)faces.push('3 '+(base+o.I[k])+' '+(base+o.I[k+1])+' '+(base+o.I[k+2]));base+=o.P.length/3});
  saveBlob(new Blob([L.concat(faces).join('\n')+'\n'],{type:'text/plain'}),(name||'build')+'.ply')};
 /* ---- pictures: PNG, JPEG, WebP from any canvas ---- */
 window.saveCanvasAs=function(canvas,fmt,name){const mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[fmt]||'image/png';
  let c=canvas;if(mime=='image/jpeg'){c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);g.drawImage(canvas,0,0)}
  c.toBlob(b=>{if(b)saveBlob(b,name+'.'+(fmt=='jpeg'?'jpg':fmt))},mime,.93)};
 /* ---- floor plan as a vector drawing (SVG) ---- */
 window.exportPlanSvg=function(){const b=B();if(b.type!='plan')return;try{lvSync()}catch(e){}
  const floors=b.lv||[{n:'Floor 1',walls:b.walls||[],furn:b.furn||[],labels:b.labels||[],polys:b.polys||[]}];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ext=(x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
  floors.forEach(l=>{(l.walls||[]).forEach(w=>{ext(...w.a);ext(...w.b)});(l.furn||[]).forEach(q=>{ext(q.x-(q.w||1),q.y-(q.d||1));ext(q.x+(q.w||1),q.y+(q.d||1))});(l.polys||[]).forEach(q=>q.p.forEach(c=>ext(c[0],c[1])));(l.labels||[]).forEach(q=>ext(q.x,q.y))});
  if(x0>x1)return alert('Nothing to export yet.');const pad=1,S=100,W=(x1-x0+2*pad)*S,H=(y1-y0+2*pad)*S,X=v=>((v-x0+pad)*S).toFixed(1),Y=v=>((v-y0+pad)*S).toFixed(1),esc=t=>String(t).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  let o='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#fff"/>';
  floors.forEach((l,i)=>{if(l.hide)return;o+='<g id="'+esc(l.n||'Floor '+(i+1))+'" opacity="'+(l.op==null?1:l.op)+'">';
   (l.polys||[]).forEach(q=>{if(!q.p||q.p.length<2||q.k=='r'&&0)return;const pts=q.p.map(c=>X(c[0])+','+Y(c[1])).join(' ');o+=q.k=='a'?'<polyline points="'+pts+'" fill="none" stroke="#8a6a2a"/>':'<polygon points="'+pts+'" fill="'+({r:'#e9dcc6',w:'#222',d:'#c98a2b',n:'#6eaae1',f:'#8a8f96'}[q.k]||'#555')+'"/>'});
   (l.furn||[]).forEach(q=>{o+='<rect x="'+(-(q.w||1)/2*S).toFixed(1)+'" y="'+(-(q.d||1)/2*S).toFixed(1)+'" width="'+((q.w||1)*S).toFixed(1)+'" height="'+((q.d||1)*S).toFixed(1)+'" transform="translate('+X(q.x)+' '+Y(q.y)+') rotate('+(q.r||0)+')" fill="'+(q.col||'#ecdfc6')+'" stroke="#8a7350" stroke-width="2"/>'});
   (l.walls||[]).forEach(w=>{o+='<line x1="'+X(w.a[0])+'" y1="'+Y(w.a[1])+'" x2="'+X(w.b[0])+'" y2="'+Y(w.b[1])+'" stroke="'+(w.k=='d'?'#c98a2b':w.k=='n'?'#4a90d9':'#222')+'" stroke-width="'+(w.k=='n'?10:15)+'"/>'});
   (l.labels||[]).forEach(q=>{o+='<text x="'+X(q.x)+'" y="'+Y(q.y)+'" font-family="Inter,Segoe UI,sans-serif" font-weight="600" font-size="'+((q.s||14)*S/40).toFixed(1)+'" text-anchor="middle" fill="#1f4fd8">'+esc(q.t)+'</text>'});o+='</g>'});
  saveBlob(new Blob([o+'</svg>'],{type:'image/svg+xml'}),(b.name||'plan')+'.svg')};
})();
