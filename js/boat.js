/* The boat you start on: an old wooden cruiser at anchor, with a little home below deck.
   The bow is +z, +x is the left side when you face the bow, and y = 0 is the waterline. js/game/boat.js floats it and walks you round it.
   Above: the open deck at the back with the wheel, workbench and supply crate, walkways past the cabin, and the front deck.
   Below, down four steps: kitchen on the left, dinette on the right, bed in the bow.
   hull(z,y) is half the width of the hull; the same sum is in js/surface.js, which keeps the sea out of it. */
const BOAT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const{Kit,hash,blade,C:{COR,TEA,YEL}}=MODELS,{pill,cush,mug}=ROOMS.bits,{rb,cap,tip,pot,greens,hollow,knob,maker,helmet,lamplight}=POD.bits;
const NAVY='#1d4654',CREAM='#f3ead6',WHITE='#f4f1e8',TEAK='#b98a5a',OAK='#b98350',WAL='#80502f',BRASS='#d9a441',CHROME='#c3cdd0',DARK='#26343a',LINEN='#e9dfcb',SAGE='#7d9a86',BRICK='#c4623f',OCHRE='#dd9b45',WARM='#ffdfa8',GLOW='#ffc56b',ROPE='#cdb588',HULL='#10243d',KEELC='#22313f',FIN='#2d3f4e',LINE='#d2212e',TINT='#0d1820',SNOW='#f7f8f6';

/* ---------- the lines of the hull ---------- */
const KEEL=-1.15,BACK=-6.2,SOLE=.5,LOW=-.45,DOORZ=-2.5,FWD=4.7; // deck at the back, floor below, where the cabin starts and ends
const full=y=>Math.pow(cl((y-KEEL)/1.9,0,1.4),.28),nose=y=>6.25+1.15*cl((y-KEEL)/2.4,0,1.1);
const prof=u=>u<.45?1-.1*((.45-u)/.45)**2:Math.pow(Math.max(0,1-((u-.45)/.55)**2.4),.9);
const BEAM=2.5; // half the width. hullW in js/surface.js must match
const hull=(z,y)=>BEAM*full(y)*prof(cl((z-BACK)/(nose(y)-BACK),0,1));
const sheer=z=>z>0?.96+.62*(z/7.4)**2:.96+.1*(z/6.2)**2,deck=z=>sheer(z)-.13;
const side=z=>Math.min(1.84,hull(z,deck(z))-.62),top=z=>1.74-.03*Math.max(0,z);     // the cabin's side walls and roof
const wallX=(z,y)=>side(z)-.08*(y-deck(z)),front=y=>FWD-.45*cl(y-.9,0,1);

/* ---------- building blocks ---------- */
// a surface from a formula: f(u,v) gives a point, u and v run from 0 to 1. s turns it to face the other way
function sheet(k,f,nu,nv,c,kind,s=1){
  const p=[],q=[],ix=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));q.push(i/nu,j/nv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;
    s>0?ix.push(a,b,e,a,e,d):ix.push(a,e,b,a,d,e)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(q,2));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g,c,0,null,kind)
}
const rr=(P,w,h,r,x=0,y=0)=>{
  const a=w/2-r,b=h/2-r;
  P.moveTo(x+a,y-h/2);
  P.absarc(x+a,y-b,r,-PI/2,0);
  P.absarc(x+a,y+b,r,0,PI/2);
  P.absarc(x-a,y+b,r,PI/2,PI);
  P.absarc(x-a,y-b,r,PI,PI*1.5);
  P.closePath();
  return P
};
// a wall with a rounded window in it. at(s,y) turns a place along the wall into a point
function pane(k,at,s0,s1,y0,y1,h,c,kind,s){
  const P=new T.Shape,n=10,mx=(s0+s1)/2,L=[];
  for(let i=0;i<=n;i++)L.push([mix(s0,s1,i/n),y0(mix(s0,s1,i/n))]);
  for(let i=n;i>=0;i--)L.push([mix(s0,s1,i/n),y1(mix(s0,s1,i/n))]);
  L.forEach((q,i)=>i?P.lineTo(...q):P.moveTo(...q));
  P.holes.push(rr(new T.Path,h.w,h.h,h.r,mx,h.y));
  const g=new T.ShapeGeometry(P,7);
  bend(g,at,s);
  k.add(g,c,0,null,kind)
}
function bend(g,at,s=1){
  const p=g.attributes.position,ix=g.index.array;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...at(p.getX(i),p.getY(i)));
  const a=V(),b=V(),e=V(),m=V();
  // earcut's triangles all wind the same way; turn them over if they face away from where s says
  a.fromBufferAttribute(p,ix[0]);b.fromBufferAttribute(p,ix[1]);e.fromBufferAttribute(p,ix[2]);
  m.crossVectors(b.sub(a),e.sub(a));
  if(m.dot(s)<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  g.computeVertexNormals()
}
const outline=(h,mx,grow=0)=>rr(new T.Path,h.w+grow*2,h.h+grow*2,h.r+grow,mx,h.y).getPoints(5).slice(0,-1);
// window trim: a tube round the edge, and the depth of the wall
function casing(k,at,mx,h,c,s){
  const L=[[-.006,-.014],[-.004,.02],[.008,.028],[.046,.028],[.056,.018],[.056,0]],P=L.map(([g,o])=>outline(h,mx,g).map(q=>{const a=at(q.x,q.y);return[a[0]-s*o,a[1],a[2]]})),n=P[0].length;
  sheet(k,(u,v)=>{const j=v*(L.length-1),a=Math.floor(j),w=j-a,i=Math.round(u*n)%n,A=P[a][i],B=P[Math.min(a+1,L.length-1)][i];return A.map((q,m)=>mix(q,B[m],w))},n,L.length-1,c,29,-s)
}
function trim(k,at,mx,h,r,c,grow){
  const P=outline(h,mx,grow).map(q=>V(...at(q.x,q.y)));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P,true,'centripetal'),P.length*2,r,7,true),c,0,null,29)
}
function reveal(k,at0,at1,mx,h,c){
  const P=outline(h,mx);
  for(const s of[1,-1])sheet(k,(u,v)=>{const q=P[Math.round(u*P.length)%P.length];return(v?at1:at0)(q.x,q.y)},P.length,1,c,15,s)
}
const both=f=>{for(const s of[1,-1])f(s)};
// a sheet that finds out by itself which way round it goes: dir is where its front looks
function skin(k,f,nu,nv,c,kind,dir){
  const p=V(...f(.5,.5)),a=V(...f(.51,.5)).sub(p),b=V(...f(.5,.51)).sub(p);
  sheet(k,f,nu,nv,c,kind,a.cross(b).dot(V(...dir))<0?-1:1)
}
// narrow boards side by side with a dark gap between them. f(u,v,o): v runs across the boards, o is how far out of the wall
function boards(k,f,n,nu,c,dir,gap=.05,out=.007){
  skin(k,(u,v)=>f(u,v,0),nu,n,'#a3967a',0,dir);
  for(let i=0;i<n;i++)skin(k,(u,v)=>f(u,(i+gap+v*(1-gap*2))/n,out),nu,1,c,0,dir)
}
// a box with enough corners on it to hold soft shadows
function slab(k,w,h,d,x,y,z,c,kind=0){
  const n=q=>Math.max(1,Math.round(q/.11));
  k.add(new T.BoxGeometry(w,h,d,n(w),n(h),n(d)),c,0,k.m(x,y,z),kind)
}
// a loose pillow: plump in the middle, thin at the seam, with four pointed corners
function pillow(k,w,h,d,x,y,z,c,rx=0,ry=0,rz=0){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz));
  const f=q=>(u,v)=>{const a=u*2-1,b=v*2-1;return[a*w/2*(1-.09*(1-b*b)),q*h/2*Math.pow(Math.max(0,(1-a**4)*(1-b**4)),.55),b*d/2*(1-.09*(1-a*a))]};
  both(q=>skin(k,f(q),12,10,c,17,[0,q,0]));
  k.o=o
}
// a cupboard door with a raised frame, standing in x and y and facing +z
function door(k,w,h,x,y,z,c,c2){
  const t=.05;
  k.bx(w-.01,h-.01,.014,x,y,z,c2,0,0,0,0,0);
  both(s=>{k.bx(t,h,.026,x+s*(w-t)/2,y,z+.004,c,0,0,0,0,0);k.bx(w-t*2,t,.026,x,y+s*(h-t)/2,z+.004,c,0,0,0,0,0)})
}
const dry=(k,f)=>{const o=k.indoor;k.indoor=true;f();k.indoor=o}; // no algae or ripples of light on it
const rope=(k,x,y,z,r,n,c=ROPE)=>{for(let i=0;i<n;i++)k.to(r-(i%3)*.035,.026,x+hash(i,3)*.02,y+.026+Math.floor(i/3)*.045,z,c,0,PI/2,i,TAU,26)};

/* ---------- windows: middle along the side, and size ---------- */
const WINS=[[-1.1,.4],[.4,1.9],[2.2,3.3]].map(([a,b])=>({a,b,m:(a+b)/2,h:{w:(b-a)-.36,h:.48,r:.13,y:1.28}}));

function shell(k){
  // smooth painted sides, a white band along the top, and a red line that climbs towards the bow
  const at=(u,t,s,o=0)=>{
    const z0=mix(BACK,7.35,u),y=mix(-.1,sheer(z0),t),z=mix(BACK,nose(y),u);
    return[s*(hull(z,y)+o),y,z]
  };
  const W=.86,low=(u,y,o=0)=>{const z=mix(BACK,nose(y),u);return[hull(z,y)+o,y,z]},red=u=>.25+.17*u*u;
  both(s=>{
    const on=(q)=>[s*q[0],q[1],q[2]];
    sheet(k,(u,v)=>at(u,v*W,s),60,14,HULL,0,-s);
    sheet(k,(u,v)=>at(u,mix(W,1,v),s,.022),60,2,SNOW,0,-s);
    sheet(k,(u,v)=>at(u,W,s,.022*v),60,1,SNOW,0,s);
    sheet(k,(u,v)=>on(low(u,red(u)+.075*v,.007)),60,1,LINE,21,-s);
    sheet(k,(u,v)=>on(low(u,KEEL+(-.1-KEEL)*v*v)),46,12,KEELC,0,-s);
    // a steel strip to rub against the dock, and the white top edge
    for(const[t,r,c,g]of[[W,.017,CHROME,2],[1,.04,SNOW,21]])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:22},(_,i)=>V(...at(i/21,t,s,.025)))),60,r,7),c,0,null,g);
    sheet(k,(u,v)=>{const z=mix(BACK,7.15,u),x=hull(z,sheer(z));return[s*mix(Math.max(0,x-.13),x+.04,v),sheer(z)+.03,z]},46,1,SNOW,0,s);
    // two oval portholes near the bow
    k.fine(()=>{for(const z of[3.7,4.75]){
      const y=.58+.1*(z-3.7),x=hull(z,y),hz=(hull(z+.05,y)-hull(z-.05,y))/.1,hy=(hull(z,y+.05)-hull(z,y-.05))/.1;
      tip(k,s*(x+.006),y,z,Math.atan2(hy,Math.hypot(1,hz)),s*Math.atan2(1,-hz),()=>{
        k.add(new T.SphereGeometry(1,28,8),TINT,0,k.m(0,0,0,0,0,0,.2,.085,.012),21);
        k.add(new T.TorusGeometry(.1,.016,10,40),CHROME,0,k.m(0,0,.004,0,0,0,2.05,.9,1),2)
      })
    }})
  });
  // the flat back, with a gate in it
  const GATE=[.5,1.36],Yb=z=>sheer(z);
  sheet(k,(u,v)=>{const y=KEEL+(SOLE-KEEL)*v*v;return[(u*2-1)*hull(BACK,y),y,BACK]},16,10,(x,y)=>y<-.1?KEELC:HULL,0,-1);
  sheet(k,(u,v)=>{const y=.25+.075*v;return[(u*2-1)*(hull(BACK,y)+.007),y,BACK-.007]},8,1,LINE,21,-1);
  for(const[a,b]of[[-1,GATE[0]],[GATE[1],1]]){
    const X=(u,y)=>mix(a==-1?-hull(BACK,y):a,b==1?hull(BACK,y):b,u);
    sheet(k,(u,v)=>{const y=mix(SOLE,Yb(BACK),v);return[X(u,y),y,BACK]},8,2,HULL,0,-1);
    sheet(k,(u,v)=>{const y=mix(SOLE,Yb(BACK),v);return[X(u,y)*(.97),y,BACK+.1]},8,2,WHITE,0,1);
    sheet(k,(u,v)=>[X(u,1)*1.01,Yb(BACK)+.03,BACK+.13-v*.19],8,1,SNOW,0,1)
  }
  for(const x of GATE)rb(k,.05,.62,.14,.02,x,.8,BACK+.05,SNOW,0,0,0);
  k.sign('OUT OF OFFICE',1.7,-.62,.78,BACK-.016,PI,'#f0d48a',HULL);
  // keel, rudder, propeller, stem
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>{
    const a=i/12-1,y=KEEL+(SOLE-KEEL)*a*a;
    return V(Math.sign(a)*hull(BACK,y),y,BACK)
  })),60,.022,7),(x,y)=>y<-.1?KEELC:HULL,0,null,0);
  // a fin along the keel: it grows out of the bow, is deepest near the back and ends in a slope
  const deep=z=>.42*ss(5.4,-2.6,z),thick=.055,Zf=v=>-4.15+.5*v;
  both(s=>sheet(k,(u,v)=>{const z=mix(Zf(v),5.4,u);return[s*mix(.13,thick,Math.sqrt(v)),KEEL+.06-(deep(z)+.06)*v,z]},30,6,FIN,0,s));
  sheet(k,(u,v)=>{const z=mix(Zf(1),5.4,u);return[mix(-thick,thick,v),KEEL-deep(z),z]},30,1,FIN,0,1);
  sheet(k,(u,v)=>[mix(-1,1,u)*mix(.13,thick,Math.sqrt(v)),KEEL+.06-(deep(Zf(v))+.06)*v,Zf(v)],1,6,FIN,0,1);
  // the shaft comes out behind it, through a bracket, to the propeller, with the rudder in its stream
  const P0=[0,KEEL-.07,-4.06],P1=[0,KEEL-.3,-5.42];
  k.st(P0,P1,.032,CHROME,12);
  k.fine(()=>{
    k.bx(.035,.34,.13,0,KEEL-.13,-5.12,FIN,0,0,0,0,0);
    k.cy(.06,.06,.2,0,KEEL-.255,-5.12,FIN,0,16,PI/2-.18);
    tip(k,0,P1[1],P1[2],.18,0,()=>{
      k.cy(.05,.066,.17,0,0,-.03,BRASS,0,18,PI/2);
      k.sp(.05,0,0,-.115,BRASS,0,1,1,1.3,14);
      for(let i=0;i<4;i++){const a=i*PI/2+.3,o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,a));k.add(new T.SphereGeometry(1,16,10),BRASS,0,k.m(0,.165,0,0,.6,0,.085,.14,.012),2);k.o=o}
    })
  });
  const rud=(u,v)=>[.045*S(Math.pow(u,.6)*PI),mix(KEEL+.1,KEEL-.66,v),mix(-5.72-.06*v,-6.17+.07*v,u)];
  both(s=>sheet(k,(u,v)=>{const q=rud(u,v);q[0]*=s;return q},12,4,FIN,0,-s));
  sheet(k,(u,v)=>{const q=rud(u,1);q[0]*=mix(-1,1,v);return q},12,1,FIN,0,-1);
  // the stem
  k.pipe([[0,KEEL+.06,6.18],[0,-.8,nose(-.8)-.02],[0,0,nose(0)+.01],[0,sheer(7.2)-.16,nose(1.33)-.01]],.04,HULL);
  // the white edge runs together in a rounded cap over the stem
  k.sp(1,0,sheer(7.3)-.05,7.3,SNOW,0,.1,.12,.16,20);
}
function platform(k){
  rb(k,3.7,.09,.86,.12,0,.08,BACK-.44,TEAK,0,0,16);
  k.fine(()=>{
    // the ladder you climb in by
    both(s=>k.pipe([[.93+s*.2,.12,BACK-.55],[.93+s*.2,.72,BACK-.62],[.93+s*.2,.72,BACK-.86],[.93+s*.2,.1,BACK-.93],[.93+s*.2,-1.15,BACK-1.02]],.022,CHROME));
    for(let i=0;i<5;i++)rb(k,.4,.03,.09,.015,.93,-.08-i*.25,BACK-.945-i*.018,TEAK,0,0,29);
    rb(k,3.72,.05,.03,.01,0,.075,BACK-.87,SNOW);
    // fins left ready, the blades toward the sea: the same ones you wear, in the boat's orange
    k.at(-.45,.088,BACK-.375,PI+.22,()=>GEARKIT.fins(k,{blade:'#ee6a3c',deep:'#b9432a',trim:'#f0b429',cell:.0095}));
  })
}

