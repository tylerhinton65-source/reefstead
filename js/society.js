/* ---------- The Lost and Found: the research boat of the Lost Cities Society, anchored far out at sea ----------
   The bow is +z, +x is the left side when you face the bow, and y = 0 is the waterline, the same as in js/boat.js.
   Its hull is the hull of your own boat, BIG times as long and wide: the sea is kept out of it with the same sum (js/surface.js), only scaled.
   Outside: a swim step with stairs, the open deck with a small crane, and a walkway round the cabin to the bow.
   Inside the cabin: shelves for what you bring, a lab bench, the chart wall and the wheel.
   js/game/society.js floats it and walks you round it. One global: SOCIETYKIT. */
const SOCIETYKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const{hash}=MODELS,{cush,mug,bookRow}=ROOMS.bits,{rb,cap,tip,pot,greens,helmet,lamplight}=POD.bits,{sheet,skin,slab,door,rope,dry,rr}=BOAT.bits;
const GREEN='#21584b',BOTTOM='#8b3a2d',CREAM='#f1e8d3',SNOW='#f7f3ea',GOLD='#d8a13f',BRASS='#d9a441',STEEL='#aeb9bd',CHROME='#c3cdd0',DARK='#26343a',NAVY='#173c4b',TEAK='#b98a5a',OAK='#b98350',WAL='#80502f',
  YEL='#f2b632',CLAY='#c77446',BONE='#e6dcc4',SAGE='#7d9a86',ORANGE='#e8653a',WARM='#ffdfa8',TINT='#17343f';
const BIG=1.45,KEEL=BOAT.KEEL,BACK=BOAT.BACK*BIG,DECK=.9;
const HALF=2.2,Z0=-2.6,Z1=4.2,TOP=3.25,EAVE=-4.7;         // the cabin: half its width, back, front, ceiling, and how far the roof reaches back
const STAIR=[.9,1.8],DOORX=[.32,1.24];                    // from where to where across the boat
const hull=(z,y)=>BIG*BOAT.hull(z/BIG,Math.min(y,1.5))*(1+.1*ss(1.1,2.9,y)*ss(1,9,z));
const nose=y=>BIG*BOAT.nose(Math.min(y,1.49));
const sheer=z=>z>0?1.66+1.15*(z/10.7)**2:1.66;
const both=f=>{for(const s of[1,-1])f(s)};

/* ---------- the hull ---------- */
function shell(k){
  const at=(u,t,s,o=0)=>{const z0=mix(BACK,10.7,u),y=mix(-.1,sheer(z0),t),z=mix(BACK,nose(y),u);return[s*(hull(z,y)+o),y,z]};
  const low=(u,y,o=0)=>{const z=mix(BACK,nose(y),u);return[hull(z,y)+o,y,z]},W=.84;
  both(s=>{
    sheet(k,(u,v)=>at(u,v*W,s),64,12,GREEN,0,-s);
    sheet(k,(u,v)=>at(u,mix(W,1,v),s,.03),64,2,CREAM,0,-s);
    sheet(k,(u,v)=>at(u,W,s,.03*v),64,1,CREAM,0,s);
    sheet(k,(u,v)=>{const q=low(u,.24+.1*v,.008);q[0]*=s;return q},64,1,GOLD,21,-s);
    sheet(k,(u,v)=>{const q=low(u,KEEL+(-.1-KEEL)*v*v);q[0]*=s;return q},48,10,BOTTOM,0,-s);
    // the rubbing strake, the rounded top edge, and the inside of the bulwark
    for(const[t,r,c,g]of[[W,.03,DARK,0],[1,.055,SNOW,21]])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:24},(_,i)=>V(...at(i/23,t,s,.02)))),64,r,7),c,0,null,g);
    // both sides meet at the stem, however far that is at this height (Tyler, Jan 2 2027: there was a hole in front)
    const bow=u=>1-(1-u)**1.7;
    sheet(k,(u,v)=>{const y=mix(DECK-.05,sheer(mix(BACK,10.7,bow(u))),v),z=mix(BACK+.05,nose(y)-.09,bow(u));return[s*Math.max(0,hull(z,y)-.12),y,z]},52,6,CREAM,0,s);
    sheet(k,(u,v)=>{const z=mix(BACK,nose(1.49)-.02,bow(u)),x=hull(z,sheer(z));return[s*mix(Math.max(0,x-.14),x+.02,v),sheer(z)+.03,z]},44,1,SNOW,0,s);
    k.fine(()=>{
      for(const z of[-5.6,-3.4,2.6,4.4,6.1]){ // portholes, and old tires to lean on a quay with
        const y=.72,x=hull(z,y),h=(hull(z+.05,y)-hull(z-.05,y))/.1;
        if(z>0)tip(k,s*(x+.006),y,z,0,s*Math.atan2(1,-h),()=>{
          k.add(new T.SphereGeometry(1,24,8),TINT,0,k.m(0,0,0,0,0,0,.17,.17,.014),21);
          k.add(new T.TorusGeometry(.18,.026,10,36),BRASS,0,k.m(0,0,.008),2)
        });else{
          tip(k,s*(x+.13),y+.05,z,0,s*PI/2,()=>k.add(new T.TorusGeometry(.26,.1,10,28),DARK,0,null,18));
          k.st([s*(x+.12),y+.3,z],[s*(x-.05),sheer(z)+.05,z],.014,BONE,6)
        }
      }
    })
  });
  // the flat back. The stairs go through it
  const cut=[[-1,STAIR[0]],[STAIR[1],1]];
  sheet(k,(u,v)=>{const y=KEEL+(.1-KEEL)*v*v;return[(u*2-1)*hull(BACK,y),y,BACK]},16,8,(x,y)=>y<-.1?BOTTOM:GREEN,0,-1);
  for(const[a,b]of cut){
    const X=(u,y)=>mix(a==-1?-hull(BACK,y):a,b==1?hull(BACK,y):b,u);
    sheet(k,(u,v)=>{const y=mix(.1,sheer(BACK),v);return[X(u,y),y,BACK]},8,4,GREEN,0,-1);
    sheet(k,(u,v)=>{const y=mix(DECK-.05,sheer(BACK),v);return[X(u,y)*.985,y,BACK+.12]},8,2,CREAM,0,1);
    sheet(k,(u,v)=>{const y=mix(1.41,sheer(BACK),v);return[X(u,y),y,BACK-.01]},8,1,CREAM,0,-1);
    sheet(k,(u,v)=>[X(u,1.5),sheer(BACK)+.03,BACK+.14-v*.17],8,1,SNOW,0,1)
  }
  k.sign('LOST AND FOUND',2.7,-1.15,1.05,BACK-.02,PI,'#f2d184',GREEN);
  k.sign('LOST CITIES SOCIETY',1.5,-1.15,.62,BACK-.02,PI,'#e9e2cf',GREEN);
  // keel fin, shaft, propeller, rudder
  both(s=>sheet(k,(u,v)=>{const z=mix(-6.3+.7*v,7.8,u);return[s*mix(.18,.07,Math.sqrt(v)),KEEL+.06-(.55*ss(7.8,-3.8,z)+.06)*v,z]},30,5,BOTTOM,0,-s));
  k.st([0,KEEL-.1,-6],[0,KEEL-.4,-7.9],.05,CHROME,12);
  k.fine(()=>tip(k,0,KEEL-.4,-7.9,.16,0,()=>{
    k.cy(.07,.09,.24,0,0,-.03,BRASS,0,18,PI/2);
    for(let i=0;i<4;i++){const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,i*PI/2+.3));k.add(new T.SphereGeometry(1,16,10),BRASS,0,k.m(0,.25,0,0,.6,0,.13,.21,.018),2);k.o=o}
  }));
  rb(k,.09,1,.62,.03,0,KEEL-.3,-8.5,BOTTOM,0,0,0);
  k.pipe([[0,KEEL+.05,8.9],[0,-.7,nose(-.7)-.02],[0,.2,nose(.2)],[0,1.5,nose(1.5)],[0,sheer(10.7)-.05,nose(1.5)]],.06,GREEN);
  k.sp(1,0,sheer(10.6)-.02,10.6,SNOW,0,.16,.12,.2,18)
}

