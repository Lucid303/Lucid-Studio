/* Lucid Studio v1.19.0 - floor plan toolbar with icons (same look as the 3D build toolbar). */
(function(){
 if(typeof LI!='function')return;
 const MAP={'+':['plus','Add','Add something'],Select:['select','Select','Select and move things'],Floors:['levels','Floors','Show, hide, rename and fade floors'],Stairs:['stairs','Stairs','Place a staircase'],Import:['import','Import','Import a picture, a Space Planner file or a DXF drawing'],Export:['export','Export','Export this plan as CAD, vector or picture'],Wall:['wall','Wall','Draw walls'],Door:['door','Door','Place a door on a wall'],Window:['window','Window','Place a window on a wall'],
  Label:['label','Label','Add a text label'],Erase:['erase','Erase','Erase walls, doors and furniture'],'Turn (R)':['rotate','Turn','Turn the piece 90\u00B0 before you place it (R)'],Move:['move','Move','Move tool: drag to move the selection in steps (set the step below)'],Scale:['scale','Scale','Scale tool: drag away from or toward the middle of the selection'],Rotate:['rotate','Rotate','Rotate tool: drag around the middle of the selection'],World:['space','World','World: snap to the world grid. Click for Local'],Local:['space','Local','Local: step from where you picked the item up. Click for World'],Group:['group','Group','Group the selected furniture'],Ungroup:['ungroup','Ungroup','Ungroup'],
  'Save as my furniture':['star','Save piece','Save the selected furniture to your own list'],'Remove saved...':['del','Saved...','Remove a saved piece'],'Colors...':['color','Colors','Change furniture colors'],Undo:['undo','Undo','Undo (Ctrl+Z)'],'Import image':['image','Blueprint','Import a picture to trace or copy another blueprint'],
  'Edit blueprint image':['image','Edit image','Paint on the blueprint picture']};
 const dress=(b,ic,lb,tip)=>{const on=b.classList.contains('on');b.className='rbn'+(on?' on':'');b.innerHTML=LI(ic)+'<span class="lb">'+lb+'</span>';b.title=tip||lb;b.style.cssText=''};
 function plan(){const t=document.getElementById('tools');if(!t)return;
  [...t.children].forEach(n=>{
   if(n.tagName=='BUTTON'){const k=n.textContent.trim();if(MAP[k])dress(n,...MAP[k]);else if(/^Furniture:/.test(k)){dress(n,'furniture',k.replace(/^Furniture:\s*/,'').replace(/\s*\u25BE/,'')+' \u25BE','Choose a piece of furniture to place')}}
   else if(n.classList&&n.classList.contains('sep')){n.className='rsep';n.style.cssText=''}
   else if(n.classList&&n.classList.contains('hint')){const h=n.textContent;n.remove();const b=document.createElement('button');b.className='rbn';b.innerHTML=LI('help')+'<span class="lb">Help</span>';b.title=h;b.onclick=()=>alert(h);t.append(b)}
   else if(n.tagName=='SELECT'){const w=document.createElement('div');w.className='rgrp';const isRoof=/Roof/.test(n.textContent);w.innerHTML='<span style="display:flex;align-items:center;gap:5px">'+LI(isRoof?'roof':'levels')+(isRoof?'Roof':'Floor')+'</span>';n.title=isRoof?'Roof style':'Which floor you are drawing on';n.before(w);w.append(n)}
   else if(n.tagName=='LABEL'&&/transparency/i.test(n.textContent)){const r=n.querySelector('input');n.className='rgrp';n.title='Fade the floors below (see through to the level underneath)';[...n.childNodes].forEach(c=>{if(c.nodeType==3)c.remove()});n.insertAdjacentHTML('afterbegin','<span style="display:flex;align-items:center;gap:5px">'+LI('opacity')+'See-through</span>');if(r)n.append(r)}});
  /* the big hint paragraph moves to the end */
  }
 const _t=window.tools;window.tools=function(){const r=_t.apply(this,arguments);try{if(B()&&B().type=='plan')plan()}catch(e){console.error(e)}return r};
})();
