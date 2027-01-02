/* ---------- Low plants for the bare floors of the other regions ----------
   Tyler, Dec 28 2026: "make sure enough plants and stuff are filled in everywhere", "some can be bare but it has to make sense".
   The whole sea was gone over in a grid. Table Reefs had its desert in bloom (scrub.js); the bare ones were the Long Sands, most of all
   round the galleon, Ember Ridge, the Quiet Deep, and the level clearings everywhere. Each region has plants of its own here:
     sands   dune grass, creeping seaweed with small green feathers, finger coral
     kelp    ruffled sea lettuce and finger sponges, only on the sand between the grass
     meadow  whip coral (the red one of scrub.js) and mermaid's wineglass in the grass, and creeping seaweed on the sand
     ember   candle sponges with glowing mouths, dark curled whips, black cushions with orange lights
     deep    wicks with beads of light, pale lace, moon pads with a glowing rim. And life on the walls of both dark regions
   Nothing here may look like a land flower (Tyler, Dec 31 2026, about the daisies: "i dont think these types of flowers grow underwater").
   They stand in drifts with open ground between, thinner where the ground is level enough to build, and a room hides what it stands
   on. Drawn by scrub.js, so they thin out on Medium and Low. No new effects. */
const BLOOM=(()=>{
const K=WILDS.kit,{CELL,hs:h0}=K,{leaf,make}=SCRUB,S=Math.sin,C=Math.cos,TAU=Math.PI*2;
const hs=(i,j,k)=>h0(i+2500,j+2500,k+19000),tone=new T.Color,other=new T.Color;
const shade=(a,b,t)=>tone.set(a).lerp(other.set(b),Math.min(1,Math.max(0,t)));

/* ---- the models ---- about half a metre at size 1 */
// a small flower or disc: n petals round, tipped back by rx and turned by ry
const bloom=(k,x,y,z,r,n,c,glow,rx=0,rz=0,deep=.03)=>k.add(new T.ConeGeometry(r,deep,n,1,true),c,glow,k.m(x,y,z,Math.PI+rx,0,rz),10);
// a bead of light
const bead=(k,r,p,fine)=>k.add(new T.OctahedronGeometry(r,fine),'#ffffff',.85,k.m(...p,0,0,0,1,1.35,1),5);
// a small feather that stands at p and leans the way a: a rib with m pairs of side leaves, w wide
function feather(k,p,a,lean,h,m,w){
  const at=t=>{const b=lean*(.5+t);return[p[0]+S(a)*S(b)*h*t,p[1]-.02+C(b)*h*t,p[2]+C(a)*S(b)*h*t]},P=[],I=[],lit=[];
  for(let j=0;j<m;j++)for(const s of[-1,1]){
    const t=(j+.5)/m,o=at(t),e=at(Math.min(1.1,t+.9/m)),l=w*S(.5+t*2.4)*s*.5,i=P.length/3,n=at(t+.55/m);
    P.push(...o,o[0]+(e[0]-o[0])+C(a)*l,e[1],e[2]-S(a)*l,...n);
    I.push(i,i+1,i+2);
    lit.push(.5+.35*t,.95+.3*t,.6+.35*t)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setIndex(I);
  g.computeVertexNormals();
  let v=0;
  k.add(g,()=>tone.setScalar(lit[v++%lit.length]),.06,null,0);
  k.st(at(0),at(1),.005,'#a8b890',3)
}
// a round pipe along the points P, r(j) thick at each of them, with n sides. No seams: the rings are shared
function tube(P,r,n){
  const V=[],I=[],d=new T.Vector3,a=new T.Vector3,b=new T.Vector3,last=P.length-1;
  a.set(.31,.2,.93);
  P.forEach((p,j)=>{
    const o=P[Math.max(0,j-1)],e=P[Math.min(last,j+1)];
    d.set(e[0]-o[0],e[1]-o[1],e[2]-o[2]).normalize();
    a.addScaledVector(d,-a.dot(d)).normalize();
    b.crossVectors(d,a);
    for(let i=0;i<n;i++){
      const t=i/n*TAU,x=C(t)*r(j),y=S(t)*r(j);
      V.push(p[0]+a.x*x+b.x*y,p[1]+a.y*x+b.y*y,p[2]+a.z*x+b.z*y);
      if(j==last)continue;
      const q=j*n+i,w=j*n+(i+1)%n;
      I.push(q,w,q+n,w,w+n,q+n)
    }
  });
  for(let i=1;i<n-1;i++)I.push(last*n,last*n+i,last*n+i+1);
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(V,3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g
}
const PLANTS={
  dune:make((k,hi)=>{
    const n=hi?22:9;
    for(let i=0;i<n;i++)leaf(k,i*2.4,.15+.8*Math.sqrt(i/n),.55+.25*hash(i,4),hi?.014:.03,hi?4:2,.45,1.1,.02+.05*hash(i,6));
  }),
  // a creeping seaweed (Caulerpa): runners over the sand with a row of small green feathers
  vine:make((k,hi)=>{
    const arms=hi?5:4,m=hi?5:3;
    for(let i=0;i<arms;i++){
      const a=i/arms*TAU+hash(i,2),at=t=>[S(a+t*.9)*t*.62,.02+.02*S(t*9+i),C(a+t*.9)*t*.62];
      if(hi)for(let j=0;j<5;j++)k.st(at(j/5),at((j+1)/5),.009,'#8a9a78',3);
      for(let j=0;j<m;j++){
        const t=(j+.6)/m,p=at(t),h=.2+.12*hash(i,j+4),b=a+j*2.1,lean=.15+.3*hash(j,i);
        if(!hi){feather(k,p,b,lean,h,2,.16);continue}
        feather(k,p,b,lean,h,6,.11)
      }
    }
  }),
  finger:make((k,hi)=>CORALFORMS.fingers(k,hi,{n:9,w:.043,h:.52,out:.3,nu:7,rings:7})),
  lettuce:make((k,hi)=>{
    // round, thin leaves: small and upright in the middle, wide and lying back outside. Each one is a fan of ribs from its foot,
    // so the rim is round, and it ruffles tighter towards the edge
    const n=hi?9:6,rings=hi?4:2,ribs=hi?20:6;
    for(let i=0;i<n;i++){
      const q=Math.sqrt(i/(n-1)),a=i*2.4+hash(i,5)*.4,l=mix(.27,.5,q)*(.9+.2*hash(i,1)),lean=.1+.98*q,turn=hash(i,3)*TAU;
      const g=new T.PlaneGeometry(1,1,ribs,rings),p=g.attributes.position,lit=[];
      for(let j=0;j<p.count;j++){
        const u=p.getX(j)*2,t=Math.max(.05,Math.pow(p.getY(j)+.5,.75)),way=u*(hi?1.54:1.4);
        const r=l*t*Math.pow(C(way),.42)*(1+.05*t*S(way*9+turn)),x=r*S(way)*.92,up=r*C(way);
        const ruf=l*(hi?.15:.07)*Math.pow(t,3)*(.55+.45*Math.abs(u))*S(way*(hi?8.6:3.4)+turn);
        // cupped low down, rolled out at the top
        const d=lean*(.5+.8*t),y=C(d)*up+S(d)*ruf-.02,o=S(d)*up-C(d)*ruf*.9-x*x*.5+.03;
        p.setXYZ(j,C(a)*x+S(a)*o,y,-S(a)*x+C(a)*o);
        // deep at the heart, fine ribs, a pale thin rim
        lit.push(.3+.6*t*t+(hi&&t<.98?.12*(Math.round((u+1)*ribs/2)%2*2-1)*t:0)+(t>.98?.5:0))
      }
      g.computeVertexNormals();
      let v=0;
      k.add(g,()=>tone.setScalar(lit[v++%lit.length]),.05,null,0)
    }
  }),
  // mermaid's wineglass, a green alga: a thread of a stem and a ribbed little bowl on top
  glass:make((k,hi)=>{
    const n=hi?9:4,M=hi?14:6;
    for(let i=0;i<n;i++){
      const a=i*2.4,q=.3*Math.sqrt(i/n),h=.3+.38*hash(i,3),r=(hi?.07:.095)+.035*hash(i,4),x=S(a)*q,z=C(a)*q;
      k.st([x*.4,-.04,z*.4],[x,h,z],hi?.007:.011,'#a8c8a0',3);
      const g=new T.LatheGeometry([[.004,0],[r*.62,r*.3],[r,r*.85]].map(v=>new T.Vector2(...v)),M),p=g.attributes.position,lit=[];
      for(let j=0;j<p.count;j++)lit.push((j%3?j%3==1?.72:1.15:.5)*(Math.floor(j/3)%2?.84:1.08));
      let v=0;
      k.add(g,()=>tone.setScalar(lit[v++%lit.length]),.1,k.m(x,h-.004,z,C(a)*.35*q*3,0,-S(a)*.35*q*3),0)
    }
  }),
  // candle sponges: dark tubes with a mouth that glows like an ember
  candle:make((k,hi)=>{
    const n=hi?6:3,M=hi?10:5;
    for(let i=0;i<n;i++){
      const a=i*2.4,q=i?.1+.09*Math.sqrt(i):0,h=(i?.3:.62)+.28*hash(i,5),r=.05+.02*hash(i,6),x=S(a)*q,z=C(a)*q,d=(i?.25:.05),m=k.m(x,-.04,z,C(a)*d,0,-S(a)*d);
      const shape=[[r*.75,0],[r*.95,h*.35],[r*.8,h*.62],[r*1.2,h*.94],[r*1.05,h],[r*.6,h*.86],[0,h*.72]];
      const g=new T.LatheGeometry((hi?shape:[shape[0],shape[3],shape[6]]).map(v=>new T.Vector2(...v)),M),p=g.attributes.position;
      // lumpy, never as round as a pipe
      for(let j=0;j<p.count;j++){
        const b=Math.atan2(p.getX(j),p.getZ(j)),f=1+.13*S(b*2+i)+.09*S(b*3+p.getY(j)*19+i*2);
        p.setXYZ(j,p.getX(j)*f,p.getY(j)*(1+.05*S(b+i)),p.getZ(j)*f)
      }
      g.computeVertexNormals();
      k.add(g,(X,Y,Z)=>{
        const inside=Math.hypot(X,Z)<r*.7&&Y>h*.7;
        return inside?shade('#ffb04a','#ffe08a',1-Math.hypot(X,Z)/r):shade('#4a262a','#f0602a',ss(.5,1.05,Y/h))
      },.4,m,0)
    }
  }),
  curl:make((k,hi)=>{
    // young ferns, rolled up at the tip
    const n=hi?6:3,seg=hi?19:6,step=j=>hi?j<3?j/6:.5+(j-3)/32:j<1?0:.42+.58*(j-1)/5; // most of the pieces go into the curl, so it is round
    for(let i=0;i<n;i++){
      const a=i*2.4,h=.42+.3*hash(i,1),lean=.12+.3*Math.sqrt(i/n),at=t=>{
        if(t<.5){const u=t*2;return[S(a)*lean*u*h,u*h-.04,C(a)*lean*u*h]}
        const u=(t-.5)*2,r=.13*(1-.78*u),b=u*TAU*1.25,o=lean*h+.13-r*C(b);
        return[S(a)*o,h-.04+r*S(b),C(a)*o]
      };
      // one round stalk without seams, thinner and brighter towards the tip
      const g=tube(Array.from({length:seg+1},(_,j)=>at(step(j))),j=>.024-.014*j/seg,hi?5:3),m=hi?5:3;
      let v=0;
      k.add(g,()=>tone.setScalar(.5+.7*Math.floor(v++/m)/seg),.06,null,0)
    }
  }),
  // a heap of soft round cushions with beads of light sunk into them
  coal:make((k,hi)=>{
    const HEAP=[[0,0,.36,.25],[.3,.14,.2,.15],[-.16,.3,.17,.12],[-.27,-.19,.19,.15],[.15,-.32,.15,.1]];
    for(let q=0;q<(hi?5:3);q++){
      const[X,Z,r,h]=HEAP[q],top=(a,t)=>{
        const f=r*S(t)*(1+.05*S(a*3+q*2)+.03*S(a*5+q));
        return[X+S(a)*f,h*(1.25*C(t)-.25)*(1+.05*S(a*2+t*4+q)),Z+C(a)*f]
      };
      // the foot goes into the ground, so it sits firm on a slope too
      const nu=hi?q?12:18:q?7:10,nv=hi?q?4:6:3,g=new T.SphereGeometry(1,nu,nv,0,TAU,0,1.75),p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setXYZ(i,...top((i%(nu+1))/nu*TAU,Math.floor(i/(nu+1))/nv*1.75));
      g.computeVertexNormals();
      // the first and the last corner of each ring are the same spot: one normal for both, or a seam shows
      const N=g.attributes.normal;
      for(let j=0;j<=nv;j++){
        const a=j*(nu+1),b=a+nu,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;
        N.setXYZ(a,x/l,y/l,z/l);
        N.setXYZ(b,x/l,y/l,z/l)
      }
      k.add(g,(x,y)=>shade('#2a1c20','#7a4a48',Math.max(0,y/h)),0,null,10);
      for(let i=0,n=hi?q?6:15:q?2:6;i<n;i++){
        const a=i*2.4+q,c=top(a,Math.sqrt((i+.5)/n)*1.25),b=(hi?.017:.026)*(1+.5*hash(i,q+3));
        k.add(hi?q?new T.IcosahedronGeometry(b,0):new T.OctahedronGeometry(b,1):new T.OctahedronGeometry(b,0),i%3?'#ff8a35':'#ffc85a',.6,k.m(...c),10)
      }
    }
  }),
  wick:make((k,hi)=>{
    const n=hi?8:5;
    for(let i=0;i<n;i++){
      const a=i*2.4,q=.08+.42*Math.sqrt(i/n),h=.4+.4*hash(i,2),at=t=>[S(a+t*.4)*q*h*t*t,h*t-.04,C(a+t*.4)*q*h*t*t],e=at(1);
      if(hi){k.st(at(0),at(.55),.009,'#24405a',3);k.st(at(.55),e,.007,'#3f6a86',3,.1)}
      else k.st(at(0),e,.011,'#30506a',3);
      bead(k,.028+.012*hash(i,4),e,hi?1:0);
      if(hi&&i%2)bead(k,.016,at(.7),0)
    }
  }),
  lace:make((k,hi)=>{
    // pale feathers in a ring
    const n=hi?7:5;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+.4*hash(i,1),l=.5+.2*hash(i,2),d=.35+.35*hash(i,3),at=t=>{const b=d*(.4+1.1*t);return[S(a)*S(b)*l*t,C(b)*l*t-.03,C(a)*S(b)*l*t]};
      if(!hi){leaf(k,a,d+.15,l,.085,3,.5,1.15,.02,10);continue}
      for(let j=0;j<4;j++)k.st(at(j/4),at((j+1)/4),.01-.0018*j,'#c9d6e6',3);
      for(let j=1;j<9;j++)for(const s of[-1,1]){
        const t=j/9,p=at(t),w=.15*S(t*2.6+.35),g=new T.PlaneGeometry(.028,w,1,1);
        g.translate(0,w/2,0);
        for(let e=0;e<2;e++)g.attributes.position.setX(e,g.attributes.position.getX(e)*.25);
        k.add(g,(x,y)=>tone.setScalar(.6+.65*y/w),.22,k.m(p[0],p[1],p[2],0,a,0).multiply(new T.Matrix4().makeRotationZ(-s*1.05)),0)
      }
    }
  }),
  moon:make((k,hi)=>{
    for(let i=0;i<(hi?5:3);i++){
      const a=i*2.4,q=i?.2+.12*hash(i,1):0,h=i?.1+.16*hash(i,2):.32,r=i?.12+.06*hash(i,3):.2,x=S(a)*q,z=C(a)*q,m=hi?12:7,tip=k.m(x,h,z,.12*S(i),0,.12*C(i));
      k.st([x*.6,-.04,z*.6],[x,h,z],.018,'#3a5a72',hi?4:3);
      // a shallow dish, and a band of light round its edge
      k.add(new T.LatheGeometry([[0,-.03],[r*.65,.0],[r,.055]].map(v=>new T.Vector2(...v)),m),(X,Y,Z)=>{const t=Math.hypot(X,Z)/r;return shade('#2f4c66','#8fb4cc',t*t)},.08,tip,10);
      k.add(new T.CylinderGeometry(r*1.02,r*.98,hi?.022:.034,m,1,true),'#ffffff',.8,tip.clone().multiply(new T.Matrix4().makeTranslation(0,.055,0)),5);
      if(hi)for(let j=0;j<4;j++){const b=j*TAU/4+i;bead(k,.011,[x+S(b)*r*.5,h+.012,z+C(b)*r*.5],0)}
    }
  })
};
// the same swaying stuff as the plants of scrub.js. Corals and pads stand still
for(const id in PLANTS){
  const stiff=/finger|coal|moon|candle/.test(id);
  OASES.learn('b_'+id,PLANTS[id](false),stiff?mRock:null,coarse?null:PLANTS[id](true),stiff?{}:{sway:.35})
}

/* ---- where they stand ----
   drift: one kind after another [kind, size from, to, colours]. few: how thick outside a drift, full: inside one.
   edge: how much of the land is drift (lower is more). grass: true where they may stand in the grass. steep: the steepest ground */
const WEED=['#9ccf62','#b4d873','#7fbf6a'];
// how many are drawn on each picture setting (level 0 High, 2 Medium, 3 Low)
const KEEP=[1,1,.35,.32,.25];
const LAND={
  sands:{few:.07,full:.66,edge:[.36,.58],steep:.8,drift:[
    ['dune',1.5,3.2,['#d8cf8a','#c3cc86','#e6d59a','#b9c890']],
    ['vine',1.1,2,WEED],
    ['dune',1.4,2.8,['#cdd394','#e8d8a0','#c9b878']],
    ['finger',1.2,2.6,['#ff9f7a','#ffc07a','#f58fa8','#f2d08a']],
    ['vine',1.1,1.9,WEED],
    ['dune',1.6,3.4,['#e0c884','#bfc98c','#d9d29a']],
    ['finger',1.1,2.3,['#b59af0','#8fc8e0','#ffb0c0']]]},
  kelp:{few:.05,full:.5,edge:[.38,.6],steep:.8,drift:[
    ['lettuce',1.1,2.1,['#c25f9f','#9a62b8','#d58a58','#d8687f']],
    ['finger',1.1,2.2,['#e8973c','#e0b04a','#d9703f']],
    ['lettuce',1,2,['#8fc048','#b5cc58','#6fa84c']]]},
  meadow:{few:.02,full:.5,edge:[.42,.6],steep:.7,grass:true,drift:[
    ['brush',1.7,2.9,['#b06ae0','#c878d8','#8f6ae8']],
    ['glass',1.3,2,['#8ff2a8','#b4f58e','#86ecc8']],
    ['brush',1.7,2.8,['#ffb03c','#ffd05a','#ff8f4a']],
    ['glass',1.3,2,['#c8f080','#9cf0b4','#dcf59a']],
    ['brush',1.7,2.9,['#ff6f8f','#ff8a7a','#f05aa0']]],
    // on its sand, where no grass grows
    sand:{few:.05,full:.55,edge:[.36,.58],drift:[['vine',1.1,2,WEED],['brush',1.2,2.2,['#ff7f8f','#b57ae8','#ffb850']],['lettuce',1,1.9,['#9fc45a','#b8cc6a']]]}},
  ember:{few:.14,full:.68,edge:[.28,.52],steep:1.15,drift:[
    ['candle',1.4,3,['#ffffff','#ffe6dc','#fff2d8']],
    ['curl',1.4,2.9,['#a8505a','#8a4258','#c0603c','#9a4a3a']],
    ['coal',1.1,2.2,['#ffffff','#ffe2d8']],
    ['curl',1.5,3.2,['#c0703f','#a85a48','#7a4060']],
    ['candle',1.3,2.6,['#ffffff','#ffd8d8']]],
    wall:[['shelf',5,.6,1.5,['#b0483c','#8a3f58','#d9793c']],['cups',4,.8,1.5,['#ff8a3c','#ffb24d']]]},
  deep:{few:.13,full:.6,edge:[.3,.54],steep:1.15,drift:[
    ['wick',1.5,3.2,['#6ff5e2','#7fb8ff','#8affc8']],
    ['moon',1.3,2.8,['#8fd8ff','#b59cff','#6ff0dc']],
    ['lace',1.5,3,['#c4dcff','#b0c4ff','#dcc4ff']],
    ['wick',1.4,2.8,['#c79cff','#ff9fe0','#8fb0ff']],
    ['lace',1.4,2.8,['#a8d8e8','#d0e8f8','#c0c0f8']],
    ['moon',1.2,2.6,['#7fffd0','#8fb8ff','#ffb0ea']]],
    wall:[['drape',7,.9,2,['#59f5e0','#7fb0ff','#c58cff','#8affb0']],['shelf',6,.6,1.7,['#5f7bd8','#7f6fd8','#4fa8b8']]]}
};

/* the landmarks far out are planted by their own files. How far from the middle of each one nothing grows here; the ones that are not
   named keep off as far as their ground reaches */
const OFF={babylon:185,galleon:60,wreck:150,harbor:150,ring:75,bones:95,cave:48};
const sites=Object.entries(PLACES.list).map(([t,d])=>({x:d.at[0],z:d.at[1],r:OFF[t]??(d.own?d.reach||300:d.r+30)}));

function sow(c){
  const q=Math.hypot(c.x,c.z);
  if(q<150||q>WILDS.EDGE)return;
  const here=sites.filter(p=>Math.hypot(p.x-c.x,p.z-c.z)<p.r+30);
  if(here.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<p.r-30))return;
  const pools=c.big.filter(L=>L.pool).map(L=>L.pool),spots=[...c.ore.map(o=>[o.x,o.z,1.3]),...(c.low||[]).map(o=>[o.x,o.z,o.r+.55])];
  const rocks=c.rocks.map(r=>[r.o.x,r.o.z,r.q+.25]);
  let sd=0;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),G={},STEP=1.9,n=Math.floor(CELL/STEP),part=coarse?.4:1;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=c.x-CELL/2+(i+rn())*STEP,z=c.z-CELL/2+(j+rn())*STEP,luck=rn(),pick=rn(),big=rn(),turn=rn();
    if(luck>.68*part)continue;
    // the thickest drift of all regions still says no here: skip the slow questions
    const v=noise(x*.075+70,z*.075+11);
    if(luck>(.14+.54*ss(.28,.52,v))*part)continue;
    // the regions reach into each other a little, so no straight line shows where one ends
    let R=LAND[WILDS.regionAt(x+(pick-.5)*14,z+(big-.5)*14)?.id];
    if(!R)continue;
    const y=H(x,z),g=WILDS.grass(x,z,y,0)*PLACES.bare(x,z),steep=R.steep;
    if(R.grass&&g<.25)R=R.sand;
    else if(!R.grass&&g>.25)continue;
    const thick=ss(R.edge[0],R.edge[1],v),open=WILDS.flatAt(x,z);
    // on level ground kept for building they stand thinner, and most of all in the middle
    if(luck>(R.few+(R.full-R.few)*thick)*(1-.55*open)*part)continue;
    const gx=(H(x+.8,z)-H(x-.8,z))/1.6,gz=(H(x,z+.8)-H(x,z-.8))/1.6,sl=Math.hypot(gx,gz);
    if(sl>steep||here.some(p=>Math.hypot(p.x-x,p.z-z)<p.r))continue;
    if(FLATS.near(x,z)||FLATS.lava(x,z)<1.5||WILDS.plot(x,z,1)||DEPOSITS.at(x,z,.5))continue;
    if(WILDS.hot.some(p=>Math.abs(p.x-x)<6&&Math.abs(p.z-z)<6)||pools.some(p=>Math.hypot(p.x-x,p.z-z)<p.r*1.25+.6))continue;
    if(rocks.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2])||spots.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]))continue;
    // the kind changes slowly over the land, with a little of the next one mixed in
    const D=R.drift[Math.floor(noise(x*.03+7,z*.03+190)*R.drift.length*1.7+pick*.7)%R.drift.length],s=mix(D[1],D[2],big*big)*(.75+.35*thick);
    const f=D[0]=='glass'?.15:sl>.5?1:.8;
    (G['b_'+D[0]]||=[]).push({x,y:y-.02-.05*sl*s,z,s,r:sl>.5?0:turn*TAU,b:.4,rx:Math.atan(gz)*f,rz:-Math.atan(gx)*f,c:D[3][Math.floor(pick*97)%D[3].length],o:turn*61%1})
  }
  SCRUB.show(c,G,KEEP);
  climb(c,rn,here)
}
// what grows on the steep walls of the two dark regions, besides what cliff() in wilds.js puts there
function climb(c,rn,here){
  const W=LAND[WILDS.regionAt(c.x,c.z)?.id]?.wall;
  if(!W)return;
  for(const[kd,n0,a,b,cs]of W){
    const want=Math.round(n0*(coarse?.4:1)),L=[];
    for(let q=0;q<want*3&&L.length<want;q++){
      const x=(c.i+rn())*CELL,z=(c.j+rn())*CELL,s=a+(b-a)*rn()*rn(),col=cs[Math.floor(rn()*cs.length)],tilt=rn();
      const gx=(H(x+1.2,z)-H(x-1.2,z))/2.4,gz=(H(x,z+1.2)-H(x,z-1.2))/2.4;
      if(Math.hypot(gx,gz)<.9||here.some(p=>Math.hypot(p.x-x,p.z-z)<p.r)||FLATS.near(x,z))continue;
      // wall above it, or a plate hangs in the open water off the rim
      const sl=Math.hypot(gx,gz);
      if(kd=='shelf'&&H(x+gx/sl*1.6*s,z+gz/sl*1.6*s)-H(x,z)<s*.7)continue;
      L.push({x,y:H(x,z)+.1*s,z,s,r:Math.atan2(-gx,-gz)+(tilt-.5)*.5,b:s,rx:(tilt-.5)*.2,rz:0,c:col})
    }
    if(!L.length)continue;
    const im=new T.InstancedMesh(K.geoOf(kd),K.matOf(kd),L.length),q={im,a:L,kd,far:85};
    L.forEach((e,i)=>im.setColorAt(i,tone.set(e.c)));
    im.userData.kd=kd;
    K.place(q);
    im.computeBoundingSphere();
    im.receiveShadow=true;
    c.big.push(q);
    scene.add(im)
  }
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  sow(c)
};
return{LAND,PLANTS,sites}
})();
