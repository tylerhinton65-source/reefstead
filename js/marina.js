/* The boat dealer's dock, the last stop of the opening: his shop on the beach, a long dock, Jerry's big boat, a very small one,
   two flags in the wind, and your own boat across the end. js/game/intro.js plays it, like the bank in js/errands.js.
   rooms(k) is everything that never moves; pictures are flat pictures; walls are boxes you can't walk through: [x from, x to, z from, z to];
   flags(material) gives the two flags, step(t) lets them wave. Your boat is the real one, borrowed from the game: BOATAT.
   You come out of the shop at z = 21 and walk towards -z. The planks are at y = 0. Load after office.js. One global: MARINA. */
const MARINA=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{rb,sky,both,plantPot,frame}=OFFICE.bits;
const SEA=-.72,END=-2.7,BOATAT=[1.1,SEA,-5.05],BOATRY=-PI/2,ON=4.8; // ON: where the open deck of your boat is, along the end
const DEEP=5.2,LONG=22.4,HALF=1.5; // the wide end of the dock reaches back to DEEP, the narrow part to LONG, HALF to each side
const PLANK=['#a98a63','#9d7e58','#b39470'],WOOD='#7b5233',STEEL='#b9c2c4',BRASS='#c9a24b',DARK='#22312f',WHITE='#f5f3ec',ROPE='#d8c79a',NAVY='#22405c';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const text=(x,t,cx,y,s,c,w=700,a='center',wide=x.canvas.width)=>{ // a line that is too long is set smaller
  OFFICE.bits.text(x,'',0,0,s,c,w,a);
  const l=x.measureText(t).width;
  OFFICE.bits.text(x,t,cx,y,l>wide?s*wide/l:s,c,w,a)
};
// a curved sheet: f(u,v) gives a point, for u and v from 0 to 1. s: which side is the front
function sheet(k,f,nu,nv,c,kd,s=1,g=0){
  const p=[],ix=[],q=new T.BufferGeometry;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...f(i/nu,j/nv));
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;
    s>0?ix.push(a,b,e,a,e,d):ix.push(a,e,b,a,d,e)
  }
  q.setAttribute('position',new T.Float32BufferAttribute(p,3));
  q.setIndex(ix);
  q.computeVertexNormals();
  k.add(q,c,g,null,kd)
}
// a shape seen from the side (z, y), w wide, with soft edges
function slab(k,w,pts,c,kd=21,e=.05,g=0){
  const s=new T.Shape;
  pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));
  const o=new T.ExtrudeGeometry(s,{depth:w-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelOffset:-e,bevelSegments:4,curveSegments:8});
  o.translate(0,0,-w/2+e).rotateY(-PI/2);
  k.add(o,c,g,null,kd)
}

