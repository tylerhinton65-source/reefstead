// The Wild Below, the desktop shell: gets the newest game from GitHub, then opens it in its own window. Works offline with the last version.
const {app,BrowserWindow,Menu,ipcMain,session,clipboard,nativeImage,shell}=require('electron'),path=require('path'),fs=require('fs'),{update,current}=require('./update');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-gpu-watchdog'); // building the first view can take a while; without this Windows may restart the graphics
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
// saves live here, so this folder keeps its old name. The first builds were called Fathom City, so bring those saves along once
{const a=app.getPath('appData'),n=path.join(a,'Reefstead'),o=path.join(a,'Fathom City');if(!process.argv.some(x=>x.startsWith('--user-data-dir'))){try{if(!fs.existsSync(n)&&fs.existsSync(path.join(o,'Local Storage')))fs.cpSync(path.join(o,'Local Storage'),path.join(n,'Local Storage'),{recursive:true})}catch(e){}app.setPath('userData',n)}}
if(!app.requestSingleInstanceLock()){app.quit();process.exit(0)}
const root=()=>path.join(app.getPath('userData'),'versions'),bundled=path.join(__dirname,'game');let win,busy=false;
const log=t=>{try{fs.appendFileSync(path.join(app.getPath('userData'),'log.txt'),new Date().toISOString()+' '+t+'\n')}catch(e){}};
// what your friends see on Discord. The game must open the same with or without it
let discord=null;try{discord=require('./discord')(log)}catch(e){log('Discord: '+e.message)}
const wait=t=>win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(`<title>The Wild Below</title><body style="margin:0;height:100vh;display:grid;place-items:center;background:#0b3a4a;color:#e9fbf8;font:600 20px Segoe UI,sans-serif"><div style="text-align:center"><div id=upText>${t}</div><div id=upBar style="visibility:hidden;width:min(420px,78vw);height:16px;margin:20px auto 0;border-radius:9px;background:#03202b;overflow:hidden;box-shadow:0 0 0 2px #0b2a34,0 0 0 4px #8fa5aa"><div style="height:100%;border-radius:9px;background:linear-gradient(#a5fff0,#2cc4bb 45%,#128f97);transform:translateX(-100%);transition:transform .4s ease-out"></div></div></div>`));
const HINT='<div style="font-weight:400;font-size:15px;opacity:.75;margin-top:10px">Press F5 to skip this and play</div>';
// k: how far the download is, 0 to 1. The bar shows once there is something to fetch.
// After F5 the old game can still be on the screen for a moment, without a bar to move: then do nothing
const say=(t,k)=>win.webContents.executeJavaScript(`{const e=document.getElementById('upBar');if(e){upText.textContent=${JSON.stringify(t)};e.style.visibility='visible';e.firstChild.style.transform='translateX(${(k*100-100).toFixed(1)}%)'}}`).catch(()=>{});
// The game must always open. If the check or the download stalls, or the player presses F5 to skip it, the version that
// is already here opens and the update is tried again next time. A download that was cut off carries on where it stopped.
const CHECK=12000,STALL=25000;
let skip=null;
// save the game that is running, before anything can replace it. A game that hangs gets one second
const keep=()=>Promise.race([
  win.webContents.executeJavaScript("typeof save=='function'&&window.FATHOM&&FATHOM.ready&&save();0").catch(()=>{}),
  new Promise(f=>setTimeout(f,1000))
]);
async function play(){
  if(busy)return skip&&skip('skipped with F5');
  busy=true;
  await keep();
  const t0=Date.now(),ac=new AbortController;
  let v=null,timer=null,stage='checking';
  const stopped=new Promise((_,no)=>{skip=why=>{ac.abort();no(new Error(why))}});
  stopped.catch(()=>{});
  const limit=ms=>{
    clearTimeout(timer);
    timer=setTimeout(()=>skip('gave up while '+stage),ms)
  };
  const have=current(root());
  // never wait long for this page: a game that is closing can hold it up
  await Promise.race([wait('Checking for a newer version'+(have?HINT:'')).catch(()=>{}),new Promise(f=>setTimeout(f,3000))]);
  const tell=(n,all)=>{
    if(ac.signal.aborted)return;
    stage=all?`downloading, ${n} of ${all} files`:'comparing files';
    limit(STALL);
    say(all?`Getting the newest version: ${n} of ${all} files`:'Found a newer version',all?n/all:0)
  };
  limit(CHECK);
  try{
    v=await Promise.race([update(root(),__dirname,tell,ac.signal),stopped]);
    if(v.fresh)log(`updated to ${v.sha}, ${v.count} files, ${Date.now()-t0} ms`)
  }catch(e){
    log(`update skipped after ${Date.now()-t0} ms: ${e.message}`);
    ac.abort();
    v=current(root())
  }
  clearTimeout(timer);
  skip=null;
  const dir=v?v.dir:bundled;
  busy=false;
  if(!fs.existsSync(path.join(dir,'index.html')))return wait('The first start needs internet to download the game. Connect, then press F5.');
  say('Opening the game',1);
  win.loadFile(path.join(dir,'index.html')).then(()=>win.setTitle('The Wild Below')).catch(e=>log('load: '+e.message))
}
app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(p==='pointerLock'||p==='fullscreen'||p==='screen-wake-lock'));
  // films, pictures and reports go straight to the downloads. A "Save as" window would wait for someone who may be asleep
  session.defaultSession.on('will-download',(e,item)=>{
    const dir=app.getPath('downloads'),{name,ext}=path.parse(path.basename(item.getFilename())||'The Wild Below');
    let f=path.join(dir,name+ext);
    for(let n=2;fs.existsSync(f);n++)f=path.join(dir,`${name} (${n})${ext}`);
    item.setSavePath(f);
    item.once('done',(e,how)=>log(`saved ${path.basename(f)}: ${how}`))
  });
  win=new BrowserWindow({width:1600,height:900,minWidth:800,minHeight:560,backgroundColor:'#0b3a4a',title:'The Wild Below',show:false,icon:path.join(__dirname,'icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.once('ready-to-show',()=>{win.maximize();win.show()});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  // no page can take the place of the game. Opening itself again is fine
  win.webContents.on('will-navigate',(e,url)=>{if(url.split('#')[0]!==win.webContents.getURL().split('#')[0])e.preventDefault()});
  // The side buttons of a mouse mean "back" and "forward". Back went to the old "Checking" page, where nothing was running,
  // and it stayed there. So they do nothing, there is nothing to go back to, and if that page ever shows by itself the game opens.
  win.on('app-command',(e,c)=>{if(/^browser-(back|forward)/.test(c))e.preventDefault()});
  win.webContents.on('did-finish-load',()=>{if(!busy)win.webContents.navigationHistory.clear()});
  win.webContents.on('did-navigate',(e,url)=>{if(!busy&&url.startsWith('data:')&&current(root()))play()});
  const full=()=>win.setFullScreen(!win.isFullScreen());
  win.webContents.on('before-input-event',(e,i)=>{if(i.type!=='keyDown')return;if(i.key==='F11'||i.alt&&i.key==='Enter'){full();e.preventDefault()}if(i.key==='F5'){e.preventDefault();play()}if(i.key==='F12')win.webContents.toggleDevTools()});
  win.webContents.on('console-message',e=>{if(e.level==='error')log(e.message+' '+e.sourceId+':'+e.lineNumber)});
  win.webContents.on('render-process-gone',(e,d)=>{log('stopped: '+d.reason);if(d.reason!=='clean-exit')win.reload()});
  // Bug pictures (F2, js/game/report.js): the whole window as it is, kept in one folder beside the app, and copied for pasting
  const pics=()=>{
    for(const d of[path.dirname(app.getPath('exe')),app.getPath('userData')])try{const f=path.join(d,'Bug pictures');fs.mkdirSync(f,{recursive:true});fs.accessSync(f,fs.constants.W_OK);return f}catch(e){}
    throw Error('no folder for bug pictures')
  };
  ipcMain.handle('snap',async()=>(await win.webContents.capturePage()).toJPEG(92));
  ipcMain.handle('keep',(e,name,bytes)=>{
    const file=path.basename(String(name)).replace(/[^\w .()-]/g,'');
    if(!/\.jpg$/.test(file)||bytes.length>2e7)throw Error('not a bug picture');
    const b=Buffer.from(bytes);
    fs.writeFileSync(path.join(pics(),file),b);
    try{clipboard.writeImage(nativeImage.createFromBuffer(b))}catch(e){log('clipboard: '+e.message)}
    return true
  });
  ipcMain.on('pics',()=>{try{shell.openPath(pics())}catch(e){log(e.message)}});
  ipcMain.on('full',full);ipcMain.on('update',play);ipcMain.on('discord',(e,q)=>discord&&discord.show(q));ipcMain.on('quit',()=>{session.defaultSession.flushStorageData();app.quit();stop()}); // see stop()
  play();
});
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
// saves are written out first; if closing hangs, end the process so it can't linger in the background
function stop(){setTimeout(()=>process.kill(process.pid,'SIGKILL'),2500)}
app.on('window-all-closed',()=>{session.defaultSession.flushStorageData();app.quit();stop()});
