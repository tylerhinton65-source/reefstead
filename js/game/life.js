/* ---------- Life support: air, water and food for your base ----------
   Survival only. An oxygen generator, a water filter and a farm dome, each with power, make a base you can live in.
   - Air: each generator with power supports OXYGEN people, however many rooms there are. While it runs, the base's oxygen level climbs
     bit by bit, and it sinks slowly when it stops. Your own tank fills to the top as soon as one runs, and half your first tank before that.
   - Water: a filter waters every bed on the same power, however far off. Drinking is in needs.js.
   - Food: a farm dome has room for plots you place yourself. Planting and picking are in farming.js and seeds.js.
   Nothing here can hurt you: a base without them is still dry and safe. Bases from saves made before this (G.easy) keep their air for free. */
const SUPPORT=(()=>{
const CROP=['wheat','tomato','corn','tomato'],HEAD=.7; // what grows in the domes of the finished city and in pictures, and how far along it is
const OXYGEN=6;                                            // people one generator supports
const FILL=[15,8],SINK=240;                                // seconds one generator needs to fill a base: to start with, and for each square of floor. Seconds to run empty
const NEAR=7;                                              // a generator outside also fills your tank this close
let wait=0;

/* ---- who has what ---- */
const runs=(g,t)=>!!g&&g.on&&(t=='filter'?WATER.runs(g):g.own.some(q=>q.t==t));
const beds=g=>g?g.own.filter(q=>q.crop||FISHFARM.isFarm(q)):[];
const airMake=t=>t=='oxygen'?OXYGEN:0;
const LEAVES={farmdome:3,domeF:3,bigdome:8,grand:15};                 // people the plants in there make air for, once a generator runs. So a big city needs no forest of machines
// one base (POWER's q.hb): how many people it makes air for, how many live there (the colonists at your first base, and you), and its level
function air(h){
  if(h.o2==null){h.o2=0;breathe(h,0)} // the wiring just changed
  let make=0;
  if(h.g.on)for(const q of h.own)if(!LEAKS.wet(q)&&!TROUBLE.off(q))make+=airMake(q.t);
  if(make)for(const q of h.own)if(LEAVES[q.t]&&!LEAKS.wet(q))make+=LEAVES[q.t];
  const use=1+(h.own.includes(base.m[0])?COLONY.L.length:0),free=G.easy&&h.g.on;
  return{make,use,free,aim:free?1:Math.min(1,make/use),level:free?1:h.o2||0}
}
// air spreads through all the rooms of a base, so a new room thins it out until the generators catch up.
// Each room keeps its share in m.o2: nothing yet for a new one, -1 for one from a saved game without a level, which starts where it belongs
function breathe(h,dt){
  const M=h.own.filter(q=>PIECES[q.t]);
  if(!M.length)return;
  let sum=0,n=0;
  const a=air(h);
  for(const m of M){const c=cellsOf(m).length;n+=c;sum+=c*(m.o2<0?a.aim:m.o2||0)}
  let v=sum/n;
  v=v<a.aim?Math.min(a.aim,v+dt*Math.max(1,a.make/OXYGEN)/(FILL[0]+FILL[1]*n)):Math.max(a.aim,v-dt/SINK);
  h.o2=v;
  for(const m of M)m.o2=v
}
// how much of your first tank fills here: all of it once a generator runs, half before that. It used to follow the level in the
// rooms, so a bigger tank gave less air than the small one had on the boat (Tyler, Dec 28 2026)
function fill(p){
  if(airOn(p)>=1)return 1;
  const h=POWER.roomOn(p)&&POWER.baseAt(p),a=h&&air(h);
  return a&&(a.free||a.make)?1:.5
}
// how fresh the air is here, .5 to 1: for the colonists
function airOn(p){
  if(!G.story||G.dev)return 1;
  if(base.it.some(q=>q.t=='oxygen'&&POWER.on(q)&&Math.hypot(q.x-p.x,q.z-p.z)<NEAR&&Math.abs(q.y-p.y)<6))return 1;
  const h=POWER.roomOn(p)&&POWER.baseAt(p),a=h&&air(h);
  return a?.5+.5*a.level:.5
}

/* ---- what stands in a dome. One you build comes with only its food crate: you place the plots yourself (Tyler, Dec 29 2026). The finished
   city's domes, and those from before that day, have beds of their own: four around the mast, and in a big one eight long ones around
   those and a fruit tree in each corner ---- */
const PI=Math.PI;
const mid=m=>[(m.i+(PIECES[m.t].w-1)/2)*CE,m.y0+m.l*LV,(m.k+(PIECES[m.t].d-1)/2)*CE];
const OUTER=['corn','tomato','wheat','tomato','corn','wheat','tomato','wheat'],TREES=['orange','orange','orange','orange'];
// the food crate every dome comes with: against the glass, between two doors (food.js)
const BOX=t=>t=='bigdome'?['domebox',2.6,6.75,PI]:['domebox',0,t=='domeF'?3.95:4.25,PI];
// [what, x and z from the middle, turn, what grows]
function kit(t,size=LIFEKIT.BIG){
  const b=size.bed,A=size.arc,L=[];
  CROP.forEach((crop,i)=>{
    const r=i*PI/2,c=Math.cos(r),s=Math.sin(r);
    L.push(['domebed'+size.x,b*c+b*s,-b*s+b*c,r,crop])
  });
  // the crate goes last: `upgrade` matches old beds to new ones by their place in this list
  const all=()=>size==LIFEKIT.BIG?[...L,BOX(t)]:L;
  if(t!='bigdome')return all();
  OUTER.forEach((crop,i)=>{
    const r=(i>>1)*PI/2+(i%2?PI/2-size.tilt:size.tilt);
    L.push(['archbed'+size.x+(i%2?'2':''),Math.sin(r)*A,Math.cos(r)*A,r,crop])
  });
  TREES.forEach((crop,i)=>L.push(['dometree',i<2?6.4:-6.4,i%3?6.4:-6.4,0,crop]));
  return all()
}
function furnish(m,grown){
  const[X,Y,Z]=mid(m);
  for(const[t,x,z,r,crop]of grown?kit(m.t):[BOX(m.t)])addItem({t,x:X+x,y:Y,z:Z+z,r,out:0,crop:grown&&crop||0,age:grown&&crop?CROPS[crop].time*HEAD:0})
}
// the water mast in the middle of a dome is solid. g: how much room to leave around it
const MAST=.24;
const mast=(m,x,z,g)=>{
  if(!DOME(m.t))return false;
  const[X,,Z]=mid(m);
  return Math.hypot(x-X,z-Z)<MAST+g
};
// a quarter plot clicks into the closest free quarter of the ring round the mast
// With the survival rules every round dome has that ring, there is just no mast in the middle
function nest(m,x,z,skip){
  if(!DOME(m.t)&&!(G.craft&&ROUND.soft(m)&&PIECES[m.t].w>1))return null;
  const[X,Y,Z]=mid(m),b=LIFEKIT.BIG.bed;
  if(Math.hypot(x-X,z-Z)>3.4)return null;
  return[0,1,2,3].map(i=>{
    const a=i*PI/2,c=Math.cos(a),s=Math.sin(a),q={x:X+b*(c+s),z:Z+b*(c-s),a};
    const full=base.it.some(o=>o!=skip&&ITEMS[o.t].grow&&Math.abs(o.y-Y)<1&&Math.hypot(o.x-q.x,o.z-q.z)<.4);
    return{...q,d:Math.hypot(q.x-x,q.z-z)+(full?99:0)}
  }).sort((a,b)=>a.d-b.d)[0]
}
/* Domes from before Dec 27 2026 have small beds. When a game loads they grow to the new size where they stand, with their crops.
   If your own furniture is in the way, that dome keeps its small ones until there is room */
function upgrade(){
  for(const m of base.m){
    if(!DOME(m.t))continue;
    const[X,Y,Z]=mid(m),was=kit(m.t,LIFEKIT.SMALL),now=kit(m.t),
      here=base.it.filter(q=>Math.abs(q.y-Y)<1&&cellAt(q.x,Y+.5,q.z)?.m==m),
      pairs=here.filter(q=>/^(dome|arch)bed2?$/.test(q.t)).map(q=>[q,was.findIndex(([t,x,z])=>t==q.t&&Math.hypot(X+x-q.x,Z+z-q.z)<.3)]).filter(a=>a[1]>=0);
    box(m,here);
    if(!pairs.length)continue;
    const spots=pairs.map(([q,i])=>({t:now[i][0],x:X+now[i][1],z:Z+now[i][2],r:now[i][3]}));
    if(here.some(q=>!ITEMS[q.t].fixed&&!ITEMS[q.t].flat&&!ITEMS[q.t].wall&&under(q).some(([x,z])=>spots.some(s=>inRect(s,x,z,.1)))))continue;
    pairs.forEach(([q],n)=>swapItem(q,spots[n]))
  }
}
// domes from before Dec 28 2026 get their food crate too, if nothing stands there
function box(m,here){
  if(here.some(q=>q.t=='domebox'))return;
  const[X,Y,Z]=mid(m),[t,x,z,r]=BOX(m.t),s={t,x:X+x,z:Z+z,r};
  if(!here.some(q=>!ITEMS[q.t].flat&&!ITEMS[q.t].wall&&(under(q).some(([a,b])=>inRect(s,a,b,.05))||under(s).some(([a,b])=>inRect(q,a,b,.05)))))
    addItem({...s,y:Y,out:0,crop:0,age:0})
}
// points spread over the floor a thing stands on
function under(q){
  const d=ITEMS[q.t],c=Math.cos(q.r),s=Math.sin(q.r),L=[];
  for(const u of[-.5,-.25,0,.25,.5])for(const v of[-.5,-.25,0,.25,.5])L.push([q.x+u*d.w*c+v*d.d*s,q.z-u*d.w*s+v*d.d*c]);
  return L
}
// the glass roof is solid from outside
function roof(x,y,z){
  for(const m of base.m){
    if(!DOME(m.t)||ROUND.soft(m))continue;
    const[X,Y,Z]=mid(m),h=y-Y-3.4,r=DOME(m.t).r+.35,up=r*LIFEKIT.TALL+.3;
    if(h<0||h>up+.5)continue;
    if(Math.hypot((x-X)/r,(z-Z)/r,h/up)<1)return true
  }
  return false
}
// the build list picture shows what grows there too
function sample(g,d){
  for(const[t,x,z,r,crop]of kit(d)){
    const o=itemG(t),B=crop&&cropB(t,crop,3);
    o.position.set(x,0,z);
    o.rotation.y=r;
    if(B)o.add(new T.Mesh(B.a,mLeaf));
    g.add(o)
  }
}

/* ---- what the player reads ---- */
function status(h){
  const g=h.g;
  if(!h.rooms||!g.on)return''; // without power the title says all there is to say
  const L=beds(g),ripe=L.reduce((n,q)=>n+(q.s?FARMING.ready(q):FISHFARM.ready(q)?1:0),0);
  return[
    WATER.status(g),
    ripe?`Food: ${ripe} ready`:L.length?'Food: growing':FARMING.idle()?'Food: not planted':'Food: none'
  ].map(s=>s.replace(/ /g,'\u00a0')).join('  ')
}
const TEXT={
  oxygen:`Makes air for ${OXYGEN} people in this base. Close by, it fills your tank outside too.`,
  filter:'Clean water to drink, and for every plot on the same power.'
};
function itemText(q){
  if(FISHFARM.isFarm(q))return FISHFARM.text(q);
  const t=TEXT[q.t];
  return t?t+(POWER.on(q)?' It\'s running.':' It has no power, so it\'s switched off.'):''
}
const ABOUT={
  farmdome:`Room for the plots you grow food in. Beside a generator, it makes air for ${LEAVES.farmdome} more people.`,
  domeF:`Room for the plots you grow food in. Beside a generator, it makes air for ${LEAVES.domeF} more people.`,
  bigdome:`Room for plots and fruit trees, enough to feed a town. Beside a generator, it makes air for ${LEAVES.bigdome} more people.`,
  grand:`Beside a generator, the great tree makes air for ${LEAVES.grand} more people.`,
  oxygen:`Makes air for ${OXYGEN} people.`,
  filter:'Water to drink, and plants grow three times faster.',
  tidefilter:`Goes on the sea floor outside. One drink every ${WATER.MAKE} seconds for every sink on the same power, and plants grow three times faster.`,
  fishfarm:'Raises fish for the kitchen. Goes on the sea floor outside.'
};
const note=t=>G.story&&ABOUT[t]?' '+ABOUT[t]:'';

/* ---- the next thing to aim for: air, then water, then food. The first room and its power come before, in toolbar.js ---- */
const has=t=>base.it.some(t=='filter'?WATER.is:q=>q.t==t);
// more people than the plots can feed. Played by script: 14 places fed 11 people, and just about
function hungry(){
  const n=COLONY.L.length;
  return n&&base.food<n*3&&base.it.reduce((a,q)=>a+(q.s?q.s.length*(ITEMS[q.t].tree?4:1):0),0)<n*1.3
}
function goal(w){
  if(G.dev||!base.m.length||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  const t=!G.easy&&!has('oxygen')?'oxygen':!has('filter')?WATER.kind():base.it.some(q=>ITEMS[q.t].grow)?'':base.m.some(m=>DOME(m.t))?'plotq':ROUND.farm();
  const dark=POWER.grids.some(g=>g.rooms&&!g.on),
    thin=!G.easy&&POWER.bases.find(h=>{const a=h.g.on&&air(h);return a&&a.make&&a.use>a.make});
  if(dark)return POWER.dim();
  if(thin)return[`${thin.name} makes air for ${air(thin).make} people, and ${air(thin).use} live there. Add an oxygen generator.`,80];
  if(!t&&!G.life&&FARMING.idle())return[`Your plots are empty. ${FARMING.howTo()}.`,100];
  if(!t)return hungry()?short('plotq')?w('plotq'):[`Food is getting low for ${COLONY.L.length} people. Place another plot in any room`,80]:null;
  if(short(t))return w(t);
  return[`${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`}, then ${ITEMS[t]&&ITEMS[t].grow||DOME(t)?'Farming':'Power and air, Life support'}: ${PN(t)}`,100]
}
function step(dt){
  if(!G.story||menuUp)return;
  for(const h of POWER.bases)breathe(h,dt);
  if((wait-=dt)>0)return;
  wait=1;
  if(G.life||G.dev||!D.on)return;
  if(POWER.grids.some(g=>g.rooms&&runs(g,'oxygen')&&runs(g,'filter')&&beds(g).length)){
    G.life=1;
    SOUND.store();
    say('Your base can keep you alive now. It makes its own air, water and food.');
    save()
  }
}

/* ---- saves: `ox` is 1 for games that play by these rules, 0 for bases from before them ---- */
const dumpL=()=>({ox:G.easy?0:1,life:G.life?1:0});
function loadL(s){
  G.life=s.life?1:0;
  G.easy=s.ox===0||s.ox==null&&(base.m.length>0||city.b.some(b=>POWER.isGen(b.t)))
}
return{OXYGEN,air,airOn,fill,airMake,mast,nest,furnish,upgrade,roof,sample,status,itemText,note,goal,step,dump:dumpL,load:loadL}
})();
