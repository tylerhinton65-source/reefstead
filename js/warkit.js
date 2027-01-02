/* The small things aboard the carrier and the submarine, close enough to touch: meters, radio cabinets, a gramophone, a fire hose,
   rope, signal flags, curtains and boots (Tyler, Jan 2 2027: "upping the graphics a bit on this carrier for things like radios,
   instrument panels").
   Load after warbirds.js, before carrier.js. One global: WARKIT. Everything goes into the Kit that WARBIRDS.use chose, at its present place.
   gauge(r,turn,o)      a meter that faces +z. turn is where its needle points, o.to where the red part of the scale begins (0 to 1)
   cabinet(w,h,seed)    a tall rack of radio gear that faces +z, standing on y 0
   radio(w,h,d,seed)    one receiver on a desk, its middle at 0, its underside at y 0
   gramophone()         on its own cabinet, .9 wide, standing on y 0
   fireHose()           flat canvas hose on its rack, for a wall at z 0
   rope(points,r)       laid rope along a line. coil(R,r,n) a stack of it on the deck
   flag(a,b,w,c,i)      a signal flag whose hoist runs along its line from a to b. Both sides show
   curtain(h,l,c)       hangs from y 0 down, pleats along z, l long
   boots()              a pair, toes to +z */
const WARKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,W=WARBIRDS;
const{put,box,tilt,pole,pipe,lathe,disc,ring,ball,loft,shell}=W,{GUN,GREY,PALE,RUST,DARK,BRASS,WHITE,RED,OLIVE,CANVAS}=W.col;
const CREAM='#efe5c6',BAKE='#2a211c',PANEL='#454f54',few=()=>W.small;
const mix=(a,b,t)=>a+(b-a)*t;

/* ---- meters, knobs, switches ---- */
// printed lines, labels and small heads are flat: there are hundreds, and a box costs six times as much
const flat=(w,h,c,x,y,z,rz=0)=>put(new T.PlaneGeometry(w,h),c,47,x,y,z,0,0,rz);
const spot=(r,c,x,y,z,n=6,kd=55)=>put(new T.CircleGeometry(r,n),c,kd,x,y,z);
function gauge(r=.2,turn=0,o={}){
  put(lathe([[r*1.02,0],[r*1.04,.035],[r*.97,.064],[r*.86,.05]],20),o.rim||BRASS,55,0,0,0,PI/2);
  put(new T.CircleGeometry(r*.88,20),o.face||CREAM,47,0,0,.043,0,0,0,.06);
  const n=few()?0:11,z=.046,to=o.to??.78;
  for(let i=0;i<n;i++){
    const a=-2.2+i*.44,l=i%5?r*.1:r*.17,m=r*.74-l/2;
    flat(i%5?r*.026:r*.045,l,i/10>to?RED:DARK,S(a)*m,C(a)*m,z+.002,-a)
  }
  if(!few())flat(r*.34,r*.05,DARK,0,-r*.4,z+.002);
  const a=-2.2+4.4*(.5+.5*S(turn*1.7+.4));
  tilt(0,0,z+.006,0,0,-a,()=>{flat(r*.055,r*.66,RED,0,r*.25,0);flat(r*.1,r*.2,DARK,0,-r*.14,0)});
  spot(r*.1,DARK,0,0,z+.011,8)
}
function knob(r=.04,turn=0){ // black bakelite with a white line on it
  spot(r*1.35,DARK,0,0,.012,14,47);
  put(lathe([[0,.05],[r*.8,.05],[r,0]].reverse(),few()?8:12),BAKE,47,0,0,.014,PI/2);
  tilt(0,0,.066,0,0,turn,()=>flat(r*.2,r*.8,WHITE,0,r*.45,0))
}
function toggle(up){
  spot(.022,PALE,0,0,.01);
  pole([0,0,.01],[0,up?.03:-.03,.06],.007,.011,PALE,4)
}
const pilot=(x,y,z,c)=>{spot(.031,PALE,x,y,z+.002,10);W.k.sp(.021,x,y,z+.002,c,1,1,1,.7,6)};
const screws=(w,h,z)=>{if(!few())for(const x of[-1,1])for(const y of[-1,1])spot(.012,PALE,x*(w/2-.03),y*(h/2-.03),z+.004)};
const label=(w,x,y,z)=>{box(w,.032,.006,x,y,z,DARK,{kd:47});if(!few())flat(w*.7,.009,CREAM,x,y,z+.006)};
// a long window with a scale, and the red line that stops at a station
function tuner(w,h,q){
  box(w+.05,h+.05,.03,0,0,0,DARK,{kd:55});box(w,h,.02,0,0,.014,'#f3dfa4',{kd:47,gl:.35});
  if(!few())for(let i=0;i<=16;i++)flat(.007,i%4?h*.25:h*.5,DARK,(i/16-.5)*w*.92,h*(i%4?.2:.12),.028);
  flat(.011,h*.95,RED,(q-.5)*w*.85,0,.031)
}
const vents=(w,h,n)=>{for(let i=0;i<n;i++)tilt(0,(i-(n-1)/2)*h/n,.008,.5,0,0,()=>box(w,h/n*.6,.012,0,0,0,GUN,{kd:55}))};

