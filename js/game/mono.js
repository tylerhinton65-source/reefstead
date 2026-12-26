/* ---------- The monorail and your bases: a walk-through tunnel from a room to the station, and riding from base to base ----------
   Survival only. A station within REACH_T of a room is joined to it by a glass tunnel that finds its own way: `pick` chooses the
   wall, `path` the line. The wall it starts from becomes a hatch. At the far end E takes the train, and the ride ends inside the
   base at the other station, or in the water beside it when that station has no tunnel.
   It is worked out again whenever rooms, stations or their heights change, so nothing in the building code has to know about it. */
const MONO=(()=>{
const REACH_T=26,   // how far a room's wall can be from the middle of the station
  END=2.3,          // where the tunnel meets the station's core
  LIFT_R=2.75;      // where the train door stands
const tubes=new Map; // station -> its tunnel: {b,m,i,k,l,d,cv,len,P,g}
let sig='',wait=0,trip=null,rode=0,saved=null,fresh=true,wasIn=false,ghost=null,ghostKey='';
const stations=()=>city.b.filter(b=>b.t=='station');
const v1=new T.Vector3,v2=new T.Vector3;

/* ---- where it can go ---- */
function path(s,b){
  const nx=DX[s.d],nz=DZ[s.d],x=s.i*CE+nx*2.45,z=s.k*CE+nz*2.45,y=s.m.y0+s.l*LV;
  // the station's six legs leave six ways in: take the one nearest to the room
  const want=Math.atan2(x+nx*2.5-b.x,z+nz*2.5-b.z);
  let a=0,best=9;
  for(let q=0;q<6;q++){
    const c=b.r+q*PI/3,off=Math.abs(Math.atan2(Math.sin(c-want),Math.cos(c-want)));
    if(off<best){best=off;a=c}
  }
  const ux=Math.sin(a),uz=Math.cos(a),end=clamp(y,b.y+.15,b.y+1.15),D=Math.hypot(x-b.x,z-b.z);
  if(Math.abs(end-y)>(D-6)*.55)return null; // too steep to walk
  const p=(X,Y,Z)=>new T.Vector3(X,Y,Z);
  return new T.CatmullRomCurve3([p(x,y,z),p(x+nx*1.6,y,z+nz*1.6),p(b.x+ux*6.4,end,b.z+uz*6.4),p(b.x+ux*4,end,b.z+uz*4),p(b.x+ux*END,end,b.z+uz*END)],false,'centripetal')
}
function clear(cv,b){
  const n=Math.ceil(cv.getLength()/.7),low=base.it.filter(q=>q.out);
  for(let i=0;i<=n;i++){
    const p=cv.getPointAt(i/n),far=Math.hypot(p.x-b.x,p.z-b.z);
    const side=i/n*cv.getLength()>2.4?[[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]]:i>1?[[0,0]]:[];
    if(side.some(([x,z])=>cellAt(p.x+x,p.y+1,p.z+z)))return false;
    if(far>5&&H(p.x,p.z)>p.y+1.1)return false;
    if(low.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<Math.max(ITEMS[q.t].w,ITEMS[q.t].d)/2+1.5))return false;
    for(const c of[...city.b,...PLACES.sites])if(c!=b&&Math.hypot(c.x-p.x,c.z-p.z)<TYPES[c.t].r*.75+1.4)return false;
    if(VENTS.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<4))return false;
    if(i>3&&SITES.hits(p.x,p.z,1.2))return false // rooms still to be built
  }
  return true
}
const taken=(i,k,l,d,b)=>[...tubes.values()].some(t=>t.b!=b&&t.i==i&&t.k==k&&t.l==l&&t.d==d);
function pick(b,keep){
  const L=[];
  let doors=0;
  for(const m of base.m)for(const[i,k]of cellsOf(m))for(const d of facesOf(m,i,k)){
    const e=edge(m,i,k,d);
    if(!WALLS[e])continue;
    if(e=='hatch')doors++;
    if(m.t=='farmdome'||RAMP(m.t))continue;
    const x=i*CE+DX[d]*2.45-b.x,z=k*CE+DZ[d]*2.45-b.z,D=Math.hypot(x,z),face=-(x*DX[d]+z*DZ[d])/D;
    if(D>REACH_T||face<.2)continue;
    const same=keep&&keep.i==i&&keep.k==k&&keep.l==m.l&&keep.d==d,wx=i*CE+DX[d]*1.7,wz=k*CE+DZ[d]*1.7,fy=m.y0+m.l*LV;
    // furniture and pictures by that wall count against it
    const busy=base.it.some(q=>!q.out&&!q.link&&!ITEMS[q.t].flat&&Math.abs(q.y-fy)<3&&Math.hypot(q.x-wx,q.z-wz)<1.5);
    L.push({m,i,k,l:m.l,d,e,v:D+(1-face)*9+m.l*6+(busy?14:0)-(same?40:0)-(HALL(m.t)?3:0)})
  }
  L.sort((p,q)=>p.v-q.v);
  for(const s of L){
    const same=keep&&keep.i==s.i&&keep.k==s.k&&keep.l==s.l&&keep.d==s.d;
    if(s.e=='hatch'&&doors<2&&!same||taken(s.i,s.k,s.l,s.d,b))continue; // leave the way out to the sea alone
    const cv=path(s,b);
    if(cv&&clear(cv,b))return{...s,b,cv}
  }
  return null
}

