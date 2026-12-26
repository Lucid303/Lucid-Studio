/* Lucid Studio start-up.
   The exe holds Electron plus a built-in copy of the app code. A small update only has to replace the code,
   so it is saved in the user data folder (code/<version>) and this file runs that copy instead of the built-in one.
   If the newer code ever fails to start, it is thrown away and the built-in copy runs. */
const {app}=require('electron'),fs=require('fs'),path=require('path'),pk=require('./package.json');
global.__lucidShell=pk.lucidShell||1;global.__lucidBase=pk.version;
const cmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0)?1:-1}return 0};
let entry='./main.js';
try{
 const cd=path.join(app.getPath('userData'),'code'),cur=path.join(cd,'current.json'),pend=path.join(cd,'pending.json');
 const drop=()=>{try{fs.unlinkSync(cur)}catch(e){}try{fs.unlinkSync(pend)}catch(e){}try{fs.readdirSync(cd).forEach(d=>{const p=path.join(cd,d);if(fs.statSync(p).isDirectory())fs.rmSync(p,{recursive:true,force:true})})}catch(e){}};
 if(fs.existsSync(cur)){
  const c=JSON.parse(fs.readFileSync(cur,'utf8')),root=path.join(cd,String(c.dir||''));
  const usable=c&&c.v&&c.shell===global.__lucidShell&&cmp(c.v,pk.version)>0&&/^[\w.-]+$/.test(c.dir||'')&&fs.existsSync(path.join(root,'main.js'));
  if(!usable)drop();                                   /* old, from another runtime, or damaged */
  else if(fs.existsSync(pend))drop();                  /* the last start with this code never finished: go back to the built-in copy */
  else{try{fs.readdirSync(cd).forEach(d=>{if(d!==c.dir&&d!=='current.json'&&d!=='pending.json')fs.rmSync(path.join(cd,d),{recursive:true,force:true})})}catch(e){}fs.writeFileSync(pend,c.v);entry=path.join(root,'main.js');const v=c.v;app.getVersion=()=>v;global.__lucidCode=v;
   global.__lucidBooted=()=>{try{fs.unlinkSync(pend)}catch(e){}}}
 }
 if(entry==='./main.js'&&!global.__lucidBooted)global.__lucidBooted=()=>{};
}catch(e){entry='./main.js';global.__lucidBooted=()=>{}}
require(entry);
