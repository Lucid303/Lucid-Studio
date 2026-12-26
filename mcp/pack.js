/* builds mcp/Lucid-Studio-Claude.mcpb (a zip: manifest.json + server/index.js + icon.png). Run: node mcp/pack.js */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const src=path.join(__dirname,'ext');
const {TOOLS}=require('./ext/server/index.js');
const manifest={manifest_version:'0.2',name:'lucid-studio',display_name:'Lucid Studio',version:'1.1.0',description:'Let Claude read and edit your Lucid Studio boards, notes, worlds, floor plans and 3D builds.',long_description:'Works with the Lucid Studio desktop app on this computer. Turn on the connector in Lucid Studio (Settings > Claude), then ask Claude to read or change your boards.',author:{name:'Lucid Studio'},icon:'icon.png',
 server:{type:'node',entry_point:'server/index.js',mcp_config:{command:'node',args:['${__dirname}/server/index.js']}},
 tools:TOOLS.map(x=>({name:x.t.name,description:x.t.description.split('. ')[0].replace(/\.$/,'')})),
 compatibility:{platforms:['win32','darwin']}};
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
const files=[['manifest.json',Buffer.from(JSON.stringify(manifest,null,2))],['server/index.js',fs.readFileSync(path.join(src,'server','index.js'))]];
const ic=path.join(__dirname,'..','build','icon.png');if(fs.existsSync(ic))files.push(['icon.png',fs.readFileSync(ic)]);
const loc=[],cen=[];let off=0;
files.forEach(([name,data])=>{const nb=Buffer.from(name),def=zlib.deflateRawSync(data,{level:9}),c=crc(data),d=0x21,tm=0;
 const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x0800,6);h.writeUInt16LE(8,8);h.writeUInt16LE(tm,10);h.writeUInt16LE(d,12);h.writeUInt32LE(c,14);h.writeUInt32LE(def.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(nb.length,26);h.writeUInt16LE(0,28);
 loc.push(h,nb,def);
 const e=Buffer.alloc(46);e.writeUInt32LE(0x02014b50,0);e.writeUInt16LE(20,4);e.writeUInt16LE(20,6);e.writeUInt16LE(0x0800,8);e.writeUInt16LE(8,10);e.writeUInt16LE(tm,12);e.writeUInt16LE(d,14);e.writeUInt32LE(c,16);e.writeUInt32LE(def.length,20);e.writeUInt32LE(data.length,24);e.writeUInt16LE(nb.length,28);e.writeUInt32LE(off,42);cen.push(e,nb);
 off+=30+nb.length+def.length});
const cd=Buffer.concat(cen),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(off,16);
const out=path.join(__dirname,'Lucid-Studio-Claude.mcpb');fs.writeFileSync(out,Buffer.concat([...loc,cd,end]));console.log('wrote '+out+' ('+Math.round(fs.statSync(out).size/1024)+' KB, '+files.length+' files)');
