/* Lucid Studio v1.14.8 - search everything, restore from dated backups, drive watch, phone view export */
(function(){
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ');
 /* ---------- search everything ---------- */
 function texts(it){const a=[it.text,it.title,it.name,it.caption,it.kind,strip(it.html),(it.tags||[]).join(' '),it.fields?Object.entries(it.fields).map(([k,v])=>k+' '+v).join(' '):'',(it.items||[]).map(x=>x.t).join(' '),(it.rows||[]).map(r=>r.join(' ')).join(' ')];return a.filter(Boolean).join(' ')}
 function runSearch(q){q=q.trim().toLowerCase();const R=[];if(!q)return R;
  S.boards.forEach((b,bi)=>{const nm=b.name||'Board';if(nm.toLowerCase().includes(q))R.push({bi,l:nm,s:'Board name'});
   (b.items||[]).forEach(it=>{const t=texts(it);const i=t.toLowerCase().indexOf(q);if(i>=0)R.push({bi,id:it.id,l:(it.name||it.title||it.text||it.t||'').toString().slice(0,60)||it.t,s:'...'+t.slice(Math.max(0,i-25),i+55).replace(/\s+/g,' ')+'...',t:it.t})});
   (b.lv||[b]).forEach((lv,li)=>{(lv.labels||[]).forEach(l=>{if(String(l.t||'').toLowerCase().includes(q))R.push({bi,l:l.t,s:'Room label',t:'label'})});(lv.furn||[]).forEach(f=>{if(String(f.k||'').toLowerCase().includes(q))R.push({bi,l:f.k,s:'Furniture',t:'furn'})})});
   (b.ents||[]).forEach(e=>{const t=Object.values(e).filter(v=>typeof v=='string').concat(Object.values(e.fields||{}),e.tags||[]).join(' ');const i=t.toLowerCase().indexOf(q);if(i>=0)R.push({bi,l:e.name||'Entry',s:'...'+t.slice(Math.max(0,i-25),i+55)+'...',t:'entry'})})});
  return R.slice(0,200)}
 function searchAll(){const M=modal('Search everything','560px');const inp=ek('input',{placeholder:'Search every board, card, entry, floor plan label...',type:'search'},M.body);inp.style.cssText='width:100%;font-size:16px;padding:10px';
  const out=ek('div',{},M.body);out.style.cssText='max-height:55vh;overflow:auto;margin-top:8px';
  const go=r=>{M.close();S.cur=r.bi;save();show();setTimeout(()=>{const s=document.getElementById('srch');if(s&&r.id){s.value=inp.value;s.oninput&&s.oninput();s.dispatchEvent(new Event('input'))}},80)};
  const upd=()=>{out.innerHTML='';const R=runSearch(inp.value);if(!inp.value.trim())return;if(!R.length)return void(out.textContent='Nothing found.');
   R.forEach(r=>{const d=ek('div',{},out);d.style.cssText='padding:8px;border-radius:8px;cursor:pointer';d.onmouseenter=()=>d.style.background='var(--acs,#e8f1fb)';d.onmouseleave=()=>d.style.background='';
    d.innerHTML='<b>'+esc(r.l)+'</b> <span style="color:var(--mut);font-size:12px">in '+esc(S.boards[r.bi].name||'Board')+(r.t?' ('+esc(r.t)+')':'')+'</span><div style="font-size:12px;color:var(--mut)">'+esc(r.s)+'</div>';d.onclick=()=>go(r)})};
  inp.oninput=upd;inp.focus();setTimeout(()=>inp.focus(),50)}
 window.searchAll=searchAll;
 addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&(e.key=='F'||e.key=='f')){e.preventDefault();(window.searchAll||searchAll)()}},true);
 /* header button */
 const addBtn=()=>{if(document.getElementById('sall'))return;const s=document.getElementById('srch');if(!s)return;const b=document.createElement('button');b.id='sall';b.textContent='Search all';b.title='Search every board (Ctrl+Shift+F)';b.onclick=()=>(window.searchAll||searchAll)();s.after(b)};
 /* ---------- restore from dated backups ---------- */
 async function restorePicker(){if(!window.api)return false;const L=await api.listBackups();if(!L.length){alert('No backups found. Click Backup drive and choose the folder first.');return true}
  const M=modal('Restore a backup','520px');ek('div',{textContent:'Pick a copy to load. This replaces everything in the app (your current data is kept as one more backup first).'},M.body).style.cssText='font-size:12px;color:var(--mut);margin-bottom:8px';
  L.forEach(f=>{const r=ek('div',{className:'row'},M.body);r.style.cssText='justify-content:space-between;padding:6px 0';ek('span',{textContent:(f.name=='studio-latest.json'?'Latest copy':new Date(f.time).toLocaleString())+'  ('+Math.round(f.size/1024)+' KB)'},r);
   ek('button',{textContent:'Restore',onclick:async()=>{const t=await api.restoreFile(f.name);if(!t)return alert('Could not read that backup.');try{const d=JSON.parse(t);if(!d.boards)throw 0;await api.backup(JSON.stringify(S));S=d;S.cur=0;save();show();M.close();stat('Restored '+f.name)}catch(e){alert('That backup file is damaged.')}}},r)});
  ek('button',{textContent:'Close',onclick:M.close},M.foot);return true}
 const rb=document.getElementById('rest');if(rb&&window.api){const old=rb.onclick;rb.onclick=()=>{restorePicker()}}
 /* ---------- watch the backup drive ---------- */
 let last=null;async function watch(){if(!window.api)return;try{const d=await api.driveState();const st=!d.set?'none':d.ok?'ok':'gone';
   if(st!=last){if(st=='gone'){stat('Backup drive not found - plug it in',1);if(last)try{window.__driveToast&&0}catch(e){}}else if(st=='ok'&&last=='gone'){backup()}last=st}}catch(e){}}
 if(window.api){setInterval(watch,4000);setTimeout(watch,1500)}
 /* ---------- phone view ---------- */

 /* buttons */
 const mk=()=>{addBtn();if(document.getElementById('more'))return;const f=[...document.querySelectorAll('button')].find(b=>b.textContent=='Fit');if(!f)return;const b=document.createElement('button');b.id='more';b.textContent='More \u25BE';b.onclick=()=>{const r=b.getBoundingClientRect();showMenu(r.left,r.bottom+2,(window.moreItems||[]).map(x=>x))};f.after(b)};
 window.moreItems=[];
 setInterval(mk,2500);mk();
})();
