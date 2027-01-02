/* Fathom City base kit: snap-together rooms you can walk in, farm gear, crops and furniture.
   Real-world sizes: one cell is 5 x 5, one storey is 3.6 high, the floor surface is y=0.
   Extra surface kinds: 15 wall panel, 16 wood, 17 fabric, 18 studded rubber, 19 leaf, 20 soil. */
const ROOMS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash,C:{WHT,CRM,GRY,STL,DRK,COR,TEA,AMB,GRN,LIM,PNK,YEL,VIO,RED}}=MODELS,HUL='#dbe3e2',PET='#8399a0'; // the outside of every building: pearl white, with soft gray for frames and legs
// buildings are light gray (HUL) with soft gray walls (Tyler, Dec 26 2026). Vehicles and furniture keep the brighter white (WHT)
const WAL2='#cfcdc4';
const CELL=5,LVL=3.6,OAK='#b98350',WAL='#7d5236',PALE='#d9b98c',CEI='#d9dbd6',MOS='#5d7f6c',NAV='#27465a',RST='#c4623f',LIN='#e4dccb',WARM='#ffdfa8';
const rr=(p,x,y,w,h,r)=>{
  const a=x-w/2,b=y-h/2,c=x+w/2,d=y+h/2;
  r=Math.min(r,w/2-.001,h/2-.001);
  p.moveTo(a+r,b);
  p.lineTo(c-r,b);
  p.absarc(c-r,b+r,r,-PI/2,0);
  p.lineTo(c,d-r);
  p.absarc(c-r,d-r,r,0,PI/2);
  p.lineTo(a+r,d);
  p.absarc(a+r,d-r,r,PI/2,PI);
  p.lineTo(a,b+r);
  p.absarc(a+r,b+r,r,PI,PI*1.5);
  return p
};
const box=(w,h)=>{const s=new T.Shape;s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s};
const ext=(s,d,n=8)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});
/* the same outline without corners that sit on top of each other. An arc starts a hair beside the line before it, and a bevel
   tears the edge open there */
function clean(s,n){
  const thin=P=>P.filter((p,i)=>i==0||p.distanceTo(P[i-1])>.004).filter((p,i,L)=>i<L.length-1||p.distanceTo(L[0])>.004),
    o=new T.Shape(thin(s.getPoints(n)));
  for(const h of s.holes)o.holes.push(new T.Path(thin(h.getPoints(n))));
  return o
}
/* flat slab with round or square holes; y is its underside */
function plate(k,w,d,h,x,y,z,holes,c,kind){
  const s=box(w,d);
  for(const o of holes||[]){const p=new T.Path;o.r?p.absarc(o.x,-o.z,o.r,0,TAU,true):rr(p,o.x,-o.z,o.w,o.d,.08);s.holes.push(p)}
  k.add(ext(s,h,20).rotateX(-PI/2),c,0,k.m(x,y,z),kind)
}
/* wall skin with a rounded opening */
function skin(k,w,y0,y1,z,d,o,c,kind){
  const h=y1-y0,s=box(w,h);
  if(o){const p=new T.Path;rr(p,o.x||0,o.y-(y0+y1)/2,o.w,o.h,o.r);s.holes.push(p)}
  k.add(ext(s,d,o&&o.r>.28?18:8),c,0,k.m(0,(y0+y1)/2,z),kind)
}
function ring(k,x,y,z,w,h,r,t,d,c,kind){
  const s=rr(new T.Shape,0,0,w+t*2,h+t*2,r+t);
  s.holes.push(rr(new T.Path,0,0,w,h,r));
  const e=Math.min(.03,t*.3);
  k.add(new T.ExtrudeGeometry(clean(s,r>.28?18:8),{depth:d-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:r>.28?18:8}),c,0,k.m(x,y,z+e),kind)
}
const pill=(k,w,h,r,d,x,y,z,c,kind,ry=0,g=0)=>k.add(ext(rr(new T.Shape,0,0,w,h,r),d,r>.28?18:8),c,g,k.m(x,y,z,0,ry),kind);
const bolts=(k,n,w,h,x,y,z)=>k.fine(()=>{
  for(let i=0;i<n;i++){
    const t=i/n*2*(w+h);
    let a,b;
    if(t<w){a=-w/2+t;b=-h/2}else if(t<w+h){a=w/2;b=-h/2+t-w}else if(t<2*w+h){a=w/2-(t-w-h);b=h/2}else{a=-w/2;b=h/2-(t-2*w-h)}
    k.sp(.032,x+a,y+b,z,STL,0,1,1,.6,8)
  }
});

/* a frame round a doorway, standing on the floor: the opening is w by h with corners r, t is how wide the frame is, d how deep */
function doorFrame(k,w,h,r,t,z,d,c,kind,g=0,e=0){
  // drawn at the size of its front, and the soft edge grows out from there: the other way round the thin front folds over itself
  w+=e*2;h+=e;r+=e;t-=e*2;
  const s=new T.Shape,a=w/2,b=a+t,R=r+t,H=h+t,y=e-.02;
  s.moveTo(-b,y);
  s.lineTo(-a,y);
  s.lineTo(-a,h-r);
  s.absarc(-a+r,h-r,r,PI,PI/2,true);
  s.lineTo(a-r,h);
  s.absarc(a-r,h-r,r,PI/2,0,true);
  s.lineTo(a,y);
  s.lineTo(b,y);
  s.lineTo(b,H-R);
  s.absarc(b-R,H-R,R,0,PI/2);
  s.lineTo(-b+R,H);
  s.absarc(-b+R,H-R,R,PI/2,PI);
  s.closePath();
  k.add(new T.ExtrudeGeometry(clean(s,20),{depth:d-e*2,bevelEnabled:e>0,bevelSize:e,bevelThickness:e,bevelSegments:3,curveSegments:20}),c,g,k.m(0,0,z+e),kind)
}
// a metal block on the wall that a pipe goes into, so that none of them just stops
const socket=(k,x,y,z)=>k.rb(.13,.15,.15,.02,x,y,z-.065,STL,0,0,2);
/* the door to the sea, seen from both sides */
// the plate indoors fills the corners beside the round foot of the door, so nothing shows behind it (Tyler, Jan 1 2027: "no gaps")
function hatch(k,zi,zo){k.rb(1.72,.62,.14,.02,0,.29,zi-.045,PET);
for(const q of[1,-1]){
  const z=q>0?zo+.12:zi+.02,ry=q>0?0:PI;
  k.at(0,0,z,ry,()=>{
    ring(k,0,1.2,0,1.32,2.16,.5,.2,.16,PET);
    pill(k,1.34,2.18,.5,.12,0,1.2,0,q>0?COR:HUL,q>0?0:15);
    pill(k,1.02,1.86,.38,.03,0,1.2,.12,q>0?'#ff8259':WAL2,0);
    k.cy(.27,.27,.05,0,1.68,.14,'#1f9fbd',.45,30,PI/2);
    k.to(.29,.055,0,1.68,.16,STL,0,0,0,TAU,32);
    k.to(.21,.028,0,.98,.27,YEL,0,0,0,TAU,28);
    k.cy(.045,.06,.16,0,.98,.2,DRK,0,14,PI/2);
    for(let i=0;i<3;i++)k.st([0,.98,.27],[S(i*2.094)*.2,.98+C(i*2.094)*.2,.27],.016,YEL,8);
    k.fine(()=>{for(let i=0;i<18;i++){const a=i/18*TAU;k.sp(.026,C(a)*(.72+.02*C(2*a)),1.2+S(a)*1.12,.15,GRY,0,1,1,.6,8)}for(const y of[.45,1.95])k.cap(.045,.2,-.74,y,.08,STL)});
    k.bx(.62,.09,.05,0,2.52,.06,TEA,1)
  })
}
    k.bx(1.7,.09,1,0,-.06,zo+.6,STL,0,0,0,0,18);
    k.bx(1.71,.1,.06,0,-.05,zo+1.1,YEL,0,0,0,0,4);
    for(const s of[-1,1]){k.st([s*.34,-.09,zo+1.02],[s*.34,-.25,zo-.03],.05,STL,8);k.pipe([[s*.98,.1,zo+.18],[s*.98,1.1,zo+.42],[s*.98,2.3,zo+.18]],.032,YEL);k.lamp(s*1.2,2.4,zo+.24,WARM,2.4)}}
