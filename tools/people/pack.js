// packs people: node pack.js id=file.fbx ...  -> n/id.js. suitm, teem, hoodm, bedm, swimm and the same with f take only the clothes, id+suit only the head (it wears a suit)
const pw=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ALL=process.argv.slice(2).map(a=>a.split('='));
// where the body's picture shows plain skin, and how high up the neck goes (cm): the clothes bring their own neck, under the head's
const NECK={teem:[.10,.74,157],hoodm:[.12,.76,157],bedm:[.12,.70,157],swimm:[.12,.60,157],teef:[.12,.38,150],hoodf:[.15,.85,150],bedf:[.12,.38,150],top:[.12,.38,150],tankm:[.15,.30,157],shortsm:[.15,.34,157],topt:[.12,.38,150],easym:[.12,.72,157],swimf:[.12,.38,150]};
NECK.logom=NECK.activem=NECK.easym;
for(const k in NECK)NECK[k][3]=fs.readFileSync(__dirname+'/n/skin_'+({topt:'shortsf',logom:'easym',activem:'easym'}[k]||k)+'.txt','utf8');
const PACK=async([file,idle,SM,keep,NK])=>{
 const T=THREE,g=await new FBXLoader().loadAsync(file);g.updateMatrixWorld(true);let m;g.traverse(o=>{if(o.isSkinnedMesh)m=o});m.skeleton.update();
 const G=m.geometry,P=G.attributes.position,N=G.attributes.normal,U=G.attributes.uv,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,M=Array.isArray(m.material)?m.material:[m.material];
 const kind=n=>/head/i.test(n)?0:/opac|glass/i.test(n)?2:/body/i.test(n)?1:-1,B=m.skeleton.bones,Q=.01,v=new T.Vector3,w=new T.Vector3;
 const bake=(i,x,y,z)=>{v.set(x,y,z);m.applyBoneTransform(i,v);return v.applyMatrix4(m.matrixWorld)};
 const D=Object.fromEntries(Object.entries(m.morphTargetDictionary||{}).map(([k,i])=>[k.split('.').pop(),i])),MA=G.morphAttributes.position||[],rel=G.morphTargetsRelative;
 const MIX=[{AK_44_MouthSmileLeft:SM,AK_45_MouthSmileRight:SM,AU_06_CheekRaiser:.6},{AU_15_LipCornerDepressor:1,AU_17_ChinRaiser:.3},{AU_01_InnerBrowRaiser:.6,AU_02_OuterBrowRaiser:.8},{AU_04_BrowLowerer:1},{AU_45_Blink:1},{AA_VI_10_aa:1},{AA_VI_13_O:1},{AA_VI_11_E:1}];
 const miss=MIX.flatMap(q=>Object.keys(q)).filter(k=>D[k]==null);
 const sk=i=>{let x=0,y=0;for(let j=0;j<3;j++){const a=G.index?G.index.getX(i+j):i+j;x+=U.getX(a)/3;y+=U.getY(a)/3}return NK[3][Math.min(63,(1-y)*64|0)*64+Math.min(63,x*64|0)]=='1'};
 const V=[],key=new Map,I=[[],[],[]],SD=[];
 for(const q of G.groups.length?G.groups:[{start:0,count:P.count,materialIndex:0}]){const k=kind(M[q.materialIndex].name);const own=keep.includes(k);if(!own&&!(NK&&k==0))continue;const side=!M.some(z=>/glass/i.test(z.name))||k!=2?0:/glass/i.test(M[q.materialIndex].name)?2:1;
  for(let i=q.start;i<q.start+q.count;i++){if(!own&&(i-q.start)%3==0&&!(sk(i)&&[0,1,2].every(j=>{const a=G.index?G.index.getX(i+j):i+j,z=bake(a,P.getX(a),P.getY(a),P.getZ(a));return z.y<NK[2]&&z.y>120&&z.z<16}))){i+=2;continue}const a=G.index?G.index.getX(i):i,h=[k,side,P.getX(a).toFixed(3),P.getY(a).toFixed(3),P.getZ(a).toFixed(3),N.getX(a).toFixed(2),N.getY(a).toFixed(2),N.getZ(a).toFixed(2),U.getX(a).toFixed(5),U.getY(a).toFixed(5)].join();
   let n=key.get(h);if(n==null){n=V.length;key.set(h,n);V.push(a);SD.push(own?side:9)}I[own?k:1].push(n)}}
 const at0=new Set;V.forEach((a,n)=>{if(SD[n]!=9){const q=bake(a,P.getX(a),P.getY(a),P.getZ(a));at0.add([q.x,q.y,q.z].map(x=>x.toFixed(1)).join())}});
 const pos=[],nor=[],uv=[],si=[],sw=[],mo=MIX.map(()=>[]);
 V.forEach((a,n)=>{const p0=bake(a,P.getX(a),P.getY(a),P.getZ(a)).clone();pos.push(p0.x*Q,p0.y*Q,p0.z*Q);
  const q=bake(a,P.getX(a)+N.getX(a),P.getY(a)+N.getY(a),P.getZ(a)+N.getZ(a)).clone().sub(p0).normalize();nor.push(q.x,q.y,q.z);if(SD[n]==9&&!at0.has([p0.x,p0.y,p0.z].map(x=>x.toFixed(1)).join()))for(let e=0;e<3;e++)pos[n*3+e]-=[q.x,q.y,q.z][e]*.4*Q;SD[n]==9?uv.push(NK[0],1-NK[1]):uv.push(SD[n]?U.getX(a)/2+(SD[n]-1)/2:U.getX(a),U.getY(a));
  let W=[SW.getX(a),SW.getY(a),SW.getZ(a),SW.getW(a)],s=W.reduce((x,y)=>x+y,0)||1;si.push(SI.getX(a),SI.getY(a),SI.getZ(a),SI.getW(a));W=W.map(x=>Math.round(x/s*255));W[W.indexOf(Math.max(...W))]+=255-W.reduce((x,y)=>x+y,0);sw.push(...W);
  MIX.forEach((mx,j)=>{let x=0,y=0,z=0;for(const k in mx){const A=MA[D[k]];if(!A)continue;x+=mx[k]*(A.getX(a)-(rel?0:P.getX(a)));y+=mx[k]*(A.getY(a)-(rel?0:P.getY(a)));z+=mx[k]*(A.getZ(a)-(rel?0:P.getZ(a)))}
   if(Math.hypot(x,y,z)>.004){const r=bake(a,P.getX(a)+x,P.getY(a)+y,P.getZ(a)+z).clone().sub(p0);if(r.length()>.004)mo[j].push([n,r.x*Q,r.y*Q,r.z*Q])}})});
 // the skeleton as it stands, and how the fingers hang when somebody is relaxed
 const bones=B.map(b=>{const p=new T.Vector3,q=new T.Quaternion,s=new T.Vector3;b.matrixWorld.decompose(p,q,s);return[b.name.replace(/^Bip01_?/,''),B.indexOf(b.parent),[p.x*Q,p.y*Q,p.z*Q],q.toArray()]});
 const a=await new FBXLoader().loadAsync(idle),mx=new T.AnimationMixer(g);mx.clipAction(a.animations[0]).play();mx.setTime(1);const fing={};B.forEach((b,i)=>{if(/Finger/.test(b.name))fing[i]=b.quaternion.toArray()});
 return{pos,nor,uv,si,sw,mo,I,bones,fing,miss,n:V.length}};
