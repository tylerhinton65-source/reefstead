/* The stone chimes round the Listening Ring: five frames with a hanging stone each, the paths of light that lead from them to the
   ring, the table with the tune on it, and everything that glows. Only shapes and where they are: js/game/chimes.js puts them in the
   sea and makes them work. Load after places.js. One global: CHIMEKIT.
   CHIMEKIT.make(g,Y,small): g(x,z) is the height of the sea floor and Y the top of the ring's floor, both in the ring's own space. Gives:
     at              the chimes, lowest note first {x,y,z,ry,top: where the stone hangs from,len,size}
     table,light     where the table and the floating light are [x,y,z]
     frames()        everything that stands still, a Kit. stone(i): the hanging stone of one chime, a Kit, hung from 0,0,0
     glow()          all light in one piece. sign(i): the sign on one hanging stone. Their numbers are explained at Glow, below
     solid(x,y,z)    is there stone here. clear(x,z): 0 where nothing may grow, 1 elsewhere
   CHIMEKIT.TUNE     the five chimes in the order that wakes the ring */
const CHIMEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const TUNE=[0,2,4,3,1];
const stone=(c,k)=>{const a=new T.Color(c),b=new T.Color(c).multiplyScalar(.62);return(x,y,z)=>a.clone().lerp(b,Math.min(1,Math.max(0,n3(x*k*2,y*k*2,z*k*2)+.35)))};
const PALE=stone('#97a6ad',.6),DARK=stone('#66757f',.7),SLAB=stone('#5d7480',.8),GOLD='#b98a3c';
const RAD=20,OUT=17.4,IN=10.9; // how far out the chimes stand, and the two ends of their paths
// how far round from the front of the ring, and how big. The lowest stands behind the ring, so you see it through the hole
const WHERE=[[PI,1.32],[-1.2,1.12],[-.5,1],[.5,.92],[1.2,.8]];

/* ---- shapes ---- */
// the tail of a whale, 2 wide each way
const tail=()=>{
  const s=new T.Shape;
  s.moveTo(0,.42);
  for(const e of[1,-1]){
    if(e>0){s.bezierCurveTo(.35,.78,1.2,.72,2.05,1.12);s.bezierCurveTo(1.75,.4,1.15,-.12,.5,-.3);s.quadraticCurveTo(.2,-.36,0,-.36)}
    else{s.quadraticCurveTo(-.2,-.36,-.5,-.3);s.bezierCurveTo(-1.15,-.12,-1.75,.4,-2.05,1.12);s.bezierCurveTo(-1.2,.72,-.35,.78,0,.42)}
  }
  const q=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:3,curveSegments:9});
  q.translate(0,0,-.15);
  return q
};
// a hanging stone: narrow shoulders and a wide, round foot
const blade=(w,h)=>{
  const s=new T.Shape;
  s.moveTo(-w*.3,0);
  s.lineTo(w*.3,0);
  s.bezierCurveTo(w*.42,-h*.3,w*.5,-h*.6,w*.5,-h*.82);
  s.quadraticCurveTo(w*.25,-h*1.02,0,-h);
  s.quadraticCurveTo(-w*.25,-h*1.02,-w*.5,-h*.82);
  s.bezierCurveTo(-w*.5,-h*.6,-w*.42,-h*.3,-w*.3,0);
  const o=new T.Path;
  o.absarc(0,-.2*w,.07*w,0,TAU,true);
  s.holes.push(o);
  const q=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:3,curveSegments:8});
  q.translate(0,0,-.08);
  return q
};
// the five signs that are cut into the great ring as well, about 1 across, flat in x and y
const SIGN=[
  ()=>[new T.RingGeometry(.4,.5,34),new T.CircleGeometry(.13,18)],
  ()=>[wave(1,.12,.18),wave(1,.12,-.2)], // two waves. It was a cross until Jan 2 2027 (Tyler: "swap out the cross")
  ()=>[box(.12,.9,0,0),box(.12,.6,-.3,0),box(.12,.6,.3,0)],
  ()=>[new T.RingGeometry(.4,.5,24,1,0,PI).translate(0,-.16,0),box(1,.1,0,-.24)],
  ()=>[box(.84,.12,0,-.32),box(.6,.12,0,0),box(.36,.12,0,.32)]
];
const box=(w,h,x,y)=>new T.PlaneGeometry(w,h).translate(x,y,0);
const wave=(w,h,y)=>{
  const g=new T.PlaneGeometry(w,h,24,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+y+.1*w*Math.sin(p.getX(i)/w*Math.PI*4));
  return g
};

