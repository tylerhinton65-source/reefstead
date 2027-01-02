/* ---------- Survival: three materials, a tank of air, and a pod to come home to ---------- */
const RK=['iron','sand','copper'],RN={iron:'Iron',sand:'Sand',copper:'Copper',glass:FIREGLASS.NAME},RCOL={iron:'#c2552f',sand:'#e3c67c',copper:'#2a9f83',glass:FIREGLASS.COL};
/* The game is a solo survival builder now. true hides the city: the sandbox town, and in survival every city
   building except the ones in KEEP. Nothing is deleted; set it to false and the whole city is back. */
const SOLO=true,KEEP=['station','dock','turbine','solar','solarbig','geo','mine'],solo=()=>SOLO&&G.story;
const COST={
  pods:[6,3,0],
  turbine:[8,0,4],
  kelp:[6,5,2],
  terrace:[10,8,2],
  station:[12,9,4],
  dock:[18,6,6],
  garden:[2,6,0],
  spire:[24,20,12],
  aqua:[12,24,6],
  market:[14,14,4],
  lab:[14,14,12],
  airplant:[18,10,10],
  tower:[30,40,12],
  yard:[30,6,16],
  vent:[34,10,30],
  dome:[20,50,8],
  solar:[6,9,3],
  solarbig:[24,36,9],
  geo:[52,18,16],
  mine:[12,6,2]
};
const AIR=300; // seconds of air in the first tank. New games start with a smaller one (gear.js)
const AIRBY=2;   // how close to the pod or a room you must be to breathe from it
const givesAir=b=>(b.t=='pod'||b.t=='airplant')&&POWER.on(b);
const LOWAIR=()=>Math.min(90,airMax()*.5); // from here on the dial is yellow: a minute and a half, or half of a small tank
const clock=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+(s%60+'').padStart(2,'0')};
// G.res is the one shared pool: everything gathered or dug goes straight in, everything built comes out of it
const G={story:false,res:{iron:0,sand:0,copper:0,glass:0,pearl:0,silk:0},spent:{},air:AIR,tgt:null,grab:false,pulse:false,cool:0,fire:0,warn:0,out:0,said:{}};
/* What a rock gives and how fast it comes back. Rocks on the home reef hold 2, the ones out in the wilds 3 (Tyler, Dec 28 2026: slower,
   "so i have to explore out of the base a bit", then "like 50% or 60% harder to get"). They were 3 everywhere, back after 240 seconds and
   40 m away, and there were twice as many round home (C in `ores`). Reckoned for one diver: 12 minutes of gathering up to the first ship, now 19. */
