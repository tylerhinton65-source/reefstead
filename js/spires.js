/* More tower shapes: a wide base with a garden on its roof, a tower that twists as it climbs, and a slim spire with a glowing tip.
   They are floors like the round and long tower in js/skyline.js, which builds what they share. Here is only what makes each one look
   like itself (SKYKIT.STYLE). All of them have the elevator in the middle square, so they stand on each other in any order.
   sky.rad(angle, floor) is how far out the glass is. Doors stay where they are: `rho` in js/skyline.js bends the glass out to them. */
const SPIRES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{C:{RED}}=MODELS,{PIECES}=ROOMS,{STYLE,band,sheet,round,rod,inCut,terrace,tower}=SKYKIT;
const PEARL='#dfe6e5',SILVER='#b4c0c3',WARM='#ffd9a0',GLOW='#fff0d4',ICE='#a8f4ff',MINT='#7ff0d0',ROSE='#ffb39a';
const TURN=.36,WAIST=4.9,FINS=14,RIBS=12; // how far each floor turns, and the short side of the twisting tower
const slim=n=>Math.max(4.5,7.15-.45*n);

PIECES.wide={n:'Terrace tower',w:5,d:5,sky:{R:12.35,a:0,cut:1,lift:[0,0,0],tall:7}};
PIECES.twist={n:'Twisting tower',w:3,d:3,sky:{R:7.35,a:0,lift:[0,0,0],tall:12,rad(t,n){
  const q=t-n*TURN;
  return 7.35*WAIST/Math.hypot(WAIST*S(q),7.35*C(q))
}}};
PIECES.spire={n:'Spire',w:3,d:3,sky:{R:7.35,a:0,lift:[0,0,0],tall:24,rad:(t,n)=>slim(n)}};

// a rib from this floor's rim to where the next floor's will be, so ribs run on unbroken from floor to floor
function rib(k,s,cuts,sp,a,b,r,c,seg,g=0,off=.18){
  const n=sp.n||0,P=[];
  for(let j=0;j<=4;j++){
    const q=j/4,t=a+(b-a)*q,A=((t%TAU)+TAU)%TAU,y=.2+q*3.65,R=Math.max(s.rho(A)-.12,s.rad(A,n)*(1-q)+s.rad(A,n+1)*q)+off;
    P.push([S(A)*R,y,C(A)*R])
  }
  if(!P.some(p=>inCut(cuts,p[0],p[2])))rod(k,P,r,c,seg,7,g)
}

/* ---- the terrace tower: broad and calm, with slim fins ---- */
STYLE.wide={line:MINT,pale:1,sides:96,posts:16,
  frame(k,s,cuts){
    for(let i=0;i<32;i++){const[x,z,a]=round(s,(i+.5)/32,.2);if(!inCut(cuts,x,z))k.bx(.1,3.62,.4,x,1.5,z,PEARL,0,a,0,0,0)}
  },
  roof(k,s,L){
    terrace(k,s,L,null,[],MINT);
    // a glass bubble over the elevator, with a ring of light and a bench round it
    k.la([[5,3.4],[5.05,3.72],[4.85,3.9],[4.5,3.95],[4.45,3.7]],0,0,0,PEARL,0,64,0);
    k.to(4.98,.04,0,3.62,0,MINT,1,PI/2,0,TAU,64);
    k.gl(new T.SphereGeometry(4.55,48,14,0,TAU,0,PI/2),k.m(0,3.85,0,0,0,0,1,.6,1));
    for(let i=0;i<8;i++){
      const a=(i+.5)/8*TAU,P=[];
      for(let j=0;j<=6;j++){const q=j/6*PI/2*.93;P.push([S(a)*C(q)*4.62,3.85+S(q)*4.62*.6,C(a)*C(q)*4.62])}
      rod(k,P,.08,PEARL,14,7)
    }
    k.la([[.9,6.45],[.95,6.6],[.5,6.78],[0,6.82]],0,0,0,PEARL,0,28,0);
    k.lamp(0,7,0,MINT,2.6)
  }};

