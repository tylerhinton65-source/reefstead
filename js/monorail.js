/* What a monorail looks like from outside: the train, the beam it rides on and the pylons that carry it.
   The way a track runs is js/game/track.js, the station js/station.js, the cab you drive from js/traincab.js.
   Cars are 5.15 apart, with the origin a little above the middle of the beam, front at +z and the floor at y .95. */
const RAILKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,VEH}=MODELS;
const PEARL='#e6eceb',SILVER='#aab8bc',SLATE='#33464f',DARK='#1b2a31',MINT='#7ff0d0',CORAL='#f8653c',WARM='#ffe0b0',CREAM='#d9d3c4';
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>Math.min(1,Math.max(0,t)),ease=t=>{t=sat(t);return t*t*(3-2*t)};

/* ---- shapes made of a grid of points ----
   f(u, v) gives a point for u and v from 0 to 1. Its shading follows the real curve, so few points look smooth */
function sheet(f,nu,nv,flip=1){
  const p=[],n=[],t=[],ix=[],e=1e-3;
  // the way the surface faces at a point. In a tip, where everything meets, it is taken from just beside it
  const face=(u,v)=>{
    const a=f(u,v),b=f(u<.5?u+e:u-e,v),c=f(u,v<.5?v+e:v-e),su=u<.5?1:-1,sv=v<.5?1:-1;
    const A=b.map((q,k)=>(q-a[k])*su),B=c.map((q,k)=>(q-a[k])*sv);
    const N=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=Math.hypot(...N);
    return l>1e-12?N.map(q=>q/l*flip):face(u,v<.5?v+.02:v-.02)
  };
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv;
    p.push(...f(u,v));
    n.push(...face(u,v));
    t.push(u,v)
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;
    flip>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(t,2));
  g.setIndex(ix);
  return g
}

// a rod through points, with only as many corners as it needs
function rod(k,P,r,c,seg,g=0,n=6){
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),seg,r,n),c,g)
}

/* ---- the train ----
   The skin is one smooth body. A place on it is an angle from the top and a z; ext pushes it out or in */
const BACK=-2.47,NECK=.15,TIP=3.35;
let nose=true; // the car being built has a nose. One in the middle is the same width all along
function skin(a,z,ext=0){
  const s=nose?sat((z-NECK)/(TIP-NECK)):0,
    w=1.13*Math.pow(1-Math.pow(s,2.3),.62),
    top=mix(.7,2.72,Math.pow(1-Math.pow(s,1.55),.8)),low=mix(.62,.34,Math.pow(1-Math.pow(s,3),.5)),mid=mix(.68,1.42,Math.pow(1-Math.pow(s,1.7),.8)),
    x=S(a),y=C(a),h=y>0?top-mid:mid-low,W=Math.max(.004,w),V=Math.max(.004,h),
    r=1/Math.pow(Math.pow(Math.abs(x)/W,2.7)+Math.pow(Math.abs(y)/V,2.7),1/2.7);
  return[x*(r+ext),mid+y*(r+ext),z]
}
// a piece of the skin between two angles, which may change along the way. side: 1 when the angle grows, -1 when it shrinks
const patch=(a0,a1,z0,z1,na,nz,ext=0,side=1)=>sheet((u,v)=>{const z=mix(z0,z1,v);return skin(mix(a0(z),a1(z),u),z,ext)},na,nz,-side);
const at=v=>()=>v;
// the glass: a band along the side that sweeps up into the windshield
const UP=.86,LOW=1.62,DOOR=.62;
const glassTop=z=>UP*(1-ease((z-.1)/.95));
const glassLow=z=>LOW*Math.sqrt(1-Math.pow(sat((z-.55)/1.85),2.2));

