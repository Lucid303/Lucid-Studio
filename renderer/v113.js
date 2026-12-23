/* Lucid Studio v1.13: the rest of the feature checklist. Loaded last; wraps earlier functions. */
(function(){
const $q=s=>document.querySelector(s);
const attrEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const hexOk=c=>/^#[0-9a-f]{6}$/i.test(c||'');

SIZE.shape=SIZE.shape||[160,110];SIZE.entry=SIZE.entry||[220,160];
/* ---------- entry types and tag presets ---------- */
function types(){if(!S.types||!S.types.length){S.types=Object.keys(WF).filter(k=>k!='other').map(k=>({name:k,color:WT[k]||'#5d6d7e',fields:(WF[k]||[]).slice()}));if(!S.defType)S.defType='character';save()}return S.types}
window.defKindName=()=>{const t=types().find(t=>t.name==S.defType)||types()[0];return t.name};
const typeFor=kind=>types().find(t=>t.name.toLowerCase()==String(kind||'').toLowerCase());
window.kindLib=()=>{const del=new Set(S.kindDel||[]),all=new Set(types().map(t=>t.name));S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.t=='entry'&&i.kind)all.add(i.kind)}));return [...all].filter(k=>!del.has(k))};
const _tl13=window.tagLib;window.tagLib=()=>{const all=new Set(_tl13());(S.tagPresets||[]).forEach(t=>all.add(t.name));return [...all]};
function styleChips(){document.querySelectorAll('#epanel [data-t]').forEach(c=>{const tp=(S.tagPresets||[]).find(t=>t.name==c.dataset.t);if(tp&&hexOk(tp.color)){c.style.borderColor=tp.color;if(c.classList.contains('on'))c.style.background=tp.color}});
 document.querySelectorAll('#epanel [data-k]').forEach(c=>{const ty=typeFor(c.dataset.k);if(ty&&hexOk(ty.color)){c.style.borderColor=ty.color;if(c.classList.contains('on'))c.style.background=ty.color}})}
const _oe13=window.openEntry;
window.openEntry=function(it){types().forEach(t=>{WF[t.name.toLowerCase()]=t.fields.slice()});_oe13(it);styleChips()};

