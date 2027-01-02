/* Fathom City: the wilds. The sea beyond the home reef: six regions, open building ground, ore, air plants and a map.
   Load after models.js and places.js. One global: WILDS.
   WILDS.H(x,z,h0)     seafloor height; h0 is the home reef's own height. Inside 96 from the middle it returns h0 unchanged.
                       Out to CORE it must never change either: people built bases on it when the sea ended there.
   WILDS.install(ctx)  once. WILDS.update(dt,t,p,o) every frame after the camera moves. WILDS.push(p) keeps a swimmer out of rocks.
   WILDS.air           true beside an air plant. WILDS.dump()/load(d) keep the explored map.
   Ground and plants are made in small squares near the player and dropped again when far away, so size costs little. */
const WILDS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,HOME=96,OUT=146,CORE=402,EDGE=1400;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hs=(i,j,k=0)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(k|0,1103515245);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const no=(x,z,k=0)=>{
  const i=Math.floor(x),j=Math.floor(z);
  let u=x-i,v=z-j;
  u=u*u*(3-2*u);
  v=v*v*(3-2*v);
  const a=hs(i,j,k),b=hs(i+1,j,k),c=hs(i,j+1,k),d=hs(i+1,j+1,k);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
};
const fb=(x,z,k=0)=>no(x,z,k)*.55+no(x*2.1+9,z*2.1,k)*.3+no(x*4.3,z*4.3+5,k)*.15;
// the home reef's own noise, so ground colours and edges line up exactly
const h1=(x,z)=>{
  const s=S(x*127.1+z*311.7)*43758.5453;
  return s-Math.floor(s)
},n1=(x,z)=>{
  const i=Math.floor(x),j=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,z-j);
  return mix(mix(h1(i,j),h1(i+1,j),u),mix(h1(i,j+1),h1(i+1,j+1),u),v)
},f1=(x,z)=>n1(x,z)*.55+n1(x*2.1+9,z*2.1)*.3+n1(x*4.3,z*4.3+5)*.15;
/* ---------- regions ---------- dir points from the middle of the map (x east, z south). grass 0..1, tint colours the water */
const ridge=v=>{v=1-Math.abs(v*2-1);return v*v};
const R=[
{id:'sands',name:'Long Sands',sub:'Miles of open floor. Good ground to build on.',dir:[-.52,.85],grass:.12,tint:[1.06,1.05,1],col:['#eddfb8','#d6be8e'],map:'#e6d29c',h:(x,z)=>fb(x*.011,z*.011,1)*9-3+1.1*S((x*.6+z)*.11+no(x*.03,z*.03,2)*5)*no(x*.02,z*.02,3)},
{id:'kelp',name:'The Tall Kelp',sub:'A forest that reaches for the light',dir:[-1,-.02],grass:.62,tint:[.74,1.06,.78],col:['#a3a77c','#6f8463'],map:'#5f8f4e',h:(x,z)=>fb(x*.019,z*.019,4)*13-12},
{id:'meadow',name:'Turtle Meadows',sub:'Soft hills of seagrass',dir:[-.3,-.95],grass:1.15,tint:[.95,1.07,.96],col:['#cdd0a2','#9db77e'],map:'#a8c96a',h:(x,z)=>fb(x*.013,z*.013,5)*15-7},
{id:'ember',name:'Ember Ridge',sub:'Warm rock, black sand and plenty of iron',dir:[.7,-.72],grass:0,tint:[1.22,.76,.66],col:['#75504a','#46353b'],map:'#8c4a3c',h:(x,z)=>{
  const a=ridge(fb(x*.013+3,z*.013,6));
  return-19+a*a*46+fb(x*.05,z*.05,7)*6
}},
{id:'deep',name:'The Quiet Deep',sub:'Dark, still, and full of small lights',dir:[1,.1],grass:0,tint:[.5,.62,.95],col:['#40708c','#2c5272'],map:'#264d78',h:(x,z)=>{
  const c=Math.abs(fb(x*.0075+7,z*.0075,8)-.5);
  return-44-fb(x*.014,z*.014,9)*20-30*ss(.055,.012,c)
}},
{id:'mesa',name:'Table Reefs',sub:'Flat-topped rock, stacked like steps',dir:[.45,.89],grass:.4,tint:[1.1,.95,.9],col:['#dba57c','#b56a4e'],map:'#cf8a62',h:(x,z)=>{
  const n=fb(x*.0145+20,z*.0145,10);
  return-24+17*ss(.43,.47,n)+13*ss(.545,.58,n)+9*ss(.65,.68,n)+fb(x*.05,z*.05,11)*2.4
}}];
/* How the water feels in each region, so you know where you are from the light alone. It costs nothing to draw.
   sea: the colour it leans to and how strongly, ray: sunbeams (colour, strength), dust: the specks drifting past */
const MOOD={
  sands:{sea:['#8fe6df',.25],ray:['#dff4ea',1.5],dust:'#fff3cf'},
  kelp:{sea:['#6fae3f',.3],ray:['#cdf08a',2.1],dust:'#dcef96'},
  meadow:{sea:['#8fdc92',.26],ray:['#fff0b0',1.5],dust:'#f4ffd0'},
  ember:{sea:['#b8624a',.33],ray:['#ffa070',.5],dust:'#ff9a55'},
  deep:{sea:['#3a56c0',.22],ray:['#7fa8ff',.12],dust:'#6ff2e6'},
  mesa:{sea:['#c678c4',.27],ray:['#ffc9d8',1.3],dust:'#ffd6df'}
};
const LUM=c=>c.r*.2126+c.g*.7152+c.b*.0722;
R.forEach(r=>{
  const m=MOOD[r.id],c=new T.Color(m.sea[0]);
  r.sea=c.multiplyScalar(1/LUM(c));
  r.lean=m.sea[1];
  r.ray=new T.Color(m.ray[0]).multiplyScalar(m.ray[1]);
  r.dust=new T.Color(m.dust)
});
R.forEach(r=>{const l=Math.hypot(...r.dir);r.dir=[r.dir[0]/l,r.dir[1]/l];r.c=r.col.map(c=>new T.Color(c))});
const W=new Float64Array(6);
// past the old edge the regions swirl into each other, so the far sea is a patchwork instead of six long slices
const swirl=(x,z,q)=>q<CORE+20?0:ss(CORE+20,CORE+380,q)*(fb(x*.0026,z*.0026,21)-.5)*9;
// and the ground rises and falls in long slow swells
const swell=(x,z)=>{const q=Math.hypot(x,z);return q<CORE+20?0:ss(CORE+20,CORE+300,q)*(fb(x*.0042,z*.0042,22)-.5)*26};
function weigh(x,z,out=W){
  const q=Math.hypot(x,z)||1,a=(fb(x*.008,z*.008,20)-.5)*1.25+swirl(x,z,q),c=C(a),s=S(a),X=(x*c-z*s)/q,Z=(x*s+z*c)/q;
  let t=0;
  for(let i=0;i<6;i++)t+=out[i]=Math.exp(13*(X*R[i].dir[0]+Z*R[i].dir[1]-1));
  for(let i=0;i<6;i++)out[i]/=t;
  return out
}
const top=w=>{let b=0;for(let i=1;i<6;i++)if(w[i]>w[b])b=i;return b};
const regionAt=(x,z)=>Math.hypot(x,z)<HOME+30?null:R[top(weigh(x,z))];
const w2=new Float64Array(6),raw=(x,z)=>{weigh(x,z,w2);let h=0;for(let i=0;i<6;i++)if(w2[i]>.015)h+=w2[i]*R[i].h(x,z);return h+swell(x,z)};
/* ---------- level ground under the landmarks that lie far out ---------- */
const pads=Object.values(PLACES.list).filter(d=>Math.hypot(...d.at)>CORE).map(d=>d.own?{own:d.ground||ATLANTIS.ground,x:d.at[0],z:d.at[1],r:220,R:d.reach||300}:({x:d.at[0],z:d.at[1],r:d.r+3,R:d.r*1.8+16,y:raw(...d.at)}));
function pad(x,z,h){
  for(const p of pads){
    if(p.flat)continue;
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx)>p.R||Math.abs(dz)>p.R)continue;
    if(p.own){h=p.own(x,z,h);continue}
    const f=1-ss(p.r,p.R,Math.hypot(dx,dz));
    if(f>0)h=mix(h,p.y+(no(x*.07,z*.07,43)-.5)*1.4,f)
  }
  return h
}
/* ---------- clearings: flat ground with room to build ---------- */
const CG=92,CN=Math.ceil(EDGE/CG)+1,cc=new Map;
function clr(i,j){
  const k=i*1000+j;
  let c=cc.get(k);
  if(c!==undefined)return c;
  const x=(i+.5)*CG+(hs(i,j,30)-.5)*40,z=(j+.5)*CG+(hs(i,j,31)-.5)*40,q=Math.hypot(x,z),r=21+hs(i,j,33)*13;
  const old=q<=CORE-42,fits=old||q-r*1.45>CORE&&q<EDGE-42&&!pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.R+r*1.45);
  c=null;
  if(hs(i,j,32)>=.3&&q>=OUT+20&&fits){
    c={i,j,x,z,r,y:raw(x,z),k:top(weigh(x,z)),old};
    if(R[c.k].id=='ember')c.y=Math.min(c.y,-4)
  }
  cc.set(k,c);
  return c
}
// how much of a clearing is here: [0..1, which one]. Neighbouring asks nearly always fall in the same square, so keep its list
let fi=1e9,fj=1e9,fl=[];
function clearing(x,z){
  const i=Math.floor(x/CG),j=Math.floor(z/CG);
  if(i!=fi||j!=fj){
    fi=i;fj=j;fl=[];
    for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const c=clr(i+a,j+e);if(c)fl.push(c)}
  }
  let b=null,f=0;
  for(const c of fl){
    const d=Math.hypot(x-c.x,z-c.z);
    if(d<c.r*1.45){const v=1-ss(c.r*.82,c.r*1.45,d);if(v>f){f=v;b=c}}
  }
  return b?[f,b]:null
}
// the same, with the big level places far out (js/flats.js) as well
function flat(x,z){
  const o=FLATS.near(x,z),c=clearing(x,z);
  return o&&(!c||o[0]>c[0])?o:c
}
const clears=[];for(let i=-CN;i<CN;i++)for(let j=-CN;j<CN;j++){const c=clr(i,j);if(c)clears.push(c)}
// only now: a place that was here before would take clearings away and move the hot vents people have built on
for(const p of FLATS.L)pads.push({x:p.x,z:p.z,r:p.r,R:p.R,flat:1});
clears.sort((a,b)=>b.old-a.old); // the first ones stay first, so vents and air plants keep their places
/* Room to build (Tyler, Dec 26 2026: "we need more build space in our starter zone"). A ring of hills up to 19 high used to stand
   round the home reef, 80 to 150 out. Now it is low, open ground, a few metres of gentle rise at most. Only high ground was changed and
   it only ever went down, so no saved base is buried: its legs just get longer. The tall peaks to the north-east stay, as a view.
   heightBefore is the ground as it was, to bring things along that stood on it in older saves (SEAT in main.js). */
