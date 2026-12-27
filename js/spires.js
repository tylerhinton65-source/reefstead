/* More tower shapes: a wide base with a garden on its roof, a tower that twists as it climbs, and a slim spire with a glowing tip.
   They are floors like the round and long tower in js/skyline.js, which builds what they share. Here is only what makes each one look
   like itself (SKYKIT.STYLE). All of them have the elevator in the middle square, so they stand on each other in any order.
   sky.rad(angle, floor) is how far out the glass is. Doors stay where they are: `rho` in js/skyline.js bends the glass out to them. */
const SPIRES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{hash,C:{RED}}=MODELS,{PIECES}=ROOMS,{STYLE,band,sheet,round,rod,inCut,terrace,tower}=SKYKIT;
const PEARL='#dfe6e5',SILVER='#b4c0c3',WARM='#ffd9a0',GLOW='#fff0d4',ICE='#a8f4ff',MINT='#7ff0d0',ROSE='#ffb39a';
const TURN=.36,WAIST=4.9,FINS=14,RIBS=12; // how far each floor turns, and the short side of the twisting tower
const slim=n=>Math.max(4.5,7.15-.45*n);

PIECES.wide={n:'Terrace tower',w:5,d:5,sky:{R:12.35,a:0,cut:1,lift:[0,0,0],tall:7}};
PIECES.twist={n:'Twisting tower',w:3,d:3,sky:{R:7.35,a:0,lift:[0,0,0],tall:12,rad(t,n){
  const q=t-n*TURN;
  return 7.35*WAIST/Math.hypot(WAIST*S(q),7.35*C(q))
}}};
PIECES.spire={n:'Spire',w:3,d:3,sky:{R:7.35,a:0,lift:[0,0,0],tall:24,rad:(t,n)=>slim(n)}};

// long and softly rounded, for homes. Both doors at the ends are further out (X) than the ones on the long sides (R)
PIECES.oval={n:'Apartment tower',w:7,d:5,sky:{R:12.35,X:17.35,a:0,cut:1,lift:[0,0,0],tall:7,same:1,
  rad:t=>Math.pow(Math.pow(Math.abs(S(t))/16.5,2.4)+Math.pow(Math.abs(C(t))/11.5,2.4),-1/2.4)}};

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

