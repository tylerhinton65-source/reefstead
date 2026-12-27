/* ---------- Bare hands: what you see while the dive scooter is put away ----------
   One hand carries the multitool, the other swims. The scooter is a blueprint ('scooter' in js/loot.js), found at
   Outpost 7. The sandbox, dev mode and saves from before Dec 25 2026 have it from the start. */
const hasScooter=()=>!G.story||G.dev||LOOT.made.has('scooter');
// owning it is one thing, holding it another: it is a tool in the quick slots. The sandbox always has it out
const scooterOut=()=>hasScooter()&&(!G.story||TOOLBAR.held=='scoot')&&!TOOLBAR.out();
const HANDS=(()=>{
const root=new T.Group,body=new T.Group,AT=[.47,-.27,-.9]; // AT: about where the elbow bends, so an arm swings from there
root.visible=false;
body.rotation.y=PI;
root.add(body);
cam.add(root);
function arm(s,o){
  const k=new Kit,g=new T.Group;
  ARMS.mk(k,{side:s,...o});
  if(!o.open)for(const q of[-1,1])k.st([-.285+q*.07,.078,-.155],[-.285+q*.038,.078,-.035],.009,'#26343a',10); // the tool's handle
  const m=new T.Mesh(k.geo(),mHull);
  m.frustumCulled=false;
  m.position.set(-AT[0]*s,-AT[1],-AT[2]);
  g.position.set(AT[0]*s,AT[1],AT[2]);
  g.add(m);
  body.add(g);
  return{g,m}
}
const right=arm(-1,{}),left=arm(1,{open:true}),bare=arm(-1,{open:true}); // bare: the right one with nothing in it
const grip=new T.Group; // the multitool hangs here
grip.position.set(-.285,.078,.055);
right.m.add(grip);
let ph=0,go=0;
function step(dt,t,sp,narrow){
  // the builder takes both hands off the scooter, and can be out indoors too
  const build=TOOLBAR.out(),own=scooterOut(),busy=beam.m.visible,on=D.on&&!ride&&!D.in&&(!D.dry||build)&&!D.sub;
  scoot.visible=on&&own;
  root.visible=on&&!own;
  if(!root.visible)return;
  const empty=G.story&&!build&&TOOLBAR.held=='none';
  right.g.visible=!empty;
  bare.g.visible=empty;
  go=mix(go,clamp(sp/3,0,1),Math.min(1,dt*3));
  ph+=dt*(1+go*2.6);
  // out and back like a breaststroke: a quick pull, a slow reach
  const a=ph+.55*Math.sin(ph),out=.5-.5*Math.cos(a),pull=Math.sin(a);
  left.g.rotation.set(mix(.16+.02*Math.sin(t),.02+.2*Math.max(0,pull),go),mix(.05,-.12+out*.75,go),go*pull*-.35,'YXZ');
  right.g.rotation.set(.015*Math.sin(t*1.1)+(busy?0:go*.05*(1+Math.sin(a))),busy?-.06:go*.05*Math.sin(a),0,'YXZ');
  bare.g.rotation.set(left.g.rotation.x,-left.g.rotation.y,-left.g.rotation.z,'YXZ');
  root.scale.setScalar(narrow?.82:1.12);
  root.position.set(-D.lx*.35,(narrow?-.36:-.4)+D.ly*.25+Math.sin(t*1.3)*.008,narrow?-1.02:-.98);
  root.rotation.set(.1-D.ly*.5,-D.lx*.7,-D.lx*.4);
  // indoors: smaller and closer looks the same, and stays out of the walls
  if(D.dry){root.scale.multiplyScalar(.4);root.position.multiplyScalar(.4)}
}
return{step,grip,root}
})();
