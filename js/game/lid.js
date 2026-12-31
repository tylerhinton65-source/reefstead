/* ---------- A hatch in the roof ----------
   One global: LID. The small and the ordinary dome can have a hatch right in the middle of the roof, with a short ladder that hangs
   down over your head, so all of the wall stays free (Tyler, Dec 30 2026).
   It is one more wall of the room: side 4, in the middle, saved in `w` like the others. DX[4] and DZ[4] are 0, so most code that asks
   where a hatch is needs nothing new. What does differ is how high you come out and where you stand: `inside` and `outside`. */
const LID=(()=>{
const UP=4,LADDER=1.95; // how far down the ladder reaches, above the floor
const can=m=>ROUND.soft(m)&&PIECES[m.t].w<3&&!DOME(m.t);
const side=m=>({m,i:m.i+(PIECES[m.t].w-1)/2,k:m.k+(PIECES[m.t].d-1)/2,d:UP});
const key=m=>{const q=side(m);return q.i+','+q.k+','+UP};
const has=m=>can(m)&&m.w[key(m)]=='hatch';
const floor=m=>m.y0+m.l*LV;
const top=m=>DOMEKIT.lidTop(DOMEKIT.DOMES[m.t]);
// every way in and out of a piece
const hatches=m=>[...cellsOf(m).flatMap(([i,k])=>[0,1,2,3].filter(d=>edge(m,i,k,d)=='hatch').map(d=>({m,i,k,d}))),...(has(m)?[side(m)]:[])];

/* ---- pointing at it. `aiming`: a new hatch is in your hand, so any part of the round roof will do ---- */
const near=(p,r,aiming)=>base.m.filter(m=>(aiming?can(m):has(m))&&Math.hypot((m.i+(PIECES[m.t].w-1)/2)*CE-p.x,(m.k+(PIECES[m.t].d-1)/2)*CE-p.z)<r+6);
function hit(L,x,y,z,aiming){
  for(const m of L){
    const q=side(m),r=Math.hypot(x-q.i*CE,z-q.k*CE),h=y-floor(m),D0=DOMEKIT.DOMES[m.t],T0=top(m);
    if(h<LADDER||h>T0+.7)continue;
    if(D.dry?r<(aiming&&h>2.4?1.3:.55):r<1.05&&h>T0-.3||aiming&&h>D0.up+D0.cap*.45&&r<DOMEKIT.wideAt(D0)(h)+.05)
      return{...q,e:has(m)?'hatch':'pano',wall:1,top:1}
  }
  return null
}
// a free spot to stand near the ladder
function inside(m,v){
  const q=side(m),x=q.i*CE,z=q.k*CE,y=floor(m);
  for(let r=0;r<PIECES[m.t].w*2.3;r+=.25)for(let i=0;i<(r?12:1);i++){
    const X=x+Math.sin(i*Math.PI/6)*r,Z=z+Math.cos(i*Math.PI/6)*r;
    if(canStand(X,Z,y))return v.set(X,y,Z)
  }
  return v.set(x,y,z)
}
const outside=(m,v)=>{const q=side(m);return v.set(q.i*CE,floor(m)+top(m)+1.5,q.k*CE)};
return{UP,can,side,key,has,top,floor,hatches,near,hit,inside,outside}
})();
