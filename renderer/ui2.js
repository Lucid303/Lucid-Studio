/* Lucid Studio v1.12 UI layer (loaded last: wraps or replaces functions from the earlier files) */
(function(){
const $q=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- color helpers ---------- */
window.hex2rgb=h=>{h=String(h||'#000').replace('#','');if(h.length==3)h=[...h].map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16)||0;return[n>>16&255,n>>8&255,n&255]};
window.rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(+v||0),0,255).toString(16).padStart(2,'0')).join('');
const rgb2hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!=mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]};
const hsl=(h,s,l)=>{s=clamp(s,0,1);l=clamp(l,0,1);const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return rgb2hex(f(0)*255,f(8)*255,f(4)*255)};
const invert=hx=>{const[r,g,b]=hex2rgb(hx);return rgb2hex(255-r,255-g,255-b)};
/* ---------- color profiles ---------- */
const PRESETS=[{n:'Light',main:'#f4f2ee',comp:'#e67e22',acc:'#1f8fe0'},{n:'Dark',main:'#1d232b',comp:'#e67e22',acc:'#3fa9f5'},{n:'Forest',main:'#1f3327',comp:'#d9a441',acc:'#2e8b57'},{n:'Rose',main:'#f7e6ec',comp:'#5fb3a1',acc:'#d9467b'},{n:'Sand',main:'#efe6d6',comp:'#3d6b8c',acc:'#c0602a'},{n:'Ocean',main:'#10283a',comp:'#f0a35e',acc:'#3fa9f5'}];
window.profiles=()=>{if(!S.profiles||!S.profiles.length)S.profiles=JSON.parse(JSON.stringify(PRESETS));return S.profiles};
window.curProfile=()=>{const L=profiles();return L.find(p=>p.n==S.profile)||L[0]};
const lumOf=hx=>{const[r,g,b]=hex2rgb(hx);return .299*r+.587*g+.114*b};
window.isLightProfile=p=>lumOf(p.main)>140;
window.applyTheme=()=>{const p=curProfile(),light=isLightProfile(p),[h,s0,l]=rgb2hsl(...hex2rgb(p.main)),s=Math.min(s0,.8),st=document.documentElement.style;document.documentElement.dataset.theme=light?'light':'dark';
 const V=light?{'--paper':p.main,'--side':hsl(h,s,l-.05),'--head':hsl(h,s,Math.min(.99,l+.03)),'--card':hsl(h,s*.5,Math.min(.995,l+.045)),'--line':hsl(h,s,l-.15),'--ink':hsl(h,s*.5,.14),'--mut':hsl(h,s*.2,.42),'--tool':hsl(h,s,Math.min(.99,l+.025)),'--dot':hsl(h,s,l-.2)}
  :{'--paper':p.main,'--side':hsl(h,s,Math.max(0,l-.03)),'--head':hsl(h,s,Math.max(0,l-.02)),'--card':hsl(h,s,l+.06),'--line':hsl(h,s,l+.14),'--ink':hsl(h,s*.2,.93),'--mut':hsl(h,s*.15,.66),'--tool':hsl(h,s,l+.02),'--dot':hsl(h,s,l+.1)};
 Object.entries(V).forEach(([k,v])=>st.setProperty(k,v));st.setProperty('--acc',p.acc);st.setProperty('--comp',p.comp);st.setProperty('--bgimg',p.img?'url('+p.img+')':'none')};
