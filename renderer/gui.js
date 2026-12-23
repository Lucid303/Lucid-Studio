/* Lucid Studio v1.14.2 - interface polish layer.
   Rules: 8-point spacing, 4 text sizes (12/14/16/24) and 2 weights (400/600),
   60-30-10 colour (neutral surfaces, panels, one accent), soft elevation, clear states.
   Everything is derived from the colour profile (main / complementary / accent),
   so every profile, including ones you make in Settings > Color profiles, follows the same rules. */
(function(){
 /* three new starter profiles (added once, never re-added if you delete them) */
 try{
  if(!S.guiPresets){S.guiPresets=1;const L=profiles(),add=[{n:'Graphite',main:'#121316',comp:'#e0751f',acc:'#7aa2ff'},{n:'Paper',main:'#f3f1ed',comp:'#3d6b8c',acc:'#e0751f'},{n:'Midnight',main:'#0e0f1a',comp:'#f0a35e',acc:'#a78bfa'}];
   add.forEach(p=>{if(!L.some(x=>x.n==p.n))L.push(p)});save()}
 }catch(e){}
 const css=document.createElement('style');css.id='guicss';css.textContent=`
:root{--r1:8px;--r2:12px;--r3:16px;--sp1:4px;--sp2:8px;--sp3:16px;--sp4:24px;--fs0:12px;--fs1:14px;--fs2:16px;--fs3:24px}
html[data-theme]{--danger:#e5533d;--ok:#3aa76d;--acs:color-mix(in srgb,var(--acc) 16%,var(--card));--acs2:color-mix(in srgb,var(--acc) 26%,var(--card));--sh:0 8px 24px rgba(0,0,0,.35);--sh1:0 1px 2px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.22)}
html[data-theme=light]{--sh:0 8px 24px rgba(60,40,10,.12);--sh1:0 1px 2px rgba(60,40,10,.10),0 4px 12px rgba(60,40,10,.07)}
html[data-theme] body{font:400 var(--fs1)/20px Inter,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
html[data-theme] b,html[data-theme] strong,html[data-theme] h3,html[data-theme] h4{font-weight:600}
/* top bar */
html[data-theme] header{height:48px;padding:0 var(--sp3);gap:var(--sp3)}
html[data-theme] #wcbar{height:48px;margin-right:calc(-1*var(--sp3))}html[data-theme] .wc{height:48px}
html[data-theme] .logo{font-size:var(--fs2);line-height:24px;font-weight:600}
html[data-theme] #themec img{width:32px;height:32px;border-radius:var(--r1)}
html[data-theme] .circ{width:32px;height:32px;border-radius:var(--r1)}
html[data-theme] #gear{background:transparent!important;color:var(--mut);border:1px solid transparent}
html[data-theme] #gear svg{stroke:currentColor}html[data-theme] #gear:hover{background:var(--acs)!important;color:var(--acc)}
html[data-theme] #drvc .pill{background:color-mix(in srgb,#e5533d 18%,var(--card));color:color-mix(in srgb,#e5533d 80%,var(--ink));height:32px;line-height:32px;padding:0 var(--sp3);border-radius:16px;font-size:var(--fs0);font-weight:600;display:inline-flex;align-items:center;gap:var(--sp2)}
html[data-theme] #drvc .pill::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}
html[data-theme] #drvc .ok{width:32px;height:32px;border-radius:50%;background:var(--acs)}html[data-theme] #drvc .ok svg{stroke:var(--acc)}
/* buttons */
html[data-theme] button,html[data-theme] select{min-height:32px;padding:0 12px;border-radius:var(--r1);font-size:var(--fs1);font-weight:400;transition:background .12s,border-color .12s,color .12s,box-shadow .12s}
html[data-theme] button:hover{background:var(--acs);border-color:var(--acs2)}
html[data-theme] button:active{background:var(--acs2)}
html[data-theme] button:disabled{opacity:.45;cursor:default}
html[data-theme] button:focus-visible,html[data-theme] input:focus-visible,html[data-theme] textarea:focus-visible,html[data-theme] select:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
html[data-theme] button.on,html[data-theme] #tools button.on,html[data-theme] #tabs button.on{background:var(--acs);color:var(--acc);border-color:var(--acs2);font-weight:600;box-shadow:none}
html[data-theme] .ibtn{padding:0 8px!important;justify-content:center;min-width:32px}
html[data-theme] .wc,html[data-theme] .wc:hover{min-height:48px;border-radius:0}
/* tool bar */
html[data-theme] #tools.tb{min-height:48px;padding:var(--sp2) var(--sp3);gap:var(--sp2);background:var(--tool)}
html[data-theme] #srch{height:32px;border-radius:var(--r1);padding:0 12px;font-size:var(--fs1);width:280px}
html[data-theme] #srch:focus{border-color:var(--acc)}
html[data-theme] .hint{font-size:var(--fs0)}
/* sidebar tabs */
html[data-theme] #side{padding:var(--sp2);width:208px}
html[data-theme] #tabs{gap:var(--sp1)}
html[data-theme] #tabs button{min-height:40px;border-radius:var(--r1);padding:0 12px;text-align:left;color:var(--mut);font-weight:600}
html[data-theme] #tabs button small,html[data-theme] #tabs button span{font-weight:400;font-size:var(--fs0);opacity:.8}
html[data-theme] #tabs button:hover{background:var(--acs);color:var(--ink)}
html[data-theme] #tabs button.on{color:var(--acc)}
html[data-theme] #newtab{width:40px;height:40px;border-radius:var(--r1);background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
html[data-theme] #newtab:hover{background:color-mix(in srgb,var(--acc) 85%,#fff);border-color:transparent}
html[data-theme] #newtab svg{stroke:#fff}
html[data-theme] #trashb{width:40px;height:40px;border-radius:var(--r1)}
/* cards */
html[data-theme] .it{border-radius:var(--r2);box-shadow:var(--sh1);border-color:color-mix(in srgb,var(--line) 70%,transparent)}
html[data-theme] .it.sel{outline:2px solid var(--acc);outline-offset:2px}
html[data-theme] .it textarea,html[data-theme] .it input{padding:12px var(--sp3);font-size:var(--fs1);line-height:20px}
html[data-theme] .it.head,html[data-theme] .it.bl,html[data-theme] .it.shape,html[data-theme] .it.line{box-shadow:none;border-color:transparent}
html[data-theme] .it.col,html[data-theme] .it.lane{box-shadow:none}
html[data-theme] .it.col input{font-size:var(--fs2);font-weight:600}
html[data-theme] .cap{font-size:var(--fs0);padding:var(--sp2) 12px}
html[data-theme] .badge{font-size:var(--fs0);font-weight:600}
/* menus and floating panels */
html[data-theme] #menu,html[data-theme] .msub{border-radius:var(--r2);box-shadow:var(--sh);padding:var(--sp2);border-color:var(--line)}
html[data-theme] #menu button,html[data-theme] .msub button{min-height:32px;padding:0 var(--sp2);border-radius:var(--r1);font-size:var(--fs1);font-weight:400;display:block;width:100%;text-align:left}
html[data-theme] #menu button:hover,html[data-theme] .msub button:hover{background:var(--acs);color:var(--acc);border:0}
html[data-theme] #menu .mh,html[data-theme] #menu h5,html[data-theme] .msub .mh{font-size:var(--fs0);font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);padding:var(--sp2) var(--sp2) var(--sp1)}
html[data-theme] #epanel,html[data-theme] #tlpanel,html[data-theme] #insp,html[data-theme] #wside,html[data-theme] #trayp{border-radius:var(--r2);box-shadow:var(--sh)}
/* settings window and dialogs */
html[data-theme] .modal{border-radius:var(--r3);box-shadow:var(--sh);border-color:var(--line)}
html[data-theme] .modal h3{padding:var(--sp3) var(--sp4);font-size:var(--fs2);font-weight:600}
html[data-theme] .mbody{padding:var(--sp3) var(--sp4)}html[data-theme] .mfoot{padding:var(--sp3) var(--sp4);gap:var(--sp2)}
html[data-theme] .stabs{padding:var(--sp2) var(--sp3);gap:var(--sp1)}
html[data-theme] .stabs button{border:0;background:transparent;color:var(--mut);font-weight:600}html[data-theme] .stabs button.on{background:var(--acs);color:var(--acc)}
html[data-theme] .sec{margin:0 0 var(--sp4)}html[data-theme] .sec b{font-size:var(--fs2);margin-bottom:var(--sp2)}
html[data-theme] .row{gap:var(--sp2);margin:var(--sp2) 0}
html[data-theme] .prof{border-radius:var(--r2);padding:var(--sp3);margin:var(--sp3) 0;background:var(--paper)}
html[data-theme] .mback{backdrop-filter:blur(2px)}
html[data-theme] .modal input,html[data-theme] .modal select,html[data-theme] .modal textarea,html[data-theme] #epanel input,html[data-theme] #wside input{border-radius:var(--r1);min-height:32px;padding:0 12px;font-size:var(--fs1)}
html[data-theme] .modal textarea,html[data-theme] #epanel textarea,html[data-theme] #wside textarea{padding:8px 12px}
/* colour profile preview strip */
.pvs{display:flex;height:32px;border-radius:var(--r1);overflow:hidden;border:1px solid var(--line);margin:var(--sp2) 0}.pvs i{flex:1}
.pvs i.m{flex:6}.pvs i.c{flex:3}.pvs i.a{flex:1}
/* the 2D and 3D plan views now draw with the theme colours themselves, so the old invert/dim filters are off */
html[data-theme] #c2,html[data-theme] #c3{filter:none!important}
html[data-theme] input[type=range],html[data-theme] input[type=checkbox],html[data-theme] input[type=radio]{accent-color:var(--acc)}
/* toast */
html[data-theme] #toast{background:var(--ink);color:var(--paper)}html[data-theme] #toast.bad{background:var(--danger);color:#fff}
html[data-theme] #toast{border-radius:var(--r1);bottom:var(--sp4);font-size:var(--fs1);font-weight:600;padding:var(--sp2) var(--sp3);box-shadow:var(--sh)}
/* tags and chips */
html[data-theme] .tg,html[data-theme] .chip{border-radius:12px;height:24px;line-height:20px;padding:2px 8px;font-size:var(--fs0);font-weight:600}
/* zoom and 3D view buttons share the same shape */
html[data-theme] #zl{min-width:56px;text-align:center}
`;
 document.head.append(css);
 /* colour profile editor: add a live preview strip (60% surface / 30% panel / 10% accent) */
 function strips(){
  document.querySelectorAll('.modal .prof').forEach((b,i)=>{
   if(b.querySelector('.pvs'))return;const p=profiles()[i];if(!p)return;
   const t=document.createElement('div');t.className='pvs';
   const light=isLightProfile(p),card=light?'color-mix(in srgb,'+p.main+' 55%,#fff)':'color-mix(in srgb,'+p.main+' 90%,#fff)';
   t.innerHTML='<i class="m" style="background:'+p.main+'"></i><i class="c" style="background:'+card+'"></i><i class="a" style="background:'+p.acc+'"></i><i class="a" style="background:'+p.comp+'"></i>';
   const r=b.querySelector('.row');if(r)r.after(t)})}
 new MutationObserver(()=>strips()).observe(document.body,{childList:true,subtree:true});
 const baseApply=window.applyTheme;window.applyTheme=function(){baseApply();try{TC.reset()}catch(e){}try{if(B().type=='plan')draw()}catch(e){}};
 try{applyTheme()}catch(e){}
})();
