/* The mine: a drill rig that stands over one lump of ore. y=0 is the seafloor, the lump sits in the middle.
   The rules (where it goes, how fast it digs) live in js/game/mines.js. MINEKIT.STAND is where a worker stands.
   more[0] and more[1] are what the first and second upgrade add. Nothing up high may be wider than 0.6 from the middle: drones come down beside it.
   On the very top stands a dark lantern, one higher up with each upgrade: LIGHT says where its middle is, for the light that says a mine
   has no power. The model itself has no lamp up there, so that one can't be missed.
   BELT is the way the buckets run, one GAP apart: mines.js moves them as fast as it digs. */
const MINEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,H=PI/2;
const {Kit,TYPES,C:{TEA,AMB}}=MODELS;
const PEARL='#cdd7d6',GREY='#92a4a8',INK='#17303b',STEEL='#aebcc0',YELLOW='#ffbe1c',CORAL='#ff7044',ORE='#8a7468';
const STAND=[0,.5,2.55],BIN=[2.35,.62,0],LIGHT=[[0,6.3,0],[0,8.94,0],[0,10.02,0]];
const LEAN=.994,GAP=.29,BELT=[C(LEAN),S(LEAN)];

/* ---- shapes ---- */
// everything made in f gets this surface: 21 is glossy paint, 15 hull panels, 2 metal
const as=(k,kd,f)=>{const o=k.dk;k.dk=kd;f();k.dk=o};
// a beam with cut off corners from a to b, w0 wide at a and w1 at b. Its flat side faces out, away from the middle of the mine
function beam(k,a,b,w0,w1,c,kd=21){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),y=B.clone().sub(A).normalize(),z=new T.Vector3(A.x+B.x||.001,0,A.z+B.z);
  z.addScaledVector(y,-z.dot(y)).normalize();
  const x=new T.Vector3().crossVectors(y,z),g=new T.CylinderGeometry(1,1,L,8,1,true),P=g.attributes.position,Q=[[1,.62],[.62,1],[-.62,1],[-1,.62],[-1,-.62],[-.62,-1],[.62,-1],[1,-.62]];
  for(let i=0;i<P.count;i++){
    const q=Q[(8-i%9+1)%8],w=(P.getY(i)>0?w1:w0)/2;
    P.setX(i,q[0]*w);
    P.setZ(i,q[1]*w)
  }
  const f=g.toNonIndexed();
  f.computeVertexNormals();
  // the order of the corners decides which side is out
  const n=f.attributes.normal,p=f.attributes.position;
  if(n.getX(0)*p.getX(0)+n.getZ(0)*p.getZ(0)<0){
    for(let i=0;i<p.count;i+=3)for(const q of[p,f.attributes.uv]){
      const o=q.itemSize,t=q.array.slice(i*o+o,i*o+o*2);
      q.array.copyWithin(i*o+o,i*o+o*2,i*o+o*3);
      q.array.set(t,i*o+o*2)
    }
    f.computeVertexNormals()
  }
  k.add(f,c,0,new T.Matrix4().makeBasis(x,y,z).setPosition(A.add(B).multiplyScalar(.5)),kd)
}
// a frame with round corners, lying flat: w by d outside, t thick, h high from y up
function frame(k,w,d,r,t,h,x,y,z,c,kd){
  const way=(P,w,d,r)=>{
    P.moveTo(w-r,-d);P.absarc(w-r,-d+r,r,-H,0);P.lineTo(w,d-r);P.absarc(w-r,d-r,r,0,H);P.lineTo(-w+r,d);P.absarc(-w+r,d-r,r,H,PI);P.lineTo(-w,-d+r);P.absarc(-w+r,-d+r,r,PI,PI*1.5)
  };
  const s=new T.Shape,o=new T.Path,b=Math.min(.018,h*.25);
  way(s,w/2-b,d/2-b,r);
  way(o,w/2-t+b,d/2-t+b,Math.max(.02,r-t));
  s.holes.push(o);
  const g=new T.ExtrudeGeometry(s,{depth:h-b*2,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:5});
  k.add(g,c,0,k.m(x,y+b,z,-H),kd)
}
const hoop=(k,r,w,y,c,g=0,x=0,z=0,n=36)=>k.add(new T.TorusGeometry(r,w,w<.03?4:6,n),c,g,k.m(x,y,z,H)); // thin ones need few sides
// where leg i is, u of the way up
const leg=(i,u,d=0)=>{const a=PI/4+i*H,r=2.35-1.93*u+d;return[S(a)*r,.1+5*u,C(a)*r]};
// the lantern for the no power light: a cage of dark glass with nothing in it
function lantern(k,y){
  k.la([[0,-.34],[.25,-.34],[.25,-.3],[.19,-.26],[.19,-.22],[0,-.22]],0,y,0,INK,0,24);
  k.la([[.19,.22],[.215,.24],[.2,.29],[.1,.35],[0,.36]],0,y,0,PEARL,0,24,15);
  k.cy(.045,.06,.16,0,y-.15,0,STEEL,0,12);
  k.gl(new T.CylinderGeometry(.16,.16,.44,20,1,true),k.m(0,y,0));
  for(let i=0;i<4;i++){const a=i*H;k.st([S(a)*.18,y-.24,C(a)*.18],[S(a)*.18,y+.25,C(a)*.18],.014,STEEL,6)}
}

