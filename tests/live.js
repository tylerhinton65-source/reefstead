// Plays the game without a graphics card and watches it for mistakes that only show while it runs:
//   ground   an animal or machine that moves through the sea floor
//   wall     one that moves through a rock, a wreck or a building
//   jump     one that appears or jumps right in front of you
//   person   a colonist standing in furniture or in a wall
//   flash    a message that is gone again before anybody can read it
//   flicker  two messages that keep taking each other's place
//   again    the same message over and over
//   cut      words that don't fit in their box
// node tests/live.js [names, like "home|galleon"] [seconds=30] [port=7010 to look at it afterwards] [root=folder of the game]
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/npm-tools/node_modules/playwright')}
const http=require('http'),fs=require('fs'),path=require('path');
const ARG=Object.fromEntries(process.argv.slice(2).filter(a=>a.includes('=')).map(a=>a.split('='))),ONLY=process.argv.slice(2).find(a=>!a.includes('='));
const ROOT=path.resolve(ARG.root||path.join(__dirname,'..')),SECS=+ARG.seconds||30;
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};

// remembers which line of the game put each thing in the scene, so that a finding can say where to look
const MARK=`;(()=>{const P=THREE.Object3D.prototype,add=P.add;P.add=function(...a){if(a.length){const L=new Error().stack.split('\\n').slice(2).map(l=>(l.match(/js\\/[\\w/]+\\.js:\\d+/)||[])[0]).filter(Boolean);
  for(const o of a)if(o&&!o.madeAt)o.madeAt=L.slice(0,2).join(' < ')}return add.apply(this,a)}})();`;
const srv=http.createServer((q,r)=>{
  const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});
  r.end(f.endsWith('three.min.js')?fs.readFileSync(f,'utf8')+MARK:fs.readFileSync(f))
});