const LOWER={from:55,full:85,to:155,end:205,above:.3,soft:1.3,left:.1};
function lower(x,z,h){
  const q=Math.hypot(x,z),t=h-LOWER.above;
  if(t<=0||q<LOWER.from||q>LOWER.end)return h;
  const peaks=ss(.45,.8,(x*.5-z*.866)/q)*ss(98,122,q),w=ss(LOWER.from,LOWER.full,q)*(1-ss(LOWER.to,LOWER.end,q))*(1-peaks),L=LOWER;
  return mix(h,L.above+t*L.left+(1-L.left)*L.soft*(1-Math.exp(-t/L.soft)),w)
}
// a winding gorge through the Tall Kelp, up to 14 deep (w2 is fresh from raw)
const gorge=(x,z)=>w2[1]<.3?0:14*ss(.3,.75,w2[1])*ss(.062,.026,Math.abs(fb(x*.0082+31,z*.0082,61)-.5));
// the giant dunes of the Long Sands (js/dunes.js): valleys between them, never higher ground (w2 is fresh from raw).
// Clearings for building, home and the small old places keep their level, with a slope of sand down from them
const ROOMY=32; // how wide that slope is
function duny(x,z,w=w2,i=0){ // i: which region
  const q=Math.hypot(x,z);
  if(w[i]<.5||q<165)return 0;
  let k=ss(.5,.8,w[i])*ss(165,215,q);
  clearing(x,z);
  for(const c of fl)k=Math.min(k,cl((Math.hypot(x-c.x,z-c.z)-c.r*.9)/ROOMY,0,1));
  for(const b of NOOKKIT.L)if(Math.abs(b.x-x)<90&&Math.abs(b.z-z)<90)k=Math.min(k,cl((Math.hypot(x-b.x,z-b.z)-b.r-6)/ROOMY,0,1));
  return k>0?k*(2-k):0
}
const dune=(x,z)=>{const k=duny(x,z);return k?k*DUNES.cut(x,z):0};
// the dales of Turtle Meadows and the round tops of Ember Ridge (js/meadow.js), the same way. The yard of bones keeps its ground
const YARD=PLACES.list.bones.at;
function roll(x,z){
  if(w2[2]>=.5){
    const k=duny(x,z,w2,2)*ss(125,170,Math.hypot(x-YARD[0],z-YARD[1]));
    return k?k*MEADOW.cut(x,z):0
  }
  if(w2[3]<.3)return 0;
  const u=Math.abs(fb(x*.013+3,z*.013,6)*2-1);
  return u<.2?w2[3]*MEADOW.blunt(u)*ss(.2,.12,u):0
}
const H=(x,z,h0)=>CRAGS.UNDERPASS.dig(x,z,lower(x,z,heightBefore(x,z,h0,3)));
// without the hills of Turtle Meadows, which came on Jan 2 2027
const heightDunes=(x,z,h0)=>CRAGS.UNDERPASS.dig(x,z,lower(x,z,heightBefore(x,z,h0,2)));
// without the dunes, which came on Jan 1 2027
const heightSmooth=(x,z,h0)=>lower(x,z,heightBefore(x,z,h0,1));
// without the ditch for the cave between the two holes, so that nothing else in the reef moves
const undug=(x,z,h0)=>lower(x,z,heightBefore(x,z,h0,2));
// without the gorge, which came on Dec 31 2026
const heightFlat=(x,z,h0)=>lower(x,z,heightBefore(x,z,h0));
function heightBefore(x,z,h0,deep){
  const q=Math.hypot(x,z);
  if(q<=HOME)return h0;
  let h=raw(x,z);
  if(deep)h-=gorge(x,z)+(deep>1?w2[0]>=.5||deep<3?dune(x,z):roll(x,z):0);
  const f=clearing(x,z);
  if(f)h=mix(h,f[1].y+(no(x*.09,z*.09,40)-.5)*.5,f[0]);
  if(q>CORE){h=pad(x,z,h);const o=FLATS.near(x,z);if(o)h=mix(h,o[1].y+(no(x*.09,z*.09,40)-.5)*.5,o[0])}
  if(q>EDGE-22)h+=ss(EDGE-22,EDGE+46,q)*(50-Math.min(h,20)*.5)*(.7+.6*fb(x*.03,z*.03,41));
  return q<OUT?mix(h0,h,ss(HOME,OUT,q)):h
}
const embers=clears.filter(c=>R[c.k].id=='ember'),vents=embers.filter(c=>c.old).slice(0,4).concat(embers.filter((c,i)=>!c.old&&i%3==0)).map(c=>({x:Math.round(c.x+c.r*.35),z:Math.round(c.z-c.r*.3)}));
// grass grows in thick patches with bare sand between, never as a thin sprinkle
const grass=(x,z,y,v)=>ss(.3,.52,Math.max(lush(x,z,y,v),api.lawn?api.lawn(x,z)*(1-(flat(x,z)?.[0]||0)):0)+(no(x*.45,z*.45,44)-.5)*.16)*cool(x,z)*(api.bare?api.bare(x,z):1);
// nothing grows on the hot ground round a vent. core.js puts the full list of vents in api.hot
const cool=(x,z)=>{for(const v of api.hot){const a=x-v.x,b=z-v.z;if(a*a+b*b<49)return ss(4.6,6.6,Math.hypot(a,b))}return 1};
// how grassy the home reef is
const homeGrass=(x,z,y)=>ss(.4,.62,f1(x*.045+60,z*.045))*ss(-26,-14,y)*(1-ss(9,16,y));
// the ground is green under a patch, so it still shows where the blades are too far away to draw
const turf=(c,x,z,y,sl,w)=>{
  if(sl>.8||y<-34||y>30)return c;
  if(w&&Math.hypot(x,z)>OUT){let g=0;for(let i=0;i<R.length;i++)g+=w[i]*R[i].grass;if(g<.06)return c}
  const v=grass(x,z,y,homeGrass(x,z,y))*(1-ss(.5,.8,sl));
  return v>0?c.lerp(GREEN,v*.76):c
};
const GREEN=new T.Color('#6c8a34'),PALE=new T.Color('#d9cda6');
const lush=(x,z,y,v)=>{
  const q=Math.hypot(x,z);
  if(q<HOME)return v;
  const c=ATLANTIS.lush(x,z);
  if(c>=0)return c;
  const c2=HARBOR.lush(x,z);
  if(c2>=0)return c2;
  const c3=BABYLON.lush(x,z);
  if(c3>=0)return c3;
  weigh(x,z);
  let g=0;
  for(let i=0;i<6;i++)g+=W[i]*R[i].grass;
  const f=flat(x,z);
  let n=ss(.62-g*.42,.8-g*.42,f1(x*.045+60,z*.045))*Math.min(1,g*1.1);
  if(g>.9)n=Math.max(n,.2+.78*no(x*.06,z*.06,42));
  if(f)n*=1-.72*f[0];
  n*=ss(-34,-20,y)*(1-ss(20,30,y))*CARRIER.lawn(x,z);
  return mix(v,n,ss(HOME,OUT-10,q))
};

const api={H,undug,heightBefore,heightFlat,heightSmooth,heightDunes,R,regionAt,grass,homeGrass,turf,clears,vents,hot:vents,EDGE,air:false,region:null};
let X=null,seen=new Set,cur=null,said=0,inView=0;
const col=c=>new T.Color(c),tmp=col('#fff');
/* ---------- plants and rocks ---------- */
const leafG=(L,w,n,cu)=>{
  const g=new T.PlaneGeometry(1,1,1,n),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=p.getY(i)+.5;p.setXYZ(i,u*w*Math.pow(S(Math.min(1,t+.08)*PI*.92),.7),t*L*C(cu*t*.6),t*t*L*cu*.7+S(t*11+u)*w*.35)}
  g.computeVertexNormals();
  return g
};
const lump=(d,sd,sx,sy,sz)=>{
  const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,m={},key=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.66+n1(x*1.6+sd,z*1.6+y*2)*.55+n1(x*4+sd,z*4+y*4)*.2;p.setXYZ(i,x*f*sx,y*f*sy,z*f*sz)}
  g.computeVertexNormals();
  const n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const a=m[key(i)]||(m[key(i)]=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const a=m[key(i)],l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
  return g
};
// tall kelp. fine: 0 with plainer bladders and stems for further off, 1 the one near you
function tallkelp(k,fine){ // fine: 1 the one near you, 0 a plain one, -1 far off: the same leaves with fewer folds, and no bulbs
  const far=fine<0,n=X_small?15:24,steps=far?3:5;
  for(let q=0;q<3;q++){
    const a=q*2.1,X=S(a)*.5,Z=C(a)*.5,h=17+q*3,pt=y=>[X*(1+y*.03)+S(y*.35+q)*.5,y,Z*(1+y*.03)+C(y*.29+q*2)*.5];
    for(let i=0;i<steps;i++)k.st(pt(i*h/steps-.4),pt((i+1)*h/steps),.058,'#8d8a45',fine>0?5:3);
    for(let i=0;i<n;i++){
      const y=1.4+(h-1.6)*i/n,b=i*2.4+q,p=pt(y);
      if(!far)k.sp(.11,p[0]+S(b)*.14,y,p[2]+C(b)*.14,'#cdbb57',.08,1,1.5,1,fine?5:3);
      k.add(leafG(2.5-1*(i/n),.27,far?2:4,.7),'#ffffff',.05,k.m(p[0]+S(b)*.18,y+.05,p[2]+C(b)*.18,.8,b),X.kelpKind||19)
    }
  }
}
/* The glowing trees of the deep: a twisted trunk on roots, forked branches and hanging lanterns.
   fine: 0 a plain one for further off, 1 the one near you, with tendrils, fronds and beads of light */