/* ---------- decks ---------- */
function decks(k){
  const strip=(a,b,x0,x1,n)=>sheet(k,(u,v)=>{const z=mix(a,b,v),w=Math.max(.02,hull(z,DECK)-.08);return[mix(Math.max(-w,x0),Math.min(w,x1),u),DECK,z]},4,n,TEAK,16,-1);
  strip(BACK+.05,-8.15,-9,STAIR[0],2);
  strip(BACK+.05,-8.15,STAIR[1],9,2);
  strip(-8.15,nose(DECK)-.03,-9,9,26);
  // the swim step and the stairs
  rb(k,5,.12,1.4,.14,0,.07,BACK-.66,TEAK,0,0,16);
  both(s=>k.st([s*2.2,.02,BACK-1.2],[s*2.2,-.55,BACK+.02],.04,STEEL,8));
  for(const[y,z]of[[.34,-8.86],[.6,-8.6],[.86,-8.33]])rb(k,.9,.1,.34,.03,1.35,y,z,TEAK,0,0,16);
  both(s=>k.bx(.05,.86,.85,1.35+s*.47,.5,-8.57,CREAM));
  k.bx(.9,.8,.05,1.35,.45,-8.16,CREAM);
  k.fine(()=>{
    // the ladder out of the water, with a light on each side
    both(s=>k.pipe([[1.35+s*.24,.12,BACK-.8],[1.35+s*.24,.85,BACK-.9],[1.35+s*.24,.85,BACK-1.3],[1.35+s*.24,.1,BACK-1.42],[1.35+s*.24,-1.3,BACK-1.52]],.026,CHROME));
    for(let i=0;i<5;i++)rb(k,.48,.035,.1,.015,1.35,-.1-i*.27,BACK-1.43-i*.018,TEAK,0,0,29);
    both(s=>k.pipe([[1.35+s*.46,.95,BACK-.02],[1.35+s*.46,1.75,BACK+.02],[1.35+s*.46,1.75,-8.2],[1.35+s*.46,.95,-8.15]],.024,CHROME));
  });
  both(s=>k.beacon(s*2.3,.13,BACK-1.1,WARM,1.6,.5));
  // rails on the bulwark, right round the bow
  const P=(z,h)=>V(hull(z,sheer(z))-.05,sheer(z)+h,z);
  for(const[h,r]of[[.42,.026],[.21,.014]]){
    const L=[];
    for(let i=0;i<=16;i++)L.push(P(mix(-5.2,9.6,i/16),h*ss(-5.3,-4.7,mix(-5.2,9.6,i/16))+.02));
    const e=L[16];
    for(const t of[.35,.7])L.push(V(e.x*(1-t*t),sheer(10.2)+h,mix(9.6,10.45,t)));
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3([...L,V(0,sheer(10.5)+h,10.5),...L.slice().reverse().map(p=>V(-p.x,p.y,p.z))],false,'centripetal'),150,r,7),CHROME,0,null,2)
  }
  k.fine(()=>both(s=>{for(const z of[-4.5,-3,-1.5,0,1.5,3,4.5,6,7.4,8.6,9.5]){const a=P(z,0),b=P(z,.42);k.st([s*a.x,a.y,a.z],[s*b.x,b.y,b.z],.018,CHROME,7)}}));
  // the bow: windlass, hatch, and the chain over its roller
  k.cy(.17,.2,.34,0,DECK+.17,8.5,DARK,0,20);
  k.cy(.24,.24,.07,0,DECK+.36,8.5,STEEL,0,22);
  rb(k,.9,.12,.9,.08,0,DECK+.06,6.6,SNOW,0,0,21);
  k.fine(()=>{
    for(let i=0;i<9;i++)k.to(.05,.016,0,mix(DECK+.36,sheer(10.4)+.05,i/8),mix(8.7,10.35,i/8),STEEL,0,i%2?PI/2:0,i%2?0:PI/2,TAU,10);
    k.to(.16,.014,0,DECK+.13,6.6,BRASS,0,PI/2,0,TAU,22);
    rope(k,-.75,DECK,7.5,.24,8);
    k.cap(.2,.5,1.1,DECK+.25,7.1,ORANGE,0,PI/2,0,.5)
  })
}

