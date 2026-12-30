/* ---------- What you wear: a diver with a place for every piece of gear, in the inventory ----------
   Tyler, Dec 28 2026: "an interface where i can put gear in different slots, like a feet slot has the fins, back slot has the scuba tank".
   Gear is made at the workshop (gear.js) or from blueprints (js/loot.js) and is put on by itself. Click a place to read about it and
   to take it off or put it on again. What you take off does nothing until you wear it again; nothing is ever lost.
   A new piece of gear: its id in the `ids` of its place. The best one comes last and is the one you see, except on your back, where tanks add up.
   WEAR.off(id)   true when that gear is taken off. LOOT and GEAR ask this before they count what it does
   WEAR.section(open,choose)   the part of the inventory: open is the place you picked, choose(key) is called on a click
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
  G.air=Math.min(G.air,airMax()+(G.snack||0));
  SOUND.pick();
  save()
}

/* ---- the diver ---- */
const css=document.createElement('style');
css.textContent=`#wear{display:grid;grid-template-columns:minmax(0,1fr) 138px minmax(0,1fr);gap:7px 8px;align-items:stretch}
#wear svg.me{grid-column:2;grid-row:1/5;width:138px;height:100%;min-height:250px;overflow:visible}
#wear button{display:grid;grid-template-columns:46px 1fr;align-items:center;gap:0 9px;min-height:58px;padding:4px 9px 5px 5px;text-align:left;border-radius:11px;line-height:1.15;background:var(--well);box-shadow:inset 0 1px 3px #000a}
#wear button:nth-child(odd){grid-column:1}#wear button:nth-child(even){grid-column:3}
#wear button:hover{box-shadow:inset 0 0 0 1.5px #5ff0dc80}#wear button.on{box-shadow:inset 0 0 0 2px var(--lit)}
#wear .pic{width:46px;height:46px;display:grid;place-items:center;overflow:hidden;border-radius:9px;background:radial-gradient(#59c8cf33,#59c8cf08)}
#wear .pic img{width:46px;height:46px;object-fit:contain;transform:scale(1.7)}#wear .pic svg{width:32px;height:32px;fill:none;stroke:#7cc6ff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#wear small{display:block;font-size:12.5px;font-weight:600;color:var(--soft)}#wear b{display:block;font-size:14.5px;font-weight:600;color:var(--ink)}
#wear .none b,#wear .off b{color:var(--soft);font-weight:500}#wear .none .pic{background:none;box-shadow:inset 0 0 0 1.5px #8ff5e433}#wear .off .pic>*{opacity:.35}
#wear .me g[data-k]{transition:opacity .25s}#wear .me g.lit{filter:drop-shadow(0 0 5px #5ff0dc)}
@media(max-width:560px){#wear{grid-template-columns:1fr 1fr}#wear svg.me{display:none}#wear button:nth-child(n){grid-column:auto}}`;
document.head.append(css);
const LIMB=(d,w,c)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
// two strokes, one inside the other, give a limb a dark edge
const both=(d,w,c)=>LIMB(d,w+4,'#04212c')+LIMB(d,w,c);
const SKIN='#d9a27f',SUIT='#23687a',DARK='#26343a',TEAL='#2fb0c0',CORAL='#ff7a4d',GOLD='#e0b32c';
const PARTS={
  back:`<g fill="${GOLD}" stroke="#04212c" stroke-width="2"><rect x="37" y="50" width="25" height="86" rx="12"/><rect x="76" y="50" width="25" height="86" rx="12"/></g><path d="M50 50v-9h38v9" stroke="#aebbc0" stroke-width="5"/>`,
  feet:`<g fill="${TEAL}" stroke="#04212c" stroke-width="2" stroke-linejoin="round"><path d="M49 219l12 2 1 31q-14 5-29 0z"/><path d="M89 219l-12 2-1 31q14 5 29 0z"/></g><path d="M49 226l-5 23M55 227l-1 24M89 226l5 23M83 227l1 24" stroke="#e9efe9" stroke-width="1.6"/>`,
  face:`<path d="M58 46q-13 10-9 27M80 46q13 10 9 27" stroke="${DARK}" stroke-width="5"/><rect x="51" y="70" width="36" height="25" rx="7" fill="#e9efe9" stroke="#04212c" stroke-width="2"/><circle cx="69" cy="82" r="5" fill="#8ff5e4"/><rect x="60" y="42" width="18" height="10" rx="5" fill="${CORAL}" stroke="#04212c" stroke-width="1.5"/>`,
  head:`<path d="M51 20q18-9 36 0" stroke="${DARK}" stroke-width="5"/><circle cx="69" cy="15" r="13" fill="#fff3c4" opacity=".3"/><circle cx="69" cy="15" r="7" fill="#fff3c4" stroke="${CORAL}" stroke-width="3"/>`,
  hip:`<path d="M53 129h32" stroke="${DARK}" stroke-width="5"/><rect x="83" y="123" width="23" height="25" rx="6" fill="#b98a4e" stroke="#04212c" stroke-width="2"/><path d="M84 133h21" stroke="#04212c" stroke-width="1.6"/>`,
  wrist:`<path d="M20 119l15 5" stroke="${DARK}" stroke-width="8"/><circle cx="27" cy="121" r="7.5" fill="#8ff5e4" stroke="#04212c" stroke-width="2"/><path d="M27 121l3-4" stroke="#04212c" stroke-width="1.8"/>`,
  tool:`<path d="M112 137l9 17" stroke="#aebbc0" stroke-width="10"/><path d="M121 154l4 8" stroke="${CORAL}" stroke-width="6"/>`
};
// the suit you wear, or else your own swimsuit
const suitOf=()=>WARMKIT.SUITS['suit'+GEAR.warm()];
const BODY=(q=suitOf(),limb=q?q.arm:SKIN,line=q?q.line:'#5ff0dc')=>both('M58 140L56 180L55 214',18,limb)+both('M80 140L82 180L83 214',18,limb)+both('M48 70L34 98L27 128',14,limb)+both('M90 70L104 98L111 128',14,limb)+
  `<path d="M47 62q22-9 44 0q5 2 4 9l-6 38l3 34q-10 8-23 1q-13 7-23-1l3-34l-6-38q-1-7 4-9z" fill="${q?q.c:SUIT}" stroke="#04212c" stroke-width="2"/><path d="M69 62v78" stroke="${line}" stroke-width="2" opacity=".6"/>
  <path d="M69 46v13" stroke="${SKIN}" stroke-width="13"/><ellipse cx="69" cy="33" rx="17" ry="20" fill="${SKIN}" stroke="#04212c" stroke-width="2"/><path d="M52 31q-2-21 17-21t17 21q-8-9-17-9t-17 9z" fill="#4a3322"/>
  <rect x="53" y="26" width="32" height="15" rx="7" fill="#9be8f0" stroke="${DARK}" stroke-width="3"/><path d="M58 33l5-4" stroke="#fff" stroke-width="2"/>`;
