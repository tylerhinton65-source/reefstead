/* ---------- Mines: a rig on a lump of ore that digs by itself ----------
   Survival only. It goes on one of the big deposits (js/deposits.js), which never run out. What it digs goes straight into your stores. Power makes it three times faster, a worker doubles that.
   b.p is what it digs (1 iron, 2 sand, 3 copper), saved with the building. b.part is how far along the next piece is. */

// Things out in the sea you can use with E, a click or the button: each has find(), returning {v,n,f} or null.
// v: how squarely you look at it, n: what the button says, f: what it does.
const NEAR=(()=>{
  const L=[];
  let now=null;
  // the same score ore uses, so what you look at most directly wins
  const score=(x,y,z,far)=>{
    const p=D.p,dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz)||.01,c=(dx*fw.x+dy*fw.y+dz*fw.z)/d;
    return d>far||c<(d<2.5?.3:.8)?0:c-d*.03
  };
  function step(){
    now=null;
    if(!G.story||!D.on||D.in||D.sub||ride||hold||bp||sel||D.card||G.out||D.menu)return;
    for(const f of L){const q=f();if(q&&q.v>0&&(!now||q.v>now.v))now=q}
  }
  const act=()=>{const q=now;if(!q)return false;now=null;q.f();return true};
  return{L,step,score,act,label:()=>now?now.n:'',beats:v=>!!now&&now.v>v}
})();