/* ---------- the cabin ---------- */
// a wall with rounded holes in it: x along it, y up, its outside looks to +z. Painted outside, wood inside. L: [middle x, middle y, width, height]
function wall(k,M,x0,x1,y0,y1,L,inn){
  const o=k.o;
  k.o=o.clone().multiply(M);
  const P=()=>{const s=new T.Shape;s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.closePath();for(const[x,y,w,h,r=.14]of L)s.holes.push(rr(new T.Path,w,h,r,x,y));return s};
  if(!inn){
    k.add(new T.ExtrudeGeometry(P(),{depth:.05,bevelEnabled:false,curveSegments:5}),CREAM,0,k.m(0,0,-.05),21);
    for(const[x,y,w,h,r=.14,glass=1]of L){
      const Q=rr(new T.Path,w,h,r,x,y).getPoints(5).slice(0,-1).map(p=>V(p.x,p.y,.005));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Q,true,'centripetal'),Q.length*2,.032,6,true),glass?DARK:GOLD,0,null,glass?18:21);
      if(glass)k.gl(new T.PlaneGeometry(w,h),k.m(x,y,-.05))
    }
  }else k.add(new T.ExtrudeGeometry(P(),{depth:.03,bevelEnabled:false,curveSegments:5}),'#d8b98d',0,k.m(0,0,-.085),15);
  k.o=o
}
const WALLS=(()=>{const k=new MODELS.Kit,M=(x,z,r)=>k.m(x,0,z,0,r);return[
  [M(HALF,0,PI/2),-Z1,-Z0,[[-2.95,2.28,1.9,.85]]],                                                           // left: x runs to the back
  [M(-HALF,0,-PI/2),Z0,Z1,[[-1.35,2.28,1.5,.85],[.5,2.28,1.5,.85],[2.95,2.28,1.9,.85]]],                      // right: x runs to the bow
  [M(0,Z0,PI),-HALF,HALF,[[-(DOORX[0]+DOORX[1])/2,1.92,DOORX[1]-DOORX[0],2.0,.1,0],[1.25,2.28,1.1,.85]]],     // back: x runs to the right
  [M(0,Z1,0),-HALF,HALF,[[-1.42,2.3,1.2,.95],[0,2.3,1.3,.95],[1.42,2.3,1.2,.95]]]                             // front
]})();
// the sign of the Society: an old temple over the waves, in a gold ring. It looks to +z
function emblem(k,R,c=NAVY){
  k.cy(R,R,.03,0,0,0,c,0,40,PI/2);
  k.add(new T.TorusGeometry(R,R*.07,8,48),GOLD,0,k.m(0,0,.01),21);
  const G=(w,h,x,y)=>k.bx(w*R,h*R,.02,x*R,y*R,.025,'#f0c869',0,0,0,0,21);
  G(1.06,.09,0,.2);
  G(1.1,.09,0,-.32);
  for(const x of[-.42,-.14,.14,.42])G(.11,.46,x,-.06);
  const s=new T.Shape;
  s.moveTo(-.6*R,.27*R);
  s.lineTo(.6*R,.27*R);
  s.lineTo(0,.62*R);
  s.closePath();
  k.add(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),'#f0c869',0,k.m(0,0,.015),21);
  for(const[y,w]of[[-.48,.66],[-.63,.5]])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>V((i/6-1)*w*R,(y+.045*S(i*PI/2))*R,.03))),40,R*.03,5),'#7fe0d4',0,null,21)
}
function cabin(k){
  for(const[m,a,b,L]of WALLS)wall(k,m,a,b,DECK-.02,TOP,L);
  // the roof: a thick white slab with round corners. It reaches back over the deck on two posts
  rb(k,HALF*2+.5,.16,Z1-EAVE+.45,.3,0,TOP+.09,(Z1+EAVE)/2+.2,SNOW,0,0,21);
  rb(k,HALF*2+.54,.05,Z1-EAVE+.49,.3,0,TOP+.02,(Z1+EAVE)/2+.2,GOLD,0,0,21);
  both(s=>{
    k.st([s*2.05,DECK,EAVE+.2],[s*2.05,TOP+.02,EAVE+.2],.045,SNOW,14);
    k.bx(.03,.1,Z1-Z0+.02,s*(HALF+.012),1.5,(Z0+Z1)/2,GREEN);
    for(const z of[Z0,Z1])k.cy(.055,.055,TOP-DECK,s*(HALF-.01),(TOP+DECK)/2,z,CREAM,0,14);
    k.at(s*(HALF+.03),2.25,s>0?-.6:-99,s*PI/2,()=>{if(s>0)emblem(k,.66)});
  });
  k.sign('LOST CITIES SOCIETY',2.6,HALF+.045,1.3,-.6,PI/2,'#f2d184',CREAM);
  k.sign('LOST CITIES SOCIETY',2.6,-HALF-.045,1.3,-.5,-PI/2,GREEN,CREAM);
  k.sign('LOST CITIES SOCIETY',1.7,-.95,3.02,Z0-.07,PI,'#f2d184',NAVY);
  // wipers, a life ring, a lamp over the door
  k.fine(()=>{
    // parked along the lower edge of the glass, out of the view from the wheel
    for(const x of[-1.42,0,1.42]){
      k.st([x+.36,1.79,Z1+.05],[x-.02,1.85,Z1+.06],.009,DARK,6);
      k.st([x-.36,1.853,Z1+.04],[x+.32,1.853,Z1+.04],.011,DARK,6)
    }
    k.at(-HALF-.06,1.55,3.1,-PI/2,()=>{});
    tip(k,-1.72,1.62,Z0-.09,0,PI,()=>{k.add(new T.TorusGeometry(.24,.065,10,32),ORANGE,0,null,21);for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.24,.07,10,6,.4),SNOW,0,k.m(0,0,0,0,0,i*PI/2+.6),21)});
  });
  for(const x of[-1.3,1.3])k.lamp(x,TOP-.14,-3.7,WARM,2.4)
}
// the warm room inside. What is made here gets its light painted on
const shelfY=[1.02,1.42,1.82,2.22,2.62];
function inside(k){
  for(const[m,a,b,L]of WALLS)wall(k,m,a,b,DECK,TOP,L,1);
  const mid=(Z0+Z1)/2,len=Z1-Z0-.14,n=Math.round(len/.3);
  k.add(new T.PlaneGeometry(HALF*2-.16,len,14,n),'#a97a4c',0,k.m(0,DECK+.012,mid,-PI/2),16);
  k.add(new T.PlaneGeometry(HALF*2-.16,len,14,n),'#efe6d2',0,k.m(0,TOP-.01,mid,PI/2),15);
  for(const z of[-1.2,1.1,3.2])rb(k,HALF*2-.16,.07,.09,.02,0,TOP-.045,z,OAK,0,0,29);
  for(const z of[-.1,2.2])k.cy(.13,.16,.05,0,TOP-.03,z,WARM,1,24);
  k.fine(()=>{
    // the shelves your finds go on
    rb(k,.05,1.95,3.75,.02,2.06,1.95,-.58,WAL,0,0,29);
    both(s=>rb(k,.36,1.95,.05,.02,1.9,1.95,-.58+s*1.86,OAK,0,0,29));
    for(const y of[...shelfY,2.92])rb(k,.36,.04,3.7,.015,1.9,y-.02,-.58,OAK,0,0,29);
    for(const y of[...shelfY.slice(1),2.92])k.bx(.016,.012,3.5,1.76,y-.048,-.58,WARM,1);
    k.sign('FOUND',.62,1.7,3.02,-.58,-PI/2,'#f2d184',WAL);
    // the lab bench on the other side
    for(let i=0;i<3;i++){rb(k,.62,.78,1.18,.02,-1.8,DECK+.4,-1.9+i*1.2,SAGE,0,0,0);k.at(-1.485,DECK+.42,-1.9+i*1.2,PI/2,()=>door(k,1.1,.68,0,0,0,'#8fab97',SAGE));k.cap(.012,.16,-1.455,DECK+.62,-1.9+i*1.2,BRASS,0,PI/2)}
    rb(k,.7,.05,3.66,.03,-1.78,DECK+.83,-.7,'#e9e4d8',0,0,21);
    bench(k);
    bunk(k);
    charts(k);
    helm(k)
  })
}
const BT=DECK+.855; // the top of the bench
function bench(k){
  // microscope
  k.at(-1.75,BT,-1.9,PI/2+.3,()=>{
    rb(k,.2,.03,.26,.03,0,.015,0,DARK);
    k.pipe([[0,.02,-.09],[0,.2,-.12],[0,.32,-.06]],.022,SNOW);
    k.cy(.03,.03,.22,0,.33,.0,SNOW,0,16,.5);
    k.cy(.02,.026,.06,0,.19,.06,DARK,0,14,.5);
    k.cy(.022,.022,.05,0,.44,-.06,DARK,0,14,.5);
    rb(k,.13,.015,.13,.01,0,.1,.06,DARK)
  });
  // what she is working on: a broken plate, half glued, under a lamp
  k.at(-1.75,BT,-1.05,0,()=>{
    k.cy(.24,.24,.012,0,.006,0,'#2e6a78',0,30);
    for(let i=0;i<5;i++)k.add(new T.CylinderGeometry(.17,.17,.02,8,1,false,i*TAU/6,TAU/6.6),i%2?CLAY:'#b9653a',0,k.m(S(i*TAU/6+.5)*.012,.025,C(i*TAU/6+.5)*.012),0);
    k.add(new T.CylinderGeometry(.17,.17,.02,8,1,false,0,TAU/6.6),CLAY,0,k.m(.2,.014,.2,0,2.1),0);
    k.pipe([[-.2,0,-.3],[-.2,.4,-.3],[-.1,.52,-.16]],.014,BRASS);
    k.cy(.03,.1,.1,-.07,.5,-.11,BRASS,0,20,.6);
    k.sp(.035,-.05,.46,-.07,WARM,1);
    k.cap(.012,.13,.12,.02,-.16,'#c94f3d',0,PI/2,.7)
  });
  // laptop with a scan of a city, mug, books
  k.at(-1.82,BT,-.25,PI/2,()=>{rb(k,.4,.016,.27,.02,0,.01,0,STEEL);tip(k,0,.14,-.15,-.22,0,()=>{rb(k,.4,.26,.014,.02,0,0,0,STEEL);k.bx(.37,.23,.004,0,0,.009,'#0e3a4a',.6);for(let i=0;i<9;i++)k.bx(.022,.03+.11*hash(i,4),.003,-.14+i*.035,-.07+.055*hash(i,4),.012,'#67efd6',1)})});
  mug(k,-1.6,BT,.28,'#e8653a');
  bookRow(k,-1.95,BT,.72,.55,PI/2,.2,3);
  pot(k,-1.9,BT,-2.3,.07,CLAY,5);
  // jars with sand from everywhere
  for(let i=0;i<4;i++){const z=.4+i*.16;k.cy(.05,.05,.13,-1.98,BT+.065,z-.75,['#e3c67c','#c2552f','#d9d2bd','#57897f'][i],0,16);k.cy(.053,.053,.025,-1.98,BT+.14,z-.75,BRASS,0,16)}
  // the high shelf over the windows holds rolled up charts
  for(let i=0;i<7;i++)k.cap(.035,.5,-2+.07*(i%2),2.86+.05*(i%2),-2+i*.62,['#e9dfc6','#d9c9a4','#cfe0da'][i%3],0,PI/2);
  rb(k,.26,.025,4.2,.01,-1.98,2.8,-.2,OAK,0,0,29);
  // a stool, pushed in
  k.cy(.17,.17,.06,-1.18,DECK+.6,-1.05,'#c4623f',0,24);
  k.cy(.025,.025,.55,-1.18,DECK+.31,-1.05,CHROME,0,12);
  k.cy(.17,.2,.03,-1.18,DECK+.03,-1.05,DARK,0,24)
}
// the chart wall beside the window on the left, with a string from find to find, all to one empty spot in the middle
function charts(k){
  k.at(2.1,2.0,3.05,-PI/2,()=>{
    k.at(0,-.72,0,0,()=>{rb(k,1.9,.05,.5,.02,0,-.1,.28,OAK,0,0,29);rb(k,1.8,.62,.04,.02,0,-.45,.48,WAL,0,0,29);
      // the big chart lies here
      rb(k,1.3,.008,.42,.01,0,-.066,.27,'#e9dcb8');
      for(const[x,z,r]of[[-.4,.2,.07],[.1,.32,.11],[.42,.18,.06]])k.cy(r,r,.004,x,-.06,z,'#8fc2b4',0,18);
      k.st([-.4,-.052,.2],[.1,-.052,.32],.004,'#c23b2e',4);
      k.st([.42,-.052,.18],[.1,-.052,.32],.004,'#c23b2e',4);
      k.sp(.018,.1,-.045,.32,'#c23b2e');
      k.to(.05,.008,-.52,-.055,.36,BRASS,0,PI/2,0,TAU,20);
      mug(k,.56,-.075,.36,SNOW)
    })
  })
}
// the guest bunk under the window: it is a long way home (Tyler, Jan 1 2027: "really far away")
function bunk(k){
  const X=-1.72,Z=2.24;
  rb(k,.82,.4,2,.03,X,DECK+.2,Z,WAL,0,0,29);
  rb(k,.05,.2,2,.02,X+.4,DECK+.46,Z,OAK,0,0,29);
  for(const z of[-.5,.5])k.at(X+.415,DECK+.2,Z+z,PI/2,()=>{rb(k,.86,.26,.02,.02,0,0,0,OAK,0,0,29);rb(k,.2,.03,.03,.01,0,.06,.02,BRASS)});
  // the same soft bedding as on the beds at home
  k.at(X-.02,DECK+.4,Z,0,()=>FURNITURE.bits.bedding(k,.37,0,1.93,{duvet:GREEN,fold:CREAM,throw:'#d9a441',drop:.03,nx:16,sd:3}));
  k.sign('GUEST BUNK',.5,X+.44,DECK+.49,Z,PI/2,'#f2d184',OAK)
}
function helm(k){
  rb(k,3.9,.95,.55,.06,0,DECK+.47,Z1-.38,WAL,0,0,29);
  rb(k,4,.06,.68,.05,0,DECK+.98,Z1-.42,OAK,0,0,29);
  // screens: the sea floor in lines, a radar, and the radio
  for(const[x,c]of[[-.95,'#67efd6'],[.95,'#9fe08a']])k.at(x,DECK+1.16,Z1-.42,PI,()=>{
    rb(k,.56,.34,.06,.03,0,0,0,DARK);
    k.bx(.5,.28,.004,0,0,.033,'#08303c',.6);
    if(x<0)for(let i=0;i<5;i++)k.pipe(Array.from({length:7},(_,j)=>[-.22+j*.073,-.1+i*.045+.03*S(j*1.3+i*.8),.038]),.003,c,1);
    else for(const r of[.04,.08,.12])k.to(r,.0025,0,0,.038,c,1,0,0,TAU,26)
  });
  rb(k,.3,.14,.2,.02,-1.6,DECK+1.08,Z1-.42,DARK);
  for(let i=0;i<3;i++)k.cy(.018,.018,.02,-1.68+i*.08,DECK+1.08,Z1-.53,i?BRASS:ORANGE,i?0:1,12,PI/2);
  // the wheel
  tip(k,0,DECK+1.02,Z1-.78,-.3,0,()=>{
    k.to(.27,.022,0,0,0,WAL,0,0,0,TAU,40);
    k.cy(.05,.05,.07,0,0,.02,BRASS,0,20,PI/2);
    for(let i=0;i<8;i++){const a=i*PI/4;k.st([S(a)*.04,C(a)*.04,0],[S(a)*.35,C(a)*.35,0],.012,i?WAL:BRASS,8)}
    k.cy(.03,.03,.2,0,0,.12,CHROME,0,12,PI/2)
  });
  k.cap(.014,.16,.4,DECK+1.1,Z1-.5,CHROME,0,-.3);
  k.sp(.035,.4,DECK+1.2,Z1-.53,'#c23b2e');
  // a bobble head dolphin, and a plant that should not be there
  k.sp(.05,1.5,DECK+1.1,Z1-.3,'#7fa9bd',0,.8,.9,1.5);
  k.sp(.05,1.5,DECK+1.05,Z1-.3,BRASS,0,1,.35,1);
  pot(k,1.75,DECK+1.01,Z1-.45,.08,CLAY,9)
}

