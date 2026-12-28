/* ---------- Life in the city: who your people are, who their friends are, and what they would love to have ----------
   Survival only. The words are in js/stories.js (TALES). Everything here is nice to have: a wish you leave alone goes away by itself after a few days,
   and nobody minds. Nothing is ever taken away.
   STORIES.talk(c)    what somebody says when you talk to them, and how many seconds it takes. In this order: thanks for a wish, a message you bring,
                      what they wish for, the next part of their story, small talk.
   STORIES.label(c)   the words for it on screen
   STORIES.pal(c,L)   the best company for c out of L: a friend first
   STORIES.joy(c)     0 to 1, for happiness (js/game/town.js): a wish that came true, and friends
   STORIES.goal()     one line for the goal line when nothing else needs doing
   STORIES.page(c)    their page. STORIES.list() is what the panel with your people shows about wishes and news (js/game/crew.js)
   Friends: time spent close together, idle or having fun, counts up per pair. Saved as `lf`, people by their id. */
const STORIES=(()=>{
const TUNE={
  // Both off for now (Tyler, Dec 28 2026). true brings them back, with everything a save knew
  talk:false,   // you can talk to people. Off, nobody asks for things to be brought or told, thanks come by themselves, and a new part of each story is on their page every day
  friends:false,// they become friends, and it shows
  friend:80,    // seconds together of company until two people are friends. Half of that for a pair in TALES.BONDS
  most:3,       // friends each
  first:.35,    // days after the first people arrive until the first wish
  every:.8,     // days between wishes
  keep:4,       // days until a wish goes away by itself
  thank:2,      // days they wait to thank you
  glad:2,       // days a wish that came true makes them happier
  gift:5,       // pieces they give you with their thanks, of what you have least of
  tale:[0,1,3,5], // how well they must know you for each part of their story: 1 for each day you talk, 2 for each wish
  hear:5.5      // metres: how close you overhear people
};
const KNOWS=[[7,'Good friends with you'],[4,'A friend of yours'],[1,'Getting to know you'],[0,'Hasn\'t met you yet']];
const PLACE={bar:'bar',gym:'gym',pool:'swim',film:'cinema',shop:'shops',wash:'bath',eat:'canteen'};
const FAVOR=100; // wishes from TALES.FAVORS are numbered from here
let days=0,was=null,next=0,S={},F={},wishes=[],news=[],queue=[],quiet=0,beat=0,chat=null,hush=40,heard=[];

const who=id=>COLONY.L.find(c=>c.w.id==id);
const name=id=>{const c=who(id);return c?c.w.n:''};
const me=c=>S[c.w.id]||(S[c.w.id]={k:0,day:-1,t:0,w:[],joy:-9,last:-9,hi:0});
const key=(a,b)=>a<b?a+'+'+b:b+'+'+a;
const fill=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>o[k]);
const upper=t=>t[0].toUpperCase()+t.slice(1);
const list=w=>w.i>=FAVOR?TALES.FAVORS[w.i-FAVOR]:TALES.of(w.id).wish[w.i];
// a wish in words, with the name of whoever it is about filled in
const row=w=>list(w).map(t=>typeof t=='string'?fill(t,{f:name(w.f)}):t);

/* ---- the card with what somebody says ---- */
const css=document.createElement('style');
css.textContent=`#dock #folkSay{box-sizing:border-box;width:max-content;max-width:min(560px,calc(100vw - 24px));padding:8px 16px 10px;pointer-events:none;font-size:18px;line-height:1.35}
#dock #folkSay[hidden],body.menu #dock #folkSay{display:none}#folkSay b{display:block;font-size:14px;color:var(--gold);font-weight:600}
#folk{position:fixed;inset:0;z-index:8;background:#03202cb0;display:grid;place-items:center;padding:12px}#folk[hidden]{display:none}
#folk>div{width:min(560px,100%);max-height:100%;overflow:auto}#folk .top{display:grid;grid-template-columns:132px 1fr;gap:16px;align-items:center}
#folk .top img,#folk .top i{display:block;width:132px;height:132px;border-radius:12px;background:radial-gradient(80% 80% at 50% 35%,#59c8cf73,#0d303d)}
#folk p{margin:4px 0 0;font-size:16px;line-height:1.45;color:var(--ink)}#folk .soft{color:var(--soft)}#folk .row{display:flex;gap:12px;align-items:center;justify-content:space-between}#folk .row button{flex:none;padding:8px 14px}
#folk ol{margin:4px 0 0;padding-left:22px;font-size:16px;line-height:1.45}#folk li{margin-top:6px}
#crew .life{margin:4px 16px 8px}#crew .life h3{margin:14px 0 2px;font-size:15px;color:var(--gold)}#crew .life p{margin:4px 0 0;font-size:16px;line-height:1.35;color:var(--ink)}#crew .life span{color:var(--soft)}
#crew ul li button.who{justify-self:start;min-width:84px;min-height:36px;padding:4px 12px;font-size:16px}#crew ul li{grid-template-columns:auto 1fr;align-items:center}
@media(max-width:480px){#folk .top{grid-template-columns:96px 1fr}#folk .top img,#folk .top i{width:96px;height:96px}}`;
document.head.append(css);
const card=document.createElement('div');
card.id='folkSay';
card.className='metal small';
card.setAttribute('role','status');
card.hidden=true;
card.innerHTML='<b></b><span></span>';
$('msg').before(card);
let left=0;
const long=t=>Math.max(3.5,1.8+t.length*.058); // seconds to read it
function speak(n,t){
  card.firstChild.textContent=n;
  card.lastChild.textContent=t;
  card.hidden=false;
  return left=long(t)
}

/* ---- wishes: is it there, could it be built, and how ---- */
const parts=w=>{const s=list(w)[0],i=s.indexOf(':');return[s.slice(0,i),s.slice(i+1)]};
const bring=w=>{const[k,v]=parts(w);if(k!='bring')return null;const[r,n]=v.split(',');return{r,n:+n}};
const built=t=>base.it.some(q=>q.t==t)||base.m.some(m=>m.t==t);
const allowed=t=>(ITEMS[t]||PIECES[t])&&!TECH.no(t);
function there(w){
  const[k,v]=parts(w);
  if(k=='it')return v.split(',').some(built);
  if(k=='does')return base.it.some(q=>v=='eat'?ITEMS[q.t].eat:ITEMS[q.t].does==v);
  if(k=='crop')return base.it.some(q=>q.crop==v);
  if(k=='seen')return PLACES.sites.some(b=>b.t==v&&b.seen);
  return false
}
// a wish that takes talking
const spoken=w=>['bring','tell'].includes(parts(w)[0]);
function can(w){
  const[k,v]=parts(w),n=list(w)[4]||0;
  if(!TUNE.talk&&spoken(w))return false;
  if(n>COLONY.L.length||there(w))return false;
  if(k=='it')return v.split(',').some(allowed);
  if(k=='does')return allowed(PLACE[v]);
  if(k=='crop')return base.it.some(q=>ITEMS[q.t].grow);
  if(k=='tell')return!!w.f&&w.f!=w.id&&!!who(w.f);
  return true
}
// how to make it come true, for the page and the panel
function how(w){
  const[k,v]=parts(w),t=k=='it'?v.split(',').find(allowed):k=='does'?PLACE[v]:0,n=name(w.id);
  if(k=='tell')return w.told?`Talk to ${name(w.f)}.`:`Talk to ${n} to hear what it is.`;
  if(k=='bring')return`Take it to ${n}. You have ${G.res[bring(w).r]}.`;
  if(k=='seen'){const s=PLACES.sites.find(b=>b.t==v),d=s?Math.hypot(s.x-D.p.x,s.z-D.p.z):0;return s?`It's about ${Math.max(10,Math.round(d/10)*10)} m from where you are.`:''}
  if(k=='crop')return'Plant them in a bed.';
  return t&&(ITEMS[t]||PIECES[t])?`In your builder, find "${PN(t)}".`:''
}
// the next thing this person would love, or null
function idea(c){
  const id=c.w.id,s=me(c);
  for(let i=0;i<TALES.of(id).wish.length;i++){
    if(s.w.includes(i))continue;
    const w={id,i},[k,v]=parts(w);
    if(k=='tell')w.f=v;
    if(can(w))return w
  }
  const A=[];
  TALES.FAVORS.forEach((_,j)=>{
    const o=COLONY.L.filter(o=>o!=c),w={id,i:FAVOR+j};
    if(parts(w)[0]=='tell'&&o.length)w.f=o[R()*o.length|0].w.id;
    if(j!=s.fav&&can(w))A.push(w)
  });
  return A.length?A[R()*A.length|0]:null
}
const most=()=>COLONY.L.length<4?1:COLONY.L.length<8?2:3;
function ask(){
  const L=COLONY.L.filter(c=>!wishes.some(w=>w.id==c.w.id)).sort((a,b)=>me(a).last-me(b).last);
  if(!L.length)return null;
  // one of those who waited longest
  const c=L[R()*Math.ceil(L.length/2)|0],w=idea(c);
  if(!w)return null;
  w.d=days;
  w.told=TUNE.talk?0:1;
  w.got=0;
  wishes.push(w);
  me(c).last=days;
  tell(c.w.n,`${upper(what(w))}.${TUNE.talk?` Say hello${coarse?'':', or press T to see it'}.`:coarse?'':' Press T to see it.'}`);
  return w
}
// in a few words, after the name of whoever wishes it
function what(w){
  const[k]=parts(w),n=row(w)[1];
  return k=='tell'?'has '+n:k=='seen'?'would love '+n:k=='bring'?'could use '+n:'would love '+n
}
function close(w){
  const s=S[w.id];
  wishes=wishes.filter(q=>q!=w);
  if(!s)return;
  if(w.i<FAVOR)s.w.push(w.i);else s.fav=w.i-FAVOR
}
// it came true
function grant(w){
  if(w.got)return;
  const c=who(w.id),s=me(c);
  w.got=1;
  w.d=days;
  s.joy=days;
  s.k+=2;
  const[k]=parts(w),n=row(w)[1];
  note(k=='bring'?`You gave ${c.w.n} ${n}.`:k=='tell'?`You passed on ${n}.`:k=='seen'?`You went for ${c.w.n}: ${n}.`:`${c.w.n} wished for ${n}, and got it.`)
}

/* ---- news: at most one small message at a time, and only when nothing is wrong ---- */
function note(t){
  news.unshift([Math.floor(days),t]);
  news.length=Math.min(news.length,8)
}
const tell=(n,t)=>queue.push([n,t]);
const calm=()=>D.on&&!menuUp&&!ride&&!G.out&&!D.menu&&card.hidden&&$('msg').hidden&&!VOICE.text&&GUIDE.home(140)&&!LEAKS.goal()&&!TROUBLE.goal()&&!NEEDS.urgent();

/* ---- friends ---- */
const pals=id=>!TUNE.friends?[]:Object.keys(F).filter(k=>F[k].y!=null&&k.split('+').includes(id)).map(k=>{const[a,b]=k.split('+');return{id:a==id?b:a,k}}).filter(q=>who(q.id));
const why=k=>{const[a,b]=k.split('+');return fill(TALES.BONDS[k]||TALES.WHY[F[k].y%TALES.WHY.length],{a:name(a),b:name(b)})};
const free=c=>c.p&&!c.out&&!c.hide&&!c.legs.length&&!['sleep','floor'].includes(c.pose);
const asleep=c=>c.p&&!c.out&&!c.legs.length&&['sleep','floor'].includes(c.pose);
const outside=c=>c.p&&c.out&&!c.hide&&!c.legs.length&&!!c.task;
const doing=c=>c.task&&c.task.q&&(ITEMS[c.task.q.t].does||'eat');
function befriend(k){
  const[a,b]=k.split('+');
  F[k].y=R()*TALES.WHY.length|0;
  note(`${name(a)} and ${name(b)} became friends.`);
  tell(`${name(a)} and ${name(b)} are friends now`,why(k))
}
// how much time these two spend together right now: a chat or the same fun counts in full, working side by side and sharing a room at night a little
function near(a,b){
  const d=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);
  if(outside(a)&&outside(b))return d<14?.4:0;
  if(Math.abs(a.p.y-b.p.y)>.9)return 0;
  if(asleep(a)&&asleep(b))return d<6?.2:0;
  if(!free(a)||!free(b))return 0;
  const fun=doing(a);
  return d<(fun&&fun==doing(b)?7:2.6)?1:0
}
function together(dt){
  if(!TUNE.friends)return;
  const L=COLONY.L.filter(c=>c.p&&!c.hide&&!c.legs.length);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
    const a=L[i],b=L[j],v=near(a,b);
    if(!v)continue;
    const k=key(a.w.id,b.w.id),q=F[k]||(F[k]={s:0});
    q.s+=dt*v*(TALES.BONDS[k]?2:1);
    if(q.y==null&&q.s>TUNE.friend&&pals(a.w.id).length<TUNE.most&&pals(b.w.id).length<TUNE.most)befriend(k)
  }
}
const pal=(c,L)=>{const P=pals(c.w.id).map(q=>q.id);return L.find(o=>P.includes(o.w.id))||L[0]};
const joy=c=>{const s=S[c.w.id];return s?Math.min(1,.8*Math.max(0,1-(days-s.joy)/TUNE.glad)+(pals(c.w.id).length?.2:0)):0};

