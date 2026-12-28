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
const no=(x,z,k=0)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(i,j,k),b=hs(i+1,j,k),c=hs(i,j+1,k),d=hs(i+1,j+1,k);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fb=(x,z,k=0)=>no(x,z,k)*.55+no(x*2.1+9,z*2.1,k)*.3+no(x*4.3,z*4.3+5,k)*.15;
// the home reef's own noise, so ground colours and edges line up exactly
const h1=(x,z)=>{const s=S(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},n1=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,z-j);return mix(mix(h1(i,j),h1(i+1,j),u),mix(h1(i,j+1),h1(i+1,j+1),u),v)},f1=(x,z)=>n1(x,z)*.55+n1(x*2.1+9,z*2.1)*.3+n1(x*4.3,z*4.3+5)*.15;
/* ---------- regions ---------- dir points from the middle of the map (x east, z south). grass 0..1, tint colours the water */
const ridge=v=>{v=1-Math.abs(v*2-1);return v*v};
const R=[
{id:'sands',name:'Long Sands',sub:'Miles of open floor. Good ground to build on.',dir:[-.52,.85],grass:.12,tint:[1.06,1.05,1],col:['#eddfb8','#d6be8e'],map:'#e6d29c',h:(x,z)=>fb(x*.011,z*.011,1)*9-3+1.1*S((x*.6+z)*.11+no(x*.03,z*.03,2)*5)*no(x*.02,z*.02,3)},
{id:'kelp',name:'The Tall Kelp',sub:'A forest that reaches for the light',dir:[-1,-.02],grass:.62,tint:[.74,1.06,.78],col:['#a3a77c','#6f8463'],map:'#5f8f4e',h:(x,z)=>fb(x*.019,z*.019,4)*13-12},
{id:'meadow',name:'Turtle Meadows',sub:'Soft hills of seagrass',dir:[-.3,-.95],grass:1.15,tint:[.95,1.07,.96],col:['#cdd0a2','#9db77e'],map:'#a8c96a',h:(x,z)=>fb(x*.013,z*.013,5)*15-7},
{id:'ember',name:'Ember Ridge',sub:'Warm rock, black sand and plenty of iron',dir:[.7,-.72],grass:0,tint:[1.22,.76,.66],col:['#75504a','#46353b'],map:'#8c4a3c',h:(x,z)=>{const a=ridge(fb(x*.013+3,z*.013,6));return-19+a*a*46+fb(x*.05,z*.05,7)*6}},
{id:'deep',name:'The Quiet Deep',sub:'Dark, still, and full of small lights',dir:[1,.1],grass:0,tint:[.5,.62,.95],col:['#40708c','#2c5272'],map:'#264d78',h:(x,z)=>{const c=Math.abs(fb(x*.0075+7,z*.0075,8)-.5);return-44-fb(x*.014,z*.014,9)*20-30*ss(.055,.012,c)}},
{id:'mesa',name:'Table Reefs',sub:'Flat-topped rock, stacked like steps',dir:[.45,.89],grass:.4,tint:[1.1,.95,.9],col:['#dba57c','#b56a4e'],map:'#cf8a62',h:(x,z)=>{const n=fb(x*.0145+20,z*.0145,10);return-24+17*ss(.43,.47,n)+13*ss(.545,.58,n)+9*ss(.65,.68,n)+fb(x*.05,z*.05,11)*2.4}}];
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
function weigh(x,z,out=W){const q=Math.hypot(x,z)||1,a=(fb(x*.008,z*.008,20)-.5)*1.25+swirl(x,z,q),c=C(a),s=S(a),X=(x*c-z*s)/q,Z=(x*s+z*c)/q;let t=0;for(let i=0;i<6;i++)t+=out[i]=Math.exp(13*(X*R[i].dir[0]+Z*R[i].dir[1]-1));for(let i=0;i<6;i++)out[i]/=t;return out}
const top=w=>{let b=0;for(let i=1;i<6;i++)if(w[i]>w[b])b=i;return b};
const regionAt=(x,z)=>Math.hypot(x,z)<HOME+30?null:R[top(weigh(x,z))];
const w2=new Float64Array(6),raw=(x,z)=>{weigh(x,z,w2);let h=0;for(let i=0;i<6;i++)if(w2[i]>.015)h+=w2[i]*R[i].h(x,z);return h+swell(x,z)};
/* ---------- level ground under the landmarks that lie far out ---------- */
const pads=Object.values(PLACES.list).filter(d=>Math.hypot(...d.at)>CORE).map(d=>d.own?{own:d.ground||ATLANTIS.ground,x:d.at[0],z:d.at[1],r:220,R:d.reach||300}:({x:d.at[0],z:d.at[1],r:d.r+3,R:d.r*1.8+16,y:raw(...d.at)}));
function pad(x,z,h){for(const p of pads){if(p.flat)continue;const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)>p.R||Math.abs(dz)>p.R)continue;if(p.own){h=p.own(x,z,h);continue}const f=1-ss(p.r,p.R,Math.hypot(dx,dz));if(f>0)h=mix(h,p.y+(no(x*.07,z*.07,43)-.5)*1.4,f)}return h}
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
const H=(x,z,h0)=>lower(x,z,heightBefore(x,z,h0));
function heightBefore(x,z,h0){const q=Math.hypot(x,z);if(q<=HOME)return h0;let h=raw(x,z);const f=clearing(x,z);if(f)h=mix(h,f[1].y+(no(x*.09,z*.09,40)-.5)*.5,f[0]);if(q>CORE){h=pad(x,z,h);const o=FLATS.near(x,z);if(o)h=mix(h,o[1].y+(no(x*.09,z*.09,40)-.5)*.5,o[0])}if(q>EDGE-22)h+=ss(EDGE-22,EDGE+46,q)*(50-Math.min(h,20)*.5)*(.7+.6*fb(x*.03,z*.03,41));return q<OUT?mix(h0,h,ss(HOME,OUT,q)):h}
const embers=clears.filter(c=>R[c.k].id=='ember'),vents=embers.filter(c=>c.old).slice(0,4).concat(embers.filter((c,i)=>!c.old&&i%3==0)).map(c=>({x:Math.round(c.x+c.r*.35),z:Math.round(c.z-c.r*.3)}));
// grass grows in thick patches with bare sand between, never as a thin sprinkle
const grass=(x,z,y,v)=>ss(.3,.52,lush(x,z,y,v)+(no(x*.45,z*.45,44)-.5)*.16)*cool(x,z)*(api.bare?api.bare(x,z):1);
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
const lush=(x,z,y,v)=>{const q=Math.hypot(x,z);if(q<HOME)return v;const c=ATLANTIS.lush(x,z);if(c>=0)return c;const c2=HARBOR.lush(x,z);if(c2>=0)return c2;const c3=BABYLON.lush(x,z);if(c3>=0)return c3;weigh(x,z);let g=0;for(let i=0;i<6;i++)g+=W[i]*R[i].grass;const f=flat(x,z);let n=ss(.62-g*.42,.8-g*.42,f1(x*.045+60,z*.045))*Math.min(1,g*1.1);if(g>.9)n=Math.max(n,.2+.78*no(x*.06,z*.06,42));if(f)n*=1-.72*f[0];n*=ss(-34,-20,y)*(1-ss(20,30,y))*CARRIER.lawn(x,z);return mix(v,n,ss(HOME,OUT-10,q))};

