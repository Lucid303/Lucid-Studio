const{app,BrowserWindow,ipcMain,dialog,session,shell,Menu}=require('electron'),path=require('path'),fs=require('fs'),http=require('http');
let win,lastStamp=0;
const refocus=()=>{try{win.focus();win.webContents.focus()}catch(e){}};
const cfgP=()=>path.join(app.getPath('userData'),'config.json');
const cfg=()=>{try{return JSON.parse(fs.readFileSync(cfgP()))}catch(e){return{}}};
const setCfg=o=>fs.writeFileSync(cfgP(),JSON.stringify(Object.assign(cfg(),o)));
/* one stable Windows identity, so the taskbar pin, the Start menu entry and the running window are the same app after every update */
/* Windows remembers the taskbar icon per app id, so the id is new (v2) to throw away the old cached icon */
const AUMID='local.lucidstudio.v2',OLD_IDS=['local.lucidstudio'];
let iconLog=[];const ilog=m=>{try{iconLog.push(new Date().toISOString()+' '+m)}catch(e){}};
try{app.setAppUserModelId(AUMID)}catch(e){}
/* The exe is renamed on every version, so the icon is copied out to a plain .ico file (new name per version, which also gets round Windows' icon cache) and used for the window, the Start menu entry and the taskbar pin */
function icoPath(){try{const d=path.join(app.getPath('userData'),'icons');fs.mkdirSync(d,{recursive:true});const f=path.join(d,'lucid-'+app.getVersion()+'.ico');if(!fs.existsSync(f))fs.writeFileSync(f,fs.readFileSync(path.join(__dirname,'build','icon.ico')));fs.readdirSync(d).forEach(x=>{if(x!=path.basename(f))try{fs.unlinkSync(path.join(d,x))}catch(e){}});return f}catch(e){return null}}
function startMenuShortcut(){try{const self=process.env.PORTABLE_EXECUTABLE_FILE;if(process.platform!=='win32'||!self)return;const ico=icoPath()||self;
 const opt={target:self,cwd:path.dirname(self),icon:ico,iconIndex:0,description:'Lucid Studio',appUserModelId:AUMID};
 const dir=path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs');fs.mkdirSync(dir,{recursive:true});
 shell.writeShortcutLink(path.join(dir,'Lucid Studio.lnk'),'create',opt);
 /* fix a taskbar pin made by an older version: point it at this exe and this icon */
 const pins=path.join(app.getPath('appData'),'Microsoft','Internet Explorer','Quick Launch','User Pinned','TaskBar');
 if(fs.existsSync(pins))fs.readdirSync(pins).filter(x=>/\.lnk$/i.test(x)).forEach(x=>{const f=path.join(pins,x);try{const o=shell.readShortcutLink(f);if(o.appUserModelId===AUMID||OLD_IDS.includes(o.appUserModelId)||/Lucid[- ]Studio/i.test(o.target||'')||/Lucid[- ]Studio/i.test(x)){shell.writeShortcutLink(f,'replace',Object.assign({},opt));ilog('pin rewritten: '+x)}}catch(e){ilog('pin error '+x+' '+e.message)}});
 ilog('start menu + icon: '+ico+' target '+self);refreshIconCache()}catch(e){ilog('shortcut error '+e.message)}}
/* once per version, ask Windows to rebuild its icon cache so the taskbar shows the new picture */
function refreshIconCache(){try{const mark=path.join(app.getPath('userData'),'icon-cache-'+app.getVersion()+'.txt');if(fs.existsSync(mark))return;fs.writeFileSync(mark,'1');const cp=require('child_process');const sys=process.env.SystemRoot||'C:\\Windows';const p=cp.spawn(path.join(sys,'System32','ie4uinit.exe'),['-show'],{detached:true,stdio:'ignore',windowsHide:true});p.on('error',()=>{});p.unref();ilog('icon cache refresh requested')}catch(e){ilog('cache refresh failed '+e.message)}}
app.whenReady().then(()=>{try{uncleanStart=fs.existsSync(flagFile());fs.writeFileSync(flagFile(),String(Date.now()))}catch(e){}startMenuShortcut();win=new BrowserWindow({width:1400,height:900,minWidth:900,minHeight:560,title:'Lucid Studio',frame:false,icon:(process.platform==='win32'&&icoPath())||path.join(__dirname,'build','icon.png'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),nodeIntegrationInSubFrames:true}});try{if(process.platform==='win32'){const ip=icoPath();if(ip){const {nativeImage}=require('electron');const ni=nativeImage.createFromPath(ip);if(!ni.isEmpty()){win.setIcon(ni);ilog('window icon set from '+ip)}else ilog('icon image was empty')}}}catch(e){ilog('setIcon failed '+e.message)}
 try{const self=process.env.PORTABLE_EXECUTABLE_FILE;if(process.platform==='win32'&&self)win.setAppDetails({appId:AUMID,appIconPath:icoPath()||self,appIconIndex:0,relaunchCommand:'"'+self+'"',relaunchDisplayName:'Lucid Studio'})}catch(e){}
 try{session.defaultSession.setSpellCheckerLanguages(['en-US'])}catch(e){}
 try{win.webContents.on('render-process-gone',(e,d)=>{crashedThisRun=true;autosave(lastTxt,true,'crash');try{fs.appendFileSync(path.join(app.getPath('userData'),'crash-log.txt'),new Date().toISOString()+' renderer gone: '+(d&&d.reason)+'\n')}catch(x){}setTimeout(()=>{try{win.reload()}catch(x){}},800)});win.on('unresponsive',()=>{autosave(lastTxt,true,'hang')})}catch(e){}
 /* right-clicking a misspelled word shows spelling suggestions; any other right-click goes back to the app's own menu */
 win.webContents.on('context-menu',(ev,p)=>{if(p.misspelledWord){const items=(p.dictionarySuggestions||[]).slice(0,6).map(s=>({label:s,click:()=>win.webContents.replaceMisspelling(s)}));
  if(!items.length)items.push({label:'No suggestions',enabled:false});items.push({type:'separator'},{label:'Add "'+p.misspelledWord+'" to dictionary',click:()=>win.webContents.session.addWordToSpellCheckerDictionary(p.misspelledWord)});Menu.buildFromTemplate(items).popup({window:win})}
  else win.webContents.send('ctx-normal',{x:p.x,y:p.y})});
 win.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return{action:'deny'}});win.loadFile(path.join(__dirname,'renderer','index.html'));win.webContents.once('did-finish-load',()=>{try{global.__lucidBooted&&global.__lucidBooted()}catch(e){}try{if(cfg().connector)connStart().catch(()=>{})}catch(e){}})});