function limb(k,pts,r0,r1,seg,sides,c,glow=0,kind){
  // a round limb that gets thinner, a little knobbly
  const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(cv,seg,1,sides),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
    const t=Math.floor(i/(sides+1))/seg,r=mix(r0,r1,Math.pow(t,.7))*(1+.16*S(t*19+i%(sides+1)%sides*2.1));
    p.setXYZ(i,p.getX(i)+n.getX(i)*(r-1),p.getY(i)+n.getY(i)*(r-1),p.getZ(i)+n.getZ(i)*(r-1))
  }
  return k.add(g,c,glow,null,kind)
}
function glowtree(k,fine){
  const hue=new T.Color,bark=(x,y,z)=>hue.set('#1d2f40').lerp(tmp.set('#6d8fa0'),ss(-.2,5.4,y)*.75+.25*n1(x*7+y*3,z*7+y*2));
  const trunk=y=>[S(y*1.25)*.2+.05*y*S(1),y,C(y*1.05)*.2-.2];
  const r=fine?8:5,tips=[],forks=[];
  {
    limb(k,[-.5,.4,1.3,2.3,3.4,4.5,5.3].map(trunk),.27,.05,fine?20:9,r,bark,0,10);
    for(let i=0;i<6;i++){
      const a=i*TAU/6+hs(i,31)*.7,l=.65+hs(i,32)*.6,b=trunk(.5),o=[b[0]*.6,0,b[2]*.6];
      limb(k,[[o[0],.75,o[2]],[o[0]+S(a)*.24,.3,o[2]+C(a)*.24],[o[0]+S(a+.2)*l*.7,.04,o[2]+C(a+.2)*l*.7],[o[0]+S(a+.5)*l*1.15,-.3,o[2]+C(a+.5)*l*1.15]],.13,.04,fine?6:4,fine?5:3,bark,0,10)
    }
  }
  const arms=10;
  for(let i=0;i<arms;i++){
    const a=i*2.4,y=1.35+i*.38,l=1.55-.085*i,s=trunk(y),up=.75+.35*hs(i,33);
    const at=(t,h)=>[s[0]+S(a+t*.5)*l*t,y+h,s[2]+C(a+t*.5)*l*t],m=at(.55,up*.5),e=at(1,up);
    limb(k,[s,at(.28,.12),m,at(.82,up*.92),e],.085-.004*i,.022,fine?7:4,fine?5:3,bark,0,10);
    forks.push([m,a]);
    tips.push([e,1,i]);
    for(const d of[-1,1]){
      const q=a+d*.95,w=.42+.25*hs(i,34+d),f=[m[0]+S(q)*w,m[1]+.3+.2*hs(i,37+d),m[2]+C(q)*w];
      limb(k,[m,[(m[0]+f[0])/2,m[1]+.24,(m[2]+f[2])/2],f],.036,.014,fine?3:2,fine?4:3,bark);
      tips.push([f,.68,i+d*20])
    }
  }
  tips.push([trunk(5.3),1.15,50]);
  const cap=new T.Color('#24404f'),pale=new T.Color('#ffffff'),deep=new T.Color('#2f3a58');
  for(const[e,z,id]of tips){
    const s=z*(.128+.05*hs(id+60,41)),n=fine?14:7,drop=s*1.5;
    {
      // a lantern: a dark cap, a ribbed skin and a bright belly
      const g=new T.LatheGeometry([[0,-1.5],[.5,-1.36],[.93,-.85],[1,-.3],[.72,.25],[.42,.5],[.2,.95]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),n);
      k.add(g,(x,y,w)=>{
        const t=y/s,rib=.5+.5*C(Math.atan2(x,w)*7)*fine;
        return hue.copy(pale).lerp(deep,ss(-1.35,.15,t)*(fine?.7:.4)+rib*.3).lerp(cap,ss(.2,.5,t))
      },1.15,k.m(e[0],e[1]-s*.9,e[2],0,id),24)
    }
    if(fine){
      for(let q=0;q<3;q++){
        const a=q*2.1+id,L=.24+.34*hs(id+60,42+q),y=e[1]-s*.9-drop,b=[e[0]+S(a)*s*.35,y+.05,e[2]+C(a)*s*.35],c=[b[0]+S(a)*.05,y-L*.5,b[2]+C(a)*.05],d=[b[0]+S(a+1.5)*.08,y-L,b[2]+C(a+1.5)*.08];
        k.st(b,c,.007,'#cfe0ff',3,.35);
        k.st(c,d,.005,'#cfe0ff',3,.5);
        k.sp(.021,...d,'#ffffff',.85,1,1.4,1,5)
      }
      // little petals round the cap
      for(let q=0;q<5;q++){const a=q*TAU/5+id;k.add(leafG(s*1.15,s*.3,2,-1.2),'#8fb4c4',.1,k.m(e[0]+S(a)*s*.3,e[1]-s*.45,e[2]+C(a)*s*.3,1.75,a,0),24)}
    }
  }
  if(!fine)return;
  // feathery fronds at the forks
  for(const[m,a]of forks)for(let q=0;q<4;q++){
    const L=.3+.22*hs(q,a*3);
    k.add(leafG(L,.05,4,.9),(x,y)=>hue.set('#28505c').lerp(pale,ss(.3,1,y/L)*.8),.3,k.m(m[0],m[1],m[2],-.5-.25*q,a+q*1.57,0),19)
  }
  // beads of light winding up the trunk, and small shelves that glow at the rim
  for(let i=0;i<34;i++){
    const y=.35+i*.13,p=trunk(y),a=i*.62,w=mix(.27,.05,Math.pow((y+.5)/5.8,.7))*1.02;
    k.sp(.017+.014*hs(i,45),p[0]+S(a)*w,y,p[2]+C(a)*w,'#ffffff',.8,1,1,1,5)
  }
  for(let i=0;i<7;i++){
    const y=.5+i*.36,p=trunk(y),a=i*2.2+1,R=.17-.012*i,g=new T.LatheGeometry([[.02,-.05],[R*.7,-.01],[R,.035],[R*.93,.05],[.02,.02]].map(q=>new T.Vector2(...q)),14),w=.17-.012*i;
    k.add(g,(x,Y,z)=>hue.set('#2c4a58').lerp(pale,ss(.7,1,Math.hypot(x,z)/R)*.9),.3,k.m(p[0]+S(a)*w,y,p[2]+C(a)*w,.12,a,0),10)
  }
}
const B={
 gkelp:{sway:.0011,mk(k){tallkelp(k,0)}},
 gkelpfine:{sway:.0011,mk(k){tallkelp(k,1)}},
 gkelpfar:{sway:.0011,mk(k){tallkelp(k,-1)}},
 rock:{solid:.92,mk(k){k.add(CLIFFS.hew(X_small?2:4,3,[1.15,.85,1.02],16,1),'#ffffff',0,null,CLIFFS.ROCK)}},
 slab:{solid:.8,mk(k){k.add(CLIFFS.hew(X_small?2:3,8,[1.4,.46,1.15]),'#ffffff',0,null,CLIFFS.ROCK);k.add(CLIFFS.hew(2,5,[.75,.4,.85]),'#ffffff',0,k.m(.4,.42,-.15,0,.6),CLIFFS.ROCK)}},
 ...CLIFFS.B,
 basalt:{solid:1,mk(k){
   for(let i=0;i<19;i++){
     const a=i*2.4,r=Math.sqrt(i/19)*1.15,h=(2.9-r*1.7)*(.6+hs(i,2)*.7),g=new T.CylinderGeometry(.27,.29,h+1.5,6,1);
     k.add(g,(x,y,z)=>tmp.set('#ffffff').multiplyScalar(.7+hs(i,5)*.5),0,k.m(S(a)*r,(h-1.5)/2,C(a)*r,(hs(i,3)-.5)*.06,hs(i,4)*.4),8);
     if(i%5==2)k.cy(.2,.2,.05,S(a)*r,h/1+.02-.02,C(a)*r,'#ff7a35',.8,6)
   }
 }},
 table:{mk:k=>CORALFORMS.table(k,[[0,1.5,0,1.7],[1,2.3,.4,1.15],[-.8,.95,.6,1]],X_small?16:28,5)},
 lumen:{sway:.004,mk(k){glowtree(k,0)}},
 lumenfine:{sway:.004,mk(k){glowtree(k,1)}},
 whip:{sway:.02,mk:k=>CORALFORMS.whips(k)},
 pen:{sway:.03,mk:k=>CORALFORMS.pen(k)},
 breath:{mk:k=>CORALFORMS.air(k)}}; // air plant: fat tubes that puff out bubbles
