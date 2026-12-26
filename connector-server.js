/* The Claude connector: a tiny web server that only listens on this computer (127.0.0.1).
   The Claude Desktop extension talks to it. Every request needs the secret token that the app wrote to connector.json,
   and requests that come from a web page (they carry an Origin header) are refused. */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const READ_OPS=new Set(['status','list_boards','read_board','search','open_board','export_document']);
exports.READ_OPS=READ_OPS;
exports.start=function({dir,version,call,canWrite,beforeWrite,onActivity}){
 const token=crypto.randomBytes(24).toString('hex');let queue=Promise.resolve(),wrote=false;
 const srv=http.createServer((req,res)=>{
  const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
  const port=srv.address().port,host=String(req.headers.host||'');
  if(host!=='127.0.0.1:'+port&&host!=='localhost:'+port)return send(403,{ok:false,error:'wrong host'});
  if(req.headers.origin)return send(403,{ok:false,error:'browser requests are not allowed'});
  if(req.headers['x-lucid-token']!==token)return send(401,{ok:false,error:'bad token'});
  if(req.method==='GET'&&req.url==='/ping')return send(200,{ok:true,app:'Lucid Studio',version});
  if(req.method!=='POST'||req.url!=='/call')return send(404,{ok:false,error:'not found'});
  let n=0;const parts=[];req.on('data',c=>{n+=c.length;if(n>8e6){req.destroy()}else parts.push(c)});
  req.on('end',()=>{let b;try{b=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch(e){return send(400,{ok:false,error:'bad json'})}
   const op=String(b.op||''),args=b.args&&typeof b.args==='object'?b.args:{};
   if(!/^[a-z_]{2,40}$/.test(op))return send(400,{ok:false,error:'bad operation'});
   const isWrite=!READ_OPS.has(op);
   if(isWrite&&!canWrite())return send(200,{ok:false,error:'Claude is set to read-only in Lucid Studio (Settings > Claude). Ask the user to turn on "Allow Claude to make changes".'});
   queue=queue.then(async()=>{try{if(isWrite&&!wrote){wrote=true;try{beforeWrite&&beforeWrite()}catch(e){}}const r=await call(op,args);try{onActivity&&onActivity(op,isWrite)}catch(e){}send(200,{ok:true,result:r})}catch(e){send(200,{ok:false,error:String(e&&e.message||e)})}})});
 });
 return new Promise((resolve,reject)=>{
  srv.once('error',reject);
  srv.listen(0,'127.0.0.1',()=>{const port=srv.address().port;
   try{fs.writeFileSync(path.join(dir,'connector.json'),JSON.stringify({port,token,version,pid:process.pid,started:Date.now()}),{mode:0o600})}catch(e){}
   resolve({port,token,stop:()=>{try{srv.close()}catch(e){}try{fs.unlinkSync(path.join(dir,'connector.json'))}catch(e){}}})})});
};
