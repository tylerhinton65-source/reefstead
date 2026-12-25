// Plays the game headless and fails on any error.  node tests/smoke.js [folder for screenshots]
// Needs playwright (npm i playwright). No graphics card needed, but it is slow without one.
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/npm-tools/node_modules/playwright')}
const http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),OUT=process.argv[2];
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/`,bad=[];
 const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const phone of[false,true]){const c=await b.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1000,height:620}}),p=await c.newPage(),tag=phone?'phone':'pc';p.setDefaultTimeout(180000);
  p.on('pageerror',e=>bad.push(tag+': '+e.stack.slice(0,400)));p.on('response',r=>r.status()>=400&&r.url().startsWith(url)&&!r.url().endsWith('favicon.ico')&&bad.push(tag+': missing '+r.url()));p.on('console',m=>m.type()=='error'&&/shader|WebGL/i.test(m.text())&&bad.push(tag+': '+m.text().slice(0,400)));
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await p.goto(url);await p.waitForFunction('window.FATHOM',null,{timeout:60000}).catch(()=>bad.push(tag+': the game never started'));if(bad.length)break;
  const run=async(name,js)=>{const t=Date.now();try{const v=await p.evaluate(`(()=>{const F=FATHOM,D=F.D,go=n=>{for(let i=0;i<n*30;i++)F.step(1/30)};const v=(()=>{${js}})();F.draw();return v})()`);console.log(tag,name,JSON.stringify(v)??'',Date.now()-t+'ms');if(v&&v.fail)bad.push(tag+': '+name+': '+v.fail);if(OUT)await p.screenshot({path:path.join(OUT,tag+'-'+name.replace(/\W+/g,'-')+'.png')})}catch(e){bad.push(tag+': '+name+': '+e.message.slice(0,400))}};
  await p.evaluate("document.getElementById('goSand').click();document.getElementById('boot').style.display='none'");
  await run('city',`go(2);return{buildings:F.city.b.length}`);
  await run('swim',`F.diveIn();go(1);return{y:+D.p.y.toFixed(1)}`);
  await run('far out',`D.p.set(-250,F.H(-250,40)+5,40);D.v.set(0,0,0);go(2);const y=D.p.y-F.H(D.p.x,D.p.z);return{x:Math.round(D.p.x),above:+y.toFixed(1),region:WILDS.region&&WILDS.region.name||WILDS.region,fail:D.p.x>-200?'pushed back to the old edge':y<0?'under the ground':0}`);
  await run('surface',`D.p.set(20,60.5,40);D.v.set(0,4,0);go(2);return{air:SURFACE.air,y:+D.p.y.toFixed(1),fail:SURFACE.air?0:'no air at the surface'}`);
  for(const i of[0,1,2])await run('sub '+i,`F.leaveSub();const d=F.city.b.find(b=>b.t=='dock');D.p.set(d.x+12,d.y+8,d.z);const e=F.launch(${i},d);if(!e)return{fail:'could not launch'};F.enterSub(e);F.keys.KeyW=1;const x=e.s.p.clone();go(3);F.keys.KeyW=0;const m=e.s.p.distanceTo(x);return{moved:+m.toFixed(1),act:F.subLabel(),fail:m<.5?'it did not move':0}`);
  await run('save',`F.leaveSub();const a=F.dump();F.load(JSON.parse(JSON.stringify(a)));go(.5);const b=F.dump();return{subs:b.subs.length,fail:a.b.length!=b.b.length||a.subs.length!=b.subs.length?'a save did not load back the same':0}`);
  await run('survival',`F.go(true);go(1);F.podOut();go(2);return{air:Math.round(F.G.air),fail:F.G.story?0:'not in survival'}`);
  await run('pause',`D.p.y+=3;SAVES.pause();const h=SAVES.held(),a=SAVES.paused();SAVES.resume();return{fail:h&&a&&!SAVES.held()?0:'pause did not hold and let go'}`);
  await run('pause menu',`SAVES.pause();SAVES.held()`);
  await run('saved games',`document.getElementById('mSave').click();const n=SAVES.list().length,first=SAVES.cur;SAVES.fresh({v:1,story:1,time:.3,best:0,b:[['pod',0,0,.7,0]],l:[]});F.G.res.iron=77;const k=SAVES.cur;SAVES.open(first);const other=F.G.res.iron;SAVES.open(k);const back=F.G.res.iron;const p=SAVES.list().find(g=>g.s.point),was=localStorage.getItem(p.k);SAVES.open(p.k);const kept=localStorage.getItem(p.k)==was&&SAVES.cur!=p.k;SAVES.goHome();document.getElementById('bSaved').click();return{games:SAVES.list().length,fail:other==77||back!=77?'games got mixed up':!kept?'a save point changed':SAVES.list().length!=n+2?'wrong number of games':0}`);
  await run('main menu',`document.getElementById('svClose').click();const q=document.getElementById('goStory').textContent;document.getElementById('boot').style.display='';return{q,fail:SAVES.held()?0:'the game runs behind the main menu'}`);
  await c.close()}
 await b.close();srv.close();if(bad.length){console.log('\nFAILED\n'+[...new Set(bad)].join('\n'));process.exit(1)}console.log('\nAll good')})();
