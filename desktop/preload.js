const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktop',{full:()=>ipcRenderer.send('full'),quit:()=>ipcRenderer.send('quit'),update:()=>ipcRenderer.send('update'),discord:q=>ipcRenderer.send('discord',q),snap:()=>ipcRenderer.invoke('snap'),keep:(name,bytes)=>ipcRenderer.invoke('keep',name,bytes),pics:()=>ipcRenderer.send('pics')});
