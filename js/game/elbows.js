/* ---------- Crabs and lobsters keep out of each other ----------
   Tyler, Dec 31 2026: "Can you make sure crabs/lobsters cant walk through each other?" Each one takes up a round piece of sand, as wide
   as its legs. Two that meet stop, turn round and step aside; one that was put down on top of another slides off it.
   ELBOWS.step(dt) every frame, after the crabs and lobsters have walked. ELBOWS.all() lists them: {q, p, r}, p with x and z. */
const ELBOWS=(()=>{
const CRAB=.43,LOBSTER=.5; // how far one of size 1 reaches
const list=[],spare=[];
const put=(q,p,r,shell)=>{
  const o=spare[list.length]||={};
  o.q=q;
  o.p=p;
  o.r=r;
  o.shell=shell;
  list.push(o)
};
function all(){
  list.length=0;
  const L=crabs.userData.L;
  for(let i=0;i<L.length*LIFE[level];i++)put(L[i],L[i],CRAB*(1.05+(i%5)*.14),true);
  for(const l of LOBSTERS.L)if(l.on)put(l,l.p,LOBSTER*l.s,false);
  return list
}
const free=(x,z)=>!solidAt(x,H(x,z)+.5,z)&&!(feetL.length&&baseSolid(x,H(x,z)+.6,z));
// a leaves in the direction (x, z), if it was walking the other way
function turn(a,x,z){
  const q=a.q;
  if(a.shell){
    // sideways, as crabs do
    if((Math.cos(q.r)*x-Math.sin(q.r)*z)*q.g<0){
      q.g=-q.g;
      q.w=1+R()*2
    }
  }else if(q.dash<=0&&(Math.sin(q.yaw)*x+Math.cos(q.yaw)*z)*q.v<0){
    q.to=Math.atan2(x,z);
    q.v=0;
    q.think=2+R()*3
  }
}
function step(dt){
  if(!(D.on||ride))return;
  all();
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j],dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,need=a.r+b.r;
    // the ones on a set path across a still picture know where they go
    if(Math.abs(dx)>need||Math.abs(dz)>need||a.q.cue||b.q.cue)continue;
    const d=Math.hypot(dx,dz);
    if(d>=need)continue;
    const x=d>.01?dx/d:1,z=d>.01?dz/d:0,s=Math.min((need-d)/2,dt*1.6);
    if(free(a.p.x-x*s,a.p.z-z*s)){
      a.p.x-=x*s;
      a.p.z-=z*s
    }
    if(free(b.p.x+x*s,b.p.z+z*s)){
      b.p.x+=x*s;
      b.p.z+=z*s
    }
    turn(a,-x,-z);
    turn(b,x,z)
  }
}
return{step,all}})();
