/* The way in to the Hanging Gardens: the street of lions, the blue gate of Ishtar, the bridge, the winged bulls, and the coral tree on top.
   Load after babylon.js. One global: ISHTAR. Everything is in the gardens' own space (js/babylon.js), and it adds its maker to BABYLON.more.
   The animals are the real ones from Babylon and Khorsabad: lions, bulls, the dragon with the snake's head, and bulls with wings and a
   human face, who have five legs, so that they stand still from in front and walk when you pass them.
   Each is one shape made from distance formulas, like the giants of Atlantis: below 0 is inside. Their nose points along +x, their feet
   are at y 0, and one unit is about a metre for the lion. */
const ISHTAR=(()=>{
const K=ATLANTIS.kit,B=BABYLON,M=MASONRY,{T,PI,TAU,S,C,mix,ss,hash,GOLD,EMBER,skinOf,bustParts,smin,smax,ell,lim,frame,note,post,block,bar,hewn,sweep,put,tone,blk,lamp,brazier}=K;
const{BRICK,PALE,DARK,BLUE,DEEP,SKYB,WHITE,YEL,GL,merlon,parapet,daisies,flat,heap,arch}=B.kit;
// the gate, the street, the walls and the bridge are made as if the canal crossed at z 80 and the sea floor was 0; low() puts them where they belong
const DZ=B.PLAN.canal[0]-80;
let dy=0,dz=0;
const plant=(kd,x,y,z,...r)=>B.kit.plant(kd,x,y+dy,z+dz,...r),bed0=(a,b)=>B.kit.bed0(a,b+dz)-dy;
const low=(k,f)=>{dy=GL;dz=DZ;K.within(k,frame(0,DZ,GL),f);dy=dz=0};
const GATE=B.PLAN.gate-DZ,END=B.PLAN.street-DZ,OPEN=4.6; // half the width of the way through

/* ---------- the animals ---------- */
// each gives a list of [distance, colour number]; the nearest one paints the spot
const leg=(x,y,z,s,P,r)=>{let d=9;for(let i=1;i<P.length;i++)d=smin(d,lim(x,y,z,[P[i-1][0],P[i-1][1],s],[P[i][0],P[i][1],s],r[i-1],r[i]),.05);return d};
function lion(x,y,z){
  let d=lim(x,y,z,[-.95,1.18,0],[.75,1.24,0],.36,.43);
  d=smin(d,ell(x,y,z,-1,1.1,0,.42,.44,.36),.15);
  d=smin(d,leg(x,y,z,.16,[[.85,1.1],[1.02,.6],[1.2,.1]],[.23,.14,.11]),.1);
  d=smin(d,leg(x,y,z,-.16,[[.7,1.1],[.5,.6],[.42,.1]],[.23,.14,.11]),.1);
  d=smin(d,leg(x,y,z,.17,[[-1.05,1.05],[-.88,.62],[-1.05,.36],[-.95,.1]],[.3,.19,.11,.1]),.1);
  d=smin(d,leg(x,y,z,-.17,[[-1.1,1.05],[-1.32,.64],[-1.62,.4],[-1.62,.1]],[.3,.19,.11,.1]),.1);
  for(const[a,s]of[[1.28,.16],[.5,-.16],[-.87,.17],[-1.54,-.17]])d=smin(d,ell(x,y,z,a,.08,s,.2,.09,.13),.05);
  d=smin(d,lim(x,y,z,[-1.35,1.25,0],[-1.95,.95,0],.07,.055),.06);
  d=smin(d,lim(x,y,z,[-1.95,.95,0],[-2.2,.45,0],.055,.05),.06);
  let h=ell(x,y,z,1.42,1.62,0,.32,.29,.25);
  h=smin(h,lim(x,y,z,[1.5,1.66,0],[1.8,1.62,0],.17,.14),.08);
  h=smin(h,lim(x,y,z,[1.42,1.45,0],[1.72,1.36,0],.12,.08),.05);  // the lower jaw: he is roaring
  h=smin(h,ell(x,y,z,1.5,1.83,.13,.1,.06,.06),.05);
  h=smax(h,-ell(x,y,z,1.52,1.72,.27,.05,.045,.09),.03);
  let m=smin(ell(x,y,z,1.02,1.5,0,.5,.55,.42),ell(x,y,z,.72,1.12,0,.45,.5,.4),.2)+.035*S(x*17+y*6)*S(y*15-x*4);
  m=smin(m,ell(x,y,z,1.22,1.92,.1,.12,.12,.1),.06);
  const tuft=ell(x,y,z,-2.22,.36,0,.13,.2,.11)+.02*S(y*40);
  return[[d,0],[h,0],[m,1],[tuft,1]]
}
function bull(x,y,z){
  let d=lim(x,y,z,[-1,1.5,0],[.8,1.56,0],.45,.5);
  d=smin(d,ell(x,y,z,.7,1.7,0,.5,.5,.42),.2);
  d=smin(d,leg(x,y,z,.18,[[.8,1.3],[.95,.75],[1,.14]],[.25,.13,.1]),.1);
  d=smin(d,leg(x,y,z,-.18,[[.65,1.3],[.42,.75],[.3,.14]],[.25,.13,.1]),.1);
  d=smin(d,leg(x,y,z,.19,[[-1.1,1.35],[-.95,.8],[-1.12,.5],[-1.05,.14]],[.33,.18,.12,.1]),.1);
  d=smin(d,leg(x,y,z,-.19,[[-1.15,1.35],[-1.4,.82],[-1.7,.52],[-1.7,.14]],[.33,.18,.12,.1]),.1);
  d=smin(d,lim(x,y,z,[-1.42,1.7,0],[-1.62,1.1,0],.07,.05),.08);d=smin(d,lim(x,y,z,[-1.62,1.1,0],[-1.6,.62,0],.05,.04),.05);
  d=smin(d,lim(x,y,z,[1,1.85,0],[1.45,2.12,0],.33,.24),.12);
  d=smin(d,lim(x,y,z,[1.45,2.16,0],[1.86,1.86,0],.23,.13),.08);
  d=smin(d,ell(x,y,z,1.3,2.16,.2,.16,.06,.09),.04);
  let horn=lim(x,y,z,[1.5,2.36,.03],[1.72,2.66,.03],.07,.05);horn=smin(horn,lim(x,y,z,[1.72,2.66,.03],[1.66,2.95,.03],.05,.02),.04);
  // curls along the back, the chest and the beard, hooves, and the end of the tail
  let c=lim(x,y,z,[-.9,1.95,0],[1.05,2.16,0],.1,.13)+.03*S(x*26);
  c=smin(c,lim(x,y,z,[1.3,1.78,0],[.95,1.35,0],.17,.14)+.03*S(y*26+x*8),.05);
  c=Math.min(c,ell(x,y,z,-1.6,.52,0,.1,.2,.1)+.02*S(y*40));
  for(const[a,s]of[[1.02,.18],[.32,-.18],[-1.03,.19],[-1.68,-.19]])c=Math.min(c,lim(x,y,z,[a,.16,s],[a+.05,.05,s],.12,.14));
  return[[d,0],[horn,2],[c,1]]
}
function dragon(x,y,z){ // the mushhushshu of Marduk: snake, lion, eagle and scorpion
  let d=lim(x,y,z,[-1,1.35,0],[.75,1.42,0],.3,.34)-.012*S(x*30+y*22)*S(y*30-x*22);
  d=smin(d,leg(x,y,z,.15,[[.75,1.25],[.95,.68],[1.08,.12]],[.2,.12,.1]),.1);
  d=smin(d,leg(x,y,z,-.15,[[.62,1.25],[.42,.68],[.32,.12]],[.2,.12,.1]),.1);
  d=smin(d,ell(x,y,z,1.17,.08,.15,.2,.09,.12),.05);d=smin(d,ell(x,y,z,.41,.08,-.15,.2,.09,.12),.05);
  d=smin(d,leg(x,y,z,.16,[[-1.05,1.25],[-.88,.75],[-1.1,.45],[-1,.12]],[.26,.16,.08,.07]),.1);
  d=smin(d,leg(x,y,z,-.16,[[-1.1,1.25],[-1.35,.78],[-1.62,.48],[-1.58,.12]],[.26,.16,.08,.07]),.1);
  // his neck stands straight up
  d=smin(d,lim(x,y,z,[.85,1.5,0],[1.22,2.2,0],.27,.15),.14);
  d=smin(d,lim(x,y,z,[1.22,2.2,0],[1.3,2.75,0],.15,.13),.08);
  d=smin(d,ell(x,y,z,1.45,2.84,0,.26,.15,.15),.07);d=smin(d,lim(x,y,z,[1.5,2.82,0],[1.86,2.72,0],.11,.07),.06);
  d=smin(d,lim(x,y,z,[-1.25,1.45,0],[-1.75,1.7,0],.11,.07),.08);d=smin(d,lim(x,y,z,[-1.75,1.7,0],[-2,2.3,0],.07,.05),.06);
  let g=lim(x,y,z,[1.38,2.95,.04],[1.36,3.32,.04],.045,.03);
  g=Math.min(g,lim(x,y,z,[1.24,2.9,.02],[1.02,2.96,.02],.05,.02),lim(x,y,z,[-2,2.3,0],[-1.86,2.52,0],.08,.02));
  g=Math.min(g,lim(x,y,z,[1.86,2.7,0],[2.14,2.74,.02],.02,.015),lim(x,y,z,[1.86,2.7,0],[2.14,2.62,.02],.02,.015));
  for(const[a,s]of[[-.92,.16],[-1.5,-.16]])for(const e of[-.09,0,.09])g=Math.min(g,lim(x,y,z,[a,.1,s],[a+.2,.04,s+e],.05,.03));
  // a row of curls down his neck
  for(let i=0;i<6;i++)g=Math.min(g,ell(x,y,z,1.02+i*.02-.02*(5-i),1.78+i*.17,0,.09,.09,.07));
  return[[d,0],[g,1]]
}
const near=(f,x,y,z)=>{let m=9;for(const q of f(x,y,z))if(q[0]<m)m=q[0];return m};
// the winged bull. He looks along +z, 5.6 high to the top of his crown
const WB={s:1.75};
function winged(x,y,z){
  const a=Math.abs(x);
  let d=lim(x,y,z,[0,2.05,-1.7],[0,2.15,1.1],.66,.74);
  d=smin(d,ell(x,y,z,0,2.35,1.25,.72,.95,.6),.25);
  // two in front side by side, and on each side three more: he is always walking and always standing
  const L=(X,Z,z1)=>smin(lim(a,y,z,[X,1.75,Z],[X,.75,(Z+z1)/2+.05],.32,.19),lim(a,y,z,[X,.75,(Z+z1)/2+.05],[X,.16,z1],.17,.17),.06);
  let l=Math.min(L(.42,1.4,1.52),L(.5,.72,.35),L(.44,-1.75,-2.05),L(.5,-1.35,-1));
  for(const[X,Z]of[[.42,1.62],[.5,.44],[.44,-1.98],[.5,-.92]])l=smin(l,ell(a,y,z,X,.12,Z,.22,.15,.27),.05);
  d=smin(d,l,.12);
  d=smin(d,lim(a,y,z,[.1,2.3,-2.3],[.22,.9,-2.55],.09,.12),.1);
  // the wing: three rows of feathers that sweep back and up
  const u=1.15-z,v=y-2.35-.18*u;                                   // back from the shoulder, and up
  let w=Math.max(Math.abs(a-.86)-.1,-u-.05,u-3.35,-v-.45+.1*u,v-.5-.62*u+.06*u*u*1.6);
  const row=u<.95?S(v*13+S(u*9)):u<1.8?S(v*11-u*2):S(v*8.5-u*1.5);
  w=smax(w,Math.abs(a-.86)-.1-.035*row,.02);
  // a deep line between the rows of feathers
  w=smax(w,-(Math.max(Math.abs(Math.abs(u-1.4)-.44)-.035,.9-a)),.02);
  d=smin(d,w*.8,.06);
  return d
}
const crownD=(x,y,z)=>{ // a tall cap with horns round it and a row of feathers on top
  const r=Math.hypot(x,z);let d=Math.max(r-.56-.05*(y-.2),.15-y,y-1.12);
  d=smax(d,-(r-.5)-9,.01);
  for(let i=0;i<3;i++){const e=Math.hypot(r-.6,y-.34-i*.15-.16*Math.max(0,z-.1))-.052;d=smin(d,Math.max(e,-z-.2),.02)}
  return Math.min(d,Math.max(r-.62,1.06-y,y-1.3+.05*S(Math.atan2(x,z)*18)))
};
const HEAD=[0,3.95,1.62,.86];
const faceD=(x,y,z)=>{const e=HEAD[3];return bustParts((x-HEAD[0])/e,(y-HEAD[1])/e,(z-HEAD[2])/e,0).map(v=>v*e)};
const sphinx=(x,y,z)=>{
  let d=winged(x,y,z);
  if(y>2.6&&z>.3){
    const[f,h]=faceD(x,y,z);
    // the long square beard in rows of curls, and hair to his shoulders
    const a=Math.abs(x),beard=Math.max(a-.4,Math.abs(z-1.95+.12*(3.7-y))-.24+.03*S(y*19)*S(x*21),2.55-y,y-3.75);
    const hair=Math.max(ell(a,y,z,.52,3.3,1.25,.36,.62,.4)+.03*S(y*19)*S(x*17+z*17),2.7-y);
    d=smin(d,Math.min(f,h),.05);d=smin(d,beard,.04);d=smin(d,hair,.08);
    d=Math.min(d,crownD(x,y-HEAD[1]-.12,z-HEAD[2]+.1))
  }
  return d
};
const SHAPE={};
const COLOR={lion:['#fff0cc','#f2a52e'],bull:['#f0a63a','#3f8fd8','#fff0cc'],dragon:['#fff0cc','#f2a52e']},FN={lion,bull,dragon};
function*animals(low){
  const st=low?.13:.075;
  for(const[n,a,b]of[['lion',[-2.45,-.05,-.55],[2.05,2.15,.55]],['bull',[-1.95,-.08,-.65],[2.1,3.05,.65]],['dragon',[-2.2,-.05,-.45],[2.25,3.45,.45]]]){
    const f=FN[n],g=yield*skinOf((x,y,z)=>near(f,x,y,z),a,b,st),p=g.attributes.position,own=[];
    for(let i=0;i<p.count;i++){let m=9,c=0;for(const q of f(p.getX(i),p.getY(i),p.getZ(i)))if(q[0]<m){m=q[0];c=q[1]}own.push(c)}
    SHAPE[n]=[g,own]
  }
  SHAPE.winged=[yield*skinOf(sphinx,[-1.15,-.06,-2.75],[1.15,5.5,2.4],low?.13:.08)]
}
/* one animal on a wall at x,y,z that looks along ry. way: 1 walks to the right as you look at it, -1 to the left. s: size */
function beast(k,n,x,y,z,ry,way,s){
  const[g,own]=SHAPE[n],G=g.clone().scale(s,s,s*.62),v0=k.cur.c.length,co=COLOR[n].map(c=>new T.Color(c));
  // for the other way it is turned round, so its far side shows: the legs change places, as they do on the real street
  k.add(G,'#ffffff',0,k.m(x,y,z,0,ry+(way<0?PI:0)),62);
  own.forEach((c,i)=>{const q=co[c];k.cur.c[v0+i*3]=q.r;k.cur.c[v0+i*3+1]=q.g;k.cur.c[v0+i*3+2]=q.b})
}

/* ---------- the gate ---------- */
// a tower: half as wide w, half as deep d, h high. Its four sides are glazed, with rows of animals on the sides that show
function tower(k,x,z,w,d,h,o){
  const y=0,{panel}=o;
  for(const[ax,s,at,a,b]of[['z',1,z+d,x-w,x+w],['z',-1,z-d,x-w,x+w],['x',1,x+w,z-d,z+d],['x',-1,x-w,z-d,z+d]]){
    const L=b-a,m=(a+b)/2,g=new T.PlaneGeometry(L,h+1.5),u=g.attributes.uv;
    for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L+a,u.getY(i)*(h+1.5));
    const ry=B.kit.DIRS[ax+s];
    ax=='z'?put(k,g,BLUE,62,m,h/2-.75,at,0,ry):put(k,g,BLUE,62,at,h/2-.75,m,0,ry);
    daisies(ax,s,at,a,b,.5,.8,.05);daisies(ax,s,at,a,b,h-1.4,1.1,.05);
    parapet(ax,s,at,a,b,h,{step:2.5,h:.5,c:BLUE,m:BLUE});
    // corner strips of yellow
    for(const e of[a+.35,b-.35])ax=='z'?blk(k,.34,h-3,.16,e,h/2-.1,at+s*.04,YEL,0,0,0,.03,62):blk(k,.16,h-3,.34,at+s*.04,h/2-.1,e,YEL,0,0,0,.03,62)
  }
  flat([[x-w+.4,z-d+.4,x+w-.4,z+d-.4]],h+.02);
  block(x,z,w*2,d*2,-2,h)
}
const G1={x:9.6,w:4.6,d:4.2,h:15,z:GATE+9},G2={x:11.6,w:6.6,d:6.2,h:23,z:GATE-4};
function gate(k){
  for(const G of[G1,G2]){
    for(const s of[-1,1])tower(k,s*G.x,G.z,G.w,G.d,G.h,{});
    // over the way through: a round arch between the towers
    const w=G.x-G.w,D=G.d*1.3,top=G.h-3.4,q={ax:'z',c:0,w:OPEN,a:G.z-D/2,b:G.z+D/2,y:0,h:top-3.2,rise:OPEN};
    const sh=new T.Shape,P=B.kit.outline(q);
    sh.moveTo(-w-.3,top);sh.lineTo(-w-.3,-1);sh.lineTo(-OPEN,-1);P.forEach(p=>sh.lineTo(...p));sh.lineTo(OPEN,-1);sh.lineTo(w+.3,-1);sh.lineTo(w+.3,top);sh.closePath();
    const g=new T.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false,curveSegments:1});g.translate(0,0,-D/2);
    put(k,g,BLUE,62,0,0,G.z);
    for(const s of[-1,1]){arch(q,'z',s,G.z+s*D/2,0,.45,.18,YEL);arch(q,'z',s,G.z+s*D/2,.45,1.05,.1,BLUE,63);daisies('z',s,G.z+s*D/2,-w,w,top-1.25,1,.05);parapet('z',s,G.z+s*D/2,-w,w,top,{step:2.4,h:.4,c:BLUE,m:BLUE})}
    note((x,y,z)=>{if(Math.abs(x)>w+.3||Math.abs(z-G.z)>D/2||y>top||y<-1)return false;const v=y-(q.h-OPEN);return Math.abs(x)>OPEN||v>0&&x*x+v*v>OPEN*OPEN},-w-1,w+1,G.z-D/2-1,G.z+D/2+1);
  }
  // rows of bulls and dragons, on the towers and in the way through
  const rows=(G,L)=>L.forEach((y,j)=>{
    const n=j%2?'dragon':'bull';
    for(const s of[-1,1]){
      const m=G.w>5?2:1;
      for(let i=0;i<m;i++)beast(k,n,s*(G.x+(m>1?(i-.5)*G.w*.98:0)),y,G.z+G.d+.02,0,-s,m>1?1.02:1.12);
      beast(k,n,s*(G.x-G.w-.02),y,G.z,-s*PI/2,s*1,1.05);
      beast(k,n,s*(G.x+G.w+.02),y,G.z,s*PI/2,-s,1.05);
      if(m>1)for(let i=0;i<m;i++)beast(k,n,s*(G.x+(i-.5)*G.w*.98),y,G.z-G.d-.02,PI,s,1.02)
    }
  });
  rows(G1,[2,6.2,10.2].slice(0,3));rows(G2,[2.2,6.6,11,15.4]);
  // two lamps in the way through
  for(const s of[-1,1])for(const z of[GATE+16.5,GATE-13]){brazier(k,s*(OPEN+2.4),0,z,.95,17,EMBER,3)}
}
/* the town wall runs out from the gate on both sides, falls in steps and is lost in the sand */
function walls(k){
  for(const s of[-1,1]){
    let x=G2.x+G2.w;
    const H=[15,14,14,11.5,8.5,5.5,2.6];
    H.forEach((h,i)=>{
      const L=i==1?9:8,m=x+L/2,z=GATE-4+.09*(x-18)*(x-18)*.12,tow=i==1;
      const g=bed0(s*m,z),y0=Math.min(-1.5,g-1);
      blk(k,L+.05,h-y0,tow?7:4.4,s*m,(h+y0)/2,z,i<3?BRICK:DARK,0,0,0,.1,61);
      block(s*m,z,L,tow?7:4.4,y0,h);
      if(i<3)for(const e of[-1,1]){daisies('z',e,z+e*(tow?3.5:2.2),Math.min(s*x,s*(x+L)),Math.max(s*x,s*(x+L)),h-1.3,1);parapet('z',e,z+e*(tow?3.5:2.2),Math.min(s*x,s*(x+L))+.1,Math.max(s*x,s*(x+L))-.1,h,{step:2.6,h:.5})}
      else K.rubble(k,s*m,z+3.4,small?3:7,3.4,.9,g);
      if(i<4)for(let j=0;j<3;j++)plant('drape',s*(x+1.4+j*2.6),h+(i<3?.55:.05),z+(tow?3.45:2.15),.8+hash(i,j+s)*1.1,B.GREENS[(i+j)%5],'',0);
      for(let j=0;j<3;j++){const a=s*(x+hash(i,j+9)*L),b=z+3+hash(j,i+3)*4;plant(['stag','plate','tree','vase','tuft'][Math.floor(hash(a,b)*5)],a,bed0(a,b)-.05,b,1+hash(b,a)*.6,B.HUES[(i+j)%4][j],'')}
      x+=L-.05
    })
  }
}
let small=false;
/* ---------- the street: walls with lions, and paving ---------- */
function street(k){
  const z0=GATE+14.5,z1=END,W=8.6,H=5.6;
  // big slabs, some of them sunk or gone
  for(let z=66;z<z1;z+=3.05){
    if(z>71&&z<89)continue; // the bridge
    const n=3;for(let i=0;i<n;i++){const x=(i-1)*4.1,q=hash(x+z,z);if(z>146&&q<(z-146)/34)continue;blk(k,4.02,.7,2.98,x,-.36+.05*(q-.5)+(z<67?.02:0),z,i==1?PALE:'#d98f62',(q-.5)*.03,0,(hash(z,x)-.5)*.03,.07,40)}
  }
  note((x,y,z)=>Math.abs(x)<6.2&&(z>64&&z<72||z>88&&z<z1)&&y<0&&y>-3,-7,7,64,z1);
  for(const s of[-1,1]){
    const n=9,L=(z1-z0)/n;
    for(let i=0;i<n;i++){
      const z=z0+(i+.5)*L,h=i<5?H:[4.9,3.6,4.4,1.9][i-5];
      blk(k,1.7,h+2,L+.02,s*(W+.85),h/2-1,z,i<5?BLUE:i<8?BLUE:BRICK,0,0,0,.08,i<8?62:61);
      block(s*(W+.85),z,1.7,L,-2,h);
      if(i<8){daisies('x',-s,s*W,z-L/2,z+L/2,.35,.7,.05);beast(k,'lion',s*(W-.02),1.35,z,-s*PI/2,-s,i<8?1.25:1)}
      if(i<5){daisies('x',-s,s*W,z-L/2,z+L/2,H-.95,.75,.05);parapet('x',-s,s*W,z-L/2,z+L/2,H,{step:2.6,h:.4,c:BLUE,m:BLUE});parapet('x',s,s*(W+1.7),z-L/2,z+L/2,H,{step:2.6,h:.4,c:BLUE,plain:1})}
      else K.rubble(k,s*(W+3),z,small?2:5,2.4,.7,-.6);
      if(i%2==0)plant('drape',s*(W+1.75),h+.5,z,.7+hash(i,s+4)*.4,B.GREENS[i%5],'',s*PI/2);
      // palms and corals behind the walls
      for(let j=0;j<4;j++){const a=s*(W+3.6+hash(i,j+s)*7),b=z+(hash(j,i+s*2)-.5)*L,q=hash(a,b);plant(q<.22?'palm':q<.45?'tree':q<.65?'plate':q<.8?'stag':'tuft',a,bed0(a,b)-.05,b,q<.22?.8+q:1+hash(b,a)*.7,q<.22||q>.8?B.GREENS[j]:B.HUES[(i+j)%4][j],'')}
    }
  }
}
/* ---------- the bridge over the canal, and what grows along the water ---------- */
function bridge(k){
  const y=.1,z0=70.6,z1=89.4;
  for(const[a,b]of[[71.4,1],[80,0],[88.6,1]])if(!b){blk(k,13.6,8,2.4,0,-4.15,a,BRICK,0,0,0,.15,61);block(0,a,13.6,2.4,-8,-.2)}
  for(const m of[75.3,84.7]){k.at(0,-6.9,m,0,()=>put(k,K.archWall(9.4,6.9,12.6,7.2,6,small?8:14).rotateY(PI/2).scale(1,1,1),BRICK,61));block(0,m,12.6,9.4,-.75,-.02);
    note((X,Y,Z)=>{const e=Math.abs(Z-m),v=Y+6.9-2.4;return Math.abs(X)<6.3&&e<4.7&&Y<-.02&&Y>-7&&(e>3.6||v>0&&e*e+v*v>3.6*3.6)},-7,7,m-5,m+5)}
  blk(k,13.2,.5,z1-z0,0,y-.24,(z0+z1)/2,PALE,0,0,0,.08,40);block(0,(z0+z1)/2,13.2,z1-z0,-.5,y+.01);
  for(const s of[-1,1]){parapet('x',s,s*6.6,z0,z1,y,{step:3.1,h:.7,c:BLUE,m:YEL});for(let i=0;i<6;i++)plant('drape',s*6.6,y+.65,z0+1.8+i*3.1,.55+hash(i,s+7)*.35,B.GREENS[(i+1)%5],'',s*PI/2)}
  // both banks
  for(let i=0;i<(small?60:150);i++){
    const a=(hash(i,11)-.5)*170,c=80-.0042*a*a,e=hash(i,12)<.5?-1:1,b=c+e*(6.5+hash(i,13)*5),q=hash(i,14);
    if(Math.abs(a)<8.5)continue;
    plant(q<.13?'palm':q<.3?'tree':q<.5?'plate':q<.68?'stag':q<.8?'fan':q<.92?'tuft':'vase',a,bed0(a,b)-.06,b,q<.13?.85+q*2:1+hash(i,15)*.9,q<.13||q>=.8&&q<.92?B.GREENS[i%5]:B.HUES[Math.floor(hash(i,16)*4)][i%5],'')
  }
}
/* ---------- the court in front of the great arch, with four winged bulls ---------- */
const BULLS=[[-11.9,58.8+1.2,0,WB.s],[11.9,60,0,WB.s]];
function court(k){
  for(const[x,z,ry,s]of BULLS.map(q=>[Math.sign(q[0])*18.6,57.4,0,q[3]])){
    blk(k,5.2,1.2,10.4,x,1.8,z-.4,DEEP,0,0,0,.12,62);blk(k,5.6,.3,10.8,x,2.4,z-.4,YEL,0,0,0,.08,62);block(x,z-.4,5.4,10.6,1,2.55);
    k.add(SHAPE.winged[0].clone(),'#ffd3a0',0,k.m(x,2.52,z,0,ry,0,s,s,s),47);
    note((X,Y,Z)=>sphinx((X-x)/s,(Y-2.52)/s,(Z-z)/s)<0,x-2.2,x+2.2,z-5,z+4.4);
  }
  // and two more at the foot of the great stair
  for(const e of[-1,1]){
    const x=e*19.4,z=108.5,s=WB.s*.94,y=GL-.4;
    blk(k,5.2,2,10,x,y+.9,z-.4,DEEP,0,0,0,.12,62);blk(k,5.6,.3,10.4,x,y+2,z-.4,YEL,0,0,0,.08,62);block(x,z-.4,5.4,10.2,y-1,y+2.15);
    k.add(SHAPE.winged[0].clone(),'#ffd3a0',0,k.m(x,y+2.12,z,0,0,0,s,s,s),47);
    note((X,Y,Z)=>sphinx((X-x)/s,(Y-y-2.12)/s,(Z-z)/s)<0,x-2.2,x+2.2,z-5,z+4.4)
  }
  // beds on the paving, full of colour, with palms
  for(const s of[-1,1])for(const[x0,x1,z0,z1]of[[26,56,55,60.5],[53,58.6,8,50],[53,58.6,-44,2],[8,54,-54.6,-49.6]]){
    const a=s*(x0+x1)/2,b=(z0+z1)/2,w=x1-x0,d=z1-z0,y=B.kit.BASE;
    for(const e of[-1,1]){blk(k,w,.8,.5,a,y+.38,b+e*(d/2-.25),BLUE,0,0,0,.05,62);blk(k,.5,.76,d-1,a+e*(w/2-.25),y+.38,b,BLUE,0,0,0,.05,62)}
    flat([[a-w/2+.4,z0+.4,a+w/2-.4,z1-.4]],y+.6,{c:'#5b4a35',kd:47});block(a,b,w,d,y,y+.62);
    const n=Math.round(w*d/(small?9:4.2));
    for(let i=0;i<n;i++){const X=a+(hash(i,x0+s)-.5)*(w-1.6),Z=b+(hash(z0+s,i)-.5)*(d-1.6),q=hash(X,Z),H=B.HUES[Math.floor(hash(i,z0)*4)];
      plant(q<.09?'palm':q<.27?'tree':q<.45?'plate':q<.66?'stag':q<.76?'tuft':q<.88?'vase':'brain',X,y+.55,Z,q<.09?.9+q*3:.9+hash(Z,X)*.8,q<.09||q>=.66&&q<.76?B.GREENS[i%5]:H[i%5],'')}
  }
}
/* ---------- groves on the sand all round, in clumps with open sand between them ---------- */
function groves(){
  const n=small?16:34;
  for(let i=0;i<n;i++){
    const a=i*2.39996+.4,r=112+hash(i,71)*46,X=S(a)*r*.98,Z=C(a)*r*.92,m=small?6:12;
    if(Math.abs(X)<30&&Z>60||Math.abs(X)<87&&Z>-79&&Z<85)continue;
    const L=B.HUES[Math.floor(hash(i,72)*7)];
    for(let j=0;j<m;j++){
      const q=hash(i,j+73),w=j*2.4,e=1.5+Math.sqrt(j)*2.5,x=X+S(w)*e,z=Z+C(w)*e;
      const kd=j<2?'palm':q<.3?'tree':q<.5?'plate':q<.68?'stag':q<.8?'fan':q<.9?'vase':'tuft';
      B.kit.plant(kd,x,B.kit.bed0(x,z)-.06,z,j<2?.8+q*.6:1+q*.9,kd=='palm'||kd=='tuft'?B.GREENS[j%5]:L[j%5],'')
    }
  }
}
/* ---------- the great coral tree on top ---------- */
function crown(k){
  const y0=B.TOP,tips=[],root=[0,y0-.4,-11.6];
  const grow=(p,d,l,r,n,s)=>{
    // a branch bends a little on its way
    const q=[0,1,2].map(i=>p[i]+d[i]*l),m=[0,1,2].map(i=>(p[i]+q[i])/2+(hash(s,i)-.5)*l*.2),cv=new T.CatmullRomCurve3([p,m,q].map(e=>new T.Vector3(...e)));
    const g=new T.TubeGeometry(cv,small?4:8,r,small?6:10,false),P=g.attributes.position,N=(small?6:10)+1,R=small?4:8;
    for(let i=0;i<=R;i++){const c=cv.getPointAt(i/R),f=1-.36*i/R;for(let j=0;j<N;j++){const v=i*N+j;P.setXYZ(v,c.x+(P.getX(v)-c.x)*f,c.y+(P.getY(v)-c.y)*f,c.z+(P.getZ(v)-c.z)*f)}}
    k.add(g,tone('#c98a78',s,.1),0,null,47);
    if(n>1)bar(p,q,r*.8);
    if(!n){tips.push([q,s]);return}
    const c=n==4?4:n==3?3:2;
    for(let i=0;i<c;i++){const a=s*1.9+i*TAU/c+hash(s,i)*.5,o=n==4?.95:.8,v=[d[0]*.6+S(a)*o,d[1]*.45+.3,d[2]*.6+C(a)*o],e=Math.hypot(...v);grow(q,v.map(t=>t/e),l*(n==4?.95:.74),r*.6,n-1,s*3+i+1)}
  };
  grow(root,[0,.93,.36],6.4,1.05,4,1);
  for(let i=0;i<7;i++){const a=i*.9;grow([S(a)*.5,y0+.7,-11.6+C(a)*.5],[S(a)*.8,-.28,C(a)*.8],1.9,.42,0,90+i)}
  const T0=tips.filter(q=>q[0][1]>y0+4);
  for(const[q,s]of T0){
    plant('bloom',q[0],q[1],q[2],1+hash(s,2)*.55,B.HUES[4][s%5],'');
    if(s%2)plant('beads',q[0],q[1]-.2,q[2],.7+hash(s,4)*.9,['#ffd0e6','#ffe9b8','#ffb8d8'][s%3],'')
  }
  for(const[x,z]of[[0,-9],[5,-4],[-5,-4]])lamp(x,y0+9,z,7,x?0:26,'#ffc4dc',2.6);
  // slim pillars round the top, with a glazed beam from one to the next
  for(const s of[-1,1])for(const z of[1.4,-5,-12.2])M.pillar(k,s*10.4,y0,z,.42,5.2);
  for(const s of[-1,1]){blk(k,.8,.55,16,s*10.4,y0+5.4,-5.4,DEEP,0,0,0,.06,62);block(s*10.4,-5.4,.8,16,y0+5.1,y0+5.7);for(let i=0;i<5;i++)plant('drape',s*10.75,y0+5.65,-12+i*3.3,.75+hash(i,s+2)*.35,B.GREENS[i],'x'+s,s*PI/2)}
}
B.more.push(function*(o){
  small=o.small;
  yield*animals(small);yield null;
  yield*o.step('gate',[0,11+GL,GATE+DZ],26,()=>low(o.kit(),()=>gate(o.kit())));
  yield*o.step('town wall',[0,6+GL,GATE+DZ],80,()=>low(o.kit(),()=>walls(o.kit())));
  yield*o.step('street',[0,2+GL,122+DZ],58,()=>low(o.kit(),()=>street(o.kit())));
  yield*o.step('bridge',[0,-2+GL,80+DZ],14,()=>low(o.kit(),()=>bridge(o.kit())));
  yield*o.step('court',[0,-6,40],100,()=>{court(o.kit());groves()});
  yield*o.step('crown',[0,50,-6],18,()=>crown(o.kit()))
});
return{beast,SHAPE,lion,bull,dragon,sphinx}
})();
