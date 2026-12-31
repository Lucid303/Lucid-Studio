/* v2.0.0: Sketch is now a layered paint program (everything Windows Paint has, plus layers, blend modes, symmetry, gradients, adjustments).
   Part 1: document model, history, saving, compositing, pixel tools. */
(function(){
 'use strict';
 const nc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const clone=c=>{const n=nc(c.width,c.height);n.getContext('2d').drawImage(c,0,0);return n};
 const BLENDS=[['Normal','source-over'],['Multiply','multiply'],['Screen','screen'],['Overlay','overlay'],['Darken','darken'],['Lighten','lighten'],['Color dodge','color-dodge'],['Color burn','color-burn'],['Difference','difference'],['Hue','hue'],['Color','color'],['Luminosity','luminosity']];
 const DOCS=new Map();let LID=0;
 const hex2=c=>{if(!c)return[0,0,0,255];if(c[0]!='#')return[0,0,0,255];if(c.length==4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255]};
 const toHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
 function mkLayer(W,H,n){return{id:++LID,n:n||'Layer',v:1,o:1,b:'source-over',lock:0,c:nc(W,H)}}
 /* ---- document ---- */
 function getDoc(it,onReady){
  let d=DOCS.get(it.id);if(d){DOCS.delete(it.id);DOCS.set(it.id,d);return d}
  let s=it.sk2;
  if(!s){const sk=it.sk;let W=1200,H=Math.max(200,Math.round(1200*((it.h-20)/(it.w||1))));if(sk){W=sk.W;H=sk.H}
   s={v:2,W,H,bg:sk&&sk.bg||'#ffffff',grid:0,act:0,layers:[]};if(sk&&sk.bg=='none')s.bg='none';it.sk2=s;
   const L={n:'Sketch',v:1,o:1,b:'source-over',_sk:sk,_src:(!sk&&it.src)?it.src:null};s.layers=[L];s._migrate=1}
  d={it,W:s.W,H:s.H,bg:s.bg,grid:s.grid||0,act:s.act||0,layers:[],hist:[],hi:-1,sel:null,ready:false,dirty:false,listeners:new Set()};
  let pend=0;const done=()=>{if(--pend<=0){d.ready=true;d.listeners.forEach(f=>f())}};
  s.layers.forEach((L,i)=>{const l=mkLayer(d.W,d.H,L.n);l.v=L.v==null?1:L.v;l.o=L.o==null?1:L.o;l.b=L.b||'source-over';l.lock=L.lock||0;d.layers.push(l);
   if(L._sk&&window.__sketch){const x=l.c.getContext('2d');window.__sketch.paintAll(x,Object.assign({},L._sk,{bg:'none',grid:0}),L._sk.strokes||[],()=>{})}
   else if(L._src||L.d){pend++;const im=new Image();im.onload=()=>{l.c.getContext('2d').drawImage(im,0,0,d.W,d.H);done()};im.onerror=done;im.src=L._src||L.d}});
  if(d.act>=d.layers.length)d.act=0;
  if(s._migrate){delete s._migrate;delete it.sk;/* old vector strokes are now pixels */}
  if(!pend)d.ready=true;
  DOCS.set(it.id,d);while(DOCS.size>6){const k=DOCS.keys().next().value,o=DOCS.get(k);persist(o,true);DOCS.delete(k)}
  return d}
 let ptm=new Map();
 function schedule(d){d.dirty=true;clearTimeout(ptm.get(d.it.id));ptm.set(d.it.id,setTimeout(()=>persist(d),700))}
 function flatten(d,transparent){const c=nc(d.W,d.H),x=c.getContext('2d');if(!transparent&&d.bg!='none'){x.fillStyle=d.bg;x.fillRect(0,0,d.W,d.H)}paintLayers(x,d);return c}
 function paintLayers(x,d,over){d.layers.forEach((l,i)=>{if(!l.v)return;x.save();x.globalAlpha=l.o;x.globalCompositeOperation=l.b;x.drawImage(over&&over.i==i?over.c:l.c,0,0);x.restore()})}
 function persist(d,quiet){if(!d.dirty&&!quiet)return;clearTimeout(ptm.get(d.it.id));d.dirty=false;const it=d.it;
  try{it.sk2={v:2,W:d.W,H:d.H,bg:d.bg,grid:d.grid,act:d.act,layers:d.layers.map(l=>({n:l.n,v:l.v,o:l.o,b:l.b,lock:l.lock,d:l.c.toDataURL('image/png')}))};
   it.src=flatten(d).toDataURL('image/png');it.ar=d.H/d.W;if(window.save)save()}catch(e){console.error(e)}}
 /* ---- history ---- */
 function push(d,u,r,label){d.hist=d.hist.slice(0,d.hi+1);d.hist.push({u,r,label});if(d.hist.length>80)d.hist.shift();d.hi=d.hist.length-1;schedule(d);d.listeners.forEach(f=>f())}
 function undo(d){if(d.hi<0)return false;const h=d.hist[d.hi--];h.u();schedule(d);d.listeners.forEach(f=>f());return true}
 function redo(d){if(d.hi>=d.hist.length-1)return false;const h=d.hist[++d.hi];h.r();schedule(d);d.listeners.forEach(f=>f());return true}
 /* pixel patch: remember a rectangle before and after a change on one layer */
 function patch(d,layer,rect,before){const x=Math.max(0,Math.floor(rect[0])),y=Math.max(0,Math.floor(rect[1])),w=Math.min(d.W,Math.ceil(rect[2]))-x,h=Math.min(d.H,Math.ceil(rect[3]))-y;if(w<=0||h<=0)return null;
  const ctx=layer.c.getContext('2d'),after=ctx.getImageData(x,y,w,h),bc=before.getContext('2d').getImageData(x,y,w,h);
  return{u:()=>ctx.putImageData(bc,x,y),r:()=>ctx.putImageData(after,x,y)}}
 /* whole-document snapshot for canvas-size changes and layer structure */
 function snap(d){return{W:d.W,H:d.H,bg:d.bg,act:d.act,layers:d.layers.map(l=>({id:l.id,n:l.n,v:l.v,o:l.o,b:l.b,lock:l.lock,c:clone(l.c)}))}}
 function restore(d,s){d.W=s.W;d.H=s.H;d.bg=s.bg;d.act=s.act;d.layers=s.layers.map(l=>Object.assign({},l,{c:clone(l.c)}));d.sel=null}
 function structural(d,fn,label){const a=snap(d);fn();const b=snap(d);push(d,()=>restore(d,a),()=>restore(d,b),label)}
 /* ---- flood fill (returns a mask canvas) ---- */
 function floodMask(src,sx,sy,tol,contig,W,H){const id=src.getContext('2d').getImageData(0,0,W,H),p=id.data,i0=(sy*W+sx)*4,t=[p[i0],p[i0+1],p[i0+2],p[i0+3]];
  const T=tol*tol*4,near=i=>{const a=p[i]-t[0],b=p[i+1]-t[1],c=p[i+2]-t[2],e=p[i+3]-t[3];return a*a+b*b+c*c+e*e<=T*1.0+0};
  const m=new Uint8Array(W*H);
  if(!contig){for(let i=0,j=0;j<W*H;i+=4,j++)if(near(i))m[j]=1}
  else{const st=[sx,sy];while(st.length){let y=st.pop(),x=st.pop();let i=y*W+x;if(m[i]||!near(i*4))continue;let l=x,r=x;while(l>0&&!m[y*W+l-1]&&near((y*W+l-1)*4))l--;while(r<W-1&&!m[y*W+r+1]&&near((y*W+r+1)*4))r++;
    for(let k=l;k<=r;k++){m[y*W+k]=1;if(y>0&&!m[(y-1)*W+k]&&near(((y-1)*W+k)*4)){if(k==l||!m[(y-1)*W+k-1]||true)st.push(k,y-1)}if(y<H-1&&!m[(y+1)*W+k]&&near(((y+1)*W+k)*4))st.push(k,y+1)}}}
  return m}
 function maskToCanvas(m,W,H,grow){const c=nc(W,H),x=c.getContext('2d'),id=x.createImageData(W,H),q=id.data;let bx0=W,by0=H,bx1=0,by1=0;
  for(let j=0;j<W*H;j++)if(m[j]){const i=j*4;q[i]=q[i+1]=q[i+2]=0;q[i+3]=255;const xx=j%W,yy=(j/W)|0;if(xx<bx0)bx0=xx;if(xx>bx1)bx1=xx;if(yy<by0)by0=yy;if(yy>by1)by1=yy}
  x.putImageData(id,0,0);if(grow){const t=nc(W,H),tx=t.getContext('2d');for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])tx.drawImage(c,dx*grow,dy*grow);tx.drawImage(c,0,0);return{c:t,box:[Math.max(0,bx0-grow),Math.max(0,by0-grow),Math.min(W,bx1+1+grow),Math.min(H,by1+1+grow)]}}
  return{c,box:[bx0,by0,bx1+1,by1+1]}}
 /* ---- adjustments (operate on a canvas, optionally limited by a mask canvas) ---- */
 const ADJ={
  invert:{n:'Invert colors',px:(p)=>{for(let i=0;i<p.length;i+=4){p[i]=255-p[i];p[i+1]=255-p[i+1];p[i+2]=255-p[i+2]}}},
  gray:{n:'Black and white',px:p=>{for(let i=0;i<p.length;i+=4){const g=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=p[i+1]=p[i+2]=g}}},
  sepia:{n:'Sepia',px:p=>{for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];p[i]=Math.min(255,.393*r+.769*g+.189*b);p[i+1]=Math.min(255,.349*r+.686*g+.168*b);p[i+2]=Math.min(255,.272*r+.534*g+.131*b)}}},
  bc:{n:'Brightness and contrast',sl:[['Brightness',-100,100,0],['Contrast',-100,100,0]],px:(p,v)=>{const b=v[0]*2.55,c=(259*(v[1]*2.55+255))/(255*(259-v[1]*2.55));for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)p[i+k]=Math.max(0,Math.min(255,c*(p[i+k]-128+b)+128))}},
  hs:{n:'Hue and saturation',sl:[['Hue',-180,180,0],['Saturation',-100,100,0],['Lightness',-100,100,0]],px:(p,v)=>{const hh=v[0]/360,ss=1+v[1]/100,ll=v[2]/100;for(let i=0;i<p.length;i+=4){let r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!=mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h/=6}
    h=(h+hh+1)%1;s=Math.max(0,Math.min(1,s*ss));l=Math.max(0,Math.min(1,ll>0?l+(1-l)*ll:l*(1+ll)));const q=l<.5?l*(1+s):l+s-l*s,pp=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<1/2?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp};
    if(s==0){p[i]=p[i+1]=p[i+2]=l*255}else{p[i]=f(h+1/3)*255;p[i+1]=f(h)*255;p[i+2]=f(h-1/3)*255}}}},
  post:{n:'Posterize',sl:[['Levels',2,12,4]],px:(p,v)=>{const n=v[0]-1;for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)p[i+k]=Math.round(Math.round(p[i+k]/255*n)/n*255)}},
  thr:{n:'Threshold',sl:[['Level',0,255,128]],px:(p,v)=>{for(let i=0;i<p.length;i+=4){const g=.3*p[i]+.59*p[i+1]+.11*p[i+2]>=v[0]?255:0;p[i]=p[i+1]=p[i+2]=g}}},
  blur:{n:'Blur',sl:[['Radius',1,40,4]],cv:(c,v)=>{const o=nc(c.width,c.height),x=o.getContext('2d');x.filter='blur('+v[0]+'px)';x.drawImage(c,0,0);return o}},
  pix:{n:'Pixelate',sl:[['Block size',2,60,8]],cv:(c,v)=>{const s=Math.max(1,Math.round(v[0])),t=nc(Math.ceil(c.width/s),Math.ceil(c.height/s)),o=nc(c.width,c.height),x=o.getContext('2d');t.getContext('2d').drawImage(c,0,0,t.width,t.height);x.imageSmoothingEnabled=false;x.drawImage(t,0,0,t.width*s,t.height*s);return o}},
  sharp:{n:'Sharpen',sl:[['Amount',1,10,3]],cv:(c,v)=>{const W=c.width,H=c.height,x=c.getContext('2d'),src=x.getImageData(0,0,W,H),o=x.createImageData(W,H),a=v[0]/4;for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=(y*W+xx)*4;for(let k=0;k<4;k++){if(k==3){o.data[i+3]=src.data[i+3];continue}const up=y>0?src.data[i-W*4+k]:src.data[i+k],dn=y<H-1?src.data[i+W*4+k]:src.data[i+k],lf=xx>0?src.data[i-4+k]:src.data[i+k],rt=xx<W-1?src.data[i+4+k]:src.data[i+k];o.data[i+k]=Math.max(0,Math.min(255,src.data[i+k]*(1+4*a)-a*(up+dn+lf+rt)))}}const r=nc(W,H);r.getContext('2d').putImageData(o,0,0);return r}},
  noise:{n:'Add noise',sl:[['Amount',1,100,20]],px:(p,v)=>{for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*v[0]*2.55;p[i]+=n;p[i+1]+=n;p[i+2]+=n}}},
  edge:{n:'Outline edges',cv:c=>{const W=c.width,H=c.height,s=c.getContext('2d').getImageData(0,0,W,H),o=new ImageData(W,H),g=(x,y)=>{x=Math.max(0,Math.min(W-1,x));y=Math.max(0,Math.min(H-1,y));const i=(y*W+x)*4;return .3*s.data[i]+.59*s.data[i+1]+.11*s.data[i+2]};
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const gx=-g(x-1,y-1)-2*g(x-1,y)-g(x-1,y+1)+g(x+1,y-1)+2*g(x+1,y)+g(x+1,y+1),gy=-g(x-1,y-1)-2*g(x,y-1)-g(x+1,y-1)+g(x-1,y+1)+2*g(x,y+1)+g(x+1,y+1),m=255-Math.min(255,Math.hypot(gx,gy)),i=(y*W+x)*4;o.data[i]=o.data[i+1]=o.data[i+2]=m;o.data[i+3]=s.data[i+3]}const r=nc(W,H);r.getContext('2d').putImageData(o,0,0);return r}}};
 function applyAdj(src,key,vals,mask){const a=ADJ[key],W=src.width,H=src.height;let out;
  if(a.px){out=clone(src);const x=out.getContext('2d'),id=x.getImageData(0,0,W,H);a.px(id.data,vals||[]);x.putImageData(id,0,0)}else out=a.cv(src,vals||[]);
  if(mask){const r=clone(src),x=r.getContext('2d'),t=clone(out),tx=t.getContext('2d');tx.globalCompositeOperation='destination-in';tx.drawImage(mask,0,0);x.save();x.globalCompositeOperation='destination-out';x.drawImage(mask,0,0);x.restore();x.drawImage(t,0,0);return r}
  return out}
 window.__paintCore={nc,clone,BLENDS,getDoc,persist,schedule,flatten,paintLayers,push,undo,redo,patch,snap,restore,structural,floodMask,maskToCanvas,ADJ,applyAdj,hex2,toHex,mkLayer,DOCS};
})();
