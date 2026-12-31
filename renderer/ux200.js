/* Lucid Studio v2.0.0: command palette (Ctrl+K), shortcut sheet, first-run tips, autosave pill, selection bar */
(function(){
 const css=document.createElement('style');css.textContent=`
 #kpal{position:fixed;inset:0;z-index:2000000;background:rgba(10,12,18,.42);display:flex;justify-content:center;align-items:flex-start;padding-top:12vh}
 #kpal .kb{width:min(600px,94vw);max-height:70vh;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden}
 #kpal input{border:0;border-bottom:1px solid var(--line,#ccc);padding:14px 16px;font:inherit;font-size:15px;background:transparent;color:inherit;outline:none;width:100%;box-sizing:border-box;text-align:left}
 #kpal .kl{overflow:auto;padding:6px}#kpal .kh{font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;opacity:.55;padding:8px 10px 3px}
 #kpal .kr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;cursor:pointer;min-height:0!important;width:100%;border:0;background:transparent;color:inherit;font:inherit;text-align:left}
 #kpal .kr.on{background:var(--acs,rgba(31,79,216,.14))}#kpal .kr span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#kpal .kr kbd{font:11px monospace;opacity:.6;border:1px solid var(--line,#ccc);border-radius:5px;padding:1px 5px}#kpal .kr i{font-style:normal;opacity:.55;font-size:11.5px}
 #kpal .kf{padding:6px 12px;border-top:1px solid var(--line,#ccc);font-size:11px;opacity:.6}
 #svpill{position:fixed;right:14px;bottom:10px;z-index:900;font-size:11.5px;padding:3px 10px;border-radius:99px;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);opacity:0;transition:opacity .25s;pointer-events:none}#svpill.on{opacity:.9}
 #selbar{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:850;display:none;gap:4px;align-items:center;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 8px 26px rgba(0,0,0,.22);padding:4px 6px}
 #selbar.on{display:flex}#selbar b{padding:0 8px;font-weight:600;font-size:12px}#selbar button{min-height:0!important;padding:5px 10px;border-radius:8px;border:0;background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}#selbar button:hover{background:var(--acs,rgba(31,79,216,.12))}#selbar button.red:hover{background:rgba(229,83,61,.18);color:#e5533d}
 #tips{position:fixed;right:16px;bottom:44px;z-index:1500;width:320px;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ccc);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:14px 16px}
 #tips h4{margin:0 0 8px;font-size:14px}#tips ul{margin:0 0 10px;padding-left:18px;line-height:1.55;font-size:12.5px}#tips .tb{display:flex;gap:8px;justify-content:flex-end}#tips button{padding:5px 12px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:0!important}#tips button.pri{background:var(--acc,#1f4fd8);color:#fff;border-color:transparent}`;
 document.head.append(css);
 const key=(k,o)=>document.body.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{})));
 const go=i=>{if(i<0)return;S.cur=i;try{save()}catch(e){}show()};
 const NEW=[['Note','note'],['To-do list','todo'],['Heading','head'],['Document','doc'],['Table','table'],['Column','col'],['Link card','link'],['Sketch','draw'],['Color swatch','color'],['Map','map']];
 function commands(q){
  const out=[],add=(g,t,f,h,kb)=>out.push({g,t,f,h,kb});
  const onBoard=B()&&B().type=='board';
  if(onBoard){NEW.forEach(([t,ty])=>add('Add to this board','Add '+t,()=>newItem(ty)));add('Add to this board','Open the + menu',()=>{try{plusMenu({getBoundingClientRect:()=>({left:innerWidth/2-150,bottom:140})})}catch(e){}})}
  ['Search every board','Search all'].slice(0,1).forEach(t=>add('Go',t,()=>searchAll(),null,'Ctrl+Shift+F'));
  S.boards.forEach((b,i)=>{if(i!=S.cur)add('Boards','Go to '+b.name,()=>go(i),b.type=='plan'?'2D Build':b.type=='build'?'3D Build':b.type=='world'?'World':'Board')});
  if(typeof addTab=='function'){add('Boards','New board',()=>addTab('board'));add('Boards','New World board',()=>addTab('world'));add('Boards','New 2D Build',()=>addTab('plan'));add('Boards','New 3D Build',()=>addTab('build'))}
  add('App','Open Settings',()=>openSettings());add('App','Show keyboard shortcuts',()=>shortcutSheet(),null,'Ctrl+/');add('App','Show tips again',()=>showTips(true));
  if(typeof exportBoard=='function'&&onBoard){add('Export','Export board as web page',()=>exportBoard());add('Export','Export board as PNG',()=>exportImage('png'));add('Export','Export board as PDF',()=>exportImage('pdf'))}
  if(onBoard){add('Edit','Select all cards',()=>key('a',{ctrlKey:true}),null,'Ctrl+A');add('Edit','Undo',()=>key('z',{ctrlKey:true}),null,'Ctrl+Z');add('Edit','Redo',()=>key('y',{ctrlKey:true}),null,'Ctrl+Y')}
  add('App','Open or close the Library panel',()=>key('b',{ctrlKey:true}),null,'Ctrl+B');add('App','Open or close the Details panel',()=>key('b',{ctrlKey:true,shiftKey:true}),null,'Ctrl+Shift+B');add('App','Clipboard history',()=>key('v',{ctrlKey:true,altKey:true}),null,'Ctrl+Alt+V');
  /* cards and entries from every board */
  if(q&&q.length>=2){const ql=q.toLowerCase();let n=0;S.boards.forEach((b,i)=>{(b.items||[]).forEach(it=>{if(n>=8)return;const tx=String(it.name||it.text||it.title||it.url||'').replace(/<[^>]+>/g,'');if(tx&&tx.toLowerCase().includes(ql)){n++;add('Found in your boards',tx.slice(0,70),()=>{go(i);setTimeout(()=>{try{msel.clear();const t2=(B().items||[]).find(x=>x.id==it.id);if(t2)msel.add(t2);show();setTimeout(()=>{const el=document.querySelector('.it[data-id="'+it.id+'"]');if(el){el.classList.add('sel');el.scrollIntoView({block:'center',inline:'center'})}},60)}catch(e){}},60)},b.name)}})})}
  (window.__cmdExtra||[]).forEach(f=>{try{(f(q)||[]).forEach(c=>out.push(c))}catch(e){}});
  return out}
 function palette(){if(document.getElementById('kpal'))return;const w=document.createElement('div');w.id='kpal';w.innerHTML='<div class="kb"><input placeholder="Type a command, board name, or text to find..." aria-label="Command palette"><div class="kl"></div><div class="kf">Up and down to choose, Enter to run, Esc to close</div></div>';document.body.append(w);
  const inp=w.querySelector('input'),L=w.querySelector('.kl');let rows=[],act=0;
  const close=()=>{w.remove();document.removeEventListener('keydown',kd,true)};
  const draw=()=>{const q=inp.value.trim();const terms=q.toLowerCase().split(/\s+/).filter(Boolean);let list=commands(q).filter(c=>c.g=='Found in your boards'||terms.every(t=>(c.t+' '+c.g+' '+(c.h||'')).toLowerCase().includes(t)));L.innerHTML='';rows=[];let last='';
   list.slice(0,40).forEach(c=>{if(c.g!=last){last=c.g;const h=document.createElement('div');h.className='kh';h.textContent=c.g;L.append(h)}const r=document.createElement('button');r.className='kr';const s=document.createElement('span');s.textContent=c.t;r.append(s);if(c.h){const i=document.createElement('i');i.textContent=c.h;r.append(i)}if(c.kb){const k=document.createElement('kbd');k.textContent=c.kb;r.append(k)}r.onclick=()=>{close();setTimeout(()=>{try{c.f()}catch(e){console.error(e)}},20)};L.append(r);rows.push(r)});
   if(!rows.length){const e=document.createElement('div');e.className='kh';e.textContent='Nothing matches';L.append(e)}act=0;mark()};
  const mark=()=>{rows.forEach((r,i)=>r.classList.toggle('on',i==act));if(rows[act])rows[act].scrollIntoView({block:'nearest'})};
  function kd(e){if(!document.getElementById('kpal')){document.removeEventListener('keydown',kd,true);return}
   if(e.key=='Escape'){e.preventDefault();e.stopPropagation();close();return}
   if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();e.stopPropagation();if(rows.length){act=(act+(e.key=='ArrowDown'?1:-1)+rows.length)%rows.length;mark()}return}
   if(e.key=='Enter'){e.preventDefault();e.stopPropagation();if(rows[act])rows[act].click();return}
   if(e.target!==inp)inp.focus();e.stopPropagation()}
  document.addEventListener('keydown',kd,true);w.onpointerdown=e=>{if(e.target==w)close()};inp.oninput=draw;draw();inp.focus()}
 window.commandPalette=palette;
 function shortcutSheet(){const M=modal('Keyboard shortcuts','680px');const n=document.createElement('div');n.style.cssText='opacity:.7;margin-bottom:8px';n.textContent='Ctrl+K opens the command palette. Click a shortcut here to change it.';M.body.append(n);try{renderControls(M.body)}catch(e){M.body.append('Shortcut list is not available here.')}}
 window.shortcutSheet=shortcutSheet;
 const TIPS=['Press <b>Ctrl+K</b> to find any command, board or card.','Right-click empty space to add a card right where you clicked.','Select several cards and a bar appears with Duplicate, Group and Delete.','Deleted cards are kept in a trash you can restore from. Ctrl+Z undoes almost everything.','Sketch has layers, fill, select, and paste. Use the big editor button on the card.'];
 function showTips(force){if(document.getElementById('tips'))return;if(!force&&(document.getElementById('menu')||document.getElementById('kpal')||document.querySelector('.mback')||document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){setTimeout(()=>showTips(false),6000);return}let seen=false;try{seen=!!localStorage.getItem('lucid-tips-200')}catch(e){}if(seen&&!force)return;const d=document.createElement('div');d.id='tips';d.innerHTML='<h4>Quick tips</h4><ul>'+TIPS.map(t=>'<li>'+t+'</li>').join('')+'</ul><div class="tb"><button class="sc">Shortcuts</button><button class="pri ok">Got it</button></div>';document.body.append(d);const done=()=>{try{localStorage.setItem('lucid-tips-200','1')}catch(e){}d.remove()};d.querySelector('.ok').onclick=done;d.querySelector('.sc').onclick=()=>{done();shortcutSheet()}}
 window.showTips=showTips;
 /* autosave pill */
 const pill=document.createElement('div');pill.id='svpill';document.body.append(pill);let pt=0;
 const _s=window.save;window.save=function(){const r=_s.apply(this,arguments);try{const t=new Date();pill.textContent='Saved '+t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});pill.classList.add('on');clearTimeout(pt);pt=setTimeout(()=>pill.classList.remove('on'),1600)}catch(e){}return r};
 /* selection bar on card boards */
 const bar=document.createElement('div');bar.id='selbar';document.body.append(bar);let lastN=-1;
 const refresh=()=>{let n=0;try{n=B()&&B().type=='board'?msel.size:0}catch(e){}if(n==lastN)return;lastN=n;if(n<2){bar.classList.remove('on');return}bar.innerHTML='<b>'+n+' selected</b>';[['Duplicate',()=>key('d',{ctrlKey:true})],['Group',()=>key('g',{ctrlKey:true})],['Copy',()=>key('c',{ctrlKey:true})],['Delete',()=>key('Delete'),'red'],['Clear',()=>key('Escape')]].forEach(([t,f,c])=>{const b=document.createElement('button');b.textContent=t;if(c)b.className=c;b.onclick=()=>{f();setTimeout(refresh,50)};bar.append(b)});bar.classList.add('on')};
 ['pointerup','keyup'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(refresh,30),true));
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()=='k'){const t=e.target;if(t&&/TEXTAREA|INPUT/.test(t.tagName)&&t.type!="range"&&t.type!="checkbox")return;e.preventDefault();e.stopPropagation();palette();return}
  if((e.ctrlKey||e.metaKey)&&e.key=='/'){e.preventDefault();e.stopPropagation();shortcutSheet()}},true);
 setTimeout(()=>showTips(false),2500);
})();
