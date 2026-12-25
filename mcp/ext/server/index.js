/* Lucid Studio extension for Claude Desktop (an MCP server over stdio, no dependencies).
   It never touches your files. It asks the running Lucid Studio app, on this computer only, to do things. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const VERSION='1.0.0';
const E=(name,desc,props,req)=>({name,description:desc,inputSchema:{type:'object',properties:props,required:req||[],additionalProperties:false}});
const BOARD={type:'string',description:'Board name or id (from lucid_list_boards). "current" means the board that is open on screen.'};
const STR={type:'string'},NUM={type:'number'};
const VEC={type:'array',items:NUM,minItems:3,maxItems:3};
const CARD_PROPS={text:{type:'string',description:'Main text. For todo cards this is ignored (use title). For entry cards it is saved as Notes.'},title:{type:'string',description:'Title of a todo list or document.'},items:{type:'array',description:'Todo items: strings or {text,done}.',items:{}},add_items:{type:'array',description:'Todo: items to add to the existing list.',items:{}},check:{type:'array',description:'Todo: item texts to tick off.',items:STR},rows:{type:'array',description:'Table: rows of cell strings.',items:{type:'array',items:STR}},color:{type:'string',description:'Yellow, Pink, Blue, Green, Purple, White or a hex like #ffcc00.'},name:STR,kind:{type:'string',description:'Entry card kind, e.g. Character.'},tags:{type:'array',items:STR},fields:{type:'object',description:'Entry card fields, e.g. {"Age":"34"}.'},hex:{type:'string',description:'Color card: hex color.'},x:NUM,y:NUM,w:NUM,h:NUM,append:{type:'boolean',description:'Add the text after the existing text instead of replacing it.'}};
const TOOLS=[
 {t:E('lucid_list_boards','List every board in Lucid Studio (card boards, worlds, 2D Builds, 3D Builds) with ids, types, folders and how much is in each.',{type:{type:'string',enum:['board','world','plan','build'],description:'Only this kind.'}}),op:'list_boards'},
 {t:E('lucid_read_board','Read what is on a board: cards and connectors, world entries and links, floor plan contents, or 3D parts. Use it to get ids before editing.',{board:BOARD,limit:{type:'number',description:'Maximum cards/entries/parts to return (default 300).'}},['board']),op:'read_board'},
 {t:E('lucid_search','Search board names and the text inside all boards (notes, to-dos, tables, world entries, labels, part names).',{query:STR},['query']),op:'search'},
 {t:E('lucid_open_board','Show a board on screen in Lucid Studio.',{board:BOARD},['board']),op:'open_board'},
 {t:E('lucid_create_board','Create a new board.',{name:STR,type:{type:'string',enum:['board','world','plan','build'],description:'Default board (cards).'},folder:{type:'string',description:'Library folder name (created if missing).'}},['name']),op:'create_board'},
 {t:E('lucid_add_card','Add a card to a card board: note, todo, head (heading), doc (document), table, col (column), link, entry (character/place/etc.), color, comment. It is placed below the existing cards unless x and y are given.',Object.assign({board:BOARD,type:{type:'string',enum:['note','todo','head','doc','table','col','link','entry','color','comment'],description:'Default note.'}},CARD_PROPS),['board']),op:'add_card'},
 {t:E('lucid_update_card','Change a card (get its id from lucid_read_board). Only the fields you give are changed.',Object.assign({board:BOARD,id:STR},CARD_PROPS),['board','id']),op:'update_card'},
 {t:E('lucid_delete_card','Delete a card (it goes to the Trash in Lucid Studio, where the user can restore it).',{board:BOARD,id:STR},['board','id']),op:'delete_card'},
 {t:E('lucid_connect_cards','Draw a connector arrow between two cards on a card board.',{board:BOARD,from:{type:'string',description:'Card id'},to:{type:'string',description:'Card id'},label:STR},['board','from','to']),op:'connect_cards'},
 {t:E('lucid_add_world_entry','Add an entry (character, place, kingdom, item, event, other) to a World board.',{board:BOARD,type:{type:'string',enum:['character','place','kingdom','item','event','other']},name:STR,bio:{type:'string',description:'Backstory and notes.'},tags:{type:'array',items:STR},fields:{type:'object',description:'e.g. {"Age":"34","Role":"Smith"} for characters; Region/Population/Ruler for places.'},x:NUM,y:NUM},['board','name']),op:'add_entry'},
 {t:E('lucid_update_world_entry','Change a World entry (id from lucid_read_board).',{board:BOARD,id:STR,type:STR,name:STR,bio:STR,append:{type:'boolean',description:'Add to the bio instead of replacing it.'},tags:{type:'array',items:STR},fields:{type:'object'},x:NUM,y:NUM},['board','id']),op:'update_entry'},
 {t:E('lucid_delete_world_entry','Remove a World entry and its links.',{board:BOARD,id:STR},['board','id']),op:'delete_entry'},
 {t:E('lucid_link_world_entries','Link two World entries, e.g. label "rules" or "member of".',{board:BOARD,from:STR,to:STR,label:STR},['board','from','to']),op:'link_entries'},
 {t:E('lucid_plan_add','Add something to a 2D Build floor plan (metres): a label, a piece of furniture, or a wall.',{board:BOARD,kind:{type:'string',enum:['label','furniture','wall']},text:{type:'string',description:'Label text'},size:{type:'number',description:'Label text size'},name:{type:'string',description:'Furniture name, e.g. Sofa'},x:NUM,y:NUM,width:NUM,depth:NUM,height:NUM,rotation:{type:'number',description:'Degrees'},x1:NUM,y1:NUM,x2:NUM,y2:NUM},['board','kind']),op:'plan_add'},
 {t:E('lucid_build_add_part','Add a part to a 3D Build (metres). Shapes: block, ball, cyl, wedge, cwedge, cone, human (a 1.75 m person for scale). Not for 3D builds linked to a floor plan.',{board:BOARD,shape:{type:'string',enum:['block','ball','cyl','wedge','cwedge','cone','human']},name:STR,position:VEC,size:VEC,rotation:Object.assign({description:'Degrees'},VEC),color:{type:'string',description:'Hex color'},material:{type:'string',description:'e.g. Plastic, Wood, Metal, Glass'},folder:{type:'string',description:'Explorer folder name (created if missing)'}},['board']),op:'build_add_part'},
 {t:E('lucid_build_edit_part','Change a 3D part (id from lucid_read_board).',{board:BOARD,id:STR,shape:STR,name:STR,position:VEC,size:VEC,rotation:VEC,color:STR,material:STR,hidden:{type:'boolean'},folder:STR},['board','id']),op:'build_edit_part'},
 {t:E('lucid_build_delete_part','Delete a 3D part.',{board:BOARD,id:STR},['board','id']),op:'build_delete_part'}
];
const log=m=>{try{process.stderr.write('[lucid] '+m+'\n')}catch(e){}};
function candidates(){const out=[],names=['lucid-studio','Lucid Studio','Lucid-Studio'],h=os.homedir(),env=process.env;
 if(env.LUCID_STUDIO_DIR)out.push(path.join(env.LUCID_STUDIO_DIR,'connector.json'));
 const bases=[env.APPDATA,path.join(h,'Library','Application Support'),env.XDG_CONFIG_HOME||path.join(h,'.config')].filter(Boolean);
 bases.forEach(b=>names.forEach(n=>out.push(path.join(b,n,'connector.json'))));return out}
function findApp(){let best=null;for(const f of candidates()){try{const j=JSON.parse(fs.readFileSync(f,'utf8'));if(j&&j.port&&j.token&&(!best||(j.started||0)>(best.started||0)))best=j}catch(e){}}return best}
function post(app,op,args){return new Promise((resolve,reject)=>{const body=JSON.stringify({op,args});
 const req=http.request({host:'127.0.0.1',port:app.port,path:'/call',method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body),'x-lucid-token':app.token},timeout:40000},res=>{const parts=[];res.on('data',c=>parts.push(c));res.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(parts).toString('utf8')))}catch(e){reject(new Error('Lucid Studio sent an unreadable answer'))}})});
 req.on('timeout',()=>{req.destroy(new Error('Lucid Studio took too long to answer'))});req.on('error',reject);req.end(body)})}
async function callApp(op,args){const app=findApp();if(!app)throw new Error('Lucid Studio is not running, or its Claude connector is turned off. Ask the user to open Lucid Studio and turn it on in Settings > Claude.');
 let r;try{r=await post(app,op,args)}catch(e){throw new Error('Could not reach Lucid Studio ('+e.message+'). It may have been closed. Ask the user to open it.')}
 if(!r.ok)throw new Error(r.error||'Lucid Studio refused the request');return r.result}
function send(o){process.stdout.write(JSON.stringify(o)+'\n')}
async function handle(m){
 const id=m.id,has=id!==undefined&&id!==null;
 try{
  if(m.method==='initialize'){return send({jsonrpc:'2.0',id,result:{protocolVersion:(m.params&&m.params.protocolVersion)||'2024-11-05',capabilities:{tools:{}},serverInfo:{name:'lucid-studio',version:VERSION}}})}
  if(m.method==='ping'&&has)return send({jsonrpc:'2.0',id,result:{}});
  if(m.method==='tools/list')return send({jsonrpc:'2.0',id,result:{tools:TOOLS.map(x=>x.t)}});
  if(m.method==='tools/call'){const p=m.params||{},tool=TOOLS.find(x=>x.t.name===p.name);
   if(!tool)return send({jsonrpc:'2.0',id,result:{isError:true,content:[{type:'text',text:'Unknown tool '+p.name}]}});
   try{const r=await callApp(tool.op,p.arguments||{});let t=JSON.stringify(r,null,1);if(t.length>120000)t=t.slice(0,120000)+'\n...(cut: ask for a smaller part with limit)';return send({jsonrpc:'2.0',id,result:{content:[{type:'text',text:t}]}})}
   catch(e){return send({jsonrpc:'2.0',id,result:{isError:true,content:[{type:'text',text:String(e.message||e)}]}})}}
  if(has)send({jsonrpc:'2.0',id,error:{code:-32601,message:'Method not found: '+m.method}});
 }catch(e){log(e.stack||e);if(has)send({jsonrpc:'2.0',id,error:{code:-32603,message:String(e.message||e)}})}}
if(require.main===module){let buf='';process.stdin.setEncoding('utf8');
process.stdin.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line)continue;let m;try{m=JSON.parse(line)}catch(e){log('bad json');continue}handle(m)}});
process.stdin.on('end',()=>process.exit(0));}
module.exports={TOOLS};
