/* unpacks a small-update bundle into <userData>/code/<version> and makes it the active code.
   Everything in the bundle is checked (version, runtime number, file names, checksums) before anything is switched. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const SAFE=/^(main\.js|preload\.js|docsync\.js|connector-server\.js|lightinstall\.js|build\/[\w.-]+|renderer\/[\w@. \/-]+|mcp\/[\w.-]+)$/;
exports.SAFE=SAFE;
exports.installBundle=function(buf,tag,shell,cd,runDir){
 const j=JSON.parse(zlib.gunzipSync(buf).toString('utf8'));
 if(j.v!==tag||j.shell!==shell||!j.files||!j.files['main.js']||!j.files['renderer/index.html'])throw new Error('the update file does not match this version');
 const tmp=path.join(cd,tag+'.new'),dst=path.join(cd,tag);fs.mkdirSync(cd,{recursive:true});fs.rmSync(tmp,{recursive:true,force:true});
 try{
  for(const[rp,f]of Object.entries(j.files)){if(!SAFE.test(rp)||rp.includes('..'))throw new Error('unexpected file '+rp);const data=Buffer.from(f.d,'base64');if(crypto.createHash('sha256').update(data).digest('hex')!==f.h)throw new Error('a file was damaged ('+rp+')');const o=path.join(tmp,rp);fs.mkdirSync(path.dirname(o),{recursive:true});fs.writeFileSync(o,data)}
 }catch(e){fs.rmSync(tmp,{recursive:true,force:true});throw e}
 fs.rmSync(dst,{recursive:true,force:true});fs.renameSync(tmp,dst);
 fs.writeFileSync(path.join(cd,'current.json'),JSON.stringify({v:tag,shell,dir:tag}));try{fs.unlinkSync(path.join(cd,'pending.json'))}catch(e){}
 /* only the screen files differ from the code that is running now? then the app can just reload, no restart */
 let onlyRenderer=false;try{if(runDir){onlyRenderer=Object.entries(j.files).every(([rp,f])=>rp.startsWith('renderer/')||(fs.existsSync(path.join(runDir,rp))&&crypto.createHash('sha256').update(fs.readFileSync(path.join(runDir,rp))).digest('hex')===f.h))}}catch(e){onlyRenderer=false}
 const keep=runDir&&path.dirname(path.resolve(runDir))===path.resolve(cd)?path.basename(runDir):null;
 fs.readdirSync(cd).forEach(x=>{if(x!==tag&&x!==keep&&x!=='current.json'&&x!=='pending.json'){try{fs.rmSync(path.join(cd,x),{recursive:true,force:true})}catch(e){}}});
 return{dir:dst,onlyRenderer}};
