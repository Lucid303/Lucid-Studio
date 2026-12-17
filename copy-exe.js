// also leaves a copy named Lucid-Studio.exe, so an older GitHub build.yml (which looks for that name) still finds the file
const fs=require('fs'),v=require('./package.json').version,a='dist/Lucid-Studio-v'+v+'.exe';
if(fs.existsSync(a))fs.copyFileSync(a,'dist/Lucid-Studio.exe');
