/* Cliffs and rocks: hewn stone and the life that clings to steep walls.
   One global: CLIFFS. Load after creatures.js and before wilds.js, which places everything here near the player.
   CLIFFS.B       models by name, like B in wilds.js. Each faces +z, away from the wall it grows on.
   CLIFFS.WALL    what grows on steep ground in each region, and in the home reef: [kind, how many in a 40 m square, size from, to, colours].
                  Rock has no colours of its own: it takes the colour of the ground there.
   CLIFFS.FOOT    what lies at the bottom of a drop, written the same way.
   CLIFFS.rest(H,x,z,r,s,spots)  how a group of stones lies on a slope.
   CLIFFS.hew     makes one chiselled rock. These are looks only: the ground itself never changes shape. */
const CLIFFS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS;
const ROCK=28; // the surface kind that carries on the layers and cracks of the cliff behind it

/* A ball with flat faces cut off it, as if split from a cliff. d: detail, seed: which rock, s: size each way, cuts: how many faces */
// How a little group of stones lies on uneven ground H: leaning with the slope, and deep enough that each stone rests on it.
// spots: where the stones are in the model, r: which way it is turned, s: its size. Gives its height y and turn q
function rest(H,x,z,r,s,spots){
  const w=s*Math.max(...spots.map(p=>Math.hypot(...p))),n=new T.Vector3(H(x-w,z)-H(x+w,z),2*w,H(x,z-w)-H(x,z+w)).normalize();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r));
  let y=H(x,z);
  for(const[a,b]of spots){
    n.set(a*s,0,b*s).applyQuaternion(q);
    y=Math.min(y,H(x+n.x,z+n.z)-n.y)
  }
  return{y,q}
}
function hew(d,seed,s,cuts=13,foot=0){
  const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,v=new T.Vector3,L=[];
  for(let i=0;i<cuts;i++){
    const y=1-2*(i+.5)/cuts,a=i*2.4+hash(seed,i)*1.3,r=Math.sqrt(1-y*y);
    L.push([new T.Vector3(S(a)*r,y+(hash(i,seed+3)-.5)*.35,C(a)*r).normalize(),.6+hash(seed+7,i)*.27])
  }
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(const[n,far]of L){const o=v.dot(n)-far;if(o>0)v.addScaledVector(n,-o*.94)}
    const w=1+.05*S(v.x*7+seed)*S(v.y*8+seed*2)*S(v.z*7);
    p.setXYZ(i,v.x*w*s[0],v.y*w*s[1],v.z*w*s[2])
  }
  if(foot)root(g);
  return crease(g,.8)
}
// A rock that stands in sand must not tuck in at the bottom, or it looks cut off just above the ground, most of all on a slope.
// Below its widest part it goes straight down instead, a little wider the deeper it gets.
function root(g){
  const p=g.attributes.position,n=p.count,BINS=24,wide=new Float32Array(BINS),bin=(x,z)=>(Math.atan2(x,z)/TAU+1)*BINS;
  for(let i=0;i<n;i++){
    const y=p.getY(i);
    if(y<-.12||y>.4)continue;
    const b=Math.floor(bin(p.getX(i),p.getZ(i)))%BINS;
    wide[b]=Math.max(wide[b],Math.hypot(p.getX(i),p.getZ(i)))
  }
  for(let i=0;i<BINS;i++)if(!wide[i])wide[i]=Math.max(wide[(i+1)%BINS],wide[(i+BINS-1)%BINS]);
  for(let i=0;i<n;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);
    if(y>.05||r<.3)continue;
    const b=bin(x,z)-.5,j=Math.floor(b),t=b-j,w=wide[(j+BINS)%BINS]*(1-t)+wide[(j+1)%BINS]*t;
    const to=Math.max(r,w*(1+.12*Math.min(1,-y+.05))),k=1+(to/r-1)*Math.min(1,(.05-y)/.15);
    p.setX(i,x*k);
    p.setZ(i,z*k)
  }
}
// smooth shading inside each flat face, sharp edges between them. k: how alike two faces must point to blend
function crease(g,k){
  const p=g.attributes.position,n=p.count,at={},F=[],N=new Float32Array(n*3),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;
  for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);
    const f=b.cross(c).clone(),l=f.length()||1;
    F.push([f,l]);
    for(let j=i;j<i+3;j++){
      const q=[p.getX(j),p.getY(j),p.getZ(j)].map(v=>Math.round(v*500)).join();
      (at[q]||(at[q]=[])).push(j)
    }
  }
  for(const q in at)for(const j of at[q]){
    const[f,l]=F[j/3|0];
    a.set(0,0,0);
    for(const m of at[q]){const[e,h]=F[m/3|0];if(e.dot(f)>k*l*h)a.add(e)}
    a.normalize();
    N.set([a.x,a.y,a.z],j*3)
  }
  g.setAttribute('normal',new T.BufferAttribute(N,3));
  return g
}
const W='#ffffff';
const B={
  // a shelf of rock sticking out of the wall
  crag:{solid:.85,mk(k,low){
    k.add(hew(low?2:3,11,[1.7,.5,1.05]),W,0,k.m(0,0,.1),ROCK);
    k.add(hew(low?1:2,23,[1.05,.42,.7]),W,0,k.m(.75,-.55,-.05,.1,.3),ROCK)
  }},
  // a tall rib standing out from the wall
  rib:{solid:.75,mk(k,low){
    k.add(hew(low?2:3,31,[.75,2.2,.8]),W,0,k.m(0,0,0,-.06,.4),ROCK);
    k.add(hew(low?1:2,37,[.55,1.35,.6]),W,0,k.m(.75,-.7,.1,-.1,1.1),ROCK)
  }},
  // broken blocks that have fallen to the bottom
  fallen:{solid:.9,lie:[[1.35,.5],[-1.1,.85],[.3,1.5]],mk(k,low){
    k.add(hew(low?2:3,41,[1,.8,.9]),W,0,k.m(0,.2,0,.2,.3),ROCK);
    for(const[x,z,s,q]of[[1.35,.5,.42,43],[-1.1,.85,.5,47],[.3,1.5,.3,53]])k.add(hew(1,q,[s,s*.8,s*.9]),W,0,k.m(x,s*.2,z,q,q*.7),ROCK)
  }},
  // plate corals stacked like steps up the wall
  shelf:{mk(k,low){
    for(const[x,y,r]of[[0,0,1],[.55,.42,.72],[-.5,.62,.6],[.1,-.42,.55]]){
      const n=low?8:14,g=new T.LatheGeometry([[0,-.16],[r*.6,-.07],[r,.05],[r*.97,.1],[0,.03]].map(q=>new T.Vector2(...q)),n,-PI/2-.2,PI+.4),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const X=p.getX(i),Z=p.getZ(i),a=Math.atan2(X,Z),q=Math.hypot(X,Z)/r,f=1+q*(.09*S(a*5+x*9)+.05*S(a*9));
        p.setXYZ(i,X*f,p.getY(i)+q*q*.05*S(a*6+y*9),Z*f)
      }
      g.computeVertexNormals();
      k.add(g,W,.06,k.m(x,y,0,.12),10)
    }
  }},
  // tube sponges growing out of the wall and then up
  cups:{mk(k,low){
    for(const[x,y,h,r]of[[0,0,1.25,.2],[.42,-.12,.9,.16],[-.4,.1,.75,.17],[.15,-.35,.6,.13]]){
      const g=new T.LatheGeometry([[r*.6,-.1],[r*.8,h*.4],[r*1.15,h],[r*.95,h+.03],[r*.7,h*.7]].map(q=>new T.Vector2(...q)),low?7:11);
      k.add(g,W,.08,k.m(x,y,.15,.62,0,-x*.5),10)
    }
  }},
  // glowing strands that hang from walls in the deep
  drape:{sway:.02,mk(k,low){
    for(let i=0;i<(low?5:9);i++){
      const x=(i-4)*.24+(hash(i,3)-.5)*.2,l=1.1+hash(i,8)*1.9,z=.25+hash(i,5)*.4;
      k.st([x,.1,z*.4],[x*1.05,-l*.5,z],.02,'#33566b',3);
      k.st([x*1.05,-l*.5,z],[x*1.08,-l,z*1.05],.014,'#33566b',3);
      for(const t of[.4,.7,1])k.sp(.035+.03*t,x*(1+.08*t),-l*t,z*(.6+.45*t),W,.75,1,1.4,1,5)
    }
  }}
};
const FAN=['#ff7f6a','#ffb14d','#e86fa8','#b98ad0'];
const WALL={
  home:[['crag',5,.9,2.4],['rib',3,.8,1.9],['shelf',5,.6,1.5,FAN],['cups',4,.7,1.5,['#5fd0e6','#ffd15c','#c98af0']]],
  sands:[['crag',4,.8,2],['cups',3,.7,1.3,['#ff9d5c','#f2c14e']]],
  kelp:[['crag',5,.9,2.3],['rib',2,.8,1.7],['cups',5,.7,1.4,['#e8a13c','#b7c04a']]],
  meadow:[['crag',5,.8,2],['shelf',5,.6,1.3,['#ff9fd0','#ffd06b','#c7a3ff']]],
  ember:[['crag',6,.9,2.7],['rib',7,.9,2.6],['cups',3,.8,1.5,['#ff6a3c','#ff9a45']]],
  deep:[['crag',6,1,2.9],['rib',4,1,2.6],['drape',9,.9,2.1,['#59f5e0','#7fb0ff','#c58cff']]],
  mesa:[['crag',9,1,2.8],['rib',4,.9,2.1],['shelf',7,.7,1.8,['#ff8fa0','#ffb85c','#c79be8','#7fd0c0']]]
};
const FOOT={};
for(const r in WALL)FOOT[r]=[['fallen',r=='sands'?2:4,.5,1.9]];
return{B,WALL,FOOT,hew,rest,ROCK}
})();
