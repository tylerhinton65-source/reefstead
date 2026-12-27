/* The boat you start on: an old wooden cruiser at anchor, with a little home below deck.
   The bow is +z, +x is the left side when you face the bow, and y = 0 is the waterline. js/game/boat.js floats it and walks you round it.
   Above: the open deck at the back with the wheel, workbench and supply crate, walkways past the cabin, and the front deck.
   Below, down four steps: kitchen on the left, dinette on the right, bed in the bow.
   hull(z,y) is half the width of the hull; the same sum is in js/surface.js, which keeps the sea out of it. */
const BOAT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const{Kit,hash,blade,C:{COR,TEA,YEL}}=MODELS,{pill,cush,mug}=ROOMS.bits,{rb,cap,tip,pot,greens,hollow,knob,maker,helmet,lamplight}=POD.bits;
const NAVY='#1d4654',CREAM='#f3ead6',WHITE='#f4f1e8',TEAK='#b98a5a',OAK='#b98350',WAL='#80502f',BRASS='#d9a441',CHROME='#c3cdd0',DARK='#26343a',LINEN='#e9dfcb',SAGE='#7d9a86',BRICK='#c4623f',OCHRE='#dd9b45',WARM='#ffdfa8',GLOW='#ffc56b',ROPE='#cdb588',HULL='#10243d',KEELC='#17212c',LINE='#d2212e',TINT='#0d1820',SNOW='#f7f8f6';

/* ---------- the lines of the hull ---------- */
const KEEL=-1.15,BACK=-6.2,SOLE=.5,LOW=-.45,DOORZ=-2.5,FWD=4.7; // deck at the back, floor below, where the cabin starts and ends
const full=y=>Math.pow(cl((y-KEEL)/1.9,0,1.4),.28),nose=y=>6.25+1.15*cl((y-KEEL)/2.4,0,1.1);
const prof=u=>u<.45?1-.1*((.45-u)/.45)**2:Math.pow(Math.max(0,1-((u-.45)/.55)**2.4),.9);
const hull=(z,y)=>2.2*full(y)*prof(cl((z-BACK)/(nose(y)-BACK),0,1));
const sheer=z=>z>0?.96+.62*(z/7.4)**2:.96+.1*(z/6.2)**2,deck=z=>sheer(z)-.13;
const side=z=>Math.min(1.58,hull(z,deck(z))-.6),top=z=>1.74-.03*Math.max(0,z);     // the cabin's side walls and roof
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
function trim(k,at,mx,h,r,c,grow){
  const P=outline(h,mx,grow).map(q=>V(...at(q.x,q.y)));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P,true,'centripetal'),P.length*2,r,7,true),c,0,null,29)
}
function reveal(k,at0,at1,mx,h,c){
  const P=outline(h,mx);
  for(const s of[1,-1])sheet(k,(u,v)=>{const q=P[Math.round(u*P.length)%P.length];return(v?at1:at0)(q.x,q.y)},P.length,1,c,15,s)
}
const both=f=>{for(const s of[1,-1])f(s)};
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
    sheet(k,(u,v)=>at(u,v*W,s),60,14,HULL,21,-s);
    sheet(k,(u,v)=>at(u,mix(W,1,v),s,.022),60,2,SNOW,21,-s);
    sheet(k,(u,v)=>at(u,W,s,.022*v),60,1,SNOW,21,s);
    sheet(k,(u,v)=>on(low(u,red(u)+.075*v,.007)),60,1,LINE,21,-s);
    sheet(k,(u,v)=>on(low(u,KEEL+(-.1-KEEL)*v*v)),46,9,KEELC,21,-s);
    // a steel strip to rub against the dock, and the white top edge
    for(const[t,r,c,g]of[[W,.017,CHROME,2],[1,.04,SNOW,21]])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:22},(_,i)=>V(...at(i/21,t,s,.025)))),60,r,7),c,0,null,g);
    sheet(k,(u,v)=>{const z=mix(BACK,7.15,u),x=hull(z,sheer(z));return[s*mix(Math.max(0,x-.13),x+.04,v),sheer(z)+.03,z]},46,1,SNOW,21,s);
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
  sheet(k,(u,v)=>{const y=KEEL+(SOLE-KEEL)*v*v;return[(u*2-1)*hull(BACK,y),y,BACK]},16,10,(x,y)=>y<-.1?KEELC:HULL,21,-1);
  sheet(k,(u,v)=>{const y=.25+.075*v;return[(u*2-1)*(hull(BACK,y)+.007),y,BACK-.007]},8,1,LINE,21,-1);
  for(const[a,b]of[[-1,GATE[0]],[GATE[1],1]]){
    const X=(u,y)=>mix(a==-1?-hull(BACK,y):a,b==1?hull(BACK,y):b,u);
    sheet(k,(u,v)=>{const y=mix(SOLE,Yb(BACK),v);return[X(u,y),y,BACK]},8,2,HULL,21,-1);
    sheet(k,(u,v)=>{const y=mix(SOLE,Yb(BACK),v);return[X(u,y)*(.97),y,BACK+.1]},8,2,WHITE,21,1);
    sheet(k,(u,v)=>[X(u,1)*1.01,Yb(BACK)+.03,BACK+.13-v*.19],8,1,SNOW,21,1)
  }
  for(const x of GATE)rb(k,.05,.62,.14,.02,x,.8,BACK+.05,SNOW,0,0,21);
  k.sign('OUT OF OFFICE',1.7,-.62,.78,BACK-.016,PI,'#f0d48a',HULL);
  // keel, rudder, propeller, stem
  k.bx(.14,.34,8.6,0,KEEL-.08,.2,KEELC,0,0,0,0,21);
  k.bx(.07,.85,.5,0,-.95,BACK+.1,KEELC,0,0,0,0,21);
  k.pipe([[0,KEEL,5.3],[0,-.8,6.3],[0,0,nose(0)+.01],[0,sheer(7.2)+.05,nose(1.33)+.03]],.04,HULL);
  k.cy(.06,.06,1.1,0,-.98,BACK+.95,BRASS,0,12,PI/2);
}
function platform(k){
  rb(k,3.2,.09,.86,.12,0,.08,BACK-.44,TEAK,0,0,16);
  both(s=>k.st([s*1.2,.04,BACK-.75],[s*1.1,-.55,BACK-.02],.03,CHROME,8));
  k.fine(()=>{
    // the ladder you climb in by
    both(s=>k.pipe([[.93+s*.2,.12,BACK-.55],[.93+s*.2,.72,BACK-.62],[.93+s*.2,.72,BACK-.86],[.93+s*.2,.1,BACK-.93],[.93+s*.2,-1.15,BACK-1.02]],.022,CHROME));
    for(let i=0;i<5;i++)rb(k,.4,.03,.09,.015,.93,-.08-i*.25,BACK-.945-i*.018,TEAK,0,0,29);
    rb(k,3.22,.05,.03,.01,0,.075,BACK-.87,SNOW);
    // fins and a mask left ready
    for(const x of[-.55,-.3])tip(k,x,.14,BACK-.45,-PI/2+.04,x*.6,()=>{k.add(new T.CylinderGeometry(.13,.07,.42,4,1),COR,0,k.m(0,.06,0,0,PI/4,0,1,1,.16),18);cap(k,.055,.14,0,-.22,.04,DARK)});
  })
}