/* ---- the tunnel itself: the same round glass as a corridor, swept along the line ---- */
function model(t){
  const k=new Kit,n=Math.max(8,Math.ceil(t.len/.7)),o=t.P[0],W='#ffe2b4',{HUL,GRY,STL,DRK,PET,COR,TEA,AMB}=MODELS.C,F=[];
  for(let i=0;i<=n;i++){
    const p=t.cv.getPointAt(i/n),q=t.cv.getTangentAt(i/n),l=Math.hypot(q.x,q.z)||1;
    F.push([p.x-o.x,p.y-o.y,p.z-o.z,q.x/l,q.z/l])
  }
  const sweep=pr=>{
    const p=[],ix=[],uv=[],w=pr.length;
    F.forEach(([x,y,z,tx,tz],j)=>pr.forEach(([a,h],i)=>{p.push(x+tz*a,y+h,z-tx*a);uv.push(i/(w-1),j)}));
    for(let j=0;j<n;j++)for(let i=0;i<w-1;i++){const a=j*w+i;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g
  };
  const bar=(x0,y0,x1,y1,c,g,kind)=>k.add(sweep([[x0,y0],[x1,y0],[x1,y0],[x1,y1],[x1,y1],[x0,y1],[x0,y1],[x0,y0]]),c,g||0,null,kind);
  bar(-1.35,-.32,1.35,-.06,HUL,0,1);
  bar(-1.15,-.06,1.15,0,'#46606a',0,18);
  bar(-.06,2.6,.06,2.64,W,.95);
  for(const s of[-1,1]){
    bar(s*.72-.025,0,s*.72+.025,.02,TEA,1);
    bar(s*1.24-.09,-.08,s*1.24+.09,.74,HUL,0,1);
    bar(s*1.15-.06,.735,s*1.15+.06,.805,PET);
    bar(s*1.12-.03,1.02,s*1.12+.03,1.07,GRY)
  }
  const arc=[];
  for(let i=0;i<=22;i++){const a=-PI*.15+i/22*PI*1.3;arc.push([Math.cos(a)*1.32,1.38+Math.sin(a)*1.32])}
  k.gl(sweep(arc),new T.Matrix4);
  const at=(s,f)=>{const i=s/t.len*n|0,[x,y,z,tx,tz]=F[clamp(i,0,n)];k.at(x,y,z,Math.atan2(tx,tz),f)};
  const hoop=(R,r,c)=>k.add(new T.TorusGeometry(R,r,8,40,PI*1.36),c,0,k.m(0,1.38,0,0,0,-PI*.18));
  at(.02,()=>hoop(1.42,.13,COR));
  const ribs=Math.max(2,Math.round(t.len/2.6));
  for(let i=1;i<ribs;i++)at(i/ribs*t.len,()=>{
    hoop(1.36,.065,HUL);
    k.bx(2.8,.3,.22,0,-.2,0,PET)
  });
  // legs where it stands clear of the sand
  for(let s=3;s<t.len-4;s+=5.2){
    const p=t.cv.getPointAt(s/t.len),h=p.y-H(p.x,p.z);
    if(h<.5)continue;
    at(s,()=>{
      for(const e of[-1,1]){k.cy(.13,.17,h+.8,e*.85,-.3-(h+.2)/2,0,PET,0,14);k.cy(.34,.46,.24,e*.85,-h+.08,0,GRY,0,18)}
      k.st([-.85,-.5,0],[.85,-Math.min(h,2),0],.05,STL,8)
    })
  }
  // the train doors, set into a round end wall
  const[x,y,z,tx,tz]=F[n],back=LIFT_R-END;
  k.at(x-tx*back,y,z-tz*back,Math.atan2(-tx,-tz),()=>{
    k.cy(1.42,1.42,.24,0,1.38,-.2,HUL,0,40,PI/2);
    k.add(new T.TorusGeometry(1.36,.1,8,44),COR,0,k.m(0,1.38,-.05));
    k.rb(1.9,2.3,.14,.2,0,1.2,-.05,PET);
    for(const s of[-1,1]){
      k.rb(.72,2,.1,.06,s*.38,1.1,.04,GRY);
      k.rb(.34,.8,.05,.05,s*.38,1.42,.085,'#0d3a44')
    }
    k.bx(.03,2,.05,0,1.1,.075,DRK);
    k.bx(1.4,.09,.06,0,2.2,.05,TEA,1);
    k.fine(()=>{
      for(const s of[-1,1])k.bx(.05,.7,.06,s*.12,1.05,.1,STL);
      for(let q=0;q<4;q++)k.bx(.34,.035,.02,0,2.32+q*.0001,.03,AMB,1)
    });
    k.sign('MONORAIL',1.1,0,2.42,.1,0,'#ffffff','#d2461f')
  });
  // a collar where it goes into the core of the station
  k.at(x,y,z,Math.atan2(tx,tz),()=>{hoop(1.5,.16,COR);k.rb(3,.5,.8,.12,0,-.28,.2,PET)});
  const g=build(kitB(k));
  g.position.copy(o);
  panes(g);
  return g
}

/* ---- keep them up to date ---- */
const setKey=()=>JSON.stringify([stations().map(b=>[b.id,b.y]),base.m.map(m=>[m.i,m.k,m.l,m.y0,m.r,m.t,Object.values(m.w).filter(w=>w=='hatch').length]),base.it.filter(q=>q.out).length,city.b.length,SITES.all().length]);
const at=t=>[t.i,t.k,t.l,t.d];
const toKeep=a=>a&&{i:a[0],k:a[1],l:a[2],d:a[3]};
function drop(t){
  scene.remove(t.g);
  t.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  tubes.delete(t.b);
  dirtyShadow=true
}
function refresh(){
  const L=stations(),S=saved;
  saved=null;
  let turned=false;
  for(const t of[...tubes.values()])if(!L.includes(t.b))drop(t);
  L.forEach((b,n)=>{
    const old=tubes.get(b),s=pick(b,old||S&&toKeep(S[n]));
    if(!s){if(old)drop(old);return}
    const j=[...at(s),s.m.y0,b.x,b.y,b.z,b.r].join();
    if(!old||old.j!=j){
      if(old)drop(old);
      s.cv.arcLengthDivisions=120;
      s.len=s.cv.getLength();
      s.P=s.cv.getSpacedPoints(Math.ceil(s.len/.35));
      s.j=j;
      s.g=model(s);
      s.g.traverse(o=>{if(o.isMesh&&o.userData.fine==null)o.castShadow=true});
      scene.add(s.g);
      tubes.set(b,s);
      dirtyShadow=true
    }
    const w=s.i+','+s.k+','+s.d;
    if(edge(s.m,s.i,s.k,s.d)!='hatch'){s.m.w[w]='hatch';turned=true}
  });
  if(turned){refreshBase();tidyDecor()}
  sig=setKey()
}

/* ---- walking in it ---- */
// the tunnel a point is in: how far along, and how far off the middle
function spot(x,y,z){
  for(const t of tubes.values()){
    const n=t.P.length-1;
    let b=0,bv=1e9;
    for(let i=0;i<=n;i++){const p=t.P[i],v=(p.x-x)**2+(p.z-z)**2;if(v<bv){bv=v;b=i}}
    if(bv>9)continue;
    const p=t.P[b],q=t.P[Math.min(n,b+1)],o=t.P[Math.max(0,b-1)],l=Math.hypot(q.x-o.x,q.z-o.z)||1,tx=(q.x-o.x)/l,tz=(q.z-o.z)/l,
      u=(x-p.x)*tx+(z-p.z)*tz,s=b/n*t.len+u;
    if(Math.abs(y-p.y-1.3)>2.2)continue;
    return{t,s,side:(x-p.x)*tz-(z-p.z)*tx,y:p.y+(q.y-o.y)/l*u}
  }
  return null
}
const inside=(x,y,z)=>{const q=spot(x,y+.9,z);return q&&q.s>.4&&q.s<q.t.len-1.2&&Math.abs(q.side)<.8?q:null};
const stand=(x,z,y)=>!!inside(x,y,z);
const floor=(x,z,y)=>{const q=inside(x,y,z);return q?q.y:null};
const solid=(x,y,z)=>{if(!tubes.size)return false;const q=spot(x,y,z);return!!q&&q.s>-.3&&q.s<q.t.len+.5&&Math.hypot(q.side,y-q.y-1.3)<1.62};
// is this wall the way to a station?
const door=q=>{for(const t of tubes.values())if(t.m==q.m&&t.i==q.i&&t.k==q.k&&t.d==q.d)return t;return null};
function put(t,s,toStation){
  const p=t.cv.getPointAt(clamp(s/t.len,0,1)),q=t.cv.getTangentAt(clamp(s/t.len,0,1)),f=toStation?1:-1;
  D.in=false;
  D.dry=true;
  D.sit=D.climb=null;
  D.cruise=false;
  D.v.set(0,0,0);
  D.feet=p.y;
  D.p.set(p.x,p.y+EYE,p.z);
  D.yaw=Math.atan2(-q.x*f,-q.z*f);
  D.pit=-.04;
  diveUI()
}
const go=(f)=>{SOUND.door();quick(()=>{closeCard();f()})};
const through=t=>go(()=>put(t,1,true));
function toRoom(t){
  go(()=>{
    const s=hatchOff(t.m,t.i,t.k)[0];
    D.dry=true;
    D.v.set(0,0,0);
    D.feet=t.m.y0+t.l*LV;
    D.p.set(t.i*CE+DX[t.d]*s,D.feet+EYE,t.k*CE+DZ[t.d]*s);
    D.yaw=Math.atan2(DX[t.d],DZ[t.d]);
    D.pit=-.04;
    diveUI()
  })
}

/* ---- names and tracks ---- */
function name(b){
  const plain=q=>{const t=tubes.get(q),h=t?t.m.hb:q.hb;return h&&h.name||''},n=plain(b);
  const L=stations().filter(q=>plain(q)==n),i=L.indexOf(b);
  return n?n+(i?', station '+(i+1):''):'Station '+(stations().indexOf(b)+1)
}
const lines=b=>city.l.filter(l=>l.a==b||l.b==b).map(l=>({l,to:l.a==b?l.b:l.a}));
const away=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.z-b.z));
function tracks(b){
  const L=stations().filter(q=>q!=b).sort((p,q)=>away(p,b)-away(q,b)).slice(0,4);
  select(null);
  unlock();
  D.card={mono:1};
  card('Tracks from '+name(b),L.length?'Trains run on every track. Tracks carry power too.':'Build another monorail station first. A track joins them by itself.',[
    ...L.map(o=>{
      const l=city.l.find(l=>l.a==b&&l.b==o||l.b==b&&l.a==o);
      return[(l?'Remove track to ':'Track to ')+name(o)+', '+away(b,o)+' m',()=>{
        if(l){dropL(l);say('Track removed')}else say(addL(b,o)?'Track added':'No clear way through. Try moving one of the stations');
        tick();
        save();
        tracks(b)
      },l?'bad':'']
    }),
    ['Done',()=>{closeCard();lock()}]
  ])
}
// what a station's card offers
function buttons(b){
  const A=lines(b).slice(0,3).map(({l,to})=>['Ride to '+name(to),()=>board(b,l),'go']);
  A.push(['Tracks',D.on?()=>tracks(b):()=>{mode='link';card('Connect a track','Tap another station to add or remove a track.',[['Done',()=>select(null)]])}]);
  return A
}
function atDoor(b){
  const L=lines(b);
  if(L.length==1)return board(b,L[0].l);
  unlock();
  D.card={mono:1};
  card('Monorail, '+name(b),L.length?'Where to?':'No track yet. Build a second monorail station anywhere, and a track joins them by itself.',[
    ...L.slice(0,4).map(({l,to})=>['Ride to '+name(to),()=>board(b,l),'go']),
    ['Close',()=>{closeCard();lock()}]
  ])
}
const doorText=b=>{const L=lines(b);return L.length==1?'Ride to '+name(L[0].to):L.length?'Take the train':'Monorail'};

