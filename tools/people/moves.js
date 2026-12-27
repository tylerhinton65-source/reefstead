// packs the movements: node moves.js  -> n/moves.js
const pw=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const L=[['m','idle','m_idle_neutral_01',10],['m','talk','m_gestic_talk_neutral_02',12],['m','mad','m_gestic_talk_excited_01',10],['m','walk','m_walk',0],['m','sit','m_sit_chair_idle_neutral_01',10],
 ['f','idle','f_idle_neutral_02',10],['f','talk','f_gestic_talk_neutral_02',12],['f','walk','f_walk',0],['f','sit','f_sit_chair_idle_neutral_01',10]];
const BODY={m:'Business_Male_07_facial.fbx',f:'Female_Adult_15_facial.fbx'},FPS=12;
const srv=http.createServer((q,r)=>{if(q.url=='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<script src=b.js></script>')}const f=path.join(__dirname,decodeURIComponent(q.url));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200);r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await pw.chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.setDefaultTimeout(300000);
await p.goto(`http://localhost:${srv.address().port}/`);
const o=await p.evaluate(async([L,BODY,FPS])=>{
 const T=THREE,out={},Q=.01;let names=null;
 for(const s of ['m','f']){
  const g=await new FBXLoader().loadAsync(BODY[s]);let m;g.traverse(o=>{if(o.isSkinnedMesh)m=o});const B=m.skeleton.bones,by={};B.forEach(b=>by[b.name.replace(/^Bip01_?/,'')]=b);
  names=names||['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0'];
  out[s]={};
  for(const[S,n,f,cap]of L){if(S!=s)continue;
   const a=(await new FBXLoader().loadAsync(f+'.fbx')).animations[0],mx=new T.AnimationMixer(g),ac=mx.clipAction(a);ac.play();
   const D=n=='walk'?a.duration:Math.min(a.duration,cap+.5),N=n=='walk'?Math.round(D*30):Math.round(D*FPS),dt=D/N,F=n=='walk'?0:8,fr=[];
   // of a long talk, take the stretch where the hands do the most
   let t0=0;if(n=='talk'||n=='mad'){const h=[];for(let t=0;t<a.duration;t+=.25){mx.setTime(t);g.updateMatrixWorld(true);h.push(['L_Hand','R_Hand'].reduce((x,k)=>x+Math.max(0,new T.Vector3().setFromMatrixPosition(by[k].matrixWorld).y*Q-.85),0))}let best=-1;const W=Math.round(D*4);for(let i=0;i+W<h.length;i++){const e=h.slice(i,i+W).reduce((x,y)=>x+y,0);if(e>best){best=e;t0=i*.25}}console.log(best/W)}
   for(let i=0;i<=N;i++){mx.setTime(Math.min(t0+i*dt,a.duration-1e-4));g.updateMatrixWorld(true);
    const q={},w=k=>{const x=new T.Quaternion;by[k].matrixWorld.decompose(new T.Vector3,x,new T.Vector3);return x},pos=k=>new T.Vector3().setFromMatrixPosition(by[k].matrixWorld).multiplyScalar(Q);
    fr.push({q:names.map((k,j)=>{const x=w(k);if(!j)return x;let u=by[k].parent;return w(u.name.replace(/^Bip01_?/,'')).invert().multiply(x)}),p:pos('Pelvis'),l:pos('L_Foot'),r:pos('R_Foot'),t:pos('L_Toe0'),h:pos('Head')})}
   const M=N-F,R=[];for(let i=0;i<M;i++){const A=fr[i];if(i<F){const B2=fr[M+i],k=i/F;R.push({q:A.q.map((x,j)=>B2.q[j].clone().slerp(x,k)),p:B2.p.clone().lerp(A.p,k)})}else R.push(A)}
   // how far the body travels in one round of a walk: the foot on the floor slides back under it
   let go=0;if(n=='walk'){go=fr[N].p.z-fr[0].p.z;R.forEach((r,i)=>r.p.z-=go*i/N)}
   const cx=n=='sit'?0:R.reduce((x,y)=>x+y.p.x,0)/M,cz=n=='sit'?0:R.reduce((x,y)=>x+y.p.z,0)/M;
   out[s][n]={d:M*dt,n:M,go,q:R.flatMap(r=>r.q.flatMap(x=>x.toArray())),p:R.flatMap(r=>[r.p.x-cx,r.p.y,r.p.z-cz]),info:[a.duration,t0,fr[0].p.toArray(),fr[0].l.toArray(),fr[0].t.toArray(),fr[0].h.toArray(),fr[N>>1].p.toArray()].flat().map(x=>x.toFixed(2)).join(' ')}
   mx.stopAllAction()}}
 return{names,out}},[L,BODY,FPS]);
await b.close();srv.close();
const bufs=[],H={};let at=0;for(const s in o.out){H[s]={};for(const n in o.out[s]){const c=o.out[s][n];console.log(s,n,c.d.toFixed(2),c.n,'go',c.go.toFixed(2),c.info);
 const q=Buffer.from(new Int16Array(c.q.map(x=>Math.round(x*32767))).buffer),p=Buffer.from(new Int16Array(c.p.map(x=>Math.round(x*8192))).buffer);bufs.push(q,p);H[s][n]={d:+c.d.toFixed(3),n:c.n,...(c.go?{go:+c.go.toFixed(3)}:{})}}}
const js=`/* How the people in this folder stand, talk, walk and sit: recorded movements from the Microsoft Rocketbox library
   (https://github.com/microsoft/Microsoft-Rocketbox), made smaller by tools/people. js/game/cast.js plays them. The licence, which has to stay here:

${fs.readFileSync('LICENSE.txt','utf8').trim()}
*/
CAST.moves(${JSON.stringify(o.names)},${JSON.stringify(H)},${JSON.stringify(Buffer.concat(bufs).toString('base64'))});
`;fs.writeFileSync('n/moves.js',js);console.log('KB',js.length>>10)})();
