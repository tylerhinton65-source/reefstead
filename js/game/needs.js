/* ---------- Hunger, thirst and the first tools ----------
   Survival only. Both bars run from 1 (full) to 0. They are slow, they stop while you rest, and the pod always
   tops them up for free, so nobody gets stuck. Tuning: every number to play with is in TUNE.
   Drink at a water filter with power, eat what you grow, or pick sea grapes on the reef. Plants only, never fish.
   You start with a multitool. Its parts, a flask and a lunch tin are made in the build list, under Tools. */
const NEEDS=(()=>{
const TUNE={
  start:420,        // seconds of play before either bar starts to drop
  indoors:.35,      // how fast they drop in a room with power, where they never get below `floor`
  floor:.2,
  food:1800,        // seconds a full stomach lasts
  water:1200,       // seconds a full drink lasts
  low:.25,          // first warning
  slow:300,         // seconds at empty when you only swim slower
  last:120,         // seconds after that before you black out
  swim:.75,         // swimming speed while a bar is empty
  pod:.5,           // the pod fills each bar to here, for free
  tap:.75,          // and to here if you use the pod's tap or food locker
  meal:.25,         // how much one food fills
  cooked:.5,        // the same food cooked in a kitchen with power
  sip:.5,           // how much one drink from the flask fills
  sips:3,           // drinks in the flask
  tin:3,            // food in the lunch tin
  forage:4,         // sea grapes you can carry
  patches:26,       // sea grape plants around the home reef
  regrow:300        // seconds before a cut plant is back
};
const KINDS=['water','food'],WORD={water:'thirsty',food:'hungry'};

/* ---- tools ---- cost: iron, sand, copper */
const PALE='#e9efe9',STEEL='#aebbc0';
/* The multitool came with the pod: used, a bit battered, and it cuts ore from the first minute. You hold it, and later it rides on the
   scooter's nose. Parts are added to it: blade and claw are made here, cutter head and lamp head are blueprints in loot.js.
   Models point forward along +z, about 0.4 long. */
const PART={
  // a dark spine under a scuffed orange shell, with the power cell showing through the middle
  body(k){
    const DARK='#1d2b31',GLOW='#8ff5e4',
      worn=(x,y,z)=>new T.Color(hash(Math.round(x*70),Math.round(z*50+y*90))>.88?'#9aa4a6':'#e08a2c').multiplyScalar(.88+.18*hash(Math.round(z*24),Math.round(x*24)));
    k.add(new T.LatheGeometry([[0,-.142],[.026,-.14],[.04,-.13],[.044,-.11],[.044,.1],[.04,.125],[.028,.15],[0,.152]].map(p=>new T.Vector2(...p)),28).rotateX(PI/2),DARK,0,null,2);
    // the shell: a rear half and a front collar, with the cell between them
    k.add(new T.LatheGeometry([[.044,-.128],[.052,-.122],[.0555,-.108],[.0555,-.034],[.052,-.026],[.045,-.026]].map(p=>new T.Vector2(...p)),36).rotateX(PI/2),worn,0,null,0);
    k.add(new T.LatheGeometry([[.045,.036],[.052,.036],[.0555,.044],[.053,.085],[.044,.112]].map(p=>new T.Vector2(...p)),36).rotateX(PI/2),worn,0,null,0);
    k.cy(.046,.046,.052,0,0,.005,GLOW,1,28,PI/2);
    for(let i=0;i<6;i++){const a=i*PI/3+PI/6;k.st([Math.sin(a)*.05,Math.cos(a)*.05,-.026],[Math.sin(a)*.05,Math.cos(a)*.05,.036],.006,DARK,8)}
    for(const z of[-.03,.04])k.to(.051,.005,0,0,z,STEEL,0,0,0,PI*2,36);
    // the back: a turning cap with a lit ring, which is what you see most
    k.cy(.034,.034,.014,0,0,-.143,STEEL,0,28,PI/2);
    k.to(.026,.0035,0,0,-.151,GLOW,1,0,0,PI*2,32);
    k.cy(.016,.016,.012,0,0,-.152,DARK,0,6,PI/2);
    // cooling fins down both sides
    for(const s of[-1,1])for(let i=0;i<5;i++)k.bx(.007,.034,.007,s*.057,0,-.105+i*.015,DARK);
    // a sight rail and a little tilted screen on top
    k.bx(.022,.014,.15,0,.06,-.03,DARK);
    k.add(new T.BoxGeometry(.046,.006,.046),DARK,0,k.m(0,.075,-.085,.42),0);
    k.add(new T.BoxGeometry(.038,.002,.038),'#0b4a55',.4,k.m(0,.0785,-.0865,.42),0);
    for(let i=0;i<4;i++)k.add(new T.BoxGeometry(.005,.002,.008+i*.006),i<3?'#38ecd8':'#ff9a4a',1,k.m(-.0125+i*.0083,.0799,-.087,.42));
    // a strip of tape where the last owner fixed it
    k.add(new T.CylinderGeometry(.0568,.0568,.022,28,1,true).rotateX(PI/2),PALE,0,k.m(0,0,-.05,0,0,.2),17);
    k.pipe([[.03,-.04,-.1],[.052,-.05,-.03],[.05,-.04,.05],[.034,-.028,.1]],.006,'#c8452c');
    for(const s of[-1,1])k.st([s*.03,-.03,-.04],[s*.05,-.1,-.05],.009,DARK)
  },
  // three claws of steel round a lit crystal. The cutter head takes its place
  nozzle(k){
    k.cy(.026,.04,.03,0,0,.155,'#1d2b31',0,28,PI/2);
    for(let i=0;i<3;i++){
      const a=i*PI*2/3,x=Math.sin(a),y=Math.cos(a);
      k.pipe([[x*.036,y*.036,.15],[x*.044,y*.044,.185],[x*.034,y*.034,.215],[x*.014,y*.014,.236]],.006,STEEL);
      k.sp(.008,x*.043,y*.043,.183,'#ff7a4d')
    }
    k.add(new T.OctahedronGeometry(.017),'#8ff5e4',1,k.m(0,0,.205,0,0,0,1,1,1.7))
  },
  // turns slowly, and fast while you cut
  spin(k){
    k.to(.0605,.004,0,0,.005,'#1d2b31',0,0,0,PI*2,40);
    for(let i=0;i<8;i++){const a=i*PI/4;k.add(new T.BoxGeometry(.012,.006,.022),i%2?STEEL:'#ff7a4d',0,k.m(Math.sin(a)*.0605,Math.cos(a)*.0605,.005,0,0,-a),2)}
  },
  blade(k){
    k.rb(.02,.05,.07,.008,-.06,-.01,.05,'#26343a');
    k.add(new T.CylinderGeometry(.004,.03,.2,4).rotateX(PI/2),PALE,0,k.m(-.066,-.01,.18,0,0,0,.35,1,1),2);
    for(let i=0;i<5;i++)k.bx(.004,.012,.008,-.066,.016-i*.003,.1+i*.022,STEEL,0,0,.7)
  },
  claw(k){
    k.cy(.02,.02,.05,.06,0,.06,'#26343a',0,18,0,0,PI/2);
    for(const s of[-1,1]){
      k.pipe([[.075,s*.012,.06],[.085,s*.055,.13],[.08,s*.05,.2],[.07,s*.016,.235]],.011,STEEL);
      k.sp(.014,.075,s*.012,.062,'#ff7a4d')
    }
  },
  cutter(k){
    k.cy(.03,.052,.05,0,0,.2,'#c8452c',0,24,PI/2);
    for(let i=0;i<6;i++){const a=i*PI/3;k.st([Math.sin(a)*.045,Math.cos(a)*.045,.19],[Math.sin(a)*.02,Math.cos(a)*.02,.25],.005,PALE,6)}
  },
  lamp(k){
    k.cy(.024,.018,.06,0,.078,.05,'#26343a',0,24,PI/2);
    k.cy(.02,.02,.006,0,.078,.082,'#fff3c4',.9,24,PI/2);
    k.to(.023,.004,0,.078,.081,STEEL,0,0)
  }
};
// the same parts for the pictures in the build list, stood up and bigger
const pose=(...L)=>k=>{const o=k.o;k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,2,2,2));for(const p of L)PART[p](k);k.o=o};
const TOOLS={
  multi:{n:'Multitool',cost:[0,0,0],w:.7,d:.7,h:.6,txt:'It cuts iron, sand and copper. Add parts to it as you go.',mk:pose('body','nozzle','spin')},
  blade:{n:'Dive knife',cost:[3,0,1],w:.7,d:.7,h:.6,txt:'Cuts kelp and sea grapes. It clips onto your multitool.',mk(k){
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,2,2,2));
    k.add(new T.CylinderGeometry(.004,.03,.24,4).rotateX(PI/2),PALE,0,k.m(0,0,.15,0,0,0,.35,1,1),2);
    for(let i=0;i<6;i++)k.bx(.005,.012,.008,0,.026-i*.003,.06+i*.022,STEEL,0,0,.7);
    k.rb(.03,.085,.02,.008,0,0,.028,STEEL);
    k.cap(.02,.12,0,0,-.05,'#e08a2c',0,PI/2);
    for(let i=0;i<4;i++)k.to(.0205,.004,0,0,-.1+i*.03,'#26343a');
    k.o=o
  }},
  flask:{n:'Water flask',cost:[3,1,2],w:.4,d:.4,h:.8,txt:'Carries three drinks. Fills itself at home.',mk(k){
    k.la([[0,0],[.17,0],[.2,.04],[.2,.44],[.17,.53],[.08,.58],[.08,.63],[0,.63]],0,0,0,'#2f9fb0',0,36,2);
    k.cy(.1,.1,.11,0,.67,0,PALE,0,24);
    k.to(.202,.014,0,.12,0,PALE);
    k.to(.202,.014,0,.4,0,PALE);
    k.to(.1,.018,0,.74,0,'#ff7a4d',0,0)
  }},
  tin:{n:'Lunch tin',cost:[4,0,1],w:.7,d:.45,h:.5,txt:'Packs three meals from your stores.',mk(k){
    k.rb(.66,.3,.42,.08,0,.16,0,'#d9622f',0,0,2);
    k.rb(.68,.08,.44,.08,0,.34,0,PALE,0,0,2);
    k.to(.13,.018,0,.38,0,STEEL,0,0,0,PI);
    for(const x of[-.2,.2])k.rb(.07,.12,.03,.01,x,.3,.225,STEEL,0,0,2)
  }},
  claw:{n:'Multitool claw',cost:[6,2,1],w:.7,d:.7,h:.6,txt:'Pulls one more piece from every lump of ore.',mk:pose('claw')}
};
for(const t in TOOLS){ITEMS[t]=TOOLS[t];COST[t]=TOOLS[t].cost}
const S={food:1,water:1,t:0,e:{food:0,water:0},lvl:{food:0,water:0},made:new Set,sips:0,tin:0,forage:0,fed:false};
const has=t=>G.story&&!!TOOLS[t]&&(t=='multi'||G.dev||S.made.has(t));
function make(t){
  const d=TOOLS[t];
  if(t=='multi'){
    const L=['blade','claw'].filter(has).concat(['cutter','lamp'].filter(q=>LOOT.made.has(q)).map(q=>q+' head'));
    return say(L.length?`Your multitool has a ${L.join(', a ')}.`:`${d.txt}`)
  }
  if(S.made.has(t))return say(`You already have the ${d.n.toLowerCase()}. ${d.txt}`);
  const s=short(t);
  if(s)return say(s);
  pay(t,1);
  S.made.add(t);
  SOUND.place();
  say(`${d.n} made. ${d.txt}`);
  stock();
  resHud();
  save()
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
      o.free=!city.b.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<TYPES[b.t].r+1)&&!feetL.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r+.4);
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
  return{L,draw,im,hi,halo,show(){CLOSEBY.show(this,0,G.story)}}
})();
let aimAt=null;
function look(){
  aimAt=null;
  if(!D.on||D.in||D.dry||D.sub||ride||hold||bp||sel||G.tgt)return GEAR.look(false);
  GEAR.look(true);
  let bs=0;
  for(const o of grapes.L){
    if(!o.on)continue;
    const x=o.x-D.p.x,y=o.y+.5*o.s-D.p.y,z=o.z-D.p.z,d=Math.hypot(x,y,z)||1;
    if(d>4)continue;
    const c=(x*fw.x+y*fw.y+z*fw.z)/d,v=c-d*.05;
    if(c>(d<2?.1:.6)&&v>bs){bs=v;aimAt=o}
  }
}
const label=()=>aimAt?'Cut sea grapes':GEAR.label();
function cut(){
  const o=aimAt;
  if(!o)return GEAR.cut();
  if(!has('blade')){say('You need a dive knife to cut this. Make one at the workshop.');return true}
  if(S.forage>=TUNE.forage){say('Your hands are full of sea grapes. Eat some, or take them home.');return true}
  if(TOOLBAR.held=='build'||TOOLBAR.held=='none')TOOLBAR.use('multi');
  S.forage++;
  o.back=TUNE.regrow;
  aimAt=null;
  bubble(o.x,o.y+.6,o.z,8,.4);
  SOUND.pick();
  got('+1 sea grapes');
  grapes.draw();
  save();
  return true
}

