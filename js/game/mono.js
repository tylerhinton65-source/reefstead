/* ---------- Monorail stations as part of your base, tracks you lay yourself, and riding from base to base ----------
   Survival only. A station is two base pieces: `stop`, the hall that rooms and corridors join, and `plat`, the platform two storeys
   up, which `fit` adds and removes by itself. `link` keeps the matching building in city.b (b.m is the hall), because tracks, power
   and saves work with buildings. The models are in js/station.js.
   Tracks run along the two long sides of a platform. Each end of each side is one of four places (`slot`) a track can leave from. */
const MONO=(()=>{
const {UP,RAIL,HALF,LIFT,R:LR,SEATS}=STATIONKIT,
  LEAD=17,            // a track runs straight this far from the middle before it turns
  RISE=2.6,           // seconds in the elevator
  PRICE=[1/8,1/5];    // iron and sand for a metre of track
let wait=0,clockT=0,trip=null,rode=0,hinted=0,told=false,fixed=0;
const stops=()=>base.m.filter(m=>m.t=='stop');
const stations=()=>city.b.filter(b=>b.t=='station');
const mid=m=>{const[w,d]=dims(m.t,m.r);return[(m.i+(w-1)/2)*CE,(m.k+(d-1)/2)*CE]};
const sideOf=(m,x,z)=>m.r%2?[-z,x]:[x,z];                 // from the world to along (second) and across (first) the station
const world=(m,a,l)=>m.r%2?[l,-a]:[a,l];                  // and back
const near=(p,q)=>Math.abs(p-q)<.05;

/* ---- the pieces that belong together ---- */
const partOf=(m,p)=>p.t=='plat'&&p.i==m.i&&p.k==m.k&&p.r%2==m.r%2&&near(p.y0,m.y0)&&p.l==m.l+2;
function fit(){
  if(!G.story)return;
  const S=stops(),mine=new Set;
  for(const m of S){
    let p=m.up&&base.m.includes(m.up)?m.up:base.m.find(q=>partOf(m,q)&&!mine.has(q));
    if(!p)base.m.push(p={t:'plat',w:{},old:m.old||0,o2:m.o2});
    if(!partOf(m,p)){Object.assign(p,{i:m.i,k:m.k,l:m.l+2,y0:m.y0,r:m.r%2});p.j=''}
    p.w={};
    m.up=p;
    mine.add(p)
  }
  for(const p of base.m.filter(q=>q.t=='plat'&&!mine.has(q))){
    if(p.g){scene.remove(p.g);freeB(p.B)}
    base.m.splice(base.m.indexOf(p),1)
  }
}
// the upper storey of the hall fills its squares, but nothing can join it there
function fill(map){
  for(const m of stops())for(const[i,k]of cellsOf(m))map.set(key(i,k,m.l+1),{t:'stop',i:m.i,k:m.k,l:m.l+1,r:m.r,y0:m.y0,w:{},todo:1,of:m})
}
const whole=m=>m&&m.main?m.main:m&&m.t=='plat'?base.m.find(q=>q.up==m)||m:m;
const upper=m=>m.t=='stop'||m.t=='grand';                                // it brings its own rooms above

/* ---- the building that goes with it ---- */
BK.stop={a:null,d:[]};
{
  const k=new Kit;
  k.sp(.01,0,UP+3,0,GRY,0,1,1,1,4);
  Object.assign(BK.stop,bakeKit(k));
  const q=new Kit;
  STATIONKIT.lift(q);
  BK.stop.d=[{B:bakeKit(q),d:{at:[LIFT[0],0,LIFT[1]],an(){}}}];
  // furniture, each piece by itself, so that one can stay away where you put something of your own
  for(const f of HALLKIT.PARTS){
    const h=new Kit;
    h.indoor=true;
    f.mk(h);
    BK.stop.d.push({B:bakeKit(h),d:{at:[0,0,0],an(){}}})
  }
}
function dress(b,m){
  scene.remove(b.g);
  b.g=model('stop');
  b.g.traverse(o=>o.userData.b=b);
  b.g.userData.an.slice(1).forEach(([o])=>o.traverse(q=>q.castShadow=false));
  scene.add(b.g);
  b.m=m;
  m.b=b;
  seatIt(b)
}
function seatIt(b){
  const m=b.m,[x,z]=mid(m);
  Object.assign(b,{x,z,y:m.y0+m.l*LV,r:m.r%2*PI/2,age:9});
  b.at=[x,b.y,z,m.r%2].join();
  b.g.scale.set(1,1,1);
  b.g.position.set(x,b.y,z);
  b.g.rotation.y=b.r
}
// a piece of the station's own furniture gives way to yours
function tidy(b){
  const parts=b.g.userData.an,close=b.g.position.distanceTo(cam.position)<55*closer();
  HALLKIT.PARTS.forEach((f,i)=>{
    const o=parts[i+1][0];
    o.visible=close; // too small to see from further away
    if(!f.box)return;
    const[x,z,w,d]=f.box,y=b.y+(f.up?UP:0);
    o.userData.gone=base.it.some(t=>{
      const I=ITEMS[t.t];
      if(I.wall||I.flat||Math.abs(t.y-y)>1||Math.hypot(t.x-b.x,t.z-b.z)>13)return false;
      const[a,l]=sideOf(b.m,t.x-b.x,t.z-b.z),q=Math.round((t.r-b.r)/(Math.PI/2))%2;
      return Math.abs(a-x)<w+(q?I.d:I.w)/2-.05&&Math.abs(l-z)<d+(q?I.w:I.d)/2-.05
    });
    if(o.userData.gone)o.visible=false
  })
}
const lines=b=>city.l.filter(l=>l.a==b||l.b==b).map(l=>({l,to:l.a==b?l.b:l.a}));
// the same track again, after a station moved
function relay(b){
  for(const{l}of lines(b)){
    const paid=l.paid;
    dropL(l);
    const n=addL(l.a,l.b);
    if(n)n.paid=paid;else{refund(paid);say('One track had no clear way any more and was taken up. You got its iron and sand back')}
  }
}
function link(){
  for(const m of stops()){
    const b=m.b;
    if(!b||!city.b.includes(b)){
      const[x,z]=mid(m);
      dress(addB('station',x,z,m.r%2*PI/2,0,false),m);
      if(told)fresh(m.b);
      tick()
    }
    else if(b.at!=[...mid(m).slice(0,1),m.y0+m.l*LV,mid(m)[1],m.r%2].join()){seatIt(b);relay(b)}
  }
  for(const b of stations())if(b.m&&!base.m.includes(b.m)){
    for(const{l}of lines(b))refund(l.paid);
    dropB(b);
    tick()
  }
  for(const m of stops())if(m.b)tidy(m.b);
  told=true
}
const fresh=b=>say(!open(b.m)?'Your station is ready. Join it to your rooms with corridors, or give it a hatch of its own':
  stations().length>1?`Your station is ready. Go up to the platform to connect a track to ${name(others(b)[0])}`:'Your station is ready. The elevator goes up to the platform');

/* ---- stations from before they had a hall: set them on the nearest squares and give them one ---- */
function adopt(L){
  if(!G.story)return;
  for(const b of L){
    if(!b||b.t!='station'||b.m)continue;
    const own=stops().find(m=>!m.b&&Math.hypot(mid(m)[0]-b.x,mid(m)[1]-b.z)<1);
    if(own){dress(b,own);continue}
    let best=null,bv=1e9;
    const r0=Math.abs(Math.sin(b.r))>.72?1:0,rest=city.b.splice(city.b.indexOf(b),1);
    for(const r of[r0,1-r0]){
      const[w,d]=dims('stop',r),I=Math.round(b.x/CE-(w-1)/2),K=Math.round(b.z/CE-(d-1)/2);
      for(let i=-2;i<3;i++)for(let k=-2;k<3;k++){
        const f=fitStruct('stop',I+i,K+k,0,r),v=Math.hypot(i,k)+(r!=r0?.6:0)+(f.lift&&f.lift.length?9:0);
        if((!f.bad||/^Back up/.test(f.bad))&&f.y0!=null&&v<bv){bv=v;best={i:I+i,k:K+k,r,y0:f.y0}}
      }
    }
    if(!best){
      const[w,d]=dims('stop',r0),i=Math.round(b.x/CE-(w-1)/2),k=Math.round(b.z/CE-(d-1)/2);
      let y=-1e9;
      for(let a=0;a<w;a++)for(let c=0;c<d;c++)y=Math.max(y,LEVEL.seat(i+a,k+c)[0]);
      best={i,k,r:r0,y0:y+.68}
    }
    city.b.push(...rest);
    const m={t:'stop',...best,l:0,w:doors('stop',best,1),old:b.old||0};
    base.m.push(m);
    refreshBase();
    dress(b,m);
    fixed++
  }
}
// a new one starts with windows all round and no door, like any room. One from an old save gets a hatch, at the end away from the elevator
function doors(t,m,hatch){
  const w={};
  for(const[i,k]of cellsOf({t,...m}))for(let d=0;d<4;d++)w[i+','+k+','+d]='win';
  if(hatch)w[m.r%2?m.i+2+','+m.k+',1':m.i+','+(m.k+2)+',0']='hatch';
  return w
}

/* ---- room for the trains ---- */
// is this square beside a platform, or just past its end, where trains run?
const lane=(m,i,k)=>{
  const[x,z]=mid(m),[a,l]=sideOf(m,i*CE-x,k*CE-z);
  return Math.abs(a)<CE*1.4&&Math.abs(l)<CE*3.4&&!(Math.abs(a)<1&&Math.abs(l)<CE*1.4)
};
const tall=t=>SKYP(t)?SKY.tall(t):DOME(t)?DOME(t).high:RAMP(t)||t=='quay'?8:t=='stop'?11:PIECES[t]?.high||3.9;
function clash(t,cells,l,y0,r,skip){
  if(t=='stop'){
    if(l)return'A station stands on the seafloor';
    const me={t,i:Math.min(...cells.map(c=>c[0])),k:Math.min(...cells.map(c=>c[1])),r};
    for(const m of base.m)
      if(m!=skip&&whole(m)!=skip&&m.y0+m.l*LV+tall(m.t)>y0+UP-2&&cellsOf(m).some(([i,k])=>lane(me,i,k)))return'Too close to a tall room. The trains need open water on both sides'
  }
  for(const m of stops())
    if(m!=skip&&y0+l*LV+tall(t)>m.y0+UP-2&&cells.some(([i,k])=>lane(m,i,k)))return'Keep this clear for the trains';
  return''
}
const blockedTrack=(g,c)=>[c.a,c.b].some(b=>b.m&&g.L.includes(b.m)); // its own track goes up and down with it

/* ---- where a track leaves a platform. slot: 0 and 1 are the two sides, and 2 is added for the far end ---- */
function berth(b,s){
  if(!b.m)return null;
  const a=(s&1?1:-1)*RAIL,e=s&2?-1:1,at=l=>{const[x,z]=world(b.m,a,l);return{x:b.x+x,z:b.z+z}};
  return{in:at(-e*HALF),out:at(e*HALF),lead:at(e*LEAD),y:b.y+STATIONKIT.BEAM}
}
const usedBy=b=>lines(b).map(({l})=>l.a==b?l.sa:l.sb);
const taken=(b,s)=>b.m&&usedBy(b).includes(s)?1:0;
// all four, the likeliest first
function slots(b,to){
  if(!b.m)return[0];
  const used=usedBy(b),score=s=>{
    const q=berth(b,s),ax=q.lead.x-q.out.x,az=q.lead.z-q.out.z,dx=to.x-q.lead.x,dz=to.z-q.lead.z;
    return Math.hypot(dx,dz)-(ax*dx+az*dz)/(Math.hypot(ax,az)*(Math.hypot(dx,dz)||1))*14
      +(used.includes(s)?400:used.includes(s^2)?60:0)+Math.max(0,H(q.lead.x,q.lead.z)+1.5-q.y)*20
      +(city.b.some(o=>o!=b&&o!=to&&Math.hypot(o.x-q.lead.x,o.z-q.lead.z)<TYPES[o.t].r+3)?200:0)
  };
  return[0,1,2,3].map(s=>[score(s),s]).sort((p,q)=>p[0]-q[0]).map(q=>q[1])
}
// two tracks can share a side. The second train waits outside until the first has left
const shares=(b,l,o)=>o!=l&&(o.a==b?o.sa&1:o.b==b?o.sb&1:-1)==(l.a==b?l.sa&1:l.sb&1);
function held(l,b){
  if(!b.m)return false;
  return city.l.some(o=>shares(b,l,o)&&gap(o,b)<LEAD+HALF+9&&(gap(o,b)<gap(l,b)||o.wait>0&&gap(o,b)<HALF+1))
}

/* ---- names and tracks ---- */
const home=b=>b.m?b.m.hb:b.hb;
function name(b){
  const plain=q=>{const h=home(q);return h&&h.name||''},n=plain(b),L=stations().filter(q=>plain(q)==n),i=L.indexOf(b);
  return n?n+(i?', station '+(i+1):''):'Station '+(stations().indexOf(b)+1)
}
const away=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.z-b.z));
const others=b=>stations().filter(q=>q!=b).sort((p,q)=>away(p,b)-away(q,b));
const cost=(a,b)=>PRICE.map(v=>Math.ceil(away(a,b)*v));
const lack=c=>G.dev?[]:c.map((n,i)=>[n-G.res[RK[i]],RK[i]]).filter(q=>q[0]>0);
const pays=(c,s)=>{if(c&&!(G.dev&&s<0)){c.forEach((n,i)=>G.res[RK[i]]+=n*s);resHud()}};
const refund=c=>pays(c,1);
// a train takes it easy: a new track may only climb so much. Tracks from before this rule stay
const tooSteep=k=>`Too steep for a calm ride. A track may climb ${Math.round(TRACK.STEEP*100)} feet in every 100 feet, and this one would climb ${
  Math.max(Math.round(k*100),Math.round(TRACK.STEEP*100)+1)}. Try stations further apart, or closer to the same height`;