let X_small=false;
const POOL={ // [kind, how many in a 40 m square, size from, to, colours]
 sands:{big:[['rock',4,.5,2.6,['#a59d8c','#8f8a80']],['whip',.5,.8,1.4,['#ff9d5c','#e8604a','#f2c14e']]],small:[['sea5',7,.8,1.6,['#ff7a3c','#e8443a','#ffb42e','#c0489a']],['clam',2,.7,1.2,['#e6d6b4']],['fern',4,.6,1.1,['#a5b85a']],['anem',2,.8,1.2,['#ff8fc0','#ffb27a']],['barrel',1,.6,1,['#c98a62']]]},
 kelp:{big:[['gkelp',24,.8,1.45,['#8c9e3d','#a3a83f','#6f8f3f']],['rock',4,.7,2.6,['#6f7d72','#5d6d68']]],small:[['fern',16,.8,1.7,['#7fa045','#5e8f45','#a3b04c']],['tubes',1.5,.8,1.3,['#e8503c']],['star',5,.8,1.3,['#ffb14d','#c86fd0']],['kelp',5,.7,1.1,['#8a9c3c']],['sea5',5,.8,1.4,['#e8734a','#c0489a']]]},
 meadow:{big:[['rock',2,.5,1.7,['#8f9c90','#a3a698']],['pen',9.4,.9,2,['#ffa3c0','#ffc56b','#d9a3ff']]],small:[['fern',18,.8,1.6,['#8fc04c','#b4cf5a']],['anem',6,.9,1.5,['#ff9fd0','#ffffff','#c7a3ff']],['frill',4,.8,1.4,['#ff9fb0','#ffd06b']],['sea5',6,.9,1.5,['#ff7f50','#ffd04d','#7f6fe0']],['clam',2,.8,1.4,['#e8dcc0']]]},
 ember:{big:[['basalt',9,.9,3.1,['#6a5c66','#574d5a','#75615f']],['rock',4,.6,2.4,['#5a4c52','#6e5552']]],small:[['tubes',9.2,1,2.1,['#ff5436','#ff7a45']],['glowg',5,.8,1.4,['#ff9a45']],['barn',5,1,1.8,['#b0a49c']],['frill',3,.8,1.4,['#d0603c']]]},
 deep:{big:[['lumen',13,.9,2.6,['#59f5e0','#7fb0ff','#b58cff','#8affb0']],['rock',4,.8,3.2,['#48607a','#3b5068']]],small:[['glowg',26,1.1,2.6,['#59f5e0','#7fb0ff','#c58cff']],['star',5,.9,1.5,['#8fb8e8','#d0a3ff']],['anem',4,1,1.7,['#7fd8ff','#b58cff']],['tubes',.5,.9,1.5,['#e05a7a']]]},
 mesa:{big:[['slab',4,.9,3,['#c98a66','#b5704f','#d6a37c']],['table',8,.8,2.5,['#e0a35a','#cf6f7c','#7fb0a4','#b98ad0']],['whip',1.4,.8,1.5,['#ff6f8f','#ffb14d']]],small:[['frill',8,.8,1.6,['#ff8fa0','#ffb85c','#c79be8','#7fd0c0']],['anem',5,.8,1.4,['#ff8fc0','#ffd07a']],['fern',5,.7,1.2,['#a5b85a']],['barrel',2,.8,1.4,['#c77a5a','#a86a9a']],['star',4,.8,1.3,['#ffb14d','#ff6f61']]]}};
const ORES={sands:['sand','sand','iron'],kelp:['iron','copper','sand'],meadow:['sand','iron','copper'],ember:['iron','iron','iron','copper'],deep:['copper','copper','iron'],mesa:['sand','copper','iron']};

/* ---------- squares of ground ---------- */
const CH=80,chunks=new Map,CELL=40,cells=new Map,GEO={},MAT={};let hAt=null;
const g0={sand:col('#e6d6b0'),san2:col('#c4ab82'),rock:col('#54707a'),deep:col('#3b6f86')},k1=col('#fff'),k2=col('#fff'),k3=col('#fff');
// the colour of the ground here. sl: how steep it is. Leaves how much of each region is here in w
const gw=new Float64Array(6),ASHEN=new T.Color('#c3c6c8');
function paint(x,y,z,sl,out,w=gw){
  const v=ss(.35,.7,f1(x*.09,z*.09));
  out.copy(g0.sand).lerp(g0.san2,v).lerp(g0.rock,ss(.42,.85,sl)).lerp(g0.deep,ss(-16,-34,y)*.8);
  weigh(x,z,w);
  k2.setRGB(0,0,0);
  for(let r=0;r<6;r++){
    if(w[r]<.01)continue;
    k3.copy(R[r].c[0]).lerp(R[r].c[1],v);
    if(r==5)k3.multiplyScalar(.86+.2*S(y*2.1)*ss(.3,.9,sl));
    k2.r+=k3.r*w[r];k2.g+=k3.g*w[r];k2.b+=k3.b*w[r]
  }
  k3.copy(k2).multiplyScalar(.55);
  k2.lerp(k3,ss(.5,1.1,sl)*.8);
  turf(out.lerp(k2,ss(158,215,Math.max(Math.abs(x),Math.abs(z),Math.hypot(x,z)*.86))),x,z,y,sl,w);
  // pale sand and green lawns round Atlantis, in the middle of the dark
  const at=ATLANTIS.near(x,z);
  if(at>0){
    const low=ss(-46,-62,y);
    k3.copy(PALE).lerp(g0.rock,ss(.5,1,sl)*.6).lerp(R[4].c[1],low*.8);
    if(sl<.8&&ATLANTIS.lush(x,z)>0)k3.lerp(GREEN,grass(x,z,y,0)*.7);
    out.lerp(k3,at);
    w[4]=mix(w[4],low,at);
    w[3]*=1-at
  }
  // warm sand in the sunken harbor
  const port=Math.max(HARBOR.tint(x,z),BABYLON.tint(x,z));
  if(port>0&&sl<1.2)out.lerp(PALE,port*.7*(1-ss(.5,1.2,sl))*(1-grass(x,z,y,0)));
  const ship=CARRIER.tone(x,z);
  if(ship){
    if(sl<.8)out.lerp(ASHEN,ship[0]*.75*(1-grass(x,z,y,0)));
    out.multiplyScalar(ship[1])
  }
  return out
}
// makes one square of ground, a row at a time: it pauses at each yield so a big square can be spread over several frames
function*ground(ci,cj,n){
  const st=CH/n,x0=ci*CH,z0=cj*CH,E=3,m=n+1+2*E;
  let Y=new Float32Array(m*m),steep=0;
  for(let j=0;j<m;j++){
    for(let i=0;i<m;i++){const x=x0+(i-E)*st,z=z0+(j-E)*st;Y[j*m+i]=hAt(x,z)+(n1(x*.6,z*.6)-.5)*.25}
    yield
  }
  // round off the lip of a sharp drop, or it comes out like saw teeth. Only ever down, so the ground never swallows a diver
  for(let e=1;e<E;e++){
    const Q=Y.slice();
    for(let j=e;j<m-e;j++)for(let i=e;i<m-e;i++){
      const q=j*m+i,y=Y[q],lo=Math.min(Y[q-1],Y[q+1],Y[q-m],Y[q+m]);
      if(y-lo<st*1.5)continue;
      steep++;
      const a=(Y[q-1]+Y[q+1]+Y[q-m]+Y[q+m])*.17+(Y[q-m-1]+Y[q-m+1]+Y[q+m-1]+Y[q+m+1])*.08;
      if(a<y)Q[q]=a
    }
    Y=Q
  }
  const P=[],N=[],K=[],M=[],U=[],I=[];
  for(let j=0;j<=n;j++,yield)for(let i=0;i<=n;i++){
    const x=x0+i*st,z=z0+j*st,q=(j+E)*m+i+E,y=Y[q],dx=(Y[q+1]-Y[q-1])/(2*st),dz=(Y[q+m]-Y[q-m])/(2*st),l=Math.hypot(dx,1,dz);
    P.push(x,y,z);
    N.push(-dx/l,1/l,-dz/l);
    weigh(x,z,gw);
    // dunes are sand however steep they are, paler toward the crest
    const du=duny(x,z,gw),lip=du&&DUNES.lip(x,z);
    paint(x,y,z,Math.hypot(dx,dz)*(1-.8*du),k1);
    if(du)k1.multiplyScalar(1+du*(.2*lip-.1));
    K.push(k1.r,k1.g,k1.b);
    M.push(0,27,0);
    const wild=ss(HOME,OUT,Math.hypot(x,z));
    U.push(du>.05?-4*du:gw[3]*wild,gw[4]*wild) // below 0: sand, never rock (gRk in graphics.js)
  }
  // the corners round a way down move back under the boulders, or they stick out over the hole
  if(X.lip)for(let q=0;q<P.length;q+=3){
    const v=X.lip(P[q],P[q+2]);
    if(v)[P[q],P[q+2]]=v
  }
  const id=(i,j)=>j*(n+1)+i;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=id(i,j),b=id(i+1,j),c=id(i,j+1),d=id(i+1,j+1);
    if(X.hole&&X.hole(x0+(i+.5)*st,z0+(j+.5)*st))continue; // a way down, like the crack in the Lantern Cave
    // split each square along its flatter diagonal, or steep edges come out like saw teeth
    if(Math.abs(P[a*3+1]-P[d*3+1])<Math.abs(P[b*3+1]-P[c*3+1]))I.push(a,c,d,a,d,b);
    else I.push(a,c,b,b,c,d)}
  // skirts hide the seam between fine and coarse squares
  const e=[];
  for(let i=0;i<=n;i++)e.push([id(i,0),0],[id(i,n),1],[id(0,i),2],[id(n,i),3]);
  const sk={};
  for(const[a,s]of e){
    const b=P.length/3;
    P.push(P[a*3],P[a*3+1]-(steep?5:1.6),P[a*3+2]);
    N.push(N[a*3],N[a*3+1],N[a*3+2]);
    K.push(K[a*3],K[a*3+1],K[a*3+2]);
    M.push(0,27,0);
    U.push(U[a*2],U[a*2+1]);
    (sk[s]||(sk[s]=[])).push([a,b])
  }
  for(const s in sk)for(let i=0;i<n;i++){const[a,b]=sk[s][i],[c,d]=sk[s][i+1];+s==0||+s==3?I.push(a,c,b,c,d,b):I.push(a,b,c,c,b,d)}
  const g=new T.BufferGeometry,f=(k,a,z)=>g.setAttribute(k,new T.Float32BufferAttribute(a,z));
  f('position',P,3);
  f('normal',N,3);
  f('color',K,3);
  f('mk',M,3);
  f('uv',U,2);
  g.setIndex(I);
  const o=new T.Mesh(g,X.mRock);
  o.receiveShadow=true;
  g.computeBoundingSphere();
  o.userData.n=n;
  o.userData.steep=steep/(n*n);
  return o}