/* ---------- on deck ---------- */
function decks(k){
  // the open deck at the back
  sheet(k,(u,v)=>{const z=mix(BACK+.08,DOORZ,v);return[mix(-1,1,u)*(hull(z,SOLE)-.08),SOLE,z]},2,8,TEAK,16,-1);
  both(s=>{
    sheet(k,(u,v)=>{const z=mix(BACK+.08,DOORZ,u),y=mix(SOLE,sheer(z)+.02,v);return[s*(hull(z,y)-.1),y,z]},14,2,WHITE,0,s);
    // a varnished cap along the top, and a line of light under it
    sheet(k,(u,v)=>{const z=mix(BACK+.12,DOORZ,u),x=hull(z,sheer(z));return[s*mix(x-.2,x-.02,v),sheer(z)+.052,z]},20,1,TEAK,29,s);
    sheet(k,(u,v)=>{const z=mix(BACK+.12,DOORZ,u),x=hull(z,sheer(z))-.2;return[s*x,sheer(z)+mix(-.01,.052,v),z]},20,1,WAL,29,s);
    k.fine(()=>{for(let i=0;i<10;i++){const q=i=>{const z=mix(BACK+.3,DOORZ-.35,i/10);return[s*(hull(z,sheer(z))-.135),sheer(z)-.025,z]};k.st(q(i),q(i+1),.0075,'#ffe2ad',6,1)}});
    // walkways beside the cabin
    sheet(k,(u,v)=>{const z=mix(DOORZ,FWD,u);return[s*mix(side(z)-.02,hull(z,deck(z))-.06,v),deck(z),z]},26,2,TEAK,16,s);
    sheet(k,(u,v)=>{const z=mix(DOORZ,7.1,u),y=mix(deck(z),sheer(z)+.03,v);return[s*Math.max(.01,hull(z,y)-.07),y,z]},34,1,WHITE,0,s);
    k.bx(.66,.36,.03,s*2.09,.67,DOORZ,SNOW,0,0,0,0,0);
    rb(k,.48,.17,.3,.03,s*1.99,.585,DOORZ-.17,TEAK,0,0,16)
  });
  sheet(k,(u,v)=>{const z=mix(FWD-.16,7.1,v);return[mix(-1,1,u)*Math.max(.02,hull(z,deck(z))-.06),deck(z),z]},4,10,TEAK,16,-1);
}
/* the wheelhouse: its big dark windows come down over the cabin's own, and lean with the windscreen.
   The dark glass is only there from the outside, so from the wheel and from below you see straight out */