/* ---- boats ---- bow to -z, the waterline at y = 0, the middle of the stern at 0,0,0. L long, B half as wide, F how high the side is */
function hull(k,L,B,F,colors,deck){
  const top=u=>F*(1+.42*u*u),edge=u=>B*(.86+.14*ss(0,.4,u))*Math.pow(Math.max(0,1-Math.pow(u,3)),.72);
  const at=(s,u,v,o=0)=>{
    const w=edge(u)*Math.pow(v,.28+1.1*u*u)+o;
    return[s*w,-.45+v*(top(u)+.45),-(u*(L-.9)+u*u*.9*v)]
  };
  for(const s of[1,-1])for(const[a,b,c,o]of colors)sheet(k,(u,v)=>at(s,u,mix(a,b,v),o),36,Math.max(2,Math.round((b-a)*12)),c,21,s);
  // the stern, and the deck a little below the edge
  sheet(k,(u,v)=>[at(1,0,Math.max(.001,v))[0]*(u*2-1),-.45+v*(top(0)+.45),0],8,8,colors[0][2],21,1);
  sheet(k,(u,v)=>[edge(v)*(u*2-1)*.985,top(v)-.06,-(v*(L-.9)+v*v*.9)],2,30,deck,16,-1);
  // a rubbing strip all the way round
  for(const s of[1,-1])k.pipe(Array.from({length:19},(_,i)=>{const[x,y,z]=at(s,i/18*.985,1);return[x,y,z]}),.035,'#e9e4d6');
  return{top,edge,z:u=>-(u*(L-.9)+u*u*.9)}
}
function yacht(k){ // Jerry's. It has never left the dock
  const L=12.4,h=hull(k,L,2.05,1.25,[[0,1,WHITE,0],[.2,.4,NAVY,.004],[.82,.86,BRASS,.004]],'#b98a5a'),y=h.top(0)-.06;
  // a long low cabin with one dark band of glass, and an open bridge on top
  slab(k,2.9,[[-3.2,y],[-3.05,y+1.35],[-7,y+1.35],[-8.9,y+.45],[-9.5,y]],WHITE);
  slab(k,2.94,[[-3.35,y+.62],[-3.3,y+1.12],[-7.05,y+1.12],[-8.15,y+.62]],'#14242e',21,.02);
  slab(k,3.3,[[-2.1,y+1.36],[-2.1,y+1.48],[-7.2,y+1.48],[-7.5,y+1.36]],WHITE,21,.04);
  slab(k,2.6,[[-3.6,y+1.45],[-3.5,y+1.95],[-3.7,y+1.95],[-3.8,y+1.6],[-6.1,y+1.6],[-6.5,y+2.1],[-6.65,y+2.1],[-7.1,y+1.45]],WHITE,21,.03);
  slab(k,2.4,[[-6.35,y+2.05],[-6.05,y+2.5],[-6.09,y+2.5],[-6.42,y+2.05]],'#27414f',21,.008);
  // the arch, with a roof, a radar and an aerial for calls nobody needed
  both(s=>slabAt(k,s*1.24,.12,[[-3.7,y+1.5],[-4.4,y+3.05],[-4.8,y+3.05],[-4.25,y+1.5]],WHITE));
  slab(k,2.7,[[-3.5,y+3.02],[-3.6,y+3.12],[-6.2,y+3.16],[-6.3,y+3.06]],WHITE,21,.03);
  both(s=>k.st([s*1.1,y+2.05,-6.2],[s*1.2,y+3.08,-6.1],.02,STEEL,10));
  k.cy(.3,.33,.16,0,y+3.26,-4.6,WHITE,0,28);k.st([.8,y+3.1,-4.3],[.95,y+5,-4.1],.012,WHITE,8);k.st([-.8,y+3.1,-4.3],[-.95,y+4.4,-4.1],.012,WHITE,8);
  k.sp(.05,0,y+3.4,-4.2,'#fff6dc',.8,1,1,1,12);
  // sliding doors to the back deck
  k.bx(2.5,1.12,.03,0,y+.6,-3.09,'#14242e',0,0,-.11,0,21);both(s=>k.bx(.05,1.14,.05,s*1.26,y+.6,-3.08,STEEL,0,0,-.11));k.bx(.04,1.12,.05,0,y+.6,-3.08,STEEL,0,0,-.11);
  k.fine(()=>{
    // pillars in the windows, white seats up there and a wheel
    for(const z of[-4.4,-5.6,-6.8])both(s=>k.bx(.012,.5,.07,s*1.472,y+.87,z,WHITE));
    rb(k,2,.34,.5,.1,0,y+1.6,-4.3,'#e8e2d4',0,0,17);rb(k,.6,.42,.5,.1,.6,y+1.6,-5.5,'#e8e2d4',0,0,17);k.to(.17,.016,.6,y+2.15,-6.05,'#2a2320',0,.4)
  });
  // the back deck: a sofa, a bar with bottles on it, and a table nobody has been asked to
  rb(k,2.9,.42,.6,.1,0,y,-.55,'#e9e3d5',0,0,17);rb(k,2.9,.42,.18,.08,0,y+.34,-.3,'#e9e3d5',0,0,17);
  k.cy(.42,.42,.05,-.2,y+.6,-1.5,'#8c6140',0,32);k.cy(.035,.05,.6,-.2,y+.3,-1.5,STEEL,0,14);
  rb(k,.5,.85,1.1,.05,1.15,y,-2.3,'#8c6140',0,0,29);rb(k,.6,.05,1.2,.05,1.15,y+.85,-2.3,WHITE,0,0,21);
  k.fine(()=>{for(let i=0;i<5;i++){const c=['#2f5a4c','#c9a24b','#7d2a35','#d9edf2','#2f5a4c'][i],z=-1.95-i*.17;k.cy(.034,.034,.19,1.2,y+1,z,c,0,14);k.cy(.012,.022,.09,1.2,y+1.13,z,c,0,12)}});
  // rails round the bow
  for(const s of[1,-1]){
    const P=[];
    for(let i=0;i<=11;i++){const u=.42+i*.052;P.push([s*h.edge(u)*.94,h.top(u)+.62,h.z(u)])}
    k.pipe(P,.02,STEEL);k.pipe(P.map(([a,b,c])=>[a,b-.3,c]),.01,STEEL);
    P.forEach(([a,b,c],i)=>i%2||k.st([a,b-.66,c],[a,b,c],.014,STEEL,8));
    k.pipe([[s*1.8,y+.1,-.1],[s*1.8,y+.75,-.15],[s*1.95,y+.75,-1.4],[s*1.98,y+.7,-3]],.02,STEEL)
  }
  // portholes, a swim step, an anchor that is still in its wrapping
  for(const z of[-5,-6.1,-7.2])both(s=>{k.at(s*2.045,.86,z,s*PI/2,()=>{k.cy(.13,.13,.03,0,0,-.005,'#14242e',0,28,PI/2);k.to(.135,.018,0,0,.012,STEEL,0,0)})});
  rb(k,3.1,.07,.75,.06,0,.16,.36,'#b98a5a',0,0,16)
}
function slabAt(k,x,w,pts,c){k.at(x,0,0,0,()=>slab(k,w,pts,c,21,.02))}
function skiff(k){ // the other end of the market
  const h=hull(k,3.1,.68,.36,[[0,1,'#8fa9a4',0],[.8,1,'#d9603c',.004]],'#a5b4ae'),y=h.top(0)-.05;
  for(const z of[-.75,-1.6])rb(k,1.12,.04,.26,.02,0,y+.05,z,PLANK[0],0,0,16);
  k.at(.38,0,.1,0,()=>{rb(k,.24,.3,.32,.07,0,.5,.02,'#2b3134',0,0,21);k.cy(.05,.04,.8,0,.15,.05,'#454d50',0,16);k.pipe([[0,.62,-.14],[.05,.64,-.45]],.018,'#23282c')});
  k.st([-.42,y+.1,-.4],[-.3,y+.13,-2.1],.018,WOOD,8);k.bx(.13,.015,.4,-.29,y+.135,-2.25,WOOD);
  k.cy(.13,.11,.2,.25,y+.1,-1.18,'#c0463a',0,24) // a bucket. It is part of the safety equipment
}

