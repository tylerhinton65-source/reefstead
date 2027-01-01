/* ---------- The fish trap ----------
   Tyler, Dec 30 2026: "Fishing has to be a thing... i dont want spearfishing though and i dont want to pluck fish out of the water. Maybe our
   fish trap gets introduced early?" So: a wicker trap on the sea floor. Put a length of kelp in, leave it, come back. A fish swims in every
   EACH seconds until there are MOST of them. Only in games with the new survival rules (G.craft).
   - Every region has three kinds of its own (KINDS): one you nearly always get, one now and then, and a rare big one that makes two meals.
     The trap remembers the kinds you have caught.
     Now and then a crab walks in instead, the same kind everywhere (Tyler, Jan 1 2027: "Can the fish trap also catch crab for some variety?"). In the backpack they are all fresh fish, to grill in a kitchen (food.js).
   - Nothing is lost: a full trap waits for you, and the bait lasts until the last fish.
   - All a trap knows is one number, q.age, which base.js saves for every item: bait used * 10000 + fish taken out * 1000 + seconds.
     Which fish comes is worked out from that and the place, so it is the same after loading.
   TRAPS.step(t) draws the fish, grow(s) lets time pass; base.js calls it, while you sleep, too. The kinds caught are saved as `ft`. */
const TRAPS=(()=>{
const EACH=80,MOST=3,BAIT=1,SEEN=40,DRAWN=6;
const TIME=EACH*MOST,TURN=10000,OUT=1000;
// n: its name, c and w: its color and stripes, tall: its shape, s: how big it looks
const F=(id,n,c,w,tall,s)=>({id,n,c,w,tall,s});
const KINDS={
  home:[F('snap','Red snapper','#e2604a','#ffc9b4',1.35,.3),F('bream','Silver bream','#c3d0d6','#8fa3ad',1.6,.29),F('yellow','Yellowtail','#b9cdd6','#ffd23f',1.05,.42)],
  sands:[F('mullet','Red mullet','#e58a6a','#ffe0a0',1,.29),F('dab','Sand bass','#d1b184','#a98452',1.2,.3),F('bass','Sea bass','#9fb0b6','#5e7078',1.1,.43)],
  kelp:[F('kbass','Kelp bass','#8d8f47','#d3cf8a',1.3,.31),F('mack','Kelp mackerel','#5f9bb0','#24485a',.95,.3),F('rock','Rockfish','#d2582c','#5b2416',1.45,.42)],
  meadow:[F('pin','Pinfish','#bfd07f','#ffe27a',1.6,.27),F('gold','Golden bream','#e6bf55','#fff0b0',1.6,.3),F('gray','Gray mullet','#a5b6ba','#74878e',1,.43)],
  ember:[F('squir','Squirrelfish','#e8492f','#ffffff',1.3,.28),F('coal','Coal bass','#4a4650','#e8703a',1.25,.32),F('esnap','Ember snapper','#b8281f','#ff9a5c',1.4,.43)],
  deep:[F('hake','Blue hake','#5b7fb4','#a9c6ea',.95,.31),F('lbream','Lantern bream','#42608f','#8ff0e0',1.6,.3),F('cod','Black cod','#39434c','#78909a',1.1,.45)],
  mesa:[F('grunt','Bluestripe grunt','#ecc94c','#5b93e0',1.35,.28),F('fus','Fusilier','#3f86e6','#ffd84a',1,.29),F('trout','Coral trout','#e4664a','#7fd0ff',1.15,.43)]
};
const CRAB=F('crab','Rock crab','#a8321b','#f0d3a4',0,1),CRABBY=.22; // one catch in about five
const ALL=[...Object.values(KINDS).flat(),CRAB],S=Math.sin,C=Math.cos,TAU=PI*2;
let caught=new Set;

/* ---- the trap ---- long, round on top, woven from willow over iron hoops, with a funnel at each end, and a float on a line */
const LONG=.78,WIDE=.52,HIGH=.86;
const WICK=['#b98a4e','#a87a42','#caa066','#94683a'],{STL,DRK,COR,HUL}=MODELS.C;
const arch=a=>[C(a)*WIDE,.12+S(a)*(HIGH-.12)]; // from one side over the top to the other: a from 0 to PI
function mk(k){
  // two runners that stand on the sand, and a floor of slats
  for(const s of[-1,1])k.rb(.1,.1,LONG*2+.16,.03,s*(WIDE-.06),.05,0,'#7d5a35',0,0,16);
  for(let i=0;i<9;i++)k.rb(WIDE*2,.035,.07,.012,0,.115,mix(-LONG,LONG,i/8),WICK[i%4],0,0,16);
  // hoops
  for(const z of[-LONG,-LONG/3,LONG/3,LONG])for(let i=0;i<12;i++){
    const p=arch(i/12*PI),q=arch((i+1)/12*PI);
    k.st([p[0],p[1],z],[q[0],q[1],z],.022,STL,8)
  }
  // willow rods along it, and thinner ones woven over and under
  for(let i=0;i<=16;i++){
    const[x,y]=arch(i/16*PI);
    k.st([x,y,-LONG-.02],[x,y,LONG+.02],.0125,WICK[(i*7)%4],5)
  }
  const weave=odd=>{for(let j=odd;j<13;j+=2){
    const z=mix(-LONG+.06,LONG-.06,j/12);
    for(let i=0;i<16;i++){
      const p=arch(i/16*PI),q=arch((i+1)/16*PI),o=(i+j)%2?1.018:.982,u=(i+j)%2?.982:1.018;
      k.st([p[0]*o,p[1]*o,z],[q[0]*u,q[1]*u,z],.008,WICK[(j*3)%4],4)
    }
  }};
  weave(0);
  // the funnels: wide outside, narrow inside. In is easy, out is not
  for(const s of[-1,1])for(let i=0;i<20;i++){
    const a=i/20*TAU,x=C(a),y=S(a),X=x*WIDE*.98,Y=.47+y*(y>0?HIGH-.49:.35);
    k.st([X,Y,s*LONG],[x*.15,.46+y*.15,s*LONG*.42],.0085,WICK[(i*5)%4],4);
    if(i%2==0){
      const b=(i+2)/20*TAU;
      for(const t of[.33,.66,1]){
        const at=(c,d)=>[mix(c*WIDE*.98,c*.15,t),mix(.47+d*(d>0?HIGH-.49:.35),.46+d*.15,t),s*mix(LONG,LONG*.42,t)];
        k.st(at(x,y),at(C(b),S(b)),.0075,WICK[i%4],4)
      }
    }
  }
  // the lid on top, with a rope handle
  k.rb(.36,.03,.42,.012,0,HIGH+.015,0,'#8a6238',0,0,16);
  for(const z of[-.12,.12])k.rb(.4,.028,.05,.01,0,HIGH+.035,z,STL);
  k.pipe([[0,HIGH+.03,-.13],[0,HIGH+.13,-.07],[0,HIGH+.13,.07],[0,HIGH+.03,.13]],.016,'#e4d3a4');
  // the line up to the float, and the float with its little flag
  k.pipe([[0,HIGH+.05,.2],[.05,1.5,.3],[-.02,2.2,.22],[0,2.72,.24]],.011,'#e4d3a4');
  k.sp(.17,0,2.86,.24,COR,21,1,.92,1,24);
  k.to(.172,.022,0,2.86,.24,'#f4f1ea',0,0);
  k.cy(.012,.012,.42,0,3.2,.24,HUL,0,8);
  k.fine(()=>{
    weave(1);
    k.add(new T.BoxGeometry(.004,.13,.2),'#ffcf4a',0,k.m(0,3.33,.34),17);
    // a lead weight on each corner
    for(const x of[-1,1])for(const z of[-1,1])k.sp(.05,x*(WIDE+.02),.1,z*(LONG-.05),DRK,0,1,.8,1.3,10)
  })
}
ITEMS.trap={n:'Fish trap',w:1.3,d:1.9,h:1.1,out:1,round:1,legs:.9,free:1,craft:1,zoom:.8,mk};
COST.trap=[4,0,1];
TABS.farm.splice(TABS.farm.indexOf('fishfarm'),0,'trap');

/* ---- what is in it ---- */
const isTrap=q=>q.t=='trap';
function read(q){
  const a=q.age||0,used=Math.floor(a/TURN),taken=Math.floor(a%TURN/OUT),s=a%OUT;
  return{used,taken,s,here:Math.min(MOST,Math.floor(s/EACH))-taken,baited:s>0}
}
const write=(q,used,taken,s)=>{q.age=used*TURN+taken*OUT+s};
const place=q=>WILDS.regionAt(q.x,q.z)?.id||'home';
// the i-th fish of this bait
function kind(q,i){
  const L=KINDS[place(q)]||KINDS.home,r=hash(q.x*.731+i*3.17,q.z*.419+read(q).used*1.93);
  if(hash(q.x*.377+i*5.31+2,q.z*.853+read(q).used*2.71)<CRABBY)return CRAB;
  return L[r<.52?0:r<.84?1:2]
}
const big=(q,k)=>(KINDS[place(q)]||KINDS.home)[2]==k;
// how it is, in a word, for others (the guide)
const state=q=>{const r=read(q);return r.here>0?'fish':r.baited?'waiting':'empty'};
function grow(s){
  for(const q of base.it)if(isTrap(q)){
    const r=read(q);
    if(!r.baited||r.s>=TIME)continue;
    const was=r.here;
    write(q,r.used,r.taken,Math.min(TIME,r.s+s));
    if(read(q).here<=was)continue;
    if(!was&&!r.taken)VOICE.say('trapfull');
    if(D.on&&!D.dry&&q.g&&cam.position.distanceTo(q.g.position)<14){
      bubble(q.x,q.y+.6,q.z,5,.3);
      SOUND.play('trap')
    }
  }
}
function bait(q){
  if(GEAR.S.kelp<BAIT)return void say('A trap needs bait. Pick some kelp first, the tall plants');
  GEAR.S.kelp-=BAIT;
  const r=read(q);
  write(q,r.used+1,0,1); // whole seconds are saved, and 0 means no bait
  say('Bait is in. Leave it for a few minutes and come back');
  SOUND.pick();
  bubble(q.x,q.y+.7,q.z,6,.3);
  GUIDE.note('baited');
  resHud();
  save()
}
function take(q){
  const r=read(q);
  if(r.here<1)return;
  let n=0,crab=0,fresh=null;
  const L=[];
  for(let i=0;i<r.here;i++){
    const k=kind(q,r.taken+i);
    if(k==CRAB)crab++;
    else n+=big(q,k)?2:1;
    L.push(k);
    if(!caught.has(k.id)){
      caught.add(k.id);
      fresh=k
    }
  }
  const left=r.taken+r.here<MOST;
  if(n)FOOD.give('fish',n,true);
  if(crab)FOOD.give('crab',crab,true);
  // the last one is out: the trap is empty, and needs new bait
  if(left)write(q,r.used,r.taken+r.here,r.s);
  else write(q,r.used,0,0);
  const names=[...new Set(L)].map(k=>(L.filter(o=>o==k).length>1?L.filter(o=>o==k).length+' ':'')+k.n.toLowerCase()).join(', ');
  say(`Caught: ${names}`+(fresh?`. New kind: ${caught.size} of ${ALL.length}`:'')+(left?'':'. It needs new bait'));
  SOUND.pick();
  bubble(q.x,q.y+.8,q.z,10,.35);
  GUIDE.note('caught',n+crab);
  resHud();
  save()
}
// it is taken apart: the fish inside go with you, and so does bait no fish has eaten yet
function empty(q){
  const r=read(q);
  if(r.here>0)take(q);
  else if(r.baited&&!r.taken)GEAR.S.kelp+=BAIT;
  write(q,r.used,0,0)
}
// what waits in it, in words: '2 fish and a crab'
function inside(q,r){
  let c=0;
  for(let i=0;i<r.here;i++)if(kind(q,r.taken+i)==CRAB)c++;
  const f=r.here-c;
  return[f>1?f+' fish':f?'a fish':'',c>1?c+' crabs':c?'a crab':''].filter(Boolean).join(' and ')
}
ITEMS.trap.verb=q=>{
  const r=read(q);
  return r.here>0?`Take ${inside(q,r)}`:r.baited?'Check the trap':GEAR.S.kelp<BAIT?'Bait the trap: pick some kelp first':'Bait the trap with kelp'
};
ITEMS.trap.use=q=>{
  const r=read(q);
  if(r.here>0)take(q);
  else if(r.baited)itemCard(q);
  else bait(q)
};
ITEMS.trap.text=q=>{
  const r=read(q),where=place(q)=='home'?'the home reef':(WILDS.regionAt(q.x,q.z)?.n||'this place');
  return(r.here>0?`${inside(q,r).replace(/^./,c=>c.toUpperCase())} inside.`:r.baited?`The bait is in. The next fish comes in about ${Math.max(1,Math.ceil((EACH-r.s%EACH)/60))} minute${EACH-r.s%EACH>60?'s':''}.`:'Empty. One kelp is enough bait for three fish.')+
    ` Other places have other fish: put a trap in each region. Kinds you have caught: ${caught.size} of ${ALL.length}.`
};

/* ---- the fish inside ---- one mesh for each kind, made when the first one of them is caught */
const pool=new Map,o=new T.Matrix4,e=new T.Euler(0,0,0,'YXZ'),r4=new T.Quaternion,p=new T.Vector3,size=new T.Vector3;
function meshOf(k){
  let m=pool.get(k.id);
  if(m)return m;
  if(k==CRAB)return crabs1();
  const kit=new Kit;
  fishShape(kit,k.c,1,{tall:k.tall,stripe:k.w,hi:!coarse});
  const im=new T.InstancedMesh(kit.geo(),mFish,DRAWN*MOST);
  im.frustumCulled=false;
  im.count=0;
  scene.add(im);
  m={im,beat:strokes(im,DRAWN*MOST),n:0};
  pool.set(k.id,m);
  return m
}
// crabs wear the effect of the ones outside (reef.js), and walk about on the floor of the trap
function crabs1(){
  const im=new T.InstancedMesh(CREATURES.crab(!coarse),mCrab,DRAWN*MOST),beat=new T.InstancedBufferAttribute(new Float32Array(DRAWN*MOST*3),3);
  im.geometry.setAttribute('cw',beat);
  im.frustumCulled=false;
  im.count=0;
  scene.add(im);
  const m={im,beat,n:0};
  pool.set(CRAB.id,m);
  return m
}
function crawl(q,m,i,t){
  const a=i*TAU/MOST+q.x+.5*S(t*.23+i),x=S(a)*.16,z=C(a)*.3,c=C(q.r),d=S(q.r),go=C(t*.23+i);
  p.set(q.x+x*c+z*d,q.y+.13,q.z-x*d+z*c);
  e.set(0,a+PI/2+q.r,0);
  m.im.setMatrixAt(m.n,o.compose(p,r4.setFromEuler(e),size.setScalar(1)));
  m.beat.setXYZ(m.n++,(S(t*.23+i)*16)%TAU,Math.abs(go)*.5,.25)
}
function step(t){
  for(const m of pool.values())m.n=0;
  let n=0;
  if(D.on&&!D.dry&&!D.in)for(const q of base.it){
    if(!isTrap(q)||!q.g||n>=DRAWN||cam.position.distanceTo(q.g.position)>SEEN)continue;
    const r=read(q);
    if(r.here<1)continue;
    n++;
    for(let i=0;i<r.here;i++){
      const k=kind(q,r.taken+i),m=meshOf(k);
      if(k==CRAB){crawl(q,m,i,t);continue}
      const a=t*(.35+.08*i)+i*TAU/3+q.x,s=k.s*.72;
      // round and round in the middle, between the two funnels
      const x=S(a)*.2,z=C(a)*.24,c=C(q.r),d=S(q.r);
      p.set(q.x+x*c+z*d,q.y+.36+i*.13+.03*S(t*.8+i*2),q.z-x*d+z*c);
      e.set(0,a+PI/2+q.r,0);
      m.im.setMatrixAt(m.n,o.compose(p,r4.setFromEuler(e),size.setScalar(s)));
      m.beat.setXYZ(m.n++,(t*5+i*1.9)%(4*PI),.4,.5)
    }
  }
  for(const m of pool.values()){
    m.im.count=m.n;
    m.im.visible=m.n>0;
    if(m.n)m.im.instanceMatrix.needsUpdate=m.beat.needsUpdate=true
  }
}
const dump=()=>caught.size?{ft:[...caught]}:{};
const load=s=>{caught=new Set((s.ft||[]).filter(id=>ALL.some(k=>k.id==id)))};
return{step,grow,bait,take,empty,state,read,kind,dump,load,isTrap,KINDS,ALL,EACH,MOST,TIME,get caught(){return caught}}})();
