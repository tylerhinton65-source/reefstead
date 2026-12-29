/* ---------- Tech packs: what a new game starts without, and how exploring opens it ----------
   Every landmark hides ancient things (js/parts.js), ten of them, or twenty in Atlantis. Bring them all home and its pack opens at the workbench: everything in PACKS,
   and one showpiece out of PICKS that you choose. What is in no pack yet goes in LATER.
   To change what a landmark opens, move ids between `opens` (and LATER) and change `words` to match.
   Only games started since then have this: `tree` in the save (START_STORY) is 2. With tree 1, the first version, only PICKS, LATER and `first` packs are
   locked, and the relic by itself opens one of PICKS; a landmark's finds together open one more. Older saves, the finished city, the sandbox
   and dev mode have everything open. What you opened is kept with the blueprints (LOOT.made).
   TECH.no(id)      why a piece or a sub can't be built yet, or '' when it can. The id is a piece (TABS) or a sub (SUBS)
   TECH.count(l)    how many of a landmark's finds you have. TECH.all(l): all of them
   TECH.seek()      [the count and a hint for the goal line, 0 to 1]
   TECH.left()      showpieces you may still choose
   TECH.floors()    how many floors a tower may have
   Tyler's list of all packs: "Gone to Atlantis: tech packs" (Claude Doc, see docs/systems.md). Keep the two the same. */