function renderTypes(body){
 body.innerHTML='';
 const info=(t)=>{const d=ek('div',{textContent:t},body);d.style.cssText='color:var(--mut,#5b6673);font-size:12px;margin:4px 0 10px';return d};
 ek('b',{textContent:'Entry types'},body);
 info('Each type has its own color and text boxes. New entries from the + menu use the default type.');
 types().forEach((t,ti)=>{
  const box=ek('div',{className:'prof'},body);
  const r1=ek('div',{className:'row'},box);
  const nm=ek('input',{value:t.name},r1);nm.style.width='160px';
  nm.onchange=()=>{const old=t.name,nv=nm.value.trim()||old;if(types().some(x=>x!=t&&x.name==nv)){alert('That type already exists');return renderTypes(body)}
   S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.t=='entry'&&String(i.kind)==old)i.kind=nv}));if(S.defType==old)S.defType=nv;t.name=nv;save();renderTypes(body)};
  const cb=ek('button',{},r1);cb.innerHTML='<span class="swatch" style="background:'+t.color+'"></span>Color';cb.onclick=()=>colorDialog(t.color,c=>{t.color=c;save();renderTypes(body)});
  ek('button',{textContent:S.defType==t.name?'Default (in use)':'Make default',onclick:()=>{S.defType=t.name;save();renderTypes(body)}},r1);
  ek('button',{textContent:'Delete type',onclick:()=>{if(types().length<2)return alert('Keep at least one type');if(!confirm('Delete the type "'+t.name+'"? Entries keep their text.'))return;S.types.splice(ti,1);if(S.defType==t.name)S.defType=S.types[0].name;save();renderTypes(body)}},r1);
  t.fields.forEach((f,fi)=>{const rr=ek('div',{className:'row'},box);const fi2=ek('input',{value:f},rr);fi2.style.width='200px';
   fi2.onchange=()=>{t.fields[fi]=fi2.value.trim()||f;save()};
   ek('button',{textContent:'Up',onclick:()=>{if(fi>0){[t.fields[fi-1],t.fields[fi]]=[t.fields[fi],t.fields[fi-1]];save();renderTypes(body)}}},rr);
   ek('button',{textContent:'Down',onclick:()=>{if(fi<t.fields.length-1){[t.fields[fi+1],t.fields[fi]]=[t.fields[fi],t.fields[fi+1]];save();renderTypes(body)}}},rr);
   ek('button',{textContent:'Remove',onclick:()=>{t.fields.splice(fi,1);save();renderTypes(body)}},rr)});
  const ar=ek('div',{className:'row'},box);const ni=ek('input',{placeholder:'New text box title'},ar);ni.style.width='200px';
  ek('button',{textContent:'Add text box',onclick:()=>{const v=ni.value.trim();if(!v)return;t.fields.push(v);save();renderTypes(body)}},ar);
 });
 const at=ek('div',{className:'row'},body);const nt=ek('input',{placeholder:'New type name'},at);nt.style.width='200px';
 ek('button',{textContent:'Add entry type',onclick:()=>{const v=nt.value.trim();if(!v)return;if(types().some(t=>t.name.toLowerCase()==v.toLowerCase()))return alert('That type already exists');types().push({name:v,color:'#7d3c98',fields:['Notes']});save();renderTypes(body)}},at);
 ek('b',{textContent:'Tag presets'},body).style.marginTop='16px';
 info('Tags have a color. Pick them on any entry; right-click a tag in an entry to delete it everywhere.');
 (S.tagPresets=S.tagPresets||[]).forEach((t,ti)=>{const r=ek('div',{className:'row'},body);const n=ek('input',{value:t.name},r);n.style.width='160px';
  n.onchange=()=>{const old=t.name,nv=n.value.trim()||old;S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.tags)i.tags=i.tags.map(x=>x==old?nv:x)}));t.name=nv;save();renderTypes(body)};
  const cb=ek('button',{},r);cb.innerHTML='<span class="swatch" style="background:'+(t.color||'#ffffff')+'"></span>Color';cb.onclick=()=>colorDialog(t.color||'#ffffff',c=>{t.color=c;save();renderTypes(body)});
  ek('button',{textContent:'Delete',onclick:()=>{S.tagPresets.splice(ti,1);save();renderTypes(body)}},r)});
 const ra=ek('div',{className:'row'},body);const tn=ek('input',{placeholder:'New tag name'},ra);tn.style.width='160px';
 ek('button',{textContent:'Add tag',onclick:()=>{const v=tn.value.trim();if(!v)return;S.tagPresets=S.tagPresets||[];if(!S.tagPresets.some(t=>t.name==v))S.tagPresets.push({name:v,color:'#cfe6f7'});save();renderTypes(body)}},ra);
}
const _os13=window.openSettings;
window.openSettings=function(tab){_os13(tab==='types'?'backup':tab);const bar=document.querySelector('.modal .stabs');if(!bar)return;
 const btn=ek('button',{textContent:'Entry types & tags'},bar);btn.dataset.k='types';
 btn.onclick=()=>{[...bar.children].forEach(b=>b.classList.toggle('on',b===btn));const body=document.querySelector('.modal .mbody');renderTypes(body)};
 if(tab=='types')btn.onclick()};

/* ---------- board tools: Unsorted tray and layers ---------- */
function placeAtView(){const v=document.getElementById('view');return{x:v.scrollLeft/bz+120,y:v.scrollTop/bz+120}}
function renderTray(p){p.innerHTML='';const hd=ek('div',{},p);hd.innerHTML='<b style="font-size:16px">Unsorted</b> <span style="color:var(--mut,#5b6673);font-size:12px">cards kept aside, not on the board</span>';
 ek('button',{textContent:'Close',style:'float:right'},hd).onclick=()=>p.remove();
 const L=B().tray||[];
 if(!L.length){ek('div',{textContent:'Nothing here. Right-click a card and choose "Send to Unsorted".'},p).style.margin='12px 0';return}
 L.forEach((it,i)=>{const r=ek('div',{className:'row'},p);r.style.cssText='border-bottom:1px solid var(--line,#ccc);padding:6px 0';
  ek('span',{textContent:(it.text||it.name||it.title||it.t).slice(0,40)||it.t},r).style.flex='1';
  ek('button',{textContent:'Put back',onclick:()=>{const q=placeAtView();L.splice(i,1);it.x=Math.round(q.x);it.y=Math.round(q.y);delete it.col;B().items.push(it);$q('#stage').append(mk(it));save();renderTray(p);updTrayBtn()}},r);
  ek('button',{textContent:'Delete',onclick:()=>{L.splice(i,1);save();renderTray(p);updTrayBtn()}},r)})}