/* ---- the shore ---- */
function palm(k,x,y,z,h,lean,turn){
  k.at(x,y,z,turn,()=>{
    const at=t=>[lean*t*t,h*t,0];
    for(let i=0;i<14;i++){const a=at(i/14),b=at((i+1)/14),r=mix(.17,.1,i/14);k.st(a,b,r,i%2?'#9a8266':'#8d765b',12);k.sp(r*1.09,...b,'#a08a6d',0,1,.35,1,12)}
    const[X,Y]=at(1);
    for(let i=0;i<3;i++)k.sp(.11,X+S(i*2.1)*.16,Y-.1,C(i*2.1)*.16,'#6d5a2e',0,1,1.1,1,12);
    const p=[],ix=[],tri=(a,b,c)=>{const n=p.length/3;p.push(...a,...b,...c);ix.push(n,n+1,n+2,n,n+2,n+1)};
    for(let f=0;f<13;f++){
      const a=f*2.4,r=1.9+.35*S(f*5),up=.75-.05*f,q=t=>[X+S(a)*r*t,Y+up*t*1.1-1.75*t*t,C(a)*r*t],sx=C(a),sz=-S(a);
      for(let i=1;i<20;i++){
        const t=i/20,b=q(t),b2=q(t+.075),l=.62*Math.pow(S(PI*Math.min(1,t*.9+.08)),.6);
        for(const s of[1,-1])tri(b,b2,[b[0]+s*sx*l+S(a)*l*.45,b[1]-l*.42,b[2]+s*sz*l+C(a)*l*.45])
      }
      k.pipe([q(0),q(.33),q(.66),q(1)],.018,'#7f8f4a')
    }
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    // seen from below and from above the leaves are lit the same: they are thin
    const N=g.attributes.normal;
    for(let i=0;i<N.count;i++)N.setXYZ(i,.2*S(i),.97,.2*C(i));
    k.add(g,'#3d7034',.02,null,0)
  })
}
function shore(k){
  k.sp(1,0,-1.9,38,'#ecd9ac',0,46,2.35,15,48,);
  k.sp(1,24,-1.9,33,'#e8d3a2',0,22,1.75,9,32);
  for(const[x,z,h,l,t]of[[-6.6,26.5,6.2,1.2,.4],[-9.5,29,7.4,1.7,2.7],[6.3,27.5,6.8,1.4,3.4],[10.5,30.5,5.6,1.1,.9],[-14.5,31,6.4,1.5,1.7],[15.8,32,7,1.6,2.4],[2,32,7.6,1.2,5]])palm(k,x,-.2+S(x)*.05,z,h,l,t);
  // sea grass
  k.fine(()=>{for(let i=0;i<70;i++){const x=-20+i*.58+S(i*7)*.6,z=27+Math.abs(S(i*3.3))*4;if(Math.abs(x)<5.6)continue;const y=-1.95+2.35*Math.sqrt(Math.max(0,1-(x/46)**2-((z-38)/15)**2));for(let j=0;j<5;j++)k.st([x+S(j)*.06,y-.05,z+C(j)*.06],[x+S(j*2.2+i)*.24,y+.45+.12*S(i+j),z+C(j*1.7)*.2],.009,j%2?'#8ba05a':'#b7b56d',4)}});
  // a lighthouse on the point
  k.at(23,-.2,32,0,()=>{
    const r=y=>mix(1.7,1.05,y/11);
    for(let i=0;i<5;i++)k.la([[r(i*2.2),i*2.2],[r(i*2.2+2.2),i*2.2+2.2]],0,0,0,i%2?WHITE:'#c0463a',0,36);
    k.cy(1.5,1.4,.22,0,11.1,0,'#e9e4d6',0,36);k.to(1.42,.03,0,11.95,0,DARK,0,PI/2);for(let i=0;i<14;i++)k.st([S(i*TAU/14)*1.42,11.2,C(i*TAU/14)*1.42],[S(i*TAU/14)*1.42,11.95,C(i*TAU/14)*1.42],.02,DARK,6);
    k.cy(.75,.75,1.4,0,11.9,0,'#fff2c4',.5,24);for(let i=0;i<8;i++)k.st([S(i*PI/4)*.8,11.2,C(i*PI/4)*.8],[S(i*PI/4)*.8,12.6,C(i*PI/4)*.8],.04,DARK,6);
    k.la([[1.05,12.6],[.7,13.1],[.12,13.5],[0,13.9]],0,0,0,'#c0463a',0,32)
  })
}
function shop(k){ // the one real building here, on posts over the sand
  const z=LONG,W=8.4,D=5,H=3.1;
  for(let i=0;i<32;i++)k.bx(W+1.4,.05,.18,0,-.026,z+.09+i*.19-.4,PLANK[i*5%3],0,0,0,0,16);
  k.bx(W,H,D,0,H/2,z+.5+D/2,'#8cc3bd');
  for(let i=0;i<14;i++)k.bx(W+.03,.02,D+.03,0,.2+i*.215,z+.5+D/2,'#78b0aa');
  both(s=>{k.bx(.16,H,.16,s*(W/2-.02),H/2,z+.52,WHITE);k.bx(.16,H,.16,s*(W/2-.02),H/2,z+.48+D,WHITE)});
  // a tin roof with ribs, and a porch in front of the door
  const roof=(y0,z0,y1,z1,w,n)=>{const l=Math.hypot(y1-y0,z1-z0),a=-Math.atan2(y1-y0,z1-z0);k.bx(w,.06,l,0,(y0+y1)/2,(z0+z1)/2,'#d8dedc',0,0,a,0,0);for(let i=0;i<=n;i++)k.bx(.035,.1,l,-w/2+i*w/n,(y0+y1)/2+.02,(z0+z1)/2,'#c3cbc9',0,0,a)};
  roof(H-.05,z+.2,H+1.5,z+3,W+.7,18);roof(H-.05,z+5.8,H+1.5,z+3,W+.7,18);
  both(s=>{const g=new T.Shape;g.moveTo(-D/2,0);g.lineTo(D/2,0);g.lineTo(0,1.4);k.add(new T.ExtrudeGeometry(g,{depth:.1,bevelEnabled:false}),'#8cc3bd',0,k.m(s*(W/2-.05)-.05,H-.05,z+3,0,PI/2))});
  k.bx(W+.2,.1,1.7,0,2.62,z-.35,WHITE,0,0,.12);for(const x of[-4,-1.6,1.6,4])rb(k,.12,2.55,.12,.02,x,0,z-1.05,WHITE);
  // the door you came through, two windows, and flower boxes
  rb(k,1.15,2.2,.05,.02,0,0,z+.45,WHITE);rb(k,.95,2.05,.05,.02,0,.02,z+.42,'#d9603c',0,0,21);k.bx(.7,.85,.02,0,1.45,z+.4,'#cfe9ee',.12,0,0,0,21);k.sp(.035,-.38,1,z+.38,BRASS,0,1,1,1,14);
  both(s=>{
    const x=s*2.6;
    rb(k,1.7,1.25,.06,.02,x,.85,z+.45,WHITE);k.bx(1.5,1.05,.03,x,1.475,z+.42,'#2a4a57',.05,0,0,0,21);
    k.bx(.04,1.05,.04,x,1.475,z+.405,WHITE);k.bx(1.5,.04,.04,x,1.475,z+.405,WHITE);
    both(q=>rb(k,.34,1.25,.05,.02,x+q*1.04,.85,z+.45,'#d9603c'));
    rb(k,1.6,.2,.24,.02,x,.58,z+.36,WOOD,0,0,29);
    k.fine(()=>{for(let i=0;i<22;i++)k.sp(.065,x-.7+i*.067,.83+.05*S(i*2.7),z+.34+.05*C(i*3.1),i%3?'#4f8a47':['#e8637c','#f2c24e','#f5f3ec'][i%2+(i%5?0:1)],0,1,1,1,9)})
  });
  // an ice chest, two life rings and paddles for sale
  k.at(-1.55,0,z+.1,PI,()=>{rb(k,1.05,.85,.6,.04,0,0,0,WHITE,0,0,21);rb(k,1.09,.1,.64,.04,0,.85,0,'#c9d3d4',0,0,21);k.bx(.7,.26,.01,0,.5,.303,'#2f7fb0')});
  for(const[x,y]of[[1.35,1.95],[1.35,1.15]]){k.to(.25,.075,x,y,z+.42,WHITE,0,0);for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.25,.079,14,12,.55),'#d9603c',0,k.m(x,y,z+.42,0,0,i*PI/2+.5),0);}
  plantPot(k,3.95,z-.35,1.3);plantPot(k,-3.95,z-.35,1.3)
}
const post=(k,x,z,h=.75)=>{ // a thick post in the water, with a white cap and rope round it
  k.cy(.13,.15,h+1.4,x,(h-1.4)/2,z,'#6d563b',0,18);k.la([[.15,h],[.15,h+.04],[0,h+.13]],x,0,z,'#e8e2d2',0,18);
  k.to(.15,.024,x,h-.3,z,ROPE,0,PI/2);k.to(.15,.024,x,h-.35,z,ROPE,0,PI/2)
};
function rooms(k){
  const w=.19;
  for(let i=0;END+i*w<DEEP;i++)k.bx(13,.05,w-.012,-.4,-.025,END+i*w+w/2,PLANK[i*7%3],0,0,0,0,16);
  for(let i=0;DEEP+i*w<LONG-.4;i++)k.bx(HALF*2,.05,w-.012,.004*S(i*3),-.025,DEEP+i*w+w/2+.05,PLANK[(i*7+1)%3],0,0,0,0,16);
  k.bx(13,.16,.1,-.4,-.13,END-.03,WOOD,0,0,0,0,16);k.bx(13,.16,.1,-.4,-.13,DEEP+.03,WOOD,0,0,0,0,16);
  both(s=>k.bx(.1,.16,LONG-DEEP-.4,s*(HALF+.02),-.13,(DEEP+LONG)/2-.2,WOOD,0,0,0,0,16));
  for(const x of[-4,-1.5,1,3.5])post(k,x,END-.16,.55);
  for(const x of[-6.75,5.95])for(const z of[-2.5,1,4.9])post(k,x,z);
  // posts along the way, rope on the open side, and a small lamp on every other one
  const Z=[6.4,9.2,12,14.8,17.6,20.4];
  Z.forEach((z,i)=>both(s=>{post(k,s*(HALF+.12),z,.85);if(i%2==0){k.cy(.05,.05,.16,s*(HALF+.12),1.06,z,'#fff1cf',.7,16);k.cy(.075,.06,.04,s*(HALF+.12),1.16,z,DARK,0,16)}}));
  for(let i=0;i<Z.length-1;i++)k.pipe([[HALF+.12,.6,Z[i]],[HALF+.12,.42,Z[i]+.9],[HALF+.12,.42,Z[i]+1.9],[HALF+.12,.6,Z[i+1]]],.022,ROPE);
  shop(k);
  shore(k);
  // Jerry's boat on the left, tied up very neatly, and the small one on the right
  k.at(-4.05,SEA,18.6,0,()=>yacht(k));
  for(const z of[17.3,14,10.7])k.at(-1.78,-.15,z,0,()=>{k.cap(.12,.4,0,0,0,NAVY);k.st([0,.25,0],[-.25,.75,0],.012,ROPE,6)});
  k.pipe([[-HALF-.12,.55,17.6],[-1.9,.5,18],[-2.25,.62,18.4]],.022,ROPE);k.pipe([[-HALF-.12,.55,9.2],[-2,.45,9.4],[-2.5,.95,9.7]],.022,ROPE);
  k.at(2.75,SEA,17,0,()=>skiff(k));k.pipe([[HALF+.12,.55,14.8],[2.1,.05,14.5],[2.7,-.15,14.1]],.016,ROPE);
  // the gas dock. Take a left there
  k.at(8.2,0,9.5,-.25,()=>{
    for(let i=0;i<14;i++)k.bx(3,.05,.18,0,-.025,-1.25+i*.19,PLANK[i*5%3],0,0,0,0,16);
    both(s=>{for(const z of[-1.2,1.2])post(k,s*1.5,z,.4)});
    both(s=>{rb(k,.55,1.35,.42,.05,s*.5,0,0,s>0?'#c0463a':WHITE,0,0,21);rb(k,.4,.3,.02,.02,s*.5,.92,-.22,DARK);k.pipe([[s*.8,1,0],[s*1,.5,-.05],[s*.95,.25,-.1],[s*.82,.75,-.12]],.022,'#1c2225')});
    k.st([0,0,.5],[0,3.1,.5],.05,WHITE,14);rb(k,1.5,.75,.1,.05,0,2.7,.5,'#c0463a',0,0,21)
  });
  // Hank's corner: an umbrella, a chair, a barrel with his radio and his lunch, crab pots, rope and floats
  k.at(3.5,0,2.6,0,()=>{
    k.st([0,0,0],[.12,2.5,0],.028,WHITE,14);k.cy(.28,.3,.12,0,.06,0,'#8b9496',0,28);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      sheet(k,(u,v)=>{const g=a+u*PI/4,r=v*1.35;return[.12+S(g)*r,2.52-.42*v*v-.03*S(PI*u)*v,C(g)*r]},5,5,i%2?WHITE:'#d9603c',17,1);
      sheet(k,(u,v)=>{const g=a+u*PI/4,r=v*1.35;return[.12+S(g)*r,2.505-.42*v*v-.03*S(PI*u)*v,C(g)*r]},5,5,i%2?WHITE:'#d9603c',17,-1)
    }
  });
  k.at(4.2,0,2.9,-.7,()=>{ // a wooden beach chair
    for(let i=0;i<6;i++){k.bx(.09,.02,.62,-.26+i*.104,.36,.05,WHITE,0,-.1,0);k.bx(.09,.85-.05*Math.abs(i-2.5),.02,-.26+i*.104,.74,-.38,WHITE,0,-.35)}
    both(s=>{rb(k,.12,.03,.75,.02,s*.38,.58,0,WHITE);k.bx(.03,.58,.1,s*.36,.29,.3,WHITE);k.bx(.03,.55,.1,s*.33,.28,-.25,WHITE,0,-.2)})
  });
  k.at(-2.35,0,-.9,0,()=>{
    k.la([[0,0],[.25,0],[.31,.22],[.33,.42],[.31,.62],[.25,.84],[0,.84]],0,0,0,'#8a5f3a',0,28,29);
    for(const[y,r]of[[.13,.294],[.3,.325],[.55,.324],[.72,.29]])k.to(r,.014,0,y,0,'#4c5458',0,PI/2);
    k.at(-.03,.84,-.04,.3,()=>{rb(k,.3,.17,.09,.03,0,0,0,'#c0463a',0,0,21);k.cy(.055,.055,.01,-.07,.085,.047,'#e8e2d2',0,24,PI/2);k.bx(.1,.03,.006,.07,.12,.047,'#fff1cf',.4);k.st([.12,.16,-.02],[.2,.42,-.04],.004,STEEL,6)});
    k.cy(.035,.03,.09,.14,.885,.13,WHITE,0,18)
  });
  k.at(-4.6,0,-.6,.3,()=>{
    for(let j=0;j<3;j++)k.at(j>1?.42:0,j>1?0:j*.42,j>1?.75:0,j*.1,()=>{
      for(const a of[-1,1])for(const b of[-1,1])k.st([a*.38,.02,b*.28],[a*.38,.4,b*.28],.014,'#48605a',8);
      for(const h of[.02,.4])both(s=>{k.st([-.38,h,s*.28],[.38,h,s*.28],.014,'#48605a',8);k.st([s*.38,h,-.28],[s*.38,h,.28],.014,'#48605a',8)});
      k.fine(()=>{for(let i=1;i<9;i++)both(s=>{k.st([-.38+i*.0845,.02,s*.28],[-.38+i*.0845,.4,s*.28],.004,'#7f9a8c',5);k.st([-.38+i*.0845,.4,-.28],[-.38+i*.0845,.4,.28],.004,'#7f9a8c',5)});for(let i=1;i<5;i++)both(s=>k.st([-.38,.02+i*.076,s*.28],[.38,.02+i*.076,s*.28],.004,'#7f9a8c',5))})
    });
    for(let i=0;i<5;i++)k.sp(.1,.6+S(i*2)*.13,.1,-.1+C(i*2)*.15,['#e2714d','#f4f1e8','#e0b13c','#3f8f92','#e2714d'][i],0,1,1,1,18)
  });
  k.at(3.4,0,-1.2,0,()=>{for(let i=0;i<5;i++)k.to(.24-.012*i,.028,0,.03+i*.045,0,'#cdb98a',0,PI/2)});
  // fishing rods in a rack, and a cool box
  k.at(-6.2,0,2.6,PI/2,()=>{both(s=>k.st([s*.6,0,0],[s*.6,.95,0],.03,WOOD,10));k.st([-.6,.85,0],[.6,.85,0],.03,WOOD,10);for(let i=0;i<5;i++){const x=-.45+i*.22;k.st([x,.1,.12],[x+.06,2.3+.15*(i%3),-.35],.011,['#23282c','#7d2a35','#2f5a4c'][i%3],8);k.st([x,.1,.12],[x+.008,.42,.05],.02,'#c9a882',10);k.cy(.04,.04,.05,x+.03,.52,.07,STEEL,0,16,0,0,PI/2)}});
  k.at(-5.6,0,4.2,PI-.2,()=>{rb(k,.7,.36,.4,.05,0,.02,0,'#e8efec',0,0,21);rb(k,.72,.09,.42,.05,0,.38,0,'#d9603c',0,0,21)});
  // the price, on a board in front of your boat
  k.at(1.05,0,-1.6,-.18,()=>{both(s=>{k.st([s*.36,0,.12],[s*.36,1.35,-.05],.025,WOOD,10);k.st([s*.36,0,-.3],[s*.36,1.3,-.07],.02,WOOD,10)});k.bx(.9,.72,.03,0,1,-.005,DARK,0,0,-.13)});
  // a board where the wide part begins
  k.at(-2.2,0,4.7,.25,()=>{both(s=>k.st([s*.5,0,0],[s*.5,1.75,0],.035,WOOD,12));rb(k,1.24,.74,.04,.02,0,.98,0,WOOD,0,0,29)});
  // a step up onto your boat
  rb(k,.95,.2,.42,.02,ON,0,END+.3,'#b98a5a',0,0,16);rb(k,.95,.2,.24,.02,ON,.2,END+.2,'#b98a5a',0,0,16);
  k.pipe([[-4,.3,END-.16],[-4.1,.1,-3.1],[-3.9,.25,-3.6]],.02,ROPE);k.pipe([[5.9,.42,-2.6],[6,.15,-3.1],[6.1,.1,-3.6]],.02,ROPE);
  // two flagpoles
  for(const q of FLAGS)k.at(q.x,0,q.z,0,()=>{k.cy(.16,.19,.12,0,.06,0,STEEL,0,28);k.st([0,0,0],[0,POLE,0],.038,WHITE,16);k.sp(.075,0,POLE+.05,0,BRASS,0,1,1,1,18);k.pipe([[.05,POLE-.05,0],[.06,3,.01],[.05,1.1,0]],.006,'#e9e4d6');k.bx(.1,.02,.03,.05,1.1,0,STEEL)})
}

