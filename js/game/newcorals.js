/* ---------- One coral of its own for each region ----------
   Tyler, Dec 28 2026: "I think its worth adding more coral types". Six shapes that were not there yet, one for each region of the wide
   sea, so you can tell by the coral where you are:
     sands   bubble coral: a heap of pearly globes            ember  elkhorn: broad flat antlers in fire colours
     kelp    staircase coral: one plate that winds upward     deep   spring coral: soft wires that wind up, with beads of light
     meadow  toadstool: a thick stem and a folded cap         mesa   trumpet coral: a bouquet of striped trumpets
   They stand in small groups, now and then with one big one in the middle. The sea did not get fuller: as many repeated plants went
   from POOL in wilds.js, and in the coral gardens (PLOTS in oases.js) they took the places of older kinds. No new effects. */
const NEWCORALS=(()=>{
const{CELL,hs:h0}=WILDS.kit,{learn,stone,plant,spotOf}=OASES,S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2;
const hs=(i,j,k)=>h0(i+4100,j+4100,k+27000),W=new T.Color('#ffffff'),q=new T.Color;
// dark and cool at the foot, pale where it grows. The colour of each coral is put over it
const shade=t=>q.setRGB(.42,.4,.48).lerp(W,Math.min(1,Math.max(0,t)));
const MODELS={
  bubble(k,hi){
    k.add(new T.SphereGeometry(.5,hi?14:8,hi?6:4,0,TAU,0,PI/2),()=>shade(.12),0,k.m(0,-.08,0,0,0,0,1,.75,1),10);
    for(let i=0,n=hi?38:15;i<n;i++){
      const a=i*2.4,p=Math.sqrt((i+.3)/n)*1.5,r=(hi?.115:.17)*(.75+.6*hash(i,2)),R=.5;
      k.add(new T.SphereGeometry(r,hi?9:6,hi?7:4),(x,y)=>shade(.5+.42*y/r+.12*S(i)),.1,k.m(S(a)*S(p)*R,C(p)*R*.75+.02,C(a)*S(p)*R,0,0,0,1,1.12,1),12)
    }
  },
  stair(k,hi){
    // u goes round the plate's edge, over the top and back below, v along the winding
    const turns=2.7,nv=hi?64:26,nu=hi?10:6;
    const f=(u,v)=>{
      const a=v*turns*TAU,R=(1.02-.68*v)*(1-.9*ss(.965,1,v))*(1+.05*S(a*3.1)),b=-u*TAU,w=.5-.5*C(b),o=.05+R*w,th=.045*S(b)*(1-w*.6);
      return[S(a)*o,.12+v*1.75+w*w*.16+.05*w*S(a*4.3)+th,C(a)*o]
    };
    CREATURES.sheet(k,nu,nv,f,(u,v)=>shade((u>.5?.7:.4)+.45*ss(.55,1,.5-.5*C(u*TAU))).clone(),0,.05);
    taper(k,[[0,-.2,0],[.02,.7,0],[0,1.9,0]],.17,.05,hi?6:3,hi?8:5,(x,y)=>shade(.5+y*.2),0)
  },
  toadstool(k,hi){
    const n=hi?40:16,fold=(g,am)=>{
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),d=Math.hypot(x,z)/.95,e=d*d*d;
        p.setXYZ(i,x*(1+e*.1*S(a*3+1)),p.getY(i)+am*e*(.13*S(a*5)+.06*S(a*3+2)),z*(1+e*.1*S(a*3+1)))
      }
      g.computeVertexNormals();
      return g
    },lathe=P=>new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),n);
    k.add(fold(lathe([[.4,-.15],[.3,.12],[.24,.4],[.32,.62],[.62,.72],[.93,.78],[.97,.84],[.9,.9],[.55,.88],[0,.8]]),1),(x,y,z)=>shade(y<.6?.5+.35*y:y<.79?.5:.62+.3*Math.hypot(x,z)),.04,null,12);
    // the little pale flowers on top
    for(let i=0,m=hi?84:0;i<m;i++){
      const t=Math.sqrt((i+.5)/m)*.9,a=i*2.4,e=Math.pow(t/.95,3),r=t*(1+e*.1*S(a*3+1));
      k.add(new T.SphereGeometry(.03,5,3),()=>q.setScalar(1.35),.3,k.m(S(a)*r,.85+.07*ss(0,.6,t)+e*(.13*S(a*5)+.06*S(a*3+2)),C(a)*r,C(a)*t*.5,0,-S(a)*t*.5),10)
    }
  },
  elkhorn(k,hi){
    // flat paddles that reach out and up, each with a fan of round fingers at its end
    const n=hi?9:6,ball=(M,x,z,yaw,a,b,c,d)=>k.add(new T.SphereGeometry(1,hi?9:5,hi?6:3),(X,Y,Z)=>shade(d+.32*Z),.1,M.clone().multiply(k.m(x,0,z,0,yaw,0,a,b,c)),12);
    for(let i=0;i<n;i++){
      const t=i/n,l=(.62+.2*hash(i,3))*(1-.25*t),M=k.m(0,-.05,0,0,i*2.4,0).multiply(new T.Matrix4().makeRotationX(-(.3+.95*t+.12*hash(i,5))));
      ball(M,0,l*.62,0,.17+.05*hash(i,4),.06,l*.68,.55);
      const m=hi?4:3;
      for(let f=0;f<m;f++){
        const u=(f/(m-1)-.5)*1.7,e=.3*(1-.25*Math.abs(u))*(.85+.35*hash(i,f+7));
        ball(M,S(u)*(e+.08),l*1.02+C(u)*e*.75,u,.085,.052,e,.8)
      }
    }
    k.add(new T.SphereGeometry(.2,hi?10:6,hi?6:4),()=>shade(.25),0,k.m(0,-.04,0,0,0,0,1.3,.8,1.3),12)
  },
  coil(k,hi){
    // soft wires that wind upward like springs, with beads of light along them
    const n=hi?6:5;
    for(let i=0;i<n;i++){
      const a=i*2.4,h=1.05+1.05*hash(i,2),d=.1+.42*Math.sqrt(i/n),r=.13+.07*hash(i,4),w=2.2+1.3*hash(i,5),dir=i%2?1:-1;
      const at=t=>{const g=r*ss(0,.25,t)*(1-.55*t),b=a+dir*t*w*TAU;return[S(a)*d*(.35+t)+S(b)*g,-.1+h*t,C(a)*d*(.35+t)+C(b)*g]};
      const N=Math.round(w*(hi?7.5:4));
      for(let j=0;j<N;j++)k.st(at(j/N),at((j+1)/N),(hi?.026:.032)*(1-.45*j/N),'#'+shade(.02+.5*j/N).getHexString(),hi?4:3,.12);
      for(let j=1,m=hi?13:4;j<=m;j++)k.add(new T.OctahedronGeometry(j==m?.05:hi?.026:.04,hi?1:0),'#ffffff',.85,k.m(...at(j/m),0,0,0,1,1.3,1),5)
    }
  },
  trumpet(k,hi){
    // a bouquet of striped trumpets, each with a pale mouth and a dark throat
    const n=hi?13:8,m=hi?14:7;
    for(let i=0;i<n;i++){
      const a=i*2.4,d=Math.sqrt(i/n),h=(1.15-.55*d)*(.8+.4*hash(i,2)),r=.17+.07*hash(i,3),x=S(a)*d*.75,z=C(a)*d*.75,b=[S(a)*d*.22,-.08,C(a)*d*.22];
      const M=k.m(x,h,z,C(a)*d*.75,0,-S(a)*d*.75),g=new T.LatheGeometry([[.05,-.42],[.075,-.24],[r*.72,-.07],[r,.05],[r*.98,.09],[r*.74,.05],[r*.25,-.05],[0,-.04]].map(p=>new T.Vector2(...p)),m);
      const e=new T.Vector3(0,-.4,0).applyMatrix4(M);
      k.st(b,[(b[0]+e.x)/2+S(a)*.03,(b[1]+e.y)/2,(b[2]+e.z)/2+C(a)*.03],.06,'#8d8898',hi?6:3);
      k.st([(b[0]+e.x)/2+S(a)*.03,(b[1]+e.y)/2,(b[2]+e.z)/2+C(a)*.03],e.toArray(),.055,'#a39dac',hi?6:3);
      k.add(g,(X,Y,Z)=>{
        const w=Math.hypot(X,Z)/r;
        return Y>-.06&&w<.6?shade(.05+w*.5):shade((w>.9?1.1:.45+.4*ss(-.4,.05,Y))+(hi?.22*C(Math.atan2(X,Z)*7)*ss(.2,.6,w):0))
      },.08,M,0)
    }
  }
};
for(const id in MODELS)learn('c_'+id,stone(k=>MODELS[id](k,false)),mRock,coarse?null:stone(k=>MODELS[id](k,true)),{});