function updTrayBtn(){const b=document.getElementById('trayBtn');if(b)b.textContent='Unsorted'+((B().tray||[]).length?' ('+B().tray.length+')':'')}
function openTray(){let p=document.getElementById('trayp');if(p){p.remove();return}
 p=ek('aside',{id:'trayp'},document.getElementById('main'));p.style.cssText='position:absolute;right:0;top:0;bottom:0;width:320px;background:var(--card,#fff);color:var(--ink,#222);border-left:1px solid var(--line,#ccc);padding:12px;overflow:auto;z-index:50';renderTray(p)}
function openLayers(){const M=modal('Layers','320px');
 for(let n=0;n<4;n++){const r=ek('div',{className:'row'},M.body);const cb=ek('input',{type:'checkbox',checked:!(B().hiddenLayers||[]).includes(n)},r);cb.style.width='auto';
  ek('span',{textContent:'Layer '+(n+1)+(n==0?' (default)':'')},r);cb.onchange=()=>{B().hiddenLayers=(B().hiddenLayers||[]).filter(x=>x!=n);if(!cb.checked)B().hiddenLayers.push(n);save();show()}}
 const note=ek('div',{textContent:'Move cards to a layer from the right-click menu. Unticked layers are hidden.'},M.body);note.style.cssText='font-size:12px;color:var(--mut,#5b6673);margin-top:8px'}
const _tools13=window.tools;
window.tools=function(){_tools13();
 if(B().type=='board'){const R=document.querySelector('#tools .tbr');if(R){const tb=ek('button',{id:'trayBtn',textContent:'Unsorted',title:'Cards kept aside'},R);tb.onclick=openTray;updTrayBtn();ek('button',{textContent:'Layers',title:'Show or hide layers'},R).onclick=openLayers}}
 if(B().type=='plan'&&typeof curUnder=='function'&&curUnder()){const t=document.getElementById('tools');if(t)ek('button',{textContent:'Edit blueprint image',title:'Paint on the blueprint picture'},t).onclick=()=>{const u=curUnder();openPaint(u.src,s=>{u.src=s;save();draw()})}}};

/* ---------- card menu additions ---------- */
ctxExtras.push((it,items,T)=>{
 if(it.t=='col'){}else{items.push({sep:1},{t:'Rotate 90°',f:()=>{T.forEach(o=>{o.rot=((o.rot||0)+90)%360});T.forEach(o=>rebuild(o));save()}})}
 items.push({t:'Layer',sub:[1,2,3,4].map(n=>({t:'Layer '+n,f:()=>{T.forEach(o=>{o.layer=n-1});save();show()}}))});
 items.push({t:'Send to Unsorted',f:()=>{B().tray=B().tray||[];const gone=new Set(T);B().items=B().items.filter(i=>!gone.has(i));T.forEach(o=>{delete o.col;B().tray.push(o)});msel.clear();save();show()}});
 if(it.t=='shape')items.push({sep:1},{t:'Bold text',f:()=>{it.tb=!it.tb;rebuild(it);save()}},{t:'Italic text',f:()=>{it.ti=!it.ti;rebuild(it);save()}},{t:'Text size',sub:[12,14,18,24,32].map(n=>({t:n+' px',f:()=>{it.tsz=n;rebuild(it);save()}}))});
 if(it.t=='img')items.push({t:'Edit in paint editor',f:()=>openPaint(it.src,s=>setImgSrc(it,s))});
 if(it.t=='audio'||it.t=='video')items.push({t:'Trim (start and end)...',f:()=>trimDialog(it)},...(it.t=='audio'?[{t:'Export trimmed audio (WAV)',f:()=>exportWav(it)},{t:'Cut out a section...',f:()=>lucidCut(it)},{t:'Join with another audio card...',f:()=>lucidJoin(it)},...(it.srcBak?[{t:'Undo last cut',f:()=>{it.src=it.srcBak;delete it.srcBak;save();rebuild(it)}}]:[])]:[{t:'Export trimmed video (WebM)',f:()=>lucidExportVideo(it)}]));
});
const _mk13=window.mk;
window.mk=function(it){const d=_mk13(it);
 if(it.rot)d.style.transform='rotate('+it.rot+'deg)';
 if((B().hiddenLayers||[]).includes(it.layer||0))d.style.display='none';
 if(it.t=='shape'){const x=d.querySelector('.stext');if(x){x.style.fontWeight=it.tb?'600':'';x.style.fontStyle=it.ti?'italic':'';x.style.fontSize=(it.tsz||14)+'px'}}
 if(it.t=='entry'&&!it.img&&!it.color){const av=d.querySelector('.eav');const ty=typeFor(it.kind);if(av&&ty&&hexOk(ty.color))av.style.background=ty.color}
 const m=d.querySelector('audio,video');
 if(m&&!m.dataset.trimmed){m.dataset.trimmed=1;
  m.addEventListener('loadedmetadata',()=>{if(it.ts)m.currentTime=it.ts});
  m.addEventListener('play',()=>{if(it.ts&&m.currentTime<it.ts)m.currentTime=it.ts});
  m.addEventListener('timeupdate',()=>{if(it.te!=null&&m.currentTime>=it.te){m.pause();m.currentTime=it.ts||0}})}
 return d};

