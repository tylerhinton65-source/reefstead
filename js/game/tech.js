/* ---------- Ancient tech: what a new game starts without, and the choice at the workbench ----------
   Exploring opens the bigger buildings. Every relic you bring home (LOOT finds of type 'relic') opens one thing, and you choose which.
   Only games started with `tree:1` in the save (START_STORY) have this. Older saves, the finished city, the sandbox and dev mode have
   everything open. What you chose is kept with the blueprints (LOOT.made), so it is saved with them.
   TECH.no(id)    why a piece or a sub can't be built yet, or '' when it can. The id is a piece (TABS) or a sub (SUBS)
   TECH.left()    relics you have that are not used yet
   TECH.floors()  how many floors a tower may have
   To put something else in the choice, add a line to PICKS. To lock something, give it a line in LATER. */
const TECH=(()=>{
const PICKS=[
  {id:'tower',n:'Your first tower',pic:'round',opens:['round'],where:'Base, then Towers and dome',
    txt:'A round glass tower with an elevator. Up to three floors for now, for homes, shops, a gym or whatever you like.'},
  {id:'everlight',n:'Everlights',pic:'everout',opens:['everin','everout'],where:'Outside and Furniture',
    txt:'Lamps that shine for good, day and night, and never need power. One for indoors and one for the seafloor.'},
  {id:'tadpole',n:'A small sub',pic:'tadpole',opens:['tadpole','quay'],where:'Travel',
    txt:'The Tadpole, small, quick and open to the water, and a dock to build it in. Faster than swimming, with spare air.'}
];
const LATER=['long','wide','oval','twist','spire','grand','geo','stop','minnow','manatee'],FLOORS=3;
const pickOf=id=>PICKS.find(p=>p.opens.includes(id));
const tree=()=>G.story&&!!G.tree;
const chosen=p=>LOOT.made.has(p.id);
const found=()=>LOOT.items.filter(q=>q.d.t=='relic'&&q.got).length;
const left=()=>tree()?Math.max(0,found()-PICKS.filter(chosen).length):0;
const more=()=>LOOT.items.some(q=>q.d.t=='relic'&&!q.got);
const bench=()=>`the workbench ${SHIP.b?'on your boat':'in the pod'}`;
function no(id){
  if(!tree()||G.dev)return'';
  const p=pickOf(id);
  if(p?chosen(p):!LATER.includes(id))return'';
  if(p&&left())return`Locked. Take your relic to ${bench()} to choose what it opens`;
  if(p&&more())return`Locked. Bring something ancient to ${bench()} to open it`;
  return'Locked for now. The tech for it comes in a later version of the game'
}
const floors=()=>tree()&&!G.dev?FLOORS:1e9;

/* ---- choosing ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const st=el('style');
st.textContent=`#tech{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#tech[hidden]{display:none}
#tech>div{width:min(860px,100%);max-height:100%;overflow:auto}
#tech p{margin:0;font-size:16px;line-height:1.4;color:var(--soft)}#tech .body>p:first-child{color:var(--ink)}
#tech .three{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0}
#tech .three button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 14px 16px;text-align:center;font-weight:400;border-radius:14px}
#tech .three img{width:100%;height:150px;object-fit:contain}#tech .three b{font-size:20px;line-height:1.2}#tech .three span{font-size:15px;line-height:1.35;color:var(--soft)}
#tech .three .on span{color:#e6fbf8}
#tech .end{display:flex;flex-wrap:wrap;gap:10px}#tech .end button{min-height:50px;padding:0 20px;font-size:17px}#tech .end .go{flex:1}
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
  if(id=='tadpole'){
    const k=new Kit;
    MORESUBS.tadpole.hull(k);
    MORESUBS.tadpole.cockpit(k);
    g.add(build(bakeKit(k)));
    c.position.set(0,2.6,8.6);
    c.lookAt(0,.05,0)
  }else{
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
    c.lookAt(0,LV*FLOORS/2+1,0)
  }
  g.rotation.y=.8;
  g.updateMatrixWorld(true);
  return pics[id]=snap(g,c,{ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]})
}
let pick=null;
function draw(){
  const L=PICKS.filter(p=>!chosen(p)),card=el('div','metal'),head=el('div','plate'),body=el('div','body'),three=el('div','three'),end=el('div','end'),
    go=el('button','go',pick?`Open: ${pick.n}`:'Pick one of them first'),later=el('button','','Decide later');
  head.append(el('h2','','The relic is humming again'));
  for(const p of L){
    const b=el('button',p==pick?'on':''),i=new Image;
    i.src=pic(p.pic);
    i.alt='';
    b.setAttribute('aria-pressed',p==pick);
    b.append(i,el('b','',p.n),el('span','',p.txt));
    b.onclick=()=>{pick=p;draw()};
    three.append(b)
  }
  go.disabled=!pick;
  go.onclick=()=>take(pick);
  later.onclick=()=>toggle(false);
  end.append(go,later);
  body.append(el('p','','It wants to show you how to build something, but it only has the strength for one. Which will it be?'),three,end);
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
  if(v==!box.hidden||v&&!left())return;
  if(v){
    if(bp||hold)cancel();
    unlock();
    keysOff();
    pick=null;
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
return{PICKS,LATER,no,left,floors,tree,toggle,take,choose:()=>{if(!left())return false;toggle(true);return true},get open(){return!box.hidden}}
})();