// Near home they take longer once a mine digs for you: regrow.js
const ROCK={home:112,back:900,far:75};
const fullOf=o=>o.k!='glass'&&Math.hypot(o.x,o.z)<ROCK.home?2:3;
// your own sub, parked close enough to reach in time: its cabin fills your tank
const subAir=()=>{
  const e=fleet.map(e=>[e,e.s.p.distanceTo(D.p)]).filter(q=>q[1]<80).sort((a,b)=>a[1]-b[1])[0];
  return e?`. There is more in your ${e[0].d.name}`+LEAKS.way(e[0].s.p.x,e[0].s.p.z):''
};
// a bigger base holds a little more air, but not in the first hour: 90 seconds, or 2:30 with the bigger tank (Tyler)
const airMax=()=>GEAR.firstAir()+LOOT.n.air+(GEAR.open?5:0)*Math.min(city.b.length-(SHIP.b?0:1)+(SOLO?base.m.length:0),15);
const short=t=>{
  if(!G.story||G.dev||!COST[t])return'';
  const L=RK.map((k,i)=>[COST[t][i]-G.res[k],k]).filter(a=>a[0]>0);
  L.push(...HAUL.lack(t));
  return L.length?'Needs '+L.map(a=>`${a[0]} more ${a[1]}`).join(' and ')+STORES.small(COST[t]):''
};
const pay=(t,d)=>{if(G.story&&COST[t]&&!(G.dev&&d>0)){RK.forEach((k,i)=>G.res[k]=Math.max(0,G.res[k]-COST[t][i]*d));HAUL.pay(t,d);resHud()}};
const need=t=>solo()?0:G.story&&t=='spire'?20:TYPES[t].need;
function resHud(){
  $('res').replaceChildren(...RK.map(k=>{
    const d=document.createElement('span'),i=document.createElement('i');
    i.style.background=RCOL[k];
    d.append(i,`${RN[k]} ${G.dev?'∞':G.res[k]}`);
    return d
  }),...[...HAUL.row(),...GEAR.row()].map(([n,v,c])=>{
    const d=document.createElement('span'),i=document.createElement('i');
    i.style.background=c;
    d.append(i,`${n} ${v}`);
    return d
  }),...(base.food?[(()=>{const d=document.createElement('span'),i=document.createElement('i');i.style.background='#6bb33a';d.append(i,`Food ${base.food}`);return d})()]:[]));
  if(!hold)drawTray();
  hud()
}
let gotT;
const got=(t,no)=>{
  $('got').replaceChildren(...(no=='lock'?[LOCKS.badge()]:[]),t);
  $('got').className=no?'no':'';
  $('got').style.opacity=1;
  clearTimeout(gotT);
  gotT=setTimeout(()=>$('got').style.opacity=0,Math.max(no?1700:1100,t.length*55)) // long ones, like what the crate held, stay long enough to read
};
// a piece you try to use out in the sea, but can't have yet: a few words in the middle of the screen (Tyler, Dec 30 2026)
const stopped=t=>{
  const no=TECH.no(t),s=no?t=='mine'?'Locked, requires a mine':'Locked':short(t);
  if(s){
    got(s,no?'lock':'short');
    SOUND.play('map')
  }
  return!!s
};
// ore scattered over the reef; the first few sit close to the pod
const ores=(()=>{
  const L=[],add=(k,x,z,s)=>DEPOSITS.at(x,z,3)||L.push({k,x,z,y:H(x,z),s,r:hash(x,z)*6.3,hp:fullOf({k,x,z}),back:0});
  [['iron',10,7],['iron',-11,9],['iron',4,-14],['sand',12,-6],['sand',-5,14],['sand',-14,-4],['copper',23,11],['copper',-21,-15],['copper',5,27],['iron',17,17],['sand',20,-12],['iron',-18,18]].forEach(a=>add(a[0],a[1],a[2],1));
  // how many, and between which distances from home. Copper starts close by: new players kept running out of it. Twice as many until Dec 28 2026
  // Sand comes twice (Tyler, Dec 31 2026: "maybe twice as easy to find"). Its second helping goes last, so nothing else has moved
  // A tenth less sand, a fifth more iron, a tenth less copper (Tyler, Dec 31 2026, two rounds of notes later). The new iron goes last too
  const C=[['iron',39,16,104],['sand',33,16,92],['copper',38,18,100],['sand',22,14,90],['sand',3,12,50],['iron',10,20,98]];
  for(const[k,n,a,b]of C){
    let c=0;
    for(let i=0;c<n&&i<900;i++){
      const q=hash(i*1.7+a,k.length*3.1)*6.283,r=a+(b-a)*Math.sqrt(hash(i*2.3+b,k.length*5.7)),x=Math.sin(q)*r,z=Math.cos(q)*r,y=H(x,z);
      if(y<-36||k=='sand'&&y<-18||Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.3||L.some(o=>Math.hypot(o.x-x,o.z-z)<5)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<5)||PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+1)||decor.some(d=>d.rock&&d.L.some(o=>o.s>1.4&&Math.hypot(o.x-x,o.z-z)<o.s*1.3+.6)))continue;
      add(k,x,z,.75+hash(x,i)*.6);
      c++
    }
  }
  const S={};
  for(const k of RK){
    const K=new Kit;
    ORE[k](K,!coarse);
    const N=L.filter(o=>o.k==k),im=new T.InstancedMesh(K.geo(),mRock,N.length);
    im.castShadow=im.receiveShadow=true;
    im.frustumCulled=false;
    scene.add(im);
    const h=new T.Points(haloGeo(N.map(o=>[o.x,o.y+.7*o.s,o.z,RCOL[k],2.6])),mHaloWild);
    h.frustumCulled=false;
    scene.add(h);
    S[k]={N,im,h}
  }
  return{
    L,
    S,
    draw(){
      for(const k of RK){
        const{N,im,h}=S[k],z=h.geometry.attributes.size;
        N.forEach((o,i)=>{
          o.on=G.story&&o.hp>0&&!buried(o.x,o.z,.5*o.s);
          O.position.set(o.x,o.y-.08,o.z);
          O.rotation.set(0,o.r,0);
          O.scale.setScalar(o.on?o.s*(MODELS.ORESIZE[o.k]||1)*(.55+.15*o.hp):0);
          O.updateMatrix();
          im.setMatrixAt(i,O.matrix);
          z.array[i]=o.on?2.6:0
        });
        S[k].all=im.instanceMatrix.array.slice(); // where they all are; look() draws the ones in view
        im.instanceMatrix.needsUpdate=z.needsUpdate=true;
        im.visible=h.visible=G.story
      }
      NEEDS.draw();
      dirtyShadow=true
    },
    // each frame: only draw ore that is close enough and in view, or just behind you where its shadow may show
    look(){
      for(const k of RK){
        const{N,im,all}=S[k];
        if(!all||!im.visible)continue;
        let n=0;
        N.forEach((o,i)=>{
          if(!o.on)return;
          ball.center.set(o.x,o.y+.5,o.z);
          ball.radius=4;
          const d=ball.center.distanceTo(cam.position);
          if(d>130||d>14&&!viewF.intersectsSphere(ball))return;
          im.instanceMatrix.array.set(all.subarray(i*16,i*16+16),n++*16)
        });
        im.count=n;
        im.instanceMatrix.needsUpdate=true
      }
    }
  }
})();
const beam=(()=>{
  const m=new T.Mesh(new T.CylinderGeometry(.018,.03,1,8,1,true).translate(0,.5,0).rotateX(PI/2),new T.MeshBasicMaterial({color:new T.Color(.6,3,2.6),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false})),
    b=new T.Mesh(new T.SphereGeometry(.09,12,8),new T.MeshBasicMaterial({color:new T.Color(2.5,3.5,3)}));
  m.visible=b.visible=false;
  scene.add(m,b);
  return{m,b}
})();
const bits=[...RK,'glass'].reduce((a,k)=>{
  a[k]=Array.from({length:4},()=>{
    const K=new Kit;
    K.add(new T.IcosahedronGeometry(.11,1),RCOL[k],.25,null,13);
    const m=new T.Mesh(K.geo(),mRock);
    m.visible=false;
    m.userData.t=1;
    scene.add(m);
    return m
  });
  return a
},{});
const TOOLREACH=6.5; // how far the multitool cuts, in metres
// holding the button with nothing in reach: the beam still comes on, and once per press you hear why nothing happens
const HINTFAR=11;
function miss(dt){
  const was=G.fire,p=D.p;
  G.fire+=dt;
  if(G.fire<.25)return false;
  NEEDS.tip(va);
  vb.copy(p).addScaledVector(fw,TOOLREACH);
  if(was>=.25)return true;
  let k='',bs=.9;
  for(const o of ores.L){
    if(!o.on)continue;
    const x=o.x-p.x,y=o.y+.4*o.s-p.y,z=o.z-p.z,d=Math.hypot(x,y,z),c=(x*fw.x+y*fw.y+z*fw.z)/d;
    if(d<HINTFAR&&c>bs){bs=c;k=o.k}
  }
  if(k)say(`Swim closer to gather the ${RN[k].toLowerCase()}`);
  else if(DEPOSITS.at(p.x+fw.x*4,p.z+fw.z*4,2))TECH.no('mine')?stopped('mine'):say('This deposit is too big for the multitool. Put a mine on it.');
  return true
}
function shine(){
  beam.m.position.copy(va);
  beam.m.lookAt(vb);
  beam.m.scale.set(1,1,va.distanceTo(vb));
  beam.b.position.copy(vb);
  beam.b.scale.setScalar(.7+R()*.7)
}
function gather(dt){
  const p=D.p;
  G.cool-=dt;
  let best=null,bs=0;
  if(!hold&&!bp)
    for(const o of ores.L){
      if(!o.on)continue;
      const x=o.x-p.x,y=o.y+.4*o.s-p.y,z=o.z-p.z,d=Math.hypot(x,y,z);
      if(d>TOOLREACH+.5*o.s)continue;
      const c=(x*fw.x+y*fw.y+z*fw.z)/d,v=c-d*.03;
      if(c>(d<1.8?.6:.86)&&v>bs){bs=v;best=o}
    }
  if(best&&NEAR.beats(bs))best=null;
  // the builder is out: no digging by accident (Tyler, Dec 31 2026). The line at the crosshair says how
  // and so does the Commuter before it has its mining head (Tyler, Jan 2 2027)
  const digs=GEAR.digs();
  G.shut=best&&(TOOLBAR.held=='build'||D.menu||!digs)?best:null;
  if(G.shut)best=null;
  G.tgt=best;
  const busy=best&&(G.grab||keys.KeyE||G.pulse||G.fire),dud=digs&&!busy&&G.fire&&!hold&&!bp&&miss(dt);
  beam.m.visible=beam.b.visible=!!(busy||dud);
  if(dud)shine();
  if(busy){
    // something still picked, like a building, must never keep the tool from working
    if(sel)select(null);
    if(D.card)closeCard();
    TOOLBAR.lend();
    NEEDS.tip(va);
    vb.set(best.x+Math.sin(U.uT.value*31)*.12,best.y+.4*best.s,best.z+Math.cos(U.uT.value*27)*.12);
    shine();
    if(R()<dt*22)bubble(vb.x,vb.y,vb.z,1,.15);
    if(G.cool<=0){
      G.pulse=false;
      G.cool=.42/LOOT.n.cut;
      const far=best.k=='glass';
      if(far&&CARRY.full())return CARRY.tell();
      if(!(far&&CARRY.on())&&STORES.full(best.k))return STORES.tell(best.k);
      best.hp--;
      let n=best.hp<=0?1+(NEEDS.has('claw')?1:0)+LOOT.n.lump:1;
      if(far)n=CARRY.take('glass',n);
      else{
        n=Math.min(n,STORES.room(best.k));
        G.res[best.k]+=n
      }
      GUIDE.note('cut',n,best.k);
      VOICE.dug(best.k,n);
      const m=bits[best.k].find(m=>m.userData.t>=1)||bits[best.k][0];
      m.position.copy(vb);
      m.userData.t=0;
      m.visible=true;
      bubble(vb.x,vb.y,vb.z,5,.35);
      got(`+${n} ${RN[best.k].toLowerCase()}`);
      SOUND.pick();
      if(best.hp<=0)best.back=REGROW.time(best);
      ores.draw();
      resHud()
    }
  }
  else G.pulse=false
}
function survive(dt){
  for(const k in bits)for(const m of bits[k])
    if(m.userData.t<1){
      m.userData.t+=dt*2.2;
      va.set(0,-.4,-.7).applyMatrix4(cam.matrixWorld);
      m.position.lerp(va,Math.min(1,dt*7));
      m.rotation.x+=dt*9;
      m.scale.setScalar(1.1-m.userData.t*.7);
      if(m.userData.t>=1)m.visible=false
    }
  let redraw=false;
  for(const o of ores.L)if(o.hp<=0&&(o.back-=dt)<0&&(!D.on||Math.hypot(o.x-D.p.x,o.z-D.p.z)>(o.k=='glass'?40:ROCK.far))){o.hp=fullOf(o);redraw=true}
  if(redraw)ores.draw();
  if(!D.on||G.out)return;
  NEEDS.step(dt);
  if(!G.out)WARM.step(dt);
  FOOD.step(dt,U.uT.value);
  if(G.out)return;
  const p=D.p,mx=airMax(),
    // outside, only right beside the pod, an air plant or your rooms: power, stations and docks give no air
    full=SURFACE.air||WILDS.air||CAMP.near(p,AIRBY)||PAINTED.air||NOOKS.air||UNDER.air||BELOW.air||inS()||D.in||ride||city.b.some(b=>givesAir(b)&&Math.hypot(b.x-p.x,b.z-p.z)<TYPES[b.t].r+AIRBY&&p.y<b.y+TYPES[b.t].h+AIRBY),
    near=full||D.dry||nearBase(p,AIRBY);
  if(near){
    // seconds of air for each second. Twice as fast up in the open air (Tyler, Dec 31 2026). A base without power, or without an oxygen
    // generator, fills all of it too, only slower. With too little oxygen in the base (under 16%, life.js) it stops half way
    const top=!full&&SUPPORT.breathing>1?Math.max(G.air,mx/2):mx;
    G.air=Math.min(top,G.air+dt*(SURFACE.air?120:full||SUPPORT.fresh(p)?60:15));
    G.warn=0;
  }
  else{
    if(G.dev)G.air=mx;else G.air-=dt*LOOT.n.use;
    // no word before 30 seconds (Tyler, Dec 28 2026). The dial turns yellow at LOWAIR
    if(G.air<=30&&G.warn<2){G.warn=2;SOUND.tone(330,.05,.01,1.2);say('30 seconds of air left'+(PONY.on()&&PONY.n?'. Use your pony tank':subAir()))}
    if(G.air<10&&G.warn<3){G.warn=3;SOUND.warn();say('Ten seconds of air left')}
    if(G.air<=0&&!PONY.save())blackout()
  }
  PONY.step(dt,near);
  $('sTank').textContent=clock(G.air);
  $('dTank').className=G.air<=LOWAIR()?'low':'';
  FROST.show(FILM.on?0:WARM.frost());
  $('red').style.opacity=Math.max(WARM.red(),SUPPORT.breathing>1?.4:0,clamp((16-G.air)/16,0,1))*(.6+.25*Math.sin(U.uT.value*5))
}
function blackout(why=`You blacked out. ${reeled()}`){
  G.out=1;
  G.grab=false;
  cancel();
  select(null);
  WARM.drop();
  const fell={x:D.p.x,z:D.p.z};
  $('fade').style.opacity=1;
  setTimeout(()=>{
    if(!G.out)return;
    G.air=airMax();
    G.out=0;
    podIn();
    WARM.wake();
    const e=BERTHS.bring(fell);
    $('fade').style.opacity=0;
    say(why+(e?` Your ${e.d.name} found its own way home.`:''));
    save()
  },1100)
}
// home before you have a base: the boat, or the pod in older saves
const podB=()=>SHIP.b||city.b.find(b=>b.t=='pod');
const podWord=()=>SHIP.b?'boat':'pod';
// with the new rules what you carried stays there, in a bag (warm.js)
const reeled=()=>WARM.carries()?`You woke up ${SHIP.b?'on the boat':'in the pod'}. Your things wait where you fell, look for the marker.`:SHIP.b?'You woke up on the boat, and nothing is lost.':'The pod reeled you in, and nothing is lost.';
function homeMark(){
  const e=$('home'),p=D.p;
  let b=null,d=1e9;
  for(const q of city.b){const l=Math.hypot(q.x-p.x,q.z-p.z)-TYPES[q.t].r;if(l<d){d=l;b=q}}
  for(const q of feetL){const l=Math.hypot(q.x-p.x,q.z-p.z)-q.r;if(l<d){d=l;b={t:'base',x:q.x,z:q.z,y:q.y}}}
  if(!b)return;
  e.hidden=true||D.in||D.dry||!!bp||d<9||!!hold;
  if(e.hidden)return;
  va.set(b.x,b.y+5,b.z).project(cam);
  let x=va.x,y=va.y;
  if(va.z>1){x=-x;y=-1}
  const k=Math.max(Math.abs(x)/(innerWidth<innerHeight?.76:.88),Math.abs(y)/.62,1);
  e.style.left=(x/k*.5+.5)*100+'%';
  e.style.top=(.5-y/k*.5)*100+'%';
  e.textContent=`${b.t=='pod'?'Pod':b.t=='base'?'Base':'Air'} ${toFeet(d)}`
}
const NOGOAL=['',0]; // nothing to suggest: the goal line goes away
function storyGoal(){
  const has=t=>city.b.some(b=>b.t==t),
    w=t=>{
      const c=COST[t],have=k=>G.res[k],L=RK.map((k,i)=>[k,c[i]]).filter(a=>a[1]),n=L.reduce((a,[k,q])=>a+Math.min(q,have(k)),0),q=L.reduce((a,x)=>a+x[1],0),nm=TYPES[t]?TYPES[t].name:PN(t);
      // what is missing, in words, like the lines about gear (GEAR.list)
      return[!short(t)?`${nm}: you have all it takes. ${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`}`:
        `${nm}: gather ${GEAR.list(L.map(([k,q])=>[q-have(k),k]).filter(a=>a[0]>0))}`,n/q*100]
    };
  if(SOLO){
    // far from home the first steps wait, and come back when you do
    const near=!D.on||GUIDE.home(140),
      // a new piece can take the place of your only door, long after the step about doors
      shut=near&&base.m.length&&!['room','door'].includes(GUIDE.at)&&FIX.sealed().length?[FIX.NODOOR()+FIX.HOWDOOR(),100]:null,
      // a fuse box can wait until you are back: far out it would hide what you came for
      first=LEAKS.goal()||(near||GUIDE.home(300))&&TROUBLE.goal()||NEEDS.urgent()||shut||TECH.hunt()||GUIDE.goal(near)||near&&TOOLBAR.goal(w);
    if(first)return first;
    // what to build next is for when you are at home. Out exploring, only what you can do out there
    return near&&(POWER.dusk(w)||WARM.goal(w)||GEAR.open&&COLONY.soon(w)||SUPPORT.goal(w)||GEAR.open&&(COLONY.goal(w)||DEPOT.goal(w)))||NEEDS.goal(w,near)||near&&(TOWN.goal()||POWER.goal(w)||TOWN.headline())||TECH.next()||near&&(STORIES.goal()||TOWN.dream())||NOGOAL
  }
  for(const t of['pods','turbine','kelp','terrace'])if(!has(t))return w(t);
  if(!has('spire'))return best>=20?w('spire'):[`Command Spire at 20 residents`,pop/20*100];
  return null
}
