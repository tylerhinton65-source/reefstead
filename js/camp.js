/* The inflatable camp: a little life raft with a tent on it, for nights far from home. js/game/camp.js carries it, blows it up and walks you round in it.
   y = 0 is the sea floor it lies on, the big window looks along +z and the way in is at the back. +x is on your left when you face the window.
   Two fat air tubes lie on the ground, eight thinner ones hold up the cloth, and the top is clear, so you can watch the fish from bed.
   Angles go round from the front. up: how far up the cloth, from 0 at the tubes to TOP at the clear roof.
   CAMPKIT.shell, inside, flap, bag   put a part in a kit. flap is the door, which rolls up
   CAMPKIT.free(x,z)   where you can stand. spots: where things are used. wall(y): how wide the outside is at a height */
const CAMPKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
const{hash}=MODELS,{mug}=ROOMS.bits,{rb,hollow,lamplight}=POD.bits;
const ORANGE='#e8663a',CREAM='#f1e6cf',NAVY='#27465a',LINEN='#ecdcbd',OCHRE='#d99a4a',ROPE='#d8c79a',DARK='#26343a',STEEL='#aebbc0',TEAL='#3b8f92',MOSS='#6f8a63',BRICK='#b9553a',WARM='#ffcf86';
const FLOOR=.3,FOOT=.88,TALL=2.12,R=2.56,TOP=1.44,HIGH=FOOT+TALL; // floor, where the cloth starts, how far it rises, half its width
const EIGHT=PI/4;

/* ---- the cloth ---- it bulges a little between the ribs. inn: how far inside the outer skin */
const rad=u=>R*Math.pow(C(u),.6),rise=u=>FOOT+TALL*Math.pow(S(u),.8);
function at(a,u,inn=0){
  const r=rad(u)-inn*C(u)+.11*Math.abs(C(4*a))*C(u);
  return[S(a)*r,rise(u)-inn*S(u),C(a)*r]
}
// a surface from a formula, with its front on the side that `out` says: 1 away from the middle, -1 toward it
function sheet(k,f,n,m,c,kind,out,glow=0){
  const p=[],q=[],ix=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){p.push(...f(i/n,j/m));q.push(i/n,j/m)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;
    ix.push(a,b,e,a,e,d)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(q,2));
  // which way round: look at one corner in the middle
  const h=(m>>1)*(n+1)+(n>>1),P=i=>V(...p.slice(i*3,i*3+3)),o=P(h),nrm=P(h+1).sub(o).cross(P(h+n+1).sub(o));
  if(nrm.dot(o.setY(o.y-1.1))*out<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  g.setIndex(ix);
  g.computeVertexNormals();
  if(!k)return g;
  return k.add(g,c,glow,null,kind)
}
const pow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
// a window in one of the eight sides: middle and half its size, as an angle and as `up`
const WIN={front:{i:0,w:.345,u:.62,h:.44},left:{i:2,w:.22,u:.66,h:.27},right:{i:6,w:.22,u:.66,h:.27},door:{i:4,w:.27,u:.55,h:.5}};
const rim=(h,t)=>[h.i*EIGHT+h.w*pow(C(t),.45),h.u+h.h*pow(S(t),.45)];
// one side of the tent, with or without a hole in it
function side(k,i,h,inn,c,kind,out,glow){
  const a0=(i-.5)*EIGHT;
  if(!h)return sheet(k,(x,y)=>at(a0+x*EIGHT,y*TOP,inn),9,9,c,kind,out,glow);
  sheet(k,(x,y)=>{
    const t=x*TAU,[a,u]=rim(h,t),m=Math.max(Math.abs(C(t)),Math.abs(S(t))),A=h.i*EIGHT+C(t)/m*EIGHT/2,U=S(t)>0?mix(h.u,TOP,S(t)/m):mix(h.u,0,-S(t)/m);
    return at(mix(a,A,y),mix(u,U,y),inn)
  },48,4,c,kind,out,glow)
}
function edge(k,h,inn,r,c,kind){
  const L=Array.from({length:40},(_,i)=>V(...at(...rim(h,(i+.5)/40*TAU),inn)));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L,true),56,r,6,true),c,0,null,kind)
}
const holeOf=i=>Object.values(WIN).find(h=>h.i==i);