/* ---- where they grow ---- [kind, size from, to, how often a square has some, sets of colours: one group is of one set] */
const HOME={
  sands:['bubble',.9,1.7,.55,[['#ffd9c2','#ffc7d6','#ffe9c9'],['#bfe6e0','#d8f0dc','#c4dcf5']]],
  kelp:['stair',.8,1.5,.5,[['#f0b04a','#e0913f','#f2c86a'],['#6fc7a8','#8fd89a','#58b8b0']]],
  meadow:['toadstool',1.1,2,.55,[['#ffc2a0','#ffd9a8','#f7a892'],['#e3b5ff','#ffb8e0','#cfc0ff']]],
  ember:['elkhorn',1,1.9,.6,[['#ff6a2a','#ff8a3a','#f2502e'],['#ff4a48','#ff7a3a','#ffa040']]],
  deep:['coil',1,2,.6,[['#7ff0ff','#8fd0ff','#a0fff0'],['#ff9ff0','#c79aff','#ffb0d8']]],
  mesa:['trumpet',1,1.9,.55,[['#ff7a6a','#ff9a5c','#ffb86a'],['#7fdccb','#f7e08a','#a8e0a0']]]
};
const near=EMBERLIFE.rough;
function dress(c){
  const Q=Math.hypot(c.x,c.z);
  if(Q<150||Q>WILDS.EDGE-20)return;
  const L=HOME[WILDS.regionAt(c.x,c.z)?.id],g=spotOf(Math.floor(c.i/4),Math.floor(c.j/4));
  if(!L||hs(c.i,c.j,1)>L[3]||g&&g.i==c.i&&g.j==c.j)return;
  const here=BLOOM.sites.filter(p=>Math.hypot(p.x-c.x,p.z-c.z)<p.r+34),[kd,s0,s1,,sets]=L;
  // the most level of a few spots
  let b=null;
  for(let t=0;t<6;t++){
    const x=c.x+(hs(c.i,c.j,10+t)-.5)*30,z=c.z+(hs(c.i,c.j,20+t)-.5)*30,r=near(x,z,3);
    if(WILDS.flatAt(x,z)>.2||r>4||b&&r>b.r)continue;
    b={x,z,r}
  }
  if(!b)return;
  let sd=0;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),P=EMBERLIFE.planter(c,rn),cs=sets[Math.floor(rn()*sets.length)];
  P.all.push(...c.rocks.map(r=>[r.o.x,r.o.z,r.q]));
  const n=coarse?3:3+Math.floor(rn()*4),big=rn()<.3;
  for(let i=0,k=0;i<n*4&&k<n;i++){
    const a=rn()*TAU,d=k?1.6+rn()*4.2:0,x=b.x+S(a)*d,z=b.z+C(a)*d,s=k?mix(s0,s1,rn()*rn()):s1*(big?1.55:1);
    if(near(x,z,2.5)>2||here.some(p=>Math.hypot(p.x-x,p.z-z)<p.r)||WILDS.plot(x,z,1)||WILDS.hot.some(v=>Math.hypot(v.x-x,v.z-z)<7)||c.big.some(q=>q.pool&&Math.hypot(q.pool.x-x,q.pool.z-z)<q.pool.r*1.25+.8))continue;
    if(P.add('c_'+kd,x,z,s,P.pick(cs),s*(kd=='elkhorn'||kd=='toadstool'?.95:.7)))k++
  }
  plant(c,P.G,rn)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  dress(c)
};
return{HOME,MODELS}
})();
