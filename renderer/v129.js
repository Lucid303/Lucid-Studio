/* Lucid Studio v1.29.0: nicer scroll bars everywhere */
(function(){
 const css=document.createElement('style');css.id='lucid-scroll';css.textContent=`
 ::-webkit-scrollbar{width:12px;height:12px;background:transparent}
 ::-webkit-scrollbar-track{background:transparent;margin:3px}
 ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink,#888) 26%,transparent);border-radius:99px;border:3px solid transparent;background-clip:padding-box;min-height:36px;min-width:36px;transition:background-color .15s}
 ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--ink,#888) 48%,transparent);border-width:2.5px;background-clip:padding-box}
 ::-webkit-scrollbar-thumb:active{background:var(--acc,#2a6fdb);background-clip:padding-box}
 ::-webkit-scrollbar-button{display:none;width:0;height:0}
 ::-webkit-scrollbar-corner{background:transparent}
 textarea::-webkit-scrollbar,.it ::-webkit-scrollbar{width:9px;height:9px}`;
 document.head.append(css);
})();
