/* ---------- Hunger, thirst and the first tools ----------
   Survival only. Both bars run from 1 (full) to 0. They are slow, they stop while you rest, and the pod always
   tops them up for free, so nobody gets stuck. Tuning: every number to play with is in TUNE.
   Drink at a water filter with power, eat what you grow, or pick sea grapes on the reef. Plants only, never fish.
   You start with a multitool. Its parts, a flask and a lunch tin are made in the build list, under Tools. */
const NEEDS=(()=>{
const TUNE={
  start:900,        // seconds of play before either bar starts to drop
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
  sips:2,           // drinks in the flask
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
  body(k){
    const worn=(x,y,z)=>new T.Color(hash(Math.round(x*70),Math.round(z*50+y*90))>.84?'#9aa4a6':'#e08a2c').multiplyScalar(.86+.2*hash(Math.round(z*24),Math.round(x*24)));
    k.add(new T.CapsuleGeometry(.05,.17,6,24).rotateX(PI/2),worn,0,k.m(0,0,0),0);
    k.rb(.05,.03,.2,.01,0,.052,-.01,'#26343a');
    k.cy(.036,.046,.07,0,0,.155,STEEL,0,24,PI/2);
    k.to(.047,.007,0,0,.12,'#26343a',0,0);
    k.cy(.017,.022,.05,0,0,.205,'#26343a',0,18,PI/2);
    k.sp(.013,0,0,.232,'#8ff5e4',1);
    for(let i=0;i<3;i++)k.bx(.02,.004,.014,0,.069,-.07+i*.03,i<2?'#38ecd8':'#4a3a2a',i<2?1:0);
    // a strip of tape where the last owner fixed it
    k.add(new T.CylinderGeometry(.0515,.0515,.035,24,1,true).rotateX(PI/2),'#e9efe9',0,k.m(0,0,-.055,0,0,.2),17);
    for(const s of[-1,1])k.st([s*.03,-.03,-.04],[s*.05,-.1,-.05],.009,'#26343a')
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
  multi:{n:'Multitool',cost:[0,0,0],w:.7,d:.7,h:.6,txt:'It cuts iron, sand and copper. Add parts to it as you go.',mk:pose('body')},
  blade:{n:'Multitool blade',cost:[3,0,1],w:.7,d:.7,h:.6,txt:'Cuts sea grapes, a plant you can eat.',mk:pose('blade')},
  flask:{n:'Water flask',cost:[3,1,2],w:.4,d:.4,h:.8,txt:'Carries two drinks. Fills itself at home.',mk(k){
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
function bunch(k,n,m){
  for(let i=0;i<n;i++){
    const a=i*2.4,b=.12+.24*Math.sqrt(i/n),h=.55+hash(i,3)*.45,tx=Math.sin(a)*(b+.22),tz=Math.cos(a)*(b+.22),x0=Math.sin(a)*b*.5,z0=Math.cos(a)*b*.5;
    k.pipe([[x0,-.05,z0],[mix(x0,tx,.35),h*.55,mix(z0,tz,.35)],[tx,h,tz]],.016,'#3f8f3a');
    for(let j=0;j<m;j++){
      const u=.25+.75*j/m,g=j*2.4,w=.055*(1.25-u*.6);
      k.sp(w,mix(x0,tx,u*u)+Math.sin(g)*w,h*(u*1.1-u*u*.1),mix(z0,tz,u*u)+Math.cos(g)*w,j%3?'#8fdc3f':'#c4f06a',.18,1,1.15,1,7)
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
    if(PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+2)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6))continue;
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
  const im=new T.InstancedMesh(k.geo(),mLeaf,L.length),halo=new T.Points(haloGeo(L.map(o=>[o.x,o.y+.6*o.s,o.z,'#9be84a',2])),mHalo);
  im.castShadow=im.receiveShadow=true;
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
    im.visible=halo.visible=G.story;
    dirtyShadow=true
  }
  return{L,draw,im,halo}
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
const label=()=>aimAt?'Cut sea grapes':'';
function cut(){
  const o=aimAt;
  if(!o)return false;
  if(!has('blade')){say('Your multitool needs a blade to cut this. Make one with your builder, under Tools.');return true}
  if(S.forage>=TUNE.forage){say('Your hands are full of sea grapes. Eat some, or take them home.');return true}
  TOOLBAR.use('multi');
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
const byPod=()=>{const b=podB();return D.in||!!b&&near(b,9.5)};
const home=()=>D.in||D.dry;
const rest=()=>D.in||D.dry&&POWER.roomOn(D.p);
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
  if(!a&&!b)return say(Math.min(S.food,S.water)>.75?'You\'re not hungry or thirsty.':'Nothing with you to eat or drink. The pod always has some.');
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
const verb=q=>!G.story?'':q.t=='filter'?'Drink':q.t=='kitchen'&&D.dry?'Eat':'';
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

/* ---- the multitool: in your hand, or on the scooter's nose once you have one ---- */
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
  return{g,P,tip,nose}
})();
function tool(t){
  const{g,P,nose}=rig,busy=beam.m.visible,on=hasScooter()?nose:HANDS.grip;
  if(g.parent!=on)on.add(g);
  P.blade.visible=has('blade');
  P.claw.visible=has('claw');
  P.cutter.visible=LOOT.made.has('cutter');
  P.lamp.visible=LOOT.made.has('lamp');
  g.position.x=busy?Math.sin(t*70)*.0025:0;
  g.visible=G.story&&!TOOLBAR.out()
}
// a separate copy to hang on a wall: the body, 0.5 long, pointing along +z
const model=()=>{const g=new T.Group,m=new T.Mesh(rig.P.body.geometry,mHull);m.castShadow=true;g.add(m);return g};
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
function bench(){unlock();D.menu=true;tab='tools';diveUI()}

/* ---- every frame ---- */
let wait=0;
function step(dt){
  if(menuUp||ride)return;
  look();
  tool(U.uT.value);
  for(const o of grapes.L)if(o.back>0&&(o.back-=dt)<=0)grapes.draw();
  if(G.dev){S.food=S.water=1;S.e.food=S.e.water=0;S.lvl.food=S.lvl.water=0}
  else{
    S.t+=dt;
    if(D.in)for(const k of KINDS)if(S[k]<TUNE.pod)fill(k,TUNE.pod-S[k]);
    if(!rest()&&S.t>TUNE.start)for(const k of KINDS){
      S[k]=Math.max(0,S[k]-dt/TUNE[k]);
      if(!S[k])S.e[k]+=dt;
      warn(k);
      if(S.e[k]>TUNE.slow+TUNE.last){
        S.e.food=S.e.water=0;
        return blackout(`You were too ${WORD[k]} to go on. The pod reeled you in, and your bag is safe.`)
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
  const fix=(k=='water'?canDrink():canEat())?(coarse?'Tap Eat and drink.':'Press Q.'):'The pod always has food and water.';
  say(l==1?`You're getting ${WORD[k]}. ${fix}`:l==2?`You're very ${WORD[k]}, so you swim slower. ${fix}`:`You'll black out soon. ${fix}`)
}
const slow=()=>G.story&&!G.dev&&!(S.food&&S.water)?TUNE.swim:1;
// a good meal of your own food before a dive is worth some extra air
const well=()=>G.story&&S.fed&&S.food>.5&&S.water>.5;

/* ---- the two bars, inside the dive pack ---- */
const css=document.createElement('style');
css.textContent=`#needs{grid-column:1/3;display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:9px;font-size:13px;font-weight:600;line-height:1.2}
#needs div i{display:block;height:7px;margin-top:3px;border-radius:4px;background:#ffffff22;overflow:hidden}#needs div i b{display:block;height:100%;border-radius:4px;transition:width .4s}
#needs .water b{background:#5cc8ff}#needs .food b{background:#8fd14f}#needs .l1 b{background:#ffb14d}#needs .l1{color:#ffcf8f}
#needs .l2,#needs .l3{color:#ff9a80}#needs .l2 i,#needs .l3 i{background:#ff6a4d88}
#nCarry{grid-column:1/3;color:#a9d3d2}#nCarry:empty,#bite[hidden]{display:none}
#bite{grid-column:1/3;pointer-events:auto;min-height:40px;border-radius:10px;background:#1d6a78;color:#fff;font-size:14px;font-weight:700}#bite:hover{background:#25808f}
@media(max-width:760px){#needs{margin-top:6px;font-size:12px}}@media(max-width:420px){#dock #tabs{gap:1px}#dock #tabs button{padding:0 6px;font-size:14px}}@media(max-height:480px){#nCarry{display:none}#bite{min-height:34px}}`;
document.head.append(css);
const el=document.createElement('div');
el.id='needs';
el.innerHTML='<div class="water"><span>Water</span><i><b></b></i></div><div class="food"><span>Food</span><i><b></b></i></div><span id="nCarry"></span><button id="bite" hidden></button>';
$('pack').append(el);
$('bite').textContent=coarse?'Eat and drink':'Q: Eat and drink';
$('bite').onclick=e=>{bite();e.currentTarget.blur()};
const put=(e,k,v)=>{if(e[k]!=v)e[k]=v};
function show(){
  for(const k of KINDS){
    const e=el.querySelector('.'+k),l=S[k]>=TUNE.low?0:S[k]>0?1:S.e[k]<TUNE.slow?2:3,n=k=='water'?'Water':'Food';
    put(e,'className',k+' l'+l);
    put(e.firstChild,'textContent',l==3&&!rest()?`${n}: ${left(k)} s`:n);
    put(e.lastChild.firstChild.style,'width',Math.round(S[k]*100)+'%')
  }
  const c=[S.made.has('flask')?`Flask ${S.sips} of ${TUNE.sips}`:'',S.made.has('tin')?`Tin ${S.tin} of ${TUNE.tin}`:'',S.forage?`Grapes ${S.forage}`:''];
  put($('nCarry'),'textContent',c.filter(Boolean).join(', '));
  put($('bite'),'hidden',!(canEat()||canDrink()))
}
addEventListener('keydown',e=>{
  if(e.code!='KeyQ'||e.repeat||menuUp||ride||!D.on||!$('menu').hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  bite()
});

/* ---- the next thing to aim for: tools slot in between the building goals ---- */
function goal(w){
  const g=t=>{
    const C=COST[t],n=RK.reduce((a,k,i)=>a+Math.min(C[i],G.res[k]+G.bag[k]+ABOARD.cargo(k)),0),q=C.reduce((a,b)=>a+b,0),nm=TOOLS[t].n.toLowerCase();
    if(!short(t))return[`Make a ${nm}: Builder, then Tools`,100];
    if(n>=q)return[`Head home, then make a ${nm}`,100];
    return[`For a ${nm}: `+RK.map((k,i)=>C[i]?`${k} ${Math.min(C[i],G.res[k]+G.bag[k]+ABOARD.cargo(k))}/${C[i]}`:'').filter(Boolean).join(', '),n/q*100]
  };
  for(const k of KINDS)if(S[k]<TUNE.low&&!G.dev){
    return[k=='water'?'You need water. Go to the pod, or a water filter with power.':'You need food. Go to the pod, eat what you grew, or cut sea grapes.',S[k]*100]
  }
  if(G.dev)return null;
  if(!S.made.has('blade'))return g('blade');
  const lit=base.m.length&&POWER.grids.some(q=>q.rooms)&&!POWER.grids.some(q=>q.rooms&&!q.on);
  if(!lit)return null;
  if(!S.made.has('flask'))return g('flask');
  if(!base.it.some(q=>ITEMS[q.t].grow))return null;
  if(!base.it.some(q=>q.t=='filter'))return w('filter');
  if(!S.made.has('tin'))return g('tin');
  if(!LOOT.made.has('scooter')){
    const n=LOOT.pieces('scooter');
    if(n>1)return[`Make the hand scooter: ${LOOT.hint().toLowerCase().replace(' j',' J')}`,100];
    if(base.it.some(q=>q.t=='filter'))return[n?'Find the other half of the scooter plans at Outpost 7':'Swim northwest to Outpost 7. Someone left plans for a hand scooter.',n*50]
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
return{tip,model,podDrink,podEat,bench,TUNE,TOOLS,S,has,make,tool:t=>!!TOOLS[t],label,cut,verb,act,bite,take,step,slow,well,goal,dump,load,draw:grapes.draw,grapes:grapes.L}
})();
