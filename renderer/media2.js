/* Lucid Studio v1.14.5 - audio cut/join and trimmed video export */
(function(){
 const AC=()=>new (window.AudioContext||window.webkitAudioContext)();
 async function decode(it){const ac=AC();try{return await ac.decodeAudioData(await (await fetch(it.src)).arrayBuffer())}finally{ac.close&&ac.close()}}
 /* pieces: array of {ab,from,to} in seconds -> WAV data URL (mono/stereo of first piece, others resampled by index) */
 function toWav(pieces){const sr=pieces[0].ab.sampleRate,ch=Math.max(...pieces.map(p=>p.ab.numberOfChannels));
  const segs=pieces.map(p=>{const r=p.ab.sampleRate,a=Math.floor(p.from*r),b=Math.min(p.ab.length,Math.floor(p.to*r));return{p,a,b,n:Math.max(0,Math.round((b-a)*sr/r))}});
  const n=segs.reduce((s,x)=>s+x.n,0),out=new DataView(new ArrayBuffer(44+n*ch*2)),W=(o,t)=>{for(let i=0;i<t.length;i++)out.setUint8(o+i,t.charCodeAt(i))};
  W(0,'RIFF');out.setUint32(4,36+n*ch*2,true);W(8,'WAVE');W(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,ch,true);out.setUint32(24,sr,true);out.setUint32(28,sr*ch*2,true);out.setUint16(32,ch*2,true);out.setUint16(34,16,true);W(36,'data');out.setUint32(40,n*ch*2,true);
  let o=44;for(const g of segs){const r=g.p.ab.sampleRate,chans=[];for(let c=0;c<ch;c++)chans.push(g.p.ab.getChannelData(Math.min(c,g.p.ab.numberOfChannels-1)));
   for(let i=0;i<g.n;i++){const si=Math.min(g.p.ab.length-1,g.a+Math.floor(i*r/sr));for(let c=0;c<ch;c++){const v=Math.max(-1,Math.min(1,chans[c][si]));out.setInt16(o,v<0?v*0x8000:v*0x7fff,true);o+=2}}}
  return new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(new Blob([out.buffer],{type:'audio/wav'}))})}
 window.lucidToWav=toWav;window.lucidDecode=decode;
 async function cutDialog(it){const M=modal('Cut out a section','380px');let ab;try{ab=await decode(it)}catch(e){M.close();return alert('Could not read this audio: '+e.message)}
  const row=(l,v)=>{const r=ek('div',{className:'row'},M.body);ek('span',{textContent:l},r).style.width='110px';const i=ek('input',{type:'number',step:.1,min:0,value:v},r);i.style.width='120px';return i};
  const s=row('Cut from (sec)',0),e=row('Cut to (sec)',Math.min(1,ab.duration).toFixed(1));
  ek('div',{textContent:'Length: '+ab.duration.toFixed(1)+' s. The part between the two times is removed and the rest is joined. You can undo the last cut from the right-click menu.'},M.body).style.cssText='font-size:12px;color:var(--mut);margin-top:8px';
  ek('button',{textContent:'Cancel',onclick:M.close},M.foot);
  ek('button',{textContent:'Cut',className:'on',onclick:async()=>{const a=Math.max(0,+s.value||0),b=Math.min(ab.duration,+e.value||0);if(b<=a)return alert('"Cut to" must be after "Cut from".');
   const src=await toWav([{ab,from:0,to:a},{ab,from:b,to:ab.duration}]);it.srcBak=it.src;it.src=src;it.ts=0;it.te=null;save();rebuild(it);M.close()}},M.foot)}
 async function joinDialog(it){const others=B().items.filter(i=>i.t=='audio'&&i!=it);if(!others.length)return alert('Add another audio card to this board first.');
  const M=modal('Join audio','380px');const r=ek('div',{className:'row'},M.body);ek('span',{textContent:'Add after this one:'},r);const sel=ek('select',{},r);others.forEach((o,i)=>ek('option',{value:i,textContent:o.name||('Audio '+(i+1))},sel));
  ek('div',{textContent:'Makes a new audio card with both clips joined (trims are kept). The originals stay.'},M.body).style.cssText='font-size:12px;color:var(--mut);margin-top:8px';
  ek('button',{textContent:'Cancel',onclick:M.close},M.foot);
  ek('button',{textContent:'Join',className:'on',onclick:async()=>{try{const o=others[+sel.value],A=await decode(it),Bb=await decode(o);
   const src=await toWav([{ab:A,from:it.ts||0,to:it.te!=null?it.te:A.duration},{ab:Bb,from:o.ts||0,to:o.te!=null?o.te:Bb.duration}]);
   newItem('audio',{src,name:((it.name||'audio').replace(/\.[^.]+$/,'')+' + '+(o.name||'audio').replace(/\.[^.]+$/,''))+'.wav'});save();show();M.close()}catch(e){alert('Could not join: '+e.message)}}},M.foot)}
 function exportVideo(it){const v=document.createElement('video');v.src=it.src;v.muted=false;v.playsInline=true;v.preload='auto';
  if(!v.captureStream&&!v.mozCaptureStream)return alert('This version of the app cannot record video.');
  stat&&stat('Exporting trimmed video (it plays through in real time)...');
  v.onloadedmetadata=()=>{v.currentTime=it.ts||0};
  v.onseeked=()=>{if(v.dataset.go)return;v.dataset.go=1;const st=(v.captureStream||v.mozCaptureStream).call(v),mt=['video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),rec=new MediaRecorder(st,{mimeType:mt}),ch=[];
   rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
   rec.onstop=()=>{const url=URL.createObjectURL(new Blob(ch,{type:'video/webm'})),a=document.createElement('a');a.href=url;a.download=(it.name||'video').replace(/\.[^.]+$/,'')+'-trimmed.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);stat&&stat('Video exported')};
   const end=()=>{if(rec.state!='inactive')rec.stop();v.pause()};v.ontimeupdate=()=>{if(it.te!=null&&v.currentTime>=it.te)end()};v.onended=end;
   rec.start();v.play().catch(e=>{alert('Could not play the video: '+e.message);end()})};
  v.onerror=()=>alert('Could not read this video.')}
 window.lucidExportVideo=exportVideo;window.lucidCut=cutDialog;window.lucidJoin=joinDialog;
})();