// the square being made now. Work on it for at most ms milliseconds; true when it is finished
let job=null;
function dig(ms){
  const t0=performance.now();
  for(;;){
    const q=job.it.next();
    if(q.done){
      const{c,k}=job;
      job=null;
      c[k]=q.value;
      X.scene.add(q.value);
      return true
    }
    if(performance.now()-t0>ms)return false
  }
}
const geoOf=id=>{
  if(!GEO[id]){const k=new X.Kit;(B[id]||PLACES.species[id]).mk(k,X_small);GEO[id]=CLIFFS.B[id]||id=='rock'||id=='slab'?X.weld(k.geo()):k.geo();GEO[id].computeBoundingSphere()}
  return GEO[id]
},matOf=id=>{
  if(B[id]&&B[id].mat)return B[id].mat;
  const w=(B[id]||PLACES.species[id]).sway||0;
  return MAT[w]||(MAT[w]=X.wet(X.std({side:T.DoubleSide,envMapIntensity:.35}),w?{sway:w,wild:1}:{wild:1}))
};
const O=new T.Object3D;
// Ground is drawn with fewer corners than it really has, which cuts the tops off peaks and sharp crests, most of all far away.
// drawnAt is the height you see: inside one square it is one of two flat triangles, split the same way as in ground()
const facet=(a,b,c,d,f,h)=>Math.abs(a-d)<Math.abs(b-c)?h>f?a+(c-a)*h+(d-c)*f:a+(b-a)*f+(d-b)*h:f+h<1?a+(b-a)*f+(c-a)*h:d+(c-d)*(1-f)+(b-d)*(1-h);
function drawnAt(x,z){
  const I=Math.floor(x/CH),J=Math.floor(z/CH);
  if(I>=-2&&I<2&&J>=-2&&J<2){
    const{n,d}=X.ground2,u=(x/320+.5)*(n-1),v=(z/320+.5)*(n-1),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),q=(j*n+i)*2;
    return facet(d[q],d[q+2],d[q+2*n],d[q+2*n+2],u-i,v-j)
  }
  const c=chunks.get(I+','+J),g=c&&c.now;
  if(!g)return null;
  const p=g.geometry.attributes.position.array,n=g.userData.n,u=(x/CH-I)*n,v=(z/CH-J)*n,i=Math.floor(u),j=Math.floor(v),q=(j*(n+1)+i)*3,w=3*(n+1);
  return facet(p[q+1],p[q+4],p[q+w+1],p[q+w+4],u-i,v-j)
}
// how far something has to go down to stand on the ground you see. r is how wide it is: on a crest both its sides would hang over,
// so it goes in deeper there
function sink(x,z,r=0){
  const y=drawnAt(x,z);
  if(y==null)return 0;
  let over=0;
  if(r)for(const[a,b]of[[r,0],[0,r],[r*.7,r*.7],[r*.7,-r*.7]]){
    const p=drawnAt(x+a,z+b),q=drawnAt(x-a,z-b);
    if(p!=null&&q!=null)over=Math.max(over,y-(p+q)/2)
  }
  return Math.max(0,hAt(x,z)-y-.12)+Math.min(Math.max(0,over-.05),r)
}
// Supplies lie where the ground is firm: never on a crest, a tip or a rim, where they stick out over the drop (Tyler, Jan 2 2027)
function firm(x,z){
  const y=hAt(x,z),R=1.7;
  for(const[a,b]of[[R,0],[0,R],[R*.7,R*.7],[R*.7,-R*.7]]){
    const p=y-hAt(x+a,z+b),q=y-hAt(x-a,z-b);
    if(p+q>.9||Math.max(p,q)>1.9||Math.min(p,q)<-1.9)return false
  }
  return true
}
// one that lies badly rolls down to the first good spot. False when there is none
function rollDown(o,ok=()=>true){
  let{x,z}=o;
  for(let i=0;i<24;i++){
    if(firm(x,z)&&(!i||ok(x,z))){
      if(i){o.x=x;o.z=z;o.y=hAt(x,z)}
      return true
    }
    const gx=hAt(x+1,z)-hAt(x-1,z),gz=hAt(x,z+1)-hAt(x,z-1),l=Math.hypot(gx,gz);
    x-=l>.05?gx/l:S(o.r);
    z-=l>.05?gz/l:C(o.r)
  }
  return false
}
// ground square i,j now shows another version of itself: settle the four plant squares on it again
function settle(i,j){
  oreDirty=true;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    const c=cells.get((i*2+a)+','+(j*2+b));
    if(!c||!c.on)continue;
    for(const l of['big','small'])for(const L of c[l]){
      place(L);
      L.im.computeBoundingSphere()
    }
  }
}
function place(L){
  const m=L.im;
  L.a.forEach((o,i)=>{
    const off=!!o.hid||!o.free&&X.taken(o.x,o.z,o.b)||ANEMONES.near(o.x,o.z,o.b); // free: it may stand where the city will rise (js/game/veil.js)
    o.low=sink(o.x,o.z,L.pool?0:Math.min(1.2,.35*o.s));
    O.position.set(o.x,o.y-o.low,o.z);
    if(o.q)O.quaternion.copy(o.q);
    else O.rotation.set(o.rx||0,o.r,o.rz||0);
    O.scale.setScalar(off?0:o.s);
    O.scale.y*=o.cut||1; // picked kelp (gear.js)
    o.off=off;
    O.updateMatrix();
    m.setMatrixAt(i,O.matrix)
  });
  m.instanceMatrix.needsUpdate=true
}
// the detailed glowing trees and tall kelp, drawn near you in place of the plain ones
function closeup(c,tree,a,kd){
  const m=new T.InstancedMesh(geoOf(kd),matOf(kd),a.length),L={im:m,a,kd,far:kd=='lumenfine'?40:52};
  m.instanceColor=tree.instanceColor;
  m.userData.kd=kd;
  place(L);
  m.computeBoundingSphere();
  m.castShadow=m.receiveShadow=true;
  c.big.at(-1).near=L.far;
  c.big.push(L);
  X.scene.add(m);
  if(kd=='gkelpfine')faroff(c,tree,a)
}
// giant kelp in the distance, where the water hides the folds and bulbs: a quarter of the triangles
const KELPFAR=75;
function faroff(c,tree,a){
  const m=new T.InstancedMesh(geoOf('gkelpfar'),matOf('gkelpfar'),a.length),L={im:m,a,kd:'gkelpfar',near:KELPFAR};
  m.instanceColor=tree.instanceColor;
  m.userData.kd=L.kd;
  place(L);
  m.computeBoundingSphere();
  m.receiveShadow=true;
  c.big.find(q=>q.im==tree).past=KELPFAR;
  c.big.push(L);
  X.scene.add(m)
}
function cell(i,j){const c={i,j,x:(i+.5)*CELL,z:(j+.5)*CELL,big:[],small:[],rocks:[],ore:[],on:false};
const w=weigh(c.x,c.z,new Float64Array(6)),mn=X_small?.55:1;
let sd=0;
const rn=()=>hs(i*131+7,j*197+3,900+sd++);
  const put=(list,near)=>{const G={};
  for(let r=0;r<6;r++){
    if(w[r]<.08)continue;
    for(const[kd,n0,a,b,cs]of POOL[R[r].id][list]){
      const n=n0*w[r]*mn,cnt=Math.floor(n)+(rn()<n%1?1:0);
      for(let q=0;q<cnt;q++){
        const x=(i+rn())*CELL,z=(j+rn())*CELL,s=a+(b-a)*rn()*rn(),cc=cs[rn()*cs.length|0],ro=rn()*TAU,d=Math.hypot(x,z);
        if(d<118||d>EDGE+6||api.plot&&api.plot(x,z))continue;
        const f=flat(x,z);
        if(f&&f[0]>.25&&(list=='big'||rn()<.8))continue;
        const y=hAt(x,z),sl=Math.hypot(hAt(x+.8,z)-y,hAt(x,z+.8)-y)/.8;
        if(sl>(kd=='rock'||kd=='basalt'?1.6:.95))continue;
        const sol=(B[kd]||{}).solid;
        const o={x,y:y-(sol?s*.18:.05),z,s,r:ro,c:cc,b:s*(sol||kd=='table'?1.2:.4),rx:(rn()-.5)*.16,rz:(rn()-.5)*.16};
        (G[kd]||(G[kd]=[])).push(o);
        if(sol&&s*sol>.9)c.rocks.push({o,q:s*sol*(kd=='slab'?1.05:1),h:kd=='slab'?.5:kd=='basalt'?1.7:.85})
      }
    }
  }
    api.settle&&api.settle(c,G,list=='small');
    for(const kd in G){
      const g=geoOf(kd),a=G[kd],m=new T.InstancedMesh(g,matOf(kd),a.length);
      a.forEach((o,n)=>m.setColorAt(n,tmp.set(o.c).offsetHSL((rn()-.5)*.04,0,(rn()-.5)*.1)));
      const L={im:m,a,kd};
      m.userData.kd=kd;
      place(L);
      m.computeBoundingSphere();
      m.receiveShadow=true;
      m.castShadow=list=='big'&&!X_small;
      c[list].push(L);
      X.scene.add(m);
      if((kd=='lumen'||kd=='gkelp')&&!X_small)closeup(c,m,a,kd+'fine')
    }};
  c.make=()=>{sd=0;c.rocks=[];put('big');sd=20000;cliff(c,rn);api.dress&&api.dress(c);c.on=true};c.grow=()=>{sd=5000;put('small');c.fine=true;cups(c)};
  // ore
  const d=Math.hypot(c.x,c.z);
  if(d>122&&d<EDGE-14){sd=9000;
  const dry=(x,z)=>Math.floor(x/CELL)==i&&Math.floor(z/CELL)==j&&Math.hypot(x,z)>118&&!DEPOSITS.at(x,z,2)&&FLATS.lava(x,z)>1.5&&!(api.stony&&api.stony(x,z))&&!c.ore.some(p=>Math.hypot(p.x-x,p.z-z)<3);
  const k=top(w),n=1+(rn()<.62)+(rn()<.3);
  for(let q=0;q<n;q++){
    const x=(i+.1+.8*rn())*CELL,z=(j+.1+.8*rn())*CELL,y=hAt(x,z);
    if(Math.abs(hAt(x+1,z)-y)+Math.abs(hAt(x,z+1)-y)>1.4||Math.hypot(x,z)<118||DEPOSITS.at(x,z,2)||FLATS.lava(x,z)<1.5||api.stony&&api.stony(x,z))continue;
    const P=ORES[R[k].id],o={k:P[rn()*P.length|0],x,z,y,s:.85+rn()*.75,r:rn()*TAU,hp:3,back:0,on:false,wild:1};
    if(o.k=='copper'&&hs(z*9,x*9,78)<.1||!rollDown(o,dry))continue;
    c.ore.push(o);
    X.ores.L.push(o)
  }
    // a second heap a few steps from most heaps of sand, and from one in five rocks of iron (Tyler, Dec 31 2026: twice the sand, then a tenth
    // less of it and a fifth more iron; copper went down by a tenth, above)
    for(const o of c.ore.filter(o=>hs(o.z*9,o.x*9,77)<(o.k=='sand'?.8:o.k=='iron'?.2:0)))for(let q=0;q<8;q++){
      const a=hs(o.x*9,o.z*9,q)*TAU,r=6+hs(o.z*9,o.x*9,q)*8,x=o.x+S(a)*r,z=o.z+C(a)*r,y=hAt(x,z);
      if(Math.floor(x/CELL)!=i||Math.floor(z/CELL)!=j||Math.abs(hAt(x+1,z)-y)+Math.abs(hAt(x,z+1)-y)>1.4||Math.hypot(x,z)<118)continue;
      if(DEPOSITS.at(x,z,2)||FLATS.lava(x,z)<1.5||api.stony&&api.stony(x,z)||c.ore.some(p=>Math.hypot(p.x-x,p.z-z)<4))continue;
      const e={k:o.k,x,z,y,s:.85+hs(o.x*9,q,7)*.75,r:a,hp:3,back:0,on:false,wild:1};
      if(!firm(x,z))continue;
      c.ore.push(e);
      X.ores.L.push(e);
      break
    }
  }
  return c}
