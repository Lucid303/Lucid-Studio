/* v1.36: what Claude can do through the connector. Lucid Studio's main process calls window.__connector(op,args)
   when the Claude Desktop extension asks for something. Everything works on the studio data (S) so the screen,
   saving, backups and undo copies behave exactly as if you had made the change yourself. */
(function(){
 const clone=o=>JSON.parse(JSON.stringify(o)),str=v=>v==null?'':String(v);
 const clip=(t,n)=>{t=str(t);return t.length>n?t.slice(0,n)+'...':t};
 const rid=()=>Math.random().toString(36).slice(2,9)+Math.random().toString(36).slice(2,5);
 const TYPES=['board','plan','world','build'];
 const typeName=b=>b.type||'board';
 function findBoard(ref){
  if(ref==null||ref==='')throw new Error('Say which board (its name or id). Use lucid_list_boards to see them.');
  ref=str(ref).trim();if(/^(current|this|open)$/i.test(ref)&&B())return B();
  let b=S.boards.find(x=>x.id===ref);if(b)return b;
  const q=ref.toLowerCase();let L=S.boards.filter(x=>str(x.name).toLowerCase()===q);
  if(!L.length)L=S.boards.filter(x=>str(x.name).toLowerCase().includes(q));
  if(L.length===1)return L[0];
  if(!L.length)throw new Error('No board called "'+ref+'". Boards: '+S.boards.map(x=>x.name).slice(0,25).join(', '));
  throw new Error('"'+ref+'" matches several boards ('+L.map(x=>x.name+' ['+x.id+']').join(', ')+'). Use the id.')}
 const isCur=b=>B()&&B().id===b.id;
 const levelOf=p=>p.lv?p.lv[Math.min(p.cl||0,p.lv.length-1)]:p;
 function refresh(b,what){try{save()}catch(e){}if(isCur(b)){try{if(b.type==='plan'){const l=levelOf(b);b.walls=l.walls;b.labels=l.labels;b.furn=l.furn;b.polys=l.polys||b.polys}show()}catch(e){console.warn(e)}}
  try{if(what&&window.toastMsg)toastMsg('Claude: '+what)}catch(e){}}
 const colorOf=c=>{if(!c)return null;c=str(c).trim();if(/^#[0-9a-f]{3,8}$/i.test(c))return c;const n=(window.COLN||[]).find(x=>x[0].toLowerCase()===c.toLowerCase());return n?n[1]:null};
 const folderName=b=>{const f=(S.folders||[]).find(x=>x.id===b.fid);return f?f.name:''};

 /* ---------- reading ---------- */
 function cardInfo(i){const o={id:i.id,type:i.t,x:Math.round(i.x),y:Math.round(i.y),w:Math.round(i.w||0),h:Math.round(i.h||0)};
  if(i.t==='todo'){o.title=str(i.text);o.items=(i.items||[]).map(x=>({text:str(x.t),done:!!x.d}))}
  else if(i.t==='table')o.rows=i.rows;
  else if(i.t==='doc'){o.title=str(i.title);o.text=clip(i.text,4000)}
  else if(i.t==='entry'){o.name=str(i.name);o.kind=str(i.kind);o.tags=i.tags||[];o.fields=i.fields||{}}
  else if(i.t==='color')o.hex=i.hex;
  else if(i.t==='bl')o.opens=str(i.target);
  else if(i.t==='img'||i.t==='draw'||i.t==='file'||i.t==='audio'||i.t==='video'){o.name=str(i.name||i.title||'');}
  else o.text=clip(i.text,4000);
  if(i.c&&i.t!=='color')o.color=i.c;if(i.col)o.inColumn=i.col;return o}
 function readBoard(b,lim){
  const base={id:b.id,name:b.name,type:typeName(b),folder:folderName(b)||undefined};
  if(b.type==='world'||b.type==='board'&&false){}
  if(b.type==='world'){return{...base,entries:(b.ents||[]).slice(0,lim).map(e=>({id:e.id,type:e.type,name:e.name,bio:clip(e.bio,3000),tags:e.tags||[],fields:e.fields||{},x:Math.round(e.x),y:Math.round(e.y)})),links:(b.links||[]).map(l=>({from:l.a,to:l.b,label:l.t||''})),total:(b.ents||[]).length}}
  if(b.type==='plan'){const lv=b.lv||[b];return{...base,floors:lv.map((l,i)=>({name:l.n||('Floor '+(i+1)),current:(b.cl||0)===i,walls:(l.walls||[]).filter(w=>!w.k||w.k==='w').length,doorsAndWindows:(l.walls||[]).filter(w=>w.k==='d'||w.k==='n').length,openings:(l.walls||[]).filter(w=>w.k==='d'||w.k==='n').map(w=>({id:w.id,kind:w.k==='d'?'door':'window',from:w.a,to:w.b,open_degrees:w.open||0,hinge:w.hg==='r'?'right':'left',swing_side:w.sw||'a'})).concat((l.polys||[]).filter(q=>(q.k==='d'||q.k==='n')&&q.p).map(q=>({id:q.id,kind:q.k==='d'?'door':'window',at:[Math.round(q.p.reduce((s,c)=>s+c[0],0)/q.p.length*100)/100,Math.round(q.p.reduce((s,c)=>s+c[1],0)/q.p.length*100)/100],open_degrees:q.open||0,hinge:q.hg==='r'?'right':'left',swing_side:q.sw||'a'}))).slice(0,80),rooms:(l.polys||[]).filter(q=>q.k==='r').map(q=>q.n||'Room'),furniture:(l.furn||[]).map(f=>({id:f.id,name:f.k,x:f.x,y:f.y,w:f.w,d:f.d,h:f.h,rotation:f.r||0})),labels:(l.labels||[]).map(x=>({text:x.t,x:x.x,y:x.y}))})),units:'metres'}}
  if(b.type==='build'){const ps=(b.parts||[]);return{...base,linkedToPlan:!!b.link,folders:(b.folders||[]).map(f=>({id:f.id,name:f.name,parent:f.parent||null})),parts:ps.filter(p=>!p.gen).slice(0,lim).map(p=>({id:p.id,name:p.name,shape:p.shape,position:p.pos,size:p.size,rotation:p.rot,color:p.color,material:p.mat,hidden:!!p.hide,folder:(p.folder&&(b.folders||[]).find(f=>f.id===p.folder)||{}).name})),partsFromFloorPlan:ps.filter(p=>p.gen).length,units:'metres'}}
  return{...base,cards:(b.items||[]).slice(0,lim).map(cardInfo),connectors:(b.lines||[]).filter(l=>l.a&&l.b).map(l=>({from:l.a,to:l.b,label:l.t||''})),totalCards:(b.items||[]).length}}
 function summary(b){if(b.type==='world')return(b.ents||[]).length+' entries';if(b.type==='plan')return((b.lv||[b]).length)+' floor(s)';if(b.type==='build')return(b.parts||[]).filter(p=>!p.gen).length+' parts';return(b.items||[]).length+' cards'}
 function search(q){q=str(q).trim().toLowerCase();if(!q)throw new Error('Give some text to search for.');const hits=[],add=(b,kind,id,txt)=>{if(hits.length<60)hits.push({board:b.name,boardId:b.id,kind,id,text:clip(txt,160)})};
  S.boards.forEach(b=>{if(str(b.name).toLowerCase().includes(q))add(b,'board',b.id,b.name);
   if(b.type==='world')(b.ents||[]).forEach(e=>{const t=[e.name,e.bio,(e.tags||[]).join(' '),Object.values(e.fields||{}).join(' ')].join(' | ');if(t.toLowerCase().includes(q))add(b,'entry',e.id,e.name+': '+str(e.bio))});
   else if(b.type==='plan')(b.lv||[b]).forEach(l=>{(l.labels||[]).forEach(x=>{if(str(x.t).toLowerCase().includes(q))add(b,'label','',x.t)});(l.furn||[]).forEach(f=>{if(str(f.k).toLowerCase().includes(q))add(b,'furniture',f.id||'',f.k)})});
   else if(b.type==='build')(b.parts||[]).forEach(p=>{if(!p.gen&&str(p.name).toLowerCase().includes(q))add(b,'part',p.id,p.name)});
   else(b.items||[]).forEach(i=>{const t=[i.text,i.title,i.name,i.kind,(i.tags||[]).join(' '),(i.items||[]).map(x=>x.t).join(' '),(i.rows||[]).flat().join(' ')].join(' | ');if(t.toLowerCase().includes(q))add(b,i.t,i.id,t)})});
  return{count:hits.length,hits}}

 /* ---------- cards ---------- */
 const SZ=t=>(window.SIZE&&SIZE[t])||[210,170];
 function freeSpot(b,w){const L=b.items||[];if(!L.length)return[70,40];const x=Math.min(...L.map(i=>i.x)),y=Math.max(...L.map(i=>i.y+(i.h||0)))+30;return[Math.round(x),Math.round(y)]}
 const todoItems=a=>(Array.isArray(a)?a:[]).map(x=>typeof x==='string'?{t:x,d:0}:{t:str(x.text!=null?x.text:x.t),d:x.done||x.d?1:0});
 const docHtml=t=>str(t).split(/\n{2,}/).map(p=>'<p>'+p.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/\n/g,'<br>')+'</p>').join('');
 function applyCard(it,a,isNew){
  const t=it.t,txt=a.text!=null?str(a.text):null,col=colorOf(a.color);
  if(txt!=null&&t!=='todo'&&t!=='doc'&&t!=='entry'&&t!=='table'&&t!=='color'){it.text=(a.append&&it.text)?(it.text+'\n'+txt):txt}
  if(t==='todo'){if(a.title!=null)it.text=str(a.title);else if(txt!=null&&isNew)it.text=txt;if(a.items)it.items=todoItems(a.items);if(!it.items||!it.items.length)it.items=[{t:'',d:0}];if(a.add_items)it.items=(it.items||[]).filter(x=>x.t||x.d).concat(todoItems(a.add_items));if(a.check){const ch=[].concat(a.check).map(x=>str(x).toLowerCase());it.items.forEach(x=>{if(ch.includes(str(x.t).toLowerCase()))x.d=1})}}
  if(t==='doc'){if(a.title!=null)it.title=str(a.title);if(txt!=null){const nt=(a.append&&it.text)?(it.text+'\n\n'+txt):txt;it.text=nt;it.html=docHtml(nt)}}
  if(t==='table'){if(a.rows)it.rows=a.rows.map(r=>r.map(str));if(!it.rows||!it.rows.length)it.rows=[['','',''],['','','']]}
  if(t==='entry'){if(a.name!=null)it.name=str(a.name);if(a.kind!=null)it.kind=str(a.kind);if(a.tags)it.tags=a.tags.map(str);it.tags=it.tags||['WIP'];it.fields=Object.assign(it.fields||{},a.fields||{});if(txt!=null)it.fields.Notes=txt}
  if(t==='color'){if(a.hex||col)it.hex=colorOf(a.hex||a.color)||it.hex||'#c56b9a'}
  if(col&&t!=='color')it.c=col;
  ['x','y','w','h'].forEach(k=>{if(a[k]!=null&&isFinite(+a[k]))it[k]=Math.round(+a[k])})}
 const CARD_TYPES=['note','todo','head','doc','table','col','link','entry','color','comment'];
 function addCard(a){const b=findBoard(a.board);if(typeName(b)!=='board')throw new Error('"'+b.name+'" is a '+typeName(b)+' board, not a card board. Use the tool made for that kind of board.');
  const t=str(a.type||'note').toLowerCase();if(!CARD_TYPES.includes(t))throw new Error('Card type must be one of: '+CARD_TYPES.join(', '));
  b.items=b.items||[];const [w,h]=SZ(t),sp=freeSpot(b),it={id:rid(),t,x:sp[0],y:sp[1],w,h,text:'',c:t==='note'?(window.COLS?COLS[0]:'#fff6b8'):''};
  if(t==='entry'){it.kind=(window.defKindName&&defKindName())||'Character';it.tags=['WIP'];it.fields={};it.name=''}
  applyCard(it,a,true);b.items.push(it);refresh(b,'added a '+t+' to "'+b.name+'"');return{id:it.id,board:b.name}}
 const findCard=(b,id)=>{const it=(b.items||[]).find(x=>x.id===id);if(!it)throw new Error('No card with id '+id+' on "'+b.name+'". Use lucid_read_board to get ids.');return it};
 function updateCard(a){const b=findBoard(a.board),it=findCard(b,a.id);applyCard(it,a,false);refresh(b,'edited a '+it.t+' on "'+b.name+'"');return{ok:true,card:cardInfo(it)}}
 function deleteCard(a){const b=findBoard(a.board),it=findCard(b,a.id);S.trash=S.trash||[];S.trash.push({b:b.id,it:clone(it),d:Date.now()});while(S.trash.length>30)S.trash.shift();
  b.items=b.items.filter(x=>x!==it);b.lines=(b.lines||[]).filter(l=>l.a!==it.id&&l.b!==it.id);(b.items||[]).forEach(x=>{if(x.col===it.id)delete x.col});refresh(b,'deleted a card from "'+b.name+'" (it is in the Trash)');return{ok:true,note:'The card is in the app Trash and can be restored from there.'}}
 function connect(a){const b=findBoard(a.board);if(typeName(b)!=='board')throw new Error('Connectors only exist on card boards.');const A=findCard(b,a.from),Bc=findCard(b,a.to);
  const dx=(Bc.x+Bc.w/2)-(A.x+A.w/2),dy=(Bc.y+Bc.h/2)-(A.y+A.h/2),h=Math.abs(dx)>=Math.abs(dy);const pa=h?(dx>0?1:3):(dy>0?2:0),pb=h?(dx>0?3:1):(dy>0?0:2);
  (b.lines=b.lines||[]).push({st:'elbow',rd:12,ah:'arrow',arrow:1,dash:0,t:str(a.label),a:A.id,pa,b:Bc.id,pb});refresh(b,'connected two cards on "'+b.name+'"');return{ok:true}}

 /* ---------- boards ---------- */
 function createBoard(a){const name=str(a.name).trim()||'Untitled',type=str(a.type||'board').toLowerCase();if(!TYPES.includes(type))throw new Error('type must be one of '+TYPES.join(', '));
  const nb=type==='plan'?{id:uid(),name,type,walls:[],labels:[],furn:[]}:type==='world'?{id:uid(),name,type,ents:[],links:[]}:type==='build'?{id:uid(),name,type,parts:[],models:[],env:{}}:{id:uid(),name,type:'board',items:[]};
  if(a.folder){let f=(S.folders||[]).find(x=>str(x.name).toLowerCase()===str(a.folder).toLowerCase());if(!f){f={id:uid(),name:str(a.folder),open:true};(S.folders=S.folders||[]).push(f)}nb.fid=f.id}
  S.boards.push(nb);save();try{tabs()}catch(e){}try{toastMsg('Claude: created "'+name+'"')}catch(e){}return{id:nb.id,name,type}}
 function openBoard(a){const b=findBoard(a.board);S.cur=S.boards.indexOf(b);save();show();return{ok:true}}

 /* ---------- world ---------- */
 const WTYPES=['character','place','kingdom','item','event','other'];
 const findEnt=(b,id)=>{const e=(b.ents||[]).find(x=>x.id===id);if(!e)throw new Error('No entry with id '+id+' on "'+b.name+'".');return e};
 function worldBoard(a){const b=findBoard(a.board);if(b.type!=='world')throw new Error('"'+b.name+'" is not a World board.');return b}
 function applyEnt(e,a){if(a.type!=null){const t=str(a.type).toLowerCase();if(!WTYPES.includes(t))throw new Error('entry type must be one of '+WTYPES.join(', '));e.type=t}
  if(a.name!=null)e.name=str(a.name);if(a.bio!=null)e.bio=(a.append&&e.bio)?(e.bio+'\n'+str(a.bio)):str(a.bio);if(a.tags)e.tags=a.tags.map(str);e.fields=Object.assign(e.fields||{},a.fields||{});
  ['x','y'].forEach(k=>{if(a[k]!=null&&isFinite(+a[k]))e[k]=Math.round(+a[k])})}
 function addEntry(a){const b=worldBoard(a),n=b.ents.length,e={id:rid(),type:'character',name:'New entry',img:'',bio:'',tags:['WIP'],fields:{},x:200+(n%5)*170,y:120+Math.floor(n/5)*150};applyEnt(e,a);b.ents.push(e);refresh(b,'added "'+e.name+'" to "'+b.name+'"');return{id:e.id}}
 function updateEntry(a){const b=worldBoard(a),e=findEnt(b,a.id);applyEnt(e,a);refresh(b,'edited "'+e.name+'"');return{ok:true}}
 function deleteEntry(a){const b=worldBoard(a),e=findEnt(b,a.id);b.ents=b.ents.filter(x=>x!==e);b.links=(b.links||[]).filter(l=>l.a!==e.id&&l.b!==e.id);refresh(b,'removed "'+e.name+'" from "'+b.name+'"');return{ok:true,note:'Removed. An automatic copy was taken before Claude\'s first change, in Settings > Autosaves.'}}
 function linkEntries(a){const b=worldBoard(a);findEnt(b,a.from);findEnt(b,a.to);(b.links=b.links||[]).push({a:a.from,b:a.to,t:str(a.label)});refresh(b,'linked two entries');return{ok:true}}

 /* ---------- 2D plans ---------- */
 function planAdd(a){const b=findBoard(a.board);if(b.type!=='plan')throw new Error('"'+b.name+'" is not a 2D Build.');const l=levelOf(b);l.walls=l.walls||[];l.labels=l.labels||[];l.furn=l.furn||[];const k=str(a.kind).toLowerCase();let what;
  if(k==='label'){l.labels.push({id:rid(),t:str(a.text),x:+a.x||0,y:+a.y||0,s:+a.size||14});what='a label'}
  else if(k==='furniture'){l.furn.push({id:rid(),k:str(a.name||'Furniture'),x:+a.x||0,y:+a.y||0,w:+a.width||1,d:+a.depth||1,h:+a.height||.8,r:+a.rotation||0,z:0});what='furniture'}
  else if(k==='wall'){l.walls.push({id:rid(),a:[+a.x1||0,+a.y1||0],b:[+a.x2||0,+a.y2||0],k:'w'});what='a wall'}
  else throw new Error('kind must be label, furniture or wall');
  b.walls=l.walls;b.labels=l.labels;b.furn=l.furn;refresh(b,'added '+what+' to "'+b.name+'"');return{ok:true}}

 /* ---------- 3D builds ---------- */
 const SHAPES=['block','ball','cyl','wedge','cwedge','cone','human'];
 function buildBoard(a){const b=findBoard(a.board);if(b.type!=='build')throw new Error('"'+b.name+'" is not a 3D Build.');if(b.link)throw new Error('"'+b.name+'" is linked to a floor plan. Add furniture to the plan (lucid_plan_add) instead.');b.parts=b.parts||[];return b}
 function buildFolder(b,name){if(!name)return undefined;let f=(b.folders=b.folders||[]).find(x=>str(x.name).toLowerCase()===str(name).toLowerCase());if(!f){f={id:rid(),name:str(name)};b.folders.push(f)}return f.id}
 const v3=(v,d)=>Array.isArray(v)&&v.length===3&&v.every(x=>isFinite(+x))?v.map(Number):d;
 function applyPart(p,a,b){if(a.name!=null)p.name=str(a.name);if(a.shape!=null){const s=str(a.shape).toLowerCase();if(!SHAPES.includes(s))throw new Error('shape must be one of '+SHAPES.join(', '));p.shape=s}
  if(a.position)p.pos=v3(a.position,p.pos);if(a.size)p.size=v3(a.size,p.size).map(x=>Math.max(.01,x));if(a.rotation)p.rot=v3(a.rotation,p.rot);if(a.color){const c=colorOf(a.color);if(c)p.color=c}
  if(a.material!=null)p.mat=str(a.material);if(a.hidden!=null)p.hide=!!a.hidden;if(a.folder!==undefined){const id=buildFolder(b,a.folder);if(id)p.folder=id;else delete p.folder}}
 function buildAdd(a){const b=buildBoard(a),n=b.parts.length,p={id:'c'+rid(),name:'Part',shape:'block',pos:[(n%6)*2.5,.5,Math.floor(n/6)*2.5],rot:[0,0,0],size:[2,1,2],color:'#a3a2a5',mat:'Plastic',tr:0};
  if(a.shape==='human'&&!a.size)p.size=[.62,1.75,.29];if(a.shape&&!a.position)p.pos[1]=(a.size?+a.size[1]:p.size[1])/2;applyPart(p,a,b);b.parts.push(p);refresh(b,'added a '+p.shape+' to "'+b.name+'"');return{id:p.id}}
 const findPart=(b,id)=>{const p=b.parts.find(x=>x.id===id&&!x.gen);if(!p)throw new Error('No editable part with id '+id+' on "'+b.name+'".');return p};
 function buildEdit(a){const b=buildBoard(a),p=findPart(b,a.id);applyPart(p,a,b);refresh(b,'edited a part on "'+b.name+'"');return{ok:true}}
 function buildDelete(a){const b=buildBoard(a),p=findPart(b,a.id);b.parts=b.parts.filter(x=>x!==p);refresh(b,'removed a part from "'+b.name+'"');return{ok:true,note:'Removed. An automatic copy was taken before Claude\'s first change.'}}


 /* ---------- v1.39: bigger jobs in one call ---------- */
 const r2=n=>Math.round(n*100)/100,num=(v,d)=>isFinite(+v)&&v!=null&&v!==''?+v:d;
 /* a whole floor plan from a list of rectangular rooms */
 function planFromRooms(a){let b;if(a.board)b=findBoard(a.board);else{b=findBoard(createBoard({name:a.name||'Floor plan',type:'plan',folder:a.folder}).id)}
  if(b.type!=='plan')throw new Error('"'+b.name+'" is not a 2D Build.');
  const rooms=Array.isArray(a.rooms)?a.rooms:[];if(!rooms.length)throw new Error('Give at least one room: {name, x, y, width, depth} in metres (x to the east, y to the south).');
  const lvl=a.floor!=null&&b.lv?b.lv[+a.floor]:levelOf(b);if(!lvl)throw new Error('That floor does not exist on "'+b.name+'".');
  const H={},V={};const addI=(m,k,a0,a1)=>{k=r2(k);(m[k]=m[k]||[]).push([Math.min(a0,a1),Math.max(a0,a1)])};
  const R=rooms.map(r=>{const x=num(r.x,0),y=num(r.y,0),w=num(r.width,0),d=num(r.depth,0);if(w<=0||d<=0)throw new Error('Room "'+str(r.name)+'" needs a width and depth above 0.');return{name:str(r.name||'Room'),x,y,w,d}});
  R.forEach(r=>{addI(H,r.y,r.x,r.x+r.w);addI(H,r.y+r.d,r.x,r.x+r.w);addI(V,r.x,r.y,r.y+r.d);addI(V,r.x+r.w,r.y,r.y+r.d)});
  const merge=L=>{L.sort((p,q)=>p[0]-q[0]);const o=[];L.forEach(s=>{const t=o[o.length-1];if(t&&s[0]<=t[1]+.005)t[1]=Math.max(t[1],s[1]);else o.push(s.slice())});return o};
  /* openings: {room, side north|south|east|west, position (metres from the start of that side, default centred), width, type door|window} */
  const ops=(Array.isArray(a.openings)?a.openings:[]).map(o=>{const r=R.find(x=>x.name.toLowerCase()===str(o.room).toLowerCase());if(!r)throw new Error('No room called "'+str(o.room)+'" in this call. Rooms: '+R.map(x=>x.name).join(', '));
   const side=str(o.side).toLowerCase(),win=/win/i.test(str(o.type)),w=num(o.width,win?1.2:.9),len=(side==='north'||side==='south')?r.w:r.d;if(!['north','south','east','west'].includes(side))throw new Error('side must be north, south, east or west');
   const p=num(o.position,(len-w)/2),s0=Math.max(.05,Math.min(len-w-.05,p));const horiz=side==='north'||side==='south',line=side==='north'?r.y:side==='south'?r.y+r.d:side==='west'?r.x:r.x+r.w,st=(horiz?r.x:r.y)+s0;
   return{horiz,line:r2(line),a0:r2(st),a1:r2(st+w),k:win?'n':'d'}});
  const walls=[],cut=(horiz,line,iv)=>{const mine=ops.filter(o=>o.horiz===horiz&&o.line===line&&o.a0<iv[1]&&o.a1>iv[0]).sort((p,q)=>p.a0-q.a0);let c=iv[0];
   const seg=(u0,u1,k)=>{if(u1-u0<.04)return;walls.push({id:rid(),a:horiz?[r2(u0),line]:[line,r2(u0)],b:horiz?[r2(u1),line]:[line,r2(u1)],k})};
   mine.forEach(o=>{const o0=Math.max(o.a0,iv[0]),o1=Math.min(o.a1,iv[1]);seg(c,o0,'w');seg(o0,o1,o.k);c=Math.max(c,o1)});seg(c,iv[1],'w')};
  Object.keys(H).forEach(k=>merge(H[k]).forEach(iv=>cut(true,+k,iv)));Object.keys(V).forEach(k=>merge(V[k]).forEach(iv=>cut(false,+k,iv)));
  if(a.replace){lvl.walls=[];lvl.polys=(lvl.polys||[]).filter(q=>q.k!=='r');lvl.labels=[]}
  lvl.walls=(lvl.walls||[]).concat(walls);lvl.polys=lvl.polys||[];lvl.labels=lvl.labels||[];
  R.forEach(r=>{lvl.polys.push({id:rid(),k:'r',n:r.name,p:[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.d],[r.x,r.y+r.d]]});lvl.labels.push({id:rid(),t:r.name+' ('+r2(r.w*r.d)+' m2)',x:r2(r.x+r.w/2),y:r2(r.y+r.d/2),s:14})});
  b.walls=lvl.walls;b.labels=lvl.labels;b.polys=lvl.polys;refresh(b,'drew '+R.length+' rooms on "'+b.name+'"');
  return{board:b.name,id:b.id,rooms:R.length,wallPieces:walls.filter(w=>w.k==='w').length,doors:walls.filter(w=>w.k==='d').length,windows:walls.filter(w=>w.k==='n').length,note:'Metres. x runs east, y runs south. Use lucid_create_3d_from_plan to see it in 3D.'}}
 /* a 3D build that follows a floor plan */
 function buildFromPlan(a){const pl=findBoard(a.plan);if(pl.type!=='plan')throw new Error('"'+pl.name+'" is not a 2D Build.');
  const nb=findBoard(createBoard({name:a.name||pl.name+' 3D',type:'build',folder:a.folder}).id);nb.link=pl.id;
  if(!(window.buildTab&&buildTab.linkSync))throw new Error('The 3D builder is not ready yet. Try again in a moment.');
  buildTab.linkSync(nb);if(a.auto_floors===false)nb.autoRooms=false;save();try{tabs()}catch(e){}return{id:nb.id,name:nb.name,parts:(nb.parts||[]).length,note:'Open it with lucid_open_board to look around.'}}
 /* doors and windows: how far open, hinge side, swing side */
 function setOpening(a){const b=findBoard(a.board);if(b.type!=='plan')throw new Error('"'+b.name+'" is not a 2D Build.');
  let o=null;(b.lv||[b]).forEach(l=>{(l.walls||[]).forEach(w=>{if(w.id===a.id&&(w.k==='d'||w.k==='n'))o=w});(l.polys||[]).forEach(q=>{if(q.id===a.id&&(q.k==='d'||q.k==='n'))o=q})});
  if(!o)throw new Error('No door or window with id '+a.id+'. Use lucid_read_board to list them.');
  if(a.open_degrees!=null){const v=Math.max(0,Math.min(o.k==='d'?110:90,+a.open_degrees||0));if(v)o.open=v;else delete o.open}
  if(a.hinge!=null){if(!/^(left|right)$/i.test(a.hinge))throw new Error('hinge must be left or right');o.hg=/^r/i.test(a.hinge)?'r':'l'}
  if(a.swing_side!=null){if(!/^[ab]$/i.test(a.swing_side))throw new Error('swing_side must be a or b');o.sw=a.swing_side.toLowerCase()}
  refresh(b,'changed a '+(o.k==='d'?'door':'window')+' on "'+b.name+'"');return{ok:true,open_degrees:o.open||0,hinge:o.hg==='r'?'right':'left',swing_side:o.sw||'a',note:'Shows in 3D builds linked to this plan.'}}
 /* a world board with all its entries and links at once */
 function createWorld(a){const names=Array.isArray(a.entries)?a.entries:[];if(!names.length&&!a.board)throw new Error('Give a list of entries: [{name, type, bio, tags, fields}].');
  const b=a.board?worldBoard(a):findBoard(createBoard({name:a.name||'New world',type:'world',folder:a.folder}).id);
  const colX={},rowY={};const byName={};(b.ents||[]).forEach(e=>byName[str(e.name).toLowerCase()]=e);
  names.forEach(x=>{const t=(WTYPES.includes(str(x.type).toLowerCase())?str(x.type).toLowerCase():'character'),ci=Object.keys(colX).length;if(colX[t]==null)colX[t]=200+Object.keys(colX).length*210;rowY[t]=(rowY[t]==null?120:rowY[t]+150);
   const e={id:rid(),type:t,name:'New entry',img:'',bio:'',tags:['WIP'],fields:{},x:colX[t],y:rowY[t]};applyEnt(e,Object.assign({},x,{type:t}));b.ents.push(e);byName[str(e.name).toLowerCase()]=e});
  let nl=0;(Array.isArray(a.links)?a.links:[]).forEach(l=>{const A=byName[str(l.from).toLowerCase()],Bn=byName[str(l.to).toLowerCase()];if(!A||!Bn)throw new Error('A link names an entry that does not exist: "'+str(!A?l.from:l.to)+'". Names must match entries in this call or on the board.');(b.links=b.links||[]).push({a:A.id,b:Bn.id,t:str(l.label)});nl++});
  refresh(b,'built "'+b.name+'" ('+names.length+' entries)');return{id:b.id,board:b.name,entries:names.length,links:nl}}
 /* several cards (and arrows between them) at once */
 function addCards(a){const b=findBoard(a.board);if(typeName(b)!=='board')throw new Error('"'+b.name+'" is not a card board.');const L=Array.isArray(a.cards)?a.cards:[];if(!L.length)throw new Error('Give a list of cards.');if(L.length>60)throw new Error('At most 60 cards per call.');
  b.items=b.items||[];const sp=freeSpot(b),ids=[];let x=sp[0],y=sp[1],rowH=0;const cols=Math.max(1,Math.min(6,+a.columns||3));
  L.forEach((c,n)=>{const t=str(c.type||'note').toLowerCase();if(!CARD_TYPES.includes(t))throw new Error('Card type must be one of: '+CARD_TYPES.join(', '));const [w,h]=SZ(t);
   if(n>0&&n%cols===0){x=sp[0];y+=rowH+30;rowH=0}
   const it={id:rid(),t,x:c.x!=null?+c.x:x,y:c.y!=null?+c.y:y,w,h,text:'',c:t==='note'?(window.COLS?COLS[n%COLS.length]:'#fff6b8'):''};
   if(t==='entry'){it.kind=(window.defKindName&&defKindName())||'Character';it.tags=['WIP'];it.fields={};it.name=''}
   applyCard(it,c,true);b.items.push(it);ids.push(it.id);x+=w+30;rowH=Math.max(rowH,h)});
  let nc=0;(Array.isArray(a.arrows)?a.arrows:[]).forEach(r=>{const i=+r.from,j=+r.to;if(!(ids[i]&&ids[j]))throw new Error('arrows use positions in the cards list (0 is the first)');connect({board:b.id,from:ids[i],to:ids[j],label:r.label});nc++});
  refresh(b,'added '+ids.length+' cards to "'+b.name+'"');return{ids,arrows:nc}}
 function exportDoc(a){const b=findBoard(a.board);if(!window.__readableMD)throw new Error('Not ready yet.');const md=window.__readableMD(b);return{board:b.name,markdown:md.length>60000?md.slice(0,60000)+'\n...(shortened)':md}}
 const OPS={
  status:()=>({app:'Lucid Studio',version:(window.LUCID_VERSION||''),boards:S.boards.length,currentBoard:B()&&B().name}),
  list_boards:a=>({current:B()&&B().id,boards:S.boards.filter(b=>!a.type||typeName(b)===a.type).map(b=>({id:b.id,name:b.name,type:typeName(b),folder:folderName(b)||undefined,contents:summary(b)}))}),
  read_board:a=>readBoard(findBoard(a.board),Math.max(1,Math.min(+a.limit||300,1000))),
  search:a=>search(a.query),open_board:openBoard,
  create_board:createBoard,add_card:addCard,update_card:updateCard,delete_card:deleteCard,connect_cards:connect,
  add_entry:addEntry,update_entry:updateEntry,delete_entry:deleteEntry,link_entries:linkEntries,
  plan_add:planAdd,build_add_part:buildAdd,build_edit_part:buildEdit,build_delete_part:buildDelete,
  plan_from_rooms:planFromRooms,build_from_plan:buildFromPlan,set_opening:setOpening,create_world:createWorld,add_cards:addCards,export_document:exportDoc};
 window.__connector=async function(op,args){const f=OPS[op];if(!f)throw new Error('Unknown operation '+op);if(typeof S==='undefined'||!S.boards)throw new Error('Lucid Studio is still starting.');return f(args||{})};
 window.__connectorOps=Object.keys(OPS);
})();