function diver(pick){
  const on=k=>about(k).worn||of(k).fixed,part=k=>`<g data-k="${k}"${pick==k?' class="lit"':''}${on(k)?'':' opacity="0"'}>${PARTS[k]}</g>`,
    s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 138 258');
  s.setAttribute('class','me');
  s.setAttribute('aria-hidden','true');
  s.innerHTML=`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${part('back')}${part('feet')}${pick=='body'?'<g class="lit">':'<g>'}${BODY()}</g>${['face','head','hip','wrist','tool'].map(part).join('')}</g>`;
  return s
}
const picture=a=>{
  if(a.pic){const p=new Image;p.src=a.pic;p.alt='';return p}
  const s=document.createElement('span');
  s.style.display='contents';
  if(a.icon)s.innerHTML=`<svg viewBox="0 0 64 68"><path d="${a.icon}"/></svg>`;
  return s
};
function section(pick,choose){
  const box=document.createElement('div');
  box.id='wear';
  for(const q of SLOTS){
    const a=about(q.k),b=document.createElement('button'),p=document.createElement('span'),t=document.createElement('span'),n=document.createElement('small'),w=document.createElement('b'),empty=!have(q).length;
    p.className='pic';
    p.append(picture(a));
    n.textContent=q.n;
    w.textContent=empty?q.fixed?'No extra parts':'Empty':a.worn===false?a.n+', off':a.n;
    t.append(n,w);
    b.append(p,t);
    b.className=(empty?'none':a.worn===false?'off':'')+(pick==q.k?' on':'');
    b.setAttribute('aria-pressed',pick==q.k);
    b.onclick=()=>choose(q.k);
    box.append(b)
  }
  box.append(diver(pick));
  return box
}
return{SLOTS,off,about,turn,section,picture,get away(){return[...away]},
  load:s=>{away=new Set((s.wr||[]).filter(of));LOOT.count()},
  dump:()=>away.size?{wr:[...away]}:{}}
})();
