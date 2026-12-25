/* Lucid Studio v1.16.0 - new layout.
   Top bar (logo, board name, search, backup warning, Settings), a Library panel on the left and a
   Details panel on the right. Both panels are the same size, both have the collapse button in the
   same spot (just under the top bar, mirrored), and Settings > Appearance chooses how they minimize
   (icons, or just a small arrow) and whether they auto-hide like the Windows taskbar. */
(function(){
 if(/[?&]pane=/.test(location.search))return;
 const $=s=>document.querySelector(s),LS='lucid-layout';
 let P={l:'open',r:'open',lvl:'icons',ahL:false,ahR:false,f:'all'};
 try{Object.assign(P,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
 const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}};
 const hd=$('header'),wrap=$('#wrap'),side=$('#side'),tabsEl=$('#tabs'),main=$('#main');
 if(!hd||!wrap||!side)return;

 /* ---------- styles ---------- */
 const css=document.createElement('style');css.id='layoutcss';css.textContent=`
:root{--pw:300px;--pi:64px;--hh:48px}
html body #wrap{position:relative}
html body #side,html body #rside{width:var(--pw)!important;flex:none;padding:0!important;display:flex;flex-direction:column;overflow:hidden;background:var(--side,var(--card,#fff));transition:width .16s ease}
html body #side{border-right:1px solid var(--line);border-left:0}
html body #rside{border-left:1px solid var(--line)}
.pbar{height:48px;flex:none;display:flex;align-items:center;gap:8px;padding:0 8px;border-bottom:1px solid var(--line)}
#rside .pbar{flex-direction:row-reverse}
.pbtn{width:36px;min-width:36px;height:32px;padding:0!important;display:flex;align-items:center;justify-content:center;flex:none}
.pbtn svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.plab{font-size:12px;font-weight:600;letter-spacing:.08em;color:var(--mut);text-transform:uppercase;white-space:nowrap;overflow:hidden}
#chips{display:flex;gap:4px;padding:12px 8px 8px;flex-wrap:nowrap;flex:none}
#chips button{min-height:28px!important;padding:0 9px!important;border-radius:99px!important;font-size:12px!important;color:var(--mut)}
#chips button.on{background:var(--acs,#e8f1fb);color:var(--acc);border-color:var(--acs2,var(--acc));font-weight:600}
html body #tabs{flex:1;overflow:auto;padding:4px 8px;display:flex;flex-direction:column;flex-wrap:nowrap;gap:4px}
html body #tabs button{display:flex!important;align-items:center;gap:12px;text-align:left;min-height:52px;padding-top:6px;padding-bottom:6px;width:100%}
#tabs .th{width:44px;height:36px;border-radius:8px;flex:none;background-size:cover;background-position:center;border:1px solid rgba(127,127,127,.25)}
#tabs .tt{display:flex;flex-direction:column;min-width:0;line-height:18px}#tabs .tt b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
#tabs .tt small{font-size:12px;color:var(--mut)!important;margin:0!important;font-weight:400}
html body #sidebot{padding:8px!important;flex:none;border-top:1px solid var(--line)}
#rbody{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px;min-height:0}
#rbody>#insp,#rbody>#epanel,#rbody>#tlpanel,#rbody>#trayp,#rbody>#wside{position:static!important;width:auto!important;max-width:none!important;flex:none;border:0!important;box-shadow:none!important;background:transparent!important;padding:0!important;overflow:visible!important;z-index:auto!important;height:auto!important}
#rbody:has(#epanel,#tlpanel,#trayp) #wside{display:none}
html body:not(.rhas) #rside,html body:not(.rhas) #redge,html body:not(.rhas) #rhot{display:none!important}#rbody:empty::before{content:'Select a card, a piece of furniture or an entry and its details show up here.';color:var(--mut);font-size:13px;line-height:20px}
#rbody>.radd{align-self:flex-start}
#rstrip{display:none;flex-direction:column;align-items:center;gap:8px;padding:12px 0}
#rstrip button{width:40px;height:40px;padding:0!important;display:flex;align-items:center;justify-content:center;position:relative}
#rstrip svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#rstrip .dot{position:absolute;right:6px;top:6px;width:8px;height:8px;border-radius:50%;background:var(--acc)}
.edgebtn{position:fixed;top:calc(var(--hh) + 8px);z-index:150;display:none;width:32px;height:32px;padding:0!important;align-items:center;justify-content:center;box-shadow:var(--sh1,0 2px 8px rgba(0,0,0,.25))}
#ledge{left:6px}#redge{right:6px}
.hot{position:fixed;top:var(--hh);bottom:0;width:8px;z-index:199;display:none}#lhot{left:0}#rhot{right:0}
/* minimized to icons */
body.l-icons #side{width:var(--pi)!important}body.l-icons #side .plab,body.l-icons #chips,body.l-icons #tabs .tt{display:none}
body.l-icons #side .pbar{justify-content:center;padding:0}
body.l-icons #tabs{padding:8px 0;align-items:center}body.l-icons #tabs button{width:48px!important;min-height:44px;padding:4px!important;justify-content:center}
body.l-icons #sidebot{flex-direction:column;gap:8px;align-items:center}
body.r-icons #rside{width:var(--pi)!important}body.r-icons #rside .plab,body.r-icons #rbody{display:none}body.r-icons #rstrip{display:flex}
body.r-icons #rside .pbar{justify-content:center;padding:0}
/* minimized to just an arrow */
body.l-edge #side,body.r-edge #rside{display:none!important}
body.l-edge #ledge,body.r-edge #redge{display:flex}
/* auto-hide, like the Windows taskbar */
body.l-ah #side,body.r-ah #rside{position:fixed;top:var(--hh);bottom:0;z-index:200;box-shadow:var(--sh,0 8px 24px rgba(0,0,0,.35));transition:transform .18s ease;display:flex!important}
body.l-ah #side{left:0;transform:translateX(-101%);width:var(--pw)!important}body.r-ah #rside{right:0;transform:translateX(101%);width:var(--pw)!important}
body.l-ah #side.peek,body.r-ah #rside.peek{transform:none}
body.l-ah #side .pbtn,body.r-ah #rside .pbtn{display:none}
body.l-ah #lhot,body.r-ah #rhot{display:block}
body.l-ah #ledge,body.r-ah #redge{display:none!important}
body.l-ah.l-icons #side .plab,body.l-ah #side .plab{display:block}body.l-ah.l-icons #chips{display:flex}body.l-ah.l-icons #tabs .tt{display:flex}
body.r-ah.r-icons #rbody{display:flex}body.r-ah #rstrip{display:none}body.r-ah #rside .plab{display:block}
/* header */
#gsrch{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,32vw);min-width:140px;z-index:3;height:32px;display:flex;align-items:center;justify-content:center;text-align:center;gap:8px;padding:0 14px;border-radius:99px;color:var(--mut);cursor:pointer;-webkit-app-region:no-drag;background:var(--paper);border:1px solid var(--line);font-size:14px}
#srch,#side input[type=search],#side input[type=text]{text-align:center}#gsrch:hover{border-color:var(--acc)}#gsrch kbd{font:12px inherit;color:var(--mut);opacity:.8}
header{position:relative}
#bcrumb{color:var(--mut);font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:22vw}
#drvc .ok{display:none!important}#updb{height:32px!important;padding:0 14px!important;font-size:12px!important;font-weight:600!important;-webkit-app-region:no-drag;flex:none}#updb:disabled{opacity:.8;cursor:default}#sall{display:none!important}
html body #wcbar #gear{width:46px!important;height:100%!important;min-height:48px;padding:0!important;border-radius:0!important;background:transparent!important;color:var(--ink);border:0!important;display:flex;align-items:center;justify-content:center}#bcrumb{margin-left:10px}
html body #wcbar #gear:hover{background:rgba(127,127,127,.18)!important}
#gear svg{stroke:currentColor!important;width:16px;height:16px}
`;document.head.append(css);

 /* ---------- header ---------- */
 const IC={l:'<svg viewBox="0 0 16 16"><path d="M9 3L4 8l5 5"/><path d="M13 3L8 8l5 5" opacity=".0"/></svg>',r:'<svg viewBox="0 0 16 16"><path d="M7 3l5 5-5 5"/></svg>',
  det:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/></svg>',add:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',fit:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'};
 const gs=document.createElement('div');gs.id='gsrch';gs.title='Search every board';gs.innerHTML='<span>Search all</span>';gs.onclick=()=>window.searchAll&&searchAll();
 const crumb=document.createElement('span');crumb.id='bcrumb';const logo=hd.querySelector('.logo');if(logo)logo.after(crumb);crumb.after(gs);
 const gear=$('#gear'),drvc=$('#drvc'),sp=hd.querySelector('.sp'),wc=$('#wcbar');
 if(gear){gear.title='Settings';gear.classList.add('wc');if(wc)wc.prepend(gear);if(sp&&drvc)sp.after(drvc)}
 /* the backup pill only exists when something is wrong, and says it plainly */
 if(drvc){const fix=()=>{const p=drvc.querySelector('.pill');if(p&&/^No backup/.test(p.textContent)&&p.textContent!='No backup'){p.textContent='No backup'}};new MutationObserver(fix).observe(drvc,{childList:true,subtree:true,characterData:true});fix()}

 /* ---------- left panel (Library) ---------- */
 const lbar=document.createElement('div');lbar.className='pbar';lbar.innerHTML='<button class="pbtn" id="lbtn" title="Minimize the Library (Ctrl+B)"></button><span class="plab">Library</span>';
 const chips=document.createElement('div');chips.id='chips';
 const FL=[['all','All'],['board','Boards'],['plan','2D Build'],['build','3D Build'],['world','World']];
 FL.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.dataset.k=k;b.onclick=()=>{P.f=k;keep();window.tabs()};chips.append(b)});
 side.insertBefore(lbar,tabsEl);side.insertBefore(chips,tabsEl);

 /* ---------- right panel (Details) ---------- */
 const rside=document.createElement('aside');rside.id='rside';
 rside.innerHTML='<div class="pbar"><button class="pbtn" id="rbtn" title="Minimize the Details panel (Ctrl+Shift+B)"></button><span class="plab">Details</span></div><div id="rbody"></div><div id="rstrip"></div>';
 wrap.append(rside);const rbody=$('#rbody'),rstrip=$('#rstrip');
 const sb=(t,h,f,dot)=>{const b=document.createElement('button');b.title=t;b.innerHTML=h;b.onclick=f;rstrip.append(b);return b};
 const bDet=sb('Open the Details panel',IC.det+'<i class="dot" style="display:none"></i>',()=>setSide('r','open'));
 const bAdd=sb('Add something',IC.add,()=>{try{window.nextPos=null;plusMenu(bAdd)}catch(e){}});
 const bFit=sb('Fit everything on screen',IC.fit,()=>{try{zoomFit()}catch(e){}});

 /* arrows that bring a fully hidden panel back, and the auto-hide hot edges */
 const ledge=document.createElement('button');ledge.id='ledge';ledge.className='edgebtn';ledge.title='Show the Library (Ctrl+B)';ledge.innerHTML=IC.r;ledge.onclick=()=>setSide('l','open');
 const redge=document.createElement('button');redge.id='redge';redge.className='edgebtn';redge.title='Show the Details panel (Ctrl+Shift+B)';redge.innerHTML=IC.l;redge.onclick=()=>setSide('r','open');
 const lhot=Object.assign(document.createElement('div'),{id:'lhot',className:'hot'}),rhot=Object.assign(document.createElement('div'),{id:'rhot',className:'hot'});
 document.body.append(ledge,redge,lhot,rhot);

 function setSide(s,v){P[s]=v;keep();apply()}
 $('#lbtn').onclick=()=>setSide('l',P.l=='open'?'min':'open');
 $('#rbtn').onclick=()=>setSide('r',P.r=='open'?'min':'open');

 function apply(){
  const b=document.body.classList,min=(s,ah)=>!ah&&P[s]=='min';
  ['l-icons','l-edge','r-icons','r-edge','l-ah','r-ah'].forEach(c=>b.remove(c));
  if(P.ahL)b.add('l-ah');else if(min('l'))b.add(P.lvl=='edge'?'l-edge':'l-icons');
  if(P.ahR)b.add('r-ah');else if(min('r'))b.add(P.lvl=='edge'?'r-edge':'r-icons');
  const lo=!P.ahL&&P.l=='open',ro=!P.ahR&&P.r=='open';
  $('#lbtn').innerHTML=lo?IC.l:IC.r;$('#rbtn').innerHTML=ro?IC.r:IC.l;
  $('#lbtn').title=lo?'Minimize the Library (Ctrl+B)':'Open the Library (Ctrl+B)';$('#rbtn').title=ro?'Minimize the Details panel (Ctrl+Shift+B)':'Open the Details panel (Ctrl+Shift+B)';
  document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px');
  chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k==P.f));
  syncStrip();
  setTimeout(()=>{try{window.dispatchEvent(new Event('resize'))}catch(e){}},200)}

 /* auto-hide: slide in when the pointer touches the screen edge, slide out when it leaves */
 const peek=(el,on)=>el.classList.toggle('peek',on);
 const busy=el=>!!document.querySelector('#menu,.mback')||el.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||(window.event&&window.event.buttons&&0);
 function wire(hot,el,key){let t=0;const open=()=>{clearTimeout(t);if(P[key])peek(el,true)},close=()=>{clearTimeout(t);t=setTimeout(()=>{if(busy(el)){close();return}peek(el,false)},350)};
  hot.addEventListener('mouseenter',open);el.addEventListener('mouseenter',()=>{if(P[key])clearTimeout(t)});el.addEventListener('mouseleave',()=>{if(P[key])close()});hot.addEventListener('mouseleave',e=>{if(P[key]&&!el.matches(':hover'))close()});
  return{open,close}}
 const wl=wire(lhot,side,'ahL'),wr=wire(rhot,rside,'ahR');

 /* ---------- library list: thumbnails, kind, filter ---------- */
 const KIND={board:'Board',plan:'2D Build',world:'World',build:'3D Build'};
 function meta(b){const n=(a,w)=>{const c=(a||[]).length;return c+' '+w+(c==1?'':'s')};
  return b.type=='plan'?KIND.plan+' \u00b7 '+n(b.lv||[1],'level'):b.type=='world'?KIND.world+' \u00b7 '+n(b.ents,'entry').replace('entrys','entries').replace('entry','entry'):b.type=='build'?KIND.build+' \u00b7 '+n(b.parts,'part'):KIND.board+' \u00b7 '+n(b.items,'card')}
 const HUE={board:262,plan:28,world:330,build:165};
 function thumb(b,i){if(b.icon&&b.icon.img)return 'background-image:url("'+b.icon.img+'")';if(b.icon&&b.icon.c)return 'background-image:none;background-color:'+b.icon.c;let h=0;for(const c of (b.name||'')+i)h=(h*31+c.charCodeAt(0))%60;const hue=(HUE[b.type]||262)+h-30;
  const im=b.type=='board'&&(b.items||[]).find(x=>x.t=='img'&&x.src&&x.src.length<400000);
  return im?'background-image:url("'+im.src+'")':'background-image:linear-gradient(135deg,hsl('+hue+',50%,38%),hsl('+((hue+40)%360)+',45%,18%))'}
 function decorate(){const bs=[...tabsEl.children];bs.forEach((e,i0)=>{const i=e.dataset.i!==undefined?+e.dataset.i:i0;const b=S.boards[i];if(!b||e.tagName!='BUTTON')return;
   const name=b.name||'Untitled';e.title=name;e.dataset.type=b.type||'board';
   e.innerHTML='<i class="th" style="'+thumb(b,i)+'"></i><span class="tt"><b>'+esc(name)+'</b><small>'+meta(b)+'</small></span>';
   e.hidden=!(P.f=='all'||P.f==(b.type||'board'))});
  chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k==P.f))}
 const _tabs=window.tabs;window.tabs=function(){_tabs.apply(this,arguments);try{decorate()}catch(e){console.error(e)}};
 const _show=window.show;window.show=function(){rbody.innerHTML='';crumb.textContent=B()?(B().name||'Untitled'):'';const r=_show.apply(this,arguments);syncStrip();return r};

 /* ---------- move the floating inspector / entry / timeline / tray panels into the right panel ---------- */
 const IDS=['wside','insp','epanel','tlpanel','trayp'];let had=false;
 function adopt(){let moved=false;IDS.forEach(id=>{const e=main&&main.querySelector('#'+id);if(e&&e.parentNode!==rbody){rbody.append(e);moved=true}});
  const has=rbody.children.length>0;
  if(moved&&!had&&P.r=='min'&&!P.ahR&&rbody.querySelector('#insp,#epanel,#tlpanel,#trayp')){P.r='open';keep();apply()}
  if(moved&&P.ahR&&rbody.querySelector('#insp,#epanel,#tlpanel,#trayp')){peek(rside,true);wr.close()}
  if(!rbody.querySelector('.radd')&&!has){}
  had=has;syncStrip()}
 function syncStrip(){const dot=bDet.querySelector('.dot');if(dot)dot.style.display=rbody.children.length?'block':'none';bFit.style.display=B()&&B().type=='board'?'':'none';bAdd.style.display=B()?'':'none'}
 if(main)new MutationObserver(adopt).observe(main,{childList:true,subtree:true});
 /* panels that remove themselves leave the right panel empty: keep the "add something" shortcut handy */
 /* the Details panel only exists while something is in it */
 const hasStuff=()=>[...rbody.children].some(c=>!c.classList.contains('radd'));
 const updHas=()=>{document.body.classList.toggle('rhas',hasStuff());syncStrip()};
 new MutationObserver(updHas).observe(rbody,{childList:true});updHas();

 /* ---------- shortcuts ---------- */
 addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||String(e.key).toLowerCase()!='b')return;if(typeof typing=='function'&&typing())return;e.preventDefault();e.shiftKey?$('#rbtn').click():$('#lbtn').click()});
 addEventListener('resize',()=>document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px'));

 /* ---------- Settings > Appearance ---------- */
 const _os=window.openSettings;
 window.openSettings=function(tab){_os(tab==='appearance'?'backup':tab);const bar=document.querySelector('.modal .stabs');if(!bar)return;
  const btn=document.createElement('button');btn.textContent='Appearance';btn.dataset.k='appearance';bar.insertBefore(btn,bar.firstChild);
  const render=()=>{const body=document.querySelector('.modal .mbody');if(!body)return;[...bar.children].forEach(b=>b.classList.toggle('on',b===btn));body.innerHTML='';
   const sec=(t,d)=>{const s=document.createElement('div');s.className='sec';s.innerHTML='<b>'+t+'</b>'+(d?'<div style="color:var(--mut);margin-bottom:8px">'+d+'</div>':'');body.append(s);return s};
   const radio=(s,name,val,label,sub,on,fn)=>{const l=document.createElement('label');l.className='row';l.style.cssText='align-items:center;gap:10px;cursor:pointer';l.innerHTML='<input type="radio" name="'+name+'" '+(on?'checked':'')+' style="margin:0;flex:none;width:16px;height:16px"><span><b style="display:inline;margin:0">'+label+'</b><br><span style="color:var(--mut);font-size:12px">'+sub+'</span></span>';l.querySelector('input').onchange=fn;s.append(l)};
   const check=(s,label,sub,on,fn)=>{const l=document.createElement('label');l.className='row';l.style.cssText='align-items:center;gap:10px;cursor:pointer';l.innerHTML='<input type="checkbox" '+(on?'checked':'')+' style="margin:0;flex:none;width:16px;height:16px"><span><b style="display:inline;margin:0">'+label+'</b><br><span style="color:var(--mut);font-size:12px">'+sub+'</span></span>';l.querySelector('input').onchange=e=>fn(e.target.checked);s.append(l)};
   const s1=sec('How the Sidebar is shown'),mode=P.ahL&&P.ahR?'auto':P.lvl=='edge'?'edge':'icons',setMode=m=>{if(m=='auto'){P.ahL=P.ahR=true}else{P.ahL=P.ahR=false;P.lvl=m}keep();apply()};
   radio(s1,'sbm','icons','Show icons','',mode=='icons',()=>setMode('icons'));
   radio(s1,'sbm','edge','Hide completely','',mode=='edge',()=>setMode('edge'));
   radio(s1,'sbm','auto','Auto hide','',mode=='auto',()=>setMode('auto'));
   const s2=sec('Measurements');
   radio(s2,'unit','metric','Metric','Metres and square metres',U.sys()=='metric',()=>{U.set('metric');unitsChanged()});
   radio(s2,'unit','imperial','Imperial','Feet, inches and square feet',U.sys()=='imperial',()=>{U.set('imperial');unitsChanged()});
   renderProfiles(body,render);const rr=document.createElement('div');rr.className='row';body.append(rr);const rs=document.createElement('button');rs.textContent='Reset the panels';rs.onclick=()=>{P=Object.assign(P,{l:'open',r:'open',lvl:'icons',ahL:false,ahR:false,f:'all'});keep();apply();decorate();render()};rr.append(rs)};
  btn.onclick=render;if(tab==='appearance')render()};

 window.unitsChanged=function(){try{const b=B();if(b&&b.type=='build'&&window.buildTab&&buildTab.refresh){buildTab.refresh()}else{try{showPlan&&0}catch(e){}}}catch(e){}try{if(typeof show=='function')show()}catch(e){}try{if(typeof draw=='function')draw()}catch(e){}};
 /* ---------- update notice: v1.14.9 put the "Update available" button inside a hidden container; show it in the top bar ---------- */
 const leg=$('#legacy');
 const liftUpd=()=>{const b=document.getElementById('updb');if(!b)return;if(b.parentNode!==hd){const bc=document.getElementById('bcrumb');if(bc)bc.after(b);else(drvc||gear).before(b)}
  if(b.dataset.inst)return;b.dataset.inst='1';
  /* one click: download, swap the exe, restart */
  b.addEventListener('click',async e=>{if(!(window.api&&api.installUpdate))return;e.stopImmediatePropagation();e.preventDefault();if(b.disabled)return;
   try{if(window.save)save()}catch(x){}
   const label=b.textContent;b.disabled=true;b.textContent='Downloading 0%';if(api.onUpd&&!window.__updWired){window.__updWired=1;api.onUpd(p=>{const u=document.getElementById('updb');if(u&&u.disabled)u.textContent='Downloading '+p+'%'})}
   const r=await api.installUpdate();
   if(r&&r.ok){b.textContent='Restarting...';return}
   b.disabled=false;b.textContent=label;if(window.toastMsg)toastMsg((r&&r.reason)||'Update failed',1);
   try{const x=await api.checkUpdate();if(x&&x.url)api.openUrl(x.url)}catch(z){}},true)};
 if(leg)new MutationObserver(liftUpd).observe(leg,{childList:true,subtree:true});
 new MutationObserver(liftUpd).observe(hd,{childList:true});liftUpd();

 /* ---------- Settings > Updates (and a home for the old More menu items) ---------- */
 const _os2=window.openSettings;
 window.openSettings=function(tab){_os2(tab==='updates'?'backup':tab);const bar=document.querySelector('.modal .stabs');if(!bar)return;
  const btn=document.createElement('button');btn.textContent='Updates';btn.dataset.k='updates';const ver=bar.querySelector('[data-k=ver]');ver?ver.before(btn):bar.append(btn);
  const render=async()=>{const body=document.querySelector('.modal .mbody');if(!body)return;[...bar.children].forEach(b=>b.classList.toggle('on',b===btn));body.innerHTML='';
   const sec=t=>{const s=document.createElement('div');s.className='sec';s.innerHTML='<b>'+t+'</b>';body.append(s);return s};
   const s=sec('Updates');
   const vl=cur=>{const v=sec('All versions');v.insertAdjacentHTML('beforeend','<div style="color:var(--mut);margin-bottom:4px">Everything that changed, newest first.</div>'+(window.LUCID_LOG||[]).map(([n,t])=>'<div style="margin:10px 0"><b style="margin:0">v'+esc(n)+(cur&&String(cur)==n?' <span style="font-weight:600;color:var(--acc)">(installed)</span>':'')+'</b><ul style="margin:4px 0 0;padding-left:20px">'+t.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>').join(''))};
   if(!(window.api&&api.checkUpdate)){s.insertAdjacentHTML('beforeend','<div>Update checks only work in the desktop app (the exe).</div>');vl();return}
   const r0=await api.checkUpdate();
   s.insertAdjacentHTML('beforeend','<div style="color:var(--mut);margin-bottom:8px">You are running v'+esc(r0.cur||'?')+'</div>');
   const r=document.createElement('div');r.className='row';s.append(r);const inp=document.createElement('input');inp.placeholder='yourname/lucid-studio';inp.value=r0.repo||'';inp.style.cssText='flex:1;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink)';r.append(inp);
   const out=document.createElement('div');out.style.cssText='margin:8px 0;min-height:20px';s.append(out);
   const chk=async(ask)=>{out.style.color='';out.textContent='Checking...';const v=inp.value.trim();if(v!==(r0.repo||'')){if(!await api.setRepo(v)){out.style.color='var(--danger)';out.textContent='That does not look like owner/name.';return}r0.repo=v}
    const x=await api.checkUpdate();if(x.error){out.style.color='var(--danger)';out.textContent=x.error;return}if(!x.repo){out.textContent='Type your repository first.';return}
    if(!x.tag){out.textContent='No release found yet. Upload to GitHub and wait for the build to finish.';return}
    out.textContent=(x.tag==x.cur?'You have the newest version (v'+x.cur+').':'Newest release: v'+x.tag+' (you have v'+x.cur+').');try{window.checkUpdates&&await checkUpdates(false)}catch(e){}
    /* a newer version: ask right here whether to download it */
    const nv=t=>String(t||'').replace(/^v/i,'').split('.').map(n=>parseInt(n)||0),A=nv(x.tag),Bv=nv(x.cur);let newer=false;for(let i=0;i<3;i++){if((A[i]||0)!=(Bv[i]||0)){newer=(A[i]||0)>(Bv[i]||0);break}}
    if(newer&&ask===true&&await askYes('Version '+String(x.tag).replace(/^v/i,'')+' is available (you have '+String(x.cur).replace(/^v/i,'')+'). Download and install it now? The app will restart when it is done.')){const ub=document.getElementById('updb');if(ub)ub.click();else if(x.url&&api.openUrl)api.openUrl(x.url)}};
   const bs=document.createElement('button');bs.textContent='Save and check now';bs.className='on';bs.onclick=()=>chk(true);r.append(bs);
   if(r0.repo)chk();vl(r0.cur)};
  btn.onclick=render;if(tab==='updates')render()};

 apply();try{decorate()}catch(e){}
 crumb.textContent=B()?(B().name||'Untitled'):'';
})();
