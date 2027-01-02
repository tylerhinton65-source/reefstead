/* ---------- The ancient places, hidden plans, old coins and little achievements ----------
   Where and what they are: js/nooks.js (NOOKKIT) and a file for each place. What you can do at them: js/game/wonders.js. The furniture the
   plans open: js/game/nookitems.js. Here is what they share. One global: NOOKS.
   A place is made when you come within MAKE metres, a few milliseconds a frame, and hidden past SEEN. If you have built there, it stays away.
   NOOKS.step(dt,t)     every frame. label(), act(): the action button. solid, near, columns, top: for swimmers and builders. air: a pocket of it
   NOOKS.known(piece)   may this piece be built: its plan is found (always in dev mode, the sandbox and the finished city)
   NOOKS.gave(place)    have you done what there is to do at that place. NOOKS.did(place) says so for good
   NOOKS.page()         the lower half of the journal's Collection page
   Saved as `nk` in the game: s places found, o places where you did the thing, r regions swum in, d deepest dive, a achievements */
const NOOKS=(()=>{
const{L,PLANS,COINS,world,local}=NOOKKIT,MAKE=300,SEEN=230;
let S0,near=null,loads=-1,work=null,air=false;
const made={},blank=()=>({s:[],o:[],r:[],d:0,a:[]});
S0=blank();
const byId=id=>L.find(b=>b.id==id);

/* ---- where they are ---- */
const floor=b=>b.y??=H(b.x,b.z);
// how free of plants it is here: 0 in a place, 1 outside
const open=(x,z)=>{
  let v=1;
  for(const b of L){
    if(Math.hypot(x-b.x,z-b.z)>b.r+12)continue;
    const q=local(b,x,z);
    for(const[a,c,r]of b.bare)v=Math.min(v,ss(r-1.5,r+1.5,Math.hypot(q[0]-a,q[1]-c)))
  }
  return v
};
const plot0=WILDS.plot,bare0=WILDS.bare;
WILDS.plot=(x,z,reach)=>open(x,z)<.6?{}:plot0(x,z,reach);
WILDS.bare=(x,z)=>bare0(x,z)*open(x,z);
const taken=(x,z,r)=>L.some(b=>{
  const d=Math.hypot(x-b.x,z-b.z);
  if(d<b.r+r)return true;
  if(d>b.r+r+20)return false;
  const q=local(b,x,z);
  return b.bare.some(([a,c,e])=>Math.hypot(q[0]-a,q[1]-c)<e+r)
});
// an older game may have a base here already
const covered=b=>base.m.some(m=>cellsOf(m).some(([i,k])=>Math.hypot(i*CE-b.x,k*CE-b.z)<b.r+3))||city.b.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<b.r+TYPES[q.t].r);
const shown=b=>!!made[b.id]?.done&&made[b.id].g.visible;
const solid=(x,y,z)=>L.find(b=>{
  if(Math.abs(x-b.x)>b.r+12||Math.abs(z-b.z)>b.r+12||!shown(b))return false;
  const q=local(b,x,z);
  return ATLANTIS.kit.feel(b.guest.solids,q[0],y-b.y,q[1])
});
const none=[];
const columns=()=>{
  const b=L.find(b=>shown(b)&&Math.hypot(cam.position.x-b.x,cam.position.z-b.z)<120);
  return b?b.round||=b.cols.map(([x,z,r,h])=>{const q=world(b,x,z);return{x:q[0],z:q[1],r,y:b.y+Math.min(0,b.floor(x,z)),h}}):none
};
const top=(x,z)=>{let y=-999;for(const c of columns())if(Math.hypot(c.x-x,c.z-z)<c.r+1)y=Math.max(y,c.y+c.h);return y};

/* ---- making them ---- */
const small=(g,f)=>{ // something that moves: made of the same stuff, a mesh of its own
  const k=new Kit;
  f(k);
  const m=new T.Mesh(k.geo(),RUINS.m);
  m.castShadow=true;
  g.add(m);
  return m
};
function*make(o){
  const{b,g}=o,it=NOOKKIT.parts(b,coarse);
  for(;;){
    const q=ATLANTIS.kit.lend(b.guest,coarse,()=>it.next());
    if(q.done)break;
    const p=q.value;
    if(!p.kit.A.i.length)continue;
    const m=new T.Mesh(p.kit.geo(),RUINS.m);
    m.name=p.n;
    m.castShadow=!p.see||p.see>100;
    m.receiveShadow=true;
    g.add(m);
    o.pieces.push({m,at:p.at,r:p.r,see:p.see||1e9});
    p.kit.A=p.kit.B=null;
    yield
  }
  yield*RUINS.plantAll(b.guest.plants,g,o.beds,28);
  if(b.signs){const k=new Kit;for(const s of b.signs)WONDERS.at(b)(k,()=>k.sign(...s));g.add(build(bakeKit(k)))}
  WONDERS[b.id]?.make?.(o);
  // the list wants one that always shines and more than the effect can hold, so there are dark ones at the end
  for(const l of b.guest.lamps)if(l.reach){const[x,z]=world(b,l.x,l.z);o.lamps.push({...l,c:new T.Color(l.c),w:new T.Vector3(x,l.y+b.y,z),on:l.k})}
  while(o.lamps.length<9)o.lamps.push({x:0,y:0,z:0,k:0,on:0,reach:1,c:new T.Color(0),w:new T.Vector3(b.x,-900,b.z)});
  const glow=b.guest.lamps.filter(l=>l.s);
  if(glow.length){o.glow=new T.Points(haloGeo(glow.map(l=>[l.x,l.y,l.z,l.c,l.s])),mHalo);o.glow.frustumCulled=false;g.add(o.glow)}
}
function begin(b){
  const g=new T.Group;
  g.position.set(b.x,floor(b),b.z);
  g.rotation.y=b.ry;
  g.visible=false;
  scene.add(g);
  const o=made[b.id]={b,g,pieces:[],beds:[],lamps:[],done:false};
  work={o,it:make(o)}
}
const gave=id=>S0.o.includes(id);
function did(id){
  if(gave(id))return;
  S0.o.push(id);
  save()
}

/* ---- plans and coins, which LOOT keeps with everything else that lies around ---- */
const of=t=>LOOT.items.filter(q=>q.d.t==t);
const coins=()=>COINS.map(m=>({...m,got:!!LOOT.items.find(q=>q.key=='coin-'+m.id)?.got}));
const free=()=>!G.story||G.dev||!!G.show;
const plan=id=>PLANS.find(p=>p.id==id);
const known=id=>!plan(id)?id!='coincase'||free()||of('coin').some(q=>q.got):free()||!!LOOT.items.find(q=>q.key=='plan-'+id)?.got;
function took(q){
  const n=of(q.d.t).filter(o=>o.got).length,N=of(q.d.t).length;
  if(q.d.t=='coin'){
    const m=COINS.find(m=>m.id==q.d.id);
    LOOT.found(m.name,m.txt+(n==1?' There is a case for old coins in the build list, under Furniture.':n==N?` That is all ${N} coins!`:''),
      `old coin ${n} of ${N}`,LOOT.pic('coin-'+m.id,m.shape))
  }else SECRETS.found(q,n,N);
  quiet=7.6
}
/* the case on your wall */
const sets={};
function fill(g,ids){
  const key=ids.join();
  if(g.userData.coins==key)return;
  if(g.userData.coinG)g.remove(g.userData.coinG);
  g.userData.coins=key;
  g.userData.coinG=null;
  if(!ids.length)return;
  if(!sets[key]){
    const k=new Kit;
    k.indoor=true;
    COINS.forEach((m,i)=>{if(ids.includes(m.id))NOOKKIT.tip(k,...ITEMS.coincase.spot(i),0,0,0,()=>NOOKKIT.coin(k,i),.62)});
    sets[key]=bakeKit(k)
  }
  const m=build(sets[key],false);
  m.traverse(o=>{if(o.isMesh)o.userData.fine=1});
  g.add(g.userData.coinG=m)
}

/* ---- little achievements: [id, name, what for, how far you are] ---- */
const nKeeps=()=>LOOT.keeps().filter(k=>k.got).length,nCoins=()=>of('coin').filter(q=>q.got).length,nPlans=()=>of('plan').filter(q=>q.got).length;
const WONS=[
  ['off','Out of Office','Find one of the ancient places.',()=>[S0.s.length,1]],
  ['horse','Beware of Greeks','Pull the tail of the wooden horse.',()=>[gave('trireme')?1:0,1]],
  ['keep','Finders Keepers','Find five keepsakes.',()=>[nKeeps(),5]],
  ['keeps','The Curator','Find every keepsake.',()=>[nKeeps(),LOOT.keeps().length]],
  ['horn','Loud and Clear','Blow the horn on the Viking ship.',()=>[gave('longship')?1:0,1]],
  ['sun','Rise and Shine','Bring the sun into the pyramid.',()=>[gave('pyramid')?1:0,1]],
  ['bolt','Express Delivery','Finish the bolt for Zeus.',()=>[gave('forge')?1:0,1]],
  ['five','Up High','Give the bronze hand a high five.',()=>[gave('hand')?1:0,1]],
  ['snake','Do Not Feed','Wake the serpent of the ring.',()=>[gave('runes')?1:0,1]],
  ['nurse','Mind Your Step','Uncover the turtle of small stones.',()=>[gave('turtles')?1:0,1]],
  ['choir','Encore','Ask the clam queen for a song.',()=>[gave('clams')?1:0,1]],
  ['king','Your Seat, Sir','Turn the crank of the star machine.',()=>[gave('stars')?1:0,1]],
  ['coin','Loose Change','Find four old coins.',()=>[nCoins(),4]],
  ['coins','The Oldest Money in the Sea','Find all twelve old coins.',()=>[nCoins(),COINS.length]],
  ['plan','Some Assembly Required','Find three hidden furniture plans.',()=>[nPlans(),3]],
  ['plans','Flat Pack','Find every hidden furniture plan.',()=>[nPlans(),PLANS.length]],
  ['sea','Business Traveler','Swim in all six kinds of sea.',()=>[S0.r.length,6]],
  ['deep','Under Pressure',`Dive below ${Math.round(depthFeet(110)/10)*10} feet.`,()=>[Math.round(S0.d),110]],
  ['ring','Perfect Pitch','Play the Listening Ring its own tune.',()=>[CHIMES.awake?1:0,1]]
];
const won=()=>WONS.filter(([,,,f])=>{const[a,b]=f();return b&&a>=b}).map(q=>q[0]);
const eye=new T.Vector3;
let quiet=0,news=[],wait=0;
function look(loud){
  for(const id of won())if(!S0.a.includes(id)){
    S0.a.push(id);
    if(loud)news.push(id)
  }
}

/* ---- every frame ---- */
function aim(){
  near=null;
  if(!D.on||D.in||D.dry||D.sub||ride||menuUp||FILM.on||hold||bp||sel)return;
  for(const b of L){
    const q=WONDERS[b.id];
    if(!q||!shown(b)||!q.label())continue;
    const s=q.spot(),p=world(b,s.x,s.z),dx=p[0]-D.p.x,dy=b.y+s.y-D.p.y,dz=p[1]-D.p.z,d=Math.hypot(dx,dy,dz);
    if(d<q.reach&&(dx*fw.x+dy*fw.y+dz*fw.z)/(d||1)>(d<1.6?.4:.78))near=b.id
  }
}
function step(dt,t){
  if(todo.length)pictures();
  if(loads!=LOOT.loads){loads=LOOT.loads;look(false);news=[];for(const id in made)if(made[id].done)WONDERS[id]?.reset?.()}
  const p=cam.position;
  near=null;
  quiet-=dt;
  if((wait-=dt)<0){
    wait=.5;
    for(const b of L){
      const d=Math.hypot(p.x-b.x,p.z-b.z);
      if(!made[b.id]&&!work&&d<MAKE&&!menuUp)begin(b);
      if(made[b.id])made[b.id].g.visible=d<SEEN*(level>2?.75:1)&&!covered(b);
      if(D.on&&!D.in&&!D.dry&&!menuUp&&!FILM.on&&d<b.r+4&&Math.abs(p.y-b.y)<26&&shown(b)&&!S0.s.includes(b.id)){
        S0.s.push(b.id);
        LOOT.toast(b.name,b.sub);
        SOUND.play('place');
        quiet=6;
        save()
      }
    }
    for(const q of base.it)if(q.t=='coincase'&&q.g)fill(q.g,coins().filter(m=>m.got).map(m=>m.id));
    if(D.on&&!D.in&&!D.dry&&!menuUp){
      const g=WILDS.regionAt(D.p.x,D.p.z);
      if(g&&!S0.r.includes(g.id))S0.r.push(g.id);
      S0.d=Math.max(S0.d,62-D.p.y)
    }
    if(!menuUp)look(true)
  }
  if(news.length&&quiet<0&&!menuUp){
    const w=WONS.find(q=>q[0]==news[0]);
    news.shift();
    quiet=7.6;
    LOOT.toast(`Achievement: ${w[1]}`,w[2]);
    SOUND.play('place');
    save()
  }
  air=false;
  if(work){
    const{o,it}=work,t0=performance.now(),ms=api.now?1e9:budget(Math.hypot(p.x-o.b.x,p.z-o.b.z)<120?8:4);
    while(performance.now()-t0<ms)if(it.next().done){o.done=true;work=null;dirtyShadow=true;break}
  }
  const less=[1,1,.75,.55,.4][level];
  for(const id in made){
    const o=made[id],b=o.b;
    if(!o.g.visible)continue;
    o.g.worldToLocal(eye.copy(p));
    for(const q of o.pieces)if(q.see<1e9)q.m.visible=Math.hypot(q.at[0]-eye.x,q.at[1]-eye.y,q.at[2]-eye.z)-q.r<q.see*less;
    for(const q of o.beds){
      q.im.visible=q.at.center.distanceTo(eye)-q.at.radius<q.see*less*(coarse?.7:1);
      if(o.drawn!=level)q.im.count=Math.ceil(q.im.instanceMatrix.count*[1,.9,.65,.5,.4][level])
    }
    o.drawn=level;
    if(!o.done)continue;
    const d=Math.hypot(p.x-b.x,p.z-b.z);
    WONDERS[id]?.step?.(o,dt,t,d);
    if(d<130){
      RUINS.uFoot.value=-b.y;
      RUINS.uPulse.value=1;
      RUINS.shine(o.lamps,t)
    }
    if(D.on&&!D.in&&WONDERS[id]?.air?.(D.p,b)){
      air=true;
      if(!o.told){o.told=true;say(WONDERS[id].hello)}
    }
  }
  aim()
}

/* ---- the journal ---- */
const css=document.createElement('style');
css.textContent=`#nooks{grid-column:1/-1;display:grid;gap:10px}#jr #nooks h3{margin:14px 0 0;font-size:18px;display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #d0a55666;padding-bottom:6px}
#nooks h3 small{color:var(--soft);font-size:15px;font-weight:600}#nooks .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#nooks .c{background:#02161e80;border-radius:12px;padding:10px;text-align:center;font-size:14px;line-height:1.3;color:var(--soft)}#nooks .c b{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}
#nooks .c img{display:block;height:84px;max-width:100%;margin:0 auto 6px;object-fit:contain}#nooks .c img:not([src]){visibility:hidden}#nooks .c img.miss{filter:brightness(0);opacity:.5}
#nooks .c em{display:block;margin-top:4px;font-style:normal;font-weight:600;color:var(--gold)}#nooks .a{text-align:left;display:grid;grid-template-columns:30px 1fr;gap:0 10px;align-items:center}#nooks .a i{grid-row:1/4;width:28px;height:28px;border-radius:50%;border:2px dashed #5f8289;box-sizing:border-box}
#nooks .a.on i{border:0;background:radial-gradient(circle at 35% 30%,#ffe9a8,#d0a556 60%,#8f6a2a)}#nooks .a .bar{height:5px;border-radius:3px;background:#02161e;overflow:hidden;margin-top:5px}#nooks .a .bar u{display:block;height:100%;background:var(--gold)}
#nooks .w{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}`;
document.head.append(css);
const make1=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const NAME=id=>WILDS.R.find(r=>r.id==id)?.name||'the wide sea';
let todo=[];
const pics={};
function image(key,f,got){
  const i=new Image;
  i.alt='';
  i.className=got?'':'miss';
  if(pics[key])i.src=pics[key];else todo.push([i,key,f]);
  return i
}
function pictures(){ // one a frame, so the journal opens at once
  const[i,key,f]=todo.shift();
  i.src=pics[key]||=f()
}
function page(){
  todo=[];
  const box=make1('div');
  box.id='nooks';
  const head=(t,a,b)=>{const h=make1('h3','',t);h.append(make1('small','',`${a} of ${b}`));box.append(h);const g=make1('div','g');box.append(g);return g};
  let g=head('Ancient places',S0.s.length,L.length);
  for(const b of L){
    const on=S0.s.includes(b.id),c=make1('div','c');
    c.append(make1('b','',on?b.name:'Not found yet'),make1('span','',on?b.sub:b.hint));
    const p=on&&LOOT.items.find(q=>q.d.at==b.id);
    if(p)c.append(make1('em','',p.got?'You found its plan':'Something is still hidden here'));
    g.append(c)
  }
  const M=coins();
  g=head('Old coins',M.filter(m=>m.got).length,M.length);
  for(const m of M){
    const c=make1('div','c');
    c.append(image('coin-'+m.id,()=>LOOT.pic('coin-'+m.id,m.shape),m.got),make1('b','',m.got?m.name:'?'),make1('span','',m.got?m.txt:`Look in: ${NAME(m.w)}`));
    g.append(c)
  }
  g=head('Hidden furniture plans',nPlans(),PLANS.length);
  for(const p of PLANS){
    const got=!!LOOT.items.find(q=>q.key=='plan-'+p.id)?.got,c=make1('div','c');
    c.append(image('plan-'+p.id,()=>thumb[p.id]||(thumb[p.id]=partThumb(p.id)),got),make1('b','',got?ITEMS[p.id].n:'?'),
      make1('span','',got?'In the build list, under Furniture.':p.at?byId(p.at).hint:p.hint?p.hint:`Look in: ${NAME(p.w)}`));
    g.append(c)
  }
  look(false);
  g=head('Achievements',S0.a.length,WONS.length);
  g.classList.add('w');
  for(const[id,n,txt,f]of WONS){
    const on=S0.a.includes(id),[a,b]=f(),c=make1('div','c a'+(on?' on':'')),bar=make1('div','bar'),u=make1('u');
    c.append(make1('i'),make1('b','',n),make1('span','',txt));
    if(!on&&b>1){u.style.width=Math.min(100,a/b*100)+'%';bar.append(u);c.append(bar)}
    g.append(c)
  }
  return box
}

/* dots on the map: a place you have found, or all of them in dev mode */
const marks=all=>L.filter(b=>all||S0.s.includes(b.id)).map(b=>({id:b.id,x:b.x,y:b.y,z:b.z,s:3.4,c:'#9be8c8',n:b.name,k:'spot'}));
const label=()=>near?WONDERS[near].label():'';
const api={L,step,label,solid,known,gave,did,page,marks,coins,took,fill,taken,made,byId,floor,small,columns,top,now:false,
  get air(){return air},
  near:(x,z,r)=>taken(x,z,r),
  act(){if(!label())return false;WONDERS[near].act();return true},
  // where a visitor from the travel list stands, and what it looks at
  where(id){
    const b=byId(id);
    if(!b)return null;
    const f=([x,y,z])=>{const q=world(b,x,z);return new T.Vector3(q[0],Math.max(H(...q)+1.5,floor(b)+y),q[1])};
    return{at:f(b.stand),look:f(b.look)}
  },
  get state(){return S0},
  dump:()=>({nk:{...S0,d:Math.round(S0.d)}}),
  load(s){S0={...blank(),...(s.nk||{})};for(const k of['s','o','r','a'])S0[k]=[...S0[k]];loads=-1}
};
return api
})();
