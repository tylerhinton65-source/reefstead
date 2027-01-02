/* ---------- Hunger, thirst and the first tools ----------
   Survival only. Both bars run from 1 (full) to 0. They are slow, they stop while you rest, and the pod always
   tops them up for free, so nobody gets stuck. Tuning: every number to play with is in TUNE.
   Drink at a water filter with power, eat what you grow, or pick sea grapes on the reef. What you carry and cook is in food.js.
   You start with a multitool, which gets better heads from blueprints. */
const NEEDS=(()=>{
const TUNE={
  start:420,        // seconds of play before either bar starts to drop
  indoors:.35,      // how fast they drop in a room with power, where they never get below `floor`
  floor:.2,
  food:1800,        // seconds a full stomach lasts
  water:1200,       // seconds a full drink lasts
  low:.3,           // first warning (Tyler, Dec 31 2026: "lets have PAM warn you at 30%"), and the next one only after it was over `well`
  well:.45,
  slow:300,         // seconds at empty when you only swim slower
  last:120,         // seconds after that before you black out
  swim:.75,         // swimming speed while a bar is empty
  pod:.5,           // the pod fills each bar to here, for free. Not with the survival rules: then you woke up with more food than you went to
                    // bed with (Tyler, Dec 31 2026). There you use the tap and the food locker
  tap:.75,          // and to here if you use the pod's tap or food locker
  patches:26,       // sea grape plants around the home reef
  regrow:300        // seconds before a cut plant is back
};
// quicker in games with the new survival rules (warm.js). Empty bars cost health there, instead of a blackout after a while
// with the survival rules. Water was 720 until Jan 1 2027 (Tyler: "water meters need to go like half as fast")
const CRAFTED={start:240,food:900,water:1440,indoors:.5},tune=k=>G.craft&&CRAFTED[k]||TUNE[k];
const KINDS=['water','food'],WORD={water:'thirsty',food:'hungry'};

/* ---- tools ---- cost: iron, sand, copper */
const PALE='#e9efe9',STEEL='#aebbc0';
/* The multitool came with the pod: used, a bit battered, and it cuts ore from the first minute. You hold it, and later it rides on the
   scooter's nose. Parts are added to it: the lamp head is a blueprint in loot.js, and so was the cutter head. Its shapes are in js/gearkit.js. */
const PART=GEARKIT.PART;
// the same parts for the pictures in the build list, stood up and bigger
const pose=(...L)=>k=>{const o=k.o;k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,2,2,2));for(const p of L)PART[p](k);k.o=o};
const TOOLS={
  multi:{n:'Multitool',cost:[0,0,0],w:.7,d:.7,h:.6,txt:'It cuts iron, sand and copper. A stronger lamp for it is out there somewhere.',mk:pose('body','handle','nozzle','spin')}
};
for(const t in TOOLS){ITEMS[t]=TOOLS[t];COST[t]=TOOLS[t].cost}
const S={food:1,water:1,t:0,e:{food:0,water:0},lvl:{food:0,water:0},made:new Set}; // made: only the claw from older saves, which still gives one more piece from every lump
const has=t=>G.story&&(t=='multi'||S.made.has(t));
// picking it in the build list only says what it has
function make(){
  const L=['cutter','lamp'].filter(q=>LOOT.made.has(q)).map(q=>q+' head');
  say(L.length?`Your multitool has a ${L.join(', a ')}.`:TOOLS.multi.txt)
}

