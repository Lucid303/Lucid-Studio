/* v2.0.0 Part 2: brushes, shapes, the editor itself (canvas, tools, selection, text, fill, layers, ribbon) */
(function(){
 'use strict';
 const C=window.__paintCore,{nc,clone,BLENDS}=C;
 const T={tool:'brush',brush:'round',fg:'#17202b',bg2:'#ffffff',size:6,alpha:1,smooth:0,sym:'off',shape:'rect',sstyle:'outline',ftype:'solid',tol:24,contig:1,all:0,font:'system-ui',fsize:32,bold:0,italic:0,tbg:0,press:1,alock:0,recent:[],lockSel:1};
 const rgba=(h,a)=>{const c=C.hex2(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'};
 const PAL=['#000000','#7f7f7f','#880015','#ed1c24','#ff7f27','#fff200','#22b14c','#00a2e8','#3f48cc','#a349a4','#ffffff','#c3c3c3','#b97a57','#ffaec9','#ffc90e','#efe4b0','#b5e61d','#99d9ea','#7092be','#c8bfe7','#17202b','#e03131','#f08c00','#f2c94c','#2f9e44','#1971c2','#7048e8','#d6336c','#868e96','#fbf6e9'];
 /* ---------- brushes ---------- */
 const BR={
  round:{n:'Brush',sp:.1,f:(x,px,py,s,c)=>{x.fillStyle=c;x.beginPath();x.arc(px,py,s/2,0,7);x.fill()}},
  soft:{n:'Soft brush',sp:.1,f:(x,px,py,s,c)=>{const g=x.createRadialGradient(px,py,0,px,py,s/2),h=C.hex2(c);g.addColorStop(0,'rgba('+h[0]+','+h[1]+','+h[2]+',.55)');g.addColorStop(1,'rgba('+h[0]+','+h[1]+','+h[2]+',0)');x.fillStyle=g;x.fillRect(px-s/2,py-s/2,s,s)}},
  pencil:{n:'Pencil (hard pixels)',sp:.3,f:(x,px,py,s,c)=>{x.fillStyle=c;const q=Math.max(1,Math.round(s));x.fillRect(Math.round(px-q/2),Math.round(py-q/2),q,q)}},
  callig:{n:'Calligraphy pen',sp:.06,f:(x,px,py,s,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(px,py,s/2,Math.max(.6,s/7),-Math.PI/4,0,7);x.fill()}},
  air:{n:'Airbrush',sp:.18,f:(x,px,py,s,c)=>{x.fillStyle=c;const n=Math.max(6,s*.9);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*s/2;x.globalAlpha=.35;x.fillRect(px+Math.cos(a)*r,py+Math.sin(a)*r,1.2,1.2)}x.globalAlpha=1}},
  crayon:{n:'Crayon',sp:.25,f:(x,px,py,s,c)=>{x.fillStyle=c;const n=s*1.6;for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*s/2;x.globalAlpha=.25+Math.random()*.55;x.fillRect(px+Math.cos(a)*r,py+Math.sin(a)*r,1+Math.random()*1.6,1+Math.random()*1.6)}x.globalAlpha=1}},
  oil:{n:'Oil brush',sp:.14,f:(x,px,py,s,c)=>{const h=C.hex2(c);for(let i=0;i<5;i++){const j=(Math.random()-.5)*28,a=Math.random()*6.283,r=Math.random()*s*.3;x.fillStyle=C.toHex(h[0]+j,h[1]+j,h[2]+j);x.beginPath();x.arc(px+Math.cos(a)*r,py+Math.sin(a)*r,s*.28,0,7);x.fill()}}},
  water:{n:'Watercolor',sp:.12,f:(x,px,py,s,c)=>{x.fillStyle=rgba(c,.07);for(let i=0;i<3;i++){x.beginPath();x.arc(px+(Math.random()-.5)*s*.2,py+(Math.random()-.5)*s*.2,s/2*(.8+Math.random()*.3),0,7);x.fill()}}},
  marker:{n:'Marker',sp:.08,f:(x,px,py,s,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(px,py,s/2,s/3,0,0,7);x.fill()}},
  hl:{n:'Highlighter',sp:.06,f:(x,px,py,s,c)=>{x.fillStyle=c;x.save();x.translate(px,py);x.rotate(-.5);x.fillRect(-s/2,-s/5,s,s*.4);x.restore()}}};
 /* ---------- shapes ---------- */
 const poly=(x,p,b)=>{x.moveTo(b[0]+p[0][0]*b[2],b[1]+p[0][1]*b[3]);for(let i=1;i<p.length;i++)x.lineTo(b[0]+p[i][0]*b[2],b[1]+p[i][1]*b[3]);x.closePath()};
 const reg=n=>{const p=[];for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n;p.push([.5+.5*Math.cos(a),.5+.5*Math.sin(a)])}return p};
 const star=(n,r)=>{const p=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?r*.5:.5;p.push([.5+rr*Math.cos(a),.5+rr*Math.sin(a)])}return p};
 const SH={
  rect:['Rectangle',(x,b)=>x.rect(b[0],b[1],b[2],b[3])],
  round:['Rounded rectangle',(x,b)=>{const r=Math.min(b[2],b[3])*.22;x.roundRect(b[0],b[1],b[2],b[3],r)}],
  ellipse:['Oval',(x,b)=>x.ellipse(b[0]+b[2]/2,b[1]+b[3]/2,Math.abs(b[2]/2),Math.abs(b[3]/2),0,0,7)],
  tri:['Triangle',(x,b)=>poly(x,[[.5,0],[1,1],[0,1]],b)],
  rtri:['Right triangle',(x,b)=>poly(x,[[0,0],[1,1],[0,1]],b)],
  diamond:['Diamond',(x,b)=>poly(x,[[.5,0],[1,.5],[.5,1],[0,.5]],b)],
  pent:['Pentagon',(x,b)=>poly(x,reg(5),b)],
  hex:['Hexagon',(x,b)=>poly(x,reg(6),b)],
  arR:['Right arrow',(x,b)=>poly(x,[[0,.3],[.6,.3],[.6,0],[1,.5],[.6,1],[.6,.7],[0,.7]],b)],
  arL:['Left arrow',(x,b)=>poly(x,[[1,.3],[.4,.3],[.4,0],[0,.5],[.4,1],[.4,.7],[1,.7]],b)],
  arU:['Up arrow',(x,b)=>poly(x,[[.3,1],[.3,.4],[0,.4],[.5,0],[1,.4],[.7,.4],[.7,1]],b)],
  arD:['Down arrow',(x,b)=>poly(x,[[.3,0],[.3,.6],[0,.6],[.5,1],[1,.6],[.7,.6],[.7,0]],b)],
  star4:['4-point star',(x,b)=>poly(x,star(4,.45),b)],
  star5:['5-point star',(x,b)=>poly(x,star(5,.8),b)],
  star6:['6-point star',(x,b)=>poly(x,star(6,.6),b)],
  heart:['Heart',(x,b)=>{const[X,Y,W,H]=b,p=(u,v)=>[X+u*W,Y+v*H];x.moveTo(...p(.5,.95));x.bezierCurveTo(...p(-.15,.55),...p(.05,0),...p(.5,.28));x.bezierCurveTo(...p(.95,0),...p(1.15,.55),...p(.5,.95));x.closePath()}],
  bolt:['Lightning',(x,b)=>poly(x,[[.6,0],[.15,.55],[.45,.55],[.35,1],[.85,.4],[.55,.4],[.75,0]],b)],
  cross:['Plus',(x,b)=>poly(x,[[.35,0],[.65,0],[.65,.35],[1,.35],[1,.65],[.65,.65],[.65,1],[.35,1],[.35,.65],[0,.65],[0,.35],[.35,.35]],b)],
  call:['Speech bubble',(x,b)=>{const[X,Y,W,H]=b,r=Math.min(W,H)*.15,h=H*.78;x.moveTo(X+r,Y);x.lineTo(X+W-r,Y);x.quadraticCurveTo(X+W,Y,X+W,Y+r);x.lineTo(X+W,Y+h-r);x.quadraticCurveTo(X+W,Y+h,X+W-r,Y+h);x.lineTo(X+W*.45,Y+h);x.lineTo(X+W*.25,Y+H);x.lineTo(X+W*.3,Y+h);x.lineTo(X+r,Y+h);x.quadraticCurveTo(X,Y+h,X,Y+h-r);x.lineTo(X,Y+r);x.quadraticCurveTo(X,Y,X+r,Y);x.closePath()}]};
 function norm(b){let[x,y,w,h]=b;if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}return[x,y,w,h]}
 function fillSpec(x,b,type,c1,c2){if(type=='linear'){const g=x.createLinearGradient(b[0],b[1],b[0]+b[2],b[1]+b[3]);g.addColorStop(0,c1);g.addColorStop(1,c2);return g}
  if(type=='radial'){const g=x.createRadialGradient(b[0]+b[2]/2,b[1]+b[3]/2,0,b[0]+b[2]/2,b[1]+b[3]/2,Math.max(b[2],b[3])/2||1);g.addColorStop(0,c1);g.addColorStop(1,c2);return g}return c1}
 function drawShape(x,type,b,style,c1,c2,lw,ftype){b=norm(b);x.save();x.beginPath();SH[type][1](x,b);
  if(style!='outline'){x.fillStyle=fillSpec(x,b,ftype,style=='fill'?c1:c2,style=='fill'?c2:c1);x.fill()}
  if(style!='fill'){x.lineWidth=lw;x.strokeStyle=c1;x.lineJoin='round';x.stroke()}x.restore()}
 function wrapText(x,text,w){const out=[];text.split('\n').forEach(par=>{let line='';par.split(' ').forEach(wd=>{const t=line?line+' '+wd:wd;if(x.measureText(t).width>w&&line){out.push(line);line=wd}else line=t});out.push(line)});return out}
 function drawText(x,P,c,bgc){const f=(P.italic?'italic ':'')+(P.bold?'bold ':'')+P.fsize+'px '+P.font;x.save();x.font=f;x.textBaseline='top';
  if(bgc){x.fillStyle=bgc;x.fillRect(P.box[0],P.box[1],P.box[2],P.box[3])}x.fillStyle=c;x.beginPath();x.rect(P.box[0],P.box[1],P.box[2],P.box[3]);x.clip();
  wrapText(x,P.text,P.box[2]-8).forEach((l,i)=>{x.fillText(l,P.box[0]+4,P.box[1]+4+i*P.fsize*1.2);if(P.under){const w=x.measureText(l).width;x.fillRect(P.box[0]+4,P.box[1]+4+i*P.fsize*1.2+P.fsize*1.05,w,Math.max(1,P.fsize/16))}});x.restore()}
 window.__paintShared={T,BR,SH,PAL,drawShape,drawText,norm,rgba,wrapText,fillSpec};
})();
