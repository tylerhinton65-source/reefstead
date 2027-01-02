/* ---------- Where the furniture is, sorted by place ----------
   One global: SPOTS. canStand, railing (js/game/standing.js) and linkAt (base.js) go through every piece of furniture there is, thousands of times a second when
   sixty people look for their way in a big city. Between SPOTS.start() and SPOTS.stop() they only look at what stands near the spot they ask about.
   colony.js does that round everybody's turn, when nothing gets built or moved. Everywhere else they look at everything, so building needs no care. */
const SPOTS=(()=>{
const S=2.5,none=[];
let on=false,version=0,turn=0,sum=null,grid=new Map,links=none;
// did anything come, go or move since last time?
function mark(){
  let v=base.it.length;
  for(const q of base.it)v+=q.x*3.1+q.z*7.3+q.y*11.7+(q.r||0)*1.9+(ITEMS[q.t].w||0);
  return v
}
function build(){
  version++;
  grid=new Map;
  links=base.it.filter(q=>q.t=='stairs'||q.t=='ladder'||ITEMS[q.t].lift);
  for(const q of base.it){
    const d=ITEMS[q.t];
    if(!q.link&&!d.lift&&(d.flat||d.wall||q.out&&!d.solidIn))continue;
    const r=q.link||d.lift?CE*.8:Math.hypot(d.w||0,d.d||0)/2+.3;
    for(let i=Math.floor((q.x-r)/S);i<=Math.floor((q.x+r)/S);i++)for(let k=Math.floor((q.z-r)/S);k<=Math.floor((q.z+r)/S);k++){
      const n=i*4096+k,L=grid.get(n);
      if(L)L.push(q);else grid.set(n,[q])
    }
  }
}
function start(){
  const v=mark();
  if(v!==sum){
    sum=v;
    build()
  }
  on=true;
  turn++
}
const near=(x,z)=>grid.get(Math.floor(x/S)*4096+Math.floor(z/S))||none;
return{start,stop(){on=false},near:(x,z)=>on?near(x,z):base.it,get links(){return on?links:base.it},get on(){return on},get version(){return version},get turn(){return turn}}
})();