/* ---- the bucket hoist and the hopper it fills ---- */
const along=(k,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(1.4,1.35,0,0,0,LEAN));f();k.o=o};
function hoist(k){
  const[bx,by]=BIN;
  along(k,()=>{
    // two slim side plates with the belt between them
    for(const s of[-1,1]){
      k.rb(2.3,.2,.045,.02,0,.06,s*.25,PEARL,0,0,15);
      k.bx(2.1,.03,.05,0,.17,s*.25,YELLOW,0,0,0,0,21)
    }
    k.bx(2.3,.035,.44,0,.04,0,INK,0,0,0,0,18);
    k.cy(.15,.15,.54,-1.15,.03,0,GREY,0,20,H);
    // the hood at the top, where the buckets tip over into the hopper
    as(k,21,()=>{
      k.rb(.5,.46,.62,.1,1.2,.1,0,CORAL);
      k.cy(.12,.12,.16,1.2,.06,.36,YELLOW,0,18,H)
    });
    k.fine(()=>{
      for(const s of[-1,1]){
        for(let i=0;i<6;i++)k.cy(.03,.03,.03,-.95+i*.34,.06,s*.28,STEEL,0,8,H);
        k.cy(.075,.075,.05,-1.15,.03,s*.29,CORAL,0,14,H)
      }
      for(let i=0;i<3;i++)k.bx(.03,.02,.4,1.08+i*.1,.335,0,INK);
      k.cy(.05,.05,.03,1.2,.06,.45,INK,0,12,H)
    })
  });
  // the chute out of the hood
  k.bx(.3,.34,.4,2.14,2.13,0,INK,0,0,0,.25);
  for(const s of[-1,1]){
    k.st([1.5,1.38,s*.28],[1.78,1.15,s*.42],.03,STEEL,8);
    k.st([.72,-.5,s*.2],[.8,.5,s*.2],.05,STEEL,8)
  }
  /* the hopper: a steel tray, glass sides so you see the ore in it, and a striped rim */
  frame(k,1.28,1.44,.16,.06,.34,bx,by,0,PEARL,15);
  frame(k,1.28,1.44,.16,.06,.16,bx,by+.88,0,PEARL,15);
  frame(k,1.4,1.56,.2,.13,.09,bx,by+1.03,0,YELLOW,4);
  k.bx(1.17,.28,1.33,bx,by+.15,0,'#6a5b50',0,0,0,0,8); // a bed of crushed rock under the ore
  for(const x of[-1,1])for(const z of[-1,1])k.cy(.055,.055,.58,bx+x*.555,by+.61,z*.635,GREY,0,10);
  for(const s of[-1,1]){
    k.gl(new T.BoxGeometry(1.02,.56,.012),k.m(bx,by+.61,s*.68));
    k.gl(new T.BoxGeometry(.012,.56,1.18),k.m(bx+s*.6,by+.61,0))
  }
  // under it, the funnel and its valve
  const fun=new T.CylinderGeometry(.72,.2,.34,4,1).toNonIndexed();
  fun.computeVertexNormals();
  k.add(fun,GREY,0,k.m(bx,by-.17,0,0,PI/4),2);
  as(k,21,()=>k.cy(.15,.15,.14,bx,by-.38,0,CORAL,0,20));
  for(const x of[-1,1])for(const z of[-1,1]){
    k.cy(.05,.05,3,bx+x*.52,by-1.5,z*.6,STEEL,0,10);
    k.fine(()=>k.la([[0,0],[.15,0],[.15,.03],[.07,.08],[0,.08]],bx+x*.52,.02,z*.6,INK,0,16))
  }
  k.fine(()=>{
    for(const z of[-1,1]){
      k.st([bx-.5,.15,z*.6],[bx+.5,.5,z*.6],.022,STEEL,6);
      k.st([bx-.35,by,z*.73],[bx-.35,by+1.03,z*.73],.022,GREY,6);
      k.st([bx+.35,by,z*.73],[bx+.35,by+1.03,z*.73],.022,GREY,6)
    }
    // how full it is, on the outer side
    k.rb(.04,.24,.72,.02,bx+.645,by+.17,0,INK);
    for(let i=0;i<6;i++)k.bx(.02,.12,.07,bx+.67,by+.17,-.26+i*.104,i<5?TEA:AMB,1)
  })
}
/* the buckets on the belt, which move. One more than you see: the first and the last hide in the drum and in the hood */
function buckets(k){
  const d=.06;
  for(let i=0;i<7;i++){
    const x=-1.02+i*GAP,X=x*C(LEAN)-d*S(LEAN),Y=x*S(LEAN)+d*C(LEAN);
    k.at(X,Y,0,0,()=>{
      k.bx(.025,.2,.38,.07*C(LEAN)-.02,.09,0,YELLOW,0,0,0,LEAN-.5,21);
      k.bx(.17,.025,.38,-.02,.04,0,STEEL,0,0,0,LEAN-.75);
      k.fine(()=>{for(const s of[-1,1])k.sp(.085,-.02,.1,s*.09,ORE,0,1,.8,1,6)})
    })
  }
}

