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
})();