/* ---- light ----
   Everything that glows is one shape. Each corner has a (kind, which one, u, v) and c, a middle that rings of light grow from.
   Kinds: 0 a sign on a hanging stone, 1 a path (u: 0 at the chime to 1 at the ring, v: -1 to 1 across), 2 a sign on the table,
   3 the great ring (u: once round), 4 the curtain in the great ring (u,v: -1 to 1), 5 a wave from the middle, 6 a ring round a chime,
   7 a beam up from a chime (u: round it, v: up) */
class Glow{
  constructor(){this.p=[];this.a=[];this.c=[]}
  add(g,m,kind,n,uv,c=[0,0,0]){
    const q=g.index?g.toNonIndexed():g,P=q.attributes.position,U=q.attributes.uv,v=new T.Vector3;
    for(let i=0;i<P.count;i++){
      v.fromBufferAttribute(P,i);
      const[a,b]=uv?uv(v.x,v.y,v.z,U.getX(i),U.getY(i)):[0,0];
      if(m)v.applyMatrix4(m);
      this.p.push(v.x,v.y,v.z);
      this.a.push(kind,n,a,b);
      this.c.push(...c)
    }
    return this
  }
  geo(){
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('a',new T.Float32BufferAttribute(this.a,4));
    g.setAttribute('c',new T.Float32BufferAttribute(this.c,3));
    return g
  }
}
const M=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));

