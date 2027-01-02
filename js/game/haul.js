/* ---------- What comes from far away ----------
   Survival only. Fire glass (fireglass.js), pearls (clams.js) and kelp silk (silk.js) are only found far from home, and only big things
   for later cost them: MATS and their PRICE in js/haul.js. Everything about paying is here, for all three.
   A new game asks for none of it until the galleon's pack is open (on). Games from before get a gift of each to start with.
   What you pick up is carried home first (carry.js). G.res[k] is what is in your stores, G.spent[k] what went into things you built. Taking something apart never gives back more than was ever paid,
   because what older saves had built was built without it. `fr` in the save, and `fg` for fire glass.
   G.said remembers per material: want (you looked at something that needs it), got, map, seen, gift. */
const HAUL=(()=>{
const{MATS}=HAULKIT,by={};
for(const m of MATS)by[m.k]=m;
const on=()=>GLASS.on();
// how much of m this costs. A furnished room costs what is in it
// TREE: prices only games with tech packs have, so an older game never finds something dearer than it was
const price=(m,t)=>(G.tree>=2?m.TREE?.[t]:undefined)??m.PRICE[t]??0;
const cost=(m,t)=>price(m,t)||(PIECES[t]?.kit&&PIECES[t].shell?PIECES[t].kit.reduce((n,[q])=>n+price(m,q),0):0);
const need=(t,k)=>on()?cost(by[k],t):0;
// what you are short of: [how many, in words]
const lacks=t=>G.dev?[]:MATS.map(m=>[need(t,m.k)-G.res[m.k],m]).filter(q=>q[0]>0);
const lack=t=>lacks(t).map(([n,m])=>[n,`${m.n.toLowerCase()} ${m.from}`]);
const want=t=>{for(const[,m]of lacks(t))G.said[m.k+'want']=1};
function pay(t,d){
  for(const m of MATS){
    const k=m.k,p=d>0?need(t,k):cost(m,t),n=Math.min(d>0?G.res[k]:G.spent[k]||0,p);
    if(!n)continue;
    G.res[k]-=n*d;
    G.spent[k]=(G.spent[k]||0)+n*d
  }
}
// the little prices in the build lists
function tag(t,box){
  for(const m of MATS){
    const n=need(t,m.k);
    if(!n)continue;
    const e=document.createElement('span'),o=document.createElement('i');
    o.style.background=m.c;
    e.append(o,''+n);
    e.title=m.n;
    if(!G.dev&&G.res[m.k]<n){e.className='no';G.said[m.k+'want']=1}
    box.append(e)
  }
}
const list=C=>MATS.filter(m=>C(m)).map(m=>`${C(m)} ${m.n.toLowerCase()}`).join(', ');
// in words, for one thing or a whole list
const words=(...L)=>list(m=>L.reduce((n,t)=>n+need(t,m.k),0));
// for the lists of what you own: only once it means something to you
const row=()=>[...MATS.filter(m=>G.res[m.k]||G.said[m.k+'got']).map(m=>[m.n,G.dev?'∞':G.res[m.k],m.c,m.k]),...CARRY.row()];
function earn(k,n){
  G.res[k]+=n;
  G.said[k+'got']=1;
  resHud()
}

/* ---- finding it ---- */
const spots={glass:()=>GLASS.DEP,pearl:()=>CLAMS.first(),silk:()=>SILK.first()};
const near={glass:()=>GLASS.close(16),pearl:()=>CLAMS.close(26),silk:()=>SILK.close(26)};
let wait=3;
function step(dt){
  if(!G.story||!on()||!D.on||D.in||(wait-=dt)>0)return;
  wait=.5;
  const talk=s=>{wait=9;say(s)};
  for(const{k,n,gift,use,way,first}of MATS){
    if(G.said[k+'gift']==1){G.said[k+'gift']=2;return talk(`New: ${n.toLowerCase()}, for ${use}. ${gift} are in your stores. ${way}`)}
    if(G.said[k+'want']&&!G.said[k+'map']){G.said[k+'map']=1;return talk(way+'. It is on your map now')}
    if(!G.said[k+'got']&&!G.said[k+'seen']&&near[k]()){G.said[k+'seen']=1;return talk(first)}
  }
}
// on the heading strip from the moment you want some until you have your first
const marks=p=>!on()||G.dev?[]:MATS.filter(m=>G.said[m.k+'want']&&!G.said[m.k+'got']).map(m=>[spots[m.k](),m]).filter(([q])=>q&&Math.hypot(q.x-p.x,q.z-p.z)>q.r)
  .map(([q,m])=>[q.x,q.z,m.c,toFeet(Math.hypot(q.x-p.x,q.z-p.z)),0]);
// on the map. The deposit of fire glass is there already
const chart=()=>!on()?[]:MATS.filter(m=>m.k!='glass').map(m=>[spots[m.k](),m]).filter(q=>q[0]).map(([q,m])=>({x:q.x,z:q.z,s:4.6,c:m.c,n:m.n}));

/* ---- saves ---- */
function clear(){
  G.spent={};
  wait=5
}
function dump(){
  const{glass,...o}=G.spent;
  return Object.values(o).some(Boolean)?{fr:o}:{}
}
function load(s){
  G.spent={...s.fr,glass:s.fg&&s.fg.s||0};
  if(on()&&s.res)for(const{k,gift}of MATS)if(s.res[k]===undefined&&!G.said[k+'gift']){G.res[k]=gift;G.said[k+'gift']=1}
}
return{MATS,on,cost,need,lack,want,pay,tag,words,row,earn,step,marks,chart,clear,dump,load}
})();
