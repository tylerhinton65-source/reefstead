/* ---------- Keeps the web version current ----------
   Browsers hold on to game files for a while, so after an update a refresh could mix old files with new ones, and a tab
   left open never changes. The site stamps every file with the time it went live. When that moves on, fetch every
   file again and reopen: at once while the game is still loading, or when the player presses the button in the notice.
   The Windows app updates itself (desktop/update.js), so this stays out of its way. */
const FRESH=(()=>{
const KEY='reefstead-version',web=/^https?:$/.test(location.protocol)&&!window.desktop&&!/^(localhost|127\.)/.test(location.hostname);
const here=document.lastModified&&Date.parse(document.lastModified)||0;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let asked=false;
async function newest(){
  const r=await fetch('index.html',{method:'HEAD',cache:'no-store'});
  return r.ok&&r.headers.get('last-modified')||''
}
async function reopen(v){
  // read the list from the new page: this one may still be loading, or be missing new files
  const page=await(await fetch('index.html',{cache:'reload'})).text(),L=['./',...[...page.matchAll(/(?:src|href)="((?:js|css|lib)\/[^"]+)"/g)].map(m=>m[1])];
  // the 3D library never changes and is most of the download
  await Promise.all(L.filter(u=>!u.includes('three.min')).map(u=>fetch(u,{cache:'reload'})));
  put(KEY,v);
  location.reload()
}
function notice(v){
  if(asked)return;
  asked=true;
  const e=document.createElement('div'),b=document.createElement('button');
  e.id='fresh';
  e.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:9;display:flex;gap:12px;align-items:center;padding:8px 8px 8px 16px;border-radius:12px;background:#f3faf8;color:#0b2f3a;font-weight:600;box-shadow:0 4px 18px #04212c88';
  e.append('A newer Reefstead is ready.',b);
  b.textContent='Save and update';
  b.style.cssText='padding:0 14px;border-radius:9px;background:#0f7f78;color:#fff;font-weight:700;min-height:40px';
  b.onclick=()=>{
    b.disabled=true;
    b.textContent='Updating';
    save();
    reopen(v).catch(()=>{e.remove();asked=false})
  };
  document.body.append(e)
}
async function look(){
  let v;
  try{v=await newest()}catch(e){return} // offline: play what is here
  if(!v)return;
  // someone who has played before, but not since this check was added, gets one clean start too
  let played=false;
  try{played=Object.keys(localStorage).some(k=>k.startsWith('fathom-'))}catch(e){}
  const was=get(KEY),old=was?was!=v:played||here&&Date.parse(v)-here>1500;
  if(!was&&!old)put(KEY,v);
  if(!old)return;
  if(window.FATHOM&&FATHOM.ready)return notice(v);
  // once only for each version, so a site that never settles can't loop
  if(get(KEY+'-tried')==v)return put(KEY,v);
  put(KEY+'-tried',v);
  reopen(v).catch(()=>{})
}
if(web){
  look();
  setInterval(()=>{if(!document.hidden)look()},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)look()})
}
return{look}
})();