const RAKE=y=>2.25-.87*(y-1.06),REAR=y=>-1.25+.35*(y-1.06),HT={y:2.72,z0:-3.95,w:1.87};
// the sky lies in the glass: paler towards the top, with a slanting band of light across it
const TOPS=new T.Color('#4d6f86'),DIM=new T.Color(TINT),BAND=new T.Color('#9cc3d8'),mixed=new T.Color;
const tint=(x,y,z)=>mixed.copy(DIM).lerp(TOPS,cl((y-1.5)/1.1,0,1)*.42);
const shade=(k,s,z0,z1,y0,y1)=>sheet(k,(u,v)=>{
  const q=(1-C(v*PI))/2,y=mix(y0,y1,q),d=Math.min(q,1-q)*(y1-y0),R=.09,e=d<R?R-Math.sqrt(R*R-(R-d)**2):0,z=mix(z0(y)+e,z1(y)-e,u);
  return[s*(wallX(z,y)+.014),y,z]
},40,16,tint,21,-s);
function cabin(k){
  const Y1=z=>top(z),A=s=>(z,y)=>[s*wallX(Math.min(z,front(y)),y),y,Math.min(z,front(y))];
  both(s=>{
    const at=A(s),face=V(s,0,0);
    for(const[a,b]of[[DOORZ,-1.1],[1.9,2.2]])sheet(k,(u,v)=>{const z=mix(a,b,u);return at(z,mix(deck(z),Y1(z),v))},4,2,SNOW,0,-s);
    sheet(k,(u,v)=>{const z0=mix(3.3,FWD,u),y=mix(deck(z0),Y1(z0),v);return at(mix(3.3,front(y),u),y)},8,3,SNOW,0,-s);
    for(const w of WINS)pane(k,at,w.a,w.b,deck,Y1,w.h,SNOW,0,face);
    shade(k,s,REAR,RAKE,1.04,2.54);
    for(const[o,w,a]of[[.62,.3,.26],[1.06,.1,.2]])sheet(k,(u,v)=>{
      const y=mix(1.13,2.45,v),z=RAKE(y)-o-w*u;
      return[s*(wallX(z,y)+.018),y,z]
    },6,10,(x,y,z)=>{
      const u=(RAKE(y)-o-z)/w;
      return tint(x,y,z).lerp(BAND,a*Math.pow(S(cl(u,0,1)*PI),1.5)*ss(1.1,1.7,y))
    },21,s);
    shade(k,s,y=>-2.4,y=>REAR(y)-.26,1.2,2.54);
    shade(k,s,y=>RAKE(y)+.13,y=>3.52-.45*(y-1.06),1.02,1.55);
    // what holds the wheelhouse roof up, seen from both sides
    const part=(z0,z1,y0,y1)=>{for(const o of[0,1])sheet(k,(u,v)=>{const y=mix(y0,y1,v),z=mix(z0(y),z1(y),u);return[s*(wallX(z,y)-o*.045),y,z]},8,4,SNOW,0,o?s:-s)};
    part(y=>DOORZ,y=>RAKE(y)+.16,2.5,2.66);
    part(y=>DOORZ,y=>-2.36,1.7,2.52);
    part(y=>REAR(y)-.3,y=>REAR(y)+.04,1.7,2.52);
    part(y=>RAKE(y)-.04,y=>RAKE(y)+.16,1.7,2.52);
    // a bracket sweeps back to carry the end of the roof
    part(y=>DOORZ-.75*Math.pow(cl((y-1.5)/1.16,0,1),1.7),y=>DOORZ+.02,1.5,2.66)
  });
  // the windscreen: three panes, bowed forward
  const scr=(x,y,o=0)=>{const e=RAKE(y)+.16;return[x*wallX(e,y),y,e+.3*(1-x*x)+o]};
  const foot=x=>1.66+.1*(1-(.96*x)**2); // it stands on the roof, which is lower at the sides
  sheet(k,(u,v)=>{const x=mix(-.97,.97,u);return scr(x,mix(foot(x),2.56,v),.012)},40,10,tint,21,1);
  for(const[a,b,c,d]of[[-1,1,2.5,2.68],[-.36,-.31,0,2.52],[.31,.36,0,2.52],[-1.006,-.95,0,2.6],[.95,1.006,0,2.6]])for(const o of[1,-1])
    sheet(k,(u,v)=>{const x=mix(a,b,u);return scr(x,mix(c||foot(x),d,v),o>0?.016:-.03)},b-a>1?20:2,3,SNOW,0,o);
  // wipers: strips on the outside of the glass only. From the wheel the glass is not there, and they would be sticks in the air
  k.fine(()=>{for(const x of[-.62,.02,.62])sheet(k,(u,v)=>scr(x+.2*v+(u-.5)*.016,mix(1.86,2.3,v),.026),1,8,DARK,0,1)});
  // front face, back wall either side of the steps
  const fw=(u,y)=>[mix(1,-1,u)*wallX(front(y),y),y,front(y)];
  sheet(k,(u,v)=>fw(u,mix(deck(FWD),roofY(mix(1,-1,u)*(side(FWD)-.03),front(1.6))-.012,v)),14,4,SNOW,0,-1); // up into the curve of the roof
  both(s=>{
    sheet(k,(u,v)=>{const x=mix(.46,side(DOORZ)-.05,u),y=mix(SOLE,top(DOORZ)+.1*(1-(x/side(DOORZ))**2)+.01,v);return[s*x,y,DOORZ-.072*ss(1.5,1.7,y)]},10,6,SNOW,0,-s);
    rb(k,.075,top(-2)+.05-SOLE,.13,.02,s*.475,(top(-2)+.05+SOLE)/2,DOORZ-.02,WAL,0,0,29)
  });
  roof(k,.1,1,SNOW,0,.07)
}
// the roof, with a gap over the steps. up is how high it sits, over how far it sticks out
const HATCH=[DOORZ,-1.42,.47],roofY=(x,z)=>top(z)+.1*(1-(x/(side(z)+.07))**2);
function roof(k,up,s,c,kind,over){
  const Z1=front(1.6)+over*.7,Y=(x,z)=>{const w=side(z)+over;return top(z)-.1+up+.1*(1-(x/w)**2)},X=z=>side(Math.min(z,FWD))-.06+(over&&mix(-.02,over,cl((z-1.6)/.18,0,1)));
  const z0=DOORZ-over;
  sheet(k,(u,v)=>{const z=mix(HATCH[1],Z1,v),x=mix(-1,1,u)*X(z);return[x,Y(x,z),z]},14,14,c,kind,-s);
  both(q=>sheet(k,(u,v)=>{const z=mix(z0,HATCH[1],v),x=q*mix(HATCH[2],X(z),u);return[x,Y(x,z),z]},5,3,c,kind,-s*q));
  if(over){
    // rounded edge all the way round
    const P=[];
    for(let i=0;i<=12;i++){const z=mix(1.74,Z1,i/12);P.push(V(X(z),Y(X(z),z)-.015,z))}
    const L=[...P,...[.75,.5,.25,0,-.25,-.5,-.75].map(q=>V(q*X(Z1),Y(q*X(Z1),Z1)-.015,Z1)),...P.slice().reverse().map(p=>V(-p.x,p.y,p.z))];
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L,false,'centripetal'),110,.03,7),SNOW,0,null,0);
    both(q=>k.sp(.031,q*P[0].x,P[0].y,P[0].z,SNOW,0,1,1,1,10));
    {
      const y=top(-2)+.085,l=HATCH[1]-DOORZ+.12;
      both(q=>rb(k,.075,.075,l,.018,q*.475,y,(HATCH[1]+DOORZ-.1)/2,WAL,0,0,29));
      rb(k,1.025,.075,.075,.018,0,y,HATCH[1]+.02,WAL,0,0,29)
    }
    // the sliding cover, pushed forward
    both(q=>{k.st([q*.56,top(-1)+.125,-2.42],[q*.56,top(-1)+.125,-.35],.012,CHROME,10);for(const z of[-2.4,-1.4,-.37])k.st([q*.56,top(-1)+.075,z],[q*.56,top(-1)+.125,z],.01,CHROME,8)});
    rb(k,1.02,.07,.98,.05,0,top(-1)+.19,-.9,NAVY,0,0,21)
  }
}
function onRoof(k){
  const R=z=>top(z)+.1;
  k.fine(()=>{
    // grab rails
    both(s=>{
      const X=z=>s*(side(z)-.22),y=z=>roofY(X(z),z);
      k.pipe([[X(2.35),y(2.35),2.35],[X(2.4),y(2.4)+.1,2.45],[X(3),y(3)+.11,3],[X(3.7),y(3.7)+.1,3.7],[X(3.8),y(3.8),3.8]],.016,CHROME);
      k.st([X(3),y(3),3],[X(3),y(3)+.11,3],.013,CHROME,8);
      for(const z of[2.35,3,3.8])k.cy(.032,.036,.014,X(z),y(z)+.004,z,CHROME,0,14)
    });
    // herbs in a box behind the windscreen, and a skylight over the bed
    rb(k,.34,.17,1.1,.03,-.72,R(.6)+.06,.75,OAK,0,0,16);
    k.bx(.27,.02,1.02,-.72,R(.6)+.14,.75,'#4a3324',0,0,0,0,20);
    for(let i=0;i<6;i++)greens(k,-.72,R(.6)+.14,.33+i*.17,.24,i+3,9,.5);
    for(let i=0;i<3;i++)k.sp(.035,-.68+hash(i,2)*.06,R(.6)+.27+hash(i,5)*.05,.45+i*.3,'#d8402f',0,1,1,1,8);
    rb(k,.8,.08,.8,.08,0,R(3)+.02,2.95,SNOW,0,0,0);
    rb(k,.66,.03,.66,.06,0,R(3)+.065,2.95,TINT,0,0,21);
  });
  // mushroom vents
  both(s=>{k.cy(.05,.06,.12,s*.55,R(3.6),3.75,CHROME,0,14);k.sp(.1,s*.55,R(3.6)+.07,3.75,CHROME,0,1,.45,1,18)})
}
function rails(k){
  // a steel rail that rises from the side decks and runs right round the bow
  const H=z=>.74*cl((z-.7)/1.5,0,1)**.7,P=(z,h)=>V(hull(z,sheer(z))-.05,sheer(z)+h,z);
  // one bent tube from side to side, so it runs round the bow without a kink
  for(const[q,a,r]of[[1,.7,.024],[.5,1.5,.014]]){
    const L=[];
    for(let i=0;i<=14;i++){const z=mix(a,6.8,i/14);L.push(P(z,H(z)*q+.03))}
    // and on round the front in the same line, so there is no corner in it (Tyler, Dec 31 2026)
    const e=L[14],w=e.x+(hull(6.8,sheer(6.8))-hull(6.7,sheer(6.7)))*3.2;
    for(const t of[.2,.4,.6,.8,.93]){const z=6.8+.32*(1-(1-t)**2);L.push(V((1-t)**2*e.x+2*t*(1-t)*w,sheer(z)+.74*q+.03,z))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3([...L,V(0,sheer(7.12)+.74*q+.03,7.12),...L.slice().reverse().map(p=>V(-p.x,p.y,p.z))],false,'centripetal'),140,r,8),CHROME,0,null,2)
  }
  both(s=>{
    const F=v=>[s*v.x,v.y,v.z];
    for(const z of[1.5,2.5,3.5,4.5,5.4,6.1,6.5]){
      const b=F(P(z,.03));
      k.st(b,F(P(z,H(z)+.03)),.017,CHROME,8);
      k.fine(()=>{k.cy(.036,.042,.016,b[0],b[1]+.006,b[2],CHROME,0,16);k.cy(.022,.028,.03,b[0],b[1]+.028,b[2],CHROME,0,12)}) // the foot it is bolted down by
    }
    // cleats
    k.fine(()=>{for(const z of[-5.7,-2.2,.3,4.6])k.at(s*(hull(z,Math.max(1,sheer(z)))-.04),sheer(z)+.05,z,0,()=>{k.cy(.02,.03,.05,0,.01,0,CHROME,0,10);cap(k,.013,.14,0,.045,0,CHROME,PI/2)})})
  });
  // the post at the very front, and the anchor in its roller: always drawn, because without them the front looks unfinished
  k.st([0,sheer(7.12)-.02,7.12],[0,sheer(7.12)+.78,7.12],.017,CHROME,8);
  k.st([0,sheer(7.12)+.76,7.12],[0,sheer(7.12)+1.24,7.15],.01,CHROME,6);
  for(const s of[1,-1])sheet(k,(u,v)=>[.03*S(u*6),sheer(7.12)+1.21-.2*mix(v,.5,u*.9),7.15-.34*u],8,3,(x,y,z)=>z>6.99?HULL:SNOW,17,s);
  const STEEL='#8f9a9e',t=sheer(7.3)+.05;
  rb(k,.15,.03,.8,.01,0,t,7.32,CHROME,0,0,2);
  both(s=>{rb(k,.018,.1,.34,.008,s*.075,t,7.58,CHROME,0,0,2);k.cy(.02,.02,.012,s*.088,t+.06,7.68,DARK,0,12,0,0,PI/2)});
  k.cy(.034,.034,.13,0,t+.06,7.68,DARK,0,18,0,0,PI/2);
  k.pipe([[0,t+.075,7.05],[0,t+.1,7.45],[0,t+.115,7.68],[0,t+.06,7.79],[0,t-.1,7.8]],.022,STEEL);
  const plow=(s,u,v)=>[s*.15*v*S(PI*Math.min(1,.12+u*.95)),t-.08-.36*u,7.8-.2*u-.09*v*v+.05*S(PI*u)];
  both(s=>{for(const f of[1,-1])sheet(k,(u,v)=>plow(s,u,v),10,5,STEEL,2,s*f)});
  k.fine(()=>{
    // life ring on the rail
    k.at(-(hull(3,1.1)-.02),sheer(3)+.38,3,PI/2+.16,()=>{
      k.add(new T.TorusGeometry(.24,.06,10,36),(x,y)=>Math.abs(Math.atan2(y,x)*2/PI%1)<.28||Math.abs(Math.atan2(y,x)*2/PI%1)>.72?COR:WHITE,0,null,0);
      for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[C(a)*.31,S(a)*.31,0],[C(a+.78)*.35,S(a+.78)*.35,0],[C(a+PI/2)*.31,S(a+PI/2)*.31,0]],.01,ROPE)}
    });
    // windlass and the chain to the anchor, coil of rope, a cushion and a lantern for watching the stars
    const y=deck(6);
    rb(k,.3,.16,.36,.04,0,y+.08,6.15,CHROME);
    k.cy(.09,.09,.42,0,y+.2,6.15,BRASS,0,20,0,0,PI/2);
    both(s=>k.cy(.12,.12,.04,s*.2,y+.2,6.15,DARK,0,20,0,0,PI/2));
    for(let i=0;i<13;i++){
      const u=i/12;
      k.at(0,mix(y+.27,t+.075,u)-.035*S(PI*u),mix(6.24,7.05,u),0,()=>k.add(new T.TorusGeometry(.024,.0075,6,12).scale(.75,1.35,1),STEEL,0,k.m(0,0,0,PI/2,0,i%2?PI/2:0),2))
    }
    rope(k,.62,deck(5.4),5.35,.2,7);
    cush(k,.95,.16,.62,-.28,deck(5)+.08,5.2,OCHRE,.08);
    cush(k,.42,.13,.3,-.5,deck(5)+.21,5.12,LINEN,.2);
    lantern(k,-.95+.02,deck(4.95),5.35)
  })
}
function lantern(k,x,y,z,s=1){
  k.cy(.07*s,.08*s,.03*s,x,y+.015*s,z,DARK,0,14);
  k.cy(.05*s,.05*s,.13*s,x,y+.095*s,z,'#ffcf86',1,14);
  k.cy(.03*s,.075*s,.05*s,x,y+.185*s,z,DARK,0,14);
  for(let i=0;i<4;i++)k.st([x+S(i*PI/2)*.062*s,y+.02*s,z+C(i*PI/2)*.062*s],[x+S(i*PI/2)*.062*s,y+.17*s,z+C(i*PI/2)*.062*s],.006*s,BRASS,5);
  k.to(.045*s,.007*s,x,y+.24*s,z,BRASS,0,0,0,TAU,16);
  k.lamps.push([...V(x,y+.1*s,z).applyMatrix4(k.o).toArray(),WARM,1.3])
}
const CEIL=[],CEILS=[[0,2.1,-3.2],[0,2.1,-2.1],[0,2.1,-1],[-1.3,1.7,-2.6],[1.3,1.7,-2.6]].map(p=>[V(...p),.47,new T.Color('#ffeccb')]);
function shelter(k){
  // the wheelhouse roof: a smooth white slab that reaches out over the windscreen and a little over the deck
  const {w,z0,y}=HT,ends=v=>{const d=Math.min(v,1-v)*5.2;return d<.3?.3-Math.sqrt(.09-(.3-d)**2):0};
  const at=(u,v,o)=>{const x=u*(w-ends(v)),z=mix(z0-.05*u*u,1.28+.3*(1-u*u),v);return[x,y+.09*(1-(x/w)**2)-.07*cl((z-.7)/.8,0,1)**2+o,z]};
  sheet(k,(u,v)=>at(mix(-1,1,u),(1-C(v*PI))/2,0),20,30,SNOW,0,-1);
  {
    // under it: narrow white boards round a teak panel with lamps, lit by them (painted in, see mk)
    CEIL[0]=[k.A,k.B].map(q=>q.p.length);
    sheet(k,(u,v)=>at(mix(-1,1,u),(1-C(v*PI))/2,-.085),24,30,'#cfc8b6',0,1);
    const Z=v=>mix(z0+.16,1.12,v);
    for(let i=0;i<22;i++)skin(k,(u,v)=>{const x=mix(-1,1,(i+.04+v*.92)/22)*(w-.13);return[x,y+.09*(1-(x/w)**2)-.07*cl((Z(u)-.7)/.8,0,1)**2-.1,Z(u)]},24,1,'#fbf7ec',0,[0,-1,0]);
    const C1=(x,z)=>y+.09*(1-(x/w)**2)-.104;
    for(let i=0;i<5;i++)skin(k,(u,v)=>{const x=-.36+.144*(i+.03+v*.94);return[x,C1(x,0)-.006,mix(-3.6,-.35,u)]},24,1,TEAK,29,[0,-1,0]);
    both(q=>k.bx(.022,.022,3.3,q*.372,C1(.37,0)-.006,-1.975,WAL,0,0,0,0,29));
    CEIL[1]=[k.A,k.B].map(q=>q.p.length);
    k.fine(()=>{for(const z of[-3.2,-2.1,-1.0]){k.cy(.085,.092,.016,0,C1(0,0)-.012,z,CHROME,0,30);k.cy(.066,.066,.006,0,C1(0,0)-.022,z,'#fff1d2',1,26)}
      both(q=>{k.pipe([[q*1.5,C1(1.5,0)+.02,-3.5],[q*1.5,C1(1.5,0)-.07,-3.42],[q*1.5,C1(1.5,0)-.07,-1.5],[q*1.5,C1(1.5,0)+.02,-1.42]],.014,CHROME)})})
  }
  const E=[],n=26;
  for(let i=0;i<=n;i++)E.push(V(...at(1,(1-C(i/n*PI))/2,-.05)));
  for(let i=1;i<8;i++)E.push(V(...at(1-i/4,1,-.05)));
  for(let i=n;i>=0;i--)E.push(V(...at(-1,(1-C(i/n*PI))/2,-.05)));
  for(let i=1;i<8;i++)E.push(V(...at(-1+i/4,0,-.05)));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(E,true,'centripetal'),200,.052,10,true),SNOW,0,null,0);
  const R=(x,z)=>y+.09*(1-(x/w)**2);
  k.fine(()=>{
    // a rail on the roof to hold on to
    both(s=>{
      k.pipe([[s*1.6,R(1.6,0)-.02,-2.9],...[-2.78,-2.55,-1.9,-1,-.1,.2].map(z=>[s*1.6,R(1.6,0)+.09,z]),[s*1.6,R(1.6,0)+.075,.4],[s*1.58,R(1.6,0)-.02,.5]],.014,CHROME);
      for(const z of[-1.9,-1,-.1])k.st([s*1.6,R(1.6,0)-.03,z],[s*1.6,R(1.6,0)+.09,z],.011,CHROME,6)
    })
  });
  // the kayak, strapped on two racks
  const kx=.7,ky=R(kx,0)+.27,kz=-1.25,g=new T.SphereGeometry(1,30,44).rotateX(PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),z=p.getZ(i),f=Math.pow(Math.max(0,1-Math.abs(z)**2.3),.8),q=Math.hypot(a,b)||1;
    p.setXYZ(i,a/q*f*.31,(b>0?.1:.17)*b/q*f+.16*Math.abs(z)**3.5,z*1.9)
  }
  g.computeVertexNormals();
  k.add(g,LINE,0,k.m(kx,ky,kz),21);
  k.fine(()=>{
    k.add(new T.SphereGeometry(1,28,10),'#151b20',0,k.m(kx,ky+.085,kz-.1,0,0,0,.19,.035,.42),17);
    k.add(new T.TorusGeometry(1,.1,8,40),DARK,0,k.m(kx,ky+.1,kz-.1,PI/2,0,0,.2,.43,.2),18);
    cush(k,.3,.2,.06,kx,ky+.17,kz-.42,DARK,0,-.2);
    for(const z of[-1.15,.85]){
      const Z=kz+z;
      k.st([kx-.42,ky-.2,Z],[kx+.42,ky-.2,Z],.018,DARK,8);
      both(s=>{k.st([kx+s*.36,R(kx+s*.36,0)-.02,Z],[kx+s*.36,ky-.2,Z],.022,CHROME,8);k.pipe([[kx+s*.12,ky-.2,Z],[kx+s*.27,ky-.13,Z],[kx+s*.34,ky+.02,Z]],.022,DARK)});
      k.pipe([[kx-.36,ky-.18,Z],[kx-.27,ky+.05,Z],[kx,ky+.125,Z],[kx+.27,ky+.05,Z],[kx+.36,ky-.18,Z]],.013,'#26468a')
    }
    // its paddle
    k.st([kx-.56,ky-.12,kz-1.05],[kx-.56,ky-.12,kz+1.05],.016,DARK,8);
    for(const s of[1,-1])k.add(new T.SphereGeometry(1,16,8),OCHRE,0,k.m(kx-.56,ky-.12,kz+s*1.24,0,0,s*.5,.09,.016,.24),21)
  });
  // solar panels, flat on the other half: they charge the subs
  tip(k,-.8,R(-.8,0)+.02,-1.1,0,0,()=>{
    k.o=k.o.clone().multiply(k.m(0,0,0,0,0,.05));
    rb(k,.92,.035,2.6,.015,0,0,0,CHROME);
    k.bx(.87,.01,2.55,0,.021,0,'#12294a',0,0,0,0,13);
    k.fine(()=>{for(let i=1;i<3;i++)k.bx(.01,.004,2.55,-.435+i*.29,.027,0,CHROME);for(let i=1;i<8;i++)k.bx(.87,.004,.01,0,.027,-1.275+i*.319,CHROME)})
  });
  // radar in its white dome, and a steel arch with the riding light
  k.la([[0,.36],[.12,.35],[.22,.3],[.27,.2],[.28,.09],[.26,.05],[.12,.04],[.12,-.04],[0,-.04]].reverse(),-.35,R(0,0)+.03,-3.05,SNOW,0,34,21);
  const m=y+1.0;
  both(s=>k.pipe([[s*.62,y+.02,-3.3],[s*.56,y+.5,-3.62],[s*.4,y+.72,-3.78],[0,y+.76,-3.8]],.03,CHROME));
  k.st([0,y+.74,-3.8],[0,m,-3.84],.02,CHROME,10);
  k.sp(.05,0,m+.05,-3.84,'#fff4d8',1,1,1.1,1,14);
  k.lamps.push([0,m+.05,-3.84,'#fff0c8',.9]);
  k.fine(()=>{
    k.cy(.04,.05,.08,.34,y+.8,-3.79,TEA,1,14);
    // whip aerials, leaning back
    k.st([-1.42,y,.1],[-1.44,y+2.2,-.55],.009,SNOW,6);
    k.cy(.025,.03,.12,-1.42,y+.06,.1,CHROME,0,12);
    k.st([1.42,y,-3.2],[1.44,y+1.5,-3.6],.007,SNOW,6);
    // searchlight and horns at the front
    k.cy(.03,.05,.1,0,y+.12,.75,CHROME,0,14);
    k.sp(.1,0,y+.22,.75,CHROME,0,1,1,.9,20);
    k.cy(.085,.085,.03,0,y+.22,.84,'#fff6df',.5,24,PI/2);
    for(const x of[-.34,-.24])tip(k,x,y+.13,.8,PI/2,0,()=>k.la([[.012,-.16],[.014,.05],[.045,.14],[.05,.15]],0,0,0,CHROME,0,16,2))
  })
}
const HX=-1.14,WHEEL=[HX,1.45,-3.4]; // the middle of the helm, and its wheel
function helm(k){
  /* the console: one smooth shape from side to side. L is its outline seen from the side (height, place), w how much each
     point bends round you at the ends */
  const X0=HX-.62,X1=HX+.62,roll=(c,kind,n,L)=>{
    const m=L.length-1,a=L[m>>1],b=L[(m>>1)+1]||L[m];
    skin(k,(u,v)=>{
      const j=Math.min(m-1,Math.floor(v*m)),t=v*m-j,g=i=>mix(L[j][i]||0,L[j+1][i]||0,t),q=u*2-1;
      return[mix(X0,X1,u),g(0),g(1)-g(2)*q*q]
    },n,m,c,kind,m==1?[0,L[1][1]-L[0][1],L[0][0]-L[1][0]]:[0,b[1]-a[1],a[0]-b[0]])
  };
  const PADC='#1c3547',P0=[1.515,-3.03],P1=[1.775,-2.75];
  roll('#22323c',0,2,[[SOLE,-2.95],[SOLE+.1,-2.95]]);
  roll(NAVY,0,12,[[SOLE+.1,-3.02],[1.34,-3.05]]);
  // a padded lip under your hands, a strip of teak, the panel, and a padded hood that keeps the sun off it
  const LIP=[[1.34,-3.05,0],[1.335,-3.14,.05],[1.365,-3.185,.07],[1.42,-3.2,.08],[1.47,-3.18,.07],[1.495,-3.14,.05],[1.5,-3.12,.04]];
  roll(PADC,17,16,LIP);
  roll(TEAK,29,8,[[1.5,-3.12,.04],[1.512,-3.03]]);
  roll('#2a2422',0,8,[P0,P1]);
  const HOOD=[[1.775,-2.75],[1.785,-2.84,.05],[1.8,-2.875,.07],[1.83,-2.89,.08],[1.862,-2.875,.07],[1.885,-2.82,.05],[1.905,-2.7,.02],[1.9,-2.52]];
  roll(PADC,17,18,HOOD);
  // its two ends
  for(const x of[X0,X1]){
    const s=x<HX?-1:1,A=new T.Shape,L=[[SOLE,-2.95],[SOLE+.1,-2.95],[SOLE+.1,-3.02],...LIP.map(q=>[q[0],q[1]-q[2]]),P0,P1,...HOOD.slice(1).map(q=>[q[0],q[1]-(q[2]||0)]),[SOLE,-2.52]];
    L.forEach((q,i)=>i?A.lineTo(q[1],q[0]):A.moveTo(q[1],q[0]));
    const g=new T.ShapeGeometry(A),a=g.attributes.position,ix=g.index.array;
    for(let i=0;i<a.count;i++)a.setXYZ(i,x,a.getY(i),a.getX(i));
    const n=i=>[a.getY(ix[i]),a.getZ(ix[i])],[p,q,r]=[n(0),n(1),n(2)];
    if(((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))*s<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
    g.computeVertexNormals();
    k.add(g,NAVY,0,null,0)
  }
  k.fine(()=>{
    // two teak doors below, with steel pulls, and a rail for your feet
    both(s=>k.at(HX+s*.29,0,-3.052,PI,()=>{door(k,.54,.62,0,.95,.004,TEAK,'#a87b4d');k.pipe([[s*.18,.86,.02],[s*.18,.87,.055],[s*.18,1.03,.055],[s*.18,1.04,.02]],.008,CHROME)}));
    k.pipe([[X0+.1,.7,-3.03],[X0+.12,.68,-3.16],[X1-.12,.68,-3.16],[X1-.1,.7,-3.03]],.016,CHROME);
    // light stitching along the hood and the lip
    for(const[y,z,w]of[[1.892,-2.8,.045],[1.484,-3.165,.06]])for(let i=0;i<40;i++){const u=(i+.5)/40,q=u*2-1;k.bx(.018,.003,.004,mix(X0,X1,u),y,z-w*q*q,'#d9c9a4')}
    // the instruments lie flat on the panel. x runs from left to right as you sit there, y up the slope
    tip(k,HX,(P0[0]+P1[0])/2,(P0[1]+P1[1])/2,-Math.atan2(P1[1]-P0[1],P1[0]-P0[0]),PI,()=>{
      pill(k,1.2,.345,.03,.012,0,0,.0,WAL,29);
      const FACE='#10202a';
      const dial=(x,y,r,t,c,n=9)=>{
        tip(k,x,y,.016,PI/2,0,()=>k.la([[r*.86,.004],[r*.9,.016],[r,.018],[r*1.08,.01],[r*1.1,0]].reverse(),0,0,0,CHROME,0,36,2));
        k.cy(r*.9,r*.9,.004,x,y,.018,FACE,0,32,PI/2);
        for(let i=0;i<n;i++){const b=-2.2+i*4.4/(n-1);k.bx(r*(i%2?.035:.06),r*(i%2?.12:.2),.002,x+S(b)*r*.74,y+C(b)*r*.74,.0215,i>n-3?'#ff8a5c':'#eaf6f4',.7,0,0,-b)}
        k.bx(r*.07,r*.8,.003,x+S(t)*r*.3,y+C(t)*r*.3,.024,c,.8,0,0,-t);
        k.cy(r*.13,r*.13,.008,x,y,.026,CHROME,0,16,PI/2)
      };
      dial(-.49,.035,.085,-.7,'#ff6a3d',11);dial(-.285,.035,.085,.5,'#ff6a3d',11);
      dial(-.53,-.115,.038,.3,'#8ff5e4',5);dial(-.43,-.115,.038,-.9,'#8ff5e4',5);dial(-.33,-.115,.038,.9,'#8ff5e4',5);dial(-.23,-.115,.038,-.2,'#8ff5e4',5);
      // the big screen: a sea chart with your way across it
      pill(k,.44,.29,.022,.012,.06,.008,.012,'#0b1318',0);
      pill(k,.41,.255,.012,.002,.06,.012,.026,'#0d3c55',0,0,.55);
      const Q=.0295,isle=(x,y,r,q)=>{
        for(const[m,c,o]of[[1.75,'#12506b',0],[1.35,'#1b6a80',.0004],[1,'#d9c48c',.0008]]){
          const P=new T.Shape;
          for(let i=0;i<=18;i++){const a=i/18*TAU,l=r*m*(1+.2*S(a*3+q)+.12*S(a*5+q*2));i?P.lineTo(x+C(a)*l,y+S(a)*l*.8):P.moveTo(x+C(a)*l,y+S(a)*l*.8)}
          k.add(new T.ShapeGeometry(P),c,.6,k.m(0,0,Q+o),0)
        }
      };
      isle(-.055,.075,.022,1);isle(.17,-.035,.026,3);isle(.01,-.06,.015,5);
      for(let i=0;i<9;i++){const t=i/8,x=mix(-.1,.2,t),y=mix(-.075,.085,t)+.02*S(t*5);k.bx(.013,.0035,.001,x,y,Q+.0015,'#ffb347',.9,0,0,.5)}
      k.add(new T.ConeGeometry(.0085,.024,3),'#ffffff',.9,k.m(-.1,-.078,Q+.002,0,0,-1.05,1,1,.2),0);
      k.to(.011,.002,.2,.1,Q+.002,'#ff6a3d',.9,0,0,TAU,18);
      // round radar, switches with small lamps, and the key
      k.add(new T.CircleGeometry(.078,36),'#0a2c26',.5,k.m(.43,.045,.0205),0);
      tip(k,.43,.045,.016,PI/2,0,()=>k.la([[.076,.004],[.079,.016],[.088,.018],[.096,.01],[.098,0]].reverse(),0,0,0,CHROME,0,36,2));
      for(const r of[.026,.052])k.to(r,.0009,.43,.045,.022,'#2fae86',.7,0,0,TAU,30);
      k.add(new T.CircleGeometry(.075,14,.7,.75),'#1f8f6c',.7,k.m(.43,.045,.0215),0);
      for(const[a,b]of[[-.03,.03],[.022,-.034],[.045,.018]])k.cy(.004,.004,.002,.43+a,.045+b,.0235,'#9dffd6',1,10,PI/2);
      for(let i=0;i<6;i++){
        const x=.335+i*.044;
        rb(k,.026,.036,.012,.005,x,-.112,.02,'#1a242a');
        rb(k,.016,.018,.012,.004,x,-.106,.027,CHROME,0,0,2);
        k.cy(.004,.004,.003,x,-.082,.02,['#8dffb4','#ffb347','#8dffb4','#ff6a3d','#8dffb4','#8dffb4'][i],1,10,PI/2)
      }
      k.sp(.004,.55,.12,.018,CHROME,0,1,1,1,8)
    });
    // a compass under glass on the hood
    k.at(HX,1.895,-2.72,0,()=>{
      k.la([[0,.03],[.07,.03],[.085,.02],[.09,0]].reverse(),0,0,0,CHROME,0,34,2);
      k.sp(.062,0,.035,0,'#0d2027',0,1,.85,1,26);
      for(let i=0;i<16;i++){const a=i*PI/8;k.bx(.004,.012,.002,S(a)*.0615,.047,C(a)*.0615,i%4?'#dff7f2':'#ff8a5c',.9,a)}
      k.cy(.009,.009,.003,0,.0885,0,'#ff6a3d',.5,12)
    });
    // throttle and gear: two levers on a steel pod at your right hand
    k.at(X0+.13,1.505,-3.075,PI,()=>{
      rb(k,.13,.05,.11,.03,0,.02,0,CHROME,0,0,2);
      both(s=>{
        k.pipe([[s*.032,.03,0],[s*.034,.1,-.012],[s*.036,.17,-.045]],.0085,CHROME);
        cap(k,.017,.028,s*.036,.186,-.053,s>0?'#c4392d':'#1a2227',0,.45);
        k.cy(.028,.028,.02,s*.032,.045,0,DARK,0,20,0,0,PI/2)
      })
    });
    // a mug in its steel ring
    k.at(X1-.12,1.51,-3.075,0,()=>{k.to(.05,.007,0,.03,0,CHROME,0,PI/2,0,TAU,26);mug(k,0,.0,0,COR)});
    // the captain's seat: white and navy, on a steel post, with arms and a rest for your feet
    k.at(HX,SOLE,-4.05,-.1,()=>{
      const PAD='#f2efe7',BLUE='#1f3a5c';
      k.la([[0,.05],[.06,.045],[.2,.03],[.23,.012],[.23,0]].reverse(),0,0,0,CHROME,0,30,2);
      k.cy(.045,.055,.42,0,.25,0,CHROME,0,20);
      k.cy(.065,.065,.1,0,.44,0,DARK,0,20);
      k.pipe([[-.16,.2,.05],[-.17,.19,.3],[.17,.19,.3],[.16,.2,.05]],.014,CHROME);
      k.pipe([[-.16,.2,.05],[0,.24,.0],[.16,.2,.05]],.014,CHROME);
      rb(k,.52,.07,.48,.03,0,.52,.0,SNOW,0,0,0);
      cush(k,.5,.13,.5,0,.6,.02,PAD);
      cush(k,.3,.05,.36,0,.655,.03,BLUE);
      tip(k,0,.92,-.25,-.13,0,()=>{
        // the shell curves round your back, with a white seam along its edge
        const B=(u,v)=>{const q=u*2-1,w=.285*(1-.1*v*v)*(1-.12*Math.pow(1-v,4));return[q*w,-.32+.68*v,-.075+.1*q*q-.03*S(v*PI)]};
        skin(k,B,14,12,'#1c3547',17,[0,0,-1]);
        skin(k,(u,v)=>{const q=B(u,v);q[2]+=.03;return q},14,12,PAD,17,[0,0,1]);
        {const E=[];for(let i=0;i<=10;i++)E.push(B(0,i/10));for(let i=1;i<10;i++)E.push(B(i/10,1));for(let i=10;i>=0;i--)E.push(B(1,i/10));for(let i=9;i>0;i--)E.push(B(i/10,0));
        k.add(new T.TubeGeometry(new T.CatmullRomCurve3(E.map(q=>V(q[0],q[1],q[2]+.015)),true),84,.019,8,true),PAD,0,null,17)}
        for(const x of[-.09,.09])k.pipe([.12,.4,.7,.93].map(v=>{const q=B(.5+x/.57,v);q[2]-=.004;return q}),.0035,'#d9c9a4');
        cush(k,.5,.58,.12,0,0,.02,PAD);
        cush(k,.3,.42,.06,0,-.02,.075,BLUE);
        both(s=>cush(k,.1,.44,.09,s*.21,-.02,.06,PAD,0,0));
        k.pipe([[-.2,.3,-.06],[-.17,.36,-.07],[.17,.36,-.07],[.2,.3,-.06]],.012,CHROME)
      });
      both(s=>{
        k.pipe([[s*.26,.52,-.16],[s*.31,.6,-.15],[s*.31,.76,-.12]],.016,CHROME);
        cush(k,.08,.06,.36,s*.31,.79,.02,BLUE)
      })
    })
  })
}
const STAFF=[[-2.08,sheer(BACK),BACK+.05],[-2.23,2.32,BACK-.355]],STAFFV=V(...STAFF[1]).sub(V(...STAFF[0])).normalize(),STAFFQ=new T.Quaternion().setFromUnitVectors(V(0,1,0),STAFFV),QT=new T.Quaternion,YUP=V(0,1,0);
const CRATE=[1.8,SOLE,-4.95];
function aft(k){
  // the bench along the back, with cushions
  rb(k,2.4,.4,.56,.04,-.82,SOLE+.2,BACK+.44,WHITE,0,0,0);
  k.fine(()=>{
    for(let i=0;i<4;i++){cush(k,.58,.12,.54,-1.71+i*.593,SOLE+.46,BACK+.45,'#2d6f7c');}
    both(s=>cush(k,.38,.34,.12,-.68+s*.72,SOLE+.68,BACK+.24,s>0?OCHRE:BRICK,s*.14,-.24));
    cush(k,.34,.3,.11,-.7,SOLE+.67,BACK+.25,LINEN,.05,-.24);
    // diving gear by the rail
    k.at(-2.0,SOLE,-4.7,PI/2,()=>{
      rb(k,.95,.05,.34,.02,0,.06,0,OAK,0,0,16);rb(k,.95,.05,.05,.02,0,.55,-.14,OAK,0,0,29);
      for(let i=0;i<3;i++){
        const x=-.3+i*.3;
        cap(k,.105,.46,x,.4,0,[YEL,COR,'#3f8f92'][i]);
        k.cy(.03,.035,.07,x,.77,0,BRASS,0,12);
        k.to(.04,.01,x,.83,0,DARK,0,PI/2,0,TAU,12);
        k.to(.11,.012,x,.52,0,DARK,0,PI/2,0,TAU,20)
      }
      k.pipe([[-.3,.78,0],[-.2,.9,.05],[-.05,.75,.13],[-.02,.55,.15]],.014,DARK)
    });
    // cool box with something cold in it
    k.at(1.9,SOLE,-3.95,-PI/2,()=>{
      rb(k,.62,.34,.38,.05,0,.17,0,'#e8efec',0,0,21);
      rb(k,.64,.09,.4,.05,0,.385,0,BRICK,0,0,21);
      k.pipe([[-.28,.3,.2],[-.28,.47,.24],[.28,.47,.24],[.28,.3,.2]],.012,CHROME);
      cush(k,.5,.05,.32,0,.45,0,'#2d6f7c')
    });
    rope(k,1.75,SOLE,-5.62,.17,6);
    // a door mat, still telling the truth
    rb(k,.8,.02,.46,.04,0,SOLE+.012,-2.95,'#8d6a45',0,0,17);
    tip(k,0,SOLE+.024,-2.95,-PI/2,PI,()=>k.sign('GONE FISHING',.7,0,0,0,0,'#3a2a1c','#a07c52'));
    lantern(k,2.03,sheer(-5.7)+.05,-5.75);
    // flagstaff
    k.st(STAFF[0],STAFF[1],.018,OAK,12);
    k.sp(.03,...STAFF[1],BRASS,0,1,1,1,14)
  });
  // the workbench that turns ore into rooms, bolted beside the steps
  const o=k.o,q=.69;
  k.o=o.clone().multiply(k.m(1.14,SOLE-1.66*q,DOORZ-.33-2.42*q,0,0,0,q,q,q));
  maker(k);
  k.o=o;
  k.fine(()=>{
    // so it is clear at once, for somebody who has just climbed aboard
    rb(k,.72,.16,.03,.04,1.14,2.2,-2.87,NAVY,0,0,21);
    k.sign('WORKSHOP',.6,1.14,2.2,-2.888,PI,'#ffd98a',NAVY);
    rack(k)
  });
  k.fine(()=>both(s=>{const x=1.14+s*.235;k.st([x,2.46,-2.795],[x,2.69,-2.795],.021,s>0?'#c98a4b':DARK,10);k.cy(.045,.045,.02,x,2.655,-2.795,CHROME,0,18)}))
}

/* ---------- the gear rack beside the workshop ----------
   Teak rails over the cool box. A plan hangs there for each thing the workshop can make; once it is made, the thing itself
   hangs there for good: if it came and went with you, it popped up as you climbed aboard. The names are the ones GEAR uses */
const RACK=[2.12,-3.95],HUNG={
  tank:[-.36,1.36,k=>{
    cap(k,.075,.34,0,-.27,.09,YEL);k.cy(.024,.03,.05,0,-.035,.09,BRASS,0,14);k.to(.028,.008,0,.0,.09,DARK,0,PI/2,0,TAU,14);
    for(const y of[-.17,-.36])k.to(.077,.009,0,y,.09,DARK,0,PI/2,0,TAU,26);k.pipe([[0,-.02,.09],[.09,-.01,.12],[.12,-.15,.13],[.09,-.28,.15]],.01,DARK)}],
  fins:[.0,1.36,k=>both(s=>tip(k,s*.075,-.05,.05,.08,0,()=>{
    k.la([[0,-.07],[.045,-.06],[.052,0],[.045,.05]],0,-.02,0,DARK,0,18,18);
    skin(k,(u,v)=>[mix(-1,1,u)*mix(.04,.075,v),-.06-.34*v,.012+.02*S(v*2)],6,8,COR,21,[0,0,1]);skin(k,(u,v)=>[mix(-1,1,u)*mix(.04,.075,v),-.06-.34*v,.004+.02*S(v*2)],6,8,COR,21,[0,0,-1]);
    for(const q of[-1,0,1])k.st([q*.03,-.07,.016],[q*.058,-.39,.034],.007,DARK,7)}))],
  reb:[.33,1.36,k=>{
    rb(k,.17,.24,.09,.04,0,-.17,.06,'#33474f',0,0,21);both(s=>k.cy(.04,.04,.03,s*.042,-.12,.115,s>0?TEA:BRASS,s>0?.4:0,20,PI/2));
    k.pipe([[-.06,-.05,.06],[-.08,.03,.12],[0,.05,.17],[.08,.03,.12],[.06,-.05,.06]],.017,DARK);k.bx(.1,.012,.01,0,-.24,.107,YEL)}],
  light:[-.17,1.78,k=>{
    k.cy(.021,.021,.15,0,-.12,.05,'#33474f',0,18);
    k.la([[.021,0],[.04,.03],[.042,.07],[.036,.075]].map(q=>[q[0],-q[1]]).reverse(),0,-.19,.05,YEL,0,22,21);
    k.cy(.035,.035,.004,0,-.262,.05,'#fff3cc',.9,20);
    k.to(.016,.004,0,-.03,.05,DARK,0,0,0,TAU,14)
  }],
  builder:[.17,1.78,k=>{rb(k,.085,.2,.06,.03,0,-.12,.055,'#eef2ef',0,0,21);k.bx(.055,.05,.006,0,-.08,.087,TEA,.9);k.cy(.014,.018,.05,0,.0,.055,DARK,0,14);k.bx(.087,.016,.062,0,-.15,.055,COR)}]
};
const onRack=(x,y,f)=>k=>k.fine(()=>dry(k,()=>k.at(0,0,0,-PI/2,()=>f(k)))),made=id=>typeof GEAR!='undefined'&&GEAR.has(id);
const PLANS={ // white lines on a blue sheet
  tank:[[-.02,.05,-.02,-.05],[.02,.05,.02,-.05],[-.02,.05,.02,.05],[-.02,-.05,.02,-.05],[0,.05,0,.07],[-.015,.07,.015,.07]],
  fins:[[-.035,.05,-.05,-.05],[-.015,.05,-.008,-.05],[-.05,-.05,-.008,-.05],[-.035,.05,-.015,.05],[.035,.05,.05,-.05],[.015,.05,.008,-.05],[.05,-.05,.008,-.05],[.035,.05,.015,.05]],
  reb:[[-.035,.02,.035,.02],[-.035,-.055,.035,-.055],[-.035,.02,-.035,-.055],[.035,.02,.035,-.055],[-.02,.02,-.02,.055],[-.02,.055,.02,.055],[.02,.055,.02,.02]],
  light:[[-.012,.06,-.012,-.02],[.012,.06,.012,-.02],[-.012,.06,.012,.06],[-.012,-.02,-.026,-.05],[.012,-.02,.026,-.05],[-.026,-.05,.026,-.05]],
  builder:[[-.02,.03,.02,.03],[-.02,-.055,.02,-.055],[-.02,.03,-.02,-.055],[.02,.03,.02,-.055],[-.012,.015,.012,.015],[-.012,-.01,.012,-.01],[0,.03,0,.06]]
};
const RACKED=Object.entries(HUNG).flatMap(([id,[x,y,f]])=>[
  {at:[RACK[0]-.035,y,RACK[1]+x],mk:onRack(x,y,f),an(o){o.visible=made(id)}},
  {at:[RACK[0]-.035,y,RACK[1]+x],mk:onRack(x,y,k=>tip(k,0,-.12,.02,.06,0,()=>{
    k.bx(.17,.21,.004,0,0,0,'#2a62a6',0,0,0,0,0);
    for(const[a,b,c,d]of[[-.075,.095,.075,.095],[-.075,-.095,.075,-.095],[-.075,-.095,-.075,.095],[.075,-.095,.075,.095]])k.st([a,b,.003],[c,d,.003],.0012,'#9cc4ee',4);
    for(const[a,b,c,d]of PLANS[id])k.st([a,b,.003],[c,d,.003],.0026,'#f2f8ff',5);
    k.sp(.009,0,.098,.007,COR,0,1,1,.7,8)
  })),an(o){o.visible=!made(id)}}
]);
function rack(k){
  k.at(RACK[0],0,RACK[1],-PI/2,()=>{
    both(s=>{k.st([s*.52,SOLE,0],[s*.52,1.9,0],.018,CHROME,12);k.cy(.045,.05,.02,s*.52,SOLE+.01,0,CHROME,0,20);k.sp(.024,s*.52,1.905,0,CHROME,0,1,1,1,12)});
    for(const y of[1.36,1.78]){rb(k,1.12,.075,.026,.012,0,y,.016,TEAK,0,0,29);for(const x of y<1.5?[-.34,0,.32]:[-.17,.17])k.pipe([[x,y,.03],[x,y-.005,.06],[x,y+.02,.066]],.005,BRASS)}
  })
}

/* ---------- below deck ---------- */
const LAMPS=[
  [[0,1.5,-.4],.62,'#ffd9a0'],[[0,1.5,1.3],.62,'#ffd9a0'],[[-1.44,1.15,.4],.5,'#ffbf73'],[[1.34,1.3,.6],.42,'#ffd39a'],[[-1.0,.75,3.9],.5,'#ffb765'],[[1.0,.75,3.9],.5,'#ffb765'],
  [[0,1.9,-2.2],1.25,'#dff0ff'],[[-2,1.35,.4],.42,'#cfeaf5'],[[2,1.35,.4],.42,'#cfeaf5'],[[0,1.6,2.95],.5,'#ffe9c4']
].map(([p,s,c])=>[V(...p),s*.68,new T.Color(c)]);
const lift=y=>LOW+y;
const G=1.44; // how far out the kitchen and the table stand
function below(k){
  const sX=(z,y)=>hull(z,y)-.1,END=4.45,Z0=-1.2;
  // floor, planked sides, the shelf under the side decks
  sheet(k,(u,v)=>{const z=mix(DOORZ,END,v);return[mix(-1,1,u)*sX(z,LOW),LOW,z]},36,64,OAK,16,-1);
  both(s=>{
    boards(k,(u,v,o)=>{const z=mix(DOORZ,END,u),y=mix(LOW,deck(z)-.05,v);return[s*(sX(z,y)-o),y,z]},9,60,'#f3efe3',[-s,0,0]);
    skin(k,(u,v)=>{const z=mix(Z0,2.1,u),y=LOW+.1*v;return[s*(sX(z,y)-.02),y,z]},30,1,NAVY,21,[-s,0,0]);
    sheet(k,(u,v)=>{const z=mix(DOORZ,END,u);return[s*mix(side(z)-.08,sX(z,deck(z)),v),deck(z)-.05,z]},44,4,CREAM,0,-s);
    const at=(z,y)=>[s*(wallX(z,y)-.07),y,Math.min(z,front(y))],out=(z,y)=>[s*wallX(z,y),y,z],Y0=z=>deck(z)-.05,Y1=z=>top(z)-.02,face=V(-s,0,0);
    for(const[a,b]of[[DOORZ,-1.1],[1.9,2.2]])sheet(k,(u,v)=>{const z=mix(a,b,u);return at(z,mix(Y0(z),Y1(z),v))},8,6,CREAM,0,s);
    sheet(k,(u,v)=>{const z=mix(3.3,END,u);return at(z,mix(Y0(z),Y1(z),v))},10,6,CREAM,0,s);
    for(const w of WINS){
      pane(k,at,w.a,w.b,Y0,Y1,w.h,CREAM,0,face);
      reveal(k,at,out,w.m,w.h,OAK);
      casing(k,at,w.m,w.h,OAK,s)
    }
    // ribs, and a rail along the top of the planking
    const P=[];
    for(let i=0;i<=12;i++){const z=mix(Z0,END,i/12);P.push(V(s*(side(z)-.1),deck(z)-.05,z))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),40,.028,10),WAL,0,null,29);
    // a warm line of light where the wall meets the ceiling
    for(let i=0,L=[-1.1,.4,1.9,3.3,4.3];i<4;i++){
      const a=L[i]+.05,b=L[i+1]-.05,Q=z=>[s*(side(z)-.105),top(z)-.066,z];
      k.fine(()=>{for(let j=0;j<4;j++)k.st(Q(mix(a,b,j/4)),Q(mix(a,b,(j+1)/4)),.0075,'#ffe0a6',6,1)})
    }
  });
  // ribs: one bent piece of walnut from rail to rail, following the wall, the corner and the ceiling
  for(const z of[-1.1,.4,1.9,3.3])rib(k,z);
  // headlining: narrow painted boards that run the length of the cabin
  {
    const w=z=>side(z)-.05,Y=(x,z)=>top(z)-.045+.1*(1-(x/side(z))**2),X=(z,v)=>mix(-1,1,v)*w(Math.min(z,FWD));
    boards(k,(u,v,o)=>{const z=mix(HATCH[1],front(1.6)-.02,u),x=X(z,v);return[x,Y(x,z)-o,z]},21,30,'#f6eeda',[0,-1,0],.03,.006);
    both(q=>skin(k,(u,v)=>{const z=mix(DOORZ,HATCH[1],v),x=q*mix(HATCH[2],w(z),u);return[x,Y(x,z)-.006,z]},8,8,'#f6eeda',0,[0,-1,0]))
  }
  // the wall over the pillows leans back with the front of the cabin, right up to the ceiling
  // two pieces: in one, the step between them pushed out through the side decks and the roof
  sheet(k,(u,v)=>{const y=mix(LOW,deck(END)-.045,v);return[mix(-1,1,u)*sX(END,y),y,Math.min(END,front(y)-.06)]},16,14,CREAM,0,-1);
  sheet(k,(u,v)=>{const q=mix(-1,1,u),y=mix(deck(END)-.05,top(END)-.03+.1*(1-q*q),v);return[q*(wallX(END,y)-.05),y,Math.min(END,front(y)-.06)]},16,10,CREAM,0,-1);
  steps(k);
  both(s=>{
    // tall lockers either side of the steps
    const h=top(-1.2)-LOW-.02;
    // narrower above the side deck, where the cabin's own wall stands further in
    for(const[y0,y1,o]of[[LOW,.8,1.84],[.8,LOW+h,1.71]])slab(k,o-.46,y1-y0,.05,s*(o+.46)/2,(y0+y1)/2,Z0-.02,SAGE);
    slab(k,.05,h,1.3,s*.49,LOW+h/2,-1.86,CREAM);
    k.fine(()=>{
      door(k,.9,1.06,s*1.07,LOW+.66,Z0+.018,'#8fae9a','#7f9f8b');
      door(k,.9,.62,s*1.07,LOW+1.53,Z0+.018,'#8fae9a','#7f9f8b');
      k.bx(.96,.1,.02,s*1.07,LOW+.05,Z0+.015,NAVY,0,0,0,0,21);
      for(const y of[.3,1.02,1.34,1.74])k.cy(.011,.011,.07,s*1.53,LOW+y,Z0+.026,BRASS,0,10);
      if(s>0){
        k.cy(.17,.17,.02,1.07,LOW+1.53,Z0+.03,'#cfe7ea',.35,34,PI/2);
        k.to(.175,.022,1.07,LOW+1.53,Z0+.038,BRASS,0,0,0,TAU,40);
        for(let i=0;i<8;i++){const a=i*PI/4+.4;k.sp(.009,1.07+S(a)*.176,LOW+1.53+C(a)*.176,Z0+.058,'#8a5f1c',0,1,1,.6,6)}
      }
      else for(let i=0;i<9;i++)k.bx(.79,.034,.008,-1.07,LOW+1.32+i*.0525,Z0+.034,'#9cbaa7',0,0,.55,0,0);
      for(const y of[1.05,1.32]){k.cy(.028,.028,.008,s*.69,LOW+y,Z0+.036,BRASS,0,16,PI/2);knob(k,s*.69,LOW+y,Z0+.055,.022)}
      k.st([s*.47,LOW,Z0+.02],[s*.47,top(-1.2)-.03,Z0+.02],.03,WAL,8)
    })
  });
  // half wall and curtain in front of the bed
  both(s=>{
    const z=2.08;
    for(const[y0,y1,X]of[[LOW,.84,hull(z,.1)-.12],[.84,top(z)-.01,side(z)-.1]])slab(k,X-.64,y1-y0,.045,s*(X+.64)/2,(y0+y1)/2,z,CREAM);
    k.st([s*.64,LOW,z],[s*.64,top(z)-.03,z],.032,WAL,8);
    drape(k,s*.78,z-.05,.32,top(z)-.12-LOW-.45,BRICK,s)
  });
  k.st([-.72,top(2)-.07,2.03],[.72,top(2)-.07,2.03],.014,BRASS,8);
  // lamps, a runner on the floor, string lights
  k.fine(()=>{
    for(const z of[-.35,1.25]){k.cy(.11,.12,.03,0,top(z),z,BRASS,0,24);k.cy(.09,.09,.03,0,top(z)-.02,z,'#fff0cc',1,24)}
    [[.94,3.1,BRICK],[.86,3.0,LINEN],[.78,2.92,NAVY],[.28,2.7,OCHRE]].forEach(([w,l,c],i)=>k.bx(w,.008+i*.004,l,.02,LOW+.006+i*.003,.4,c,0,0,0,0,17));
    // on the half walls: a clock and a glass that tells the weather, and a sign
    k.at(-1.38,0,2.045,PI,()=>{
      for(const[y,c]of[[1.27,'#fbf6e8'],[1.0,'#eef4f2']]){
        k.la([[0,0],[.105,0],[.112,.012],[.104,.036],[.09,.04],[.088,.022],[0,.022]],0,0,0,BRASS,0,2,2);
        tip(k,0,y,0,PI/2,0,()=>k.la([[.088,.024],[.09,.04],[.104,.036],[.112,.012],[.105,0],[.0,.0]].reverse(),0,0,0,BRASS,0,36,2));
        k.cy(.089,.089,.004,0,y,.024,c,.12,32,PI/2);
        for(let i=0;i<12;i++){const a=i*PI/6;k.bx(.005,i%3?.012:.022,.002,S(a)*.074,y+C(a)*.074,.0275,DARK,0,0,0,-a)}
      }
      k.st([0,1.27,.03],[.028,1.307,.03],.0035,DARK,5);k.st([0,1.27,.031],[-.05,1.29,.031],.0025,DARK,5);k.sp(.007,0,1.27,.031,BRASS,0,1,1,.6,8);
      k.st([0,1.0,.03],[.04,1.045,.03],.0028,BRICK,5);k.sp(.007,0,1,.031,BRASS,0,1,1,.6,8)
    });
    k.at(1.3,1.2,2.05,PI,()=>{
      const w=.36,h=.1;
      k.bx(w,h,.012,0,0,.004,'#f7f1e0',0,0,0,0,0);
      both(q=>{k.bx(w+.05,.028,.03,0,q*h/2,.01,WAL,0,0,0,0,29);k.bx(.028,h,.03,q*w/2,0,.01,WAL,0,0,0,0,29)});
      k.sign('HOME SWEET BOAT',.34,0,0,.013,0,'#1d4654','#f7f1e0')
    });
    // the reading lamp over the table: a brass arm on the rib between the windows
    {
      const x=-(wallX(.4,1.42)-.12),y=1.42;
      k.at(x,y,.4,PI/2,()=>{
        k.cy(.034,.038,.02,0,0,0,BRASS,0,24,PI/2);
        k.pipe([[0,0,0],[0,.015,.07],[0,.06,.14],[0,.055,.22],[0,.0,.25]],.0085,BRASS);
        k.sp(.016,0,0,.25,BRASS,0,1,1,1,12);
        k.la([[.03,.03],[.036,.01],[.1,-.085],[.104,-.092]].reverse(),0,-.03,.25,BRICK,0,30,21);
        k.la([[.098,-.09],[.033,.006],[.027,.026]],0,-.03,.25,'#ffe3a6',.95,30,5);
        k.sp(.03,0,-.085,.25,'#fff1cf',1,1,1.1,1,12)
      })
    }
  });
  k.at(G,LOW,.4,-PI/2,()=>galley(k));
  k.at(-G,LOW,.4,PI/2,()=>dinette(k));
  bed(k)
}
function rib(k,z){
  const W=y=>wallX(z,y)-.066,H=x=>top(z)-.05+.1*(1-(x/side(z))**2),r=.17,y0=deck(z)-.03,yc=H(W(top(z)-.1)),xc=W(yc),L=[];
  for(let i=0;i<=8;i++){const y=mix(y0,yc-r,i/8);L.push([W(y),y])}
  for(let i=1;i<8;i++){const t=i/8,q=1-t,a=[W(yc-r),yc-r],b=[xc,yc],c=[xc-r,H(xc-r)];L.push([0,1].map(j=>q*q*a[j]+2*q*t*b[j]+t*t*c[j]))}
  for(let i=0;i<=10;i++){const x=mix(xc-r,0,i/10);L.push([x,H(x)])}
  const F=L.concat(L.slice(0,-1).reverse().map(q=>[-q[0],q[1]])),n=F.length-1;
  const N=F.map((q,i)=>{const a=F[Math.max(0,i-1)],b=F[Math.min(n,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[-y/l,x/l]}),h=.036,d=.05,e=.01;
  // the profile, as strips with crisp edges: side, bevel, face, bevel, side
  const E=[[-h,0],[-h,d-e],[-h+e,d],[h-e,d],[h,d-e],[h,0]];
  for(let j=0;j<5;j++)skin(k,(u,v)=>{
    const i=Math.min(n-1,Math.floor(u*n)),w=u*n-i,a=mix(E[j][0],E[j+1][0],v),o=mix(E[j][1],E[j+1][1],v),g=m=>mix(F[i][m]+N[i][m]*o,F[i+1][m]+N[i+1][m]*o,w);
    return[g(0),g(1),z+a]
  },n,1,WAL,29,[0,j>0&&j<4?-1:-.001,j<2?-1:j>2?1:0])
}
function drape(k,x,z,w,h,c,s){
  const g=new T.PlaneGeometry(w,h,20,8),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=.5-p.getY(i)/h,q=1-.45*Math.exp(-(((t-.55)/.18)**2));p.setXYZ(i,p.getX(i)*q+s*.05*(1-q)*2,p.getY(i),.028*S(p.getX(i)/w*32))}
  g.computeVertexNormals();
  const b=g.clone();
  for(let i=0,ix=b.index.array;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  b.computeVertexNormals();
  const y=LOW+.45+h/2;
  k.add(g,c,0,k.m(x,y,z),17);k.add(b,c,0,k.m(x,y,z),17);
  k.to(.1,.014,x+s*.05,y-h*.05,z,LINEN,0,PI/2,0,TAU,18)
}
function steps(k){
  const n=4,r=(SOLE-LOW)/n,l=(-1.2-DOORZ)/n;
  for(let i=0;i<n;i++){
    const y=SOLE-r*(i+1),z=DOORZ+l*(i+.5);
    if(i<n-1){rb(k,.92,.05,l+.05,.03,0,y,z+.02,OAK,0,0,29);k.bx(.92,r,.02,0,y-r/2,z+l/2,CREAM,0,0,0,0,15);k.bx(.8,.012,.05,0,y+.028,z+l/2-.04,BRASS,0,0,0,0,18)}
  }
  k.bx(.92,r,.02,0,SOLE-r/2,DOORZ+.01,CREAM,0,0,0,0,15);
  both(s=>{
    k.pipe([[s*.47,1.25,-2.38],[s*.425,1.25,-2.34],[s*.415,1.19,-2.25],[s*.415,.5,-1.32],[s*.425,.45,-1.27],[s*.47,.44,-1.25]],.017,BRASS);
    for(const[y,z]of[[1.25,-2.38],[.44,-1.25]])k.cy(.034,.034,.012,s*.462,y,z,BRASS,0,18,0,0,PI/2)
  })
}
function galley(k){
  // counter with cupboards, a round-shouldered fridge at the end by the steps
  const H=.88;
  slab(k,2.4,H-.15,.62,.34,(H-.05)/2+.05,-.09,'#6f8d79');
  slab(k,2.36,.1,.52,.34,.05,-.1,NAVY);
  slab(k,2.46,.045,.98,.34,H,-.2,OAK,16);
  k.pipe([[-.89,H,.29],[1.57,H,.29]],.022,OAK);
  rb(k,.6,1.16,.56,.1,-1.22,.67,-.05,'#d9653f',0,0,21);
  k.fine(()=>{
    // fridge: a dark seal round each door, a grille at the foot, hinges, a badge and two chrome handles
    k.bx(.56,.1,.5,-1.22,.05,-.04,'#26343a',0,0,0,0,18);for(let i=0;i<7;i++)k.bx(.44,.007,.01,-1.22,.03+i*.011,.215,'#5b6b70');
    for(const[y,h]of[[1.045,.36],[.475,.72]]){
      k.bx(.565,h+.012,.02,-1.22,y,.235,'#2c2523',0,0,0,0,18);
      pill(k,.575,h,.07,.035,-1.22,y,.245,'#e8784f',21);
      k.cy(.012,.012,.04,-1.49,y+h/2-.05,.262,CHROME,0,12)
    }
    for(const[y,h]of[[1.0,.17],[.66,.26]]){
      k.pipe([[-.99,y-h/2,.27],[-.99,y-h/2+.01,.315],[-.99,y,.325],[-.99,y+h/2-.01,.315],[-.99,y+h/2,.27]],.012,CHROME);
      both(q=>k.cy(.018,.018,.014,-.99,y+q*h/2,.292,CHROME,0,14,PI/2))
    }
    k.bx(.15,.026,.008,-1.36,1.185,.294,CHROME,0,0,0,0,2);
    // tiles behind the counter, glazed by hand so no two are quite the same
    const TL=['#3f8f92','#4a9c9d','#388387','#56a7a5'];
    for(let i=0;i<26;i++)for(let j=0;j<4;j++){
      const X=-.86+i*.0945,z=.4+X,y=LOW+H+.07+j*.0785;
      if(y>deck(z)-.09)continue;
      k.at(X,H+.07+j*.0785,G-(hull(z,y)-.1)+.016,0,()=>k.bx(.089,.073,.014,0,0,0,hash(i,j)>.93?'#f0e6cf':TL[hash(i*3,j+7)*4|0],0,0,-.1,0,21))
    }
    [['#f2e8cf',-1.33,1.1],['#3f8f92',-1.2,1.03],['#e3b23c',-1.36,.95],['#f4f1e8',-1.26,.62]].forEach(([c,x,y],i)=>rb(k,i==3?.13:.05,i==3?.16:.05,.006,.01,x,y,.32,c));
    k.sp(.03,-1.32,.7,.32,BRICK,0,1,1,.3,10);
    // radio on the fridge
    rb(k,.4,.22,.17,.05,-1.22,1.36,-.05,WAL,0,0,29);
    pill(k,.19,.14,.03,.01,-1.29,1.36,.035,'#d8c49a',17);
    k.cy(.045,.045,.012,-1.1,1.385,.042,'#ffd38a',.95,20,PI/2);
    for(const x of[-1.14,-1.07])k.cy(.015,.017,.02,x,1.305,.045,LINEN,0,10,PI/2);
    // doors, drawers and a towel
    for(let i=1;i<3;i++){
      const x=-.19+i*.62;
      door(k,.6,.5,x+.27,.38,.232,'#8fae9a','#7f9f8b');k.bx(.6,.15,.026,x+.27,.735,.234,'#8fae9a',0,0,0,0,0);k.bx(.52,.085,.008,x+.27,.735,.249,'#98b7a4',0,0,0,0,0);
      for(const y of[.6,.735])k.pipe([[x+.18,y,.25],[x+.19,y,.285],[x+.35,y,.285],[x+.36,y,.25]],.008,BRASS)
    }
    door(k,.52,.67,.13,.465,.232,'#8fae9a','#7f9f8b');
    k.pipe([[-.09,.7,.25],[-.08,.7,.285],[.06,.7,.285],[.07,.7,.25]],.008,BRASS);
    // oven under two rings
    rb(k,.6,.72,.03,.03,-.45,.44,.25,'#2c3a40',0,0,21);
    pill(k,.44,.28,.04,.012,-.45,.4,.265,'#ff9a4d',0,0,.35);
    k.st([-.68,.62,.31],[-.22,.62,.31],.013,CHROME,8);
    for(let i=0;i<4;i++)k.cy(.022,.022,.025,-.63+i*.12,.74,.275,CREAM,0,12,PI/2);
    rb(k,.56,.02,.48,.04,-.45,.915,-.03,'#20292d');
    for(const[x,z]of[[-.58,.06],[-.3,-.1]]){k.to(.08,.01,x,.93,z,x<-.5?'#ff7a3c':CHROME,x<-.5?.95:0,PI/2,0,TAU,22);k.to(.045,.008,x,.93,z,CHROME,0,PI/2,0,TAU,16)}
    k.la([[0,0],[.1,0],[.115,.035],[.1,.1],[.05,.135],[0,.14]],-.58,.94,.06,'#3f8f92',0,24,21);
    k.sp(.016,-.58,1.09,.06,DARK,0,1,1,1,8);
    k.pipe([[-.67,1.05,.06],[-.65,1.16,.06],[-.51,1.16,.06],[-.49,1.05,.06]],.01,DARK);
    k.pipe([[-.49,.99,.06],[-.43,1.03,.06],[-.41,1.07,.06]],.015,'#3f8f92');
    k.la([[0,0],[.1,0],[.105,.09],[.1,.09],[.095,.01],[0,.01]],-.3,.94,-.1,'#c9764a',0,24,2);k.st([-.2,1.01,-.1],[-.02,1.03,-.05],.012,DARK,7);
    // sink and tap
    rb(k,.48,.016,.38,.05,.55,.91,-.05,CHROME);rb(k,.4,.012,.3,.05,.55,.917,-.05,'#5a6d74');
    k.pipe([[.55,.91,-.28],[.55,1.14,-.28],[.55,1.2,-.2],[.55,1.14,-.1]],.016,BRASS);
    both(s=>{k.cy(.013,.013,.05,.55+s*.09,.935,-.28,BRASS,0,8);k.sp(.022,.55+s*.09,.97,-.28,s>0?'#3a8fd0':'#d2502e',0,1,.7,1,8)});
    rb(k,.12,.26,.012,.004,-.01,.575,.298,LINEN,0,0,17);for(const y of[.49,.53])k.bx(.122,.014,.014,-.01,y,.299,BRICK,0,0,0,0,17);
    // board with lunch on it, fruit, jars along the back
    rb(k,.34,.022,.24,.03,1.06,.935,.04,WAL,.15,0,29);
    k.sp(.085,1.04,.985,.04,'#c98a4a',0,1.45,.75,.85,16);for(let i=0;i<4;i++)k.st([.96+i*.05,1.04,0],[.98+i*.05,1.045,.07],.006,'#8d5a2a',5);
    k.sp(.034,1.17,.972,.09,'#d9402f',0,1,.9,1,10);k.sp(.034,1.19,.972,.0,'#d9402f',0,1,.9,1,10);
    k.la([[0,0],[.07,0],[.13,.06],[.14,.07],[.12,.065],[0,.02]],1.38,.91,-.12,'#3f8f92',0,24,21);
    [[0,.05,0,OCHRE],[.06,.05,.03,'#e8862e'],[-.05,.05,.04,'#e8862e'],[.01,.05,-.06,'#d9402f'],[.01,.1,.0,'#e8862e']].forEach(([x,y,z,c])=>k.sp(.043,1.38+x,.94+y,-.12+z,c,0,1,.95,1,12));
    [['#c98a3a',.15],['#7a3f28',.19],['#dcd2b4',.13],['#7f9a45',.17],['#d8402f',.14]].forEach(([c,h],i)=>{
      const x=.86+i*.115;
      k.cy(.045,.045,h,x,.905+h/2,-.42,c,0,14);
      k.cy(.047,.047,.02,x,.915+h,-.42,BRASS,0,14)
    });
    pot(k,-.02,.905,-.42,.06,BRICK,8,10);
    // mugs and two pans on hooks under the walnut rail
    [NAVY,OCHRE,'#3f8f92',BRICK,CREAM].forEach((c,i)=>{const x=.88+i*.12,z=G-(side(.4+x)-.1);k.pipe([[x,1.21,z],[x,1.17,z],[x,1.155,z+.02]],.005,BRASS);mug(k,x,1.065,z+.01,c)});
    [[.13,.07],[.3,.055]].forEach(([x,r])=>{
      const z=G-(side(.4+x)-.1);
      k.st([x,1.22,z],[x,1.12,z],.006,'#8a4f2c',6);
      tip(k,x,1.12-r,z,PI/2,0,()=>k.la([[0,0],[r-.012,0],[r,.012],[r+.004,.036],[r-.004,.036],[r-.008,.014],[0,.008]],0,0,0,'#c9764a',0,28,2))
    })
  })
}
function dinette(k){
  // two benches face each other over a table, like in a camper
  both(s=>{
    slab(k,.6,.28,.96,s*1.2,.22,-.02,'#6f8d79');
    slab(k,.54,.08,.92,s*1.22,.04,-.03,NAVY);
    slab(k,.05,1.02,1.02,s*1.52,.51,-.04,CREAM);
    k.fine(()=>{
      const SEA='#2d6f7c',PIPE='#e9dcc0';
      // two seat cushions with light piping, and a back sewn in channels
      both(q=>{
        const z=-.01+q*.243;
        cush(k,.6,.13,.475,s*1.18,.43,z,SEA);
        for(const y of[.375,.482])k.pipe([[s*.9,y,z-.215],[s*.888,y,z-.19],[s*.884,y,z],[s*.888,y,z+.19],[s*.9,y,z+.215]],.0065,PIPE)
      });
      for(let i=0;i<7;i++)cush(k,.13,.5,.137,s*1.44,.74,-.415+i*.135,SEA);
      k.pipe([[s*1.39,.965,-.47],[s*1.385,.985,-.4],[s*1.385,.985,.38],[s*1.39,.965,.45]],.0075,PIPE);
      k.at(s*.9,0,-.02,-s*PI/2,()=>{door(k,.84,.25,0,.215,.012,'#8fae9a','#7f9f8b');knob(k,0,.285,.045,.017)});
      rb(k,.075,.035,1.05,.02,s*1.51,1.035,-.04,WAL,0,0,29)
    })
  });
  k.fine(()=>{
    pillow(k,.38,.17,.38,1.3,.68,-.27,OCHRE,.12,0,1.25);pillow(k,.36,.16,.36,-1.3,.67,.18,BRICK,-.1,0,-1.25);pillow(k,.32,.14,.32,1.26,.66,.2,LINEN,-.12,0,1.2);
    // a jumper left on the seat, folded
    [0,1,2].forEach(i=>cush(k,.32-i*.012,.034,.27-i*.01,-1.13,.515+i*.03,-.22,i==1?'#28576a':NAVY,.3))
  });
  // the table
  k.cy(.05,.05,.7,0,.35,-.12,BRASS,0,18);k.cy(.17,.19,.03,0,.02,-.12,BRASS,0,26);
  rb(k,1.06,.04,.92,.09,0,.715,-.08,OAK,0,0,16);slab(k,.98,.006,.84,0,.735,-.08,'#c08c57',16);
  k.fine(()=>{
    k.pipe([[-.5,.72,.385],[0,.72,.39],[.5,.72,.385]],.016,WAL);
    // a sea chart, with a ring of coffee and one spot circled in red
    k.at(-.1,.745,-.05,.12,()=>{
      rb(k,.66,.006,.46,.01,0,.004,0,'#ecdcb2',0,0,17);
      const isle=[[-.2,.05,.09],[-.1,-.1,.05],[.16,.08,.07],[.05,.14,.03]];
      for(const[x,z,r]of isle){k.cy(r,r,.003,x,.009,z,'#b9c79a',0,9);for(const q of[1.35,1.7])k.to(r*q,.0016,x,.009,z,'#5fa3ad',0,PI/2,0,TAU,20)}
      for(let i=1;i<6;i++){k.bx(.002,.002,.46,-.33+i*.11,.0085,0,'#b79d6a');k.bx(.66,.002,.002,0,.0085,-.23+i*.077,'#b79d6a')}
      k.to(.045,.0035,.17,.011,-.12,'#c8321c',0,PI/2,0,TAU,24);
      both(s=>k.st([.17-s*.022,.012,-.142],[.17+s*.022,.012,-.098],.003,'#c8321c',4));
      k.pipe([[-.2,.011,.05],[-.05,.011,.04],[.06,.011,-.04],[.13,.011,-.1]],.0022,'#c8321c');
      k.to(.036,.002,-.24,.0095,-.16,'#a0764a',0,PI/2,0,TAU,20)
    });
    // dividers, a pencil, a brass magnifier, coffee and a lamp
    k.st([.2,.765,.12],[.3,.765,-.02],.005,YEL,6);
    k.to(.045,.007,.33,.76,.14,BRASS,0,PI/2,0,TAU,22);k.st([.365,.76,.17],[.43,.76,.225],.009,WAL,7);
    mug(k,-.42,.745,.18,BRICK);
    k.la([[0,0],[.05,0],[.06,.02],[.055,.16],[.03,.2],[.035,.22],[0,.22]],.4,.745,-.36,'#3f7f6a',0,18,21);
    [0,1,2].forEach(i=>{
      const a=i*2.1;
      k.pipe([[.4,.95,-.36],[.4+S(a)*.03,1.06,-.36+C(a)*.03],[.4+S(a)*.08,1.15,-.36+C(a)*.08]],.004,'#4c8a3e');
      for(let j=0;j<6;j++)k.sp(.018,.4+S(a)*.08+S(j)*.02,1.16,-.36+C(a)*.08+C(j)*.02,['#f3d9e6',OCHRE,'#f4f1e8'][i],0,1,.6,1,6)
    });
  })
}
function bed(k){
  const Y=.02,E=4.36,X=(z,y=.1)=>hull(z,y)-.14,Z=2.2;
  // drawers, then a mattress cut to the shape of the bow
  sheet(k,(u,v)=>[mix(-1,1,u)*X(Z,LOW+.05),mix(LOW,Y,v),Z],2,1,OAK,16,-1);
  const m=(z,g)=>Math.max(.1,X(z)-g);
  sheet(k,(u,v)=>{const z=mix(Z,E,v);return[mix(-1,1,u)*m(z,.0),Y,z]},4,10,OAK,16,-1);
  sheet(k,(u,v)=>{const z=mix(Z+.02,E,v),x=mix(-1,1,u),e=Math.max(Math.abs(x)**8,(1-v)**14);return[x*m(z,.03),Y+.2-.05*e,z]},22,22,LINEN,17,-1);
  sheet(k,(u,v)=>[mix(-1,1,u)*m(Z,.03),mix(Y,Y+.16,v),Z+.02],16,2,LINEN,17,-1);
  k.fine(()=>{
    both(s=>{
      rb(k,1.0,.32,.03,.03,s*.56,LOW+.25,Z-.01,'#c4925f',0,0,29);
      k.pipe([[s*.56-.09,LOW+.28,Z-.025],[s*.56-.07,LOW+.28,Z-.055],[s*.56+.07,LOW+.28,Z-.055],[s*.56+.09,LOW+.28,Z-.025]],.01,BRASS)
    });
    // a patchwork quilt in one piece: every patch is puffed up between its seams, and it hangs over the edge
    const Q=[BRICK,LINEN,OCHRE,NAVY,'#3f8f92','#e9c7a0',SAGE],W=.235,R=.05;
    const lay=(x,t,o)=>{ // t: along the bed from the edge; below 0 it hangs down
      const z=Z+.02+Math.max(0,t),w=m(z,-.06),X=cl(x,-w,w),e=Math.abs(X)/w,y=Y+.225-.05*e**8+.012*S(x*3.1+t*1.7)+.009*S(t*5-x*2);
      if(t>=R)return[X,y+o,z];
      const a=cl((R-t)/R,0,PI/2)*1,d=Math.max(0,R*(1-PI/2)-t);
      return[X,y-R*(1-C(a))-d+o*C(a),Z+.02+R-S(a)*(R+.03)-o*S(a)-.012*S(x*9)*cl(d*6,0,1)]
    };
    for(let i=0;i<18;i++)for(let j=-1;j<6;j++){
      const x0=(i-9)*W,t0=j*W;
      if(Math.min(Math.abs(x0),Math.abs(x0+W))>m(Z+Math.max(0,t0),.02))continue;
      const c=Q[(i*3+(j+1)*5+(hash(i,j+1)*2|0))%7];
      skin(k,(u,v)=>lay(x0+u*W,t0+v*W,.02*Math.pow(S(cl(u,0,1)*PI)*S(cl(v,0,1)*PI),.45)),7,7,c,17,j<0?[0,0,-1]:[0,1,0])
    }
    // the sheet, folded back over the quilt
    skin(k,(u,v)=>{const x=mix(-1,1,u)*m(Z+1.45,.03),t=6*W-.05+v*.24;const q=lay(x,t,.012+.022*Math.pow(S(v*PI),.5));return q},26,8,'#fbf8ef',17,[0,1,0]);
    pillow(k,.86,.24,.48,-.5,Y+.33,3.92,'#f8f4e9',-.35,.04);pillow(k,.86,.24,.48,.5,Y+.33,3.92,'#f8f4e9',-.35,-.04);
    pillow(k,.42,.18,.36,.08,Y+.4,3.68,OCHRE,-.55,.1);
    // headboard, sewn in channels
    for(let i=0;i<9;i++){const w=X(4.36,.4)*2-.08;cush(k,w/9+.004,.46,.09,-w/2+w*(i+.5)/9,Y+.46,4.37,'#2d6f7c')}
    // open book, and lamps either side
    tip(k,.62,Y+.27,2.75,0,.5,()=>both(s=>{tip(k,s*.075,.01,0,0,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,s*.12));rb(k,.15,.018,.21,.005,0,0,0,'#f4ecd8');k.o=o})}));
    both(s=>{
      const z=3.95,x=X(z,.55)-.02;
      k.cy(.05,.05,.03,s*x,.6,z,BRASS,0,14,0,0,PI/2);
      k.pipe([[s*x,.6,z],[s*(x-.12),.58,z],[s*(x-.16),.68,z]],.012,BRASS);
      k.la([[.1,-.08],[.055,.06],[.045,.06]],s*(x-.16),.74,z,'#ffd896',.9,20,5);
      // a shelf of books along each side
      const a=2.35,b=3.55;
      sheet(k,(u,v)=>{const q=mix(a,b,u);return[s*(X(q,.42)-.17*(1-v)+.03),.44,q]},8,1,WAL,29,s);
      k.pipe([a,2.75,3.15,b].map(q=>[s*(X(q,.42)-.14),.5,q]),.012,BRASS);
      for(let i=0,q=a+.05;q<b-.12;i++){
        const t=.032+hash(i,s+4)*.035,h=.17+hash(s+7,i)*.08,yaw=Math.atan2(X(q+.1,.42)-X(q,.42),.1);
        if(hash(i,s+20)>.86){pot(k,s*(X(q,.42)-.07),.445,q+.06,.045,i%2?BRICK:LINEN,i,9);q+=.16;continue}
        rb(k,.13,h,t*.92,.006,s*(X(q,.42)-.065),.445+h/2,q+t/2,[NAVY,BRICK,SAGE,OCHRE,LINEN,'#3f8f92','#80502f','#a8503f'][hash(i*3,s+9)*8|0],s*yaw,0,17);
        q+=t
      }
    });
    // a porthole picture over the pillows
    const z=Math.min(4.43,front(1.1)-.08);k.cy(.2,.2,.02,0,1.1,z,'#9fd0dd',.3,36,PI/2);
    k.at(0,1.1,z-.013,PI,()=>{
      k.add(new T.CircleGeometry(.055,24),'#ffe2a0',.6,k.m(.07,.05,0));
      [['#4f9fb0',.02,.001],['#2f7f93',-.045,.002],['#1f6178',-.11,.003]].forEach(([c,y,o],n)=>{
        const P=new T.Shape,r=.198,L=[];
        for(let i=0;i<=16;i++){const x=mix(-1,1,i/16)*Math.sqrt(r*r-y*y);L.push([x,y+.012*S(i*1.5+n*2)*(i%16?1:0)])}
        P.moveTo(...L[0]);L.slice(1).forEach(q=>P.lineTo(...q));P.absarc(0,0,r,Math.asin(y/r),-PI-Math.asin(y/r),true);
        k.add(new T.ShapeGeometry(P,20),c,.25,k.m(0,0,o))
      });
      k.to(.21,.028,0,0,.004,BRASS,0,0,0,TAU,44);
      for(let i=0;i<8;i++){const a=i*PI/4+.39;k.sp(.01,S(a)*.213,C(a)*.213,.032,'#8a5f1c',0,1,1,.6,6)}
    })
  })
}