/* ---- the apartment tower: white balconies that run round it in waves, a little further on every floor, with sea gardens on them ---- */
const HONEY='#ffcf8f',REEF=['#ff8d7a','#ffc46b','#c58bff','#ff9fc4','#7fe0c0'];
STYLE.oval={line:HONEY,pale:1,sides:112,posts:18,foot:8.6,
  frame(k,s,cuts,sp){
    const n=sp.n||0,A=[],N=112;
    for(let i=0;i<=N;i++){
      const t=i/N*TAU,r=s.rho(t%TAU),e=.004,a=[S(t-e)*s.rho((t-e+TAU)%TAU),C(t-e)*s.rho((t-e+TAU)%TAU)],b=[S(t+e)*s.rho((t+e)%TAU),C(t+e)*s.rho((t+e)%TAU)],
        l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,
        // as far out as the wave goes, but never over the edge of its own squares
        q=.5+.5*S(t*5+n*1.3),room=Math.min((17.44-Math.abs(S(t)*r))/Math.max(.05,Math.abs(nx)),(12.44-Math.abs(C(t)*r))/Math.max(.05,Math.abs(nz))),
        o=.4+Math.max(0,Math.min(1.7,room-.4))*q*q*(3-2*q);
      A.push([S(t)*r+nx*o,C(t)*r+nz*o,nx,nz,i,o,S(t)*r,C(t)*r])
    }
    const at=i=>{const q=A[i];return[q[0],q[1],q[2],q[3],q[4]]},open=(i)=>inCut(cuts,(A[i][6]+A[i+1][6])/2,(A[i][7]+A[i+1][7])/2);
    for(let i=0;i<N;){
      if(open(i)){i++;continue}
      let j=i;
      while(j<N&&!open(j))j++;
      const L=[];
      for(let q=i;q<=j;q++)L.push(at(q));
      // the edge, rounded, with the slab behind it as wide as the wave needs
      k.add(band(L,[[-.16,-.2],[-.03,-.17],[.03,-.06],[.02,.08],[-.05,.17],[-.16,.2]]),PEARL,0,null,0);
      const g=[],m=[],ix=[];
      for(let q=i;q<=j;q++)for(const[y,d]of[[.2,1],[-.2,-1]]){
        const[x,z,nx,nz,,o]=A[q];
        g.push(x-nx*.16,y,z-nz*.16,x-nx*(o+.05),y,z-nz*(o+.05));
        m.push(0,d,0,0,d,0)
      }
      for(let q=0;q<j-i;q++){const v=q*4;ix.push(v,v+4,v+1,v+1,v+4,v+5,v+2,v+3,v+6,v+3,v+7,v+6)}
      const G=new T.BufferGeometry;
      G.setAttribute('position',new T.Float32BufferAttribute(g,3));
      G.setAttribute('normal',new T.Float32BufferAttribute(m,3));
      G.setIndex(ix);
      k.add(G,PEARL,0,null,0);
      k.add(band(L,[[-.2,-.215],[-.12,-.215]]),HONEY,1,null,5);
      i=j
    }
    // where the balcony is widest: a long planter with soft corals
    for(let i=0;i<N;i++){
      if(A[i][5]<.95||open(i)||open((i+N-1)%N))continue;
      const[x,z,nx,nz]=A[i],a=Math.atan2(nx,nz),X=x-nx*.3,Z=z-nz*.3,l=Math.hypot(A[i+1][0]-x,A[i+1][1]-z)+.02;
      k.bx(l,.24,.34,X,.31,Z,SILVER,0,a);
      k.fine(()=>{
        for(let q=0;q<3;q++){
          const h=.3+hash(i,q+n*7)*.5,b=hash(q,i+n)*TAU,u=(q-1)*l*.3,px=X+C(a)*u,pz=Z-S(a)*u;
          for(let j=0;j<2;j++)k.st([px,.4,pz],[px+S(b+j*2.4)*h*.35,.42+h,pz+C(b+j*2.4)*h*.35],.05,REEF[(i+q+n)%5],5)
        }
      })
    }
  },
  roof(k,s,L){
    terrace(k,s,L,null,[],HONEY);
    // a long glass roof over the lounge below, like the top of a pearl
    const c=k.m(0,3.42,0,0,0,0,8.6,2.5,4.6),at=(q,a)=>[S(a)*C(q)*8.66,3.42+S(q)*2.55,C(a)*C(q)*4.66];
    k.gl(new T.SphereGeometry(1,56,14,0,TAU,0,PI/2),c);
    const ring=(q,r,c2,g)=>{
      const p=Array.from({length:36},(_,i)=>new T.Vector3(...at(q,i/36*TAU)));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p,true),72,r,7,true),c2,g)
    };
    ring(.02,.16,PEARL,0);
    ring(.1,.045,HONEY,1);
    ring(1.18,.1,PEARL,0);
    for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;rod(k,[0,.3,.6,.9,1.18].map(q=>at(q,a)),.075,PEARL,12,6)}
    for(const e of[-1,1]){
      rod(k,[[e*11.6,3.4,0],[e*11.9,6.4,0],[e*11.3,9.6,0]],.1,PEARL,14,7);
      k.sp(.2,e*11.3,9.8,0,GLOW,1,1,1,1,14);
      k.lamp(e*11.3,9.8,0,HONEY,3)
    }
  }};

ROOMS.MORE={...ROOMS.MORE,wide:tower,oval:tower,twist:tower,spire:tower};
return{slim}
})();
