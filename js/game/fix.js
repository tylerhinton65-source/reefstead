/* ---------- Making pieces of a base fit together, and changing what is already built ----------
   LEVEL keeps a base on one height, so every door lines up. A base stands on legs, so when a new piece needs more room above the
   sea floor, or joins two bases that started at different heights, they rise (or sink) to meet: `plan` works out by how much and
   `apply` does it. Nothing in a room is lost or left behind.
   FIX is what the builder does to things you aim at: R moves, holding X takes apart. */
const LEVEL=(()=>{
const CLEAR=.12,LEGS=26,TOP=54,ALIKE=8,MOST=5; // room under a floor, how long legs can be, the highest floor, how far from the sand a new piece still copies
  // a base close by, and the most a base may move by itself to fit something
const seats=new Map;
let groups=null;
// highest and lowest sea floor under one square
function seat(i,k){
  const j=i+','+k;
  if(!seats.has(j)){
    let a=-1e9,b=1e9;
    for(let x=-2.5;x<=2.5;x+=1.25)for(let z=-2.5;z<=2.5;z+=1.25){
      const h=H(i*CE+x,k*CE+z);
      a=Math.max(a,h);
      b=Math.min(b,h)
    }
    if(seats.size>4000)seats.clear();
    seats.set(j,[a,b])
  }
  return seats.get(j)
}
// the lowest and highest this piece could stand, as a height for floor 0
function range(t,cells,l){
  let lo=-1e9,hi=1e9;
  for(const[i,k]of cells){
    const[a,b]=seat(i,k);
    lo=Math.max(lo,t=='found'?a+.45:a+CLEAR-l*LV);
    hi=Math.min(hi,TOP-l*LV);
    if(!l)hi=Math.min(hi,b+LEGS)
  }
  return[lo,hi]
}
const spots=q=>q.t?cellsOf(q):[[q.i,q.k]];
/* rooms and foundations that already share a height and touch each other */
function of(q){
  if(!groups){
    groups=new Map;
    for(const s of[...base.m,...SITES.M,...base.f]){
      if(groups.has(s))continue;
      const g={L:[],y0:s.y0,lo:-1e9,hi:1e9},Q=[s];
      groups.set(s,g);
      while(Q.length){
        const o=Q.pop();
        g.L.push(o);
        const[lo,hi]=range(o.t||'found',spots(o),o.l||0);
        g.lo=Math.max(g.lo,lo);
        g.hi=Math.min(g.hi,hi);
        for(const[i,k]of spots(o))for(const[a,b]of[[0,0],[0,1],[1,0],[0,-1],[-1,0]]){
          const N=[fm.get((i+a)+','+(k+b))];
          for(let l=0;l<5;l++)N.push(cm.get(key(i+a,k+b,l)));
          for(const n of N)if(n&&!groups.has(n)&&Math.abs(n.y0-s.y0)<.05){groups.set(n,g);Q.push(n)}
        }
      }
      // where it stands now is always fine, whatever older rules allowed
      g.lo=Math.min(g.lo,g.y0);
      g.hi=Math.max(g.hi,g.y0)
    }
  }
  return groups.get(q)
}
const legs=(i,k,y0)=>Math.max(8,Math.ceil((y0-seat(i,k)[1]+1)/2)*2);
// would these pieces run into a monorail track at a new height?
const track=(g,y0)=>city.l.some(c=>c.pts.some(p=>
  g.L.some(q=>spots(q).some(([i,k])=>Math.abs(p.x-i*CE)<3.6&&Math.abs(p.z-k*CE)<3.6&&p.y>Math.min(g.y0,y0)-2&&p.y<y0+(q.l||0)*LV+9))));
/* touch: the pieces a new one would join. up: how much higher you asked for.
   Gives its height, which bases have to move for it, and how much of `up` there was room for */
function plan(t,cells,l,touch,skip,up=0){
  const[lo,hi]=range(t,cells,l),S=[...new Set(touch.map(of))].sort((a,b)=>b.L.length-a.L.length);
  if(!S.length){
    if(l)return{bad:'Needs a room below or beside it'};
    if(lo>hi)return{bad:'Too steep here'};
    // near a base, start at its height, so that they can be joined later
    let y0=lo+(t=='found'?.5:.68),d=8;
    for(const q of[...base.m,...SITES.M,...base.f]){
      if(q==skip||q.y0<lo||q.y0>Math.min(hi,lo+ALIKE))continue;
      for(const[i,k]of spots(q)){const e=Math.hypot(i-cells[0][0],k-cells[0][1]);if(e<d){d=e;y0=q.y0}}
    }
    const y=clamp(y0+up,lo,hi);
    return{y0:y,up:up?y-y0:0,bad:'',lift:[]}
  }
  const a=Math.max(lo,...S.map(g=>g.lo)),b=Math.min(hi,...S.map(g=>g.hi));
  if(a>b)return{bad:lo>S[0].hi?'The seafloor is too high here':'Too steep here'};
  const y=S.map(g=>g.y0).find(y=>y>=a-.001&&y<=b+.001)??(S[0].y0<a?a:b),y0=up?clamp(y+up,a,b):y,
    lift=S.map(g=>[g,y0-g.y0]).filter(q=>Math.abs(q[1])>.01);
  if(lift.some(q=>Math.abs(y-q[0].y0)>MOST))return{bad:'The seafloor is too different in height here'};
  if(lift.some(q=>track(q[0],y0)))return{bad:'A monorail track is in the way'};
  return{y0,up:y0-y,bad:'',lift}
}
function apply(lift){
  if(!lift||!lift.length)return;
  for(const[g,dy]of lift){
    const has=new Set(g.L),
      inside=(x,y,z)=>{const c=cellAt(x,y,z);return!!c&&has.has(c.m)},
      items=base.it.filter(q=>{
        if(q.link)return has.has(cm.get(key(q.i,q.k,q.l)));
        if(!q.out)return inside(q.x,q.y+.5,q.z);
        const f=fm.get(Math.round(q.x/CE)+','+Math.round(q.z/CE));
        return!!f&&has.has(f)&&Math.abs(q.y-(f.y0-.32))<.3
      }),
      me=D.dry&&inside(D.p.x,D.feet+.6,D.p.z),
      crew=COLONY.L.filter(c=>c.p&&!c.out&&inside(c.p.x,c.p.y+.6,c.p.z));
    for(const q of g.L){q.y0+=dy;if(q.g)q.g.position.y+=dy}
    for(const q of items){q.y+=dy;q.g.position.y+=dy;if(q.link)q.y0+=dy}
    if(me){
      D.p.y+=dy;
      D.feet+=dy;
      if(D.sit){D.sit.y+=dy;D.sit.back.y+=dy}
      if(D.climb){D.climb.y0+=dy;D.climb.y1+=dy}
    }
    for(const c of crew)c.p.y+=dy;
    COLONY.settle(crew)
  }
  refreshBase()
}
const note=(L,up)=>{
  const d=L&&L.length?Math.max(...L.map(q=>Math.abs(q[1]))):0,m=v=>Math.abs(v)<1?'a little':Math.round(Math.abs(v))+' m',way=up>0?'higher':'lower';
  if(Math.abs(up||0)>.05)return d>.05?` Your whole base goes ${m(up)} ${way}.`:` ${m(up)} ${way} than usual.`.replace(' a',' A');
  return d>.05?` Your base shifts ${m(d)} to line up.`:''
};
return{plan,apply,note,seat,of,legs,track,stale(){groups=null},clear(){groups=null;seats.clear()}}
})();

