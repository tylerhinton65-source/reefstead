/* ---------- Life support: air, water and food for your base ----------
   Survival only. An oxygen generator, a water filter and a farm dome, each with power, make a base you can live in.
   - Air: each generator with power supports OXYGEN people, however many rooms there are. While it runs, the base's oxygen level climbs
     bit by bit, and it sinks slowly when it stops. A base at 0% still fills half a tank, one at 100% the whole tank.
   - Water: a filter waters every bed on the same power, however far off. Drinking is in needs.js.
   - Food: a farm dome comes with four beds, already planted.
   Nothing here can hurt you: a base without them is still dry and safe. Bases from saves made before this (G.easy) keep their air for free. */
const SUPPORT=(()=>{
const CROP=['lettuce','tomato','carrot','berry'],HEAD=.4; // what a new dome grows, and how far along it starts
const OXYGEN=6;                                            // people one generator supports
const FILL=[15,8],SINK=240;                                // seconds one generator needs to fill a base: to start with, and for each square of floor. Seconds to run empty
const NEAR=7;                                              // a generator outside also fills your tank this close
let wait=0;

/* ---- who has what ---- */
const runs=(g,t)=>!!g&&g.on&&g.own.some(q=>q.t==t);
const beds=g=>g?g.own.filter(q=>q.crop||FISHFARM.isFarm(q)):[];
const airMake=t=>t=='oxygen'?OXYGEN:0;
// one base (POWER's q.hb): how many people it makes air for, how many live there (the colonists at your first base, and you), and its level
function air(h){
  if(h.o2==null){h.o2=0;breathe(h,0)} // the wiring just changed
  let make=0;
  if(h.g.on)for(const q of h.own)if(!LEAKS.wet(q))make+=airMake(q.t);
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
// how much of your tank fills here, from half to all of it
function airOn(p){
  if(!G.story||G.dev)return 1;
  if(base.it.some(q=>q.t=='oxygen'&&POWER.on(q)&&Math.hypot(q.x-p.x,q.z-p.z)<NEAR&&Math.abs(q.y-p.y)<6))return 1;
  const h=POWER.roomOn(p)&&POWER.baseAt(p),a=h&&air(h);
  return a?.5+.5*a.level:.5
}

/* ---- the dome's own beds: four around the mast, standing on its floor ---- */
const mid=m=>[(m.i+.5)*CE,m.y0+m.l*LV,(m.k+.5)*CE];
function furnish(m){
  const[X,Y,Z]=mid(m),b=LIFEKIT.BED;
  CROP.forEach((crop,i)=>{
    const r=i*PI/2,c=Math.cos(r),s=Math.sin(r);
    addItem({t:'domebed',x:X+b*c+b*s,y:Y,z:Z-b*s+b*c,r,out:0,crop,age:CROPS[crop].time*HEAD})
  })
}
// the glass roof is solid from outside
function roof(x,y,z){
  for(const m of base.m){
    if(m.t!='farmdome')continue;
    const[X,Y,Z]=mid(m),h=y-Y-3.4;
    if(h<0||h>4.2)continue;
    const r=LIFEKIT.R+.35;
    if(Math.hypot((x-X)/r,(z-Z)/r,h/(r*LIFEKIT.TALL+.3))<1)return true
  }
  return false
}
// the build list picture shows the beds too
function sample(g){
  for(let i=0;i<4;i++){
    const r=i*PI/2,c=Math.cos(r),s=Math.sin(r),b=LIFEKIT.BED,o=itemG('domebed'),B=cropB('domebed',CROP[i],3);
    o.position.set(b*c+b*s,0,-b*s+b*c);
    o.rotation.y=r;
    o.add(new T.Mesh(B.a,mLeaf));
    g.add(o)
  }
}

/* ---- what the player reads ---- */
function status(h){
  const g=h.g;
  if(!h.rooms||!g.on)return''; // without power the title says all there is to say
  const L=beds(g),ripe=L.filter(q=>q.st>2).length;
  return[
    runs(g,'filter')?'Water: on':'Water: none',
    ripe?`Food: ${ripe} ready`:L.length?'Food: growing':'Food: none'
  ].map(s=>s.replace(/ /g,'\u00a0')).join('  ')
}
const TEXT={
  oxygen:`Makes air for ${OXYGEN} people in this base. Close by, it fills your tank outside too.`,
  filter:'Clean water to drink, and for every bed on the same power.'
};
function itemText(q){
  if(FISHFARM.isFarm(q))return FISHFARM.text(q);
  const t=TEXT[q.t];
  return t?t+(POWER.on(q)?' It\'s running.':' It has no power, so it\'s switched off.'):''
}
const ABOUT={
  farmdome:'Comes with four beds, already planted.',
  oxygen:`Makes air for ${OXYGEN} people.`,
  filter:'Water to drink, and beds grow three times faster.',
  fishfarm:'Raises fish for the kitchen. Goes on the sea floor outside.'
};
const note=t=>G.story&&ABOUT[t]?' '+ABOUT[t]:'';

/* ---- the next thing to aim for: air, then water, then food. The first room and its power come before, in toolbar.js ---- */
const has=t=>base.it.some(q=>q.t==t);
function goal(w){
  if(G.dev||!base.m.length||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  const t=!G.easy&&!has('oxygen')?'oxygen':!has('filter')?'filter':!base.it.some(q=>ITEMS[q.t].grow)?'farmdome':'';
  const dark=POWER.grids.some(g=>g.rooms&&!g.on),
    thin=!G.easy&&POWER.bases.find(h=>{const a=h.g.on&&air(h);return a&&a.make&&a.use>a.make});
  if(dark)return['A base has no power. Add a turbine, solar raft or battery nearby.',50];
  if(thin)return[`${thin.name} makes air for ${air(thin).make} people, and ${air(thin).use} live there. Add an oxygen generator.`,80];
  if(!t)return null;
  if(short(t))return w(t);
  return[`${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`}, then Life support: ${PN(t)}`,100]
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
return{air,airOn,airMake,furnish,roof,sample,status,itemText,note,goal,step,dump:dumpL,load:loadL}
})();
