/* Lucid Studio v1.20.0 - questions and messages are pop-ups inside the app (same look as everything else). */
(function(){
 const mk=(title,wide,body)=>{const M=modal(title||'Lucid Studio',wide||'420px');M.back.style.zIndex=100000;body&&body(M);return M};
 const msgEl=(M,t)=>{const p=document.createElement('div');p.textContent=String(t==null?'':t);p.style.cssText='white-space:pre-wrap;line-height:20px;margin-bottom:12px;word-break:break-word';M.body.append(p);return p};
 const btn=(M,t,cls,f)=>{const b=document.createElement('button');b.textContent=t;if(cls)b.className=cls;b.onclick=f;M.foot.append(b);return b};
 /* the usual Close button in the title bar is not needed here */
 const bare=M=>{const x=M.box.querySelector('h3 button');if(x)x.remove()};
 window.askText=function(msg,def,title){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;document.removeEventListener('keydown',key,true);M.close();res(v)};
  const M=mk(title);bare(M);msgEl(M,msg);const i=document.createElement('input');i.value=def==null?'':def;i.style.cssText='width:100%;box-sizing:border-box';M.body.append(i);
  btn(M,'Cancel','',()=>fin(null));btn(M,'OK','on',()=>fin(i.value));
  const key=e=>{if(e.key=='Escape'){e.preventDefault();e.stopPropagation();fin(null)}else if(e.key=='Enter'&&document.activeElement==i){e.preventDefault();e.stopPropagation();fin(i.value)}};document.addEventListener('keydown',key,true);
  M.back.onpointerdown=e=>{if(e.target==M.back)fin(null)};setTimeout(()=>{i.focus();i.select()},30)})};
 window.askYes=function(msg,title){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;document.removeEventListener('keydown',key,true);M.close();res(v)};
  const M=mk(title);bare(M);msgEl(M,msg);const bad=/\b(delete|remove|empty|replace|permanently)\b/i.test(String(msg));
  btn(M,'Cancel','',()=>fin(false));const ok=btn(M,bad?(/replace/i.test(msg)?'Replace':'Delete'):'OK',bad?'danger on':'on',()=>fin(true));
  const key=e=>{if(e.key=='Escape'){e.preventDefault();e.stopPropagation();fin(false)}else if(e.key=='Enter'){e.preventDefault();e.stopPropagation();fin(true)}};document.addEventListener('keydown',key,true);
  M.back.onpointerdown=e=>{if(e.target==M.back)fin(false)};setTimeout(()=>ok.focus(),30)})};
 window.alert=function(msg){let done=false;const fin=()=>{if(done)return;done=true;document.removeEventListener('keydown',key,true);M.close()};
  const M=mk('Lucid Studio');bare(M);msgEl(M,msg);const ok=btn(M,'OK','on',fin);const key=e=>{if(e.key=='Escape'||e.key=='Enter'){e.preventDefault();e.stopPropagation();fin()}};document.addEventListener('keydown',key,true);
  M.back.onpointerdown=e=>{if(e.target==M.back)fin()};setTimeout(()=>ok.focus(),30)};
 window.prompt=(m,d)=>{console.warn('prompt() is not used any more');return null};window.confirm=()=>false;
})();

/* ---- v1.20.0: uniform menus (Delete always last) and red delete text ---- */
(function(){
 const DEL=/^(delete|remove|empty|clear)\b/i,strong=/^delete\b/i;
 const _sm=window.showMenu;
 window.showMenu=function(x,y,items,up){
  try{const arr=(items||[]).filter(Boolean),del=arr.filter(i=>i.t&&strong.test(i.t)&&!i.sub);
   if(del.length){const rest=arr.filter(i=>!del.includes(i));while(rest.length&&rest[rest.length-1].sep)rest.pop();items=[...rest,{sep:1},...del]}}catch(e){}
  return _sm.call(this,x,y,items,up)};
 const st=document.createElement('style');st.textContent='.dng,.dng *{color:var(--danger,#c0392b)!important}';document.head.append(st);
 const mark=root=>{(root.querySelectorAll?root.querySelectorAll('button'):[]).forEach(b=>{if(!b.dataset.dg){b.dataset.dg=1;const t=(b.textContent||'').trim();if(DEL.test(t)||/^delete\b/i.test(t.replace(/^[^\w]+/,'')))b.classList.add('dng')}})};
 new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType==1){if(n.tagName=='BUTTON'){n.dataset.dg='';mark(n.parentNode||n)}else mark(n)}}))).observe(document.body,{childList:true,subtree:true});
 mark(document);
})();

/* ---- Settings: same size and tab-bar position in every section ---- */
(function(){
 const _os=window.openSettings;
 window.openSettings=function(){const r=_os.apply(this,arguments);const bar=document.querySelector('.modal .stabs');if(bar){const box=bar.parentNode;box.style.height='min(640px,88vh)';box.style.width='min(720px,94vw)';bar.style.flex='none';bar.style.flexWrap='nowrap';const b=box.querySelector('.mbody');if(b)b.style.flex='1';
  const order=['appearance','ctrls','backup','acc','updates','ver'];[...bar.children].sort((a,b)=>order.indexOf(a.dataset.k)-order.indexOf(b.dataset.k)).forEach(x=>bar.append(x))}
  return r};
})();

/* ---- right-click on a misspelled word shows spelling suggestions; anywhere else in text still opens the card menu ---- */
(function(){
 if(!(window.api&&api.onCtxNormal))return;
 const editable=t=>t&&t.closest&&t.closest('.it')&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&/^(text|search|)$/.test(t.type))||t.isContentEditable);
 addEventListener('contextmenu',e=>{if(window.__ctxPass||!editable(e.target))return;e.stopImmediatePropagation()},true);
 api.onCtxNormal(p=>{const el=document.elementFromPoint(p.x,p.y);if(!el)return;window.__ctxPass=true;try{el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:p.x,clientY:p.y,button:2}))}finally{window.__ctxPass=false}});
})();

/* ---- search bars sit on the center line of the screen, whatever the side panels are doing ---- */
(function(){
 const st=document.createElement('style');
 st.textContent='html:not(.pane) body[data-bt=board] #srch,html:not(.pane) body[data-bt=world] #srch{position:fixed!important;left:50%!important;top:56px!important;transform:translateX(-50%)!important;margin:0!important;width:min(340px,26vw)!important;text-align:center!important;z-index:6}#gsrch,#srch{text-align:center!important}#srch::placeholder{text-align:center}';
 document.head.append(st);
 const mark=()=>{try{document.body.dataset.bt=B().type}catch(e){}};
 const _sh=window.show;window.show=function(){const r=_sh.apply(this,arguments);mark();return r};
 mark();
})();