/* ---- talking to you ---- */
const wishOf=c=>wishes.find(w=>w.id==c.w.id);
const message=c=>wishes.find(w=>w.f==c.w.id&&w.told&&!w.got);
const enough=w=>{const b=bring(w);return!!b&&(G.dev||G.res[b.r]>=b.n)};
const chapter=c=>{const s=me(c);return s.t<TALES.of(c.w.id).tale.length&&s.k>=TUNE.tale[s.t]&&s.said!=Math.floor(days)};
// something new to say: it shows over their head
const mark=c=>{const w=wishOf(c);return TUNE.talk&&!!(w&&(!w.told||w.got)||message(c))};
function label(c){
  const w=wishOf(c),n=c.w.n;
  if(w&&w.told&&!w.got&&enough(w))return`Give ${n} ${row(w)[1]}`;
  if(message(c))return`Tell ${n} what ${name(message(c).id)} said`;
  return`Talk to ${n}`
}
function gift(){
  const k=RK.reduce((a,b)=>G.res[b]<G.res[a]?b:a);
  G.res[k]+=TUNE.gift;
  resHud();
  return`${TUNE.gift} ${k}`
}
// a wish that came true: [who gave you what, their words]
function thanks(w){
  const t=row(w)[3];
  close(w);
  SOUND.found();
  return[`${name(w.id)} gave you ${gift()}`,t]
}
function line(c){
  const s=me(c),w=wishOf(c),m=message(c),n=c.w.n,T=TALES.of(c.w.id),day=Math.floor(days);
  if(s.day!=day){s.day=day;s.k++}
  if(w&&w.told&&!w.got&&enough(w)){
    const b=bring(w);
    if(!G.dev){G.res[b.r]-=b.n;resHud()}
    grant(w)
  }
  if(w&&w.got){
    c.wave=COLONY.clock+2.3;
    return thanks(w)
  }
  if(m){
    grant(m);
    const k=key(m.id,c.w.id);
    (F[k]||(F[k]={s:0})).s+=TUNE.friend/2;
    return[n,row(m)[5]]
  }
  if(w&&!w.told){w.told=1;return[n,row(w)[2]]}
  if(chapter(c)){s.said=day;return[n,T.tale[s.t++]]}
  const P=pals(c.w.id),i=s.hi=(s.hi||0)+1;
  if(w&&i%3==0)return[n,row(w)[2]];
  if(P.length&&i%3==1){const f=P[i%P.length];return[n,fill(TALES.PALS[(i+c.i)%TALES.PALS.length],{f:name(f.id)})]}
  if(i%2)return[n,TALES.SMALL[((i>>1)+c.i*3)%TALES.SMALL.length]];
  return[n,T.hi[((i>>1)+c.i)%T.hi.length]]
}
function talk(c){
  chat=null;
  hush=Math.max(hush,25);
  const[n,t]=line(c),d=COLONY.doing(c);
  save();
  return speak(n==c.w.n?`${n} · ${d}${CARE.mood(c)?' ·'+CARE.mood(c):''}`:n,t)
}