/* ---- where food and water are ---- */
const near=(q,r)=>Math.hypot(q.x-D.p.x,q.z-D.p.z)<r;
// a water filter with power, close by or anywhere on the same power as the room you are in
function tap(){
  const c=D.dry&&cellAt(D.p.x,D.p.y-.6,D.p.z),g=c&&c.m.pg;
  return base.it.some(q=>q.t=='filter'&&POWER.on(q)&&(near(q,9)||g&&q.pg==g))
}
const byPod=()=>{const b=podB();return D.in||!!b&&near(b,9.5)&&(b.t!='boat'||D.p.y>56)};
const home=()=>D.in||D.dry;
const cosy=()=>D.dry&&POWER.roomOn(D.p);
// put what you picked in the stores, and fill the flask and the tin
function stock(){
  if(!D.on||D.sub||ride)return;
  const pod=byPod(),at=pod||D.dry||nearBase(D.p);
  let ch=false;
  if(at&&S.forage){base.food+=S.forage;got(`Stored ${S.forage} food`);S.forage=0;ch=true}
  if(at&&S.made.has('tin'))while(S.tin<TUNE.tin&&base.food>0){base.food--;S.tin++;ch=true}
  if(S.made.has('flask')&&S.sips<TUNE.sips&&(pod||tap())){S.sips=TUNE.sips;got('Flask filled');ch=true}
  if(ch){resHud();save()}
}
function fill(k,v){
  S[k]=clamp(S[k]+v,0,1);
  if(S[k]>0){S.e[k]=0;S.lvl[k]=S[k]<TUNE.low?1:0}
}
const drink=()=>fill('water',1);
function eat(v){fill('food',v);S.fed=true}
// stores first when you are home, so the tin stays packed
function oneFood(){
  if(S.forage){S.forage--;return true}
  if(home()&&base.food>0){base.food--;return true}
  if(S.tin){S.tin--;return true}
  return false
}
const canEat=()=>S.food<=1-TUNE.meal*.8&&(S.forage||S.tin||home()&&base.food>0);
const canDrink=()=>S.water<=.9&&tap()||S.water<=1-TUNE.sip*.8&&S.sips>0;
// one key for both: eats and drinks as much as you need, never more
function bite(){
  if(!G.story||!D.on||G.out)return;
  let a=0,b=0;
  if(canDrink()){if(tap())drink();else{S.sips--;fill('water',TUNE.sip)}a=1}
  while(canEat()&&oneFood()){eat(TUNE.meal);b=1}
  if(!a&&!b)return say(Math.min(S.food,S.water)>.75?'You\'re not hungry or thirsty.':`Nothing with you to eat or drink. The ${podWord()} always has some.`);
  got(a&&b?'You ate and drank':a?'You had a drink':'You had a bite');
  SOUND.pick();
  resHud();
  show();
  save()
}
// one drink or one bite from a quick slot
function take(k){
  const drinks=k=='flask',key=drinks?'sips':k=='tin'?'tin':'forage';
  if(!G.story||!D.on||G.out)return;
  if(!S[key])return say(drinks?'The flask is empty. It fills itself at home.':k=='tin'?'The lunch tin is empty. It packs itself from your stores at home.':'You have no sea grapes. Cut some on the reef.');
  if(S[drinks?'water':'food']>.85)return say(drinks?'You\'re not thirsty.':'You\'re not hungry.');
  S[key]--;
  if(drinks)fill('water',TUNE.sip);
  else eat(TUNE.meal);
  got(drinks?'You had a drink':'You had a bite');
  SOUND.pick();
  resHud();
  show();
  save()
}
// the action button on things in your base
const verb=q=>!G.story?'':q.t=='filter'?'Drink':ITEMS[q.t].cook&&D.dry?'Eat':'';
function act(q){
  if(!verb(q))return false;
  if(q.t=='filter'){
    if(!POWER.on(q))say('The water filter needs power before it makes drinking water.');
    else{drink();stock();got('Fresh water');SOUND.pick()}
  }
  else{
    const hot=POWER.on(q);
    let n=0;
    while(S.food<=.8&&oneFood()){eat(hot?TUNE.cooked:TUNE.meal);n++}
    if(n){got(hot?'A hot meal':'A cold meal');SOUND.pick()}
    else say(S.food>.8?'You\'re full.':'There\'s no food in store. Grow some, or cut sea grapes on the reef.')
  }
  resHud();
  show();
  save();
  return true
}

