/* The fallen giant of Farewell Harbor: a hollow bronze statue of a young sun god who stood by the way out, broke at the knees and
   came down across it. Load after harbor.js, before wilds.js. One global: COLOSSUS.
   He is one solid shape (bodyD), hollowed out, like the giant of Atlantis: one unit is an eighth of him (SIZE metres), his feet are at 0
   and he looks along +z. LIE puts what fell in its place: his side is up, his face looks out to sea.
   You can swim in through the crack in his chest and out through his back, and up through his neck to look out of his eyes. */
const COLOSSUS=(()=>{
const K=ATLANTIS.kit,H=HARBOR,{T,PI,TAU,S,C,mix,ss,hash,n3,GOLD,EMBER,skinOf,bustParts,handD,smin,smax,ell,lim,note,post,block,bar,sweep,put,tone,blk,lamp,shard,mural}=K,{STONE,PALE,SAND,sprig}=H.kit;
const SIZE=6.2,BRONZE='#b98a52',IRON='#6d6a5c',[GX,GZ]=H.PLAN.giant,TOP=11,HD=.84,NECK=[7.5,.1];
const m4=(x,y,z,a,b,c)=>new MODELS.Kit().m(x,y,z,a,b,c);
// his length runs along the way out, a little up toward his head, and he is rolled a little so the face looks up at you
const LIE=new T.Matrix4().makeTranslation(-19.5,.6,89).multiply(m4(0,0,0,0,-.1,.17)).multiply(m4(0,0,0,-.2,0,0)).multiply(new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(1,0,0),new T.Vector3(0,0,1))).multiply(new T.Matrix4().makeScale(SIZE,SIZE,SIZE)).multiply(new T.Matrix4().makeTranslation(0,-2.3,0));
const BACK=LIE.clone().invert(),v=new T.Vector3;
const at=(x,y,z)=>{const q=new T.Vector3(x,y,z).applyMatrix4(LIE);return[q.x,q.y,q.z]};
const jag=(x,y,z)=>(n3(x*3.1+4,y*3.1,z*3.1)-.5)*.34+(n3(x*8,y*8+3,z*8)-.5)*.1;
// the head, in the space of the busts
const headAt=(x,y,z)=>{
  const X=x/HD,Y=(y-NECK[0])/HD,Z=(z-NECK[1])/HD,cut=-.72-Y;
  // short curls, a heavy brow and jaw, and the full beard of the king among the busts
  const curl=S(X*15+2.4*S(Y*9))*S(Y*14+2*S(Z*8))*S(Z*13+1.7*S(X*7)),a=Math.abs(X),[skin,beard]=bustParts(X,Y,Z,0);
  let h=ell(X,Y,Z,0,.27,-.15,.665,.64,.68)-.05*curl;
  h=smin(h,ell(X,Y,Z,0,-.14,-.36,.5,.42,.32)-.045*curl,.14);
  h=smax(h,-ell(X,Y,Z,0,-.16,.68,.5,.53,.5),.05);
  h=smax(h,-.5-Y,.06);
  let d=smin(skin,lim(a,Y,Z,[.03,.17,.6],[.4,.185,.42],.085,.06),.05);
  d=smin(d,ell(a,Y,Z,.3,-.4,.22,.2,.2,.26),.1);
  return[Math.max(d,cut)*HD,Math.min(h,beard)*HD]
};
function bodyD(x,y,z){ // all of what fell, as if it were solid
  const a=Math.abs(x);let d=9;
  if(y<7.2){
    d=ell(x,y,z,0,5.72,-.02,.76,.98,.49);d=smin(d,ell(x,y,z,0,4.55,0,.62,.62,.44),.35);
    d=smin(d,ell(a,y,z,.35,6.02,.31,.4,.28,.2),.1);                                    // chest
    d=smin(d,lim(a,y,z,[.62,6.25,-.22],[.55,5.2,-.18],.24,.2),.2);                     // back
    for(let i=0;i<3;i++)d=smin(d,ell(a,y,z,.16,5.42-i*.3,.4-i*.015,.15,.14,.1),.05);
    d=smin(d,ell(a,y,z,.54,4.72,.1,.2,.36,.3),.12);
    d=smin(d,lim(x,y,z,[0,6.45,-.02],[0,7.15,.02],.5,.46),.18);d=smin(d,lim(a,y,z,[.12,6.85,-.12],[.8,6.45,-.08],.17,.19),.18);
    d=smin(d,ell(a,y,z,.98,6.28,-.02,.33,.36,.33),.12);
    // legs down to where they broke, and the cloth round his hips
    let L=smin(lim(x,y,z,[.38,4.15,0],[.42,2.2,.05],.43,.31),lim(x,y,z,[-.38,4.15,0],[-.42,2.2,.05],.43,.31),.12);
    L=smin(L,ell(a,y,z,.36,3.95,-.3,.36,.42,.3),.15);d=smin(d,L,.15);
    const w=Math.atan2(x,z+.05),f=S(w*11+y*1.1+S(y*2+w*2)*.7);
    let c=Math.hypot(x/1.12,z/.82)*.9-mix(.86,.62,ss(2.9,4.5,y))-.05*f*Math.abs(f)-.02*S(w*23-y*2);
    c=smax(c,3.05+.16*S(w*2+1)+.05*S(w*9)-y,.06);c=smax(c,y-4.42+x*.2,.1);d=smin(d,c,.05);
    {const q=Math.hypot(x/.72,z/.54)-1,h=y-4.36+x*.22+.05*S(w*3);d=smin(d,Math.hypot(q*.6,h)-.13+.025*S(w*24+h*16),.05)}
  }
  // the arm that held up the light. It broke off below the hand, and the other one at the elbow
  if(x<-.6){
    let f=lim(x,y,z,[-1.06,6.34,0],[-1.42,7.3,.1],.27,.21);
    f=smin(f,ell(x,y,z,-1.22,6.8,.14,.18,.34,.17),.1);
    f=smin(f,lim(x,y,z,[-1.42,7.3,.1],[-1.2,8.3,.3],.21,.14),.07);
    f=smax(f,y-8.12-.1*S(x*11)-.1*S(z*13),.02);
    d=smin(d,f,.1)
  }
  if(x>.8){let f=lim(x,y,z,[1.02,6.25,0],[1.36,5.1,.14],.27,.2);f=smax(f,4.98+.1*S(x*13)+.08*S(z*17)-y,.02);d=smin(d,f,.1)}
  d=smax(d,2.32+.13*S(x*7+1)+.1*S(z*9+x*4)-y,.02);
  if(y>6.6)d=smin(d,headAt(x,y,z)[0],.06);
  return d
}
const THICK=.105;
const FRONT=[.06,5.55,.52,.4,.5,.5],REAR=[-.12,4.95,-.55,.32,.42,.5];
function holes(x,y,z){ // below 0: here the bronze is gone
  let q=Math.min(ell(x,y,z,...FRONT),ell(x,y,z,...REAR))+jag(x,y,z)*.55;
  q=Math.min(q,ell(x,y,z,-.5,4.1,.75,.2,.26,.4)+jag(x,y,z)*.3);
  // his eyes were made of glass, and are gone
  const a=Math.abs(x)/HD,Y=(y-NECK[0])/HD,Z=(z-NECK[1])/HD;
  if(Z>.1)q=Math.min(q,Math.hypot((a-.215)/1.3,Y-.055)*HD-.064);
  return q
}
function room(x,y,z){ // below 0: the hollow inside
  let r=ell(x,y,z,0,5.55,0,.76-THICK,1.02,.47-THICK);r=smin(r,ell(x,y,z,0,4.6,0,.55,.62,.36),.2);
  r=smin(r,lim(x,y,z,[0,6.2,0],[0,7.35,.05],.26,.25),.12);r=smin(r,ell(x,y,z,0,7.6,.06,.36,.36,.38),.05);
  return r
}
const hair=(x,y,z)=>y>6.7?headAt(x,y,z)[1]:9;
const whole=(x,y,z)=>smin(bodyD(x,y,z),hair(x,y,z),.015);
const shell=(x,y,z)=>{const d=whole(x,y,z);if(d>.5)return d;return Math.max(d,-room(x,y,z),-holes(x,y,z))};
// what is left standing: two feet, broken off below the knee
function feetD(x,y,z){
  let d=9;
  for(const s of[-1,1]){
    let f=lim(x,y,z,[s*.44,1.95,-.02],[s*.46,.35,-.06],.31,.17);f=smin(f,ell(x,y,z,s*.45,1.5,-.17,.2,.42,.17),.08);
    f=smin(f,lim(x,y,z,[s*.47,.2,-.12],[s*.52,.12,.55],.17,.1),.1);for(let i=0;i<5;i++)f=smin(f,ell(x,y,z,s*(.42+i*.07)-s*.02,.08,.66-i*.035,.055,.06,.12),.02);
    f=smax(f,y-1.98-s*.16-.16*S(x*8+s)-.13*S(z*11),.02);
    f=smax(f,-Math.max(Math.hypot(x-s*.44,z+.03)-.17,1.35-y),.01);   // hollow, like the rest of him
    d=Math.min(d,f)
  }
  return d
}
const place=(k,g,M,c,dim)=>{const o=k.o;k.o=M;k.add(g,c,0,null,52);k.o=o;return dim};
HARBOR.more.push(function*(o){
  const low=o.small;let k;
  // the block he stood on
  k=o.open('giant feet',[GX,14,GZ],22);
  {blk(k,16,20,16,GX,-3,GZ,SAND,0,0,0,.2);
  blk(k,17.2,1,17.2,GX,6.8,GZ,PALE,0,0,0,.15);
  blk(k,14.4,3.4,14.4,GX,8.9,GZ,STONE,0,0,0,.15);
  blk(k,15.4,.7,15.4,GX,TOP-.35,GZ,PALE,0,0,0,.15);
  block(GX,GZ,17.2,17.2,-14,7.3);
  block(GX,GZ,15.4,15.4,6,TOP);
    const g=yield*skinOf(feetD,[-.85,-.03,-.55],[.85,2.45,.95],low?.07:.042);k.add(g,BRONZE,0,k.m(GX,TOP-.12,GZ,0,0,0,SIZE,SIZE,SIZE),52);
    note((x,y,z)=>y>TOP&&y<TOP+16&&feetD((x-GX)/SIZE,(y-TOP)/SIZE,(z-GZ)/SIZE)<0,GX-6,GX+6,GZ-5,GZ+7)}
  yield o.part();
  const P=at(0,5.2,0);
  k=o.open('giant',P,26);
  {const st=low?.075:.04,g=yield*skinOf(shell,[-1.75,2.05,-1.05],[1.75,8.5,1.12],st),p=g.attributes.position,L=[];
    for(let i=0;i<p.count;i++)L.push(room(p.getX(i),p.getY(i),p.getZ(i))<.03?-.3:0);
    const v0=k.cur.m.length;place(k,g,LIE.clone(),BRONZE);L.forEach((d,i)=>{if(d)k.cur.m[v0+i*3]=d});
    const lo=[1e9,1e9],hi=[-1e9,-1e9];
    for(const x of[-1.75,1.75])for(const y of[2,8.5])for(const z of[-1.1,1.1]){const q=at(x,y,z);[0,2].forEach((j,i)=>{lo[i]=Math.min(lo[i],q[j]);hi[i]=Math.max(hi[i],q[j])})}
    note((x,y,z)=>{v.set(x,y,z).applyMatrix4(BACK);return Math.abs(v.x)<1.8&&v.y>2&&v.y<8.5&&Math.abs(v.z)<1.2&&shell(v.x,v.y,v.z)<0},lo[0],hi[0],lo[1],hi[1])}
  yield o.part();
  // a wreath of laurel instead of a crown, open over the brow. Then the iron frame inside him, and the lights
  k=o.open('giant wreath',at(0,7.6,0),12);
  {const was=k.o;k.o=LIE.clone().multiply(m4(0,NECK[0]+.36,NECK[1]-.12,-.2,0,0));
    const leaf=new T.SphereGeometry(1,low?6:10,low?4:6).scale(.036,.105,.014),n=low?9:15;
    for(const s of[-1,1]){
      const P=[];
      for(let i=0;i<=n;i++){const a=s*(.34+i/n*2.8);P.push([S(a)*.585,.02*S(i*1.3),C(a)*.6])}
      k.pipe(P,.022,GOLD);
      for(let i=0;i<n;i++)for(const e of[-1,1]){const a=s*(.34+i/n*2.75);k.add(leaf.clone().rotateZ(-s*(1.57-e*.5)).rotateX(.1*e),GOLD,0,k.m(S(a)*.605,e*.045,C(a)*.62,0,a,0),43)}
    }
    k.o=was}
  yield o.part();
  k=o.open('giant inside',P,18,60);
  {const was=k.o;k.o=LIE.clone();
    for(const[y,w,d]of[[4.35,.52,.33],[6.22,.55,.33]]){k.add(new T.TorusGeometry(1,.035,6,low?16:32).scale(w,d,1),IRON,0,k.m(0,y,0,PI/2),52)}
    for(const[x,z]of[[.55,0],[-.55,-.02],[.3,-.32],[-.38,.27]])k.st([x,4.2,z],[x*.92,6.3,z],.03,IRON,6);
    k.o=was;
    const c=k.cur.m;for(let i=0;i<c.length;i+=3)c[i]=-.25;
    const a=at(0,5.6,0),h=at(0,7.5,-.05);shard(k,h[0],h[1]-1.1,h[2]-.7,.22,.8,0,.3,EMBER);lamp(h[0],h[1],h[2],7,13,EMBER,4.4);
    lamp(a[0],a[1],a[2],8,16,'#ffd08a',2.8)}
  yield o.part();
  // his hand, still holding on to the light he carried, out in front of him in the sand
  k=o.open('giant hand',[14,1,108],14);
  {const s=3.7,x=13,z=107,y=H.kit.bed0(x,z);const g=yield*skinOf(handD,[-.75,-1,-.45],[1.05,2.75,1.15],low?.06:.04);
    const M=m4(x,y+1.2,z,-.35,.5,-.18).multiply(new T.Matrix4().makeScale(s,s,s)),I=M.clone().invert(),q=new T.Vector3;place(k,g,M,BRONZE);
    note((X,Y,Z)=>{q.set(X,Y,Z).applyMatrix4(I);return handD(q.x,q.y,q.z)<0},x-10,x+10,z-10,z+10);
    const A=[-2,y+1,112],B=[7.4,y+2.2,110.6];k.st(A,B,.42,BRONZE,low?8:14);bar(A,B,.5);
    const o2=k.o;
    k.o=o2.clone().multiply(k.m(B[0],B[1],B[2],0,-.15,-PI/2+.13));
    put(k,sweep([[.5,-.3],[.6,0],[1,.8],[1.7,1.9],[1.8,2.2],[1.55,2.1],[.9,1],[0,.8]],0,TAU,low?14:28,{round:1}),GOLD,43);
    for(let i=0;i<5;i++){const a=i*1.26;shard(k,S(a)*.6,2.4,C(a)*.6,.34,2+hash(i,3),C(a)*.3,-S(a)*.3,EMBER)}
    k.o=o2;
    post(B[0]+1.6,B[2],1.6,y-1,y+4);lamp(B[0]+2.6,y+3,B[2]+.3,9,17,EMBER,4)}
  yield o.part();
  // corals have moved in along his side, thickest at the cracks
  for(let i=0;i<(low?20:60);i++){
    const y=2.6+hash(i,1)*3.9,z=(hash(i,2)-.5)*.8;
    let x=-1.4;
    while(x<0&&whole(x,y,z)>0)x+=.03;
    if(x>=0||holes(x,y,z)<.1)continue;
    const q=at(x+.02,y,z);
    sprig(q[0],q[1],q[2],hash(i,3)*.7,hash(i,4),.8)
  }
  for(let i=0;i<(low?12:34);i++){const a=(hash(i,5)-.5)*40,s=i%2?1:-1,x=-2+a,z=89+s*(5.5+hash(i,6)*4);if(x<-21)continue;sprig(x,H.kit.bed0(x,z)-.05,z,hash(i,7),hash(i,8),1.1)}
});
return{LIE,at,shell,SIZE}
})();
