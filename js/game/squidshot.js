/* ---------- The squid in the sand, a short film of its own ----------
   For YouTube (Tyler, Jan 1 2027: "New squid is REALLY DOPE I LOVE IT!"). A piece of sand, closer, and it has a gold eye. It flares red
   and swims off. Players call it the squid, in the code it is the octopus (shy.js). 0 in the film camera films it wide, together with the
   trailer's new shots, and clips.js has it upright. */
{
const V3=(...a)=>new T.Vector3(...a),ease=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
const RED=8.2,GO=10,SIDE=.9; // when it flares up, when it leaves, and how far round from its face the camera comes in (its eye is there)
const WAY=[[.33,-.94],[0,-1],[.64,-.77]]; // which way it may leave: on, and to the left
const SAND=new T.Color('#b39d70');
const spot=({x,z,y,a})=>(f,s,u=0)=>V3(x+Math.sin(a)*f+Math.cos(a)*s,y+u,z+Math.cos(a)*f-Math.sin(a)*s); // metres on, to the left, and up
// Open, level sand with a coral garden behind it, and a free way out to the left. The camera looks along `a`. The best few, one from each garden
const places=()=>{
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
  return all.sort((p,q)=>q.v-p.v).slice(0,7)
};
/* Everything drawn that stands around a place, as points: [x, height over the sand, z]. A look along a few lines went between the
   branches of a sea fan, and the film of Jan 1 2027 had two of them in front of the squid. Fish don't count, and neither does what
   the effect itself moves about (grass and shells). */
const LOOSE=new Set([mFish,mFern,mShell,mPasture,mPastureFar]);
const around=(c,R)=>{
  const out=[],seen=new Set,M=new T.Matrix4,O=V3(),A=V3(),B=V3(),C=V3(),p=V3();
  const put=q=>{
    if(Math.hypot(q.x-c.x,q.z-c.z)>R)return;
    // one for each box of 25 cm is enough
    const k=(Math.round((q.x-c.x)*4)+200)*160000+(Math.round((q.z-c.z)*4)+200)*400+Math.round(q.y*4)+400;
    if(seen.has(k))return;
    seen.add(k);
    const u=q.y-H(q.x,q.z);
    if(u>.16&&u<9)out.push(q.x,u,q.z)
  };
  scene.traverseVisible(o=>{
    if(!o.isMesh||o.isSkinnedMesh||LOOSE.has(o.material)||o.material.transparent||!o.geometry.attributes.position)return;
    const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,many=o.isInstancedMesh?o.count:1;
    if(!g.boundingSphere)g.computeBoundingSphere();
    for(let k=0;k<many;k++){
      M.copy(o.matrixWorld);
      if(o.isInstancedMesh){
        o.getMatrixAt(k,M);
        M.premultiply(o.matrixWorld)
      }
      O.copy(g.boundingSphere.center).applyMatrix4(M);
      if(!(O.distanceTo(c)<R+g.boundingSphere.radius*M.getMaxScaleOnAxis()))continue;
      for(let i=0;i<n;i+=3){
        A.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);
        B.fromBufferAttribute(P,I?I.getX(i+1):i+1).applyMatrix4(M);
        C.fromBufferAttribute(P,I?I.getX(i+2):i+2).applyMatrix4(M);
        put(A);
        put(p.copy(A).add(B).multiplyScalar(.5));
        put(p.copy(A).add(C).multiplyScalar(.5));
        put(p.copy(B).add(C).multiplyScalar(.5))
      }
    }
  });
  return out
};
// the ways the film takes, as [from, to, how wide], each [on, to the left, up]: its seat, the camera coming in and what it sees, and both swimming off
const ways=(f,l)=>[[[0,0,.3],[0,0,.9],1.5],[[1,0,.5],[1,0,1],1.1],[[-4.9,-.5,3.4],[-3.1,-.35,1.7],.7],[[-3.1,-.35,1.7],[-1,0,.5],.6],
  [[-4.9,-.5,3.4],[0,0,.4],.8],[[-3.1,-.35,1.7],[0,0,.5],.8],[[-1.6,-.3,.6],[1,-3,1.3],1.1],[[0,0,1],[f*16,l*16,3.4],1.6],[[-.8,-1,.9],[f*13,l*13,2.4],1.2]];
const blocked=(q,pts,W)=>{
  let n=0;
  const S=Math.sin(q.a),C=Math.cos(q.a);
  for(let i=0;i<pts.length;i+=3){
    const dx=pts[i]-q.x,dz=pts[i+2]-q.z,f=dx*S+dz*C,l=dx*C-dz*S,u=pts[i+1];
    for(const[a,b,r]of W){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],k=clamp(((f-a[0])*x+(l-a[1])*y+(u-a[2])*z)/(x*x+y*y+z*z),0,1);
      if((f-a[0]-x*k)**2+(l-a[1]-y*k)**2+(u-a[2]-z*k)**2<r*r){n++;break}
    }
  }
  return n
};
SHOTS.LIST.push({no:21,next:1,name:'The squid in the sand',sec:15.5,loose:1,fov:44,async set(){
  SHOTS.plain(.42);
  const o=SHY.octo;
  let q,at,from,best,least=1e9;
  const sit=()=>{
    D.p.copy(from);
    D.yaw=q.a+PI;
    D.pit=-.55
  };
  o.on=false;
  for(const s of places()){
    q=s;
    from=spot(s)(-4.9,-.5,3.4);
    await SHOTS.settle(4,sit);
    const pts=around(V3(s.x,s.y,s.z),24);
    for(let f=1.6;f>-5;f-=.8)for(let l=-3.2;l<3.3;l+=.8)for(const turn of[-.5,-.25,0,.25,.5])for(const[u,w]of WAY){
      const p=spot(s)(f,l),c={x:p.x,z:p.z,y:sandAt(p.x,p.z),a:s.a+turn,way:[u,w]},at=spot(c);
      if(!SHY.sandy(c.x,c.z)||c.y>40)continue;
      // the ground counts a little too: level is best
      const tilt=[[-4.9,-.5],[1.4,0],[0,1.4],[0,-1.4],[u*9,w*9]].reduce((n,[i,j])=>{const q=at(i,j);return n+Math.abs(H(q.x,q.z)-c.y)},0);
      const n=blocked(c,pts,ways(u,w))+tilt*6+Math.abs(turn)*4;
      if(n<least){least=n;best=c}
    }
    if(least<26)break // clear enough, the sand is never quite level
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
  this.out=at(q.way[0]*36,q.way[1]*36);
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