function line(k,f,z0,z1,n,r,c,g){
  // thin tube that follows the skin
  const P=[];
  for(let i=0;i<=n;i++){const z=mix(z0,z1,i/n);P.push(skin(f(z),z,.012))}
  rod(k,P,r,c,n,g,5)
}
function traveller(k,x,z,turn,c,hair){
  k.at(x,1.4,z,turn,()=>{
    k.add(new T.CapsuleGeometry(.13,.24,3,10),c,0,k.m(0,.26,0));
    k.sp(.1,0,.62,.01,'#d9a07c',0,1,1.12,1,10);
    k.sp(.108,0,.655,-.022,hair,0,1,1,1,10);
    for(const s of[-1,1])k.add(new T.CapsuleGeometry(.052,.26,2,7),SLATE,0,k.m(s*.075,.03,.17,PI/2))
  })
}
function inside(k,z0,z1,seats){
  const from=[k.A,k.B].map(b=>b.m.length);
  // floor, the light along the ceiling, and low walls in a warm color
  k.bx(1.96,.05,z1-z0,0,.95,(z0+z1)/2,'#52646c');
  k.bx(.5,.03,z1-z0-.3,0,2.6,(z0+z1)/2,WARM,1);
  // every skin has a lining, or you look straight through the far side from in here
  for(const s of[-1,1])k.add(patch(at(s*LOW),at(s*2.5),z0,nose?NECK:z1,6,1,-.05,-s),CREAM,.12);
  k.add(patch(at(-UP),at(UP),z0,nose?.1:z1,12,1,-.05,-1),CREAM,.12);
  k.fine(()=>seats.forEach(([x,z,t,c,who])=>{
    k.at(x,.95,z,t,()=>{
      k.rb(.46,.12,.46,.05,0,.4,0,c);
      k.rb(.46,.6,.11,.05,0,.72,-.22,c);
      k.cy(.05,.08,.36,0,.18,0,SILVER,0,10)
    });
    if(who)traveller(k,x,z,t,...who)
  }));
  // the lamps inside light everything, so a train is warm and bright at night
  [k.A,k.B].forEach((b,n)=>{for(let i=from[n];i<b.m.length;i+=3)b.m[i]=Math.max(b.m[i],.7)})
}
const FOLK=[['#3f8f95','#3a2a22'],['#e0a94a','#1d1a1c'],['#c45b48','#8a5a32'],['#6f7fb0','#d8c7a0'],['#8a5f94','#2a1f1c']];
// what both kinds of car share: from the back to z1
function shell(k,z1,mid){
  const N=z1-BACK>4?12:8;
  for(const s of[-1,1]){
    // side below the glass, and the dark skirt that reaches down over the beam
    k.add(patch(at(s*LOW),at(s*2.5),BACK,z1,10,N,0,s),PEARL,0,null,21);
    k.add(patch(at(s*2.5),at(s*PI),BACK,z1,3,N,0,s),SLATE);
    k.rb(.2,.62,z1-BACK-.1,.07,s*.74,.2,(z1+BACK)/2,SLATE);
    k.bx(.03,.035,z1-BACK-.3,s*.85,.12,(z1+BACK)/2,MINT,.9);
    line(k,at(s*(LOW+.03)),BACK,z1,2,.022,DARK);
    line(k,at(s*(UP-.02)),BACK,Math.min(z1,.1),2,.022,DARK);
    // the line of light, and a thin one in coral below it
    line(k,at(s*1.86),BACK,z1,2,.028,MINT,1);
    k.fine(()=>line(k,at(s*2.0),BACK,z1,2,.018,CORAL))
  }
  // the soft joint to the next car
  for(const side of[-1,1])for(const e of mid?[-1,1]:[-1])k.add(sheet((u,v)=>{
    const p=skin(u*TAU,0,(side>0?-.13:-.16)+.05*S(v*PI*3)**2);
    return[p[0],p[1],e*(2.46+v*.13)]
  },26,6,-e*side),DARK)
}
function roof(k,z0,z1){
  k.add(patch(at(-UP),at(UP),z0,z1,14,2),PEARL,0,null,21);
  // a low spine with slots
  k.rb(.62,.12,z1-z0-.5,.05,0,2.74,(z0+z1)/2,SILVER);
  k.fine(()=>{for(let z=z0+.6;z<z1-.4;z+=.42)k.bx(.44,.02,.2,0,2.805,z,DARK)})
}
// window posts, dark and slim
const posts=(k,L)=>{for(const z of L)for(const s of[-1,1]){const P=[];for(let i=0;i<=5;i++)P.push(skin(s*mix(UP,LOW,i/5),z,0));rod(k,P,.03,DARK,6)}};