function rig(k){
  /* four legs lean in to the drive head over the ore */
  for(let i=0;i<4;i++){
    const a=PI/4+i*H,[x,,z]=leg(i,0);
    beam(k,leg(i,.13),leg(i,1),.25,.15,YELLOW);
    beam(k,leg(i,.3,.105),leg(i,.72,.082),.085,.06,INK,0); // a dark groove down the outside
    beam(k,leg(i,.1),leg(i,.17),.31,.3,GREY,2);
    // a foot with a joint, and a ram that levels it
    k.la([[0,0],[.44,0],[.44,.06],[.38,.11],[.2,.17],[.17,.3],[0,.3]],x,.02,z,INK,0,24);
    k.cy(.13,.13,5,x,-2.4,z,INK,0,10);
    k.st(leg(i,.02),leg(i,.14),.1,STEEL,14);
    k.at(x,.42,z,a,()=>k.cy(.15,.15,.3,0,0,0,CORAL,0,18,0,0,H));
    k.fine(()=>{
      for(let j=0;j<4;j++){const q=j*H+PI/4;k.cy(.035,.035,.06,x+S(q)*.32,.14,z+C(q)*.32,STEEL,0,6)}
      k.st(leg(i,.03,-.3),leg(i,.16,-.2),.05,CORAL,10);
      k.st(leg(i,.14,-.215),leg(i,.27,-.06),.028,STEEL,8);
      k.st(leg(i,.34,.15),leg(i,.44,.14),.014,TEA,6,1); // a small light in the groove
      for(const u of[.2,.24,.28])k.at(...leg(i,u,.01),a,()=>k.bx(.27-u*.1,.06,.27-u*.1,0,0,0,INK,0,0,-.37))
    })
  }
  /* two rings tie the legs together, with thin braces between. Nothing crosses lower down, where the worker looks in */
  for(const[u,w]of[[.62,.05],[.84,.04]])hoop(k,2.35-1.93*u,w,.1+5*u,STEEL);
  k.fine(()=>{
    for(let i=0;i<4;i++){
      k.st(leg(i,.62),leg(i+1,.84),.02,STEEL,6);
      k.st(leg(i+1,.62),leg(i,.84),.02,STEEL,6)
    }
  });
  /* the drive head: a round housing with a slit of light, three motors round it, and the lantern on top */
  k.la([[.3,4.86],[.5,4.9],[.62,4.98],[.64,5.06],[.64,5.16],[.57,5.2]],0,0,0,INK,0,34);
  k.la([[.57,5.2],[.6,5.24],[.6,5.34],[.55,5.4],[.5,5.66],[.43,5.82],[.3,5.91],[0,5.93]],0,0,0,PEARL,0,34,15);
  hoop(k,.6,.017,5.2,TEA,1);
  as(k,21,()=>hoop(k,.535,.028,5.47,YELLOW));
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    k.at(0,0,0,a,()=>{
      k.la([[0,5.16],[.13,5.16],[.13,5.5],[.11,5.53]],0,0,.56,GREY,0,18);
      as(k,21,()=>k.la([[.13,5.5],[.135,5.54],[.12,5.64],[.06,5.69],[0,5.7]],0,0,.56,CORAL,0,18));
      k.fine(()=>{for(let j=0;j<4;j++)hoop(k,.132,.011,5.22+j*.07,INK,0,0,.56,18)})
    })
  }
  k.fine(()=>{for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;k.cy(.025,.025,.03,S(a)*.6,4.965,C(a)*.6,STEEL,0,6)}});
  lantern(k,LIGHT[0][1]);

  /* the drill turns in a glass pipe, hung from the lower ring */
  k.gl(new T.CylinderGeometry(.55,.55,1.5,32,1,true),k.m(0,2.3,0));
  for(const[y,c]of[[1.55,PEARL],[3.05,PEARL]])k.la([[.53,-.06],[.59,-.06],[.61,-.03],[.61,.03],[.59,.06],[.53,.06],[.53,-.06]],0,y,0,c,0,32,15);
  hoop(k,.565,.014,2.3,STEEL);
  for(let i=0;i<4;i++){const a=PI/4+i*H;k.st([S(a)*.58,3.05,C(a)*.58],[S(a)*1.12,3.2,C(a)*1.12],.03,STEEL,8)}

  /* two floodlights on the lower ring, looking down at the ore */
  for(const s of[-1,1])k.at(s*.62,3.16,1.02,s*.35,()=>{
    k.add(new T.LatheGeometry([[0,.13],[.07,.13],[.1,.06],[.15,-.06],[.155,-.1],[.135,-.1],[.1,-.05],[0,-.05]].map(q=>new T.Vector2(...q)),22),PEARL,0,k.m(0,-.08,.1,.55),15);
    k.add(new T.CircleGeometry(.125,20),'#fff3c4',1,k.m(0,-.155,.055,.55+H));
    k.fine(()=>{k.st([0,.1,0],[-.16,-.06,.1],.018,INK);k.st([0,.1,0],[.16,-.06,.1],.018,INK)});
    k.lamps.push([s*.62,2.98,1.08,'#ffe9b8',1.3]) // only its glow
  });

  /* the collar round the hole */
  k.la([[1.27,.2],[1.5,.2],[1.6,.28],[1.6,.4],[1.53,.5],[1.36,.54],[1.27,.48],[1.27,.2]],0,0,0,CORAL,0,52,21);
  hoop(k,1.6,.02,.34,TEA,1,0,0,52);
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4;
    k.cy(.05,.06,1.4,S(a)*1.44,-.45,C(a)*1.44,STEEL,0,10);
    k.fine(()=>{k.at(0,0,0,a,()=>{k.bx(.2,.1,.1,0,.505,1.5,INK,0,0,.45);k.cy(.028,.028,.05,0,.56,1.44,STEEL,0,6)})})
  }

  hoist(k);

  /* the worker's deck: a grating in a round frame, with a bent rail */
  k.rb(1.9,.1,1.25,.16,0,.42,2.45,GREY);
  frame(k,1.96,1.31,.18,.07,.13,0,.37,2.45,PEARL,15);
  k.bx(1.5,.09,.02,0,.435,3.105,YELLOW,0,0,0,0,4);
  for(const s of[-1,1])for(const z of[2.1,2.85])k.cy(.055,.055,3,s*.78,-1.1,z,STEEL,0,10);
  k.fine(()=>{
    for(let i=0;i<11;i++)k.bx(1.7,.02,.035,0,.474,1.96+i*.1,INK);
    for(const y of[.78,1.1])k.pipe([[-.9,y,1.9],[-.9,y,2.5],[-.9,y,2.86],[-.74,y,3.02],[-.3,y,3.03],[.3,y,3.03],[.74,y,3.02],[.9,y,2.86],[.9,y,2.5],[.9,y,1.9]],y>1?.03:.018,y>1?YELLOW:STEEL);
    for(const s of[-1,1]){
      for(const z of[1.9,2.45])k.st([s*.9,.48,z],[s*.9,1.1,z],.024,STEEL,8);
      k.st([s*.72,.48,3.02],[s*.72,1.1,3.02],.024,STEEL,8)
    }
  });
  /* the control desk: a pedestal, a sloping panel and a small screen */
  k.rb(.84,.5,.3,.1,0,.72,1.9,PEARL,0,0,15);
  k.rb(.96,.07,.38,.1,0,.5,1.9,INK);
  k.bx(.845,.045,.305,0,.8,1.9,CORAL,0,0,0,0,21);
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,1.06,1.92,.42));
  k.rb(1.2,.1,.52,.1,0,0,0,PEARL,0,0,15);
  k.rb(1.1,.02,.44,.06,0,.055,0,INK);
  k.bx(.46,.012,.3,-.27,.07,0,'#0a4450',.55);
  k.fine(()=>{
    for(let i=0;i<5;i++)k.bx(.055,.012,.05+i*.04,-.45+i*.09,.074,.1-i*.02,i==4?AMB:TEA,1);
    for(let i=0;i<6;i++)k.cy(.027,.03,.04,.1+(i%3)*.1,.075,-.09+(i/3|0)*.13,[CORAL,TEA,YELLOW,'#5dff8a',AMB,CORAL][i],.5,12);
    k.st([.47,.05,.06],[.47,.23,.1],.016,STEEL);
    k.sp(.04,.47,.24,.105,CORAL)
  });
  k.o=o;
  /* the pump beside it, with a hose up to the drive head */
  k.rb(.5,.9,.62,.1,-1.36,.62,2.62,PEARL,0,0,15);
  k.rb(.54,.1,.66,.1,-1.36,1.1,2.62,YELLOW,0,0,21);
  k.cy(.06,.06,2.4,-1.36,-1,2.62,INK,0,10);
  k.rb(.56,.1,.68,.1,-1.36,.14,2.62,INK);
  k.pipe([[-1.36,1.14,2.5],[-1.36,1.4,2.44],[-1.4,1.65,2.1],[-1.3,2.1,1.55],[-.98,3,1.2],[-.72,3.8,.92],[-.56,4.6,.62],[-.48,5.02,.44]],.05,INK);
  k.fine(()=>{
    for(let i=0;i<5;i++)k.bx(.34,.03,.02,-1.36,.42+i*.07,2.935,INK);
    k.bx(.3,.05,.02,-1.36,.88,2.935,TEA,1);
    k.cy(.09,.09,.03,-1.63,.75,2.62,INK,0,18,0,0,H);
    hoop(k,.075,.02,1.16,CORAL,0,-1.36,2.5,16)
  })
}