const api={H,heightBefore,R,regionAt,grass,homeGrass,turf,clears,vents,hot:vents,EDGE,air:false,region:null};let X=null,seen=new Set,cur=null,said=0,inView=0;
const col=c=>new T.Color(c),tmp=col('#fff');
/* ---------- plants and rocks ---------- */
const leafG=(L,w,n,cu)=>{const g=new T.PlaneGeometry(1,1,1,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=p.getY(i)+.5;p.setXYZ(i,u*w*Math.pow(S(Math.min(1,t+.08)*PI*.92),.7),t*L*C(cu*t*.6),t*t*L*cu*.7+S(t*11+u)*w*.35)}g.computeVertexNormals();return g};
const lump=(d,sd,sx,sy,sz)=>{const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,m={},key=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.66+n1(x*1.6+sd,z*1.6+y*2)*.55+n1(x*4+sd,z*4+y*4)*.2;p.setXYZ(i,x*f*sx,y*f*sy,z*f*sz)}g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const a=m[key(i)]||(m[key(i)]=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const a=m[key(i)],l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g};
// tall kelp. fine: 0 with plainer bladders and stems for further off, 1 the one near you
function tallkelp(k,fine){
  for(let q=0;q<3;q++){const a=q*2.1,X=S(a)*.5,Z=C(a)*.5,h=17+q*3;const pt=y=>[X*(1+y*.03)+S(y*.35+q)*.5,y,Z*(1+y*.03)+C(y*.29+q*2)*.5];for(let i=0;i<5;i++)k.st(pt(i*h/5-.4),pt((i+1)*h/5),.058,'#8d8a45',fine?5:3);const n=X_small?15:24;for(let i=0;i<n;i++){const y=1.4+(h-1.6)*i/n,b=i*2.4+q,p=pt(y);k.sp(.11,p[0]+S(b)*.14,y,p[2]+C(b)*.14,'#cdbb57',.08,1,1.5,1,fine?5:3);k.add(leafG(2.5-1*(i/n),.27,4,.7),'#ffffff',.05,k.m(p[0]+S(b)*.18,y+.05,p[2]+C(b)*.18,.8,b),X.kelpKind||19)}}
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
      k.add(g,(x,y,w)=>{const t=y/s,rib=.5+.5*C(Math.atan2(x,w)*7)*fine;return hue.copy(pale).lerp(deep,ss(-1.35,.15,t)*(fine?.7:.4)+rib*.3).lerp(cap,ss(.2,.5,t))},1.15,k.m(e[0],e[1]-s*.9,e[2],0,id),24)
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
 rock:{solid:.92,mk(k){k.add(CLIFFS.hew(X_small?2:4,3,[1.15,.85,1.02],16,1),'#ffffff',0,null,CLIFFS.ROCK)}},
 slab:{solid:.8,mk(k){k.add(CLIFFS.hew(X_small?2:3,8,[1.4,.46,1.15]),'#ffffff',0,null,CLIFFS.ROCK);k.add(CLIFFS.hew(2,5,[.75,.4,.85]),'#ffffff',0,k.m(.4,.42,-.15,0,.6),CLIFFS.ROCK)}},
 ...CLIFFS.B,
 basalt:{solid:1,mk(k){for(let i=0;i<19;i++){const a=i*2.4,r=Math.sqrt(i/19)*1.15,h=(2.9-r*1.7)*(.6+hs(i,2)*.7),g=new T.CylinderGeometry(.27,.29,h+1.5,6,1);k.add(g,(x,y,z)=>tmp.set('#ffffff').multiplyScalar(.7+hs(i,5)*.5),0,k.m(S(a)*r,(h-1.5)/2,C(a)*r,(hs(i,3)-.5)*.06,hs(i,4)*.4),8);if(i%5==2)k.cy(.2,.2,.05,S(a)*r,h/1+.02-.02,C(a)*r,'#ff7a35',.8,6)}}},
 table:{mk(k){for(const[x,y,z,r]of[[0,1.5,0,1.7],[1,2.3,.4,1.15],[-.8,.95,.6,1]]){k.cy(.14,.34,y+.1,x*.6,y/2-.05,z*.6,'#ffffff',0,9);const g=new T.LatheGeometry([[0,-.12],[r*.5,-.06],[r*.85,.04],[r,.12],[r*.95,.19],[r*.6,.13],[0,.06]].map(p=>new T.Vector2(...p)),X_small?16:28),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),q=Math.hypot(p.getX(i),p.getZ(i))/r,f=1+q*(.1*S(a*5+x)+.05*S(a*11));p.setXYZ(i,p.getX(i)*f,p.getY(i)+q*q*.08*S(a*7+z*4),p.getZ(i)*f)}g.computeVertexNormals();k.add(g,'#ffffff',.04,k.m(x,y,z),10)}}},
 lumen:{sway:.004,mk(k){glowtree(k,0)}},
 lumenfine:{sway:.004,mk(k){glowtree(k,1)}},
 whip:{sway:.02,mk(k){for(let i=0;i<9;i++){const a=i*2.4,h=1.6+hs(i,1)*1.9,q=.18+hs(i,2)*.3,p=t=>[S(a)*q*(1+t*1.6)+S(t*4+i)*.12,t*h,C(a)*q*(1+t*1.6)+C(t*3+i)*.12];for(let j=0;j<4;j++)k.st(p(j/4),p((j+1)/4),.024,'#ffffff',5,.08);k.sp(.035,...p(1),'#fff3df',.6,1,1.4,1,5)}}},
 pen:{sway:.03,mk(k){k.pipe([[0,-.1,0],[.05,.8,.05],[0,1.9,.3]],.045,'#e8c79a');for(let i=0;i<11;i++)for(const s of[-1,1]){const t=i/11,L=.62*S((t*.9+.1)*PI);k.add(leafG(L,.07,3,.5),(x,y)=>tmp.setScalar(.5+.6*cl(y/L,0,1)),.12,k.m(0,.5+t*1.35,.03+t*t*.25,.25,s*1.25,-s*.9),12)}}},
 breath:{mk(k){ // air plant: fat tubes that puff out bubbles
   for(const[x,z,h,r]of[[0,0,1.9,.42],[.62,.2,1.35,.32],[-.45,.5,1.1,.3],[-.1,-.6,1.5,.34],[.5,-.55,.85,.24]]){const g=new T.LatheGeometry([[r*1.05,-.3],[r*.85,h*.3],[r*.95,h*.7],[r*1.18,h],[r*1.02,h+.07],[r*.72,h-.03],[r*.6,h*.6],[0,h*.5]].map(p=>new T.Vector2(...p)),X_small?18:30);k.add(g,(X,y,Z)=>tmp.set('#d8f0ee').lerp(col('#2fa8a4'),ss(h*.2,h,y)).multiplyScalar(Math.hypot(X,Z)<r*.8&&y>h*.4&&y<h*.95?.5:1),.12,k.m(x,0,z,z*.12,0,-x*.12),10);k.to(r*1.08,.035,x*(1+h*.05),h+.03,z*(1+h*.05),'#5ff5e6',1,PI/2,0,TAU,26)}}}};