/* ---- riding from one station to the other ---- */
function board(b,l){
  if(!POWER.on(l.a))return say('The monorail has no power. Add a turbine, solar raft or battery nearby.');
  if(!D.on)return startRide(l,'train');
  select(null);
  unlock();
  trip={b,l,to:l.a==b?l.b:l.a,st:'call'};
  D.card=trip;
  card('Monorail to '+name(trip.to),'The train is on its way.',[['Cancel',()=>{trip=null;closeCard();lock()}]])
}
const atB=(l,b)=>l.b==b;                              // the track runs from a to b
const gap=(l,b)=>atB(l,b)?l.len-l.s:l.s;
const parked=(l,b)=>l.wait>0&&gap(l,b)<l.len/2;
function travel(){
  const{b,l,to}=trip;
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
        card('Riding to '+name(to),'Drag to look around. You get off by yourself at the other end.',[['Hop out here',stopRide]]);
        l.wait=.8;
        trip.st='ride';
        rode=1
      });
      return
    }
    const d=atB(l,b)?1:-1;
    if(l.d!=d||l.wait>0){l.d=d;l.v=0;l.wait=0}
    if(gap(l,b)>60)l.s=atB(l,b)?l.len-60:60; // a long line: it was already on its way back
    return
  }
  if(trip.st=='ride'){
    if(!ride||ride.o!=l){trip=null;return}
    l.wait=l.wait>0&&!parked(l,to)?Math.min(l.wait,.8):l.wait;
    if(parked(l,to)){
      trip.st='off';
      SOUND.door();
      quick(()=>{if(ride&&ride.o==l){stopRide();off(to,l)}trip=null;lock();save()})
    }
  }
}
function off(b,l){
  const t=tubes.get(b);
  if(t)put(t,t.len-2,false);
  else{
    // beside the platform, on the side away from the track
    const p=l.cv.getPointAt(atB(l,b)?.96:.04),a=Math.atan2(b.x-p.x,b.z-p.z);
    D.p.set(b.x+Math.sin(a)*9.2,Math.max(b.y+8,H(b.x+Math.sin(a)*9.2,b.z+Math.cos(a)*9.2)+2),b.z+Math.cos(a)*9.2);
    D.yaw=a+PI;
    D.pit=-.15;
    diveUI()
  }
  say(t?`${name(b)}. Follow the tunnel to your rooms.`:`${name(b)}. Swim up to the station ${coarse?'and tap Ride':'and press E'} to go again.`)
}