/* ---------- trim (non-destructive for playback) and WAV export for audio ---------- */
function trimDialog(it){const M=modal('Trim','360px');
 const row=(l,v)=>{const r=ek('div',{className:'row'},M.body);ek('span',{textContent:l},r).style.width='90px';const i=ek('input',{type:'number',step:.1,min:0,value:v==null?'':v},r);i.style.width='120px';return i};
 const s=row('Start (seconds)',it.ts||0),e=row('End (seconds, empty = end)',it.te==null?'':it.te);
 ek('div',{textContent:'Trimming changes where the card plays from. Export a WAV for a cut copy of audio.'},M.body).style.cssText='font-size:12px;color:var(--mut,#5b6673);margin-top:8px';
 ek('button',{textContent:'Cancel',onclick:M.close},M.foot);
 ek('button',{textContent:'Save',className:'on',onclick:()=>{it.ts=Math.max(0,+s.value||0);it.te=e.value===''?null:Math.max(it.ts,+e.value);save();rebuild(it);M.close()}},M.foot)}
async function exportWav(it){try{const buf=await (await fetch(it.src)).arrayBuffer();const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const ab=await ac.decodeAudioData(buf);
 const sr=ab.sampleRate,ch=ab.numberOfChannels,s0=Math.floor((it.ts||0)*sr),s1=Math.min(ab.length,it.te!=null?Math.floor(it.te*sr):ab.length),n=Math.max(0,s1-s0);
 const out=new DataView(new ArrayBuffer(44+n*ch*2));const W=(o,t)=>{for(let i=0;i<t.length;i++)out.setUint8(o+i,t.charCodeAt(i))};
 W(0,'RIFF');out.setUint32(4,36+n*ch*2,true);W(8,'WAVE');W(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,ch,true);out.setUint32(24,sr,true);out.setUint32(28,sr*ch*2,true);out.setUint16(32,ch*2,true);out.setUint16(34,16,true);W(36,'data');out.setUint32(40,n*ch*2,true);
 const chans=[];for(let c=0;c<ch;c++)chans.push(ab.getChannelData(c));let o=44;
 for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const v=Math.max(-1,Math.min(1,chans[c][s0+i]));out.setInt16(o,v<0?v*0x8000:v*0x7fff,true);o+=2}
 const url=URL.createObjectURL(new Blob([out.buffer],{type:'audio/wav'}));const a=document.createElement('a');a.href=url;a.download=(it.name||'audio').replace(/\.[^.]+$/,'')+'-trimmed.wav';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);ac.close&&ac.close();
 }catch(e){alert('Could not export this audio: '+e.message)}}

