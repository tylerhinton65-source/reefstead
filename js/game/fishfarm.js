/* ---------- The fish farm ----------
   A round net pen on the sea floor that raises fish for the kitchen. Nobody hunts: the pen feeds the fish, they grow,
   and when they are big enough you or a colonist brings in the catch. What you bring in goes in your backpack, to grill in a kitchen (food.js);
   a colonist takes it to the stores.
   A few young ones always stay behind, so the next batch starts by itself. Nothing is ever lost: without power
   they only grow slowly, and a finished batch waits for you.
   How grown a batch is sits in `age`, which base.js already saves for every item. */
const FISHFARM=(()=>{
const TIME=420,CATCH=10,SLOW=1/3;         // seconds for a batch with power, fish in a batch, and how fast it goes without power
const LEG=1.7,BOT=.55,TOP=3.7,RAD=2.8;   // the legs reach this far under it, and the net runs from BOT to TOP
const EACH=coarse?9:18,PENS=6,SEEN=55;   // fish in a pen, pens drawn with fish at once, and from how far
const MEAL=40;                           // seconds between feedings
const S=Math.sin,C=Math.cos,TAU=PI*2,NET='#3b6a6b',{HUL,STL,DRK,COR,AMB,LIM}=MODELS.C;

/* ---- the pen ---- */
function pen(k){
  const on=(a,r,y)=>[S(a)*r,y,C(a)*r],posts=8;
  // the frame: posts on feet, a deck ring below and a fat float ring on top
  k.to(RAD,.1,0,BOT,0,STL);
  k.to(RAD,.17,0,TOP,0,COR);
  for(let i=0;i<posts;i++){
    const a=(i+.5)/posts*TAU,[x,,z]=on(a,RAD+.06,0);
    k.st([x,-LEG,z],[x,TOP,z],.075,HUL,12);
    k.cy(.2,.26,.12,x,.03,z,DRK,0,16);
    k.sp(.13,x,TOP+.17,z,HUL,0,1,1,1,12);
    // white bands on the float
    k.add(new T.TorusGeometry(RAD,.178,8,5,.2).rotateZ(-.1),'#f4f1ea',0,k.m(0,TOP,0,PI/2,0,a+PI/posts))
  }
  // the net: strands leaning both ways, then a roof and a floor of the same
  const n=26;
  for(let i=0;i<n;i++)for(const s of[-1,1]){
    const a=i/n*TAU,steps=4,turn=s*TAU/n*3;
    for(let j=0;j<steps;j++){
      const y=t=>mix(BOT,TOP,t/steps);
      k.st(on(a+turn*j/steps,RAD-.03,y(j)),on(a+turn*(j+1)/steps,RAD-.03,y(j+1)),.011,NET,4)
    }
    if(s>0){
      k.st(on(a,RAD-.03,TOP),on(a,1.55,TOP+.62),.011,NET,4);
      k.st(on(a,1.55,TOP+.62),on(a,.4,TOP+.86),.011,NET,4);
      if(i%2)k.st(on(a,RAD-.03,BOT),on(a,.3,BOT),.014,NET,4)
    }
  }
  for(const[r,y]of[[2.2,TOP+.33],[1.55,TOP+.62],[.95,TOP+.75],[2,BOT],[1.1,BOT]])k.to(r,.013,0,y,0,NET);
  // the feeder: a mast through the middle, a round hopper on top and a spreader inside
  k.cy(.1,.13,TOP+.9-BOT+.5,0,(TOP+.9+BOT-.5)/2,0,HUL,0,18);
  k.la([[0,.0],[.2,.02],[.46,.36],[.52,.5],[.52,.86],[.46,1],[.2,1.12],[0,1.14]],0,TOP+.72,0,HUL,0,32,21);
  k.cy(.535,.535,.1,0,TOP+1.3,0,COR,0,32);
  k.cy(.12,.12,.08,0,TOP+1.88,0,DRK,0,16);
  k.lamp(0,TOP+1.98,0,LIM,1.6);
  k.lamp(0,TOP-.35,0,AMB,2.2);
  // the hatch in the net where the catch comes out, and a basket under it
  k.at(0,0,RAD,0,()=>{
    k.to(.62,.07,0,1.75,.02,COR,0,0);
    k.gl(new T.CylinderGeometry(.58,.58,.03,28),k.m(0,1.75,.02,PI/2));
    for(const a of[0,PI/2])k.add(new T.CylinderGeometry(.028,.028,1.16,8),STL,0,k.m(0,1.75,.03,0,0,a));
    k.rb(1.5,.12,.72,.05,0,.72,.42,STL,0,0,18);
    for(const s of[-1,1])k.st([s*.62,.7,.68],[s*.62,-LEG,.68],.05,STL,8);
    k.fine(()=>{
      k.to(.2,.022,0,1.75,.08,DRK,0,0);
      for(const s of[-1,1])k.rb(.12,.2,.07,.03,s*.62,1.75,.05,DRK);
      // the basket
      for(let i=0;i<12;i++){const a=i/12*TAU;k.st([S(a)*.24-.36,.79,C(a)*.2+.45],[S(a)*.3-.36,1.12,C(a)*.25+.45],.014,'#c99a55',5)}
      for(const[r,y]of[[.25,.8],[.275,.95],[.3,1.12]])k.add(new T.TorusGeometry(r,.02,6,24),'#b98350',0,k.m(-.36,y,.45,PI/2,0,0,1,.84,1));
      // a small screen with a fish on it
      k.st([.45,.76,.45],[.45,1.22,.45],.03,STL,8);
      k.rb(.42,.28,.06,.03,.45,1.32,.45,DRK);
      k.bx(.36,.22,.01,.45,1.32,.485,'#0f3b45',.5);
      k.sp(.055,.43,1.32,.49,LIM,.9,1.5,.7,.1,10);
      k.add(new T.CircleGeometry(.045,3),LIM,.9,k.m(.525,1.32,.494,0,0,PI))
    })
  })
}
ROOMS.ITEMS.fishfarm={n:'Fish farm',w:6.1,d:6.1,h:4.6,out:1,round:1,legs:1.6,mk:pen,dyn:[{
  // the spreader turns slowly
  mk(k){
    k.cy(.26,.3,.09,0,0,0,COR,0,24);
    for(let i=0;i<4;i++){const a=i/4*TAU;k.st([S(a)*.2,0,C(a)*.2],[S(a)*.62,-.06,C(a)*.62],.035,STL,8);k.sp(.06,S(a)*.64,-.06,C(a)*.64,DRK,0,1,1,1,10)}
  },
  an(o,t){o.position.y=2.75;o.rotation.y=t*.5}
}]};
COST.fishfarm=[16,10,2];
TABS.farm.splice(TABS.farm.indexOf('farmdome')+1,0,'fishfarm');

/* ---- the fish: one mesh for every pen ---- */
const fish=(()=>{
  const k=new Kit;
  fishShape(k,'#ef8f78',1,{tall:1.3,stripe:'#ffe3d2',hi:1});
  const im=new T.InstancedMesh(k.geo(),mFish,EACH*PENS);
  im.frustumCulled=false;
  im.count=0;
  scene.add(im);
  return im
})();
const beat=strokes(fish,EACH*PENS);
const o=new T.Matrix4,e=new T.Euler(0,0,0,'YXZ'),r=new T.Quaternion,p=new T.Vector3,size=new T.Vector3;
const grown=q=>clamp((q.age||0)/TIME,0,1),frac=x=>x-Math.floor(x);
const isFarm=q=>q.t=='fishfarm',ready=q=>isFarm(q)&&(q.age||0)>=TIME;
function school(q,n,t){
  const s=mix(.17,.4,grown(q)),x=(t+Math.abs(q.x*7+q.z*3))%MEAL,meal=POWER.on(q)?ss(0,2.5,x)*ss(11,8,x):0;
  for(let i=0;i<EACH;i++){
    const a=t*.33+i*TAU*.618,sway=S(t*.4+i*2.1),R=mix(1.15+1.05*frac(i*.37)+sway*.16,.85+.5*frac(i*.37),meal);
    p.set(q.x+S(a)*R,q.y+mix(BOT+.6+2*frac(i*.618)+S(t*.5+i*1.7)*.2,2.25+.35*sway,meal*.8),q.z+C(a)*R);
    // round the mast, nose a little inward while they eat
    e.set(-C(t*.5+i*1.7)*.1,a+PI/2+meal*.35,-.08);
    fish.setMatrixAt(n+i,o.compose(p,r.setFromEuler(e),size.setScalar(s*(.88+.24*frac(i*.73)))));
    beat.setXYZ(n+i,(t*(5+meal*4)+i*1.9)%(4*PI),.45+meal*.35,.1)
  }
  if(meal>.5&&!D.dry&&R()<.06)bubble(q.x,q.y+2.7,q.z,1,.5)
}
function step(t){
  let n=0;
  for(const q of base.it){
    if(!isFarm(q)||n>=EACH*PENS||cam.position.distanceTo(q.g.position)>SEEN)continue;
    ball.center.set(q.x,q.y+2,q.z);
    ball.radius=4;
    if(!viewF.intersectsSphere(ball))continue;
    school(q,n,t);
    n+=EACH
  }
  fish.count=n;
  fish.visible=n>0;
  if(n)beat.needsUpdate=fish.instanceMatrix.needsUpdate=true
}

/* ---- raising them ---- */
function grow(s){
  for(const q of base.it)if(isFarm(q)){
    q.age=Math.min(TIME,(q.age||0)+s*(POWER.on(q)?1:SLOW));
    q.st=ready(q)?3:0
  }
}
// who: the colonist who brings them in, or nobody when it is you
function collect(q,who){
  if(!ready(q))return;
  if(!who&&G.story)FOOD.give('fish',CATCH);
  else FOOD.bring('fish',CATCH);
  q.age=0;
  q.st=0;
  // only what you bring in yourself gets a message
  if(!who){
    if(!G.story)got(`+${CATCH} food`);
    SOUND.pick();
    bubble(q.x+S(q.r)*3.3,q.y+1.4,q.z+C(q.r)*3.3,D.dry?0:8)
  }
  resHud();
  save()
}
const verb=q=>!isFarm(q)?'':ready(q)?'Bring in the fish':'Check the fish';
const text=q=>ready(q)?`The fish are ready: ${CATCH} of them. A colonist on the Farm job brings them in too.`:
  `The fish are ${Math.floor(grown(q)*100)}% grown. A batch is ${CATCH} fish, and the next one starts by itself.`+(POWER.on(q)?'':' There is no power, so they grow slowly.');
return{step,grow,collect,verb,text,ready,isFarm,fish,TIME,CATCH}})();