app.on('window-all-closed',()=>{try{fs.writeFileSync(path.join(app.getPath('userData'),'taskbar-icon-log.txt'),iconLog.join('\n'))}catch(e){}app.quit()});

/* backup drive: every save goes to the chosen folder (latest + timestamped copies) */
/* ---------- automatic local copies (7 days), crash safety ---------- */
const zlib=require('zlib'),crypto=require('crypto');
const asDir=()=>{const d=path.join(app.getPath('userData'),'autosaves');try{fs.mkdirSync(d,{recursive:true})}catch(e){}return d};
let lastTxt='',lastAuto=0,lastHash='',crashedThisRun=false,uncleanStart=false;
const flagFile=()=>path.join(app.getPath('userData'),'running.flag');
function pruneAutosaves(){try{const d=asDir(),now=Date.now(),L=fs.readdirSync(d).filter(f=>/^autosave-.*\.json\.gz$/.test(f)).map(f=>({f,t:fs.statSync(path.join(d,f)).mtimeMs})).sort((a,b)=>b.t-a.t),seen=new Set();
 L.forEach(x=>{const age=now-x.t;let k;if(age>7*864e5){try{fs.unlinkSync(path.join(d,x.f))}catch(e){}return}
  k=age<72e5?'a'+Math.floor(age/6e5):age<864e5?'b'+Math.floor(age/36e5):'c'+Math.floor(age/216e5);if(/crash|hang/.test(x.f))return;if(seen.has(k)){try{fs.unlinkSync(path.join(d,x.f))}catch(e){}}else seen.add(k)})}catch(e){}}
function autosave(txt,force,tag){try{if(!txt)return;const n=Date.now();if(!force&&n-lastAuto<6e5)return;const h=crypto.createHash('md5').update(txt).digest('hex');if(h===lastHash&&!force)return;lastHash=h;lastAuto=n;
 const name='autosave-'+new Date(n).toISOString().replace(/[:.]/g,'-').slice(0,19)+(tag?'-'+tag:'')+'.json.gz';const fp=path.join(asDir(),name);if(force){try{fs.writeFileSync(fp,zlib.gzipSync(Buffer.from(txt)));pruneAutosaves()}catch(x){}}else zlib.gzip(Buffer.from(txt),(er,z)=>{if(er)return;fs.writeFile(fp,z,e2=>{if(!e2)pruneAutosaves()})})}catch(e){}}
ipcMain.handle('listAutosaves',()=>{try{const d=asDir();return fs.readdirSync(d).filter(f=>/^autosave-.*\.json\.gz$/.test(f)).map(f=>{const s=fs.statSync(path.join(d,f));const t=(f.match(/-(crash|hang|memory|manual)\.json\.gz$/)||[])[1];return{name:f,time:s.mtimeMs,size:s.size,tag:t||''}}).sort((a,b)=>b.time-a.time)}catch(e){return[]}});
ipcMain.handle('readAutosave',(e,n)=>{try{if(!/^autosave-[\w-]+\.json\.gz$/.test(n))return null;return zlib.gunzipSync(fs.readFileSync(path.join(asDir(),n))).toString('utf8')}catch(x){return null}});
ipcMain.handle('autosaveNow',()=>{autosave(lastTxt,true,'manual');return true});
ipcMain.handle('openAutosaves',()=>{shell.openPath(asDir());return true});
ipcMain.handle('crashInfo',()=>{let t=0;try{t=fs.statSync(path.join(app.getPath('userData'),'studio-local.json')).mtimeMs}catch(e){}const u=uncleanStart||crashedThisRun;uncleanStart=false;crashedThisRun=false;return{unclean:u,time:t}});
process.on('uncaughtException',err=>{try{autosave(lastTxt,true,'crash');fs.appendFileSync(path.join(app.getPath('userData'),'crash-log.txt'),new Date().toISOString()+' '+(err&&err.stack||err)+'\n')}catch(e){}});
app.on('before-quit',()=>{try{if(lastTxt)fs.writeFileSync(path.join(app.getPath('userData'),'studio-local.json'),lastTxt)}catch(e){}try{const d=cfg().dir;if(lastTxt&&d&&fs.existsSync(d))fs.writeFileSync(path.join(d,'studio-latest.json'),lastTxt)}catch(e){}try{autosave(lastTxt,true,'');fs.unlinkSync(flagFile())}catch(e){}});
ipcMain.handle('dirStatus',()=>{const d=cfg().dir;return d&&fs.existsSync(d)?d:null});
ipcMain.handle('pickDir',async()=>{const r=await dialog.showOpenDialog(win,{title:'Choose a folder on your flash drive',properties:['openDirectory','createDirectory']});if(r.canceled)return null;setCfg({dir:r.filePaths[0]});return r.filePaths[0]});
/* backups are written in the background (a slow flash drive no longer freezes the window); only the newest text is ever written */
let bkRun=false,bkTxt=null,bkWait=[];
async function bkDo(txt){const fp=fs.promises;try{await fp.writeFile(path.join(app.getPath('userData'),'studio-local.json'),txt)}catch(x){}
 const d=cfg().dir;if(!d)return{ok:false};try{await fp.access(d)}catch(e){return{ok:false}}
 try{await fp.writeFile(path.join(d,'studio-latest.json'),txt);const n=Date.now();
  if(n-lastStamp>120000){lastStamp=n;await fp.writeFile(path.join(d,'studio-backup-'+new Date().toISOString().replace(/[:.]/g,'-').slice(0,19)+'.json'),txt);
   const old=(await fp.readdir(d)).filter(f=>f.startsWith('studio-backup-')).sort();while(old.length>30)await fp.unlink(path.join(d,old.shift()))}
  return{ok:true,path:d}}catch(x){return{ok:false}}}
