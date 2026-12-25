// Keeps the game current: compares the repo's main branch with what is on this computer and downloads changed files.
// Nothing here needs a login because the repo is public. If it goes private or offline, the last downloaded version is used.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const REPO='tylerhinton65-source/reefstead',BRANCH='main',THREE='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
const SKIP=/^(desktop|tests?|tools|docs|\.[^/]+)\//,KEEP=/\.(js|css|html|json|svg|png|jpg|webp|woff2|mp3|ogg|wav)$/i;
const blobSha=b=>crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
let web=fetch;try{const e=require('electron');if(e&&e.net)web=(u,o)=>e.net.fetch(u,o)}catch(e){} // the app's own networking follows Windows proxy settings and closes cleanly
const get=async(url,signal)=>{const r=await web(url,{signal,headers:{'User-Agent':'Reefstead'}});if(!r.ok)throw new Error(r.status+' '+url);return r};
// use the bundled three.js and font, so the game also runs without internet
function offline(dir,shell){const f=path.join(dir,'index.html');let s=fs.readFileSync(f,'utf8');
  if(s.includes(THREE)){s=s.split(THREE).join('three.min.js');fs.copyFileSync(path.join(shell,'offline','three.min.js'),path.join(dir,'three.min.js'))}
  s=s.replace(/<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?family=Saira[^>]*>/,'<link rel="stylesheet" href="fonts.css">');
  fs.copyFileSync(path.join(shell,'offline','fonts.css'),path.join(dir,'fonts.css'));fs.cpSync(path.join(shell,'offline','fonts'),path.join(dir,'fonts'),{recursive:true});fs.writeFileSync(f,s)}
const current=root=>{try{const v=JSON.parse(fs.readFileSync(path.join(root,'current.json'),'utf8')),d=path.join(root,v.sha);return fs.existsSync(path.join(d,'index.html'))?{...v,dir:d}:null}catch(e){return null}};
async function update(root,shell,ms=12000){const ac=new AbortController,t=setTimeout(()=>ac.abort(),ms),now=current(root);
  try{fs.mkdirSync(root,{recursive:true});
    const sha=(await(await get(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`,ac.signal)).json()).sha;if(!/^[0-9a-f]{40}$/.test(sha))throw new Error('odd version');
    if(now&&now.sha===sha)return{...now,fresh:false};
    const tree=(await(await get(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`,ac.signal)).json()).tree.filter(f=>f.type==='blob'&&KEEP.test(f.path)&&!SKIP.test(f.path)&&!f.path.includes('..'));
    if(!tree.some(f=>f.path==='index.html'))throw new Error('no index.html');
    const tmp=path.join(root,'incoming-'+sha.slice(0,8));fs.rmSync(tmp,{recursive:true,force:true});
    await Promise.all(tree.map(async f=>{const b=Buffer.from(await(await get(`https://raw.githubusercontent.com/${REPO}/${sha}/${f.path.split('/').map(encodeURIComponent).join('/')}`,ac.signal)).arrayBuffer());if(blobSha(b)!==f.sha)throw new Error('damaged download: '+f.path);const o=path.join(tmp,f.path);fs.mkdirSync(path.dirname(o),{recursive:true});fs.writeFileSync(o,b)}));
    offline(tmp,shell);const dir=path.join(root,sha);fs.rmSync(dir,{recursive:true,force:true});fs.renameSync(tmp,dir);const v={sha,at:new Date().toISOString()};fs.writeFileSync(path.join(root,'current.json'),JSON.stringify(v));
    for(const d of fs.readdirSync(root))if(d!==sha&&d!==(now&&now.sha)&&d!=='current.json')fs.rmSync(path.join(root,d),{recursive:true,force:true}); // keep one older version
    return{...v,dir,fresh:true}}
  finally{clearTimeout(t)}}
module.exports={update,current,offline};