function lay(a,b){
  const c=cost(a,b),no=lack(c);
  if(no.length)return say(`This track needs ${no.map(q=>q[0]+' more '+q[1]).join(' and ')}`);
  const l=addL(a,b,null,null,true);
  if(l&&!l.pts)return say(tooSteep(l.steep));
  if(!l)return say('No clear way through. Try moving one of the stations');
  if(!G.dev){pays(c,-1);l.paid=c}
  SOUND.place();
  say(`Track laid to ${name(b)}. A train is on its way`)
}
function tracks(b){
  const L=others(b).slice(0,4);
  select(null);
  unlock();
  D.card={mono:1};
  card('Tracks from '+name(b),L.length?'Longer tracks cost more. They carry power too, and you get everything back when you take one up.':
    'Build a second station somewhere else first. Then connect the two from here.',[
    ...L.map(o=>{
      const l=city.l.find(l=>l.a==b&&l.b==o||l.b==b&&l.a==o),c=cost(b,o);
      return[l?`Take up the track to ${name(o)}`:`Connect to ${name(o)}, ${toFeet(away(b,o))}: ${c[0]} iron, ${c[1]} sand`,()=>{
        if(l){refund(l.paid);dropL(l);say('Track taken up')}else lay(b,o);
        tick();
        save();
        tracks(b)
      },l?'bad':'']
    }),
    ['Done',()=>{closeCard();lock()}]
  ])
}
// what a station's card offers when you tap it from above
function buttons(b){
  const A=lines(b).slice(0,3).map(({l,to})=>['Ride to '+name(to),()=>board(b,l),'go']);
  A.push(['Tracks',D.on?()=>tracks(b):()=>{mode='link';card('Connect a track','Tap another station to add or remove a track.',[['Done',()=>select(null)]])}]);
  return A
}
function atDoor(b){
  const L=lines(b);
  if(!L.length)return tracks(b);
  unlock();
  D.card={mono:1};
  card('Monorail, '+name(b),'Where to?',[
    ...L.slice(0,4).map(({l,to})=>['Ride to '+name(to),()=>board(b,l),'go']),
    ['Tracks',()=>tracks(b)],
    ['Close',()=>{closeCard();lock()}]
  ])
}
const doorText=b=>{const L=lines(b);return L.length==1?'Ride to '+name(L[0].to):L.length?'Take the train':others(b).length?'Connect a track':'Monorail'};