function bkKick(){if(bkRun||bkTxt==null)return;bkRun=true;const t=bkTxt,w=bkWait;bkTxt=null;bkWait=[];bkDo(t).catch(()=>({ok:false})).then(r=>{w.forEach(f=>f(r));bkRun=false;bkKick()})}
ipcMain.handle('backup',(e,txt)=>{lastTxt=txt;autosave(txt);return new Promise(res=>{bkTxt=txt;bkWait.push(res);bkKick()})});
/* ---------- Claude connector (off until you turn it on in Settings > Claude) ---------- */
let conn=null,lastConnAct=0;
async function connStart(){if(conn)return conn;const cs=require('./connector-server');
 conn=await cs.start({dir:app.getPath('userData'),version:app.getVersion(),
  call:(op,args)=>win.webContents.executeJavaScript('window.__connector('+JSON.stringify(op)+','+JSON.stringify(args)+')'),
  canWrite:()=>cfg().connectorWrite!==false,beforeWrite:()=>autosave(lastTxt,true,'claude'),onActivity:()=>{lastConnAct=Date.now()}});return conn}
function connStop(){try{conn&&conn.stop()}catch(e){}conn=null}
const connInfo=()=>({on:!!conn,write:cfg().connectorWrite!==false,last:lastConnAct,dir:app.getPath('userData')});

/* v1.39: per-board version history (kept on disk, not in the studio file) and a small report for "Report a problem" */
const histDir=id=>{const d=path.join(app.getPath('userData'),'history',String(id).replace(/[^\w-]/g,'_'));try{fs.mkdirSync(d,{recursive:true})}catch(e){}return d};
ipcMain.handle('histSave',async(e,id,name,txt)=>{try{const d=histDir(id),ts=Date.now();await fs.promises.writeFile(path.join(d,ts+'.json'),JSON.stringify({ts,name:String(name||''),board:txt}));const fl=(await fs.promises.readdir(d)).filter(f=>/^\d+\.json$/.test(f)).sort();while(fl.length>40){try{await fs.promises.unlink(path.join(d,fl.shift()))}catch(x){}}return{ts}}catch(x){return{error:String(x&&x.message||x)}}});
ipcMain.handle('histList',async(e,id)=>{try{const d=histDir(id),out=[];for(const f of(await fs.promises.readdir(d)).filter(f=>/^\d+\.json$/.test(f)).sort().reverse()){try{const st=await fs.promises.stat(path.join(d,f));out.push({ts:+f.slice(0,-5),size:st.size})}catch(x){}}
 for(const o of out.slice(0,40)){try{o.name=JSON.parse(await fs.promises.readFile(path.join(d,o.ts+'.json'),'utf8')).name}catch(x){}}return out}catch(x){return[]}});
ipcMain.handle('histGet',async(e,id,ts)=>{try{return JSON.parse(await fs.promises.readFile(path.join(histDir(id),(+ts)+'.json'),'utf8')).board}catch(x){return null}});
ipcMain.handle('histDel',async(e,id,ts)=>{try{const d=histDir(id);if(ts)await fs.promises.unlink(path.join(d,(+ts)+'.json'));else for(const f of await fs.promises.readdir(d))await fs.promises.unlink(path.join(d,f));return true}catch(x){return false}});
ipcMain.handle('problemInfo',()=>{let crash='';try{crash=fs.readFileSync(path.join(app.getPath('userData'),'crash-log.txt'),'utf8').slice(-4000)}catch(e){}return{version:app.getVersion(),electron:process.versions.electron,chrome:process.versions.chrome,platform:process.platform+' '+process.arch,crash,connector:!!conn,backupDrive:!!cfg().dir,uptimeMin:Math.round(process.uptime()/60)}});
ipcMain.handle('connectorGet',()=>connInfo());
ipcMain.handle('connectorSet',async(e,on)=>{setCfg({connector:!!on});try{if(on)await connStart();else connStop()}catch(x){setCfg({connector:false});connStop();return Object.assign(connInfo(),{error:String(x&&x.message||x)})}return connInfo()});
ipcMain.handle('connectorWrite',(e,v)=>{setCfg({connectorWrite:!!v});return connInfo()});
ipcMain.handle('connectorSaveExt',async()=>{const src=path.join(__dirname,'mcp','Lucid-Studio-Claude.mcpb');if(!fs.existsSync(src))return{error:'The extension file is missing from this build.'};
 const r=await dialog.showSaveDialog(win,{title:'Save the Claude extension',defaultPath:path.join(app.getPath('downloads'),'Lucid-Studio-Claude.mcpb'),filters:[{name:'Claude extension',extensions:['mcpb']}]});if(r.canceled||!r.filePath)return null;
 fs.writeFileSync(r.filePath,fs.readFileSync(src));try{shell.showItemInFolder(r.filePath)}catch(e){}return{path:r.filePath}});
app.on('will-quit',()=>connStop());
/* updates: looks at the newest GitHub release of the repo you set (the build workflow publishes one each time) */
async function diag(repo,st){
 if(st!==404)return 'GitHub answered '+st+(st==403?' (rate limit, try again in a few minutes)':'');
 try{const h={'User-Agent':'Lucid-Studio','Accept':'application/vnd.github+json'};
  const r=await fetch('https://api.github.com/repos/'+repo,{headers:h});
  if(r.status==404)return 'GitHub cannot see the repository "'+repo+'". Either the name is spelled differently, or it is PRIVATE (the app cannot read private repositories). Fix: on GitHub open the repository > Settings > scroll to Danger Zone > Change visibility > Make public.';
  if(r.ok){const t=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=5',{headers:h});const l=t.ok?await t.json():[];
   if(!l.length)return 'The repository is public but has no Release yet. Open its Actions tab: the "Build Lucid Studio" run must finish with a green tick (it creates the Release with the exe). If it is red, open it and send me the error.';
   return 'Repository found, but its newest release is a draft or pre-release ('+(l[0].tag_name||'?')+'). Publish it as a normal release.'}
 }catch(e){}
 return 'GitHub answered 404 (repository not found, private, or no Release published yet).'}
