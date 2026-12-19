const{contextBridge,ipcRenderer:r}=require('electron');
contextBridge.exposeInMainWorld('api',{dirStatus:()=>r.invoke('dirStatus'),pickDir:()=>r.invoke('pickDir'),backup:t=>r.invoke('backup',t),restore:()=>r.invoke('restore'),
 pinterest:u=>r.invoke('pinterest',u),google:u=>r.invoke('google',u),gConnect:(i,s)=>r.invoke('gConnect',i,s),gDocRead:i=>r.invoke('gDocRead',i),gDocWrite:(i,t)=>r.invoke('gDocWrite',i,t),prompt:(m,d)=>r.sendSync('prompt',m,d),confirm:m=>r.sendSync('confirm',m),exportBoard:o=>r.invoke('exportBoard',o),alert:m=>r.sendSync('alert',m)});