const MINES=(()=>{
const TUNE={
  each:45,    // seconds for one piece with no power
  power:3,    // how much faster with power
  work:2      // and with someone working there
};
const list=()=>city.b.filter(b=>b.t=='mine');
const kind=b=>RK[clamp((b.p||1)-1,0,2)];
const rate=b=>(POWER.on(b)?TUNE.power:1)*(b.busy>0?TUNE.work:1)/TUNE.each;

/* ---- the deposits, drawn like the rocks: solid when big, and gone where something is built ---- */
for(const d of DEPOSITS.L){
  const P=DEPOSITS.pieces(d).map(o=>({...o,y:H(o.x,o.z)})),far=DEPOSITS.model(d.k,false),near=coarse?null:DEPOSITS.model(d.k,true);
  const im=new T.InstancedMesh(far,mRock,P.length),hi=near&&new T.InstancedMesh(near,mRock,P.length);
  im.boundingSphere=new T.Sphere(new T.Vector3(d.x,H(d.x,d.z),d.z),d.r+6);
  im.castShadow=im.receiveShadow=true;
  scene.add(im);
  if(hi){
    hi.instanceMatrix=im.instanceMatrix;
    hi.boundingSphere=im.boundingSphere;
    hi.castShadow=hi.receiveShadow=true;
    hi.visible=false;
    scene.add(hi)
  }
  decor.push({im,hi,L:P,see:260,rock:true,ore:true})
}

/* ---- where it can go ---- */
const spots=DEPOSITS.L.flatMap(d=>d.spots.map(s=>({...s,d})));
const spot=(x,z)=>spots.find(s=>Math.hypot(s.x-x,s.z-z)<1);
const openSpot=(s,skip)=>!why('mine',s.x,s.z,skip);
// the spot you most likely mean: the nearest free one
function snapTo(x,z,skip){
  let d=16,n=null;
  for(const s of spots){
    const v=Math.hypot(s.x-x,s.z-z);
    if(v<d&&openSpot(s,skip)){d=v;n=s}
  }
  return n
}
const bad=(x,z)=>spot(x,z)?'':DEPOSITS.at(x,z)?'No room for another mine here. Try the other side of the deposit.':'Mines go on the big deposits. Follow the marks at the top of the screen.';
// marks on the compass while you hold a mine, or while you have none and should build one
const marks=p=>hold&&hold.t=='mine'||G.story&&COLONY.here&&!city.b.some(b=>b.t=='mine')?
  DEPOSITS.L.filter(d=>Math.hypot(d.x-p.x,d.z-p.z)>d.r).map(d=>[d.x,d.z,d.c,Math.round(Math.hypot(d.x-p.x,d.z-p.z))+' m',0]):[];
// look at a deposit and use it: a mine goes there
NEAR.L.push(()=>{
  if(D.dry)return null;
  const d=DEPOSITS.at(D.p.x,D.p.z,6);
  if(!d||!spots.some(s=>s.d==d&&openSpot(s)))return null;
  const v=NEAR.score(d.x,H(d.x,d.z)+1,d.z,15);
  return v>0?{v:v*.5,n:`${d.n}: build a mine`,f:()=>{const s=short('mine');s?say(`A mine: ${s.toLowerCase()}.`):begin('mine')}}:null
});
function placed(b){
  if(b.t!='mine')return;
  const s=spot(b.x,b.z); // mines from before there were deposits keep digging what they did
  b.p=s?RK.indexOf(s.d.k)+1:b.p||1;
  b.look=0
}

// digging for this many seconds, straight into your stores
function dig(b,s){
  const v=(b.part||0)+rate(b)*s,n=Math.floor(v);
  b.part=v-n;
  if(!n)return;
  G.res[kind(b)]+=n;
  resHud()
}

/* ---- every frame ---- */
const oreG={},pileG={};
function shapes(k){
  if(!oreG[k]){
    let K=new Kit;
    ORE[k](K,!coarse);
    oreG[k]=K.geo();
    // a heap of loose pieces for the bin
    K=new Kit;
    for(let i=0;i<26;i++){
      const x=(hash(i,1)-.5)*.98,z=(hash(i,2)-.5)*1.16,s=.1+hash(i,3)*.09;
      K.add(new T.IcosahedronGeometry(s,1),RCOL[k],.12,K.m(x,.86-(x*x+z*z)*.5,z,hash(i,4)*6,hash(i,5)*6),13)
    }
    K.bx(1.08,.7,1.26,0,.38,0,RCOL[k]);
    pileG[k]=K.geo()
  }
}
function dress(b){
  b.look=b.p||1;
  const k=kind(b),q=b.g.userData;
  shapes(k);
  for(const m of[q.ore,q.pile])if(m)b.g.remove(m);
  q.ore=new T.Mesh(oreG[k],mRock);
  q.ore.position.y=-.1;
  q.ore.scale.setScalar(1.35);
  q.pile=new T.Mesh(pileG[k],mRock);
  q.pile.position.set(MINEKIT.BIN[0],MINEKIT.BIN[1]+.08,0);
  for(const m of[q.ore,q.pile]){m.receiveShadow=true;m.userData.b=b;b.g.add(m)}
  dirtyShadow=true
}

/* ---- sea drones carry the ore home: two for each mine, eight at most. For show, what a mine digs is already in your stores ---- */
const crews=[];
// over the roof of the nearest room, or over the pod
function dropAt(m,v){
  let o=null,d=1e9;
  for(const r of base.m){
    const x=r.i*CE,z=r.k*CE,q=Math.hypot(x-m.x,z-m.z);
    if(q<d){d=q;o=v.set(x,r.y0+(r.l+1)*LV+.9,z)}
  }
  if(o)return o;
  const b=podB();
  return b?v.set(b.x,b.t=='boat'?H(b.x,b.z)+9:b.y+TYPES.pod.h+.8,b.z):null
}
// how high to fly here: over the ground and the rooms ahead
function clearY(x,z,ux,uz){
  let y=-99;
  for(const s of[0,4,9])y=Math.max(y,H(x+ux*s,z+uz*s)+4.5);
  for(const f of feetL)if(Math.hypot(f.x-x,f.z-z)<f.r+7)y=Math.max(y,f.y+f.h+2);
  return y
}
function fly(dt,t){
  const M=list().slice(0,4),n=M.length*2;
  while(crews.length<n){
    const load=new T.Mesh(undefined,mRock);
    load.scale.setScalar(.62);
    load.visible=false;
    scene.add(load);
    crews.push({p:new T.Vector3(0,-90,0),v:new T.Vector3,to:new T.Vector3,y:0,load,k:'',full:false,wait:0,m:null})
  }
  bots.count=n;
  crews.forEach((c,i)=>{
    const m=M[i>>1];
    if(!m){c.load.visible=false;c.m=null;return}
    // over the bin of the mine, where the ore comes out
    const co=Math.cos(m.r),si=Math.sin(m.r),[bx,by]=MINEKIT.BIN,bz=i%2?.9:-.9,at=va.set(m.x+bx*co+bz*si,m.y+by+1.9,m.z-bx*si+bz*co);
    if(c.m!=m){
      c.m=m;
      c.full=i%2>0;
      c.wait=i%2?0:3;
      c.p.copy(at);
      if(i%2&&dropAt(m,c.to))c.p.lerp(c.to,.5);
      c.p.y=Math.max(c.p.y,H(c.p.x,c.p.z)+5)
    }
    if(!c.full)c.to.copy(at);
    else if(!dropAt(m,c.to))c.full=false;
    const dx=c.to.x-c.p.x,dz=c.to.z-c.p.z,h=Math.hypot(dx,dz)||.01,ux=dx/h,uz=dz/h;
    // up, across, and down only when it is nearly there
    const near=1-ss(1.2,6,h),y=mix(Math.max(clearY(c.p.x,c.p.z,ux,uz),c.to.y),c.to.y+(c.wait>0?0:.4),near),v=Math.min(5.5,h*.9),k=Math.min(1,dt*1.8);
    c.v.x=mix(c.v.x,ux*v,k);
    c.v.z=mix(c.v.z,uz*v,k);
    c.v.y=mix(c.v.y,clamp((y-c.p.y)*1.3,-2.5,3),k);
    c.p.addScaledVector(c.v,dt);
    // round the buildings on the way, but not where it picks up and drops
    if(h>7)keepOff(c.p);
    if(h<.7&&Math.abs(c.p.y-c.to.y)<.9){
      if((c.wait-=dt)<=0){
        c.full=!c.full;
        c.wait=3;
        if(cam.position.distanceTo(c.p)<40)bubble(c.p.x,c.p.y-.6,c.p.z,5,.3)
      }
    }
    const s=Math.hypot(c.v.x,c.v.z);
    if(s>.5)c.y+=wrapA(Math.atan2(c.v.x,c.v.z)-c.y)*Math.min(1,dt*2.5);
    O.position.copy(c.p);
    O.position.y+=Math.sin(t*2+i)*.1;
    O.rotation.set(Math.min(.3,s*.05),c.y,0);
    O.scale.setScalar(1.35);
    O.updateMatrix();
    bots.setMatrixAt(i,O.matrix);
    c.load.visible=c.full&&cam.position.distanceTo(c.p)<110;
    if(!c.load.visible)return;
    if(c.k!=kind(m)){c.k=kind(m);shapes(c.k);c.load.geometry=pileG[c.k]}
    c.load.position.set(c.p.x,O.position.y-1.05,c.p.z);
    c.load.rotation.y=c.y
  });
  bots.instanceMatrix.needsUpdate=true
}
// no mines to work for outside survival
function ground(){for(const c of crews){c.load.visible=false;c.m=null}}
function step(dt){
  for(const b of city.b){
    if(b.t!='mine')continue;
    if(!b.p)placed(b);
    if(b.look!=b.p)dress(b);
    const v=G.story?rate(b):0;
    b.busy=Math.max(0,(b.busy||0)-dt);
    if(v)dig(b,dt);
    // the drill turns as fast as it digs, and rises and falls a little
    b.spin=mix(b.spin||0,v*TUNE.each*.55,Math.min(1,dt*2));
    b.turn=((b.turn||0)+b.spin*dt)%(PI*2);
    const d=b.g.userData.an[0][0],p=b.g.userData.pile;
    d.rotation.y=b.turn;
    d.position.y=Math.sin(b.turn*.5)*.05*Math.min(1,b.spin);
    // the heap in the bin settles after each piece
    p.scale.y=.62+.2*(b.part||0);
    if(v&&R()<dt*2*b.spin&&cam.position.distanceTo(b.g.position)<60){
      // from under the ring, on the two sides where nothing stands above it, so they rise beside the rig and not through it
      const a=b.g.rotation.y+(R()<.5?-Math.PI/2:Math.PI)+(R()-.5)*.5,r=1.75+R()*.25;
      bubble(b.x+Math.sin(a)*r,b.y+.25,b.z+Math.cos(a)*r,2,.1)
    }
  }
}
// time that passes while you sleep
function skip(s){for(const b of list())dig(b,s)}

/* ---- what the player reads ---- */
const perMin=b=>Math.round(rate(b)*60*10)/10;
const text=b=>`Digs ${perMin(b)} ${kind(b)} a minute into your stores.`+(b.busy>0?' Someone is working here, so it goes twice as fast.':'')+(POWER.on(b)?'':' With power it digs three times faster.');
// older saves had a bin to empty: what was in it goes to the stores
function load(s,B){for(const[i,n]of s||[])if(B[i]&&B[i].t=='mine'&&n>0)G.res[kind(B[i])]+=Math.floor(n)}
return{TUNE,list,kind,rate,bad,marks,snapTo,placed,fly,ground,crews,step,skip,text,load}
})();
