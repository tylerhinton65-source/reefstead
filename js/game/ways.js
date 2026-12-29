/* ---------- Which way through the city: from room to room, before anybody looks where to put their feet ----------
   One global: WAYS. WAYS.to(p) gives a function (x,y,z) that says how far it still is to p through doors, up stairs and by elevator, square by square.
   It is Infinity where no door leads there, and null comes back if p isn't in a room. `seek` in colony.js follows it, so it looks along the right
   corridor instead of all over the city, and knows at once when there is no way at all.
   Worked out once for each square somebody heads for, and forgotten when the base changes (WAYS.stale, from refreshBase). */
const WAYS=(()=>{
const HOP=5; // metres an elevator or stairs count for, on top of the height
let rooms=null,far=new Map,version=0;
const name=(i,k,l)=>((i+2048)*4096+k+2048)*32+l+8;
function build(){
  rooms=new Map;
  const add=(i,k,l,y0)=>{const n=name(i,k,l);let c=rooms.get(n);if(!c)rooms.set(n,c={i,k,l,y0,to:[]});return c};
  // two squares, and the spot between them where people pass: [the other square, x, z, how far it is]
  const join=(a,b,x,z,w)=>{a.to.push([b,x,z,w]);b.to.push([a,x,z,w])};
  for(const m of base.m){
    const ramp=RAMP(m.t),C=cellsOf(m),stop=m.t=='stop';
    for(const[i,k]of C){
      const c=add(i,k,m.l,m.y0);
      if(ramp)join(c,add(i,k,m.l+1,m.y0),i*CE,k*CE,0);
      // a station climbs to its platform by itself
      if(stop)for(const l of[0,1])join(add(i,k,m.l+l,m.y0),add(i,k,m.l+l+1,m.y0),i*CE,k*CE,HOP);
      const q=linkAt(i,k,m.l,m.y0);
      if(q&&q.t=='stairs')join(c,add(i,k,m.l+1,m.y0),q.x,q.z,HOP);
      for(let d=0;d<4;d++){
        const n=mateOf(m,i,k,d);
        if(!n||n.todo||Math.abs(n.y0-m.y0)>.05)continue;
        const l=portOf(m,i,k,d);
        add(i,k,l,m.y0).to.push([add(i+DX[d],k+DZ[d],l,m.y0),(i+DX[d]/2)*CE,(k+DZ[d]/2)*CE,0])
      }
    }
    if(ramp)join(add(...C[0],m.l,m.y0),add(C[1][0],C[1][1],m.l,m.y0),(C[0][0]+C[1][0])/2*CE,(C[0][1]+C[1][1])/2*CE,0)
  }
  for(const q of SKY.lifts()){
    const[x,z]=SKY.doorOf(q);
    for(let a=q.lo;a<=q.hi;a++)for(let b=a+1;b<=q.hi;b++)join(add(q.i,q.k,a,q.y0),add(q.i,q.k,b,q.y0),x,z,HOP+(b-a)*LV)
  }
}
const at=(x,y,z,R=rooms)=>{
  const i=Math.round(x/CE),k=Math.round(z/CE);
  for(const y0 of y0s){
    const l=Math.round((y-y0)/LV),c=R.get(name(i,k,l))||R.get(name(i,k,Math.floor((y+.3-y0)/LV)));
    if(c&&Math.abs(c.y0-y0)<.05)return c
  }
  return null
};
const mid=(c,x,z)=>Math.hypot(c.i*CE-x,c.k*CE-z);
// how far every square is from this one
function spread(goal){
  const D=new Map([[goal,0]]),Q=[[0,goal]];
  while(Q.length){
    let n=0;
    for(let j=1;j<Q.length;j++)if(Q[j][0]<Q[n][0])n=j;
    const[d,c]=Q[n];
    Q[n]=Q[Q.length-1];
    Q.pop();
    if(d>D.get(c))continue;
    for(const[o,x,z,w]of c.to){
      const v=d+mid(c,x,z)+w+mid(o,x,z);
      if(v<(D.get(o)??Infinity)-1e-6){D.set(o,v);Q.push([v,o])}
    }
  }
  return D
}
function to(p){
  if(!rooms)build();
  const g=at(p.x,p.y,p.z);
  if(!g)return null;
  let D=far.get(g);
  // somebody can be halfway through looking when a room goes up: they finish with the plan they started with
  const R=rooms;
  if(!D)far.set(g,D=spread(g));
  return(x,y,z)=>{
    const c=at(x,y,z,R);
    if(!c||c==g)return Math.hypot(x-p.x,z-p.z)+Math.abs(y-p.y);
    let b=Infinity;
    for(const[o,X,Z,w]of c.to){
      const v=D.get(o);
      if(v!=null)b=Math.min(b,Math.hypot(X-x,Z-z)+w+mid(o,X,Z)+v)
    }
    return b
  }
}
// where one leaves this piece: its doors, stairs and elevator
function doors(m){
  if(!rooms)build();
  const L=[],own=new Set(cellsOf(m).map(([i,k])=>rooms.get(name(i,k,m.l))));
  for(const c of own)if(c)for(const[o,x,z]of c.to)if(!own.has(o))L.push([x,z]);
  return L
}
return{to,doors,stale(){rooms=null;far.clear();version++},get version(){return version}}
})();
