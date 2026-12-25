/* v1.35: Library panel gets a search bar for board names, and right-click or double-click on an empty spot opens the + menu at the cursor */
(function(){
 const $$=s=>document.querySelector(s);
 const side=$$('#side'),chips=$$('#chips'),tabsEl=$$('#tabs');if(!side||!chips||!tabsEl)return;
 const st=document.createElement('style');st.textContent='#libqw{padding:10px 8px 0;flex:none}#libqw input{width:100%;box-sizing:border-box;padding:6px 10px 6px 28px;border:1px solid var(--line);border-radius:99px;background:var(--card,transparent) url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23999%27 stroke-width=%272%27 stroke-linecap=%27round%27><circle cx=%2711%27 cy=%2711%27 r=%277%27/><path d=%27M20 20l-4-4%27/></svg>") no-repeat 9px 50%/14px;color:var(--ink);font-size:12px}body.l-icons #libqw{display:none}body.l-ah.l-icons #libqw{display:block}#chips{flex-wrap:wrap!important}';document.head.append(st);
 const box=document.createElement('div');box.id='libqw';const inp=document.createElement('input');inp.id='libq';inp.type='search';inp.placeholder='Search board names';inp.title='Search the names of your boards, 2D Builds, 3D Builds and worlds (Ctrl+Shift+F searches inside them)';box.append(inp);chips.parentNode.insertBefore(box,chips);
 window.__libq='';
 inp.oninput=()=>{window.__libq=inp.value;window.tabs()};
 inp.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'){inp.value='';window.__libq='';window.tabs();inp.blur()}};
 const P_f=()=>{try{return(JSON.parse(localStorage.getItem('lucid-layout'))||{}).f||'all'}catch(e){return'all'}};
 function applyQ(){const q=(window.__libq||'').trim().toLowerCase();if(!q)return;const f=P_f();
  tabsEl.querySelectorAll(':scope>button').forEach(e=>{const b=S.boards[+e.dataset.i];if(!b){return}const ok=(b.name||'').toLowerCase().includes(q)&&(f=='all'||f==(b.type||'board'));e.hidden=!ok});
  tabsEl.querySelectorAll('.fh').forEach(h=>{let n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('fh')){if(n.tagName=='BUTTON'&&!n.hidden)any=true;n=n.nextElementSibling}h.hidden=!any})}
 const _tabs=window.tabs;window.tabs=function(){const r=_tabs.apply(this,arguments);try{applyQ()}catch(e){}return r};
 if(inp.value)inp.value='';

 /* the + menu where you click */
 function plusAt(x,y){const nt=$$('#newtab');if(!nt||!nt.onclick)return;let got=null;const _sm=window.showMenu;window.showMenu=function(a,b,items){got=items};
  try{nt.onclick({currentTarget:{getBoundingClientRect:()=>({left:x,top:y+6})}})}finally{window.showMenu=_sm}
  if(got)window.showMenu(x,y,got)}
 const onEmpty=t=>t===side||t===tabsEl||t.id=='sidebot'||t===box;
 side.addEventListener('contextmenu',e=>{if(!onEmpty(e.target))return;e.preventDefault();plusAt(e.clientX,e.clientY)});
 side.addEventListener('dblclick',e=>{if(!onEmpty(e.target))return;e.preventDefault();plusAt(e.clientX,e.clientY)});
})();