/* ---- sea grapes: food that grows wild on the home reef ---- */
function bunch(k,n,m,round=7){
  for(let i=0;i<n;i++){
    const a=i*2.4,b=.12+.24*Math.sqrt(i/n),h=.55+hash(i,3)*.45,tx=Math.sin(a)*(b+.22),tz=Math.cos(a)*(b+.22),x0=Math.sin(a)*b*.5,z0=Math.cos(a)*b*.5;
    k.pipe([[x0,-.05,z0],[mix(x0,tx,.35),h*.55,mix(z0,tz,.35)],[tx,h,tz]],.016,'#3f8f3a');
    for(let j=0;j<m;j++){
      const u=.25+.75*j/m,g=j*2.4,w=(round<7?.07:.055)*(1.25-u*.6);
      k.sp(w,mix(x0,tx,u*u)+Math.sin(g)*w,h*(u*1.1-u*u*.1),mix(z0,tz,u*u)+Math.cos(g)*w,j%3?'#8fdc3f':'#c4f06a',.18,1,1.15,1,round)
    }
  }
}
ITEMS.grapes={n:'Sea grapes',w:1,d:1,h:1.1,mk:k=>bunch(k,8,9)}; // its picture in the inventory
const grapes=(()=>{
  const L=[];
  for(let i=0;i<900&&L.length<TUNE.patches;i++){
    const q=hash(i*3.1,41)*PI*2,r=(L.length<4?11:20)+(L.length<4?14:66)*Math.sqrt(hash(i*1.9,87)),x=Math.sin(q)*r,z=Math.cos(q)*r,y=H(x,z);
    if(y<-18||Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.1)continue;
    if(L.some(o=>Math.hypot(o.x-x,o.z-z)<9)||ores.L.some(o=>Math.hypot(o.x-x,o.z-z)<3))continue;
    if(DEPOSITS.at(x,z,1)||PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+2)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6))continue;
    if(LOOT.near(x,z,1)||decor.some(d=>d.rock&&d.L.some(o=>o.s>1.4&&Math.hypot(o.x-x,o.z-z)<o.s*1.3+.8)))continue;
    L.push({x,y,z,id:L.length,s:.85+hash(x,z)*.5,back:0})
  }
  SEABED.clear([...L.map(o=>({x:o.x,z:o.z,r:.55*o.s})),...ores.L.map(o=>({x:o.x,z:o.z,r:.7*o.s*(MODELS.ORESIZE[o.k]||1)}))]);
  // keep tall grass off them, so they can be seen
  const bare0=PLACES.bare;
  PLACES.bare=(x,z)=>{
    let v=bare0(x,z);
    for(const o of L)v*=ss(1.1,2.4,Math.hypot(o.x-x,o.z-z));
    return v
  };
  const k=new Kit;
  bunch(k,coarse?6:10,coarse?7:11);
  const plain=new Kit; // further off: the same bunches with rougher grapes
  bunch(plain,coarse?6:10,coarse?5:7,4);
  const im=new T.InstancedMesh(plain.geo(),mLeaf,L.length),hi=new T.InstancedMesh(k.geo(),mLeaf,1),halo=new T.Points(haloGeo(L.map(o=>[o.x,o.y+.6*o.s,o.z,'#9be84a',2])),mHaloWild);
  hi.castShadow=im.castShadow=im.receiveShadow=true;
  im.frustumCulled=halo.frustumCulled=false;
  im.visible=halo.visible=false;
  scene.add(im,halo);
  const M=new T.Object3D;
  function draw(){
    const z=halo.geometry.attributes.size;
    L.forEach((o,i)=>{
      o.free=!buried(o.x,o.z,.4);
      o.on=o.free&&o.back<=0;
      M.position.set(o.x,o.y,o.z);
      M.rotation.y=o.x;
      // a cut plant leaves a small stub, so you can see it will grow again
      M.scale.setScalar(!o.free?0:o.on?o.s:o.s*.3);
      M.updateMatrix();
      im.setMatrixAt(i,M.matrix);
      z.array[i]=o.on?2:0
    });
    im.instanceMatrix.needsUpdate=z.needsUpdate=true;
    halo.visible=G.story;
    dirtyShadow=true
  }
  return{L,draw,im,hi,halo,show(){CLOSEBY.show(this,0,G.story&&Math.hypot(cam.position.x,cam.position.z)<280)}}
})();
let aimAt=null;
function look(){
  aimAt=null;
  if(!D.on||D.in||D.dry||D.sub||ride||hold||bp||sel||G.tgt)return;
  let bs=0;
  for(const o of grapes.L){
    if(!o.on)continue;
    const x=o.x-D.p.x,y=o.y+.5*o.s-D.p.y,z=o.z-D.p.z,d=Math.hypot(x,y,z)||1;
    if(d>4)continue;
    const c=(x*fw.x+y*fw.y+z*fw.z)/d,v=c-d*.05;
    if(c>(d<2?.1:.6)&&v>bs){bs=v;aimAt=o}
  }
}
const label=()=>aimAt?'Pick sea grapes':'';
function cut(){
  const o=aimAt;
  if(!o)return false;
  o.back=TUNE.regrow;
  aimAt=null;
  bubble(o.x,o.y+.6,o.z,8,.4);
  SOUND.pick();
  FOOD.give('grapes',2);
  grapes.draw();
  save();
  return true
}

/* ---- where food and water are ---- */
const near=(q,r)=>Math.hypot(q.x-D.p.x,q.z-D.p.z)<r;
const byPod=()=>{const b=podB();return D.in||!!b&&near(b,9.5)&&(b.t!='boat'||D.p.y>56)};
const home=()=>D.in||D.dry;
const cosy=()=>D.dry&&POWER.roomOn(D.p);
function fill(k,v){
  S[k]=clamp(S[k]+v,0,1);
  if(S[k]>0){S.e[k]=0;S.lvl[k]=S[k]<TUNE.well?Math.min(1,S.lvl[k]):0}
}
const drink=()=>fill('water',1);
// the action button on things in your base
// the filter outside only pours by itself when a game that has one plays by the older rules (CRAFT.mode 'off'), which know no sinks
const pours=q=>q.t=='filter'||WATER.tide(q)&&!G.craft;
const verb=q=>!G.story?'':pours(q)?'Get water':FOOD.verb(q);
function act(q){
  if(!verb(q))return false;
  if(!pours(q))return FOOD.act(q);
  if(!WATER.ready(q))say(WATER.why(q));
  else{
    WATER.take(q);
    FOOD.fillUp();
    drink();
    GUIDE.note('water');
    SOUND.pick();
    resHud();
    show();
    save()
  }
  return true
}