const srv=http.createServer((q,r)=>{if(q.url=='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<script src=b.js></script>')}const f=path.join(__dirname,decodeURIComponent(q.url));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200);r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await pw.chromium.launch();
await Promise.all([0,1,2,3].map(async w=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.setDefaultTimeout(200000);await p.goto(`http://localhost:${srv.address().port}/`);
for(const[I0,file]of ALL.filter((_,i)=>i%4==w)){
const id=I0.split('+')[0],cloth=/^(suit|tee|hood|bed|swim|tank|shorts|gym|dress|easy|active|logo)[mf]$/.test(id),dressed=I0.includes('+suit'),sex=cloth?id.slice(-1):/Female/.test(file)?'f':'m',idle=sex+'_idle_neutral_01.fbx',keep=cloth?[1]:dressed?[0,2]:[0,1,2];
const o=await p.evaluate(PACK,[file,idle,sex=='m'?1.9:1.25,keep,NECK[id]]);
if(['tankf','gymf','dressf','activef'].includes(id))o.top=await p.evaluate(PACK,['/p/Sports_Female_02.fbx',idle,1.25,[1],NECK.top]);
if(['shortsf','easyf','logof'].includes(id))o.top=await p.evaluate(PACK,['/p/Female_Adult_17.fbx',idle,1.25,[1],NECK.topt]);
if(id=='dressf')o.skirt=await p.evaluate(PACK,['/p/Female_Adult_02.fbx',idle,1.25,[1]]);
if(['tankf','shortsf','gymf','dressf','easyf','activef','logof'].includes(id))o.shoe=await p.evaluate(PACK,['/p/Female_Adult_12.fbx',idle,1.25,[1]]);
// a one-piece swimsuit is painted on (swimsuit in clothes.py). The ends of the old ties are tucked in at the sides
if(id=='swimf')for(let v=0;v<o.n;v++)if(1-o.uv[v*2+1]>.82&&Math.abs(o.uv[v*2]-.5)<.22&&Math.abs(o.pos[v*3])>.118&&o.pos[v*3+2]<.045)o.pos[v*3]=Math.sign(o.pos[v*3])*.118;
// and the skin round the neck goes by the strip that carries the straps on
if(id=='swimf')for(let v=0;v<o.n;v++)if(Math.abs(o.uv[v*2]-NECK.swimf[0])<1e-4&&Math.abs(1-o.uv[v*2+1]-NECK.swimf[1])<1e-4)o.uv.splice(v*2,2,.31+Math.min(.13,Math.abs(o.pos[v*3]))/.13*.38,1-.748);
// this T-shirt, and the legs, gym shorts and shoes of somebody else, whose picture is squeezed there (active in clothes.py)
if(id=='activem'){
  const b=await p.evaluate(PACK,['/p/Sports_Male_04.fbx',idle,1.9,[1]]),n=o.n,to=b.bones.map(q=>o.bones.findIndex(z=>z[0]==q[0]));
  const low=q=>v=>{const w=[0,1,2,3].reduce((a,j)=>q.sw[v*4+j]>q.sw[v*4+a]?j:a,0),d=Math.abs(q.uv[v*2]-.5),y=1-q.uv[v*2+1];return/Thigh|Calf|Foot|Toe|Pelvis/.test(q.bones[q.si[v*4+w]][0])&&(d>.178||y>.872)};
  const mine=low(o),his=low(b),T=[];
  for(let i=0;i<o.I[1].length;i+=3){const t=o.I[1].slice(i,i+3);if(!t.every(mine))T.push(...t)}
  for(let i=0;i<b.I[1].length;i+=3){const t=b.I[1].slice(i,i+3);if(t.every(his))T.push(...t.map(v=>v+n))}
  for(let v=0;v<b.n;v++)if(his(v)&&Math.abs(b.uv[v*2]-.5)>.178&&1-b.uv[v*2+1]<.52)b.uv[v*2+1]=1-(1-b.uv[v*2+1])*.85;
  for(let v=0;v<b.n;v++){const k=.02*Math.min(1,Math.max(0,(b.pos[v*3+1]-.86)/.05));for(const e of[0,2])b.pos[v*3+e]-=b.nor[v*3+e]*k} // the waist stays under the shirt
  b.si=b.si.map((v,i)=>b.sw[i]?to[v]:0);
  for(const k of['pos','nor','uv','si','sw'])for(const x of b[k])o[k].push(x);
  const use=new Map;
  for(const v of T)if(!use.has(v))use.set(v,use.size);
  for(const[k,w]of[['pos',3],['nor',3],['uv',2],['si',4],['sw',4]]){const q=o[k];o[k]=[...use.keys()].flatMap(v=>q.slice(v*w,v*w+w))}
  o.I[1]=T.map(v=>use.get(v));
  o.n=use.size;
  o.mo=o.mo.map(()=>[])
}
// jeans become sweatpants: closer to the leg further down, and gathered at the ankle
if(id=='easym'||id=='logom')for(let v=0;v<o.n;v++){
  const y=o.pos[v*3+1],u=Math.abs(o.uv[v*2]-.5);
  if(u<.18||1-o.uv[v*2+1]>.455||y>.5)continue;
  const s=Math.sign(o.pos[v*3]),i=o.bones.findIndex(b=>b[0]==(s>0?'L':'R')+'_Calf'),j=o.bones.findIndex(b=>b[0]==(s>0?'L':'R')+'_Foot'),A=o.bones[i][2],B=o.bones[j][2],t=(y-B[1])/(A[1]-B[1]),k=1-.2*Math.min(1,Math.max(0,(.5-y)/.38));
  for(const e of[0,2]){const c=B[e]+(A[e]-B[e])*t+(e?.012:0);o.pos[v*3+e]=c+(o.pos[v*3+e]-c)*k}
}
// the person in this shirt has no skin at the back of the neck, under the hair: half a tube of it, moving with the neck of somebody who has
if(id=='teef'){
  const b=await p.evaluate(PACK,['/p/Medical_Female_01.fbx',idle,1.25,[],[...NECK.teef.slice(0,3),NECK.bedf[3]]]),n=o.n,to=b.bones.map(q=>o.bones.findIndex(z=>z[0]==q[0]));
  const RING=[[1.39,.074,-.128],[1.42,.068,-.123],[1.445,.061,-.117],[1.465,.054,-.111],[1.485,.048,-.107],[1.51,.045,-.104]],ROUND=12,T0=[];
  RING.forEach(([y,x,z],r)=>{for(let i=0;i<=ROUND;i++){
    const a=(i/ROUND-.5)*2.9,p=[Math.sin(a)*x,y,-.052+Math.cos(a)*(z+.052)];
    let k=0,d=9;
    for(let v=0;v<b.n;v++){const e=Math.hypot(...p.map((q,j)=>q-b.pos[v*3+j]));if(e<d){d=e;k=v}}
    o.pos.push(...p);o.nor.push(Math.sin(a),0,-Math.cos(a));o.uv.push(b.uv[0],b.uv[1]);
    o.si.push(...b.si.slice(k*4,k*4+4).map((q,j)=>b.sw[k*4+j]?to[q]:0));o.sw.push(...b.sw.slice(k*4,k*4+4));
    if(r&&i){const c=n+r*(ROUND+1)+i,l=c-ROUND-1;T0.push(l-1,c-1,c,l-1,c,l)}
  }});
  o.n+=RING.length*(ROUND+1);
  // none of the scraps of skin between the shoulders
  o.I[1]=o.I[1].filter((_,i,I)=>{const t=I.slice(i-i%3,i-i%3+3);return!t.every(v=>Math.abs(o.uv[v*2]-NECK.teef[0])<.002&&o.pos[v*3+2]<-.05&&o.pos[v*3+1]<1.36)});
  // and the shirt ends where the hair used to hang: sew the gap closed, up to a collar. The corners are those round the gap
  const P=v=>o.pos.slice(v*3,v*3+3),find=(x,y,z)=>{let k=0,d=9;for(let v=0;v<n;v++){const q=P(v),e=Math.hypot(q[0]-x,q[1]-y,q[2]-z);if(e<d&&Math.abs(o.uv[v*2]-.5)<.17){d=e;k=v}}if(d>.004)console.log('gap',x,y,d);return k};
  const add=(L,p,w)=>{const m=(A,s)=>Array.from({length:s},(_,i)=>L.reduce((a,v)=>a+A[v*s+i],0)/L.length);const N=m(o.nor,3),l=Math.hypot(...N);o.pos.push(...p);o.nor.push(...N.map(x=>x/l));o.uv.push(.5,w??m(o.uv,2)[1]);o.si.push(...o.si.slice(L[0]*4,L[0]*4+4));o.sw.push(...o.sw.slice(L[0]*4,L[0]*4+4));return o.n++};
  const mid=find(0,1.411,-.142),S=[-1,1].map(s=>[find(s*.084,1.411,-.139),find(s*.058,1.451,-.123),find(s*.04,1.467,-.116)]);
  const c0=add([mid,S[0][1],S[1][1]],[0,1.443,-.137]),c1=add([S[0][2],S[1][2],mid],[0,1.469,-.127],o.uv[S[0][2]*2+1]);
  o.I[1].push(...T0);
  S.forEach(([a,b,c],i)=>{for(const t of[[mid,a,c0],[a,b,c0],[b,c,c0],[c,c1,c0]])o.I[1].push(...(i?[t[0],t[2],t[1]]:t))});
  // without the corners nobody uses any more
  const use=new Map;
  for(const v of o.I[1])if(!use.has(v))use.set(v,use.size);
  for(const[k,w]of[['pos',3],['nor',3],['uv',2],['si',4],['sw',4]]){const q=o[k];o[k]=[...use.keys()].flatMap(v=>q.slice(v*w,v*w+w))}
  o.I[1]=o.I[1].map(v=>use.get(v));
  o.n=use.size;
  o.mo=o.mo.map(()=>[]);
}
if(o.miss.length)console.log(id,'missing',o.miss);if(cloth&&process.env.DUMP)fs.writeFileSync(__dirname+'/n/'+id+'.json',JSON.stringify({pos:o.pos,uv:o.uv,I:o.I[1]}));console.log(id,'corners',o.n,'triangles',o.I.map(x=>x.length/3),'morphs',o.mo.map(x=>x.length),o.bones.length);
if(id=='swimm'||['tankf','shortsf','gymf','dressf','easyf','activef','logof'].includes(id))require('./swim.js')(o,sex,id);
const S=1/8192,bufs=[],put=(A,a)=>{const x=Buffer.from(new A(a).buffer);bufs.push(x);while(bufs.at(-1).length%4)bufs[bufs.length-1]=Buffer.concat([bufs.at(-1),Buffer.alloc(4-x.length%4)]);return a.length};
const r=x=>Math.round(x*1e5)/1e5,H={n:o.n,sex,...(dressed?{suit:'suit'+sex,skin:JSON.parse(fs.readFileSync(__dirname+'/n/skin.json'))[id]}:{}),i:[]};
put(Int16Array,o.pos.map(x=>x/S));put(Int8Array,o.nor.map(x=>x*127));put(Float32Array,o.uv);put(Uint8Array,o.si);put(Uint8Array,o.sw);
for(const x of o.I)H.i.push(put(Uint16Array,x));
H.m=o.mo.map(L=>{put(Uint16Array,L.map(q=>q[0]));put(Int16Array,L.flatMap(q=>q.slice(1).map(x=>x/S*8)));return L.length});
H.b=o.bones.map(([n,u,p,q])=>[n,u,p.map(r),q.map(r)]);H.f=Object.fromEntries(Object.entries(o.fing).map(([k,q])=>[k,q.map(r)]));
const tex={};const tid=/^suit/.test(id)?'suit':id;for(const k of(id=='suitf'?[]:['head','body','opacity','head_normal','body_normal'])){const f=__dirname+'/n/'+tid+'_'+k+'.webp';if(fs.existsSync(f))tex[k]='data:image/webp;base64,'+fs.readFileSync(f,'base64')}
const LIC=fs.readFileSync(__dirname+'/LICENSE.txt','utf8').trim();
const js=`/* A person for The Wild Below, repainted from the Microsoft Rocketbox library (https://github.com/microsoft/Microsoft-Rocketbox).
   Made by tools/people (see there). js/game/cast.js brings them to life. The library's licence, which has to stay here:

${LIC}
*/
CAST.got(${JSON.stringify(id)},${JSON.stringify(H)},${JSON.stringify(Buffer.concat(bufs).toString('base64'))},${JSON.stringify(tex)});
`;
fs.writeFileSync(__dirname+'/n/'+id+'.js',js);console.log('KB',Math.round(js.length/1024),'shape',Math.round(Buffer.concat(bufs).length/1024))}
}));await b.close();srv.close()})();
