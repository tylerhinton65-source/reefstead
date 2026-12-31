/* ---------- Bare hands: what you see while the dive scooter is put away ----------
   One hand carries the multitool, the other swims a breaststroke (STROKE); with empty hands both do. The scooter is a blueprint ('scooter' in js/loot.js), found at
   Outpost 7. The sandbox, dev mode and saves from before Dec 25 2026 have it from the start. */
const RIDE=LOOT.BP.find(b=>b.id=='scooter').name; // what the dive scooter is called: change it in js/loot.js
const hasScooter=()=>!G.story||G.dev||LOOT.made.has('scooter');
// owning it is one thing, holding it another: it is a tool in the quick slots. The sandbox always has it out
const scooterOut=()=>hasScooter()&&(!G.story||TOOLBAR.held=='scoot')&&!TOOLBAR.out()&&!UNDER.out&&!BELOW.out;
const HANDS=(()=>{
const root=new T.Group,body=new T.Group,AT=[.47,-.27,-.9]; // AT: about where the elbow bends, so an arm swings from there
root.visible=false;
body.rotation.y=PI;
root.add(body);
cam.add(root);
function arm(s,o){
  const g=new T.Group,own=new Kit;
  ARMS.mk(own,{side:s,...o});
  for(const q of[-1,1])own.st([-.285+q*.07,.078,-.155],[-.285+q*.038,.078,-.035],.009,'#26343a',10); // what holds the tool
  const m=new T.Group;
  m.position.set(-AT[0]*s,-AT[1],-AT[2]);
  g.position.set(AT[0]*s,AT[1],AT[2]);
  const arm=new T.Mesh(own.geo(),mHull);
  arm.frustumCulled=false;
  m.add(arm);
  g.add(m);
  body.add(g);
  return{g,m,arm}
}
const right=arm(-1,{});
/* The swimming arms bend at the wrist and the fingers. Each hangs from its wrist, so a stroke says where the hand is
   and the forearm follows. Both share one hand, mirrored. */
const W=ARMS.WRIST,palm=(()=>{
  const k=new Kit;
  ARMS.mk(k,{side:1,open:true,part:'hand'});
  return weld(k.geo())
})();
const curl=ARMS.fingers(palm);
// corners in the same place with the same look become one, so there are fewer of them to move
function weld(g){
  const A=['position','normal','color','mk','uv'].map(n=>g.attributes[n]),out=A.map(()=>[]),at=new Map,ix=[];
  for(const i of g.index.array){
    const v=A.map(a=>[...a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)]),key=v.map(q=>q.map(n=>n.toFixed(4))).join();
    let n=at.get(key);
    if(n===undefined){
      at.set(key,n=at.size);
      v.forEach((q,j)=>out[j].push(...q))
    }
    ix.push(n)
  }
  const r=new T.BufferGeometry;
  ['position','normal','color','mk','uv'].forEach((n,j)=>r.setAttribute(n,new T.Float32BufferAttribute(out[j],A[j].itemSize)));
  r.setIndex(ix);
  return r
}
function swimmer(s){
  const k=new Kit,g=new T.Group,h=new T.Group,hand=new T.Mesh(palm,mHull);
  ARMS.mk(k,{side:s,open:true,part:'sleeve'});
  k.sp(.045,.47*s,-.27,-.9,'#2b4650');
  k.st([.47*s,-.27,-.9],[.57*s,-.52,-1.22],.045,'#2b4650',24); // the upper arm, or a long reach shows where the sleeve ends
  const m=new T.Mesh(k.geo(),mHull);
  m.position.set(-W[0]*s,-W[1],-W[2]);
  hand.position.set(-W[0]*s,-W[1],-W[2]);
  hand.scale.x=s;
  m.frustumCulled=hand.frustumCulled=false;
  h.scale.setScalar(1.13); // far from the eye they look small
  h.add(hand);
  g.add(m,h);
  body.add(g);
  return{g,h,s,m}
}
const left=swimmer(1),bare=swimmer(-1); // bare: the right one with nothing in it
/* ---- the hands you really see (js/handkit.js) ---- They come a moment after the game starts; until then, and with HANDKIT.off, it is the ones above.
   What is on them follows what you wear: LOOK 0 a swim shirt, 1 the wetsuit, 2 the thick one, 3 the suit of games without the survival rules */
const BIG=1.3,FLIP=new T.Quaternion(0,0,1,0),HERE=new T.Vector3;
const LOOK=[
  {suit:'#7fa3b8',under:'#5d8198',line:'#e6eeee',skin:1}, // a loose swim shirt, and nothing on your hands (Tyler, Dec 30 2026: "he can still have sleeves in the water")
  {suit:WARMKIT.SUITS.suit1.c,under:WARMKIT.SUITS.suit1.arm,line:WARMKIT.SUITS.suit1.line,glove:'#2b3f49'},
  {suit:WARMKIT.SUITS.suit2.arm,under:WARMKIT.SUITS.suit2.c,line:WARMKIT.SUITS.suit2.line,glove:'#27323a',thick:1},
  {suit:'#2f4d58',under:'#1f343d',line:'#f8653c',glove:'#34474f'}
];
let want=null; // for pictures: always this look
const looks=()=>want??(G.craft?GEAR.warm():3);
// the arm's line from the wrist on, for one side
const line=s=>ARMS.LINE.map(p=>new T.Vector3((p[0]-W[0])*s,p[1]-W[1],p[2]-W[2]));
const bump=(a,b,x)=>Math.exp(-((x-a)**2)/(b*b));
const roll=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a).multiply(FLIP),FIST=roll(PI/2-.08),HALF=roll(PI/5);
/* Where the hand goes to hold a tool by its handle, from the tool's own middle: the middle of the handle, less how far the closed fist is from the wrist */
const HANDLE=[0,-.108,-.064],REACH=[.002,.0,.085];
const HEM=.042; // where the swim shirt ends, just above the wrist
const EL=.72; // about where the elbow is on that line
function limb(s,hold,look){
  const o=new T.Group,own=new T.Group,q=LOOK[look],P=line(s);
  o.add(own);
  if(hold=='bar')own.position.set(0,.014,-.018); // so the bar lies across the palm, under the knuckles
  // narrow at the wrist, thick below the elbow
  // (Tyler, Dec 30 2026: "his arms are a little skinny")
  const thick=t=>mix(.0345,.0535,HANDKIT.ss(.01,.25,t))+.0125*bump(.38,.2,t)+.003*bump(EL,.06,t)+.014*HANDKIT.ss(EL,1,t);
  const fat=q.skin?.0045:q.thick?.0065:.0025;
  const c=[q.suit,q.under,q.line,q.glove||q.suit].map(k=>new T.Color(k)),dark=new T.Color('#12191d');
  let h;
  // the skin ends just inside the sleeve, and gets narrower there: it turns with the hand and must not poke through
  if(q.skin)h=HANDKIT.mk(s,{size:BIG,arm:{
    rings:12,
    pts:[P[0],P[1],P[1].clone().lerp(P[2],.3)].map(p=>new T.Vector3(-p.x,-p.y,p.z)),
    wide:(t,a)=>thick(t*.07)*(.94-.22*HANDKIT.ss(.5,.9,t))*(1+.1*Math.cos(a*2)*(1-t))
  }});
  // a glove goes on for a hand's breadth
  else h=HANDKIT.mk(s,{size:BIG*(q.thick?1.07:1.02),glove:true,arm:{rings:9,pts:P.slice(0,2).map(p=>new T.Vector3(-p.x,-p.y,p.z)),wide:()=>.031},tint:(k,p)=>{
    k.copy(c[3]).multiplyScalar(2);
    if(p.y>.004)k.lerp(dark,.55*HANDKIT.ss(.004,.012,p.y));
  }});
  own.add(HANDKIT.sleeve({pts:P,from:q.skin?HEM:0,rings:150,round:44,
    wide:(t,a)=>{
      let r=thick(t)+fat;
      // creases where it bends, and a soft ring for every quilted part
      const w=bump(.09,.05,t)*.0011+bump(EL,.1,t)*.0034;
      r+=w*(Math.pow(.5+.5*Math.sin(t*330+Math.sin(a*2+1)*1.5+Math.sin(a*3)*.7),2)-.4);
      // the shirt is loose: soft folds, and a hem
      if(q.skin)r+=.0022*Math.sin(t*46+Math.sin(a+t*9)*2.2)*HANDKIT.ss(.06,.14,t)+.0016*(1-HANDKIT.ss(HEM+.008,HEM+.011,t))-.004*(1-HANDKIT.ss(HEM,HEM+.002,t));
      if(q.thick)r+=.0062*(Math.pow(Math.abs(Math.sin(t*PI*17)),.55)-.6);
      return r
    },
    tint:(k,t,a)=>{
      // a lighter outside, a darker inside, and a line between the two
      const x=Math.cos(a)*s,e=Math.abs(x-.32);
      k.copy(x>.32?c[0]:c[1]).multiplyScalar(1.7);
      if(e<.07)k.copy(c[2]);
      if(!q.skin&&(t>.3&&t<.335||t>.345&&t<.353))k.copy(c[2]);
      if(q.skin&&t>HEM+.008&&t<HEM+.0105)k.multiplyScalar(.6);
      if(q.thick&&Math.abs(Math.sin(t*PI*17))<.09)k.multiplyScalar(.6)
    }}))
  const put=(k,to)=>{
    if(!k.cur.p.length)return;
    const m=new T.Mesh(k.geo(),mHull);
    m.position.set(-W[0]*s,-W[1],-W[2]);
    m.frustumCulled=false;
    to.add(m)
  };
  let k=new Kit;
  ARMS.mk(k,{side:s,part:'trim',bare:q.skin,out:.0035+fat,...!q.skin&&{suit:q.suit,trim:q.line,glove:q.glove}});
  put(k,own);
  // the strap of the wrist computer
  if(s<0)own.add(HANDKIT.sleeve({pts:P,from:.082,to:.12,rings:10,round:40,
    wide:(t,a)=>thick(t)+fat+(q.thick?.004:q.skin?.0035:.002)+.0022*Math.sin((t-.082)/.038*PI)**.35,
    tint:(c,t)=>c.set('#1c272c').multiplyScalar(Math.abs(t-.101)<.004?2.6:1.5)}));
  if(hold=='bar'){
    k=new Kit;
    k.cap(.0165,.112,s*.283,.078,-.155,'#161d20',0,0,0,PI/2);
    k.cy(.0215,.0215,.01,s*.352,.078,-.155,q.skin?'#f8653c':q.line,0,24,0,0,PI/2);
    k.cy(.0235,.0235,.012,s*.222,.078,-.155,'#aebfc4',0,24,0,0,PI/2);
    put(k,o)
  }
  h.hold(hold=='handle'?'bar':hold);
  h.squeeze(1);
  if(hold=='handle'){
    // a fist round something upright: thumb on top, and the arm turns half of the way with it
    own.position.set(0,0,0);
    h.place(HERE,FIST,HALF)
  }else h.place(HERE,FLIP,FLIP);
  own.add(h);
  o.hand=h;
  return o
}
let kit=null,wore=-1;
function away(){
  for(const g of kit){
    g.removeFromParent();
    g.traverse(m=>{
      if(m.geometry)m.geometry.dispose();
      if(m.skeleton)m.skeleton.dispose()
    })
  }
  kit=null
}
function dress(){
  if(HANDKIT.get()<1){
    if(kit)away();
    wore=-1
  }else if(wore!=looks()){
    if(kit)away();
    wore=looks();
    const L=limb(1,'swim',wore),R=limb(-1,'swim',wore),tool=limb(-1,'handle',wore),a=limb(1,'bar',wore),b=limb(-1,'bar',wore);
    left.g.add(L);
    bare.g.add(R);
    tool.position.copy(right.m.position).add(grip.position);
    HANDLE.forEach((x,i)=>tool.position.setComponent(i,tool.position.getComponent(i)+x-REACH[i]));
    right.g.add(tool);
    a.position.set(W[0],W[1],W[2]);
    b.position.set(-W[0],W[1],W[2]);
    scootArms(a,b);
    kit=[L,R,tool,a,b]
  }
  const on=!kit;
  for(const o of[left.m,left.h,bare.m,bare.h,right.arm,scoot.userData.arms])o.visible=on
}
const scootArms=(...L)=>scoot.userData.m.add(...L);
const turned=new T.Quaternion;
/* One breaststroke. When, where the wrist is (out, up, forward), how the forearm turns, how the hand turns on it
   (out, down, rolled so the palm faces out), and how curled the fingers are. */