/* ---- what you overhear ---- */
function listen(dt){
  if(chat){
    const{a,b}=chat,near=c=>c.p&&!c.hide&&c.p.distanceTo(D.p)<TUNE.hear+2.5;
    if(!D.dry||!COLONY.L.includes(a)||!COLONY.L.includes(b)||!near(a)||!near(b)||a.p.distanceTo(b.p)>3.4){chat=null;return}
    a.think=b.think=COLONY.clock+1.5; // they finish talking first
    if(left>.35)return;
    const t=chat.say[chat.n];
    if(!t){chat=null;return}
    const s=chat.n++%2?b:a;
    s.talk=COLONY.clock+speak(s.w.n,t)-.8;
    return
  }
  if((hush-=dt)>0||!D.dry||!D.on||menuUp||!card.hidden||VOICE.text||CREW.open)return;
  hush=1;
  const a=COLONY.L.find(c=>c.mate&&COLONY.L.includes(c.mate)&&free(c)&&free(c.mate)&&!c.task&&!c.mate.task&&c.r&&c.r.g.visible&&c.p.distanceTo(D.p)<TUNE.hear);
  if(!a)return;
  const b=a.mate,I=[a.w.id,b.w.id],fits=(q,i)=>!heard.includes(i)&&(q.who?q.who.every(k=>I.includes(k)):true);
  let L=TALES.CHATS.map((q,i)=>[q,i]).filter(([q,i])=>fits(q,i));
  if(!L.length){heard=[];return}
  const own=L.filter(([q])=>q.who);
  if(own.length)L=own;
  const[q,i]=L[R()*L.length|0],turn=q.who?q.who[0]!=a.w.id:R()<.5;
  heard.push(i);
  if(heard.length>18)heard.shift();
  chat={a:turn?b:a,b:turn?a:b,say:q.say,n:0};
  hush=70+R()*60
}

