// Plays the game headless and fails on any error.  node tests/smoke.js [folder for screenshots] [pc or phone, to run just one]
// Needs playwright (npm i playwright). No graphics card needed, but it is slow without one.
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/npm-tools/node_modules/playwright')}
const http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),OUT=process.argv[2];
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/`,bad=[];
 const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const phone of[false,true]){if(process.argv[3]&&process.argv[3]!=(phone?'phone':'pc'))continue;const c=await b.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1000,height:620}}),p=await c.newPage(),tag=phone?'phone':'pc';p.setDefaultTimeout(180000);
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
  await run('stand up',`F.subAct()`);await p.waitForTimeout(600);
  await run('manatee jump',`go(1);const y=()=>F.cam.position.y-D.sub.s.p.y,a=y();F.hop();let top=0;for(let i=0;i<9;i++){F.step(1/30);top=Math.max(top,y()-a)}return{mode:D.sm,top:+top.toFixed(2),fail:D.sm!='walk'||top<.35?'no jump in the Manatee':0}`);
  await run('save',`F.leaveSub();const a=F.dump();F.load(JSON.parse(JSON.stringify(a)));go(.5);const b=F.dump();return{subs:b.subs.length,fail:a.b.length!=b.b.length||a.subs.length!=b.subs.length?'a save did not load back the same':0}`);
  await run('pod',`F.go(true);go(1);return{fail:D.in?0:'survival did not start in the pod'}`);
  await p.keyboard.press('KeyW');
  await run('leave pod',`const tap=F.keys.KeyW;F.step(1/30);return{fail:D.in?'W did not leave the pod':!tap?'a quick tap was lost':F.keys.KeyW?'W got stuck down':0}`);
  await run('dev mode',`const B=F.base,r=F.G.res;r.iron=r.sand=r.copper=0;const no=F.why('tower',40,40);F.setDev(true);D.p.set(-40,F.H(-40,30)+6,30);D.pit=-.3;go(.2);F.beginPart('roomL');for(let i=0;i<24&&F.bp.bad;i++){D.yaw+=.26;go(.1)}const bad=F.bp.bad;F.placePart();go(.2);return{rooms:B.m.length,iron:r.iron,air:Math.round(F.G.air),fail:!B.m.length?'could not build for free: '+bad:0}`);
  await run('jump',`const m=F.base.m[0];if(!m)return{fail:'no room'};D.dry=true;D.feet=m.y0;D.p.set(m.i*5,m.y0+1.62,m.k*5);D.v.set(0,0,0);D.pit=0;go(.3);const y=D.p.y;F.hop();let top=0;for(let i=0;i<9;i++){F.step(1/30);top=Math.max(top,D.p.y-y)}return{top:+top.toFixed(2),fail:top<.4||top>.9?'jump height is off':0}`);
  await run('land and walk',`go(1);const a=D.p.clone();F.keys.KeyW=1;go(.4);F.keys.KeyW=0;const m=Math.hypot(D.p.x-a.x,D.p.z-a.z);F.setDev(false);return{floor:+(D.p.y-D.feet).toFixed(2),moved:+m.toFixed(2),fail:Math.abs(D.p.y-D.feet-1.62)>.01?'did not land':m<.5?'did not walk':0}`);
  await run('survival',`D.dry=false;F.go(true);go(1);F.podIn();F.podOut();go(2);return{air:Math.round(F.G.air),fail:F.G.story?0:'not in survival'}`);
  // a base, two stations and their power: dark without it, lit with it, and saves from before power stay lit
  const world=(b,pw)=>`const h=(x,z)=>{let a=-99;for(let i=-6;i<7;i++)for(let j=-6;j<7;j++)a=Math.max(a,F.H(x+i,z+j));return a},y0=h(-27.5,12.5)+.6;F.load({v:1,story:1,time:.5,best:0,b:[['pod',0,0,.7,0],['station',-30,-14,0,0],['station',34,-22,0,0]${b}],l:[[1,2]],told:1,res:{iron:200,sand:200,copper:200},base:{m:[['roomL',-6,2,0,y0,0,{'-6,2,2':'hatch'}]],f:[],it:[['bunk',-31.2,y0,14,0,0,0,0,0],['lampf',-28.6,y0,16.4,0,0,0,0,0]],food:0}${pw?',pw:{v:1}':''}});F.podOut();D.p.set(-26,y0+1.62,11);D.dry=true;D.feet=y0;D.yaw=.8;`;
  const ride=`go(1);const g=F.base.m[0].pg,tr=F.city.l[0],s=tr.s;let moved=0;for(let i=0;i<24;i++){go(.5);moved=Math.max(moved,tr.v)}`;
  await run('no power',world('',1)+`F.city.l[0].wait=2;F.G.air=5;${ride};return{on:g.on,air:Math.round(F.G.air),pill:document.getElementById('pwr').textContent,fail:g.on?'lit without power':moved?'the train ran without power':F.G.air<30?'no air in a dark base':0}`);
  await run('power',world(",['turbine',-46,-2,0,0],['solar',-14,24,0,0]",1)+`${ride};const tabs=[...document.querySelectorAll('#tabs button')].map(b=>b.textContent),a=F.dump();F.load(JSON.parse(JSON.stringify(a)));go(1);return{on:g.on,make:g.make,use:g.use,tabs,goal:document.getElementById('goalT').textContent,fail:!g.on?'dark with power':!moved?'the train never left':tabs.includes('City')?'the city tab is showing':!F.base.m[0].pg.on?'dark after loading':0}`);
  await run('old save',world('')+`${ride};return{on:g.on,make:g.make,use:g.use,fail:g.on?0:'an old base went dark'}`);
  await c.close()}
 await b.close();srv.close();if(bad.length){console.log('\nFAILED\n'+[...new Set(bad)].join('\n'));process.exit(1)}console.log('\nAll good')})();