/* ---------- on the roof and on deck ---------- */
function above(k){
  const Y=TOP+.17;
  k.cy(.05,.07,2.7,0,Y+1.35,1.6,SNOW,0,16);
  k.st([0,Y+1.9,1.6],[0,Y+.05,-.2],.02,CHROME,8);
  k.st([-.9,Y+2,1.6],[.9,Y+2,1.6],.028,SNOW,10);
  // the white ball of the satellite dish, a search light, boxes, a rubber boat
  k.cy(.16,.2,.3,-1.3,Y+.15,2.9,SNOW,0,20);
  k.sp(.42,-1.3,Y+.62,2.9,SNOW,0,1,1,1,26);
  rb(k,1.25,.42,1.7,.14,1.1,Y+.2,-2.6,'#5f6f73',0,0,18);
  k.beacon(0,Y+2.7,1.6,'#ff5f4d',2.4,.7);
  k.fine(()=>{
    for(const[x,h]of[[-.8,1.5],[.8,1.1],[.55,.8]])k.st([x,Y+2,1.6],[x,Y+2+h,1.6],.009,DARK,5);
    k.st([1.3,Y,3.3],[1.3,Y+.4,3.3],.03,STEEL,10);
    k.cy(.16,.12,.24,1.3,Y+.5,3.36,STEEL,0,22,PI/2);
    k.cy(.145,.145,.01,1.3,Y+.5,3.485,WARM,.9,22,PI/2);
    both(s=>k.cap(.2,1.6,1.1+s*.5,Y+.24,-2.6,ORANGE,0,PI/2));
    rope(k,-.9,Y-.02,-2.7,.3,9);
    for(const z of[-.9,.2])rb(k,.8,.34,.6,.05,-1.3,Y+.17,z,z<0?YEL:SAGE,.1*z,0,21);
    // solar panels
    for(const z of[-.7,.5])k.at(1.15,Y+.1,z,0,()=>{rb(k,1.4,.04,1.05,.02,0,0,0,STEEL);k.bx(1.3,.012,.95,0,.026,0,'#16334f',0,0,0,0,21);for(let i=1;i<4;i++)k.bx(.008,.004,.95,-.65+i*.325,.034,0,'#8fb2c4')})
  })
}
const SLING=[-.45,3.75,-9.35];
function aft(k){
  // the crane over the stern: two yellow legs and a beam, with a find from this morning in a net
  both(s=>{
    k.st([s*2.45,DECK,-7.7],[s*1.95,4.35,-9.3],.085,YEL,14);
    k.st([s*2.6,DECK,-6.3],[s*2.14,3.1,-8.72],.05,YEL,12);
    rb(k,.34,.08,.5,.03,s*2.45,DECK+.04,-7.7,DARK)
  });
  k.st([-2.05,4.35,-9.3],[2.05,4.35,-9.3],.1,YEL,16);
  k.fine(()=>{
    for(let i=-4;i<5;i++)k.cy(.103,.103,.09,i*.42,4.35,-9.3,DARK,0,16,0,0,PI/2);
    k.cy(.14,.14,.1,SLING[0],4.14,-9.3,DARK,0,22,0,0,PI/2);
    k.st([SLING[0],4.1,-9.2],[-.45,DECK+.5,-6.9],.012,DARK,6)
  });
  // the winch
  k.at(-.45,DECK,-6.75,0,()=>{both(s=>rb(k,.08,.6,.5,.04,s*.36,.3,0,YEL,0,0,21));k.cy(.19,.19,.66,0,.36,0,'#6d5a45',0,24,0,0,PI/2);k.fine(()=>{for(let i=0;i<9;i++)k.to(.19,.022,-.28+i*.07,.36,0,DARK,0,0,PI/2,TAU,22);rb(k,.2,.28,.26,.03,.52,.3,0,SAGE)})});
  // Mudlark, the little robot that looks where nobody fits
  k.at(-2.25,DECK,-4.9,.12,()=>{
    both(s=>k.bx(.08,.14,1.4,s*.34,.07,0,OAK));
    rb(k,.85,.3,1.25,.09,0,.86,0,YEL,0,0,21);
    both(s=>{rb(k,.06,.55,1.15,.03,s*.38,.45,0,DARK);k.cap(.055,.9,s*.38,.17,0,DARK,0,PI/2)});
    rb(k,.6,.34,.8,.05,0,.5,-.05,'#3a4a50');
    k.fine(()=>{
      k.cy(.16,.16,.2,0,.46,-.55,DARK,0,24,PI/2);
      k.sp(.15,0,.46,-.64,'#123b4a',0,1,1,.7,22);
      k.to(.155,.02,0,.46,-.65,CHROME,0,0,0,TAU,26);
      both(s=>{k.cy(.06,.045,.1,s*.27,.62,-.62,CHROME,0,16,PI/2);k.cy(.052,.052,.01,s*.27,.62,-.675,WARM,1,16,PI/2);k.to(.12,.025,s*.2,.45,.6,DARK,0,0,0,TAU,20);k.pipe([[s*.3,.3,-.5],[s*.3,.24,-.75],[s*.16,.24,-.9]],.022,CHROME)});
      k.sign('MUDLARK',.55,-.435,.88,0,-PI/2,DARK,YEL);
      k.pipe([[0,1,.3],[.1,1.25,.4],[.5,1.1,.8],[.75,.5,1],[.7,.03,1.1]],.022,ORANGE)
    })
  });
  rope(k,-1.5,DECK,-3.4,.22,9,ORANGE);
  // the wash table: what came up this morning
  k.at(2.45,DECK,-4.7,-PI/2,()=>{
    rb(k,1.9,.06,.7,.03,0,.78,0,TEAK,0,0,16);
    for(const x of[-.85,.85])for(const z of[-.26,.26])k.bx(.06,.76,.06,x,.38,z,WAL);
    k.fine(()=>{
      // a tub with an arm of marble in it, a row of pots, a brush
      k.la([[0,0],[.24,0],[.3,.2],[.32,.21],[.29,.19],[.23,.02],[0,.02]],-.55,.81,0,STEEL,0,30,2);
      k.cy(.28,.28,.01,-.55,.97,0,'#4fb0ae',.1,28);
      k.pipe([[-.72,.98,.05],[-.58,1.06,.0],[-.44,1.2,-.05]],.045,BONE);
      k.sp(.055,-.43,1.24,-.06,BONE,0,1,1.2,.7);
      for(const[x,s,c]of[[.02,.8,CLAY],[.32,1,'#b9653a'],[.64,.7,BONE]])jar(k,x,.81,-.02,s*.36,c);
      k.cap(.016,.16,.15,.83,.24,OAK,0,0,0,PI/2)
    })
  });
  // crates
  for(const[x,y,z,w,a,c]of[[2.35,0,-6.5,.72,.1,OAK],[2.3,0,-7.3,.62,-.15,'#a5764a'],[2.35,.62,-6.5,.5,.4,'#c39a66']])k.at(x,DECK+y,z,a,()=>{
    slab(k,w,w*.82,w,0,w*.41,0,c,16);
    k.fine(()=>both(s=>{for(const h of[.06,.76])rb(k,w+.03,.07,.03,.008,0,w*h+.03,s*w/2,WAL);rb(k,.07,w*.8,.03,.008,s*(w/2-.03),w*.41,w/2,WAL)}));
  });
  k.fine(()=>{
    jar(k,2.35,DECK+1.03,-6.5,.3,CLAY);
    k.sign('FRAGILE. VERY, VERY OLD',.6,1.985,DECK+.3,-6.53,-PI/2+.1,WAL,OAK);
    // three tanks, and her diving helmet on the hook by the door
    for(let i=0;i<3;i++){cap(k,.1,.5,-2.45,DECK+.36,-6.35-i*.26,[YEL,SAGE,ORANGE][i]);k.cy(.03,.035,.08,-2.45,DECK+.76,-6.35-i*.26,BRASS,0,12)}
    rb(k,.8,.02,.46,.04,(DOORX[0]+DOORX[1])/2,DECK+.014,-2.95,'#8d6a45',0,0,17)
  })
}
// an old pot with two ears
function jar(k,x,y,z,h,c){
  k.la([[0,0],[.14,0],[.2,.16],[.34,.45],[.3,.68],[.14,.8],[.12,.93],[.17,1],[.13,1],[.09,.9],[0,.88]].map(q=>[q[0]*h,q[1]*h]),x,y,z,c,0,26,0);
  k.to(.335*h,.014*h,x,y+.5*h,z,DARK,0,PI/2,0,TAU,26);
  both(s=>k.pipe([[x+s*.12*h,y+.9*h,z],[x+s*.3*h,y+.88*h,z],[x+s*.29*h,y+.66*h,z]],.03*h,c))
}

