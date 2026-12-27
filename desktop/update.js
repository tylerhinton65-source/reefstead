// Keeps the game current: compares the repo's main branch with what is on this computer and downloads changed files.
// Nothing here needs a login because the repo is public. If it goes private or offline, the last downloaded version is used.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const REPO='tylerhinton65-source/reefstead',BRANCH='main',THREE='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
const SKIP=/^(desktop|tests?|tools|docs|\.[^/]+)\//,ROOT=/^([^/]+\/.+|index\.html|[^/]+\.(js|css))$/,KEEP=/\.(js|css|html|json|svg|png|jpg|webp|woff2|mp3|ogg|wav)$/i;
const blobSha=b=>crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
let web=fetch;try{const e=require('electron');if(e&&e.net)web=(u,o)=>e.net.fetch(u,o)}catch(e){} // the app's own networking follows Windows proxy settings and closes cleanly
// Waits for `job`, but never longer than `ms`. Stopping the request alone is not enough: once, a stalled one never
// answered and never failed, and the app sat on "Checking for a newer version" for good.
const within=(job,ms,what)=>{
  let t;
  return Promise.race([job,new Promise((_,no)=>{t=setTimeout(()=>no(new Error('too slow: '+what)),ms)})]).finally(()=>clearTimeout(t))
};
// One request, tried again if it fails or stalls. After a failure it switches between the app's networking and Node's own,
// and stays with what works, so a connection that got stuck (after the computer slept, say) is not used again.
const ways=[web,fetch];
async function get(url,ms=8000,tries=3,stop){
  for(let n=1;;n++){
    if(stop&&stop.aborted)throw new Error('stopped');
    const ac=new AbortController,ask=ways[0];
    try{
      return await within((async()=>{
        const r=await ask(url,{signal:ac.signal,cache:'no-store',headers:{'User-Agent':'Reefstead'}});
        if(!r.ok)throw new Error(r.status+' '+url);
        return Buffer.from(await r.arrayBuffer())
      })(),ms,url)
    }catch(e){
      ac.abort();
      if(ways[0]===ask)ways.reverse();
      if(n>=tries)throw e;
      await new Promise(f=>setTimeout(f,300*n))
    }
  }
}
const json=async(url,...o)=>JSON.parse((await get(url,...o)).toString('utf8'));
// use the bundled three.js and font, so the game also runs without internet
function offline(dir,shell){const f=path.join(dir,'index.html');let s=fs.readFileSync(f,'utf8');
  if(s.includes(THREE)){s=s.split(THREE).join('three.min.js');fs.copyFileSync(path.join(shell,'offline','three.min.js'),path.join(dir,'three.min.js'))}
  s=s.replace(/<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?family=Saira[^>]*>/,'<link rel="stylesheet" href="fonts.css">');
  fs.copyFileSync(path.join(shell,'offline','fonts.css'),path.join(dir,'fonts.css'));fs.cpSync(path.join(shell,'offline','fonts'),path.join(dir,'fonts'),{recursive:true});fs.writeFileSync(f,s)}
const current=root=>{try{const v=JSON.parse(fs.readFileSync(path.join(root,'current.json'),'utf8')),d=path.join(root,v.sha);return fs.existsSync(path.join(d,'index.html'))?{...v,dir:d}:null}catch(e){return null}};
// tell(done,all) is called while files arrive, and once with nothing when the check is over and there is a newer version.
// `stop` is an AbortSignal: after it, nothing more is written. Files that did not change are copied from the version already here,
// and a download that was cut off carries on where it stopped.
async function update(root,shell,tell=()=>{},stop){
  const now=current(root);
  fs.mkdirSync(root,{recursive:true});
  const sha=(await json(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`,3500,2,stop)).sha;
  if(!/^[0-9a-f]{40}$/.test(sha))throw new Error('odd version');
  if(now&&now.sha===sha)return{...now,fresh:false};
  const all=(await json(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`,5000,2,stop)).tree;
  const tree=all.filter(f=>f.type==='blob'&&KEEP.test(f.path)&&ROOT.test(f.path)&&!SKIP.test(f.path)&&!f.path.includes('..'));
  if(!tree.some(f=>f.path==='index.html'))throw new Error('no index.html');
  const tmp=path.join(root,'incoming-'+sha.slice(0,8)),same=(p,f)=>{try{const b=fs.readFileSync(p);return blobSha(b)===f.sha?b:null}catch(e){return null}};
  const todo=[],check=()=>{if(stop&&stop.aborted)throw new Error('stopped')};
  tell();
  let n=0;
  for(const f of tree){
    if(n++%20===0){
      await new Promise(f=>setImmediate(f)); // let the window breathe
      check()
    }
    const o=path.join(tmp,f.path);
    if(same(o,f))continue;
    const b=now&&same(path.join(now.dir,f.path),f);
    fs.mkdirSync(path.dirname(o),{recursive:true});
    if(b)fs.writeFileSync(o,b);else todo.push(f)
  }
  const count=todo.length;
  let done=0;
  tell(0,count);
  const work=async()=>{
    for(let f;f=todo.shift();){
      const b=await get(`https://raw.githubusercontent.com/${REPO}/${sha}/${f.path.split('/').map(encodeURIComponent).join('/')}`,15000,3,stop);
      check();
      if(blobSha(b)!==f.sha)throw new Error('damaged download: '+f.path);
      fs.writeFileSync(path.join(tmp,f.path),b);
      tell(++done,count)
    }
  };
  await Promise.all(Array.from({length:8},work));
  check();
  offline(tmp,shell);
  const dir=path.join(root,sha);
  fs.rmSync(dir,{recursive:true,force:true});
  fs.renameSync(tmp,dir);
  const v={sha,at:new Date().toISOString()};
  fs.writeFileSync(path.join(root,'current.json'),JSON.stringify(v));
  for(const d of fs.readdirSync(root))if(d!==sha&&d!==(now&&now.sha)&&d!=='current.json')fs.rmSync(path.join(root,d),{recursive:true,force:true}); // keep one older version
  return{...v,dir,fresh:true,count}
}
module.exports={update,current,offline};
