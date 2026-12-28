/* More tower shapes: a wide base with a garden on its roof, a tower that twists as it climbs, and a slim spire with a glowing tip.
   They are floors like the round and long tower in js/skyline.js, which builds what they share. Here is only what makes each one look
   like itself (SKYKIT.STYLE). All of them have the elevator in the middle square, so they stand on each other in any order.
   sky.rad(angle, floor) is how far out the glass is. Doors stay where they are: `rho` in js/skyline.js bends the glass out to them. */
const SPIRES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{hash,C:{RED}}=MODELS,{PIECES}=ROOMS,{STYLE,band,sheet,round,rod,inCut,BESIDE,terrace,tower}=SKYKIT;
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

/* A bar that climbs one storey just outside everything else, and ends exactly where the next floor's bar begins, so it runs on in one calm
   line from the ground to the roof. Where two floors meet it clears the wider one, and a short arm holds it to the rim.
   off: how far out its middle is (the rims reach .38) */
const OUT=.45,meet=(s,A,n)=>Math.max(s.rad(A,n),s.rad(A,Math.max(0,n-1)));
function rib(k,s,cuts,sp,a,b,r,c,seg,g=0,off=OUT){
  const n=sp.n||0,P=[],turn=t=>((t%TAU)+TAU)%TAU,r0=meet(s,turn(a),n),r1=meet(s,turn(b),n+1);
  for(const q of[0,.25,.5,.75,1]){
    const A=turn(a+(b-a)*q),R=Math.max(r0+(r1-r0)*q,q%1?s.rad(A,n):0)+off;
    // beside a door the wall comes out further than the bar, which would end up indoors
    if(R<s.rho(A)+.2)return;
    P.push([S(A)*R,q*3.6-(q==1&&sp.over?.07:0),C(A)*R])
  }
  if(P.some(p=>inCut(cuts,p[0],p[2])))return;
  rod(k,P,r,c,seg,7,g);
  if(g)return;
  const A=turn(a),e=s.rad(A,n)+.2;
  k.st([S(A)*e,0,C(A)*e],P[0],r*.8,c,6);
  k.sp(r*1.25,...P[0],c,0,1,1,1,8);
  if(!sp.over)k.sp(r*1.25,...P[4],c,0,1,1,1,8)
}