ipcMain.handle('checkUpdate',async()=>{const repo=cfg().repo;if(!repo)return{repo:null,cur:app.getVersion()};try{const r=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{'User-Agent':'Lucid-Studio','Accept':'application/vnd.github+json'}});if(!r.ok)return{repo,cur:app.getVersion(),error:await diag(repo,r.status)};const j=await r.json();const lt=lightAsset(j);return{repo,cur:app.getVersion(),tag:String(j.tag_name||'').replace(/^v/,''),url:j.html_url,light:!!lt,size:lt?lt.size:0}}catch(e){return{repo,cur:app.getVersion(),error:'Could not reach GitHub: '+e.message}}});

/* one-click update: download the new exe from the newest GitHub Release, then a tiny helper script swaps it in and restarts the app (portable exe only) */
/* ---------- small updates: only the app code (about 1 MB) is downloaded, the exe stays ---------- */
const SHELL=()=>global.__lucidShell||1,codeDir=()=>path.join(app.getPath('userData'),'code');
function lightAsset(rel){try{const a=(rel.assets||[]).find(x=>{const m=/^Lucid-Studio-code-v[\w.]+-s(\d+)\.bundle$/.exec(x.name);return m&&+m[1]===SHELL()});return a&&String(a.browser_download_url).startsWith('https://github.com/')?a:null}catch(e){return null}}
async function lightUpdate(rel,a,tag,restart){
 const d=await fetch(a.browser_download_url,{headers:{'User-Agent':'Lucid-Studio'}});if(!d.ok)throw new Error('download failed ('+d.status+')');
 const total=+d.headers.get('content-length')||a.size||0;let got=0,last=-1;const parts=[];
 for await(const ch of d.body){parts.push(ch);got+=ch.length;const p=total?Math.floor(got/total*100):0;if(p!==last){last=p;try{win.webContents.send('updProgress',p)}catch(e){}}}
 const buf=Buffer.concat(parts);if(total&&got<total)throw new Error('the download was incomplete');
 const r=require('./lightinstall').installBundle(buf,tag,SHELL(),codeDir(),__dirname);
 /* only screen files changed: reload the window with the new files (instant). Otherwise restart the app. */
 if(r.onlyRenderer&&win&&!win.isDestroyed()){app.getVersion=()=>tag;global.__lucidCode=tag;try{await win.loadFile(path.join(r.dir,'renderer','index.html'))}catch(e){restart()}}else restart()}
function restartApp(){const self=process.env.PORTABLE_EXECUTABLE_FILE;
 if(process.platform==='win32'&&self){require('child_process').spawn('cmd.exe',['/c','timeout /t 3 /nobreak >nul & start "" "'+String(self).replace(/%/g,'%%')+'"'],{detached:true,stdio:'ignore',windowsHide:true}).unref();setTimeout(()=>app.quit(),400)}
 else{app.relaunch();setTimeout(()=>app.exit(0),400)}}
ipcMain.handle('installUpdate',async()=>{try{fs.unlinkSync(flagFile())}catch(e){}
 const repo=cfg().repo,self=process.env.PORTABLE_EXECUTABLE_FILE,fail=reason=>({ok:false,reason});
 /* a small update when the release has one for this runtime */
 try{if(repo){const r0=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{'User-Agent':'Lucid-Studio','Accept':'application/vnd.github+json'}});if(r0.ok){const rel=await r0.json(),a=lightAsset(rel),tag=String(rel.tag_name||'').replace(/^v/,'');
   if(a&&/^[\w.-]+$/.test(tag)){try{await lightUpdate(rel,a,tag,restartApp);return{ok:true,tag,light:true}}catch(e){try{win.webContents.send('updProgress',0)}catch(x){}/* fall through to the full download */}}}}}catch(e){}
 if(process.platform!=='win32'||!self)return fail('Automatic update only works in the built exe. Opening the download page instead.');
 if(!repo)return fail('No update repository set (Settings > Updates).');
 try{
  const r=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{'User-Agent':'Lucid-Studio','Accept':'application/vnd.github+json'}});
  if(!r.ok)return fail(await diag(repo,r.status));
  const j=await r.json(),tag=String(j.tag_name||'').replace(/^v/,'');
  if(!/^[\w.-]+$/.test(tag))return fail('Unexpected version name in the release.');
  const a=(j.assets||[]).find(x=>/^Lucid-Studio-v[\w.-]+\.exe$/.test(x.name)&&String(x.browser_download_url).startsWith('https://github.com/'+repo+'/releases/download/'));
  if(!a)return fail('That release has no exe attached yet. Wait for the build to finish, then try again.');
  const tmp=path.join(app.getPath('temp'),'lucid-update-'+tag+'.exe'),d=await fetch(a.browser_download_url,{headers:{'User-Agent':'Lucid-Studio'}});
  if(!d.ok||!d.body)return fail('Download failed ('+d.status+').');
  const total=+d.headers.get('content-length')||a.size||0;let got=0,last=-1;const out=fs.createWriteStream(tmp);
  for await(const ch of d.body){got+=ch.length;if(!out.write(ch))await new Promise(s=>out.once('drain',s));const p=total?Math.floor(got/total*100):0;if(p!==last){last=p;try{win.webContents.send('updProgress',p)}catch(e){}}}
  await new Promise((s,x)=>{out.on('error',x);out.end(s)});
  if((total&&got<total)||got<5e6){try{fs.unlinkSync(tmp)}catch(e){}return fail('The download was incomplete. Try again.')}
  const dest=self,bat=path.join(app.getPath('temp'),'lucid-update.bat'),q=s=>String(s).replace(/%/g,'%%');
  fs.writeFileSync(bat,['@echo off','set n=0',':w','set /a n+=1','del /f /q "'+q(self)+'" >nul 2>&1','if exist "'+q(self)+'" if %n% lss 60 (timeout /t 1 /nobreak >nul & goto w)','move /y "'+q(tmp)+'" "'+q(dest)+'" >nul','start "" "'+q(dest)+'"','(goto) 2>nul & del "%~f0"',''].join('\r\n'));
  require('child_process').spawn('cmd.exe',['/c',bat],{detached:true,stdio:'ignore',windowsHide:true}).unref();
  setTimeout(()=>app.quit(),400);return{ok:true,tag}
 }catch(e){return fail('Update failed: '+e.message)}});