/* ---- a small speech bubble of light over whoever has something for you ---- */
let geo=null;
const signs=[];
function bubbles(){
  let n=0;
  if(D.on&&!menuUp)for(const c of COLONY.L){
    if(n>3)break;
    if(!c.r||!c.r.g.visible||c.out||c.pose=='sleep'||c.p.distanceTo(cam.position)>16||!mark(c))continue;
    if(!geo){
      const k=new Kit;
      k.indoor=true;
      k.sp(.1,0,0,0,'#fff0c8',.9,1.2,.74,.16);
      k.sp(.04,-.055,-.072,0,'#fff0c8',.9,.8,1,.3,10);
      for(const x of[-.055,0,.055])k.sp(.015,x,0,.013,'#0b4a52',0,1,1,.6,8);
      geo=k.geo()
    }
    let m=signs[n];
    if(!m){
      m=signs[n]=new T.Mesh(geo,mHull);
      scene.add(m)
    }
    n++;
    m.visible=true;
    m.position.set(c.p.x,c.p.y+(c.pose=='sit'?1.55:2.02)*c.w.size+Math.sin(COLONY.clock*1.8+c.i)*.02,c.p.z);
    m.rotation.y=Math.atan2(cam.position.x-c.p.x,cam.position.z-c.p.z)
  }
  for(;n<signs.length;n++)signs[n].visible=false
}

