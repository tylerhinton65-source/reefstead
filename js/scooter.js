/* ---------- The Commuter: the dive scooter you hold on to ----------
   Tyler, Jan 2 2027: "up the graphics on the commuter, some of the lights and buttons up front look a little behind the rest of the game".
   You see it from behind for hours, so most of the work is where the rider looks: a dashboard that faces you over the ring, two dials
   that really work (speed and depth), a battery screen, buttons, and a shaped propeller. +z is forward, the middle of the body is 0,0,0.
     body(k,still)   everything that stands still. still: also the needles, for pictures
     prop(k)         the propeller, turning round z, its middle at 0,0,0
     needle(k)       one needle, lying in a dial's own space. AT[0] is the speed dial, AT[1] the depth dial
     turnTo(v)       how far a needle turns for 0 to 1
   Profiles for `turn` go from back to front along the outside, so a cap ends in its middle; the other way round it is inside out.
     NOSE            where the multitool clicks on. Uses GEARKIT's helpers, so load it after that. One global: SCOOTKIT. */
const SCOOTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{turn,box,hose,skin,worn,noise,smin,loft}=GEARKIT;
const mix=(a,b,t)=>a+(b-a)*t;
const YELLOW='#f5b81c',INK='#161f24',RUBBER='#242f35',STEEL='#aebbc0',DULL='#7d8a90',PALE='#e6ece6',PETROL='#1a5166',CORAL='#f8653c',TEAL='#38ecd8',FACE='#06171b';
const METAL=2;
const NOSE=[0,.246,.2];
const round=(n,f,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*TAU;f(a,S(a),C(a),i)}};
// a small screw: GEARKIT's has more corners than you can see here
const bolt=(k,p,dir,r,c=STEEL)=>{
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...dir).normalize());
  turn(k,[[r,-r*.3],[r*.8,r*.5],[r*.4,r*.5],[0,r*.2]],c,{n:9,soft:1,k:METAL,m:new T.Matrix4().compose(new T.Vector3(...p),q,new T.Vector3(1,1,1))})
};
// draw in a space of its own
const within=(k,M,f)=>{const o=k.o;k.o=o.clone().multiply(M);f();k.o=o};
// a flat place that looks back at the rider: x is the rider's right, y up, z toward the eye. s leans it to the middle
const face=(x,y,z,up,s=0)=>{
  const n=new T.Vector3(-s,up,-1).normalize(),r=new T.Vector3(0,1,0).cross(n).normalize(),u=n.clone().cross(r);
  return new T.Matrix4().makeBasis(r,u,n).setPosition(x,y,z)
};
// the speed dial is on the rider's left, which is +x
const AT=[face(.104,.243,-.086,.36,.16),face(-.104,.243,-.086,.36,-.16)],SCREEN=face(0,.217,-.106,.4),turnTo=v=>PI*.72-Math.max(0,Math.min(1,v))*PI*1.44;
const EAR=[face(.172,.196,-.072,.5,.2),face(-.172,.196,-.072,.5,-.2)];

