/* ---------- Mines: a rig on a lump of ore that digs by itself ----------
   Survival only. It goes on one of the big deposits (js/deposits.js), which never run out. Drones bring what it digs to your stores,
   if there is a warehouse with one to spare (drones.js). Without, it waits beside the mine (b.bin, TUNE.hold at most) until you take it. Power makes it three times faster, a worker doubles that,
   and each mine can be upgraded twice.
   b.p is what it digs (1 iron, 2 sand, 3 copper, 4 fire glass, which waits at the mine: js/game/fireglass.js), saved with the building. b.part is how far along the next piece is.
   b.lv is how often it was upgraded, 0 to 2 (`mu` in the save, only for mines that were). */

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
  each:30,    // seconds for one piece. Without power it stands still (Tyler, Jan 2 2027: "lets make it not dig at all")
  work:2,     // and with someone working there
  lv:[1,2,3], // and how much faster after no, one and two upgrades
  up:[[30,23,12],[90,68,40]], // what each upgrade costs, in iron, sand and copper
  hold:30,    // how much ore waits at a mine without a drone before it rests
  high:[0,9.3,10.4] // how tall it is then, for whoever swims or flies over
};
const list=()=>city.b.filter(b=>b.t=='mine');
const KINDS=[...RK,'glass'],kind=b=>KINDS[clamp((b.p||1)-1,0,3)],named=b=>RN[kind(b)].toLowerCase();
const fed=b=>POWER.on(b)||CARGO.serves(b); // a cargo drone charges the mine it serves
const rate=b=>(fed(b)?1:0)*(b.busy>0?TUNE.work:1)*TUNE.lv[b.lv||0]*(b.p==4?GLASS.SLOW:1)/TUNE.each;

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
// the deposits near you, or those at home when there are none
const around=p=>{
  const L=DEPOSITS.L.filter(d=>Math.hypot(d.x-p.x,d.z-p.z)<220);
  return L.length?L:DEPOSITS.L.filter(d=>Math.hypot(d.x,d.z)<150)
};
// marks on the compass while you hold a mine, or while you have none and should build one
const marks=p=>hold&&hold.t=='mine'||G.story&&COLONY.here&&!city.b.some(b=>b.t=='mine')?
  around(p).filter(d=>Math.hypot(d.x-p.x,d.z-p.z)>d.r).map(d=>[d.x,d.z,d.c,toFeet(Math.hypot(d.x-p.x,d.z-p.z)),0]):[];
// look at a deposit and use it: a mine goes there
NEAR.L.push(()=>{
  if(D.dry)return null;
  const d=DEPOSITS.at(D.p.x,D.p.z,6);
  if(!d||!spots.some(s=>s.d==d&&openSpot(s)))return null;
  const v=NEAR.score(d.x,H(d.x,d.z)+1,d.z,15);
  return v>0?{v:v*.5,n:TECH.no('mine')?`${d.n}: locked, requires a mine`:`${d.n}: build a mine`,f:()=>stopped('mine')||begin('mine')}:null
});
function placed(b){
  if(b.t!='mine')return;
  const s=spot(b.x,b.z); // mines from before there were deposits keep digging what they did
  b.p=s?KINDS.indexOf(s.d.k)+1:b.p||1;
  b.look=0
}

// does a drone take what it digs? Fire glass has its own way home
const served=b=>G.dev||DRONES.serves(b),full=b=>b.p==4?GLASS.full(b):served(b)?STORES.full(kind(b)):(b.bin||0)>=TUNE.hold;
// what waits at this mine goes into your stores, as far as there is room. all: the mine is taken away, so all of it
function empty(b,all){
  const n=all?b.bin||0:Math.min(b.bin||0,STORES.room(kind(b)));
  b.bin=(b.bin||0)-n;
  if(n){G.res[kind(b)]+=n;resHud()}
  return n
}
function take(b){
  const n=empty(b);
  if(!n)return b.bin?STORES.tell(kind(b)):undefined;
  got(`+${n} ${named(b)}`);
  SOUND.pick();
  save();
  if(sel==b)selCard()
}
// digging for this many seconds
function dig(b,s){
  const v=(b.part||0)+rate(b)*s,n=Math.floor(v);
  b.part=v-n;
  if(!n)return;
  if(b.p==4)return GLASS.dug(b,n);
  if(!served(b)){b.bin=Math.min(TUNE.hold,(b.bin||0)+n);return}
  G.res[kind(b)]+=Math.min(n,STORES.room(kind(b)));
  resHud()
}