/* ---------- soft shadows, painted into the colours like the lamplight ----------
   The cabin is put on a coarse grid of filled and empty cells. From every corner a few short lines go out: the more of them run into
   something, the darker it is there. So it is darker under the table, between cushions and where walls meet, and costs nothing to draw */
function settle(k,from){
  const N=.055,X0=-2.55,Y0=-.55,Z0=-2.65,nx=93,ny=50,nz=135,grid=new Uint8Array(nx*ny*nz),bs=[k.A,k.B];
  const cell=(x,y,z)=>{const a=(x-X0)/N|0,b=(y-Y0)/N|0,c=(z-Z0)/N|0;return a<0||b<0||c<0||a>=nx||b>=ny||c>=nz?-1:a+nx*(b+ny*c)};
  bs.forEach((b,q)=>{
    const p=b.p,ix=b.i;
    for(let t=from[q].i;t<ix.length;t+=3){
      const a=ix[t]*3,c=ix[t+1]*3,d=ix[t+2]*3,ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2];
      const n=Math.min(60,1+(Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz))/N*1.3|0));
      for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const e=cell(p[a]+(ux*i+vx*j)/n,p[a+1]+(uy*i+vy*j)/n,p[a+2]+(uz*i+vz*j)/n);if(e>=0)grid[e]=1}
    }
  });
  const D=[];
  for(let i=0;i<20;i++){const y=1-(i+.5)/10,r=Math.sqrt(1-y*y),a=i*2.39996;D.push([C(a)*r,y,S(a)*r])}
  bs.forEach((b,q)=>{
    for(let i=from[q].p;i<b.p.length;i+=3){
      if(b.m[i]>.55)continue; // a light
      const n=[b.n[i],b.n[i+1],b.n[i+2]],x=b.p[i]+n[0]*N*1.3,y=b.p[i+1]+n[1]*N*1.3,z=b.p[i+2]+n[2]*N*1.3;
      let hit=0,all=0;
      for(const d of D){
        const f=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];
        if(f<.15)continue;
        all+=f;
        for(let s=1;s<8;s++){const l=s*N*1.05,e=cell(x+d[0]*l,y+d[1]*l,z+d[2]*l);if(e>=0&&grid[e]){hit+=f*(1-(s-1)/8);break}}
      }
      const o=all?hit/all:0,g=1-.78*o;
      b.c[i]*=g;b.c[i+1]*=g*(1-.05*o);b.c[i+2]*=g*(1-.1*o)
    }
  })
}

