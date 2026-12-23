/* Lucid Studio v1.14.7 - 3D editor: click furniture in the 3D view, then drag
   red arrow (left/right), green arrow (forward/back), blue arrow (lift off the floor)
   or the ring on the floor (rotate). Shift snaps. Works with the 2D view at the same time. */
(function(){
 const LEN=1.1,HIT=11;
 const cur=()=>{try{return selS&&selS.k=='f'&&!selX.length?B().furn[selS.i]:null}catch(e){return null}};
 const lvY=()=>(B().cl||0)*2.8;
 const P=(x,y,z)=>window.__pr3?window.__pr3([x,y,z]):null;
 let ov=null;
 function overlay(){const c=document.getElementById('c3');if(!c)return null;if(!ov||!ov.isConnected){ov=document.createElement('canvas');ov.id='c4';ov.style.cssText='position:absolute;pointer-events:none;z-index:3';c.parentNode.style.position='relative';c.parentNode.append(ov)}
  const r=c.getBoundingClientRect(),pr=c.parentNode.getBoundingClientRect(),d=window.devicePixelRatio||1;
  ov.style.left=(r.left-pr.left)+'px';ov.style.top=(r.top-pr.top)+'px';ov.style.width=r.width+'px';ov.style.height=r.height+'px';
  if(ov.width!=Math.round(r.width*d)||ov.height!=Math.round(r.height*d)){ov.width=Math.round(r.width*d);ov.height=Math.round(r.height*d)}
  const g=ov.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);return g}
 /* geometry of the current gizmo in screen space */
 function geo(f){const y0=lvY()+(f.z||0),yb=lvY(),cT=P(f.x,y0+f.h/2,f.y);if(!cT)return null;
  const ax=P(f.x+LEN,y0+f.h/2,f.y),ay=P(f.x,y0+f.h/2,f.y+LEN),az=P(f.x,y0+f.h/2+LEN,f.y);
  const R=Math.max(f.w,f.d)/2+.45,ring=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;ring.push(P(f.x+Math.cos(a)*R,yb,f.y+Math.sin(a)*R))}
  const rr=(f.r||0)*Math.PI/180,u=[Math.cos(rr),Math.sin(rr)],v=[-Math.sin(rr),Math.cos(rr)],ym=y0+f.h/2;
  const hw=P(f.x+u[0]*f.w/2,ym,f.y+u[1]*f.w/2),hd=P(f.x+v[0]*f.d/2,ym,f.y+v[1]*f.d/2),hh=P(f.x,y0+f.h,f.y);
  const uw=P(f.x+u[0]*(f.w/2+1),ym,f.y+u[1]*(f.w/2+1)),ud=P(f.x+v[0]*(f.d/2+1),ym,f.y+v[1]*(f.d/2+1)),uh=P(f.x,y0+f.h+1,f.y);
  return{c:cT,x:ax,y:ay,z:az,ring,R,yb,sw:hw,sd:hd,sh:hh,uw:[uw[0]-hw[0],uw[1]-hw[1]],ud:[ud[0]-hd[0],ud[1]-hd[1]],uh:[uh[0]-hh[0],uh[1]-hh[1]]}}
 const seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
 const prevD3=window.d3;
 window.d3=function(){prevD3.apply(this,arguments);try{
  const g=overlay();const f=cur();if(!g||!f||!window.__pr3)return;const G=geo(f);if(!G)return;const tc=TC();
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=tc.acc;g.lineWidth=2;g.globalAlpha=.9;g.beginPath();G.ring.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.globalAlpha=1;
  const arrow=(t,col)=>{const dx=t[0]-G.c[0],dy=t[1]-G.c[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(G.c[0],G.c[1]);g.lineTo(t[0],t[1]);g.stroke();g.beginPath();g.moveTo(t[0]+ux*9,t[1]+uy*9);g.lineTo(t[0]-ux*4-uy*6,t[1]-uy*4+ux*6);g.lineTo(t[0]-ux*4+uy*6,t[1]-uy*4-ux*6);g.closePath();g.fill()};
  arrow(G.x,tc.danger);arrow(G.y,tc.ok);arrow(G.z,'#3b82f6');
  g.fillStyle=tc.card;g.strokeStyle=tc.ink;g.lineWidth=1.5;g.beginPath();g.arc(G.c[0],G.c[1],4,0,7);g.fill();g.stroke();
  g.fillStyle=tc.card;g.strokeStyle=tc.acc;g.lineWidth=2;[G.sw,G.sd,G.sh].forEach(q=>{g.beginPath();g.rect(q[0]-5,q[1]-5,10,10);g.fill();g.stroke()})}catch(e){}};
 /* picking */
 const inPoly=(p,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){if((q[i][1]>p[1])!=(q[j][1]>p[1])&&p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c}return c};
 function pickFurn(p){const F=B().furn||[];let best=null,bd=1e9;F.forEach((f,i)=>{const x0=f.x-f.w/2,x1=f.x+f.w/2,z0=f.y-f.d/2,z1=f.y+f.d/2,ft=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(q=>rotPt(q,f)),ya=lvY()+(f.z||0),yb=ya+f.h;
   const top=ft.map(q=>P(q[0],yb,q[1])),bot=ft.map(q=>P(q[0],ya,q[1]));let hit=inPoly(p,top)||inPoly(p,bot);
   for(let k=0;k<4&&!hit;k++){const n=(k+1)%4;hit=inPoly(p,[bot[k],bot[n],top[n],top[k]])}
   if(hit){const d=P(f.x,ya+f.h/2,f.y)[2];if(d<bd){bd=d;best=i}}});return best}
 const c3=()=>document.getElementById('c3');
 function attach(){const c=c3();if(!c||c.__ed)return;c.__ed=1;let st=null,down=null;
  const pos=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  c.addEventListener('pointerdown',e=>{if(e.button||!window.__pr3)return;const p=pos(e);down={p,hit:false,mv:0};const f=cur();
   if(f){const G=geo(f);if(G){let k=null;const nr=q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=10;if(nr(G.sw))k='sw';else if(nr(G.sd))k='sd';else if(nr(G.sh))k='sh';else if(seg(p,G.c,G.x)<=HIT)k='x';else if(seg(p,G.c,G.y)<=HIT)k='y';else if(seg(p,G.c,G.z)<=HIT)k='z';else{for(let i=0;i<G.ring.length-1&&!k;i++)if(seg(p,G.ring[i],G.ring[i+1])<=7)k='rot'}
     if(k){down.hit=true;e.stopImmediatePropagation();c.setPointerCapture(e.pointerId);snap();
      /* local screen->plan map around the object */
      const y=k=='rot'?lvY():lvY()+(f.z||0)+f.h/2,o0=P(f.x,y,f.y),ex=P(f.x+1,y,f.y),ez=P(f.x,y,f.y+1);
      const det=(ex[0]-o0[0])*(ez[1]-o0[1])-(ez[0]-o0[0])*(ex[1]-o0[1]);
      const toPlan=q=>{const dx=q[0]-o0[0],dy=q[1]-o0[1];return[(dx*(ez[1]-o0[1])-dy*(ez[0]-o0[0]))/det+f.x,(dy*(ex[0]-o0[0])-dx*(ex[1]-o0[1]))/det+f.y]};
      st={orig:JSON.stringify({w:f.w,d:f.d,h:f.h,parts:f.parts}),k,p0:p,x0:f.x,y0:f.y,z0:f.z||0,r0:f.r||0,G,toPlan,a0:Math.atan2(toPlan(p)[1]-f.y,toPlan(p)[0]-f.x)};return}}}
   const i=pickFurn(p);if(i!=null){down.hit=true;e.stopImmediatePropagation();selS={k:'f',i};selX=[];try{draw()}catch(x){}d3();try{inspector()}catch(x){}}
  },true);
  c.addEventListener('pointermove',e=>{if(down){const p=pos(e);down.mv=Math.max(down.mv,Math.hypot(p[0]-down.p[0],p[1]-down.p[1]))}
   if(!st)return;const f=cur();if(!f)return;const p=pos(e),G=st.G,sh=e.shiftKey,r2=v=>Math.round(v*100)/100;
   if(st.k=='rot'){const q=st.toPlan(p),a=Math.atan2(q[1]-st.y0,q[0]-st.x0);let r=st.r0+(a-st.a0)*180/Math.PI;if(sh)r=Math.round(r/15)*15;f.r=((Math.round(r)%360)+360)%360}
   else if(st.k=='sw'||st.k=='sd'||st.k=='sh'){const u=st.k=='sw'?G.uw:st.k=='sd'?G.ud:G.uh,t=((p[0]-st.p0[0])*u[0]+(p[1]-st.p0[1])*u[1])/(u[0]*u[0]+u[1]*u[1]||1),O=JSON.parse(st.orig),q=v=>sh?Math.round(v/.05)*.05:Math.round(v*100)/100;
    if(st.k=='sw')f.w=Math.max(.1,q(O.w+2*t));else if(st.k=='sd')f.d=Math.max(.1,q(O.d+2*t));else f.h=Math.max(.05,q(O.h+t));
    if(O.parts){const a=f.w/O.w,b=f.d/O.d,c=f.h/O.h;f.parts=O.parts.map(x=>Object.assign({},x,{ox:(x.ox||0)*a,oy:(x.oy||0)*b,oz:(x.oz||0)*c,w:x.w*a,d:x.d*b,h:x.h*c}))}}
   else{const tip=G[st.k],ax=tip[0]-G.c[0],ay=tip[1]-G.c[1],l2=ax*ax+ay*ay||1,t=((p[0]-st.p0[0])*ax+(p[1]-st.p0[1])*ay)/l2*LEN;const q=sh?Math.round(t/.25)*.25:t;
    if(st.k=='x')f.x=r2(st.x0+q);else if(st.k=='y')f.y=r2(st.y0+q);else f.z=Math.max(0,r2(st.z0+q))}
   try{draw();inspector()}catch(x){}},true);
  c.addEventListener('pointerup',e=>{if(st){st=null;try{save()}catch(x){}}else if(down&&!down.hit&&down.mv<4&&selS&&selS.k=='f'){selS=null;try{draw()}catch(x){}d3()}down=null},true)}
 const prevShow=window.showPlan;window.showPlan=function(){const r=prevShow.apply(this,arguments);ov=null;attach();return r};
 attach();
})();