// rock shelves, ribs and wall life on steep ground, and fallen blocks below it. Runs in the home reef too
function cliff(c,rn){
  const G={},add=(kd,o)=>(G[kd]||(G[kd]=[])).push(o),mn=X_small?.4:1;
  const all=X.ores.L.filter(o=>Math.abs(o.x-c.x)<CELL/2+3&&Math.abs(o.z-c.z)<CELL/2+3);
  const d0=Math.hypot(c.x,c.z),id=d0<132?'home':R[top(weigh(c.x,c.z))].id;
  for(const[list,wall]of[[CLIFFS.WALL[id],1],[CLIFFS.FOOT[id],0]])for(const[kd,n0,a,b,cs]of list){
    const want=n0*mn,n=Math.floor(want)+(rn()<want%1?1:0);
    let left=n;
    for(let q=0;q<n*3&&left;q++){
      const x=(c.i+rn())*CELL,z=(c.j+rn())*CELL,s=a+(b-a)*rn()*rn(),cc=cs?cs[rn()*cs.length|0]:0,tilt=rn(),d=Math.hypot(x,z);
      if(d<45||d>EDGE+6)continue;
      if(id=='sands'&&api.dune(x,z)>.2)continue; // dunes stay clean sand
      const y=hAt(x,z),gx=(hAt(x+1.2,z)-hAt(x-1.2,z))/2.4,gz=(hAt(x,z+1.2)-hAt(x,z-1.2))/2.4,sl=Math.hypot(gx,gz)||1e-6;
      // a shelf needs wall above it, or it ends up balancing on the rim
      if(wall&&(B[kd].solid||kd=='shelf')&&hAt(x+gx/sl*1.6*s,z+gz/sl*1.6*s)-y<s*.7)continue;
      if(wall?sl<.8:sl>.5||hAt(x+gx/sl*5,z+gz/sl*5)-y<3.6)continue;
      if(all.some(o=>Math.hypot(o.x-x,o.z-z)<s*1.5+1.6))continue;
      left--;
      // half buried in the wall, facing away from it
      const o={x,y:y+(wall?.1:-.1)*s,z,s,r:Math.atan2(-gx,-gz)+(tilt-.5)*(wall?.5:6),c:cc,b:s,rx:wall?(tilt-.5)*.2:0,rz:(rn()-.5)*.24};
      if(B[kd].lie){
        const l=CLIFFS.rest(hAt,x,z,o.r,s,B[kd].lie);
        o.y=l.y-.1*s;
        o.q=l.q
      }
      add(kd,o);
      const sol=B[kd].solid;
      if(sol&&s*sol>.8)c.rocks.push({o,q:s*sol,h:kd=='crag'?.55:kd=='rib'?2:.85})
    }
  }
  for(const kd in G){
    const a=G[kd],m=new T.InstancedMesh(geoOf(kd),matOf(kd),a.length);
    a.forEach((o,n)=>{
      // rock takes the colour of the cliff it belongs to
      if(o.c)tmp.set(o.c);else paint(o.x,o.y,o.z,.75,tmp);
      m.setColorAt(n,tmp.offsetHSL((rn()-.5)*.02,0,(rn()-.5)*.07))
    });
    const L={im:m,a,kd,far:B[kd].solid?1e9:85};
    m.userData.kd=kd;
    place(L);
    m.computeBoundingSphere();
    m.receiveShadow=true;
    m.castShadow=!X_small&&!!B[kd].solid;
    c.big.push(L);
    X.scene.add(m)
  }
}
// the kelp within w metres that can be picked. f(plant, how tall it is at size 1, draw it again)
api.kelp=(x,z,w,f)=>{
  for(const c of cells.values()){
    if(!c.on||Math.abs(c.x-x)>CELL/2+w||Math.abs(c.z-z)>CELL/2+w)continue;
    const all=[...c.big,...c.small];
    for(const{a,kd}of all){
      if(kd!='gkelp'&&kd!='kelp')continue;
      const again=()=>all.filter(L=>L.a==a).forEach(place);
      for(const o of a)if(!o.off&&Math.abs(o.x-x)<w&&Math.abs(o.z-z)<w)f(o,kd=='kelp'?3:19,again)
    }
  }
};
// something new stands here (an anemone): plants that no longer fit give way
api.room=(x,z)=>{
  for(const c of cells.values()){
    if(!c.on||Math.abs(c.x-x)>CELL/2+4||Math.abs(c.z-z)>CELL/2+4)continue;
    for(const L of[...c.big,...c.small])if(L.a.some(o=>!o.off&&Math.abs(o.x-x)<4&&Math.abs(o.z-z)<4))place(L)
  }
};
// how high rocks and corals reach within w metres of here (-999: none). Soft tall plants do not count
api.tallest=(x,z,w)=>{
  let y=-999;
  for(const c of cells.values()){
    if(!c.on||Math.abs(c.x-x)>CELL/2+w+4||Math.abs(c.z-z)>CELL/2+w+4)continue;
    for(const l of[c.big,c.small])for(const{im,a,kd}of l){
      const p=B[kd]||PLACES.species[kd];
      if(p.sway&&kd!='lumen')continue;
      const g=im.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      const h=g.boundingBox.max.y,r=g.boundingBox.max.x;
      for(const o of a)if(!o.off&&o.y+h*o.s>y&&Math.hypot(o.x-x,o.z-z)<w+r*o.s)y=o.y+h*o.s
    }
  }
  return y
};
const drop=(c,l)=>{for(const L of c[l]){X.scene.remove(L.im);L.im.dispose()}c[l]=[]};
/* ore models near the player */
const OG={},OM={};let oreDirty=true;
function drawOre(px,pz){const st=X.story();
for(const k of['iron','sand','copper','glass']){if(!OM[k]){
  const q=new X.Kit;
  MODELS.ORE[k](q,false);
  const n=k=='sand'?90:48,im=new T.InstancedMesh(q.geo(),X.mRock,n);
  im.frustumCulled=false;
  im.receiveShadow=true;
  X.scene.add(im);
  const h=new T.Points(X.haloGeo(Array.from({length:n},()=>[0,-900,0,X.RCOL[k],2.6])),X.mHalo);
  h.frustumCulled=false;
  X.scene.add(h);
  OM[k]={im,h,n}
}
const M=OM[k];
let i=0;
const pos=M.h.geometry.attributes.position;
    if(st)for(const c of cells.values()){
      if(Math.hypot(c.x-px,c.z-pz)>105){for(const o of c.ore)if(o.k==k)o.on=false;continue}
      for(const o of c.ore){
        if(o.k!=k)continue;
        o.on=o.hp>0&&i<M.n&&!X.taken(o.x,o.z,1)&&!PAINTED.solid(o.x,o.y+.6,o.z);
        if(!o.on)continue;
        const low=sink(o.x,o.z,.5*o.s);
        O.position.set(o.x,o.y-.08-low,o.z);
        O.rotation.set(0,o.r,0);
        O.scale.setScalar(o.s*(MODELS.ORESIZE[k]||1)*(.55+.15*o.hp));
        O.updateMatrix();
        M.im.setMatrixAt(i,O.matrix);
        pos.setXYZ(i,o.x,o.y+.7*o.s-low,o.z);
        i++
      }
    }
    for(let q=i;q<M.n;q++)pos.setY(q,-900);pos.needsUpdate=true;M.im.count=i;M.im.instanceMatrix.needsUpdate=true;M.im.visible=M.h.visible=i>0}oreDirty=false}
