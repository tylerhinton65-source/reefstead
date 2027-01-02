/* ---------- Furniture that follows a curved wall ----------
   One global: CURVES. The pieces themselves are in js/curved.js. While you hold one, aim() looks for the wall next to it, turns the piece into
   the version for that wall, and puts its back flat against it. Next to another curved piece it slides along until the two touch.
   - A dome or a round tower: the version with the same curve. Towers of another shape (long, twisting, spire, apartments): the closest one.
   - A straight wall: the flat version, so the same piece also works in a square room.
   - In the middle of a room, or once you turn it with R: it stands as you like, sofas nicely curved.
   Only what is in your hand changes. Nothing that already stands somewhere is touched. */
const CURVES=(()=>{
const{WALLS}=CURVEKIT,H=Math.PI/2,NEAR=.75,TOUCH=.4;
const is=t=>!!ITEMS[t]?.bend;
const type=(q,v)=>ITEMS[q.id+v]?q.id+v:q.id;
// the version whose curve is closest to a wall this far from its middle
function best(r){
  let b='F',d=1/r; // how wrong a straight back is. It used to be 1/40, so the medium dome got straight kitchens that ran into each other
  for(const v in WALLS)if(WALLS[v]){
    const e=Math.abs(1/WALLS[v]-1/r);
    if(e<d){d=e;b=v}
  }
  return b
}
// how far the backs stand from the middle of a round room: in a dome close to the wall, in a tower behind the line of light at the glass
const back=m=>SKYP(m.t).R-(ROUND.soft(m)?.24:.4);
const round=m=>!!SKYP(m.t)&&!SKYP(m.t).rad&&!SKYP(m.t).a;
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// the other curved pieces in this room, not the one you are moving
const others=(m,b)=>base.it.filter(o=>o!=b.from&&is(o.t)&&Math.abs(o.y-m.y0-m.l*LV)<.5&&cellAt(o.x,o.y+.3,o.z)?.m==m);
// slides along the wall until it touches a neighbor. L: the neighbors as [where, how long], s: where it is now
function slide(s,w,L,step){
  let to=Math.round(s/step)*step,d=TOUCH;
  for(const[u,l]of L)for(const e of[-1,1]){
    const v=u+e*(l+w)/2,f=Math.abs(v-s);
    if(f<d){d=f;to=v}
  }
  return to
}
function circle(b,m,q,x,z){
  const[X,Z]=SKY.mid(m),B=back(m),r=Math.hypot(x-X,z-Z);
  if(r<B-q.D/2-NEAR)return null;
  const a=Math.atan2(x-X,z-Z),
    L=others(m,b).filter(o=>Math.abs(Math.hypot(o.x-X,o.z-Z)-(B-ITEMS[o.t].bend.D/2))<.12).map(o=>[turn(Math.atan2(o.x-X,o.z-Z)-a)*B,ITEMS[o.t].bend.W]),
    // even steps of 2.5 degrees round the room
    grid=Math.round(a*72/Math.PI)*Math.PI/72,s=slide(0,q.W,L,1e-3),n=Math.abs(s)<2e-3&&!L.some(l=>Math.abs(Math.abs(l[0])-(l[1]+q.W)/2)<2e-3)?grid:a+s/B,o=B-q.D/2;
  return{t:type(q,best(B)),x:X+Math.sin(n)*o,z:Z+Math.cos(n)*o,a:n+Math.PI}
}
const stands=(m,t,x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return ITEMS[t].pts.every(([u,v])=>SKY.holds(m,x+u*c+v*s,z-u*s+v*c))};
// goes on where a neighbor ends, along the neighbor's own curve, if that is close to where it would stand
function beside(b,m,q,x,z){
  let to=null,d=TOUCH;
  for(const o of others(m,b)){
    const{R,D,W,v}=ITEMS[o.t].bend,c=Math.cos(o.r),s=Math.sin(o.r);
    for(const e of[-1,1]){
      const l=e*(W+q.W)/2,f=R?l/R:0,r=R-q.D/2,
        [u,w]=R?[r*Math.sin(f),R-D/2-r*Math.cos(f)]:[l,(q.D-D)/2],
        n={t:type(q,v),x:o.x+u*c+w*s,z:o.z-u*s+w*c,a:o.r-f},g=Math.hypot(n.x-x,n.z-z);
      if(g>=d)continue;
      // a hand's width further into the room if the wall turns in sooner than the neighbor does
      for(let i=0;i<8;i++){
        if(stands(m,n.t,n.x,n.z,n.a)){d=g;to=n;break}
        n.x+=Math.sin(n.a)*.03;
        n.z+=Math.cos(n.a)*.03
      }
    }
  }
  return to
}
/* towers of another shape. Walk along the outline, look how it bends here, and stand as close to the glass as the floor allows */
function shape(b,m,q,x,z){
  const[X,Z]=SKY.mid(m),a=Math.atan2(x-X,z-Z);
  const edge=a=>{
    let lo=0,hi=20;
    for(let i=0;i<22;i++){
      const r=(lo+hi)/2;
      SKY.gap(m,X+Math.sin(a)*r,Z+Math.cos(a)*r)<-.4?lo=r:hi=r
    }
    return[X+Math.sin(a)*lo,Z+Math.cos(a)*lo]
  };
  const P=edge(a);
  if(Math.hypot(x-X,z-Z)<Math.hypot(P[0]-X,P[1]-Z)-q.D/2-NEAR)return null;
  const h=Math.max(q.W,2.6)/2/Math.hypot(P[0]-X,P[1]-Z),A=edge(a-h),C=edge(a+h),
    w=Math.hypot(C[0]-A[0],C[1]-A[1])||1,nx=-(C[1]-A[1])/w,nz=(C[0]-A[0])/w, // along the wall, turned by a quarter: into or out of the room
    f=nx*(X-P[0])+nz*(Z-P[1])>0?1:-1,sag=((A[0]+C[0])/2-P[0])*nx*f+((A[1]+C[1])/2-P[1])*nz*f,
    t=type(q,sag<.01?'F':best(w*w/8/sag+sag/2)),yaw=Math.atan2(nx*f,nz*f),c=Math.cos(yaw),s=Math.sin(yaw);
  for(let d=q.D/2;d<q.D/2+1.2;d+=.03){
    const px=P[0]+nx*f*d,pz=P[1]+nz*f*d;
    if(stands(m,t,px,pz,yaw))return beside(b,m,q,px,pz)||{t,x:px,z:pz,a:yaw}
  }
  return null
}
// a square room: the nearest wall
function square(b,m,i,k,q,x,z){
  let w=null,d=NEAR+q.D/2;
  for(let e=0;e<4;e++){
    if(edge(m,i,k,e)=='open')continue;
    const g=2.12-(x-i*CE)*DX[e]-(z-k*CE)*DZ[e];
    if(g<d){d=g;w=e}
  }
  if(w==null)return null;
  const o=2.12-q.D/2,a=w*H+Math.PI,al=(x,z)=>x*DZ[w]-z*DX[w],
    L=others(m,b).filter(p=>Math.abs(turn(p.r-a))<.01).map(p=>[al(p.x,p.z),ITEMS[p.t].bend.W]),s=slide(al(x,z),q.W,L,.125);
  return{t:type(q,'F'),x:DX[w]?i*CE+DX[w]*o:s*DZ[w],z:DZ[w]?k*CE+DZ[w]*o:-s*DX[w],a}
}
function aim(b,c,x,z,free){
  const q=ITEMS[b.t].bend,m=c.m;
  if(!q)return null;
  let s=null;
  if(!q.mid&&b.r%8==0&&!HALL(m.t))s=round(m)?circle(b,m,q,x,z):SKYP(m.t)?SKYP(m.t).hit?null:shape(b,m,q,x,z):square(b,m,c.i,c.k,q,x,z);
  s=s||{t:type(q,q.mid?'':q.free),x,z,a:free,free:1};
  // never through the wall of a round room
  if(s.free&&SKYP(m.t)){
    const[X,Z]=SKY.mid(m),l=Math.hypot(X-x,Z-z)||1;
    for(let i=0;i<40&&!stands(m,s.t,s.x,s.z,s.a);i++){
      s.x=x+(X-x)/l*Math.min(l,i*.1);
      s.z=z+(Z-z)/l*Math.min(l,i*.1)
    }
  }
  if(s.t!=b.t){
    b.t=s.t;
    ghostTo(b)
  }
  return s
}
// for "Fill this room" in a dome: this piece with its middle x metres along the wall from angle a
function onWall(t,m,a,x){
  const q=ITEMS[t].bend,B=back(m),n=a+x/B,[X,Z]=SKY.mid(m),o=B-q.D/2;
  return{t:type(q,best(B)),x:X+Math.sin(n)*o,z:Z+Math.cos(n)*o,r:n+Math.PI}
}
return{is,aim,onWall}
})();