/* ---- every frame ---- */
const oreG={},pileG={},bundleG={},moreB=[];
// what an upgrade adds, made the first time somebody buys it
function addOn(n){
  if(!moreB[n]){
    const k=new Kit;
    MINEKIT.more[n](k);
    moreB[n]=bakeKit(k);
    BK['mine'+(n+1)]={...BK.mine,more:moreB.slice(0,n+1).map(B=>B.a)} // solid too: solidMap in player.js
  }
  return build(moreB[n])
}
function shapes(k){
  if(!oreG[k]){
    let K=new Kit;
    ORE[k](K,!coarse);
    oreG[k]=K.geo();
    // a heap of loose pieces for the bin
    K=new Kit;
    DEPOTKIT.heap(K,RCOL[k],k=='glass'?.5:.12,k=='sand');
    pileG[k]=K.geo()
  }
}
const face=b=>(b.p||1)+(b.lv||0)*10; // what its looks depend on
function dress(b){
  b.look=face(b);
  const k=kind(b),q=b.g.userData;
  shapes(k);
  for(const m of[q.ore,q.pile,q.pile2,...q.more||[]])if(m)b.g.remove(m);
  q.ore=new T.Mesh(oreG[k],mRock);
  q.ore.position.y=-.1;
  q.ore.scale.setScalar(1.35);
  q.pile=new T.Mesh(pileG[k],mRock);
  q.pile.position.set(MINEKIT.BIN[0],MINEKIT.BIN[1]+.08,0);
  q.pile2=null;
  if(b.lv){
    q.pile2=new T.Mesh(pileG[k],mRock);
    q.pile2.position.set(-MINEKIT.BIN[0],MINEKIT.BIN[1]+.08,0)
  }
  for(const m of[q.pile,q.pile2])if(m)m.scale.x=m.scale.z=.9; // clear of the glass
  for(const m of[q.ore,q.pile,q.pile2])if(m){m.receiveShadow=true;m.userData.b=b;b.g.add(m)}
  q.more=[];
  for(let n=0;n<(b.lv||0);n++)q.more.push(...addOn(n).children);
  // the second hoist has buckets of its own
  q.belts=[q.an[1][0]];
  if(b.lv){
    const m=build(BK.mine.d[1].B);
    m.rotation.y=PI;
    q.belts.push(m);
    q.more.push(m)
  }
  for(const m of q.more){m.userData.b=b;b.g.add(m)}
  b.shape=b.lv?'mine'+b.lv:'';
  b.high=TUNE.high[b.lv||0];
  const w=1+.16*(b.lv||0);
  q.an[0][0].scale.set(w,1,w);
  dirtyShadow=true
}