ipcMain.handle('setRepo',(e,r)=>{r=String(r||'').trim().replace(/^https?:\/\/github\.com\//,'').replace(/\/$/,'');if(r&&!/^[\w.-]+\/[\w.-]+$/.test(r))return false;setCfg({repo:r});return true});
ipcMain.handle('openUrl',(e,u)=>{if(/^https:\/\/github\.com\//.test(String(u)))shell.openExternal(u);return true});
ipcMain.handle('loadLocal',()=>{try{return fs.readFileSync(path.join(app.getPath('userData'),'studio-local.json'),'utf8')}catch(e){return null}});
ipcMain.handle('driveState',()=>{const d=cfg().dir;return{set:!!d,ok:!!d&&fs.existsSync(d),dir:d||null}});
ipcMain.handle('listBackups',()=>{try{const d=cfg().dir;return fs.readdirSync(d).filter(f=>/^studio-(backup-.*|latest)\.json$/.test(f)).map(f=>({name:f,time:fs.statSync(path.join(d,f)).mtimeMs,size:fs.statSync(path.join(d,f)).size})).sort((a,b)=>b.time-a.time)}catch(e){return[]}});
ipcMain.handle('restoreFile',(e,n)=>{try{if(!/^studio-(backup-[\w-]+|latest)\.json$/.test(n))return null;return fs.readFileSync(path.join(cfg().dir,n),'utf8')}catch(x){return null}});
ipcMain.handle('restore',()=>{try{return fs.readFileSync(path.join(cfg().dir,'studio-latest.json'),'utf8')}catch(e){return null}});

/* electron has no prompt(), so this gives the app one */
ipcMain.on('prompt',(ev,msg,def)=>{let done=false;const pw=new BrowserWindow({width:420,height:170,parent:win,modal:true,resizable:false,minimizable:false,autoHideMenuBar:true,title:'Lucid Studio',webPreferences:{nodeIntegration:true,contextIsolation:false}});
 const html=`<body style="font:14px system-ui;padding:14px"><div id=m></div><input id=i style="width:100%;margin:10px 0;padding:6px"><div style="text-align:right"><button id=c>Cancel</button> <button id=o>OK</button></div><script>const{ipcRenderer:r}=require('electron');const q=new URLSearchParams(location.hash.slice(1));m.textContent=q.get('m');i.value=q.get('d');i.focus();i.select();
 const fin=v=>r.send('prompt-done',v);o.onclick=()=>fin(i.value);c.onclick=()=>fin(null);i.onkeydown=e=>{if(e.key=='Enter')fin(i.value);if(e.key=='Escape')fin(null)}<\/script>`;
 pw.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(html)+'#m='+encodeURIComponent(msg||'')+'&d='+encodeURIComponent(def||''));
 const fin=(e,v)=>{if(done)return;done=true;ev.returnValue=v;pw.destroy();refocus()};
 ipcMain.once('prompt-done',fin);pw.on('closed',()=>{if(!done){done=true;ipcMain.removeListener('prompt-done',fin);ev.returnValue=null;refocus()}})});
ipcMain.on('confirm',(ev,t)=>{ev.returnValue=dialog.showMessageBoxSync(win,{type:'question',buttons:['OK','Cancel'],defaultId:0,cancelId:1,message:String(t)})==0;refocus()});
ipcMain.on('alert',(ev,t)=>{dialog.showMessageBoxSync(win,{buttons:['OK'],message:String(t)});ev.returnValue=null;refocus()});

/* Pinterest: you log in and open the board in a window, then click the blue Collect button; only real pins (links to /pin/) are read */
ipcMain.handle('pinterest',async(e,url)=>{const w=new BrowserWindow({width:1100,height:850,parent:win,title:'Pinterest - log in, open your board, then click the blue Collect button',webPreferences:{partition:'persist:pin'}});
 const inject=()=>w.isDestroyed()?0:w.webContents.executeJavaScript(`(()=>{if(document.getElementById('lucid-go')||!document.body)return;const b=document.createElement('button');b.id='lucid-go';b.textContent='Collect pins from this page';b.style.cssText='position:fixed;z-index:2147483647;right:16px;bottom:16px;padding:12px 18px;font:600 15px system-ui;background:#1f4fd8;color:#fff;border:0;border-radius:8px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';b.onclick=()=>{window.__lucidGo=1;b.textContent='Collecting... keep this window open';b.disabled=true};document.body.append(b)})()`).catch(()=>{});
 w.on('page-title-updated',ev=>ev.preventDefault());
 try{w.loadURL(url).catch(()=>{});
  for(;;){if(w.isDestroyed())throw new Error('The Pinterest window was closed before collecting');await inject();
   if(await w.webContents.executeJavaScript('!!window.__lucidGo').catch(()=>false))break;await new Promise(r=>setTimeout(r,700))}
  const COLLECT=`(async()=>{const s=new Set();let same=0,last=0;for(let i=0;i<80&&same<4&&s.size<300;i++){document.querySelectorAll('a[href*="/pin/"] img').forEach(im=>{const u=im.currentSrc||im.src;if(/i\\.pinimg\\.com/.test(u)&&!/\\/(30x30|60x60|75x75)/.test(u))s.add(u.replace(/\\/\\d+x(\\d+)?(_RS)?\\//,'/736x/'))});window.scrollBy(0,1200);await new Promise(r=>setTimeout(r,900));same=s.size==last?same+1:0;last=s.size}return[...s]})()`;
  const secScan=`(()=>{const p=location.pathname.split('/').filter(Boolean);if(p.length!=2)return{board:decodeURIComponent(p[p.length-1]||'Pinterest').replace(/-/g,' '),secs:[]};const out=new Map();document.querySelectorAll('a[href]').forEach(a=>{let h;try{h=new URL(a.href,location.href)}catch(e){return}if(h.hostname!=location.hostname)return;const q=h.pathname.split('/').filter(Boolean);if(q.length==3&&q[0]==p[0]&&q[1]==p[1]&&!/^(pins|_created|_saved|more_ideas|activity)$/.test(q[2])&&!out.has(h.pathname))out.set(h.pathname,{url:h.href,name:(()=>{const bad=/^(see pin|see all|see more|view|more|pins?|\\d+.*)$/i;const c=[a.getAttribute('aria-label'),a.title,...(a.innerText||'').split('\\n')].map(x=>(x||'').replace(/\\s*\\d+\\s*pins?$/i,'').trim()).filter(x=>x&&!bad.test(x));return c[0]||decodeURIComponent(q[2]).replace(/-/g,' ')})()})});return{board:decodeURIComponent(p[1]).replace(/-/g,' '),secs:[...out.values()].slice(0,30)}})()`;
  const info=await w.webContents.executeJavaScript(secScan).catch(()=>({board:'Pinterest',secs:[]}));
  const grab=async urls=>{const out=[];for(const u of urls){try{const r=await w.webContents.session.fetch(u);out.push('data:'+(r.headers.get('content-type')||'image/jpeg')+';base64,'+Buffer.from(await r.arrayBuffer()).toString('base64'))}catch(x){}}return out};
  const groups=[{name:info.board,imgs:await grab(await w.webContents.executeJavaScript(COLLECT))}];
  for(const sc of info.secs){if(w.isDestroyed())break;try{await w.loadURL(sc.url).catch(()=>{});await new Promise(r=>setTimeout(r,3000));groups.push({name:sc.name,imgs:await grab(await w.webContents.executeJavaScript(COLLECT))})}catch(x){}}
  const out=groups.filter(g=>g.imgs.length);
  return out}finally{if(!w.isDestroyed())w.destroy();refocus()}});

/* Pinterest, v1.41: live progress, no downloading until you pick pins, cancel, pin titles */
let pinStop=null;
ipcMain.handle('pinCancel',()=>{if(pinStop)pinStop()});
ipcMain.handle('pin2',async(e,url,opts)=>{opts=opts||{};const max=Math.max(10,Math.min(600,+opts.max||300)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const w=new BrowserWindow({width:1100,height:850,parent:win,title:'Pinterest - log in, open your board, then click the blue Collect button',webPreferences:{partition:'persist:pin'}});
 let cancelled=false;pinStop=()=>{cancelled=true;if(!w.isDestroyed())w.destroy()};
 const send=m=>{try{win.webContents.send('pinProgress',m)}catch(x){}};
 const inject=()=>w.isDestroyed()?0:w.webContents.executeJavaScript(`(()=>{if(document.getElementById('lucid-go')||!document.body)return;const b=document.createElement('button');b.id='lucid-go';b.textContent='Collect pins from this page';b.style.cssText='position:fixed;z-index:2147483647;right:16px;bottom:16px;padding:12px 18px;font:600 15px system-ui;background:#1f4fd8;color:#fff;border:0;border-radius:8px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';b.onclick=()=>{window.__lucidGo=1;b.textContent='Collecting... keep this window open';b.disabled=true};document.body.append(b)})()`).catch(()=>{});
 w.on('page-title-updated',ev=>ev.preventDefault());
 const COLLECT=`(async(max)=>{const m=new Map();let same=0,last=0;window.__lucidN=0;for(let i=0;i<150&&same<4&&m.size<max;i++){document.querySelectorAll('a[href*="/pin/"]').forEach(a=>{const im=a.querySelector('img');if(!im)return;const u=im.currentSrc||im.src||'';if(!/i\\.pinimg\\.com/.test(u)||/\\/(30x30|60x60|75x75)/.test(u))return;const mm=a.href.match(/\\/pin\\/(\\d+)/),id=mm?mm[1]:u;if(!m.has(id))m.set(id,{id,u:u.replace(/\\/\\d+x(\\d+)?(_RS)?\\//,'/736x/'),t:u.replace(/\\/\\d+x(\\d+)?(_RS)?\\//,'/236x/'),title:(im.alt||'').trim().slice(0,200),href:a.href.split('?')[0]})});window.__lucidN=m.size;window.scrollBy(0,1200);await new Promise(r=>setTimeout(r,900));same=m.size==last?same+1:0;last=m.size}return[...m.values()].slice(0,max)})(${max})`;
 const secScan=`(()=>{const p=location.pathname.split('/').filter(Boolean);if(p.length!=2)return{board:decodeURIComponent(p[p.length-1]||'Pinterest').replace(/-/g,' '),secs:[]};const out=new Map();document.querySelectorAll('a[href]').forEach(a=>{let h;try{h=new URL(a.href,location.href)}catch(e){return}if(h.hostname!=location.hostname)return;const q=h.pathname.split('/').filter(Boolean);if(q.length==3&&q[0]==p[0]&&q[1]==p[1]&&!/^(pins|_created|_saved|more_ideas|activity)$/.test(q[2])&&!out.has(h.pathname))out.set(h.pathname,{url:h.href,name:(()=>{const bad=/^(see pin|see all|see more|view|more|pins?|\\d+.*)$/i;const c=[a.getAttribute('aria-label'),a.title,...(a.innerText||'').split('\\n')].map(x=>(x||'').replace(/\\s*\\d+\\s*pins?$/i,'').trim()).filter(x=>x&&!bad.test(x));return c[0]||decodeURIComponent(q[2]).replace(/-/g,' ')})()})});return{board:decodeURIComponent(p[1]).replace(/-/g,' '),secs:[...out.values()].slice(0,30)}})()`;
 const collect=async label=>{const pr=w.webContents.executeJavaScript(COLLECT);const tick=setInterval(async()=>{if(w.isDestroyed())return;const n=await w.webContents.executeJavaScript('window.__lucidN||0').catch(()=>0);send({phase:'collect',n,label})},500);try{return await pr}finally{clearInterval(tick)}};
 try{w.loadURL(url).catch(()=>{});send({phase:'wait'});
  for(;;){if(w.isDestroyed())throw new Error(cancelled?'Cancelled':'The Pinterest window was closed before collecting');await inject();
   if(await w.webContents.executeJavaScript('!!window.__lucidGo').catch(()=>false))break;await sleep(700)}
  const info=opts.sections===false?{board:'Pinterest',secs:[]}:await w.webContents.executeJavaScript(secScan).catch(()=>({board:'Pinterest',secs:[]}));
  const groups=[{name:info.board||'Pinterest',pins:await collect(info.board||'Pinterest')}];
  const seen=new Set(groups[0].pins.map(p=>p.id));
  for(let i=0;i<info.secs.length;i++){const sc=info.secs[i];if(cancelled||w.isDestroyed())break;try{send({phase:'section',n:i+1,of:info.secs.length,label:sc.name});await w.loadURL(sc.url).catch(()=>{});await sleep(3000);const ps=(await collect(sc.name)).filter(p=>!seen.has(p.id));ps.forEach(p=>seen.add(p.id));groups.push({name:sc.name,pins:ps})}catch(x){}}
  if(cancelled)throw new Error('Cancelled');
  return groups.filter(g=>g.pins.length)}
 finally{pinStop=null;if(!w.isDestroyed())w.destroy();refocus()}});
ipcMain.handle('pinFetch',async(e,urls)=>{const ses=session.fromPartition('persist:pin'),out=new Array(urls.length).fill(null);let next=0,done=0,stop=false;pinStop=()=>{stop=true};
 const send=m=>{try{win.webContents.send('pinProgress',m)}catch(x){}};
 const work=async()=>{while(!stop){const i=next++;if(i>=urls.length)return;try{if(/^https:\/\/i\.pinimg\.com\//.test(urls[i])){const r=await ses.fetch(urls[i]);if(r.ok){const b=Buffer.from(await r.arrayBuffer());if(b.length<8e6)out[i]='data:'+(r.headers.get('content-type')||'image/jpeg')+';base64,'+b.toString('base64')}}}catch(x){}done++;send({phase:'download',n:done,of:urls.length})}};
 try{await Promise.all([work(),work(),work(),work()])}finally{pinStop=null}
 if(stop)throw new Error('Cancelled');return out});

/* Google Docs / Sheets / Slides: downloads the text export using your Google sign-in */
const gx=url=>{const m=url.match(/\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);if(!m)return null;const k=m[1],id=m[2],g=(url.match(/gid=(\d+)/)||[])[1];
 return{id,mime:k=='spreadsheets'?'text/csv':'text/plain',kind:{document:'Google Doc',spreadsheets:'Google Sheet',presentation:'Google Slides'}[k],u:`https://docs.google.com/${k}/d/${id}/`+(k=='presentation'?'export/txt':k=='document'?'export?format=txt':'export?format=csv'+(g?'&gid='+g:''))}};
ipcMain.handle('google',async(e,url)=>{const x=gx(url);if(!x)throw new Error('That is not a Google Doc, Sheet or Slides link');const ses=session.fromPartition('persist:google');
 try{const tk=await token();if(tk){const r=await fetch(`https://www.googleapis.com/drive/v3/files/${x.id}/export?mimeType=${encodeURIComponent(x.mime)}`,{headers:{Authorization:'Bearer '+tk}});if(r.ok)return{kind:x.kind,text:(await r.text()).replace(/^\uFEFF/,'').slice(0,60000)}}}catch(e){}

 const get=async()=>{try{const r=await ses.fetch(x.u),t=await r.text();return r.ok&&!/^\s*<(!doctype|html)/i.test(t)?t:null}catch(e){return null}};
 let t=await get();
 if(t===null){const w=new BrowserWindow({width:1000,height:800,parent:win,webPreferences:{partition:'persist:google'}});await w.loadURL(url);await dialog.showMessageBox(w,{message:'Sign in to Google in this window until you can see the file, then click OK.'});w.destroy();refocus();t=await get()}
 if(t===null)throw new Error('Could not open that file. Check that your account can view it.');return{kind:x.kind,text:t.replace(/^\uFEFF/,'').slice(0,60000)}});

/* Google sign-in through your normal browser (Google blocks sign-in inside app windows) */
let tokCache=null;
async function token(){const c=cfg().g;if(!c||!c.refresh)return null;if(tokCache&&tokCache.exp>Date.now()+60000)return tokCache.at;
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:c.id,client_secret:c.secret,refresh_token:c.refresh,grant_type:'refresh_token'})}),j=await r.json();
 if(!j.access_token)throw new Error('Google sign-in expired. Click Connect Google again.');tokCache={at:j.access_token,exp:Date.now()+j.expires_in*1000};return j.access_token}
ipcMain.handle('gConnect',(e,id,secret)=>new Promise((res,rej)=>{let ru='';
 const srv=http.createServer(async(q,s)=>{const code=new URL(q.url,'http://127.0.0.1').searchParams.get('code');if(!code){s.end('Waiting for Google...');return}
  s.end('<body style="font:16px system-ui;padding:40px">Connected. You can close this tab and go back to Lucid Studio.</body>');srv.close();
  try{const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:id,client_secret:secret,redirect_uri:ru,grant_type:'authorization_code'})}),j=await r.json();
   if(!j.refresh_token)return rej(new Error(j.error_description||'Google did not return a sign-in token'));setCfg({g:{id,secret,refresh:j.refresh_token}});tokCache=null;res(true)}catch(x){rej(x)}});
 srv.listen(0,'127.0.0.1',()=>{ru='http://127.0.0.1:'+srv.address().port;shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:id,redirect_uri:ru,response_type:'code',scope:'https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.readonly',access_type:'offline',prompt:'consent'}))});
 setTimeout(()=>{try{srv.close()}catch(e){}rej(new Error('Timed out waiting for Google'))},300000)}));

