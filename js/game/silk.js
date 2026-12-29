/* ---------- Kelp silk ----------
   In the Tall Kelp, further than OUT from home, one giant golden kelp in every WIDE by WIDE squares has a shining thread wound round it,
   from the ground almost up to the light. Nothing to press: swim along it and it winds up by itself, a length at a time, each a note higher.
   It has grown again after BACK seconds. All threads are one instanced mesh (js/haul.js, strand), so the forest is hardly any heavier.
   SILK.first() the nearest one, SILK.L the ones there are now. Nothing of it is saved. */
const SILK=(()=>{
const OUT=330,WIDE=4,BACK=600,SEE=110,REACH=2.1,{COIL}=HAULKIT,MAX=4*COIL.n;
const{CELL,hs}=WILDS.kit,TAU=PI*2,L=[],far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const memo=new Map;
// the giant kelp of block a,b, or null
function spotOf(a,b){
  const key=a*1000+b;
  let v=memo.get(key);
  if(v!==undefined)return v;
  v=null;
  for(let t=0;t<14&&!v;t++){
    const i=a*WIDE+Math.floor(hs(a+300,b+t,22001)*WIDE),j=b*WIDE+Math.floor(hs(a+300,b+t,22002)*WIDE);
    const x=(i+.25+.5*hs(i,j,22003))*CELL,z=(j+.25+.5*hs(i,j,22004))*CELL,d=Math.hypot(x,z);
    if(d<OUT||d>WILDS.EDGE-60||WILDS.regionAt(x,z)?.id!='kelp'||!EMBERLIFE.clear(x,z,6)||OASES.spotOf(a,b)?.i==i&&OASES.spotOf(a,b)?.j==j)continue;
    // the ground may not rise into the thread, and its top stays under the waves
    const y=H(x,z);
    if(EMBERLIFE.rough(x,z,COIL.r)>4||y>14)continue;
    v={x,z,y,i,j,r:9,turn:hs(i,j,22005)*TAU}
  }
  memo.set(key,v);
  return v
}
let nearest;
const first=()=>nearest===undefined?nearest=OASES.nearest(WIDE,spotOf,()=>1,1)[0]||null:nearest;
const place=(o,i)=>{
  const a=o.turn+(i+1)*COIL.turn;
  return[o.x+Math.sin(a)*COIL.r,o.y+3.4+i*COIL.up,o.z+Math.cos(a)*COIL.r,a]
};
const dress=WILDS.dress;
WILDS.dress=c=>{
  dress(c);
  const v=spotOf(Math.floor(c.i/WIDE),Math.floor(c.j/WIDE));
  if(!v||v.i!=c.i||v.j!=c.j)return;
  // the giant itself: twice as tall as the others, and golden
  const e={x:v.x,y:v.y-.2,z:v.z,s:1.5,r:v.turn,b:2,c:'#ffd75e'};
  let sd=0;
  OASES.plant(c,{[coarse?'gkelp':'gkelpfine']:[e]},()=>hs(c.i,c.j,22100+sd++));
  let o=L.find(q=>q.v==v);
  if(!o){
    // in c.ore, wilds.js keeps the square while something is still growing back (hp)
    o={k:'silk',hp:3,on:false,v,x:v.x,y:v.y,z:v.z,turn:v.turn,left:Array(COIL.n).fill(1),back:0};
    L.push(o);
    c.ore.push(o)
  }
  o.e=e
};
const make=(hi,n)=>{
  const k=new Kit;
  HAULKIT.strand(k,hi);
  const im=new T.InstancedMesh(k.geo(),mRock,n);
  im.count=0;
  im.visible=im.frustumCulled=false;
  scene.add(im);
  return im
};
// a soft shine on each tuft, so you see the thread from afar
const shine=new T.Points(haloGeo(Array.from({length:MAX},()=>[0,-900,0,'#ffc040',2.2])),mHalo);
shine.frustumCulled=false;
shine.visible=false;
scene.add(shine);
const plain=make(false,MAX),fine=coarse?null:make(true,COIL.n),O=new T.Object3D;
let wait=0,run=0,last=0;
function draw(){
  let a=0,b=0,n=0;
  const at=shine.geometry.attributes.position;
  for(const o of L){
    const d=far(o,cam.position);
    if(d>SEE||o.e.off)continue;
    const M=fine&&d<24*closer()&&!b?fine:plain;
    for(let i=0;i<COIL.n;i++){
      if(!o.left[i]||M==plain&&a>=MAX)continue;
      const[x,y,z,t]=place(o,i);
      if(n<MAX)at.setXYZ(n++,x,y,z);
      O.position.set(o.x,y,o.z);
      O.rotation.set(0,t,0);
      O.updateMatrix();
      M.setMatrixAt(M==fine?b++:a++,O.matrix)
    }
  }
  for(let i=n;i<MAX;i++)at.setY(i,-900);
  at.needsUpdate=true;
  shine.visible=n>0;
  for(const[M,n]of[[plain,a],[fine,b]])if(M){
    M.count=n;
    M.visible=n>0;
    M.instanceMatrix.needsUpdate=true
  }
}
function step(dt){
  last+=dt;
  for(const o of L)if(o.back>0&&(o.back-=dt)<=0){o.left.fill(1);o.hp=3;wait=0}
  if((wait-=dt)<=0){wait=.4;draw()}
  if(!G.story||!D.on||D.in||D.dry||D.sub||ride)return;
  const p=D.p;
  for(const o of L){
    if(o.e.off||Math.abs(o.x-p.x)>9||Math.abs(o.z-p.z)>9)continue;
    for(let i=0;i<COIL.n;i++){
      if(!o.left[i])continue;
      const[x,y,z]=place(o,i);
      if(Math.hypot(x-p.x,y-p.y,z-p.z)>REACH)continue;
      if(!CARRY.take('silk',1))return CARRY.tell();
      o.left[i]=0;
      o.back=BACK;
      o.hp=0;
      run=last<12?run+1:0;
      last=0;
      got(`+1 kelp silk, ${o.left.reduce((a,b)=>a+b)} left here`);
      // up a gentle scale, one step for each length in a row
      const f=294*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,26][Math.min(run,11)]/12);
      SOUND.tone(f,.05,.02,1.6);
      SOUND.tone(f*1.5,.02,.04,1.8);
      bubble(x,y,z,3,.2);
      draw();
      if(!o.left.some(Boolean))save();
      return
    }
  }
}
const tidy=gone=>{for(let i=L.length;i--;)if(gone.has(L[i]))L.splice(i,1)};
const close=r=>L.some(o=>!o.e.off&&o.left.some(Boolean)&&far(o,D.p)<r);
const clear=()=>{for(const o of L){o.back=0;o.hp=3;o.left.fill(1)}wait=0};
return{L,first,spotOf,close,step,tidy,clear,place,OUT,BACK}
})();
WILDS.gone=gone=>{
  CLAMS.tidy(gone);
  SILK.tidy(gone)
};