/* ---------- paint editor (image editor) ---------- */
function openPaint(src,onSave){
 const ov=ek('div',{className:'mback'},document.body);ov.style.zIndex=1000001;
 const box=ek('div',{},ov);box.style.cssText='position:absolute;inset:16px;background:var(--card);color:var(--ink);border-radius:12px;display:flex;flex-direction:column;overflow:hidden';
 const bar=ek('div',{},box);bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px;border-bottom:1px solid #ccc';
 const wrap=ek('div',{},box);wrap.style.cssText='flex:1;overflow:auto;background:#8a8f96;display:flex;align-items:flex-start;justify-content:center;padding:12px';
 const cv=ek('canvas',{},wrap);cv.style.cssText='background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:crosshair;flex:none';
 const cx=cv.getContext('2d',{willReadFrequently:true});
 let tool='brush',col=TC().acc,size=6,undo=[],st=null,snap=null;
 const push=()=>{undo.push(cx.getImageData(0,0,cv.width,cv.height));if(undo.length>40)undo.shift()};
 const blank=(w,h)=>{cv.width=w;cv.height=h;cx.fillStyle='#ffffff';cx.fillRect(0,0,w,h)};
 if(src){const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height));blank(Math.round(im.width*k),Math.round(im.height*k));cx.drawImage(im,0,0,cv.width,cv.height);undo=[]};im.src=src}else blank(900,600);
 const tools=[['brush','Brush'],['eraser','Eraser'],['line','Line'],['rect','Rectangle'],['ellipse','Ellipse'],['fill','Fill'],['text','Text']];
 const tb={};tools.forEach(([k,l])=>{tb[k]=ek('button',{textContent:l,onclick:()=>{tool=k;Object.values(tb).forEach(b=>b.style.background='');tb[k].style.background='#cfe6f7'}},bar)});tb[tool].style.background='#cfe6f7';
 const colIn=ek('input',{type:'color',value:col},bar);colIn.oninput=()=>col=colIn.value;
 const sz=ek('input',{type:'range',min:1,max:80,value:size},bar);sz.style.width='110px';sz.oninput=()=>size=+sz.value;
 const sp=ek('span',{},bar);sp.style.flex='1';
 ek('button',{textContent:'Undo',onclick:()=>{const d=undo.pop();if(d){cv.width=d.width;cv.height=d.height;cx.putImageData(d,0,0)}}},bar);
 const rot=()=>{push();const t=document.createElement('canvas');t.width=cv.height;t.height=cv.width;const tc=t.getContext('2d');tc.translate(t.width/2,t.height/2);tc.rotate(Math.PI/2);tc.drawImage(cv,-cv.width/2,-cv.height/2);cv.width=t.width;cv.height=t.height;cx.drawImage(t,0,0)};
 const flip=(h)=>{push();const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const tc=t.getContext('2d');tc.translate(h?cv.width:0,h?0:cv.height);tc.scale(h?-1:1,h?1:-1);tc.drawImage(cv,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(t,0,0)};
 ek('button',{textContent:'Rotate 90°',onclick:rot},bar);ek('button',{textContent:'Flip H',onclick:()=>flip(1)},bar);ek('button',{textContent:'Flip V',onclick:()=>flip(0)},bar);
 ek('button',{textContent:'Cancel',onclick:()=>ov.remove()},bar);
 ek('button',{textContent:'Save',className:'on',onclick:()=>{onSave(cv.toDataURL('image/jpeg',.92));ov.remove()}},bar);
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 function fill(x,y){const img=cx.getImageData(0,0,cv.width,cv.height),d=img.data,W=cv.width,H=cv.height;const i0=(y*W+x)*4;const tr=d[i0],tg=d[i0+1],tb2=d[i0+2],ta=d[i0+3];const [fr,fg,fb]=hex(col);
  if(tr==fr&&tg==fg&&tb2==fb&&ta==255)return;const seen=new Uint8Array(W*H),stack=[x,y];
  const same=p=>d[p*4]==tr&&d[p*4+1]==tg&&d[p*4+2]==tb2&&d[p*4+3]==ta;
  while(stack.length){const yy=stack.pop(),xx=stack.pop();if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=yy*W+xx;if(seen[p]||!same(p))continue;seen[p]=1;
   d[p*4]=fr;d[p*4+1]=fg;d[p*4+2]=fb;d[p*4+3]=255;stack.push(xx+1,yy,xx-1,yy,xx,yy+1,xx,yy-1)}
  cx.putImageData(img,0,0)}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);
  if(tool=='fill'){push();fill(Math.round(p[0]),Math.round(p[1]));return}
  if(tool=='text'){const t=prompt('Text to add');if(t){push();cx.fillStyle=col;cx.font=(size*3)+'px Inter,Segoe UI,system-ui,sans-serif';cx.fillText(t,p[0],p[1])}return}
  push();st=p;snap=cx.getImageData(0,0,cv.width,cv.height);
  if(tool=='brush'||tool=='eraser'){cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=size;cx.strokeStyle=tool=='eraser'?'#ffffff':col;cx.fillStyle=cx.strokeStyle}};
 cv.onpointermove=e=>{if(!st)return;const p=pos(e);
  if(tool=='brush'||tool=='eraser'){cx.lineTo(p[0],p[1]);cx.stroke();return}
  cx.putImageData(snap,0,0);cx.strokeStyle=col;cx.lineWidth=size;cx.beginPath();
  if(tool=='line'){cx.moveTo(st[0],st[1]);cx.lineTo(p[0],p[1])}
  else if(tool=='rect'){cx.rect(st[0],st[1],p[0]-st[0],p[1]-st[1])}
  else if(tool=='ellipse'){cx.ellipse((st[0]+p[0])/2,(st[1]+p[1])/2,Math.abs(p[0]-st[0])/2||1,Math.abs(p[1]-st[1])/2||1,0,0,Math.PI*2)}
  cx.stroke()};
 cv.onpointerup=()=>{st=null};
 const key=e=>{if(e.key=='Escape'){ov.remove();window.removeEventListener('keydown',key)}};window.addEventListener('keydown',key);
}
function setImgSrc(it,src){const im=new Image();im.onload=()=>{it.src=src;it.ar=im.height/im.width;it.h=Math.round(it.w*it.ar)+20;rebuild(it);relayoutAll();save()};im.src=src}