VEH.trainMid=k=>{
  nose=false;
  shell(k,-BACK,true);
  roof(k,BACK,-BACK);
  for(const s of[-1,1]){
    k.gl(patch(at(s*UP),at(s*LOW),BACK,-BACK,6,1,0,s));
    // doors: two leaves in a silver frame
    for(const q of[-1,0,1]){
      const P=[];
      for(let i=0;i<=9;i++)P.push(skin(s*mix(.8,2.3,i/9),q*DOOR,.015));
      rod(k,P,q?.04:.018,q?SILVER:DARK,10)
    }
    k.add(patch(at(s*(UP-.1)),at(s*(UP-.02)),-DOOR,DOOR,1,1,.02,s),MINT,1)
  }
  posts(k,[-2.4,-1.5,1.5,2.4]);
  inside(k,BACK,-BACK,[
    [-.62,-1.9,0,'#3f8f95',FOLK[0]],[.62,-1.9,0,'#3f8f95',0],[.62,-1.05,PI,'#e0a94a',FOLK[2]],
    [-.62,1.9,PI,'#3f8f95',0],[.62,1.9,PI,'#3f8f95',FOLK[1]],[-.62,1.05,0,'#e0a94a',FOLK[4]]])
};
VEH.trainNose=k=>{
  nose=true;
  shell(k,NECK,false);
  roof(k,BACK,.1);
  const s0=.1;
  for(const s of[-1,1]){
    // the long side window, and the sweep into the nose
    k.gl(patch(at(s*UP),at(s*LOW),BACK,s0,6,1,0,s));
    k.gl(patch(z=>s*glassTop(z),z=>s*glassLow(z),s0,2.4,10,22,0,s));
    k.add(patch(at(0),z=>s*glassTop(z),s0,1.05,8,10,0,s),PEARL,0,null,21);
    k.add(patch(z=>s*glassLow(z),at(s*2.5),NECK,2.4,16,22,0,s),PEARL,0,null,21);
    k.add(patch(z=>s*glassLow(z),at(s*2.5),NECK,2.4,8,12,-.05,-s),SLATE);
    k.add(patch(at(0),z=>s*glassTop(z),s0,1.05,5,6,-.05,-s),CREAM,.3);
    k.add(patch(at(0),at(s*2.5),2.4,TIP,16,16,0,s),PEARL,0,null,21);
    k.add(patch(at(s*2.5),at(s*PI),NECK,TIP,3,16,0,s),SLATE);
    line(k,z=>s*(glassLow(z)+.02),NECK,2.38,18,.02,DARK);
    line(k,z=>s*Math.max(.01,glassTop(z)-.02),s0,1.04,8,.018,DARK);
    // the line of light runs on over the nose and ends in the headlights
    line(k,z=>s*mix(1.86,1.5,ease((z-NECK)/2.6)),NECK,2.55,16,.028,MINT,1);
    k.fine(()=>line(k,z=>s*mix(2,1.72,ease((z-NECK)/2.6)),NECK,2.7,16,.018,CORAL));
    // a slim headlight that follows the line
    k.add(patch(z=>s*mix(1.5,1.28,sat((z-2.5)/.62)),z=>s*mix(1.52,1.52,sat((z-2.5)/.62)),2.5,3.12,4,8,.012,s),'#fff6e0',1);
    // the skirt thins out toward the front
    k.rb(.2,.62,.8,.07,s*.74,.2,.52,SLATE);
    k.sp(1,s*.735,.2,.88,SLATE,0,.1,.31,1.15,16)
  }
  posts(k,[-2.4,-1.5,-.6,.3]);
  inside(k,BACK,.9,[
    [-.62,-1.9,0,'#3f8f95',FOLK[3]],[.62,-1.9,0,'#3f8f95',FOLK[1]],[-.62,-1,0,'#e0a94a',0],[.62,-1,0,'#e0a94a',FOLK[0]]]);
  // the driver's seat and desk behind the glass
  k.rb(1.3,.42,.5,.1,0,1.14,1.35,SLATE);
  k.bx(1.05,.02,.12,0,1.37,1.28,MINT,1);
  k.at(0,.95,.35,0,()=>{
    k.rb(.5,.12,.5,.05,0,.4,0,CORAL);
    k.rb(.5,.72,.12,.05,0,.78,-.25,CORAL)
  });
  k.lamps.push([0,1.05,TIP+.1,'#fff0cf',1.7])
};