/* ---- riding from one station to the other ---- */
/* When does the train of this track stand at b? In seconds, 0 when it is there, null when nobody can tell. A copy of the train is
   driven ahead by the same rules as the real one (trainGo) */
function eta(l,b){
  if(!POWER.on(l.a)||TRAIN.drives(l))return null;
  if(parked(l,b))return 0;
  const q={s:l.s,v:l.v,d:l.d,wait:l.wait,rush:l.rush,len:l.len,pace:l.pace},[e0,e1]=trainEnds(l),to=atB(l,b)?1:-1,dt=.1;
  for(let t=0;t<400;t+=dt){
    if(q.wait>0){if((q.wait-=dt)<=0)q.d*=-1;continue}
    const end=Math.max(0,q.d>0?q.len-e1-q.s:q.s-e0);
    trainGo(q,end,dt);
    if(end<.15){
      if(q.d==to)return Math.max(.1,t);
      q.v=q.rush=0;
      q.wait=4
    }
  }
  return null
}
// a train for somebody who comes up to the platform: it is there within ten seconds of stepping into the elevator
const SOON=8.5,OUT=110;
function call(b,only){
  const L=lines(b).map(q=>q.l).filter(l=>(!only||l==only)&&POWER.on(l.a)&&!(TRAIN.c&&TRAIN.c.l==l));
  const there=L.filter(l=>parked(l,b));
  if(there.length){for(const l of there)l.wait=Math.max(l.wait,12);return there[0]}
  const l=L.sort((p,q)=>held(p,b)-held(q,b)||gap(p,b)-gap(q,b))[0];
  if(!l)return null;
  if(eta(l,b)<SOON&&eta(l,b)!=null)return l;
  const d=atB(l,b)?1:-1;
  if(l.d!=d||l.wait>0){l.d=d;l.v=0;l.wait=0}
  if(gap(l,b)>OUT)l.s=atB(l,b)?l.len-OUT:OUT; // a long line: it was already on its way
  for(l.rush=13;l.rush<30&&eta(l,b)>SOON;)l.rush+=1;
  return l
}
// what the timetable says: the next train of every track, the first one on top
const heard=new Map;
function board4(b){
  return lines(b).map(({l,to})=>{
    let h=heard.get(l);
    if(!h||h.b!=b||clockT-h.at>1||clockT<h.at||(h.eta<=0)!=parked(l,b)||h.rush!=!!l.rush)heard.set(l,h={b,at:clockT,eta:eta(l,b),rush:!!l.rush});
    return{name:name(to),side:across(b,l)>0?2:1,off:!POWER.on(l.a),eta:h.eta>0?Math.max(.1,h.eta-(clockT-h.at)):h.eta,stay:l.wait}
  }).sort((p,q)=>(p.eta??1e4)-(q.eta??1e4))
}
function board(b,l,drive){
  if(!POWER.on(l.a))return say('The monorail has no power. Add a turbine, solar raft or battery nearby.');
  if(!D.on)return hop(l);
  select(null);
  unlock();
  trip={b,l,to:l.a==b?l.b:l.a,st:'call',drive};
  call(b,l);
  D.card=trip;
  card('Monorail to '+name(trip.to),'The train is on its way.',[['Cancel',()=>{trip=null;closeCard();lock()}]])
}
// straight into the cab of a train you click on, wherever it is
function hop(l){
  const to=l.d>0?l.b:l.a,b=to==l.a?l.b:l.a;
  startRide(l,'train');
  TRAIN.begin(l,b,to);
  trip=D.on?{b,l,to,st:'ride'}:null
}
const atB=(l,b)=>l.b==b;                              // the track runs from a to b
const gap=(l,b)=>atB(l,b)?l.len-l.s:l.s;
const parked=(l,b)=>l.wait>0&&gap(l,b)<l.len/2;
function travel(){
  const{b,l}=trip;
  if(!city.l.includes(l)){trip=null;return}
  if(trip.st=='call'){
    if(D.card!=trip||!D.on){trip=null;return}
    if(parked(l,b)){
      trip.st='board';
      D.card=null;
      SOUND.door();
      quick(()=>{
        if(!trip)return;
        startRide(l,'train');
        TRAIN.begin(l,b,trip.to,!trip.drive);
        if(!rode)say(trip.drive?coarse?'It drives itself. Hold the arrows to drive it, drag to look around':'It drives itself. Hold W or S to drive it yourself, drag to look around':
          coarse?'Sit back and enjoy the ride. Drag to look around':'Sit back and enjoy the ride. Drag to look around, F to drive, E to get off at the next stop');
        l.wait=trip.drive?.8:2;
        l.rush=0;
        trip.st='ride';
        rode=1
      });
      return
    }
    const d=atB(l,b)?1:-1;
    if(l.d!=d||l.wait>0){l.d=d;l.v=0;l.wait=0}
    return
  }
  if(trip.st=='ride'){
    if(!ride||ride.o!=l){trip=null;return}
    if(TRAIN.drives(l)||TRAIN.c&&TRAIN.c.sit)return; // passengers stay on until they want to get off
    if(TRAIN.c)trip.to=TRAIN.c.to;
    const{to}=trip;
    l.wait=l.wait>0&&!parked(l,to)?Math.min(l.wait,.8):l.wait;
    if(parked(l,to)){
      trip.st='off';
      SOUND.door();
      quick(()=>{if(ride&&ride.o==l){stopRide();off(to,l)}trip=null;lock();save()})
    }
  }
}
// can you get out of this station on foot?
function open(m){
  const Q=[m],seen=new Set(Q);
  while(Q.length){
    const q=Q.pop();
    if(cellsOf(q).some(([i,k])=>[0,1,2,3].some(d=>edge(q,i,k,d)=='hatch')))return true;
    for(const n of joined(q))if(!seen.has(n)){seen.add(n);Q.push(n)}
  }
  return false
}
const across=(b,l)=>((l.a==b?l.sa:l.sb)&1?1:-1);
function off(b,l){
  if(b.m&&open(b.m)){
    const s=across(b,l),[x,z]=world(b.m,s*1.35,0),[u,v]=world(b.m,s,0);
    D.in=false;
    D.dry=true;
    D.sit=D.climb=null;
    D.v.set(0,0,0);
    D.feet=b.y+UP;
    D.p.set(b.x+x,D.feet+EYE,b.z+z);
    D.yaw=Math.atan2(u,v);
    D.pit=-.05;
    diveUI();
    say(`${name(b)}. The elevator takes you down`)
  }else{
    const[x,z]=b.m?world(b.m,0,HALF+4):[9.2,0];
    D.p.set(b.x+x,Math.max(b.y+8,H(b.x+x,b.z+z)+2),b.z+z);
    D.yaw=Math.atan2(x,z);
    D.pit=-.15;
    diveUI();
    say(`${name(b)}. It has no hatch, so you're in the water beside it`)
  }
}

