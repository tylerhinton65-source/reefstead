/* ---------- The big rocks round the start and the stone forest of the Tall Kelp ----------
   Tyler, Dec 30 2026: the first minutes need "some serious WOW factor", hills, caves, big rocks, coral gardens; and the kelp zone was
   "very flat". The ground itself keeps its shape, because saved bases stand on it: these are rocks set down on it (shapes in
   js/crags.js). A base that stands where one would be keeps its place, and that rock stays away (spot.off, see fit).
   HOME is the list of fixed ones. In the Tall Kelp the pillars come with their 40 m square (dress), like everything else there. */
const CRAG=(()=>{
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,{CELL,hs:h0}=WILDS.kit;
CRAGS.CREST.lay(H);
// [shape, x, z, turn, size, how deep in the sand]
const HOME=[
  // Nothing big stands within 85 m of the boat: that ground is for a huge base (Tyler, Dec 31 2026). The scenery is a ring around it.
  // Only where the reef drops away in the east, and nobody builds, it comes closer
  ['arch',68,18,1.3,1,.4],['table',75,-60,0,1,.6],['table',57,-33,2,.62,.4],['bowl',91,-27,4.4,1,.3],['ridge',62,78,.8,1.1,.5],
  ['towers',-106,61,2.2,1.22,.6],['canyon',-44,118,.62,1,.7],['ridge',8,122,1.3,.8,.5],['bowl',-95,115,.6,1,.3],
  ['gate',-136,14,1.45,1,.3],['cave',-113,-30,1.9,1.15,.6],['den',-104,11,2.2,.85,.4],['den',-82,-67,1,1,.4],
  ['slabs',-50,-98,2.2,1.3,.4],['slabs',5,-100,2.4,.9,.4],['hill',59,-92,5.6,.8,.4],['den',-146,50,1.6,1.1,.4],
  // further out, for when you go and look
  ['turtle',-81,-159,.6,1,.5],['hill',-98,162,2.4,1.15,.8],
  // the cave between the two holes: it lies in the ground, at the height given last
  ['tunnel',CRAGS.UNDERPASS.x,CRAGS.UNDERPASS.z,0,1,.3,CRAGS.UNDERPASS.y],
  // rock over the thin ridge in the north-east
  ['crest',CRAGS.CREST.x,CRAGS.CREST.z,0,1,0,0]
].map(([id,x,z,r,s,deep,floor])=>{
  const o=CRAGS.L[id];
  let y=1e9;
  for(let i=0;i<13;i++){const w=i?o.r*.55*s:0;y=Math.min(y,H(x+S(i*TAU/12)*w,z+C(i*TAU/12)*w))}
  return{id,o,x,z,y:floor??Math.max(y,H(x,z)-1.6)-deep,r,s,R:o.r*s,c:C(r),n:S(r),off:false}
});
// how far a spot is from the stone of q, in metres
const memo=new Map; // the pillars of each square of the Tall Kelp
const far=(q,x,y,z)=>{
  const dx=(x-q.x)/q.s,dz=(z-q.z)/q.s;
  return q.o.f(dx*q.c-dz*q.n,(y-q.y)/q.s,dx*q.n+dz*q.c)*q.s
};
/* What you build comes first: a rock that a room, a building or a track runs into stays away, with all that grows on it, and is
   back once nothing stands there any more. A town never has to stop at a rock. fit(true): when a game is loaded, without a word */
let turned=0; // goes up when one comes or goes
function taken(q){
  const hit=(x,z,r,a,b)=>{
    if(Math.hypot(x-q.x,z-q.z)>q.R+r)return false;
    for(let y=a;y<=b+.01;y+=Math.min(2.5,Math.max(.8,(b-a)/3)))if(far(q,x,y,z)<r)return true;
    return false
  };
  return feetL.some(b=>hit(b.x,b.z,b.r,b.y,b.y+b.h))||city.b.some(b=>!b.m&&!TYPES[b.t].own&&hit(b.x,b.z,TYPES[b.t].r,b.y,b.y+Math.min(40,TYPES[b.t].h||6)))
    ||city.l.some(l=>l.pts.some(p=>hit(p.x,p.z,1.5,p.y,p.y+3)))||!!CAMP.b&&hit(CAMP.b.x,CAMP.b.z,4,H(CAMP.b.x,CAMP.b.z),H(CAMP.b.x,CAMP.b.z)+3)
}
let hushed=false;
function fit(loading){
  let n=0,gone=0;
  for(const q of[...HOME,...[...memo.values()].flat()]){
    const off=taken(q);
    if(off==q.off)continue;
    q.off=off;
    n++;
    gone+=off
  }
  if(n)turned++;
  if(gone&&!loading&&!hushed&&!menuUp)say('The big rock made way for what you built. Take that away and the rock is back');
  hushed=loading // the plants are tidied once more at the end of loading
}
const near=(x,z,more=0)=>HOME.filter(q=>!q.off&&Math.abs(q.x-x)<q.R+more&&Math.abs(q.z-z)<q.R+more&&Math.hypot(q.x-x,q.z-z)<q.R+more);
/* ---- the models ---- */
const geo=(m,kind=CLIFFS.ROCK)=>{
  const g=new T.BufferGeometry,n=m.p.length/3,mk=new Float32Array(n*3);
  for(let i=0;i<n;i++){mk[i*3+1]=kind;mk[i*3+2]=9}
  const f=(k,a,z)=>g.setAttribute(k,new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),z));
  f('position',m.p,3);f('normal',m.n,3);f('color',m.c,3);f('mk',mk,3);f('uv',new Float32Array(n*2),2);
  g.setIndex(m.i);
  g.computeBoundingSphere();
  return g
};
const NET=coarse?[1,1.7]:[.55,1.15];
const nets={},net=id=>nets[id]||=NET.map((s,i)=>CRAGS.mesh(id,!i&&!coarse&&CRAGS.L[id].fine||s*(CRAGS.L[id].r<14?.7:1)));
/* ---- what grows on them ---- picked from the corners of the model: f(normal up, height, inside) says where */
const tuft=(()=>{
  // six blades, each a bent strip of four triangles, seen from both sides
  const p=[],n=[],c=[],mk=[],ix=[];
  for(let i=0;i<6;i++){
    const a=i*2.4,x=S(a)*.16*Math.sqrt(i),z=C(a)*.16*Math.sqrt(i),h=.55+hash(i,4)*.6,l=.14+.22*hash(i,6),o=p.length/3,w=.055;
    for(const[t,k]of[[0,.7],[.55,1],[1,0]])for(const e of k?[-1,1]:[0]){
      p.push(x+S(a)*l*t*t+C(a)*w*k*e,h*t-.06,z+C(a)*l*t*t-S(a)*w*k*e);
      n.push(S(a)*.3,1,C(a)*.3);
      const v=.5+.6*t;
      c.push(v,v,v);
      mk.push(.03,0,3)
    }
    ix.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+4)
  }
  const g=new T.BufferGeometry;
  for(const[k,A,q]of[['position',p,3],['normal',n,3],['color',c,3],['mk',mk,3],['uv',new Array(p.length/3*2).fill(0),2]])g.setAttribute(k,new T.Float32BufferAttribute(A,q));
  g.setIndex(ix);
  return g
})();
const CK=k=>({g:CORALKIT[k].g,hi:coarse?null:CORALKIT[k].hi,mat:CORALKIT[k].mat});
const WK=(k,mat=mRock)=>{
  const M=CLIFFS.B[k]||PLACES.species[k],two=!!CLIFFS.B[k]&&!coarse,mk=low=>{const g=new Kit;M.mk(g,low);return weld(g.geo())};
  return{g:mk(coarse||two),hi:two?mk(false):null,mat} // what grows on cliffs has a plainer model for far away
};
const TOP=(u,y,i)=>u>.72&&y>3&&!i,WALL=(u,y,i)=>Math.abs(u)<.45&&y>1.5&&!i,IN=(u,y,i)=>i&&u>.55,ROOF=(u,y,i)=>i&&u<-.45;
const WARM=['#ff7f9f','#ff9d6c','#ffd07a','#ff8a5c'],COOL=['#8f7bf0','#5fc0e6','#b58cff','#58d3b4'],ALL=[...WARM,...COOL],GOLD=['#e8a13c','#d9c25a','#b7c04a','#ff8a4d'];
// model, how many for each 1000 m2 of stone, size from, to, where, how upright, colours, seen from
const REEF=[
  [CK('table'),7,.9,2.1,TOP,.8,['#d9a45f','#e0838a','#7ab6b0','#c79be8'],240],[CK('thicket'),13,.7,1.7,TOP,.6,ALL,200],[CK('rose'),26,.6,1.7,TOP,.4,ALL,170],
  [CK('tree'),7,.9,1.9,TOP,.9,COOL,190],[CK('pillars'),8,.7,1.5,TOP,.9,WARM,180],[CK('brain'),8,.5,1.2,TOP,.2,['#c98f4e','#7fa65a','#b56a7c','#5fa39a'],170],
  [CK('fan'),22,.9,2.2,WALL,.35,ALL,170],[WK('cups'),16,.7,1.8,WALL,-1,ALL,150],[WK('shelf'),30,.7,1.9,WALL,-1,[...WARM,'#c79be8','#7fd0c0'],210],
  [{g:tuft,mat:mFarm},190,.6,1.5,TOP,.8,['#7da84a','#8fb04c','#5f9a4a','#a0b84f'],95],
  [CK('rose'),40,.5,1.2,IN,.4,COOL,60],[WK('glowg'),46,.9,2.2,IN,.9,['#59f5e0','#7fb0ff','#c58cff','#ffb0e0'],70],[WK('drape'),30,.6,1.3,ROOF,2,['#59f5e0','#8fd0ff','#ffc8f0'],70],[CK('tubes'),14,.5,1.2,IN,.8,WARM,60]
];
const KELP=[
  [CK('fan'),16,.9,2.2,WALL,.35,GOLD,170],[WK('cups'),22,.8,2,WALL,-1,GOLD,160],[CK('rose'),20,.6,1.5,TOP,.4,['#58c79a','#a8d86a','#ff8a5c'],150],
  [{g:tuft,mat:mFarm},200,.8,2,TOP,.8,['#7da84a','#6f9a3a','#a0a83f'],100]
];
// on the boulders of Turtle Meadows: nearly all grass, hardly a coral
const CAP=(u,y,i)=>u>.72&&y>3;
const MOSSY=[
  [{g:tuft,mat:mFarm},300,.45,1,CAP,.8,['#8fc04c','#a9cc5a','#79b04a'],105],
  [WK('shelf'),9,.6,1.3,WALL,-1,['#e6d9a8','#d8c08a','#c9d6a0'],120],[CK('rose'),5,.5,.9,CAP,.4,['#ffa3c0','#ffc56b'],120]
];
const UP=new T.Vector3(0,1,0),no=new T.Vector3,at=new T.Vector3,q1=new T.Quaternion,q2=new T.Quaternion,sc=new T.Vector3;
const LAWN=['#a8d64e','#b4d85a','#93c94a','#c2dc5e']; // on a hill it looks like the grass around it
// how much ground a coral covers: all of it where it opens wide and low, and only the foot where it branches high up
const beneath=new Map,spread=g=>{
  if(!beneath.has(g)){
    g.computeBoundingBox();
    const b=g.boundingBox,w=(b.max.x-b.min.x+b.max.z-b.min.z)/4;
    beneath.set(g,w*(g==CORALKIT.rose.g||g==CORALKIT.brain.g||g==CORALKIT.pillars.g?.9:g==CORALKIT.table.g?.7:.4))
  }
  return beneath.get(g)
};
// f gets each thing: (which of L, matrix in the space of the shape, colour)
function grow(id,L,size,f){
  const m=net(id)[0],o=CRAGS.L[id],n=m.p.length/3,area=m.i.length/3*Math.pow(!coarse&&o.fine||NET[0]*(o.r<14?.7:1),2)*.55*size*size/1000,E=o.hollow,beds=[];
  // the grass comes last, when the corals have their places
  const turn=[...L.keys()].sort((i,j)=>(L[i][0].g==tuft)-(L[j][0].g==tuft));
  turn.forEach(k=>{
    const[K,many,a,b,ok,up,cols]=L[k];
    let left=Math.round(many*area*(coarse?.4:1)*(K.g==tuft?o.grass||1:o.lush??.4)*(E&&E[3]<6&&(ok==IN||ok==ROOF)?2.5:1));
    for(let t=0;t<left*14&&left>0;t++){
      const v=Math.floor(hash(t*1.7+k*31,n%97+k)*n),i=v*3,x=m.p[i],y=m.p[i+1],z=m.p[i+2];
      let s=a+(b-a)*Math.pow(hash(t,k*7+3),1.7);
      const inside=!!E&&Math.hypot((x-E[0])/(E[3]+1.5),(y-E[1])/(E[4]+1),(z-E[2])/(E[5]+1.5))<1;
      no.set(m.n[i],m.n[i+1],m.n[i+2]);
      if(!ok(no.y,y,inside)||o.free&&!inside&&!o.free(x,y,z))continue;
      if(inside&&E[3]<6)s*=.5; // a tiny cave
      // on a sharp edge its foot would hang in the water
      const w=.45*s/size;
      if(o.f(x-no.x*w*.4+no.z*w,y-no.y*w*.4,z-no.z*w*.4-no.x*w)>.12||o.f(x-no.x*w*.4-no.z*w,y-no.y*w*.4,z-no.z*w*.4+no.x*w)>.12)continue;
      // no grass up through a coral (Tyler, Jan 2 2027). On the rocks near home apart.js sees to it, once it is
      // known which corals stay
      if(K.g==tuft){
        if(beds.some(q=>Math.hypot(q[0]-x,q[1]-y,q[2]-z)<q[3]+.2*s/size))continue
      }else if(L!=REEF&&up>=0)beds.push([x,y,z,spread(K.g)*s/size]);
      if(up==2)q1.identity();
      else if(up<0)q1.setFromAxisAngle(UP,Math.atan2(no.x,no.z)); // grows out of a wall
      else q1.setFromUnitVectors(UP,no.lerp(UP,up).normalize());
      if(up>=0)q1.multiply(q2.setFromAxisAngle(UP,hash(t,k)*TAU));
      at.set(x-m.n[i]*.1,y-m.n[i+1]*.1,z-m.n[i+2]*.1);
      f(k,new T.Matrix4().compose(at,q1,sc.setScalar(s/size)),(K.g==tuft&&o.grass?LAWN:cols)[Math.floor(hash(t+k,5)*4)%(K.g==tuft&&o.grass?4:cols.length)]);
      left--
    }
  })
}
const place=new T.Matrix4;
for(const q of HOME){
  const G=net(q.id).map(m=>geo(m,q.o.kind));
  q.m=G.map(g=>{
    const m=new T.Mesh(g,mRock);
    m.position.set(q.x,q.y,q.z);m.rotation.y=q.r;m.scale.setScalar(q.s);
    m.receiveShadow=m.castShadow=true;
    scene.add(m);
    return m
  });
  const lists=REEF.map(()=>[]);
  place.compose(at.set(q.x,q.y,q.z),q1.setFromAxisAngle(UP,q.r),sc.setScalar(q.s));
  const host={x:q.x,z:q.z,s:3.1,get hid(){return q.off}};
  if(q.id!='gate'||1)grow(q.id,REEF,q.s,(k,m,c)=>{
    m.premultiply(place);
    const e=m.elements;
    if(q.id=='gate'&&k<9&&hash(e[12],e[14])<.4)return;
    lists[k].push({host,m,x:e[12],y:e[13],z:e[14],s:1,c:col(c)})
  });
  lists.forEach((L,k)=>{
    if(!L.length)return;
    const K=REEF[k][0],ims=[K.g,K.hi].filter(Boolean).map(g=>{
      const im=new T.InstancedMesh(g,K.mat,L.length);
      L.forEach((o,i)=>{im.setMatrixAt(i,o.m);im.setColorAt(i,o.c)});
      im.computeBoundingSphere();
      im.receiveShadow=true;
      scene.add(im);
      return im
    });
    if(ims[1]){ims[1].instanceMatrix=ims[0].instanceMatrix;ims[1].instanceColor=ims[0].instanceColor;ims[1].visible=false}
    ims[0].castShadow=k<2;
    decor.push({im:ims[0],L,see:REEF[k][7],hi:ims[1]||null})
  })
}
// single plants and stones that were here before and now would stand in the rock
for(const d of decor)for(const p of d.L){
  if(p.host||p.hid)continue;
  const q=near(p.x,p.z).find(q=>far(q,p.x,H(p.x,p.z)+.5,p.z)<(d.rock?p.s*.8:.35)||d.im.material==mKelp&&far(q,p.x,H(p.x,p.z)+9*q.s,p.z)<4);
  if(q)Object.defineProperty(p,'hid',{get:()=>!q.off})
  else if(CRAGS.UNDERPASS.far(p.x,p.z)<.6)p.hid=true; // it would block the way through the cave
}
// no grass in the rock, nor in its caves
{
  const was=PLACES.bare,memo=new Map;
  let turf=0;
  PLACES.bare=(x,z)=>{
    const L=near(x,z);
    if(!L.length)return was(x,z);
    if(turf!=turned){memo.clear();turf=turned}
    const k=Math.round(x*2)*4096+Math.round(z*2);
    let v=memo.get(k);
    if(v==null){
      v=1;
      for(const q of L){
        const y=H(x,z),E=q.o.hollow,dx=x-q.x,dz=z-q.z,X=(dx*q.c-dz*q.n)/q.s,Z=(dx*q.n+dz*q.c)/q.s;
        v*=ss(.2,1.6,far(q,x,y+.4,z));
        if(E)v*=ss(1,1.25,Math.hypot((X-E[0])/E[3],(Z-E[2])/E[5]))
      }
      memo.set(k,v)
    }
    return v*was(x,z)
  }
}
/* ---- the stone forest ---- */
const WK5=[1,2,3,4,5,6,7].map(i=>'k'+i).concat('m1','m2','m3'),KINDS_K=7; // the last three are the boulders of Turtle Meadows
for(const id of WK5){
  const[a,b]=net(id).map(m=>geo(m));
  OASES.learn('crag_'+id,b,mRock,a,{})
}
const TREES=WK5.map((id,i)=>{
  const L=[],m=i>=KINDS_K;
  return()=>{
    if(!L.length)grow(id,m?MOSSY:KELP,m?.9:1.15,(k,M,c)=>L.push([(m?'moss':'g')+k,M,c]));
    return L
  }
});
// the plain fans will do here: there are hundreds of them, and the fine one has six times the triangles
KELP.forEach(([K],k)=>OASES.learn('crag_g'+k,K.g,K.mat,k&&K.hi||null,{}));
MOSSY.forEach(([K],k)=>OASES.learn('crag_moss'+k,K.g,K.mat,K.hi||null,{}));
const hs=(i,j,k)=>h0(i+4100,j+4100,k+31000);
const isKelp=(x,z)=>WILDS.regionAt(x,z)?.id=='kelp';
const plot=WILDS.plot;
// two to four mossy boulders close together, in about every fourth square of Turtle Meadows
function boulders(i,j,cx,cz,L){
  if(hs(i,j,1)>.27)return;
  const x0=cx+(hs(i,j,2)-.5)*14,z0=cz+(hs(i,j,3)-.5)*14,n=2+Math.floor(hs(i,j,4)*2.9);
  for(let t=0;t<14&&L.length<n;t++){
    const first=!L.length,a=hs(i,j,t*5+11)*TAU,k=first?Math.floor(hs(i,j,5)*3):hs(i,j,t*5+12)<.75?0:1,s=first?.8+.45*hs(i,j,6):.28+.36*hs(i,j,t*5+13);
    const o=CRAGS.L['m'+(k+1)],R=o.r*s,d=first?0:L[0].R*.85+R*(.7+.5*hs(i,j,t*5+14)),x=x0+S(a)*d,z=z0+C(a)*d;
    if(WILDS.flatAt(x,z)>.1||!EMBERLIFE.clear(x,z,R+3)||plot(x,z,1.3)||L.some(q=>Math.hypot(q.x-x,q.z-z)<(q.R+R)*.72))continue;
    if(Math.hypot(x+104,z+495)<120)continue; // the yard of bones
    let y=1e9;
    for(let e=0;e<8;e++)y=Math.min(y,H(x+S(e*TAU/8)*R*.55,z+C(e*TAU/8)*R*.55));
    if(H(x,z)-y>2.6*s+.6)continue; // too steep
    const r=hs(i,j,t*5+15)*TAU;
    L.push({id:o.id,k:KINDS_K+k,o,x,z,y:y-.25,r,s,R,c:C(r),n:S(r),off:false});
    L.at(-1).off=taken(L.at(-1))
  }
}
// the pillars of square i,j
function forest(i,j){
  const key=i*1000+j;
  let L=memo.get(key);
  if(L)return L;
  memo.set(key,L=[]);
  const cx=(i+.5)*CELL,cz=(j+.5)*CELL;
  if(Math.hypot(cx,cz)<150)return L;
  if(!isKelp(cx,cz)){
    if(Math.hypot(cx,cz)>185&&WILDS.regionAt(cx,cz)?.id=='meadow')boulders(i,j,cx,cz,L);
    return L
  }
  // they stand in groups, with open forest between
  const thick=noise(i*.45+3,j*.45+8),n=thick>.55?3:thick>.36||Math.hypot(cx,cz)<250?2:thick>.2?1:0;
  for(let t=0;t<n*4&&L.length<n;t++){
    const x=(i+.12+.76*hs(i,j,t*5+1))*CELL,z=(j+.12+.76*hs(i,j,t*5+2))*CELL,u=hs(i,j,t*5+3),low=hs(i,j,t*5+901),k=!L.length&&thick>.6&&u<.3?5:low<.24?6:low<.45?7:L.length?u<.35?3:u<.75?4:2:u<.62?1:2,s=.72+.5*hs(i,j,t*5+4),R=CRAGS.L['k'+k].r*s*.6;
    if(WILDS.flatAt(x,z)>.05||!EMBERLIFE.clear(x,z,R+3)||plot(x,z,1.3)||L.some(q=>Math.hypot(q.x-x,q.z-z)<R+q.R*.6+3))continue;
    let y=1e9;
    for(let a=0;a<8;a++)y=Math.min(y,H(x+S(a*TAU/8)*R*.6,z+C(a*TAU/8)*R*.6));
    const r=hs(i,j,t*5+5)*TAU;
    L.push({id:'k'+k,k:k-1,o:CRAGS.L['k'+k],x,z,y:y-.8,r,s,R:CRAGS.L['k'+k].r*s,c:C(r),n:S(r),off:false});
    L.at(-1).off=taken(L.at(-1))
  }
  return L
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  // nothing in the way through the cave between the two holes (UNDERPASS in js/crags.js)
  if(Math.hypot(c.x-CRAGS.UNDERPASS.x,c.z-CRAGS.UNDERPASS.z)<60)for(const q of c.big){
    let n=0;
    for(const o of q.a)if(!o.hid&&CRAGS.UNDERPASS.far(o.x,o.z)<(WILDS.kit.B[q.kd]?.solid?2.6:.8)*o.s){o.hid=1;n++}
    if(n)WILDS.kit.place(q)
  }
  const L=forest(c.i,c.j);
  if(!L.length)return;
  let sd=0;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),G={},M=new T.Matrix4;
  for(const q of L){
    const e={x:q.x,y:q.y,z:q.z,s:q.s,r:q.r,b:q.R*.5,c:'#ffffff',free:1,get hid(){return q.off}}; // free: fit decides, not the plants
    (G['crag_'+q.id]||=[]).push(e);
    place.compose(at.set(q.x,q.y,q.z),q1.setFromAxisAngle(UP,q.r),sc.setScalar(q.s));
    for(const[k,m,col]of TREES[q.k]()){
      M.multiplyMatrices(place,m).decompose(at,q1,sc);
      (G['crag_'+k]||=[]).push({x:at.x,y:at.y,z:at.z,s:sc.x,r:0,q:q1.clone(),b:.3,c:col,free:1,get hid(){return q.off}})
    }
  }
  OASES.plant(c,G,rn)
};
// kelp, stones and corals of the square keep off the pillars
WILDS.plot=(x,z,reach)=>{
  if(x*x+z*z>140*140)for(let i=Math.floor(x/CELL-.4);i<=Math.floor(x/CELL+.4);i++)for(let j=Math.floor(z/CELL-.4);j<=Math.floor(z/CELL+.4);j++)
    for(const q of forest(i,j))if(Math.hypot(q.x-x,q.z-z)<q.R&&far(q,x,H(x,z)+1,z)<.5)return q;
  return plot(x,z,reach)
};
// thick kelp crowds round the foot of every pillar, and more of it in clumps between them
const settled=WILDS.settle,GREEN=['#8c9e3d','#a3a83f','#6f8f3f'];
WILDS.settle=(c,G,small)=>{
  settled(c,G,small);
  // small is false for the big plants of the square, and not given for gardens (oases.js)
  if(small!==false||!isKelp(c.x,c.z)||Math.hypot(c.x,c.z)<150)return;
  const L=forest(c.i,c.j),K=G.gkelp||=[];
  let sd=0;
  const rn=()=>hs(c.i*5+sd++,c.j*7+9,71);
  const put=(x,z)=>{
    const y=H(x,z),s=.85+.75*rn(),r=rn()*TAU,k=GREEN[Math.floor(rn()*3)];
    if(Math.hypot(H(x+.8,z)-y,H(x,z+.8)-y)>1||WILDS.plot(x,z)||(WILDS.flatAt(x,z)||0)>.25)return;
    if(L.some(q=>far(q,x,y+1,z)<.7||far(q,x,y+12*s,z)<.4)||K.some(o=>Math.hypot(o.x-x,o.z-z)<1.1))return;
    K.push({x,y:y-.05,z,s,r,c:k,b:s*.4,rx:(rn()-.5)*.16,rz:(rn()-.5)*.16})
  };
  const few=coarse?.4:1;
  for(const q of L)for(let t=0;t<16*few;t++){
    const a=rn()*TAU,d=q.R*(.45+.75*rn());
    put(q.x+S(a)*d,q.z+C(a)*d)
  }
  for(let g=0;g<3;g++){
    const x=c.x+(rn()-.5)*CELL*.8,z=c.z+(rn()-.5)*CELL*.8;
    for(let t=0;t<7*few;t++)put(x+(rn()-.5)*9,z+(rn()-.5)*9)
  }
  if(!K.length)delete G.gkelp
};
// no ore under a pillar
WILDS.stony=(x,z)=>all(x,z,2).some(q=>far(q,x,H(x,z)+.4,z)<1.2);
// some of the schools of the home reef live round them
['towers','turtle','cave','canyon'].forEach((id,i)=>{
  const q=HOME.find(q=>q.id==id),s=schools[i*2+1];
  s.cx=q.x;s.cz=q.z;s.R=q.R+5;s.y=q.y+[24,15,20,15][i]
});
// sunlight falling through the holes in a roof: soft shafts, only drawn from close by
const RAYS={cave:[[1.5,1.5,2.7],[-6.4,-3.4,1.6],[6.6,-5,1.3]],turtle:[[0,-2,2],[6.8,-4.7,1.6],[-6.8,-10.1,1.6]],den:[[-.6,-.4,1.1]],tunnel:[[5.1,2.6,1.4]]};
const mRay=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
for(const q of HOME){
  if(!RAYS[q.id])continue;
  const p=[],c=[],ix=[],N=coarse?20:40,top={cave:15,turtle:12,den:6.5,tunnel:13}[q.id];
  for(const[a,b,r]of RAYS[q.id])for(let n=0;n<(coarse?5:11);n++){
    const k=1-n/(coarse?5.5:12),v=(coarse?.03:.0135)*(q.id=='den'?.5:1);
    const o=p.length/3;
    for(const[t,l]of[[1,0],[.72,1],[.3,.75],[.04,.35]])for(let i=0;i<=N;i++){
      const w=i/N*TAU,R=r*k*(1.25-.35*t),y=t*top;
      p.push(a+S(w)*R+(1-t)*2.2,y,b+C(w)*R+(1-t)*1.2);
      const e=l*v;
      c.push(e*.75,e*1.05,e)
    }
    for(let j=0;j<3;j++)for(let i=0;i<N;i++){const e=o+j*(N+1)+i;ix.push(e,e+1,e+N+1,e+1,e+N+2,e+N+1)}
    // the bright pool where it lands
    const m=p.length/3;
    p.push(a+2.2,.75,b+1.2);c.push(.05*k,.065*k,.055*k);
    for(let i=0;i<=N;i++){const w=i/N*TAU,R=r*k*1.5;p.push(a+2.2+S(w)*R,.75,b+1.2+C(w)*R);c.push(0,0,0);if(i)ix.push(m,m+i,m+i+1)}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
  q.ray=new T.Mesh(g,mRay);
  q.ray.position.set(q.x,q.y,q.z);q.ray.rotation.y=q.r;q.ray.scale.setScalar(q.s);q.ray.renderOrder=3;
  scene.add(q.ray)
}
// what you gather on the home reef lay here before the rocks: it moves to the nearest free sand
const out=(o,m)=>{
  const free=(x,z)=>near(x,z,m).every(q=>far(q,x,H(x,z)+.4,z)>m&&far(q,x,H(x,z)+3,z)>.4);
  if(free(o.x,o.z))return false;
  for(let r=1;r<40;r+=1)for(let i=0;i<16;i++){
    const x=o.x+S(i*TAU/16+r)*r,z=o.z+C(i*TAU/16+r)*r,y=H(x,z);
    if(!free(x,z)||Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.3||ores.L.some(e=>e!=o&&Math.hypot(e.x-x,e.z-z)<3)||DEPOSITS.at(x,z,2))continue;
    o.x=x;o.z=z;o.y=y;
    return true
  }
  return false
};
{
  let n=0;
  for(const o of ores.L)if(!o.wild&&out(o,1.3))n++;
  if(n)for(const k of RK){
    const{N,h}=ores.S[k],p=h.geometry.attributes.position;
    N.forEach((o,i)=>p.setXYZ(i,o.x,o.y+.7*o.s,o.z));
    p.needsUpdate=true
  }
}
/* ---- solid ---- */
const all=(x,z,more=0)=>{
  const L=near(x,z,more);
  if(x*x+z*z>140*140)for(let i=Math.floor((x-22)/CELL);i<=Math.floor((x+22)/CELL);i++)for(let j=Math.floor((z-22)/CELL);j<=Math.floor((z+22)/CELL);j++)
    for(const q of forest(i,j))if(!q.off&&Math.hypot(q.x-x,q.z-z)<q.R+more)L.push(q);
  return L
};
const solid=(x,y,z)=>all(x,z).some(q=>far(q,x,y,z)<0);
const good=new T.Vector3; // the last place that was free of stone
function push(p,w=.62){
  const near=all(p.x,p.z,1);
  if(!near.length)return;
  for(const q of near)for(let n=0;n<4;n++){
    // once is enough at a wall. Between two stones it takes a few goes, and where they meet it is the way back out that counts
    const d=far(q,p.x,p.y,p.z);
    if(d>(n?w*.4:w))break;
    const e=n?.35:.12,a=far(q,p.x+e,p.y,p.z)-far(q,p.x-e,p.y,p.z),b=far(q,p.x,p.y+e,p.z)-far(q,p.x,p.y-e,p.z),c=far(q,p.x,p.y,p.z+e)-far(q,p.x,p.y,p.z-e),l=Math.hypot(a,b,c)||1,k=Math.min(.5,w-d)/l;
    p.x+=a*k;
    p.y+=b*k;
    p.z+=c*k
  }
  // wedged where a stone leans over the sand: back to where you just were
  if(!solid(p.x,Math.max(p.y,H(p.x,p.z)+.9),p.z))good.copy(p);
  else if(good.distanceTo(p)<2)p.copy(good)
}
function step(){
  const c=cam.position;
  for(const q of HOME){
    const d=Math.hypot(q.x-c.x,q.z-c.z)-q.R,fine=d<[46,38,22,10,0][level];
    q.m[0].visible=!q.off&&fine;
    q.m[1].visible=!q.off&&!fine&&d<250;
    if(q.ray)q.ray.visible=!q.off&&d<12&&day>.1
  }
}
/* ---- for whatever is built or finds its way between them ---- */
// each shape as columns of STEP metres: [x, z, lowest stone, highest stone]
const STEP=5,cols={},stand=id=>cols[id]||=(()=>{
  const o=CRAGS.L[id],[a,b]=o.box,L=[];
  for(let x=a[0]+STEP/2;x<b[0];x+=STEP)for(let z=a[2]+STEP/2;z<b[2];z+=STEP){
    let lo=99,hi=-99;
    for(let y=.5;y<b[1];y+=1.5)if(o.f(x,y,z)<STEP*.45){lo=Math.min(lo,y);hi=y}
    if(hi>-99)L.push([x,z,lo-1.5,hi+1.5])
  }
  return L
})();
// the same out in the sea, for one rock
const posts=q=>q.posts||=stand(q.id).map(([x,z,a,b])=>[q.x+(x*q.c+z*q.n)*q.s,q.z+(z*q.c-x*q.n)*q.s,STEP*.6*q.s,q.y+a*q.s,q.y+b*q.s]);
// how high the stone reaches within w metres of here
const top=(x,z,w=0)=>{
  let y=-999;
  for(const q of all(x,z,w))for(const p of posts(q))if(Math.hypot(p[0]-x,p[1]-z)<p[2]+w)y=Math.max(y,p[4]);
  return y
};
// room for a monorail track, which runs well above the sand
let blind=false; // no other way round: the track goes first, and fit takes the rock away
const lane=(x,z)=>{
  if(blind)return true;
  const L=all(x,z,3),g=L.length?H(x,z):0;
  return!L.some(q=>[2,6,10,14].some(h=>far(q,x,g+h,z)<3))
};
const through=f=>{blind=true;try{return f()}finally{blind=false}};
return{tuft,spread,spare:[mRay],HOME,solid,push,step,forest,far,fit,posts,top,lane,through,all,get blind(){return blind}}
})();