// a bent tube with as few corners as it needs
const tube=(k,p,r,c,n,m)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a)),false,'centripetal'),n,r,m),c,0,null,17);

// something soft and full: a box with every edge and corner blown round. e: 1 is a ball, smaller is squarer
function cush(k,w,h,d,x,y,z,c,ry=0,rx=0,e=.42){
  const g=new T.SphereGeometry(1,20,10),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=Math.hypot(X,Z)||1,l=Math.pow(Math.min(1,q),.6);
    p.setXYZ(i,pow(X/q,e)*l*w/2,pow(Y,.75)*h/2,pow(Z/q,e)*l*d/2)
  }
  g.computeVertexNormals();
  return k.add(g,c,0,k.m(x,y,z,rx,ry),17)
}

/* ---- outside ---- */
function shell(k){
  // the two tubes, the skirt that hides uneven ground, and the ribs
  k.to(2.6,.34,0,.36,0,NAVY,0,PI/2,0,TAU,72);
  k.to(2.58,.27,0,.8,0,CREAM,0,PI/2,0,TAU,72);
  sheet(k,(x,y)=>[S(x*TAU)*(2.72-.1*y+.05*S(x*TAU*16)),.3-1.5*y,C(x*TAU)*(2.72-.1*y+.05*S(x*TAU*16))],96,1,'#1d3443',17,1);
  for(let i=0;i<8;i++){
    side(k,i,holeOf(i),0,ORANGE,17,1,.1);
    const a=(i+.5)*EIGHT;
    // far enough out that it doesn't show beside the rib inside
    tube(k,Array.from({length:9},(_,j)=>at(a,j/8*TOP,-.005)),.105,CREAM,14,8)
  }
  const y1=rise(TOP);
  k.to(rad(TOP)+.02,.1,0,y1,0,CREAM,0,PI/2,0,TAU,40);
  // clear cloth: the windows, and the roof
  for(const h of[WIN.front,WIN.left,WIN.right]){
    k.gl(sheet(null,(x,y)=>at(h.i*EIGHT+(x*2-1)*h.w*1.02,h.u+(y*2-1)*h.h*1.02,.01),10,10,0,0,1));
    edge(k,h,0,.045,CREAM,17)
  }
  k.gl(new T.SphereGeometry(rad(TOP)*1.02,28,8,0,TAU,0,PI/2),k.m(0,y1,0,0,0,0,1,.3,1));
  edge(k,WIN.door,0,.05,NAVY,17);
  // a rope all round, in loops, like on every life raft
  const n=16,loop=[];
  for(let i=0;i<=n*4;i++){const a=i/(n*4)*TAU;loop.push([S(a)*2.98,.5-.13*Math.abs(S(a*n/2)),C(a)*2.98])}
  tube(k,loop,.018,ROPE,128,5);
  k.fine(()=>{
    for(let i=0;i<n;i++){const a=i/n*TAU;k.at(S(a)*2.94,.52,C(a)*2.94,a,()=>k.bx(.13,.13,.05,0,0,0,ORANGE))}
    // sand bags hold it down
    for(let i=0;i<6;i++){
      const a=(i+.5)*TAU/6+.12,r=3.12,g=hash(i,7)*.4;
      k.at(S(a)*r,0,C(a)*r,a+g-.2,()=>{
        cush(k,.5,.3,.36,0,.15,0,'#b79d6b',0,0);
        k.pipe([[0,.28,-.02],[0,.42,-.12],[0,.52,-.2]],.018,ROPE)
      })
    }
    // seams and the patches of an owner before you
    for(const[i,u,s]of[[1,.5,.13],[5,.9,.1],[7,.36,.11]]){
      const p=at(i*EIGHT+.1,u,-.012),q=at(i*EIGHT+.1,u+.02,-.012);
      k.add(new T.CylinderGeometry(s,s,.012,20),i==5?TEAL:CREAM,0,k.m(...p,PI/2-Math.atan2(rad(u)-rad(u+.02),q[1]-p[1]),i*EIGHT+.1),17)
    }
  });
  // the step in front of the door, and the air bottle with its yellow valve
  cush(k,1.05,.42,.62,0,.24,-3.18,CREAM);
  for(const s of[-1,1])k.to(.2,.02,s*.3,.24,-3.18,NAVY,0,0,PI/2,TAU,20);
  const[x,y,z]=spots.valve;
  k.at(x,0,z,Math.atan2(x,z),()=>{
    k.cap(.15,.52,0,y-.3,.02,'#e0b32c',0,0,0,PI/2);
    for(const s of[-1,1])k.cy(.158,.158,.05,s*.18,y-.3,.02,DARK,0,24,0,0,PI/2);
    k.cy(.035,.035,.2,0,y-.08,.02,STEEL,0,14);
    k.to(.09,.02,0,y,.02,'#ffd23f',0,PI/2,0,TAU,24);
    k.st([-.08,y,.02],[.08,y,.02],.012,'#ffd23f');
    k.pipe([[0,y-.1,.02],[.16,y-.02,-.06],[.2,y-.1,-.22]],.025,DARK)
  });
  k.sign('IF ASLEEP, KNOCK SOFTLY',1.2,0,.83,-2.87,PI,CREAM,NAVY);
  // a small light on top that breathes, to find your way back to
  k.beacon(rad(TOP)*C(.4)+.04,y1+.06,-rad(TOP)*S(.4),'#ff9a4a',3.2,.42)
}
// the door: a curtain with a zip, which rolls up. Its own part, hung from its top edge
const HANG=(()=>{const[,y,z]=at(PI,WIN.door.u+WIN.door.h);return[0,y,z]})();
function flap(k){
  const h=WIN.door,f=inn=>(x,y)=>{
    const u=h.u+(y*2-1)*h.h,w=h.w*Math.pow(Math.max(0,1-Math.abs(y*2-1)**4.44),1/4.44)*1.01,p=at(PI+(x*2-1)*w,u,inn);
    return[p[0]-HANG[0],p[1]-HANG[1],p[2]-HANG[2]]
  };
  sheet(k,f(.03),12,14,CREAM,17,0,.08);
  // and the same turned round, for the other side
  const g=sheet(null,f(.03),12,14,0,17,0),ix=g.index.array;
  for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  g.computeVertexNormals();
  k.add(g,CREAM,.08,null,17);
  k.pipe(Array.from({length:9},(_,i)=>f(-.005)(.5,.02+.96*i/8)),.014,NAVY);
  k.pipe(Array.from({length:9},(_,i)=>f(.065)(.5,.02+.96*i/8)),.014,NAVY);
  const p=f(-.03)(.5,.4);
  k.rb(.05,.13,.03,.012,p[0],p[1],p[2],ORANGE)
}