/* ---------- templates, swim lanes, and new paintings from the + menu ---------- */
function link(a,b,label){B().lines=B().lines||[];B().lines.push({a:a.id,b:b.id,t:label||'',arrow:1,dash:0})}
function tplFlow(){const o=placeAtView();const s=newItem('shape',{shape:'term',text:'Start',c:'#cfe6f7',sw:2,x:o.x,y:o.y,w:150,h:64});const p=newItem('note',{text:'Step',x:o.x,y:o.y+120,w:210,h:110});const d=newItem('shape',{shape:'diamond',text:'Decision?',c:'#fff2b3',sw:2,x:o.x,y:o.y+270,w:170,h:110});const e=newItem('shape',{shape:'term',text:'End',c:'#cfe6f7',sw:2,x:o.x,y:o.y+420,w:150,h:64});link(s,p);link(p,d);link(d,e,'yes');save();show()}
function tplKanban(){const o=placeAtView();['To do','Doing','Done'].forEach((t,i)=>newItem('col',{text:t,x:o.x+i*290,y:o.y,w:270,h:420}));save();show()}
function tplMind(){const o=placeAtView();const c=newItem('shape',{shape:'ellipse',text:'Main idea',c:'#fff2b3',sw:2,x:o.x+300,y:o.y+200,w:200,h:120});
 [['Idea 1',0,-160],['Idea 2',1,0],['Idea 3',2,160],['Idea 4',3,0]].forEach(([t,k,dy],i)=>{const x=[o.x,o.x+600,o.x+300,o.x][k],y=o.y+200+[0,0,0,0][k]+(k==0?0:0);const n=newItem('note',{text:t,x:[o.x,o.x+600,o.x+300,o.x][k],y:[o.y+60,o.y+200,o.y+380,o.y+200][k],w:200,h:110});link(c,n)});save();show()}
function tplStory(){const o=placeAtView();for(let i=0;i<4;i++)newItem('note',{text:'Scene '+(i+1)+'\n\nWhat happens',x:o.x+i*240,y:o.y,w:220,h:170});save();show()}
const _ph=()=>plusHooks;
plusHooks.add.push(()=>[{t:'Swim lane (column)',f:()=>{const o=placeAtView();newItem('col',{text:'Lane',x:o.x,y:o.y,w:600,h:200,c:'#eef4ff'})}},{t:'Painting (image editor)',f:()=>openPaint(null,s=>{const im=new Image();im.onload=()=>{const w=260,it=newItem('img',{src:s,x:placeAtView().x,y:placeAtView().y,w,h:Math.round(w*im.height/im.width)+20,ar:im.height/im.width});save()};im.src=s})}]);
plusHooks.tools.push(()=>[{t:'Templates',sub:[{t:'Flowchart',f:tplFlow},{t:'Kanban board',f:tplKanban},{t:'Mind map',f:tplMind},{t:'Storyboard',f:tplStory}]}]);