/* ---- two flags ---- both wave in the same wind. The cloth is moved, and shaded, point by point */
const POLE=6.1,NU=30,NV=12;
function usa(x,W,H){
  for(let i=0;i<13;i++){x.fillStyle=i%2?'#f7f4ed':'#b22234';x.fillRect(0,i*H/13,W,H/13+1)}
  const w=W*.4,h=H*7/13;
  x.fillStyle='#2b3569';x.fillRect(0,0,w,h);x.fillStyle='#fff';
  for(let r=0;r<9;r++)for(let c=0;c<(r%2?5:6);c++){
    const X=w*(c*2+(r%2?2:1))/12,Y=h*(r+1)/10;
    x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,q=H*(i%2?.0118:.0308);x.lineTo(X+S(a)*q,Y-C(a)*q)}x.fill()
  }
}
function florida(x,W,H){ // a red cross from corner to corner, and the seal of the state
  x.fillStyle='#f7f4ed';x.fillRect(0,0,W,H);
  x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.strokeStyle='#b8202e';x.lineWidth=H*.2;x.lineCap='square';
  x.beginPath();x.moveTo(0,0);x.lineTo(W,H);x.moveTo(W,0);x.lineTo(0,H);x.stroke();x.restore();
  x.save();x.translate(W/2,H/2);
  const R=H*.27,disc=(r,c)=>{x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()};
  disc(R,'#8a5a1c');disc(R*.975,'#f3dfa2');disc(R*.76,'#8a5a1c');
  x.fillStyle='#5a3a12';x.font=`700 ${R*.135}px Saira,Arial,sans-serif`;x.textAlign='center';
  const round=(t,mid,r,s)=>{for(let i=0;i<t.length;i++){const a=mid+s*(i-(t.length-1)/2)*.107;x.save();x.rotate(a);x.fillText(t[i],0,s>0?-r:r);x.restore()}};
  round('GREAT SEAL OF THE STATE OF FLORIDA',0,R*.82,1);round('IN GOD WE TRUST',0,R*.915,-1);
  x.beginPath();x.arc(0,0,R*.74,0,TAU);x.clip();
  sky(x,1,1,'#fbe9b5','#fbe9b5');x.fillStyle='#9ed3e6';x.fillRect(-R,-R,R*2,R*2);
  x.fillStyle='#ffd766';for(let i=0;i<18;i++){x.beginPath();x.moveTo(R*.2,-R*.05);x.arc(R*.2,-R*.05,R*1.4,PI+i*PI/18,PI+(i+.5)*PI/18);x.fill()}
  x.fillStyle='#fff3c4';x.beginPath();x.arc(R*.2,-R*.05,R*.2,PI,TAU);x.fill();
  x.fillStyle='#3f86ad';x.fillRect(-R,-R*.06,R*2,R*.4);
  // the steamboat
  x.fillStyle='#fff';x.fillRect(R*.05,-R*.1,R*.42,R*.1);x.fillRect(R*.12,-R*.18,R*.26,R*.08);x.fillStyle='#4a2f1a';x.fillRect(R*.02,0,R*.5,R*.06);x.fillStyle='#2a2320';x.fillRect(R*.2,-R*.36,R*.05,R*.2);
  // the land, the palm, and a woman of the Seminole people scattering flowers
  x.fillStyle='#6f9a4a';x.beginPath();x.ellipse(-R*.1,R*.75,R,R*.52,0,0,TAU);x.fill();
  x.strokeStyle='#7b5a34';x.lineWidth=R*.07;x.beginPath();x.moveTo(-R*.42,R*.4);x.quadraticCurveTo(-R*.4,0,-R*.34,-R*.32);x.stroke();
  x.strokeStyle='#3f7a3a';x.lineWidth=R*.05;for(let i=0;i<9;i++){const a=-PI*.95+i*PI*.95/8*1.05;x.beginPath();x.moveTo(-R*.34,-R*.32);x.quadraticCurveTo(-R*.34+C(a)*R*.2,-R*.42+S(a)*R*.16,-R*.34+C(a)*R*.3,-R*.28+S(a)*R*.16);x.stroke()}
  x.fillStyle='#c4452f';x.beginPath();x.moveTo(-R*.08,R*.12);x.lineTo(R*.1,R*.12);x.lineTo(R*.18,R*.56);x.lineTo(-R*.16,R*.56);x.fill();x.fillStyle='#e0b13c';x.fillRect(-R*.13,R*.38,R*.28,R*.045);
  x.fillStyle='#a56b45';x.beginPath();x.arc(R*.01,R*.03,R*.075,0,TAU);x.fill();x.fillStyle='#23181a';x.beginPath();x.arc(R*.005,R*.01,R*.08,PI*.85,TAU*1.02);x.fill();
  x.strokeStyle='#a56b45';x.lineWidth=R*.035;x.beginPath();x.moveTo(R*.08,R*.17);x.lineTo(R*.27,R*.25);x.stroke();
  for(let i=0;i<7;i++){x.fillStyle=['#e8637c','#f2c24e','#fff'][i%3];x.beginPath();x.arc(R*(.28+i%3*.07),R*(.33+i*.035),R*.026,0,TAU);x.fill()}
  x.restore()
}
const FLAGS=[{x:-5.7,z:-1.9,w:2.2,h:1.18,px:[1216,652],draw:usa,at:0},{x:5.45,z:-.9,w:1.78,h:1.18,px:[983,652],draw:florida,at:1.7}];
const cloths=[];
function flags(mat){
  cloths.length=0;
  for(const q of FLAGS){
    const c=document.createElement('canvas');
    [c.width,c.height]=q.px;
    q.draw(c.getContext('2d'),...q.px);
    const t=new T.CanvasTexture(c),m=mat.clone(),g=new T.PlaneGeometry(q.w,q.h,NU,NV);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=8;
    m.map=t;
    m.side=T.DoubleSide;
    m.vertexColors=true;
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array((NU+1)*(NV+1)*3),3));
    const o=new T.Mesh(g,m);
    o.frustumCulled=false;
    o.position.set(q.x+.045,POLE-.08,q.z);
    o.rotation.y=-.22;
    cloths.push({o,q})
  }
  step(0);
  return cloths.map(c=>c.o)
}
function step(t){
  for(const{o,q}of cloths){
    const p=o.geometry.attributes.position,c=o.geometry.attributes.color,gust=.8+.2*S(t*.7+q.at);
    for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){
      const u=i/NU,v=j/NV,n=j*(NU+1)+i,a=u*8.6-t*5.2+v*1.1+q.at,b=u*15-t*8.1-v*2.3+q.at*2,e=Math.pow(u,.7);
      const z=(.15*S(a)+.04*S(b))*e*gust,slope=(.15*8.6*C(a)+.04*15*C(b))*e*gust;
      p.setXYZ(n,u*q.w*(.955-.02*gust),-v*q.h-.16*u*u*(1.25-gust)-.03*S(a)*u,z);
      const l=cl(.93-.2*slope,.62,1.16);
      c.setXYZ(n,l,l,l)
    }
    p.needsUpdate=c.needsUpdate=true
  }
}

