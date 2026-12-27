// Makes people/statues.js: node tools/people/statues/make.js [where to write it]. It opens the game in a browser without a window,
// poses Jerry and a diver (bake.js, pose.js), and packs them (pack.js). Raise VERSION in js/game/monuments.js afterwards.
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../../..'),OUT=process.argv[2]||path.join(ROOT,'people/statues.js'),MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const srv=http.createServer((q,r)=>{
  const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});
  fs.createReadStream(f).pipe(r)
});
(async()=>{
  await new Promise(r=>srv.listen(0,r));
  const url='http://localhost:'+srv.address().port+'/',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage();
  p.setDefaultTimeout(300000);
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.addInitScript('window.requestAnimationFrame=()=>0');
  await p.goto(url);
  await p.waitForFunction('window.FATHOM&&FATHOM.ready',null,{polling:300});
  await p.evaluate(read('bake.js'));
  await p.evaluate(read('pose.js'));
  const d=await p.evaluate(read('pack.js'));
  await b.close();
  srv.close();
  const src=fs.readFileSync(path.join(ROOT,'people/kofi.js'),'utf8'),law=src.slice(src.indexOf('MIT License'),src.indexOf('*/'));
  const short=(k,v)=>typeof v=='number'?Math.round(v*1e3)/1e3:v;
  fs.writeFileSync(OUT,`/* The people on the statues of Gone to Atlantis: Jerry, and a diver, standing still in one piece. Repainted from the Microsoft Rocketbox library
   (https://github.com/microsoft/Microsoft-Rocketbox). Made by tools/people/statues/make.js. js/game/monuments.js reads them: how many corners,
   how many corners of triangles, the numbers, and where the hands are. The library's licence, which has to stay here:

${law}*/
MONUMENTS.got(${JSON.stringify(d,short)});
`)
})()
