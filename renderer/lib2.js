/* Lucid Studio v1.18.0 - Library folders, board icons (colour or image), floating zoom controls,
   working filter chips, edge arrows that no longer cover buttons, and tooltips that always show. */
(function(){
 if(/[?&]pane=/.test(location.search))return;
 const $=s=>document.querySelector(s);
 const css=document.createElement('style');css.textContent=`
 #tabs button[hidden],#tabs .fh[hidden]{display:none!important}
 /* edge arrows sit in the middle of the screen edge, clear of every toolbar button */
 html body #ledge,html body #redge{top:50%;transform:translateY(-50%);width:20px;height:72px;border-radius:0 12px 12px 0;border-left:0}
 html body #ledge{left:0}html body #redge{right:0;left:auto;border-radius:12px 0 0 12px;border-left:1px solid var(--line);border-right:0}
 /* removed toolbar buttons */
 #more,#tools button[title="Show or hide layers"],#tools .tbr button[title="Fit everything on screen"]{display:none!important}
 /* floating zoom controls */
 #col{position:relative}
 #zoomfl{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:2px;padding:4px;border-radius:14px;background:var(--card,#fff);border:1px solid var(--line);box-shadow:0 6px 22px rgba(0,0,0,.22)}
 #zoomfl button{border:0!important;background:transparent!important;min-width:34px;height:32px;padding:0 8px!important;border-radius:9px!important;font-size:14px}
 #zoomfl button:hover{background:rgba(127,127,127,.18)!important}
 #zoomfl #zl{min-width:58px;font-weight:600}
 /* folders in the Library */
 #tabs .fh{display:flex;align-items:center;gap:8px;min-height:38px;padding:4px 6px 4px 8px;border-radius:10px;cursor:pointer;user-select:none;flex:none;color:var(--ink)}
 #tabs .fh:hover{background:rgba(127,127,127,.14)}
 #tabs .fh.over,#tabs.over0{outline:2px dashed var(--acc);outline-offset:-2px;background:rgba(31,79,216,.10)}
 #tabs .fh .ch{width:14px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;color:var(--mut);transition:transform .12s}
 #tabs .fh.open .ch{transform:rotate(90deg)}
 #tabs .fh .fi{width:26px;height:22px;flex:none;border-radius:6px;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center}
 #tabs .fh .fi svg{width:22px;height:22px;fill:currentColor;stroke:none}
 #tabs .fh b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
 #tabs .fh small{color:var(--mut);font-size:12px}
 #tabs .fh .fm{width:26px;height:26px;padding:0!important;border:0!important;background:transparent!important;color:var(--mut);display:flex;align-items:center;justify-content:center;min-height:0!important;width:26px!important}
 html body #tabs button.inf{margin-left:18px;width:calc(100% - 18px)}
 body.l-icons #tabs .fh b,body.l-icons #tabs .fh small,body.l-icons #tabs .fh .fm,body.l-icons #tabs .fh .ch{display:none}
 body.l-icons #tabs .fh{justify-content:center;padding:4px}
 body.l-icons html body #tabs button.inf,body.l-icons #tabs button.inf{margin-left:0;width:100%}
 #fnew svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 #fnew{width:40px;height:40px;padding:0!important;display:flex;align-items:center;justify-content:center}
 /* tooltips */
 #ltip{position:fixed;z-index:999;pointer-events:none;background:#14181f;color:#f2f5f8;font-size:12px;line-height:16px;padding:6px 10px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.35);max-width:260px;display:none}`;
 document.head.append(css);

 /* ---------------- tooltips: every element with a title ---------------- */
 const tip=document.createElement('div');tip.id='ltip';document.body.append(tip);let tt=0,cur=null;
 const hide=()=>{clearTimeout(tt);tip.style.display='none';cur=null};
 document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[title],[data-tip]');if(!el||el.closest('#ltip'))return;if(el===cur)return;
  if(el.hasAttribute('title')){const t=el.getAttribute('title');if(t){el.dataset.tip=t}el.removeAttribute('title')}
  const t=el.dataset.tip;if(!t)return;hide();cur=el;
  tt=setTimeout(()=>{tip.textContent=t;tip.style.display='block';const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;let x,y;
   if(el.closest('#rside,#redge')){x=r.left-w-10;y=r.top+r.height/2-h/2}
   else if(el.closest('#side,#ledge')){x=r.right+10;y=r.top+r.height/2-h/2}
   else{x=r.left+r.width/2-w/2;y=r.bottom+8;if(y+h>innerHeight-4)y=r.top-h-8}
   tip.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';tip.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px'},180)},true);
 document.addEventListener('mouseout',e=>{if(cur&&!(e.relatedTarget&&cur.contains(e.relatedTarget)))hide()},true);
 document.addEventListener('mousedown',hide,true);document.addEventListener('wheel',hide,true);

 /* ---------------- floating zoom ---------------- */
 const _tools=window.tools;
 window.tools=function(){const r=_tools.apply(this,arguments);try{zoomPill()}catch(e){console.error(e)}return r};
 function zoomPill(){const o=$('#zoomfl');if(o)o.remove();const R=$('#tools .tbr');if(!R||!B()||B().type!='board')return;
  const bs=[...R.querySelectorAll('button')].filter(b=>b.id=='zl'||/^[\u2212+-]$/.test(b.textContent.trim()));if(!bs.length)return;
  const p=document.createElement('div');p.id='zoomfl';bs.forEach(b=>p.append(b));$('#col').append(p)}

 /* ---------------- folders and board icons ---------------- */
 const FOLDER='<svg viewBox="0 0 24 24"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.2c.6 0 1.2.3 1.6.8L12.6 6.5H18.5A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>';
 const CH='<svg class="ch" viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>';
 const esc2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const folders=()=>S.folders||(S.folders=[]);
 let dragB=null;
 document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('#tabs button');if(!b)return;const bd=S.boards[+b.dataset.i];dragB=bd?bd.id:null;try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',bd?bd.name||'':'')}catch(x){}},true);
 document.addEventListener('dragend',()=>{dragB=null;document.querySelectorAll('#tabs .over,#tabs.over0').forEach(x=>x.classList.remove('over','over0'))},true);
 function moveTo(id,fid){const b=S.boards.find(x=>x.id==id);if(!b)return;if(fid)b.fid=fid;else delete b.fid;b.mt=Date.now();if(fid){const f=folders().find(x=>x.id==fid);if(f)f.open=true}save();tabs()}
 function newFolder(then){const n=prompt('Folder name (for example the name of a project)','New project');if(!n)return;const f={id:uid(),name:n,open:true};folders().push(f);save();tabs();if(then)then(f)}
 function pickImage(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);cb(c.toDataURL('image/jpeg',.85))};im.src=r.result};r.readAsDataURL(f)};i.click()}
 function pickColour(init,cb){if(typeof colorDialog=='function')colorDialog(init||'#4f6bd8',cb);else{const i=document.createElement('input');i.type='color';i.value=init||'#4f6bd8';i.onchange=()=>cb(i.value);i.click()}}
 const touch=b=>{b.mt=Date.now()};

 function folderMenu(e,f){e.preventDefault();e.stopPropagation();showMenu(e.clientX,e.clientY,[
  {t:'Rename',f:()=>{const n=prompt('Rename folder',f.name);if(n){f.name=n;save();tabs()}}},
  {t:'Change colour...',f:()=>pickColour(f.c,c=>{f.c=c;delete f.img;save();tabs()})},
  {t:'Use an image...',f:()=>pickImage(d=>{f.img=d;save();tabs()})},
  ...((f.c||f.img)?[{t:'Reset look',f:()=>{delete f.c;delete f.img;save();tabs()}}]:[]),
  {t:'New board in this folder',f:()=>{window.__nf=f.id;try{addTab('board')}finally{window.__nf=null}}},
  {sep:1},{t:'Delete folder (boards are kept)',f:()=>{if(!confirm('Delete the folder "'+f.name+'"? Its boards stay in the Library.'))return;S.boards.forEach(b=>{if(b.fid==f.id){delete b.fid;touch(b)}});S.folders=folders().filter(x=>x.id!=f.id);save();tabs()}}])}

 function lib(){const t=$('#tabs');if(!t)return;
  const bs=[...t.querySelectorAll(':scope>button')];bs.forEach((e,i)=>{e.dataset.i=i;e.draggable=true;e.classList.remove('inf')});
  t.querySelectorAll('.fh').forEach(x=>x.remove());
  const F=folders();if(!F.length)return;
  const frag=[];
  F.forEach(f=>{const mem=bs.filter(e=>{const b=S.boards[+e.dataset.i];return b&&b.fid==f.id});
   const open=f.open!==false,vis=mem.filter(e=>!e.hidden).length;
   const h=document.createElement('div');h.className='fh'+(open?' open':'');h.dataset.f=f.id;h.draggable=false;
   h.innerHTML=CH+'<span class="fi" style="'+(f.img?'background-image:url('+f.img+')':'color:'+(f.c||'var(--mut)'))+'">'+(f.img?'':FOLDER)+'</span><b>'+esc2(f.name)+'</b><small>'+mem.length+'</small><button class="fm" title="Folder options">\u22EF</button>';
   h.title=f.name;
   if(P_f()!='all'&&!vis)h.hidden=true;
   h.onclick=ev=>{if(ev.target.closest('.fm'))return folderMenu(ev,f);f.open=!open;save();tabs()};
   h.oncontextmenu=ev=>folderMenu(ev,f);
   h.ondragover=ev=>{if(dragB){ev.preventDefault();h.classList.add('over')}};h.ondragleave=()=>h.classList.remove('over');
   h.ondrop=ev=>{ev.preventDefault();ev.stopPropagation();h.classList.remove('over');if(dragB)moveTo(dragB,f.id)};
   frag.push(h);mem.forEach(e=>{e.classList.add('inf');if(!open)e.hidden=true;frag.push(e)})});
  const inF=new Set(F.map(f=>f.id));
  bs.forEach(e=>{const b=S.boards[+e.dataset.i];if(!b||!inF.has(b.fid))frag.push(e)});
  frag.forEach(x=>t.append(x))}
 const P_f=()=>{try{return(JSON.parse(localStorage.getItem('lucid-layout'))||{}).f||'all'}catch(e){return'all'}};
 /* dropping a board on empty Library space takes it out of its folder */
 const tabsEl=$('#tabs');
 tabsEl.addEventListener('dragover',e=>{if(dragB&&!e.target.closest('.fh')){e.preventDefault();tabsEl.classList.add('over0')}});
 tabsEl.addEventListener('dragleave',e=>{if(e.target===tabsEl)tabsEl.classList.remove('over0')});
 tabsEl.addEventListener('drop',e=>{tabsEl.classList.remove('over0');if(!dragB||e.target.closest('.fh'))return;e.preventDefault();const b=S.boards.find(x=>x.id==dragB);if(b&&b.fid)moveTo(dragB,null)});
 const _tabs=window.tabs;window.tabs=function(){const r=_tabs.apply(this,arguments);try{lib()}catch(e){console.error(e)}return r};

 /* new boards go into the folder of the board you are on (or the folder you chose) */
 const _add=window.addTab;window.addTab=function(){const fid=window.__nf||(B()&&B().fid);const r=_add.apply(this,arguments);if(fid&&B()){B().fid=fid;touch(B());save();tabs()}return r};

 /* extra items in the board right-click menu */
 const _tm=window.tabMenu;window.tabMenu=function(e,i){window.__tmi=i;try{return _tm.apply(this,arguments)}finally{window.__tmi=null}};
 const _sm=window.showMenu;window.showMenu=function(x,y,items,up){
  if(window.__tmi!=null){const b=S.boards[window.__tmi];window.__tmi=null;if(b){const F=folders();
   const add=[{t:'Move to folder',sub:[...F.map(f=>({t:(b.fid==f.id?'\u2713 ':'')+f.name,f:()=>moveTo(b.id,f.id)})),...(F.length?[{sep:1}]:[]),{t:'New folder...',f:()=>newFolder(f=>moveTo(b.id,f.id))},...(b.fid?[{t:'Remove from folder',f:()=>moveTo(b.id,null)}]:[])]},
    {t:'Change icon colour...',f:()=>pickColour(b.icon&&b.icon.c,c=>{b.icon={c};touch(b);save();tabs()})},
    {t:'Use an image as icon...',f:()=>pickImage(d=>{b.icon={img:d};touch(b);save();tabs()})},
    ...(b.icon?[{t:'Reset icon',f:()=>{delete b.icon;touch(b);save();tabs()}}]:[]),{sep:1}];
   items=items.slice();items.splice(Math.max(0,items.length-2),0,...add)}}
  return _sm.call(this,x,y,items,up)};

 /* New folder button next to the + at the bottom of the Library */
 const bot=$('#sidebot');if(bot){const nb=document.createElement('button');nb.id='fnew';nb.title='New folder (a project with its boards inside)';nb.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2.5h7A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M12 10.5v5M9.5 13h5"/></svg>';nb.onclick=()=>newFolder();const nt=$('#newtab');nt?nt.after(nb):bot.prepend(nb)}
 try{tabs();tools()}catch(e){console.error(e)}
})();