/* ---------- grass that follows you: a small height picture, redrawn a few rows at a time ---------- */
// heaps of sand lie in an open patch, so they can be seen
const sandy=(x,z)=>{
  const c=cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL));
  return!!c&&c.ore.some(o=>o.k=='sand'&&Math.hypot(o.x-x,o.z-z)<1.7*o.s)
};
const GN=101,GS=1.6;let gA=null,gB=null,gj=null;
const gtex=()=>{const d=new Uint16Array(GN*GN*2),t=new T.DataTexture(d,GN,GN,T.RGFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;return{d,t,x:1e9,z:1e9}};
/* No grass comes up through the open middle of a ruffled coral (Tyler, Jan 2 2027). The corals of a square appear when you are close, and the
   grass picture may be older than that, so their spots are wiped out of the picture itself */
function clearCups(c,b){
  if(!b||b.x>1e8||Math.abs(c.x-b.x)>110||Math.abs(c.z-b.z)>110)return;
  for(const o of c.cups){
    const q=.56*o.s+1.45,I=(o.x-b.x)/GS+(GN-1)/2,J=(o.z-b.z)/GS+(GN-1)/2,w=q/GS;
    for(let j=Math.max(0,Math.ceil(J-w));j<=Math.min(GN-1,J+w);j++)for(let i=Math.max(0,Math.ceil(I-w));i<=Math.min(GN-1,I+w);i++){
      const k=(j*GN+i)*2+1,far=ss(w-.75,w,Math.hypot(i-I,j-J));
      b.d[k]=Math.min(b.d[k],T.DataUtils.toHalfFloat(far))
    }
  }
}
function cups(c){
  const L=c.small.filter(q=>q.kd=='frill').flatMap(q=>q.a);
  if(!L.length)return;
  c.cups=L;
  for(const b of[gA,gB])if(b){
    clearCups(c,b);
    b.t.needsUpdate=true
  }
}
function lawn(p){const U=X.U,home=Math.hypot(p.x,p.z)<104;if(home){if(U.uH.value!=X.ground2.tex){U.uH.value=X.ground2.tex;U.uG.value.set(0,0,320,201)}gj=null;return}
  if(!gA){gA=gtex();gB=gtex()}
  const act=U.uH.value==gA.t?gA:U.uH.value==gB.t?gB:null;
  if(!gj&&(!act||Math.hypot(p.x-act.x,p.z-act.z)>22||api.redo)){api.redo=false;gj={b:act==gA?gB:gA,j:0};gj.b.x=Math.round(p.x/GS)*GS;gj.b.z=Math.round(p.z/GS)*GS}
  if(gj){
    const F=T.DataUtils.toHalfFloat,b=gj.b;
    for(let r=0;r<(act?5:GN)&&gj.j<GN;r++,gj.j++)for(let i=0;i<GN;i++){
      const x=b.x+(i-(GN-1)/2)*GS,z=b.z+(gj.j-(GN-1)/2)*GS,y=hAt(x,z)+(n1(x*.6,z*.6)-.5)*.25,q=(gj.j*GN+i)*2;
      let v=grass(x,z,y,homeGrass(x,z,y));
      if(X.bareAt(x,z)||v>0&&sandy(x,z))v=0;
      b.d[q]=F(y);
      b.d[q+1]=F(v*PLACES.bare(x,z))
    }
    if(gj.j>=GN){for(const c of cells.values())if(c.cups)clearCups(c,b);b.t.needsUpdate=true;U.uH.value=b.t;U.uG.value.set(b.x,b.z,(GN-1)*GS,GN);gj=null}
  }}
/* ---------- air plants: only the ones near the player are drawn ---------- */
const AIRN=16;let airM=null;
function drawAir(x,z){
  let n=0;
  for(const[i,b]of api.breath.entries()){
    if(n>=AIRN||Math.hypot(b.x-x,b.z-z)>210)continue;
    O.position.set(b.x,b.y,b.z);O.rotation.set(0,i,0);O.scale.setScalar(b.s);O.updateMatrix();
    airM.setMatrixAt(n++,O.matrix)
  }
  airM.count=n;airM.visible=n>0;airM.instanceMatrix.needsUpdate=true
}
/* forget squares left far behind, unless some ore there has been cut and is still growing back */
function forget(x,z){
  const gone=new Set;
  for(const[id,c]of cells)if(!c.on&&Math.hypot(c.x-x,c.z-z)>420&&c.ore.every(o=>o.hp==3)){for(const o of c.ore)gone.add(o);cells.delete(id)}
  if(gone.size){X.ores.L=X.ores.L.filter(o=>!gone.has(o));api.gone&&api.gone(gone)}
}
/* ---------- install and update ---------- */
api.install=ctx=>{X=ctx;api.taken=ctx.taken;X_small=!!ctx.small;hAt=ctx.H;if(ctx.saved)api.load(ctx.saved);const d0=ctx.ores.draw;ctx.ores.draw=()=>{d0();oreDirty=true};
  api.breath=clears.map((c,i)=>{const a=Math.atan2(c.x,c.z)+(hs(c.i,c.j,50)-.5)*2.4,x=c.x+S(a)*c.r*.95,z=c.z+C(a)*c.r*.95;return{x,z,y:hAt(x,z),s:1.25+hs(c.i,c.j,51)*.5}});
  api.breath.push(...FLATS.air.map((b,i)=>({...b,y:hAt(b.x,b.z),s:1.4+i%2*.3})));
  airM=new T.InstancedMesh(geoOf('breath'),matOf('breath'),AIRN);
  airM.count=0;
  const white=new T.Color('#ffffff');for(let i=0;i<AIRN;i++)airM.setColorAt(i,white);
  airM.frustumCulled=false;airM.castShadow=!X_small;airM.receiveShadow=true;ctx.scene.add(airM);
  const h=new T.Points(ctx.haloGeo(api.breath.map(b=>[b.x,b.y+2.3*b.s,b.z,'#5ff5e6',9])),ctx.mHalo);ctx.scene.add(h)};
api.tidy=()=>{for(const c of cells.values()){c.big.forEach(place);c.small.forEach(place)}oreDirty=true;api.redo=true};
// make the plants round here again. each: every square with plants
api.renew=(x,z,r)=>{
  api.each(c=>{
    if(Math.hypot(c.x-x,c.z-z)>r+CELL)return;
    drop(c,'big');
    drop(c,'small');
    c.on=c.fine=false
  });
  oreDirty=true
};
api.each=f=>{for(const c of cells.values())if(c.on)f(c)};
const near=[];
// blend the moods of the regions around you (W must be fresh). k: 0 at home, 1 out in the wilds
const sea={r:1,g:1,b:1,a:0},lean=1,ray0=col('#8fdcea'),dust0=col('#d8fbff');
api.ray=ray0.clone();
function mood(k){
  sea.r=sea.g=sea.b=sea.a=0;
  k1.setRGB(0,0,0);
  k2.setRGB(0,0,0);
  for(let i=0;i<6;i++){
    const w=W[i],r=R[i];
    sea.r+=r.sea.r*w;sea.g+=r.sea.g*w;sea.b+=r.sea.b*w;sea.a+=r.lean*w*k;
    k1.r+=r.ray.r*w;k1.g+=r.ray.g*w;k1.b+=r.ray.b*w;
    k2.r+=r.dust.r*w;k2.g+=r.dust.g*w;k2.b+=r.dust.b*w
  }
  api.ray.copy(ray0).lerp(k1,k);
  X.specks.material.color.copy(dust0).lerp(k2,k)
}
// Atlantis has clear water of its own, green and gold
const HAVEN={r:.4,g:1.04,b:1.55},ray1=col('#ffeebc').multiplyScalar(1.9),dust1=col('#ffe9b0'),GILT=col('#ffd9a0');
function haven(a){
  sea.r=mix(sea.r,HAVEN.r,a);
  sea.g=mix(sea.g,HAVEN.g,a);
  sea.b=mix(sea.b,HAVEN.b,a);
  sea.a=mix(sea.a,.3,a);
  api.ray.lerp(ray1,a);
  X.specks.material.color.lerp(dust1,a)
}
// the harbor's is warmer, turquoise with a low golden light
const LAGOON={r:.55,g:1.08,b:1.32},ray3=col('#ffe2a4').multiplyScalar(2),dust3=col('#ffe6b8');
function lagoon(a){
  sea.r=mix(sea.r,LAGOON.r,a);
  sea.g=mix(sea.g,LAGOON.g,a);
  sea.b=mix(sea.b,LAGOON.b,a);
  sea.a=mix(sea.a,.34,a);
  api.ray.lerp(ray3,a);
  X.specks.material.color.lerp(dust3,a)
}
// and it is cold and blue round the sunken carrier, whatever the region
const STEEL=col('#5f93b8'),ray2=col('#cfe6ff').multiplyScalar(1.1),dust2=col('#dcecff');
STEEL.multiplyScalar(1/LUM(STEEL));
function chill(a){
  sea.r=mix(sea.r,STEEL.r,a);
  sea.g=mix(sea.g,STEEL.g,a);
  sea.b=mix(sea.b,STEEL.b,a);
  sea.a=mix(sea.a,.42,a);
  api.ray.lerp(ray2,a);
  X.specks.material.color.lerp(dust2,a)
}
/* The ground under a landmark is there for as long as the landmark can be seen, or its far side hangs in the water (Tyler, Jan 2 2027).
   Each: its middle, how far from it the middles of its squares lie, and from how far it is drawn (SEEN in its own file, and a bit). Only the coarse squares, so it costs little */
const PLATES=()=>[[...ATLANTIS.PLAN.at,215,480],[...HARBOR.PLAN.at,180,365],[...BABYLON.PLAN.at,220,445],[...CARRIER.PLAN.at,150,335],[...GALLEON.PLAN.at,115,300]];
let plates=null;
api.update=(dt,t,p,o)=>{const x=p.x,z=p.z,FAR=X_small?165:235,HI=X_small?70:118;let made=0;
  // ground
  const ci=Math.floor(x/CH),cj=Math.floor(z/CH),n=Math.ceil(FAR/CH);
  const want=[];
  for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){
    if(i>=-2&&i<2&&j>=-2&&j<2)continue;
    const dx=Math.max(i*CH-x,0,x-(i+1)*CH),dz=Math.max(j*CH-z,0,z-(j+1)*CH),d=Math.hypot(dx,dz);
    if(d<FAR&&Math.hypot((i+.5)*CH,(j+.5)*CH)<EDGE+100)want.push([d,i,j])
  }
  if(o.on&&!X_small)for(const[u,v,r,see]of plates||=PLATES()){
    if(Math.hypot(u-x,v-z)>see)continue;
    for(let i=Math.floor((u-r)/CH);i<=(u+r)/CH;i++)for(let j=Math.floor((v-r)/CH);j<=(v+r)/CH;j++){
      if(Math.hypot((i+.5)*CH-u,(j+.5)*CH-v)>r)continue;
      const d=Math.hypot(Math.max(i*CH-x,0,x-(i+1)*CH),Math.max(j*CH-z,0,z-(j+1)*CH));
      if(d>=FAR)want.push([d,i,j])
    }
  }
  want.sort((a,b)=>a[0]-b[0]);const keep=new Set;
  for(const[d,i,j]of want){const id=i+','+j,hi=d<HI;keep.add(id);let c=chunks.get(id);if(!c)chunks.set(id,c={});
    if(!c.lo&&!job)job={c,k:'lo',it:ground(i,j,X_small?12:20)};
    if(c.lo&&hi&&!c.hi&&!job)job={c,k:'hi',it:ground(i,j,X_small?32:c.lo.userData.steep>.12?80:50)};
    if(job&&job.c==c&&!made){if(o.fast)while(job)dig(1e9);else{dig(2.5);made=1}}
    if(!c.lo)continue;
    if(c.hi){c.hi.visible=hi;c.lo.visible=!hi}else c.lo.visible=true;
    const now=c.hi&&hi?c.hi:c.lo;
    if(now!=c.now){c.now=now;settle(i,j)}}
  for(const[id,c]of chunks)if(!keep.has(id)){for(const q of[c.lo,c.hi])if(q){X.scene.remove(q);q.geometry.dispose()}c.gone=true;chunks.delete(id)}
  if(job&&job.c.gone)job=null; // left behind before it was finished
  // plants
  const BIG=X_small?92:165,SM=o.on?(X_small?34:62):0,a=Math.floor(x/CELL),b=Math.floor(z/CELL),q=Math.ceil(BIG/CELL);near.length=0;let mk=0;const lim=o.fast?999:1;
  for(let i=a-q;i<=a+q;i++)for(let j=b-q;j<=b+q;j++){
    const X0=(i+.5)*CELL,Z0=(j+.5)*CELL,d=Math.hypot(X0-x,Z0-z),r=Math.hypot(X0,Z0);
    if(d>BIG||r<40||r>EDGE+30)continue;
    const id=i+','+j;
    let c=cells.get(id);
    if(!c){if(mk>=lim)continue;c=cell(i,j);cells.set(id,c);oreDirty=true}
    if(!c.on){if(mk>=lim)continue;c.make();mk++}
    if(d<SM&&!c.fine&&mk<lim){c.grow();mk++}
    if(d<44)near.push(c);
    const sv=d<SM+10,far=d>(X_small?60:95),lv=X.level();
    for(const L of c.big){
      const by=lv>2?.6:1;
      if(L.far<1e9)L.im.visible=d<L.far*by;
      if(L.near)L.im.visible=d>=L.near*by&&d<(L.past||1e9)*by;
      if(CLIFFS.B[L.kd])L.im.count=lv>2?Math.ceil(L.a.length*(far?.4:.7)):L.a.length
    }
    for(const L of c.small)L.im.visible=sv
  }
  for(const c of cells.values()){const d=Math.hypot(c.x-x,c.z-z);if(c.on&&d>BIG+34){drop(c,'big');drop(c,'small');c.on=c.fine=false}else if(c.fine&&d>SM+60){drop(c,'small');c.fine=false}}
  const mv=Math.hypot(x-(api.ox??1e9),z-(api.oz??1e9))>18;if(oreDirty||mv){api.ox=x;api.oz=z;drawOre(x,z);drawAir(x,z);if(cells.size>220)forget(x,z)}
  lawn(p);
  // the water takes on the mood of the place
  const r=Math.hypot(x,z),cold=o.on?CARRIER.calm(x,z)*(1-FLATS.calm(x,z)):0,k=ss(112,190,r)*(o.on?1:0)*(1-cold);
  weigh(x,z);
  let R0=0,G0=0,B0=0;
  for(let i=0;i<6;i++){R0+=W[i]*R[i].tint[0];G0+=W[i]*R[i].tint[1];B0+=W[i]*R[i].tint[2]}
  const port=o.on?Math.max(HARBOR.calm(x,z),BABYLON.calm(x,z)):0,at=o.on?Math.max(ATLANTIS.calm(x,z),port):0,dk=o.on?mix(mix(1,.2,ss(-22,-66,p.y)),1,at*.8):1,tr=mix(1,R0,k*(1-at))*dk,tg=mix(1,G0,k*(1-at))*mix(1,dk,.95),tb=mix(1,B0,k*(1-at*.4))*mix(1,dk,.85);
  mood(k);
  if(at>0)(port>0?lagoon:haven)(at);
  if(cold>0)chill(cold);
  for(const c of[X.scene.fog.color,X.U.uFog.value,X.U.uTop.value,X.U.uDeep.value]){
    const l=LUM(c)*lean;
    c.r=mix(c.r,sea.r*l,sea.a);
    c.g=mix(c.g,sea.g*l,sea.a);
    c.b=mix(c.b,sea.b*l,sea.a);
    c.r*=tr;
    c.g*=tg;
    c.b*=tb
  }
  if(at>0){X.sun.color.lerp(GILT,at*.6);X.sun.intensity*=1+.5*at;for(const c of[X.scene.fog.color,X.U.uFog.value,X.U.uTop.value,X.U.uDeep.value])c.multiplyScalar(1-.4*at)}
  if(dk<1){X.U.uGlow.value*=1+(1-dk)*1.3;X.sun.intensity*=mix(1,dk,.85);X.hemi.intensity*=mix(1,dk,.6);X.U.uSun.value*=dk}
  if(k>0)X.scene.fog.density*=(1+k*(W[1]*.7+W[4]*.35)*(1-at))*(1-.78*at)*(1-.4*(o.on?GALLEON.calm(x,z):0));
  if(cold>0)X.scene.fog.density*=1-.42*cold;
  if(o.on)waterEnds(x,z,at,cold);
  // fish and jellies move with you once you are far from home
  if(o.on&&r>120&&X.schools&&(inView-=dt)<0){
    inView=1.5;
    for(const s of X.schools)if(Math.hypot((s.x??s.cx)-x,(s.z??s.cz)-z)>s.R+85){
      const a=Math.random()*TAU;
      s.cx=x+S(a)*(s.R+38);
      s.cz=z+C(a)*(s.R+38);
      s.x=s.z=null;
      s.y=Math.max(p.y-4,hAt(s.cx,s.cz)+7)+Math.random()*9
    }
    for(const s of X.jelly){if(Math.hypot(s.x-x,s.z-z)>95){const a=Math.random()*TAU,d=50+Math.random()*30;s.x=x+S(a)*d;s.z=z+C(a)*d;s.y=hAt(s.x,s.z)+8+Math.random()*16}}
  }
  // air plants
  api.air=false;if(o.on)for(const b of api.breath){const d=Math.hypot(b.x-x,b.z-z);if(d>70)continue;if(Math.random()<dt*7)X.bubble(b.x,b.y+2*b.s,b.z,1,.4);if(d<3.4&&p.y<b.y+7)api.air=true}
  // what have we found
  let ev=null;
  if(o.on&&!o.film){
    const i=Math.floor(x/CELL),j=Math.floor(z/CELL),s0=seen.size;
    for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a*a+b*b<6)seen.add((i+a)+','+(j+b));
    if(seen.size!=s0)api.dirty=true;
    const g=r<128?-1:top(W);
    said-=dt;
    if(g!=cur&&(g<0||W[g]>.62)&&said<0&&ATLANTIS.near(x,z)<.2){const was=cur;cur=g;if(g>=0){said=7;ev={region:R[g]};api.region=R[g].id}else api.region=was==null?null:'home'}
  }
  CHART.step(p,o.yaw||0);return ev};
