/* ---------- Fire glass: a reason to go far out ----------
   Survival only. It is found by the lava of Ember Ridge, about 500 m from home, and only grand things cost it (FIREGLASS.PRICE).
   - By hand: clumps stand round the big lava pools far out on the ridge (OUT) and along the lava of Hearth Hollow. The multitool cuts them like any ore, and
     you carry it home (carry.js). They grow back slowly.
   - By mine: Hearth Hollow has a deposit. A mine there keeps what it digs beside it (b.bin, CAP at most) until you take it, or a train does.
   - By train: a station within REACH60 of the mine, joined by track to one at least HOME away from it. The train takes all there is
     and it is in your stores when it stops there. Shorter tracks work as a chain: what waits at a station between is b.bin too.
   - A new game asks for none of it until the galleon's pack is open (on). Paying, messages and marks are in haul.js, for all far materials.
   `fg` in the save. */
const GLASS=(()=>{
const CAP=40,NEARBY=60,HOME=200,BACK=600,SLOW=.5,OUT=330; // OUT: no clumps closer to home than this, or it would be no journey. BACK: seconds until a clump is there again. SLOW: how fast a mine digs it, next to ore
const word=FIREGLASS.NAME.toLowerCase();
const DEP=DEPOSITS.L.find(d=>d.k=='glass');
const on=()=>G.story&&(!(G.tree>1)||TECH.opened('galleon'));
const mines=()=>city.b.filter(b=>b.t=='mine'&&b.p==4);

/* ---- clumps by the lava: they belong to the squares of wilds.js, like all far ore ---- */
const{CELL}=WILDS.kit;
const hollow=new Map; // the ones along the lava of Hearth Hollow, by square
{
  const p=FLATS.L[0],L=[],grown=[...HOLLOW.list[0].cells.values()].flat().map(q=>q.e);
  for(let i=0;i<4000&&L.length<9;i++){
    const x=p.x-90+hash(i,71)*80,z=p.z-10+hash(i,72)*75,d=FLATS.lava(x,z);
    if(d<1.4||d>4.5||Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1))>1.6)continue;
    if(DEPOSITS.at(x,z,3)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6)||L.some(q=>Math.hypot(q[0]-x,q[1]-z)<8)
      ||grown.some(e=>Math.hypot(e.x-x,e.z-z)<e.b+.9))continue;
    L.push([x,z]);
    const k=Math.floor(x/CELL)+','+Math.floor(z/CELL);
    hollow.set(k,[...hollow.get(k)||[],[x,z]])
  }
}
function clumps(c){
  const L=[...hollow.get(c.i+','+c.j)||[]],b=EMBERLIFE.bigOf(Math.floor(c.i/3),Math.floor(c.j/3));
  if(b&&b.i==c.i&&b.j==c.j&&Math.hypot(b.x,b.z)>OUT)for(let i=0;i<3;i++){
    // between the feet of the arch, on the bank
    const a=b.turn+(i==2?Math.PI:0)+[-.45,.5,.1][i],r=b.r*1.17+1+hash(b.x,i)*.8;
    L.push([b.x+Math.sin(a)*r,b.z+Math.cos(a)*r])
  }
  return L
}
const dress=WILDS.dress;
WILDS.dress=c=>{
  if(!c.glass){
    c.glass=1;
    for(const[x,z]of clumps(c)){
      const o={k:'glass',x,z,y:H(x,z),s:1+hash(x,z)*.5,r:hash(z,x)*6.3,hp:3,back:0,on:false,wild:1};
      c.ore.push(o);
      ores.L.push(o)
    }
  }
  dress(c)
};