/* ---- what is written on things ---- */
const board=(x,W,H,c='#f0ead9')=>{x.fillStyle=c;x.fillRect(0,0,W,H)};
const name=(at,w,ry,a,b)=>({at,w,h:w*.3,ry,px:[800,240],draw:(x,W,H)=>{board(x,W,H,'#f5f3ec');text(x,a,W/2,H*.5,H*.42,'#22405c',700,'center',W*.92);text(x,b,W/2,H*.86,H*.22,'#6a7b86',500,'center',W*.8)}});
const price=(x,W,H)=>{
  board(x,W,H,DARK);
  text(x,'STARTER HOME',W/2,H*.2,H*.13,'#f4efe2',700,'center',W*.86);text(x,'Sea view. All sides.',W/2,H*.35,H*.09,'#bcd3cc',500,'center',W*.8);
  text(x,'ALL YOUR SAVINGS',W/2,H*.6,H*.118,'#ffd27a',700,'center',W*.86);text(x,'No mortgage. No lawn. No boss.',W/2,H*.8,H*.085,'#f4efe2',500,'center',W*.86)
};
const gas=(d,ry)=>({at:[8.2+S(-.25)*(.5+d),3.075,9.5+C(-.25)*(.5+d)],w:1.3,h:.56,ry,px:[650,280],draw:(x,W,H)=>{
  board(x,W,H,'#c0463a');
  text(x,'GAS DOCK',W/2,H*.5,H*.38,'#fff',700,'center',W*.86);
  text(x,'Take a left here',W/2,H*.82,H*.2,'#ffe3dc',500,'center',W*.8)
}});
const pictures={
  shop:{at:[0,2.98,LONG-.33],w:4.6,h:.74,ry:PI,px:[1120,180],draw:(x,W,H)=>{board(x,W,H);x.strokeStyle='#d9603c';x.lineWidth=8;x.strokeRect(10,10,W-20,H-20);text(x,'HONEST HANK\'S BOATS',W/2,H*.56,H*.43,'#8d4a38',700,'center',W*.88);text(x,'They float when they leave',W/2,H*.84,H*.2,'#4c6a72',600,'center',W*.8)}},
  deal:{at:[2.6,1.475,LONG+.38],w:1.3,h:.88,ry:PI,px:[780,528],draw:(x,W,H)=>{board(x,W,H,'#fbe3a0');text(x,'0% INTEREST',W/2,H*.32,H*.2,'#b3261e',700,'center',W*.86);text(x,'in where you',W/2,H*.56,H*.12,'#23404f',600,'center',W*.8);text(x,'used to work',W/2,H*.72,H*.12,'#23404f',600,'center',W*.8);text(x,'(ask your bank what 0% means)',W/2,H*.9,H*.062,'#6d5a2e',500,'center',W*.8)}},
  ice:{at:[-1.55,.5,LONG-.211],w:.62,h:.2,ry:PI,px:[496,160],draw:(x,W,H)=>{board(x,W,H,'#2f7fb0');text(x,'ICE & BAIT',W/2,H*.52,H*.4,'#fff',700,'center',W*.86);text(x,'Different bags. Mostly.',W/2,H*.83,H*.2,'#dff0f8',500,'center',W*.86)}},
  rule:{at:[-2.194,1.35,4.7215],w:1.12,h:.62,ry:.25,px:[896,496],draw:(x,W,H)=>{board(x,W,H);text(x,'NO MEETINGS',W/2,H*.33,H*.21,'#b3261e',700,'center',W*.86);text(x,'past this point',W/2,H*.53,H*.13,'#23404f',600,'center',W*.8);text(x,'This could have been',W/2,H*.75,H*.085,'#4c6a72',500,'center',W*.8);text(x,'a message in a bottle.',W/2,H*.86,H*.085,'#4c6a72',500,'center',W*.8)}},
  stern:name([-4.05,SEA+.93,18.612],1.9,0,'ANNUAL BONUS','Not yours'),
  bow:name([-2.0,SEA+.93,15.55],1.5,PI/2,'ANNUAL BONUS','Not yours'),
  skiff:{at:[2.6,SEA+.2,17.012],w:.62,h:.15,px:[620,150],draw:(x,W,H)=>{board(x,W,H,'#8fa9a4');text(x,'SEVERANCE',W/2,H*.72,H*.62,'#fbf5e6',700,'center',W*.9)}},
  gas:gas(-.055,PI-.25),
  gas2:gas(.055,-.25),
  bill:{at:[-2.3,.44,-.548],w:.46,h:.3,ry:.12,rx:-.02,px:[552,360],draw:(x,W,H)=>{board(x,W,H);text(x,'BILL',W/2,H*.42,H*.34,'#b3261e',700,'center',W*.8);text(x,'Head of Sales',W/2,H*.64,H*.15,'#23404f',600,'center',W*.8);text(x,'Do not haggle with Bill.',W/2,H*.86,H*.11,'#4c6a72',500,'center',W*.84)}},
  price:{at:[1.047,1.003,-1.584],w:.84,h:.66,ry:-.18,rx:-.13,px:[504,396],draw:price,sold:(p,on)=>{ // stamped, once it is yours
    const{x}=p,[W,H]=p.q.px;
    price(x,W,H);
    if(on){x.save();x.translate(W/2,H*.52);x.rotate(-.22);x.strokeStyle='#e0463a';x.lineWidth=H*.035;x.fillStyle='rgba(34,49,47,.82)';x.fillRect(-W*.36,-H*.2,W*.72,H*.4);x.strokeRect(-W*.36,-H*.2,W*.72,H*.4);text(x,'SOLD',0,H*.12,H*.34,'#e0463a',800,'center',W*.62);x.restore()}
    p.t.needsUpdate=true
  }}
};
const walls=[
  [-12,-6.5,-9,DEEP],[5.7,12,-9,DEEP],[-12,12,-9,END+.12],                       // round the wide end
  [-12,-HALF+.12,DEEP-.1,LONG-1.2],[HALF-.12,12,DEEP-.1,LONG-1.2],                 // both sides of the long part
  [-12,-4.2,LONG-1.3,30],[4.2,12,LONG-1.3,30],[-12,12,LONG+.1,30],[-2.2,-.95,LONG-.4,LONG+.4], // the porch of the shop
  [-2.75,-1.95,-1.3,-.5],[-5.1,-3.7,-1.1,.7],[.5,1.6,-2,-1.3],[3.1,3.7,-1.5,-.9],[3.2,4.7,2.3,3.5],[-6.5,-5.9,1.9,3.3],[-6,-5.2,3.9,4.5],[-2.8,-1.6,4.55,4.85]
];
return{rooms,parts:{},pictures,walls,flags,step,SEA,END,BOATAT,BOATRY,ON,START:[0,20.9],DEALER:[-.85,.9,.1],LOOK:[-4,9],
  sun:[[6,12,7],[0,0,-1.5],2.5,'#ffe9c4'],sky:['#eef5f5','#b5ab92',1.5],room:0}
})();