/* ---------- on deck ---------- */
function decks(k){
  // the open deck at the back
  sheet(k,(u,v)=>{const z=mix(BACK+.08,DOORZ,v);return[mix(-1,1,u)*(hull(z,SOLE)-.08),SOLE,z]},2,8,TEAK,16,-1);
  both(s=>{
    sheet(k,(u,v)=>{const z=mix(BACK+.08,DOORZ,u),y=mix(SOLE,sheer(z)+.02,v);return[s*(hull(z,y)-.1),y,z]},14,2,WHITE,21,s);
    // walkways beside the cabin
    sheet(k,(u,v)=>{const z=mix(DOORZ,FWD,u);return[s*mix(side(z)-.02,hull(z,deck(z))-.06,v),deck(z),z]},26,2,TEAK,16,s);
    sheet(k,(u,v)=>{const z=mix(DOORZ,7.1,u),y=mix(deck(z),sheer(z)+.03,v);return[s*Math.max(.01,hull(z,y)-.07),y,z]},34,1,WHITE,21,s);
    k.bx(.62,.36,.03,s*1.82,.67,DOORZ,SNOW,0,0,0,0,21);
    rb(k,.46,.17,.3,.03,s*1.72,.585,DOORZ-.17,TEAK,0,0,16)
  });
  sheet(k,(u,v)=>{const z=mix(FWD-.02,7.1,v);return[mix(-1,1,u)*Math.max(.02,hull(z,deck(z))-.06),deck(z),z]},4,10,TEAK,16,-1);
}
/* the wheelhouse: its big dark windows come down over the cabin's own, and lean with the windscreen.
   The dark glass is only there from the outside, so from the wheel and from below you see straight out */