/* ---- the beam ----
   A slim box with a line of light down each side. Its belly swells toward each pylon, like the arches of a bridge.
   P: points along the track. on: which of them have a pylon. slim: this much smaller all round, for a beam that lies inside another.
   Two of the same size in one place blink, because the card can't tell which is in front */
const SLOTS=[[-.4,.4],[.4,.4],[.46,.33],[.46,.13],[.4,.09],[.4,-.06],[.46,-.1],[.46,-.24]];
function beam(k,P,on,slim=0){
  const n=P.length-1,far=P.map((p,i)=>on.reduce((d,j)=>Math.min(d,Math.abs(i-j)),99)),
    frame=P.map((p,i)=>{
      const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
      return{p,x:dz/l,z:-dx/l,low:-.44-.62*Math.pow(1-ease(far[i]/5.2),1.4)}
    }),
    // across: + is to the left of the way you go
    L=SLOTS.map(([x,y])=>[x-Math.sign(x)*slim,y-Math.sign(y)*slim*(y>.3||y<-.2?1:0)]),
    ring=f=>[...L,[.27-slim,f.low+slim],[slim-.27,f.low+slim],...L.slice(1).reverse().map(([x,y])=>[-x,y])];
  const strip=(j,c,g,kind)=>{
    // every face of the box is a strip of its own, so its edges stay crisp
    const p=[],nn=[],t=[],ix=[];
    frame.forEach((f,i)=>{
      const R=ring(f),a=R[j],b=R[(j+1)%R.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
      for(const q of[a,b]){
        p.push(f.p.x+f.x*q[0],f.p.y+q[1],f.p.z+f.z*q[0]);
        nn.push(nx*f.x,ny,nx*f.z);
        t.push(i,q==a?0:1)
      }
      if(i){const v=i*2;ix.push(v-2,v,v-1,v-1,v,v+1)}
    });
    const geo=new T.BufferGeometry;
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(nn,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(t,2));
    geo.setIndex(ix);
    k.add(geo,c,g,null,kind)
  };
  const m=ring(frame[0]).length;
  for(let j=0;j<m;j++){
    const lit=j==4||j==m-5;
    strip(j,lit?MINT:j==0?SILVER:PEARL,lit?1:0,lit?5:0)
  }
  for(const i of[0,n]){
    // a soft buffer closes both ends
    const f=frame[i],d=i?1:-1;
    k.at(f.p.x,f.p.y,f.p.z,Math.atan2(-f.z,f.x),()=>{
      k.rb(1.06,.94,.4,.14,0,-.03,d*.12,SILVER);
      k.rb(.5,.09,.04,.015,0,.08,d*.33,CORAL,0,1)
    })
  }
}
/* a pylon: narrow at the waist, flaring out under the beam. h is from the sand to the middle of the beam */
function pylon(k,x,y,z,turn,h){
  const top=h-1.0,big=mix(1,1.7,sat((h-6)/22)),R=t=>[ // how wide it is across and along the track
    mix(.62*big,.34*big,Math.pow(sat(t/.62),.8))+.5*Math.pow(sat((t-.62)/.38),2.6),
    mix(.62*big,.3*big,Math.pow(sat(t/.62),.8))+.1*Math.pow(sat((t-.62)/.38),2)];
  k.at(x,y,z,turn,()=>{
    k.add(sheet((u,v)=>{const a=u*TAU,[p,q]=R(v);return[S(a)*p,mix(-.6,top,v),C(a)*q]},22,16),PEARL);
    k.la([[1.5*big,-.5],[1.42*big,.1],[1.2*big,.26],[.72*big,.34],[.62*big,.7]],0,0,0,SILVER,0,26);
    k.to(.9*big,.045,0,.33,0,MINT,1,PI/2,0,TAU,30);
    // the saddle that holds the beam
    k.rb(1.72,.2,.8,.09,0,top+.06,0,SILVER);
    for(const s of[-1,1])k.rb(.16,.62,.62,.06,s*.62,top+.42,0,PEARL);
    const w=top*.62+.3,[p,q]=R((w+.6)/(top+.6));
    k.add(sheet((u,v)=>{const a=u*TAU;return[S(a)*(p+.03),w+v*.1,C(a)*(q+.03)]},22,1),MINT,1)
  })
}
return{beam,pylon,rod,PEARL,SILVER,MINT}
})();