/* ---------- one wall, facing +z, inner face at 2.2, outer at 2.5 ---------- */
function wall(k,type,W=CELL,Z=0,seed=0){const w=W-.02,zi=2.2+Z,zo=2.36+Z;
  // no two faces at the same place, or they flicker: the inside is a hair narrower, the outside stands a hair in front of the edges of
  // the floor and ceiling, and the top stays under the floor upstairs
  const both=(o,c1=SHELL.GAP)=>{skin(k,w-.01,0,3,zi,.16,o,c1,15);skin(k,w,-.3,3.59,zo,.146,o&&{...o},HUL,1)};
  const trim=()=>{SHELL.wall(k,type,w,zi);k.bx(w-.01,.1,.07,0,3.18,zo+.16,TEA,1);k.bx(w-.01,.24,.1,0,-.16,zo+.16,PET);};
  if(type=='door'){
    const sh=new T.Shape;
    sh.moveTo(-w/2,-1.5);
    sh.lineTo(-.85,-1.5);
    sh.lineTo(-.85,.35);
    sh.absarc(-.35,.35,.5,PI,PI/2,true);
    sh.lineTo(.35,.85);
    sh.absarc(.35,.35,.5,PI/2,0,true);
    sh.lineTo(.85,-1.5);
    sh.lineTo(w/2,-1.5);
    sh.lineTo(w/2,1.5);
    sh.lineTo(-w/2,1.5);
    sh.closePath();
    k.add(ext(sh,.29,20),SHELL.GAP,0,k.m(0,1.5,zi),15);
    k.bx(w,.59,.146,0,3.295,zo+.073,HUL,0,0,0,0,1);
    // pale lining through the wall, a thin line of light, and a coral frame round it
    doorFrame(k,1.64,2.32,.47,.05,zi-.05,.35,'#dfe6e5',0);
    doorFrame(k,1.74,2.37,.53,.03,zi-.045,.05,TEA,5,1);
    doorFrame(k,1.8,2.4,.56,.1,zi-.075,.09,COR,0,0,.022);
    k.bx(1.7,.03,.33,0,-.003,zi+.135,STL);k.bx(w,.14,.05,0,-.2,zi,NAV);k.bx(.5,.1,.05,0,2.6,zi-.03,TEA,1);SHELL.wall(k,type,w,zi);return}
  if(type=='win'){const ww=Math.min(3.3,w-1.2),o={w:ww,h:1.7,r:.42,y:1.72};
  both(o);
  trim();
  SHELL.frame(k,1.72,zi,ww-.02,1.68,.42);
  ring(k,0,1.72,zo+.1,ww-.02,1.68,.42,.16,.13,STL);
  bolts(k,18,ww+.16,1.86,0,1.72,zo+.24);
  k.gl(ext(rr(new T.Shape,0,0,ww+.04,1.74,.42),.012,8),k.m(0,1.72,zi+.14));
  k.rb(ww+.3,.07,.34,.05,0,.82,zi-.12,PALE,0,0,29);
    k.fine(()=>{
      const q=hash(seed,3);
      if(q<.35){
        k.cy(.09,.07,.14,.8,.92,zi-.13,COR,0,20);
        sprig(k,.8,.98,zi-.13,.32,seed)
      }else if(q<.6){
        for(let i=0;i<4;i++)k.bx(.05,.24+hash(i,seed)*.07,.17,-1+i*.058,.98,zi-.13,[NAV,COR,MOS,YEL][i],0,0,0,0,17)
      }else if(q<.8){
        k.cy(.04,.034,.09,-.7,.9,zi-.12,LIN,0,18);
        k.sp(.1,.9,.92,zi-.13,'#f0c9b4',0,1,.6,1,14)
      }
    });
    return}
  if(type=='pano'){
    const ww=w-.7,o={w:ww,h:2.62,r:.3,y:1.5};
    both(o);
    SHELL.wall(k,type,w,zi);
    k.bx(w-.01,.1,.07,0,3.18,zo+.16,TEA,1);
    k.bx(w-.01,.24,.1,0,-.16,zo+.16,PET);
    SHELL.frame(k,1.5,zi,ww-.02,2.6,.3,.09);
    ring(k,0,1.5,zo+.1,ww-.02,2.6,.3,.13,.12,STL);
    bolts(k,22,ww+.12,2.72,0,1.5,zo+.22);
    k.gl(ext(rr(new T.Shape,0,0,ww+.04,2.66,.3),.012,6),k.m(0,1.5,zi+.14));
    for(const s of[-1,1])k.bx(.05,2.6,.07,s*ww/6,1.5,zi+.14,HUL,0,0,0,0,0);
    k.pipe([[-ww/2+.2,1.02,zi-.1],[ww/2-.2,1.02,zi-.1]],.026,GRY);
    k.fine(()=>{for(let i=0;i<5;i++)k.st([-ww/2+.35+i*(ww-.7)/4,.18,zi-.09],[-ww/2+.35+i*(ww-.7)/4,1.02,zi-.1],.014,GRY,6)});
    return
  }
  both(null);trim();
  if(type=='hatch')hatch(k,zi,zo);
  // fittings stay above and below the band where pictures and cupboards hang (0.9 to 2.4)
  else k.fine(()=>{
    const q=(seed*7|0)%3;
    if(q==0){
      k.rb(1.5,.3,.08,.04,-.6,2.62,zi-.04,STL,0,0,15);
      for(let i=0;i<4;i++)k.bx(1.3,.025,.02,-.6,2.53+i*.06,zi-.085,DRK);
      // out of the side of the vent, round the corner and into the floor
      k.pipe([[.1,2.62],[1.4,2.62],[1.68,2.59],[1.82,2.46],[1.86,2.2],[1.86,0]].map(([x,y])=>[x,y,zi-.07]),.04,COR);
      socket(k,.2,2.62,zi);
      k.cy(.065,.075,.08,1.86,.04,zi-.07,STL,0,14)
    }else if(q==1){
      for(let i=0;i<3;i++){pill(k,.42,.3,.08,.085,-.6+i*.6,2.6,zi-.085,[NAV,'#0d3a44',NAV][i],0);k.bx(.26,.022,.01,-.6+i*.6,2.64,zi-.09,i==1?COR:TEA,1);k.bx(.16,.022,.01,-.65+i*.6,2.57,zi-.09,TEA,1)}
    }else{
      // both come out of one box; the thick one goes into a second, the thin one down to its valve
      k.pipe([[-1.75,2.68,zi-.08],[1.62,2.68,zi-.08]],.06,GRY);
      k.rb(.2,.34,.17,.03,-1.76,2.61,zi-.08,STL,0,0,2);
      k.rb(.16,.17,.17,.03,1.62,2.69,zi-.08,STL,0,0,2);
      k.pipe([[-1.75,2.53],[1.4,2.53],[1.68,2.5],[1.82,2.37],[1.86,2.1],[1.86,.68]].map(([x,y])=>[x,y,zi-.06]),.03,COR);
      socket(k,1.86,.7,zi);
      k.to(.09,.017,1.86,.7,zi-.1,RED,0,0,0,TAU,20)
    }
  });
}
/* the triangles that f adds can be seen from behind too. For leaves that share a kit with things made of plain sheets of paint:
   a plant with a mesh of its own (`pl`) has two-sided leaves already. Adds no corners, only triangles.
   Every leaf in a kit with `leafy` gets it: all furniture (itemB in js/game/base.js) */
function both(k,f){
  const n=[k.A,k.B].map(b=>b.i.length);
  f();
  [k.A,k.B].forEach((b,j)=>{for(let i=n[j],e=b.i.length;i<e;i+=3)b.i.push(b.i[i],b.i[i+2],b.i[i+1])})
}
/* small plants for sills and pots */
// its corners are shared, so light runs smoothly over it
function leaf(k,x,y,z,len,w,ry,up,droop,c,seg=5){
  const p=[],u=[],I=[];
  for(let i=0;i<=seg;i++){
    const t=i/seg,r=len*t,wd=w*S(PI*Math.min(1,t*.92+.08))*(1-t*.15);
    for(let s=-1;s<2;s++){
      const yy=y+r*S(up)-droop*t*t*len+Math.abs(s)*wd*.3,h=r*C(up);
      p.push(x+S(ry)*h+C(ry)*s*wd,yy,z+C(ry)*h-S(ry)*s*wd);
      u.push(s*.5+.5,t)
    }
    if(i)for(let e=i*3-3;e<i*3-1;e++)I.push(e,e+1,e+4,e,e+4,e+3)
  }
  const g=new T.BufferGeometry;
  g.setIndex(I);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.computeVertexNormals();
  const put=()=>k.add(g,c,.02,null,19);k.leafy?both(k,put):put()}
function sprig(k,x,y,z,s,seed=0){for(let i=0;i<9;i++)leaf(k,x,y,z,s*(.7+hash(i,seed)*.6),s*.16,i*2.4,.5+hash(seed,i)*.7,.35,i%3?'#5c9c4a':'#86b85a',4)}

/* ---------- a whole room or corridor from its cell list ---------- */
function buildModule(sp){const k=new Kit;k.indoor=true;
  if(ROOMS.MORE&&ROOMS.MORE[sp.t]){ROOMS.MORE[sp.t](k,sp);return k}
  if(PIECES[sp.t].dome){LIFEKIT.dome(k,sp);return k}
  if(sp.t=='ramp'){ramp(k,sp);return k}
  for(const c of sp.cells)k.at(c.x*CELL,0,c.z*CELL,0,()=>sp.t=='hall'||sp.t=='turn'?hall(k,c,sp):cell(k,c,sp));
  if(PIECES[sp.t].bend&&ROOMS.soft)PIECES[sp.t].bend(k); // round corners, in games that begin with domes
  if(PIECES[sp.t].add&&!sp.cells.some(c=>c.top))PIECES[sp.t].add(k);
  if(PIECES[sp.t].in)PIECES[sp.t].in(k);
  return k}
