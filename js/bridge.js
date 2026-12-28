/* The skybridge: a broad glass walkway between two buildings, hung from two white arches. One global: BRIDGEKIT.
   It is made of base pieces of one square each. sp.run says which piece of the bridge this is, so the arches run on from piece to piece.
   In its own space z runs along the bridge. Where it goes and who can walk where is in js/game/bridge.js. */
const BRIDGEKIT=(()=>{
const T=THREE,PI=Math.PI,H=PI/2,S=Math.sin,C=Math.cos;
const{hash}=MODELS,{PIECES,ITEMS,bits:{cap}}=ROOMS,{band,rod}=SKYKIT;
const PEARL='#dfe6e5',SILVER='#b4c0c3',OAK='#b98350',WAL='#ece8de',INK='#1d3a48',AQUA='#7feee2',GLOW='#fff0d4',ICE='#a8f4ff';
const W=2.15,TOP=2.9,DOOR=1.1,HIGH=2.55; // half as wide as the glass, how high it is over the sill, and the way through at the ends
PIECES.bridge={n:'Skybridge',w:1,d:1};

// a profile pulled along z. The points go round the outside, the right side upwards
const along=(k,P,z0,z1,c,g=0,kd=0,round)=>k.add(band([[0,z1,1,0,0],[0,z0,1,0,z1-z0]],P,[],{round}),c,g,null,kd);
const vault=(n,o=0)=>Array.from({length:n+1},(_,i)=>{const a=i/n*PI;return[C(a)*(W+o),.36+S(a)*(TOP+o)]});
// how high the arches are over the deck, s from 0 to 1 along the whole bridge
const tall=of=>Math.min(6.6,2.6+of*.75),rise=(s,of)=>of<2?0:4*s*(1-s)*tall(of);

/* one piece's share of a big arch. Its ends are cut square to the arch itself, the same on both sides of every joint, so the pieces close up
   without a crack (each used to be bent by itself, and the bend didn't quite match the next one's) */
function spar(k,s,of,n,r){
  const p=[],m=[],ix=[],G=8,M=10,w=Math.hypot(1,.13);
  for(let i=0;i<=G;i++){
    const q=i/G,v=(n+q)/of,y=rise(v,of),d=4*(1-2*v)*tall(of)/of,l=Math.hypot(d*w,5);
    // it lies in a plane that leans in: b is square to that plane, e is square to the arch within it
    const b=[1/w,s*.13/w,0],t=[-s*.13*d/l,d/l,5/l],e=[b[1]*t[2]-b[2]*t[1],b[2]*t[0]-b[0]*t[2],b[0]*t[1]-b[1]*t[0]];
    for(let j=0;j<M;j++){
      const a=j/M*PI*2,N=[0,1,2].map(c=>C(a)*b[c]+S(a)*e[c]),o=i*M+j,z=i*M+(j+1)%M;
      p.push(s*(2.62-y*.13)+N[0]*r,.1+y+N[1]*r,-2.5+q*5+N[2]*r);
      m.push(...N);
      if(i<G)ix.push(o,o+M,z,z,o+M,z+M) // this way round, or the arch is inside out and everything in it shows
    }
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(m,3));
  g.setIndex(ix);
  k.add(g,PEARL)
}

// one long leaf that bends over at the tip, seen from both sides
function blade(k,z,h,a,c){
  const p=[],m=[],ix=[],x=S(a),y=C(a);
  for(const e of[1,-1]){
    const v=p.length/3;
    for(let i=0;i<4;i++){
      const q=i/3,out=h*.75*q*q,w=.055*(1-q*q)+.004;
      for(const s of[-1,1])p.push(x*out+y*w*s,.42+h*(q-.22*q*q*q),z+y*out-x*w*s),m.push(-x*q*.8*e,.6,-y*q*.8*e);
      if(i<3){const b=v+i*2;e>0?ix.push(b,b+1,b+2,b+1,b+3,b+2):ix.push(b,b+2,b+1,b+1,b+2,b+3)}
    }
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(m,3));
  g.setIndex(ix);
  k.add(g,c,0,null,0)
}

/* the end of a bridge: a pearl wall with a way through, or a closed end if nothing is there yet */
function end(k,e,seed){
  const s=new T.Shape,o=new T.Path,n=20;
  s.moveTo(-W,-.06);
  for(const[x,y]of vault(n).reverse())s.lineTo(x,y);
  s.lineTo(W,-.06);
  s.closePath();
  if(e=='door'){
    o.moveTo(-DOOR,0);
    o.lineTo(-DOOR,HIGH-.6);
    o.absarc(-DOOR+.6,HIGH-.6,.6,PI,H,true);
    o.lineTo(DOOR-.6,HIGH);
    o.absarc(DOOR-.6,HIGH-.6,.6,H,0,true);
    o.lineTo(DOOR,0);
    o.closePath()
  }else o.absarc(0,1.38,1.36,0,PI*2,true);
  s.holes.push(o);
  const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:14});
  k.add(g,WAL,0,k.m(0,0,2.28),15);
  k.add(new T.ShapeGeometry(s,14),PEARL,0,k.m(0,0,2.405),0);
  if(e=='door'){
    for(const q of[-1,1])k.bx(.03,HIGH-.6,.03,q*(DOOR+.05),(HIGH-.6)/2,2.26,GLOW,.95,0,0,0,5);
    k.bx(DOOR*2-1.1,.03,.03,0,HIGH+.05,2.26,GLOW,.95,0,0,0,5)
  }else cap(k,e,seed)
}
function piece(k,c,sp){
  const d=sp.r%2,{n,of}=sp.run||{n:0,of:1},a=c.e[(d+2)%4],b=c.e[d],z0=n?-2.5:-2.42,z1=n<of-1?2.5:2.42,arch=!c.top&&of>1;
  k.at(0,0,0,d*H,()=>{
    k.indoor=true;
    // an oak path between two lines of light, with stone on both sides
    k.bx(2.5,.06,z1-z0,0,-.03,(z0+z1)/2,OAK,0,0,0,0,16);
    for(const s of[-1,1]){
      k.bx(.7,.06,z1-z0,s*1.6,-.03,(z0+z1)/2,'#d3cec0',0,0,0,0,15);
      k.bx(.035,.014,z1-z0,s*1.26,.002,(z0+z1)/2,AQUA,.95,0,0,0,5);
      k.bx(.05,.3,z1-z0,s*1.93,.15,(z0+z1)/2,INK,0,0,0,0,15);
      k.bx(.22,.07,z1-z0,s*2.02,.33,(z0+z1)/2,PEARL,0,0,0,0,15);
      k.bx(.02,.015,z1-z0,s*1.895,.292,(z0+z1)/2,GLOW,.95,0,0,0,5)
    }
    // plants on one side and a seat on the other, by turns
    const s=n%2?1:-1;
    k.at(s*1.62,0,0,0,()=>{
      k.rb(.5,.42,2.3,.08,0,.21,0,PEARL,0,0,0,0,15);
      k.bx(.4,.02,2.2,0,.425,0,'#4a3a2c',0,0,0,0,20);
      k.fine(()=>{
        for(let i=0;i<10;i++){
          const z=-1+i*.22,h=.4+hash(i,n)*.35;
          for(let j=0;j<4;j++)blade(k,z,h*(.75+.4*hash(j,i)),hash(i*3+j,n+4)*PI*2,['#3f9a63','#5fb878','#7cc47c'][(i+j)%3]);
          if(i%3==1)k.sp(.055,S(i)*.1,.44+h,z,['#ff9fb0','#ffd27a','#c9a4ff'][i%4%3],0,1,.8,1,10)
        }
      })
    });
    k.at(-s*1.62,0,0,0,()=>{
      k.rb(.46,.07,1.5,.03,0,.44,0,OAK,0,0,0,0,29);
      for(const q of[-1,1])k.rb(.36,.4,.07,.03,0,.2,q*.55,PEARL)
    });
    k.bx(.3,.03,z1-z0-.2,0,.36+TOP-.05,(z0+z1)/2,GLOW,.9,0,0,0,5);
    if(!n)k.at(0,0,0,PI,()=>end(k,a,sp.i));
    if(n==of-1)end(k,b,sp.k);
    k.indoor=false;
    // the hull below, smooth like a boat, and the glass over it
    along(k,[[-2.02,.4],[-2.2,.38],[-2.3,.26],[-2.24,-.06],[-1.8,-.34],[-1,-.52],[0,-.58],[1,-.52],[1.8,-.34],[2.24,-.06],[2.3,.26],[2.2,.38],[2.02,.4]],-2.5,2.5,PEARL,0,0,.6);
    for(const s of[-1,1])k.bx(.03,.05,5,s*2.31,.2,0,ICE,1,0,0,0,5);
    k.gl(band([[0,2.5,1,0,0],[0,-2.5,1,0,5]],vault(18)));
    for(let i=0;i<4;i++){
      const z=-1.875+i*1.25;
      rod(k,vault(10,.03).map(([x,y])=>[x,y,z]),.055,PEARL,18,6)
    }
    k.bx(.16,.07,5,0,.36+TOP+.04,0,PEARL);
    // the two arches lean towards each other, and thin cables carry the deck
    if(arch)for(const s of[-1,1]){
      const at=q=>{const v=(n+q)/of,y=rise(v,of);return[s*(2.62-y*.13),.1+y,-2.5+q*5]};
      spar(k,s,of,n,.15);
      // a round end, for where the wall behind it curves away
      for(const q of[0,1])if(n+q==0||n+q==of)k.sp(.15,...at(q),PEARL,0,1,1,1,10);
      for(let i=0;i<4;i++){
        const q=(i+.5)/4,p=at(q);
        if(p[1]>.7)k.st([s*2.3,.3,p[2]],p,.02,SILVER,5)
      }
    }
    if(arch&&of>2&&n&&n<of-1){
      const y=rise((n+.5)/of,of);
      if(y>3.9)rod(k,[[-2.62+y*.13,.1+y,0],[0,.35+y,0],[2.62-y*.13,.1+y,0]],.08,PEARL,10,6)
    }
    if(c.legs){const L=c.legs===true?8:c.legs;for(const s of[-1,1]){k.cy(.16,.24,L,s*1.1,-.4-L/2,0,PEARL,0,16);k.cy(.26,.3,.2,s*1.1,-.52,0,SILVER,0,16)}}
  })
}
ROOMS.MORE={...ROOMS.MORE,bridge(k,sp){for(const c of sp.cells)k.at(c.x*5,0,c.z*5,0,()=>piece(k,c,c.run?{...sp,run:c.run}:sp))}};
return{}
})();