const RAKE=y=>2.25-.87*(y-1.06),REAR=y=>-1.25+.35*(y-1.06),HT={y:2.72,z0:-3.85,w:1.6};
// the sky lies in the glass: paler towards the top, with a slanting band of light across it
const TOPS=new T.Color('#4d6f86'),DIM=new T.Color(TINT),mixed=new T.Color;
const tint=(x,y,z)=>mixed.copy(DIM).lerp(TOPS,cl((y-1.5)/1.1,0,1)*.42+.3*ss(.16,0,Math.abs((z+x*.6+y*.87+.5)%1.7-.5)));
const shade=(k,s,z0,z1,y0,y1)=>sheet(k,(u,v)=>{
  const q=(1-C(v*PI))/2,y=mix(y0,y1,q),d=Math.min(q,1-q)*(y1-y0),R=.09,e=d<R?R-Math.sqrt(R*R-(R-d)**2):0,z=mix(z0(y)+e,z1(y)-e,u);
  return[s*(wallX(z,y)+.014),y,z]
},40,16,tint,21,-s);
function cabin(k){
  const Y1=z=>top(z),A=s=>(z,y)=>[s*wallX(Math.min(z,front(y)),y),y,Math.min(z,front(y))];
  both(s=>{
    const at=A(s),face=V(s,0,0);
    for(const[a,b]of[[DOORZ,-1.1],[1.9,2.2]])sheet(k,(u,v)=>{const z=mix(a,b,u);return at(z,mix(deck(z),Y1(z),v))},4,2,SNOW,21,-s);
    sheet(k,(u,v)=>{const z0=mix(3.3,FWD,u),y=mix(deck(z0),Y1(z0),v);return at(mix(3.3,front(y),u),y)},8,3,SNOW,21,-s);
    for(const w of WINS)pane(k,at,w.a,w.b,deck,Y1,w.h,SNOW,21,face);
    shade(k,s,REAR,RAKE,1.04,2.54);
    shade(k,s,y=>-2.4,y=>REAR(y)-.26,1.2,2.54);
    shade(k,s,y=>RAKE(y)+.13,y=>3.52-.45*(y-1.06),1.02,1.55);
    // what holds the wheelhouse roof up, seen from both sides
    const part=(z0,z1,y0,y1)=>{for(const o of[0,1])sheet(k,(u,v)=>{const y=mix(y0,y1,v),z=mix(z0(y),z1(y),u);return[s*(wallX(z,y)-o*.045),y,z]},8,4,SNOW,21,o?s:-s)};
    part(y=>DOORZ,y=>RAKE(y)+.16,2.5,2.66);
    part(y=>DOORZ,y=>-2.36,1.7,2.52);
    part(y=>REAR(y)-.3,y=>REAR(y)+.04,1.7,2.52);
    part(y=>RAKE(y)-.04,y=>RAKE(y)+.16,1.7,2.52);
    // a bracket sweeps back to carry the end of the roof
    part(y=>DOORZ-.75*Math.pow(cl((y-1.5)/1.16,0,1),1.7),y=>DOORZ+.02,1.5,2.66)
  });
  // the windscreen: three panes, bowed forward
  const scr=(x,y,o=0)=>{const e=RAKE(y)+.16;return[x*wallX(e,y),y,e+.3*(1-x*x)+o]};
  sheet(k,(u,v)=>scr(mix(-.97,.97,u),mix(1.74,2.56,v),.012),40,10,tint,21,1);
  for(const[a,b,c,d]of[[-1,1,2.5,2.68],[-.36,-.31,1.74,2.52],[.31,.36,1.74,2.52]])for(const o of[1,-1])
    sheet(k,(u,v)=>scr(mix(a,b,u),mix(c,d,v),o>0?.016:-.03),b-a>1?20:2,3,SNOW,21,o);
  // wipers
  k.fine(()=>{for(const x of[-.62,.02,.62]){const a=V(...scr(x,1.86,.03)),b=V(...scr(x+.2,2.3,.03));k.st(a.toArray(),b.toArray(),.008,DARK,5)}});
  // front face, back wall either side of the steps
  const fw=(u,y)=>[mix(1,-1,u)*wallX(front(y),y),y,front(y)];
  sheet(k,(u,v)=>fw(u,mix(deck(FWD),top(front(1.6)),v)),6,3,SNOW,21,-1);
  both(s=>{
    sheet(k,(u,v)=>{const x=mix(.46,side(DOORZ)-.05,u),y=mix(SOLE,top(DOORZ)+.1*(1-(x/1.6)**2)+.01,v);return[s*x,y,DOORZ-.072*ss(1.5,1.7,y)]},10,6,SNOW,21,-s);
    rb(k,.07,1.3,.12,.02,s*.47,1.12,DOORZ,OAK,0,0,29)
  });
  roof(k,.1,1,SNOW,21,.07)
}
// the roof, with a gap over the steps. up is how high it sits, over how far it sticks out
const HATCH=[DOORZ,-1.42,.47];
function roof(k,up,s,c,kind,over){
  const Z1=front(1.6)+over*.7,Y=(x,z)=>{const w=side(z)+over;return top(z)-.1+up+.1*(1-(x/w)**2)},X=z=>side(Math.min(z,FWD))-.06+(over&&mix(-.02,over,cl((z-2)/.25,0,1)));
  const z0=DOORZ-over;
  sheet(k,(u,v)=>{const z=mix(HATCH[1],Z1,v),x=mix(-1,1,u)*X(z);return[x,Y(x,z),z]},14,14,c,kind,-s);
  both(q=>sheet(k,(u,v)=>{const z=mix(z0,HATCH[1],v),x=q*mix(HATCH[2],X(z),u);return[x,Y(x,z),z]},5,3,c,kind,-s*q));
  if(over){
    // rounded edge all the way round
    const P=[];
    for(let i=0;i<=12;i++){const z=mix(2.1,Z1,i/12);P.push(V(X(z),Y(X(z),z)-.015,z))}
    const L=[...P,...P.slice().reverse().map(p=>V(-p.x,p.y,p.z))];
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L,false,'centripetal'),90,.03,7),SNOW,0,null,21);
    both(q=>k.st([q*HATCH[2],top(-2)+.06,z0],[q*HATCH[2],top(-2)+.06,HATCH[1]],.035,OAK,8));
    k.st([-HATCH[2],top(-1.5)+.08,HATCH[1]],[HATCH[2],top(-1.5)+.08,HATCH[1]],.03,OAK,8);
    // the sliding cover, pushed forward
    both(q=>k.st([q*.52,top(-1)+.13,-2.45],[q*.52,top(0)+.13,-.35],.018,BRASS,6));
    rb(k,1.02,.07,.98,.05,0,top(-1)+.19,-.9,NAVY,0,0,21)
  }
}
function onRoof(k){
  const R=z=>top(z)+.1;
  k.fine(()=>{
    // grab rails
    both(s=>{const X=z=>s*(side(z)-.22);k.pipe([[X(2.35),R(2.3)-.05,2.3],[X(2.4),R(2.4)+.08,2.42],[X(3),R(3)+.08,3],[X(3.7),R(3.7)+.07,3.7],[X(3.8),R(3.8)-.05,3.82]],.016,CHROME);k.st([X(3),R(3)-.05,3],[X(3),R(3)+.08,3],.013,CHROME,6)});
    // herbs in a box behind the windscreen, and a skylight over the bed
    rb(k,.34,.17,1.1,.03,-.72,R(.6)+.06,.75,OAK,0,0,16);
    k.bx(.27,.02,1.02,-.72,R(.6)+.14,.75,'#4a3324',0,0,0,0,20);
    for(let i=0;i<6;i++)greens(k,-.72,R(.6)+.14,.33+i*.17,.24,i+3,9,.5);
    for(let i=0;i<3;i++)k.sp(.035,-.68+hash(i,2)*.06,R(.6)+.27+hash(i,5)*.05,.45+i*.3,'#d8402f',0,1,1,1,8);
    rb(k,.8,.08,.8,.08,0,R(3)+.02,2.95,SNOW,0,0,21);
    rb(k,.66,.03,.66,.06,0,R(3)+.065,2.95,TINT,0,0,21);
  });
  // mushroom vents
  both(s=>{k.cy(.05,.06,.12,s*.55,R(3.6),3.75,CHROME,0,14);k.sp(.1,s*.55,R(3.6)+.07,3.75,CHROME,0,1,.45,1,18)})
}
function rails(k){
  // a steel rail that rises from the side decks and runs right round the bow
  const H=z=>.74*cl((z-.7)/1.5,0,1)**.7,P=(z,h)=>V(hull(z,sheer(z))-.05,sheer(z)+h,z);
  both(s=>{
    const F=v=>[s*v.x,v.y,v.z];
    for(const[q,a,r]of[[1,.7,.024],[.5,1.5,.014]]){
      const L=[];
      for(let i=0;i<=14;i++){const z=mix(a,7.05,i/14);L.push(V(...F(P(z,H(z)*q+.02))))}
      L.push(V(0,sheer(7.1)+.74*q+.05,7.55));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L,false,'centripetal'),70,r,8),CHROME,0,null,2)
    }
    for(const z of[1.5,2.5,3.5,4.5,5.4,6.2,6.85])k.st(F(P(z,0)),F(P(z,H(z)+.02)),.017,CHROME,8);
    // cleats
    k.fine(()=>{for(const z of[-5.7,-2.2,.3])k.at(s*(hull(z,1)-.04),sheer(z)+.05,z,0,()=>{k.cy(.02,.03,.05,0,.01,0,CHROME,0,10);cap(k,.013,.14,0,.045,0,CHROME,PI/2)})})
  });
  k.fine(()=>{
    // life ring on the rail
    k.at(-(hull(3,1.1)-.02),sheer(3)+.38,3,PI/2+.16,()=>{k.add(new T.TorusGeometry(.24,.06,10,36),(x,y)=>Math.abs(Math.atan2(y,x)*2/PI%1)<.28||Math.abs(Math.atan2(y,x)*2/PI%1)>.72?COR:WHITE,0,null,21);for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[C(a)*.31,S(a)*.31,0],[C(a+.78)*.35,S(a+.78)*.35,0],[C(a+PI/2)*.31,S(a+PI/2)*.31,0]],.01,ROPE)}});
    // a small pennant at the very front
    k.st([0,sheer(7.1)+.7,7.55],[0,sheer(7.1)+1.2,7.6],.01,CHROME,6);
    for(const s of[1,-1])sheet(k,(u,v)=>[.03*S(u*6),sheer(7.1)+1.17-.2*mix(v,.5,u*.9),7.58-.34*u],8,3,(x,y,z)=>z>7.42?HULL:SNOW,17,s);
    // windlass, anchor on its roller, coil of rope, a cushion and a lantern for watching the stars
    const y=deck(6);
    rb(k,.3,.16,.36,.04,0,y+.08,6.15,CHROME);
    k.cy(.09,.09,.42,0,y+.2,6.15,BRASS,0,20,0,0,PI/2);
    both(s=>k.cy(.12,.12,.04,s*.2,y+.2,6.15,DARK,0,20,0,0,PI/2));
    rb(k,.16,.05,.9,.02,0,sheer(7)+.05,7.2,SNOW,0,0,21);
    k.st([0,sheer(7)+.1,6.8],[0,sheer(7)-.05,7.75],.03,CHROME,8);
    both(s=>k.pipe([[0,sheer(7)-.1,7.72],[s*.16,sheer(7)-.02,7.62],[s*.26,sheer(7)+.12,7.45]],.03,CHROME));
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
function shelter(k){
  // the wheelhouse roof: a smooth white slab that reaches out over the windscreen and a little over the deck
  const {w,z0,y}=HT,ends=v=>{const d=Math.min(v,1-v)*5.2;return d<.3?.3-Math.sqrt(.09-(.3-d)**2):0};
  const at=(u,v,o)=>{const x=u*(w-ends(v)),z=mix(z0-.05*u*u,1.28+.3*(1-u*u),v);return[x,y+.09*(1-(x/w)**2)-.07*cl((z-.7)/.8,0,1)**2+o,z]};
  sheet(k,(u,v)=>at(mix(-1,1,u),(1-C(v*PI))/2,0),20,30,SNOW,21,-1);
  sheet(k,(u,v)=>at(mix(-1,1,u),(1-C(v*PI))/2,-.1),20,30,'#f1ede2',15,1);
  const E=[],n=26;
  for(let i=0;i<=n;i++)E.push(V(...at(1,(1-C(i/n*PI))/2,-.05)));
  for(let i=1;i<8;i++)E.push(V(...at(1-i/4,1,-.05)));
  for(let i=n;i>=0;i--)E.push(V(...at(-1,(1-C(i/n*PI))/2,-.05)));
  for(let i=1;i<8;i++)E.push(V(...at(-1+i/4,0,-.05)));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(E,true,'centripetal'),200,.052,10,true),SNOW,0,null,21);
  const R=(x,z)=>y+.09*(1-(x/w)**2);
  k.fine(()=>{
    // two lamps in the ceiling, and a rail to hold on to
    for(const z of[-3.3,-1.9])k.cy(.09,.09,.02,0,y-.02,z,'#fff1d2',.8,22);
    both(s=>{
      k.pipe([[s*1.36,R(1.36,0)-.02,-2.9],[s*1.36,R(1.36,0)+.09,-2.75],[s*1.36,R(1.36,0)+.09,.35],[s*1.34,R(1.36,0)-.02,.5]],.014,CHROME);
      for(const z of[-1.9,-1,-.1])k.st([s*1.36,R(1.36,0)-.03,z],[s*1.36,R(1.36,0)+.09,z],.011,CHROME,6)
    })
  });
  // the kayak, strapped on two racks
  const kx=.58,ky=R(kx,0)+.27,kz=-1.25,g=new T.SphereGeometry(1,30,44).rotateX(PI/2),p=g.attributes.position;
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
  tip(k,-.72,R(-.72,0)+.02,-1.1,0,0,()=>{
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
    k.st([-1.2,y,.1],[-1.22,y+2.2,-.55],.009,SNOW,6);
    k.cy(.025,.03,.12,-1.2,y+.06,.1,CHROME,0,12);
    k.st([1.2,y,-3.2],[1.22,y+1.5,-3.6],.007,SNOW,6);
    // searchlight and horns at the front
    k.cy(.03,.05,.1,0,y+.12,.75,CHROME,0,14);
    k.sp(.1,0,y+.22,.75,CHROME,0,1,1,.9,20);
    k.cy(.085,.085,.03,0,y+.22,.84,'#fff6df',.5,24,PI/2);
    for(const x of[-.34,-.24])tip(k,x,y+.13,.8,PI/2,0,()=>k.la([[.012,-.16],[.014,.05],[.045,.14],[.05,.15]],0,0,0,CHROME,0,16,2))
  })
}
const WHEEL=[-.95,1.36,-3.16];
function helm(k){
  // console and dials, looking out over the cabin roof through the windscreen
  rb(k,.92,1.02,.5,.05,-.95,SOLE+.51,-2.77,NAVY,0,0,21);
  rb(k,.98,.05,.6,.05,-.95,1.55,-2.76,OAK,0,0,29);
  k.fine(()=>{
    for(const x of[-1.28,-.62])k.pipe([[x-.08,1.1,-3.03],[x-.06,1.1,-3.06],[x+.06,1.1,-3.06],[x+.08,1.1,-3.03]],.01,BRASS);
    rb(k,.36,.4,.02,.02,-.95,.86,-3.025,'#2b5b6a',0,0,21);
    tip(k,-.95,1.62,-2.8,.55,PI,()=>{
      pill(k,.86,.26,.05,.05,0,.03,0,WAL,29);
      const dial=(x,r,t)=>{k.cy(r,r,.02,x,.035,.055,'#f7f0dc',.25,24,PI/2);k.to(r,r*.15,x,.035,.064,BRASS,0,0,0,TAU,24);for(let i=0;i<7;i++){const b=-2.1+i*.7;k.bx(r*.06,r*.2,.003,x+S(b)*r*.7,.035+C(b)*r*.7,.067,DARK,0,0,0,-b)}k.bx(r*.08,r*.75,.004,x+S(t)*r*.3,.035+C(t)*r*.3,.07,'#d23b25',0,0,0,-t)};
      dial(-.32,.075,-.8);dial(-.12,.075,.5);
      pill(k,.34,.17,.02,.012,.2,.035,.05,'#0b3b41',0,0,.35);
      for(let i=0;i<5;i++)k.bx(.05+hash(i,5)*.18,.008,.004,.15,.09-i*.026,.064,i==2?'#ffb347':TEA,1)
    });
    // compass in a brass dome, throttle, a mug, a chart
    k.cy(.09,.1,.05,-.95,1.6,-2.6,BRASS,0,24);
    k.sp(.075,-.95,1.63,-2.6,'#123b45',.1,1,.8,1,20);
    k.cy(.05,.05,.004,-.95,1.68,-2.6,'#f7f0dc',.5,20);
    rb(k,.09,.08,.14,.02,-.56,1.6,-2.95,CHROME);
    k.st([-.56,1.62,-2.95],[-.56,1.82,-3.04],.012,CHROME,8);
    k.sp(.032,-.56,1.83,-3.045,COR,0,1,1,1,12);
    mug(k,-1.33,1.575,-2.88,COR);
    // the captain's seat: white and navy, on a steel post, with arms and a rest for your feet
    k.at(-.95,SOLE,-3.95,-.14,()=>{
      const PAD='#f2efe7',BLUE='#1f3a5c';
      k.la([[0,.05],[.06,.045],[.2,.03],[.23,.012],[.23,0]].reverse(),0,0,0,CHROME,0,30,2);
      k.cy(.045,.055,.42,0,.25,0,CHROME,0,20);
      k.cy(.065,.065,.1,0,.44,0,DARK,0,20);
      k.pipe([[-.16,.2,.05],[-.17,.19,.3],[.17,.19,.3],[.16,.2,.05]],.014,CHROME);
      k.pipe([[-.16,.2,.05],[0,.24,.0],[.16,.2,.05]],.014,CHROME);
      rb(k,.52,.07,.48,.03,0,.52,.0,SNOW,0,0,21);
      cush(k,.5,.13,.5,0,.6,.02,PAD);
      cush(k,.3,.05,.36,0,.655,.03,BLUE);
      tip(k,0,.92,-.25,-.13,0,()=>{
        rb(k,.52,.6,.05,.024,0,0,-.05,SNOW,0,0,21);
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
const CRATE=[1.52,SOLE,-4.95];
function aft(k){
  // the bench along the back, with cushions
  rb(k,2,.4,.56,.04,-.68,SOLE+.2,BACK+.44,WHITE,0,0,21);
  k.fine(()=>{
    for(let i=0;i<3;i++){cush(k,.64,.12,.54,-1.32+i*.655,SOLE+.46,BACK+.45,'#2d6f7c');}
    both(s=>cush(k,.38,.34,.12,-.68+s*.72,SOLE+.68,BACK+.24,s>0?OCHRE:BRICK,s*.14,-.24));
    cush(k,.34,.3,.11,-.7,SOLE+.67,BACK+.25,LINEN,.05,-.24);
    // diving gear by the rail
    k.at(-1.72,SOLE,-4.7,PI/2,()=>{
      rb(k,.95,.05,.34,.02,0,.06,0,OAK,0,0,16);rb(k,.95,.05,.05,.02,0,.55,-.14,OAK,0,0,29);
      for(let i=0;i<3;i++){const x=-.3+i*.3;cap(k,.105,.46,x,.4,0,[YEL,COR,'#3f8f92'][i]);k.cy(.03,.035,.07,x,.77,0,BRASS,0,12);k.to(.04,.01,x,.83,0,DARK,0,PI/2,0,TAU,12);k.to(.11,.012,x,.52,0,DARK,0,PI/2,0,TAU,20)}
      k.pipe([[-.3,.78,0],[-.2,.9,.05],[-.05,.75,.13],[-.02,.55,.15]],.014,DARK)
    });
    // cool box with something cold in it
    k.at(1.62,SOLE,-3.95,-PI/2,()=>{rb(k,.62,.34,.38,.05,0,.17,0,'#e8efec',0,0,21);rb(k,.64,.09,.4,.05,0,.385,0,BRICK,0,0,21);k.pipe([[-.28,.3,.2],[-.28,.47,.24],[.28,.47,.24],[.28,.3,.2]],.012,CHROME);cush(k,.5,.05,.32,0,.45,0,'#2d6f7c')});
    rope(k,-1.5,SOLE,-3.4,.17,6);
    // a door mat, still telling the truth
    rb(k,.8,.02,.46,.04,0,SOLE+.012,-2.95,'#8d6a45',0,0,17);
    tip(k,0,SOLE+.024,-2.95,-PI/2,PI,()=>k.sign('GONE FISHING',.7,0,0,0,0,'#3a2a1c','#a07c52'));
    lantern(k,1.75,sheer(-5.7)+.05,-5.75);
    // flagstaff
    k.st([-1.8,sheer(BACK),BACK+.05],[-1.95,2.3,BACK-.35],.018,OAK,8);
    k.sp(.03,-1.95,2.32,BACK-.355,BRASS,0,1,1,1,10)
  });
  // the workbench that turns ore into rooms, bolted beside the steps
  const o=k.o,q=.69;
  k.o=o.clone().multiply(k.m(.97,SOLE-1.66*q,DOORZ-.33-2.42*q,0,0,0,q,q,q));
  maker(k);
  k.o=o;
  k.fine(()=>both(s=>{const x=.97+s*.235;k.st([x,2.46,-2.795],[x,2.69,-2.795],.021,s>0?'#c98a4b':DARK,10);k.cy(.045,.045,.02,x,2.655,-2.795,CHROME,0,18)}))
}

/* ---------- below deck ---------- */
const LAMPS=[
  [[0,1.5,-.4],.62,'#ffd9a0'],[[0,1.5,1.3],.62,'#ffd9a0'],[[-1.2,1.15,.4],.5,'#ffbf73'],[[1.1,1.3,.6],.42,'#ffd39a'],[[-1.0,.75,3.9],.5,'#ffb765'],[[1.0,.75,3.9],.5,'#ffb765'],
  [[0,1.9,-2.2],1.25,'#dff0ff'],[[-2,1.35,.4],.42,'#cfeaf5'],[[2,1.35,.4],.42,'#cfeaf5'],[[0,1.6,2.95],.5,'#ffe9c4']
].map(([p,s,c])=>[V(...p),s*.68,new T.Color(c)]);
const lift=y=>LOW+y;
function below(k){
  const sX=(z,y)=>hull(z,y)-.1,END=4.45,Z0=-1.2;
  // floor, planked sides, the shelf under the side decks
  sheet(k,(u,v)=>{const z=mix(DOORZ,END,v);return[mix(-1,1,u)*sX(z,LOW),LOW,z]},2,14,OAK,16,-1);
  both(s=>{
    sheet(k,(u,v)=>{const z=mix(DOORZ,END,u),y=mix(LOW,deck(z)-.05,v);return[s*sX(z,y),y,z]},20,5,CREAM,15,s);
    sheet(k,(u,v)=>{const z=mix(DOORZ,END,u);return[s*mix(side(z)-.08,sX(z,deck(z)),v),deck(z)-.05,z]},20,1,CREAM,15,-s);
    const at=(z,y)=>[s*(wallX(z,y)-.07),y,Math.min(z,front(y))],out=(z,y)=>[s*wallX(z,y),y,z],Y0=z=>deck(z)-.05,Y1=z=>top(z)-.02,face=V(-s,0,0);
    for(const[a,b]of[[DOORZ,-1.1],[1.9,2.2]])sheet(k,(u,v)=>{const z=mix(a,b,u);return at(z,mix(Y0(z),Y1(z),v))},3,2,CREAM,15,s);
    sheet(k,(u,v)=>{const z=mix(3.3,END,u);return at(z,mix(Y0(z),Y1(z),v))},6,2,CREAM,15,s);
    for(const w of WINS){
      pane(k,at,w.a,w.b,Y0,Y1,w.h,CREAM,15,face);
      reveal(k,at,out,w.m,w.h,OAK);
      trim(k,(z,y)=>{const q=at(z,y);return[q[0]-s*.008,q[1],q[2]]},w.m,w.h,.026,OAK,.015)
    }
    // ribs, and a rail along the top of the planking
    const P=[];
    for(let i=0;i<=12;i++){const z=mix(Z0,END,i/12);P.push(V(s*(side(z)-.1),deck(z)-.05,z))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),40,.028,6),WAL,0,null,29);
    for(const z of[-1.1,.4,1.9,3.3])k.pipe([[s*(wallX(z,1)-.08),deck(z)-.05,z],[s*(wallX(z,1.6)-.09),top(z)-.06,z],[s*(side(z)-.5),top(z),z],[0,top(z)+.03,z]],.035,WAL)
  });
  // headlining
  roof(k,.055,-1,'#f6eeda',15,0);
  // the wall over the pillows leans back with the front of the cabin, right up to the ceiling
  sheet(k,(u,v)=>{const y=mix(LOW,top(END)+.06,v);return[mix(-1,1,u)*(y<deck(END)?sX(END,y):side(END)+.02),y,Math.min(END,front(y)-.06)]},4,14,CREAM,15,-1);
  steps(k);
  both(s=>{
    // tall lockers either side of the steps
    const x=s*1.02,h=top(-1.2)-LOW-.02;
    k.bx(1.12,h,.05,x,LOW+h/2,Z0-.02,SAGE,0,0,0,0,15);
    k.bx(.05,h,1.3,s*.485,LOW+h/2,-1.86,CREAM,0,0,0,0,15);
    k.fine(()=>{
      rb(k,.74,1.72,.03,.05,s*.95,LOW+.98,Z0+.015,'#8fae9a',0,0,15);
      rb(k,.58,1.02,.03,.05,s*.95,LOW+.66,Z0+.03,'#7d9a86',0,0,15);
      if(s>0){k.cy(.15,.15,.03,.95,LOW+1.45,Z0+.035,'#ffd9a0',.55,28,PI/2);k.to(.155,.02,.95,LOW+1.45,Z0+.05,BRASS,0,0,0,TAU,28)}
      else for(let i=0;i<7;i++)k.bx(.5,.022,.02,-.95,LOW+1.3+i*.055,Z0+.035,'#6b8775',0,0,.5);
      knob(k,s*.65,LOW+.95,Z0+.06,.026);
      k.st([s*.47,LOW,Z0+.02],[s*.47,top(-1.2)-.03,Z0+.02],.03,WAL,8)
    })
  });
  // half wall and curtain in front of the bed
  both(s=>{
    const z=2.08;
    for(const[y0,y1,X]of[[LOW,.84,hull(z,.1)-.12],[.84,top(z)-.01,side(z)-.1]])k.bx(X-.64,y1-y0,.045,s*(X+.64)/2,(y0+y1)/2,z,CREAM,0,0,0,0,15);
    k.st([s*.64,LOW,z],[s*.64,top(z)-.03,z],.032,WAL,8);
    drape(k,s*.78,z-.05,.32,top(z)-.12-LOW-.45,BRICK,s)
  });
  k.st([-.72,top(2)-.07,2.03],[.72,top(2)-.07,2.03],.014,BRASS,8);
  // lamps, a runner on the floor, string lights
  k.fine(()=>{
    for(const z of[-.35,1.25]){k.cy(.11,.12,.03,0,top(z),z,BRASS,0,24);k.cy(.09,.09,.03,0,top(z)-.02,z,'#fff0cc',1,24)}
    [[.74,3.1,BRICK],[.66,3.0,LINEN],[.58,2.92,NAVY],[.2,2.7,OCHRE]].forEach(([w,l,c],i)=>k.bx(w,.008+i*.004,l,.02,LOW+.006+i*.003,.4,c,0,0,0,0,17));
    both(s=>{
      let a=null;
      for(let i=0;i<=16;i++){const z=mix(-1.1,4.3,i/16),q=[s*(side(z)-.16),top(z)-.12-(i%2)*.035,z];if(a)k.st(a,q,.004,DARK,4);if(i<16)k.sp(.02,q[0],q[1]-.02,q[2],'#ffcf86',1,1,1.3,1,7);a=q}
    })
  });
  k.at(1.2,LOW,.4,-PI/2,()=>galley(k));
  k.at(-1.2,LOW,.4,PI/2,()=>dinette(k));
  bed(k)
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
  both(s=>k.pipe([[s*.42,1.25,-2.3],[s*.42,1.2,-2.2],[s*.42,.52,-1.3],[s*.42,.45,-1.27]],.02,BRASS))
}
function galley(k){
  // counter with cupboards, a round-shouldered fridge at the end by the steps
  const H=.88;
  rb(k,2.4,H-.05,.66,.03,.34,(H-.05)/2,-.09,SAGE,0,0,15);
  rb(k,2.46,.05,1.0,.03,.34,H,-.2,OAK,0,0,16);
  rb(k,.62,1.24,.62,.12,-1.22,.63,-.02,'#e2714d',0,0,21);
  k.fine(()=>{
    rb(k,.56,.36,.03,.06,-1.22,1.02,.3,'#ea8361',0,0,21);rb(k,.56,.66,.03,.06,-1.22,.45,.3,'#ea8361',0,0,21);
    for(const[y,h]of[[1,.18],[.6,.26]])k.st([-1,y-h/2,.35],[-1,y+h/2,.35],.013,CHROME,8);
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
      rb(k,.6,.5,.03,.03,x+.27,.36,.25,'#8fae9a',0,0,15);rb(k,.6,.16,.03,.03,x+.27,.72,.25,'#8fae9a',0,0,15);
      for(const y of[.55,.72])k.pipe([[x+.18,y,.265],[x+.2,y,.295],[x+.34,y,.295],[x+.36,y,.265]],.009,BRASS)
    }
    // oven under two rings
    rb(k,.6,.72,.03,.03,-.45,.44,.25,'#2c3a40',0,0,21);
    pill(k,.44,.28,.04,.012,-.45,.4,.265,'#ff9a4d',0,0,.35);
    k.st([-.68,.62,.31],[-.22,.62,.31],.013,CHROME,8);
    for(let i=0;i<4;i++)k.cy(.022,.022,.025,-.63+i*.12,.74,.275,CREAM,0,12,PI/2);
    rb(k,.56,.02,.48,.04,-.45,.915,-.03,'#20292d');
    for(const[x,z]of[[-.58,.06],[-.3,-.1]]){k.to(.08,.01,x,.93,z,x<-.5?'#ff7a3c':CHROME,x<-.5?.95:0,PI/2,0,TAU,22);k.to(.045,.008,x,.93,z,CHROME,0,PI/2,0,TAU,16)}
    k.la([[0,0],[.1,0],[.115,.035],[.1,.1],[.05,.135],[0,.14]],-.58,.94,.06,'#3f8f92',0,24,21);k.sp(.016,-.58,1.09,.06,DARK,0,1,1,1,8);k.pipe([[-.67,1.05,.06],[-.65,1.16,.06],[-.51,1.16,.06],[-.49,1.05,.06]],.01,DARK);k.pipe([[-.49,.99,.06],[-.43,1.03,.06],[-.41,1.07,.06]],.015,'#3f8f92');
    k.la([[0,0],[.1,0],[.105,.09],[.1,.09],[.095,.01],[0,.01]],-.3,.94,-.1,'#c9764a',0,24,2);k.st([-.2,1.01,-.1],[-.02,1.03,-.05],.012,DARK,7);
    // sink and tap
    rb(k,.48,.016,.38,.05,.55,.91,-.05,CHROME);rb(k,.4,.012,.3,.05,.55,.917,-.05,'#5a6d74');
    k.pipe([[.55,.91,-.28],[.55,1.14,-.28],[.55,1.2,-.2],[.55,1.14,-.1]],.016,BRASS);
    both(s=>{k.cy(.013,.013,.05,.55+s*.09,.935,-.28,BRASS,0,8);k.sp(.022,.55+s*.09,.97,-.28,s>0?'#3a8fd0':'#d2502e',0,1,.7,1,8)});
    rb(k,.16,.26,.012,.004,.34,.44,.31,LINEN,0,0,17);for(const y of[.36,.4])k.bx(.162,.014,.014,.34,y,.311,BRICK,0,0,0,0,17);
    // board with lunch on it, fruit, jars along the back
    rb(k,.34,.022,.24,.03,1.06,.935,.04,WAL,.15,0,29);
    k.sp(.085,1.04,.985,.04,'#c98a4a',0,1.45,.75,.85,16);for(let i=0;i<4;i++)k.st([.96+i*.05,1.04,0],[.98+i*.05,1.045,.07],.006,'#8d5a2a',5);
    k.sp(.034,1.17,.972,.09,'#d9402f',0,1,.9,1,10);k.sp(.034,1.19,.972,.0,'#d9402f',0,1,.9,1,10);
    k.la([[0,0],[.07,0],[.13,.06],[.14,.07],[.12,.065],[0,.02]],1.38,.91,-.12,'#3f8f92',0,24,21);
    [[0,.05,0,OCHRE],[.06,.05,.03,'#e8862e'],[-.05,.05,.04,'#e8862e'],[.01,.05,-.06,'#d9402f'],[.01,.1,.0,'#e8862e']].forEach(([x,y,z,c])=>k.sp(.043,1.38+x,.94+y,-.12+z,c,0,1,.95,1,12));
    [['#c98a3a',.15],['#7a3f28',.19],['#dcd2b4',.13],['#7f9a45',.17],['#d8402f',.14]].forEach(([c,h],i)=>{const x=.86+i*.115;k.cy(.045,.045,h,x,.905+h/2,-.42,c,0,14);k.cy(.047,.047,.02,x,.915+h,-.42,BRASS,0,14)});
    pot(k,-.0,.905,-.42,.06,BRICK,8,10);pot(k,.2,.905,-.45,.05,LINEN,5,9);
    // mugs on hooks over the window
    k.st([-.6,2.02,-.12],[1.4,1.99,-.12],.012,BRASS,6);
    [NAVY,OCHRE,'#3f8f92',BRICK,CREAM].forEach((c,i)=>{const x=.9+i*.12;k.pipe([[x,2.0,-.12],[x,1.96,-.12],[x,1.95,-.1]],.005,BRASS);mug(k,x,1.86,-.11,c)});
    [[-.35,.2],[-.22,.16]].forEach(([x,r],i)=>{k.st([x,2.02,-.12],[x,1.86,-.12],.006,CHROME,5);k.cy(.075-i*.015,.06-i*.015,.035,x,1.72,-.12,CHROME,0,18,PI/2);k.st([x,1.78,-.12],[x,1.88,-.12],.008,CHROME,6)})
  })
}
function dinette(k){
  // two benches face each other over a table, like in a camper
  both(s=>{
    rb(k,.62,.36,.98,.03,s*1.2,.18,-.02,SAGE,0,0,15);
    k.bx(.06,.98,1.02,s*1.52,.49,-.04,CREAM,0,0,0,0,15);
    k.fine(()=>{
      cush(k,.62,.14,.96,s*1.2,.42,-.01,'#2d6f7c');
      cush(k,.13,.5,.94,s*1.45,.73,-.01,'#2d6f7c');
      for(const z of[-.24,.22]){k.sp(.016,s*1.383,.73,z,OCHRE,0,.5,1,1,8)}
      rb(k,.02,.22,.7,.03,s*.885,.19,-.02,'#8fae9a',0,0,15);knob(k,s*.87,.24,-.02);
      rb(k,.06,.04,1.04,.02,s*1.5,1.0,-.04,WAL,0,0,29)
    })
  });
  k.fine(()=>{
    cush(k,.12,.34,.36,1.35,.68,-.28,OCHRE,.2);cush(k,.12,.32,.34,-1.35,.67,.18,BRICK,-.15);cush(k,.11,.3,.32,1.33,.66,.2,LINEN,-.1);
    // a jumper left on the seat
    cush(k,.34,.07,.3,-1.14,.52,-.2,NAVY,.3)
  });
  // the table
  k.cy(.05,.05,.7,0,.35,-.12,BRASS,0,18);k.cy(.17,.19,.03,0,.02,-.12,BRASS,0,26);
  rb(k,1.06,.045,.92,.09,0,.72,-.08,OAK,0,0,16);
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
    [0,1,2].forEach(i=>{const a=i*2.1;k.pipe([[.4,.95,-.36],[.4+S(a)*.03,1.06,-.36+C(a)*.03],[.4+S(a)*.08,1.15,-.36+C(a)*.08]],.004,'#4c8a3e');for(let j=0;j<6;j++)k.sp(.018,.4+S(a)*.08+S(j)*.02,1.16,-.36+C(a)*.08+C(j)*.02,['#f3d9e6',OCHRE,'#f4f1e8'][i],0,1,.6,1,6)});
    // hanging lamp
    k.st([0,2.05,-.08],[0,1.72,-.08],.007,DARK,5);
    k.add(new T.ConeGeometry(.15,.13,28,1,true),BRICK,0,k.m(0,1.66,-.08),21);
    k.add(hollow([[.146,-.065],[.005,.06]],28),'#ffe3a6',.95,k.m(0,1.658,-.08),5);
    k.sp(.036,0,1.62,-.08,'#fff1cf',1,1,1,1,12)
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
    both(s=>{rb(k,1.0,.32,.03,.03,s*.56,LOW+.25,Z-.01,'#c4925f',0,0,29);k.pipe([[s*.56-.09,LOW+.28,Z-.025],[s*.56-.07,LOW+.28,Z-.055],[s*.56+.07,LOW+.28,Z-.055],[s*.56+.09,LOW+.28,Z-.025]],.01,BRASS)});
    // patchwork quilt that hangs over the edge
    const Q=[BRICK,LINEN,OCHRE,NAVY,'#3f8f92','#e9c7a0',SAGE],W=.235;
    for(let i=0;i<14;i++)for(let j=0;j<6;j++){
      const x=(i-6.5)*W,z=Z+.12+j*W;
      if(Math.abs(x)+W/2>m(z+W/2,.02))continue;
      const c=Q[(i*3+j*5+(hash(i,j)*2|0))%7];
      if(j<5)rb(k,W-.002,.05,W-.002,.025,x,Y+.215+.022*S(i*1.1+j)+.018*S(j*.9+i*.4),z,c,0,0,17);
      if(!j)rb(k,W-.002,.22,.045,.015,x,Y+.1,Z-.02,c,0,0,17)
    }
    cush(k,.72,.18,.44,-.42,Y+.3,3.85,'#f6f1e4',.05,-.25);cush(k,.72,.18,.44,.42,Y+.3,3.85,'#f6f1e4',-.05,-.25);
    cush(k,.4,.15,.34,.1,Y+.36,3.6,OCHRE,.3,-.35);
    // open book, and lamps either side
    tip(k,.62,Y+.255,2.75,0,.5,()=>both(s=>{tip(k,s*.075,.01,0,0,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,s*.12));rb(k,.15,.018,.21,.005,0,0,0,'#f4ecd8');k.o=o})}));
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
    const z=Math.min(4.43,front(1.1)-.08);k.cy(.2,.2,.02,0,1.1,z,'#2b6f86',.25,32,PI/2);k.to(.21,.03,0,1.1,z-.01,BRASS,0,0,0,TAU,34)
  })
}

