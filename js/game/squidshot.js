/* ---------- The squid in the sand, a short film of its own ----------
   For YouTube (Tyler, Jan 1 2027: "New squid is REALLY DOPE I LOVE IT!"). A piece of sand, closer, and it has a gold eye. It flares red
   and swims off. Players call it the squid, in the code it is the octopus (shy.js). 0 in the film camera films it wide, together with the
   trailer's new shots, and clips.js has it upright. */
{
const V3=(...a)=>new T.Vector3(...a),ease=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
const RED=8.2,GO=10,SIDE=.9; // when it flares up, when it leaves, and how far round from its face the camera comes in (its eye is there)
const SAND=new T.Color('#b39d70');
const spot=({x,z,y,a})=>(f,s,u=0)=>V3(x+Math.sin(a)*f+Math.cos(a)*s,y+u,z+Math.cos(a)*f-Math.sin(a)*s); // metres on, to the left, and up
// Open, level sand with a coral garden behind it, and a free way out to the left. The camera looks along `a`. The best few, one from each garden
function places(){
  const all=[];
  for(const g of OASES.samples(12).filter(g=>g.id=='sands')){
    let best=null,most=-1e9;
    for(let a=0;a<6.28;a+=.26)for(const far of[9.2,11.2,13.2]){
      // a step in front of the nearest coral, so there is only sand round its head
      const x=g.x-Math.sin(a)*far,z=g.z-Math.cos(a)*far,y=H(x,z),at=spot({x,z,y,a});
      if(y>40||!SHY.sandy(x,z))continue;
      let v=0;
      for(const[f,s,w]of[[-5,0,2],[-3.5,0,3],[-2.2,0,4],[-1,-1.2,3],[1.2,0,4],[2.2,0,2],[0,1.3,4],[0,-1.3,4],[-1,2.5,2],[0,4,1],[1,6,1],[2,9,.6],[2,13,.6]]){
        const p=at(f,s),h=H(p.x,p.z);
        v-=w*(Math.abs(h-y)*1.2+Math.max(0,AROUND.top(p.x,p.z,.8)-h)*2+(SHY.sandy(p.x,p.z)?0:.8))
      }
      if(v>most){most=v;best={x,z,y,a,v}}
    }
    if(best)all.push(best)
  }
  return all.sort((p,q)=>q.v-p.v).slice(0,5)
}
// how much is really drawn between the camera and where it will sit, and on the sand under its arms and behind its head
const blocked=at=>{
  let n=0;
  for(const q of[[-5,-.5,2.5],[-3,-.35,1.3],[-1.9,-.1,.7]])n+=SHOTS.inView(at(...q),at(0,0,.35),.9,.95);
  for(const[f,s]of[[0,0],[1.1,0],[1.1,.8],[1.1,-.8],[0,1.1],[0,-1.1],[-1,.7],[-1,-.7],[2,0],[2,-.9]]){
    const p=at(f,s);
    p.y=sandAt(p.x,p.z)+.14;
    n+=SHOTS.inView(p.clone().setY(p.y+2),p,.25,0)
  }
  return n
};
SHOTS.LIST.push({no:21,next:1,name:'The squid in the sand',sec:15.5,loose:1,fov:44,async set(){
  SHOTS.plain(.42);
  const o=SHY.octo;
  let q,at,from,least=99;
  const sit=()=>{
    D.p.copy(from);
    D.yaw=q.a+PI;
    D.pit=-.55
  };
  o.on=false;
  let best;
  for(const s of places()){
    q=s;
    from=spot(s)(-4.9,-.5,3.4);
    await SHOTS.settle(4,sit);
    for(const[f,l]of[[0,0],[-.8,0],[-1.6,0],[-2.4,0],[-.8,1.2],[-1.6,1.2],[-.8,-1.2],[-1.6,-1.2]]){
      const p=spot(s)(f,l),c={x:p.x,z:p.z,y:sandAt(p.x,p.z),a:s.a},n=blocked(spot(c));
      if(n<least){least=n;best=c}
    }
    if(!least)break
  }
  q=best;
  at=spot(q);
  from=at(-4.9,-.5,3.4);
  this.least=least;
  await SHOTS.settle(5,sit);
  const{x,z,a}=q;
  o.sand=SAND;
  o.seat(x,z);
  o.cue={yaw:a+PI-SIDE,red:0,quick:3};
  o.yaw=o.cue.yaw;
  await SHOTS.settle(3,sit);
  const P=new T.CatmullRomCurve3([from,at(-3.1,-.35,1.7),at(-1.85,-.1,.68),at(-1.12,.02,.47)],false,'centripetal');
  const L=new T.CatmullRomCurve3([at(.3,0,.1),at(0,0,.15),at(0,-.06,.3),at(0,-.13,.37)]);
  const c=V3(),look=V3(),want=V3();
  let last=0;
  this.out=at(12,-34);
  this.pose=t=>{
    const k=ease(0,7.4,t),dt=clamp(t-last,0,.1);
    last=t;
    if(t<GO){
      P.getPointAt(k,c);
      L.getPoint(k,look);
      // it starts back a little when the colour comes
      const b=ease(RED,RED+.7,t)*.55;
      c.addScaledVector(want.copy(from).sub(c).normalize(),b*.9);
      c.y+=b*.05
    }else{
      // after it, low, so the undersides of the arms show, and then it is left to go
      const q=ease(GO,GO+1.5,t)*(1-ease(GO+4.4,GO+5.4,t));
      want.copy(o.p).sub(c);
      const d=want.length(),w=(d-1.9)*q*4;
      c.addScaledVector(want.normalize(),w*dt);
      c.y+=Math.max(0,Math.max(H(c.x,c.z)+.45,Math.min(AROUND.top(c.x,c.z,.4)+.5,o.p.y-.35))-c.y)*(1-Math.exp(-dt*6));
      c.y=Math.max(c.y,H(c.x,c.z)+.4);
      look.lerp(want.copy(o.p).addScaledVector(o.v,.03),1-Math.exp(-dt*10))
    }
    return SHOTS.aimed(c,look)
  }
},each(t){
  const o=SHY.octo;
  SHOTS.hold(.42);
  o.stay=60;
  if(t>=RED&&o.cue)o.cue.red=1,o.cue.quick=5;
  if(t>=GO&&!this.gone){
    this.gone=1;
    o.cue=null;
    o.flee(cam.position);
    o.to.copy(this.out).setY(H(this.out.x,this.out.z));
    o.v.copy(this.out).sub(o.p).setY(0).normalize().multiplyScalar(1.5).setY(1.6)
  }
},after(){
  torch.intensity=0;
  if(cam.fov!=this.fov){
    cam.fov=this.fov;
    cam.updateProjectionMatrix()
  }
}})
}