/* ---- radio gear ---- */
function cabinet(w,h,seed=0){
  const H=few()?3:Math.max(3,Math.round(h/.44)),e=(h-.2)/H,pw=w-.12;
  box(w,h-.1,.48,0,h/2+.05,0,GUN);box(w-.08,.1,.42,0,.05,0,DARK,{kd:47});box(w+.04,.05,.53,0,h+.01,0,PANEL);
  for(const s of[-1,1])box(.045,h-.12,.04,s*(w/2-.025),h/2+.05,.255,PALE,{kd:55});
  for(let j=0;j<H;j++){
    const y=.14+e*(j+.5),ph=e-.03,q=hash(seed+j*3.1,j),kind=j==H-2?0:j==0?4:1+Math.floor(q*3.99)%4,z=.262;
    tilt(0,y,0,0,0,0,()=>{
      box(pw-.03,ph,.03,0,0,.248,j%2?PANEL:'#3d484c');
      tilt(0,0,z,0,0,0,()=>screws(pw-.03,ph,.002));
      if(kind==0){ // the big meters, where your eye lands first
        const n=Math.max(2,Math.floor(pw/.42));
        for(let i=0;i<n;i++)tilt((i-(n-1)/2)*pw/n,.02,z,0,0,0,()=>{gauge(Math.min(.15,ph*.4),q*9+i*1.3);label(.14,0,-ph*.5+.035,.004)})
      }else if(kind==1){ // a tuning scale with two knobs
        tilt(-pw*.14,ph*.1,z,0,0,0,()=>tuner(pw*.52,ph*.36,q));
        tilt(pw*.28,.01,z,0,0,0,()=>knob(.07,q*6));tilt(pw*.41,-ph*.16,z,0,0,0,()=>knob(.034,-q*5));
        for(let i=0;i<4;i++)tilt(-pw*.36+i*pw*.14,-ph*.3,z,0,0,0,()=>toggle(hash(seed,i+j)>.5))
      }else if(kind==2){ // knobs in a row, each with its plate, and the lamps that still burn
        const n=Math.floor(pw/.2);
        for(let i=0;i<n;i++)tilt((i-(n-1)/2)*pw/n,-.01,z,0,0,0,()=>{knob(.036,hash(i,seed)*6);label(.1,0,-.085,.004)});
        for(let i=0;i<n;i+=2)pilot((i-(n-1)/2)*pw/n,ph*.34,z+.004,['#7dffb0','#ffb050','#ff5a48'][Math.floor(hash(i,seed+j)*3)])
      }else if(kind==3){ // a small meter, a loudspeaker and switches
        tilt(-pw*.33,0,z,0,0,0,()=>gauge(Math.min(.11,ph*.34),q*12,{rim:PALE}));
        tilt(pw*.02,0,z,0,0,0,()=>{spot(ph*.38,DARK,0,0,.005,18,47);put(ring(ph*.38,.012,18),PALE,55);for(let i=-3;i<4;i++)box(.012,2*Math.sqrt(Math.max(0,(ph*.36)**2-(i*ph*.1)**2)),.014,i*ph*.1,0,.006,GREY,{kd:55})});
        for(let i=0;i<6;i++)tilt(pw*(.27+(i%3)*.085),i<3?ph*.17:-ph*.17,z,0,0,0,()=>toggle(hash(i,j+seed)>.4))
      }else{ // air for the tubes, and two handles to pull the whole drawer out by
        tilt(0,0,z,0,0,0,()=>vents(pw*.66,ph*.7,few()?3:5))
      }
      if(kind!=2)for(const s of[-1,1]){const x=s*(pw/2-.045);pole([x,-ph*.3,z+.05],[x,ph*.3,z+.05],.012,.012,PALE,5);for(const e of[-1,1])box(.02,.02,.06,x,e*ph*.29,z+.025,PALE,{kd:55})}
    })
  }
}
function radio(w=.6,h=.44,d=.4,seed=0){
  shell([[-d/2,w/2,h,.02],[d/2-.02,w/2,h,.02],[d/2,w/2-.015,h-.015,.035]],seed%2?OLIVE:'#3c464a',54,.16,12);
  for(const x of[-1,1])for(const z of[-1,1])put(disc(.025,.03,8),DARK,47,x*(w/2-.06),.01,z*(d/2-.06));
  const z=d/2+.002;
  box(w-.05,h-.07,.012,0,h/2+.01,z,PANEL);
  tilt(0,h/2+.01,z+.006,0,0,0,()=>screws(w-.05,h-.07,0));
  tilt(-w*.24,h*.62,z+.006,0,0,0,()=>gauge(Math.min(.1,h*.24),seed*2.3,{rim:PALE}));
  tilt(w*.17,h*.72,z+.012,0,0,0,()=>tuner(w*.42,h*.2,hash(seed,4)));
  tilt(w*.17,h*.36,z+.006,0,0,0,()=>knob(.062,seed));
  for(const[i,x]of[[0,-.36],[1,-.2],[2,-.04],[3,.38]])tilt(w*x,h*.25,z+.006,0,0,0,()=>knob(.026,i*2+seed));
  pilot(w*.4,h*.5,z+.012,seed%2?'#ffb050':'#7dffb0');
  pipe([[-w*.2,h,0],[-w*.18,h+.05,0],[w*.18,h+.05,0],[w*.2,h,0]],.012,DARK,55,6);
  if(!few())for(let i=0;i<5;i++)box(.012,.006,d*.5,w*.28+i*.03,h+.002,0,DARK,{kd:47})
}