/* ---- the pile at a mine, and the trains ---- */
const full=b=>(b.bin||0)>=CAP;
function dug(b,n){b.bin=Math.min(CAP,(b.bin||0)+n)}
const earn=n=>HAUL.earn('glass',n);
function take(b){
  if(!b.bin)return;
  const n=CARRY.take('glass',b.bin);
  if(!n)return CARRY.tell();
  b.bin-=n;
  got(`+${n} ${word}`);
  SOUND.pick();
  save();
  if(sel==b)selCard()
}
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mineOf=s=>mines().reduce((a,m)=>!a||far(m,s)<far(a,s)?m:a,null);
const isHome=s=>{const m=mineOf(s);return!m||far(m,s)>=HOME};
const other=(l,s)=>l.a==s?l.b:l.a;
// what keeps a mine's glass from going home by itself, or ''
function stuck(m){
  const S=city.b.filter(b=>b.t=='station'&&far(b,m)<=NEARBY);
  if(!S.length)return`Swim by to take it, or build a monorail station within ${toFeet(NEARBY)}, joined to one at home, and the train brings it.`;
  const seen=new Set(S),Q=[...S];
  while(Q.length){
    const s=Q.shift();
    if(isHome(s))return'';
    for(const l of city.l)if(l.a==s||l.b==s){const o=other(l,s);if(!seen.has(o)&&far(o,m)>far(s,m)){seen.add(o);Q.push(o)}}
  }
  return'The station here needs a track to one at home. Then the train brings it.'
}
// a train stands at station s
function arrive(l,s){
  const o=other(l,s);
  if(l.load&&l.to==s){
    const n=l.load;
    l.load=0;
    if(isHome(s)){
      earn(n);
      if(!G.said.glasstrain){G.said.glasstrain=1;say(`Your first train of ${word} is home: ${n} pieces. From now on it comes by itself`)}
      else if(far(D.p,s)<90)got(`Train: +${n} ${word}`);
      save()
    }else s.bin=(s.bin||0)+n
  }
  const m=mineOf(s);
  if(!l.load&&m&&!isHome(s)&&far(o,m)>far(s,m)){
    let n=0;
    for(const b of[s,...mines().filter(b=>far(b,s)<=NEARBY)]){n+=b.bin||0;b.bin=0}
    if(n){l.load=n;l.to=o}
  }
  show(l)
}
let heap=null;
function show(l){
  if(!!l.load==!!l.heap)return;
  if(l.heap){l.heap.parent.remove(l.heap);l.heap=null;return}
  if(!heap){const k=new Kit;FIREGLASS.cargo(k);heap=bakeKit(k)}
  l.heap=build(heap);
  l.heap.traverse(o=>{o.userData.train=l;o.castShadow=false});
  l.cars[l.cars.length>2?1:0].add(l.heap)
}
// a track or a mine is taken away: what was there is yours
function lose(q){
  if(q.t=='mine'&&q.p!=4)return void MINES.empty(q);
  const n=(q.load||0)+(q.t=='mine'||q.t=='station'?q.bin||0:0);
  q.load=q.bin=0;
  if(n&&G.story)earn(n)
}

/* ---- every frame ---- */
let wait=0;
function step(dt){
  if((wait-=dt)>0||!G.story)return;
  wait=.25;
  for(const l of city.l){
    const[e0,e1]=trainEnds(l),s=l.s<e0+.6?l.a:l.s>l.len-e1-.6?l.b:null;
    if(!s)l.at=null;
    else if(l.at!=s&&Math.abs(l.v)<.3){l.at=s;arrive(l,s)}
    else if(l.at==s&&!l.load&&l.wait>0)arrive(l,s) // still standing there: a last piece may come
  }
}
// a clump you could cut now, within r metres
const close=r=>ores.L.some(o=>o.k=='glass'&&o.on&&far(o,D.p)<r);
// look at the mine: take what lies there
NEAR.L.push(()=>{
  if(D.dry)return null;
  let q=null;
  for(const b of mines()){
    const v=b.bin>0?NEAR.score(b.x,b.y+2,b.z,9)*1.02:0;
    if(v>0&&(!q||v>q.v))q={v,n:`Take ${b.bin} ${word}`,f:()=>take(b)}
  }
  return q
});
const text=b=>{
  const n=b.bin||0,s=stuck(b);
  return` ${n} of ${CAP} ${n==1?'piece lies':'pieces lie'} here${full(b)?', so it rests':''}. `+(s||'The train takes it home.')
};

/* ---- saves ---- */
// another game opens: nothing from this one may end up in it
function clear(){
  for(const l of city.l)l.load=0;
  for(const b of city.b)b.bin=0
}
function dump(){
  const m=city.b.map((b,i)=>[i,b.bin||0]).filter(q=>q[1]),t=city.l.reduce((n,l)=>n+(l.load||0),0);
  return G.spent.glass||m.length||t?{fg:{s:G.spent.glass||0,m,t}}:{}
}
function load(s,B){
  const q=s.fg||{};
  for(const[i,n]of q.m||[])if(B[i])B[i].bin=n;
  G.res.glass+=q.t||0 // what was on a train arrived while you were away
}
return{CAP,BACK,SLOW,DEP,on,close,full,dug,take,lose,step,text,clear,dump,load,stuck,list:mines}
})();