/* the turning part: shaft, screw blade and cutter head */
function drill(k){
  k.cy(.13,.13,3.8,0,3.1,0,STEEL,0,20);
  k.cy(.24,.24,.4,0,4.7,0,INK,0,24);
  k.cy(.26,.26,.16,0,2.75,0,CORAL,0,24);
  const p=[],ix=[],N=90,H0=.5,H1=2.6;
  for(let i=0;i<=N;i++){
    const u=i/N,a=u*TAU*3.5,y=H0+(H1-H0)*u,r=.3+.16*(1-u);
    p.push(S(a)*.1,y,C(a)*.1,S(a)*r,y-.03,C(a)*r,S(a)*.1,y-.07,C(a)*.1);
    if(i<N){const q=i*3;for(const[c,d]of[[0,1],[1,2]])ix.push(q+c,q+d,q+c+3,q+d,q+d+3,q+c+3)}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g.toNonIndexed(),YELLOW,0,null,2);
  k.cy(.4,.06,.5,0,.4,0,INK,0,24);
  for(let i=0;i<6;i++){const a=i*TAU/6;k.st([S(a)*.38,.62,C(a)*.38],[S(a+.5)*.1,.14,C(a+.5)*.1],.045,STEEL,8);k.sp(.06,S(a)*.38,.6,C(a)*.38,'#ffe0a3',.3,1,1,1,8)}
}