/* ---- the twisting tower: every floor is an oval, turned a little further than the one below ---- */
STYLE.twist={line:ROSE,sides:72,posts:8,foot:5,
  frame(k,s,cuts,sp){
    const n=sp.n||0;
    for(let i=0;i<FINS;i++){const a=i/FINS*TAU+n*TURN;rib(k,s,cuts,sp,a,a+TURN,.13,PEARL,6)}
  },
  roof(k,s,L,sp){
    const n=sp.n||0,sky=PIECES.twist.sky;
    k.add(sheet(s,.05,.08),PEARL,0,k.m(0,3.1,0));
    k.add(band(L,[[.05,3.1],[.32,3.2],[.38,3.4],[.25,3.6],[-.1,3.68],[-.5,3.6],[-.6,3.18]]),PEARL,0,null,0);
    k.add(band(L,[[.34,3.24],[.4,3.36]]),ROSE,1,null,5);
    // the fins go on turning above the roof and close over a lantern
    const at=(i,q)=>{
      const f=q*3.4,a=i/FINS*TAU+(n+1+f)*TURN,r=sky.rad(a,n+1+f)*Math.pow(1-q,.72)+.12;
      return[S(a)*r,3.5+q*10.5,C(a)*r]
    };
    for(let i=0;i<FINS;i++)rod(k,Array.from({length:10},(_,j)=>at(i,j/9)),.09,PEARL,24,7);
    for(const q of[.36,.66]){
      const P=Array.from({length:FINS*2},(_,i)=>at(i/2,q));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),true),56,.045,6,true),ROSE,1)
    }
    const core=q=>1.9*Math.pow(1-q,.8)+.12;
    k.la([0,.1,.25,.4,.55,.7,.85,1].map(q=>[core(q),3.18+q*9]),0,0,0,PEARL,0,36,0);
    for(let i=0;i<6;i++){const q=.08+i*.14;k.to(core(q)+.02,.05,0,3.18+q*9,0,GLOW,1,PI/2,0,TAU,36)}
    k.sp(.34,0,14.1,0,GLOW,1,1,1,1,18);
    k.lamp(0,14.1,0,ROSE,5)
  }};

/* ---- the spire: every floor a little slimmer, and a long needle that glows at the tip ---- */
STYLE.spire={line:ICE,sides:64,posts:6,foot:4.6,
  frame(k,s,cuts,sp){
    for(let i=0;i<RIBS;i++){
      const a=(i+.5)/RIBS*TAU;
      rib(k,s,cuts,sp,a,a,.12,PEARL,4);
      if(i%2)rib(k,s,cuts,sp,a,a,.035,ICE,4,1,.31)
    }
  },
  roof(k,s,L,sp){
    const R=slim((sp.n||0)+1)+.15,H=12+R*1.1,at=q=>[Math.max(.05,R*Math.pow(1-q,2.1)*(1-.25*q)),3.55+q*H];
    k.add(sheet(s,.05,.08),PEARL,0,k.m(0,3.1,0));
    k.add(band(L,[[.05,3.1],[.32,3.2],[.38,3.4],[.25,3.6],[-.1,3.68],[-.5,3.62],[-.6,3.18]]),PEARL,0,null,0);
    k.add(band(L,[[.34,3.24],[.4,3.36]]),ICE,1,null,5);
    // a smooth shell with a band of glass low down, then the needle
    k.la([0,.05,.1,.15].map(q=>at(q)).concat([[at(.15)[0]-.2,at(.15)[1]]]),0,0,0,PEARL,0,56,0);
    k.gl(new T.LatheGeometry([.15,.2,.26,.33].map(q=>new T.Vector2(at(q)[0]-.05,at(q)[1])),48));
    k.cy(at(.33)[0]*.5,at(.15)[0]*.75,at(.32)[1]-at(.15)[1],0,(at(.32)[1]+at(.15)[1])/2,0,WARM,.7,32);
    k.la([.32,.38,.45,.55,.65,.76,.88,1].map(q=>at(q)),0,0,0,PEARL,0,32,0);
    for(let i=0;i<RIBS;i++){
      const a=(i+.5)/RIBS*TAU,P=[0,.08,.16,.26,.38,.55,.75].map(q=>{const[r,y]=at(q);return[S(a)*(r+.08),y,C(a)*(r+.08)]});
      rod(k,P,.07,i%2?ICE:PEARL,22,6,i%2?1:0)
    }
    const y=at(1)[1];
    for(const[q,w]of[[.62,.55],[.74,.42],[.85,.3]])k.to(at(q)[0]+w,.05,0,at(q)[1],0,ICE,1,PI/2,0,TAU,36);
    k.la([[0,y-1.6],[.2,y-1.2],[.26,y-.2],[.12,y+1],[0,y+1.6]],0,0,0,GLOW,1,18,5);
    k.lamp(0,y,0,ICE,7);
    k.lamp(0,y+1.7,0,RED,2.4)
  }};

ROOMS.MORE={...ROOMS.MORE,wide:tower,twist:tower,spire:tower};
return{slim}
})();
