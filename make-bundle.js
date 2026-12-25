/* builds the small update file: dist/Lucid-Studio-code-v<version>-s<shell>.bundle
   (the app code only, gzip of a JSON list of files with checksums). The app downloads this instead of the whole exe
   when the exe's runtime (the "shell" number in package.json) has not changed. Raise lucidShell in package.json
   whenever boot.js, the Electron version or the electron-builder settings change: then the release needs the full exe. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const pk=require('./package.json'),roots=['main.js','preload.js','docsync.js','connector-server.js','lightinstall.js','build/icon.png','build/icon.ico','renderer','mcp'];
const files={};
const add=rel=>{const p=path.join(__dirname,rel);if(!fs.existsSync(p))return;const st=fs.statSync(p);
 if(st.isDirectory()){fs.readdirSync(p).forEach(n=>add(rel+'/'+n));return}
 const d=fs.readFileSync(p);files[rel]={h:crypto.createHash('sha256').update(d).digest('hex'),d:d.toString('base64')}};
roots.forEach(add);
const out={v:pk.version,shell:pk.lucidShell||1,files};
fs.mkdirSync('dist',{recursive:true});
const name='dist/Lucid-Studio-code-v'+pk.version+'-s'+out.shell+'.bundle';
fs.writeFileSync(name,zlib.gzipSync(Buffer.from(JSON.stringify(out)),{level:9}));
console.log('wrote '+name+' ('+Math.round(fs.statSync(name).size/1024)+' KB, '+Object.keys(files).length+' files)');
