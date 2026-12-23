/* Lucid Studio v1.24.0 - small interaction fixes. */
(function(){
 /* Ctrl/Shift-click on a card toggles it in the selection, even on text you could type in */
 addEventListener('pointerdown',e=>{
  if(e.button!=0||!(e.ctrlKey||e.metaKey||e.shiftKey))return;let b;try{b=B()}catch(x){return}
  if(!b||b.type!='board')return;const d=e.target.closest&&e.target.closest('.it');
  if(!d||e.target.closest('.grip')||e.target.closest('.tbar'))return;
  if(!(e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)))return;   /* other targets are handled by the card itself */
  const it=b.items.find(x=>x.id==d.dataset.id);if(!it)return;e.preventDefault();e.stopPropagation();selectCard(it,d,true)},true);
 /* Escape leaves the wall / door / window drawing tools of the 3D build */
 addEventListener('keydown',e=>{if(e.key!='Escape')return;try{const E=window.__build3d&&__build3d();if(E&&B().type=='build'&&/^(wall|door|win|stairs)$/.test(E.tool)){const t=document.querySelector('#tools [data-tool=select]');if(t)t.click()}}catch(x){}},true);
})();