/* ---- the multitool: in your hand, or on the scooter's nose while that is out and has its mining head (GEAR.digs) ---- */
const rig=(()=>{
  const g=new T.Group,P={};
  for(const p in PART){
    const k=new Kit;
    PART[p](k);
    const m=P[p]=new T.Mesh(k.geo(),mHull);
    m.frustumCulled=false;
    g.add(m)
  }
  const tip=new T.Object3D;
  tip.position.z=.25;
  g.add(tip);
  const nose=new T.Group;
  nose.position.set(0,SCOOTKIT.NOSE[1],-SCOOTKIT.NOSE[2]);
  nose.rotation.y=PI;
  scoot.add(nose);
  nose.add(g);
  return{g,P,tip,nose,turn:0}
})();
function tool(t){
  const{g,P,nose}=rig,busy=beam.m.visible,on=scooterOut()?nose:HANDS.grip;
  if(g.parent!=on)on.add(g);
  P.cutter.visible=LOOT.made.has('cutter');
  P.nozzle.visible=!P.cutter.visible;
  P.lamp.visible=LOOT.made.has('lamp');
  P.handle.visible=on!=nose&&HANDS.holds;
  P.spin.rotation.z=t*.5+(rig.turn+=busy?.35:0);
  g.position.x=busy?Math.sin(t*70)*.0025:0;
  g.visible=G.story&&!TOOLBAR.out()&&TOOLBAR.held!='none'&&TOOLBAR.held!='seeds'&&GEAR.digs()
}
// a separate copy to hang on a wall: the body, 0.5 long, pointing along +z
const model=()=>{const g=new T.Group;for(const p of['body','handle','nozzle','spin']){const m=new T.Mesh(rig.P[p].geometry,mHull);m.castShadow=true;g.add(m)}return g};
// where the cutting beam leaves the tool
const tip=v=>rig.tip.getWorldPosition(v);

/* ---- inside the pod: the tap, the food locker and the workbench ---- */
function podFill(k,done){
  if(S[k]>=TUNE.tap)return say(`You're not ${WORD[k]}.`);
  fill(k,TUNE.tap-S[k]);
  got(done);
  SOUND.pick();
  show();
  save()
}
const podDrink=()=>podFill('water','You had a drink');
function podEat(){
  podFill('food','You had a plain meal')
}
function bench(){if(MAGPIE.bench())return;GEAR.toggle(true)}

/* ---- every frame ---- */
let wait=0;
function step(dt){
  grapes.show();
  if(menuUp||ride)return;
  look();
  tool(U.uT.value);
  for(const o of grapes.L)if(o.back>0&&(o.back-=dt)<=0)grapes.draw();
  if(G.dev){S.food=S.water=1;S.e.food=S.e.water=0;S.lvl.food=S.lvl.water=0}
  else{
    S.t+=dt;
    if(D.in&&!D.camp&&!G.craft)for(const k of KINDS)if(S[k]<TUNE.pod)fill(k,TUNE.pod-S[k]);
    const c=cosy();
    if((!D.in||D.camp)&&S.t>tune('start'))for(const k of KINDS){
      S[k]=Math.max(c?Math.min(S[k],TUNE.floor):0,S[k]-dt/tune(k)*(c?tune('indoors'):1));
      if(c&&!S[k]){S.e[k]=Math.min(S.e[k],TUNE.slow);continue} // nobody blacks out at home
      if(!S[k]&&!G.craft)S.e[k]+=dt;
      warn(k);
      if(S.e[k]>TUNE.slow+TUNE.last){
        S.e.food=S.e.water=0;
        return blackout(`You were too ${WORD[k]} to go on. ${reeled()}`)
      }
    }
  }
  if((wait-=dt)<0){wait=.4;show()}
}
const left=k=>Math.max(0,Math.ceil(TUNE.slow+TUNE.last-S.e[k]));
function warn(k){
  const l=S[k]>=TUNE.low?0:S[k]>0?1:S.e[k]<TUNE.slow?2:3;
  if(l<=S.lvl[k])return;
  S.lvl[k]=l;
  SOUND.warn();
  const fix=(k=='water'?FOOD.canDrink():FOOD.canEat())?(coarse?'Tap something in your quick slots.':'Use something from your quick slots.'):`The ${podWord()} always has food and water.`;
  say(l==1?`You're getting ${WORD[k]}. ${fix}`:l==2?`You're very ${WORD[k]}, so you swim slower${G.craft?' and lose health':''}. ${fix}`:`You'll black out soon. ${fix}`)
}
const slow=()=>(G.story&&!G.dev&&!(S.food&&S.water)?TUNE.swim:1)*WARM.pace();