// a heap of loose ore, for the shelves of a warehouse
const pile=k=>{shapes(k);return pileG[k]};
// and stones in a net, for the drones to carry
const bundle=k=>{if(!bundleG[k]){const K=new Kit;DEPOTKIT.bundle(K,RCOL[k]);bundleG[k]=K.geo()}return bundleG[k]};
function step(dt){
  hint(dt);
  for(const b of city.b){
    if(b.t!='mine')continue;
    if(!b.p)placed(b);
    if(b.look!=face(b))dress(b);
    if(b.bin&&b.p!=4&&served(b))empty(b); // a warehouse was built: the drones fetch it all
    const v=G.story&&!full(b)?rate(b):0;
    b.busy=Math.max(0,(b.busy||0)-dt);
    if(v)dig(b,dt);
    // the drill turns as fast as it digs, and rises and falls a little
    b.spin=mix(b.spin||0,v*TUNE.each*1.65/(1+(b.lv||0)*.5),Math.min(1,dt*2));
    b.turn=((b.turn||0)+b.spin*dt)%(PI*2);
    const d=b.g.userData.an[0][0],p=b.g.userData.pile;
    d.rotation.y=b.turn;
    d.position.y=Math.sin(b.turn*.5)*.05*Math.min(1,b.spin);
    // and the buckets climb with it, from one place to the next
    const way=b.turn/(PI*2)*3%1*MINEKIT.GAP;
    b.g.userData.belts.forEach((m,i)=>m.position.set((i?-1:1)*(1.4+way*MINEKIT.BELT[0]),1.35+way*MINEKIT.BELT[1],0));
    // the heap in the bin settles after each piece
    p.scale.y=b.p==4?.25+.6*(b.bin||0)/GLASS.CAP:served(b)?.85+.2*(b.part||0):.4+.65*(b.bin||0)/TUNE.hold;
    if(b.g.userData.pile2)b.g.userData.pile2.scale.y=1.05-.2*(b.part||0);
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
const waits=b=>{
  const n=b.bin||0,some=base.m.some(DEPOT.is);
  return`. ${n} of ${TUNE.hold} ${n==1?'piece waits':'pieces wait'} here${full(b)?', so it rests':''}. `+
    (some?'All drones are busy. Another warehouse brings more of them: a small one has 3, a big one 6.':'No drone comes for it: they need a warehouse to land on. Build a Small warehouse, or swim by and take it.')
};
// how to get power to one, in words for what you can build already
const cure=()=>TECH.no('pylon')?`Put ${POWER.word()} beside it, or build closer to it.`:'Place a power pylon between it and your base.';
const text=b=>!fed(b)?`Level ${(b.lv||0)+1} of 3. It has no power, so it isn't digging. ${cure()}${b.bin&&b.p!=4?` ${b.bin} of ${TUNE.hold} ${b.bin==1?'piece waits':'pieces wait'} here.`:''}${more(b)}`:
  `Level ${(b.lv||0)+1} of 3. Digs ${perMin(b)} ${named(b)} a minute${b.p==4?'.'+GLASS.text(b):served(b)?full(b)?`. Your stores are full of ${named(b)}, so it rests. Another warehouse makes room.`:'. Drones bring it to your warehouse.':waits(b)}`+(b.busy>0?' Someone is working here, so it goes twice as fast.':'')+more(b);
const more=b=>{
  const n=b.lv||0,c=TUNE.up[n];
  return c?` An upgrade ${fed(b)?`takes it from ${perMin(b)} to ${Math.round(perMin(b)*TUNE.lv[n+1]/TUNE.lv[n]*10)/10} a minute`:'makes it dig faster'}, for ${c.map((v,i)=>v+' '+RK[i]).concat(n==1&&HAUL.words('mine2')||[]).join(', ').replace(/, (?=[^,]*$)/,' and ')}.`:' It is as big as mines get.'
};

/* ---- upgrades ---- */
// everything paid for the upgrades of a mine at level lv: 1 gives it back, -1 takes it
function price(lv,s){
  if(!lv||!G.story||G.dev&&s<0)return;
  for(let n=0;n<lv;n++)RK.forEach((k,i)=>G.res[k]=Math.max(0,G.res[k]+TUNE.up[n][i]*s));
  if(lv>1)HAUL.pay('mine2',-s);
  resHud()
}
const lack=b=>G.dev?[]:RK.map((k,i)=>[TUNE.up[b.lv||0][i]-G.res[k],k]).concat(b.lv==1?HAUL.lack('mine2'):[]).filter(q=>q[0]>0);
function upgrade(b){
  const n=b.lv||0,c=TUNE.up[n];
  if(!c||!city.b.includes(b))return false;
  const no=lack(b);
  if(no.length){
    if(n==1)HAUL.want('mine2');
    say('The upgrade needs '+no.map(q=>`${q[0]} more ${q[1]}`).join(' and ')+STORES.small(c));
    return false
  }
  if(!G.dev)RK.forEach((k,i)=>G.res[k]-=c[i]);
  if(n==1&&!G.dev)HAUL.pay('mine2',1);
  b.lv=n+1;
  dress(b);
  SOUND.place();
  bubble(b.x,b.y+3,b.z,60,2.4);
  G.said.mineup=1;
  resHud();
  save();
  say(`Your ${named(b)} mine is level ${b.lv+1} now. ${fed(b)?`It digs ${perMin(b)} a minute`:'It needs power to dig'}`);
  if(sel==b)selCard();
  return true
}
const buttons=b=>[...(b.bin?[[`Take ${b.bin} ${named(b)}`,()=>b.p==4?GLASS.take(b):take(b),'go']]:[]),...(TUNE.up[b.lv||0]?[['Upgrade',()=>upgrade(b),'go']]:[])];
// look at a mine with no drone: take what lies there
NEAR.L.push(()=>{
  if(D.dry)return null;
  let q=null;
  for(const b of list()){
    const v=b.p!=4&&b.bin>0?NEAR.score(b.x,b.y+2,b.z,9)*1.02:0;
    if(v>0&&(!q||v>q.v))q={v,n:`Take ${b.bin} ${named(b)}`,f:()=>take(b)}
  }
  return q
});
// said once in a game, when ore starts to wait at a mine
function lonely(){
  if(!G.story||G.dev||!D.on||G.said.lonely||!list().some(b=>b.p!=4&&b.bin>1&&!served(b)))return;
  G.said.lonely=1;
  say(base.m.some(DEPOT.is)?'One of your mines has no drone. Another warehouse brings more of them':'Your ore is waiting at the mine. Drones bring it home once you build a warehouse for them to land on')
}
// look at a mine and use it: its card, with the upgrade
NEAR.L.push(()=>{
  if(D.dry)return null;
  let q=null;
  for(const b of list()){
    const v=NEAR.score(b.x,b.y+2,b.z,9);
    if(v>0&&(!q||v>q.v))q={v,n:TUNE.up[b.lv||0]?`Upgrade the ${named(b)} mine`:`Check the ${named(b)} mine`,f:()=>select(b)}
  }
  return q
});
// said once in a game, when the stores could easily pay for the first upgrade
let hintT=9;
function hint(dt){
  if((hintT-=dt)>0)return;
  hintT=9;
  lonely();
  if(!G.story||G.dev||!D.on||G.said.mineup||TUNE.up[0].some((v,i)=>G.res[RK[i]]<v*1.5))return;
  if(!list().some(b=>!b.lv&&POWER.on(b)))return;
  G.said.mineup=1;
  say('You have ore to spare. Swim up to a mine to upgrade it, and it digs twice as fast')
}
// older saves had a bin to empty: what was in it goes to the stores
function load(s,B){
  for(const[i,n]of s.mn||[])if(B[i]&&B[i].t=='mine'&&n>0)G.res[kind(B[i])]+=Math.floor(n);
  for(const[i,n]of s.mu||[])if(B[i]&&B[i].t=='mine')B[i].lv=clamp(n|0,0,TUNE.up.length)
}
const dump=()=>{
  const L=city.b.map((b,i)=>[i,b.lv||0]).filter(q=>q[1]);
  return L.length?{mu:L}:{}
};
return{TUNE,cure,list,kind,named,fed,rate,bad,marks,snapTo,placed,pile,bundle,served,full,take,empty,step,skip,text,load,dump,upgrade,price,buttons}
})();