/* ---------- parts that move ---------- */
const cast=(k,f)=>dry(k,()=>k.fine(f)),dyn=[
  // the wheel, idling with the swell
  {at:WHEEL,mk:k=>cast(k,()=>{
    k.to(.25,.022,0,0,0,WAL,0,0,0,TAU,44);
    k.cy(.05,.05,.07,0,0,.0,BRASS,0,20,PI/2);
    k.cy(.03,.03,.3,0,0,.13,BRASS,0,12,PI/2);
    for(let i=0;i<8;i++){const a=i*PI/4;k.st([0,0,0],[S(a)*.33,C(a)*.33,0],.012,WAL,8);k.sp(.02,S(a)*.34,C(a)*.34,0,WAL,0,1,1,1,8)}
  }),an:(o,t)=>{o.rotation.z=.16*S(t*.37)+.07*S(t*.91)}},
  // the flag
  {at:[-1.93,2.24,BACK-.33],mk:k=>cast(k,()=>{
    // stars and stripes: it hangs along the leaning staff (down and a bit forward), and waves more towards the end
    const H=.46,L=.87,at=(u,v,o=0)=>[.05*S(u*8-v)*u+.12*H*v*(1-u)+o,-H*v-.07*u*u,.32*H*v-L*u];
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
  }),an:(o,t)=>{o.rotation.y=.35+.28*S(t*1.7)+.12*S(t*3.9);o.rotation.x=.07*S(t*2.3)}},
  // the supply crate: box, lid, and the ore in it. lid is 0 shut to 1 open
  {at:CRATE,mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{
    rb(k,.62,.03,.42,.012,0,.02,0,'#d9622f');
    both(s=>{rb(k,.62,.32,.025,.01,0,.17,s*.2,'#d9622f');rb(k,.025,.32,.42,.01,s*.3,.17,0,'#d9622f');rb(k,.055,.34,.43,.012,s*.18,.17,0,'#e9efe9')});
    rb(k,.1,.08,.02,.01,0,.25,.215,DARK);
    k.bx(.055,.013,.006,0,.26,.228,'#8ff5e4',1)
  })),an(){}},
  {at:[CRATE[0]+.21,CRATE[1]+.345,CRATE[2]],mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{
    rb(k,.64,.055,.44,.02,0,.025,.21,'#c4532a');
    both(s=>rb(k,.055,.061,.445,.012,s*.18,.025,.21,'#e9efe9'))
  })),an(o){o.rotation.z=-1.8*B.lid*B.lid*(3-2*B.lid)}},
  {at:CRATE,mk:k=>cast(k,()=>k.at(0,0,0,-PI/2,()=>{for(let i=0;i<18;i++)k.sp(.055,-.24+(i%9)*.06,.16+.05*(i%3),i<9?-.08:.08,['#c2552f','#e3c67c','#2a9f83'][i%3],0,1.1,.9,1,7)})),an(o){o.visible=B.lid<.8}}
];