/* ---- inside ---- */
const LAMPS=[[[0,2.75,0],.95,'#ffe0ae'],[[-1.45,.95,.95],1.15,'#ff9a4a'],[[1.5,2.3,-.4],.45,'#ffcf8e'],[[-1.3,2.3,-.9],.4,'#ffcf8e'],[[0,1.6,2.1],.25,'#7feee0']].map(([p,s,c])=>[V(...p),s,new T.Color(c)]);
const spots={bed:[1.35,.75,.1],store:[-1.55,.75,-.75],door:[0,1.55,-2.3],valve:[1.7,1.05,-2.55]};
function inside(k){
  const a0=k.A.p.length,b0=k.B.p.length;
  k.indoor=true;
  // the floor is a quilted air mattress, and the tubes show as a round bench along the wall
  k.la([[2.45,FLOOR],[1.2,FLOOR+.004],[0,FLOOR+.004]],0,0,0,'#567f80',0,56,17);
  for(const r of[.62,1.22,1.8])k.to(r,.012,0,FLOOR+.004,0,'#3f6668',0,PI/2,0,TAU,40);
  for(const[y,r,t,c]of[[.36,2.555,.325,NAVY],[.822,2.54,.264,CREAM]]){
    const g=new T.TorusGeometry(r,t,10,48);
    k.add(g,c,0,k.m(0,y,0,PI/2),17)
  }
  for(let i=0;i<8;i++){
    side(k,i,holeOf(i),.07,LINEN,17,-1);
    const a=(i+.5)*EIGHT;
    tube(k,Array.from({length:9},(_,j)=>at(a,j/8*TOP,.055)),.09,OCHRE,14,8)
  }
  for(const h of Object.values(WIN))edge(k,h,.075,.035,h.i==4?NAVY:OCHRE,17);
  const y1=rise(TOP),r1=rad(TOP);
  k.to(r1-.01,.125,0,y1-.03,0,OCHRE,0,PI/2,0,TAU,40);

  /* a round rug */
  k.la([[.95,FLOOR+.005],[.94,FLOOR+.022],[.6,FLOOR+.026],[0,FLOOR+.026]],-.1,0,-.35,BRICK,0,44,17);
  for(const[r,c]of[[.86,CREAM],[.55,OCHRE],[.26,CREAM]])k.to(r,.014,-.1,FLOOR+.022,-.35,c,0,PI/2,0,TAU,32);

  /* the bed on your left: an air bed, a sleeping bag that is folded open, and two pillows */
  k.at(1.36,FLOOR,.08,0,()=>{
    for(let i=0;i<4;i++)k.add(new T.CapsuleGeometry(.13,1.72,3,10),TEAL,0,k.m(-.36+i*.24,.13,0,PI/2),17);
    cush(k,1,.2,1.98,0,.29,-.02,MOSS,0,0,.25);
    cush(k,1.05,.17,1.25,0,.385,-.4,OCHRE,0,0,.28);
    cush(k,1.07,.1,.34,0,.445,.12,CREAM,0,.05,.3);
    cush(k,.56,.17,.34,.1,.43,.72,CREAM,.12,-.16);
    cush(k,.36,.15,.26,-.16,.47,.55,BRICK,-.5,-.35)
  });
  /* the heater: a fat little stove with a glowing coil behind bars */
  k.at(-1.45,FLOOR,.95,2.12,()=>{
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*.2,0,C(a)*.2],[S(a)*.17,.1,C(a)*.17],.016,DARK)}
    k.la([[0,.08],[.2,.08],[.23,.12],[.23,.17],[.2,.19]],0,0,0,TEAL,0,32,21);
    k.la([[.2,.56],[.235,.58],[.235,.64],[.17,.7],[0,.71]],0,0,0,TEAL,0,32,21);
    k.cy(.15,.17,.38,0,.375,0,'#5a2a18',0,24);
    for(let i=0;i<6;i++)k.to(.165,.014,0,.225+i*.062,0,'#ff8a3c',1,PI/2,0,TAU,18);
    for(let i=0;i<14;i++){const a=i/14*TAU;k.st([S(a)*.215,.17,C(a)*.215],[S(a)*.215,.58,C(a)*.215],.008,STEEL,5)}
    k.pipe([[-.2,.62,0],[-.24,.86,0],[0,.98,0],[.24,.86,0],[.2,.62,0]],.012,STEEL);
    // a kettle on top
    k.la([[0,.71],[.1,.71],[.125,.75],[.12,.81],[.06,.87],[0,.875]],0,0,0,CREAM,0,24,21);
    k.sp(.018,0,.89,0,DARK);
    k.pipe([[.1,.77,0],[.17,.8,0],[.2,.86,0]],.016,CREAM)
  });
  /* the locker: a dry box with two clips */
  k.at(-1.62,FLOOR,-.78,1.12,()=>{
    rb(k,.92,.42,.5,.07,0,.22,0,ORANGE,0,0,21);
    rb(k,.96,.11,.54,.07,0,.49,0,CREAM,0,0,21);
    for(const s of[-1,1]){rb(k,.09,.16,.03,.01,s*.27,.42,.27,DARK);rb(k,.09,.03,.05,.01,s*.27,.5,.28,STEEL)}
    k.pipe([[-.12,.555,0],[-.1,.6,0],[.1,.6,0],[.12,.555,0]],.014,DARK);
    rb(k,.26,.13,.008,.01,0,.24,.252,CREAM);
    for(const y of[.21,.24,.27])k.bx(.18-(y>.26?.06:0),.008,.004,0,y,.258,DARK);
    // what did not fit: a rolled blanket and a coil of rope
    k.cap(.09,.36,-.12,.645,-.05,MOSS,0,0,0,PI/2);
    for(let i=0;i<3;i++)k.to(.09-(i%2)*.015,.017,.3,.56+i*.028,-.02,ROPE,0,PI/2,i,TAU,20)
  });
  /* a tray by the window with a mug and a book */
  k.at(-.55,FLOOR,1.6,.3,()=>{
    k.cy(.28,.26,.05,0,.27,0,'#a8764a',0,32);
    k.to(.28,.016,0,.295,0,'#7d5236',0,PI/2,0,TAU,32);
    for(let i=0;i<3;i++){const a=i*TAU/3;k.st([S(a)*.2,0,C(a)*.2],[S(a)*.14,.26,C(a)*.14],.016,'#7d5236')}
    mug(k,.12,.295,.05,BRICK);
    rb(k,.17,.03,.23,.008,-.09,.312,-.02,TEAL,.4);
    k.bx(.16,.004,.215,-.09,.33,-.02,CREAM,0,.4)
  });
  cush(k,.62,.2,.62,.35,FLOOR+.1,1.72,OCHRE,.2);
  // small bulbs hang round the clear roof
  const n=12;
  k.pipe(Array.from({length:n*2+1},(_,i)=>{const a=i/(n*2)*TAU;return[S(a)*(r1+.16),y1-.2-(i%2?0:.05),C(a)*(r1+.16)]}),.007,DARK);
  for(let i=0;i<n;i++){
    const a=i/n*TAU,p=[S(a)*(r1+.16),y1-.29,C(a)*(r1+.16)];
    k.cy(.014,.014,.04,p[0],p[1]+.035,p[2],DARK,0,8);
    k.sp(.03,...p,WARM,1.2,1,1.25,1,10);
    if(i%2)k.lamps.push([...p,WARM,.55])
  }
  k.lamps.push([-1.45,FLOOR+.4,.95,'#ff8a3c',1.5]);
  // a wet towel, and a photo of somewhere dry
  const w=at(5*EIGHT,.42,.2);
  k.at(...w,5*EIGHT+PI,()=>{
    rb(k,.3,.24,.012,.008,0,.1,0,CREAM);
    k.bx(.25,.1,.004,0,.14,.009,'#8fd0e0');
    k.bx(.25,.06,.004,0,.06,.009,'#e6cf94');
    k.sp(.024,.07,.155,.01,'#ffd23f',0,1,1,.2,12);
    k.st([-.05,.05,.012],[-.035,.14,.012],.005,'#7d5236');
    for(let i=0;i<5;i++)k.st([-.035,.14,.013],[-.035+S(i*1.1-2.2)*.05,.14+C(i*1.1-2.2)*.028,.013],.005,'#4c8a4a')
  });
  k.indoor=false;
  lamplight(k.A,a0,0,0,0,LAMPS,FLOOR);
  lamplight(k.B,b0,0,0,0,LAMPS,FLOOR)
}