/* two-way doc sync: read and replace the text of a Google Doc */
async function docRead(id,tk){const r=await fetch('https://docs.googleapis.com/v1/documents/'+id,{headers:{Authorization:'Bearer '+tk}}),j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'Could not read the doc');
 let full='';const segs=[];(j.body.content||[]).forEach(b=>((b.paragraph&&b.paragraph.elements)||[]).forEach(el=>{if(el.textRun){segs.push({o:full.length,s:el.startIndex,n:el.textRun.content.length});full+=el.textRun.content}}));
 return{title:j.title,text:full.replace(/\n$/,''),full,segs,rev:j.revisionId}}
ipcMain.handle('gDocRead',async(e,id)=>{const tk=await token();if(!tk)throw new Error('Click Connect Google first');return docRead(id,tk)});
ipcMain.handle('gDocWrite',async(e,id,text,known)=>{const tk=await token();if(!tk)throw new Error('Click Connect Google first');const d=await docRead(id,tk);
 const req=require('./docsync').buildRequests(d.full.replace(/\n$/,''),text,d.segs);if(!req.length)return true;
 const r=await fetch(`https://docs.googleapis.com/v1/documents/${id}:batchUpdate`,{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify({requests:req,writeControl:{requiredRevisionId:d.rev}})});
 if(!r.ok)throw new Error(((await r.json()).error||{}).message||'Could not write to the doc');return true});

