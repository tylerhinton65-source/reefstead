/* ---------- Bodies: people rest ON things, keep their fins above the floor, and have room for you ----------
   One global: BODIES. (Tyler, Jan 2 2027: "They need to not go thru furniture", "when i ran into one it rendered from inside their head",
   "their fins merge into the floor", "shes sitting in the bench".)
   - sit(c,r,up,q) puts the hips so the body rests on the seat and the feet on the floor. seat(c) measures a seat once for each kind of furniture.
     up(c,p,dt) gets them off it again.
   - lie(c,q,b,dt) gets them into a bed and rise(c,dt) out of it: down on the edge, then round and back, or up the ladder of a bunk bed.
     c.laid is how far they lie, 0 to 1, and folk.js bends the body by it.
   - step(c,d,k) is how high the legs are pulled up to get over a bench, 0 to 1.
   - fins(r,c) bends the fins of somebody standing in them, and lifts whoever would stand in the floor. c.deck is that floor, when it isn't c.p.y.
   - player(p,y) keeps you out of everybody, and inside(c) is true for a head that would be around the camera: nobody is drawn then. */
const BODIES=(()=>{
const SOFT=.03;              // how far a body sinks into what it rests on
const LOW={m:.118,f:.158};   // from the middle of the hips down to what touches the seat
const PERCH2={m:.17,f:.205}; // the same on a tall stool, where the thighs slope down
const sexOf=r=>CAST.sex(r.w.id);
const a=new T.Vector3,b=new T.Vector3,ray=new T.Raycaster,DOWN=new T.Vector3(0,-1,0);

/* ---- seats ---- */
const KEEP={};
function seat(c){
  const k=c.task,q=k&&k.q;
  if(!q||!(k.n>=0)||!q.g)return null;
  const id=q.t+k.n;
  if(id in KEEP)return KEEP[id];
  const u=(ITEMS[q.t].uses||ITEMS[q.t].rest||[])[k.n];
  if(!u)return null;
  const s=Math.sin(q.r),o=Math.cos(q.r),x=q.x+u[0]*o+u[2]*s,z=q.z-u[0]*s+u[2]*o,w=q.r+u[3],H=[];
  q.g.updateMatrixWorld(true);
  // a cushion behind them or a table in front is higher up, and doesn't count
  for(const X of[-.1,0,.1])for(const Z of[-.07,0,.07]){
    ray.set(a.set(x+X*Math.cos(w)+Z*Math.sin(w),q.y+u[1]+u[5]+.07,z-X*Math.sin(w)+Z*Math.cos(w)),DOWN);
    ray.far=.3;
    const h=ray.intersectObject(q.g,true)[0];
    if(h)H.push(h.point.y-q.y-u[1])
  }
  H.sort((a,b)=>a-b);
  return KEEP[id]=H.length>3?H[H.length>>1]:null
}
function sit(c,r,up,q){
  if(!r.skin)return;
  const k=seat(c),h=c.edge||k||c.sit0||up-.04,t=r.at,n=r.w.size,x=sexOf(r),tall=clamp((h-.6)/.15,0,1);
  if(k)c.sit0=k; // somebody called away gets up from the same height
  q.up=(h-SOFT+mix(LOW[x],PERCH2[x],tall)*n)/n;
  // the shins stand straight on the floor, and the thighs go wherever that leaves the knees
  const l=-Math.acos(clamp((.05-t.hip[1]-t.ankle-q.up)/t.knee,.03,.42));
  if(tall<1){
    q.lL=mix(l-.02,q.lL,tall);
    q.lR=mix(l+.02,q.lR,tall);
    q.kL=mix(-l+.02,q.kL,tall);
    q.kR=mix(-l-.05,q.kR,tall);
    q.fL=mix(0,q.fL,tall);
    q.fR=mix(.03,q.fR,tall)
  }
  // over a bench: knees up and heels in
  const o=c.over||0;
  if(o){
    q.up+=.16*o;
    for(const e of['L','R']){q['l'+e]-=.42*o;q['k'+e]+=.75*o}
  }
}

// up from a seat towards p: to the edge of it, or over the bench, before the first step. False once they are off it
function up(c,p,dt){
  const s=c.sat;
  if(!s)return false;
  const x=p.x-c.p.x,z=p.z-c.p.z,d=Math.hypot(x,z),w=Math.hypot(p.x-s.p.x,p.z-s.p.z),gone=Math.hypot(c.p.x-s.p.x,c.p.z-s.p.z),far=Math.min(w,.44);
  c.over=s.front?0:Math.sin(Math.min(1,gone/.44)*Math.PI);
  if(gone>=far-.01||d<.02||gone>1){c.sat=null;c.over=0;return false}
  const m=Math.min(d,1.3*dt,far-gone+.005);
  c.p.x+=x/d*m;
  c.p.z+=z/d*m;
  c.pose='sit';
  c.speed=0;
  return true
}

/* ---- beds ---- */
// a bed seen along whoever lies in it: z goes to the feet
function frame(q,i){
  const d=ITEMS[q.t],[x,y,z,ry=0]=d.beds[i],c=Math.cos(ry),s=Math.sin(ry),C=Math.abs(c),S=Math.abs(s);
  return{R:q.r+ry,x:x*c-z*s,z:x*s+z*c,y,w:(d.w*C+d.d*S)/2,d:(d.w*S+d.d*C)/2}
}
const to=(q,f,v,x,y,z)=>v.set(q.x+x*Math.cos(f.R)+z*Math.sin(f.R),q.y+y,q.z-x*Math.sin(f.R)+z*Math.cos(f.R));
const from=(q,f,p)=>{const x=p.x-q.x,z=p.z-q.z,c=Math.cos(f.R),s=Math.sin(f.R);return[x*c-z*s,x*s+z*c]};
const SINK=.04;
// where to stand before getting into bed i of q: for the top bunk that is the foot of the ladder
const RUNG={x:.9,z:.66};
function side(q,i){
  const f=frame(q,i);
  if(f.y<1)return null;
  const p=to(q,f,new T.Vector3,RUNG.x,0,RUNG.z);
  return canStand(p.x,p.z,q.y)&&AFOOT.ok(p)?p:null
}
const turn=(a,b,u)=>a+angle(b-a)*u,part=(t,a,b)=>ss(0,1,clamp((t-a)/(b-a),0,1));
// where somebody is t seconds into getting into bed. s is where they stood
function way(c,q,f,s,t){
  const[X,Z]=from(q,f,s),y=f.y-SINK;
  c.speed=0;
  c.edge=0;
  c.laid=0;
  if(f.y>1){
    const up=Math.hypot(X-RUNG.x,Z-RUNG.z)<.4?1.7:0,h=.8*part(t,0,up||.01),l=part(t,up,up+1.3),x=mix(.8,f.x,l),z=mix(RUNG.z,f.z,l);
    c.laid=l;
    c.pose=l>0?'sleep':'climb';
    c.rung=h;
    if(!up){to(q,f,c.p,f.x,y,f.z);c.laid=1;c.pose='sleep';c.yaw=f.R;return 0}
    to(q,f,c.p,x,mix(h,y,l)+.22*Math.sin(l*PI),z);
    c.yaw=turn(f.R-PI/2,f.R,l);
    c.up0=.98;
    return up+1.3
  }
  // the edge they come from, or the foot of the bed
  const end=Math.abs(Z)>f.d&&Math.abs(X)<f.w+.1,g=X<0?-1:1,
    ex=end?f.x:g*(f.w-.13),ez=end?f.d-.13:clamp(Z,f.z-.25,f.z+.35),ox=end?0:g,oz=end?1:0,
    walk=Math.hypot(ex+ox*.42-X,ez+oz*.42-Z)/COLONY.TUNE.walk,A=walk+.35,B=A+.7,E=B+1.15,
    out=f.R+(end?0:g*PI/2),u=part(t,0,walk),v=part(t,A,B),l=part(t,B,E);
  c.edge=f.y-.02;
  c.up0=f.y-.02+LOW.f-SOFT;
  if(t<walk&&walk>.05){
    c.pose='walk';
    c.speed=COLONY.TUNE.walk;
    to(q,f,c.p,mix(X,ex+ox*.42,u),0,mix(Z,ez+oz*.42,u));
    c.yaw=turn(f.R+Math.atan2(ex+ox*.42-X,ez+oz*.42-Z),out,part(t,walk*.6,walk));
    return E
  }
  c.yaw=turn(out,f.R,l);
  c.laid=l;
  c.pose=l>0?'sleep':t<A?'stand':'sit';
  const w=.42*(1-v);
  to(q,f,c.p,mix(ex+ox*w,f.x,l),mix(0,y,l),mix(ez+oz*w,f.z,l));
  return E
}
function lie(c,q,i,dt){
  const f=frame(q,i),L=c.bed&&c.bed.q==q&&c.bed.i==i?c.bed:c.bed={q,i,t:c.near&&c.p.distanceTo(to(q,f,a,f.x,f.y,f.z))<2.6?0:99,s:c.back.clone()};
  L.t+=dt;
  const E=way(c,q,f,L.s,L.t);
  if(L.t>E)L.t=E
}
// in no bed and on no chair any more. Without c.laid, whoever sleeps lies flat
function free(c){
  c.bed=c.sat=c.laid=null;
  c.edge=c.over=0
}
// back the same way. False when they stand beside the bed again
function rise(c,dt){
  const L=c.bed;
  if(!L)return false;
  const ok=c.near&&base.it.includes(L.q)&&L.t>0;
  if(ok){
    L.t-=dt*1.15;
    way(c,L.q,frame(L.q,L.i),L.s,Math.max(0,L.t));
    if(L.t>0)return true
  }
  c.p.copy(L.s);
  free(c);
  c.pose='stand';
  return false
}

/* ---- fins ---- */
const TIP=.36;
function fins(r,c){
  const out=c.deck!=null,y=out?c.deck:c.p.y;
  if(!r.wet||!out&&(c.out||!['walk','stand','sit'].includes(c.pose)))return;
  let low=0;
  r.g.updateWorldMatrix(true,false);
  const J=r.j,n=r.w.size;
  for(const e of['L','R']){
    const F=J['fin'+e],A=J['foot'+e];
    F.updateWorldMatrix(true,false);
    a.setFromMatrixPosition(F.matrixWorld);
    b.set(0,-.05,-.06).applyMatrix4(A.matrixWorld);
    low=Math.max(low,y+.042-a.y,y+.012-b.y)
  }
  if(low>0){r.g.position.y+=low;r.g.updateMatrixWorld(true)}
  for(const e of['L','R']){
    const F=J['fin'+e],A=J['foot'+e];
    A.updateWorldMatrix(true,false);
    a.setFromMatrixPosition(F.matrixWorld);
    // how steeply the foot points down, and how steeply the blade may
    b.set(0,0,1).transformDirection(A.matrixWorld);
    const down=Math.asin(clamp(-b.y,-1,1)),may=Math.asin(clamp((a.y-y-.024)/(TIP*n),0,1));
    F.rotation.x=Math.max(-1.3,Math.min(F.rotation.x,may-down));
    F.updateMatrixWorld(true)
  }
}

/* ---- you ---- */
const ROOM=.44;
// you never walk into anybody. Whoever only stands about steps aside, and if neither of you has room you get through after a moment
function player(p,y,dt){
  for(const c of COLONY.L){
    if(!c.p||c.out||c.hide||c.ride&&c.ride.in||c.task&&c.task.q||c.spot&&c.spot.q||Math.abs(c.p.y-y)>1)continue;
    let x=p.x-c.p.x,z=p.z-c.p.z,d=Math.hypot(x,z);
    if(d>ROOM+.1){c.jam=c.give=0;continue}
    if(d>=ROOM||c.jam>.9)continue;
    if(d<.02){x=Math.sin(D.yaw);z=Math.cos(D.yaw);d=1}
    x/=d;
    z/=d;
    const X=c.p.x+x*ROOM,Z=c.p.z+z*ROOM,s=dt*.9;
    let free=false;
    if(canStand(X,Z,y)&&!railing(p.x,p.z,X,Z,y)){p.x=X;p.z=Z;free=true}
    // to the side you leave more room on, or else back
    const g=c.give=c.give||(Math.cos(D.yaw)*x-Math.sin(D.yaw)*z>0?1:-1),side=[1.25*g,-1.25*g,0];
    if(c.pose!='walk')for(const t of side){
      const k=Math.cos(t),l=Math.sin(t),u=-(x*k-z*l),v=-(x*l+z*k);
      if(!canStand(c.p.x+u*.12,c.p.z+v*.12,c.p.y)||!MANNERS.free(c,c.p.x+u*.3,c.p.z+v*.3,c.p.y,.45))continue;
      c.p.x+=u*s;
      c.p.z+=v*s;
      break
    }
    c.jam=free&&D.v.length()<1.2?0:(c.jam||0)+dt*(free?.45:1)
  }
}
function inside(c){
  if(!c.p||!D.on||c.out)return false;
  const q=cam.position,h=c.pose=='sleep'?.15:c.pose=='sit'?1.2:c.pose=='floor'?.75:1.6*(c.w.size||1);
  return Math.abs(q.y-c.p.y-h)<.42&&Math.hypot(q.x-c.p.x,q.z-c.p.z)<.27
}
return{seat,sit,up,side,lie,rise,free,fins,player,inside,KEEP}
})();