/* ---------- Settings > Claude ---------- */
(function(){
 const _os=window.openSettings;if(typeof _os!=='function')return;
 window.openSettings=function(tab){const r=_os.apply(this,arguments);try{if(!(window.api&&api.connectorGet))return r;const bar=document.querySelector('.modal .stabs');if(!bar||bar.querySelector('[data-k=claude]'))return r;
  const btn=document.createElement('button');btn.textContent='Claude';btn.dataset.k='claude';const ver=bar.querySelector('[data-k=ver]');ver?ver.before(btn):bar.append(btn);
  const render=async()=>{const body=document.querySelector('.modal .mbody');if(!body)return;[...bar.children].forEach(b=>b.classList.toggle('on',b===btn));body.innerHTML='';
   let st=await api.connectorGet();const s=document.createElement('div');s.className='sec';
   s.innerHTML='<b>Claude connector</b><div style="color:var(--mut);margin-bottom:10px;line-height:1.5">Lets Claude (in the Claude Desktop app) read your boards and add or edit notes, cards, world entries, floor plan items and 3D parts when you ask it to in a chat. It only works while Lucid Studio is open.</div>';
   const row=(html)=>{const d=document.createElement('label');d.style.cssText='display:flex;align-items:flex-start;gap:8px;margin:8px 0;cursor:pointer';d.innerHTML=html;s.append(d);return d};
   const on=row('<input type="checkbox" id="cn_on" style="margin-top:3px"><span><b style="display:inline">Turn on the Claude connector</b><br><span style="color:var(--mut)" id="cn_st"></span></span>');
   const wr=row('<input type="checkbox" id="cn_wr" style="margin-top:3px"><span><b style="display:inline">Allow Claude to make changes</b><br><span style="color:var(--mut)">Off means Claude can only read. Before Claude\'s first change each session, an automatic copy of everything is saved (Settings > Autosaves). Cards Claude deletes go to the Trash.</span></span>');
   const paint=()=>{s.querySelector('#cn_on').checked=!!st.on;s.querySelector('#cn_wr').checked=!!st.write;s.querySelector('#cn_st').textContent=st.error?('Could not start: '+st.error):st.on?('On. '+(st.last?'Claude last used it '+new Date(st.last).toLocaleTimeString()+'.':'Waiting for Claude.')):'Off'};paint();
   s.querySelector('#cn_on').onchange=async e=>{st=await api.connectorSet(e.target.checked);paint()};
   s.querySelector('#cn_wr').onchange=async e=>{st=await api.connectorWrite(e.target.checked);paint()};
   const how=document.createElement('div');how.style.cssText='margin-top:14px;line-height:1.55';
   how.innerHTML='<b>Set up (once)</b><ol style="margin:6px 0 10px 18px;padding:0"><li>Turn the connector on above.</li><li>Save the extension file below, then double-click it. Claude Desktop opens and asks to install it: click Install.</li><li>In Claude Desktop, ask for something, for example <i>"Add a note called Ideas to my Garden board"</i> or <i>"Read my Castle world and suggest three new places"</i>.</li></ol>';
   const sv=document.createElement('button');sv.textContent='Save the Claude extension file...';sv.onclick=async()=>{const r=await api.connectorSaveExt();if(r&&r.error)alert(r.error);else if(r&&r.path&&window.toastMsg)toastMsg('Saved. Double-click it to install in Claude Desktop.')};
   how.append(sv);s.append(how);
   const safe=document.createElement('div');safe.style.cssText='margin-top:14px;color:var(--mut);line-height:1.5;font-size:12px';safe.textContent='Safety: the connector only listens on this computer, needs a secret key that Lucid Studio makes each time it starts, and refuses requests from web pages. Claude Desktop also asks you before it uses a tool.';s.append(safe);
   body.append(s)};
  btn.onclick=render;}catch(e){console.warn(e)}return r}
})();
