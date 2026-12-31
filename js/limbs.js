/* Your own arms and leg in the opening at the office: bare hands, a rolled shirt sleeve, slacks and a shoe.
   js/arms.js has the diver's gloves; these are for dry land. Load after models.js, places.js and office.js. One global: LIMBS.
   Each limb is three stiff pieces that a shoulder (or hip) and a hand (or foot) pull into place: pose(root, end, bend).
   The hand is made to hold something flat: thumb on top, fingers underneath. In its own space it points to +z, the thumb is on +y,
   and what it holds lies at y = 0 from z = HOLD on. Turned over, it leans on a table edge. */
const LIMBS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const SKIN='#cf9673',SHIRT='#b9cde0',SLACKS='#3a4352',SHOE='#4a2f20',HOLD=.082;
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cap=(p,a,b,r0,r1)=>{
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];
  const t=cl((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz),0,1);
  return Math.hypot(x-bx*t,y-by*t,z-bz*t)-mix(r0,r1,t)
};
// four fingers: knuckle, two joints and the tip. The first one is on the thumb's side
const F=[.031,.0105,-.0105,-.03].map((x,i)=>{
  const l=[.93,1.04,1,.82][i],r=[.0098,.0101,.0097,.0087][i];
  return{x,r,k:[x,-.0225,.086-.004*Math.abs(i-1)],p:[x*.96,-.027,.086+.042*l],d:[x*.92,-.0245,.086+.066*l],t:[x*.9,-.0205,.086+.084*l]}
});
const TH=[[.021,-.02,.02],[.041,.004,.052],[.034,.0205,.082],[.026,.0205,.108]];
function hand(p,F,TH){
  let d=1;
  for(const q of F){
    let e=smin(cap(p,q.k,q.p,q.r*1.12,q.r),cap(p,q.p,q.d,q.r,q.r*.95),.004);
    e=smin(e,cap(p,q.d,q.t,q.r*.95,q.r*.8),.004);
    d=Math.min(d,e)
  }
  // the palm, the ball of the thumb, and the wrist
  let m=1;
  for(const q of F)m=smin(m,cap(p,[q.x*.62,-.021,.012],q.k,.0165,.0125),.014);
  d=smin(d,m,.009);
  d=smin(d,cap(p,TH[0],TH[1],.018,.0128),.02);
  d=smin(d,Math.min(cap(p,TH[1],TH[2],.0124,.0108),cap(p,TH[2],TH[3],.0108,.0088)),.006);
  d=smin(d,cap(p,[.008,-.019,.01],[.006,-.003,-.06],.0205,.0225),.02);
  d=smin(d,cap(p,[-.009,-.019,.01],[-.006,-.003,-.06],.0195,.0215),.02);
  // creases over the finger joints
  for(const q of F)d+=.0007*Math.exp(-((p[2]-q.p[2])**2+(p[1]-q.p[1]+q.r)**2)*16000)*S(p[2]*1500);
  return d
}
const G={};
const tint=new T.Color,red=new T.Color('#c4694f'),pale=new T.Color('#e8bda0');
function mkHand(k,s){
  G[0]=G[0]||PLACES.carve((x,y,z)=>hand([x,y,z],F,TH)*12,[-.06,-.064,-.1],[.066,.04,.185],.0031)[0];
  const g=G[0].clone(),P=g.attributes.position,N=g.attributes.normal;
  if(s<0){
    for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i))}
    // mirrored, so every triangle has to turn round again
    if(g.index){const q=g.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}}
    else for(let i=0;i<P.count;i+=3)for(const a of[P,N])for(const f of['X','Y','Z']){const t=a['get'+f](i);a['set'+f](i,a['get'+f](i+1));a['set'+f](i+1,t)}
  }
  const col=(x,y,z)=>{
    x*=s;
    tint.set(SKIN).multiplyScalar(.96+.06*S(x*300)*S(z*260));
    let j=0;
    for(const q of F)j=Math.max(j,Math.exp(-((z-q.p[2])**2+(x-q.p[0])**2)*9000),Math.exp(-((z-q.t[2])**2+(x-q.t[0])**2)*9000),.8*Math.exp(-((z-q.k[2])**2+(x-q.k[0])**2)*7000));
    for(const q of TH.slice(1))j=Math.max(j,.8*Math.exp(-((z-q[2])**2+(x-q[0])**2+(y-q[1])**2)*8000));
    tint.lerp(red,.24*j);
    if(y>-.02&&z>.0&&z<.08)tint.lerp(pale,.25*ss(-.02,-.008,y));
    return tint
  };
  k.add(g,col,0,null,0);
  // nails
  const nail=(a,b,r,up)=>{
    const v=new T.Vector3((b[0]-a[0])*s,b[1]-a[1],b[2]-a[2]).normalize(),z=new T.Vector3(0,up,0).addScaledVector(v,-v.y*up).normalize(),x=new T.Vector3().crossVectors(z,v);
    const M=new T.Matrix4().makeBasis(x,z,v).setPosition(b[0]*s+z.x*r*.62-v.x*.002,b[1]+z.y*r*.62-v.y*.002,b[2]+z.z*r*.62-v.z*.002);
    k.add(new T.SphereGeometry(1,16,10).scale(r*.74,r*.42,r*1.02),'#efc6b1',0,M,21)
  };
  nail(TH[2],TH[3],.0092,1);
  for(const q of F)nail(q.d,q.t,q.r*.84,-1)
}
// cloth or skin around the z axis, from [z, half width, half height] on, with folds
function tube(k,rings,c,kd,fold=0,seed=0){
  const m=28,n=(rings.length-1)*6,p=[],id=[];
  for(let i=0;i<=n;i++){
    const u=i/6,a=Math.min(rings.length-2,Math.floor(u)),t=ss(0,1,u-a),[z0,x0,y0]=rings[a],[z1,x1,y1]=rings[a+1],z=mix(z0,z1,u-a);
    for(let j=0;j<m;j++){
      const g=j/m*TAU,f=1+fold*(S(z*150+C(g+seed)*2.2+seed)*.6+S(z*83+S(g*2+seed)*1.7)*.5+.4*S(g*3+z*40));
      p.push(C(g)*mix(x0,x1,t)*f,S(g)*mix(y0,y1,t)*f,z)
    }
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;id.push(a,b,a+m,b,b+m,a+m)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(id);
  g.computeVertexNormals();
  k.add(g,c,0,null,kd)
}
// every piece starts at its own joint and points to +z
const ARM=[.29,.265],LEG=[.45,.43]; // upper and lower
const PIECES={
  hand:s=>k=>mkHand(k,s),
  // the wrist and the bare end of the forearm, then the sleeve, rolled up twice
  fore:s=>k=>{
    tube(k,[[-.01,.043,.041],[.07,.043,.039],[.14,.038,.033],[.2,.031,.026],[.235,.0285,.024],[.262,.0215,.0185],[.29,.012,.01],[.292,.003,.003]],SKIN,0);
    tube(k,[[-.045,.05,.05],[.0,.056,.054],[.06,.053,.05],[.1,.05,.046]],SHIRT,17,.02,s);
    tube(k,[[.082,.047,.043],[.086,.055,.051],[.112,.054,.049],[.142,.0515,.0465],[.146,.044,.04]],'#c6d7e7',17,.008,s+2);
    if(s<0){ // a watch, to see how long until lunch
      tube(k,[[.218,.029,.024],[.221,.033,.028],[.239,.0325,.0275],[.242,.029,.024]],'#2a2320',17);
      k.cy(.0185,.0195,.008,0,.031,.23,'#c9ced1',0,28,0,0,0);
      k.cy(.0155,.0155,.002,0,.0355,.23,'#f4f1e6',.1,28);
      k.bx(.0016,.001,.011,0,.037,.2255,'#23282c');k.bx(.008,.001,.0016,.0035,.037,.23,'#23282c')
    }
  },
  upper:s=>k=>tube(k,[[-.06,.02,.02],[-.05,.062,.066],[.02,.071,.074],[.12,.063,.064],[.22,.057,.056],[.29,.056,.055],[.33,.045,.045],[.335,.01,.01]],SHIRT,17,.022,s+4),
  thigh:()=>k=>tube(k,[[-.12,.03,.03],[-.1,.095,.1],[.05,.098,.103],[.2,.086,.09],[.38,.073,.076],[.45,.07,.073],[.5,.055,.058],[.51,.01,.01]],SLACKS,17,.012,1),
  shin:()=>k=>{
    tube(k,[[-.05,.05,.05],[-.02,.069,.071],[.1,.068,.071],[.25,.062,.065],[.38,.061,.066],[.41,.063,.068]],SLACKS,17,.014,3);
    tube(k,[[.38,.036,.04],[.45,.036,.042]],'#b8492f',17) // red socks: the only rule you ever broke
  },
  // ankle at the start, sole towards +z, toes to +y
  shoe:()=>k=>{
    const L=[[-.075,.026,.05],[-.06,.036,.066],[-.01,.0385,.075],[.05,.041,.06],[.11,.0485,.046],[.16,.046,.036],[.19,.034,.028],[.205,.012,.018]];
    const p=[],id=[],m=20,n=(L.length-1)*5;
    for(let i=0;i<=n;i++){
      const u=i/5,a=Math.min(L.length-2,Math.floor(u)),t=u-a,e=ss(0,1,t),y=mix(L[a][0],L[a+1][0],t),w=mix(L[a][1],L[a+1][1],e),h=mix(L[a][2],L[a+1][2],e);
      for(let j=0;j<m;j++){const g=j/m*TAU,c=C(g),s=S(g);p.push(Math.sign(c)*Math.pow(Math.abs(c),.8)*w,y,.075-h*.5+s*h*.5)}
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;id.push(a,a+m,b,b,a+m,b+m)}
    for(const[i,f]of[[0,1],[n,0]])for(let j=1;j<m-1;j++)id.push(i*m,i*m+(f?j:j+1),i*m+(f?j+1:j));
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(id);
    g.computeVertexNormals();
    k.add(g,SHOE,0,null,21);
    const sole=new T.Shape;
    sole.absellipse(0,.118,.053,.092,0,PI);sole.lineTo(-.036,.03);sole.absellipse(0,-.04,.04,.04,PI,TAU);sole.closePath();
    k.add(new T.ExtrudeGeometry(sole,{depth:.018,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:16}),'#1d1613',0,k.m(0,0,.072),18);
    k.bx(.07,.055,.016,0,-.045,.094,'#1d1613',0,0,0,0,18);
    for(let i=0;i<4;i++)k.st([-.017,.03+i*.017,.013+i*.0062],[.017,.036+i*.017,.013+i*.0062],.0028,'#20150e',6)
  }
};
const X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3,E=new T.Vector3,D=new T.Vector3,Q=new T.Matrix4;
// a piece from a to b, its +y towards `up`
function lay(o,a,b,up){
  Z.subVectors(b,a).normalize();
  X.crossVectors(up,Z).normalize();
  Y.crossVectors(Z,X);
  o.position.copy(a);
  o.quaternion.setFromRotationMatrix(Q.makeBasis(X,Y,Z))
}
function limb(mesh,names,s,len){
  const g=new T.Group,[a,b,c]=names.map(n=>{const k=new MODELS.Kit;k.indoor=true;PIECES[n](s)(k);const o=mesh(k);o.frustumCulled=false;g.add(o);return o});
  const to=new T.Vector3,W=new T.Vector3;
  g.visible=false;
  g.tip=c;
  // root: shoulder or hip. end: wrist or ankle, with the turn of the hand in q. bend: which way the elbow or knee points
  g.pose=(root,end,q,bend,up)=>{
    to.subVectors(end,root);
    const d=Math.min(to.length(),len[0]+len[1]-.004),x=(d*d+len[0]*len[0]-len[1]*len[1])/(2*d),h=Math.sqrt(Math.max(0,len[0]*len[0]-x*x));
    to.normalize();
    D.copy(bend).addScaledVector(to,-bend.dot(to)).normalize();
    E.copy(root).addScaledVector(to,x).addScaledVector(D,h);
    W.copy(root).addScaledVector(to,d);
    lay(a,root,E,up);
    lay(b,E,W,up);
    g.tip.position.copy(W);
    g.tip.quaternion.copy(q)
  };
  return g
}
// side: 1 is your left, seen from inside your own head, -1 the right
const arm=(mesh,side)=>limb(mesh,['upper','fore','hand'],side,ARM);
const leg=mesh=>limb(mesh,['thigh','shin','shoe'],1,LEG);

/* ---- all of you, below the neck ---- body(mesh) keeps two arms and a leg out of sight until there is something to do.
   Everything is in the room's own space. step(dt,me) wants where your eyes are and where they look: me.x y z yaw pit.
   grab(L,R,rest,hit): both hands take the keyboard by its right end, swing it up like a bat and bring it down. hit() is the moment it lands
   kick(point,hit): your foot goes there. throws(): your right hand follows through
   hold: something your right hand carries. edge: the edge of the desk you hold on to, or null */
const body=mesh=>{
  const g=new T.Group,A={1:arm(mesh,1),[-1]:arm(mesh,-1)};
  let lg=leg(mesh);
  g.add(A[1],A[-1],lg);
  // your real arms (js/sleeves.js), as soon as the person they come from is there
  let real=false;
  const LOW=.021; // how far the middle of a real wrist lies under what the hand holds
  const f=new T.Vector3,look=new T.Vector3,r=new T.Vector3,over=new T.Vector3,root=new T.Vector3,end=new T.Vector3,off=new T.Vector3,bend=new T.Vector3,dir=new T.Vector3,up=new T.Vector3,v=new T.Vector3,UPW=new T.Vector3(0,1,0);
  const q=new T.Quaternion,kq=new T.Quaternion,grip=new T.Vector3,kp=new T.Vector3,tq=new T.Quaternion,hq=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),out={1:0,[-1]:0};
  const b={g,wear:(l,r,foot)=>{
    g.remove(A[1],A[-1],lg);
    A[1]=l;
    A[-1]=r;
    lg=foot;
    g.add(l,r,foot);
    real=true
  },get real(){return real},hold:null,edge:null,nod:0,kb:null,kicking:null,far:null};
  b.reset=()=>{if(b.lean)b.lean.set(0,0,0);b.hold=b.edge=b.kb=b.kicking=b.far=null;b.nod=0;out[1]=out[-1]=0;for(const o of[A[1],A[-1],lg])o.visible=false};
  // one hand at a point, fingers along dir, thumb towards up. k: 0 hanging down out of sight, 1 there
  // how: which way the real fingers lie (HOLDS in js/sleeves.js)
  let tick=0;
  function put(s,me,p,k,how='mug'){
    const o=A[s],was=o.visible;
    o.visible=k>.02;
    if(!o.visible)return;
    if(real){o.hold(how);o.squeeze(was?1-Math.exp(-tick*16):1)}
    k=ss(0,1,k);
    root.set(me.x,me.y-.25,me.z).addScaledVector(r,-s*.19).addScaledVector(f,real?-.17:.02);
    if(real)root.y+=.05;
    dir.normalize();
    X.crossVectors(up,dir).normalize();
    Y.crossVectors(dir,X);
    q.setFromRotationMatrix(Q.makeBasis(X,Y,dir));
    end.copy(p).addScaledVector(dir,-HOLD);
    if(real)end.addScaledVector(Y,how=='bat'?-.032:-LOW);
    off.copy(root).addScaledVector(f,.24).addScaledVector(r,-s*.06);
    off.y-=.42;
    if(how=='bat'){off.addScaledVector(r,-s*.2);off.y-=.22} // out to the sides and down, not through the keys
    if(real&&how!='grip'){ // up first and then ahead, over the edge of the desk and not through it (Tyler, Dec 31 2026)
      const y=end.y;
      end.lerpVectors(off,end,ss(.35,1,k));
      end.y=mix(off.y,y+.05*S(PI*k),ss(0,.6,k))
    }else end.lerpVectors(off,end,k);
    if(how=='bat'){const w=Math.min(1,(1-k)*5);end.addScaledVector(r,-s*.1*w);end.y-=.035*w}
    if(real){ // too far for an arm: you lean over, shoulders first
      const d=v.subVectors(end,root).length(),far=d-o.reach*.96;
      if(far>0)root.addScaledVector(v,Math.min(far,.12)/d)
    }
    bend.copy(r).multiplyScalar(-s*.75);
    bend.y-=1;
    // the elbow goes where the hand points back to, so the wrist stays nearly straight
    if(real)bend.multiplyScalar(.12).add(end).addScaledVector(dir,-.27).sub(root);
    v.copy(UPW).addScaledVector(r,s*.4);
    o.pose(root,end,q,bend,v)
  }
  b.busy=()=>!!b.kb&&b.kb.t<b.kb.hit+.16;
  // between two blows it stays in your hands, half raised (Tyler). drop() lays it down
  b.holding=()=>!!b.kb&&!b.kb.free&&!b.kb.drop;
  b.drop=()=>{if(b.kb)b.kb.drop=1};
  b.grab=(L,R,rest,hit)=>{
    if(b.busy())return false;
    const k=b.kb,again=k&&out[1]>.8;
    b.kb={L,R,rest,hit:.62,on:hit,t:again?.14:0,up:again?k.up:0,near:again?1:0,n:(k?k.n:0)+1};
    return true
  };
  b.kick=(p,hit)=>{if(b.kicking)return false;b.kicking={p:new T.Vector3(...p),t:0,on:hit};return true};
  b.throws=go=>{if(!b.far)b.far={t:0,len:.54,on:go}};
  b.lean=new T.Vector3; // how far you bend over what you are doing, for the camera
  let low=0;
  const self={};
  b.step=(dt,me)=>{
    tick=dt;
    const lk=b.kb,bow=!real||!lk||lk.t>lk.hit+.62?0:lk.t<.34?1:mix(.3,1,1-ss(.2,.42,lk.t)*(1-ss(lk.hit-.13,lk.hit,lk.t)));
    low+=(bow-low)*(1-Math.exp(-dt*(lk&&lk.t>.4&&bow?26:9)));
    b.lean.set(-S(me.yaw)*.15*low,-.25*low,-C(me.yaw)*.15*low);
    me=Object.assign(self,me,{x:me.x+b.lean.x,y:me.y+b.lean.y,z:me.z+b.lean.z});
    e.set(me.pit,me.yaw,0);
    look.set(0,0,-1).applyEuler(e);
    over.set(0,1,0).applyEuler(e);
    f.set(-S(me.yaw),0,-C(me.yaw));
    r.set(C(me.yaw),0,-S(me.yaw));
    const want={1:0,[-1]:0},ease=(s,to,by=7)=>out[s]=to>out[s]?Math.min(to,out[s]+dt*by):Math.max(to,out[s]-dt*by*.6);
    let nod=0;
    // the keyboard: up in front of your face, then down with everything you have
    const k=b.kb;
    if(k){
      const t0=k.t;
      k.t+=dt;
      const hits=k.t<k.hit+.1;
      // up all the way for the blow, half up while you wait for the next one
      if(hits)k.low=mix(k.up,1,ss(.14,.44,k.t))*(1-ss(k.hit-.11,k.hit,k.t)**2);
      else{k.low=k.wait=(k.wait||0)+((k.drop?0:.5)-(k.wait||0))*(1-Math.exp(-dt*(k.drop?14:8)));k.up=k.low}
      const lift=k.low,holds=!k.free;
      // pose: held by its right end, pointing away from you. a: how far up it points
      const turn=Math.max(-.5,Math.min(.5,me.yaw)),a=1.5*lift;
      if(holds){
        const near=k.near?1:ss(.1,.34,k.t); // the first time it still lies across the desk
        tq.setFromEuler(e.set(a,turn+(me.yaw-turn)*lift,.05*S(k.n*2.3)*lift)).multiply(kq.setFromAxisAngle(UPW,-PI/2*near));
        // hands reach straight ahead the whole time, also while it still lies across the desk
        hq.copy(tq).multiply(kq.setFromAxisAngle(UPW,-PI/2*(1-near)));
        v.set(.19,0,0).applyQuaternion(tq);
        grip.copy(v).add(off.set(...k.rest));
        kp.set(me.x,me.y,me.z).addScaledVector(look,.52).addScaledVector(over,-.2);
        grip.lerp(kp,lift);
        grip.y+=.05*S(PI*lift);
        kp.copy(grip).sub(v);
        for(const[o,s]of[[k.L,-1],[k.R,1]]){
          const w=k.n-1;
          o.position.copy(kp);
          o.position.y+=.012*w*(1-lift);
          o.quaternion.copy(tq).multiply(kq.setFromAxisAngle(Z.set(0,0,1),s*.05*w))
        }
      }
      nod=.2*lift-.07*ss(k.hit-.05,k.hit,k.t)*(1-ss(k.hit,k.hit+.3,k.t));
      if(t0<k.hit&&k.t>=k.hit)k.free=k.on();
      if(k.free?k.t<k.hit+.1:!k.drop||k.low>.03)want[1]=want[-1]=1;
      for(const s of[1,-1]){
        ease(s,want[s]);
        if(k.free&&!k.last)k.last=1;
        // where the hands sit on it: next to each other at the one end, thumbs on top
        // real hands take it by its two sides, fingers round the back
        if(real)v.set(.15,.012,s*.036).applyQuaternion(tq);else v.set(.135,.014,s*.068).applyQuaternion(tq);
        const p=k.free?off.set(...k.rest).addScaledVector(r,-s*.09).addScaledVector(f,-.12).setY(k.rest[1]+.03).clone():v.add(kp).clone();
        dir.set(-1,0,-s*(real?.8:.42)).applyQuaternion(real?hq:tq);
        up.set(0,1,0).applyQuaternion(real?hq:tq);
        put(s,me,p,out[s],k.free?'flat':'bat')
      }
      if(k.t>k.hit+.4&&!out[1]&&(k.free||k.drop))b.kb=null
    }else if(b.edge){
      // holding on to the desk, knuckles white
      for(const s of[1,-1]){
        ease(s,1,3);
        const p=new T.Vector3(b.edge[0]-s*.36,b.edge[1]+(real?.024:-.018),b.edge[2]);
        p.x+=(Math.random()-.5)*.005*b.edge[3];
        dir.set(s*.18,real?-.1:0,-1);
        up.set(0,-1,0);
        put(s,me,p,out[s],'desk')
      }
    }else{
      put(1,me,end.copy(root),ease(1,0));
      const a=b.far;
      let to=b.hold||a?1:0;
      if(a){a.t+=dt;if(a.t>a.len){b.far=null;to=b.hold?1:0}}
      ease(-1,to,6);
      const p=kp.set(me.x,me.y,me.z);
      dir.copy(look).addScaledVector(r,-.55).addScaledVector(over,.25);
      up.copy(over).addScaledVector(r,-.35).addScaledVector(look,-.3);
      const eye=(x,y,z)=>p.addScaledVector(r,x).addScaledVector(over,y).addScaledVector(look,z);
      if(a){
        // back past your ear, forward, and down out of the picture. The hand keeps the way it held on, so it never flips over
        const w=ss(0,.15,a.t),x=ss(.14,.25,a.t),y=ss(.27,.5,a.t);
        eye(mix(.17,.23,w)-.1*x,mix(-.19,-.05,w)-.06*x-.5*y,mix(.42,.3,w)+.24*x);
        dir.copy(look).addScaledVector(over,mix(.3,1.1,w)-1.35*x).addScaledVector(r,-.3);
        up.copy(r).negate().addScaledVector(over,-.12);
        if(a.on&&a.t>=.2){a.on();a.on=null}
      }else if(b.hold&&real){ // round it from the right, thumb on top: a palm held up looked upside down
        eye(.17,-.19,.42);
        dir.copy(look).addScaledVector(over,.3).addScaledVector(r,-.3);
        up.copy(r).negate().addScaledVector(over,-.12)
      }else eye(.15,-.17,.45);
      put(-1,me,p,out[-1],a&&!a.on?'mug':real?'grip':'mug');
      if(b.hold){
        const h=b.hold;
        // it lies across the fingers, under the thumb
        X.crossVectors(up,dir).normalize();
        Y.crossVectors(dir,X).normalize();
        h.position.copy(p).addScaledVector(dir,real?.036:.035).addScaledVector(Y,real?.006:h.low||0);
        h.position.lerp(v.copy(h.position).addScaledVector(UPW,-.4),1-ss(0,1,out[-1]));
        // real hands: its back towards you, under your thumb, and the fingers round the far side
        const away=dir.clone().negate();
        h.quaternion.setFromRotationMatrix(real?Q.makeBasis(Y,away,X.clone().negate()):Q.makeBasis(away,Y,X.clone().negate()));
        if(h.lie&&!real)h.quaternion.multiply(h.lie)
      }
    }
    // the kick: knee up, out, and back
    const c=b.kicking;
    lg.visible=!!c;
    if(c){
      const t0=c.t;
      c.t+=dt;
      dir.copy(c.p).sub(v.set(me.x,c.p.y,me.z));
      const d=dir.length();
      dir.normalize();
      root.set(me.x,me.y-.7,me.z).addScaledVector(r,.1);
      const low=v.set(me.x,.12,me.z).addScaledVector(r,.12).addScaledVector(f,.05).clone(),up1=root.clone().addScaledVector(dir,.36).setY(Math.min(c.p.y+.05,me.y-.78)),at=new T.Vector3(c.p.x,c.p.y,c.p.z).addScaledVector(dir,-.09).addScaledVector(r,.04);
      const x=ss(0,.17,c.t),y=ss(.17,.28,c.t),z=ss(.38,.66,c.t);
      end.lerpVectors(low,up1,x).lerp(at,y*(1-z)).lerp(low,z);
      dir.y=mix(-.75,.12,y*(1-z));
      dir.normalize();
      X.crossVectors(UPW,dir).normalize();
      Y.crossVectors(dir,X);
      q.setFromRotationMatrix(Q.makeBasis(X,Y,dir));
      bend.copy(UPW).addScaledVector(f,.35);
      lg.pose(root,end,q,bend,bend);
      nod-=.04*y*(1-z);
      if(d>.86&&c.t<.27&&b.lunge)b.lunge(dir.x*(d-.84)*dt/.2,dir.z*(d-.84)*dt/.2);
      if(t0<.27&&c.t>=.27)c.on();
      if(c.t>.66){b.kicking=null;lg.visible=false}
    }
    b.nod+=(nod-b.nod)*Math.min(1,dt*22)
  };
  b.show=(on=true)=>{for(const o of[A[1],A[-1],lg])o.visible=on}; // to prepare it before it is needed
  return b
};
return{arm,leg,body,HOLD}
})();