// runs in the page
function watcher(){
  const W=window.WATCH={t:0,found:{},at:'',names:['msg','got','help','act','goalH','goalT','goalS','place','pNote','near','alarm','under','saved','undo']};
  // time goes by only when the game steps: messages last as long as they would for a player
  const real=performance.now.bind(performance),start=real(),setT=window.setTimeout.bind(window),clearT=window.clearTimeout.bind(window),Q=[];
  let last=real(),id=1e7;
  W.clock=on=>{
    if(!on){delete performance.now;window.setTimeout=setT;window.clearTimeout=clearT;return}
    performance.now=()=>start+W.t*1000+Math.min(33,real()-last);
    window.setTimeout=(f,ms=0,...a)=>{Q.push({id:++id,at:W.t+ms/1000,f:()=>f(...a)});return id};
    window.clearTimeout=n=>{const i=Q.findIndex(q=>q.id==n);if(i>=0)Q.splice(i,1);else clearT(n)}
  };
  const put=(kind,key,more)=>{const k=kind+' | '+key,o=W.found[k]=W.found[k]||{n:0,at:W.at,t:+W.t.toFixed(1),...more};o.n++;if(more&&more.deep>o.deep)Object.assign(o,more)};
  W.put=put;
  // everything that moves
  let seen=new WeakMap;const v=new THREE.Vector3,m=new THREE.Matrix4,UP=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
  const from=o=>{const L=[];for(let p=o;p&&p!=scene;p=p.parent)if(p.madeAt&&!L.includes(p.madeAt))L.push(p.madeAt);return L[L.length-1]+(L.length>1?' / '+L[0]:'')};
  let near=[],before=[],leaps=[];
  const look=(o,i,x,y,z,r,store)=>{
    const was=store[i],c=store[i]=[x,y,z,W.t,0]; // the last number: how many looks in a row it has moved along calmly
    if(!was||r>9)return;
    const d=Math.hypot(x-was[0],y-was[1],z-was[2]),dt=W.t-was[3];
    if(d<.03||dt>1||dt<=0){c[4]=d<.03?was[4]:0;return}
    const calm=was[4];c[4]=d/dt<16?calm+1:0; // plants share a pool and change places in it, which is no movement
    near.push(x,y,z);
    const far=Math.hypot(x-cam.position.x,y-cam.position.y,z-cam.position.z);
    if(far>90)return;
    if(/boat\.js|player\.js|hands\.js/.test(from(o)))return; // it rocks where it lies, and you go where the test puts you
    const all=W.all=W.all||{},w=from(o);all[w]=(all[w]||0)+1;
    const key=()=>from(o)+(o.isInstancedMesh?' (many)':'')+' @ '+W.at;
    if(calm>3&&d/dt>24&&far<18&&Math.hypot(was[0]-cam.position.x,was[1]-cam.position.y,was[2]-cam.position.z)<30)leaps.push([x,y,z,key(),d,far]);
    if(c[4]<3)return;
    W.moves=(W.moves||0)+1;
    const g=H(x,z);
    if(y<g-.15&&!BELOW.deep)put('ground',key(),{p:[x,y,z].map(q=>+q.toFixed(1)),deep:+(g-y).toFixed(2),r:+r.toFixed(2)});
    else if(solidAt(x,y,z)&&solidAt(was[0],was[1],was[2])&&solidAt(x,y,z).t!='mine')put('wall',key(),{p:[x,y,z].map(q=>+q.toFixed(1)),deep:0,r:+r.toFixed(2)})
  };
  W.movers=()=>{
    scene.updateMatrixWorld();
    scene.traverseVisible(o=>{
      if(!o.isMesh||o.isSkinnedMesh||o.isPoints)return;
      const G=o.geometry;if(!G.attributes.position)return;
      if(!G.boundingSphere)G.computeBoundingSphere();
      const S=G.boundingSphere;if(!S||!(S.radius<60))return;
      let store=seen.get(o);if(!store)seen.set(o,store=[]);
      if(o.isInstancedMesh){
        if(o.instanceMatrix.usage==THREE.StaticDrawUsage&&o.instanceMatrix.version<3)return;
        if(store.v===o.instanceMatrix.version)return;store.v=o.instanceMatrix.version;
        if(store.n!==o.count)before=[],store.length=0; // somebody came into view or left it, and the rest moved up
        store.n=o.count;
        for(let i=0;i<Math.min(o.count,400);i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);const s=m.getMaxScaleOnAxis();if(s<.01){store[i]=null;continue}v.copy(S.center).applyMatrix4(m);look(o,i,v.x,v.y,v.z,S.radius*s,store)}
      }else{const s=o.matrixWorld.getMaxScaleOnAxis();if(s<.01)return;v.copy(S.center).applyMatrix4(o.matrixWorld);look(o,0,v.x,v.y,v.z,S.radius*s,store)}
    });
    // two animals that trade places in a pool didn't jump: somebody was already swimming there
    for(const[x,y,z,key,d,far]of leaps){
      let by=0;for(let i=0;i<before.length&&!by;i+=3)by=Math.hypot(before[i]-x,before[i+1]-y,before[i+2]-z)<4;
      if(!by)put('jump',key,{p:[x,y,z].map(Math.round),d:+d.toFixed(1),far:Math.round(far)})
    }
    before=near;near=[];leaps=[]
  };
  // people indoors
  W.people=()=>{for(const c of COLONY.L){const p=c.p;if(!p||c.out||c.swim)continue;const k=(c.speed>.05?'walks':c.pose||'stands');
    if(!/walk|stand/.test(k)||c.up)continue;
    // in an elevator, or the middle of them inside a piece of furniture
    if(base.it.some(q=>ITEMS[q.t].lift&&Math.hypot(q.x-p.x,q.z-p.z)<1.6))continue;
    const e=cellAt(p.x,p.y+.3,p.z),q=base.it.find(q=>{const d=ITEMS[q.t];return!(d.flat||d.wall||q.link||q.out&&!d.solidIn)&&Math.abs(q.y-p.y)<.9&&inRect(q,p.x,p.z,-.06)});
    if(q||!e)put('person',k+' '+(q?'through '+q.t:'outside any room'),{p:[p.x,p.y,p.z].map(q=>+q.toFixed(2)),who:c.w&&c.w.id,to:c.spot&&c.spot.pose})}};
  // words
  const now={},log=W.words=[];
  W.read=()=>{
    for(const n of W.names){
      const e=document.getElementById(n);if(!e)continue;
      const on=e.checkVisibility()&&e.style.opacity!=='0',t=on?e.innerText.trim().replace(/\s+/g,' '):'',k=t.replace(/\s*[\d.,]+ ft.*$/,'').replace(/[\d.,:]+/g,'#'),w=now[n];
      if(w&&w.k==k)continue;
      if(w&&w.k){const s=W.t-w.t;log.push([n,w.k,w.t,s]);
        if(s<1.2&&n!='act'&&n!='near')put('flash',n+': '+w.k.slice(0,90),{s:+s.toFixed(2)});
        const L=log.filter(q=>q[0]==n&&q[1]==w.k&&q[2]>W.t-60);if(L.length>3)put(L.some(q=>q[3]<4)?'flicker':'again',n+': '+w.k.slice(0,90),{times:L.length})}
      now[n]={k,t:W.t};
      if(t&&!e.dataset.long&&(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!='visible'))put('cut',n+': '+t.slice(0,90),{})
    }
  };
  let c=0;
  W.step=(n,each)=>{const h=1/30;for(let i=0,N=Math.round(n/h);i<N;i++){
    last=real();if(each)each(i);FATHOM.step(h);W.t+=h;
    for(let j=0;j<Q.length;j++)if(Q[j].at<=W.t){Q.splice(j--,1)[0].f();}
    if(c++%8==0)W.movers();if(c%3==0)W.read();if(c%5==0)W.people()
  }};
  // swim round a place, looking at it
  W.round=(x,z,r,s,up=5)=>{seen=new WeakMap;before=[];W.step(s,i=>{const a=i/(s*30)*Math.PI*2,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
    D.p.set(X,Math.min(58,Math.max(H(X,Z)+up,-900)),Z);D.v.set(0,0,0);D.yaw=Math.atan2(X-x,Z-z);D.pit=-.1;G.air=99;cam.position.copy(D.p)})}
}