const TECH=(()=>{
// What each pack opens: about a fifth of all blueprints each (Tyler, Dec 28 2026), and what belongs together opens together.
// Each landmark gives a better ride to the next one. The order here is the order the game leads you in
const PACKS={
  galleon:{l:'the galleon',opens:['tadpole','quay','lift','round','solarbig','batbig','bigdome','juke','snack1','snack7','popc','cposter','pframe','borne','rugstar'],
    words:'the Tadpole, a small sub, with a dock to build it in, your first tower, elevators, a large solar array, battery banks, the big farm dome, '+
      'and small comforts like a jukebox, snack bars and movie posters',
    near:75,say:'parts',sign:'Galleon',
    way:'When you like: there is more of that glow in the galleon'},
  wreck:{l:'the sunken aircraft carrier',opens:['minnow','stop','geo','bar','gym','mwhale','barc','bar1','bar3','bar7','tread','dumb','pbag','reels','pwall'],
    words:'the Minnow, a bigger and faster sub, monorail stations, geothermal plants, a bar, a gym, an old film projector, and the leaping whale statue',
    near:115,say:'carrier',sign:'Star plate',
    lit:'And the star plate has lit up. It points to something very big, far out on the sand. It is on your map now.',
    way:'When you like: the star plate points to something big'},
  atlantis:{l:'Atlantis',opens:['bridge','grand','swim','cinema','everin','everout','pool','hottub','lounge','parasol','guard','floats','cscreen','cseats','cbig','ticket','ropes','carpet'],
    words:'the grand dome, skybridges from tower to tower, towers of six floors, a swimming pool, a movie theater, and Everlights, which shine for good and never need power',
    near:230,few:10,say:'atlantis',sign:'Atlantis',
    lit:'And now you know where to go. It is on your map now. You quit your job for this.',
    way:'Atlantis is really there. Go and see it'},
  harbor:{l:'Farewell Harbor',opens:['manatee','fishfarm','shops','workshop','shclo','shgift','shflo','clothes1','clothes7','books1','books7','flowers1','flowers7',
      'bill','billt','tvt','radar','mbill'],
    words:'the Manatee, the biggest sub of all, shops, a workshop to keep them stocked, the fish farm, signs and screens, and a giant billboard',
    near:130,say:'harbor',sign:'The way they came',
    lit:'And one of the fragments is a sailing chart. Everybody who ever moved to Atlantis left from the same harbor. It is on your map now.',
    way:'When you like: find the harbor where the ships to Atlantis left'},
  babylon:{l:'the Hanging Gardens',they:1,opens:['twist','spire','oval','long','wide','pyr','mpos','mjerry','edentree','edenpillar','edenpot','edenbowl','upool','wet1','wet7','cabana'],
    words:'five new kinds of tower, as tall as you like, a pyramid, a giant Poseidon, coral trees and hanging plants, a big pool with its own bar, and Jerry in solid gold',
    near:240,say:'eden',sign:'A garden, delivered',
    lit:'And one ticket was never for Atlantis. It says: one way, to the gardens, please bring a watering can. It is on your map now.',
    way:'When you like: somebody left the harbor for a garden'},
  // side: a place to find by yourself. Nothing waits for it. in: when you are there
  cave:{l:'the Lantern Deep',opens:['capout','gemout','capin','axotank'],side:1,in:()=>UNDER.deep,
    words:'lantern willows and crystal clusters for the sea floor, a lantern plant for your rooms, and a tank with a very small axolotl in it',near:170,say:'deep'}
};
/* Nobody loses anything. What a pack gave in games that began before the five landmarks (tree 1 and 2), it still gives there, on top of what it
   gives now. Then you also chose between a tower and everlights with every pack, and the second pack brought the one you had left.
   FIRST: with tree 1 only this was locked at all */
const FUN=TABS.fun.slice(1).filter(id=>!['ltable','food1','food7'].includes(id)); // what a canteen needs was always open
const WAS={
  galleon:['tadpole','quay','lift','bridge','solarbig','batbig','bigdome','fishfarm','bar','gym','cinema','swim','shops','workshop',
    'bill','billt','tvt','radar','mbill','mjerry',...FUN],
  wreck:['stop','geo','minnow','mwhale','quay'],
  harbor:['manatee'],
  atlantis:['grand','long','wide','oval','twist','spire','pyr','mpos','manatee']
};
const FIRST=['round','everin','everout',...WAS.wreck,...WAS.harbor,...WAS.atlantis];
for(const L of[...Object.values(PACKS).map(p=>p.opens),...Object.values(WAS)])L.push(...L.filter(id=>PIECES[id+'R']).map(id=>id+'R')); // the same rooms as domes
const FEW=7;   // from this many on, the hints name the rooms that are left
const LATER=[]; // locked, but in no pack yet
const tree=()=>G.story&&!!G.tree;
const old=()=>G.tree<3; // a game from before the five landmarks
// opened by something that opened it when this game began
const kept=id=>{
  if(!old())return false;
  if(['tadpole','quay'].includes(id)&&LOOT.made.has('tadpole'))return true;
  const n=MAIN.filter(opened).length+(G.tree==1&&found()?1:0);
  if(id=='round'&&(LOOT.made.has('tower')||n))return true;
  if(['everin','everout'].includes(id)&&(LOOT.made.has('everlight')||n>1))return true;
  return Object.keys(WAS).some(l=>opened(l)&&WAS[l].includes(id))
};
const found=()=>LOOT.items.filter(q=>q.d.t=='relic'&&q.got).length;
const finds=l=>LOOT.items.filter(q=>q.where==l&&(q.d.t=='part'||q.d.t=='relic'));
const many=l=>({10:'ten',20:'twenty'})[finds(l).length]||finds(l).length;
const fewOf=l=>PACKS[l].few||FEW;
const count=l=>finds(l).filter(q=>q.got).length;
const all=l=>finds(l).every(q=>q.got);
const opened=l=>LOOT.made.has('pack-'+l);
const MAIN=Object.keys(PACKS).filter(l=>!PACKS[l].side);
const packOf=id=>G.tree==1&&!FIRST.includes(id)?undefined:Object.keys(PACKS).find(l=>PACKS[l].opens.includes(id));
const ready=()=>tree()?Object.keys(PACKS).find(l=>all(l)&&!opened(l)):undefined;
const bench=()=>GEAR.benchAt();
function no(id){
  if(!tree()||G.dev)return GEAR.no(id);
  const l=packOf(id);
  if(l?opened(l)||kept(id):!LATER.includes(id))return GEAR.no(id);
  if(!l)return'Locked for now. The tech for it comes in a later version of the game';
  return all(l)?`Locked. Take the ${many(l)} ${PARTS[l].more} to ${bench()} to open it`:
    `Locked. ${PACKS[l].l[0].toUpperCase()+PACKS[l].l.slice(1)} ${PACKS[l].they?'have':'has'} the tech for this: ${count(l)} of ${finds(l).length} ${PARTS[l].more} found`
}
// towers start low, and grow twice
const free=()=>!tree()||G.dev||opened('babylon')||old()&&opened('atlantis');
const floors=()=>free()?1e9:opened('atlantis')?6:3;
// why a tower can't be taller yet
const low=()=>free()?'':no(opened('atlantis')?'pyr':'grand').replace('for this','for taller towers');

/* ---- finding them ---- */
// their shapes, made with the landmark they lie in. LOOT turns them and hides them
function dress(l){
  for(const q of LOOT.items)if(q.where==l&&q.d.t=='part'){
    const c=new Kit;
    PARTS[l].L.find(d=>d.name==q.d.name).mk(c);
    const m=new T.Mesh(c.geo(),RUINS.m);
    m.scale.setScalar(1.25);
    q.spin.add(m)
  }
}
const at=l=>PLACES.sites.find(b=>b.t==l);
// Atlantis is not there before the Listening Ring reveals it (veil.js): until then everything leads to the ring
const hid=l=>l=='atlantis'&&ATLANTIS.hid;
const near=()=>Object.keys(PACKS).find(l=>!all(l)&&!hid(l)&&(!PACKS[l].in||PACKS[l].in())&&Math.hypot(at(l).x-D.p.x,at(l).z-D.p.z)<PACKS[l].near);
const roomOf=q=>q.d.room||PARTS.RELIC[q.where].room;
function seek(l=near()||'galleon'){
  const n=count(l),L=finds(l),q=L.filter(q=>!q.got),w=PARTS[l].more,W=w[0].toUpperCase()+w.slice(1);
  if(!q.length)return[`All ${L.length} ${w} found`,1];
  // the last few: the room that is nearest to you
  const d=q=>Math.hypot(q.x-D.p.x,q.y-D.p.y,q.z-D.p.z),next=q.sort((a,b)=>d(a)-d(b))[0];
  const hint=n>=fewOf(l)?'Try '+roomOf(next):n?'Almost every room has one':'Look for anything that glows';
  return[`${W}: ${n} of ${L.length}. ${hint}`,n/L.length]
}
// the goal line while you are at the landmark
const goal=()=>{
  const l=tree()&&!G.dev&&D.on&&!D.in&&near();
  if(!l||!count(l)&&l!=target())return null; // before the first one, the ship itself is the surprise
  const s=seek(l);
  return[s[0],s[1]*100]
};
// a pack that is open points to the landmark after it
const target=()=>{
  if(!tree()||G.dev)return'';
  const L=MAIN,i=L.findIndex(l=>!opened(l));
  // in a new game the first find already opens the colony, so the ship itself is worth pointing to until it is empty
  return(i>0||i==0&&G.fh==2&&!GUIDE.at)&&!all(L[i])?L[i]:''
};
const signal=()=>{
  const l=target();
  if(hid(l))return VEIL.near()?null:VEIL.where();
  return l&&near()!=l?{x:at(l).x,z:at(l).z}:null
};
const wayTo=l=>hid(l)?'When you like: something in the east hums the same five notes':PACKS[l].way;
const signOf=l=>hid(l)?'Five notes':PACKS[l].sign;
const litOf=l=>hid(l)?'And listen: they have started to hum, the same five notes over and over. Far out in the east, something hums them back. '+
  'It is on your map now.':PACKS[l].lit;
const next=()=>{
  if(VEIL.goal())return VEIL.goal();
  const q=signal();
  if(!q&&hid(target())&&D.on&&!D.in)return['Play the ring its own tune, on the five stones. Touch the light to hear it',CHIMES.right*20];
  return q?[`${wayTo(target())}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,0]:null
};
// the last few are on the heading strip as well
const marks=p=>{
  const l=tree()&&near();
  return!l||count(l)<fewOf(l)?[]:finds(l).filter(q=>!q.got).map(q=>[q.x,q.z,'#7dfbe8',Math.round(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z))+' m',0])
};
// one of them is taken: LOOT calls this. The voice only speaks when js/lines.js has these lines
function taken(q,name,txt){
  const l=q.where,n=count(l),N=finds(l).length;
  let end='';
  if(n==N)end=G.story&&!G.dev&&tree()?` That is all of them. Take them to ${bench()}.`:' That is all of them. This game already has everything they open.';
  LOOT.toast(`${name}, ${n} of ${N}`,txt+end);
  const s=n==1?'first':n==N/2?'half':n==fewOf(l)?'few':n==N-1?'last':n==N?'all':'';
  if(s&&(n==N||q.d.t!='relic'))VOICE.say(PACKS[l].say+s)
}
// for the journal
const list=()=>Object.keys(PACKS).filter(count).map(l=>`${PARTS[l].n}: ${count(l)} of ${finds(l).length} ${PARTS[l].more}. `+
  finds(l).filter(q=>q.got).map(q=>q.d.name||'The humming relic').join(', ')+'.').join(' ');
// the workbench: every pack that is complete opens
function openPacks(){
  const L=tree()?Object.keys(PACKS).filter(l=>all(l)&&!opened(l)):[];
  for(const l of L)LOOT.made.add('pack-'+l);
  if(!L.length)return L;
  SOUND.play('place');
  VOICE.say('packopen');
  drawTray();
  save();
  return L
}

/* ---- choosing ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const st=el('style');
st.textContent=`#tech{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#tech[hidden]{display:none}
#tech>div{width:min(860px,100%);max-height:100%;overflow:auto}
#tech p{margin:0;font-size:16px;line-height:1.4;color:var(--soft)}#tech .body>p{color:var(--ink)}#tech .body>p+p{margin-top:8px}
#tech .three{display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:12px;margin:14px 0}
#tech .three button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 14px 16px;text-align:center;font-weight:400;border-radius:14px}
#tech .three img{width:100%;height:150px;object-fit:contain}#tech .three b{font-size:20px;line-height:1.2}#tech .three span{font-size:15px;line-height:1.35;color:var(--soft)}
#tech .three .on span{color:#e6fbf8}
#tech p+.end{margin-top:14px}#tech .end{display:flex;flex-wrap:wrap;gap:10px}#tech .end button{min-height:50px;padding:0 20px;font-size:17px}#tech .end .go{flex:1}
@media(max-width:700px){#tech{padding:8px}#tech .three{grid-template-columns:1fr;gap:8px}#tech .three button{display:grid;grid-template-columns:92px 1fr;gap:2px 12px;text-align:left;padding:8px 12px}
#tech .three img{height:74px;grid-row:1/3}#tech .three b{font-size:18px;align-self:end}#tech .three span{align-self:start}}`;
document.head.append(st);
const box=el('div');
box.id='tech';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Ancient tech');
document.body.append(box);
const pics={};
// the build list's own pictures, but the tower shows three floors, and the sub has no picture there
function pic(id){
  if(id=='everout')return thumb[id]||(thumb[id]=partThumb(id));
  if(pics[id])return pics[id];
  const g=new T.Group,c=new T.PerspectiveCamera(24,1.26,.1,200);
  const L=cellsOf({t:id,i:0,k:0,r:0}),q=SKYP(id),has=(i,k)=>L.some(c=>c[0]==i&&c[1]==k),w=(PIECES[id].w-1)/2,d=(PIECES[id].d-1)/2;
  for(let l=0;l<FLOORS;l++){
    const m=build(kitB(ROOMS.buildModule({
      t:id,r:0,i:0,k:0,l,
      ...(l<FLOORS-1?{over:{x:0,z:0,R:q.R,a:q.a,turn:0,flush:true,ledge:true}}:{}),
      cells:L.map(([i,k])=>({x:i-w,z:k-d,e:[0,1,2,3].map(n=>has(i+DX[n],k+DZ[n])?'open':l||n||i!=w?'pano':'hatch'),hu:0,hd:0,top:l<FLOORS-1,legs:false}))
    })));
    m.position.y=l*LV;
    g.add(m)
  }
  c.position.set(0,17,54);
  c.lookAt(0,LV*FLOORS/2+1,0);
  g.rotation.y=.8;
  g.updateMatrixWorld(true);
  return pics[id]=snap(g,c,{ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]})
}
let pick=null,fresh='',woke='ten',aside=false; // aside: only a side pack opened, so there is no news about the next landmark
function draw(){
  const L=left()?PICKS.filter(p=>!chosen(p)):[],card=el('div','metal'),head=el('div','plate'),body=el('div','body'),three=el('div','three'),end=el('div','end'),
    one=L.length==1,go=el('button','go',!L.length?'Good to know':pick?`Open: ${pick.n}`:'Pick one of them first'),later=el('button','','Decide later');
  head.append(el('h2','',packs()||fresh?`The ${woke} have woken up`:'The relic is humming again'));
  for(const p of L){
    const b=el('button',p==pick?'on':''),i=new Image;
    i.src=pic(p.pic);
    i.alt='';
    b.setAttribute('aria-pressed',p==pick);
    b.append(i,el('b','',p.n),el('span','',p.txt));
    b.onclick=()=>{pick=p;draw()};
    three.append(b)
  }
  three.style.setProperty('--n',L.length);
  go.disabled=!pick&&!!L.length;
  go.onclick=()=>L.length?take(pick):toggle(false);
  later.onclick=()=>toggle(false);
  end.append(go,...(L.length?[later]:[]));
  if(fresh)body.append(el('p','',`Together they know a great deal. You can now build ${fresh}.`));
  if(fresh&&target()&&!aside)body.append(el('p','',litOf(target())));
  if(L.length)body.append(el('p','',one?'They have the strength for one more thing, the one you left last time.':
    fresh?'They have the strength for one more thing, and it is a big one. Which will it be?':
    'It wants to show you how to build something, but it only has the strength for one. Which will it be?'),three);
  body.append(end);
  card.append(head,body);
  box.replaceChildren(card)
}
function take(p){
  if(!p||chosen(p)||!left())return;
  LOOT.made.add(p.id);
  toggle(false);
  SOUND.play('place');
  LOOT.toast(p.n,`You know how it works now. Find it in the build list, under ${p.where}.`);
  if(p.id=='everlight')VOICE.say('relichome');
  drawTray();
  save()
}
function toggle(v){
  if(v==!box.hidden||v&&!left()&&!fresh)return;
  if(v){
    if(bp||hold)cancel();
    unlock();
    keysOff();
    const L=PICKS.filter(p=>!chosen(p));
    pick=L.length==1&&left()?L[0]:null; // nothing to choose between
    draw()
  }
  box.hidden=!v;
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys, but the buttons do
addEventListener('keydown',e=>{
  if(box.hidden)return;
  e.stopImmediatePropagation();
  if(e.code=='Escape')toggle(false)
},true);
return{PICKS,PACKS,LATER,no,left,floors,tree,toggle,take,count,all,finds,many,sign:()=>target()?signOf(target()):'',ready,dress,target,signal,next,seek,goal,marks,taken,list,opened,
  choose:()=>{const L=openPacks();if(!left()&&!L.length)return false;fresh=L.map(l=>PACKS[l].words).join(', ');if(L.length)woke=many(L[L.length-1]);aside=L.every(l=>PACKS[l].side);toggle(true);return true},get open(){return!box.hidden}}
})();