function make(g,Y,small){
const at=WHERE.map(([a,s],i)=>{
  const x=S(a)*RAD,z=C(a)*RAD,y=Math.min(...[-1.6,1.6].map(w=>g(x+C(a)*w*s,z-S(a)*w*s)));
  return{x,y,z,a,ry:a+PI,size:s,w:1.72*s,top:y+4.5*s,len:3*s,wide:1.75*s}
});
const F=Y+.6,table=[0,F+.62,4.7],light=[0,Y+3.4,1.2];
const TILT=.62;

function frames(){
  const k=new Kit;
  at.forEach((q,i)=>k.at(q.x,q.y,q.z,q.ry,()=>{
    const s=q.size,h=5.05*s;
    k.rb(5.2*s,.7,2.2*s,.2,0,-.12,0,DARK,0,0,8);
    k.rb(4.6*s,.3,1.7*s,.15,0,.34,0,PALE,0,0,8);
    for(const e of[-1,1]){
      const X=e*q.w;
      k.rb(.95*s,.8*s,.95*s,.12,X,.45+.4*s,0,DARK,0,0,8);
      k.add(new T.CylinderGeometry(.27*s,.36*s,h-.1*s,16,7),PALE,0,k.m(X,.85*s+(h-.1*s)/2,0,0,0,e*.03),8);
      for(const y of[1.35,h/s-.55])k.to(.36*s,.07*s,X-e*.03*(y-1)*.5,.3+y*s,0,GOLD,0,PI/2,0,TAU,18);
      // hooks for the stone
      k.st([X*.17,q.top-q.y+1*s,0],[X*.17,q.top-q.y+.05,0],.05*s,GOLD,8);
      k.to(.1*s,.035*s,X*.17,q.top-q.y,0,GOLD,0,0,PI/2,TAU,14)
    }
    k.add(tail(),PALE,0,k.m(0,h+.42*s,0,0,0,0,1.22*s,1.12*s,1.5*s),8);
    k.rb(1.1*s,.34*s,.8*s,.08,0,h-.02*s,0,DARK,0,0,8);
    k.fine(()=>{
      for(let j=0;j<7;j++){const b=hash(i*9+j,3)*TAU,r=(1.4+hash(j,i+5)*1.7)*s;k.bx(.3+hash(j,i)*.5,.25+hash(i,j)*.2,.35+hash(j,7+i)*.4,S(b)*r*1.4,.02,C(b)*r,DARK,0,b,hash(j,2)*.4,0,8)}
      for(const e of[-1,1])for(let j=0;j<3;j++)k.to(.31*s,.022*s,e*q.w-e*.03*j*.3,1.95*s+j*.13*s+.3,0,'#7d8f99',0,PI/2,0,TAU,16)
    })
  }));
  // paving stones carry the path of light from each chime to the steps of the ring
  at.forEach((q,i)=>{
    const n=small?4:6;
    for(let j=0;j<n;j++){
      const r=mix(OUT-.5,IN+1.3,j/(n-1)),x=S(q.a)*r,z=C(q.a)*r,o=hash(i*3+j,8)-.5;
      k.rb(1.5+o*.4,.36,(OUT-IN)/n*.86,.08,x,g(x,z)-.06+o*.05,z,j%2?PALE:DARK,q.a+o*.12,0,8)
    }
  });
  // the table: the signs of the tune in order, in front of the floating light
  const[x,y,z]=table;
  for(const e of[-1,1])k.rb(.42,1.05,.7,.08,x+e*1.35,F+.4,z-.05,DARK,0,0,8);
  k.add(new T.BoxGeometry(4.3,.24,1.3,6,1,2),PALE,0,k.m(x,y+.32,z,TILT),8);
  k.add(new T.BoxGeometry(4.5,.12,1.46,6,1,2),DARK,0,k.m(x,y+.2,z-.03,TILT),8);
  // a sixth chime fell long ago: one post still up, the tail in the sand
  const a=2.05,X=S(a)*(RAD-.5),Z=C(a)*(RAD-.5);
  k.at(X,g(X,Z),Z,a+PI,()=>{
    k.rb(5,.6,2.1,.2,0,-.12,0,DARK,.05,0,8);
    k.add(new T.CylinderGeometry(.3,.36,2.6,16,5),PALE,0,k.m(-1.7,1.3,0,0,0,.09),8);
    k.to(.37,.07,-1.67,1.5,0,GOLD,0,PI/2,0,TAU,18);
    k.add(new T.CylinderGeometry(.27,.36,3.4,16,5),DARK,0,k.m(2.6,.35,1.5,PI/2-.06,.7,0),8);
    k.add(tail(),PALE,0,k.m(-.6,.62,2.5,-1.15,.35,.2,1.22,1.12,1.5),8);
    k.add(blade(1.7,3),SLAB,0,k.m(.7,.55,-.4,-1.3,.5,.1),8)
  });
  return k
}

function hang(i){
  const k=new Kit,q=at[i];
  k.add(blade(q.wide,q.len),SLAB,0,k.m(0,.06*q.size,0),8);
  return k
}
const signAt=q=>-q.len*.56;

function sign(i){
  const G=new Glow,q=at[i];
  for(const e of[0,1])for(const f of SIGN[i]())G.add(f,M(0,signAt(q),(e?-1:1)*.165,0,e*PI,0,1.12*q.size),0,i);
  // a thin line of light round the foot of the stone
  const p=[];
  for(let j=0;j<=16;j++){const t=j/16*2-1;p.push(new T.Vector3(t*q.wide*.4,-q.len*(.9-.12*t*t)+.06*q.size,0))}
  for(const e of[0,1])G.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),16,.022*q.size,4),M(0,0,e?-.16:.16),0,i);
  return G.geo()
}

