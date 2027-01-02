/* ---------- The ring of rune stones, in the Tall Kelp ----------
   Six standing stones round the world serpent, carved in rock and biting its own tail. Touch every stone and the serpent wakes: a
   creature of light that swims round the ring (js/game/wonders.js). One global: RUNES.
   Own space: the middle of the ring is 0, y 0 the sea floor, you come from +z. */
const RUNES=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,sweep,put,tone,lamp,hewn,blk,rubble,grow}=K,{box,turn}=MASONRY,{sprig}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,LINE=45,GLASS=46,ROCK='#8d9590',DARK='#4d5654',INK='#232b2a',MOSS='#6f8f5a',HOT='#7dffc4';
const N=6,R=8.4,at=i=>{const a=(i+.5)/N*TAU;return[S(a)*R,C(a)*R,a]};
const HIGH=[5.6,6.4,5.2,6.9,5.8,6.2];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
// runes are only straight cuts: lists of lines, one high
const SIGNS=[
  [[0,0,0,1],[0,.95,.42,.62],[0,.66,.42,.34]],[[0,0,0,1],[.45,0,.45,1],[0,.72,.45,.4]],[[0,0,0,1],[0,1,.4,.72],[.4,.72,0,.48],[0,.48,.42,0]],
  [[.22,0,.22,1],[.22,1,-.1,.66],[.22,1,.54,.66]],[[0,0,0,1],[0,1,.36,.78],[.36,.78,0,.55]],[[0,1,.4,.72],[.4,.72,0,.42],[0,.42,.4,.12]],
  [[0,0,.5,1],[0,1,.5,0]],[[0,0,0,1],[0,.7,.36,.95],[0,.4,.36,.65]],[[.2,0,.2,1],[-.05,.62,.45,.38]],[[0,0,0,1],[.5,0,.5,1],[0,1,.5,.55],[0,.55,.5,1]]
];
const write=(i,c,kd,glow,w)=>{ // the runes of stone i, from the top down, on the side that looks at the middle
  const h=HIGH[i],n=Math.floor((h-1.9)/.98);
  for(let j=0;j<n;j++)for(const s of[-1,1]){
    if(s>0&&j%2)continue;
    const G=SIGNS[Math.floor(hash(i*7+j,s+5)*SIGNS.length)],x0=s<0?-.62:.22,y0=h-1.75-j*.98;
    for(const[a,b,c1,d]of G){
      const dx=(c1-a)*.72,dy=(d-b)*.72,l=Math.hypot(dx,dy);
      tip(k,x0+(a+c1)*.36,y0+(b+d)*.36,.47,0,0,-Math.atan2(dx,dy),()=>{
        const g=hewn(w,l+w*.6,.07,.01);
        if(kd==LINE){const u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setY(q,1)}
        put(k,g,c,kd,0,0,0,0,0,0,glow)
      })
    }
  }
};
const both=f=>{f();tip(k,0,0,-.06,0,PI,0,f)}; // on the back as well: you see it when you come swimming
// a tall slab, not quite straight, its top broken at a slant
function stone(i,g){
  const[x,z,a]=at(i),h=HIGH[i],y=g(x,z),w=1.05,s=new T.Shape,t=hash(i,3)-.5;
  tip(k,x,y,z,(hash(i,1)-.5)*.1,a+PI,(hash(i,2)-.5)*.12,()=>{
    s.moveTo(-w,-1.2);
    s.lineTo(w,-1.2);
    s.lineTo(w*.98,h*.5);
    s.lineTo(w*.84,h*(.93-.1*t));
    s.lineTo(w*.2,h*(1-.05*t));
    s.lineTo(-w*.55,h*(.97+.03*t));
    s.lineTo(-w*.9,h*(.86+.12*t));
    s.lineTo(-w*1.04,h*.4);
    s.closePath();
    const q=new T.ExtrudeGeometry(s,{depth:.62,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:small?1:2});q.translate(0,0,-.4);
    put(k,q,tone(ROCK,i,.12),SMOOTH);
    both(()=>write(i,INK,SMOOTH,0,.13));
    // a band of knots round its foot
    for(let j=0;j<4;j++)tip(k,(j-1.5)*.5,.95,.42,0,0,PI/4,()=>put(k,new T.TorusGeometry(.24,.05,5,4),DARK,SMOOTH))
  });
  K.block(x,z,2.4,1,y-1,y+h,a+PI);
  blk(k,1.1,.7,.9,x+S(a+.9)*1.5,g(x+S(a+.9)*1.5,z+C(a+.9)*1.5)+.15,z+C(a+.9)*1.5,DARK,hash(i,5),i,hash(i,6),.14,SMOOTH)
}
// the serpent of stone round the altar. It bites its tail right where you come in
const COIL=4.6;
function serpent(g){
  const M=small?40:88,W=small?7:12,p=[],n=[],u=[],ix=[];
  for(let i=0;i<=M;i++){
    const v=i/M,a=.12+v*(TAU-.2),r=.62*Math.min(1,.16+v*1.5)*(v>.93?1-(v-.93)*2:1),q=COIL+S(a*7)*.16,x=S(a)*q,z=C(a)*q,y=g(x,z)+.18;
    for(let j=0;j<=W;j++){const b=j/W*PI*1.24-.38,X=C(b),Y=S(b);p.push(x+S(a)*X*r,y+Y*r*.92,z+C(a)*X*r);n.push(S(a)*X,Y,C(a)*X);u.push(a*q,j/W*1.6)}
  }
  for(let i=0;i<M;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;ix.push(a,b,a+1,a+1,b,b+1)}
  put(k,K.geom(p,n,u,ix),'#6f7d74',SMOOTH);
  // scales: rows of small ridges
  for(let i=2;i<(small?26:64);i++){
    const v=i/(small?27:66),a=.12+v*(TAU-.2),r=.62*Math.min(1,.16+v*1.5),q=COIL+S(a*7)*.16,x=S(a)*q,z=C(a)*q;
    tip(k,x,g(x,z)+.18,z,0,a+PI/2,0,()=>put(k,new T.TorusGeometry(r*.97,.045,5,seg(12),PI).scale(1,.94,1),DARK,SMOOTH))
  }
  const x=0,z=COIL,y=g(x,z)+.32;
  tip(k,-.55,y,z,0,PI/2,0,()=>{
    put(k,new T.SphereGeometry(.78,seg(20),seg(14)).scale(.95,.62,1.5),'#6f7d74',SMOOTH,0,.18,.1);
    for(const s of[-1,1]){
      put(k,new T.SphereGeometry(.16,10,8),HOT,GLASS,s*.5,.45,.45,0,0,0,.35);
      tip(k,s*.42,.5,-.7,-.7,0,-s*.35,()=>put(k,new T.ConeGeometry(.16,.9,seg(8)),GOLD,GILT,0,.3,0));
      for(let j=0;j<3;j++)tip(k,s*(.42-j*.1),.02,.8+j*.18,PI,0,0,()=>put(k,new T.ConeGeometry(.06,.24,6),'#e9e2cc',SMOOTH))
    }
    for(let j=0;j<5;j++)tip(k,0,.62-.04*j,-.2-j*.35,-.5,0,0,()=>put(k,new T.ConeGeometry(.13,.5,4),DARK,SMOOTH))
  });
  K.note((X,Y,Z)=>Math.abs(Math.hypot(X,Z)-COIL)<.6&&Y<g(X,Z)+.7&&Y>g(X,Z)-1,-5.4,5.4,-5.4,5.4)
}
function middle(g){
  const y=g(0,0);
  // the altar: a round stone with the tree of the world
  turn(k,[[2.1,-.6],[2.1,.35],[2,.45],[1.7,.45],[1.7,.85],[1.6,.95],[0,.95]],0,y,0,ROCK,SMOOTH,seg(36));
  put(k,sweep([[1.5,.955],[1.44,.99],[1.36,.955]],0,TAU,seg(36)),GOLD,GILT,0,y,0);
  tip(k,0,y+.97,0,-PI/2,0,0,()=>{const L=(a,b,w)=>{
    const d=[b[0]-a[0],b[1]-a[1]];
    tip(k,(a[0]+b[0])/2,(a[1]+b[1])/2,0,0,0,-Math.atan2(d[0],d[1]),()=>put(k,hewn(w,Math.hypot(...d)+w*.5,.06,.01),INK,SMOOTH))
  };
    L([0,-.75],[0,.35],.13);for(const s of[-1,1]){L([0,.3],[s*.55,.85],.08);L([0,.05],[s*.85,.45],.08);L([0,-.7],[s*.55,-1.05],.08);L([0,-.55],[s*.9,-.72],.07);L([s*.55,.45],[s*.62,.05],.05)}});
  K.post(0,0,2.05,y-1,y+.95);
  // flat stones that lead in
  for(let i=0;i<(small?8:18);i++){
    const X=(i%2-.5)*1.5+(hash(i,1)-.5)*.5,z=6.4+Math.floor(i/2)*1.4;
    blk(k,1.25+hash(i,2)*.3,.3,1.1,X,g(X,z)-.05,z,tone(DARK,i,.2),(hash(i,3)-.5)*.1,hash(i,4)*3,(hash(i,5)-.5)*.1,.1,SMOOTH)
  }
  for(let i=0;i<N;i++){const[x,z]=at(i);lamp(x*.86,g(x,z)+2.6,z*.86,0,8,HOT,2.6)}
  lamp(0,y+3,0,0,17,HOT,2.4);
  const G=['#8c9e3d','#a3a83f','#6f8f3f'];
  for(let i=0;i<(small?9:22);i++){
    const a=.75+hash(i,60)*(TAU-1.5),r=14.5+hash(i,61)*5.5;
    for(let j=0;j<3;j++){const x=S(a)*r+S(j*2.1)*.9,z=C(a)*r+C(j*2.1)*.9;grow('gkelp',x,g(x,z)-.4,z,.6+hash(i,j)*.7,G[(i+j)%3])}
  }
  for(let i=0;i<(small?14:44);i++){const a=i*2.399,q=(i%3?9.6:6.2)+hash(i,31)*2.6,x=S(a)*q,z=C(a)*q;if(Math.abs(x)<1.8&&z>0)continue;sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),.95)}
  rubble(k,10.5,-5,7,2,.9,g(10.5,-5))
}
const lit=i=>g=>q=>{ // the runes of one stone, burning
  k=q;
  const[x,z,a]=at(i);
  tip(k,x,g(x,z),z,(hash(i,1)-.5)*.1,a+PI,(hash(i,2)-.5)*.12,()=>both(()=>tip(k,0,0,.02,0,0,0,()=>write(i,HOT,LINE,1,.12))))
};
const site=NOOKKIT.add({id:'runes',name:'The Serpent Ring',sub:'Six stones stand round something that sleeps.',
  hint:'A circle of old stones, somewhere in the Tall Kelp.',region:'kelp',x:-360,z:-1176,ry:1.96,r:20,
  bare:[[0,0,14],[0,15,8],[0,24,7]],stand:[-4,3.8,22.5],look:[.4,3.4,0],
  plan:g=>[0,g(0,0)+1.9,0],
  cols:[[0,0,3,2]],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('rune stones',[0,3,0],12,()=>{for(let i=0;i<N;i++)stone(i,o.g)});
    yield*step('stone serpent',[0,0,0],8,()=>serpent(o.g));
    yield*step('middle of the ring',[0,1,3],14,()=>middle(o.g))
  }});
return{N,R,at,HIGH,site,lit}
})();
