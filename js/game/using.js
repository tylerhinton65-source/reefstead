/* ---------- Using things in your base: the action button, cards, taking apart ---------- */
/* what the action button and E do */
function verb(q){
  if(q==D.look&&NEAR.label())return NEAR.label();
  if(!q)return'';
  if(q.it){
    const t=q.it,d=ITEMS[t.t];
    if(NEEDS.verb(t))return NEEDS.verb(t);
    if(HOME.verb(t))return HOME.verb(t);
    if(FISHFARM.isFarm(t))return FISHFARM.verb(t);
    if(d.verb)return d.verb(t);
    if(d.sign)return D.dry?'Write on the sign':'';
    if(d.grow)return FARMING.verb(t);
    if(t.t=='ladder')return D.dry?(cellAt(D.p.x,D.p.y-.6,D.p.z)?.l>t.l?'Climb down':'Climb up'):'';
    return D.dry?d.act=='Sleep'?WARM.bed():d.act||'':''
  }
  if(q.wall&&q.e=='hatch')return D.dry?'Go out':'Go inside';
  return''
}
function act(){
  if(NEAR.act())return true;
  const q=D.look;
  if(!q||!verb(q))return false;
  if(q.wall){hatchGo(q);return true}
  const t=q.it,d=ITEMS[t.t];
  if(NEEDS.act(t)||HOME.act(t))return true;
  if(FISHFARM.isFarm(t)){if(FISHFARM.ready(t))FISHFARM.collect(t);else itemCard(t);return true}
  if(d.use){d.use(t);return true}
  if(d.sign)SIGNS.edit(t);
  else if(d.grow)FARMING.act(t);
  else if(t.t=='ladder'){
    const c=cellAt(D.p.x,D.p.y-.6,D.p.z),X=t.i*CE,Z=t.k*CE,dn=c.l>t.l;
    D.climb={t:0,dn,y0:t.y,y1:t.y+LV,lx:X+DX[t.d]*1.4,lz:Z+DZ[t.d]*1.4,x:X+DX[t.d]*.5,z:Z+DZ[t.d]*.5};
    D.v.set(0,0,0);
    if(!dn)D.yaw=Math.atan2(-DX[t.d],-DZ[t.d])
  }
  else if(d.act=='Sleep')sleepNow(t);else if(d.act=='Sit'){
    const[x,y,z,a=0]=d.seat,c=Math.cos(t.r),s=Math.sin(t.r);
    D.sit={x:t.x+x*c+z*s,y:t.y+y+.62,z:t.z-x*s+z*c,back:D.p.clone()};
    D.yaw=t.r+PI+a;
    D.pit=0;
    D.v.set(0,0,0);
    if(!coarse)say('Move to stand up')
  }
  return true
}
function sleepNow(q){
  if(G.craft)return WARM.sleep(0,q); // only from 4 pm to dawn there (warm.js)
  if(NAP.on)return;
  NAP.sleep(q,()=>{
    city.time=.3;
    jump=null;
    grow(150);
    MINES.skip(150);
    CARGO.skip(150);
    GOODS.skip(150);
    WATER.skip(150);
    say('Good morning'+(base.it.some(q=>q.crop)?'. Your plants grew overnight.':''))
  },[city.time,.3])
}
// one farm dome should feed a small colony, not a hundred people. Ages in saves count the same as before, plants only take longer
const CROPPACE=.4,cropPace=c=>CROPS[c].tree?1:CROPPACE;
function grow(s){
  FISHFARM.grow(s);
  TRAPS.grow(s);
  FARMING.grow(s)
}
/* cards for things you built */
const closeCard=()=>{D.card=null;if(!ride&&!hold&&!bp&&!sel)$('card').hidden=true;$('goal').hidden=false};
const refund=t=>pay(PIECES[t]&&PIECES[t].shell||t,-1); // a furnished room gives back its furniture piece by piece
function itemCard(q){
  unlock();
  D.card=q;
  const d=ITEMS[q.t],A=[];
  let p='';
  if(d.grow){
    p=FARMING.text(q);
    A.push(...FARMING.choices(q))
  }
  else
    p=d.text?d.text(q):ITEMS[q.t].gate?LEAKS.itemText():POWER.isBat(q.t)?POWER.itemText(q):SUPPORT.itemText(q)?SUPPORT.itemText(q):d.sea?OUTSIDE.text(q):q.link?'Joins this room to the one above.':verb({it:q})=='Sleep'?'Sleep until morning. Plants keep growing.':'';
  if(verb({it:q})&&!d.grow&&!/^Check/.test(verb({it:q})))A.push([verb({it:q}),()=>{closeCard();D.look={it:q};act()},'go']);
  if(d.sea)A.push(...OUTSIDE.choices(q));
  if(!q.link&&!d.fixed)A.push(['Move',()=>beginPart(q.t,q)]);
  if(!d.fixed)A.push(['Take apart',()=>takeItem(q),'bad']);
  A.push(['Close',()=>{closeCard();lock()}]);
  card(d.n,p,A)
}
// does it stand inside something else? Two of these never share a spot: for what comes back with Undo (aimItem checks the one in your hand)
function inside2(q){
  const d=ITEMS[q.t];
  if(d.wall||d.flat||d.small||q.link)return false;
  const P=o=>{
    const I=ITEMS[o.t],c=Math.cos(o.r),s=Math.sin(o.r),L=I.pts||[-1,-.5,0,.5,1].flatMap(u=>[-1,-.5,0,.5,1].map(v=>[u*I.w*.47,v*I.d*.47]));
    return L.map(([u,v])=>[o.x+u*c+v*s,o.z-u*s+v*c])
  };
  return base.it.some(o=>{
    const I=ITEMS[o.t];
    if(I.wall||I.flat||I.small||Math.abs(o.y-q.y)>1||Math.hypot(o.x-q.x,o.z-q.z)>(I.w+I.d+d.w+d.d)/2)return false;
    return P(q).some(([x,z])=>inRect(o,x,z))||P(o).some(([x,z])=>inRect(q,x,z))
  })
}
function takeItem(q){
  const n=ITEMS[q.t].n,on=TABLETOP.riders(q);
  if(q.s)SEEDS.clear(q);
  if(TRAPS.isTrap(q))TRAPS.empty(q);
  for(const o of[q,...on]){dropItem(o);refund(o.t)}
  closeCard();
  save();
  say(n+(on.length?` and ${on.length>1?on.length+' things':'the thing'} on it`:'')+' taken apart',()=>{
    if(inside2(q))return say('Something else stands there now');
    for(const o of[q,...on]){pay(o.t,1);addItem(o)}
    save()
  });
  lock()
}
function dropFound(f){
  const L=DECKS.group(f);
  if(L.some(f=>cm.get(key(f.i,f.k,0))))return say('Take apart the room on top first');
  for(const f of L){
    scene.remove(f.g);
    base.f.splice(base.f.indexOf(f),1);
    base.it.filter(o=>o.out&&Math.round(o.x/CE)==f.i&&Math.round(o.z/CE)==f.k).forEach(o=>{dropItem(o);refund(o.t)})
  }
  refund(DECKS.part(f));
  after();
  say(DECKS.name(f)+' taken apart')
}
function modCard(q){
  unlock();
  D.card=q;
  if(q.f){
    card(DECKS.name(q.f),'Raise or lower it, and everything joined to it moves along.',[['Lower',()=>FIX.raise(q.f,-1)],['Raise',()=>FIX.raise(q.f,1)],['Take apart',()=>dropFound(q.f),'bad'],['Close',()=>{
      closeCard();
      lock()
    }]]);
    return
  }
  const m=MONO.whole(q.m),A=[];
  if(q.top)A.push(['Take out the hatch',()=>setWall(q,'pano')]);
  else if(q.wall&&q.m.t!='plat'&&WALLS[q.e])for(const t in WALLS)if(t!=q.e)A.push([WALLS[t].n,()=>setWall(q,t)]);
  if(SKY.stacks(m.t))A.push(['Add a floor on top',()=>{closeCard();SKY.raise(m)},'go']);
  if(SKYP(m.t)&&!SKYP(m.t).solo)A.push(['Fill this floor',()=>{closeCard();SKY.themes(m)},'go']);
  if(SKY.stacks(m.t))A.push(['Windows',()=>{closeCard();SKY.windows(m)},'go']);
  if(FURNISH.fits(m)&&!TECH.no('auto'))A.push(['Fill this room',()=>FURNISH.open(m),'go']);
  if(D.dry&&!TECH.no('paint'))A.push(['Walls, floor and light',()=>PAINTS.show(),'go']);
  A.push(['Lower',()=>FIX.raise(m,-1)],['Raise',()=>FIX.raise(m,1)],['Move',()=>FIX.move({m})],['Take apart',()=>dropModule(m),'bad'],['Close',()=>{closeCard();lock()}]);
  card(PIECES[m.t].n,q.top?'Take out the hatch, move this piece with everything in it, or raise and lower the whole base.':q.wall&&WALLS[q.e]?'Swap this wall, move this piece with everything in it, or raise and lower the whole base.':'Raise and lower move the whole base.',A)
}
// the glass of a dome is part of it: there only the hatches cost something
const freeWall=(m,t)=>ROUND.free(m,t);
const after=()=>{refreshBase();tidyDecor();ores.draw();closeCard();hud();save();lock()};
function setWall(q,t){
  const s=short(t);
  if(s)return say(s);
  if(q.e==t)return say('That wall already has one');
  if(t=='hatch'&&ROUND.taken(q.m,q.i,q.k,q.d))return say(ROUND.TAKEN);
  if(t=='hatch'&&ROUND.across(q.m,q.i,q.k,q.d))return say(ROUND.NOWAY);
  if(t=='hatch'&&shutIn(q))return say(shutIn(q));
  if(!freeWall(q.m,t))pay(t,1);
  if(!freeWall(q.m,q.e))refund(q.e);
  q.m.w[q.i+','+q.k+','+q.d]=t;
  after();
  FURNISH.hides(q,t)
}
const onTop=m=>!MONO.upper(m)&&m.t!='quay'&&cellsOf(m).some(([i,k])=>cm.get(key(i,k,m.l+(RAMP(m.t)?2:1))));
// hatches and windows go back too, but not the glass a piece came with, which was in its price
function wallsBack(m){
  const was=m.t=='stop'?MONO.doors(m.t,m):m.t=='quay'?QUAY.doors(m):SKYP(m.t)?SKY.walls(m,ROUND.begin(m)):{};
  for(const[j,w]of Object.entries(m.w||{})){
    const o=was[j]||first(m.t);
    if(w==o||!COST[w])continue;
    if(ROUND.soft(m)){
      if(!freeWall(m,w))refund(w);
      continue
    }
    refund(w);
    pay(o,1)
  }
}
function dropModule(m){
  m=MONO.whole(m);
  if(D.dry&&MONO.whole(cellAt(D.p.x,D.p.y-.6,D.p.z)?.m)==m)return say('Step out of this room first');
  const C=cellsOf(m);
  if(onTop(m))return say('Take apart the room above first');
  base.it.filter(o=>onRoof(o,m)||!o.out&&(o.link?C.some(([i,k])=>o.i==i&&o.k==k&&(o.l==m.l||o.l==m.l-1&&!ITEMS[o.t].lift)):MONO.whole(cellAt(o.x,o.y+.5,o.z)?.m)==m)).forEach(o=>{
    dropItem(o);
    refund(o.t)
  });
  scene.remove(m.g);
  freeB(m.B);
  base.m.splice(base.m.indexOf(m),1);
  refund(m.t);
  for(const q of m.parts?[m,...m.parts]:[m])wallsBack(q);
  refreshBase();
  // the station or dock outside goes with its room right away: saved without the room, it would come back with a new one for nothing
  if(m.t=='stop')MONO.link();
  if(m.t=='quay')QUAY.link();
  after();
  say(PIECES[m.t].n+' taken apart. You got everything back')
}
