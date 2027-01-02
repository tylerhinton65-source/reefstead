// Plays the game without a graphics card and fails on any error.
//   node tests/smoke.js [folder for screenshots] [pc, or phone, which is no longer tested] [names, to run only those steps]
// The steps are in tests/steps/, one file per area. Every file plays in a browser of its own, from a fresh start, and several run at
// the same time: one for every 7 GB of memory, at most one a processor, or WORKERS=1 for one by one.
// Steps inside a file follow each other. A new step goes in the file of its area. The start of its name finds it again (node tests/smoke.js shots pc life).
// Needs playwright (npm i playwright).
let pw;
try{pw=require('playwright')}catch(e){pw=require('/opt/npm-tools/node_modules/playwright')}
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..'),STEPS=path.join(__dirname,'steps'),[OUT,WHERE='pc',ONLY]=process.argv.slice(2);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{
  const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});
  r.end(fs.readFileSync(f))
});
const bad=[],phone=WHERE=='phone',tag=phone?'phone':'pc';
const wanted=name=>!ONLY||new RegExp(ONLY).test(name);
// does a file hold a step that was asked for? A name that ends in a number or a word worked out later counts by its beginning
const holds=f=>[...fs.readFileSync(path.join(STEPS,f),'utf8').matchAll(/await run\((['`])(.*?)\1(\+?)/g)]
  .some(([,,n,more])=>wanted(n)||more&&ONLY&&(ONLY.startsWith(n)||n.split(' ').some(w=>w.length>2&&ONLY.startsWith(w))));

async function play(file,url){
  const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const t0=Date.now();
  try{
    const c=await b.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1000,height:620}}),p=await c.newPage();
    let lost=false;
    p.setDefaultTimeout(180000);
    p.on('pageerror',e=>bad.push(tag+': '+e.stack.slice(0,400)));
    p.on('response',r=>r.status()>=400&&r.url().startsWith(url)&&!r.url().endsWith('favicon.ico')&&!r.url().includes('/voice/')&&bad.push(tag+': missing '+r.url()));
    p.on('console',m=>m.type()=='error'&&/shader|WebGL/i.test(m.text())&&bad.push(tag+': '+m.text().slice(0,400)));
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
    await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
    await p.goto(url);
    await p.waitForFunction('window.FATHOM&&FATHOM.ready',null,{timeout:300000,polling:200}).catch(()=>{lost=true;bad.push(tag+': the game never started for '+file)});
    if(lost)return;
    // every surface kind on a model must be one its effect knows, or it shows as plain paint (KINDS in js/game/graphics.js)
    await p.evaluate(`(()=>{const seen=new WeakSet,bad=new Set,draw=gl.renderBufferDirect;window.kindsLost=()=>{scene.traverse(o=>o.isMesh&&look(o.geometry,o.material));return[...bad]};
      const look=(g,m)=>{const L=KINDS[m.userData&&m.userData.kinds],a=g.attributes.mk;if(!L||!a||seen.has(g))return;seen.add(g);let was;for(let i=0;i<a.count;i++){const k=Math.round(a.getY(i));if(k===was)continue;was=k;if(k<40&&!L.includes(k))bad.add(m.userData.kinds+' lacks '+k)}};
      gl.renderBufferDirect=(c,s,g,m,o,r)=>{look(g,m);return draw.call(gl,c,s,g,m,o,r)}})()`);
    // before: runs first, and then the page gets a moment to lay itself out, for what follows the size of something (like --bar)
    const run=async(name,js,before)=>{
      if(!wanted(name))return;
      const t=Date.now();
      try{
        if(before){await p.evaluate(`(()=>{const F=FATHOM;${before}})()`);await p.waitForTimeout(400)}
        const v=await p.evaluate(`(()=>{const F=FATHOM,D=F.D,go=n=>{for(let i=0;i<n*30;i++)F.step(1/30)};const v=(()=>{${js}})();F.draw();const k=kindsLost();return k.length&&!(v&&v.fail)?{...v,fail:k.join(', ')}:v})()`);
        console.log(tag,name,JSON.stringify(v)??'',Date.now()-t+'ms');
        if(v&&v.fail)bad.push(tag+': '+name+': '+v.fail);
        if(OUT)await p.screenshot({path:path.join(OUT,tag+'-'+name.replace(/\W+/g,'-')+'.png')})
      }catch(e){
        console.log(tag,name,'FAILED:',e.message.slice(0,200));
        bad.push(tag+': '+name+': '+e.message.slice(0,400))
      }
    };
    // into the sandbox town, where most steps play
    const start=async()=>{
      await p.evaluate("document.getElementById('goSand').click();document.getElementById('boot').style.display='none'");
      // the ready-made people are fetched when somebody asks for them, which takes real time: get them all now
      await p.evaluate('window.EVERY=[...CAST.SUITED,"jerry","nora","teller","dealer"];window.CLOTHES=["tee","hood","bed","swim","tank","shorts","gym","dress","easy","active","logo"].flatMap(k=>[k+"m",k+"f"]).filter(k=>k!="gymm"&&k!="dressm");[...EVERY,...CLOTHES].map(CAST.get)');await p.waitForFunction('[...EVERY,...CLOTHES].map(CAST.get).every(v=>v)',null,{timeout:90000,polling:100}).catch(()=>bad.push(tag+': the people never loaded'));
    };
    // an old save with the survival pod, in the pod: steps that need one begin here
    const home=()=>p.evaluate("FATHOM.load({v:1,story:1,time:.3,best:0,b:[['pod',0,0,.7,0]],l:[]});for(let i=0;i<30;i++)FATHOM.step(1/30)");
    await require(path.join(STEPS,file))({p,c,b,phone,tag,bad,run,start,home,url,OUT,ROOT,ONLY,fs,path});
    if(!ONLY)console.log(`-- ${file}: ${Math.round((Date.now()-t0)/1000)} s`)
  }catch(e){bad.push(tag+': '+file+' stopped: '+e.stack.slice(0,500))}
  finally{await b.close()}
}

(async()=>{
  if(OUT)fs.mkdirSync(OUT,{recursive:true});
  await new Promise(r=>srv.listen(0,r));
  const url=`http://localhost:${srv.address().port}/`,all=fs.readdirSync(STEPS).filter(f=>/^[a-z].*\.js$/.test(f));
  // the longest first, so that no long one is left for the end
  const some=all.filter(holds),files=(some.length?some:all).sort((a,b)=>fs.statSync(path.join(STEPS,b)).size-fs.statSync(path.join(STEPS,a)).size);
  const n=Math.min(files.length,+process.env.WORKERS||Math.max(1,Math.min(4,os.cpus().length,Math.round(os.totalmem()/7e9))));
  await Promise.all(Array.from({length:n},async()=>{while(files.length)await play(files.shift(),url)}));
  srv.close();
  if(bad.length){console.log('\nFAILED\n'+[...new Set(bad)].join('\n'));process.exit(1)}
  console.log('\nAll good')
})();