/* ---------- parts that move ---------- */
// the flag in the wind: every point of the cloth moves, more towards the loose end, and its light with it (Tyler, Dec 31 2026)
const FH=.46,FL=.87,rest=new WeakMap;
function wave(o,t){
  o.quaternion.copy(STAFFQ).multiply(QT.setFromAxisAngle(YUP,.3+.1*S(t*.9)+.05*S(t*2.3)));
  o.traverse(m=>{
    const g=m.geometry;
    if(!m.visible||!g||!g.attributes.position)return;
    const p=g.attributes.position,n=g.attributes.normal;
    let r=rest.get(g);
    if(!r)rest.set(g,r=[p.array.slice(),n.array.slice()]);
    const gust=.8+.2*S(t*.8);
    for(let i=0;i<p.count;i++){
      const z=r[0][i*3+2];
      if(z>-.034*FL/.87)continue; // the sleeve on the staff stays
      const u=(-z/FL-.04)/.96,v=(-r[0][i*3+1]-.07*u*u)/FH,a=u*7.5-v*1.3-t*6.2,b=u*13+v*2.1-t*9.7,e=u*(1.5-.5*u)*gust;
      const du=(.06*7.5*C(a)+.02*13*C(b))*e+(.06*S(a)+.02*S(b))*(1.5-u)*gust,dv=(-.06*1.3*C(a)+.02*2.1*C(b))*e;
      const y=dv/FH,w=du/FL,l=Math.sign(r[1][i*3]||1)/Math.hypot(1,y,w);
      p.setXYZ(i,r[0][i*3]+(.06*S(a)+.02*S(b))*e,r[0][i*3+1]-.02*S(a)*u,z+.03*u*(1-gust));
      n.setXYZ(i,l,y*l,w*l)
    }
    p.needsUpdate=n.needsUpdate=true
  })
}
// the same on a copy of the boat (js/game/intro.js)
function fly(boat,t){
  const q=dyn.find(d=>d.flag),o=boat.children.find(c=>Math.hypot(c.position.x-q.at[0],c.position.y-q.at[1],c.position.z-q.at[2])<.01);
  if(o)wave(o,t)
}
const cast=(k,f)=>dry(k,()=>k.fine(f)),dyn=[
  // the wheel, idling with the swell
  {at:WHEEL,rx:-.42,mk:k=>cast(k,()=>{
    k.to(.235,.021,0,0,0,WAL,0,0,0,TAU,56);
    k.to(.214,.006,0,0,-.004,BRASS,0,0,0,TAU,56);
    for(let i=0;i<5;i++){const a=i*TAU/5;k.pipe([[S(a)*.045,C(a)*.045,.03],[S(a)*.13,C(a)*.13,.022],[S(a)*.222,C(a)*.222,0]],.0115,CHROME)}
    tip(k,0,0,.035,-PI/2,0,()=>k.la([[0,.045],[.03,.04],[.05,.02],[.055,-.01],[.03,-.02]].reverse(),0,0,0,CHROME,0,30,2));
    k.cy(.026,.026,.006,0,0,-.012,BRASS,0,24,PI/2);
    k.cy(.026,.03,.2,0,0,.13,CHROME,0,18,PI/2)
  }),an:(o,t)=>{o.rotation.z=.16*S(t*.37)+.07*S(t*.91)}},
  // the flag
  {at:V(...STAFF[1]).addScaledVector(STAFFV,-.07).toArray(),mk:k=>cast(k,()=>{
    // stars and stripes. Down (-y) is along the leaning staff, so the whole edge stays on it; it waves more towards the end
    const at=(u,v,o=0)=>[o,-FH*v-.07*u*u,-FL*(.04+.96*u)],H=FH,L=FL;
    for(const s of[1,-1]){
      for(let i=0;i<13;i++)sheet(k,(u,v)=>at(u,(i+v)/13),16,1,i%2?'#f6f3ec':'#b5202f',17,s);
      sheet(k,(u,v)=>at(u*.4,v*7/13,-s*.004),8,3,'#1f2f5c',17,s);
      const P=[];
      for(let r=0;r<9;r++)for(let c=0;c<(r%2?5:6);c++){
        const u=(r%2?.0667:.0333)+c*.0667,v=(r+1)*.0538,q=i=>{const a=i*PI/5,d=i%2?.0055:.0135;return at(u+S(a)*d/L,v-C(a)*d/H,-s*.008)};
        for(let i=0;i<10;i++)P.push(...at(u,v,-s*.008),...(s>0?[...q(i),...q(i+1)]:[...q(i+1),...q(i)]))
      }
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));
      g.computeVertexNormals();
      k.add(g,'#ffffff',0,null,17)
    }
    // the white sleeve the staff goes through, between two rings
    k.cy(.0235,.0235,H,0,-H/2,0,'#f6f3ec',0,18);
    for(const y of[.006,-H-.006])k.cy(.026,.026,.012,0,y,0,BRASS,0,18)
  }),flag:1,an:wave},
  ...RACKED,
  // the supply crate: box, lid, and the ore in it. lid is 0 shut to 1 open
  {at:CRATE,mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{
    rb(k,.62,.03,.42,.012,0,.02,0,'#d9622f');
    both(s=>{rb(k,.62,.32,.025,.01,0,.17,s*.2,'#d9622f');rb(k,.025,.32,.42,.01,s*.3,.17,0,'#d9622f');rb(k,.055,.34,.43,.012,s*.18,.17,0,'#e9efe9')});
    rb(k,.1,.08,.02,.01,0,.25,.215,DARK);
    k.bx(.055,.013,.006,0,.26,.228,'#8ff5e4',1);
    k.sign('SUPPLIES',.3,0,.115,.228,0,'#fff4dc','#a8421c')
  })),an(){}},
  {at:[CRATE[0]+.21,CRATE[1]+.345,CRATE[2]],mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{
    rb(k,.64,.055,.44,.02,0,.025,.21,'#c4532a');
    both(s=>rb(k,.055,.061,.445,.012,s*.18,.025,.21,'#e9efe9'))
  })),an(o){o.rotation.z=-1.8*B.lid*B.lid*(3-2*B.lid)}},
  {at:CRATE,mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{
    for(let i=0;i<18;i++)k.sp(.055,-.24+(i%9)*.06,.16+.05*(i%3),i<9?-.08:.08,['#c2552f','#e3c67c','#2a9f83'][i%3],0,1.1,.9,1,7)
  })),an(o){
    o.visible=B.lid<.8
  }}
];