/* ---- the dashboard ---- */
const at=(M,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(M);
// how far from a round cup standing in a face: r wide, reaching back by d
const INV=new Map,v=new T.Vector3;
const cup=(M,x,y,z,r,d)=>{
  let I=INV.get(M);
  if(!I)INV.set(M,I=M.clone().invert());
  v.set(x,y,z).applyMatrix4(I);
  const a=Math.hypot(v.x,v.y)-r+.008,b=Math.abs(v.z+d/2)-d/2+.008;
  return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-.008
};
const slab=(x,y,z,c,h,r)=>{
  const a=Math.abs(x-c[0])-h[0]+r,b=Math.abs(y-c[1])-h[1]+r,e=Math.abs(z-c[2])-h[2]+r;
  return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(e,0))+Math.min(Math.max(a,b,e),0)-r
};
function housing(x,y,z){
  let d=slab(x,y,z,[0,.184,-.05],[.085,.028,.062],.014);          // the foot across the body
  d=smin(d,slab(x,y,z,[0,.15,.02],[.05,.03,.15],.02),.02);        // the spine along its top
  for(const s of[0,1]){
    d=smin(d,cup(AT[s],x,y,z,.0475,.05),.022);
    d=smin(d,cup(EAR[s],x,y,z,.027,.03),.02)
  }
  // nothing may cover the rims of the dials
  for(const M of AT){
    v.set(x,y,z).applyMatrix4(INV.get(M));
    d=Math.max(d,-Math.max(Math.hypot(v.x,v.y)-.0495,-.002-v.z))
  }
  return d
}
function dial(k,M,kind){
  within(k,M,()=>{
    // a screwed on ring, a dark well and the lit face in it
    turn(k,[[.0395,-.004],[.0395,.0035],[.0415,.0062],[.0448,.0062],[.0468,.0035],[.0468,-.003]].reverse(),STEEL,{n:48,e:.0006,k:METAL});
    turn(k,[[.0398,.0045],[.0375,.001],[.0375,.0008]],INK,{n:40,soft:1});
    turn(k,[[.0392,.0009],[0,.0009]],FACE,{n:40,soft:1,g:.12});
    round(8,(a,s,c)=>bolt(k,[s*.0432,c*.0432,.0056],[0,0,1],.0018,DULL),PI/8);
    // a thin lit line round the edge, and the marks
    const arc=(r,a,b,c,w=.0011)=>k.add(new T.RingGeometry(r-w/2,r+w/2,40,1,a,b-a),c,1,k.m(0,0,.0014),0);
    const A=turnTo(1)+PI/2,B=turnTo(0)+PI/2;
    arc(.0355,mix(A,B,.2),B,TEAL);
    arc(.0355,A,mix(A,B,.19),CORAL,.0018);
    for(let i=0;i<=20;i++){
      const big=i%5==0,a=turnTo(i/20),l=big?.0068:.0034,r=.0332-l/2;
      box(k,big?.0016:.0008,l,.0008,.0003,-S(a)*r,C(a)*r,.0016,i>16?'#ff9a6a':big?'#e9fffb':'#8ad8cf',{rz:a,s:1,g:big?.9:.6})
    }
    // a little sign: two arrows for speed, waves for depth
    if(kind)for(let i=0;i<2;i++)hose(k,[-2,-1,0,1,2].map(j=>[j*.0034,-.0165-i*.0045+(j%2?.0011:-.0011),.0016]),.0006,'#8ad8cf',{n:4,l:14,g:.7,bare:1});
    else for(let i=0;i<2;i++)for(const s of[-1,1])box(k,.0058,.001,.0006,.0003,-.0024+i*.0052,-.0187+s*.0018,.0016,'#8ad8cf',{rz:-s*.75,s:1,g:.7})
  })
}
function needle(k){
  box(k,.0019,.031,.0011,.0005,0,.0115,.0034,'#ff7a4d',{s:1,g:.85});
  turn(k,[[0,.0062],[.0036,.0058],[.0048,.0045],[.0048,.0014]].reverse(),RUBBER,{n:20,e:.0004})
}
// a round button you can press with gloves: a metal collar, a lit line and a rubber top
function button(k,x,y,r,c){
  const m=k.m(x,y,0);
  turn(k,[[r*1.02,-.002],[r*1.42,-.002],[r*1.42,.0022],[r*1.3,.0034],[r*1.05,.0034]],STEEL,{n:26,e:.0004,k:METAL,m});
  turn(k,[[r*.86,.0026],[r*1.05,.0026]].reverse(),c,{n:26,soft:1,g:1,m});
  turn(k,[[0,.0062],[r*.62,.0062],[r*.84,.005],[r*.86,.0018]].reverse(),RUBBER,{n:26,e:.0006,m});
  return m
}
function dashboard(k,still){
  skin(k,housing,[-.215,.11,-.15],[.215,.305,.19],.0095,(x,y,z)=>new T.Color(INK).multiplyScalar(1.05+.3*noise(x*190,y*190,z*190)),{k:0,id:'scooterdash'});
  AT.forEach((M,i)=>{
    dial(k,M,i);
    if(still)within(k,M,()=>within(k,k.m(0,0,0,0,0,turnTo(i?.3:.55)),()=>needle(k)))
  });
  // the screen in the middle: how full the battery is, and a light that says all is well
  within(k,SCREEN,()=>{
    box(k,.096,.036,.012,.0045,0,0,-.002,RUBBER);
    box(k,.085,.0265,.0016,.0006,0,0,.0042,FACE,{g:.12});
    for(let i=0;i<9;i++)box(k,.0046,.0115,.0008,.0004,-.033+i*.0065,-.0025,.0053,i<7?'#3fe0cc':'#17535a',{s:1,g:i<7?.85:.25});
    box(k,.0605,.0009,.0006,.0002,-.007,.0062,.0052,'#8ad8cf',{s:1,g:.5});
    box(k,.0605,.0009,.0006,.0002,-.007,-.0112,.0052,'#8ad8cf',{s:1,g:.5});
    box(k,.002,.006,.0008,.0003,.0265,-.0025,.0053,'#8ad8cf',{s:1,g:.5});
    // a lightning bolt
    box(k,.0017,.0078,.0007,.0003,.0352,.0006,.0053,'#ffd76a',{rz:-.5,s:1,g:.9});
    box(k,.0017,.0078,.0007,.0003,.0352,-.0052,.0053,'#ffd76a',{rz:-.5,s:1,g:.9});
    box(k,.0056,.0015,.0007,.0003,.0352,-.0023,.0053,'#ffd76a',{s:1,g:.9});
    for(const x of[-.045,.045])for(const y of[-.0152,.0152])bolt(k,[x,y,.004],[0,0,1],.0016,DULL)
  });
  // the ears: lights on the left, the red stop button under its guard on the right
  within(k,EAR[0],()=>{button(k,0,.0098,.0072,'#ffc877');button(k,0,-.0118,.0072,TEAL)});
  within(k,EAR[1],()=>{
    turn(k,[[.0125,-.002],[.0215,-.002],[.0215,.0015],[.0195,.003],[.0125,.003]],'#e9b322',{n:32,e:.0005});
    turn(k,[[0,.0135],[.009,.0132],[.0118,.0112],[.0122,.0085],[.009,.0068],[.0075,-.001]].reverse(),'#e2382c',{n:30,g:.22,e:.0008});
    round(3,(a,s,c)=>box(k,.0012,.0042,.0006,.0003,s*.006,c*.006,.0136,PALE,{rz:-a-PI/2,s:1}))
  });
  // cables down to the grips, held by a clip
  for(const s of[-1,1]){
    hose(k,[[s*.165,.182,-.05],[s*.185,.15,-.035],[s*.196,.11,-.045],[s*.207,.086,-.07]],.0045,RUBBER,{n:8,l:24});
    hose(k,[[s*.157,.18,-.045],[s*.17,.145,-.022],[s*.18,.105,-.025],[s*.2,.083,-.055]],.0034,s>0?'#c8452c':PETROL,{n:7,l:24})
  }
}

