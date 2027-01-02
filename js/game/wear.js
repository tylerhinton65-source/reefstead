/* ---------- What you wear: a diver with a place for every piece of gear, in the inventory ----------
   Tyler, Dec 28 2026: "an interface where i can put gear in different slots, like a feet slot has the fins, back slot has the scuba tank".
   Gear is made at the workshop (gear.js) or from blueprints (js/loot.js) and is put on by itself. Click it to take it off: then it is in
   your backpack, takes a slot there and does nothing until you put it on again. Nothing is ever lost.
   A new piece of gear: its id in the `ids` of its place. The best one comes last and is the one you see, except on your back, where tanks add up.
   WEAR.off(id)   true when that gear is taken off. LOOT and GEAR ask this before they count what it does
   WEAR.stage(v,make)   the diver with a place for each, for the inventory. v is 'a' or 'b', make(place) gives the button
   WEAR.loose()   the places whose gear you took off
   WEAR.about(key)   its card: {n,txt,pic,icon,worn}. worn is undefined when there is nothing to take off */
const WEAR=(()=>{
const SLOTS=[
  {k:'head',n:'Head',ids:['light'],free:'Room for a light. The workshop makes a flashlight.'},
  {k:'face',n:'Face',ids:['reb'],free:'Room for a rebreather, which makes your air last longer.'},
  {k:'back',n:'Back',ids:['tank','pony','pony2'],
    get free(){return G.craft?'Your air tank. There is room beside it for a pony tank with spare air, from the workshop.':'Room for a bigger tank.'}},
  {k:'body',n:'Body',ids:['suit1','suit2'],
    get free(){return G.craft?'Your trusty old swimsuit. The workshop makes a wetsuit, which keeps you warm.':'Your trusty old swimsuit. There is nothing better to wear yet.'}},
  {k:'hip',n:'Hip',ids:['satchel'],free:'Room for a bag. The blueprint for one is out there in pieces.'},
  {k:'wrist',n:'Wrist',ids:['scan'],free:'Room for something that points the way. The blueprint is out there in pieces.'},
  {k:'feet',n:'Feet',ids:['fins'],free:'Bare feet. The workshop makes fins.'},
  {k:'tool',n:'Multitool',ids:['cutter','lamp'],fixed:1,free:'Room for better parts: a cutter head and a lamp head, both from blueprints.'}
];
const of=k=>SLOTS.find(q=>q.k==k);
let away=new Set; // places whose gear is taken off
const off=id=>away.size>0&&SLOTS.some(q=>away.has(q.k)&&q.ids.includes(id));
// what you have for a place, the workshop's first and the found one after it: [{name,txt,pic or icon}]
const have=q=>[...GEAR.worn().filter(g=>q.ids.includes(g.id)),...LOOT.gear().filter(g=>q.ids.includes(g.id))];
function about(k){
  const q=of(k),L=have(q);
  // the survival rules give you a good tank from the start
  if(!L.length&&k=='back'&&G.craft)return{n:'Your tank',txt:`Holds ${clock(airMax())} of air. It fills up by itself wherever there is air.`,pic:thumb.gtank||(thumb.gtank=partThumb('gtank'))};
  if(!L.length)return{n:q.n,txt:q.free};
  const best=L[L.length-1];
  return{
    n:L.length>1&&(k=='back'||q.fixed)?L.map(g=>g.name).join(' and '):best.name,
    txt:L.length>1&&(k=='back'||q.fixed)?L.map(g=>g.txt).join(' '):best.txt,
    pic:(L.find(g=>g.pic)||{}).pic,icon:best.icon,worn:q.fixed?undefined:!away.has(k)
  }
}
function turn(k){
  const v=about(k).worn;
  if(v===undefined)return;
  if(v)away.add(k);else away.delete(k);
  LOOT.count();
  G.air=Math.min(G.air,airMax());
  SOUND.pick();
  save()
}

// a new piece that starts in your backpack, while the tutorial shows how to put it on
function pack(id){
  const q=SLOTS.find(q=>q.ids.includes(id));
  if(q&&!q.fixed)away.add(q.k)
}

/* ---- the diver: two ways to show the same one (Tyler, Dec 30 2026: "slots for your diver", and "both"). `a`, out at sea: a big glowing figure
   with round places round it, and a line from each to where it is worn. `b`, at a base and on a phone: a smaller one between two rows of
   square places. The pictures in art/diver-*.webp were taken in the game, from a colonist in diving gear: with or without a suit and fins. The satchel,
   the finder and the headlamp lie over it. No helmet (Tyler, Jan 2 2027: "can we take the fishbowl helm off?"). Nothing is drawn for this while you play. PLACE: where the round place is, and where its line ends, in parts of the whole ---- */
const PLACE={head:[58,64,390,116],body:[58,270,345,290],hip:[58,478,361,412],
  face:[782,64,419,147],back:[782,270,484,338],wrist:[782,478,520,399],feet:[782,672,461,720]};
const W=840,H=790,LEFT=['head','body','hip','feet'],RIGHT=['face','back','wrist'];
const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const on=k=>{const a=about(k);return!!(a.worn||a.worn===undefined&&a.pic)};
function figure(v){
  const f=mk('div','fig'),pic=n=>{const p=new Image;p.src=`art/diver-${n}-${v}.webp`;p.alt='';p.draggable=false;f.append(p)};
  pic(on('body')?on('feet')?'suit-fins':'suit':on('feet')?'fins':'bare');
  for(const k of['hip','wrist','head'])if(on(k))pic(k);
  if(on('head'))f.append(mk('i','lamp'));
  return f
}
// make(place) gives the button for a place. It is what makes this part of the inventory
function stage(v,make){
  const e=mk('div','diver '+v),L=v=='b'?null:document.createElementNS('http://www.w3.org/2000/svg','svg');
  e.append(figure(v));
  if(L){
    L.setAttribute('viewBox',`0 0 ${W} ${H}`);
    L.innerHTML=Object.entries(PLACE).map(([k,[x,y,a,b]])=>{
      const s=x<a?1:-1,x0=x+s*62,m=Math.abs(b-y)<9?x0:x0+(a-x0)*.42;
      return`<g class="${on(k)?'':'free'}"><path d="M${x0} ${y}H${m.toFixed(0)}L${a} ${b}"/><circle cx="${a}" cy="${b}" r="5"/></g>`
    }).join('');
    e.append(L)
  }
  for(const k of[...LEFT,...RIGHT]){
    const q=of(k),n=about(k),b=make(q),d=mk('div','place '+k,b,mk('span','',mk('small','',q.n),mk('b','',n.n==q.n||n.worn===false?'Empty':n.n)));
    if(v=='a'){
      d.style.left=PLACE[k][0]/W*100+'%';
      d.style.top=PLACE[k][1]/H*100+'%'
    }
    e.append(d)
  }
  return e
}
// what you took off is in your backpack, and takes a slot there
const loose=()=>SLOTS.filter(q=>away.has(q.k)&&have(q).length).map(q=>q.k);
const picture=a=>{
  if(a.pic){const p=new Image;p.src=a.pic;p.alt='';return p}
  const s=document.createElement('span');
  s.style.display='contents';
  if(a.icon)s.innerHTML=`<svg viewBox="0 0 64 68"><path d="${a.icon}"/></svg>`;
  return s
};
return{SLOTS,off,about,turn,pack,stage,loose,picture,get away(){return[...away]},
  load:s=>{away=new Set((s.wr||[]).filter(of));LOOT.count()},
  dump:()=>away.size?{wr:[...away]}:{}}
})();