/* ---- a gramophone: cabinet, plate, arm and horn, all of one piece ---- */
function gramophone(){
  const OAK='#6b4a30',LIGHT='#8a6440';
  box(.86,.74,.66,0,.45,0,OAK,{kd:47});box(.94,.07,.74,0,.045,0,LIGHT,{kd:47});box(.94,.045,.74,0,.84,0,LIGHT,{kd:47});box(.88,.05,.68,0,.885,0,OAK,{kd:47});
  // two doors with a cloth front, where the sound came out of the smaller sort
  for(const s of[-1,1]){box(.37,.56,.02,s*.2,.45,.335,LIGHT,{kd:47});box(.28,.46,.02,s*.2,.45,.342,'#7f6a48',{kd:47});put(ball(.016,8),BRASS,55,s*.035,.47,.36)}
  // the plate, a record with its grooves, and the label
  const px=-.1,pz=.05,y=.915;
  put(lathe([[0,0],[.3,0],[.31,.012],[.31,.03],[.29,.036],[0,.036]],32),PALE,55,px,y,pz);
  put(lathe([[0,.05],[.1,.05],[.105,.046],[.14,.05],[.15,.045],[.19,.05],[.2,.045],[.24,.05],[.25,.045],[.275,.048],[.28,.04],[.275,.036],[0,.036]],40),'#17191a',56,px,y,pz);
  put(disc(.085,.006,22),RED,47,px,y+.053,pz);put(disc(.01,.05,8),PALE,55,px,y+.06,pz);
  // the bracket at the back holds both the arm and the horn
  const bx=.3,bz=-.24;
  put(lathe([[0,0],[.085,0],[.085,.02],[.045,.05],[.04,.2],[.052,.22],[.052,.27],[0,.28]],18),BRASS,55,bx,.91,bz);
  pipe([[bx,1.13,bz],[bx+.01,1.145,bz+.09],[bx-.04,1.14,bz+.24],[bx-.15,1.1,bz+.33],[bx-.2,1.04,bz+.35]],.019,BRASS,55,8);
  tilt(bx-.215,1.02,bz+.355,0,.5,0,()=>{put(disc(.05,.03,18),PALE,55,0,0,0,0,0,PI/2);put(ring(.05,.008,18),BRASS,55,0,0,0,0,PI/2);pole([0,-.03,.01],[0,-.05,.02],.004,.004,PALE,4)});
  // the horn grows out of the same bracket: one swan neck that opens into a flower
  const P=[[0,1.17,0,.038],[0,1.32,-.03,.042],[0,1.45,.0,.05],[0,1.55,.1,.065],[0,1.62,.23,.09],[0,1.68,.37,.13],[0,1.735,.5,.19],[0,1.78,.6,.27],[0,1.81,.66,.35],[0,1.82,.685,.4]],n=few()?12:24;
  const cv=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(q[0]-q[2]*.35,q[1],q[2]))),R=t=>{const u=t*(P.length-1),i=Math.min(P.length-2,Math.floor(u));return mix(P[i][3],P[i+1][3],u-i)};
  const X=new T.Vector3(1,0,.35).normalize(),rings=[],m=few()?10:16;
  for(let i=0;i<=m;i++){
    const t=i/m,p=cv.getPoint(t),d=cv.getTangent(t),u=new T.Vector3().crossVectors(d,X).normalize(),v=new T.Vector3().crossVectors(d,u),r=R(t);
    rings.push(Array.from({length:n},(_,j)=>{const a=j/n*TAU,q=r*(1+Math.max(0,t-.55)*.16*Math.abs(C(a*4)));return[p.x+(u.x*C(a)+v.x*S(a))*q,p.y+(u.y*C(a)+v.y*S(a))*q,p.z+(u.z*C(a)+v.z*S(a))*q]}))
  }
  tilt(bx,0,bz,0,0,0,()=>{
    const skin=(L,c,inner)=>{ // both sides of it
      const p=[],ix=[],uv=[];
      L.forEach((q,i)=>q.forEach((e,j)=>{p.push(...e);uv.push(j/n*2,i*.08)}));
      for(let i=0;i<L.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;inner?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
      const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();put(g,c,55)
    };
    skin(rings,BRASS,0);skin(rings,'#c99b4c',1);
    const e=rings[m];pipe([...e,e[0]].filter((q,i)=>i%2==0||i==n),.01,BRASS,55,5)
  });
  // and the crank
  pole([.43,.6,.05],[.53,.6,.05],.014,.014,PALE,8);pole([.53,.6,.05],[.53,.46,.05],.012,.012,PALE,8);pole([.52,.46,.05],[.62,.46,.05],.02,.02,OAK,10,47)
}