/* ---- the body ---- */
function hull(k){
  const paint=worn(YELLOW,.45),steps=(L,n)=>{ // painted wear needs corners to sit on
    const o=[];
    for(let i=0;i<L.length-1;i++)for(let j=0;j<n;j++)o.push([mix(L[i][0],L[i+1][0],j/n),mix(L[i][1],L[i+1][1],j/n)]);
    return[...o,L[L.length-1]]
  },cv=new T.SplineCurve([[.052,-.262],[.092,-.225],[.13,-.16],[.147,-.07],[.15,.02],[.146,.12],[.126,.205],[.096,.262],[.074,.29]].map(p=>new T.Vector2(...p))),
  R=z=>{let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2;cv.getPoint(m).y<z?a=m:b=m}return cv.getPoint(a).x};
  const run=(a,b,n,d=0)=>Array.from({length:n+1},(_,i)=>{const z=mix(a,b,i/n);return[R(z)+d,z]});
  const shell=(a,b,n)=>turn(k,[[R(a)-.006,a],...run(a+.002,b-.002,n),[R(b)-.006,b]],paint,{n:48,soft:1});
  shell(-.262,-.118,7);
  shell(-.11,.112,8);
  shell(.12,.29,8);
  turn(k,run(-.25,.285,12,-.005),INK,{n:28,soft:1}); // what shows in the seams
  // the white band with two thin lines
  turn(k,run(-.052,.052,3,.0014),PALE,{n:48,soft:1});
  for(const z of[-.06,.06])turn(k,run(z-.0035,z+.0035,1,.001),PETROL,{n:48,soft:1});
  // rubber bumpers, with a buckle on each side
  for(const z of[-.114,.116]){
    k.to(R(z)+.001,.0072,0,0,z,RUBBER,0,0,0,TAU,48);
    for(const s of[-1,1])within(k,k.m(s*(R(z)+.007),-.01,z),()=>{box(k,.008,.034,.021,.0025,0,0,0,STEEL,{k:METAL});box(k,.006,.02,.012,.002,s*.0035,-.002,0,INK);bolt(k,[s*.004,.012,0],[s,0,0],.0026)})
  }
  for(const z of[-.128,.13])round(8,(a,s,c)=>bolt(k,[s*(R(z)-.0006),c*(R(z)-.0006),z],[s,c,0],.0042,DULL),PI/8);
  // cooling slots low on each side
  for(const s of[-1,1])for(let i=0;i<5;i++){const z=.145+i*.011,a=1.95;within(k,k.m(s*S(a)*(R(z)-.001),C(a)*(R(z)-.001),z,0,0,-s*(a-PI/2)),()=>box(k,.005,.036,.005,.002,0,0,0,INK,{s:1}))}
  // a battery hatch on the belly with its latch
  within(k,k.m(0,-.149,.0),()=>{box(k,.085,.012,.15,.005,0,0,0,RUBBER);box(k,.03,.01,.018,.003,0,-.007,-.05,STEEL,{k:METAL})})
}
/* ---- the headlight: a bezel, a bright bowl with ribs, and a ring of small lights round one strong one ---- */
function headlight(k){
  turn(k,[[.0735,.284],[.0785,.288],[.0785,.322],[.074,.329],[.0645,.329],[.0625,.3245],[.0625,.305]],INK,{n:48});
  turn(k,[[.0755,.2955],[.0802,.2955],[.0802,.302],[.0755,.302]],CORAL,{n:48,e:.0008});
  turn(k,[[.0628,.325],[.05,.311],[.03,.3035],[.02,.3025]],'#d9e2e2',{n:48,soft:1,k:METAL});
  turn(k,[[0,.3125],[.012,.3115],[.0195,.307],[.021,.302]].reverse(),'#fff3c4',{n:28,soft:1,g:.8});
  round(12,(a,s,c)=>{
    turn(k,[[0,.005],[.0035,.0045],[.0055,.002],[.0058,-.002]].reverse(),'#fff3c4',{n:10,soft:1,g:.75,m:k.m(s*.042,c*.042,.3105)})
  });
  round(6,(a,s,c)=>box(k,.008,.011,.03,.0025,s*.0785,c*.0785,.308,INK,{rz:-a}),PI/6);
  // a guard over it
  for(const x of[-.024,.024])hose(k,[[x,-.066,.322],[x,-.05,.34],[x,0,.347],[x,.05,.34],[x,.066,.322]],.0032,STEEL,{n:8,k:METAL})
}
/* ---- the ring round the propeller, and the vanes that hold it ---- */
function duct(k){
  const c=new T.Color,A=new T.Color(PALE),B=new T.Color(CORAL);
  // one wing shaped hoop: blunt at the front, thin at the back
  turn(k,[[.2275,-.314],[.2255,-.28],[.2235,-.24],[.2245,-.214],[.231,-.2035],[.2405,-.2015],[.2475,-.207],[.2505,-.222],[.2505,-.262],[.247,-.3],[.2405,-.3165],[.2335,-.3195],[.2275,-.314]].reverse(),
    PETROL,{n:60,soft:1});
  // the painted band, with coral marks so you see which way is up
  turn(k,[[.2495,-.2895],[.2518,-.287],[.2518,-.26],[.2518,-.233],[.2495,-.2305]],(x,y,z)=>{const a=Math.abs(Math.atan2(x,y));return c.copy(a>.5&&a<.62||a>.7&&a<.82?B:A).multiplyScalar(.94+.08*noise(x*60,y*60,z*60))},{n:90,soft:1});
  // a soft lip at the back: you bump into things with it
  k.to(.2355,.0068,0,0,-.3175,RUBBER,0,0,0,TAU,64);
  round(12,(a,s,q)=>bolt(k,[s*.2488,q*.2488,-.3005],[s,q,-.25],.0042),PI/12);
  for(const a of[PI/3,-PI/3,PI]){ // the vanes end inside the ring
    within(k,k.m(0,0,0,0,0,-a),()=>{
      loft(k,[[.105,.0105,.031,0,2],[.15,.0075,.027,0,2],[.2,.0065,.024,0,2],[.2262,.011,.028,0,2]],RUBBER,{n:20,m:k.m(0,0,-.1+-.118,-PI/2)});
      box(k,.024,.012,.066,.004,0,.2215,-.226,INK)
    })
  }
}
/* ---- the grips: a bent tube, a collar, ribbed rubber and a brake lever ---- */
function grips(k){
  for(const s of[-1,1]){
    k.pipe([[s*.1,.05,0],[s*.2,.075,-.02],[s*.215,.082,-.09],[s*.222,.078,-.155]],.012,INK);
    k.add(new T.SphereGeometry(.021,20,14),RUBBER,0,k.m(s*.132,.06,-.006));
    turn(k,[[.011,-.012],[.0172,-.012],[.0172,.008],[.0145,.012],[.011,.012]],STEEL,{n:24,k:METAL,m:k.m(s*.2105,.0795,-.062,0,0,0)});
    hose(k,[[s*.2,.083,-.045],[s*.228,.1,-.055],[s*.25,.104,-.09],[s*.254,.1,-.125]],.0046,STEEL,{n:8,l:20,k:METAL})
  }
}
/* ---- where the multitool clicks on: a rail and two open clamps ---- */
function cradle(k){
  const[x,y,z]=NOSE;
  for(const q of[-.03,.05]){
    const low=q<0?.16:.1;
    k.add(new T.TorusGeometry(.0625,.0055,8,22,PI*.66),STEEL,0,k.m(x,y,z+q,0,0,PI*1.17),METAL);
    for(const s of[-1,1])box(k,.013,.016,.016,.004,x+s*.0542,y-.031,z+q,INK);
    box(k,.026,y-.06-low,.026,.005,0,(y-.06+low)/2,z+q,INK)
  }
}
function body(k,still){hull(k);headlight(k);duct(k);grips(k);cradle(k);dashboard(k,still)}

