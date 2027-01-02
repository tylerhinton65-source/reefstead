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
          // the side leans out on the way up, so they hang from the top of it
          const e=hull(z,sheer(z))+.05;
          tip(k,s*(e+.09),1.05,z,0,s*PI/2,()=>k.add(new T.TorusGeometry(.25,.085,10,28),DARK,0,null,18));
          k.st([s*(e+.06),1.3,z],[s*(e-.03),sheer(z)+.05,z],.014,BONE,6)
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
  // rails on the bulwark, right round the bow. Each end comes down to the wood in a bend (Tyler, Jan 2 2027: "rail look funky")
  const P=(z,h)=>V(hull(z,sheer(z))-.05,sheer(z)+h,z),FROM=-4.9,H=.42;
  let tip0=9;
  while(hull(tip0,sheer(tip0))>.42)tip0+=.05;
  for(const[h,r]of[[H,.026],[.21,.014]]){
    const L=h==H?[[0,0],[0,.2],[.02,.31],[.09,.395],[.2,.42]].map(([z,y])=>P(FROM+z,y)):[P(FROM,h)];
    for(let i=1;i<=24;i++)L.push(P(mix(FROM+.2,tip0,i/24),h));
    const e=L[L.length-1];
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3([...L,V(e.x*.62,e.y,e.z+.2),V(0,e.y,e.z+.3),...L.concat(V(e.x*.62,e.y,e.z+.2)).reverse().map(p=>V(-p.x,p.y,p.z))],false,'centripetal'),140,r,7),CHROME,0,null,2)
  }
  k.fine(()=>{
    both(s=>{for(const z of[-3.5,-2,-.5,1,2.5,4,5.5,6.9,8.1,9.1]){const a=P(z,0),b=P(z,H);k.st([s*a.x,a.y,a.z],[s*b.x,b.y,b.z],.016,CHROME,8);k.cy(.034,.04,.02,s*a.x,a.y+.04,a.z,CHROME,0,12)}});
    both(s=>k.cy(.04,.046,.025,s*P(FROM,0).x,sheer(FROM)+.04,FROM,CHROME,0,12))
  });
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
  const P=()=>{
    const s=new T.Shape;
    const e=inn?.06:0;
    s.moveTo(x0+e,y0);
    s.lineTo(x1-e,y0);
    s.lineTo(x1-e,y1);
    s.lineTo(x0+e,y1);
    s.closePath();
    for(const[x,y,w,h,r=.14]of L)s.holes.push(rr(new T.Path,w,h,r,x,y));
    return s
  };
  if(!inn){
    k.add(new T.ExtrudeGeometry(P(),{depth:.05,bevelEnabled:false,curveSegments:5}),CREAM,0,k.m(0,0,-.05),0);
    for(const[x,y,w,h,r=.14,glass=1]of L){
      const Q=rr(new T.Path,w,h,r,x,y).getPoints(5).slice(0,-1).map(p=>V(p.x,p.y,.005));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Q,true,'centripetal'),Q.length*2,.032,6,true),glass?DARK:GOLD,0,null,glass?18:21);
      if(glass)k.gl(new T.PlaneGeometry(w,h),k.m(x,y,-.05))
    }
  }else{ // wood inside, a frame round every window, and boards along the floor. It stops short of the corners, or its ends blink through the paint outside
    k.add(new T.ExtrudeGeometry(P(),{depth:.03,bevelEnabled:false,curveSegments:5}),'#d8b98d',0,k.m(0,0,-.085),15);
    for(const[x,y,w,h,r=.14,glass=1]of L)if(glass){
      const Q=rr(new T.Path,w+.05,h+.05,r+.02,x,y).getPoints(5).slice(0,-1).map(p=>V(p.x,p.y,-.088));
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Q,true,'centripetal'),Q.length*2,.028,6,true),OAK,0,null,29)
    }
    const D=L.find(q=>q[5]===0),cuts=D?[[x0,D[0]-D[2]/2-.04],[D[0]+D[2]/2+.04,x1]]:[[x0,x1]];
    for(const[a,b]of cuts)k.bx(b-a-.16,.1,.02,(a+b)/2,y0+.06,-.094,WAL,0,0,0,0,29)
  }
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
    tip(k,-1.25,1.4,Z0-.085,0,PI,()=>{k.add(new T.TorusGeometry(.24,.065,10,32),ORANGE,0,null,21);for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.24,.07,10,6,.4),SNOW,0,k.m(0,0,0,0,0,i*PI/2+.6),21)});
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
    for(let i=0;i<3;i++){
      rb(k,.62,.78,1.18,.02,-1.8,DECK+.4,-1.9+i*1.2,SAGE,0,0,0);
      k.at(-1.485,DECK+.42,-1.9+i*1.2,PI/2,()=>door(k,1.1,.68,0,0,0,'#8fab97',SAGE));
      k.cap(.012,.16,-1.455,DECK+.62,-1.9+i*1.2,BRASS,0,PI/2)
    }
    rb(k,.7,.05,3.66,.03,-1.78,DECK+.83,-.7,'#e9e4d8',0,0,21);
    bench(k);
    bunk(k);
    charts(k);
    helm(k)
  })
}
const BT=DECK+.855; // the top of the bench
function bench(k){
  // microscope, turned to the stool
  k.at(-1.78,BT,-1.86,PI/2+.25,()=>{
    rb(k,.18,.032,.24,.05,0,.016,0,DARK,0,0,21);
    k.pipe([[0,.02,-.085],[0,.12,-.115],[0,.24,-.115],[0,.315,-.075],[0,.335,0]],.021,SNOW);
    k.cy(.03,.036,.03,0,.045,.005,STEEL,0,20);
    k.cy(.02,.02,.006,0,.062,.005,WARM,.9,18);
    rb(k,.15,.014,.14,.012,0,.13,.005,DARK,0,0,21);
    rb(k,.05,.03,.06,.01,0,.12,-.09,SNOW,0,0,21);
    k.cy(.027,.027,.11,0,.285,0,SNOW,0,20);
    k.cy(.035,.03,.024,0,.222,0,CHROME,0,20);
    rb(k,.07,.055,.095,.02,0,.35,.005,SNOW,0,0,21);
    k.st([0,.35,.02],[0,.425,.105],.018,SNOW,14);
    k.st([0,.42,.099],[0,.452,.135],.021,DARK,14);
    k.fine(()=>{
      k.cy(.009,.006,.05,0,.187,0,CHROME,0,12);
      both(s=>tip(k,s*.016,.212,0,0,0,()=>k.cy(.008,.0055,.045,s*.012,-.018,0,BRASS,0,12,0,0,s*.6)));
      both(s=>{k.cy(.027,.027,.02,s*.05,.1,-.108,DARK,0,18,0,0,PI/2);k.cy(.016,.016,.02,s*.066,.1,-.108,CHROME,0,14,0,0,PI/2)});
      k.bx(.065,.003,.022,0,.139,.005,'#cfeaea');
      k.sp(.006,0,.142,.005,CLAY,0,1,.4,1,8)
    })
  });
  // what Ada is working on: a painted plate, nearly whole again, on a soft mat
  rb(k,.66,.012,.56,.05,-1.76,BT+.006,-1.03,'#4d6b6e',0,0,17);
  k.at(-1.78,BT+.012,-1.05,.3,()=>{
    const cut=[0,1.15,2.05,3.3,4.35,5.25,TAU],R=.21;
    for(let i=0;i<6;i++){
      const a=cut[i]+.016,l=cut[i+1]-cut[i]-.032,m=a+l/2,off=i==3,o=k.o;
      // one piece still waits beside it
      k.o=o.clone().multiply(off?k.m(.33,-.002,.27,0,.25):k.m(S(m)*.003,hash(i,6)*.003,C(m)*.003));
      const ring=(r0,r1,y,c)=>{const g=new T.RingGeometry(r0,r1,Math.max(3,Math.ceil(l*7)),1,a-PI/2,l);g.rotateX(-PI/2);k.add(g,c,0,k.m(0,y,0),0)};
      k.add(new T.CylinderGeometry(R,R*.62,.03,Math.max(3,Math.ceil(l*7)),1,false,a,l),CLAY,0,k.m(0,.015,0),0);
      ring(0,.075,.0312,'#cf7f4e');
      ring(.075,.088,.0314,'#2c2420');
      ring(.088,.15,.0312,'#cf7f4e');
      ring(.15,.19,.0314,'#2c2420');
      ring(.19,R,.0312,'#cf7f4e');
      k.fine(()=>{
        for(let j=0;j<22;j++){const q=j/22*TAU;if(q>a+.05&&q<a+l-.05){k.bx(.014,.001,.014,S(q)*.17,.032,C(q)*.17,'#cf7f4e',0,q);k.bx(.03,.001,.006,S(q)*.108,.0318,C(q)*.108,'#2c2420',0,q+.5)}}
      });
      k.o=o
    }
    k.fine(()=>{ // a dolphin in the middle
      k.sp(1,0,.032,0,'#2c2420',0,.05,.002,.016,18);
      k.sp(1,.03,.032,.012,'#2c2420',0,.02,.002,.008,10,0,.6);
      k.sp(1,-.042,.032,.006,'#2c2420',0,.014,.002,.022,10,0,.4)
    })
  });
  k.fine(()=>{
    // glue, a brush, tweezers
    k.at(-1.55,BT+.012,-1.22,.5,()=>{k.la([[0,0],[.022,0],[.022,.06],[.01,.075],[.006,.1],[0,.1]],0,0,0,SNOW,0,14,21);k.cy(.008,.004,.02,0,.108,0,'#c94f3d',0,10)});
    k.cap(.006,.15,-1.49,BT+.02,-1.14,OAK,0,PI/2,0);
    k.cap(.009,.025,-1.49,BT+.02,-1.04,BONE,0,PI/2,0)
  });
  // the work lamp: a heavy foot, two arms, a shade
  k.at(-1.96,BT,-1.42,0,()=>{
    k.cy(.075,.085,.022,0,.011,0,BRASS,0,26);
    k.st([0,.02,0],[-.02,.3,.02],.011,BRASS,10);
    k.st([-.02,.3,.02],[.1,.47,.2],.011,BRASS,10);
    k.sp(.019,-.02,.3,.02,DARK,0,1,1,1,12);
    tip(k,.115,.455,.215,.35,.6,()=>{k.la([[.03,.04],[.083,-.03],[.088,-.03],[.036,.045],[.03,.07],[.018,.075]],0,0,0,GREEN,0,26,21);k.sp(.032,0,-.002,0,WARM,1,1,1,1,14)})
  });
  // laptop with a scan of a city, mug, books
  k.at(-1.82,BT,-.28,PI/2,()=>{
    rb(k,.38,.014,.26,.02,0,.008,0,STEEL,0,0,21);
    k.fine(()=>{k.bx(.33,.002,.11,0,.016,-.045,DARK);for(let r=0;r<4;r++)for(let i=0;i<11;i++)k.bx(.024,.003,.02,-.15+i*.03,.018,-.085+r*.026,'#45555b');k.bx(.1,.002,.065,0,.016,.075,'#8f9ba0')});
    tip(k,0,.135,-.155,-.22,0,()=>{
      rb(k,.38,.25,.012,.02,0,0,0,STEEL,0,0,21);
      k.bx(.35,.22,.004,0,0,.008,'#0e3a4a',.6);
      for(let i=0;i<9;i++)k.bx(.02,.03+.1*hash(i,4),.003,-.13+i*.033,-.07+.05*hash(i,4),.011,'#67efd6',1);
      k.bx(.3,.003,.003,0,-.075,.011,'#67efd6',1)
    })
  });
  FURNITURE.bits.mug(k,-1.6,BT,.16,'#e8653a');
  k.at(-1.96,BT,.66,PI/2,()=>k.fine(()=>FURNITURE.bits.books(k,-.06,0,0,.5,3)));
  pot(k,-1.93,BT,-2.33,.065,CLAY,5);
  // jars with sand from everywhere, with a cork on each
  k.fine(()=>{for(let i=0;i<3;i++){
    const z=.8+i*.13,x=-1.98;
    k.cy(.042,.042,.07+.02*(i%2),x,BT+.04+.01*(i%2),z,['#e3c67c','#c2552f','#57897f'][i],0,18);
    k.gl(new T.CylinderGeometry(.048,.048,.125,18,1,true),k.m(x,BT+.064,z));
    k.cy(.036,.032,.03,x,BT+.136,z,'#b98a5a',0,16);
    k.to(.046,.004,x,BT+.124,z,SNOW,0,PI/2,0,TAU,20)
  }});
  // the high shelf over the windows holds rolled up charts, each with a ribbon
  for(let i=0;i<7;i++){
    const x=-2+.07*(i%2),y=2.855+.03*(i%2),z=-2+i*.62;
    k.cy(.034,.034,.52,x,y,z,['#e9dfc6','#d9c9a4','#cfe0da'][i%3],0,18,PI/2);
    k.fine(()=>{both(s=>k.cy(.02,.02,.004,x,y,z+s*.26,'#b9a980',0,14,PI/2));k.cy(.036,.036,.03,x,y,z+.05,['#c23b2e',GREEN,NAVY][i%3],0,18,PI/2)})
  }
  rb(k,.26,.028,4.3,.01,-1.98,2.8,-.2,OAK,0,0,29);
  k.fine(()=>{for(const z of[-2.1,-.2,1.7])k.pipe([[-2.09,2.68,z],[-1.96,2.74,z],[-1.88,2.785,z]],.01,BRASS)});
  // a stool with a soft seat, pushed in
  k.at(-1.18,DECK,-1.05,0,()=>{
    k.la([[0,.07],[.14,.07],[.185,.05],[.19,.02],[.18,0],[0,0]],0,.59,0,'#a8563a',0,32,17);
    k.cy(.175,.16,.02,0,.58,0,WAL,0,28);
    k.fine(()=>k.to(.184,.006,0,.612,0,BRASS,0,PI/2,0,TAU,36));
    k.cy(.022,.022,.5,0,.33,0,CHROME,0,16);
    k.cy(.034,.04,.14,0,.12,0,DARK,0,16);
    k.to(.14,.011,0,.26,0,CHROME,0,PI/2,0,TAU,32);
    for(let i=0;i<3;i++){const a=i*TAU/3;k.st([0,.26,0],[S(a)*.14,.26,C(a)*.14],.008,CHROME,8)}
    k.la([[0,.03],[.05,.03],[.17,.012],[.18,0],[0,0]],0,.012,0,DARK,0,32,21)
  })
}
// the chart wall beside the window on the left, with a string from find to find, all to one empty spot in the middle
function charts(k){
  // a cabinet with flat drawers full of sea charts, at the window
  k.at(2.1,DECK,2.9,-PI/2,()=>{
    rb(k,1.12,.66,.48,.02,0,.41,.26,WAL,0,0,29);
    rb(k,1.04,.08,.42,.01,0,.04,.24,DARK);
    rb(k,1.2,.035,.56,.02,0,.757,.28,OAK,0,0,29);
    for(let i=0;i<4;i++){
      rb(k,1.03,.135,.02,.012,0,.165+i*.155,.505,OAK,0,0,29);
      k.fine(()=>both(s=>{k.pipe([[s*.28-.055,.165+i*.155,.515],[s*.28-.05,.16+i*.155,.535],[s*.28+.05,.16+i*.155,.535],[s*.28+.055,.165+i*.155,.515]],.006,BRASS)}))
    }
    k.fine(()=>{
      for(let i=0;i<4;i++)k.bx(.12,.045,.003,0,.17+i*.155,.517,CREAM);
      // the big chart lies on top: what was found, and a red thread from find to find
      k.bx(.92,.004,.44,-.04,.777,.28,'#e9dcb8',0,.03);
      k.bx(.86,.001,.38,-.04,.7795,.28,'#d3e3d2',0,.03);
      for(const[x,z,r]of[[-.34,.2,.06],[.03,.34,.085],[.3,.2,.05],[-.2,.4,.03]])k.sp(1,x,.78,z,'#e6cf97',0,r,.002,r*.7,18,0,x*3);
      for(let i=0;i<4;i++)k.bx(.84,.0006,.0025,-.04,.7803,.13+i*.1,'#8fb2b0',0,.03);
      k.st([-.34,.787,.2],[.03,.787,.34],.003,'#c23b2e',4);
      k.st([.3,.787,.2],[.03,.787,.34],.003,'#c23b2e',4);
      for(const[x,z]of[[-.34,.2],[.03,.34],[.3,.2]]){k.st([x,.78,z],[x,.8,z],.002,STEEL,5);k.sp(.009,x,.803,z,'#c23b2e',0,1,1,1,10)}
      // a magnifying glass, a ruler, a mug
      k.to(.05,.007,-.36,.787,.42,BRASS,0,PI/2,0,TAU,24);
      k.cap(.009,.09,-.47,.788,.45,WAL,0,0,0,PI/2);
      k.bx(.3,.004,.03,.24,.783,.45,'#d9a441',0,-.15,0,0,29);
      FURNITURE.bits.mug(k,.5,.775,.14,SNOW)
    })
  });
  // on the wall: a brass barometer, and a photograph of everybody at the Society
  k.fine(()=>{
    k.at(2.105,2.15,1.72,-PI/2,()=>{
      k.cy(.13,.14,.05,0,.14,.02,BRASS,0,32,PI/2);
      k.cy(.108,.108,.01,0,.14,.048,CREAM,0,30,PI/2);
      for(let i=0;i<9;i++){const a=-2.1+i*.525;k.bx(.006,.022,.002,S(a)*.088,.14+C(a)*.088,.054,DARK,0,0,0,-a)}
      k.st([-.02,.12,.057],[.055,.2,.057],.004,'#c23b2e',6);
      k.cy(.01,.01,.012,0,.14,.056,BRASS,0,12,PI/2);
      rb(k,.42,.3,.025,.015,0,-.2,.01,WAL,0,0,29);
      k.bx(.36,.24,.004,0,-.2,.0245,'#dfe7df');
      k.bx(.36,.08,.002,0,-.28,.027,'#3f7f8a');
      for(let i=0;i<7;i++){
        const x=-.135+i*.045,h=.018*hash(i,8);
        k.bx(.026,.08,.008,x,-.24+h,.03,['#1f6f63','#8a4a3a','#d9a441',NAVY,'#7d9a86','#a8563a','#5f6f8f'][i]);
        k.sp(.011,x,-.18+h,.03,['#d9a982','#8a5a3c','#e3bd98','#6f4630'][i*3%4],0,1,1.15,.5,7)
      }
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
  rb(k,3.86,.86,.52,.04,0,DECK+.51,Z1-.37,WAL,0,0,29);
  rb(k,3.8,.09,.44,.01,0,DECK+.045,Z1-.35,DARK);
  rb(k,3.98,.05,.68,.04,0,DECK+.965,Z1-.42,OAK,0,0,29);
  // a soft edge to lean on when the sea is rough
  k.cap(.034,3.8,0,DECK+.96,Z1-.765,'#3b2a22',0,0,0,PI/2);
  for(const x of[-1.44,-.48,.48,1.44])k.at(x,DECK+.51,Z1-.63,PI,()=>{
    rb(k,.88,.7,.02,.02,0,0,0,OAK,0,0,29);
    k.bx(.72,.54,.012,0,0,.008,WAL,0,0,0,0,29);
    k.fine(()=>k.pipe([[-.07,.25,.014],[-.06,.25,.04],[.06,.25,.04],[.07,.25,.014]],.007,BRASS))
  });
  // screens: the sea floor in lines, a radar, and the radio
  for(const[x,c]of[[-.95,'#67efd6'],[.95,'#9fe08a']])k.at(x,DECK+1.19,Z1-.38,PI+(x<0?-.18:.18),()=>{
    k.cy(.09,.11,.018,0,-.19,-.01,DARK,0,24);
    k.st([0,-.19,-.015],[0,-.06,-.03],.016,DARK,10);
    rb(k,.56,.33,.035,.025,0,0,0,DARK,0,0,21);
    k.bx(.52,.285,.004,0,.008,.019,'#08303c',.6);
    k.fine(()=>{
      if(x<0){
        for(let i=0;i<6;i++)k.pipe(Array.from({length:9},(_,j)=>[-.235+j*.0588,-.09+i*.032+.024*S(j*1.1+i*.6),.022]),.0022,c,1);
        k.sp(.008,.07,.02,.023,'#ffb35c',1,1,1,.4,10)
      }else{
        for(const r of[.045,.085,.125])k.to(r,.002,0,.008,.022,c,1,0,0,TAU,32);
        k.bx(.25,.0015,.001,0,.008,.022,c,1);
        k.bx(.0015,.25,.001,0,.008,.022,c,1);
        k.st([0,.008,.0235],[.09,.095,.0235],.003,c,5,1);
        for(const[a,b]of[[.05,.05],[-.07,.03],[.03,-.08]])k.sp(.006,a,b,.023,'#ffb35c',1,1,1,.4,8)
      }
      for(let i=0;i<4;i++)k.cy(.007,.007,.006,.15+i*.028,-.149,.019,i?STEEL:'#67efd6',i?0:1,10,PI/2)
    })
  });
  k.at(-1.6,DECK+.99,Z1-.42,PI-.25,()=>{ // the radio, with its microphone on a curly cord
    rb(k,.34,.13,.2,.02,0,.065,0,DARK,0,0,21);
    k.bx(.12,.045,.004,-.07,.08,.101,'#ffb35c',.8);
    k.fine(()=>{
      for(let i=0;i<3;i++)k.cy(.014,.016,.018,.03+i*.045,.08,.108,i?CHROME:ORANGE,0,14,PI/2);
      for(let i=0;i<5;i++)k.bx(.1,.004,.003,-.07,.022+i*.007,.101,'#55646a');
      rb(k,.055,.08,.035,.015,.24,.045,.04,DARK,0,0,21);
      k.pipe(Array.from({length:40},(_,i)=>{const t=i/39;return[.17+.06*t,.03+.012*S(i*1.6)-.01*S(t*PI),.06+.05*S(t*PI)+.012*C(i*1.6)]}),.004,DARK)
    })
  });
  // the wheel, and a panel of round dials over it
  k.at(0,DECK+.99,Z1-.5,PI,()=>tip(k,0,.07,0,-.5,0,()=>{
    rb(k,.66,.17,.05,.02,0,0,0,OAK,0,0,29);
    k.fine(()=>{
      for(let i=-1;i<2;i++){
        k.cy(.066,.07,.02,i*.2,0,.03,BRASS,0,28,PI/2);
        k.cy(.055,.055,.006,i*.2,0,.04,CREAM,0,26,PI/2);
        for(let j=0;j<7;j++){const a=-2+j*.667;k.bx(.004,.011,.002,i*.2+S(a)*.044,C(a)*.044,.044,DARK,0,0,0,-a)}
        const a=[-.9,.4,1.1][i+1];
        k.st([i*.2,0,.046],[i*.2+S(a)*.038,C(a)*.038,.046],.0025,'#c23b2e',5)
      }
    })
  }));
  tip(k,0,DECK+1.02,Z1-.8,-.3,0,()=>{
    k.to(.27,.02,0,0,0,WAL,0,0,0,TAU,48);
    k.fine(()=>both(s=>k.to(.27,.006,0,0,s*.019,BRASS,0,0,0,TAU,48)));
    k.cy(.05,.05,.06,0,0,.0,BRASS,0,24,PI/2);
    for(let i=0;i<8;i++){
      const a=i*PI/4,q=(r,z=0)=>[S(a)*r,C(a)*r,z];
      k.st(q(.04),q(.27),.011,WAL,10);
      k.st(q(.27),q(.3),.009,WAL,10);
      tip(k,...q(.335),0,0,()=>k.add(new T.SphereGeometry(1,12,10),i?WAL:BRASS,0,k.m(0,0,0,0,0,-a,.017,.042,.017),i?29:2))
    }
    k.cy(.03,.03,.26,0,0,.15,CHROME,0,14,PI/2)
  });
  // throttle: a brass quadrant with two levers
  k.at(.5,DECK+.99,Z1-.52,0,()=>{
    rb(k,.17,.05,.2,.03,0,.025,0,DARK,0,0,21);
    both(s=>{k.cy(.06,.06,.012,s*.022,.05,0,BRASS,0,24,0,0,PI/2);k.st([s*.045,.05,0],[s*.045,.2,-.05-s*.03],.008,CHROME,10);k.sp(.024,s*.045,.21,-.053-s*.032,s>0?'#c23b2e':DARK,0,1,1,1,14)})
  });
  // a compass under glass
  k.at(-.5,DECK+.99,Z1-.5,0,()=>{
    k.la([[0,0],[.1,0],[.105,.02],[.085,.05],[.085,.085],[.078,.085],[0,.07]],0,0,0,BRASS,0,32,2);
    k.cy(.074,.074,.006,0,.078,0,CREAM,0,28);
    k.fine(()=>{k.bx(.012,.002,.1,0,.083,0,DARK,0,.5);k.bx(.014,.003,.05,S(.5)*.025,.084,C(.5)*.025,'#c23b2e',0,.5)});
    k.gl(new T.SphereGeometry(.078,20,8,0,TAU,0,PI/2),k.m(0,.083,0,0,0,0,1,.6,1))
  });
  // a toy dolphin that nods in the waves, and a plant that should not be there
  k.fine(()=>k.at(1.42,DECK+.99,Z1-.35,2.4,()=>{
    k.cy(.045,.05,.014,0,.007,0,WAL,0,20);
    k.st([0,.01,0],[0,.07,0],.004,CHROME,6);
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,.095,0,-.3));
    k.sp(1,0,0,0,'#6f9db3',0,.024,.027,.07,16);
    k.sp(1,0,-.008,.004,'#dfe9ea',0,.02,.022,.06,14);
    k.sp(1,0,-.002,.075,'#6f9db3',0,.009,.008,.024,10);
    k.sp(1,0,.032,-.008,'#6f9db3',0,.004,.02,.013,10,-.5);
    both(s=>{k.sp(1,s*.026,-.014,.018,'#6f9db3',0,.02,.004,.01,8,0,s*.5);k.sp(1,s*.018,.004,-.082,'#6f9db3',0,.02,.004,.011,8,0,-s*.5);k.sp(.0035,s*.02,.008,.05,DARK,0,1,1,1,6)});
    k.o=o
  }));
  pot(k,1.78,DECK+.99,Z1-.45,.07,CLAY,9)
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
    for(const z of[-.7,.5])k.at(1.15,Y+.1,z,0,()=>{
      rb(k,1.4,.04,1.05,.02,0,0,0,STEEL);
      k.bx(1.3,.012,.95,0,.026,0,'#16334f',0,0,0,0,21);
      for(let i=1;i<4;i++)k.bx(.008,.004,.95,-.65+i*.325,.034,0,'#8fb2c4')
    })
  })
}
const SLING=[-.45,3.75,-9.35];
// a line that bends softly through these points
const curve=(L,n)=>new T.CatmullRomCurve3(L.map(p=>V(...p)),false,'centripetal').getPoints(n).map(p=>p.toArray());
// a crate of boards with gaps between them, its corners strengthened
function crate(k,w,h,c){
  k.bx(w-.06,h-.06,w-.06,0,h/2,0,'#3d2a1c');
  const n=Math.max(3,Math.round(h/.13)),b=h/n;
  for(let i=0;i<n;i++)for(let f=0;f<4;f++){
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,b*(i+.5),0,0,f*PI/2));
    k.bx(w-.03,b-.014,.022,0,0,w/2-.014,new T.Color(c).multiplyScalar(.92+.14*hash(i,f+2)),0,0,0,0,29);
    k.o=o
  }
  const m=Math.round(w/.13),q=w/m;
  for(let i=0;i<m;i++)k.bx(q-.012,.022,w,-w/2+q*(i+.5),h-.004,0,new T.Color(c).multiplyScalar(.94+.12*hash(i,9)),0,0,0,0,29);
  k.fine(()=>{
    for(let f=0;f<4;f++){const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,f*PI/2));
      both(s=>{k.bx(.075,h-.004,.018,s*(w/2-.035),h/2-.002,w/2+.004,WAL,0,0,0,0,29);for(const y of[.07,h-.07])k.sp(.007,s*(w/2-.035),y,w/2+.014,STEEL,0,1,1,.5,6)});
      if(f%2<1)k.pipe(curve([[-.1,h*.68,w/2],[-.09,h*.6,w/2+.04],[0,h*.52,w/2+.055],[.09,h*.6,w/2+.04],[.1,h*.68,w/2]],12),.012,BONE);
      k.o=o}
  })
}
// Mudlark, the little robot that looks where nobody fits: a yellow float on an open frame, with a face of a camera and two lamps.
// It looks to -z. Tyler, Jan 2 2027: "im not sure what the black and yellow thing is"
function mudlark(k){
  for(const z of[-.36,.36])rb(k,.96,.09,.12,.02,0,.045,z,OAK,0,0,29);
  both(s=>{
    k.pipe(curve([[s*.33,.2,-.66],[s*.33,.125,-.56],[s*.33,.12,0],[s*.33,.12,.55]],14),.03,DARK);
    for(const z of[-.42,.02,.46])k.st([s*.33,.12,z],[s*.33,.68,z],.021,STEEL,10);
    k.st([s*.33,.4,-.42],[s*.33,.4,.46],.016,STEEL,10);
    k.cy(.085,.085,.66,s*.14,.33,.06,SNOW,0,22,PI/2);
    k.fine(()=>{for(const z of[-.28,.4])k.cy(.09,.09,.035,s*.14,.33,z,DARK,0,22,PI/2)})
  });
  for(const z of[-.42,.46])k.st([-.33,.4,z],[.33,.4,z],.016,STEEL,10);
  // the float: round on top, its name on both sides
  rb(k,.84,.32,1.2,.16,0,.81,0,YEL,0,0,21);
  both(s=>rb(k,.03,.07,1.0,.012,s*.418,.71,0,DARK,0,0,21));
  both(s=>k.sign('MUDLARK',.5,s*.437,.835,0,s*PI/2,DARK,YEL));
  k.fine(()=>{
    // two propellers look up through the float, two push from behind
    const screw=(R)=>{
      k.to(R,.022,0,0,0,DARK,0,PI/2,0,TAU,28);
      k.cy(.025,.03,.06,0,-.01,0,CHROME,0,14);
      for(let i=0;i<4;i++)k.add(new T.SphereGeometry(1,10,8),BRASS,0,k.m(S(i*PI/2)*R*.5,0,C(i*PI/2)*R*.5,0,i*PI/2,.45,R*.2,.008,R*.42),2)
    };
    for(const z of[-.24,.26])k.at(0,.965,z,0,()=>{k.cy(.115,.115,.01,0,-.012,0,'#15191b',0,26);screw(.115)});
    both(s=>tip(k,s*.2,.4,.6,PI/2,-s*.3,()=>{k.cy(.1,.1,.07,0,0,0,DARK,0,24);k.at(0,.038,0,0,()=>screw(.09))}));
    // the face
    k.cy(.15,.15,.16,0,.44,-.43,DARK,0,28,PI/2);
    k.to(.145,.02,0,.44,-.515,CHROME,0,0,0,TAU,32);
    k.sp(.085,0,.44,-.5,'#1b2226',0,1,1,.6,20);
    k.sp(.05,0,.44,-.535,'#2f7f95',0,1,1,.5,16);
    k.sp(.014,-.02,.465,-.56,'#ffffff',1,1,1,.4,8);
    k.gl(new T.SphereGeometry(.138,22,10,0,TAU,0,PI/2),k.m(0,.44,-.515,-PI/2,0,0,1,.75,1));
    both(s=>{
      k.st([s*.33,.56,-.42],[s*.3,.58,-.54],.014,STEEL,8);
      k.cy(.062,.045,.1,s*.3,.58,-.56,STEEL,0,20,PI/2);
      k.cy(.053,.053,.008,s*.3,.58,-.613,WARM,1,20,PI/2)
    });
    // an arm with a claw, folded in front, and a basket for what it picks up
    k.st([.22,.2,-.44],[.27,.25,-.66],.022,STEEL,10);
    k.sp(.032,.27,.25,-.66,DARK,0,1,1,1,12);
    k.st([.27,.25,-.66],[.1,.22,-.78],.018,STEEL,10);
    both(s=>k.pipe([[.1,.22,-.78],[.06,.22+s*.045,-.81],[-.01,.22+s*.035,-.83],[-.04,.22+s*.008,-.835]],.009,CHROME));
    for(const y of[.15,.2,.25])k.pipe([[-.28,y,-.45],[-.28,y,-.68],[-.02,y,-.68],[-.02,y,-.45]],.006,STEEL);
    for(let i=0;i<6;i++)k.st([-.28+i*.052,.13,-.68],[-.28+i*.052,.25,-.68],.005,STEEL,5);
    k.bx(.26,.008,.23,-.15,.135,-.565,STEEL);
    // the lifting eye, and the cable that it talks through
    k.to(.05,.012,0,.99,.02,CHROME,0,0,0,TAU,20)
  })
}
function aft(k){
  // the crane over the stern: two yellow legs and a beam, with an old anchor from this morning on the hook
  both(s=>{
    k.st([s*2.45,DECK,-7.7],[s*1.95,4.35,-9.3],.085,YEL,18);
    k.st([s*2.6,DECK,-6.3],[s*2.14,3.1,-8.72],.05,YEL,14);
    rb(k,.34,.06,.5,.05,s*2.45,DECK+.03,-7.7,DARK);
    rb(k,.2,.05,.24,.04,s*2.6,DECK+.025,-6.28,DARK);
    k.sp(.1,s*1.95,4.35,-9.3,YEL,0,1,1,1,16);
    k.fine(()=>{for(const[x,z]of[[.11,.18],[-.11,.18],[.11,-.18],[-.11,-.18]])k.cy(.022,.022,.025,s*2.45+x,DECK+.07,-7.7+z,CHROME,0,6)})
  });
  k.st([-1.95,4.35,-9.3],[1.95,4.35,-9.3],.1,YEL,18);
  k.fine(()=>{
    for(let i=-4;i<5;i++)k.cy(.103,.103,.09,i*.42,4.35,-9.3,DARK,0,18,0,0,PI/2);
    k.at(SLING[0],4.12,-9.3,0,()=>{both(s=>rb(k,.014,.3,.2,.03,s*.05,0,0,DARK,0,0,21));k.cy(.11,.11,.06,0,0,0,STEEL,0,24,0,0,PI/2);k.cy(.02,.02,.13,0,0,0,CHROME,0,12,0,0,PI/2)});
    k.st([SLING[0],4.1,-9.19],[-.45,DECK+.52,-6.9],.012,DARK,6)
  });
  // the winch, on a plate, with a motor at one end
  k.at(-.45,DECK,-6.75,0,()=>{
    rb(k,1.1,.04,.56,.05,.05,.02,0,DARK,0,0,21);
    both(s=>{k.cy(.28,.28,.05,s*.36,.36,0,YEL,0,30,0,0,PI/2);rb(k,.05,.3,.3,.03,s*.36,.17,0,YEL,0,0,21)});
    k.cy(.16,.16,.68,0,.36,0,'#6d5a45',0,24,0,0,PI/2);
    k.cy(.1,.1,.24,.5,.36,0,SAGE,0,22,0,0,PI/2);
    k.fine(()=>{
      for(let i=0;i<11;i++)k.to(.185,.029,-.3+i*.06,.36,0,i%5==4?'#3a464b':DARK,0,0,PI/2,TAU,20);
      for(let i=0;i<5;i++)k.cy(.104,.104,.012,.42+i*.04,.36,0,GREEN,0,22,0,0,PI/2);
      both(s=>k.cy(.05,.05,.03,s*.395,.36,0,CHROME,0,16,0,0,PI/2));
      k.st([-.42,.36,0],[-.42,.62,.1],.014,CHROME,10);
      k.sp(.03,-.42,.64,.108,'#c23b2e',0,1,1,1,12)
    })
  });
  k.at(-2.1,DECK,-5.62,.1,()=>mudlark(k));
  k.fine(()=>{
    k.pipe(curve([[-2.08,DECK+.98,-5.3],[-2.02,DECK+1.14,-5.14],[-1.84,DECK+1.02,-5.0],[-1.64,DECK+.5,-4.92],[-1.55,DECK+.1,-4.84],[-1.5,DECK+.06,-4.66]],26),.018,ORANGE);
    rope(k,-1.5,DECK,-4.46,.22,9,ORANGE)
  });
  // the wash table: what came up this morning. Barnaby stands at the tub
  k.at(2.45,DECK,-4.95,-PI/2,()=>{
    rb(k,1.9,.045,.66,.03,0,.79,0,OAK,0,0,29);
    rb(k,1.74,.09,.5,.01,0,.725,0,WAL,0,0,29);
    for(const x of[-.84,.84])for(const z of[-.24,.24])k.cy(.034,.024,.72,x,.4,z,WAL,0,16);
    for(let i=0;i<4;i++)k.bx(1.66,.02,.1,0,.2,-.19+i*.127,OAK,0,0,0,0,29);
    k.fine(()=>{
      // the tub, half full, with a pot in it that still has the sea on
      k.la([[0,0],[.22,0],[.27,.17],[.285,.18],[.28,.19],[.26,.18],[.212,.015],[0,.015]],-.5,.813,0,STEEL,0,36,2);
      both(s=>k.pipe([[-.5+s*.27,.95,-.06],[-.5+s*.32,.96,-.04],[-.5+s*.32,.96,.04],[-.5+s*.27,.95,.06]],.01,CHROME));
      k.cy(.25,.25,.01,-.5,.945,0,'#5fb8b2',.08,32);
      for(let i=0;i<9;i++)k.sp(.02+.014*hash(i,2),-.5+.17*S(i*2.4)*Math.sqrt(i/9),.95,.17*C(i*2.4)*Math.sqrt(i/9)+.03,SNOW,0,1,.5,1,10);
      // a tray with a towel, and what is clean already
      rb(k,.62,.02,.44,.03,.2,.823,0,'#8fa6a4',0,0,21);
      rb(k,.56,.012,.38,.03,.2,.838,0,CREAM,0,0,17);
      jar(k,.06,.843,-.05,.3,CLAY);
      k.la([[0,.01],[.05,0],[.07,.03],[.1,.07],[.094,.07],[.06,.035],[0,.03]],.3,.843,-.06,'#8c4a30',0,26,0);
      for(let i=0;i<5;i++)k.cy(.018,.018,.005,.2+i*.05,.847,.11+.02*(i%2),i%2?'#c79a4a':'#7f9a86',0,16);
      k.cap(.014,.13,-.13,.826,.24,OAK,0,0,0,PI/2);
      for(let i=0;i<8;i++)k.bx(.008,.022,.026,-.09+i*.011,.838,.24,BONE);
      cush(k,.11,.05,.08,.62,.84,.16,YEL,.3);
      // labels on a string, and boxes underneath
      FURNITURE.bits.mug(k,.8,.813,-.1,GREEN);
      k.at(-.45,.21,0,.06,()=>crate(k,.42,.26,'#c39a66'));
      for(const[x,c]of[[.14,SAGE],[.58,'#a8563a']]){rb(k,.36,.2,.36,.03,x,.31,0,c,0,0,21);rb(k,.38,.03,.38,.03,x,.425,0,SNOW,0,0,21);k.bx(.14,.06,.004,x,.32,.182,CREAM)}
    })
  });
  // crates
  for(const[x,y,z,w,h,a,c]of[[2.33,0,-6.52,.72,.56,.06,OAK],[2.3,0,-7.28,.6,.46,-.12,'#a5764a'],[2.36,.56,-6.5,.5,.4,.16,'#c39a66']])k.at(x,DECK+y,z,a,()=>crate(k,w,h,c));
  k.fine(()=>{
    k.sign('FRAGILE. VERY, VERY OLD',.5,1.945,DECK+.34,-6.53,-PI/2+.06,WAL,CREAM);
    // a globe of blown glass in a net, the kind that fishermen lose
    k.sp(.15,2.36,DECK+1.1,-6.5,'#4f9a8c',0,1,1,1,24);
    for(let i=0;i<4;i++)k.to(.152,.006,2.36,DECK+1.1,-6.5,BONE,0,0,i*PI/4,TAU,28);
    k.to(.13,.006,2.36,DECK+1.18,-6.5,BONE,0,PI/2,0,TAU,26);
    k.to(.09,.012,2.36,DECK+.975,-6.5,BONE,0,PI/2,0,TAU,22);
    // three tanks in a rack by the door
    for(let i=0;i<3;i++)k.at(1.5+i*.24,DECK,Z0-.17,0,()=>{
      k.la([[0,.03],[.085,.03],[.092,.05],[.092,.6],[.075,.66],[.035,.69],[0,.69]],0,0,0,[YEL,SNOW,ORANGE][i],0,26,21);
      k.cy(.097,.097,.07,0,.06,0,DARK,0,26);
      k.cy(.093,.093,.03,0,.47,0,DARK,0,26);
      k.cy(.022,.026,.06,0,.715,0,CHROME,0,16);
      k.cy(.018,.018,.1,.02,.745,0,CHROME,0,14,0,0,PI/2);
      k.cy(.026,.026,.03,.085,.745,0,DARK,0,14,0,0,PI/2)
    });
    for(const y of[.2,.55]){rb(k,.78,.05,.03,.01,1.74,DECK+y,Z0-.285,OAK,0,0,29);both(s=>k.bx(.03,.05,.26,1.74+s*.375,DECK+y,Z0-.15,OAK,0,0,0,0,29))}
    both(s=>k.bx(.045,.62,.03,1.74+s*.375,DECK+.31,Z0-.3,WAL,0,0,0,0,29));
    rb(k,.8,.018,.46,.04,(DOORX[0]+DOORX[1])/2,DECK+.012,-2.95,'#8d6a45',0,0,17);
    rb(k,.66,.004,.32,.03,(DOORX[0]+DOORX[1])/2,DECK+.022,-2.95,'#a98456',0,0,17)
  })
}
// an old anchor on a chain, with weed and barnacles on it still. 0 is where the chain ends at the crane
// (Tyler, Jan 2 2027, about a pot in a net: "lets swap that out for something else")
function anchor(k){
  const RUST='#7b4b36',OLD='#5d4337';
  for(let i=0;i<5;i++)k.to(.034,.01,0,.33-i*.055,0,STEEL,0,0,i%2?PI/2:0,TAU,14);
  k.to(.075,.016,0,.02,0,OLD,0,0,0,TAU,24);
  k.cy(.036,.05,1.16,0,-.6,0,RUST,0,16);
  k.sp(.05,0,-.05,0,RUST,0,1,1.2,1,14);
  // the wooden stock lies across the arms
  k.cy(.05,.032,.5,.25,-.22,0,'#6b5138',0,14,0,0,-PI/2);
  k.cy(.032,.05,.5,-.25,-.22,0,'#6b5138',0,14,0,0,-PI/2);
  for(const x of[-.12,.12,-.36,.36])k.cy(Math.abs(x)>.2?.045:.054,Math.abs(x)>.2?.045:.054,.03,x,-.22,0,OLD,0,16,0,0,PI/2);
  const A=curve([[0,-.86,-.5],[0,-1.06,-.34],[0,-1.17,-.16],[0,-1.2,0],[0,-1.17,.16],[0,-1.06,.34],[0,-.86,.5]],30);
  k.pipe(A,.052,RUST);
  k.sp(.075,0,-1.2,0,RUST,0,1,1.1,1.3,14);
  both(s=>{
    const f=new T.Shape;
    f.moveTo(0,.17);
    f.quadraticCurveTo(.14,.06,.12,-.12);
    f.lineTo(-.12,-.12);
    f.quadraticCurveTo(-.14,.06,0,.17);
    tip(k,0,-.93,s*.42,0,s>0?PI:0,()=>tip(k,0,0,0,-.62,0,()=>k.add(new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),RUST,0,k.m(0,0,-.015),0)))
  });
  for(let i=0;i<30;i++){
    const q=i<18?A[Math.floor(hash(i,3)*30)]:[0,-.35-.75*hash(i,4),0],a=hash(i,5)*TAU,R=i<18?.05:.044;
    k.cy(.006,.016,.018,q[0]+S(a)*R,q[1]+(i<18?C(a)*R:0),q[2]+(i<18?0:C(a)*R),BONE,0,8,i<18?C(a)>0?0:PI:C(a)*1.5,0,i<18?-a*.5:-S(a)*1.5)
  }
  for(let i=0;i<7;i++){const z=-.34+i*.11,l=.22+.25*hash(i,7),y=-1.2+1.1*z*z;k.pipe([[.03,y,z],[.055,y-l*.4,z+.02],[.03,y-l*.75,z-.015],[.045,y-l,z+.01]],.011,i%2?'#4f7a45':'#6b8a3e')}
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
  // the radar turns, the flag and the anchor swing
  dyn:[
    {at:[0,TOP+1.55,1.95],mk:k=>dry(k,()=>k.fine(()=>{rb(k,1.3,.13,.14,.05,0,0,0,SNOW,0,0,21);k.cy(.08,.1,.14,0,-.13,0,STEEL,0,18)})),an:(o,t)=>{o.rotation.y=t*1.5}},
    {at:[...SLING],mk:k=>dry(k,()=>k.fine(()=>anchor(k))),an:(o,t)=>{o.rotation.x=.05*S(t*.9);o.rotation.z=.06*S(t*.7+1);o.rotation.y=.2*S(t*.23)}},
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
    dry(k,()=>{decks(k);cabin(k);above(k);aft(k)})
  },
  // the cabin from the inside, apart, so that its small things are only drawn from close by
  rooms(k){
    dry(k,()=>inside(k));
    lamplight(k.A,0,0,0,0,LAMPS,DECK);
    lamplight(k.B,0,0,0,0,LAMPS,DECK)
  },
  /* the things you brought, small, in rows on the shelves. n: which landmark comes how far along, L: shapes from js/parts.js */
  place(i){const row=Math.floor(i/14),c=i%14;return[1.88,shelfY[4-row%5]+.17,1.1-c*.258]},
  /* where you can stand, and how high the floor is there */
  floor(x,z){
    const a=Math.abs(x);
    if(z>-10.28&&z<-8.98&&a<2.4)return .13;
    if(z>=-8.98&&z<-8.1&&x>.98&&x<1.72)return mix(.13,DECK,cl((z+8.98)/.8,0,1));
    if(z>-8.1&&z<-2.75){
      if(a>hull(z,DECK)-.4||Math.hypot(x+.45,z+6.75)<.62||x<-1.5&&z<-4.2&&z>-6.5||x<-1.9&&z<-6&&z>-7.98||x>1.86&&z<-3.86||x>1.28&&x<2.24&&z>-3.1||x>1.6&&z<-6&&z>-7.75)return null;
      if(Math.hypot(x+.62,z+3.55)<.42||Math.hypot(x-1.68,z+5.42)<.46)return null;     // Ada stands here, and Barnaby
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
  spots:{ada:[-.62,DECK,-3.55],barnaby:[1.72,DECK,-5.42],wheel:[0,DECK+1.02,Z1-.78],dive:[1.35,0,-10.3],finds:[1.76,1.9,-.58],bunk:[-1.6,DECK+.6,2.2]}
};
return Q
})();
