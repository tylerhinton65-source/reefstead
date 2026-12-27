/* ---------- Skybridges ----------
   Every square is a piece of its own, like a corridor, but it only joins at its two ends. Put one on a building with another building
   straight across, and the whole bridge comes at once (`reach`, `finish`). Models are in js/bridge.js. */
const BRIDGE=(()=>{
const FAR=8; // the longest one that is built in one go
const is=m=>!!m&&m.t=='bridge';
const port=(m,d)=>d%2==m.r%2?m.l:null;
// which piece of the whole bridge this is
function run(m){
  const d=m.r%2,go=s=>{
    let n=0;
    for(let q=m;is(q=at3(m.i+DX[d]*s*(n+1),m.k+DZ[d]*s*(n+1),m.l,m.y0))&&q.r%2==d&&n<40;)n++;
    return n
  },a=go(-1);
  return{n:a,of:a+go(1)+1}
}
// can you be here? c is the spot in its square, a how much room to keep, as in inHall
function inside(c,a){
  const m=c.m,d=m.r%2,u=Math.abs(c.x*DZ[d]-c.z*DX[d]),v=c.x*DX[d]+c.z*DZ[d],s=v<0?(d+2)%4:d,e=edge(m,c.i,c.k,s),on=e=='door';
  if(!on&&Math.abs(v)>(a<1?1.75:2.6))return false;
  if(a>1)return u<2.4;
  return u<(Math.abs(v)>1.85&&!is(mateOf(m,c.i,c.k,s))?.82:1.22)
}
const joins=(i,k,l,d,skip)=>{const x=i+DX[d],z=k+DZ[d],m=cm.get(key(x,z,l));return!!m&&m!=skip&&portOf(m,x,z,(d+2)%4)==l};
// it turns by itself to meet what is beside it. R turns it when both ways would do
function facing(i,k,l,r,skip){
  const z=joins(i,k,l,0,skip)||joins(i,k,l,2,skip),x=joins(i,k,l,1,skip)||joins(i,k,l,3,skip);
  return z==x?r%2:x?1:0
}
// the squares from here to a building straight across, this one first. Only this one if there is none
function reach(b){
  const r=b.rr%2,me=[[b.i,b.k]];
  if(b.mod)return me;
  for(const d of[r,r+2]){
    if(!joins(b.i,b.k,b.l,(d+2)%4)||joins(b.i,b.k,b.l,d))continue;
    const L=[...me];
    for(let n=1;n<=FAR;n++){
      const[i,k]=L[L.length-1];
      if(joins(i,k,b.l,d))return L;
      if(cm.get(key(i+DX[d],k+DZ[d],b.l)))break;
      L.push([i+DX[d],k+DZ[d]])
    }
  }
  return me
}
function ghost(b){
  b.rr=facing(b.i,b.k,b.l,b.r,b.mod);
  b.span=reach(b);
  const L=[...b.span].sort((p,q)=>p[0]-q[0]||p[1]-q[1]),j='bridge'+b.rr+L.map(([i,k])=>(i-b.i)+','+(k-b.k)).join(';');
  if(b.gk==j)return;
  b.gk=j;
  if(!GB[j])GB[j]=holo(build(kitB(buildModule({t:'bridge',r:b.rr,i:0,k:0,l:0,cells:L.map(([i,k],n)=>({
    x:i-b.i,z:k-b.k,e:[0,1,2,3].map(q=>q%2==b.rr?'door':'tube'),hu:0,hd:0,top:false,legs:false,run:{n,of:L.length}
  }))}))));
  const p=b.g.position.clone();
  scene.remove(b.g);
  b.g=GB[j];
  b.g.position.copy(p);
  b.g.rotation.y=0;
  b.g.visible=true;
  scene.add(b.g)
}
const note=b=>{
  const n=b.span?.length||1;
  return n>1?` It reaches the building across: ${n} pieces${G.dev?'':', '+[...COST.bridge.map((v,i)=>v?v*n+' '+RK[i]:''),HAUL.words(...Array(n).fill('bridge'))].filter(Boolean).join(' and ')} in all.`:' Aim at a building with another one straight across, and it goes all the way over.'
};
// the first piece is down: now the others, one by one, each checked like one you place yourself
function finish(span,m){
  let n=1;
  for(const[i,k]of span.slice(1)){
    if(short('bridge')){say(`Not enough materials for the whole bridge. ${span.length-n} pieces to go`);break}
    const f=fitStruct('bridge',i,k,m.l,m.r);
    if(f.bad&&f.bad!='Back up a little'){say(f.bad);break}
    if(f.lift)LEVEL.apply(f.lift);
    pay('bridge',1);
    newRoom({t:'bridge',i,k,l:m.l,y0:f.y0??m.y0,r:m.r,w:{}});
    n++
  }
  return n
}
return{is,port,run,inside,facing,reach,ghost,note,finish}
})();
