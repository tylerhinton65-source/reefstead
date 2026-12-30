/* Platforms on legs: smooth decks in three sizes to build on where the sea floor is uneven. They are made of squares like everything
   in a base (5 m), and squares that touch at the same height grow together into one deck: no seam, no edge between them, and a
   round corner only where the deck really ends. Every square stands on one column that opens like a trumpet under the deck.
   DECKKIT.cell(k, c) draws one square, DECKKIT.whole(n) a platform of n by n. Rules are in js/game/platforms.js. */
const DECKKIT=(()=>{
const T=THREE,TAU=Math.PI*2,{Kit,C:{GRY,STL}}=MODELS,HUL='#dbe3e2',TOP='#a9b6b8',PANEL='#91a1a5',GLOW='#ffdca6';
const DX=[0,1,0,-1],DZ=[1,0,-1,0],HALF=2.5,DECK=-.32,THICK=.46,RIM=.13,ROUND=1.5; // DECK: the same height as the old foundation, so everything fits on both
for(const[t,n,w]of[['deckS','Small platform',1],['deckM','Platform',2],['deckL','Large platform',3]])ROOMS.PIECES[t]={n,w,d:w,part:1};
// a point of the rounded corner between side d and the next one. t runs from 0 to 1, o is how far inside the edge
const bend=(d,R,t,o=0)=>{
  const n=(d+1)%4,c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2),a=HALF-R,r=Math.max(0,R-o),q=R?a:HALF-o;
  return R?[DX[d]*(a+r*c)+DX[n]*(a+r*s),DZ[d]*(a+r*c)+DZ[n]*(a+r*s)]:[(DX[d]+DX[n])*q,(DZ[d]+DZ[n])*q]
};
/* c.e: is there more deck on side d. c.g: and across the corner after side d. c.shut: a room is on side d, or on top, so no rim.
   c.sq: corners stay square, under a square room. c.foot: where the sea floor is, seen from the floor of a room (y = 0) */
function cell(k,c){
  const R=[0,1,2,3].map(d=>c.e[d]||c.e[(d+1)%4]||c.sq?0:ROUND),slab=o=>{
    const s=new T.Shape,P=[];
    for(let d=0;d<4;d++)for(let i=0;i<=(R[d]?7:0);i++)P.push(bend(d,R[d],i/7,o));
    P.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
    return s
  };
  const flat=(s,h,y,col,kind)=>k.add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),col,0,k.m(0,y,0),kind??0);
  flat(slab(0),THICK,DECK-THICK-.01,HUL);
  // the floor you see: four panels with a thin gap, like the squares of a quay
  k.fine(()=>{for(const[x,z]of[[1,1],[1,-1],[-1,-1],[-1,1]]){
    const d=[[1,1],[1,-1],[-1,-1],[-1,1]].findIndex(q=>q[0]==x&&q[1]==z),r=R[d]?ROUND-.5:.12,s=new T.Shape,A=.05,B=R[d]?2.12:2.45;
    // drawn for the corner +x +z and turned to where it belongs
    s.moveTo(A,-A);s.lineTo(B,-A);s.lineTo(B,-(B-r));s.absarc(B-r,-(B-r),r,0,-Math.PI/2,true);s.lineTo(A,-B);s.lineTo(A,-A);
    k.at(0,0,0,d*Math.PI/2,()=>flat(s,.02,DECK-.012,PANEL,18))
  }});
  flat(slab(.02),.008,DECK-.012,TOP);
  // the rim: a low round edge with a line of light under it, only where the deck ends
  for(let d=0;d<4;d++){
    if(c.e[d])continue;
    const b=(d+3)%4,run=o=>{
      const L=[];
      for(let i=4;i<=7;i++)if(R[b])L.push(bend(b,R[b],i/7*.999+.001*(i==7),o));
      if(!R[b])L.push(side(d,-1,c.e[b]?0:o,o));
      for(let i=0;i<=3;i++)if(R[d])L.push(bend(d,R[d],i/7,o));
      if(!R[d])L.push(side(d,1,c.e[(d+1)%4]?0:o,o));
      // both halves of a round corner meet in its middle
      if(R[b])L.unshift(bend(b,R[b],.5,o));
      if(R[d])L.push(bend(d,R[d],.5,o));
      return L
    },tube=(o,y,r,col,g)=>k.pipe(run(o).map(([x,z])=>[x,y,z]),r,col,g);
    tube(-.02,DECK-.27,.045,GLOW,1);
    if(c.shut[d])continue;
    tube(RIM,DECK+.03,RIM,HUL,0);
    // an end cap where the rim stops beside a room, or at a square corner
    for(const[n,s]of[[b,-1],[(d+1)%4,1]])if(!R[s<0?b:d]){
      const[x,z]=side(d,s,c.e[n]?0:RIM,RIM);
      k.sp(RIM,x,DECK+.03,z,HUL,0,1,1,1,10)
    }
  }
  // the inside of an L: the two rims next door meet round this corner
  for(let d=0;d<4;d++)if(c.e[d]&&c.e[(d+1)%4]&&!c.g[d]&&!c.sq){
    const[x,z]=bend(d,0,0,0),X=Math.sign(x),Z=Math.sign(z);
    k.pipe([[x-X*RIM,DECK+.03,z],[x-X*.04,DECK+.03,z-Z*.04],[x,DECK+.03,z-Z*RIM]],RIM,HUL)
  }
  for(let d=0;d<4;d++)if(R[d]&&!c.shut[d]&&!c.shut[(d+1)%4]){
    const[x,z]=bend(d,R[d],.5,.42);
    k.cy(.07,.1,.42,x,DECK+.2,z,STL,0,12);
    k.lamp(x,DECK+.5,z,GLOW,1.5)
  }
  column(k,c.foot??-7,c.sunk??3)
}
// the end of side d, towards the side before it (-1) or after it (1). in: how far short it stops, o: how far inside the edge
function side(d,s,back,o){
  const n=(d+(s<0?3:1))%4,a=HALF-o,b=HALF-back;
  return[DX[d]*a+DX[n]*b,DZ[d]*a+DZ[n]*b]
}
// sunk: how far the foot goes on below the sand, for slopes
function column(k,foot,sunk){
  const y=DECK-THICK,gap=Math.max(.3,y-foot),cap=Math.min(2.3,gap*.6),r=.34,wide=2.15,P=[];
  P.push([.001,foot-sunk],[.95,foot-sunk],[.95,foot+.02],[.86,foot+.1]);
  const base=Math.min(.9,gap*.22);
  for(let i=1;i<=5;i++)P.push([r+.5*(1-i/5)**2.4,foot+.1+base*i/5]);
  for(let i=0;i<=10;i++){const u=i/10;P.push([r+(wide-r)*(1-Math.sqrt(1-Math.min(1,u*u*u*.98))),y-cap*(1-u)])}
  P.push([wide,y+.01]);
  k.la(P,0,0,0,HUL,0,28);
  if(gap>2.5)k.fine(()=>{
    k.to(r+.02,.05,0,y-cap,0,GRY,0,Math.PI/2,0,TAU,26);
    k.to(r+.015,.028,0,y-cap-.16,0,GLOW,1,Math.PI/2,0,TAU,26);
    k.to(.62,.05,0,foot+.24,0,STL,0,Math.PI/2,0,TAU,26)
  })
}
function whole(n,k=new Kit){
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    const on=(x,z)=>x>=0&&z>=0&&x<n&&z<n;
    k.at((a-(n-1)/2)*5,0,(b-(n-1)/2)*5,0,()=>cell(k,{
      e:[0,1,2,3].map(d=>on(a+DX[d],b+DZ[d])),
      g:[0,1,2,3].map(d=>on(a+DX[d]+DX[(d+1)%4],b+DZ[d]+DZ[(d+1)%4])),
      shut:[0,0,0,0],
      foot:-5,
      sunk:.1
    }))
  }
  return k
}
return{cell,whole,DECK}})();
