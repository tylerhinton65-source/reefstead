/* ---------- Who wants to live here: people ask, and you say yes or no to each ----------
   Survival only (Tyler, Dec 28 2026). One global: GUESTS.
   Up to three people ask at a time, never more than there are free beds and air for. Their cards stand at the top of the people panel (T),
   which also opens before anybody lives here. Nothing hurries: they wait until you answer.
   Whoever you accept comes down in the diving bell (bell.js) once everybody has an answer, by day, and only while a bed is free.
   Whoever you turn down goes to the end of the line, and asks again only when everybody else has.
   Before the first people ask, a base needs what COLONY.ready says, and food put by for a while (`fed`). */
const GUESTS=(()=>{
const TUNE={
  food:10,    // food in store before anybody asks
  hold:90,    // seconds it has to have been there
  wait:8,     // seconds between being ready and somebody asking
  again:240   // seconds after you turned everybody down
};
const ALL=[...PEOPLE.WHO,...PEOPLE.MORE||[]],who=id=>ALL.find(w=>w.id==id);
let ask=[],yes=[],no=[],fed=0,rest=0,timer=0,slow=0;
const lives=id=>COLONY.L.some(c=>c.w.id==id);
const names=L=>{const N=L.map(id=>who(id).n);return N.length>1?N.slice(0,-1).join(', ')+' and '+N[N.length-1]:N[0]||''};
const free=()=>TOWN.vacant();
// boats come by day. While a new base grows into its first small town they come at night too, so nobody waits for the morning
const late=()=>COLONY.night()&&!TOWN.young();
const larder=()=>G.easy&&COLONY.here||fed>=TUNE.hold;
// the next ones in line. Whoever you turned down comes last
function line(n){
  const L=ALL.map(w=>w.id).filter(id=>!lives(id)&&!ask.includes(id)&&!yes.includes(id));
  return[...L.filter(id=>!no.includes(id)),...no.filter(id=>L.includes(id))].slice(0,n)
}
// how many could move in now
function room(){
  if(!BELL.pads().length||TECH.no('pad'))return 0;
  if(COLONY.here)return larder()?TOWN.room():0;
  return COLONY.ready()?Math.min(BELL.TUNE.most,free(),TOWN.spare()):0
}
function step(dt){
  if(!G.story||!D.on||menuUp)return;
  if(base.food>=TUNE.food)fed=Math.min(TUNE.hold,fed+dt);
  else if(base.food<TUNE.food/2)fed=0;
  rest=Math.max(0,rest-dt);
  if((slow-=dt)>0)return;
  slow=.5;
  yes=yes.filter(id=>!lives(id));
  ask=ask.filter(id=>!lives(id));
  // PAM says where to look, once she has nothing else to say
  if(first()&&ask.length&&!G.said.movein&&!G.said.moveintouch&&VOICE.quiet())VOICE.say(coarse?'moveintouch':'movein');
  if(ask.length||BELL.trip)return;
  if(yes.length)return send();
  if(G.dev||rest||!room()){timer=0;return}
  if((timer+=.5)<TUNE.wait)return;
  timer=0;
  ask=line(Math.min(BELL.TUNE.most,room()));
  if(!ask.length)return;
  ask.forEach(id=>FOLK.ready(who(id)));
  SOUND.found();
  if(!first())say(`${names(ask)} would like to live here. ${coarse?'Tap the people button':'Press T'} to say yes or no`);
  save()
}
// the boat brings whoever you accepted: by day, and as many as there are beds for
function send(){
  const q=BELL.pads().find(q=>!BELL.blocked(q.x,q.y,q.z)),n=Math.min(BELL.TUNE.most,free(),yes.length);
  if(!q||n<1||late())return;
  const L=yes.slice(0,n);
  if(BELL.come(q,n,!COLONY.here,L))say(`The boat is on its way with ${names(L)}`)
}
function answer(id,ok){
  if(!ask.includes(id))return;
  ask=ask.filter(q=>q!=id);
  no=no.filter(q=>q!=id);
  if(ok)yes.push(id);
  else no.push(id);
  if(!ask.length&&!yes.length)rest=TUNE.again;
  if(!ask.length&&yes.length&&late())say(`${names(yes)} will come in the morning`);
  slow=0;
  SOUND.play('map');
  save()
}
// nobody lives here yet and you have never opened the people panel: PAM points at it, and its button glows (crew.js; Tyler, Jan 2 2027)
const first=()=>!COLONY.here&&!G.said.crew;
// what is going on, in one line: for the goal, the dock and the panel. '' when nobody has asked
function word(){
  if(ask.length)return`${names(ask)} would like to live here. ${coarse?'Tap the people button':'Press T'} to say yes or no.`;
  if(BELL.trip&&BELL.trip.n)return'The boat is on its way.';
  if(!yes.length)return'';
  if(!BELL.pads().length)return`${names(yes)} can't come without an arrivals dock.`;
  if(BELL.pads().every(q=>BELL.blocked(q.x,q.y,q.z)))return'The boat can\'t reach your arrivals dock. Move it to open water.';
  if(free()<1)return`${names(yes)} can come as soon as there is a free bed.`;
  return late()?`${names(yes)} will come in the morning.`:'The boat is on its way.'
}
// what a base lacks before the first people ask. '' when nothing
function lack(){
  if(base.food<TUNE.food&&!larder())return`Store food for your first colonists: ${Math.floor(base.food)} of ${TUNE.food}`;
  if(!larder())return'Enough food for guests. Word is getting around, give it a minute';
  if(free()<1)return'People need somewhere to sleep. Build a dorm, or put a bed in a room';
  return''
}

/* ---- their cards, at the top of the people panel ---- */
const st=document.createElement('style');
st.textContent=`#crew .asks{margin:0 0 14px;padding:12px;border-radius:14px;background:linear-gradient(#f2cf861f,#f2cf860a);box-shadow:inset 0 0 0 1.5px #f2cf8666}#crew .asks>h3{color:var(--gold);margin:0 2px}#crew .asks{margin:0}#crew .asks:not([hidden]){display:flex;flex-wrap:wrap;gap:10px}#crew .asks>h3,#crew .asks>button{flex:1 1 100%}#crew .asks>article{flex:1 1 280px}
#crew .guest{display:grid;grid-template-columns:84px 1fr;gap:4px 12px;padding:10px 12px;border-radius:12px;background:var(--well);box-shadow:inset 0 0 0 1px #8ff5e41f}
#crew .guest img,#crew .guest>i{grid-row:1/3;width:84px;height:84px;border-radius:50%;object-fit:cover;background:radial-gradient(circle at 50% 30%,#2b6473,#041c26);box-shadow:0 0 0 1.5px #02141c,0 0 0 2.5px #9fb9be8c}
#crew .guest p.q{color:var(--ink);font-style:italic}#crew .guest .do{display:flex;gap:8px;margin-top:8px}#crew .guest .do button,#crew .asks>button{padding:7px 14px;font-size:16px;min-height:40px;white-space:nowrap}
#crew .asks>button{width:100%}#bCrew.asking:after{content:'';position:absolute;right:3px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--gold,#ffd15c);box-shadow:0 0 0 2px #03202c}`;
document.head.append(st);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function panel(){
  const b=el('div','asks');
  if(!ask.length){
    const w=word();
    b.hidden=!w;
    if(w)b.append(el('h3','',w));
    return b
  }
  b.append(el('h3','',ask.length>1?'They would like to live here':'Somebody would like to live here'));
  for(const id of ask){
    const w=who(id),T=TALES.of(id),pic=STORIES.face({w,i:ALL.indexOf(w)}),c=el('article','guest'),im=el(pic?'img':'i'),t=el('div'),go=el('div','do'),y=el('button','go','Accept'),n=el('button','bad','Turn down');
    if(pic){im.src=pic;im.alt=w.n}
    t.append(el('h3','',w.n),el('p','',T.was),el('p','q',`"${T.hi[0]}"`));
    y.setAttribute('aria-label',`Accept ${w.n}`);
    n.setAttribute('aria-label',`Turn down ${w.n}`);
    y.onclick=()=>answer(id,true);
    n.onclick=()=>answer(id,false);
    go.append(y,n);
    t.append(go);
    c.append(im,t);
    b.append(c)
  }
  if(ask.length>1){
    const all=el('button','go',ask.length>2?'Accept all three':'Accept both');
    all.onclick=()=>[...ask].forEach(id=>answer(id,true));
    b.append(all)
  }
  return b
}
// changes when the cards have to be made again. A face can take a moment to load
const state=()=>ask.map(id=>id+(STORIES.has(id)?1:STORIES.face({w:who(id),i:0})?1:0)).join()+'/'+word();
const dump=()=>ask.length||yes.length||no.length||fed?{gu:{ask,yes,no,fed:Math.round(fed)}}:{};
function load(s){
  const o=s.gu||{},L=k=>(Array.isArray(o[k])?o[k]:[]).filter(who);
  ask=L('ask');
  yes=L('yes');
  no=L('no');
  fed=+o.fed||0;
  rest=timer=slow=0;
  // people already lived here before there was such a thing: their pantry counts as full
  if(!s.gu&&s.co)fed=TUNE.hold
}
return{TUNE,step,answer,word,lack,larder,line,panel,state,dump,load,late,get ask(){return ask},get yes(){return yes},get busy(){return ask.length>0||yes.length>0}}
})();
