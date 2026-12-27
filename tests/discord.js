// Checks desktop/discord.js against a pretend Discord.  node tests/discord.js   (Linux or Mac)
const net=require('net'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dc-'));
process.env.XDG_RUNTIME_DIR=dir;
const make=require('../desktop/discord'),ID='123456789012345678',wait=ms=>new Promise(f=>setTimeout(f,ms));
const pack=(op,o)=>{const b=Buffer.from(JSON.stringify(o)),h=Buffer.alloc(8);h.writeInt32LE(op,0);h.writeInt32LE(b.length,4);return Buffer.concat([h,b])};
// a pretend Discord on door `door`, remembering what it hears
function discord(door,hello){
  const got=[],socks=new Set,srv=net.createServer(s=>{
    socks.add(s);
    s.on('error',()=>{});
    s.on('close',()=>{socks.delete(s);got.push('gone')});
    s.on('data',d=>{while(d.length){const op=d.readInt32LE(0),n=d.readInt32LE(4),m=JSON.parse(d.subarray(8,8+n));d=d.subarray(8+n);got.push([op,m]);if(op===0)hello(s,m)}})
  });
  return new Promise(f=>srv.listen(path.join(dir,'discord-ipc-'+door),()=>f({got,socks,stop:()=>{for(const s of socks)s.destroy();return new Promise(q=>srv.close(q))}})))
}
const lines=d=>d.got.filter(g=>g[0]===1).map(g=>g[1].args.activity.details);
(async()=>{
  const log=[],d=make(t=>log.push(t),{gap:120,retry:150});
  d.show({id:ID,line:'Before Discord'});
  await wait(100);
  assert.deepEqual(log,[],'silent while Discord is closed');
  // it opens later, on the third door, and answers in two pieces
  const a=await discord(2,s=>{const b=pack(1,{cmd:'DISPATCH',evt:'READY',data:{}});s.write(b.subarray(0,5));setTimeout(()=>s.write(b.subarray(5)),20);setTimeout(()=>s.write(pack(3,{x:7})),40)});
  await wait(400);
  assert.deepEqual(a.got[0],[0,{v:1,client_id:ID}]);
  assert.deepEqual(lines(a),['Before Discord']);
  assert.ok(a.got.some(g=>g[0]===4&&g[1].x===7),'answers a ping');
  // quick changes: only the newest goes, after the gap
  d.show({id:ID,line:'One'});d.show({id:ID,line:'Two'});d.show({id:ID,line:'Three'});
  await wait(300);
  assert.equal(lines(a).at(-1),'Three');
  assert.ok(lines(a).length<=3);
  // off takes it away, on brings it back
  d.show(null);
  await wait(60);
  assert.equal(a.got.at(-1),'gone');
  d.show({id:ID,line:'Back'});
  await wait(300);
  assert.equal(lines(a).at(-1),'Back');
  // Discord is closed and opened again
  await a.stop();
  await wait(100);
  const b=await discord(0,s=>s.write(pack(1,{evt:'READY'})));
  await wait(500);
  assert.deepEqual(lines(b),['Back']);
  // junk from the page is ignored
  for(const q of[{id:'x',line:'Hello'},{id:ID,line:5},{id:ID},7])d.show(q);
  await wait(60);
  assert.equal(b.got.at(-1),'gone');
  await b.stop();
  // an ID Discord doesn't know: asked once, then left alone
  const c=await discord(0,s=>s.write(pack(2,{code:4000,message:'Invalid Client ID'}))),e=make(()=>{},{gap:20,retry:50});
  e.show({id:ID,line:'Who'});
  await wait(400);
  assert.equal(c.got.filter(g=>g[0]===0).length,1);
  await c.stop();
  fs.rmSync(dir,{recursive:true,force:true});
  console.log('All good');
  process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