/* ---- things to use with E ---- */
NEAR.L.push(()=>{
  let q=null;
  const add=(v,n,f)=>{if(v>0&&(!q||v>q.v))q={v,n,f}};
  if(D.dry){
    const s=inside(D.p.x,D.feet,D.p.z);
    if(!s)return null;
    const a=s.t.P[0],b=s.t.P[s.t.P.length-1];
    add(NEAR.score(a.x,a.y+1.2,a.z,2.6),'Go into '+(s.t.m.hb&&s.t.m.hb.name||'your base'),()=>toRoom(s.t));
    add(NEAR.score(b.x,b.y+1.2,b.z,2.8),doorText(s.t.b),()=>atDoor(s.t.b));
    return q
  }
  for(const b of stations())
    if(Math.hypot(b.x-D.p.x,b.z-D.p.z)<18&&!FIX.at)
      add(NEAR.score(b.x,clamp(D.p.y,b.y+2,b.y+11),b.z,18),doorText(b),()=>lines(b).length==1?board(b,lines(b)[0].l):select(b));
  return q
});

/* ---- while you place a station: will a tunnel reach, and where ---- */
function holdText(h){
  const s=ghostFor(h);
  return s?` A tunnel will join it to ${s.m.hb&&s.m.hb.name||'your base'}.`:base.m.length?` No tunnel from here. Put it within ${REACH_T} m of a room to walk to the train.`:''
}
function ghostFor(h){
  if(!ghost){ghost=new T.Mesh(new T.BufferGeometry,mGhost.clone());ghost.material.color.set(0x3df0dc);ghost.material.opacity=.5;ghost.renderOrder=4;scene.add(ghost)}
  const k=[h.x,h.z,h.r,sig].join();
  if(k!=ghostKey){
    ghostKey=k;
    ghost.s=pick({x:h.x,z:h.z,r:h.r,y:seat('station',h.x,h.z).y,t:'station'});
    ghost.geometry.dispose();
    ghost.geometry=ghost.s?new T.TubeGeometry(ghost.s.cv,30,1.3,14).translate(0,1.3,0):new T.BufferGeometry
  }
  return ghost.s
}

