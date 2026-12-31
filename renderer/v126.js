/* Lucid Studio v1.26.0
   - one separator line in menus, never two in a row
   - Library: Ctrl+right-click (or Ctrl+click) selects several boards, plans, 3D builds and folders; the menu then works on all of them
   - Timeline: a Row style with a line and numbered markers; cards you put on it stay in order and you can drag them around */
(function(){
 const $=s=>document.querySelector(s);

 /* ---------- menus: no double or edge separators ---------- */
 function clean(items){
  if(!Array.isArray(items))return items;
  const out=[];
  items.forEach(it=>{if(!it)return;
   if(it.sep){if(!out.length||out[out.length-1].sep)return;out.push(it);return}
   if(it.sub)it=Object.assign({},it,{sub:clean(it.sub)});
   out.push(it)});
  while(out.length&&out[out.length-1].sep)out.pop();
  return out}
 const _sm=window.showMenu;
 function tidy(root){if(!root)return;[root,...root.querySelectorAll('div')].forEach(m=>{const ch=[...m.children],isSep=c=>c.tagName=='HR'||/(^|\s)sep(\s|$)/.test(c.className);let prev=true;ch.forEach(c=>{if(isSep(c)){if(prev)c.remove();prev=true}else prev=false});const rest=[...m.children];while(rest.length&&isSep(rest[rest.length-1]))rest.pop().remove()})}
 window.showMenu=function(x,y,items,up){const r=_sm.call(this,x,y,clean(items),up);tidy(document.getElementById('menu'));return r};
 new MutationObserver(ms=>{for(const x of ms)for(const n of x.addedNodes)if(n.nodeType==1&&n.id=='menu')tidy(n)}).observe(document.body,{childList:true});

 /* ---------- Library multi-select ---------- */
 const css=document.createElement('style');css.textContent=`
  #tabs>button.msel,#tabs .fh.msel{outline:2px solid var(--acc,#2a6fdb);outline-offset:-2px;background:var(--acs,rgba(42,111,219,.14))!important}`;
 document.head.append(css);
 const sel=new Set();
 const tabsEl=$('#tabs');
 const keyOf=el=>{if(!el)return null;if(el.classList.contains('fh'))return 'f:'+el.dataset.f;const b=S.boards[+el.dataset.i];return b?'b:'+b.id:null};
 const paint=()=>document.querySelectorAll('#tabs>button,#tabs .fh').forEach(el=>{const k=keyOf(el);el.classList.toggle('msel',!!k&&sel.has(k))});
 const toggle=k=>{sel.has(k)?sel.delete(k):sel.add(k);paint();try{stat(sel.size?sel.size+' selected in the Library (right-click for actions, Esc to clear)':'')}catch(e){}};
 const _tabs=window.tabs;window.tabs=function(){const r=_tabs.apply(this,arguments);try{paint()}catch(e){}return r};
 const rowOf=t=>t.closest&&t.closest('#tabs>button, #tabs .fh');
 tabsEl.addEventListener('contextmenu',ev=>{const el=rowOf(ev.target);if(!el)return;const k=keyOf(el);if(!k)return;
  if(ev.ctrlKey||ev.metaKey){ev.preventDefault();ev.stopImmediatePropagation();toggle(k);return}
  if(sel.size>1&&sel.has(k)){ev.preventDefault();ev.stopImmediatePropagation();bulkMenu(ev);return}
  if(sel.size){sel.clear();paint()}},true);
 tabsEl.addEventListener('click',ev=>{if(!(ev.ctrlKey||ev.metaKey))return;const el=rowOf(ev.target);if(!el)return;const k=keyOf(el);if(!k)return;ev.preventDefault();ev.stopImmediatePropagation();toggle(k)},true);
 addEventListener('keydown',e=>{if(e.key=='Escape'&&sel.size&&!document.querySelector('.mback')){sel.clear();paint()}},true);

 const boardsSel=()=>S.boards.filter(b=>sel.has('b:'+b.id));
 const foldersSel=()=>(S.folders||[]).filter(f=>sel.has('f:'+f.id));
 const touch=b=>{b.mt=Date.now()};
 const done=()=>{sel.clear();save();tabs()};
 function pickCol(init,cb){if(typeof colorDialog=='function')colorDialog(init||'#4f6bd8',cb);else{const i=document.createElement('input');i.type='color';i.value=init||'#4f6bd8';i.onchange=()=>cb(i.value);i.click()}}
 function pickImg(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);cb(c.toDataURL('image/jpeg',.85))};im.src=r.result};r.readAsDataURL(f)};i.click()}
 function moveSel(fid){boardsSel().forEach(b=>{if(fid)b.fid=fid;else delete b.fid;touch(b)});if(fid){const f=(S.folders||[]).find(x=>x.id==fid);if(f)f.open=true}done()}
 async function delSel(){const B1=boardsSel(),F1=foldersSel(),n=B1.length+F1.length;
  const msg='Delete '+(B1.length?B1.length+' board'+(B1.length>1?'s':''):'')+(B1.length&&F1.length?' and ':'')+(F1.length?F1.length+' folder'+(F1.length>1?'s':''):'')+'?'+(F1.length?' Boards inside a deleted folder stay in the Library unless they are selected too.':'')+' This cannot be undone.';
  if(!(await askYes(msg,'Delete '+n+' items')))return;
  const curId=B()&&B().id,gone=new Set(B1.map(b=>b.id)),fg=new Set(F1.map(f=>f.id));
  S.boards.forEach(b=>{if(b.fid&&fg.has(b.fid)&&!gone.has(b.id)){delete b.fid;touch(b)}});
  S.folders=(S.folders||[]).filter(f=>!fg.has(f.id));
  S.boards=S.boards.filter(b=>!gone.has(b.id));S.boards.forEach(b=>{if(b.items)b.items=b.items.filter(x=>!(x.t=='bl'&&gone.has(x.target)))});
  if(!S.boards.length)S.boards.push({id:uid(),name:'Ideas',type:'board',items:[]});
  const ci=S.boards.findIndex(b=>b.id==curId);S.cur=ci>=0?ci:0;sel.clear();save();show()}
 function bulkMenu(ev){
  const B1=boardsSel(),F1=foldersSel(),n=B1.length+F1.length,F=S.folders||[];
  const it=[{h:n+' selected'}];
  if(B1.length)it.push({t:'Move to folder',sub:[...F.map(f=>({t:f.name,f:()=>moveSel(f.id)})),...(F.length?[{sep:1}]:[]),{t:'New folder...',f:async()=>{const nm=await askText('Folder name','New project');if(!nm)return;const f={id:uid(),name:nm,open:true};(S.folders=S.folders||[]).push(f);moveSel(f.id)}},{t:'Take out of folders',f:()=>moveSel(null)}]});
  it.push({t:'Change icon color...',f:()=>pickCol(null,c=>{B1.forEach(b=>{b.icon={c};touch(b)});F1.forEach(f=>{f.c=c;delete f.img});done()})},
          {t:'Use an image as icon...',f:()=>pickImg(d=>{B1.forEach(b=>{b.icon={img:d};touch(b)});F1.forEach(f=>{f.img=d});done()})},
          {t:'Reset icons',f:()=>{B1.forEach(b=>{delete b.icon;touch(b)});F1.forEach(f=>{delete f.c;delete f.img});done()}});
  if(B1.length)it.push({sep:1},{t:'Duplicate',f:()=>{try{lvSync()}catch(e){}B1.forEach(b=>{const c=JSON.parse(JSON.stringify(b));c.id=uid();c.name+=' copy';(c.items||[]).forEach(x=>{delete x.gdoc;delete x.last});S.boards.splice(S.boards.indexOf(b)+1,0,c)});done()}},
   {t:'Export selected (.json)',f:()=>{try{lvSync()}catch(e){}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({lucid:1,boards:B1},null,1)],{type:'application/json'}));a.download='Lucid-boards-'+B1.length+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}});
  it.push({sep:1},{t:'Clear selection',f:()=>{sel.clear();paint()}},{t:'Delete '+n+' selected',f:delSel,danger:1});
  showMenu(ev.clientX,ev.clientY,it)}
 /* a file with several boards imports them all */
 const _ib=window.importBoardFile;
 window.importBoardFile=function(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());const L=j.boards||(j.board?[j.board]:[]);if(!L.length)throw 0;L.forEach(nb=>{if(!nb||!nb.type)throw 0;nb.id=uid();nb.name=(nb.name||'Board')+' (imported)';delete nb.fid;S.boards.push(nb)});S.cur=S.boards.length-1;save();show()}catch(e){alert('That is not a Lucid board file.')}};f.click()};
})();
