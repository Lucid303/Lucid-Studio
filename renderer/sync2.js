/* Lucid Studio v1.17.0 - the floor plan no longer has its own 3D viewer (the 3D build tab replaces it),
   and edits made in a linked 3D build are written back into the floor plan. */
(function(){
 /* plan is 2D only */
 try{pm='v2'}catch(e){}
 window.glInit=function(){};
 window.d3=function(){};
 const st=document.createElement('style');st.textContent='#plan #c3,#plan #c4{display:none!important}#plan{grid-template-columns:1fr!important}';document.head.append(st);
 /* every save in a linked 3D build first pushes its changes into the plan */
 const _save=window.save;
 window.save=function(){try{const b=typeof B=="function"&&B();if(!document.body.classList.contains('split')&&b&&b.type=='build'&&b.link&&window.buildTab&&buildTab.pushBack)buildTab.pushBack(b)}catch(e){console.error('plan sync',e)}return _save.apply(this,arguments)};
 try{if(B()&&B().type=='build')show()}catch(e){console.error(e)}
})();