/* ---- the multitool: in your hand, or on the scooter's nose while that is out ---- */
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
  nose.position.set(0,.2,-.2);
  nose.rotation.y=PI;
  scoot.add(nose);
  nose.add(g);
  return{g,P,tip,nose,turn:0}
})();
function tool(t){
  const{g,P,nose}=rig,busy=beam.m.visible,on=scooterOut()?nose:HANDS.grip;
  if(g.parent!=on)on.add(g);
  P.blade.visible=has('blade');
  P.claw.visible=has('claw');
  P.cutter.visible=LOOT.made.has('cutter');
  P.nozzle.visible=!P.cutter.visible;
  P.lamp.visible=LOOT.made.has('lamp');
  P.spin.rotation.z=t*.5+(rig.turn+=busy?.35:0);
  g.position.x=busy?Math.sin(t*70)*.0025:0;
  g.visible=G.story&&!TOOLBAR.out()&&TOOLBAR.held!='none'
}
// a separate copy to hang on a wall: the body, 0.5 long, pointing along +z
const model=()=>{const g=new T.Group;for(const p of['body','nozzle','spin']){const m=new T.Mesh(rig.P[p].geometry,mHull);m.castShadow=true;g.add(m)}return g};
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
  if(canEat()){let n=0;while(canEat()&&oneFood()){eat(TUNE.meal);n++}if(n){got('You ate from your stores');SOUND.pick();resHud();show();return save()}}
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
    if(D.in)for(const k of KINDS)if(S[k]<TUNE.pod)fill(k,TUNE.pod-S[k]);
    const c=cosy();
    if(!D.in&&S.t>TUNE.start)for(const k of KINDS){
      S[k]=Math.max(c?Math.min(S[k],TUNE.floor):0,S[k]-dt/TUNE[k]*(c?TUNE.indoors:1));
      if(c&&!S[k]){S.e[k]=Math.min(S.e[k],TUNE.slow);continue} // nobody blacks out at home
      if(!S[k])S.e[k]+=dt;
      warn(k);
      if(S.e[k]>TUNE.slow+TUNE.last){
        S.e.food=S.e.water=0;
        return blackout(`You were too ${WORD[k]} to go on. ${reeled()}`)
      }
    }
    if(S.food<.5)S.fed=false
  }
  if((wait-=dt)<0){wait=.4;stock();show()}
}
const left=k=>Math.max(0,Math.ceil(TUNE.slow+TUNE.last-S.e[k]));
function warn(k){
  const l=S[k]>=TUNE.low?0:S[k]>0?1:S.e[k]<TUNE.slow?2:3;
  if(l<=S.lvl[k])return;
  S.lvl[k]=l;
  SOUND.warn();
  const fix=(k=='water'?canDrink():canEat())?(coarse?'Tap Eat and drink.':'Press Q.'):`The ${podWord()} always has food and water.`;
  say(l==1?`You're getting ${WORD[k]}. ${fix}`:l==2?`You're very ${WORD[k]}, so you swim slower. ${fix}`:`You'll black out soon. ${fix}`)
}
const slow=()=>G.story&&!G.dev&&!(S.food&&S.water)?TUNE.swim:1;
// a good meal of your own food before a dive is worth some extra air
const well=()=>G.story&&S.fed&&S.food>.5&&S.water>.5;