/* ---- the elevator, and things to use with E ---- */
function goUp(m,up){
  if(up)call(m.b);
  const b=m.b,[x,z]=world(m,LIFT[0],LIFT[1]),[a,c]=world(m,LIFT[0]-1.5,LIFT[1]+1.5),X=b.x+x,Z=b.z+z;
  SOUND.door();
  D.v.set(0,0,0);
  D.climb={t:0,T:RISE,dn:!up,y0:b.y,y1:b.y+UP,lx:X,lz:Z,x:X,z:Z,lift:b,end(){D.p.x=b.x+a;D.p.z=b.z+c;D.yaw=Math.atan2(-(a-x),-(c-z));SOUND.door()}}
}
NEAR.L.push(()=>{
  let q=null;
  const add=(v,n,f)=>{if(v>0&&(!q||v>q.v))q={v,n,f}};
  if(D.dry){
    const c=cellAt(D.p.x,D.feet+.6,D.p.z),m=c&&whole(c.m);
    if(!m||m.t!='stop'||!m.b)return null;
    const up=c.m.t=='plat',b=m.b,[x,z]=world(m,LIFT[0],LIFT[1]);
    if(!D.sit)for(const[u,sx,sz,s]of HALLKIT.SIT)if(!u==!up){
      const[a,c]=world(m,sx,sz),X=b.x+a,Z=b.z+c;
      if(!u&&!shown(b,0))continue;
      add(NEAR.score(X,D.feet+.5,Z,2.2)*.8,'Sit',()=>{
        const[e,f]=world(m,s,0);
        D.sit={x:X,y:D.feet+1.2,z:Z,back:D.p.clone()};
        D.yaw=Math.atan2(-e,-f);
        D.pit=0;
        D.v.set(0,0,0);
        if(!coarse)say('Move to stand up')
      })
    }
    add(NEAR.score(b.x+x,D.feet+1.2,b.z+z,2.6),up?'Take the elevator down':'Take the elevator up',()=>goUp(m,!up));
    if(up)for(const s of[-1,1]){
      const[u,v]=world(m,s*2.3,0),L=lines(b).filter(({l})=>across(b,l)==s);
      add(NEAR.score(b.x+u,D.feet+1.3,b.z+v,3),L.length==1?'Ride to '+name(L[0].to):L.length?'Take the train':others(b).length?'Connect a track':'Monorail',
        ()=>L.length==1?board(b,L[0].l):L.length?atDoor(b):tracks(b))
    }
    return q
  }
  for(const b of stations())
    if(Math.hypot(b.x-D.p.x,b.z-D.p.z)<14&&D.p.y>b.y+5&&!FIX.at)
      add(NEAR.score(b.x,clamp(D.p.y,b.y+6,b.y+11),b.z,14),doorText(b),()=>lines(b).length==1?board(b,lines(b)[0].l):atDoor(b));
  return q
});
// things that stand on the floor of a station
function stand(c,x,z,gapTo=.22){
  const m=c.m;
  if(m.t!='stop'&&m.t!='plat')return true;
  const[X,Z]=mid(m),[a,l]=sideOf(m,x-X,z-Z);
  if(Math.hypot(a-LIFT[0],l-LIFT[1])<LR+.26||Math.hypot(a-.41,l+5.42)<.3)return false;
  if(m.t=='plat'&&SEATS.some(([u,v])=>Math.abs(a-u)<.8+.2&&Math.abs(l-v)<1.1+.22))return false;
  const b=whole(m).b;
  return!HALLKIT.PARTS.some((f,i)=>f.box&&!f.up==(m.t=='stop')&&Math.abs(a-f.box[0])<f.box[2]+gapTo&&Math.abs(l-f.box[1])<f.box[3]+gapTo&&(!b||shown(b,i)))
}
// is this piece of the station's own furniture there?
const shown=(b,i)=>!b.g.userData.an[i+1][0].userData.gone;
const solid=(x,y,z)=>{
  for(const y0 of y0s){
    const m=cm.get(key(Math.round(x/CE),Math.round(z/CE),Math.floor((y-y0+.3)/LV)));
    if(m&&m.of&&m.of.t=='stop'&&near(m.y0,y0))return true
  }
  return false
};