let X_small=false;
const POOL={ // [kind, how many in a 40 m square, size from, to, colours]
 sands:{big:[['rock',4,.5,2.6,['#a59d8c','#8f8a80']],['whip',3,.8,1.4,['#ff9d5c','#e8604a','#f2c14e']]],small:[['sea5',7,.8,1.6,['#ff7a3c','#e8443a','#ffb42e','#c0489a']],['clam',2,.7,1.2,['#e6d6b4']],['fern',4,.6,1.1,['#a5b85a']],['anem',2,.8,1.2,['#ff8fc0','#ffb27a']],['barrel',1,.6,1,['#c98a62']]]},
 kelp:{big:[['gkelp',24,.8,1.45,['#8c9e3d','#a3a83f','#6f8f3f']],['rock',4,.7,2.6,['#6f7d72','#5d6d68']]],small:[['fern',16,.8,1.7,['#7fa045','#5e8f45','#a3b04c']],['tubes',4,.8,1.3,['#e8503c']],['star',5,.8,1.3,['#ffb14d','#c86fd0']],['kelp',5,.7,1.1,['#8a9c3c']],['sea5',5,.8,1.4,['#e8734a','#c0489a']]]},
 meadow:{big:[['rock',2,.5,1.7,['#8f9c90','#a3a698']],['pen',12,.9,2,['#ffa3c0','#ffc56b','#d9a3ff']]],small:[['fern',18,.8,1.6,['#8fc04c','#b4cf5a']],['anem',6,.9,1.5,['#ff9fd0','#ffffff','#c7a3ff']],['frill',4,.8,1.4,['#ff9fb0','#ffd06b']],['sea5',6,.9,1.5,['#ff7f50','#ffd04d','#7f6fe0']],['clam',2,.8,1.4,['#e8dcc0']]]},
 ember:{big:[['basalt',9,.9,3.1,['#6a5c66','#574d5a','#75615f']],['rock',4,.6,2.4,['#5a4c52','#6e5552']]],small:[['tubes',12,1,2.1,['#ff5436','#ff7a45']],['glowg',5,.8,1.4,['#ff9a45']],['barn',5,1,1.8,['#b0a49c']],['frill',3,.8,1.4,['#d0603c']]]},
 deep:{big:[['lumen',13,.9,2.6,['#59f5e0','#7fb0ff','#b58cff','#8affb0']],['rock',4,.8,3.2,['#48607a','#3b5068']]],small:[['glowg',26,1.1,2.6,['#59f5e0','#7fb0ff','#c58cff']],['star',5,.9,1.5,['#8fb8e8','#d0a3ff']],['anem',4,1,1.7,['#7fd8ff','#b58cff']],['tubes',3,.9,1.5,['#e05a7a']]]},
 mesa:{big:[['slab',4,.9,3,['#c98a66','#b5704f','#d6a37c']],['table',8,.8,2.5,['#e0a35a','#cf6f7c','#7fb0a4','#b98ad0']],['whip',4,.8,1.5,['#ff6f8f','#ffb14d']]],small:[['frill',8,.8,1.6,['#ff8fa0','#ffb85c','#c79be8','#7fd0c0']],['anem',5,.8,1.4,['#ff8fc0','#ffd07a']],['fern',5,.7,1.2,['#a5b85a']],['barrel',2,.8,1.4,['#c77a5a','#a86a9a']],['star',4,.8,1.3,['#ffb14d','#ff6f61']]]}};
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
    paint(x,y,z,Math.hypot(dx,dz),k1);
    K.push(k1.r,k1.g,k1.b);
    M.push(0,27,0);
    const wild=ss(HOME,OUT,Math.hypot(x,z));
    U.push(gw[3]*wild,gw[4]*wild)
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
  const e=[];for(let i=0;i<=n;i++)e.push([id(i,0),0],[id(i,n),1],[id(0,i),2],[id(n,i),3]);const sk={};for(const[a,s]of e){const b=P.length/3;P.push(P[a*3],P[a*3+1]-(steep?5:1.6),P[a*3+2]);N.push(N[a*3],N[a*3+1],N[a*3+2]);K.push(K[a*3],K[a*3+1],K[a*3+2]);M.push(0,27,0);U.push(U[a*2],U[a*2+1]);(sk[s]||(sk[s]=[])).push([a,b])}for(const s in sk)for(let i=0;i<n;i++){const[a,b]=sk[s][i],[c,d]=sk[s][i+1];+s==0||+s==3?I.push(a,c,b,c,d,b):I.push(a,b,c,c,b,d)}
  const g=new T.BufferGeometry,f=(k,a,z)=>g.setAttribute(k,new T.Float32BufferAttribute(a,z));f('position',P,3);f('normal',N,3);f('color',K,3);f('mk',M,3);f('uv',U,2);g.setIndex(I);const o=new T.Mesh(g,X.mRock);o.receiveShadow=true;g.computeBoundingSphere();o.userData.n=n;o.userData.steep=steep/(n*n);return o}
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
const geoOf=id=>{if(!GEO[id]){const k=new X.Kit;(B[id]||PLACES.species[id]).mk(k,X_small);GEO[id]=CLIFFS.B[id]||id=='rock'||id=='slab'?X.weld(k.geo()):k.geo();GEO[id].computeBoundingSphere()}return GEO[id]},matOf=id=>{if(B[id]&&B[id].mat)return B[id].mat;const w=(B[id]||PLACES.species[id]).sway||0;return MAT[w]||(MAT[w]=X.wet(X.std({side:T.DoubleSide,envMapIntensity:.35}),w?{sway:w,wild:1}:{wild:1}))};
const O=new T.Object3D;
// Far squares of ground are drawn with fewer corners, which cuts the tops off peaks. sink() says how far below the real
// ground the one you see is at a spot, so rocks and plants can settle on it instead of hanging in the water
function sink(x,z){
  const c=chunks.get(Math.floor(x/CH)+','+Math.floor(z/CH)),g=c&&c.now;
  if(!g)return 0;
  const p=g.geometry.attributes.position.array,n=g.userData.n,u=(x/CH-Math.floor(x/CH))*n,v=(z/CH-Math.floor(z/CH))*n,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j;
  const q=j*(n+1)+i,y=(p[q*3+1]*(1-f)+p[q*3+4]*f)*(1-h)+(p[(q+n+1)*3+1]*(1-f)+p[(q+n+2)*3+1]*f)*h;
  return Math.max(0,hAt(x,z)-y-.12)
}
// ground square i,j now shows another version of itself: settle the four plant squares on it again
function settle(i,j){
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
    const off=X.taken(o.x,o.z,o.b);
    o.low=sink(o.x,o.z);
    O.position.set(o.x,o.y-o.low,o.z);
    O.rotation.set(o.rx||0,o.r,o.rz||0);
    O.scale.setScalar(off?0:o.s);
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
  X.scene.add(m)
}
function cell(i,j){const c={i,j,x:(i+.5)*CELL,z:(j+.5)*CELL,big:[],small:[],rocks:[],ore:[],on:false};const w=weigh(c.x,c.z,new Float64Array(6)),mn=X_small?.55:1;let sd=0;const rn=()=>hs(i*131+7,j*197+3,900+sd++);
  const put=(list,near)=>{const G={};for(let r=0;r<6;r++){if(w[r]<.08)continue;for(const[kd,n0,a,b,cs]of POOL[R[r].id][list]){const n=n0*w[r]*mn,cnt=Math.floor(n)+(rn()<n%1?1:0);for(let q=0;q<cnt;q++){const x=(i+rn())*CELL,z=(j+rn())*CELL,s=a+(b-a)*rn()*rn(),cc=cs[rn()*cs.length|0],ro=rn()*TAU,d=Math.hypot(x,z);if(d<118||d>EDGE+6||api.plot&&api.plot(x,z))continue;const f=flat(x,z);if(f&&f[0]>.25&&(list=='big'||rn()<.8))continue;const y=hAt(x,z),sl=Math.hypot(hAt(x+.8,z)-y,hAt(x,z+.8)-y)/.8;if(sl>(kd=='rock'||kd=='basalt'?1.6:.95))continue;const sol=(B[kd]||{}).solid;const o={x,y:y-(sol?s*.18:.05),z,s,r:ro,c:cc,b:s*(sol||kd=='table'?1.2:.4),rx:(rn()-.5)*.16,rz:(rn()-.5)*.16};(G[kd]||(G[kd]=[])).push(o);if(sol&&s*sol>.9)c.rocks.push({o,q:s*sol*(kd=='slab'?1.05:1),h:kd=='slab'?.5:kd=='basalt'?1.7:.85})}}}
    api.settle&&api.settle(c,G,list=='small');
    for(const kd in G){const g=geoOf(kd),a=G[kd],m=new T.InstancedMesh(g,matOf(kd),a.length);a.forEach((o,n)=>m.setColorAt(n,tmp.set(o.c).offsetHSL((rn()-.5)*.04,0,(rn()-.5)*.1)));const L={im:m,a,kd};m.userData.kd=kd;place(L);m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=list=='big'&&!X_small;c[list].push(L);X.scene.add(m);if((kd=='lumen'||kd=='gkelp')&&!X_small)closeup(c,m,a,kd+'fine')}};
  c.make=()=>{sd=0;c.rocks=[];put('big');sd=20000;cliff(c,rn);api.dress&&api.dress(c);c.on=true};c.grow=()=>{sd=5000;put('small');c.fine=true};
  // ore
  const d=Math.hypot(c.x,c.z);if(d>122&&d<EDGE-14){sd=9000;const k=top(w),n=1+(rn()<.62)+(rn()<.3);for(let q=0;q<n;q++){const x=(i+.1+.8*rn())*CELL,z=(j+.1+.8*rn())*CELL,y=hAt(x,z);if(Math.abs(hAt(x+1,z)-y)+Math.abs(hAt(x,z+1)-y)>1.4||Math.hypot(x,z)<118||DEPOSITS.at(x,z,2)||FLATS.lava(x,z)<1.5)continue;const P=ORES[R[k].id],o={k:P[rn()*P.length|0],x,z,y,s:.85+rn()*.75,r:rn()*TAU,hp:3,back:0,on:false,wild:1};c.ore.push(o);X.ores.L.push(o)}}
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
      const y=hAt(x,z),gx=(hAt(x+1.2,z)-hAt(x-1.2,z))/2.4,gz=(hAt(x,z+1.2)-hAt(x,z-1.2))/2.4,sl=Math.hypot(gx,gz)||1e-6;
      // a shelf needs wall above it, or it ends up balancing on the rim
      if(wall&&B[kd].solid&&hAt(x+gx/sl*1.6*s,z+gz/sl*1.6*s)-y<s*.7)continue;
      if(wall?sl<.8:sl>.5||hAt(x+gx/sl*5,z+gz/sl*5)-y<3.6)continue;
      if(all.some(o=>Math.hypot(o.x-x,o.z-z)<s*1.5+1.6))continue;
      left--;
      // half buried in the wall, facing away from it
      const o={x,y:y+(wall?.1:-.1)*s,z,s,r:Math.atan2(-gx,-gz)+(tilt-.5)*(wall?.5:6),c:cc,b:s,rx:wall?(tilt-.5)*.2:0,rz:(rn()-.5)*.24};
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
function drawOre(px,pz){const st=X.story();for(const k of['iron','sand','copper','glass']){if(!OM[k]){const q=new X.Kit;MODELS.ORE[k](q,false);const n=48,im=new T.InstancedMesh(q.geo(),X.mRock,n);im.frustumCulled=false;im.receiveShadow=true;X.scene.add(im);const h=new T.Points(X.haloGeo(Array.from({length:n},()=>[0,-900,0,X.RCOL[k],2.6])),X.mHalo);h.frustumCulled=false;X.scene.add(h);OM[k]={im,h,n}}const M=OM[k];let i=0;const pos=M.h.geometry.attributes.position;
    if(st)for(const c of cells.values()){if(Math.hypot(c.x-px,c.z-pz)>105){for(const o of c.ore)if(o.k==k)o.on=false;continue}for(const o of c.ore){if(o.k!=k)continue;o.on=o.hp>0&&i<M.n&&!X.taken(o.x,o.z,1)&&!PAINTED.solid(o.x,o.y+.6,o.z);if(!o.on)continue;O.position.set(o.x,o.y-.08,o.z);O.rotation.set(0,o.r,0);O.scale.setScalar(o.s*(.55+.15*o.hp));O.updateMatrix();M.im.setMatrixAt(i,O.matrix);pos.setXYZ(i,o.x,o.y+.7*o.s,o.z);i++}}
    for(let q=i;q<M.n;q++)pos.setY(q,-900);pos.needsUpdate=true;M.im.count=i;M.im.instanceMatrix.needsUpdate=true;M.im.visible=M.h.visible=i>0}oreDirty=false}
/* ---------- grass that follows you: a small height picture, redrawn a few rows at a time ---------- */
const GN=101,GS=1.6;let gA=null,gB=null,gj=null;
const gtex=()=>{const d=new Uint16Array(GN*GN*2),t=new T.DataTexture(d,GN,GN,T.RGFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;return{d,t,x:1e9,z:1e9}};
function lawn(p){const U=X.U,home=Math.hypot(p.x,p.z)<104;if(home){if(U.uH.value!=X.ground2.tex){U.uH.value=X.ground2.tex;U.uG.value.set(0,0,320,201)}gj=null;return}
  if(!gA){gA=gtex();gB=gtex()}const act=U.uH.value==gA.t?gA:U.uH.value==gB.t?gB:null;if(!gj&&(!act||Math.hypot(p.x-act.x,p.z-act.z)>22||api.redo)){api.redo=false;gj={b:act==gA?gB:gA,j:0};gj.b.x=Math.round(p.x/GS)*GS;gj.b.z=Math.round(p.z/GS)*GS}
  if(gj){const F=T.DataUtils.toHalfFloat,b=gj.b;for(let r=0;r<(act?5:GN)&&gj.j<GN;r++,gj.j++)for(let i=0;i<GN;i++){const x=b.x+(i-(GN-1)/2)*GS,z=b.z+(gj.j-(GN-1)/2)*GS,y=hAt(x,z)+(n1(x*.6,z*.6)-.5)*.25,q=(gj.j*GN+i)*2;let v=grass(x,z,y,homeGrass(x,z,y));if(X.bareAt(x,z))v=0;b.d[q]=F(y);b.d[q+1]=F(v*PLACES.bare(x,z))}if(gj.j>=GN){b.t.needsUpdate=true;U.uH.value=b.t;U.uG.value.set(b.x,b.z,(GN-1)*GS,GN);gj=null}}}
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
  api.breath=clears.map((c,i)=>{const a=Math.atan2(c.x,c.z)+(hs(c.i,c.j,50)-.5)*2.4,x=c.x+S(a)*c.r*.95,z=c.z+C(a)*c.r*.95;return{x,z,y:hAt(x,z),s:1.25+hs(c.i,c.j,51)*.5}});api.breath.push(...FLATS.air.map((b,i)=>({...b,y:hAt(b.x,b.z),s:1.4+i%2*.3})));airM=new T.InstancedMesh(geoOf('breath'),matOf('breath'),AIRN);airM.count=0;
  const white=new T.Color('#ffffff');for(let i=0;i<AIRN;i++)airM.setColorAt(i,white);
  airM.frustumCulled=false;airM.castShadow=!X_small;airM.receiveShadow=true;ctx.scene.add(airM);
  const h=new T.Points(ctx.haloGeo(api.breath.map(b=>[b.x,b.y+2.3*b.s,b.z,'#5ff5e6',9])),ctx.mHalo);ctx.scene.add(h);mapUI()};
api.tidy=()=>{for(const c of cells.values()){c.big.forEach(place);c.small.forEach(place)}oreDirty=true;api.redo=true};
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
api.update=(dt,t,p,o)=>{const x=p.x,z=p.z,FAR=X_small?165:235,HI=X_small?70:118;let made=0;
  // ground
  const ci=Math.floor(x/CH),cj=Math.floor(z/CH),n=Math.ceil(FAR/CH);const want=[];for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){if(i>=-2&&i<2&&j>=-2&&j<2)continue;const dx=Math.max(i*CH-x,0,x-(i+1)*CH),dz=Math.max(j*CH-z,0,z-(j+1)*CH),d=Math.hypot(dx,dz);if(d<FAR&&Math.hypot((i+.5)*CH,(j+.5)*CH)<EDGE+100)want.push([d,i,j])}want.sort((a,b)=>a[0]-b[0]);const keep=new Set;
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
  for(let i=a-q;i<=a+q;i++)for(let j=b-q;j<=b+q;j++){const X0=(i+.5)*CELL,Z0=(j+.5)*CELL,d=Math.hypot(X0-x,Z0-z),r=Math.hypot(X0,Z0);if(d>BIG||r<40||r>EDGE+30)continue;const id=i+','+j;let c=cells.get(id);if(!c){if(mk>=lim)continue;c=cell(i,j);cells.set(id,c);oreDirty=true}if(!c.on){if(mk>=lim)continue;c.make();mk++}if(d<SM&&!c.fine&&mk<lim){c.grow();mk++}if(d<44)near.push(c);const sv=d<SM+10,far=d>(X_small?60:95),lv=X.level();for(const L of c.big){if(L.far<1e9)L.im.visible=d<L.far*(lv>2?.6:1);if(L.near)L.im.visible=d>=L.near*(lv>2?.6:1);if(CLIFFS.B[L.kd])L.im.count=lv>2?Math.ceil(L.a.length*(far?.4:.7)):L.a.length}for(const L of c.small)L.im.visible=sv}
  for(const c of cells.values()){const d=Math.hypot(c.x-x,c.z-z);if(c.on&&d>BIG+34){drop(c,'big');drop(c,'small');c.on=c.fine=false}else if(c.fine&&d>SM+60){drop(c,'small');c.fine=false}}
  const mv=Math.hypot(x-(api.ox??1e9),z-(api.oz??1e9))>18;if(oreDirty||mv){api.ox=x;api.oz=z;drawOre(x,z);drawAir(x,z);if(cells.size>220)forget(x,z)}
  lawn(p);
  // the water takes on the mood of the place
  const r=Math.hypot(x,z),cold=o.on?CARRIER.calm(x,z)*(1-FLATS.calm(x,z)):0,k=ss(112,190,r)*(o.on?1:0)*(1-cold);weigh(x,z);let R0=0,G0=0,B0=0;for(let i=0;i<6;i++){R0+=W[i]*R[i].tint[0];G0+=W[i]*R[i].tint[1];B0+=W[i]*R[i].tint[2]}const port=o.on?Math.max(HARBOR.calm(x,z),BABYLON.calm(x,z)):0,at=o.on?Math.max(ATLANTIS.calm(x,z),port):0,dk=o.on?mix(mix(1,.2,ss(-22,-66,p.y)),1,at*.8):1,tr=mix(1,R0,k*(1-at))*dk,tg=mix(1,G0,k*(1-at))*mix(1,dk,.95),tb=mix(1,B0,k*(1-at*.4))*mix(1,dk,.85);mood(k);if(at>0)(port>0?lagoon:haven)(at);if(cold>0)chill(cold);for(const c of[X.scene.fog.color,X.U.uFog.value,X.U.uTop.value,X.U.uDeep.value]){const l=LUM(c)*lean;c.r=mix(c.r,sea.r*l,sea.a);c.g=mix(c.g,sea.g*l,sea.a);c.b=mix(c.b,sea.b*l,sea.a);c.r*=tr;c.g*=tg;c.b*=tb}if(at>0){X.sun.color.lerp(GILT,at*.6);X.sun.intensity*=1+.5*at;for(const c of[X.scene.fog.color,X.U.uFog.value,X.U.uTop.value,X.U.uDeep.value])c.multiplyScalar(1-.4*at)}if(dk<1){X.U.uGlow.value*=1+(1-dk)*1.3;X.sun.intensity*=mix(1,dk,.85);X.hemi.intensity*=mix(1,dk,.6);X.U.uSun.value*=dk}if(k>0)X.scene.fog.density*=(1+k*(W[1]*.7+W[4]*.35)*(1-at))*(1-.78*at)*(1-.4*(o.on?GALLEON.calm(x,z):0));if(cold>0)X.scene.fog.density*=1-.42*cold;
  // fish and jellies move with you once you are far from home
  if(o.on&&r>120&&X.schools&&(inView-=dt)<0){inView=1.5;for(const s of X.schools)if(Math.hypot((s.x??s.cx)-x,(s.z??s.cz)-z)>s.R+85){const a=Math.random()*TAU;s.cx=x+S(a)*(s.R+38);s.cz=z+C(a)*(s.R+38);s.x=s.z=null;s.y=Math.max(p.y-4,hAt(s.cx,s.cz)+7)+Math.random()*9}for(const s of X.jelly){if(Math.hypot(s.x-x,s.z-z)>95){const a=Math.random()*TAU,d=50+Math.random()*30;s.x=x+S(a)*d;s.z=z+C(a)*d;s.y=hAt(s.x,s.z)+8+Math.random()*16}}}
  // air plants
  api.air=false;if(o.on)for(const b of api.breath){const d=Math.hypot(b.x-x,b.z-z);if(d>70)continue;if(Math.random()<dt*7)X.bubble(b.x,b.y+2*b.s,b.z,1,.4);if(d<3.4&&p.y<b.y+7)api.air=true}
  // what have we found
  let ev=null;if(o.on&&!o.film){const i=Math.floor(x/CELL),j=Math.floor(z/CELL),s0=seen.size;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a*a+b*b<6)seen.add((i+a)+','+(j+b));if(seen.size!=s0)api.dirty=true;const g=r<128?-1:top(W);said-=dt;if(g!=cur&&(g<0||W[g]>.62)&&said<0&&ATLANTIS.near(x,z)<.2){const was=cur;cur=g;if(g>=0){said=7;ev={region:R[g]};api.region=R[g].id}else api.region=was==null?null:'home'}}
  if(api.open)drawMap(p,o.yaw||0);else bake(1);return ev};
