/* ---------- Making pieces of a base fit together, and changing what is already built ----------
   LEVEL keeps a base on one height, so every door lines up. A base stands on legs, so when a new piece needs more room above the
   sea floor, or joins two bases that started at different heights, they rise (or sink) to meet: `plan` works out by how much and
   `apply` does it. Nothing in a room is lost or left behind.
   FIX is what the builder does to things you aim at: R moves, holding X takes apart. */
const LEVEL=(()=>{
const CLEAR=.12,LEGS=40,TOP=54,ALIKE=8,MOST=5; // room under a floor, how long legs can be, the highest floor, how far from the sand a new piece still copies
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
  for(const[i,k,up=0]of cells){
    const[a,b]=seat(i,k);
    lo=Math.max(lo,DECKS.flat(t)?a+.45:a+CLEAR-l*LV-up);
    hi=Math.min(hi,TOP-l*LV-(t=='stop'?7:0));
    if(l<=0)hi=Math.min(hi,b+LEGS-l*LV)
  }
  return[lo,hi]
}
const spots=q=>q.t=='quay'&&!q.of?[...cellsOf(q),...QUAY.slip(q)]:q.t?cellsOf(q):[[q.i,q.k]];
/* rooms and foundations that already share a height and touch each other */
function of(q){
  if(!groups){
    groups=new Map;
    for(const s of[...base.m,...base.f]){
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
          for(let l=LOW;l<=HIGH;l++)N.push(cm.get(key(i+a,k+b,l)));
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
const track=(g,y0)=>city.l.some(c=>!MONO.blockedTrack(g,c)&&c.pts.some(p=>
  g.L.some(q=>spots(q).some(([i,k])=>Math.abs(p.x-i*CE)<3.6&&Math.abs(p.z-k*CE)<3.6&&p.y>Math.min(g.y0,y0)+Math.min(0,q.l||0)*LV-2&&p.y<y0+(q.l||0)*LV+9))));
/* touch: the pieces a new one would join. up: how much higher you asked for.
   Gives its height, which bases have to move for it, and how much of `up` there was room for */
function plan(t,cells,l,touch,skip,up=0){
  const[lo,hi]=range(t,cells,l),S=[...new Set(touch.map(of))].sort((a,b)=>b.L.length-a.L.length);
  if(!S.length){
    if(l)return{bad:'Needs a room below or beside it'};
    if(lo>hi)return{bad:'Too steep here'};
    // near a base, start at its height, so that they can be joined later
    let y0=lo+(DECKS.flat(t)?.5:.68),d=8;
    for(const q of[...base.m,...base.f]){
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
        if(q.out==2)return has.has(roofAt(q.x,q.z,q.y)?.m);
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
  OUTSIDE.stale();
  refreshBase()
}
const note=(L,up)=>{
  const d=L&&L.length?Math.max(...L.map(q=>Math.abs(q[1]))):0,m=v=>Math.abs(v)<1?'a little':toFeet(Math.abs(v),1),way=up>0?'higher':'lower';
  if(Math.abs(up||0)>.05)return d>.05?` Your whole base goes ${m(up)} ${way}.`:` ${m(up)} ${way} than usual.`.replace(' a',' A');
  return d>.05?` Your base shifts ${m(d)} to line up.`:''
};
return{plan,apply,note,seat,of,legs,track,stale(){groups=null},clear(){groups=null;seats.clear()}}
})();

const FIX=(()=>{
const HOLD=.8;
/* the bar while you hold X: slanted pieces that light up one after the other, then a flash */
const bar=document.createElement('div');
bar.id='undo';
bar.hidden=true;
bar.innerHTML='<b></b><i>'+'<u></u>'.repeat(12)+'</i>';
$('dive').append(bar);
let shown='',flash=0;
function drawBar(dt){
  flash=Math.max(0,flash-dt);
  const on=held>0&&!!at&&!coarse,n=on?Math.min(12,1+Math.floor(held/HOLD*12)):12,j=on?n+at.n:flash?'flash':'';
  if(j==shown)return;
  shown=j;
  bar.hidden=!j;
  bar.classList.toggle('flash',j=='flash');
  if(on)bar.firstChild.textContent='Taking apart: '+at.n;
  if(on)[...bar.lastChild.children].forEach((u,i)=>u.classList.toggle('on',i<n))
}
let at=null,wait=0,held=0,done=false;
const able=()=>D.on&&!D.in&&!D.sub&&!ride&&!bp&&!hold&&!D.menu&&!D.climb&&!menuUp&&TOOLBAR.held=='build';
/* what is straight ahead: a piece of furniture, a room, a foundation or a building */
function look(){
  const reach=D.dry?5:16,q=look3(reach),p=cam.position;
  let b=null,far=q?q.t:reach;
  if(!D.dry)for(let t=1;t<far&&!b;t+=.3){
    const x=p.x+fw.x*t,y=p.y+fw.y*t,z=p.z+fw.z*t;
    b=city.b.find(o=>!o.m&&y>o.y-1&&y<o.y+TYPES[o.t].h&&Math.hypot(o.x-x,o.z-z)<TYPES[o.t].r*.7)
  }
  if(b)return TYPES[b.t].one?null:{b,n:TYPES[b.t].name};
  if(!q)return null;
  if(q.it&&!ITEMS[q.it.t].fixed)return{it:q.it,n:ITEMS[q.it.t].n};
  if(q.f)return{f:q.f,n:DECKS.name(q.f)};
  const m=q.m||q.it&&cellAt(q.it.x,q.it.y+.5,q.it.z)?.m;
  return m&&(!D.dry||q.wall)?{m:MONO.whole(m),n:PIECES[MONO.whole(m).t].n}:null
}
function move(q=at){
  if(!q)return;
  if(q.b)return begin(q.b.t,q.b);
  if(q.f){dropFound(q.f);if(!base.f.includes(q.f))beginPart(DECKS.part(q.f));return}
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
  GUIDE.note('moved');
  if(q.b)return dropCity(q.b);
  if(q.f)return dropFound(q.f);
  if(q.it)return takeItem(q.it);
  dropModule(q.m)
}
/* why a room can't be picked up right now */
function stuck(m){
  const C=cellsOf(m);
  if(D.dry&&MONO.whole(cellAt(D.p.x,D.p.y-.6,D.p.z)?.m)==m)return'Step out of this room first';
  if(onTop(m))return'Move the room above first';
  if(base.it.some(o=>o.link&&!ITEMS[o.t].lift&&C.some(([i,k])=>o.i==i&&o.k==k&&(o.l==m.l||o.l==m.l-1))))return'Take out the stairs or ladder first';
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
    items=base.it.filter(o=>onRoof(o,m)||!o.out&&(!o.link||ITEMS[o.t].lift&&o.l==m.l)&&MONO.whole(cellAt(o.x,o.y+.5,o.z)?.m)==m),walls=RAMP(m.t)?[]:Object.entries(m.w),n=(turns%4+4)%4,
    crew=COLONY.L.filter(c=>c.p&&!c.out&&MONO.whole(cellAt(c.p.x,c.p.y+.6,c.p.z)?.m)==m),
    spin=(x,z)=>{for(let q=0;q<n;q++)[x,z]=[z,-x];return[x,z]};
  Object.assign(m,{i:to.i,k:to.k,l:to.l,y0:to.y0,r:HALL(m.t)||RAMP(m.t)?to.r:to.r%(m.t=='quay'?4:2),w:{}});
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
    if(o.link)Object.assign(o,{i:Math.round(o.x/CE),k:Math.round(o.z/CE),l:to.l,y0:to.y0,d:(o.d+n)%4});
    o.g.position.set(o.x,o.y,o.z);
    o.g.rotation.y=o.r
  }
  m.j='';
  OUTSIDE.stale();
  refreshBase();
  COLONY.settle(crew)
}
/* you put the doors in yourself. Which rooms can nobody get into yet? One hatch is enough for all the rooms joined to it */
let shut=null;
function sealed(){
  if(shut)return shut;
  shut=[];
  const seen=new Set;
  for(const m of base.m){
    if(seen.has(m))continue;
    const Q=[m],G=[m];
    seen.add(m);
    while(Q.length){
      const q=Q.pop();
      for(const n of joined(q))if(!seen.has(n)){seen.add(n);Q.push(n);G.push(n)}
    }
    if(!G.some(q=>cellsOf(q).some(([i,k])=>[0,1,2,3].some(d=>edge(q,i,k,d)=='hatch'))))shut.push(m)
  }
  return shut
}
const HOWDOOR=()=>coarse?'Find the Hatch in your builder and look at the wall where you want the door':'Find the Hatch in your builder and click the wall where you want the door';
// for the goal line. When only one of several buildings is shut it says which, and where: a door anywhere else doesn't help
const NODOOR=()=>{
  const m=sealed()[0],some=base.m.some(m=>cellsOf(m).some(([i,k])=>[0,1,2,3].some(d=>edge(m,i,k,d)=='hatch')));
  return some?`Your ${PN(m.t).toLowerCase()} has no door yet${LEAKS.way(m.i*CE,m.k*CE)}. `:'Your base needs a door. '
};
/* a room is finished and has no way in. With the builder in hand you get the hatch to place right away */
function door(m){
  if(!sealed().length)return false;
  const near=Math.hypot(m.i*CE-D.p.x,m.k*CE-D.p.z)<16;
  if(near&&able()&&!D.dry&&!D.card){beginPart('hatch');say('Your room is ready. Pick a wall for the door')}
  else say('Your room is ready, but it has no door yet. '+HOWDOOR());
  return true
}

function step(dt){
  watch(dt);
  drawBar(dt)
}
function watch(dt){
  wait-=dt;
  if(mode&&(D.menu||bp||hold||!D.on||TOOLBAR.held!='build'))mode='';
  if(!able()){at=null;held=0;return}
  if(wait<0||at&&(at.b?!city.b.includes(at.b):at.it?!base.it.includes(at.it):at.f?!base.f.includes(at.f):!base.m.includes(at.m))){
    wait=.1;
    const q=D.card||G.tgt?null:look(),s=o=>o&&(o.b||o.it||o.f||o.m);
    if(s(q)!=s(at))held=0;
    at=q
  }
  if(!keys.KeyX){held=0;done=false}
  else if(at&&!done&&(held+=dt)>HOLD){done=true;held=0;flash=.3;const q=at;at=null;apart(q)}
  if(mode&&!coarse&&locked()){const t=mode=='move'?'move':'take apart';$('aimT').textContent=at?`Click to ${t}: ${at.n}`:`Point at what you want to ${t}, right click to stop`}
  if(!at)return;
  if(coarse||mode)return;
  const e=$('aimT'),v=verb(D.look),s=held?'':
    `${v?`E: ${v}   `:''}${at.n}: ${at.f||at.it&&at.it.link?'':'R to move, '}hold X to take apart`;
  if(locked()&&e.textContent!=s)e.textContent=s
}
return{step,move,apart,start,go,stop(){mode=''},get mode(){return mode},raise,carry,stuck,sealed,door,HOWDOOR,NODOOR,stale(){shut=null},get at(){return at}}
})();