/* ---- every frame ---- */
function step(dt){
  if(!card.hidden&&(left-=dt)<=0)card.hidden=true;
  if(!G.story||!COLONY.here){if(signs.length)bubbles();return}
  if(was!=null){
    let d=city.time-was;
    if(d<-.5)d+=1;
    if(d>0&&d<.9)days+=d
  }
  was=city.time;
  bubbles();
  listen(dt);
  if((beat+=dt)<1)return;
  const s=beat;
  beat=0;
  together(s);
  if(!TUNE.talk)for(const c of COLONY.L){
    const q=me(c),day=Math.floor(days);
    if(q.day!=day){q.day=day;q.k++}
    if(chapter(c)){q.said=day;q.t++}
  }
  if(shown&&!faces[shown.w.id]&&face(shown))page(shown);
  for(const w of[...wishes]){
    if(!who(w.id)||w.f&&!who(w.f)){wishes=wishes.filter(q=>q!=w);continue}
    if(!w.got&&there(w)){
      grant(w);
      if(TUNE.talk){
        const c=who(w.id);
        tell(`${c.w.n} is so happy`,parts(w)[0]=='seen'?`You went to see it! ${c.w.n} would love to hear about it.`:`Somebody wished for ${row(w)[1]}, and there it is. Go and say hello.`)
      }
    }
    if(w.got&&!TUNE.talk){tell(...thanks(w));continue}
    if(days-w.d>(w.got?TUNE.thank:TUNE.keep))close(w)
  }
  if((quiet-=s)>0||!calm())return;
  if(queue.length){
    speak(...queue.shift());
    quiet=20;
    return
  }
  if(days<next||COLONY.night()||wishes.length>=most())return;
  next=days+(ask()?TUNE.every:.1)
}