const B={
  LOW,SOLE,BACK,KEEL,hull,deck,nose,dyn,fly,lid:0,
  bits:{sheet,skin,slab,door,rope,dry,rr,lantern}, // for the other boat (js/society.js)
  mk(k){
    shell(k);
    platform(k);
    dry(k,()=>{decks(k);cabin(k);rails(k);shelter(k);helm(k);aft(k);k.fine(()=>onRoof(k))});
    // the ceiling over the wheel would be gray by day and black at night: it gets the light of its own lamps
    for(const[q,i]of[[k.A,0],[k.B,1]]){
      const cut={p:q.p.slice(0,CEIL[1][i]),n:q.n,c:q.c,m:q.m};
      lamplight(cut,CEIL[0][i],0,0,0,CEILS,-9)
    }
    // the home below is lit by its own lamps, painted into the colours
    const a=k.A.p.length,b=k.B.p.length,from=[k.A,k.B].map(q=>({p:q.p.length,i:q.i.length}));
    dry(k,()=>k.fine(()=>below(k)));
    // nothing below deck may come out through the hull, so what does is pushed back in
    for(const[q,i]of[[k.A.p,a],[k.B.p,b]])for(let j=i;j<q.length;j+=3){
      const w=hull(q[j+2],q[j+1])-.07;
      if(q[j+1]<.8&&Math.abs(q[j])>w)q[j]=Math.sign(q[j])*Math.max(0,w)
    }
    lamplight(k.A,a,0,0,0,LAMPS,LOW);
    lamplight(k.B,b,0,0,0,LAMPS,LOW);
    settle(k,from)
  },
  /* where you can stand, and how high the floor is there. y: how high you are now, because the cabin is under the walkways */
  floor(x,z,y){
    const L=[],a=Math.abs(x);
    if(z>-7.02&&z<-6&&a<1.7&&(z<-6.25||x>.6&&x<1.26))L.push(.13);
    if(z>-6.1&&z<=DOORZ&&a<hull(z,SOLE)-.3&&!(z<-5.35&&(x<.55||x>1.5))&&!(z<-5.95&&(x<.6||x>1.26))
      &&!(z>(x<0?-3.42:-3.22)&&a>.32&&a<1.84)                                   // wheel and workbench
      &&!(x>1.4&&z<-4.5&&z>-5.4)&&!(x>1.48&&z>-4.4&&z<-3.5)&&!(x<-1.58&&z<-4.05&&z>-5.35)
      &&!(Math.hypot(x+1.14,z+4.05)<.5))L.push(a>1.84&&z>-2.8?mix(SOLE,deck(DOORZ),cl((z+2.8)/.3,0,1)):SOLE);
    if(z>DOORZ-.01&&z<-1.2&&a<.28)L.push(mix(SOLE,LOW,(z-DOORZ)/1.3));
    if(z>=-1.2&&z<1.98&&x>-.8&&x<.82)L.push(LOW);
    if(z>DOORZ-.01&&z<4.85&&a>side(z)+.13&&a<hull(z,deck(z))-.17)L.push(deck(z));
    if(z>=4.75&&z<5.95&&a<hull(z,deck(z))-.24&&!(Math.hypot(x+.28,z-5.2)<.3))L.push(deck(z));
    let q=null;
    for(const v of L)if(Math.abs(v-y)<.42&&(q==null||Math.abs(v-y)<Math.abs(q-y)))q=v;
    return q
  },
  solid(x,y,z){
    return y>KEEL-.25&&y<1&&z>BACK&&z<nose(y)&&Math.abs(x)<hull(z,Math.max(y,KEEL+.1))||y>-.08&&y<.2&&z<=BACK&&z>-7.1&&Math.abs(x)<1.85
  },
  spots:{bed:[0,.35,2.75],sink:[1.49,.62,.95],food:[1.34,.55,-.82],bench:[1.14,1.4,-2.8],plate:[1.14,SOLE+.714,DOORZ-.385],crate:[1.73,.85,-4.95],wheel:[-1.14,1.4,-3.2],dive:[.93,.0,-7.05],chart:[-1.39,.32,.35]}
};
return B
})();