const PLACES_=['outpost','galleon','wreck','harbor','babylon','bones','arch','cave','ring','atlantis'];
const SCENES={
  home:s=>`WATCH.round(0,0,45,${s});WATCH.round(40,-30,30,${s})`,
  ...Object.fromEntries(PLACES_.map(t=>[t,s=>`const b=PLACES.sites.find(b=>b.t=='${t}');if(!b)return 'no such place';WATCH.round(b.x,b.z,PLACES.list[b.t].r*.8,${s},8);WATCH.round(b.x,b.z,PLACES.list[b.t].r*.4,${s},14)`])),
  city:s=>`FATHOM.setDev(true);SHOWCASE.open();SHOWCASE.view();for(const h of[.3,.45,.6,.75,.92]){city.time=h;WATCH.at='city at '+h;WATCH.step(${s})}`,
  first:s=>`SAVES.fresh(JSON.parse(JSON.stringify(STARTS[1].s)),'watch');menuUp=false;$('menu').hidden=true;for(const h of[.3,.5,.7,.92]){city.time=h;WATCH.at='first at '+h;WATCH.step(${s})}`
};
(async()=>{
  await new Promise(r=>srv.listen(0,r));
  const url=`http://localhost:${srv.address().port}/`,errs=[];
  const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();
  p.setDefaultTimeout(3600000);
  p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  const boot=async()=>{
    await p.goto(url);
    await p.waitForFunction('window.FATHOM&&FATHOM.ready',null,{timeout:400000,polling:300});
    await p.evaluate("document.getElementById('goSand').click();document.getElementById('boot').style.display='none'");
    await p.evaluate('window.EVERY=[...CAST.SUITED];EVERY.map(CAST.get)');
    await p.waitForFunction('EVERY.map(CAST.get).every(v=>v)',null,{timeout:120000,polling:100}).catch(()=>{});
    await p.evaluate('('+watcher+')()')
  };
  await boot();
  console.log('the game is up');
  const go=async(name,js)=>{const t=Date.now();let v;try{v=await p.evaluate(`(async()=>{WATCH.at=${JSON.stringify(name)};WATCH.clock(1);try{${js}}finally{WATCH.clock(0)}})()`)}catch(e){errs.push(name+': '+String(e.stack||e).slice(0,600))}console.log(name,Date.now()-t,'ms',v||'')};
  const START="menuUp=false;SAVES.fresh(JSON.parse(JSON.stringify(STARTS[0].s)),'watch');menuUp=false;$('menu').hidden=true;WATCH.step(1);if(!D.on)FATHOM.diveIn();";
  if(ONLY!='none'){await go('start',START);for(const n in SCENES)if((!ONLY||new RegExp(ONLY).test(n)))await go(n,SCENES[n](SECS))}
  const F=await p.evaluate('WATCH.found'),all=await p.evaluate('WATCH.all||{}');
  for(const k of Object.keys(F).sort()){const w=all[k.replace(/^\w+ \| /,'').replace(/( \(many\))? @ .*/,'')];console.log(k,(w?'of '+w+' ':'')+JSON.stringify(F[k]))}
  for(const e of errs)console.log('ERROR',e);
  if(ARG.port){
    http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',async()=>{errs.length=0;let o={};try{
      if(q.url=='/boot')await boot();else if(q.url.startsWith('/shot')){if(s)await p.evaluate(s);await p.evaluate('FATHOM.draw()');await p.screenshot({path:q.url.slice(5)})}
      else if(q.url=='/lib')o.v=await p.evaluate(s);
      else o.v=await p.evaluate(`(async()=>{${s}})()`)}catch(e){o.err=String(e.stack||e).slice(0,1500)}
      if(errs.length)o.errs=errs.slice(0,9);r.end(JSON.stringify(o,null,1)+'\n')})}).setTimeout(0).listen(+ARG.port);
    return console.log('waiting on port',ARG.port)
  }
  await b.close();srv.close()
})().catch(e=>{console.log(e);process.exit(1)});
