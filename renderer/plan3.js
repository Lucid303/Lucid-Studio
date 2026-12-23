/* Lucid Studio v1.15 - floor plan move / rotate handles.
   Select one piece of furniture (or a label) and handles appear on it:
   red arrow = move left/right, green arrow = move up/down, ring = rotate (Shift snaps to 15 degrees).
   Dragging anywhere else on the piece still moves it freely, like before. */
(function(){
 const LEN=56,RING=40,HIT=11;
 const one=()=>{try{return selS&&selS.k!='w'&&selS.k!='p'&&!selX.length?selS:null}catch(e){return null}};
 const objOf=s=>s?(s.k=='f'?B().furn:B().labels)[s.i]:null;
 const T0=()=>{const c=document.getElementById('c2');return c?(p=>[p[0]*V.s+V.ox,p[1]*V.s+V.oy]):null};
 /* handle positions in screen space relative to the object's centre */
 function handles(s){const o=objOf(s);if(!o)return null;const h={x:[LEN,0],y:[0,LEN]};if(s.k=='f')h.rot=[0,-RING-14];return{o,h}}
 const prevBand=window.bandDraw;
 window.bandDraw=function(g,T){prevBand(g,T);const s=one();if(!s)return;const hh=handles(s);if(!hh)return;const c=T([hh.o.x,hh.o.y]),tc=TC();
  g.save();g.lineCap='round';g.lineJoin='round';
  if(s.k=='f'){g.strokeStyle=tc.acc;g.lineWidth=2;g.globalAlpha=.9;g.beginPath();g.arc(c[0],c[1],RING,0,Math.PI*2);g.stroke();g.globalAlpha=1;g.fillStyle=tc.card;g.strokeStyle=tc.acc;g.lineWidth=2;g.beginPath();g.arc(c[0]+hh.h.rot[0],c[1]+hh.h.rot[1],6,0,Math.PI*2);g.fill();g.stroke()}
  const arrow=(dx,dy,col)=>{g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(c[0]+dx,c[1]+dy);g.stroke();const L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;g.beginPath();g.moveTo(c[0]+dx+ux*8,c[1]+dy+uy*8);g.lineTo(c[0]+dx-ux*4-uy*6,c[1]+dy-uy*4+ux*6);g.lineTo(c[0]+dx-ux*4+uy*6,c[1]+dy-uy*4-ux*6);g.closePath();g.fill()};
  arrow(hh.h.x[0],hh.h.x[1],tc.danger);arrow(hh.h.y[0],hh.h.y[1],tc.ok);
  g.fillStyle=tc.card;g.strokeStyle=tc.ink;g.lineWidth=1.5;g.beginPath();g.arc(c[0],c[1],4,0,Math.PI*2);g.fill();g.stroke();g.restore()};
 /* start a handle drag before the normal selection logic runs */
 const prevPick=window.selPick;
 window.selPick=function(w,ev){const s=one(),T=T0();
  if(s&&T){const hh=handles(s);if(hh){const c=T([hh.o.x,hh.o.y]),cv=document.getElementById('c2').getBoundingClientRect(),px=[V.s*w[0]+V.ox,V.s*w[1]+V.oy];
   const near=(v)=>Math.hypot(px[0]-(c[0]+v[0]),px[1]-(c[1]+v[1]))<=HIT;
   const kind=near(hh.h.x)?'x':near(hh.h.y)?'y':(hh.h.rot&&near(hh.h.rot))?'rot':(hh.h.rot&&Math.abs(Math.hypot(px[0]-c[0],px[1]-c[1])-RING)<=6)?'rot':null;
   if(kind){snap();drag={item:1,gz:kind,start:w,orig:[origOf(s)],r0:hh.o.r||0,a0:Math.atan2(w[1]-hh.o.y,w[0]-hh.o.x)};draw();return}}}
  return prevPick(w,ev)};
 const prevDrag=window.selDrag;
 window.selDrag=function(w,ev){if(!drag||!drag.gz)return prevDrag(w,ev);
  const c=drag.orig[0],o=objOf(c.o);if(!o)return;const r2=v=>Math.round(v*100)/100;plGuide=null;
  let dx=w[0]-drag.start[0],dy=w[1]-drag.start[1];
  if(drag.gz=='rot'){let a=Math.atan2(w[1]-c.y,w[0]-c.x),r=drag.r0+(a-drag.a0)*180/Math.PI;if(ev&&ev.shiftKey)r=Math.round(r/15)*15;o.r=((Math.round(r)%360)+360)%360}
  else{if(ev&&ev.shiftKey){dx=Math.round(dx/.25)*.25;dy=Math.round(dy/.25)*.25}if(drag.gz=='x')o.x=r2(c.x+dx);else o.y=r2(c.y+dy)}
  draw();try{inspector()}catch(e){}};
})();
