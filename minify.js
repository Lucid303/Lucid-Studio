/* build-time shrinker: run by "npm run dist" before the exe and the small-update file are made.
   It rewrites the app code in the build folder only (the repository keeps the readable source).
   Names that other files share (top level) are kept, so the app behaves exactly the same, just smaller and quicker to load. */
const fs=require('fs'),path=require('path');
if(!process.env.CI&&!process.argv.includes('--force')){console.log('minify: skipped (it only runs on the automatic GitHub build, so your readable source is never overwritten)');process.exit(0)}
let terser;try{terser=require('terser')}catch(e){console.log('minify: terser is not installed, skipping (the app still works, it is just bigger)');process.exit(0)}
const OPT={compress:{passes:2,ecma:2020},mangle:{},format:{comments:false,ecma:2020},ecma:2020};
const roots=['boot.js','main.js','preload.js','docsync.js','connector-server.js','lightinstall.js','renderer'];
let before=0,after=0,n=0,skipped=[];
const files=[];const walk=p=>{if(!fs.existsSync(p))return;const st=fs.statSync(p);if(st.isDirectory())fs.readdirSync(p).forEach(x=>walk(path.join(p,x)));else if(/\.js$/.test(p)&&!/\.min\.js$/.test(p))files.push(p)};
roots.forEach(walk);
(async()=>{
 for(const f of files){const src=fs.readFileSync(f,'utf8');try{const r=await terser.minify(src,OPT);if(r.error||!r.code)throw r.error||new Error('empty');if(r.code.length<src.length){fs.writeFileSync(f,r.code);before+=src.length;after+=r.code.length;n++}}catch(e){skipped.push(f+': '+(e&&e.message||e))}}
 /* the inline scripts in index.html */
 const hp='renderer/index.html';if(fs.existsSync(hp)){let h=fs.readFileSync(hp,'utf8');const parts=h.split(/(<script(?![^>]*\bsrc=)[^>]*>)([\s\S]*?)(<\/script>)/g);let out='';
  for(let i=0;i<parts.length;i++){const p=parts[i];if(i%4===2){try{const r=await terser.minify(p,OPT);out+=(r.code&&r.code.length<p.length)?(before+=p.length,after+=r.code.length,r.code):p}catch(e){skipped.push('index.html inline: '+e.message);out+=p}}else out+=p}
  fs.writeFileSync(hp,out)}
 console.log('minify: '+n+' files, '+Math.round(before/1024)+' KB -> '+Math.round(after/1024)+' KB'+(skipped.length?'\nskipped:\n  '+skipped.join('\n  '):''));
})();