const FIX=(()=>{
const HOLD=.6;
let at=null,wait=0,held=0,done=false;
/* the frame drawn round what you are aiming at */
const mEdge=new T.LineBasicMaterial({color:0xffc877,transparent:true,opacity:.95,fog:false,depthTest:false}),
  frame=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),mEdge);
frame.visible=false;
frame.renderOrder=6;
scene.add(frame);

const able=()=>D.on&&!D.in&&!D.sub&&!ride&&!bp&&!hold&&!D.menu&&!D.climb&&!menuUp&&TOOLBAR.held=='build';
/* what is straight ahead: a piece of furniture, a room, a foundation or a building */
function look(){
  const reach=D.dry?5:16,q=look3(reach),p=cam.position;
  let b=null,far=q?q.t:reach;
  const s=SITES.look(far);
  if(s)return{s,n:SITES.name(s)+', not built yet'};
  if(!D.dry)for(let t=1;t<far&&!b;t+=.3){
    const x=p.x+fw.x*t,y=p.y+fw.y*t,z=p.z+fw.z*t;
    b=city.b.find(o=>y>o.y-1&&y<o.y+TYPES[o.t].h&&Math.hypot(o.x-x,o.z-z)<TYPES[o.t].r*.7)
  }
  if(b)return TYPES[b.t].one?null:{b,n:TYPES[b.t].name};
  if(!q)return null;
  if(q.it&&!ITEMS[q.it.t].fixed)return{it:q.it,n:ITEMS[q.it.t].n};
  if(q.f)return{f:q.f,n:'Foundation'};
  const m=q.m||q.it&&cellAt(q.it.x,q.it.y+.5,q.it.z)?.m;
  return m&&(!D.dry||q.wall)?{m,n:PIECES[m.t].n}:null
}
function move(q=at){
  if(!q)return;
  if(q.s){SITES.cancel(q.s);return PIECES[q.s.t]?beginPart(q.s.t):begin(q.s.t)}
  if(q.b)return begin(q.b.t,q.b);
  if(q.f){dropFound(q.f);if(!base.f.includes(q.f))beginPart('found');return}
  if(q.it&&q.it.link){const t=q.it.t;takeItem(q.it);return beginPart(t)}
  if(q.it)return beginPart(q.it.t,q.it);
  const no=stuck(q.m);
  if(no)return say(no);
  beginPart(q.m.t,q.m)
}
/* Move and Take apart in the build list: the next click on a piece does it. Moving is for one piece, taking apart goes on until you stop */
let mode='';
function start(m){
  TOOLBAR.list(false);
  mode=m;
  if(coarse)say(m=='move'?'Look at a piece and tap to pick it up':'Look at a piece and tap to take it apart. Open the build list when you are done')
}
function go(){
  const q=at,m=mode;
  if(!q)return say('Look straight at a piece, from closer by');
  if(m=='move')mode='';
  at=null;
  m=='move'?move(q):apart(q)
}
function apart(q=at){
  if(!q)return;
  if(q.s){SITES.cancel(q.s);return say('Not built after all. You got everything back')}
  if(q.b)return dropCity(q.b);
  if(q.f)return dropFound(q.f);
  if(q.it)return takeItem(q.it);
  dropModule(q.m)
}
/* why a room can't be picked up right now */
function stuck(m){
  const C=cellsOf(m);
  if(D.dry&&cellAt(D.p.x,D.p.y-.6,D.p.z)?.m==m)return'Step out of this room first';
  if(C.some(([i,k])=>cm.get(key(i,k,m.l+1))))return'Move the room above first';
  if(base.it.some(o=>o.link&&C.some(([i,k])=>o.i==i&&o.k==k&&(o.l==m.l||o.l==m.l-1))))return'Take out the stairs or ladder first';
  return''
}
/* the whole base up or down on its legs */
function raise(q,n){
  const g=LEVEL.of(q),y=g&&clamp(g.y0+n,g.lo,g.hi);
  if(!g||Math.abs(y-g.y0)<.02)return say(n>0?'This is as high as it goes':'The seafloor is in the way');
  if(LEVEL.track(g,y))return say('A monorail track is in the way');
  LEVEL.apply([[g,y-g.y0]]);
  SOUND.place();
  tidyDecor();
  save()
}
/* put a room somewhere else, with everything in it. turns: quarter turns */
function carry(m,to,turns){
  const[w0,d0]=dims(m.t,m.r),x0=(m.i+(w0-1)/2)*CE,z0=(m.k+(d0-1)/2)*CE,y0=m.y0+m.l*LV,
    items=base.it.filter(o=>!o.out&&!o.link&&cellAt(o.x,o.y+.5,o.z)?.m==m),walls=Object.entries(m.w),n=(turns%4+4)%4,
    crew=COLONY.L.filter(c=>c.p&&!c.out&&cellAt(c.p.x,c.p.y+.6,c.p.z)?.m==m),
    spin=(x,z)=>{for(let q=0;q<n;q++)[x,z]=[z,-x];return[x,z]};
  Object.assign(m,{i:to.i,k:to.k,l:to.l,y0:to.y0,r:HALL(m.t)?to.r:to.r%2,w:{}});
  const[w,d]=dims(m.t,m.r),x1=(m.i+(w-1)/2)*CE,z1=(m.k+(d-1)/2)*CE,dy=m.y0+m.l*LV-y0;
  for(const[j,v]of walls){
    const[i,k,e]=j.split(',').map(Number),[x,z]=spin(i*CE-x0,k*CE-z0);
    m.w[Math.round((x+x1)/CE)+','+Math.round((z+z1)/CE)+','+(e+n)%4]=v
  }
  for(const o of items){
    const[x,z]=spin(o.x-x0,o.z-z0);
    o.x=x+x1;
    o.z=z+z1;
    o.y+=dy;
    o.r+=n*PI/2;
    o.g.position.set(o.x,o.y,o.z);
    o.g.rotation.y=o.r
  }
  m.j='';
  refreshBase();
  COLONY.settle(crew)
}
/* every set of joined rooms needs a way in */
function wayIn(m,from=D.p){
  const L=cellsOf(m),seen=new Set([m]),Q=[m];
  while(Q.length){
    const q=Q.pop();
    for(const[i,k]of cellsOf(q))
      for(const n of[...[0,1,2,3].map(d=>cm.get(key(i+DX[d],k+DZ[d],q.l))),cm.get(key(i,k,q.l+1)),cm.get(key(i,k,q.l-1))])
        if(n&&!seen.has(n)&&(m.todo||!n.todo)&&Math.abs(n.y0-m.y0)<.05){seen.add(n);Q.push(n)}
  }
  if([...seen].some(q=>cellsOf(q).some(([i,k])=>[0,1,2,3].some(d=>edge(q,i,k,d)=='hatch'))))return false;
  let bv=-9,bj=null;
  // this piece first, on the side nearest to you. Any other piece will do if it has no free wall
  for(const q of[m,...seen])if(!bj)for(const[i,k]of cellsOf(q))for(const d of facesOf(q,i,k)){
    if(!WALLS[edge(q,i,k,d)])continue;
    const dx=from.x-i*CE,dz=from.z-k*CE,v=(dx*DX[d]+dz*DZ[d])/(Math.hypot(dx,dz)||1)-Math.hypot(dx,dz)*.02;
    if(v>bv){bv=v;bj=[q,i+','+k+','+d]}
  }
  if(!bj)return false;
  bj[0].w[bj[1]]='hatch';
  return true
}
const waysIn=()=>{let n=0;for(const m of base.m)if(wayIn(m))n++;if(n)refreshBase();return n};