const LAMPS=[[[0,3,-.1],1.05,'#ffe2b4'],[[0,3,2.2],1.05,'#ffe2b4'],[[-1.7,2.2,-1],.4,'#ffbf73'],[[1.3,2.1,-.6],.4,'#ffcf8f'],[[0,2.3,Z1-.2],.5,'#d3ecf5'],[[-1.9,2.3,0],.35,'#d3ecf5']]
  .map(([p,s,c])=>[V(...p),s,new T.Color(c)]);
const Q={
  BIG,BACK,DECK,TOP,SLING,hull,emblem,
  // the radar turns, the flag and the net swing
  dyn:[
    {at:[0,TOP+1.55,1.95],mk:k=>dry(k,()=>k.fine(()=>{rb(k,1.3,.13,.14,.05,0,0,0,SNOW,0,0,21);k.cy(.08,.1,.14,0,-.13,0,STEEL,0,18)})),an:(o,t)=>{o.rotation.y=t*1.5}},
    {at:[...SLING],mk:k=>dry(k,()=>k.fine(()=>{
      k.st([0,.4,0],[0,-.1,0],.012,DARK,6);
      jar(k,0,-1.22,0,.82,CLAY);
      for(let i=0;i<8;i++){const a=i*TAU/8;k.pipe([[0,-.08,0],[S(a)*.2,-.4,C(a)*.2],[S(a)*.31,-.8,C(a)*.31],[S(a)*.17,-1.18,C(a)*.17],[0,-1.25,0]],.008,BONE)}
      k.to(.3,.008,0,-.84,0,BONE,0,PI/2,0,TAU,24);
      k.to(.2,.008,0,-.44,0,BONE,0,PI/2,0,TAU,20)
    })),an:(o,t)=>{o.rotation.x=.05*S(t*.9);o.rotation.z=.06*S(t*.7+1);o.rotation.y=.2*S(t*.23)}},
    {at:[.9,TOP+2.1,1.6],mk:k=>dry(k,()=>k.fine(()=>{
      // the flag of the Society flies from the mast, toward the stern
      for(const s of[1,-1]){
        const f=(u,v)=>[.05*S(u*6)*u,-.55*v-.05*u*u,-.95*u];
        sheet(k,f,18,3,NAVY,17,s);
        k.at(s*.012+.05*S(3)*.5,-.28,-.47,s*PI/2,()=>emblem(k,.19))
      }
    })),an:(o,t)=>{o.rotation.y=.25*S(t*.7)+.08*S(t*2.9);o.rotation.x=.06*S(t*3.7)}}
  ],
  mk(k){
    shell(k);
    dry(k,()=>{decks(k);cabin(k);above(k);aft(k)});
    const a=k.A.p.length,b=k.B.p.length;
    dry(k,()=>inside(k));
    lamplight(k.A,a,0,0,0,LAMPS,DECK);
    lamplight(k.B,b,0,0,0,LAMPS,DECK)
  },
  /* the things you brought, small, in rows on the shelves. n: which landmark comes how far along, L: shapes from js/parts.js */
  place(i){const row=Math.floor(i/14),c=i%14;return[1.88,shelfY[4-row%5]+.17,1.1-c*.258]},
  /* where you can stand, and how high the floor is there */
  floor(x,z){
    const a=Math.abs(x);
    if(z>-10.28&&z<-8.98&&a<2.4)return .13;
    if(z>=-8.98&&z<-8.1&&x>.98&&x<1.72)return mix(.13,DECK,cl((z+8.98)/.8,0,1));
    if(z>-8.1&&z<-2.75){
      if(a>hull(z,DECK)-.4||Math.hypot(x+.45,z+6.75)<.62||x<-1.62&&z<-4&&z>-7.9||x>1.86&&z<-3.6||x>1.6&&z<-6&&z>-7.75)return null;
      if(Math.hypot(x+.62,z+3.55)<.42)return null;     // she stands here
      if(a>1.9&&a<2.2&&z<-4.35&&z>-4.65)return null;  // the posts of the roof
      return DECK
    }
    if(a<2.1&&z>=-2.75&&z<4.2)return z<-2.35?(x>DOORX[0]+.17&&x<DOORX[1]-.17?DECK:null):
      x>-1.1&&x<1.5&&z<3.05&&!(Math.hypot(x+1.18,z+1.05)<.36)?DECK:null;
    if(z>=-2.75&&z<4.5&&a>HALF+.14&&a<hull(z,DECK)-.24)return DECK;
    if(z>=4.4&&z<9&&a<hull(z,DECK)-.3&&!(Math.hypot(x,z-8.5)<.5)&&!(a<.65&&Math.abs(z-6.6)<.65)&&!(Math.hypot(x-1.1,z-7.1)<.5))return DECK;
    return null
  },
  solid(x,y,z){
    return y>KEEL-.3&&y<1.3&&z>BACK&&z<nose(y)&&Math.abs(x)<hull(z,Math.max(y,KEEL+.1))||y>-.1&&y<.25&&z<=BACK&&z>-10.4&&Math.abs(x)<2.5
  },
  spots:{ada:[-.62,DECK,-3.55],wheel:[0,DECK+1.02,Z1-.78],dive:[1.35,0,-10.3],finds:[1.76,1.9,-.58],bunk:[-1.6,DECK+.6,2.2]}
};
return Q
})();