/* ---- the terrace tower: broad and calm, with slim fins ---- */
STYLE.wide={line:MINT,pale:1,sides:96,posts:16,
  bars:()=>Array.from({length:32},(_,i)=>(i+.5)/32),
  frame(k,s,cuts){
    for(let i=0;i<32;i++){const[x,z,a]=round(s,(i+.5)/32,.2);if(!inCut(cuts,x,z,BESIDE))k.bx(.1,3.62,.4,x,1.5,z,PEARL,0,a,0,0,0)}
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
STYLE.twist={line:ROSE,sides:72,posts:8,foot:5,one:true,
  // where they are at the height of the windows
  bars:sp=>Array.from({length:FINS},(_,i)=>i/FINS+((sp.n||0)+.45)*TURN/TAU),
  frame(k,s,cuts,sp){
    const n=sp.n||0;
    for(let i=0;i<FINS;i++){const a=i/FINS*TAU+n*TURN;rib(k,s,cuts,sp,a,a+TURN,.13,PEARL,12)}
  },
  roof(k,s,L,sp){
    const n=sp.n||0,sky=PIECES.twist.sky;
    k.add(sheet(s,.05,.08),PEARL,0,k.m(0,3.1,0));
    k.add(band(L,[[.05,3.1],[.32,3.2],[.38,3.4],[.25,3.6],[-.1,3.68],[-.5,3.6],[-.6,3.18]]),PEARL,0,null,0);
    k.add(band(L,[[.34,3.24],[.4,3.36]]),ROSE,1,null,5);
    // the fins go on turning above the roof and close over a lantern
    const at=(i,q)=>{
      // they start where the bars of the floor below end
      const f=q*3.4,a=i/FINS*TAU+(n+1+f)*TURN,r0=sky.rad(a,n+1+f),r=(q?r0:Math.max(r0,sky.rad(a,n)))*Math.pow(1-q,.72)+OUT*(1-q)+.1*q;
      return[S(a)*r,3.6+q*10.4,C(a)*r]
    };
    for(let i=0;i<FINS;i++)rod(k,Array.from({length:10},(_,j)=>at(i,j/9)),.11,PEARL,24,7);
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
  bars:()=>Array.from({length:RIBS},(_,i)=>(i+.5)/RIBS),
  frame(k,s,cuts,sp){
    for(let i=0;i<RIBS;i++){
      const a=(i+.5)/RIBS*TAU;
      rib(k,s,cuts,sp,a,a,.12,PEARL,8);
      if(i%2)rib(k,s,cuts,sp,a,a,.035,ICE,8,1,OUT+.13)
    }
  },
  roof(k,s,L,sp){
    const R=slim((sp.n||0)+1)+.15,H=12+R*1.1,at=q=>[Math.max(.05,R*Math.pow(1-q,2.1)*(1-.25*q)),3.55+q*H];
    k.add(sheet(s,.05,.08),PEARL,0,k.m(0,3.1,0));
    k.add(band(L,[[.05,3.1],[.32,3.2],[.38,3.4],[.25,3.6],[-.1,3.68],[-.5,3.62],[-.6,3.18]]),PEARL,0,null,0);
    k.add(band(L,[[.34,3.24],[.4,3.36]]),ICE,1,null,5);
    // a smooth shell with a lantern room low down behind glass, then the needle
    k.la([0,.05,.1,.15].map(q=>at(q)).concat([[at(.15)[0]-.2,at(.15)[1]]]),0,0,0,PEARL,0,56,0);
    k.gl(new T.LatheGeometry([.15,.2,.26,.33].map(q=>new T.Vector2(at(q)[0]-.05,at(q)[1])),48));
    // the lantern: a floor, a ceiling, and a glowing column that flares into both
    const[r0,y0]=at(.15),[r1,y1]=at(.32),h=y1-y0,col=q=>[.62+(r0*.62-.62)*Math.pow(1-q,5)+(r1*.8-.62)*Math.pow(q,5),y0+h*q];
    k.cy(r0-.06,r0-.1,.1,0,y0-.04,0,PEARL,0,48);
    k.cy(r1-.02,r1,.08,0,y1+.05,0,PEARL,0,40);
    k.to(r0,.1,0,y0,0,PEARL,0,PI/2,0,TAU,56);
    k.to(r1,.09,0,y1,0,PEARL,0,PI/2,0,TAU,48);
    k.to(r0-.35,.035,0,y0+.03,0,ICE,1,PI/2,0,TAU,48);
    k.la([.01,.08,.18,.32,.5,.68,.82,.92,.99].map(col),0,0,0,WARM,.3,32,5);
    for(const q of[.32,.5,.68])k.to(col(q)[0]+.06,.06,0,col(q)[1],0,PEARL,0,PI/2,0,TAU,28);
    k.la([.32,.38,.45,.55,.65,.76,.88,1].map(q=>at(q)),0,0,0,PEARL,0,32,0);
    for(let i=0;i<RIBS;i++){
      const a=(i+.5)/RIBS*TAU,P=[0,.04,.08,.16,.26,.38,.55,.75].map(q=>{
        // from the end of the bar below, over the rim, and in to the shell
        const[r,y]=at(q),d=q?Math.max(.1,.5-q*5):slim(sp.n||0)+OUT+i%2*.1-r;
        return[S(a)*(r+d),q?y:3.6,C(a)*(r+d)]
      });
      rod(k,P,.07,i%2?ICE:PEARL,22,6,i%2?1:0)
    }
    const y=at(1)[1];
    for(const[q,w]of[[.62,.55],[.74,.42],[.85,.3]])k.to(at(q)[0]+w,.05,0,at(q)[1],0,ICE,1,PI/2,0,TAU,36);
    k.la([[0,y-1.6],[.2,y-1.2],[.26,y-.2],[.12,y+1],[0,y+1.6]],0,0,0,GLOW,1,18,5);
    k.lamp(0,y,0,ICE,7);
    k.lamp(0,y+1.7,0,RED,2.4)
  }};

/* ---- the apartment tower: white balconies that run round it in waves, a little further on every floor, with sea gardens on them ---- */
const HONEY='#ffcf8f';
STYLE.oval={line:HONEY,pale:1,sides:112,posts:16,foot:8.6,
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
    // where the balcony is widest: long planters that follow its edge, with the same corals and greenery as the terraces
    const wide=i=>i>=0&&i<N&&A[i][5]>=.95&&A[i+1][5]>=.95&&!open(i)&&!open((i+N-1)%N);
    for(let i=0;i<N;i++){
      if(!wide(i))continue;
      let j=i;
      while(wide(j))j++;
      const L=[];
      for(let q=i;q<=j;q++)L.push(at(q));
      k.add(band(L,[[-.12,.18],[-.12,.56],[-.17,.56],[-.17,.5]],[],{round:1}),SILVER,0,null,0);
      k.add(band(L,[[-.66,.5],[-.66,.56],[-.71,.56],[-.71,.18]],[],{round:1}),SILVER,0,null,0);
      k.add(band(L,[[-.16,.51],[-.4,.54],[-.67,.51]]),'#4a3428',0,null,20);
      for(const q of[i,j]){
        // a flat end, where the planter stops
        const[x,z,nx,nz]=A[q];
        k.bx(.05,.38,.59,x-nx*.415,.37,z-nz*.415,SILVER,0,Math.atan2(nx,nz))
      }
      for(let q=i;q<j;q++)PLANTING.bed(k,q+n*5,(u,v)=>{
        const e=u*.9+.5,[a,b]=[A[q],A[q+1]],o=.6-v*.38,m=f=>a[f]+(b[f]-a[f])*e;
        return[m(0)-m(2)*o,m(1)-m(3)*o,Math.atan2(m(2),m(3))]
      },.52,.34,q%2==1);
      i=j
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