const e3=new T.Vector3;
api.push=(p,ex=.5)=>{for(const c of near)for(const{o,q,h}of c.rocks){if(o.off)continue;const dx=p.x-o.x,dy=(p.y-o.y+(o.low||0))/h,dz=p.z-o.z,d=Math.hypot(dx,dy,dz),g=q+ex;if(d<g){const f=(g-d)/(d||1);p.x+=dx*f;p.z+=dz*f;p.y+=Math.max(0,dy*f*.7)}}};
/* ---------- the map ---------- */
const MR=EDGE+30,NEAR=330,MC=Math.ceil(MR/CELL);
let mc=null,mpx=0,el=null,cx=null,VR=NEAR,want=NEAR,fogC=null,fogK='',names=[],namesK='';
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
// the picture of the sea floor is painted a little each frame, for at most ms milliseconds
function bake(ms){
  if(mc&&mc.done)return;
  if(!mc){
    mc=document.createElement('canvas');mc.n=X_small?220:300;mc.width=mc.height=mc.n;
    mc.x=mc.getContext('2d');mc.im=mc.x.createImageData(mc.n,mc.n)
  }
  const n=mc.n,st=2*MR/n,d=mc.im.data,t0=performance.now();
  for(;mpx<n*n;mpx++){
    if(mpx%16==0&&performance.now()-t0>ms)break;
    api.shade((mpx%n+.5)*st-MR,((mpx/n|0)+.5)*st-MR,st,d,mpx*4)
  }
  mc.done=mpx>=n*n;
  if(mc.done||api.open)mc.x.putImageData(mc.im,0,0)
}
// one dot for each square not seen yet, stretched over the map so its edges come out soft
function fogOf(){
  const key=seen.size+'|'+!!(X.all&&X.all());
  if(fogC&&fogK==key)return;
  fogK=key;
  fogC=fogC||document.createElement('canvas');
  fogC.width=fogC.height=MC*2;
  const g=fogC.getContext('2d');
  g.fillStyle='#0b3646';
  for(let i=-MC;i<MC;i++)for(let j=-MC;j<MC;j++)if(!shown(i+','+j)&&Math.hypot((i+.5)*CELL,(j+.5)*CELL)>118)g.fillRect(i+MC,j+MC,1,1)
}
// a name for each patch of a region you have seen, at the square nearest its middle
let kinds=null;
function nameOf(){
  if(namesK==fogK)return;
  namesK=fogK;
  names=[];
  const N=MC*2,done=new Uint8Array(N*N);
  if(!kinds){
    kinds=new Int8Array(N*N).fill(-1);
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      const x=(i-MC+.5)*CELL,z=(j-MC+.5)*CELL,q=Math.hypot(x,z);
      if(q>150&&q<EDGE)kinds[i*N+j]=top(weigh(x,z))
    }
  }
  const ok=(i,j)=>kinds[i*N+j]>=0&&!done[i*N+j]&&shown((i-MC)+','+(j-MC));
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    if(!ok(i,j))continue;
    const k=kinds[i*N+j],L=[[i,j]];
    done[i*N+j]=1;
    for(let q=0;q<L.length;q++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const u=L[q][0]+a,v=L[q][1]+b;
      if(u>=0&&v>=0&&u<N&&v<N&&ok(u,v)&&kinds[u*N+v]==k){done[u*N+v]=1;L.push([u,v])}
    }
    if(L.length<4)continue;
    const mx=L.reduce((s,c)=>s+c[0],0)/L.length,mz=L.reduce((s,c)=>s+c[1],0)/L.length;
    const m=L.reduce((a,b)=>Math.hypot(a[0]-mx,a[1]-mz)<=Math.hypot(b[0]-mx,b[1]-mz)?a:b);
    names.push({x:(m[0]-MC+.5)*CELL,z:(m[1]-MC+.5)*CELL,n:L.length,name:R[k].name})
  }
  names.sort((a,b)=>b.n-a.n)
}
function mapUI(){const st=document.createElement('style');st.textContent='#wmap{position:fixed;inset:0;z-index:6;display:grid;place-items:center;background:#03202ce0}#wmap canvas{position:static;width:min(94vw,calc(100dvh - 90px));height:auto;aspect-ratio:1;touch-action:none}#wmapZ{left:12px}#wmapX{right:12px}#wmapX,#wmapZ{position:absolute;top:12px;padding:0 18px}';document.head.append(st);
  el=document.createElement('div');el.id='wmap';el.hidden=true;el.innerHTML='<canvas aria-label="Map of the sea"></canvas><button id="wmapZ" class="steel"></button><button id="wmapX" class="steel">Close</button>';document.body.append(el);cx=el.firstChild.getContext('2d');el.lastChild.onclick=()=>api.toggle(false);
  const zb=el.children[1];api.zoom=v=>{want=cl(v,NEAR,MR);zb.textContent=want>NEAR*2?'Around me':'Whole sea'};api.zoom(NEAR);zb.onclick=()=>api.zoom(want>NEAR*2?NEAR:MR);
  el.addEventListener('wheel',e=>{e.preventDefault();api.zoom(want*Math.exp(e.deltaY*.0015))},{passive:false});
  const b=document.createElement('button');b.className='ico';b.id='bMap';b.setAttribute('aria-label','Open the map');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 6.500l6-2.500 6 2.500 6-2.500v13.500l-6 2.500-6-2.500-6 2.500zM9 4v13.500M15 6.500V20"/></svg>';b.onclick=()=>{api.toggle();b.blur()};const sd=document.getElementById('side');sd&&sd.append(b);
  addEventListener('keydown',e=>{if(e.code=='KeyM'&&!e.repeat&&!document.body.classList.contains('menu'))api.toggle();if(e.code=='Escape'&&api.open)api.toggle(false)})}