const holeOf=h=>h?[h.t=='lift'?{x:0,z:0,r:1.2}:h.t=='stairs'?{x:0,z:0,r:1.36}:{x:h.x,z:h.z,w:1.05,d:1.05}]:[];
// len: how long the legs are. Tall ones get more bracing on the way down
function legs(k,r,top,len=8){
  len=len===true?8:len;
  for(const x of[-r,r])for(const z of[-r,r]){k.cy(.17,.24,len,x,top-len/2,z,PET,0,14);k.cy(.3,.3,.16,x,top-.1,z,GRY,0,16)}
  k.fine(()=>{
    for(const s of[-1,1]){k.st([-r,top-.3,s*r],[r,top-2.6,s*r],.05,STL,6);k.st([r,top-.3,s*r],[-r,top-2.6,s*r],.05,STL,6);k.st([s*r,top-.3,-r],[s*r,top-2.6,r],.05,STL,6)}
    brace(k,r,top,len)
  })
}
function brace(k,r,top,len){
  for(let y=top-5;y>top-len+1.5;y-=4)for(const s of[-1,1]){
    k.st([-r,y,s*r],[r,y,s*r],.07,STL,6);
    k.st([s*r,y,-r],[s*r,y,r],.07,STL,6);
    k.st([-r,y,s*r],[r,y-3,s*r],.05,STL,6);
    k.st([s*r,y,r],[s*r,y-3,-r],.05,STL,6)
  }
}
function cell(k,c,sp){const dn=holeOf(c.hd),up=holeOf(c.hu),big=sp.t!='roomS'&&sp.t!='bath'&&sp.t!='depotS'&&!PIECES[sp.t].dark,[fc,fk]=typeof VENUES!='undefined'&&VENUES.FLOOR[sp.t]||([SHELL.OAK,16]);
  plate(k,5,5,.24,0,-.3,0,dn,HUL,1);
  const lift=!c.hu&&c.hd&&c.hd.t=='lift',lampy=c.hu||lift?0:!c.top&&big?2:1;
  SHELL.slab(k,.06,-.06,dn,fc,fk,c.e,lampy,c);
  SHELL.slab(k,.05,2.98,lampy==2?[{x:0,z:0,w:2.2,d:2.2}]:up,CEI,15,c.e,0,c);
  SHELL.ceiling(k,c.e,lampy==2,!lampy);
  const sky=!c.top&&big&&!c.hu;plate(k,5,5,.3,0,3.03,0,sky?[{x:0,z:0,w:2.2,d:2.2}]:up,HUL,1);
  for(const h of[c.hu,c.hd])if(h&&h.t=='lift'&&(h==c.hu||c.hu.t!='lift'))SKYKIT.shaft(k,0,0,h.d,h!=c.hu);
  if(c.hd&&c.hd.t=='stairs')k.to(1.36,.045,0,.01,0,STL,0,PI/2,0,TAU,50);
  if(!c.top){if(sky){k.gl(new T.BoxGeometry(2.24,.03,2.24),k.m(0,3.5,0));}
    const s=box(5.1,5.1);
    if(sky)s.holes.push(rr(new T.Path,0,0,2.2,2.2,.25));
    k.add(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.08,bevelSegments:2,curveSegments:6}).rotateX(-PI/2),HUL,0,k.m(0,3.4,0),1);
    if(sky){
      k.at(0,3.62,0,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,-PI/2));ring(k,0,0,-.62,2.2,2.2,.25,.12,.68,PET);k.o=o});
      k.fine(()=>{for(let i=0;i<20;i++){const a=i/20*TAU;k.sp(.03,1.24*Math.max(-1,Math.min(1,C(a)*1.3)),3.7,1.24*Math.max(-1,Math.min(1,S(a)*1.3)),STL,0,1,.6,1,8)}})
    }
    else if(!PIECES[sp.t].open){
      k.fine(()=>{
        const q=hash(sp.i+c.x,sp.k+c.z);
        k.vent(-1.2,3.62,.9,1);
        k.cy(.5,.56,.22,1.1,3.72,-.9,PET,0,26);
        k.to(.5,.05,1.1,3.84,-.9,COR,0,PI/2,0,TAU,30);
        k.pipe([[-1.2,3.7,.2],[-.2,3.75,-.4],[.6,3.72,-.9]],.07,STL);
        k.pipe([[2.1,3.66,-2],[2.1,3.66,2]],.06,COR)
      });
      if(hash(sp.k*3+c.x,sp.i)>.62)k.ant(1.7,3.6,1.6,1.5,TEA);
    }}
  // ceiling light, beams and cables
  if(!c.hu&&c.hd.t!='lift'){
    if(!sky){
      k.to(.62,.05,0,2.92,0,STL,0,PI/2,0,TAU,40);
      PIECES[sp.t].dark?k.cy(.58,.58,.03,0,2.95,0,'#a8703f',.3,36):k.cy(.58,.58,.03,0,2.95,0,WARM,.95,36);
      k.fine(()=>{for(let i=0;i<4;i++)k.st([S(i*PI/2)*.62,2.92,C(i*PI/2)*.62],[S(i*PI/2)*.62,2.99,C(i*PI/2)*.62],.02,GRY,6)})
    }else for(const s of[-1,1]){
      k.bx(2.5,.04,.09,0,2.95,s*1.32,WARM,.95);
      k.bx(.09,.04,2.5,s*1.32,2.95,0,WARM,.95)
    }
  }
  k.fine(()=>{for(const s of[-1,1]){
    // along the ceiling, on into the next square, or into a collar where there is a wall
    k.pipe([[s*1.95,2.88,c.e[2]=='open'?-2.5:-2.2],[s*1.95,2.88,c.e[0]=='open'?2.5:2.2]],.045,s>0?GRY:COR);
    for(const[d,q]of[[0,1],[2,-1]])if(c.e[d]!='open')k.cy(.075,.075,.1,s*1.95,2.88,q*2.03,STL,0,16,PI/2)
  }});
  c.e.forEach((e,d)=>k.at(0,0,0,d*PI/2,()=>{if(e!='open')wall(k,e,CELL,0,sp.i*3+sp.k*5+d+c.x*7+c.z*11+sp.l*13)}));
  for(const[d,x,z]of[[0,1,1],[1,1,-1],[2,-1,-1],[3,-1,1]]){const a=c.e[d],b=c.e[(d+1)%4===0?0:(d+1)%4],pr=d==0?c.e[1]:d==1?c.e[2]:d==2?c.e[3]:c.e[0];
  if(a!='open'||pr!='open'){if(!(PIECES[sp.t].bend&&ROOMS.soft&&a!='open'&&pr!='open')){
    k.cy(.33,.33,3.88,x*2.36,1.66,z*2.36,HUL,0,24,0,0,0);
    k.cy(.36,.36,.12,x*2.36,3.3,z*2.36,COR,0,24);
    k.cy(.06,.06,2.9,x*2.62,1.6,z*2.62,TEA,1,10);
    k.cy(.37,.4,.21,x*2.36,-.205,z*2.36,PET,0,24);
    SHELL.column(k,x*2.36,z*2.36)
  }
    else{const o=k.o;k.o=o.clone().multiply(k.m(x*2.2,0,z*2.2,0,0,0,.8,1,.8));k.cy(.34,.34,3,0,1.5,0,HUL,0,24);SHELL.column(k,0,0);k.o=o}}}
  if(c.legs)legs(k,2.1,-.3,c.legs);
  // ship's lights on the outside corners of the roof: red on one side, green on the other
  if(!c.top)for(const[x,z,a,b]of[[1,1,0,1],[1,-1,1,2],[-1,-1,2,3],[-1,1,3,0]])if(![c.e[a],c.e[b]].some(e=>e=='open'||e=='door')&&(sp.cells.length>1||x==z))k.beacon(x*(PIECES[sp.t].bend&&ROOMS.soft?2.02:2.24),3.62,z*(PIECES[sp.t].bend&&ROOMS.soft?2.02:2.24),x>0?'#3cf08c':RED)}
/* the wall round the way into a corridor, so a crossing is closed in right to the floor */
// a true circle round the way into a junction, down to the floor on both sides
const HOOP=[[-1.1,-.02,1.53],[-1.1,.35,1.53]];
for(let i=0;i<=14;i++){const a=PI+.555-i/14*(PI+1.11);HOOP.push([C(a)*1.29,1.38+S(a)*1.29,1.53])}
HOOP.push([1.1,.35,1.53],[1.1,-.02,1.53]);
function arch(k){
  const s=new T.Shape;
  s.moveTo(-1.6,-.05);
  s.lineTo(-1.1,-.05);
  s.lineTo(-1.1,.7);
  s.absarc(0,1.38,1.29,PI+.555,-.555,true);
  s.lineTo(1.1,-.05);
  s.lineTo(1.6,-.05);
  s.lineTo(1.6,3);
  s.lineTo(-1.6,3);
  s.closePath();
  k.add(ext(s,.1,18),WAL2,0,k.m(0,0,1.53),15);
  k.add(ext(s,.06,18),HUL,0,k.m(0,0,1.63),1)
}
/* what a corridor looks like depends on what it joins: a straight tube, a bend, or a crossing where three or four meet.
   e: what is on each side. A turn piece always bends from side r to the next. ends: the sides that have an end to walk to */
function hallShape(e,r=0,turn=false){
  const on=e.map((q,d)=>q=='door'||q=='hatch'||turn&&(d==r%4||d==(r+1)%4)),n=on.filter(Boolean).length;
  if(!n)return{k:'line',d:r%2,ends:[r%2,r%2+2]};
  if(n==1||n==2&&(on[0]&&on[2]||on[1]&&on[3])){const d=on.indexOf(true)%2;return{k:'line',d,ends:[d,d+2]}}
  if(n==2){const d=on[0]&&on[3]?3:on.indexOf(true);return{k:'bend',d,ends:[d,(d+1)%4]}}
  return{k:'hub',d:0,ends:[0,1,2,3]}
}
// where the two handrails end: a collar on the wall they go into. Between two corridors it is the joint
const collars=(k,z)=>{for(const s of[-1,1])k.cy(.06,.06,.07,s*1.13,1,z,PET,0,12,PI/2)};
/* the round end of a corridor: a porthole, a plain plate or a hatch */
function cap(k,type,seed){
  // round above, and straight down past the floor at the sides, like the corridor itself. A plain circle left the corners by the floor open
  const out=R=>{const s=new T.Shape,a=Math.acos(1.33/R);s.moveTo(-1.33,-.29);s.lineTo(-1.33,1.38-S(a)*R);s.absarc(0,1.38,R,PI+a,-a,true);s.lineTo(1.33,-.29);s.closePath();return s},
    plate2=(o,R,d,z,c,kind)=>{const s=out(R);if(o)s.holes.push(rr(new T.Path,0,o.y,o.w,o.h,o.r));k.add(ext(s,d,24),c,0,k.m(0,0,z),kind)},
    win=type=='win'||type=='pano',o=win&&{w:1.5,h:1.5,r:.74,y:1.55};
  plate2(o,1.46,.14,2.2,WAL2,15);
  plate2(o,1.5,.14,2.34,HUL,1);
  k.add(new T.TorusGeometry(1.47,.085,8,40,PI*1.3),COR,0,k.m(0,1.38,2.42,0,0,-PI*.15));
  for(const q of[-1,1])k.bx(.15,1.05,.17,q*1.31,.21,2.42,COR);
  k.bx(2.6,.12,.3,0,-.1,2.36,PET);
  collars(k,2.18);
  if(win){
    ring(k,0,1.55,2.15,1.48,1.48,.73,.12,.1,PET);
    ring(k,0,1.55,2.46,1.48,1.48,.73,.14,.1,STL);
    bolts(k,14,1.25,1.25,0,1.55,2.57);
    k.gl(ext(rr(new T.Shape,0,0,1.52,1.52,.75),.012,20),k.m(0,1.55,2.36))
  }else if(type=='hatch')hatch(k,2.2,2.36);
  else k.fine(()=>{for(const y of[.75,1.38,2])k.bx(1.9-Math.abs(y-1.38)*.5,.07,.06,0,y,2.19,PET);k.to(.34,.04,0,1.38,2.15,COR,0,0,0,TAU,30)})
}
/* a corridor's ring, all the way round: over the glass, down the side walls in and out, across the floor and underneath */
function hoop(k,x,z,ry,c){
  k.at(x,0,z,ry,()=>{
    k.add(new T.TorusGeometry(1.32,.075,8,30,PI*1.27),c,0,k.m(0,1.38,0,0,0,-PI*.135));
    for(const s of[-1,1]){
      k.bx(.13,.9,.15,s*1.1,.44,0,c);
      k.bx(.1,1.2,.15,s*1.35,.27,0,c)
    }
    k.bx(1.94,.03,.15,0,.012,0,c); // between the lines of light, and higher than a doorway's sill, or they flicker
    k.bx(2.8,.1,.15,0,-.32,0,c)
  })
}
/* a quarter turn, from the +z side to the +x side, spun round the corner between them so that it is truly round */
function bend(k){
  const X=2.5,G=[],spin=(P,seg=14)=>new T.LatheGeometry(P.map(([x,y])=>new T.Vector2(X+x,y)),seg,PI,PI/2),at=k.m(X,0,X),
    // corners are doubled, so edges stay sharp
    box2=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y0],[x1,y1],[x1,y1],[x0,y1],[x0,y1],[x0,y0]],
    put=(x0,y0,x1,y1,c,g,kind)=>k.add(spin(box2(x0,y0,x1,y1)),c,g,at,kind),
    line=(x,y,r,c)=>k.pipe(Array.from({length:9},(_,i)=>{const a=PI+i/8*PI/2;return[X+S(a)*(X+x),y,X+C(a)*(X+x)]}),r,c),
    arc=[];
  put(-1.35,-.3,1.35,-.06,HUL,0,1);
  put(-1.15,-.06,1.15,0,'#46606a',0,18);
  put(-.25,2.6,.25,2.64,WARM,.95);
  for(const s of[-1,1]){
    put(s-.025,0,s+.025,.03,TEA,1);
    put(s*1.24-.09,-.08,s*1.24+.09,.74,HUL,0,1);
    put(s*1.13-.025,-.01,s*1.13+.025,.75,WAL2,0,15);
    put(s*1.15-.06,.735,s*1.15+.06,.805,PET);
    line(s*1.13,1,.028,GRY)
  }
  for(let i=0;i<=26;i++){const a=-PI*.18+i/26*PI*1.36;arc.push([C(a)*1.32,1.38+S(a)*1.32])}
  k.gl(spin(arc),at);
  for(const a of[.5,PI/2,PI-.5])line(C(a)*1.34,1.38+S(a)*1.34,.04,HUL);
  for(let i=0;i<=3;i++){const a=PI+i/3*PI/2;hoop(k,X+S(a)*X,X+C(a)*X,a-PI/2,i%3?HUL:COR)}
}
/* a straight piece of glass tube along z */
const tube=(k,z0,z1)=>{const L=z1-z0,z=(z0+z1)/2;
k.bx(2.7,.24,L,0,-.18,z,HUL,0,0,0,0,1);
k.bx(2.3,.06,L,0,-.03,z,'#46606a',0,0,0,0,18);
for(const s of[-1,1]){
  k.bx(.05,.03,L,s*1,.015,z,TEA,1);
  k.bx(.18,.82,L,s*1.24,.33,z,HUL,0,0,0,0,1);
  k.bx(.05,.76,L,s*1.13,.37,z,WAL2,0,0,0,0,15);
  k.bx(.12,.07,L,s*1.15,.77,z,PET);
  k.pipe([[s*1.13,1,z0],[s*1.13,1,z1]],.028,GRY)
}
    k.gl(new T.CylinderGeometry(1.32,1.32,L,26,1,true,-PI*.68,PI*1.36).rotateX(PI/2).rotateZ(PI/2*0),k.m(0,1.38,z,0,0,PI));
    const m=Math.max(1,Math.round(L/1.2));
    for(let i=0;i<=m;i++){const q=z0+L*i/m;hoop(k,0,q,0,i%2&&i<m?HUL:COR)}
    for(const a of[.5,PI/2,PI-.5])k.st([C(a)*1.34,1.38+S(a)*1.34,z0],[C(a)*1.34,1.38+S(a)*1.34,z1],.04,HUL,8);
    k.bx(.5,.04,L*.8,0,2.62,z,WARM,.95)};
