/* a pointer that has already lifted can no longer be captured: ignore that instead of raising an error */
(function(){const c=Element.prototype.setPointerCapture;Element.prototype.setPointerCapture=function(){try{return c.apply(this,arguments)}catch(e){}}})();
/* Lucid Studio v1.22.0 - configurable keyboard shortcuts.
   Every shortcut the app already understands is listed here with its default. A key you change is translated back
   to the default key before the rest of the app sees it, so the existing handlers keep working unchanged.
   Loaded first so this runs before every other key handler. */
(function(){
 const LS='lucid-keys';
 /* [id, label, scope, default combo, extra] scope: all | board | world | plan | build; extra.grp = conflict group, extra.exec = clipboard command */
 const A=[
  ['g.all','Search every board','all','ctrl+shift+f'],['g.left','Open or close the left panel (Library)','all','ctrl+b'],['g.right','Open or close the right panel (Details)','all','ctrl+shift+b'],
  ['b.find','Search this board','all','ctrl+f'],['g.clip','Clipboard history (everything you copied)','all','ctrl+alt+v'],
  ['b.copy','Copy','board','ctrl+c',{exec:'copy'}],['b.cut','Cut','board','ctrl+x',{exec:'cut'}],['b.paste','Paste (same spot as copied)','board','ctrl+v',{exec:'paste'}],
  ['b.pastec','Paste at the mouse','board','ctrl+shift+v'],['b.dup','Duplicate (same spot)','board','ctrl+d'],['b.dupc','Duplicate at the mouse','board','ctrl+shift+d'],
  ['b.group','Group selected cards','board','ctrl+g'],['b.ungroup','Ungroup','board','ctrl+shift+g'],['b.all','Select all cards','board','ctrl+a'],
  ['b.del','Delete selected cards','board','delete'],['b.undo','Undo','board','ctrl+z'],['b.redo','Redo','board','ctrl+y'],['b.desel','Deselect','board','escape'],
  ['b.open','Open the selected entry','board','enter'],['b.nl','Nudge selected cards left','board','arrowleft'],['b.nr','Nudge selected cards right','board','arrowright'],['b.nu','Nudge selected cards up','board','arrowup'],['b.nd','Nudge selected cards down','board','arrowdown'],
  ['w.del','Delete selected entries','world','delete'],
  ['p.undo','Undo','plan','ctrl+z'],['p.del','Delete selected','plan','delete'],['p.desel','Deselect','plan','escape'],['p.rot','Rotate the furniture you are placing','plan','r'],['p.copy','Copy','plan','ctrl+c',{exec:'copy'}],['p.cut','Cut','plan','ctrl+x',{exec:'cut'}],['p.paste','Paste','plan','ctrl+v',{exec:'paste'}],
  ['d.undo','Undo','build','ctrl+z'],['d.redo','Redo','build','ctrl+y'],['d.dup','Duplicate','build','ctrl+d'],['d.copy','Copy','build','ctrl+c'],['d.cut','Cut','build','ctrl+x'],['d.paste','Paste','build','ctrl+v'],
  ['d.all','Select all parts','build','ctrl+a'],['d.group','Group into a model','build','ctrl+g'],['d.ungroup','Ungroup','build','ctrl+u'],['d.lock','Lock or unlock','build','ctrl+l'],
  ['d.union','Union','build','ctrl+alt+g'],['d.inter','Intersect','build','ctrl+alt+i'],['d.neg','Negate','build','ctrl+alt+n'],['d.sep','Separate','build','ctrl+alt+u'],
  ['d.t1','Select tool','build','ctrl+1'],['d.t2','Move tool','build','ctrl+2'],['d.t3','Scale tool','build','ctrl+3'],['d.t4','Rotate tool','build','ctrl+4'],
  ['d.qs','Select tool (quick)','build','q'],['d.qm','Move tool (quick)','build','w'],['d.qc','Scale tool (quick)','build','e'],['d.qr','Rotate tool (quick)','build','r'],
  ['d.focus','Focus the camera on the selection','build','f'],['d.del','Delete selected parts','build','delete'],['d.desel','Deselect','build','escape'],
  ['c.f','Camera forward (hold right mouse)','build','w',{grp:'cam'}],['c.b','Camera back (hold right mouse)','build','s',{grp:'cam'}],['c.l','Camera left (hold right mouse)','build','a',{grp:'cam'}],['c.r','Camera right (hold right mouse)','build','d',{grp:'cam'}],
  ['c.dn','Camera down (hold right mouse)','build','shift',{grp:'cam'}],['c.up','Camera up (hold right mouse)','build','space',{grp:'cam'}]
 ].map(([id,label,scope,def,x])=>Object.assign({id,label,scope,def,grp:scope},x||{}));
 const SC={all:'Everywhere',board:'Boards',world:'World boards',plan:'2D Build',build:'3D Build'};
 let ov={};try{ov=JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){}
 const save=()=>{try{localStorage.setItem(LS,JSON.stringify(ov))}catch(e){}};
 const cur=a=>ov[a.id]||a.def;
 const KN={arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',escape:'Esc',delete:'Delete',backspace:'Backspace',enter:'Enter',space:'Space',tab:'Tab'};
 const pretty=c=>c.split('+').map(p=>KN[p]||(p.length==1?p.toUpperCase():p[0].toUpperCase()+p.slice(1))).join(' + ');
 const evCombo=e=>{const raw=e.key||'';const isMod=/^(Control|Shift|Alt|Meta)$/.test(raw);const key=isMod?(raw=='Control'?'ctrl':raw.toLowerCase()):(raw==' '?'space':raw.toLowerCase());
  const m=[];if(e.ctrlKey||e.metaKey)m.push('ctrl');if(e.altKey)m.push('alt');if(e.shiftKey)m.push('shift');return m.filter(x=>x!=key).concat(key).join('+')};
 const scopeNow=()=>{try{return B().type}catch(e){return 'board'}};
 const fits=(a,t)=>a.scope=='all'||a.scope==t;
 const NAMES={escape:'Escape',delete:'Delete',backspace:'Backspace',enter:'Enter',tab:'Tab',space:' ',arrowup:'ArrowUp',arrowdown:'ArrowDown',arrowleft:'ArrowLeft',arrowright:'ArrowRight'};
 function mkEvent(type,combo){const p=combo.split('+'),key=p[p.length-1],mods=p.slice(0,-1);const isMod=/^(ctrl|alt|shift)$/.test(key);
  const kn=isMod?(key=='ctrl'?'Control':key=='alt'?'Alt':'Shift'):NAMES[key]||(mods.includes('shift')&&key.length==1?key.toUpperCase():key);
  const f=mods.slice();if(isMod)f.push(key);
  return new KeyboardEvent(type,{key:kn,ctrlKey:f.includes('ctrl'),altKey:f.includes('alt'),shiftKey:f.includes('shift'),bubbles:true,cancelable:true,composed:true})}
 let busy=false,capture=null;
 function translate(e,type){
  if(busy)return;
  if(capture){capture.on(e,type);return}
  const c=evCombo(e);if(!c)return;
  const t=scopeNow(),hasMod=/ctrl|alt/.test(c);
  try{if(!hasMod&&typeof typing=='function'&&typing())return}catch(x){}
  const act=A.filter(a=>fits(a,t));
  const hit=act.find(a=>ov[a.id]&&ov[a.id]==c);                 /* a key the user chose */
  if(hit){e.preventDefault();e.stopImmediatePropagation();
   if(type=='keydown'&&hit.exec){try{document.execCommand(hit.exec)}catch(x){}return}
   if(hit.exec)return;
   busy=true;try{(e.target&&e.target.isConnected?e.target:document.body).dispatchEvent(mkEvent(type,hit.def))}finally{busy=false}return}
  if(act.some(a=>ov[a.id]&&a.def==c&&ov[a.id]!=c)&&!act.some(a=>cur(a)==c)){e.preventDefault();e.stopImmediatePropagation()} /* a key the user moved away */
 }
 addEventListener('keydown',e=>translate(e,'keydown'),true);
 addEventListener('keyup',e=>translate(e,'keyup'),true);

 /* ---------- Settings > Controls ---------- */
 function matches(a,q){
  const toks=[];String(q||'').replace(/"([^"]*)"|(\S+)/g,(m,x,y)=>{toks.push(x!=null?{w:x.toLowerCase()}:/^key:/i.test(y)?{k:y.slice(4).toLowerCase()}:{w:y.toLowerCase()})});
  const c=cur(a),parts=c.split('+'),lab=(a.label+' '+SC[a.scope]).toLowerCase();
  return toks.every(t=>t.k!=null?(t.k==''||c==t.k||parts.includes(t.k)||pretty(c).toLowerCase().replace(/ /g,'').includes(t.k)):lab.includes(t.w)||c.includes(t.w))}
 window.renderControls=function(host){
  host.innerHTML='';
  const q=document.createElement('input');q.type='search';q.placeholder='Search actions or keys: key:d   "Copy"   duplicate';q.style.cssText='width:100%;padding:9px 12px;margin-bottom:10px;box-sizing:border-box;text-align:center';host.append(q);
  const list=document.createElement('div');host.append(list);
  const foot=document.createElement('div');foot.className='row';foot.style.marginTop='10px';host.append(foot);
  const note=document.createElement('div');note.style.cssText='opacity:.7;font-size:12px;margin-top:6px';note.textContent='Click a key to change it, then press the new keys. Esc cancels. Holding Shift while nudging cards moves them further, and Ctrl while flying the 3D camera makes it faster; those two stay fixed.';
  const rs=document.createElement('button');rs.textContent='Reset all to default';rs.onclick=()=>{ov={};save();draw()};foot.append(rs);host.append(note);
  function conflicts(a){const c=cur(a);return A.filter(b=>b!==a&&cur(b)==c&&b.grp!='cam'&&a.grp!='cam'&&(a.scope=='all'||b.scope=='all'||a.scope==b.scope))}
  function draw(){
   list.innerHTML='';let n=0;
   Object.keys(SC).forEach(sc=>{const rows=A.filter(a=>a.scope==sc&&matches(a,q.value));if(!rows.length)return;
    const h=document.createElement('div');h.textContent=SC[sc];h.style.cssText='font-weight:700;margin:14px 0 6px';list.append(h);
    rows.forEach(a=>{n++;const r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid var(--line,#8883)';
     const lum=()=>{const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255,255,255];return(.2126*m[0]+.7152*m[1]+.0722*m[2])/255};
     const l=document.createElement('span');l.textContent=a.label;l.style.flex='1';r.append(l);if(/^delete/i.test(a.label))l.style.color=lum()<.5?'#fff':'';
     const cf=conflicts(a);if(cf.length){const w=document.createElement('span');w.textContent='also: '+cf.map(x=>x.label).slice(0,2).join(', ');w.style.cssText='color:#c0392b;font-size:11px';w.title='Two actions use the same key';r.append(w)}
     const b=document.createElement('button');b.textContent=pretty(cur(a));b.style.cssText='min-width:110px;font-variant-numeric:tabular-nums'+(ov[a.id]?';font-weight:700':'');b.title='Click, then press the new key';if(/\b(delete|del|backspace)\b/i.test(pretty(cur(a)))||/^delete/i.test(a.label)){b.style.color='#fff';b.style.background='var(--danger,#e5533d)';b.style.borderColor='transparent'}
     b.onclick=()=>{b.textContent='Press a key...';let saw=false;
      const done=c=>{capture=null;if(c){if(c==a.def)delete ov[a.id];else ov[a.id]=c;save()}draw()};
      capture={on(e,type){e.preventDefault();e.stopImmediatePropagation();const raw=e.key,isMod=/^(Control|Shift|Alt|Meta)$/.test(raw);
       if(type=='keydown'){if(raw=='Escape'&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){done(null);return}if(!isMod){saw=true;done(evCombo(e))}else saw=false}
       else if(isMod&&!saw&&type=='keyup'){done(raw=='Control'?'ctrl':raw.toLowerCase())}}}};
     r.append(b);
     const x=document.createElement('button');x.textContent='Reset';x.title='Back to '+pretty(a.def);x.style.visibility=ov[a.id]?'visible':'hidden';x.onclick=()=>{delete ov[a.id];save();draw()};r.append(x);
     list.append(r)})});
   if(!n){const e=document.createElement('div');e.textContent='Nothing matches that.';e.style.cssText='opacity:.7;padding:16px;text-align:center';list.append(e)}}
  q.oninput=draw;draw();setTimeout(()=>q.focus(),30)};
 window.LucidKeys={actions:A,overrides:()=>ov,combo:cur};
})();