/* ---- a fire hose: flat canvas in long folds over a rack, a red valve above it and a brass nozzle that hangs ready ---- */
function fireHose(){
  box(1.06,1.3,.05,0,0,-.03,'#a83a30');for(const s of[-1,1]){box(.05,1.3,.1,s*.53,0,0,'#8a2f28',{kd:55});box(1.1,.05,.1,0,s*.65,0,'#8a2f28',{kd:55})}
  // the pipe out of the wall, the valve and its wheel
  pipe([[-.36,.42,-.02],[-.36,.42,.1],[-.36,.4,.17],[-.36,.27,.17]],.045,RED,55,10);put(lathe([[0,-.08],[.05,-.08],[.075,-.03],[.075,.03],[.05,.08],[0,.08]],14),BRASS,55,-.36,.42,.1,PI/2);
  tilt(-.36,.42,.25,0,0,0,()=>{put(ring(.1,.015,22),RED,55);for(let i=0;i<3;i++)tilt(0,0,0,0,0,i*PI/3,()=>box(.19,.018,.014,0,0,0,RED,{kd:55}));pole([0,0,-.1],[0,0,.02],.014,.014,PALE,8)});
  put(lathe([[.05,0],[.062,.01],[.062,.05],[.05,.06]],16),BRASS,55,-.36,.22,.17);
  // the rack: a bar with a pin for each fold
  pole([-.3,.2,.14],[.46,.2,.14],.018,.018,PALE,8);for(const x of[-.28,.44])pole([x,.2,-.01],[x,.2,.14],.018,.018,PALE,7);
  // one long flat band, over the bar and down again
  const P=[[-.36,.2,.17],[-.36,.02,.17]],n=few()?4:7;
  for(let i=0;i<n;i++){const x=-.26+i*.62/(n-1);P.push([x-.03,-.44-.025*(i%3),.13+.03*(i%2)],[x+.012,-.47-.025*(i%3),.14],[x+.02,-.2,.15],[x+.03,.215,.15],[x+.05,.235,.14],[x+.065,.2,.15])}
  P.push([.45,-.02,.16],[.45,-.12,.17]);
  const cv=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q)),false,'centripetal'),g=new T.TubeGeometry(cv,P.length*3,.03,few()?5:6),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,.14+(p.getZ(i)-.14)*1.5); // wide from the wall, thin from the side, like a hose with no water in it
  g.computeVertexNormals();put(g,'#b9ab84',47);
  put(lathe([[0,-.52],[.022,-.52],[.03,-.5],[.024,-.46],[.034,-.3],[.05,-.14],[.06,-.13],[.06,-.06],[.045,-.05],[.045,0],[0,0]],18),BRASS,55,.45,-.1,.17);
  box(.16,.03,.05,.45,-.2,.12,PALE,{kd:55})
}