/* a slim tower on the drive head, from y0 to y1, w wide at the bottom and v at the top */
function mast(k,y0,y1,w,v,n){
  const at=(i,u)=>{const r=w+(v-w)*u,a=PI/4+i*H;return[S(a)*r,y0+(y1-y0)*u,C(a)*r]};
  for(let i=0;i<4;i++)beam(k,at(i,0),at(i,1),.085,.06,YELLOW);
  for(let j=1;j<n;j++)hoop(k,w+(v-w)*j/n,.02,y0+(y1-y0)*j/n,STEEL,0,0,0,24);
  k.fine(()=>{for(let i=0;i<4;i++)for(let j=0;j<n;j++)k.st(at(i+j%2,j/n),at(i+1-j%2,(j+1)/n),.016,STEEL,6)})
}
// a smooth sleeve that hides the lantern below it, now that there is one higher up
const sleeve=(k,y0,y1,w,v)=>{
  k.la([[w*.8,y0],[w,y0+.03],[w,y0+.1],[w*.93,y0+.14],[v,y1-.1],[v+.03,y1-.06],[v+.03,y1],[v*.6,y1+.03],[0,y1+.03]],0,0,0,PEARL,0,32,15);
  hoop(k,w+.005,.014,y0+.12,TEA,1,0,0,32);
  hoop(k,v+.03,.02,y1-.03,CORAL,0,0,0,28)
};
/* the first upgrade: a second hoist and hopper, a tower on the drive head and a brighter collar */
function more1(k){
  k.at(0,0,0,PI,()=>hoist(k));
  sleeve(k,5.86,6.78,.42,.33);
  mast(k,6.8,8.1,.36,.25,3);
  // the head of the tower, with the lantern on it
  k.la([[.1,8.04],[.3,8.06],[.33,8.1],[.33,8.18],[.27,8.24],[.24,8.5],[.2,8.58],[0,8.6]],0,0,0,PEARL,0,30,15);
  hoop(k,.335,.016,8.14,TEA,1,0,0,30);
  as(k,21,()=>hoop(k,.26,.024,8.34,CORAL,0,0,0,28));
  lantern(k,LIGHT[1][1]);
  // the cable that hangs in the tower
  k.st([0,6.8,0],[0,8.08,0],.03,INK,8);
  k.fine(()=>{for(const y of[7.05,7.25,7.45])k.to(.05,.02,0,y,0,STEEL,0,H,0,TAU,12)});
  // two bands of light on the collar
  hoop(k,1.42,.03,.56,AMB,1,0,0,52);
  hoop(k,1.6,.02,.27,AMB,1,0,0,52)
}
/* the second: a taller tower with rings of light, pressure tanks at the back and a roof over the worker */
function more2(k){
  sleeve(k,8.56,9.5,.3,.22);
  k.la([[.22,9.5],[.25,9.54],[.25,9.6],[.19,9.66],[0,9.68]],0,0,0,INK,0,28);
  lantern(k,LIGHT[2][1]);
  for(const[y,r]of[[7.02,.5],[7.5,.46],[7.98,.42]]){
    k.la([[r-.03,-.04],[r+.02,-.04],[r+.04,0],[r+.02,.04],[r-.03,.04],[r-.03,-.04]],0,y,0,PEARL,0,36,15);
    hoop(k,r+.04,.016,y,TEA,1,0,0,36);
    k.fine(()=>{for(let i=0;i<4;i++){const a=PI/4+i*H;k.st([S(a)*.25,y,C(a)*.25],[S(a)*r,y,C(a)*r],.02,STEEL,6)}})
  }
  for(const s of[-1,1]){
    const x=s*.52,z=-2.5;
    k.la([[0,.42],[.2,.45],[.34,.55],[.4,.72],[.4,2.1],[.34,2.28],[.2,2.39],[0,2.42]],x,0,z,PEARL,0,34,15);
    as(k,21,()=>{k.cy(.412,.412,.2,x,1.86,z,CORAL,0,34);hoop(k,.42,.05,.72,YELLOW,0,x,z,34)});
    hoop(k,.405,.016,1.1,TEA,1,x,z,32);
    for(const q of[-1,1])k.cy(.05,.06,2.6,x+q*.27,-.6,z,STEEL,0,10);
    k.cy(.1,.12,.12,x,2.46,z,INK,0,18);
    k.pipe([[x,2.45,z],[x,2.85,z],[x,3.05,z+.15],[x*.9,3.4,-1.75],[x*.72,4.3,-1],[x*.6,4.85,-.68],[x*.55,5.05,-.5]],.065,STEEL)
  }
  k.fine(()=>{
    k.st([-.14,1.5,-2.5],[.14,1.5,-2.5],.06,INK,10);
    for(const s of[-1,1]){
      for(let i=0;i<3;i++)hoop(k,.403,.012,1.3+i*.14,GREY,0,s*.52,-2.5,28);
      // a round gauge on each
      k.cy(.09,.09,.05,s*.52,1.5,-2.91,STEEL,0,20,H);
      k.cy(.07,.07,.056,s*.52,1.5,-2.912,'#f2ffff',.3,20,H)
    }
  });
  // the roof over the control desk, a bent sheet with a lit edge
  for(const s of[-1,1])k.pipe([[s*.9,.48,2.05],[s*.9,2,2.05],[s*.9,2.5,2.1],[s*.88,2.71,2.3],[s*.86,2.73,2.6]],.045,YELLOW);
  const g=new T.CylinderGeometry(3.2,3.2,1.5,20,1,true,-.33,.66);
  for(const[r,c]of[[0,PEARL],[-.05,INK]]){
    const q=g.clone();
    if(r){
      q.scale(1-.05/3.2,.98,1-.05/3.2);
      const I=q.index.array;
      for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
      q.attributes.normal.array.forEach((v,i,A)=>A[i]=-v)
    }
    k.add(q,c,0,k.m(0,-.25,2.5,-H),r?0:15)
  }
  k.bx(1.7,.04,.05,0,2.84,3.24,TEA,1);
  k.pipe([[-1.03,2.77,3.25],[-.5,2.9,3.25],[0,2.945,3.25],[.5,2.9,3.25],[1.03,2.77,3.25]],.045,YELLOW);
  k.pipe([[-1.03,2.77,1.75],[-.5,2.9,1.75],[0,2.945,1.75],[.5,2.9,1.75],[1.03,2.77,1.75]],.045,YELLOW)
}

TYPES.mine={name:'Mine',r:3.3,h:6.7,node:1,txt:'Digs the ore it stands on, all by itself.',mk:rig,dyn:[{at:[0,0,0],mk:drill,an(){}},{at:[1.4,1.35,0],mk:buckets,an(){}}]};
return{STAND,BIN,LIGHT,BELT,GAP,more:[more1,more2]}
})();