function step(dt){
  if(ghost)ghost.visible=!!(hold&&hold.t=='station'&&!hold.bad&&ghost.s);
  if(!G.story){
    if(tubes.size)for(const t of[...tubes.values()])drop(t);
    sig='';
    trip=null;
    return
  }
  if((wait-=dt)<0&&!bp&&!hold){
    wait=.4;
    if(setKey()!=sig)refresh()
  }
  for(const t of tubes.values())t.g.traverse(o=>{if(o.userData.fine)o.visible=cam.position.distanceTo(t.g.position)<t.len+(coarse?12:30)});
  if(trip)travel();
  if(!D.on||ride||D.in)return;
  const q=inside(D.p.x,D.p.y-(D.dry?EYE:1.3),D.p.z);
  if(fresh){fresh=false;if(q&&!D.dry&&!D.sub){D.dry=true;D.feet=q.y;diveUI()}} // a game saved while standing in a tunnel
  if(D.dry&&q){
    v1.set(D.p.x,q.y+2.3,D.p.z);
    lampR.position.lerp(v1,Math.min(1,dt*5));
    lampR.intensity=mix(lampR.intensity,6*(POWER.on(q.t.m)?1:.08),Math.min(1,dt*4))
  }
  // the tunnel you stood in was taken away
  if(wasIn&&D.dry&&!q&&!D.climb&&!cellAt(D.p.x,D.p.y-.6,D.p.z)){D.dry=false;diveUI()}
  wasIn=D.dry&&!!q
}
const dumpM=()=>({mono:{s:stations().map(b=>tubes.has(b)?at(tubes.get(b)):0),rode}});
function loadM(s){
  for(const t of[...tubes.values()])drop(t);
  trip=null;
  sig='';
  wait=0;
  fresh=true;
  wasIn=false;
  ghostKey='';
  saved=s.mono&&s.mono.s||null;
  rode=s.mono&&s.mono.rode||0;
  if(G.story&&stations().length&&base.m.length)refresh()
}
return{step,dump:dumpM,load:loadM,door,through,stand,floor,solid,buttons,holdText,name,refresh,board,get tubes(){return tubes},get trip(){return trip},get rode(){return rode}}
})();