/* ---- when there is nothing else to do ---- */
function goal(){
  if(G.dev||!COLONY.here)return null;
  const m=wishes.find(w=>w.f&&w.told&&!w.got);
  if(m)return[`Tell ${name(m.f)} what ${name(m.id)} said`,100];
  const w=wishes.find(w=>!w.got);
  return w?[`If you like: ${name(w.id)} ${what(w)}`,100]:null
}

/* ---- their page ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const box=el('div');
box.id='folk';
box.hidden=true;
box.setAttribute('role','dialog');
document.body.append(box);
const faces={},tries={};
// a picture of their face, taken once in the clothes they wear at home. Empty while those are still loading
function face(c){
  const id=c.w.id;
  if(faces[id])return faces[id];
  if(!FOLK.ready(c.w))return'';
  const r=FOLK.rig(c.w),me={w:c.w,i:c.i,r,p:new T.Vector3,v:new T.Vector3,yaw:0,pose:'stand',legs:[],speed:0,out:false,mood:[.6,.15,0,0]},u=r.u.uDry.value,dry=r.skin&&r.skin.dry.value;
  if(r.skin&&!CAST.wear(r.skin,c.w,c.w.home[0])&&(tries[id]=(tries[id]||0)+1)<6){
    scene.remove(r.g);
    return''
  }
  FOLK.wear(r,false);
  for(let i=0;i<8;i++)FOLK.pose(me,.1,100+i*.1);
  r.g.position.set(0,0,0);
  r.g.rotation.set(0,0,0);
  r.g.visible=true;
  r.tool.visible=r.bowl.visible=r.mug.visible=false;
  r.g.updateMatrixWorld(true);
  const h=r.j.head.getWorldPosition(new T.Vector3),q=new T.PerspectiveCamera(22,240/190,.05,10);
  q.position.set(.28,h.y+.1,h.z+1.35);
  q.lookAt(0,h.y+.055,h.z);
  q.updateMatrixWorld(true);
  faces[id]=snap(r.g,q,{square:true,ground:0xb8a894,from:[1.5,h.y+2,4],bright:1.9});
  scene.remove(r.g);
  // the paint is shared with the one who walks around
  if(r.skin)CAST.wear(r.skin,c.w,c.r&&c.r.skin?c.r.skin.kind:'suit');
  r.u.uDry.value=u;
  if(r.skin)r.skin.dry.value=dry;
  if(c.r)c.r.wet=null;
  return faces[id]
}
const has=id=>!!faces[id];
let shown=null;
function page(c){
  const s=me(c),T=TALES.of(c.w.id),w=wishOf(c),P=pals(c.w.id),n=c.w.n,main=el('div','metal'),head=el('div','plate'),x=el('button','x','Back'),body=el('div','body'),top=el('div','top'),t=el('div'),pic=face(c);
  shown=c;
  x.onclick=shut;
  head.append(el('h2','',n),x);
  const im=el(pic?'img':'i');
  if(pic){im.src=pic;im.alt=n}
  t.append(el('p','',T.was),el('p','soft',`${COLONY.doing(c)} · Wellbeing ${TOWN.score(c)}`),el('p','soft',TOWN.wants(c)));
  if(TUNE.talk)t.append(el('p','soft',KNOWS.find(k=>s.k>=k[0])[1]));
  top.append(im,t);
  body.append(top);
  if(w){
    const r=el('div','row'),d=el('div'),b=el('button','','Not now');
    body.append(el('h3','','A wish'));
    d.append(el('p','',w.told?row(w)[2]:`${n} ${what(w)}.`),el('p','soft',w.got?`It came true! Say hello to ${n}.`:how(w)));
    b.onclick=()=>{close(w);save();page(c)};
    b.setAttribute('aria-label','Put this wish away. Nobody minds');
    r.append(d);
    if(!w.got)r.append(b);
    body.append(r)
  }
  if(TUNE.friends)body.append(el('h3','','Friends'));
  if(TUNE.friends&&!P.length)body.append(el('p','soft','Nobody in particular yet. Places to sit and have fun together help.'));
  for(const q of P){
    const p=el('p'),b=el('b','',name(q.id)+'. ');
    p.append(b,why(q.k));
    body.append(p)
  }
  body.append(el('h3','','Their story'));
  if(s.t){
    const o=el('ol');
    for(const q of T.tale.slice(0,s.t))o.append(el('li','',q));
    body.append(o)
  }
  if(s.t<T.tale.length)body.append(el('p','soft',!TUNE.talk?'There is more, on another day.':s.t?`There is more. ${n} tells you a little at a time, on another day.`:`Say hello to ${n} to hear it.`));
  main.append(head,body);
  box.setAttribute('aria-label',n);
  box.replaceChildren(main);
  box.hidden=false
}
function shut(){
  box.hidden=true;
  shown=null
}
box.addEventListener('pointerdown',e=>{if(e.target==box)shut()});
addEventListener('keydown',e=>{
  if(box.hidden||e.code!='Escape'&&e.code!='KeyT')return;
  e.stopImmediatePropagation();
  shut()
},true);
// for the panel with all your people: wishes, and the last few things that happened
function panel(){
  const d=el('div','life');
  d.append(el('h3','','Wishes'));
  if(!wishes.length)d.append(el('p','soft','Everybody has what they need for now.'));
  for(const w of wishes){
    const p=el('p','',`${name(w.id)} ${what(w)}. `);
    p.append(el('span','',w.got?`It came true! Say hello to ${name(w.id)}.`:how(w)));
    d.append(p)
  }
  if(news.length)d.append(el('h3','','Lately'));
  for(const[,t]of news.slice(0,3))d.append(el('p','',t));
  return d
}
const state=()=>wishes.map(w=>w.id+w.i+w.told+w.got+(bring(w)?G.res[bring(w).r]:'')).join()+news.length+(news[0]||'');

/* ---- saves ---- */
const r2=v=>+v.toFixed(2);
const dump=()=>COLONY.here?{lf:{d:r2(days),n:r2(next),w:wishes.map(w=>({...w,d:r2(w.d)})),s:S,f:Object.fromEntries(Object.entries(F).map(([k,q])=>[k,q.y==null?[r2(q.s)]:[r2(q.s),q.y]])),l:news}}:{};
function load(s){
  const o=G.story&&s.lf;
  shut();
  card.hidden=true;
  days=next=quiet=beat=0;
  was=chat=null;
  hush=40;
  S={};
  F={};
  wishes=[];
  news=[];
  queue=[];
  heard=[];
  if(!o){
    next=TUNE.first;
    // people who have lived together for a while, in a game from before this
    if(G.story&&COLONY.L.length>3)for(const k in TALES.BONDS){
      const[a,b]=k.split('+');
      if(who(a)&&who(b)&&pals(a).length<2&&pals(b).length<2)F[k]={s:TUNE.friend,y:0}
    }
    return
  }
  days=+o.d||0;
  next=+o.n||0;
  for(const id in o.s||{}){const q=o.s[id];S[id]={k:+q.k||0,day:q.day??-1,t:clamp(q.t|0,0,4),w:Array.isArray(q.w)?q.w:[],joy:q.joy??-9,last:q.last??-9,hi:q.hi|0,fav:q.fav,said:q.said}}
  for(const k in o.f||{}){const[a,y]=o.f[k];F[k]=y==null?{s:+a||0}:{s:+a||0,y}}
  // a wish whose words are gone is dropped
  wishes=(o.w||[]).filter(w=>w&&(w.i>=FAVOR?TALES.FAVORS[w.i-FAVOR]:TALES.of(w.id).wish[w.i])).map(w=>({...w}));
  if(!TUNE.talk)wishes=wishes.filter(w=>!spoken(w));
  news=(o.l||[]).filter(q=>TUNE.friends||!/ became friends\.$/.test(q[1])).slice(0,8)
}
if(TOWN.BONUS)TOWN.BONUS.push(joy);
return{TUNE,talk,label,pal,joy,goal,page,panel,state,shut,step,dump,load,pals,why,mark,ask,face,has,listen,there,get open(){return!box.hidden},get days(){return days},set days(v){days=v},get wishes(){return wishes},get news(){return news},get text(){return card.hidden?'':card.textContent}}
})();