/* a corridor that climbs one storey over two squares, from the low end at -z to the high end at +z. sp.cells: low, high.
   The slope is a slant, not a turn, so both ends stand upright and meet the next piece exactly */
function ramp(k,sp){
  const on=sp.cells.map((c,n)=>c.e[(sp.r+(n?0:2))%4]),z0=on[0]=='door'?-5:-4.75,z1=on[1]=='door'?5:4.75;
  k.at(0,0,0,sp.r*PI/2,()=>{
    const o=k.o;
    tube(k,z0,-4.5);
    k.o=o.clone().multiply(new T.Matrix4().set(1,0,0,0, 0,1,LVL/9,LVL/2, 0,0,1,0, 0,0,0,1));
    tube(k,-4.5,4.5);
    // treads, two between each pair of hoops: on a hoop's floor strip they would lie at the same height and flicker
    k.fine(()=>{for(let i=0;i<8;i++)for(const q of[.375,.75])k.bx(1.7,.03,.06,0,.012,-4.5+i*1.125+q,YEL)});
    k.o=o;
    k.at(0,LVL,0,0,()=>{tube(k,4.5,z1);if(on[1]=='door')collars(k,4.97)});
    if(on[0]=='door')collars(k,-4.97);
    if(on[0]!='door')k.at(0,0,-2.5,PI,()=>cap(k,on[0],sp.i));
    if(on[1]!='door')k.at(0,LVL,2.5,0,()=>cap(k,on[1],sp.k));
    sp.cells.forEach((c,n)=>{
      if(!c.legs)return;
      const z=n?2.5:-2.5,top=LVL/2+z*LVL/9-.3,len=c.legs===true?8:c.legs+top+.3;
      for(const x of[-.8,.8])k.cy(.15,.22,len,x,top-len/2,z,PET,0,12);
      k.fine(()=>k.st([-.8,top-.5,z],[.8,top-2.2,z],.05,STL,6))
    })
  })
}
function hall(k,c,sp){const on=c.e.map(e=>e=='door'),sh=hallShape(c.e,sp.r,sp.t=='turn');
  if(sh.k=='line')k.at(0,0,0,sh.d*PI/2,()=>tube(k,on[(sh.d+2)%4]?-2.5:-2.25,on[sh.d]?2.5:2.25));
  else if(sh.k=='bend')k.at(0,0,0,sh.d*PI/2,()=>bend(k));
  else{plate(k,3.3,3.3,.24,0,-.3,0,[],HUL,1);
  plate(k,3.08,3.08,.06,0,-.06,0,[],'#46606a',18);
  k.gl(new T.BoxGeometry(3,.03,3),k.m(0,2.98,0));
  const s=box(3.5,3.5);
  s.holes.push(rr(new T.Path,0,0,2.7,2.7,.3));
  k.add(ext(s,.3).rotateX(-PI/2),HUL,0,k.m(0,2.9,0),1);
  for(const q of[-1,1]){k.st([q*.9,3,-1.4],[q*.9,3,1.4],.05,HUL,8)}
  k.to(.5,.04,0,2.9,0,WARM,.95,PI/2,0,TAU,34);
  k.to(.5,.06,0,2.96,0,STL,0,PI/2,0,TAU,34);
  for(const x of[-1.55,1.55])for(const z of[-1.55,1.55]){k.cy(.17,.17,3.5,x,1.45,z,HUL,0,18);k.cy(.19,.19,.1,x,3.08,z,COR,0,18)}
    c.e.forEach((e,d)=>k.at(0,0,0,d*PI/2,()=>{
      if(on[d]){
        tube(k,1.6,2.5);
        for(const s of[-1,1])k.pipe([[s*1.13,1,1.66],[s*1.14,1,1.59],[s*1.18,1,1.54],[s*1.24,1,1.53]],.028,GRY);
        arch(k);
        k.pipe(HOOP,.07,COR)
      }else wall(k,e=='win'?'pano':e,3.12,-.85,d+sp.i)
    }))}
  for(const d of sh.ends)if(on[d])k.at(0,0,0,d*PI/2,()=>collars(k,2.47));
  if(sh.k!='hub')for(const d of sh.ends)if(!on[d])k.at(0,0,0,d*PI/2,()=>cap(k,c.e[d],d+sp.i));
  if(c.legs){const L=sh.k=='bend'?[[.73,.73],[1.6,.1],[.1,1.6]]:sh.k=='line'?[[.8,0],[-.8,0]]:[[.8,.8],[-.8,-.8]];
    k.at(0,0,0,sh.d*PI/2,()=>{for(const[x,z]of L)k.cy(.15,.22,c.legs===true?8:c.legs,x,-.3-(c.legs===true?8:c.legs)/2,z,PET,0,12)})}}
/* ---------- foundation deck ---------- */
function foundation(e,len=8){const k=new Kit;
const y=-.32;
k.rb(5.02,.42,5.02,.25,0,y-.24,0,HUL);
plate(k,4.7,4.7,.05,0,y-.03,0,[],'#4d646c',18);
k.fine(()=>{for(let i=-3;i<4;i++)k.bx(4.6,.02,.05,0,y+.03,i*.65,STL);for(const x of[-1,1])for(const z of[-1,1])k.cy(.09,.09,.05,x*2.2,y+.03,z*2.2,STL,0,6)});
  k.at(0,0,0,0,()=>{
    for(const x of[-1.9,1.9])for(const z of[-1.9,1.9]){k.cy(.26,.36,len,x,y-.4-len/2,z,PET,0,18);k.cy(.42,.42,.22,x,y-.55,z,GRY,0,20);k.fine(()=>k.to(.33,.05,x,y-1,z,YEL,0,PI/2,0,TAU,24))}
    k.fine(()=>{for(const s of[-1.9,1.9]){k.st([-1.9,y-.6,s],[1.9,y-2.6,s],.07,STL,8);k.st([1.9,y-.6,s],[-1.9,y-2.6,s],.07,STL,8);k.st([s,y-.6,-1.9],[s,y-2.6,1.9],.07,STL,8)}brace(k,1.9,y-.4,len)});
    k.pipe([[-2.3,y-.62,-.6],[2.3,y-.62,-.6]],.13,COR);
    k.pipe([[-2.3,y-.6,.3],[2.3,y-.6,.3]],.09,GRY)
  });
  e.forEach((open,d)=>k.at(0,0,0,d*PI/2,()=>{
    if(open)return;
    k.bx(5,.1,.05,0,y-.24,2.53,TEA,1);
    k.bx(4.9,.02,.12,0,y+.01,2.4,YEL,0,0,0,0,4);
    for(const x of[-2.35,2.35]){k.cy(.05,.07,.5,x,y+.25,2.35,GRY,0,10);k.cy(.09,.09,.05,x,y+.52,2.35,DRK,0,14);k.lamp(x,y+.44,2.35,WARM,1.7)}
  }));
  return k}

