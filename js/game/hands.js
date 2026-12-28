/* ---------- Bare hands: what you see while the dive scooter is put away ----------
   One hand carries the multitool, the other swims a breaststroke (STROKE); with empty hands both do. The scooter is a blueprint ('scooter' in js/loot.js), found at
   Outpost 7. The sandbox, dev mode and saves from before Dec 25 2026 have it from the start. */
const RIDE=LOOT.BP.find(b=>b.id=='scooter').name; // what the dive scooter is called: change it in js/loot.js
const hasScooter=()=>!G.story||G.dev||LOOT.made.has('scooter');
// owning it is one thing, holding it another: it is a tool in the quick slots. The sandbox always has it out
const scooterOut=()=>hasScooter()&&(!G.story||TOOLBAR.held=='scoot')&&!TOOLBAR.out()&&!UNDER.out;
const HANDS=(()=>{
const root=new T.Group,body=new T.Group,AT=[.47,-.27,-.9]; // AT: about where the elbow bends, so an arm swings from there
root.visible=false;
body.rotation.y=PI;
root.add(body);
cam.add(root);
function arm(s,o){
  const k=new Kit,g=new T.Group;
  ARMS.mk(k,{side:s,...o});
  for(const q of[-1,1])k.st([-.285+q*.07,.078,-.155],[-.285+q*.038,.078,-.035],.009,'#26343a',10); // the tool's handle
  const m=new T.Mesh(k.geo(),mHull);
  m.frustumCulled=false;
  m.position.set(-AT[0]*s,-AT[1],-AT[2]);
  g.position.set(AT[0]*s,AT[1],AT[2]);
  g.add(m);
  body.add(g);
  return{g,m}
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
  return{g,h,s}
}
const left=swimmer(1),bare=swimmer(-1); // bare: the right one with nothing in it
/* One breaststroke. When, where the wrist is (out, up, forward), how the forearm turns, how the hand turns on it
   (out, down, rolled so the palm faces out), and how curled the fingers are. */
const STROKE=[
  [0,.12,.17,.24,-.12,.02,0,.06,-.3,.1,.05], // stretched right out ahead, gliding
  [.12,.13,.175,.25,-.1,.02,.05,.08,-.28,.14,.04],
  [.27,.27,.175,.19,.1,.01,.25,.2,-.22,.3,.09], // palms turn out and catch the water
  [.47,.58,.14,-.01,.38,.02,.35,.2,-.1,.25,.16], // sweep wide
  [.63,.47,.05,-.24,.14,.05,.1,-.08,.2,.05,.26], // elbows bend, pull back
  [.77,.21,.045,-.26,-.22,-.02,-.05,-.1,-.02,-.08,.3], // hands come together under the chin
  [.89,.13,.12,.02,-.18,0,0,0,-.22,.05,.15] // and shoot forward again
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
  // the builder takes both hands off the scooter, and can be out indoors too
  const build=TOOLBAR.out(),own=scooterOut(),busy=beam.m.visible,on=D.on&&!ride&&!D.in&&(!D.dry||build)&&!D.sub;
  scoot.visible=on&&own;
  if(scoot.visible){
    // placed here, so it is never drawn before it is in your hands: right on your eyes it looked like a diving mask
    scoot.scale.setScalar(narrow?.82:1.12);
    scoot.position.set(-D.lx*.35,(narrow?-.4:-.42)+D.ly*.25+Math.sin(t*1.6)*.008,(narrow?-1.05:-1.02)-Math.min(.08,sp*.005));
    scoot.position.y-=FOOD.hand.up*.45;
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
  const c=place(left,t,ph,narrow);
  if(empty)place(bare,t,ph-.015,narrow);
  curl(c+(1-go)*.07*Math.sin(t*1.1),.09);
  // what it holds goes down while you eat with that hand
  right.g.position.y=AT[1]-FOOD.hand.up*.7;
  if(empty)bare.g.position.y-=FOOD.hand.up*.7;
  const a=ph*PI*2;
  right.g.rotation.set(.015*Math.sin(t*1.1)+(busy?0:go*.05*(1+Math.sin(a))),busy?-.06:go*.05*Math.sin(a),0,'YXZ');
  root.scale.setScalar(narrow?.82:1.12);
  root.position.set(-D.lx*.35,(narrow?-.36:-.4)+D.ly*.25+Math.sin(t*1.3)*.008,narrow?-1.02:-.98);
  root.rotation.set(.1-D.ly*.5,-D.lx*.7,-D.lx*.4);
  // indoors: smaller and closer looks the same, and stays out of the walls
  if(D.dry){root.scale.multiplyScalar(.4);root.position.multiplyScalar(.4)}
}
return{step,grip,root,at(u){ph=u;go=1}}
})();