const B={
  LOW,SOLE,BACK,KEEL,hull,deck,nose,dyn,lid:0,
  mk(k){
    shell(k);
    platform(k);
    dry(k,()=>{decks(k);cabin(k);rails(k);shelter(k);helm(k);aft(k);k.fine(()=>onRoof(k))});
    // the home below is lit by its own lamps, painted into the colours
    const a=k.A.p.length,b=k.B.p.length;
    dry(k,()=>below(k));
    lamplight(k.A,a,0,0,0,LAMPS,LOW);
    lamplight(k.B,b,0,0,0,LAMPS,LOW)
  },
  /* where you can stand, and how high the floor is there. y: how high you are now, because the cabin is under the walkways */
  floor(x,z,y){
    const L=[],a=Math.abs(x);
    if(z>-7.02&&z<-6&&a<1.45&&(z<-6.25||x>.6&&x<1.26))L.push(.13);
    if(z>-6.1&&z<=DOORZ&&a<hull(z,SOLE)-.3&&!(z<-5.35&&x<.55)&&!(z<-5.95&&(x<.6||x>1.26))
      &&!(z>-3.22&&a>.32&&a<1.6)                                   // wheel and workbench
      &&!(x>1.12&&z<-4.5&&z>-5.4)&&!(x>1.2&&z>-4.4&&z<-3.5)&&!(x<-1.3&&z<-4.05&&z>-5.35)
      &&!(Math.hypot(x+.95,z+3.95)<.5))L.push(a>1.6&&z>-2.8?mix(SOLE,deck(DOORZ),cl((z+2.8)/.3,0,1)):SOLE);
    if(z>DOORZ-.01&&z<-1.2&&a<.28)L.push(mix(SOLE,LOW,(z-DOORZ)/1.3));
    if(z>=-1.2&&z<1.98&&x>-.56&&x<.58)L.push(LOW);
    if(z>DOORZ-.01&&z<4.85&&a>side(z)+.13&&a<hull(z,deck(z))-.17)L.push(deck(z));
    if(z>=4.75&&z<5.95&&a<hull(z,deck(z))-.24&&!(Math.hypot(x+.28,z-5.2)<.3))L.push(deck(z));
    let q=null;
    for(const v of L)if(Math.abs(v-y)<.42&&(q==null||Math.abs(v-y)<Math.abs(q-y)))q=v;
    return q
  },
  solid(x,y,z){
    return y>KEEL-.25&&y<1&&z>BACK&&z<nose(y)&&Math.abs(x)<hull(z,Math.max(y,KEEL+.1))||y>-.08&&y<.2&&z<=BACK&&z>-7.1&&Math.abs(x)<1.6
  },
  spots:{bed:[0,.35,2.75],sink:[1.25,.62,.95],food:[1.1,.55,-.82],bench:[.97,1.4,-2.8],crate:[1.45,.85,-4.95],wheel:[-.95,1.4,-3],dive:[.93,.0,-7.05],chart:[-1.15,.32,.35]}
};
return B
})();