/* ---------- things ---------- */
const cush=(k,w,h,d,x,y,z,c,ry=0,rx=0)=>{
  const g=new T.BoxGeometry(w,h,d,8,4,8),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const X=p.getX(i)/w*2,Y=p.getY(i)/h*2,Z=p.getZ(i)/d*2,q=1-.055*(X*X*X*X+Z*Z*Z*Z),b=1+.16*(1-X*X)*(1-Z*Z);
    p.setXYZ(i,p.getX(i)*(1-.1*Y*Y*(Math.abs(Z)>.8?.6:.25)*h/w),p.getY(i)*b*(q-.1*X*X*Z*Z),p.getZ(i)*(1-.1*Y*Y*(Math.abs(X)>.8?.6:.25)*h/d))
  }
  g.computeVertexNormals();
  k.add(g,c,0,k.m(x,y,z,rx,ry),17)
};
const mug=(k,x,y,z,c=COR)=>{k.cy(.04,.034,.09,x,y+.045,z,c,0,20);k.to(.026,.008,x+.045,y+.045,z,c,0,0,0,TAU,14);k.cy(.034,.034,.004,x,y+.084,z,'#4a2a18',0,16)};
const bookRow=(k,x,y,z,w,seed)=>{
  let q=x;
  for(let i=0;q<x+w-.05;i++){
    const t=.028+hash(i,seed)*.035,h=.2+hash(seed,i)*.1;
    k.bx(t*.92,h,.17,q+t/2,y+h/2,z,[NAV,COR,MOS,YEL,LIN,PET,PNK,VIO,WAL][(hash(i*3,seed)*9)|0],0,0,0,hash(i,seed*2)>.93?.14:0,17);
    q+=t
  }
};
const trough=(k,w,d,h)=>{
  const s=rr(new T.Shape,0,0,w,d,.14);
  s.holes.push(rr(new T.Path,0,0,w-.14,d-.14,.1));
  k.add(new T.ExtrudeGeometry(clean(s,8),{depth:h-.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:8}).rotateX(-PI/2),WHT,0,k.m(0,.12,0),15);
  k.rb(w-.1,.1,d-.1,.08,0,.13,0,PET);
  const g=new T.PlaneGeometry(w-.13,d-.13,30,16).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,.03*S(p.getX(i)*23)*C(p.getZ(i)*19)+.025*hash(p.getX(i)*9,p.getZ(i)*7));
  g.computeVertexNormals();
  k.add(g,'#4a3022',0,k.m(0,h+.04,0),20)
};
const STEPOFF=4.4,STEPON=.9; // how far round the spiral stairs the handrail runs: on below STEPON at the foot, off past STEPOFF at the top. standing.js keeps you inside it
/* Spiral stairs: a post, wooden steps, and a steel band along their outer ends that carries the handrail.
   Angles start at the foot (a=0 is +z) and the steps climb one level in A. standing.js walks on the same numbers (stepH, railing). */