/* ---- the propeller: five swept blades, thick at the root and twisted, on a smooth hub ---- */
function prop(k){
  const N=12,M=12,c=new T.Color,base=new T.Color('#2b3a41'),tip=new T.Color(CORAL);
  for(let b=0;b<5;b++){
    const p=[],ix=[];
    for(let i=0;i<=N;i++){
      const t=i/N,r=mix(.028,.212,t),w=(.026+.05*S(PI*Math.min(1,t*.9+.08)))*(t>.9?1-.55*((t-.9)/.1)**2:1)*.5,th=mix(.0055,.0016,t),tw=mix(1.05,.36,Math.sqrt(t)),sw=.24*t*t;
      for(let j=0;j<M;j++){
        const a=j/M*TAU,u=C(a)*w,h=S(a)*th,x=u*C(tw)-h*S(tw),z=u*S(tw)+h*C(tw),q=sw+x/r;
        p.push(S(q)*r,C(q)*r,z)
      }
    }
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,d=i*M+(j+1)%M;ix.push(a,d,a+M,d,d+M,a+M)}
    const e=p.length/3;
    p.push(S(.24)*.2125,C(.24)*.2125,0);
    for(let j=0;j<M;j++)ix.push(N*M+j,N*M+(j+1)%M,e);
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
    k.add(g,(x,y)=>c.copy(Math.hypot(x,y)>.19?tip:base),0,k.m(0,0,0,0,0,b*TAU/5),0)
  }
  // the hub, its cone toward the rider, which is +z here: the propeller hangs in the outer group
  turn(k,[[.036,-.034],[.039,-.028],[.039,.014],[.036,.019]],INK,{n:32});
  turn(k,[[0,.062],[.008,.061],[.018,.055],[.028,.041],[.0345,.024],[.0355,.0185]].reverse(),CORAL,{n:32,soft:1});
  turn(k,[[.0352,.0165],[.0372,.0165],[.0372,.0205],[.0345,.0205]],STEEL,{n:32,e:.0005,k:METAL})
}
return{parts:{hull,headlight,duct,grips,cradle,dashboard},body,prop,needle,AT,NOSE,turnTo}
})();
