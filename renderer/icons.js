/* Lucid Studio v1.19.0 - small line icons for the floor plan and 3D build toolbars. */
(function(){
 const P={
  select:'<path d="M5 3l13 7-6 2-2.5 6z"/>',
  move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  scale:'<rect x="4" y="10" width="10" height="10" rx="1"/><path d="M14 10l6-6M15 4h5v5"/>',
  rotate:'<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>',
  space:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3.5 3.5 3.5 12.5 0 16M12 4c-3.5 3.5-3.5 12.5 0 16"/>',
  panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16M18 9h0"/>',
  mesh:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/><path d="M8 5.2l8 4.6"/>',
  part:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  material:'<circle cx="12" cy="12" r="8"/><path d="M8 9.5a5 5 0 0 1 4-3.3M16 16l-1.5 1"/>',
  color:'<path d="M12 3a9 9 0 1 0 0 18c1.3 0 1.7-1 1.3-1.9-.4-1 .2-2.1 1.4-2.1H17a4 4 0 0 0 4-4c0-5-4-10-9-10z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
  group:'<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 2.2"/><rect x="7" y="7" width="4.5" height="4.5"/><rect x="12.5" y="12.5" width="4.5" height="4.5"/>',
  ungroup:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M14 7h3a2 2 0 0 1 2 2v1M10 17H7a2 2 0 0 1-2-2v-1"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  union:'<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  intersect:'<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/><path d="M12 7.2a5.5 5.5 0 0 1 0 9.6 5.5 5.5 0 0 1 0-9.6z" fill="currentColor"/>',
  negate:'<mask id="ngm"><rect width="24" height="24" fill="#fff" stroke="none"/><circle cx="14.5" cy="12" r="6.9" fill="#000" stroke="none"/></mask><circle cx="9.5" cy="12" r="6.5" mask="url(#ngm)"/><circle cx="14.5" cy="12" r="5.5" stroke="#e5533d" stroke-dasharray="2.6 2.6"/>',
  separate:'<circle cx="7.5" cy="12" r="4.5"/><circle cx="16.5" cy="12" r="4.5"/><path d="M12 8v8" stroke-dasharray="2 2"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  paste:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 12h6M9 16h4"/>',
  duplicate:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3M6.5 9.5v3M5 11h3"/>',
  del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
  snap:'<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>',
  view:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  house:'<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  human:'<circle cx="12" cy="5" r="2.6"/><path d="M8 21v-7l-1.5-4.5a2 2 0 0 1 2-2.6h7a2 2 0 0 1 2 2.6L16 14v7M12 13v8"/>',
  ruler:'<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="M7 14l2 2M10 11l1.5 1.5M13 8l2 2"/>',
  export:'<path d="M12 3v12M7 8l5-5 5 5M4 17v3h16v-3"/>',
  import:'<path d="M12 15V3M7 10l5 5 5-5M4 17v3h16v-3"/>',
  stairs:'<path d="M3 20h5v-5h5v-5h5V5h3"/>',
  toolbox:'<path d="M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2"/>',
  savepiece:'<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
  wall:'<path d="M3 20V5h18v15zM3 10h18M3 15h18M9 5v5M15 5v5M12 10v5M6 15v5M18 15v5"/>',
  door:'<path d="M6 21V4h9l3 2v15M4 21h16"/><circle cx="13" cy="13" r=".8" fill="currentColor"/>',
  window:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M12 4v16M4 12h16"/>',
  furniture:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 14a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v4H3zM6 18v2M18 18v2"/>',
  label:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  erase:'<path d="M7 21h12M5 15l8-8a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3l-6 6H8z"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
  levels:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  roof:'<path d="M2 12l10-8 10 8M5 10v10h14V10"/>',
  star:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  opacity:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M12 8v10" opacity=".5"/>',
  block:'<rect x="4" y="4" width="16" height="16" rx="2"/>',ball:'<circle cx="12" cy="12" r="8"/>',cyl:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>',
  wedge:'<path d="M4 18h16V6zM4 18"/>',cwedge:'<path d="M5 19h14l-5-9zM5 19V5l9 5z"/>',cone:'<path d="M12 4L5 19h14zM5 19c0 1.5 3 2 7 2s7-.5 7-2"/>',
  union3:'<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',poly:'<path d="M12 3l8 6-3 11H7L4 9z"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',model:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18M10.6 5.2A9.7 9.7 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.7A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4.2-1"/>'};
 window.LI=(k,cls)=>'<svg class="li'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(P[k]||P.block)+'</svg>';
 window.LI.has=k=>!!P[k];
 const css=document.createElement('style');css.textContent=`
 .li{width:20px;height:20px;flex:none;display:block}
 #tools:not(.tb){flex-wrap:wrap;align-items:center;row-gap:2px}
 #tools:not(.tb)>*{flex:none}
 #tools .rbn.sm{min-width:40px;padding:5px!important}#tools .rbn.sm .lb{display:none}
 #tools .rbn{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:54px;height:54px;padding:5px 7px!important;border-radius:10px!important;border-color:transparent!important;background:transparent!important}
 #tools .rbn:hover{background:rgba(127,127,127,.16)!important}
 #tools .rbn.on{background:var(--acs,#e8f1fb)!important;color:var(--acc);border-color:var(--acc)!important}
 #tools .rbn span.lb{font-size:11px;line-height:12px;white-space:nowrap;max-width:76px;overflow:hidden;text-overflow:ellipsis;color:inherit;opacity:.85}
 #tools .rbn .li{width:22px;height:22px}
 #tools .rsep{width:1px;align-self:stretch;margin:6px 5px;background:var(--line);flex:none}
 #tools .rbn.big{min-width:58px}
 #tools label.rbn{cursor:pointer;position:relative}
 #tools label.rbn input[type=color]{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;padding:0;border:0}
 #tools .rbn .cbar{width:22px;height:4px;border-radius:2px;margin-top:-1px}
 #tools select,#tools input[type=range]{align-self:center}
 #tools .rgrp{display:flex;flex-direction:column;justify-content:center;gap:2px;font-size:11px;color:var(--mut);align-self:center}
 `;document.head.append(css);
})();