api.toggle=v=>{api.open=v??!api.open;if(typeof SOUND!='undefined')SOUND.play('map');el.hidden=!api.open;if(api.open&&document.pointerLockElement)document.exitPointerLock()};
const shown=k=>X.all&&X.all()||seen.has(k);
function drawMap(p,yaw){
  bake(14);fogOf();nameOf();
  const dpr=Math.min(devicePixelRatio||1,2),c=el.firstChild,w=Math.round(c.clientWidth*dpr);
  if(!w)return;
  if(c.width!=w)c.width=c.height=w;
  // zooming out slides from the player to the middle of the sea
  VR=Math.abs(want-VR)<2?want:mix(VR,want,.2);
  const u=1-cl((VR-NEAR)/(MR-NEAR),0,1),mx=p.x*u,mz=p.z*u,g=cx,f=w/(VR*2),X0=x=>(x-mx+VR)*f,Z0=z=>(z-mz+VR)*f;
  api.spot=(x,z)=>[X0(x)/w,Z0(z)/w]; // where a place is on the map, 0 to 1
  g.clearRect(0,0,w,w);
  g.save();
  g.beginPath();g.arc(w/2,w/2,w/2-2*dpr,0,TAU);g.clip();
  g.fillStyle='#062733';g.fillRect(0,0,w,w);
  g.beginPath();g.arc(X0(0),Z0(0),EDGE*f,0,TAU);g.clip();
  g.fillStyle='#0b3646';g.fillRect(0,0,w,w);
  g.imageSmoothingEnabled=true;
  g.drawImage(mc,X0(-MR),Z0(-MR),2*MR*f,2*MR*f);
  g.drawImage(fogC,X0(-MC*CELL),Z0(-MC*CELL),2*MC*CELL*f,2*MC*CELL*f);
  g.restore();
  g.lineWidth=2.5*dpr;g.strokeStyle='#8fd8d4';g.beginPath();g.arc(w/2,w/2,w/2-2*dpr,0,TAU);g.stroke();
  g.textAlign='center';
  const fs=Math.max(12*dpr,w*.021);
  const txt=(s,x,y,c='#fff',b=600)=>{
    g.font=`${b} ${fs}px Saira,"Segoe UI",sans-serif`;g.lineWidth=fs*.28;g.strokeStyle='#04212ccc';g.lineJoin='round';
    g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)
  };
  // keep region names clear of the names of places
  const M=X.marks(),said=M.filter(m=>m.n).map(m=>[X0(m.x),Z0(m.z)-fs]);
  for(const q of names){
    const x=cl(X0(q.x),fs*4,w-fs*4),y=Z0(q.z);
    if(y<fs*3||y>w-fs||Math.hypot(X0(q.x)-w/2,y-w/2)>w*.47||q.n*(CELL*f)**2<fs*fs*20)continue;
    if(said.some(s=>Math.abs(s[0]-x)<fs*8&&Math.abs(s[1]-y)<fs*1.6))continue;
    said.push([x,y]);txt(q.name,x,y,'#fff',700)
  }
  const tags=[],pin=(x,z,c,s,n)=>{if(Math.hypot(X0(x)-w/2,Z0(z)-w/2)>w*.49)return;g.fillStyle=c;g.strokeStyle='#04212c';g.lineWidth=1.5*dpr;g.beginPath();g.arc(X0(x),Z0(z),s*dpr,0,TAU);g.fill();g.stroke();if(n){
    // try above, below, then further out, so close neighbours don't write over each other
    const X1=cl(X0(x),fs*4,w-fs*4),Y1=Z0(z);g.font=`600 ${fs}px Saira,"Segoe UI",sans-serif`;const hw=g.measureText(n).width/2+fs*.2,up=s*dpr+fs*.45,dn=s*dpr+fs*1.05;
    const y=[-up,dn,-up-fs*1.1,dn+fs*1.1,-up-fs*2.2,dn+fs*2.2].map(o=>Y1+o).find(y=>!tags.some(t=>Math.abs(t[0]-X1)<t[2]+hw&&Math.abs(t[1]-y)<fs*1.05))??Y1-up;tags.push([X1,y,hw]);txt(n,X1,y)}};
  for(const m of M)pin(m.x,m.z,m.c||'#f3faf8',m.s||4,m.n);if(VR<NEAR*2)for(const b of api.breath)if(shown(Math.floor(b.x/CELL)+','+Math.floor(b.z/CELL)))pin(b.x,b.z,'#5ff5e6',2.6);
  g.save();g.translate(X0(p.x),Z0(p.z));g.rotate(-yaw);g.fillStyle='#ff5a36';g.strokeStyle='#fff';g.lineWidth=2*dpr;const s=9*dpr;g.beginPath();g.moveTo(0,-s);g.lineTo(s*.75,s*.8);g.lineTo(0,s*.35);g.lineTo(-s*.75,s*.8);g.closePath();g.fill();g.stroke();g.restore();txt('N',w/2,fs*1.5,'#bfeeea',700)}
api.dump=()=>({seen:[...seen],low:1});api.load=d=>{seen=new Set(d&&d.seen||[]);cur=null};
api.pads=pads;
// for oases.js, which plants gardens in these squares
api.flatAt=(x,z)=>{const f=flat(x,z);return f?f[0]:0};
// have you been near this spot?
api.knows=(x,z)=>shown(Math.floor(x/CELL)+','+Math.floor(z/CELL));
api.sandy=(x,z)=>weigh(x,z)[0];
api.kit={B,GEO,CELL,hs,place,geoOf,matOf,paint};
api.CORE=CORE;api.stats=()=>({chunks:chunks.size,cells:cells.size});
return api})();
