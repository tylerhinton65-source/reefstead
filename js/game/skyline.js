/* ---------- Towers, the grand dome and the elevator: where they fit, where you can walk, and rides ----------
   Models and sizes are in js/skyline.js. Every floor of a tower is a base piece of its own, so rooms, corridors, furniture, power and
   air work in it like anywhere else. What is different is here:
   - The walls are round. Only a few sides of the squares can be joined (`port`), and `stand` and `solid` know the round shape.
   - Floors stack: any tower on any other that is as wide or wider, with the elevators in line (`fits`). Nothing else goes on a tower.
   - The grand dome is one piece you place, `grand`, with two balconies that come and go with it (`fit`, m.parts, and p.main back to it).
   - An elevator is one item in the lowest room of a column. It reaches every full room above it by itself (`spans`, q.lo to q.hi). */
const SKY=(()=>{
const{LIFT,VOID,CAP,GARDEN,rho}=SKYKIT;
const GRAND=['grand','grand1','grand2'],TREE=GARDEN[2]+.75;
const isLift=q=>!!ITEMS[q.t].lift;
const lifts=()=>base.it.filter(isLift);
const same=(p,q)=>Math.abs(p-q)<.05;

/* ---- the shape ---- */
const mid=m=>{const[w,d]=dims(m.t,m.r);return[(m.i+(w-1)/2)*CE,(m.k+(d-1)/2)*CE]};
// from the world to the building's own space, where x is the long way, and back
const own=(m,x,z)=>{const[X,Z]=mid(m);return m.r%2?[Z-z,x-X]:[x-X,z-Z]};
const world=(m,u,v)=>{const[X,Z]=mid(m);return m.r%2?[X+v,Z-u]:[X+u,Z+v]};
// how far outside the outline. Some towers are not round (sky.rad), and their glass bends out to each door
let rims=new Map;
function rim(m){
  let f=rims.get(m);
  if(!f){
    const L=ports(m).filter(p=>/door|hatch|solid/.test(edge(m,p.i,p.k,p.d))).map(p=>(m.r%2?(p.d+3)%4:p.d)*PI/2);
    rims.set(m,f=rho(SKYP(m.t),nth(m),L))
  }
  return f
}
const out=(m,u,v)=>{
  const s=SKYP(m.t);
  return s.rad?Math.hypot(u,v)-rim(m)((Math.atan2(u,v)+PI*2)%(PI*2)):Math.hypot(Math.max(0,Math.abs(u)-s.a),v)-s.R
};
// towers whose floors go on each other: all but the dome and the pyramid (solo)
const stacks=t=>!!SKYP(t)&&!(SKYP(t).grand>=0)&&!SKYP(t).solo;
// the square its elevator stands in
const pit=m=>{const[u,v]=SKYP(m.t).lift,[x,z]=world(m,u,v);return[Math.round(x/CE),Math.round(z/CE)]};
const next=(m,n)=>{const q=stacks(m.t)&&at3(...pit(m),m.l+n,m.y0);return q&&stacks(q.t)?q:null};
// how many floors of the same shape are right below
const nth=m=>{let n=0,q=m;while((q=next(q,-1))&&q.t==m.t)n++;return n};
/* what the model needs to know about the floors above and below: `over` is the outline standing on this one, seen from here */
function spec(m){
  if(!stacks(m.t))return{};
  const s=SKYP(m.t),o=next(m,1),b=next(m,-1),R={};
  if(s.rad)R.n=nth(m);
  if(m.plan)R.plan=m.plan;
  if(m.glass&&m.glass!='clear')R.glass=m.glass;
  if(o){
    const q=SKYP(o.t),[x,z]=own(m,...mid(o)),whole=cellsOf(o).length==cellsOf(m).length;
    R.over={x:+x.toFixed(2),z:+z.toFixed(2),R:q.R,a:q.a,turn:(m.r^o.r)&1,flush:o.t==m.t&&(!s.rad||!!s.same),ledge:whole}
  }
  if(b&&SKYP(b.t).rad&&!(m.t==b.t&&(m.t=='spire'||s.same)))R.under=1;
  return R
}
const has=(m,i,k)=>{
  const[w,d]=dims(m.t,m.r),a=i-m.i,b=k-m.k;
  return a>=0&&b>=0&&a<w&&b<d&&!(SKYP(m.t).cut&&(a==0||a==w-1)&&(b==0||b==d-1))
};
// can side d of this square be joined? Inside sides always, outside only where the wall comes close to the square's edge
function port(m,i,k,d){
  if(has(m,i+DX[d],k+DZ[d]))return true;
  const s=SKYP(m.t);
  if(s.shut)return false;
  // a two by two dome opens near its corners, once in each
  if(ROUND.pair(m))return ROUND.opens(m,i,k,d);
  const[u,v]=own(m,i*CE,k*CE),D=m.r%2?(d+3)%4:d;
  return D%2?Math.abs(v)<.1:Math.abs(u)<=s.a+.1
}
const ports=m=>cellsOf(m).flatMap(([i,k])=>[0,1,2,3].filter(d=>!has(m,i+DX[d],k+DZ[d])&&port(m,i,k,d)).map(d=>({i,k,d,x:i*CE+DX[d]*2.35,z:k*CE+DZ[d]*2.35})));
// the doorway or window nearest to a point, if it is within `reach`
function face(m,x,z,reach=99){
  if(ROUND.wide(m)){
    const p=ROUND.facing(m,x,z),way=p&&/door|hatch/.test(edge(m,p.i,p.k,p.d));
    return p&&!(way&&Math.hypot(p.i*CE+DX[p.d]*2.35-x,p.k*CE+DZ[p.d]*2.35-z)>reach)?{i:p.i,k:p.k,d:p.d}:null
  }
  let b=null,v=reach;
  for(const p of ports(m)){const d=Math.hypot(p.x-x,p.z-z);if(d<v){v=d;b=p}}
  return b&&{i:b.i,k:b.k,d:b.d}
}
const solid=(m,x,z)=>{
  const[u,v]=own(m,x,z);
  return out(m,u,v)<.3||!!SKYP(m.t).soft&&lane(m,x,z,1.45,0)
};
// on the way through a doorway, or in the porch of a hatch: `wide` to each side, from `from` outwards
const lane=(m,x,z,wide,from,ways=/door|hatch/)=>ports(m).some(p=>Math.abs((x-p.i*CE)*DZ[p.d]-(z-p.k*CE)*DX[p.d])<wide&&
  (x-p.i*CE)*DX[p.d]+(z-p.k*CE)*DZ[p.d]>from&&ways.test(edge(m,p.i,p.k,p.d)));
// where the porch of a dome begins, from the middle of its square: the wall of domeC stands close to that middle
const s0=m=>ROUND.near(m)?-.7:.2;
// indoors: is this point in the wall of a dome?
const inWall=(m,x,z)=>{const[u,v]=own(m,x,z);return out(m,u,v)>-.26&&!lane(m,x,z,.85,s0(m))};
// is there floor here, `pad` in from the glass and the railings?
function floor(m,x,z,pad){
  const s=SKYP(m.t),[u,v]=own(m,x,z);
  if(out(m,u,v)>-pad-(s.pad||0))return false;
  if(s.hit&&s.hit(u,v,pad-.2))return false;
  if(s.in){const d=Math.hypot(u,v);if(d<s.in+pad*.5)return Math.abs(u)<.95-pad*.4&&v<-5&&v>-s.in-1}
  return s.grand!==0||Math.hypot(u-GARDEN[0],v-GARDEN[1])>TREE+pad*.5
}
// a slim column by the glass, or closer than r to the middle of one
const post=(m,u,v,r=.27)=>!!m.posts&&m.posts.some(p=>Math.hypot(u-p[0],v-p[1])<r);
function stand(m,x,z){
  if(!SKYP(m.t))return true;
  const[u,v]=own(m,x,z);
  if(m.plan&&HOMES.hit(m,u,v,.25)||post(m,u,v))return false;
  if(floor(m,x,z,.55))return true;
  return out(m,u,v)>-.6-(SKYP(m.t).pad||0)&&lane(m,x,z,.58,SKYP(m.t).soft?s0(m):1,SKYP(m.t).soft?/door|hatch/:/door/)
}
const holds=(m,x,z)=>!SKYP(m.t)||floor(m,x,z,SKYP(m.t).soft?.14:.4)&&!(m.plan&&HOMES.hit(m,...own(m,x,z),.01));
// something with a top wider than its foot (`brim`) needs that much room to the glass
const roomy=(m,I,x,z)=>!I.brim||!SKYP(m.t)||floor(m,x,z,I.brim);
// the great glass bowl of the dome, and the pyramid, from outside
function bowl(x,y,z){
  for(const m of base.m)if(SKYP(m.t)?.soft){
    // the round roof, above the height of a room
    const q=DOMEKIT.DOMES[m.t],h=y-m.y0-m.l*LV,[u,v]=own(m,x,z);
    if(h>-.75&&h<q.up+q.cap+.3&&Math.hypot(u,v)<.3+q.R*(h<q.up?1:Math.sqrt(Math.max(0,1-((h-q.up)/(q.cap+.3))**2))))return true
  }else if(m.t=='pyr'){
    const[u,v]=own(m,x,z);
    if(MONUMENTKIT.inside(u,y-m.y0-m.l*LV,v))return true
  }else if(m.t=='grand2'){
    const[X,Z]=mid(m),h=y-m.y0-m.l*LV;
    if(h>0&&Math.hypot((x-X)/(12.6),(z-Z)/12.6,h/(CAP+.7))<1)return true
  }
  return false
}
// flooded: a sheet of water in the shape of the floor
function water(m){
  const s=SKYP(m.t),g=new T.Shape,R=s.R-.1;
  if(s.rad){
    const f=rim(m);
    g.setFromPoints(Array.from({length:64},(_,i)=>i/64*PI*2).map(t=>new T.Vector2(S1(t)*(f(t)-.1),-C1(t)*(f(t)-.1))));
    return new T.ShapeGeometry(g).rotateX(-PI/2)
  }
  g.absarc(s.a,0,R,-PI/2,PI/2,false);
  g.absarc(-s.a,0,R,PI/2,PI*1.5,false);
  if(s.in){const o=new T.Path;o.absarc(0,0,s.in,0,PI*2,true);g.holes.push(o)}
  return new T.ShapeGeometry(g,20).rotateX(-PI/2)
}

/* ---- the dome's balconies come with it, like a station's platform ---- */
function fit(){
  rims=new Map;
  const mine=new Set;
  for(const m of base.m.filter(m=>m.t=='grand')){
    m.parts=GRAND.slice(1).map((t,n)=>{
      const l=m.l+n+1,ok=p=>p.t==t&&p.i==m.i&&p.k==m.k&&p.l==l&&same(p.y0,m.y0);
      let p=m.parts&&base.m.includes(m.parts[n])?m.parts[n]:base.m.find(p=>ok(p)&&!mine.has(p));
      if(!p)base.m.push(p={t,w:{},o2:m.o2,i:m.i,k:m.k});
      if(!ok(p)||p.r!=m.r){
        // it moved: its doors and windows go along
        const w={};
        if(p.r==null||p.r==m.r)for(const j in p.w){const[i,k,d]=j.split(',').map(Number);w[(i+m.i-p.i)+','+(k+m.k-p.k)+','+d]=p.w[j]}
        Object.assign(p,{i:m.i,k:m.k,l,y0:m.y0,r:m.r,w});
        p.j=''
      }
      p.main=m;
      mine.add(p);
      return p
    })
  }
  for(const p of base.m.filter(q=>SKYP(q.t)&&SKYP(q.t).grand>0&&!mine.has(q))){
    if(p.g){scene.remove(p.g);freeB(p.B)}
    base.m.splice(base.m.indexOf(p),1)
  }
}
// which floors each elevator reaches, now that every piece is on the map
const full=(i,k,l,y0)=>{const m=at3(i,k,l,y0);return m&&!HALL(m.t)&&!RAMP(m.t)&&!DOME(m.t)&&!SKYP(m.t)?.solo&&m.t!='stop'&&m.t!='plat'&&m.t!='quay'?m:null};
function spans(){
  for(const q of lifts()){
    if(!full(q.i,q.k,q.l,q.y0)){q.lo=q.hi=q.l;continue}
    let a=q.l,b=q.l;
    while(full(q.i,q.k,a-1,q.y0))a--;
    while(full(q.i,q.k,b+1,q.y0))b++;
    q.l=q.lo=a;
    q.hi=b;
    q.y=q.y0+a*LV;
    if(q.at==null)q.at=0;
    q.at=clamp(q.at,0,(b-a)*LV);
    q.g.position.y=q.y+q.at
  }
}
const liftAt=(i,k,l,y0)=>SPOTS.links.find(q=>isLift(q)&&q.i==i&&q.k==k&&q.lo<=l&&l<q.hi&&same(q.y0,y0));

/* ---- where a new one may go. '' is fine ---- */
function fits(t,cells,l,r,skip){
  const s=SKYP(t),mine=q=>!q||q==skip||q.main&&q.main==skip;
  if(s){
    if(s.grand===0){
      if(l)return'The grand dome stands on the seafloor';
      return cells.some(([i,k])=>[1,2,3,4,5].some(q=>!mine(cm.get(key(i,k,q)))))?'The grand dome needs open water above it':''
    }
    if(s.soft){
      // on the sand or beside your rooms, with nothing over or under it
      for(const[i,k]of cells)for(let q=LOW;q<=HIGH;q++)if(q!=l&&!mine(cm.get(key(i,k,q))))return q<l?'A dome stands on its own legs, beside your rooms':'A dome needs open water above it';
      return''
    }
    if(s.solo){
      if(l)return'The pyramid stands on the seafloor';
      return cells.some(([i,k])=>[1,2,3,4,5,6].some(q=>!mine(cm.get(key(i,k,q)))))?'The pyramid needs open water above it':''
    }
    const me={t,i:Math.min(...cells.map(c=>c[0])),k:Math.min(...cells.map(c=>c[1])),r},B=new Set(cells.map(([i,k])=>cm.get(key(i,k,l-1)))),b=[...B][0];
    if([...B].every(mine)){if(l>0)return'Aim at the top of a tower, or at open ground'}
    else if(B.size>1||!stacks(b.t)||mine(b))return'The floor below has to be as big as this one, or bigger';
    else if(pit(b)+''!=pit(me)+'')return'The elevators have to meet. Try turning it';
    if(b&&!mine(b)&&!room(b))return SMALL();
    if(cells.some(([i,k])=>!mine(cm.get(key(i,k,l+1)))))return'Something is already there';
    return''
  }
  if(!DECKS.flat(t))for(const[i,k]of cells)for(let q=LOW;q<=HIGH;q++){
    const m=cm.get(key(i,k,q));
    if(m&&!mine(m)&&SKYP(m.t))return q<l?SKYP(m.t).soft?'Nothing goes on top of a dome. Build beside it':'Only another tower floor goes on top':'Something is already there'
  }
  return''
}
const tall=t=>SKYP(t)?SKYP(t).grand===0?17+LV*2:SKYP(t).tall||7:0;
const topOf=m=>{let q=m,n;while(n=next(q,1))q=n;return q};
const lowest=m=>{let q=m,n;while(n=next(q,-1))q=n;return q.l};
// with a tower in hand, aiming at another one: the place on top of it, elevator over elevator. h is how far up the floor you aim
function above(m,b,h){
  if(!stacks(b.t)||!stacks(m.t)||b.t!=m.t&&(next(m,1)||h<1.3))return null;
  const q=topOf(m);
  if(q==b.mod)return null;
  if(b.t==q.t&&!b.mod)b.r=q.r;
  const[i,k]=pit(q),[u,v]=SKYP(b.t).lift;
  return{X:i*CE-(b.r%2?v:u),Y:q.y0+(q.l+1)*LV+1.7,Z:k*CE-(b.r%2?-u:v),hit:1}
}
// a new game starts with low towers (TECH). q is the top floor
const SMALL=()=>TECH.low(),room=q=>q.l+2-lowest(q)<=TECH.floors();
const rise=q=>fitStruct(q.t,q.i,q.k,q.l+1,q.r);
const bill=C=>RK.map((k,n)=>C[n]?C[n]+' '+k:'').filter(Boolean).join(', ');
// first you pick what the new floor will be
function raise(m){
  const q=topOf(m),f=rise(q),no=TECH.no(q.t)||(room(q)?'':SMALL())||short(q.t)||f.bad||(q.l+1>=HIGH?'This tower is as tall as it can be':'');
  if(no)return say(no);
  const me={t:q.t,i:q.i,k:q.k,l:q.l+1,y0:f.y0,r:q.r,w:{}},price=id=>{
    me.plan=HOMES.planOf(me.t,id);
    const C=[...COST[q.t]],L=[];
    if(id)for(const[o,t,x,z,r]of layout(me,id))if(clearFor(o,t,x,z,r,L)){
      COST[t].forEach((v,n)=>C[n]+=v);
      L.push({t,x,z,r,y:me.y0+me.l*LV})
    }
    return G.dev?'':': '+[bill(C),HAUL.words(q.t,...L.map(o=>o.t))].filter(Boolean).join(', ')
  };
  unlock();
  D.card={sky:q};
  card('Add a floor',`Floor ${q.l+2-lowest(m)}. What should it be? You get everything back when you take it apart.`,[
    ...uses(me).map(id=>[THEME[id][0]+price(id),()=>{closeCard();grow(m,id);lock()},'go']),
    ['Empty floor'+price(),()=>{closeCard();grow(m);lock()},'go'],
    ['Cancel',()=>{closeCard();lock()}]
  ])
}
// one more floor on this tower, like the top one
function grow(m,id){
  const q=topOf(m),no=TECH.no(q.t)||(room(q)?'':SMALL())||short(q.t);
  if(no)return say(no);
  if(q.l+1>=HIGH)return say('This tower is as tall as it can be');
  const f=rise(q);
  if(f.bad)return say(f.bad);
  SOUND.place();
  LEVEL.apply(f.lift);
  pay(q.t,1);
  const o={t:q.t,i:q.i,k:q.k,l:q.l+1,y0:f.y0,r:q.r,w:walls(q),...(HOMES.planOf(q.t,id)?{plan:HOMES.planOf(q.t,id)}:{})};
  newRoom(o);
  const left=id?fill(o,id)[1]:0;
  after();
  say(`Floor ${o.l+1-lowest(o)} is up${id?': '+THEME[id][0]:''}. The elevator goes there already${left?`. Not enough materials for ${left} more pieces`:''}`)
}
// new pieces start with glass at every place a door could go. `t`: with something else (ROUND.begin)
const walls=(m,t='pano')=>{const w={};for(const p of ROUND.sides(m))w[p.i+','+p.k+','+p.d]=t;return w};

/* ---- what comes with them ---- */
function furnish(m){
  if(SKYP(m.t).solo)return;
  const s=SKYP(m.t),y=m.y0+m.l*LV,[u,v,d]=s.lift,[x,z]=world(m,u,v),i=Math.round(x/CE),k=Math.round(z/CE);
  if(!lifts().some(q=>q.i==i&&q.k==k&&same(q.y0,m.y0)&&q.lo<=m.l&&m.l<=q.hi)){
    const D=(d+(m.r%2?1:0))%4;
    addItem({t:'lift0',x:i*CE,y,z:k*CE,r:D*PI/2,out:0,crop:0,age:0,link:1,i,k,l:m.l,y0:m.y0,d:D})
  }
  if(s.grand!==0)return;
  const[X,Z]=mid(m),[a,b]=world(m,GARDEN[0],GARDEN[1]);
  addItem({t:'bigtree',x:a,y,z:b,r:0,out:0,crop:0,age:0});
  for(const n of[1,2])addItem({t:'vines',x:X,y:y+n*LV,z:Z,r:n,out:0,crop:0,age:0})
}
function aimLift(b,c,p){
  const{i,k,m}=c,y0=m.y0;
  Object.assign(b,{i,k,l:m.l,y0,x:i*CE,z:k*CE,y:y0+m.l*LV});
  b.d=((Math.round(Math.atan2(p.x-b.x,p.z-b.z)/(PI/2))+b.r)%4+4)%4;
  b.a=b.d*PI/2;
  if(!full(i,k,m.l,y0))return'Needs a full room';
  let lo=m.l,hi=m.l;
  while(full(i,k,lo-1,y0))lo--;
  while(full(i,k,hi+1,y0))hi++;
  b.l=lo;
  if(lo==hi)return'Build a room above this one first';
  if(SKYP(m.t)&&SKYP(m.t).grand>=0)return'The dome has its own elevator';
  for(let l=lo;l<=hi;l++){
    if(l<hi&&linkAt(i,k,l,y0))return'There is already a way up here';
    const y=y0+l*LV;
    if(base.it.some(o=>!o.link&&!ITEMS[o.t].flat&&!ITEMS[o.t].wall&&Math.abs(o.y-y)<.3&&Math.hypot(o.x-b.x,o.z-b.z)<1.35+Math.min(ITEMS[o.t].w,ITEMS[o.t].d)/2))return`Move the furniture on floor ${l-lo+1} first`
  }
  if(Math.hypot(p.x-b.x,p.z-b.z)<1.5)return'Back up a little';
  return''
}

/* ---- furniture for a whole floor at once. A theme is a list of corners: what stands in each, seen from the elevator.
   [what, across, further out, turn, what grows]. The middle of a corner is `r` from the middle of the floor ---- */
const H=PI/2,BED=[['bunk',0,1,PI],['nights',1.05,1.75,PI],['rug',0,-.6,0],['monst',-1.75,1,0],['armch',1.75,.1,-H]],
  BUNKS=[['bunks',-.85,1.1,PI],['bunks',.85,1.1,PI],['rug',0,-.6,0],['snake',2,.9,0]],
  TELLY=[['sofa',0,-1.15,0],['rug2',0,.35,0],['coffee',0,.3,0],['tv',0,1.75,PI],['armch',-1.7,.5,H],['monst',1.75,1.2,0]],
  SOFA=[['sofa',0,-1.15,0],['rug2',0,.35,0],['coffee',0,.3,0],['armch',-1.7,.7,H],['monst',1.75,1.2,0],['lampf',-1.75,-.7,0]],
  TABLE=[['ltable',0,.45,0],['palm',1.9,1.1,0],['snake',-1.9,1.1,0]],DESK=[['desk',-1.05,.1,0],['desk',1.05,.1,0],['shelf',0,2,PI],['snake',-1.5,1.75,0]],
  MEET=[['rug2',0,.2,0],['ltable',0,.2,0],['fern',1.9,1.2,0],['snake',-1.9,1.2,0]],
  CAFE=[['table',-.1,.9,0],['table',0,-.9,0],['fern',1.75,.9,0]],
  GREEN=[['bedgrow',-1.15,-.3,0,'tomato'],['bedgrow',1.15,-.3,0,'wheat'],['bedgrow',-1.15,.95,0,'corn'],['bedgrow',1.15,.95,0,'tomato'],['ftree',0,2,0,'orange']];
// the movie theater: a screen by the glass with two rows, the snack bar, and where you buy a ticket
const FILM=[['cscreen',0,1.4,PI],['cseats',0,-.4,0],['cseats',0,-1.55,0]],
  SNACK=[['snack7',0,1.15,PI]],
  LOBBY=[['ticket',0,1.2,PI],['ropes',0,-.4,0],['reels',-1.75,.9,PI+.5],['cposter',1.75,1.1,PI+.35]],
  SNACKW=[['snack1',0,.9,PI],['cposter',-2.35,1.1,PI-.25],['cposter',2.35,1.1,PI+.25]];
// a bathroom for the whole building: showers and toilets side by side, sinks with a mirror, and a hot tub
const SHOWERS=[['shower',-1.25,1,PI],['shower',0,1.15,PI],['shower',1.25,1,PI],['rug',0,-.75,0]],
  TOILETS=[['wc',-1.2,1.1,PI],['wc',0,1.25,PI],['wc',1.2,1.1,PI],['snake',2.15,.7,0]],
  SINKS=[['basin',-.75,1.2,PI],['basin',.75,1.2,PI],['towels',2.05,.85,PI-.3],['rug',0,-.3,0],['fern',-2.05,.7,0]];
// the pool: somewhere to lie, somewhere hot, somewhere to be watched from
const DECK=[['lounge',-.85,1,PI],['parasol',0,1.2,0],['lounge',.85,1,PI],['table',0,-.95,.4],['fern',1.9,.8,0]],
  SPA=[['hottub',0,.7,PI],['parasol',-1.95,.3,0],['towels',1.8,.9,PI-.3]],
  POOLS=[['pool',0,-.05,0],['guard',-3.42,.4,H]],
  CABANA=[['cabana',0,1,PI],['parasol',-2.1,.8,0],['palm',2.1,1,0]],
  SUN=[['lounge',-.85,1,PI],['parasol',0,1.2,0],['lounge',.85,1,PI],['fern',2,1,0],['snake',-2,1,0]],
  FLOATS=[['floats',-1.1,1.4,PI],['parasol',1,1.1,PI],['towels',2.4,1.1,PI+.2]],
  // on a wide floor one pool goes round the elevator, with the lifeguard at its edge
  BIGPOOL=[['upool',0,0,0],['guard',5.4,5.4,PI+PI/4]],
  WETW=[['wet1',0,.8,PI],['palm',-2.4,1,0],['palm',2.4,1,0]];
/* Where there is room, one big theater with rows of seats and a carpet between them. [what, x, z, turn] in the building's own space.
   The second list says what goes in the other places round the floor */
function THEATER(m){
  const L=[],rows=(at,side,put)=>{for(const a of at)for(const b of side)L.push(['cseats',...put(a,b)])};
  if(m.t=='long'){
    L.push(['cbig',7.5,0,-H],['carpet',3.6,0,H],['rugstar',-6.2,0,0]);
    rows([4.7,3.4,2.1],[-1.95,1.95],(a,b)=>[a,b,H]);
    return[L,{2:SNACK,3:LOBBY}]
  }
  if(m.t=='oval'){
    L.push(['cbig',14.8,0,-H],['carpet',9,-1.8,H],['carpet',9,1.8,H],['rugstar',-6.6,0,0],['borne',-6.6,0,-H],['pwall',3.7,4.3,H],['pwall',3.7,-4.3,H]);
    rows([11.6,10.3,9,7.7,6.4],[-3.6,0,3.6],(a,b)=>[a,b,H]);
    return[L,{0:SOFA,3:SOFA,4:CAFE,5:LOBBY,6:SNACKW,7:CAFE}]
  }
  if(m.t!='wide')return null;
  L.push(['cbig',0,10.3,PI],['carpet',-1.8,5.25,0],['carpet',1.8,5.25,0],['rugstar',0,-6.4,0],['borne',0,-6.4,PI],['pwall',-4.6,1.1,0],['pwall',4.6,1.1,0]);
  rows([7.2,5.9,4.6,3.3],[-3.6,0,3.6],(a,b)=>[b,a,0]);
  return[L,{1:SOFA,2:CAFE,3:SNACKW,4:LOBBY,5:SOFA,6:CAFE}]
}
// a theme: its name, its four corners, and sometimes a plan of its own for the bigger floors
const THEME={
  homes:['Homes',[BED,SOFA,BED,BED]],
  bunks:['Bunk rooms',[BUNKS,SOFA,BUNKS,BUNKS]], // four times the beds of a floor of homes, for a city that grows
  lounge:['Lounge',[SOFA,[['tank',0,1.6,PI],['rug2',0,.2,0],['armch',-1.1,-.7,.5],['armch',1.1,-.7,-.5],['palm',-1.8,1,0]],TELLY,CAFE]],
  canteen:['Canteen',[[['food7',0,1.15,PI]],TABLE,TABLE,TABLE]],
  bar:['Bar',[[['bar7',0,1.15,PI]],SOFA,CAFE,[['juke',0,1.5,PI],['table',-1.3,.2,.4],['table',1.3,.2,-.4],['fern',1.9,1.2,0]]]],
  garden:['Garden',[GREEN,GREEN,GREEN,GREEN]],
  bath:['Bathrooms',[SHOWERS,SINKS,TOILETS,[['hottub',0,.7,PI],['towels',1.8,.9,PI-.3],['palm',-1.9,.7,0]]]],
  office:['Offices',[DESK,SOFA,DESK,MEET]],
  gym:['Gym',[[['tread',-1.1,.5,0],['tread',0,.5,0],['tread',1.1,.5,0]],[['pbag',-.9,.5,0],['pbag',.9,.5,0],['dumb',0,1.9,PI]],TELLY,[['dumb',0,1.7,PI],['pbag',0,0,0],['towels',1.5,.9,PI]]]],
  cinema:['Movie theater',[FILM,SNACK,FILM,LOBBY],THEATER],
  // on a wide floor: one big pool in the middle, then the ring of eight by the glass
  pool:['Swimming pool',[POOLS,[['wet7',0,1.15,PI]],SPA,DECK],null,{own:BIGPOOL,ring:[CABANA,SUN,FLOATS,CABANA,WETW,SUN,CABANA,SUN]}],
  flats:['Apartments',[]],
  shops:['Shops',[[['clothes7',0,1.15,PI]],[['books7',0,1.15,PI]],[['flowers7',0,1.15,PI]],CAFE]]
};
const MARKET=[
  [['flowers1',0,1.5,PI]],[['table',-1.3,.9,.3],['table',1.3,.9,-.3],['table',0,-.7,0]],[['books1',0,1.5,PI]],
  [['sofa',0,-.9,0],['rug2',0,.5,0],['coffee',0,.4,0],['monst',1.8,1.2,0],['monst',-1.8,1.2,0]],[['sofa',0,-.9,0],['rug2',0,.5,0],['coffee',0,.4,0],['palm',1.8,1.2,0],['palm',-1.8,1.2,0]],
  [['ltable',0,.6,0],['snake',-1.8,1,0]],[['clothes1',0,1.5,PI]],[['table',-1.3,.9,.3],['table',1.3,.9,-.3],['fern',0,1.4,0]]];
const VIEW=[[['sofa',0,.05,0],['monst',1.7,.3,0]],[['lounge',-.55,.1,0],['lounge',.55,.1,0],['fern',1.5,.5,0]],[['table',0,.1,0],['palm',1.6,.3,0]]];
// what to try on a slim floor, best first. The second only goes in when there was no room for the first
const SLIM={bar7:['bar3','barc'],clothes7:['clothes1','shclo'],books7:['books1','shgift'],flowers7:['flowers1','shflo'],food7:['food1','kitchen'],snack7:['snack1','popc'],wet7:['wet1','lounge'],pool:['pool','hottub']};
// everything a theme puts on this floor: [piece, what, x, z, turn, crop]
function layout(m,id){
  const s=SKYP(m.t),L=[],put=(o,ang,r,u0,list)=>{
    for(const[t,a,b,q,crop]of list){
      const at=R=>world(o,u0+S1(ang)*R+C1(ang)*a,C1(ang)*R-S1(ang)*a);
      let R=r+b,[x,z]=at(R);
      // a parasol moves in until its top is clear of the glass
      for(let n=0;n<14&&!roomy(o,ITEMS[t],x,z);n++)[x,z]=at(R-=.1);
      L.push([o,t,x,z,ang+q+(o.r%2?H:0),crop||0])
    }
  };
  if(s.grand===0){
    MARKET.forEach((c,i)=>put(m,(i+.5)*PI/4,8.9,0,c));
    (m.parts||[]).forEach((p,n)=>{for(let i=0;i<12;i++)put(p,(i+.5)*PI/6,10.3,0,VIEW[(i+n)%3])});
    return L
  }
  if(HOMES.planOf(m.t,id)){
    for(const[t,u,v,q,up]of HOMES.things(HOMES.planOf(m.t,id))){
      const[x,z]=world(m,u,v);
      L.push([m,t,x,z,q+(m.r%2?H:0),0,up])
    }
    return L
  }
  const big=s.cut,W=big&&THEME[id][3],Q=THEME[id][1],[own1,free]=W?[W.own,W.ring]:THEME[id][2]?.(m)||[[],null];
  for(const[t,u,v,q]of own1){const[x,z]=world(m,u,v);L.push([m,t,x,z,q+(m.r%2?H:0),0])}
  // a wide floor has a ring of eight more places outside the first four
  if(big)for(let i=0;i<8;i++)if(!free||free[i]){
    // on a longer floor they stand further out at the ends
    const a=(i+.5)*H/2;
    put(m,a,s.rad?s.rad(a)-3:9.3,0,free?free[i]:built(Q[i%4])?[SOFA,CAFE][i>>2]:Q[i%4])
  }
  if(!(big&&free))Q.forEach((c,i)=>{
    if(free&&!free[i])return;
    if(free)c=free[i];
    const a=PI/4+i*H;
    // slimmer towers draw everything in a little
    const r=4.45-(s.rad?(s.R-s.rad(a,nth(m)))*.75:0);
    if(s.rad){
      // the curved bar and shop only fit a round floor. A slim one gets the narrow one, back against the glass
      const glass=Math.min(...[-.25,0,.25].map(q=>s.rad(a+q,nth(m))))-.5;
      // so does the screen in a theater, or there would be seats and no film
      c=c.map(q=>q[0]=='cscreen'?[q[0],q[1],Math.min(q[2],Math.sqrt(glass*glass-3.2)-.4-r),q[3]]:q);
      c=c.flatMap(q=>SLIM[q[0]]?SLIM[q[0]].map(t=>[t,0,ITEMS[t].built?Math.sqrt(glass*glass-3)-ITEMS[t].d/2-r:.4,PI]):[q])
    }
    put(m,a,r,i<2?s.a:-s.a,c)
  });
  if(s.X&&!free)for(const e of[1,-1])put(m,e*H,8.7,0,built(Q[e>0?1:3])?CAFE:Q[e>0?1:3]);
  if(s.a&&!free)for(const e of[0,1])put(m,e*PI,4.6,0,e?[['monst',0,.6,0],['rug2',0,-1.2,0]]:[['palm',-.4,.6,0],['fern',.4,.9,0]]);
  return L
}
const S1=Math.sin,C1=Math.cos;
const built=c=>c.some(q=>ITEMS[q[0]].built);
function clearFor(m,t,x,z,r,more=[]){
  // on a wall: only another thing hanging there is in the way
  if(ITEMS[t].wall)return!base.it.some(o=>ITEMS[o.t].wall&&Math.abs(o.y-m.y0-m.l*LV-1.5)<1.4&&Math.hypot(o.x-x,o.z-z)<1);
  const d=ITEMS[t],me={t,x,z,r},y=m.y0+m.l*LV,pts=(o,n=2)=>{
    const e=ITEMS[o.t],c=C1(o.r),s=S1(o.r),P=[];
    // a built-in bar or shop is not a plain box
    if(e.pts)return e.pts.map(([u,v])=>[o.x+u*c+v*s,o.z-u*s+v*c]);
    for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const u=a/n*e.w*.48,v=b/n*e.d*.48;P.push([o.x+u*c+v*s,o.z-u*s+v*c])}
    return P
  },P=pts(me);
  if(P.some(([a,b])=>!floor(m,a,b,d.flat?.3:.36)||m.plan&&!d.flat&&HOMES.hit(m,...own(m,a,b),0)||lifts().some(q=>Math.hypot(q.x-a,q.z-b)<(d.flat?1.45:1.7)&&y>q.y-1&&y<q.y0+(q.hi+1)*LV+1)))return false;
  if(!d.flat&&P.some(([a,b])=>ports(m).some(p=>Math.hypot(p.x-a,p.z-b)<1.25)))return false;
  if(D.dry&&!d.flat&&Math.abs(D.feet-y)<1&&inRect(me,D.p.x,D.p.z,.35))return false;
  return![...base.it,...more].some(o=>!o.link&&Math.abs(o.y-y)<1&&!ITEMS[o.t].wall&&!ITEMS[o.t].small&&!!ITEMS[o.t].flat==!!d.flat&&Math.hypot(o.x-x,o.z-z)<Math.max(6,(d.w+ITEMS[o.t].w)/2+1)&&(P.some(([a,b])=>inRect(o,a,b))||pts(o).some(([a,b])=>inRect(me,a,b))))
}
// what a floor can be. Some plans need a wide one
const uses=m=>Object.keys(THEME).filter(id=>!HOMES.planned(id)||HOMES.planOf(m.t,id));
// inner walls only go up on an empty floor
const crowded=m=>base.it.some(q=>!q.out&&!q.link&&!ITEMS[q.t].fixed&&Math.abs(q.y-m.y0-m.l*LV)<3&&q.y>=m.y0+m.l*LV-.1&&cellAt(q.x,q.y+.3,q.z)?.m==m);
// a floor you fill gets empty beds. The finished city's are `grown`
function fill(m,id,grown){
  let n=0,left=0;
  const plan=HOMES.planOf(m.t,id);
  if(plan&&m.plan!=plan){
    if(crowded(m))return[0,0];
    m.plan=plan;
    refreshBase()
  }
  if(THEME[id])m.use=id;
  // homes and bathrooms start with frosted windows, for some privacy
  if((id=='homes'||id=='bunks'||id=='bath')&&!m.glass){
    m.glass='frost';
    refreshBase()
  }
  for(const[o,t,x,z,r,crop,up]of layout(m,id)){
    if(!clearFor(o,t,x,z,r))continue;
    if(short(t)){left++;continue}
    pay(t,1);
    addItem({t,x,z,y:o.y0+o.l*LV+(up||0),r,out:0,crop:grown?crop:0,age:grown&&crop?CROPS[crop].time*.7:0});
    n++
  }
  return[n,left]
}
// what filling it with this theme would put down now, to show the price first
function planned(m,id){
  const plan=HOMES.planOf(m.t,id),was=m.plan,L=[];
  if(plan)m.plan=plan;
  for(const[o,t,x,z,r,,up]of layout(m,id))if(clearFor(o,t,x,z,r,L))L.push({t,x,z,y:o.y0+o.l*LV+(up||0),r});
  if(was)m.plan=was;else delete m.plan;
  return L
}
// the windows of a whole floor. Free, and you can change your mind
const GLASS={clear:'Clear glass',frost:'Frosted glass',tall:'Solid walls with tall windows',port:'Solid walls with portholes'};
function windows(m){
  unlock();
  D.card={sky:m};
  card('Windows','For this whole floor. It costs nothing, and you can change it whenever you like.',[
    ...Object.keys(GLASS).map(id=>[id=='clear'&&m.plan?'Frosted bedrooms, clear living rooms':GLASS[id],()=>{
      m.glass=id;
      SOUND.place();
      after()
    },(m.glass||'clear')==id?'on':'go']),
    ['Back',()=>{closeCard();lock()}]
  ])
}
// the piece on the porthole of each theme, in the row of styles (FURNISH.show)
const THEMEPIC={homes:'bunk',bunks:'bunks',lounge:'tank',canteen:'food7',bar:'bar7',garden:'ftree',bath:'shower',office:'desk',gym:'tread',cinema:'cseats',pool:'hottub',flats:'kfrid',shops:'clothes7',plaza:'table'};
function themes(m){
  const A=SKYP(m.t).grand===0?[['Shops, tables and seats','plaza']]:uses(m).map(k=>[THEME[k][0],k]);
  const see=i=>{
    const[n,id]=A[i],plan=HOMES.planOf(m.t,id);
    if(HOMES.planned(id)&&m.plan!=plan&&crowded(m))return say('Apartments need an empty floor. Take the furniture out first');
    const inner=plan&&m.plan!=plan,L=planned(m,id);
    FURNISH.show({n,L,at:i,styles:A.map(([n,id],i)=>[n,THEMEPIC[id],()=>see(i)]),note:inner?'The inner walls come with it.':'',build(){
      const[k,left]=fill(m,id);
      if(k)SOUND.place();
      save();
      say(k?`${k} pieces placed${left?`. Not enough materials for ${left} more`:''}`:left?'Not enough materials for this':'There is no room left on this floor')
    }})
  };
  const first=A.findIndex(([,id])=>!(HOMES.planned(id)&&m.plan!=HOMES.planOf(m.t,id)&&crowded(m)));
  if(first<0)return say('Apartments need an empty floor. Take the furniture out first');
  see(first)
}

/* ---- rides ---- */
const levelOf=(q,y)=>clamp(Math.round((y-q.y0)/LV),q.lo,q.hi);
const doorOf=q=>[q.x+DX[q.d]*(LIFT+.62),q.z+DZ[q.d]*(LIFT+.62)];
function go(q,L){
  const a=levelOf(q,D.feet),n=Math.abs(L-a),[x,z]=doorOf(q);
  if(!n)return;
  // in the dark a little battery still takes you down, so nobody is ever stuck upstairs
  if(!POWER.on(at3(q.i,q.k,q.lo,q.y0))){
    if(L>a)return say('The elevator has no power. It can only go down');
    say('No power. Going down on the battery')
  }
  SOUND.door();
  D.v.set(0,0,0);
  D.look=null;
  D.climb={t:0,T:1.5+n*.75,dn:L<a,y0:q.y0+Math.min(a,L)*LV,y1:q.y0+Math.max(a,L)*LV,lx:q.x,lz:q.z,x:q.x,z:q.z,lift:q,from:{x:D.p.x,z:D.p.z},to:{x,z},
    end(){D.p.x=x;D.p.z=z;SOUND.door()}}
}
const floorName=(q,l)=>(l==q.lo?'Ground floor':`Floor ${l-q.lo+1}`)+(THEME[at3(q.i,q.k,l,q.y0)?.use]?': '+THEME[at3(q.i,q.k,l,q.y0).use][0]:'');
function ask(q){
  const a=levelOf(q,D.feet),m=at3(q.i,q.k,a,q.y0),more=m&&stacks(m.t);
  if(q.hi-q.lo==1&&!more)return go(q,a==q.lo?q.hi:q.lo);
  unlock();
  D.card={sky:q};
  card('Elevator',q.lo==q.hi?'Only one floor so far.':'Where to?',[
    ...Array.from({length:q.hi-q.lo+1},(_,n)=>q.hi-n).map(l=>[floorName(q,l)+(l==a?' (here)':''),()=>{closeCard();lock();go(q,l)},l==a?'on':'go']),
    ...more?[['Add a floor on top',()=>{closeCard();raise(m)}]]:[],
    ['Close',()=>{closeCard();lock()}]
  ]);
  panel(q,a)
}
/* makes the card look like the panel of a real elevator: a lit display with the floor you are on, and a round steel button with a label
   for each floor. The words on the buttons stay the same (css/metal.css, .elevator) */
function panel(q,a){
  const c=$('card'),B=[...c.querySelectorAll('button')],R=c.querySelector('.row'),name=l=>l==q.lo?'G':String(l-q.lo+1),
    el=(t,k,w)=>{const e=document.createElement(t);e.className=k;e.textContent=w;return e},
    show=l=>{
      num.textContent=name(l);
      way.textContent=l>a?'\u25b2':l<a?'\u25bc':'';
      what.textContent=l==a?'You are here':floorName(q,l).replace(/^.*: /,'')
    },
    top=el('div','at',''),way=el('i','',''),num=el('b','',''),what=el('span','',''),keys=el('div','keys','');
  c.classList.add('elevator');
  top.append(way,num,what);
  for(let l=q.hi,i=0;l>=q.lo;l--,i++){
    const b=B[i],[f,use]=floorName(q,l).split(': ');
    b.dataset.n=name(l);
    b.replaceChildren(el('b','',use||f),el('small','',use?f:''));
    b.setAttribute('aria-label',b.title=floorName(q,l)+(l==a?' (here)':''));
    b.onpointerenter=b.onfocus=()=>show(l);
    b.onpointerleave=b.onblur=()=>show(a);
    keys.append(b)
  }
  if(q.hi-q.lo>5)keys.classList.add('two-up');
  show(a);
  R.before(top,keys)
}
NEAR.L.push(()=>{
  if(!D.dry||D.climb||D.sit)return null;
  let b=null;
  for(const q of lifts()){
    const more=stacks(at3(q.i,q.k,q.lo,q.y0)?.t);
    if(q.lo==q.hi&&!more||Math.hypot(q.x-D.p.x,q.z-D.p.z)>3||D.feet<q.y-1||D.feet>q.y0+q.hi*LV+1)continue;
    const v=NEAR.score(q.x,D.feet+1.2,q.z,3);
    if(v>0&&(!b||v>b.v))b={v,n:more||q.hi-q.lo>1?'Elevator':levelOf(q,D.feet)==q.lo?'Elevator up':'Elevator down',f:()=>ask(q)}
  }
  return b
});
/* a colonist's ride: true when they are out on the other floor. to.lift is the elevator, to.y the floor */
// up to four share a cab when they go the same way. Whoever has waited longest calls it.
// Far from you nobody waits for a cab: they ride on their own, and the cab stays where it is
const CAB=[[0,0],[.42,.3],[-.42,.3],[0,-.45]];
const turn=(c,yaw,dt)=>{c.yaw+=angle(yaw-c.yaw)*Math.min(1,dt*7)};
// a few steps at walking speed. True when they are there. Their legs move by themselves (`steps` in colony.js)
function strollTo(c,x,z,dt){
  const dx=x-c.p.x,dz=z-c.p.z,d=Math.hypot(dx,dz),s=Math.min(d,COLONY.TUNE.walk*dt);
  c.pose='walk';
  if(d<.01)return true;
  c.p.x+=dx/d*s;
  c.p.z+=dz/d*s;
  turn(c,Math.atan2(dx,dz),dt);
  return d-s<.01
}
function ride1(c,to,dt){
  const q=to.lift,[x,z]=doorOf(q),r=c.ride||(c.ride={wait:0}),up=Math.sign(to.y-c.p.y);
  c.speed=0;
  c.pose='stand';
  if(!r.in)turn(c,Math.atan2(q.x-c.p.x,q.z-c.p.z),dt);
  if(!r.in){
    const seen=D.on&&Math.hypot(D.p.x-x,D.p.z-z)<45;
    r.q=q;
    r.wait+=dt;
    if(seen){
      const all=COLONY.L.filter(o=>o!=c&&o.ride&&o.ride.q==q),aboard=all.filter(o=>o.ride.in&&!o.ride.alone);
      if(aboard.length){
        // step in with them while they are still boarding
        if(aboard.length>=CAB.length||aboard.some(o=>o.ride.in!=1||o.ride.up!=up||Math.abs(o.p.y-c.p.y)>.1))return false;
        r.at=CAB.findIndex((_,n)=>!aboard.some(o=>o.ride.at==n))
      }else{
        if(all.some(o=>!o.ride.in&&o.ride.wait>r.wait&&o.ride.wait<60))return false;
        q.call={y:c.p.y,by:c};
        r.come=(r.come||0)+dt;
        if(Math.abs(q.y+q.at-c.p.y)>.1&&r.come<9)return false;
        r.at=0
      }
    }else{r.alone=true;r.at=0}
    r.up=up;
    r.in=1;
    // from here on they go exactly where this says, without leaning aside (manners.js)
    c.p.x+=c.off.x;
    c.p.z+=c.off.z;
    c.off.x=c.off.z=0;
    // from beside the door they go to the middle of it first, not through the glass
    r.door=Math.hypot(c.p.x-x,c.p.z-z)>.3
  }
  const X=q.x+CAB[r.at][0],Z=q.z+CAB[r.at][1];
  if(r.in==1){
    if(r.door)r.door=!strollTo(c,x,z,dt);
    else if(strollTo(c,X,Z,dt))r.in=2;
    return false
  }
  if(r.in==2){
    // round to face the door again
    turn(c,Math.atan2(x-X,z-Z),dt);
    c.pose=Math.abs(angle(Math.atan2(x-X,z-Z)-c.yaw))>.15?'walk':'stand';
    // the cab leaves when everybody is in
    if(!r.alone&&!r.off&&COLONY.L.some(o=>o!=c&&o.ride&&o.ride.q==q&&o.ride.in==1&&!o.ride.alone))return false;
    r.off=true;
    const s=Math.sign(to.y-c.p.y)*2.6*dt;
    c.p.y=Math.abs(to.y-c.p.y)<=Math.abs(s)?to.y:c.p.y+s;
    if(!r.alone)q.call={y:c.p.y,by:c,now:1};
    if(c.p.y==to.y)r.in=3
    return false
  }
  if(!strollTo(c,x,z,dt))return false;
  c.ride=null;
  return true
}
function step(dt){
  for(const q of lifts()){
    if(q.lo==q.hi)continue;
    const top=(q.hi-q.lo)*LV;
    if(D.climb&&D.climb.lift==q){q.at=clamp(D.p.y-EYE-q.y,0,top);q.call=null}
    else{
      if(q.call&&q.call.by&&!q.call.by.ride)q.call=null;
      // it comes to the floor you are waiting on
      const me=D.on&&D.dry&&Math.hypot(D.p.x-q.x,D.p.z-q.z)<6&&D.feet>q.y-1&&D.feet<q.y+top+1,y=q.call?q.call.y-q.y:me?levelOf(q,D.feet)*LV+q.y0-q.y:null;
      if(y==null)continue;
      if(q.call&&q.call.now)q.at=y;else q.at+=clamp(y-q.at,-4*dt,4*dt)
    }
    q.g.position.y=q.y+q.at
  }
}
/* ---- long bridges in the air: corridors upstairs need no legs when a building holds them close by ---- */
function held(m){
  const seen=new Set([m]);
  let Q=[m];
  for(let n=0;n<4;n++){
    const N=[];
    for(const q of Q)for(const[i,k]of cellsOf(q))for(let d=0;d<4;d++){
      const o=mateOf(q,i,k,d);
      if(!o||seen.has(o))continue;
      if(!HALL(o.t))return true;
      seen.add(o);
      N.push(o)
    }
    Q=N
  }
  return false
}
// the build list picture of the dome shows the tree
// and the ghost you place shows all three floors
function sample(g,t,ghost){
  if(t!='grand')return;
  if(ghost)for(const[n,q]of GRAND.slice(1).entries()){
    const m={t:q,i:0,k:0,l:0,r:0,w:{}},L=cellsOf(m),has=(i,k)=>L.some(c=>c[0]==i&&c[1]==k),o=build(kitB(ROOMS.buildModule({
      t:q,r:0,i:0,k:0,l:n+1,
      cells:L.map(([i,k])=>({x:i-2,z:k-2,e:[0,1,2,3].map(d=>has(i+DX[d],k+DZ[d])?'open':'pano'),hu:0,hd:0,top:false,legs:false}))
    })));
    o.position.y=(n+1)*LV;
    g.add(o)
  }
  const o=itemG('bigtree');
  o.position.set(GARDEN[0],0,GARDEN[1]);
  g.add(o)
}
return{gap:(m,x,z)=>out(m,...own(m,x,z)),inWall,roomy,lane,THEME,GLASS,windows,fill,planned,themes,port,ports,face,solid,stand,holds,bowl,water,fit,spans,liftAt,lifts,isLift,fits,tall,topOf,grow,raise,above,spec,stacks,walls,furnish,aimLift,go,ask,levelOf,doorOf,ride:ride1,step,held,sample,mid,own,post,world,has}
})();