/* ---- packed: a fat roll with two straps, about as long as an arm ---- */
function bag(k){
  k.cap(.2,.5,0,.22,0,ORANGE,0,0,0,PI/2);
  for(const s of[-1,1]){
    k.to(.207,.02,s*.17,.22,0,NAVY,0,0,PI/2,TAU,32);
    rb(k,.06,.05,.03,.01,s*.17,.24,.21,STEEL);
    k.cy(.13,.13,.012,s*.452,.22,0,CREAM,0,24,0,0,PI/2)
  }
  k.pipe([[-.17,.42,0],[-.1,.52,0],[.1,.52,0],[.17,.42,0]],.02,NAVY);
  k.cy(.03,.03,.08,.0,.22,.21,STEEL,0,16,PI/2);
  k.to(.05,.012,0,.22,.255,'#ffd23f',0,0,0,TAU,22)
}

/* ---- walking about ---- */
const BODY=.2;
function free(x,z){
  if(Math.hypot(x,z)>2.24-BODY)return false;
  if(x>.84-BODY&&Math.abs(z-.08)<1+BODY*.6)return false;         // the bed
  if(Math.hypot(x+1.45,z-.95)<.27+BODY)return false;             // the heater
  if(Math.hypot(x+.55,z-1.6)<.27+BODY)return false;              // the tray
  const c=C(1.12),s=S(1.12),X=x+1.62,Z=z+.78;                    // the locker
  return!(Math.abs(X*c-Z*s)<.47+BODY*.7&&Math.abs(X*s+Z*c)<.27+BODY*.7)
}
// how wide it is outside at this height above the ground, or 0 above the roof
const wall=y=>y<1.1?2.95:y>HIGH+.2?0:R*Math.pow(Math.max(.02,1-Math.pow(Math.min(1,(y-FOOT)/TALL),2.5)),.3)+.12;
return{FLOOR,HIGH,WIDE:2.95,HANG,spots,shell,inside,flap,bag,free,wall}
})();