/* ---- the two cells in the top bar ---- */
const cells={};
for(const k of KINDS){
  const e=cells[k]=document.createElement('section');
  e.innerHTML='<b></b><span></span><i></i><small></small>'
}
$('me').append(cells.water,cells.food);
const put=(e,k,v)=>{if(e[k]!=v)e[k]=v};
function show(){
  const w=FOOD.count('bottle'),f=FOOD.carried(),carry={water:FOOD.had?w==1?'1 bottle':w+' bottles':'',food:f?f+' with you':''};
  for(const k of KINDS){
    const e=cells[k],l=S[k]>=TUNE.low?0:S[k]>0?1:S.e[k]<TUNE.slow?2:3,[b,v,,n]=e.children;
    put(e,'className',k+' l'+l);
    put(b,'textContent',k=='water'?'Water':'Food');
    put(v,'textContent',l==3&&!D.in&&!cosy()?left(k)+' s':Math.round(S[k]*100)+'%');
    dial(e,S[k]);
    put(n,'textContent',carry[k])
  }
}

/* ---- the next thing to aim for ---- */
// hunger and thirst go before every other goal, until the Magpie's pack is open. From then on the meter and PAM's word do (Tyler, Jan 2 2027:
// "The you are hungry note shouldnt overtake our primary objective")
function urgent(){
  if(POWER.yours())return WARM.urgent();
  for(const k of KINDS)if(S[k]<TUNE.low&&!G.dev){
    if(WARM.urgent())break;
    if(D.in&&!D.camp)return[k=='water'?'You need water. Have a drink at the sink':'You need food. Take something from the food locker',S[k]*100];
    return[k=='water'?`You need water. Go to the ${podWord()}, or ${G.craft?'a fountain at home':'a water filter with power'}.`:G.craft?FOOD.count('bread')?'You are hungry. Eat your bread':`You are hungry. ${FOOD.IDS.some(i=>FOOD.count(i)&&!FOOD.RULES[i].raw)?'Eat what you carry, or pick':'Pick'} sea grapes, or eat on your ${podWord()}`:`You need food. Go to the ${podWord()}, eat what you carry, or pick sea grapes.`,S[k]*100]
  }
  return WARM.urgent()
}
// near: not far from home. Out exploring, nothing asks you to build things
function goal(w,near=true){
  if(urgent())return urgent();
  if(G.dev)return null;
  if(MAGPIE.goal())return MAGPIE.goal();
  const lit=base.m.length&&POWER.grids.some(q=>q.rooms)&&!POWER.grids.some(q=>q.rooms&&!q.on);
  if(!lit)return null;
  if(!base.it.some(q=>ITEMS[q.t].grow))return null;
  if(!base.it.some(WATER.is))return near?w(WATER.kind()):null;
  if(near&&!base.it.some(q=>ITEMS[q.t].cook))return w('kitchen');
  if(!LOOT.made.has('scooter')){
    const n=LOOT.pieces('scooter');
    if(n>1)return[`Make ${RIDE} at ${GEAR.benchAt()}`,100];
    if(base.it.some(WATER.is))return[n?'Find the other half of the scooter plans at Outpost 7':'Swim northwest to Outpost 7. Someone left plans for a dive scooter.',n*50]
  }
  return null
}

/* ---- saves: old ones simply start full ---- */
const r3=v=>+v.toFixed(3);
const dump=()=>({
  f:r3(S.food),
  w:r3(S.water),
  t:Math.round(S.t),
  e:[Math.round(S.e.food),Math.round(S.e.water)],
  made:[...S.made]
});
function load(all){
  const s=all.nd||{};
  S.food=s.f??1;
  S.water=s.w??1;
  S.t=s.t||0;
  S.e={food:s.e?.[0]||0,water:s.e?.[1]||0};
  S.lvl={food:0,water:0};
  S.made=new Set((s.made||[]).filter(t=>t=='claw'));
  aimAt=null;
  for(const o of grapes.L)o.back=0;
  grapes.draw();
  FOOD.load(all);
  show()
}
return{tip,model,podDrink,podEat,bench,TUNE,TOOLS,S,has,make,tool:t=>!!TOOLS[t],label,cut,verb,act,fill,show,step,slow,tune,goal,urgent,dump,load,draw:grapes.draw,grapes:grapes.L}
})();