const STROKE=[
  [0,.138,.17,.24,-.12,.02,0,.06,-.3,.1,.05], // stretched right out ahead, gliding
  [.12,.145,.175,.25,-.1,.02,.05,.08,-.28,.14,.04],
  [.27,.27,.175,.19,.1,.01,.25,.2,-.22,.3,.09], // palms turn out and catch the water
  [.47,.58,.14,-.01,.38,.02,.35,.2,-.1,.25,.16], // sweep wide
  [.63,.47,.05,-.24,.14,.05,.1,-.08,.2,.05,.26], // elbows bend, pull back
  [.77,.21,.045,-.26,-.22,-.02,-.05,-.1,-.02,-.08,.3], // hands come together under the chin
  [.89,.145,.12,.02,-.18,0,0,0,-.22,.05,.15] // and shoot forward again
];
const REST=[.31,.085,-.08,.08,0,.08,0,-.04,.12,.26],pose=new Array(10);
// a smooth line through the rows above, round and round
function stroke(u,o){
  u-=Math.floor(u);
  const n=STROKE.length,row=i=>STROKE[(i+n)%n],when=i=>row(i)[0]+Math.floor(i/n);
  let i=n-1;
  while(i&&STROKE[i][0]>u)i--;
  const t0=when(i),t1=when(i+1),d=t1-t0,x=(u-t0)/d,x2=x*x,x3=x2*x;
  for(let j=1;j<11;j++){
    const a=row(i)[j],b=row(i+1)[j],ma=(b-row(i-1)[j])/(t1-when(i-1)),mb=(row(i+2)[j]-a)/(when(i+2)-t0);
    o[j-1]=a*(2*x3-3*x2+1)+ma*d*(x3-2*x2+x)+b*(3*x2-2*x3)+mb*d*(x3-x2)
  }
}
function place(a,t,u,narrow){
  const o=pose,s=a.s,w=t*1.25+(s<0?.5:0);
  stroke(u,o);
  for(let j=0;j<10;j++)o[j]=mix(REST[j],o[j],go);
  const idle=1-go; // resting hands keep sculling a little
  o[0]+=idle*.022*Math.sin(w);
  o[1]+=idle*.012*Math.cos(w*.8);
  o[2]+=idle*.012*Math.cos(w);
  o[8]+=idle*.16*Math.cos(w);
  if(narrow)o[2]-=Math.max(0,o[2]+.05)*.6; // a tall screen sees more of the arm, so it reaches less far
  a.g.position.set(s*(narrow?o[0]*.62+.05:o[0]),o[1],o[2]);
  a.g.rotation.set(o[4],o[3]*s,o[5]*s,'YXZ');
  a.h.rotation.set(o[7],o[6]*s,o[8]*s,'YXZ');
  return o[9]
}
const grip=new T.Group; // the multitool hangs here
grip.position.set(-.285,.078,.055);
right.m.add(grip);
let ph=0,go=0; // ph counts strokes, go is 0 at rest and 1 swimming
function step(dt,t,sp,narrow){
  dress();
  // the builder takes both hands off the scooter, and can be out indoors too
  const build=TOOLBAR.out()||TOOLBAR.held=='seeds',own=scooterOut(),busy=beam.m.visible,on=D.on&&!ride&&!D.in&&(!D.dry||build)&&!D.sub&&!NAP.on;
  scoot.visible=on&&own;
  if(scoot.visible){
    // placed here, so it is never drawn before it is in your hands: right on your eyes it looked like a diving mask
    scoot.scale.setScalar(narrow?.82:1.12);
    scoot.position.set(-D.lx*.35,(narrow?-.4:-.42)+D.ly*.25+Math.sin(t*1.6)*.008,(narrow?-1.05:-1.02)-Math.min(.08,sp*.005));
    scoot.rotation.set(.1-D.ly*.5,-D.lx*.7,-D.lx*.5)
  }
  root.visible=on&&!own;
  if(!root.visible)return;
  const empty=G.story&&!build&&TOOLBAR.held=='none';
  right.g.visible=!empty;
  bare.g.visible=empty;
  // backing up is not a full stroke
  const ahead=D.v.z*Math.cos(D.yaw)+D.v.x*Math.sin(D.yaw)<.6;
  if(go<.03)ph=.77; // the first stroke starts by reaching out
  go=mix(go,clamp(sp/3,0,1)*(ahead?1:.3),Math.min(1,dt*3));
  ph+=dt*(.2+.27*clamp(sp/4,0,1.25));
  const c=place(left,t,ph,narrow),cb=empty?place(bare,t,ph-.015,narrow):0,ease=(1-go)*.07*Math.sin(t*1.1);
  if(kit)[[left,c],[bare,cb]].forEach(([a,c],i)=>{
    kit[i].hand.blend('swim','fist',(c+ease)*.32);
    kit[i].hand.place(HERE,turned.setFromEuler(a.h.rotation).multiply(FLIP),FLIP)
  });
  else curl(c+(1-go)*.07*Math.sin(t*1.1),.09);
  right.g.position.y=AT[1];
  const a=ph*PI*2;
  right.g.rotation.set(.015*Math.sin(t*1.1)+(busy?0:go*.05*(1+Math.sin(a))),busy?-.06:go*.05*Math.sin(a),0,'YXZ');
  root.scale.setScalar(narrow?.82:1.12);
  root.position.set(-D.lx*.35,(narrow?-.36:-.4)+D.ly*.25+Math.sin(t*1.3)*.008,narrow?-1.02:-.98);
  root.rotation.set(.1-D.ly*.5,-D.lx*.7,-D.lx*.4);
  // indoors: smaller and closer looks the same, and stays out of the walls
  if(D.dry){root.scale.multiplyScalar(.4);root.position.multiplyScalar(.4)}
}
return{step,grip,root,get holds(){return!!kit},wear(n){want=n},at(u){ph=u;go=1}}
})();