/* ---- rope: three strands laid round each other ---- */
function rope(pts,r=.1,c=CANVAS,closed=false){
  const cv=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),closed,'centripetal'),L=cv.getLength(),n=Math.max(4,Math.round(L/(few()?r*3:r*.85))),m=few()?6:9,F=cv.computeFrenetFrames(n,closed),p=[],uv=[],ix=[],v=new T.Vector3,tone=[];
  for(let i=0;i<=n;i++){
    cv.getPointAt(i/n,v);const N=F.normals[i],B=F.binormals[i],s=i/n*L/r*.95;
    for(let j=0;j<=m;j++){const a=j/m*TAU,w=Math.abs(C((a-s)*1.5)),q=r*(.74+.3*Math.sqrt(w));p.push(v.x+(N.x*C(a)+B.x*S(a))*q,v.y+(N.y*C(a)+B.y*S(a))*q,v.z+(N.z*C(a)+B.z*S(a))*q);uv.push(i/n*L,j/m*TAU*r);tone.push(.5+.6*w)}
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  // the Kit asks for the colour of each corner once, in order: dark in the grooves
  let i=0;const base=new T.Color(c),tmp=new T.Color;
  put(g,()=>tmp.copy(base).multiplyScalar(tone[i++%tone.length]),47)
}
function coil(R=.8,r=.1,n=5,c='#a8966a'){
  const P=[],st=few()?10:18;
  for(let k=0;k<n;k++)for(let i=0;i<st;i++){const t=k+i/st,a=i/st*TAU,q=R-.02*k+.025*S(a*3+k*2);P.push([S(a)*q,r+t*r*1.72,C(a)*q])}
  // its end slides off the top and lies along the deck
  const y=r+n*r*1.72;
  P.push([S(.3)*R,y,C(.3)*R],[S(.55)*R*1.16,y*.8,C(.55)*R*1.16],[S(.7)*R*1.4,y*.3,C(.7)*R*1.4],[S(.85)*R*1.6,r,C(.85)*R*1.6],[S(1.15)*R*1.9,r,C(1.15)*R*1.9],[S(1.35)*R*2.3,r,C(1.35)*R*2.3]);
  rope(P,r,c);
  const e=P[P.length-1];put(ring(r*.95,r*.3,12),'#e0d8c0',47,...e,0,1.2)
}