/* ---- the two cells in the top bar ---- */
const css=document.createElement('style');
css.textContent='@media(max-width:420px){#dock #tabs{gap:1px}#dock #tabs button{padding:0 6px;font-size:14px}}';
document.head.append(css);
const cells={};
for(const k of KINDS){
  const e=cells[k]=document.createElement('section');
  e.innerHTML='<b></b><span></span><i></i><small></small>'
}
$('me').append(cells.water,cells.food);
{const b=document.createElement('button');b.id='bite';b.className='steel';b.hidden=true;$('under').append(b)}
$('bite').textContent=coarse?'Eat and drink':'Q: Eat and drink';
$('bite').onclick=e=>{bite();e.currentTarget.blur()};
const put=(e,k,v)=>{if(e[k]!=v)e[k]=v};
function show(){
  const carry={
    water:S.made.has('flask')?`Flask ${S.sips} of ${TUNE.sips}`:'',
    food:[S.made.has('tin')?`Tin ${S.tin} of ${TUNE.tin}`:'',S.forage?`Grapes ${S.forage}`:''].filter(Boolean).join(', ')
  };
  for(const k of KINDS){
    const e=cells[k],l=S[k]>=TUNE.low?0:S[k]>0?1:S.e[k]<TUNE.slow?2:3,[b,v,,n]=e.children;
    put(e,'className',k+' l'+l);
    put(b,'textContent',k=='water'?'Water':'Food');
    put(v,'textContent',l==3&&!D.in&&!cosy()?left(k)+' s':Math.round(S[k]*100)+'%');
    dial(e,S[k]);
    put(n,'textContent',carry[k])
  }
  put($('bite'),'hidden',!(canEat()||canDrink()))
}
addEventListener('keydown',e=>{
  if(e.code!='KeyQ'||e.repeat||menuUp||ride||!D.on||!$('menu').hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  bite()
});

/* ---- the next thing to aim for: tools slot in between the building goals ---- */
// hunger and thirst go before every other goal
function urgent(){
  for(const k of KINDS)if(S[k]<TUNE.low&&!G.dev){
    return[k=='water'?`You need water. Go to the ${podWord()}, or a water filter with power.`:`You need food. Go to the ${podWord()}, eat what you grew, or cut sea grapes.`,S[k]*100]
  }
  return null
}
// near: not far from home. Out exploring, nothing asks you to make things
function goal(w,near=true){
  const g=t=>{
    if(!near)return null;
    const C=COST[t],n=RK.reduce((a,k,i)=>a+Math.min(C[i],G.res[k]),0),q=C.reduce((a,b)=>a+b,0),nm=TOOLS[t].n.toLowerCase();
    if(!short(t))return[`You can make a ${nm} at the workshop`,100];
    return[`For a ${nm}: `+RK.map((k,i)=>C[i]?`${k} ${Math.min(C[i],G.res[k])}/${C[i]}`:'').filter(Boolean).join(', '),n/q*100]
  };
  if(urgent())return urgent();
  if(G.dev)return null;
  if(MAGPIE.goal())return MAGPIE.goal();
  if(!S.made.has('blade'))return g('blade');
  const lit=base.m.length&&POWER.grids.some(q=>q.rooms)&&!POWER.grids.some(q=>q.rooms&&!q.on);
  if(!lit)return null;
  if(!S.made.has('flask'))return g('flask');
  if(!base.it.some(q=>ITEMS[q.t].grow))return null;
  if(!base.it.some(q=>q.t=='filter'))return near?w('filter'):null;
  if(!S.made.has('tin'))return g('tin');
  if(!LOOT.made.has('scooter')){
    const n=LOOT.pieces('scooter');
    if(n>1)return[`Make ${RIDE}: ${LOOT.hint().toLowerCase().replace(' j',' J')}`,100];
    if(base.it.some(q=>q.t=='filter'))return[n?'Find the other half of the scooter plans at Outpost 7':'Swim northwest to Outpost 7. Someone left plans for a dive scooter.',n*50]
  }
  return S.made.has('claw')?null:g('claw')
}

/* ---- saves: old ones simply start full ---- */
const r3=v=>+v.toFixed(3);
const dump=()=>({
  f:r3(S.food),
  w:r3(S.water),
  t:Math.round(S.t),
  e:[Math.round(S.e.food),Math.round(S.e.water)],
  made:[...S.made],
  sips:S.sips,
  tin:S.tin,
  g:S.forage,
  fed:S.fed?1:0
});
function load(s){
  s=s||{};
  S.food=s.f??1;
  S.water=s.w??1;
  S.t=s.t||0;
  S.e={food:s.e?.[0]||0,water:s.e?.[1]||0};
  S.lvl={food:0,water:0};
  S.made=new Set((s.made||[]).filter(t=>TOOLS[t]));
  S.sips=s.sips||0;
  S.tin=s.tin||0;
  S.forage=s.g||0;
  S.fed=!!s.fed;
  aimAt=null;
  for(const o of grapes.L)o.back=0;
  grapes.draw();
  show()
}
return{tip,model,podDrink,podEat,bench,TUNE,TOOLS,S,has,make,tool:t=>!!TOOLS[t],label,cut,verb,act,bite,take,step,slow,well,goal,urgent,dump,load,draw:grapes.draw,grapes:grapes.L}
})();