ipcMain.handle('cfgExport',(e,secrets)=>{const o=JSON.parse(JSON.stringify(cfg()));if(!secrets)delete o.g;return o});
ipcMain.handle('cfgImport',(e,o)=>{try{if(!o||typeof o!=='object')return false;const keep=cfg();const n=Object.assign({},o);if(!o.g&&keep.g)n.g=keep.g;fs.writeFileSync(cfgP(),JSON.stringify(n));tokCache=null;return true}catch(x){return false}});
ipcMain.handle('gDisconnect',()=>{setCfg({g:null});tokCache=null;return true});

ipcMain.on('win',(e,c)=>{const w=BrowserWindow.fromWebContents(e.sender);if(!w)return;if(c=='min')w.minimize();else if(c=='max')w.isMaximized()?w.unmaximize():w.maximize();else if(c=='close')w.close()});

/* PNG and PDF export of a board: the board page is rendered in a hidden window, then saved */
ipcMain.handle('exportBoard',async(e,o)=>{
 const {html,w,h,fmt,name}=o||{};
 const r=await dialog.showSaveDialog(win,{defaultPath:(name||'board')+'.'+fmt,filters:[fmt=='pdf'?{name:'PDF',extensions:['pdf']}:{name:'PNG image',extensions:['png']}]});
 if(r.canceled||!r.filePath)return false;
 const tmp=path.join(app.getPath('temp'),'lucid-export-'+Date.now()+'.html');
 fs.writeFileSync(tmp,html,'utf8');
 const ew=new BrowserWindow({show:false,width:Math.max(200,Math.ceil(w)),height:Math.max(200,Math.ceil(h)),webPreferences:{offscreen:false,contextIsolation:true,sandbox:true}});
 try{
  await ew.loadFile(tmp);
  await new Promise(res=>setTimeout(res,400));
  if(fmt=='pdf'){
   const buf=await ew.webContents.printToPDF({printBackground:true,margins:{top:0,bottom:0,left:0,right:0},pageSize:{width:Math.ceil(w*25400/96),height:Math.ceil(h*25400/96)}});
   fs.writeFileSync(r.filePath,buf);
  }else{
   const img=await ew.webContents.capturePage({x:0,y:0,width:Math.ceil(w),height:Math.ceil(h)});
   fs.writeFileSync(r.filePath,img.toPNG());
  }
  return true;
 }finally{
  if(!ew.isDestroyed())ew.destroy();
  try{fs.unlinkSync(tmp)}catch(x){}
 }
});