/* Units: metric or imperial for every length and area the app shows. Lengths are always stored in metres. */
window.U=(function(){const KEY='lucid-units',F=3.280839895,IN=39.37007874;
 const sys=()=>{try{return localStorage.getItem(KEY)=='imperial'?'imperial':'metric'}catch(e){return'metric'}},imp=()=>sys()=='imperial';
 const r=(x,d)=>{const p=Math.pow(10,d==null?2:d);return Math.round(x*p)/p};
 return{sys,set:v=>{try{localStorage.setItem(KEY,v)}catch(e){}},imp,lu:()=>imp()?'ft':'m',word:()=>imp()?'feet':'meters',au:()=>imp()?'ft\u00B2':'m\u00B2',step:()=>imp()?.1:.05,
  n:(m,d)=>r(imp()?m*F:m,d==null?2:d),m:x=>imp()?x/F:x,
  fmt:m=>{if(!imp())return r(m,2).toFixed(2)+' m';const t=Math.round(Math.abs(m)*IN*2)/2,ft=Math.floor(t/12),i=t-ft*12;return(m<0?'-':'')+ft+"' "+(i%1?i.toFixed(1):i)+'"'},
  afmt:a=>imp()?r(a*F*F,1).toFixed(1)+' ft\u00B2':r(a,1).toFixed(1)+' m\u00B2'}})();