function step(dt){
  clockT+=dt;
  if(!G.story){trip=null;return}
  if((wait-=dt)<0){
    wait=.25;
    link();
    if(fixed){fixed=0;if(D.on&&!menuUp)say('Your monorail stations are real buildings now. Walk in, and join them to your rooms with corridors')}
  }
  for(const m of stops())if(m.b){
    const up=D.climb&&D.climb.lift==m.b,o=m.b.g.userData.an[0][0],y=up?D.p.y-EYE:null;
    if(up)o.position.y=y;
    else if(D.dry&&D.on&&Math.hypot(D.p.x-m.b.x,D.p.z-m.b.z)<9)o.position.y=mix(o.position.y,D.feet>m.b.y+4?UP:0,Math.min(1,dt*2))
  }
  if(trip)travel()
}
const dumpM=()=>({mono:{v:2,rode,...(hinted?{hint:1}:{}),l:city.l.map(l=>[l.sa||0,l.sb||0,l.paid||0])}});
function loadM(s){
  trip=null;
  told=false;
  wait=0;
  rode=s.mono&&s.mono.rode||0;
  hinted=s.mono&&s.mono.hint||0;
  if(!G.story)return;
  city.l.forEach((l,i)=>{const q=s.mono&&s.mono.l&&s.mono.l[i];if(q&&q[2])l.paid=q[2]});
  link()
}
return{hop,step,eta,call,board4,dump:dumpM,load:loadM,fit,fill,whole,upper,adopt,doors,clash,blockedTrack,berth,slots,taken,held,stand,solid,tall,buttons,tracks,lay,cost,name,board,goUp,link,open,off,
  get trip(){return trip},get rode(){return rode},get hinted(){return hinted},set hinted(v){hinted=v}}
})();