/* ---- cloth ---- */
function sides(g,c){for(const s of[1,-1]){const h=g.clone();if(s<0){h.index.array.reverse();const n=h.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1}put(h,c,47)}}
// a flag is sewn to a short rope along its whole hoist, and that is clipped into the line at both ends
function flag(a,b,w=.9,c=RED,i=0,c2=null){
  const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),L=D.length(),nu=few()?4:10,nv=few()?2:5,g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;
  for(let q=0;q<p.count;q++){
    const u=p.getX(q)+.5,t=.5-p.getY(q),f=u*u;
    p.setXYZ(q,A.x+D.x*t+u*w,A.y+D.y*t-f*w*.24-.03*S(u*7+i),A.z+D.z*t+u*.22*S(u*6.5+i*1.7+t*1.2))
  }
  g.computeVertexNormals();
  sides(g,c);
  if(c2){ // a second colour: a cross bar sewn on, a hair in front of both sides
    const h=new T.PlaneGeometry(1,.34,nu,1),e=h.attributes.position;
    for(const s of[-1,1]){const k=h.clone(),m=k.attributes.position;for(let q=0;q<m.count;q++){const u=e.getX(q)+.5,t=.5-e.getY(q),f=u*u;m.setXYZ(q,A.x+D.x*t+u*w,A.y+D.y*t-f*w*.24-.03*S(u*7+i),A.z+D.z*t+u*.22*S(u*6.5+i*1.7+t*1.2)+s*.012)}k.computeVertexNormals();sides(k,c2)}
  }
  pole(a,b,.026,.026,'#e0d8c0',6,47);
  for(const t of[-.03,1.03])put(ball(.045,8),BRASS,55,A.x+D.x*t,A.y+D.y*t,A.z+D.z*t);
  return L
}
// a curtain pushed together at one end of its rail: one cloth in soft pleats, on small rings
function curtain(h=.6,l=.5,c='#4b6a5e',q=0){
  const nz=few()?10:22,nh=few()?2:3,g=new T.PlaneGeometry(1,1,nz,nh),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.5,t=.5-p.getY(i);
    p.setXYZ(i,.045*(.55+.6*t)*S(u*TAU*4.5+q)+.012*S(u*9+t*5),-h*t-.012*S(u*TAU*4.5+q+1)*t,(u-.5)*l*(1+.1*t))
  }
  g.computeVertexNormals();
  let i=0;const base=new T.Color(c),tmp=new T.Color,N=(nz+1)*(nh+1);
  sides(g,()=>{const u=(i++%N)%(nz+1)/nz;return tmp.copy(base).multiplyScalar(.82+.26*S(u*TAU*4.5+q))});
  for(let j=0;j<5;j++)put(ring(.02,.005,10),BRASS,55,0,.012,(j/4-.5)*l*.92)
}
function boots(){
  const LEATHER='#3a2c24';
  for(const s of[-1,1])tilt(s*.1,0,s*.03,0,s*.14,0,()=>{
    shell([[-.12,.05,.035,0],[-.02,.046,.03,.0],[.06,.056,.03,0],[.17,.05,.03,0],[.2,.03,.028,.004]],'#1b1715',47,.6,few()?6:12);
    loft([[-.115,.03,.12],[-.07,.047,.14],[0,.05,.13],[.07,.053,.1],[.14,.05,.082],[.185,.032,.062],[.195,.012,.045]].map(([z,w,t])=>Array.from({length:few()?8:14},(_,i)=>{const n=few()?8:14,a=i/n*TAU;return[S(a)*w,.028+(C(a)*.5+.5)*(t-.028),z]})),LEATHER,47);
    // the shaft: soft leather that leans and folds a little, open on top
    const at=(y,r,x,d)=>Array.from({length:few()?8:14},(_,i)=>{const a=i/(few()?8:14)*TAU;return[x+S(a)*r,y,-.06+d+C(a)*r*1.18]});
    loft([at(.06,.05,0,.01),at(.12,.05,0,0),at(.17,.054,.004,-.006),at(.21,.051,.006,0),at(.27,.058,.01,-.004),at(.33,.062,.014,0),at(.335,.057,.014,0)],LEATHER,47);
    put(disc(.055,.008,14),'#120f0e',47,.014,.322,-.06);
    for(const e of[-1,1])pipe([[.014+e*.058,.3,-.06],[.014+e*.07,.35,-.075],[.014+e*.07,.35,-.045],[.014+e*.058,.3,-.05]],.006,'#8a6440',47,4);
    box(.085,.03,.06,0,.014,-.085,'#1b1715',{kd:47})
  })
}
return{gauge,cabinet,radio,gramophone,fireHose,rope,coil,flag,curtain,boots,knob}
})();