/* ---------- SVG and draw.io export and import ---------- */
function boardBounds(items){const x0=Math.min(...items.map(i=>i.x))-30,y0=Math.min(...items.map(i=>i.y))-30,x1=Math.max(...items.map(i=>i.x+i.w))+30,y1=Math.max(...items.map(i=>i.y+i.h))+30;return{x0,y0,W:x1-x0,H:y1-y0}}
function download(name,type,text){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function exportSVG(){const b=B();if(b.type!='board'||!b.items.length)return alert('Open a board with some cards first.');const bb=boardBounds(b.items);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.x0} ${bb.y0} ${bb.W} ${bb.H}" width="${Math.round(bb.W)}" height="${Math.round(bb.H)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#33415c"/></marker></defs><rect x="${bb.x0}" y="${bb.y0}" width="${bb.W}" height="${bb.H}" fill="#f3f1ec"/>`;
 (b.lines||[]).forEach(l=>{const A=b.items.find(x=>x.id==l.a),C=b.items.find(x=>x.id==l.b);if(!A||!C)return;const p=portPt(A,C,l.pa),q=portPt(C,A,l.pb);
  const mid=[(A.x+A.w/2+C.x+C.w/2)/2,(A.y+A.h/2+C.y+C.h/2)/2];const cc=(l.st=='curve'&&l.cp)?[mid[0]+l.cp[0],mid[1]+l.cp[1]]:null;const d=linePath(p,q,l.st,cc);
  s+=`<path d="${d}" fill="none" stroke="${l.lc||TC().ink}" stroke-width="${l.lw||2.5}" ${l.dash?'stroke-dasharray="8 6"':''} ${l.arrow?'marker-end="url(#ah)"':''}/>`;
  if(l.t)s+=`<text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2-6}" text-anchor="middle" font-size="14" fill="${TC().ink}">${attrEsc(l.t)}</text>`});
 b.items.forEach(it=>{const cx=it.x+it.w/2,cy=it.y+it.h/2,tr=it.rot?` transform="rotate(${it.rot} ${cx} ${cy})"`:'';const txt=it.text||it.name||it.title||'';
  const fill=it.c||(it.t=='col'?'#e4e8ee':'#ffffff');
  const geo=it.t=='shape'&&it.shape=='ellipse'?`<ellipse cx="${cx}" cy="${cy}" rx="${it.w/2}" ry="${it.h/2}" fill="${fill}" stroke="#33415c" stroke-width="2"/>`:
   it.t=='shape'&&it.shape=='diamond'?`<polygon points="${cx},${it.y} ${it.x+it.w},${cy} ${cx},${it.y+it.h} ${it.x},${cy}" fill="${fill}" stroke="#33415c" stroke-width="2"/>`:
   `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.t=='shape'&&it.shape=='term'?it.h/2:6}" fill="${fill}" stroke="#33415c" stroke-width="1.5"/>`;
  const lines=String(txt).split('\n').slice(0,12);
  s+=`<g${tr}>${geo}${lines.map((ln,k)=>`<text x="${it.x+10}" y="${it.y+22+k*18}" font-size="${it.tsz||14}" font-weight="${it.tb?700:400}" font-style="${it.ti?'italic':'normal'}" fill="${TC().ink}">${attrEsc(ln)}</text>`).join('')}</g>`});
 s+='</svg>';download((b.name||'board').replace(/[^\w\- ]+/g,'-')+'.svg','image/svg+xml',s)}
function shapeStyle(it){if(it.t=='shape'){if(it.shape=='ellipse')return 'ellipse;whiteSpace=wrap;html=1;';if(it.shape=='diamond')return 'rhombus;whiteSpace=wrap;html=1;';if(it.shape=='term')return 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;'}return 'rounded=1;whiteSpace=wrap;html=1;'}
function exportDrawio(){const b=B();if(b.type!='board'||!b.items.length)return alert('Open a board with some cards first.');
 const ids=new Map();let cells='';
 b.items.forEach((it,i)=>{const mid='c'+(i+2);ids.set(it.id,mid);const txt=it.text||it.name||it.title||'';
  const fill=hexOk(it.c)?it.c:'#ffffff';
  cells+=`<mxCell id="${mid}" value="${attrEsc(txt)}" style="${shapeStyle(it)}fillColor=${fill};strokeColor=#33415c;" vertex="1" parent="1"><mxGeometry x="${Math.round(it.x)}" y="${Math.round(it.y)}" width="${Math.round(it.w)}" height="${Math.round(it.h)}" as="geometry"/></mxCell>`});
 (b.lines||[]).forEach((l,k)=>{const s=ids.get(l.a),t=ids.get(l.b);if(!s||!t)return;
  cells+=`<mxCell id="e${k}" value="${attrEsc(l.t||'')}" style="endArrow=${l.arrow?'classic':'none'};startArrow=${l.s0?'classic':'none'};dashed=${l.dash?1:0};html=1;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>`});
 const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="Lucid Studio"><diagram name="${attrEsc(b.name)}" id="d1"><mxGraphModel dx="1000" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
 download((b.name||'board').replace(/[^\w\- ]+/g,'-')+'.drawio','application/xml',xml)}
function importDrawio(){const f=document.createElement('input');f.type='file';f.accept='.drawio,.xml';f.onchange=async()=>{const file=f.files[0];if(!file)return;
 const doc=new DOMParser().parseFromString(await file.text(),'application/xml');const cells=[...doc.querySelectorAll('mxCell')];
 if(!cells.length)return alert('That file has no diagram in it.');
 addTab('board');const b=B();b.name=file.name.replace(/\.(drawio|xml)$/i,'');b.items=[];b.lines=[];
 const map=new Map();
 cells.filter(c=>c.getAttribute('vertex')=='1').forEach(c=>{const g=c.querySelector('mxGeometry');if(!g)return;const st=c.getAttribute('style')||'';
  const tmp=document.createElement('div');tmp.innerHTML=c.getAttribute('value')||'';const txt=tmp.textContent||'';
  const fm=/fillColor=(#[0-9a-fA-F]{6})/.exec(st);const x=+g.getAttribute('x')||0,y=+g.getAttribute('y')||0,w=+g.getAttribute('width')||200,h=+g.getAttribute('height')||120;
  let it;if(/ellipse/.test(st))it=newItem('shape',{shape:'ellipse',text:txt,c:fm?fm[1]:'#cfe6f7',sw:2,x,y,w,h});
  else if(/rhombus/.test(st))it=newItem('shape',{shape:'diamond',text:txt,c:fm?fm[1]:'#fff2b3',sw:2,x,y,w,h});
  else it=newItem('note',{text:txt,c:fm?fm[1]:'#ffffff',x,y,w,h});
  map.set(c.getAttribute('id'),it.id)});
 cells.filter(c=>c.getAttribute('edge')=='1').forEach(c=>{const s=map.get(c.getAttribute('source')),t=map.get(c.getAttribute('target'));if(!s||!t)return;const tmp=document.createElement('div');tmp.innerHTML=c.getAttribute('value')||'';
  const st=c.getAttribute('style')||'';b.lines.push({a:s,b:t,t:tmp.textContent||'',arrow:/endArrow=none/.test(st)?0:1,dash:/dashed=1/.test(st)?1:0})});
 save();show();stat('Imported '+b.items.length+' cards from draw.io')};f.click()}
plusHooks.exp.push(()=>[{t:'SVG image',f:exportSVG},{t:'draw.io file',f:exportDrawio}]);
plusHooks.imp.push(()=>[{t:'draw.io file',f:importDrawio}]);

/* ---------- connection points on cards (Start from / End at) ---------- */
window.lineMenu=function(e,i){const l=B().lines[i],set=(k,v)=>()=>{l[k]=v;save()},LC=[['Default',''],['Red','#d9342b'],['Blue','#1f4fd8'],['Green','#2e8b57'],['Orange','#e67e22'],['Purple','#7d3c98'],['Gray','#7a8794']];
 const sides=[['Auto',null],['Top',0],['Right',1],['Bottom',2],['Left',3]];
 showMenu(e.clientX,e.clientY,[{t:'Edit label',f:()=>editLineLabel(i)},{sep:1},{h:'Style'},{t:'Straight',f:set('st','')},{t:'Elbow (right angles)',f:set('st','elbow')},{t:'Curved',f:set('st','curve')},{sep:1},
  {t:l.dash?'Make solid':'Make dashed',f:()=>{l.dash=l.dash?0:1;save()}},{t:l.arrow?'Remove end arrow':'Add end arrow',f:()=>{l.arrow=l.arrow?0:1;save()}},{t:l.s0?'Remove start arrow':'Add start arrow',f:()=>{l.s0=l.s0?0:1;save()}},
  {sep:1},{h:'Attach'},{t:'Start from',sub:sides.map(([n,v])=>({t:n,f:()=>{l.pa=v;save();drawLines()}}))},{t:'End at',sub:sides.map(([n,v])=>({t:n,f:()=>{l.pb=v;save();drawLines()}}))},
  {sep:1},{h:'Thickness'},{t:'Thin',f:set('lw',1.5)},{t:'Normal',f:set('lw',2.5)},{t:'Thick',f:set('lw',4.5)},{sep:1},{h:'Color'},...LC.map(([n,c])=>({t:n,f:set('lc',c)})),{sep:1},{t:'Delete line',f:()=>{B().lines.splice(i,1);save()}}])};

/* ---------- Pinterest, board, and other small fixes ---------- */
})();