function step(dt){
  wait-=dt;
  if(mode&&(D.menu||bp||hold||!D.on||TOOLBAR.held!='build'))mode='';
  if(!able()){at=null;held=0;frame.visible=false;return}
  if(wait<0||at&&(at.s?!SITES.has(at.s):at.b?!city.b.includes(at.b):at.it?!base.it.includes(at.it):at.f?!base.f.includes(at.f):!base.m.includes(at.m))){
    wait=.1;
    const q=D.card||G.tgt?null:look(),s=o=>o&&(o.s||o.b||o.it||o.f||o.m);
    if(s(q)!=s(at))held=0;
    at=q
  }
  if(!keys.KeyX){held=0;done=false}
  else if(at&&!done&&(held+=dt)>HOLD){done=true;held=0;const q=at;at=null;apart(q)}
  // no frame round the room you are standing in
  frame.visible=!!at&&!(at.m&&D.dry);
  if(mode&&!coarse&&locked()){const t=mode=='move'?'move':'take apart';$('aimT').textContent=at?`Click to ${t}: ${at.n}`:`Point at what you want to ${t}, right click to stop`}
  if(!at)return;
  if(at.s){const b=SITES.box(at.s);frame.position.set(b.x,b.y+b.h/2,b.z);frame.rotation.y=0;frame.scale.set(b.w*2+.2,b.h,b.d*2+.2)}
  else if(at.it){const q=at.it,d=ITEMS[q.t];frame.position.set(q.x,q.y+(d.wall?0:d.h/2),q.z);frame.rotation.y=q.r;frame.scale.set(d.w+.06,d.h+.06,d.d+.06)}
  else if(at.b){const b=at.b,d=TYPES[b.t];frame.position.set(b.x,b.y+d.h/2,b.z);frame.rotation.y=b.r;frame.scale.set(d.r*1.5,d.h,d.r*1.5)}
  else if(at.f){frame.position.set(at.f.i*CE,at.f.y0-.55,at.f.k*CE);frame.rotation.y=0;frame.scale.set(5.1,.6,5.1)}
  else{
    const m=at.m,[w,d]=dims(m.t,m.r);
    frame.position.set((m.i+(w-1)/2)*CE,m.y0+m.l*LV+1.65,(m.k+(d-1)/2)*CE);
    frame.rotation.y=0;
    frame.scale.set(w*CE+.3,4.1,d*CE+.3)
  }
  if(coarse||mode)return;
  const e=$('aimT'),v=verb(D.look),s=held?`Taking apart ${'■'.repeat(1+(held/HOLD*5|0))}`:
    `${v?`E: ${v}   `:''}${at.n}: ${at.f||at.it&&at.it.link?'':'R to move, '}hold X to take apart`;
  if(locked()&&e.textContent!=s)e.textContent=s
}
return{step,move,apart,start,go,stop(){mode=''},get mode(){return mode},raise,carry,stuck,wayIn,waysIn,mEdge,get at(){return at}}
})();
