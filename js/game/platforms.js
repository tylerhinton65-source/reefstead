/* ---------- Platforms on legs ----------
   Shapes are in js/platforms.js. A platform is one, two or three squares wide and is kept as single squares in base.f, next to the
   old foundations: s is how wide the platform was that a square came with, n which one it was. So everything that knows
   foundations (heights, legs, what stands on them) knows platforms too, and one goes away in one go.
   ON is the switch. Off: nobody can build them, but a save that has some keeps them. */
const DECKS=(()=>{
let ON=false; // Tyler has not seen them yet
const SIZE={deckS:1,deckM:2,deckL:3},NAME=['','Small platform','Platform','Large platform'];
Object.assign(COST,{deckS:[3,1,0],deckM:[12,4,0],deckL:[27,9,0]});
const is=t=>t in SIZE,flat=t=>t=='found'||is(t),of=n=>Object.keys(SIZE)[n-1];
function turn(on){
  ON=on;
  TABS.rooms=TABS.rooms.filter(t=>!is(t)&&(!on||t!='found'));
  TABS.rooms.push(...(on?Object.keys(SIZE):TABS.rooms.includes('found')?[]:['found']))
}
if(ON)turn(true);
const at=(i,k)=>fm.get(i+','+k),group=f=>f.s?base.f.filter(q=>q.n==f.n):[f];
function place(b){
  const s=SIZE[b.t],n=1+Math.max(0,...base.f.map(f=>f.n||0));
  for(let x=0;x<s;x++)for(let z=0;z<s;z++)base.f.push({i:b.i+x,k:b.k+z,y0:b.y0,s,n})
}
/* ---- one square, drawn to fit what is round it ---- */
function look(f){
  const same=(i,k)=>{const n=at(i,k);return!!(n&&n.s&&Math.abs(n.y0-f.y0)<.05)},
    room=(i,k)=>{const m=cm.get(key(i,k,0));return m&&Math.abs(m.y0-f.y0)<.05?m:null},on=room(f.i,f.k),D4=[0,1,2,3];
  return{
    e:D4.map(d=>same(f.i+DX[d],f.k+DZ[d])),
    g:D4.map(d=>same(f.i+DX[d]+DX[(d+1)%4],f.k+DZ[d]+DZ[(d+1)%4])),
    shut:D4.map(d=>!!on||!!room(f.i+DX[d],f.k+DZ[d])),
    sq:!!on&&!SKYP(on.t),
    foot:Math.round((H(f.i*CE,f.k*CE)-f.y0)*4)/4
  }
}
const model=c=>{const k=new MODELS.Kit;DECKKIT.cell(k,c);return k};
/* ---- fitting ---- */
// where a piece w squares wide goes along one line, so that it lines up with squares lo to hi. v: where you point, in squares
function line(v,w,lo,hi){
  const h=(w-1)/2,a=Math.min(lo+h,hi-h),b=Math.max(lo+h,hi-h);
  return clamp(Math.round(v-h)+h,a,b)
}
/* you point at a deck. With another platform in hand it goes past the nearest edge, side by side with this one; a room goes on top,
   inside its edges. Nothing for the plain old foundation with anything else in hand */
function aim(f,w,d,x,z){
  if(!bp||!PIECES[bp.t]||!is(bp.t)&&(!f.s||bp.t=='found'))return null;
  const L=group(f),I=L.map(q=>q.i),K=L.map(q=>q.k),X=x/CE,Z=z/CE,Y=f.y0+1.7,
    i=line(X,w,Math.min(...I),Math.max(...I)),k=line(Z,d,Math.min(...K),Math.max(...K));
  if(!is(bp.t))return{X:i*CE,Y,Z:k*CE,hit:1};
  let best=null,far=1e9;
  for(let q=0;q<4;q++){
    let n=1;
    while(at(f.i+DX[q]*n,f.k+DZ[q]*n))n++;
    const e=n-.5-((X-f.i)*DX[q]+(Z-f.k)*DZ[q]);
    if(e>=far)continue;
    far=e;
    const o=n+(w-1)/2;
    best=DX[q]?{X:(f.i+DX[q]*o)*CE,Y,Z:k*CE,hit:1}:{X:i*CE,Y,Z:(f.k+DZ[q]*o)*CE,hit:1}
  }
  return best
}
const beside=L=>L.some(([a,b])=>[0,1,2,3].some(q=>at(a+DX[q],b+DZ[q])));
const hint=b=>beside(cellsOf(b))?'Lines up with your platform and becomes one deck.':'Rooms and machines stand on it. The legs follow the sea floor.';
/* the reef stays under a deck that stands high enough. over: the height of its underside. clear: does something that reaches up to y fit
   under it, and, for a coral at x, z of size s, is it out of the way of the column? */
const over=f=>f&&f.s?f.y0-1:-1e9,
  clear=(b,y,x,z,s)=>b.over>y&&(x==null||Math.hypot(b.x-x,b.z-z)>1+s*.5);
return{over,clear,is,flat,of,turn,get on(){return ON},group,place,look,model,aim,beside,hint,
  ghost:t=>DECKKIT.whole(SIZE[t]),
  part:f=>f.s?of(f.s):'found',
  name:f=>f.s?NAME[f.s]:'Foundation',
  keep:f=>f.s?[f.s,f.n]:[],
  read:(s,n)=>s>0&&s<4&&n?{s,n}:{}}
})();