/* v2.2.0 quick capture: Ctrl+Alt+N opens a small always-on-top note window; the text goes to a board in the Studio */
(function(){const{globalShortcut}=require('electron');let cw=null;
 const open=()=>{try{if(cw&&!cw.isDestroyed()){cw.show();cw.focus();return}
  cw=new BrowserWindow({width:460,height:310,frame:false,alwaysOnTop:true,resizable:false,skipTaskbar:true,title:'Quick capture',webPreferences:{preload:path.join(__dirname,'renderer','capture-preload.js'),contextIsolation:true}});
  cw.loadFile(path.join(__dirname,'renderer','capture.html'));cw.on('closed',()=>{cw=null})}catch(e){}};
 app.whenReady().then(()=>{try{globalShortcut.register('CommandOrControl+Alt+N',open)}catch(e){}});
 app.on('will-quit',()=>{try{globalShortcut.unregisterAll()}catch(e){}});
 ipcMain.on('capture-submit',(ev,d)=>{try{if(win&&!win.isDestroyed())win.webContents.send('quick-capture',d)}catch(e){}try{if(cw&&!cw.isDestroyed())cw.close()}catch(e){}});
 ipcMain.on('capture-close',()=>{try{if(cw&&!cw.isDestroyed())cw.close()}catch(e){}});
 ipcMain.handle('capture-boards',async()=>{try{return await win.webContents.executeJavaScript('S.boards.filter(b=>b.type=="board").map(b=>b.name)')}catch(e){return[]}});
})();