function cycleProfile(){const L=profiles(),i=L.findIndex(p=>p.n==curProfile().n);S.profile=L[(i+1)%L.length].n;save();applyTheme();renderCircles();try{if(B().type=='plan')draw()}catch(e){}}
/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
html[data-theme] body{background:var(--paper);color:var(--ink)}
html[data-theme] header{background:var(--head);color:var(--ink);border-bottom:1px solid var(--line);height:56px;padding:0 14px;gap:12px;flex-wrap:nowrap;flex:none}
html[data-theme] #tools{background:var(--tool);border-bottom:1px solid var(--line)}
html[data-theme] #side{background:var(--side);border-right:1px solid var(--line)}
html[data-theme] #tabs button{background:transparent;color:var(--ink);border:0}html[data-theme] #tabs button:hover{background:var(--line)}html[data-theme] #tabs button.on{background:var(--card);box-shadow:0 1px 2px rgba(0,0,0,.2)}
html[data-theme] button,html[data-theme] select{background:var(--card);color:var(--ink);border:1px solid var(--line)}html[data-theme] button:hover{border-color:var(--acc)}
html[data-theme] button.on,html[data-theme] #tools button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
html[data-theme] #view{background:var(--bgimg) center/cover no-repeat,var(--paper)}
html[data-theme] #wsvg{background:var(--bgimg) center/cover no-repeat,radial-gradient(var(--dot) 1px,transparent 1px) 0 0/24px 24px,var(--paper)}
html[data-theme] .it{background:var(--card);border-color:var(--line);color:var(--ink)}html[data-theme] .it.col,html[data-theme] .it.lane{background:var(--side)}html[data-theme] .it.pc{color:#17202b}
html[data-theme] .it.head,html[data-theme] .it.bl,html[data-theme] .it.shape{background:transparent}
html[data-theme] .grip{background:rgba(127,127,127,.2)}html[data-theme] .it textarea,html[data-theme] .it input{background:transparent;color:inherit}
html[data-theme] #menu,html[data-theme] .msub{background:var(--card);border-color:var(--line);color:var(--ink)}html[data-theme] #menu button,html[data-theme] .msub button{background:transparent;border:0;color:var(--ink)}html[data-theme] #menu button:hover,html[data-theme] .msub button:hover{background:var(--line)}
html[data-theme] #epanel,html[data-theme] #tlpanel,html[data-theme] #insp,html[data-theme] #wside,html[data-theme] #trayp{background:var(--card);border-color:var(--line);color:var(--ink)}
html[data-theme] #epanel input,html[data-theme] #epanel textarea,html[data-theme] #epanel select,html[data-theme] #wside input,html[data-theme] #wside textarea,html[data-theme] #insp input,html[data-theme] .modal input,html[data-theme] .modal select,html[data-theme] .modal textarea{background:var(--paper);color:var(--ink);border:1px solid var(--line)}
html[data-theme] #srch{background:var(--paper);color:var(--ink);border:1px solid var(--line)}
#stage{width:8000px!important;height:6000px!important}#lines,#guides{width:8000px!important;height:6000px!important}
#view{scrollbar-width:none;overscroll-behavior:contain}#view::-webkit-scrollbar{display:none}
.it{resize:none!important}.rh{position:absolute;z-index:7}
.rh[data-h=n],.rh[data-h=s]{left:10px;right:10px;height:6px;cursor:ns-resize}.rh[data-h=n]{top:0}.rh[data-h=s]{bottom:0}
.rh[data-h=e],.rh[data-h=w]{top:10px;bottom:10px;width:6px;cursor:ew-resize}.rh[data-h=e]{right:0}.rh[data-h=w]{left:0}
.rh[data-h=ne],.rh[data-h=nw],.rh[data-h=se],.rh[data-h=sw]{width:12px;height:12px}.rh[data-h=ne]{top:0;right:0;cursor:nesw-resize}.rh[data-h=nw]{top:0;left:0;cursor:nwse-resize}.rh[data-h=se]{bottom:0;right:0;cursor:nwse-resize}.rh[data-h=sw]{bottom:0;left:0;cursor:nesw-resize}
.cap{flex:none;border:0;border-top:1px solid var(--line);padding:5px 8px;font-size:12px;background:transparent;width:100%;color:var(--mut)}
.circ{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}#themec{background:#6ec3f2}#gear{background:#f08a24}.circ svg{width:18px;height:18px}
.logo{font-size:17px;font-weight:700;margin:0}#drvc .pill{background:#8a3a1c;color:#fff;border-radius:99px;padding:5px 13px;font-size:12px;cursor:pointer;display:inline-block}#drvc .ok{width:30px;height:30px;border-radius:50%;background:#2e9e5b;display:flex;align-items:center;justify-content:center;cursor:pointer}#drvc .ok svg{width:16px;height:16px}
header{-webkit-app-region:drag;user-select:none}.circ,#drvc,#wcbar,header button,header input{-webkit-app-region:no-drag}#wcbar{display:flex;height:56px;margin-right:-14px}.wc{width:46px;height:56px;border:0!important;border-radius:0;background:transparent!important;display:flex;align-items:center;justify-content:center;padding:0}.wc svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:1.2}.wc:hover{background:rgba(127,127,127,.25)!important}.wc.cl:hover{background:#e81123!important;color:#fff}
.it .grip{display:none!important}.it.hasgrip .grip{display:flex!important;height:14px;background:rgba(127,127,127,.18)}.badge{position:absolute;top:3px;right:8px;font-size:10px;color:var(--mut);pointer-events:none;z-index:4}
.ibtn{padding:5px 8px!important;display:flex;align-items:center}.ibtn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
body.menuopen header{-webkit-app-region:no-drag}#gear{background:var(--comp)!important}#trashb{width:38px;height:38px;border-radius:50%;padding:0!important;justify-content:center}#themec{background:none!important;border-radius:8px}#themec img{width:30px;height:30px;border-radius:8px;display:block}
#stage{background:radial-gradient(var(--dot) 1px,transparent 1px) -10px -10px/20px 20px}.it{min-width:20px!important;min-height:20px!important}
#toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#17202b;color:#fff;padding:8px 16px;border-radius:99px;font-size:13px;z-index:9999999;opacity:0;pointer-events:none;transition:opacity .2s}#toast.on{opacity:.95}#toast.bad{background:#8a3a1c}
#tools.tb{display:flex;align-items:center;gap:8px;padding:8px 12px;min-height:46px;flex-wrap:nowrap}.tbl,.tbr{display:flex;gap:6px;align-items:center;flex:none}.tbc{flex:1;display:flex;justify-content:center;min-width:0}#srch{width:260px;max-width:100%}
#side{display:flex;flex-direction:column}#sidebot{display:flex;justify-content:space-between;align-items:center;padding-top:6px;flex:none}
#newtab{width:38px;height:38px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;flex:none;font-size:0}#newtab svg{width:16px;height:16px;display:block}
.mback{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99998;display:flex;align-items:center;justify-content:center}.modal{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.4);max-height:88vh;display:flex;flex-direction:column;min-width:360px;max-width:92vw}
.modal h3{margin:0;padding:14px 18px;border-bottom:1px solid var(--line);font-size:16px;display:flex;justify-content:space-between;align-items:center}.mbody{padding:14px 18px;overflow:auto}.mfoot{padding:12px 18px;border-top:1px solid var(--line);display:flex;gap:8px;justify-content:flex-end}
.stabs{display:flex;gap:4px;padding:8px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}.sec{margin:0 0 16px}.sec b{display:block;margin-bottom:6px}.row{display:flex;align-items:center;gap:8px;margin:6px 0}.prof{border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0}
.swatch{display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid rgba(127,127,127,.5);vertical-align:-2px;margin-right:8px}
#menu button .swatch{margin-right:8px}.msub{position:fixed;min-width:170px;border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);padding:4px;max-height:80vh;overflow:auto;z-index:1000000}.msub button{display:block;width:100%;text-align:left;padding:7px 12px;border-radius:5px}
`;document.head.append(css);
/* ---------- toast + header ---------- */
const toast=document.body.appendChild(Object.assign(document.createElement('div'),{id:'toast'}));let tt=0;
window.toastMsg=(m,bad)=>{toast.textContent=m;toast.className='on'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>toast.className='',2600)};
const SUN='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#fff"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
 MOON='<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="#c9cdd3" stroke="#8d949e" stroke-width="1"/></svg>',
 GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
 PLUS='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 2v12M2 8h12"/></svg>';
let driveOK=false,driveMsg='No backup drive set';
const hd=$q('header'),legacy=document.createElement('div');legacy.id='legacy';legacy.style.display='none';[...hd.children].forEach(c=>legacy.append(c));
const themec=document.createElement('div'),gear=document.createElement('div'),drvc=document.createElement('div'),srch=$q('#srch');
themec.id='themec';themec.className='circ';themec.style.width='auto';themec.title='Click to go to the next color profile (right-click for the list)';gear.id='gear';gear.className='circ';gear.innerHTML=GEAR;gear.title='Settings';drvc.id='drvc';
const title=Object.assign(document.createElement('b'),{className:'logo',textContent:'Lucid Studio'}),sp=Object.assign(document.createElement('span'),{className:'sp'});
const wc=document.createElement('div');wc.id='wcbar';wc.innerHTML='<button class="wc" data-c="min" title="Minimize"><svg viewBox="0 0 12 12"><path d="M2 6h8"/></svg></button><button class="wc" data-c="max" title="Maximize"><svg viewBox="0 0 12 12"><rect x="2.5" y="2.5" width="7" height="7"/></svg></button><button class="wc cl" data-c="close" title="Close"><svg viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg></button>';wc.querySelectorAll('button').forEach(b=>b.onclick=()=>window.api&&api.win&&api.win(b.dataset.c));
hd.append(themec,title,gear,drvc,sp,wc,legacy);
window.renderCircles=()=>{if(!themec.firstChild)themec.innerHTML='<img src="logo.png" alt="">';themec.title='Profile: '+curProfile().n+' (click for the next one, right-click for the list)'};
function renderDrive(){drvc.innerHTML=driveOK?`<div class="ok" title="${driveMsg}">${CHECK}</div>`:`<span class="pill" title="Click to choose a backup drive">${driveMsg}</span>`;drvc.firstChild.onclick=()=>$q('#drv').click()}
const stEl=$q('#stat');
new MutationObserver(()=>{const t=stEl.textContent,bad=stEl.className=='bad';if(/^(Backed up|Backup folder|Drive connected)/.test(t)){driveOK=true;driveMsg=t;renderDrive()}else if(/No backup drive|not reachable|Reconnect|Chrome or Edge/.test(t)){driveOK=false;driveMsg=/No backup/.test(t)?'No backup drive set':t;renderDrive()}else if(t)toastMsg(t,bad)}).observe(stEl,{childList:true,characterData:true,subtree:true});
renderDrive();
new MutationObserver(()=>document.body.classList.toggle('menuopen',!!(document.querySelector('#menu')||document.querySelector('.mback')))).observe(document.body,{childList:true});
themec.onclick=cycleProfile;gear.onclick=()=>openSettings();
themec.oncontextmenu=e=>{e.preventDefault();profileMenu(e)};
function profileMenu(e){closeMenu();const m=document.createElement('div');m.id='menu';m.style.cssText='position:fixed;z-index:99999;padding:6px;min-width:190px;left:'+e.clientX+'px;top:'+e.clientY+'px';
 profiles().forEach(p=>{const b=document.createElement('button');b.textContent=p.n+(p.n==curProfile().n?'  \u2713':'');b.style.cssText='display:block;width:100%;text-align:left;padding:8px 12px;margin:3px 0;border:0;border-radius:6px;cursor:pointer;background:'+p.main+';color:'+invert(p.main);b.onclick=()=>{S.profile=p.n;save();applyTheme();closeMenu()};m.append(b)});document.body.append(m)}
/* ---------- modal helper ---------- */
window.modal=(title,wide)=>{const back=document.body.appendChild(Object.assign(document.createElement('div'),{className:'mback'})),box=ek('div',{className:'modal'},back);if(wide)box.style.width=wide;
 const h=ek('h3',{textContent:title},box),x=ek('button',{textContent:'Close',onclick:()=>back.remove()},h);const body=ek('div',{className:'mbody'},box),foot=ek('div',{className:'mfoot'},box);back.onpointerdown=e=>{if(e.target==back)back.remove()};return{back,box,body,foot,close:()=>back.remove()}};
window.colorDialog=(init,cb)=>{const M=modal('Choose a color','380px'),[r0,g0,b0]=hex2rgb(init||'#cfe6f7');let cur=rgb2hex(r0,g0,b0);
 const sw=ek('div',{},M.body);sw.style.cssText='height:52px;border-radius:8px;border:1px solid var(--line);margin-bottom:10px;background:'+cur;
 const pick=ek('input',{type:'color',value:cur},ek('div',{className:'row'},M.body)),row=ek('div',{className:'row'},M.body),hx=ek('input',{value:cur,placeholder:'#rrggbb'},row);hx.style.width='110px';
 const num=c=>{const e=ek('input',{type:'number',min:0,max:255,value:c,title:'0-255'},row);e.style.width='64px';return e},R=num(r0),G=num(g0),B2=num(b0);row.insertBefore(document.createTextNode('Hex '),hx);
 const upd=v=>{cur=v;sw.style.background=v;pick.value=v;hx.value=v;const[r,g,b]=hex2rgb(v);R.value=r;G.value=g;B2.value=b};
 pick.oninput=()=>upd(pick.value);hx.oninput=()=>{if(/^#?[0-9a-f]{6}$/i.test(hx.value.trim()))upd('#'+hx.value.trim().replace('#',''))};[R,G,B2].forEach(e=>e.oninput=()=>upd(rgb2hex(R.value,G.value,B2.value)));
 ek('button',{textContent:'Cancel',onclick:M.close},M.foot);ek('button',{textContent:'Use this color',className:'on',onclick:()=>{M.close();cb(cur)}},M.foot)};
/* ---------- settings ---------- */
const LOG=[['1.14.0',['Entry types: add, rename, recolor, reorder and delete types and their text boxes (Settings > Entry types & tags). Tag presets have colors.','Unsorted tray: right-click a card > Send to Unsorted; put it back from the Unsorted button.','Layers (4): hide or show groups of cards; send cards to a layer from the right-click menu.','Cards can be rotated 90°, and shape text can be bold, italic or sized.','Templates: flowchart, kanban board, mind map, storyboard. New swim lane (column) card.','Image editor (Paint-style): brush, eraser, line, rectangle, ellipse, fill, text, undo, rotate, flip. Opens from image cards and blueprint images.','Audio and video cards: trim start and end, and export trimmed audio as WAV.','Export and import: SVG image, and draw.io (.drawio) files.','Lines can attach to a chosen side of a card (Start from / End at), and have color, thickness and arrow options.','Floor plans: custom box furniture with a lift height; 3D view shows the lift.']],['1.13.0',['Floor plans: click, Shift-click or drag a box to select walls, furniture and labels together; move, delete or rotate the group','Floor plans: each floor has its own transparency slider (2D and 3D)','Floor plans: the Select tool can pick walls','Board lines: click a line to show a handle in its middle; drag it to curve the line (Milanote style)','Space Planner import puts the ground floor first and the upper floors above it, whatever the file names','Secret notes and Hide secrets removed from World entries','Fixed PNG and PDF export of a board (it was missing its save handler)']],['1.12.3',['Scrolling over a text box, table or panel that can scroll scrolls it instead of zooming the board','Right-click works anywhere on a card again (image, note, sketch and every other kind)','Entry cards are smaller by default and everything inside them scales with the card size','Entry types are editable chips like tags (right-click one to delete it)','Type @name (or @"two words") in any entry text box to link another entry','New simple grey-scale logo']],['1.12.2',['Versions tab lists every update with its changes','Clicking anywhere (even the top bar) closes the profile list and settings','Gear button uses the profile color; trash button matches the + button','The logo is now the profile switcher, with a lucid-dreaming night-sky design; gear and backup check swapped','Dots in the board background are attached to the board (they no longer slide when you scroll) and line up with Shift-snapping','Cards can be as small as one grid square (20 px)','Shrinking a card past its minimum from the left or top no longer drags it along','Ctrl+F (or Enter) in the search box jumps the camera to the next match','Every card type can be recolored from the right-click menu','Shared tag library for entries; right-click a tag to delete it','Fixed cards sticking out of a column']],
['1.12.1',['Borderless window with minimize, maximize and close buttons','Color profiles are the modes (Light and Dark are profiles); click the top-left circle to cycle','Backup indicator pill / green check, settings gear','Undo, redo and trash icons','Cards have no top bar (only tables, to-dos, documents, sketches, audio, video, maps, links, color cards)','App logo for the taskbar','Google Doc sync keeps formatting, tables and images']],
['1.12.0',['Layout rework, color profiles, settings window','Mouse-wheel zoom, no scroll bars, right-click empty space menu','Drag cards by the body, resize from any side or corner (Shift snaps, Ctrl aligns)','Captions, crop images, hex/RGB colors']],
['1.11.1',['Free dragging; Shift snaps to a grid; Ctrl aligns to other things; lines follow cards while dragging']],
['1.11.0',['Shapes, elbow and curved connectors, zoom, align and distribute, groups, PNG and PDF export']],
['1.10.1',['3D view drawn with a depth buffer','Fixed a crash while dragging blueprint images']],
['1.10.0',['World building inside boards (entries, typed connections, timeline)','Columns hold cards','Keyboard shortcuts, Delete and Backspace','Furniture dropdown and select/rotate/resize tool']],
['1.9.0',['Blueprint image overlay with opacity, move and scale','Space Planner DXF import']],
['1.8.0',['Trash, breadcrumbs, rich text documents, map cards, export as web page']],
['1.7.0',['To-do, table, sketch, sub-board cards; lines; undo and redo; search; draggable tabs']],
['1.6.x',['Sidebar tabs, + menu, floors, roofs, DXF import, dark mode']],
['1.5.0',['Selection box, right-drag pan, Pinterest import fix']],
['1.3 - 1.4',['Google sync, GitHub build, furniture']],
['1.0 - 1.2',['Boards, floor plans, backup drive, desktop app']]];
const HELP=['Right-click empty space on a board to add anything. Right-click a card, a line or a tab for more options.','Mouse wheel zooms. Right-drag (or middle-drag) pans. Drag on empty space to select several cards.','Drag any card by its body. Click text first to type in it; once you are typing, dragging selects text.','Hold Shift while dragging or resizing to snap to a grid. Hold Ctrl to line up with other cards.','Corner handles resize in proportion. Side handles stretch.','Ctrl+C, X, V, D copy, cut, paste, duplicate. Ctrl+G groups. Ctrl+Z undo. Ctrl+F searches. Delete removes.','Backup: click the backup pill next to the title (or open the gear), then choose a folder on your flash drive.','Google: Settings > Accounts > Connect Google (needs the one-time Google Cloud setup in the README).'];
window.openSettings=tab=>{const M=modal('Settings','720px'),tabs=ek('div',{className:'stabs'},M.box);M.box.insertBefore(tabs,M.body);const P={};
 const secs=[['Backup','backup'],['Accounts','acc'],['Color profiles','prof'],['Versions','ver'],['Instructions','help']];
 const show=k=>{M.body.innerHTML='';[...tabs.children].forEach(b=>b.classList.toggle('on',b.dataset.k==k));P[k]()};
 secs.forEach(([n,k])=>ek('button',{textContent:n,onclick:()=>show(k)},tabs).dataset.k=k);
 P.backup=()=>{const s=ek('div',{className:'sec'},M.body);s.innerHTML='<b>Backup drive</b><div>'+(driveOK?'Connected: '+driveMsg:'No backup drive set yet.')+'</div>';
  ek('button',{textContent:driveOK?'Choose a different folder':'Choose drive folder',onclick:()=>{M.close();$q('#drv').click()}},ek('div',{className:'row'},s));
  const r=ek('div',{className:'row'},s);[['Restore from drive','#rest'],['Export all data','#exp'],['Import data','#imp']].forEach(([n,sel])=>ek('button',{textContent:n,onclick:()=>{M.close();$q(sel).click()}},r))};
 P.acc=()=>{const g=!!localStorage.getItem('lucid-google'),s=ek('div',{className:'sec'},M.body);s.innerHTML='<b>Google</b><div>'+(g?'Connected':'Not connected')+'. Used for Google Doc sync and for importing private Google files.</div>';
  const r=ek('div',{className:'row'},s);ek('button',{textContent:g?'Reconnect':'Connect Google',onclick:()=>{M.close();gConnect()}},r);if(g)ek('button',{textContent:'Disconnect',onclick:async()=>{if(window.api&&api.gDisconnect)await api.gDisconnect();localStorage.removeItem('lucid-google');M.close();toastMsg('Google disconnected')}},r);
  const p=ek('div',{className:'sec'},M.body);p.innerHTML='<b>Pinterest</b><div>You log in inside the import window each time you import a board; Lucid Studio never stores your Pinterest password.</div>'};
 P.prof=()=>{const L=profiles(),top=ek('div',{className:'sec'},M.body);top.innerHTML='<b>Color profiles</b><div>Light and dark are just profiles, and you can add as many as you like. A profile has a main color (the background everything is built from), a complementary color and an accent color. Click the circle at the top left to cycle through the profiles, or right-click it for the list.</div>';
  L.forEach((p,i)=>{const b=ek('div',{className:'prof'},M.body),r1=ek('div',{className:'row'},b),nm=ek('input',{value:p.n},r1);nm.style.width='150px';nm.oninput=()=>{if(S.profile==p.n)S.profile=nm.value;p.n=nm.value;save()};
   ek('button',{textContent:S.profile==p.n||(!S.profile&&i==0)?'In use':'Use',onclick:()=>{S.profile=p.n;save();applyTheme();show('prof')}},r1);if(L.length>1)ek('button',{textContent:'Delete',onclick:()=>{L.splice(i,1);if(S.profile==p.n)S.profile=L[0].n;save();applyTheme();show('prof')}},r1);
   const r2=ek('div',{className:'row'},b);[['main','Main color'],['comp','Complementary'],['acc','Accent']].forEach(([k,l])=>{const c=ek('button',{onclick:()=>colorDialog(p[k=='acc'?'acc':k],v=>{p[k]=v;save();applyTheme();show('prof')})},r2);c.innerHTML='<span class="swatch" style="background:'+p[k]+'"></span>'+l+' '+p[k]});
   const r3=ek('div',{className:'row'},b);ek('button',{textContent:p.img?'Change background image':'Add background image',onclick:()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);p.img=c.toDataURL('image/jpeg',.8);save();applyTheme();show('prof')};im.src=rd.result};rd.readAsDataURL(f.files[0])};f.click()}},r3);
   if(p.img)ek('button',{textContent:'Remove image',onclick:()=>{delete p.img;save();applyTheme();show('prof')}},r3)});
  ek('button',{textContent:'Add a profile',onclick:()=>{L.push({n:'Profile '+(L.length+1),main:'#34495e',comp:'#e67e22',acc:'#3498db'});save();show('prof')}},M.body)};
 P.ver=()=>{const s=ek('div',{className:'sec'},M.body);s.innerHTML='<b>What changed in each version</b>'+LOG.map(([v,t])=>`<div style="margin:10px 0"><b style="margin:0">v${v}</b><ul style="margin:4px 0 0;padding-left:20px">${t.map(x=>'<li>'+x+'</li>').join('')}</ul></div>`).join('')};
 P.help=()=>{const s=ek('div',{className:'sec'},M.body);s.innerHTML='<b>How to do things</b>'+HELP.map(t=>`<div class="row">\u2022 ${t}</div>`).join('')};
 show(tab||'backup')};
const _gc=window.gConnect;window.gConnect=async function(){await _gc();if(/Google connected/.test(stEl.textContent))localStorage.setItem('lucid-google','1')};
/* ---------- menus with fly-out sub menus ---------- */
window.closeMenu=()=>{document.querySelectorAll('#menu').forEach(m=>m.remove())};
window.showMenu=function(x,y,items,up){closeMenu();const m=document.createElement('div');m.id='menu';let sub=null;
 const closeSub=()=>{if(sub){sub.remove();sub=null}};
 items.forEach(i=>{if(!i)return;if(i.sep){m.append(document.createElement('hr'));return}if(i.h){const b=document.createElement('b');b.textContent=i.h;m.append(b);return}
  const b=document.createElement('button');if(i.sw){const s=document.createElement('span');s.className='swatch';s.style.background=i.sw;b.append(s)}b.append(document.createTextNode(i.t+(i.sub?'   \u25B8':'')));
  if(i.sub){const open=()=>{closeSub();sub=document.createElement('div');sub.className='msub';i.sub.forEach(j=>{if(!j)return;if(j.sep){sub.append(document.createElement('hr'));return}if(j.h){const hh=document.createElement('b');hh.textContent=j.h;sub.append(hh);return}const c=document.createElement('button');if(j.sw){const s=document.createElement('span');s.className='swatch';s.style.background=j.sw;c.append(s)}c.append(document.createTextNode(j.t));c.onclick=()=>{closeMenu();j.f()};sub.append(c)});
    m.append(sub);const r=b.getBoundingClientRect();sub.style.left=Math.min(r.right-2,innerWidth-sub.offsetWidth-4)+'px';sub.style.top=Math.max(4,Math.min(r.top-4,innerHeight-sub.offsetHeight-4))+'px'};b.onmouseenter=open;b.onclick=open}
  else{b.onmouseenter=closeSub;b.onclick=()=>{closeMenu();i.f()}}m.append(b)});
 document.body.append(m);m.style.left=Math.max(4,Math.min(x,innerWidth-m.offsetWidth-4))+'px';m.style.top=Math.max(4,Math.min(up?y-m.offsetHeight:y,innerHeight-m.offsetHeight-4))+'px'};
})();
/* ---------- part 2: zoom, toolbar, menus, card dragging and resizing, captions, crop ---------- */
(function(){
const $q=s=>document.querySelector(s),PLUS='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 2v12M2 8h12"/></svg>';
window.nextPos=null;window.plusHooks={add:[],files:[],imp:[],exp:[],tools:[]};window.ctxExtras=[];
const CAPOK=['img','draw','file','audio','video','map','color','table','link'];
/* zoom */
window.setZoom=function(z,cx,cy){const v=$q('#view');if(!v)return;z=Math.max(.05,Math.min(3,z));const k=z/bz,r=v.getBoundingClientRect(),mx=cx==null?r.width/2:cx-r.left,my=cy==null?r.height/2:cy-r.top;bz=z;applyZoom();v.scrollLeft=(v.scrollLeft+mx)*k-mx;v.scrollTop=(v.scrollTop+my)*k-my;const zl=$q('#zl');if(zl)zl.textContent=Math.round(bz*100)+'%'};
window.zoomFit=function(){const L=B().items;if(!L.length)return;const v=$q('#view'),x0=Math.min(...L.map(i=>i.x)),y0=Math.min(...L.map(i=>i.y)),x1=Math.max(...L.map(i=>i.x+i.w)),y1=Math.max(...L.map(i=>i.y+i.h)),z=Math.min(1.5,Math.max(.05,Math.min(v.clientWidth/(x1-x0+80),v.clientHeight/(y1-y0+80))));bz=z;applyZoom();v.scrollLeft=(x0-40)*z;v.scrollTop=(y0-40)*z;const zl=$q('#zl');if(zl)zl.textContent=Math.round(z*100)+'%'};
const _bm=window.boardMouse;
window.boardMouse=function(v,st){
 v.addEventListener('wheel',e=>{if(B().type!='board')return;for(let n=e.target;n&&n!==v&&n.nodeType==1;n=n.parentNode){const cs=getComputedStyle(n);if((/(auto|scroll)/.test(cs.overflowY)||n.tagName=='TEXTAREA')&&n.scrollHeight>n.clientHeight+1){const top=n.scrollTop<=0,bot=n.scrollTop+n.clientHeight>=n.scrollHeight-1;if((e.deltaY<0&&!top)||(e.deltaY>0&&!bot))return}}e.preventDefault();e.stopImmediatePropagation();setZoom(bz*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
 v.addEventListener('contextmenu',e=>{if((e.target!=v&&e.target!=st)||panned)return;e.preventDefault();nextPos=at(e);plusMenu({x:e.clientX,y:e.clientY},{x:e.clientX,y:e.clientY})});
 v.addEventListener('pointerdown',e=>{if(e.button!=1)return;e.preventDefault();const sx=e.clientX,sy=e.clientY,l=v.scrollLeft,t=v.scrollTop;v.setPointerCapture(e.pointerId);v.onpointermove=ev=>{v.scrollLeft=l-(ev.clientX-sx);v.scrollTop=t-(ev.clientY-sy)};v.onpointerup=()=>{v.onpointermove=null;v.onpointerup=null}});
 _bm(v,st)};
/* sidebar bottom: + and Trash */
const IC={undo:'<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',redo:'<svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',trash:'<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>'};
const side=$q('#side'),nt=$q('#newtab'),bot=ek('div',{id:'sidebot'},side);bot.append(nt);nt.innerHTML=PLUS;nt.title='New board or floor plan';
const trashB=ek('button',{id:'trashb',className:'ibtn',title:'Trash',onclick:()=>trashMenu(trashB)},bot);trashB.innerHTML=IC.trash;
nt.onclick=()=>{const r=nt.getBoundingClientRect(),it=[{t:'Board',f:()=>addTab('board')},{t:'Floor plan',f:()=>addTab('plan')}];if(B().type=='board')it.push({sep:1},{t:'Sub-board inside this board',f:newBoardCard});showMenu(r.left,r.top-6,it,true)};
window.trashMenu=function(btn){const L=S.trash||[],r=btn.getBoundingClientRect(),lab=i=>String(i.text||i.title||i.name||i.t).slice(0,28);
 const items=L.length?L.slice().reverse().slice(0,15).map(x=>({t:'Restore: '+lab(x.it),f:()=>{const b=S.boards.find(b=>b.id==x.b&&b.type=='board')||(B().type=='board'?B():null);if(!b)return alert('Open a board first.');b.items.push(x.it);S.trash.splice(S.trash.indexOf(x),1);S.cur=S.boards.indexOf(b);save();show()}})).concat([{sep:1},{t:'Empty trash',f:()=>{if(confirm('Permanently delete everything in the trash?')){S.trash=[];save()}}}]):[{h:'Trash is empty'}];showMenu(r.left,r.top-6,items,true)};
/* toolbar for boards (matches the reference layout) */
const srch=$q('#srch');window.__srch=srch;const _tools=window.tools;
window.tools=function(){const t=$q('#tools');if(B().type!='board'){t.className='';_tools();if(srch)srch.style.display='none';return}
 t.innerHTML='';t.className='tb';if(srch)srch.style.display='';
 const L=ek('div',{className:'tbl'},t),C=ek('div',{className:'tbc'},t),R=ek('div',{className:'tbr'},t),add=(p,l,f,ti)=>{const b=ek('button',{textContent:l,onclick:f},p);if(ti)b.title=ti;return b};
 const pb=add(L,'+',()=>{nextPos=null;plusMenu(pb)},'Add something (or right-click empty space)');pb.style.cssText='font-size:18px;line-height:1;padding:3px 13px';{const ub=add(L,'',bundo,'Undo (Ctrl+Z)');ub.className='ibtn';ub.innerHTML=IC.undo;const rb=add(L,'',bredo,'Redo (Ctrl+Y)');rb.className='ibtn';rb.innerHTML=IC.redo}
 const ch=bchain(B());if(ch.length>1){ek('span',{className:'sep'},L);ch.forEach((b,i)=>{if(i<ch.length-1){add(L,b.name,()=>{S.cur=S.boards.indexOf(b);hist=[];save();show()});ek('span',{className:'hint',textContent:'/'},L)}else ek('b',{textContent:b.name},L)})}
 if(srch)C.append(srch);
 add(R,'\u2212',()=>setZoom(bz/1.2),'Zoom out');const zb=add(R,Math.round(bz*100)+'%',()=>setZoom(1),'Reset zoom to 100%');zb.id='zl';add(R,'+',()=>setZoom(bz*1.2),'Zoom in');add(R,'Fit',zoomFit,'Fit everything on screen')};
/* + menu (right-click on empty space opens the same menu) */
const _pm=window.plusMenu,_ni=window.newItem;
window.newItem=function(t,x){if(nextPos){x=Object.assign({x:Math.round(nextPos[0]),y:Math.round(nextPos[1])},x||{});nextPos=null}return _ni(t,x)};
window.plusMenu=function(ref,pos){if(B().type!='board')return _pm(ref);const p=pos||(()=>{const r=ref.getBoundingClientRect();return{x:r.left,y:r.bottom+4}})(),H=plusHooks,run=a=>a.flatMap(f=>f());
 const shp=Object.keys(SHP).map(k=>({t:SHP[k][0],f:()=>newItem('shape',{shape:k,text:k=='text'?'Text':'',c:k=='text'?'':'#cfe6f7',sw:k=='text'?0:2})}));
 showMenu(p.x,p.y,[{t:'Note',f:()=>newItem('note')},{t:'To-do list',f:()=>newItem('todo')},{t:'Heading',f:()=>newItem('head')},{t:'Document',f:()=>newItem('doc')},{t:'Table',f:()=>newItem('table')},{t:'Column',f:()=>newItem('col')},{t:'Link card',f:()=>newItem('link')},{t:'Map',f:()=>newItem('map')},{t:'Sketch',f:()=>newItem('draw')},{t:'Color',f:()=>newItem('color')},
  {t:'Entry (character, place, item...)',f:()=>{const it=newItem('entry',{name:'New entry',kind:defKindName(),tags:['WIP'],fields:{}});openEntry(it)}},...run(H.add),{sep:1},{t:'Shapes',sub:shp},{t:'Line between two cards',f:()=>startLine()},{sep:1},
  {t:'Files',sub:[{t:'Image',f:()=>$q('#fi').click()},{t:'Upload file, audio or video',f:uploadFile},...run(H.files)]},
  {t:'Import',sub:[{t:'Pinterest board',f:impPin},{t:'Google Doc, Sheet or Slides',f:impG},{t:'Connect Google',f:gConnect},...run(H.imp)]},
  {t:'Export',sub:[{t:'Web page',f:exportBoard},{t:'PNG image',f:()=>exportImage('png')},{t:'PDF',f:()=>exportImage('pdf')},...run(H.exp)]},
  {t:'Board tools',sub:[{t:'Auto-arrange cards',f:arrangeCards},{t:'Timeline of entries',f:timelineView},{t:'Fit everything on screen',f:zoomFit},...run(H.tools)]}])};
/* columns: leave room for the title */
window.relayout=function(col){if(col.t=='lane')return;const b=B(),kids=b.items.filter(i=>i.col==col.id).sort((p,q)=>p.y-q.y);let y=col.y+66;
 kids.forEach(k=>{const nw=col.w-24;k.x=col.x+12;if(k.t=='img'||k.t=='draw'){k.ar=k.ar||((k.h-20)/(k.w||1));k.h=Math.round(nw*k.ar)+20}k.w=nw;k.y=y;y+=k.h+10;applyGeom(k)});col.h=Math.max(col.h,y-col.y+6);applyGeom(col)};
/* cards: resize handles on every side and corner, drag from anywhere */
const _mk=window.mk;
window.mk=function(it){const d=_mk(it);['n','s','e','w','ne','nw','se','sw'].forEach(h=>{const r=ek('div',{className:'rh'},d);r.dataset.h=h;r.onpointerdown=e=>startResize(e,it,d,h)});bodyDrag(it,d);d.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();if(panned){panned=false;return}if(!msel.has(it)){clearSel();msel.add(it);d.classList.add('sel');sel=it}ctxItem(it,d,e)});if(['table','todo','doc','draw','audio','video','map','link','color'].includes(it.t))d.classList.add('hasgrip');if(it.gdoc)ek('span',{className:'badge',textContent:'Synced with Google Doc'},d);if(it.cap!=null&&CAPOK.includes(it.t))ek('input',{className:'cap',value:it.cap||'',placeholder:'Add a caption',oninput:function(){it.cap=this.value;save()}},d);return d};
function startResize(e,it,d,h){if(e.button!=0)return;e.stopPropagation();e.preventDefault();const el=e.currentTarget;el.setPointerCapture(e.pointerId);
 const r0={x:it.x,y:it.y,w:it.w,h:it.h},px=e.clientX/bz,py=e.clientY/bz,ar=r0.w/r0.h,cor=h.length==2,E=h.includes('e'),Wd=h.includes('w'),N=h.includes('n'),Sx=h.includes('s'),others=B().items.filter(o=>o!=it);
 el.onpointermove=ev=>{clearGuides();const dx=ev.clientX/bz-px,dy=ev.clientY/bz-py;let x=r0.x,y=r0.y,w=r0.w,hh=r0.h,gx=null,gy=null;
  const snapV=(edge,axis)=>{if(ev.shiftKey)return Math.round(edge/GRID)*GRID;if(ev.ctrlKey||ev.metaKey){const thr=8/bz;let best=null;others.forEach(o=>(axis=='x'?[o.x,o.x+o.w/2,o.x+o.w]:[o.y,o.y+o.h/2,o.y+o.h]).forEach(c=>{if(Math.abs(c-edge)<thr&&(best===null||Math.abs(c-edge)<Math.abs(best-edge)))best=c}));if(best!==null){if(axis=='x')gx=best;else gy=best;return best}}return edge};
  if(cor){const sx=E?(r0.w+dx)/r0.w:(r0.w-dx)/r0.w,sy=Sx?(r0.h+dy)/r0.h:(r0.h-dy)/r0.h;let s=Math.abs(sx-1)>=Math.abs(sy-1)?sx:sy;s=Math.max(s,20/r0.w,20/r0.h);w=r0.w*s;if(Wd)x=r0.x+r0.w-w;
   if(E){w=snapV(x+w,'x')-x}else{const T=snapV(x,'x');w+=x-T;x=T}w=Math.max(20,w);hh=w/ar;if(Wd)x=Math.min(x,r0.x+r0.w-w);if(N)y=r0.y+r0.h-hh}
  else{if(E){w=r0.w+dx;w=snapV(x+w,'x')-x}if(Wd){const nx=snapV(r0.x+dx,'x');w=r0.x+r0.w-nx;x=nx}if(Sx){hh=r0.h+dy;hh=snapV(y+hh,'y')-y}if(N){const ny=snapV(r0.y+dy,'y');hh=r0.y+r0.h-ny;y=ny}
   if(w<20){if(Wd)x=r0.x+r0.w-20;w=20}if(hh<20){if(N)y=r0.y+r0.h-20;hh=20}}
  it.x=Math.round(x);it.y=Math.round(y);it.w=Math.round(w);it.h=Math.round(hh);applyGeom(it);drawLines();if(gx!==null||gy!==null)showGuides(gx,gy)};
 el.onpointerup=()=>{el.onpointermove=null;el.onpointerup=null;clearGuides();relayoutAll();save();if(it.t=='entry'){rebuild(it);const e2=cardEl(it);if(e2&&msel.has(it))e2.classList.add('sel')}}}
const isEd=t=>t&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&!/^(color|checkbox|range|file|button)$/.test(t.type))||t.isContentEditable);
function skipDrag(e,d){const t=e.target;if(t.closest('.rh,.grip'))return true;if(/^(BUTTON|A|SELECT|CANVAS|VIDEO|AUDIO|IFRAME)$/.test(t.tagName)||(t.tagName=='INPUT'&&/^(color|checkbox|range|file|button)$/.test(t.type)))return true;
 if(isEd(t)&&(document.activeElement===t||(t.isContentEditable&&document.activeElement&&document.activeElement.isContentEditable&&t.closest('[contenteditable=true]')===document.activeElement)))return true;return false}
function bodyDrag(it,d){const g=d.querySelector('.grip');
 d.addEventListener('mousedown',e=>{if(e.button!=0||skipDrag(e,d))return;const a=document.activeElement;if(a&&a!==document.body&&!d.contains(a))a.blur();e.preventDefault()});
 d.addEventListener('pointerdown',e=>{if(e.button!=0||skipDrag(e,d)||it.t=='shape')return;const tg=e.target,sx=e.clientX,sy=e.clientY;try{g.onpointerdown(e)}catch(x){}g.addEventListener('pointerup',ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<4&&isEd(tg)){tg.focus();if(tg.setSelectionRange&&tg.value!=null){try{tg.setSelectionRange(tg.value.length,tg.value.length)}catch(x){}}}},{once:true})})}
/* card menu */
const colorSub=(cur,pal,apply)=>[...pal.map(([n,c])=>({t:n,sw:c||'transparent',f:()=>apply(c)})),{sep:1},{t:'Custom color (hex or RGB)...',f:()=>colorDialog(cur||'#cfe6f7',apply)}];
window.ctxItem=function(it,d,e){const T=msel.has(it)?[...msel]:[it],n=T.length>1?' '+T.length+' cards':'',items=[];
 if(it.t=='entry')items.push({t:'Open entry details',f:()=>openEntry(it)},{sep:1});
 items.push({t:'Duplicate'+n,f:()=>{T.forEach(o=>{const c=JSON.parse(JSON.stringify(o));c.id=uid();c.x+=30;c.y+=30;delete c.gdoc;delete c.last;B().items.push(c);$q('#stage').append(mk(c))});save()}},
  {t:'Delete'+n,f:()=>{trashAdd(T);B().items=B().items.filter(i=>!T.includes(i));T.forEach(o=>{const el=cardEl(o);if(el)el.remove()});msel.clear();sel=null;relayoutAll();save()}},{sep:1},
  {t:'Bring to front',f:()=>{if(it.t!='col'&&it.t!='lane')d.style.zIndex=++Z}},{t:'Send to back',f:()=>{d.style.zIndex=0}});
 if(it.t=='head')items.push({sep:1},{t:'Text color',sub:colorSub(it.tc,[['Default',''],...BORDERS],c=>{it.tc=c;rebuild(it)})});
 else if(it.t=='bl')items.push({sep:1},{t:'Tile color',sub:colorSub(it.c,[['Automatic',''],...COLN.slice(0,5),['Strong blue','#1f4fd8'],['Strong green','#2e8b57'],['Strong red','#c0392b']],c=>{it.c=c;rebuild(it)})});
 else if(it.t!='shape'){items.push({sep:1},{t:it.t=='entry'?'Card color':'Color',sub:colorSub(it.c,[...COLN,['No color','']],c=>{it.c=c;d.style.background=c;d.classList.toggle('pc',!!c);save()})});
  if(it.t=='entry')items.push({t:'Avatar color',sub:colorSub(it.color,[['Automatic',''],...FILLS.slice(2,12)],c=>{it.color=c;rebuild(it)})})}
 if(it.t=='note')items.push({t:it.gdoc?'Change linked Google Doc':'Link to a Google Doc',f:()=>linkDoc(it,{})});
 if(it.t=='table')items.push({sep:1},{t:'Remove last row',f:()=>{if(it.rows.length>1){it.rows.pop();save();rebuild(it)}}},{t:'Remove last column',f:()=>{if(it.rows[0].length>1){it.rows.forEach(r=>r.pop());save();rebuild(it)}}});
 if(it.t=='draw')items.push({sep:1},{t:'Clear sketch',f:()=>{it.src='';save();rebuild(it)}});
 if(it.t=='img')items.push({sep:1},{t:'Crop image...',f:()=>cropDialog(it)});
 if(CAPOK.includes(it.t))items.push({t:it.cap==null?'Add a caption':'Remove caption',f:()=>{if(it.cap==null)it.cap='';else delete it.cap;rebuild(it);save();const c=cardEl(it)&&cardEl(it).querySelector('.cap');if(c&&it.cap!=null)c.focus()}});
 if(it.t=='shape')items.push({sep:1},{t:'Edit text',f:()=>{const el=cardEl(it),x=el&&el.querySelector('.stext');if(x)x.dispatchEvent(new MouseEvent('dblclick'))}},
  {t:'Change shape',sub:Object.keys(SHP).map(k=>({t:SHP[k][0],f:()=>{it.shape=k;rebuild(it)}}))},{t:'Fill',sub:colorSub(it.c,FILLS,c=>{it.c=c;rebuild(it)})},{t:'Border color',sub:colorSub(it.sc,BORDERS,c=>{it.sc=c;rebuild(it)})},
  {t:'Border width',sub:[{t:'None',f:()=>{it.sw=0;rebuild(it)}},{t:'Thin',f:()=>{it.sw=1;rebuild(it)}},{t:'Normal',f:()=>{it.sw=2;rebuild(it)}},{t:'Thick',f:()=>{it.sw=4;rebuild(it)}},{t:it.sd?'Solid border':'Dashed border',f:()=>{it.sd=it.sd?0:1;rebuild(it)}}]});
 if(T.length>1)items.push({sep:1},{t:'Arrange',sub:[['Align left','left'],['Align center','center'],['Align right','right'],['Align top','top'],['Align middle','middle'],['Align bottom','bottom'],['Distribute horizontally','dh'],['Distribute vertically','dv'],['Same width as first','sw'],['Same height as first','sh']].map(([t,k])=>({t,f:()=>alignCards(k,T)}))},{t:'Group (Ctrl+G)',f:groupSel});
 if(it.grp)items.push({t:'Ungroup (Ctrl+Shift+G)',f:()=>ungroupSel(it)});
 ctxExtras.forEach(f=>f(it,items,T,d));items.push({sep:1},{t:'Draw a line to another card',f:()=>startLine(it)});showMenu(e.clientX,e.clientY,items)};
/* crop */
window.cropDialog=function(it){const M=modal('Crop image','640px'),im=new Image();im.onload=()=>{const sc=Math.min(1,580/im.width,360/im.height),cw=Math.round(im.width*sc),ch=Math.round(im.height*sc),cv=ek('canvas',{width:cw,height:ch},M.body),x=cv.getContext('2d');cv.style.cssText='display:block;margin:0 auto;cursor:crosshair;max-width:100%';let s={x:0,y:0,w:cw,h:ch},ratio=0,st=null;
  const paint=()=>{x.drawImage(im,0,0,cw,ch);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,cw,s.y);x.fillRect(0,s.y+s.h,cw,ch-s.y-s.h);x.fillRect(0,s.y,s.x,s.h);x.fillRect(s.x+s.w,s.y,cw-s.x-s.w,s.h);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(s.x,s.y,s.w,s.h)};paint();
  const pt=e=>{const r=cv.getBoundingClientRect();return[clamp0((e.clientX-r.left)*cw/r.width,cw),clamp0((e.clientY-r.top)*ch/r.height,ch)]},clamp0=(v,m)=>Math.max(0,Math.min(m,v));
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);st=pt(e)};cv.onpointermove=e=>{if(!st)return;const p=pt(e);let w=p[0]-st[0],h=p[1]-st[1];if(ratio){h=Math.sign(h||1)*Math.abs(w)/ratio}s={x:Math.min(st[0],st[0]+w),y:Math.min(st[1],st[1]+h),w:Math.abs(w),h:Math.abs(h)};s.x=clamp0(s.x,cw);s.y=clamp0(s.y,ch);s.w=Math.min(s.w,cw-s.x);s.h=Math.min(s.h,ch-s.y);paint()};cv.onpointerup=()=>{st=null};
  const bar=ek('div',{className:'row'},M.body);bar.style.justifyContent='center';[['Free',0],['1:1',1],['4:3',4/3],['16:9',16/9],['3:4',3/4]].forEach(([n,r])=>ek('button',{textContent:n,onclick:()=>{ratio=r}},bar));ek('button',{textContent:'Reset',onclick:()=>{s={x:0,y:0,w:cw,h:ch};paint()}},bar);
  ek('button',{textContent:'Cancel',onclick:M.close},M.foot);ek('button',{className:'on',textContent:'Crop',onclick:()=>{if(s.w<5||s.h<5)return;const k=1/sc,c=document.createElement('canvas');c.width=Math.round(s.w*k);c.height=Math.round(s.h*k);c.getContext('2d').drawImage(im,s.x*k,s.y*k,s.w*k,s.h*k,0,0,c.width,c.height);it.src=c.toDataURL('image/jpeg',.92);it.ar=c.height/c.width;it.h=Math.round(it.w*it.ar)+20;rebuild(it);relayoutAll();save();M.close()}},M.foot)};im.src=it.src};
/* search: Ctrl+F or Enter again jumps to the next match */
let mi=-1;
function matches(){const q=(srch.value||'').toLowerCase();if(!q)return[];return B().items.filter(it=>JSON.stringify(it,(k,v)=>k=='src'?undefined:v).toLowerCase().includes(q))}
window.searchNext=function(back){const L=matches();if(!L.length){toastMsg('No matches');return}mi=(mi+(back?-1:1)+L.length)%L.length;const it=L[mi],v=$q('#view');clearSel();msel.add(it);sel=it;const el=cardEl(it);if(el)el.classList.add('sel');
 v.scrollLeft=Math.max(0,(it.x+it.w/2)*bz-v.clientWidth/2);v.scrollTop=Math.max(0,(it.y+it.h/2)*bz-v.clientHeight/2);toastMsg('Match '+(mi+1)+' of '+L.length)};
srch.addEventListener('input',()=>{mi=-1});
srch.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();searchNext(e.shiftKey)}});
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='f'&&document.activeElement===srch&&srch.value){e.preventDefault();e.stopImmediatePropagation();searchNext(e.shiftKey)}},true);
/* tag library shared by every entry */
window.tagLib=()=>{const del=new Set(S.tagDel||[]),all=new Set([...WTAGS,...(S.tagLib||[])]);S.boards.forEach(b=>(b.items||[]).forEach(i=>(i.tags||[]).forEach(t=>all.add(t))));return[...all].filter(t=>!del.has(t))};
window.tagMenu=(e,tag,it)=>showMenu(e.clientX,e.clientY,[{t:'Delete the tag "'+tag+'" everywhere',f:()=>{S.tagLib=(S.tagLib||[]).filter(t=>t!=tag);S.tagDel=[...new Set([...(S.tagDel||[]),tag])];S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.tags)i.tags=i.tags.filter(t=>t!=tag)}));save();show();if(it)openEntry(it)}}]);
window.kindLib=()=>{const del=new Set(S.kindDel||[]),all=new Set(['character','place','kingdom','item','event',...(S.kindLib||[])]);S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.t=='entry'&&i.kind)all.add(i.kind)}));return[...all].filter(k=>!del.has(k))};
window.kindMenu=(e,kind,it)=>showMenu(e.clientX,e.clientY,[{t:'Delete the type "'+kind+'" everywhere',f:()=>{S.kindLib=(S.kindLib||[]).filter(k=>k!=kind);S.kindDel=[...new Set([...(S.kindDel||[]),kind])];S.boards.forEach(b=>(b.items||[]).forEach(i=>{if(i.t=='entry'&&i.kind==kind)i.kind=''}));save();show();if(it)openEntry(it)}}]);
const _oe=window.openEntry;
window.openEntry=function(it){_oe(it);const p=document.getElementById('epanel');if(!p)return;let box=p.querySelector('#em');if(!box){box=ek('div',{id:'em'},p);box.style.cssText='margin:8px 0';const first=p.querySelector('#es');if(first&&first.parentNode)first.parentNode.after(box)}
 const scan=()=>{const b=B(),txt=[it.bio||'',...Object.values(it.fields||{})].join('\n'),found=[],re=/@"([^"]+)"|@([^\s@.,;:!?()]+)/g;let m;while((m=re.exec(txt))){const nm=(m[1]||m[2]).toLowerCase(),t=b.items.find(x=>x.t=='entry'&&x!=it&&String(x.name||'').toLowerCase()==nm);if(t&&!found.includes(t))found.push(t)}
  found.forEach(t=>{if(!(b.lines||[]).some(l=>(l.a==it.id&&l.b==t.id)||(l.a==t.id&&l.b==it.id))){(b.lines=b.lines||[]).push({a:it.id,b:t.id,t:'mentions',arrow:1,dash:0});save()}});
  box.innerHTML=found.length?'<b style="font-size:12px">Linked entries</b><div>'+found.map(t=>'<span class="chip" data-id="'+t.id+'">'+esc(t.name)+'</span>').join('')+'</div>':'<span style="font-size:12px;color:var(--mut)">Type @name (or @"two words") in any box to link another entry.</span>';
  box.querySelectorAll('[data-id]').forEach(c=>c.onclick=()=>{const t=b.items.find(x=>x.id==c.dataset.id);if(t){clearSel();msel.add(t);sel=t;const el=cardEl(t);if(el)el.classList.add('sel');openEntry(t);drawLines()}})};
 scan();p.querySelectorAll('textarea,[data-f]').forEach(e=>e.addEventListener('input',scan))};
/* start */
applyTheme();renderCircles();show();
})();