const e3=new T.Vector3;
api.push=(p,ex=.5)=>{
  for(const c of near)for(const{o,q,h}of c.rocks){
    if(o.off)continue;
    const dx=p.x-o.x,dy=(p.y-o.y+(o.low||0))/h,dz=p.z-o.z,d=Math.hypot(dx,dy,dz),g=q+ex;
    if(d<g){const f=(g-d)/(d||1);p.x+=dx*f;p.z+=dz*f;p.y+=Math.max(0,dy*f*.7)}
  }
};
// the clear water ends some way from the landmark: [its middle, all clear up to, over by], as in its calm() (MURK in game/graphics.js)
const CLEAR=[[BABYLON,260,450],[HARBOR,190,370],[ATLANTIS,285,440],[CARRIER,120,290],[GALLEON,110,270]];
function waterEnds(x,z,at,cold){
  let most=.02,b=null;
  for(const q of CLEAR){
    const k=q[0].calm(x,z);
    if(k>most){most=k;b=q}
  }
  if(!b)return;
  X.U.uClear.value.set(b[0].PLAN.at[0],b[0].PLAN.at[1],b[1],b[2]);
  X.U.uMurk.value=1/(1-(b[0]==CARRIER?.42*cold:b[0]==GALLEON?.4*most:.78*at))
}
/* ---------- what the maps are made from. They are drawn in js/game/chart.js (the big one) and js/game/minimap.js ---------- */
const MCOL=R.map(r=>col(r.map)),MSEA=col('#5fbfb4');
// one dot of a map picture: the colour of the region, lighter on slopes that rise to the east. Dots go left to right, st metres apart
let hWas=0,xWas=1e9;
api.shade=(x,z,st,d,o)=>{
  const q=Math.hypot(x,z);
  if(q>EDGE+14){d[o+3]=0;return}
  const h=hAt(x,z),s=Math.abs(x-xWas-st)<.01?(h-hWas)*.2/st:0;
  hWas=h;
  xWas=x;
  weigh(x,z);
  k1.setRGB(0,0,0);
  for(let r=0;r<6;r++){k1.r+=MCOL[r].r*W[r];k1.g+=MCOL[r].g*W[r];k1.b+=MCOL[r].b*W[r]}
  k1.lerp(MSEA,1-ss(100,150,q)).multiplyScalar(cl(.95+s+h*.007,.3,1.5)).convertLinearToSRGB();
  d[o]=k1.r*255;
  d[o+1]=k1.g*255;
  d[o+2]=k1.b*255;
  d[o+3]=255
};
api.marks=()=>X.marks();
// everything is open: dev mode, unless you asked to see the map as a player does
api.all=()=>!!(X.all&&X.all())&&!CHART.fogged;
const shown=k=>api.all()||seen.has(k);
// which region a spot belongs to: a number for api.R
api.kindAt=(x,z)=>top(weigh(x,z));
api.kindHere=()=>top(W); // the same, for the dot shade has just painted
api.ores=ORES;
// the squares you have explored, oldest first. api.saw goes up when another game is loaded, so the fog knows to start again
api.seen=()=>seen;
api.saw=0;
api.dump=()=>({seen:[...seen],low:4});api.load=d=>{seen=new Set(d&&d.seen||[]);cur=null;api.saw++};
api.pads=pads;
// for oases.js, which plants gardens in these squares
api.flatAt=(x,z)=>{const f=flat(x,z);return f?f[0]:0};
// have you been near this spot?
api.knows=(x,z)=>shown(Math.floor(x/CELL)+','+Math.floor(z/CELL));
api.sandy=(x,z)=>weigh(x,z)[0];
// how high up on a dune this is, 0 to 1. 0 in the valleys and everywhere else
api.dune=(x,z)=>{const k=duny(x,z,weigh(x,z));return k?k*DUNES.lip(x,z):0};
api.kit={firm,rollDown,sink,drawnAt,B,GEO,CELL,hs,place,geoOf,matOf,paint};
api.CORE=CORE;api.stats=()=>({chunks:chunks.size,cells:cells.size});
return api})();