function glow(){
  const G=new Glow;
  at.forEach((q,i)=>{
    // the path. It follows the stones
    const n=small?10:20,g0=new T.PlaneGeometry(.62,1,1,n),P=g0.attributes.position,uv=g0.attributes.uv;
    for(let j=0;j<P.count;j++){
      const u=uv.getY(j),v=P.getX(j),r=mix(OUT,IN+.4,u),x=S(q.a)*r+C(q.a)*v,z=C(q.a)*r-S(q.a)*v;
      P.setXYZ(j,x,Math.max(g(S(q.a)*r,C(q.a)*r)+.19,0),z)
    }
    for(let j=0;j<P.count;j++){const r=mix(OUT,IN+.4,uv.getY(j));P.setY(j,g(S(q.a)*r,C(q.a)*r)+.2)}
    G.add(g0,null,1,i,(x,y,z,u,v)=>[v,u*2-1]);
    const c=[q.x,q.top+signAt(q),q.z];
    // a ring in the water when it sounds, flat to the stone, and a beam once the ring is awake
    G.add(new T.RingGeometry(.86,1,small?30:52,1),M(0,0,0,0,q.ry),6,i,null,c);
    G.add(new T.CylinderGeometry(.75,.34,1,18,1,true),M(q.x,q.y+5.6*q.size+13,q.z,0,0,0,1).multiply(new T.Matrix4().makeScale(q.size,26,q.size)),7,i,(x,y,z,u,v)=>[u,v])
  });
  TUNE.forEach((c,i)=>{
    const x=(i-2)*.8;
    for(const f of SIGN[c]())G.add(f,M(table[0],table[1]+.32,table[2],TILT).multiply(M(x,.128,.0,-PI/2,0,0,.62)),2,i)
  });
  // the great ring stands at 0,Y+6.6,-5.4 and its hole is 4.3 wide each way
  for(const e of[-1,1]){
    G.add(new T.RingGeometry(4.36,5.98,72,1),M(0,Y+6.6,-5.4+e*.83,0,e<0?PI:0),3,e<0?1:0,(x,y)=>[(Math.atan2(x,-y)/TAU+1)%1,(Math.hypot(x,y)-4.36)/1.62]);
  }
  G.add(new T.CircleGeometry(4.34,64),M(0,Y+6.6,-5.4),4,0,(x,y)=>[x/4.34,y/4.34]);
  G.add(new T.IcosahedronGeometry(1,small?4:9),null,5,0,null,light);
  return G.geo()
}

/* ---- what you bump into ---- */
function solid(x,y,z){
  for(const q of at){
    const dx=x-q.x,dz=z-q.z;
    if(dx*dx+dz*dz>16)continue;
    const c=C(q.ry),s=S(q.ry),X=dx*c-dz*s,Z=dx*s+dz*c,h=y-q.y,k=q.size;
    if(h<.5&&Math.abs(X)<2.5*k&&Math.abs(Z)<1.1*k)return true;
    if(Math.hypot(Math.abs(X)-q.w,Z)<.42*k&&h<5.2*k)return true;
    if(h>5*k&&h<6.6*k&&Math.abs(X)<2.4*k&&Math.abs(Z)<.35*k)return true;
    if(Math.abs(X)<q.wide*.5&&Math.abs(Z)<.22&&h<4.8*k&&y>q.top-q.len)return true
  }
  const[tx,ty,tz]=table;
  return Math.abs(x-tx)<2.2&&Math.abs(z-tz)<.65&&y<ty+.75-(z-tz)*.7&&y>Y
}
const clear=(x,z)=>{
  let v=1-(1-ss(2.6,4.4,Math.abs(x)))*(z>9&&z<27?1:0); // the way in stays open
  for(const q of at){
    v*=ss(2.6,4.2,Math.hypot(x-q.x,z-q.z));
    const r=x*S(q.a)+z*C(q.a),w=Math.abs(x*C(q.a)-z*S(q.a));
    if(r>IN-1&&r<RAD+7)v*=ss(1,2,w)
  }
  return v*ss(2,3.4,Math.hypot(x-S(2.05)*(RAD-.5),z-C(2.05)*(RAD-.5)))
};
return{at,table,light,frames,stone:hang,sign,glow,solid,clear,signAt}
}
return{make,TUNE,RAD}
})();