function spiral(k){
  const N=16,A=TAU*.88,R=1.225,TOP=LVL+.92,up=a=>a/A*LVL,at=(r,a,y)=>[S(a)*r,y,C(a)*r];
  const curve=(P,r,c,kind,seg=100)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),seg,r,10),c,0,null,kind);
  const newel=(r,a,y0,y1)=>{const[x,,z]=at(r,a,0);k.cy(.034,.034,y1-y0,x,(y0+y1)/2,z,STL,0,18);k.sp(.05,x,y1+.02,z,STL,0,1,.8,1,18)};
  // the post
  k.la([[0,0],[.34,0],[.34,.03],[.3,.05],[.16,.07],[.125,.14],[.115,.2],[.115,TOP-.02],[.14,TOP],[.14,TOP+.05],[.1,TOP+.09],[0,TOP+.1]],0,0,0,HUL,0,36);
  // the steps
  const h=A/N*.6,s=new T.Shape,o=R-.012;
  s.moveTo(-.075,.09);
  s.lineTo(S(-h)*.45,C(h)*.45);
  s.lineTo(S(-h)*(o-.05),C(h)*(o-.05));
  for(let i=0;i<=12;i++){const a=mix(-h+.03,h-.03,i/12);s.lineTo(S(a)*o,C(a)*o)}
  s.lineTo(S(h)*(o-.05),C(h)*(o-.05));
  s.lineTo(S(h)*.45,C(h)*.45);
  s.lineTo(.075,.09);
  s.closePath();
  for(let i=0;i<N;i++){
    const a=(i+.5)/N*A,y=up((i+1)/N*A)-.02;
    if(i==N-1)break; // the landing is the last step
    k.add(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelOffset:-.01,bevelSegments:2}).rotateX(PI/2),OAK,0,k.m(0,y-.01,0,0,a),29);
    k.at(0,0,0,a,()=>{
      k.cy(.15,.15,.07,0,y-.085,0,STL,0,28);
      k.rb(.09,.05,R-.1,.02,0,y-.078,R/2+.04,STL);
      k.fine(()=>k.at(0,0,0,-h+.05,()=>k.bx(.018,.012,.78,0,y-.055,.76,WARM,1)))
    })
  }
  // the band along the outside, down to the floor and up to the level above
  const M=96,p=[],q=[],ix=[],lo=a=>Math.max(.0,up(a)-.2),hi=a=>Math.min(LVL-.01,up(a)+.12),r0=R-.01,r1=R+.025;
  // four long faces: outside, inside, top, underside
  for(const[ra,ya,rb,yb,nr,ny]of[[r1,lo,r1,hi,1,0],[r0,hi,r0,lo,-1,0],[r1,hi,r0,hi,0,1],[r0,lo,r1,lo,0,-1]]){
    const v=p.length/3;
    for(let i=0;i<=M;i++){
      const a=i/M*A;
      p.push(...at(ra,a,ya(a)),...at(rb,a,yb(a)));
      for(let j=0;j<2;j++)q.push(S(a)*nr,ny,C(a)*nr);
      if(i<M){const b=v+i*2;ix.push(b,b+2,b+1,b+1,b+2,b+3)}
    }
  }
  for(const a of[0,A]){
    const v=p.length/3,w=a?1:-1;
    p.push(...at(r0,a,lo(a)),...at(r1,a,lo(a)),...at(r1,a,hi(a)),...at(r0,a,hi(a)));
    for(let j=0;j<4;j++)q.push(C(a)*w,0,-S(a)*w);
    a?ix.push(v,v+3,v+2,v,v+2,v+1):ix.push(v,v+1,v+2,v,v+2,v+3)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(q,3));
  g.setIndex(ix);
  k.add(g,HUL,0,null,0);
  // the handrail, from a short post at the foot to the rail upstairs. It swings out over the edge of the floor at the end
  const RH=.95,ro=a=>R+.008+.167*ss(4.12,STEPOFF,a),L=[];
  for(let i=0;i<=44;i++){const a=mix(STEPON,STEPOFF,i/44);L.push(at(ro(a),a,up(a)+RH))}
  curve(L,.03,WAL,29,120);
  newel(R+.008,STEPON,up(STEPON)+.1,up(STEPON)+RH);
  k.fine(()=>{
    for(let i=1;i<20;i++){
      const a=mix(STEPON,STEPOFF,i/20);
      if(a<4.1)k.st(at(R+.008,a,up(a)+.1),at(R+.008,a,up(a)+RH),.012,STL,8)
    }
  });
  // a landing over the last gap, so you walk straight off the top step
  const l=new T.Shape,e=A-A/N-h*.1;
  l.moveTo(S(e)*.1,C(e)*.1);
  for(let i=0;i<=16;i++){const a=mix(e,TAU,i/16);l.lineTo(S(a)*1.35,C(a)*1.35)}
  l.lineTo(0,.1);
  l.closePath();
  k.add(ext(l,.06).rotateX(PI/2),OAK,0,k.m(0,LVL,0),29);
  // the edge of the hole, and the rail round it. The last third stays open
  k.la([[1.348,LVL-.01],[1.348,LVL-.62]],0,0,0,'#b4bab7',0,64);
  k.to(1.35,.03,0,LVL-.62,0,STL,0,PI/2,0,TAU,64);
  const RG=1.4,G=[];
  for(let i=0;i<=30;i++)G.push(at(RG,i/30*STEPOFF,TOP));
  curve(G,.03,WAL,29,90);
  k.st([0,TOP,.1],[0,TOP,RG],.03,WAL,10);
  newel(RG,0,LVL,TOP);
  newel(RG,STEPOFF,LVL,TOP);
  k.fine(()=>{
    for(let i=1;i<24;i++)k.st(at(RG,i/24*STEPOFF,LVL),at(RG,i/24*STEPOFF,TOP),.012,STL,8);
    for(const z of[.36,.62,.88,1.14])k.st([0,LVL,z],[0,TOP,z],.012,STL,8)
  })
}
const ITEMS={
 bedgrow:{n:'Grow bed',w:1.9,d:.95,h:2,grow:[[-.68,-.18],[0,-.18],[.68,-.18],[-.34,.2],[.34,.2]],gy:.6,mk(k){
   trough(k,1.9,.95,.56);
   k.bx(1.7,.03,.02,0,.34,.478,TEA,1);
   k.pipe([[-.86,.6,-.36],[.86,.6,-.36]],.022,DRK);
   k.fine(()=>{for(let i=0;i<6;i++){k.pipe([[-.72+i*.29,.6,-.36],[-.72+i*.29,.68,-.3],[-.72+i*.29,.62,-.24]],.01,DRK)}k.rb(.3,.2,.06,.03,.66,.36,.48,DRK);k.bx(.2,.05,.01,.66,.38,.515,LIM,1)});
   for(const s of[-1,1])k.pipe([[s*.88,.55,-.4],[s*.88,1.7,-.4],[s*.86,1.92,-.25],[s*.84,1.95,0]],.028,GRY);
   k.rb(1.85,.07,.34,.08,0,1.94,0,WHT,0,0,15);
   k.bx(1.65,.02,.2,0,1.9,0,'#ffd6ec',.95)
 }},
 plot:{n:'Farm plot',w:3.6,d:3.6,h:1.6,out:1,grow:[-1.2,-.4,.4,1.2].flatMap(z=>[-1.25,-.42,.42,1.25].map(x=>[x,z])),gy:.44,mk(k){const s=rr(new T.Shape,0,0,3.6,3.6,.3);
 s.holes.push(rr(new T.Path,0,0,3.3,3.3,.2));
 k.add(new T.ExtrudeGeometry(clean(s,8),{depth:.36,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2,curveSegments:8}).rotateX(-PI/2),HUL,0,k.m(0,.04,0),1);
 const g=new T.PlaneGeometry(3.32,3.32,50,50).rotateX(-PI/2),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,.06*C(p.getZ(i)*TAU/.8)+.03*hash(p.getX(i)*9,p.getZ(i)*7));
 g.computeVertexNormals();
 k.add(g,'#4a3022',0,k.m(0,.38,0),20);
 k.bx(3.4,.05,.03,0,.2,1.83,TEA,1);
 k.bx(3.4,.05,.03,0,.2,-1.83,TEA,1);
   for(const z of[-1.6,0,1.6]){
     k.pipe([[-1.7,.4,z],[-1.68,1.2,z],[-1.2,1.6,z],[0,1.72,z],[1.2,1.6,z],[1.68,1.2,z],[1.7,.4,z]],.04,z?HUL:COR);
     k.fine(()=>{for(const x of[-1,-.3,.3,1]){k.cy(.03,.05,.07,x,1.62,z,STL,0,10)}})
   }
   k.pipe([[0,1.72,-1.6],[0,1.72,1.6]],.03,GRY);
   for(const x of[-1.72,1.72])for(const z of[-1.72,1.72])k.lamp(x,.52,z,WARM,1.5);
   k.fine(()=>{for(let i=0;i<4;i++){k.cy(.012,.012,.4,-1.5,.55,-1.2+i*.8,PALE,0,6);k.bx(.02,.12,.18,-1.5,.72,-1.2+i*.8,[COR,LIM,YEL,PNK][i])}})}},
 stairs:{n:'Spiral stairs',w:2.8,d:2.8,h:3.6,snap:1,mk:spiral},
 ladder:{n:'Ladder',w:.8,d:.5,h:3.6,snap:1,mk(k){
   for(const s of[-1,1]){k.pipe([[s*.28,0,0],[s*.28,4.3,0],[s*.28,4.55,.12],[s*.28,4.5,.32]],.032,YEL);k.cy(.06,.07,.05,s*.28,.025,0,STL,0,14)}
   for(let i=0;i<14;i++){k.st([-.28,.25+i*.3,0],[.28,.25+i*.3,0],.021,GRY,10);k.fine(()=>k.st([-.16,.25+i*.3,0],[.16,.25+i*.3,0],.025,DRK,10))}
   k.bx(.7,.04,.04,0,3.6,-.2,YEL,0,0,0,0,4)
 }},
 bunk:{n:'Bed',w:1.5,d:2.15,h:1.1,act:'Sleep',mk(k){
   k.rb(1.5,.26,2.1,.12,0,.2,0,OAK,0,0,16);
   k.rb(1.5,1,.12,.05,0,.6,-1.02,WAL,0,0,16);
   k.fine(()=>{for(let i=0;i<5;i++)cush(k,.27,.62,.07,-.56+i*.28,.78,-.93,MOS)});
   cush(k,1.4,.26,2,0,.44,.02,LIN);
   cush(k,1.48,.16,1.35,0,.58,.36,NAV);
   cush(k,1.49,.08,.34,0,.65,-.3,'#e9e1d0');
   for(const s of[-1,1])cush(k,.6,.17,.38,s*.34,.66,-.72,'#f3efe6',s*.05,-.16);
   cush(k,.36,.15,.3,.05,.72,-.45,COR,.3,-.5);
   cush(k,1.5,.05,.5,0,.69,.8,RST);
   k.fine(()=>{for(let i=0;i<20;i++)k.st([-.72+i*.076,.66,1.05],[-.72+i*.076,.58,1.07],.008,LIN,4)});
   k.bx(1.4,.02,.02,0,.05,1.04,WARM,.95)
 }},
 sofa:{n:'Sofa',w:2.2,d:.98,h:.9,act:'Sit',seat:[0,.62,.12],mk(k){
   k.rb(2.2,.2,.92,.1,0,.2,0,WAL,0,0,16);
   for(const x of[-.95,.95])for(const z of[-.32,.32])k.cy(.03,.022,.12,x,.05,z,DRK,0,12);
   for(const s of[-.49,.49]){cush(k,.96,.24,.76,s,.42,.06,'#d6643f');cush(k,.94,.5,.2,s,.7,-.32,'#d6643f',0,-.16)}
   for(const s of[-1,1])cush(k,.2,.46,.94,s*1.02,.5,0,'#c55a38');
   cush(k,.38,.36,.13,-.66,.69,-.12,YEL,.35,-.3);
   cush(k,.36,.34,.13,.7,.68,-.12,MOS,-.4,-.28);
   k.fine(()=>{cush(k,.5,.03,.8,.25,.565,.1,LIN,.05);cush(k,.5,.32,.03,.25,.42,.49,LIN,.05)})
 }},
 table:{n:'Table and chairs',w:2.1,d:1.2,h:.95,act:'Sit',seat:[-.78,.56,0,PI/2],mk(k){k.cy(.52,.5,.05,0,.75,0,OAK,0,44);
 k.add(new T.CylinderGeometry(.525,.525,.03,44,1,true),WAL,0,k.m(0,.74,0),16);
 k.la([[.3,0],[.26,.04],[.06,.1],[.05,.5],[.09,.7],[.2,.73]],0,0,0,WHT,0,30,15);
 for(const s of[-1,1])k.at(s*.8,0,0,-s*PI/2,()=>{
   k.la([[0,.44],[.2,.43],[.235,.46],[.21,.5],[0,.49]],0,0,0,s>0?TEA:COR,0,28,17);
   for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*.13,.44,C(a)*.13],[S(a)*.22,0,C(a)*.22],.016,OAK,8)}
   k.add(new T.TorusGeometry(.22,.022,8,26,PI*1.05),OAK,0,k.m(0,.78,-.02,PI/2,0,PI*1.0-.08),16);
   k.fine(()=>{for(let i=-2;i<3;i++)k.st([i*.08,.46,-.2+Math.abs(i)*.03],[i*.09,.78,-.24+Math.abs(i)*.03],.011,OAK,6)})
 });
   k.fine(()=>{
     k.la([[0,.775],[.14,.78],[.19,.83],[.175,.835],[.13,.795],[0,.79]],0,0,0,LIN,0,30,15);
     for(let i=0;i<5;i++)k.sp(.05,S(i*1.3)*.07,.835+(i==4?.05:0),C(i*1.3)*.07*(i==4?0:1),[COR,YEL,LIM,'#d9402f',YEL][i],0,1,.92,1,16);
     mug(k,.3,.775,.16,TEA);
     mug(k,-.31,.775,-.1);
     cush(k,.24,.008,.16,.28,.778,-.18,NAV,.3)
   })}},
 kitchen:{n:'Kitchen',w:2.8,d:.8,h:2.3,mk(k){k.rb(2.8,.8,.7,.06,0,.46,0,MOS,0,0,15);
 k.bx(2.7,.08,.6,0,.04,.02,DRK);
 k.rb(2.86,.06,.78,.05,0,.9,.02,PALE,0,0,16);
 for(let i=0;i<4;i++){
   const x=-1.05+i*.7;
   if(i==2){
     k.rb(.64,.62,.05,.05,x,.5,.36,DRK);
     pill(k,.46,.28,.05,.01,x,.48,.386,'#ff9a4a',0,0,.35);
     k.pipe([[x-.22,.72,.41],[x+.22,.72,.41]],.014,GRY);
     for(let j=0;j<4;j++)k.cy(.026,.026,.03,x-.2+j*.13,.79,.39,j?GRY:COR,0,16,PI/2)
   }else{
     k.rb(.65,.66,.04,.04,x,.47,.365,'#6d907c',0,0,15);
     k.pipe([[x-.14,.7,.4],[x+.14,.7,.4]],.012,YEL)
   }
 }
   for(const[a,b]of[[.2,-.1],[.52,-.1],[.2,.18],[.52,.18]]){k.cy(.11,.11,.008,a,.936,b,DRK,0,26);k.to(.075,.008,a,.942,b,'#ff7a3c',.6,PI/2,0,TAU,24)}
   k.cy(.13,.11,.15,.52,1.02,-.1,STL,0,28);
   k.cy(.135,.135,.015,.52,1.1,-.1,STL,0,28);
   k.sp(.02,.52,1.12,-.1,DRK,0,1,1,1,10);
   k.st([.65,1.05,-.1],[.86,1.06,-.1],.014,DRK,8);
   k.rb(.56,.02,.42,.06,-.72,.932,.05,STL);k.rb(.48,.015,.34,.05,-.72,.944,.05,'#56676d',0,0,2);k.pipe([[-.72,.93,-.2],[-.72,1.2,-.2],[-.72,1.27,-.12],[-.72,1.24,.0]],.018,GRY);
   k.fine(()=>{
     k.rb(.3,.36,.3,.05,1.12,1.12,-.08,COR);
     k.rb(.22,.1,.02,.02,1.12,1.21,.08,DRK);
     k.cy(.05,.045,.1,1.12,1,.1,'#dff',0,18);
     k.bx(.06,.02,.01,1.05,1.28,.08,TEA,1);
     k.rb(.36,.02,.24,.03,-.18,.945,.12,WAL,0,0,16);
     k.sp(.05,-.24,.985,.1,'#d9402f',0,1,.9,1,16);
     k.sp(.045,-.13,.98,.14,LIM,0,1,.9,1,16);
     k.cy(.06,.05,.13,-1.18,1,-.18,WHT,0,20);
     for(let i=0;i<4;i++)k.st([-1.18+S(i*2)*.02,1.02,-.18],[-1.18+S(i*2)*.06,1.22,-.18+C(i*2)*.05],.007,OAK,6);
     k.bx(2.7,.5,.02,0,1.22,-.34,'#dfe8e2',0,0,0,0,15);
     for(let i=0;i<22;i++)k.bx(.004,.5,.004,-1.3+i*.124,1.22,-.328,GRY);
     for(let j=0;j<4;j++)k.bx(2.7,.004,.004,0,1.03+j*.124,-.328,GRY)
   });
   k.rb(2.8,.6,.36,.05,0,1.96,-.18,WHT,0,0,15);
   for(let i=0;i<4;i++){k.rb(.66,.54,.03,.04,-1.05+i*.7,1.96,.015,i==1?PALE:CRM,0,0,i==1?16:15);k.sp(.018,-1.05+i*.7+(i%2?-.25:.25),1.78,.04,YEL,0,1,1,1,10)}
   k.bx(2.6,.02,.05,0,1.65,-.05,WARM,.95)}},
 desk:{n:'Desk',w:1.7,d:1.25,h:1.4,act:'Sit',seat:[0,.6,.55,PI],mk(k){k.rb(1.7,.05,.72,.08,0,.76,-.24,OAK,0,0,16);
 for(const s of[-1,1])k.pipe([[s*.72,0,.02],[s*.74,.72,-.05],[s*.74,.72,-.45],[s*.72,0,-.52]],.022,WHT);
 k.rb(.42,.42,.55,.04,.56,.5,-.25,WHT,0,0,15);
 for(let i=0;i<3;i++){k.bx(.38,.115,.01,.56,.37+i*.13,.035,CRM,0,0,0,0,15);k.pipe([[.49,.37+i*.13,.05],[.63,.37+i*.13,.05]],.008,COR)}
   k.cy(.11,.12,.02,-.12,.795,-.42,DRK,0,26);
   k.st([-.12,.79,-.44],[-.12,1.02,-.46],.022,STL,12);
   const g=new T.CylinderGeometry(1.5,1.5,.44,24,1,true,PI-.29,.58);
   const u=g.attributes.uv;
   k.rb(.86,.46,.04,.03,-.12,1.16,-.45,DRK);
   k.bx(.8,.4,.01,-.12,1.16,-.424,'#0a4450',.6);
   k.fine(()=>{
     for(let i=0;i<7;i++)k.bx(.1+hash(i,3)*.24,.014,.004,-.36,1.31-i*.035,-.417,i%3?TEA:YEL,1);
     k.to(.09,.008,.1,1.2,-.416,COR,1,0,0,TAU,26);
     for(let i=0;i<9;i++)k.bx(.016,.02+hash(i,8)*.08,.004,.0+i*.026,1.02+hash(i,8)*.04,-.416,TEA,1);
     k.rb(.42,.018,.14,.02,-.12,.795,-.14,DRK);
     for(let r=0;r<4;r++)for(let i=0;i<12;i++)k.bx(.026,.008,.022,-.3+i*.032,.807,-.185+r*.03,r==1&&i==4?COR:GRY);
     k.sp(.032,.2,.797,-.13,WHT,0,.8,.6,1.2,14);
     mug(k,-.66,.785,-.2);
     k.st([.62,.785,-.46],[.62,1.12,-.5],.012,COR,10);
     k.st([.62,1.12,-.5],[.42,1.28,-.36],.012,COR,10);
     k.la([[.02,.05],[.05,.03],[.09,-.04]],.4,1.26,-.35,COR,0,22);
     k.sp(.03,.4,1.24,-.35,WARM,1,1,1,1,12)
   });
   k.at(0,0,.5,PI,()=>{
     for(let i=0;i<5;i++){const a=i/5*TAU;k.st([0,.12,0],[S(a)*.27,.07,C(a)*.27],.018,DRK,8);k.sp(.032,S(a)*.27,.035,C(a)*.27,DRK,0,1,1,1,12)}
     k.cy(.025,.03,.32,0,.28,0,GRY,0,14);
     cush(k,.46,.1,.44,0,.48,0,NAV);
     cush(k,.42,.5,.09,0,.84,-.23,NAV,0,-.1);
     k.st([0,.46,-.18],[0,.72,-.27],.02,DRK,8)
   })}},
 shelf:{n:'Bookshelf',w:1.5,d:.36,h:2.1,mk(k){
   for(const s of[-1,1])k.rb(.05,2.1,.34,.015,s*.725,1.05,0,WAL,0,0,16);
   for(const y of[.06,.56,1.04,1.52,2.07])k.rb(1.45,.04,.34,.015,0,y,0,WAL,0,0,16);
   k.bx(1.42,2,.02,0,1.05,-.16,OAK,0,0,0,0,16);
   k.fine(()=>{
     bookRow(k,-.68,.58,.02,.8,3);
     bookRow(k,-.1,1.06,.02,.78,7);
     bookRow(k,-.68,1.54,.02,.6,11);
     bookRow(k,.12,.08,.02,.56,5);
     k.sp(.12,.42,.7,.02,'#f0c9b4',0,1,.8,1,20);
     k.sp(.115,-.42,1.19,.02,TEA,.15,1,1,1,24);
     k.to(.13,.01,-.42,1.19,.02,YEL,0,.3,.4,TAU,28);
     k.cy(.07,.05,.13,.4,1.61,.02,COR,0,20);
     sprig(k,.4,1.66,.02,.3,4);
     k.rb(.4,.32,.26,.03,-.42,.25,.01,LIN,0,0,17);
     k.rb(.24,.3,.02,.01,.16,1.7,-.05,YEL);
     k.rb(.2,.26,.02,.01,.16,1.7,-.035,'#3a9db5')
   });
   k.bx(1.4,.015,.03,0,1.49,.13,WARM,.95)
 }},
 locker:{n:'Lockers',w:1.5,d:.5,h:2,mk(k){
   k.rb(1.5,2,.46,.05,0,1,0,STL,0,0,15);
   for(let i=0;i<3;i++){
     const x=-.49+i*.49,c=[COR,CRM,TEA][i];
     k.rb(.45,1.84,.03,.04,x,1.02,.235,c,0,0,15);
     k.rb(.05,.22,.04,.015,x+.15,1.05,.26,DRK);
     k.fine(()=>{for(let j=0;j<4;j++)k.bx(.2,.014,.006,x,1.72-j*.04,.253,DRK);k.rb(.16,.08,.01,.02,x-.05,1.45,.252,WHT);k.bx(.03,.03,.01,x+.15,1.22,.255,LIM,1)})
   }
   k.fine(()=>{k.rb(.4,.24,.32,.05,-.4,2.12,0,YEL);k.sp(.17,.35,2.14,0,WHT,0,1,.95,1,24);k.sp(.12,.35,2.14,.09,'#123b45',0,1,.8,.8,20)})
 }},
 tank:{n:'Fish tank',w:1.7,d:.62,h:1.5,mk(k){
   k.rb(1.7,.62,.6,.05,0,.33,0,WAL,0,0,16);
   for(const s of[-.42,.42]){k.rb(.76,.5,.02,.03,s,.34,.3,OAK,0,0,16);k.sp(.018,s*.2,.34,.32,YEL,0,1,1,1,10)}
   k.rb(1.64,.05,.56,.04,0,.67,0,DRK);
   k.gl(new T.BoxGeometry(1.6,.74,.52),k.m(0,1.07,0));
   k.bx(1.56,.68,.012,0,1.06,-.24,'#13809c',.12);
   k.rb(1.64,.08,.56,.04,0,1.47,0,DRK);
   k.bx(1.5,.02,.4,0,1.42,0,'#bff4ff',.95);
   const g=new T.PlaneGeometry(1.55,.48,24,8).rotateX(-PI/2),p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setY(i,.05*S(p.getX(i)*5)+.03);
   g.computeVertexNormals();
   k.add(g,'#e2cc98',0,k.m(0,.72,0),14);
   MODELS.coral(k,-.5,.75,-.05,PNK,.42,1,0,10);
   MODELS.coral(k,.55,.75,.06,YEL,.34,3,0,10);
   k.sp(.14,.1,.8,-.08,'#8d9a9d',0,1.2,.8,1,20);
   k.fine(()=>{for(let i=0;i<9;i++)MODELS.blade(k,.22+hash(i,1)*.2,.74,-.14+hash(i,2)*.2,.03,.3+hash(i,3)*.2,i,'#5fa648')})
 },
   dyn:[0,1,2,3,4].map(i=>({mk(k){
     MODELS.fishShape(k,['#ff8a1f','#2f7bff','#ffd21f','#ff8a1f','#e86fd0'][i],.085,{stripe:i%3?undefined:'#ffffff',tall:1.2,hi:1})
   },an(o,t){
     const a=t*(.35+i*.07)*(i%2?1:-1)+i*1.7;
     o.position.set(S(a)*(.5+i*.03),1.02+S(t*.5+i*2)*.13+(i-2)*.05,C(a)*.14);
     o.rotation.y=Math.atan2(C(a)*.55*(i%2?1:-1),-S(a)*.14*(i%2?1:-1))
   }}))},
 lampf:{n:'Floor lamp',w:.5,d:.5,h:1.75,mk(k){
   k.cy(.17,.19,.04,0,.02,0,DRK,0,34);
   k.cy(.016,.016,1.4,0,.72,0,YEL,0,14);
   k.add(new T.CylinderGeometry(.17,.25,.32,36,1,true),'#ffe2b0',.9,k.m(0,1.52,0),5);
   k.to(.25,.008,0,1.36,0,YEL,0,PI/2,0,TAU,36);
   k.to(.17,.008,0,1.68,0,YEL,0,PI/2,0,TAU,36);
   k.sp(.07,0,1.5,0,'#fff1cf',1,1,1,1,16);
   k.lamp(0,1.5,0,WARM,3.4)
 }},
 rug:{n:'Rug',w:2.6,d:1.8,h:.03,flat:1,mk(k){
   k.add(ext(rr(new T.Shape,0,0,2.5,1.7,.12),.018,8).rotateX(-PI/2),NAV,0,k.m(0,.002,0),17);
   k.add(ext(rr(new T.Shape,0,0,2.2,1.4,.1),.004,8).rotateX(-PI/2),LIN,0,k.m(0,.02,0),17);
   k.add(ext(rr(new T.Shape,0,0,2.05,1.25,.1),.004,8).rotateX(-PI/2),RST,0,k.m(0,.023,0),17);
   k.fine(()=>{
     for(let i=0;i<5;i++)for(const[s,c]of[[.17,YEL],[.11,NAV],[.05,LIN]])k.add(new T.CylinderGeometry(s*1.35,s*1.35,.003,4),c,0,k.m(-.8+i*.4,.029+(.17-s)*.03,0,0,PI/4),17);
     for(const s of[-1,1])for(let i=0;i<40;i++)k.st([s*1.25,.012,-.82+i*.042],[s*1.33,.004,-.82+i*.042+hash(i,2)*.012],.006,LIN,4)
   })
 }},
 plantp:{n:'Potted plant',w:.6,d:.6,h:1.5,mk(k){
   k.la([[0,.02],[.15,.02],[.17,.05],[.23,.4],[.24,.44],[.2,.44],[.19,.38],[0,.38]],0,0,0,COR,0,36,15);
   k.to(.215,.012,0,.24,0,WHT,0,PI/2,0,TAU,36);
   k.cy(.19,.19,.02,0,.38,0,'#4a3022',0,26);
   for(let i=0;i<3;i++)k.st([0,.38,0],[S(i*2.1)*.07,.8+i*.1,C(i*2.1)*.07],.014,'#5b7a3a',8)
 },pl(k){
   for(let i=0;i<17;i++){const a=i*2.4,h=.5+i*.035;leaf(k,S(a)*.04,h,C(a)*.04,.46+hash(i,2)*.22,.13+hash(i,5)*.04,a,1.05-i*.035,.75,i%4?'#3f8a4a':'#6fae55',8)}
 }},
 art:{n:'Wall art',w:1.3,d:.08,h:.9,wall:1,mk(k){
   ring(k,0,0,0,1.14,.78,.02,.05,.05,WAL,16);
   k.bx(1.16,.8,.01,0,0,.012,'#f3efe4',0,0,0,0,15);
   k.bx(1,.64,.006,0,0,.02,'#2f9fbe');
   const y=-.32;
   for(const[h,c,q]of[[.34,'#1f7f9e',1],[.24,'#155d78',2],[.15,'#e3c98f',3]]){
     const s=new T.Shape;
     s.moveTo(-.5,0);
     for(let i=0;i<=20;i++)s.lineTo(-.5+i*.05,h*(.6+.4*S(i*.5+q*2)));
     s.lineTo(.5,0);
     s.closePath();
     k.add(ext(s,.004,2),c,0,k.m(0,y,.022+q*.004),0)
   }
   k.cy(.085,.085,.004,.24,.17,.026,'#ffe39a',0,30,PI/2);
   k.fine(()=>{for(let i=0;i<5;i++)k.at(-.3+i*.1,.03+S(i*2)*.05,.036,PI/2,()=>MODELS.fishShape(k,COR,.05));k.rb(.1,.2,.02,.04,-.2,-.12,.04,WHT)})
 }},
};
/* ---------- crops: stage 0 to 3 ---------- */
const CROPS={
 tomato:{n:'Tomatoes',c:'#d9402f',time:170,food:3,mk(k,s,r){
   const h=[.08,.24,.46,.6][s];
   k.st([0,0,0],[.01,h,0],.008+.003*s,'#4f7a35',7);
   if(s>1)k.st([.03,0,.02],[.03,.66,.02],.007,PAL2,5);
   for(let i=0;i<[3,6,11,15][s];i++)leaf(k,0,h*(.25+i/[3,6,11,15][s]*.75),0,.1+.045*s,.035+.012*s,i*2.4+r,.4,.6,i%3?'#4a8f3a':'#6aa948',4);
   if(s==3)for(let i=0;i<7;i++){
     const a=i*2.1+r;
     k.sp(.042,S(a)*.1,h*(.4+i*.075),C(a)*.1,i%4==3?'#f08a35':'#d9402f',0,1,.9,1,14);
     k.fine(()=>{for(let j=0;j<4;j++)k.st([S(a)*.1,h*(.4+i*.075)+.038,C(a)*.1],[S(a)*.1+S(j*1.6)*.026,h*(.4+i*.075)+.043,C(a)*.1+C(j*1.6)*.026],.004,'#4f7a35',4)})
   }
 }},
 lettuce:{n:'Lettuce',c:'#8cc63f',time:100,food:2,mk(k,s,r){
   const n=[4,8,14,20][s],z=[.05,.1,.15,.2][s];
   for(let i=0;i<n;i++){const t=i/n;leaf(k,0,.01,0,z*(1.1-t*.5),z*.45,i*2.4+r,.3+t*1.05,.25-t*.4,t>.55?'#c5e07a':i%2?'#8fc24c':'#77b03f',5)}
 }},
 carrot:{n:'Carrots',c:'#f0862e',time:130,food:2,mk(k,s,r){
   const h=[.07,.16,.26,.32][s];
   for(let i=0;i<[4,8,13,17][s];i++){
     const a=i*2.4+r,l=h*(.75+hash(i,r)*.4);
     for(let j=0;j<4;j++)leaf(k,S(a)*l*.16*j,l*.24*j+.02,C(a)*l*.16*j,l*.3,l*.06,a+(j%2?1:-1)*.8,.7,.3,i%3?'#4d9640':'#74b552',2)
   }
   if(s>1)k.cy(.035,.028,.05,0,.015,0,'#f0862e',0,18);
   if(s==3)k.to(.02,.012,0,.045,0,'#d96f20',0,PI/2,0,TAU,14)
 }},
 berry:{n:'Strawberries',c:'#e8384f',time:200,food:3,mk(k,s,r){
   const n=[3,7,12,16][s],z=[.06,.11,.15,.17][s];
   for(let i=0;i<n;i++){
     const a=i*2.4+r,q=z*(.5+hash(i,r)*.5);
     k.st([0,0,0],[S(a)*q*.7,q*.9,C(a)*q*.7],.004,'#6b8f45',4);
     for(let j=-1;j<2;j++)leaf(k,S(a)*q*.7,q*.9,C(a)*q*.7,z*.5,z*.2,a+j*1.1,.15,.35,i%3?'#3f8c42':'#5fa650',3)
   }
   if(s==2)for(let i=0;i<4;i++){
     const a=i*1.7+r;
     for(let j=0;j<5;j++)k.sp(.014,S(a)*.13+S(j*1.257)*.018,.12,C(a)*.13+C(j*1.257)*.018,'#ffffff',.05,1,.4,1,8);
     k.sp(.01,S(a)*.13,.125,C(a)*.13,YEL,0,1,1,1,8)
   }
   if(s==3)for(let i=0;i<8;i++){
     const a=i*.8+r,q=.12+hash(i,4)*.06;
     k.add(new T.LatheGeometry([[0,-.045],[.018,-.03],[.03,.0],[.026,.018],[0,.024]].map(p=>new T.Vector2(...p)),14),'#e8384f',.02,k.m(S(a)*q,.05+hash(i,2)*.03,C(a)*q,.3),0);
     k.fine(()=>{for(let j=0;j<4;j++)leaf(k,S(a)*q,.075+hash(i,2)*.03,C(a)*q,.026,.009,j*1.57,.2,.2,'#5fa650',2)})
   }
 }},
 pumpkin:{n:'Pumpkins',c:'#f08a24',time:260,food:5,mk(k,s,r){
   const n=[3,6,9,11][s],z=[.08,.15,.21,.24][s];
   for(let i=0;i<n;i++){
     const a=i*2.4+r,q=z*(.6+hash(i,2)*.7);
     k.pipe([[0,.01,0],[S(a)*q*.6,q*.5,C(a)*q*.6],[S(a)*q,q*.55,C(a)*q]],.006,'#6b8f45');
     leaf(k,S(a)*q,q*.55,C(a)*q,z*.75,z*.42,a,.1,.35,i%3?'#3f8040':'#639a4a',5)
   }
   if(s>=2){
     const R=s==3?.15:.06,g=new T.SphereGeometry(1,40,20),p=g.attributes.position;
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),q=p.getZ(i),a=Math.atan2(x,q),f=1-.1*Math.pow(Math.abs(C(a*5)),6)-.0;
       const e=Math.pow(Math.max(0,1-(x*x+q*q)*2.2),2)*.3;
       p.setXYZ(i,x*f*R,y*R*(.78-e),q*f*R)
     }
     g.computeVertexNormals();
     k.add(g,s==3?'#f08a24':'#9cae3c',.01,k.m(.09,R*.72,.06),0);
     k.pipe([[.09,R*1.25,.06],[.1,R*1.55,.06],[.125,R*1.68,.07]],.014,'#6b7a3a')
   }
 }},
 sun:{n:'Sunflowers',c:'#ffc21f',time:220,food:3,mk(k,s,r){
   const h=[.1,.34,.7,.98][s];
   k.pipe([[0,0,0],[.015,h*.5,0],[0,h,.02]],.008+s*.003,'#5b8a3c');
   for(let i=0;i<[2,5,8,10][s];i++)leaf(k,0,h*(.12+i/[2,5,8,10][s]*.72),0,.1+s*.045,.045+s*.014,i*2.4+r,.35,.55,'#4c8c3c',5);
   if(s>1){
     const R=s==3?.1:.05,M=(x,y,z,...a)=>k.m(0,h,.03,.35).multiply(k.m(x,y,z,...a));
     k.add(new T.SphereGeometry(R*.72,24,12),'#5a3520',0,M(0,0,.01,0,0,0,1,1,.35),0);
     if(s==3){
       const o=k.o;
       k.o=o.clone().multiply(k.m(0,h,.035,PI/2+.35));
       for(let i=0;i<26;i++)leaf(k,S(i/26*TAU)*R*.55,(i%2)*.008,C(i/26*TAU)*R*.55,R*1.15,R*.2,i/26*TAU,.15,.1,i%3?'#ffc21f':'#ffa91a',3);
       k.o=o
     }else k.sp(R*.8,0,h,.02,'#7da23f',0,1,1,.8,14)
   }
 }},
};
const PAL2='#c8a878';
CROPS.pumpkin.wide=CROPS.sun.wide=1; // big plants: every second place in a long bed stays free
/* corn on tall stalks, and peppers in three colours */
CROPS.corn={n:'Corn',c:'#f4c430',time:240,food:4,mk(k,s,r){
  const h=[.12,.42,.85,1.08][s],n=[3,6,9,11][s];
  k.st([0,0,0],[.012,h*.5,0],.007+.004*s,'#6f9a45',7);
  k.st([.012,h*.5,0],[0,h,.01],.005+.003*s,'#7fa84e',6);
  for(let i=0;i<n;i++)leaf(k,0,h*(.08+i/n*.8),0,.12+.09*s,.018+.007*s,i*2.7+r,.95,.55+.1*s,i%3?'#5b9a45':'#7db956',5);
  if(s>1)for(let i=0;i<7;i++)leaf(k,0,h,0,.14,.01,i*.9+r,1.15,.25,'#d9c07a',2);
  if(s>1)for(const j of[0,1]){
    const a=r+j*2.9,y=h*(.42+j*.16),q=k.o,L=s>2?1:.7;
    k.o=q.clone().multiply(k.m(S(a)*.035,y,C(a)*.035,.35,a,0,L,L,L));
    if(s>2)k.sp(.03,0,.1,0,'#f4c430',0,1,2.9,1,9);
    for(let i=0;i<5;i++)leaf(k,0,0,0,s>2?.17:.22,.035,i*1.26,1.35,s>2?-.05:.02,i%2?'#9cc45f':'#7fb04c',3);
    k.o=q
  }
}};
CROPS.pepper={n:'Peppers',c:'#e23d2e',time:180,food:3,mk(k,s,r){
  const h=[.07,.2,.36,.44][s],n=[3,8,15,20][s];
  k.st([0,0,0],[.004,h*.9,0],.005+.003*s,'#5b8a3c',6);
  for(let i=0;i<n;i++)leaf(k,0,h*(.3+i/n*.7),0,.07+.035*s,.028+.01*s,i*2.4+r,.55,.4,i%3?'#3f8a3f':'#5fa850',3);
  if(s>1)for(let i=0;i<(s>2?6:4);i++){
    const a=i*2.4+r,q=.1+.03*(i%2),y=h*(.45+.09*(i%4)),c=s<3?'#6fa83f':['#e23d2e','#f6b21b','#ef7a1a'][(i+Math.round(r))%3];
    k.sp(.038,S(a)*q,y,C(a)*q,c,0,1,1.35,1,10);
    k.sp(.027,S(a)*q,y-.045,C(a)*q,c,0,1,1,1,8);
    k.st([S(a)*q,y+.045,C(a)*q],[S(a)*q*.7,y+.08,C(a)*q*.7],.005,'#4f7a35',5)
  }
}};
/* ghosted pieces shown while you aim */
const PIECES={found:{n:'Foundation',w:1,d:1},hall:{n:'Corridor',w:1,d:1},turn:{n:'Curved corridor',w:1,d:1},ramp:{n:'Sloping corridor',w:1,d:2},roomS:{n:'Small room',w:1,d:1},roomM:{n:'Long room',w:2,d:1},roomL:{n:'Large room',w:2,d:2}};
const WALLS={hatch:{n:'Hatch'},pano:{n:'Tall window'},win:{n:'Window'},solid:{n:'Solid wall'}};
return{CELL,LVL,PIECES,WALLS,ITEMS,CROPS,buildModule,hallShape,foundation,wall,leaf,both,bits:{ring,pill,cush,mug,bookRow,sprig,plate,legs,rr,holeOf,clean,cap,hatch,doorFrame},STEPON,STEPOFF}})();
