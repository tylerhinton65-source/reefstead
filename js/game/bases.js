/* ---------- Every base at once: the warning beside the top bar, and the Bases page of the inventory ----------
   Tyler, Dec 30 2026: the top bar has to work "if someone makes 2 bases". The bar shows only the one you are at. This file looks after the others.
   BASES.list()      what there is to show of each: {h, n, d metres, here, people, bad, x, z}. h is one of POWER.bases
   BASES.trouble(h)  what is wrong there, in a few words, or ''. An outpost that never had power or a generator is not trouble
   BASES.page(again) the page. again() is called when a marker was turned
   BASES.stores()    what is in the stores: [{k, n, v, c}]. All bases share one pool */
const BASES=(()=>{
const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const lives=h=>h.own.includes(base.m[0])?COLONY.L.length:0;
function trouble(h){
  const g=h.g,a=SUPPORT.air(h),leak=LEAKS.leak;
  if(leak&&h.own.includes(leak.m))return leak.state=='leak'?'Water is coming in':'A wall is about to leak';
  if(TROUBLE.cut(g))return'Fuse blown';
  if(!g.on&&(g.gen.length||lives(h)))return'No power';
  if(!a.free&&SUPPORT.grade(a.level)&&lives(h))return`Oxygen is ${SUPPORT.percent(a)}`;
  if(g.on&&g.full!=null&&g.full<.12&&g.make<g.use)return'Battery almost empty';
  return''
}
function list(){
  const p=D.sub?D.sub.s.p:D.p,at=POWER.at();
  return POWER.bases.filter(h=>h.name&&h.rooms).map(h=>{
    let d=1e9,to=h.pts[0];
    for(const q of h.pts){const v=Math.hypot(q[0]-p.x,q[1]-p.z);if(v<d){d=v;to=q}}
    return{h,n:h.name,d,here:h==at,people:lives(h),bad:trouble(h),x:to[0],z:to[1]}
  })
}
const stores=()=>[...RK.map(k=>({k,n:RN[k],v:G.dev?'∞':G.res[k],c:RCOL[k],full:STORES.full(k)})),
  ...HAUL.row().filter(r=>!/\//.test(r[1])).concat(GEAR.row()).map(([n,v,c,k])=>({k:n,n,v,c,full:!!k&&STORES.full(k)}))];

/* ---- beside the bar: another base needs you ---- */
const chip=mk('button'),name=mk('b'),what=mk('span');
chip.id='alarm';
chip.hidden=true;
chip.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3.500L22 20.500H2zM12 10v5M12 17.800v.1"/></svg>';
chip.append(name,what);
chip.onclick=()=>{
  chip.blur();
  INV.toggle(true,false,'bases')
};
$('near').after(chip);
let wait=0,shown='';
function step(dt){
  if((wait-=dt)>0)return;
  wait=1;
  const L=G.story&&D.on&&!menuUp?list().filter(q=>q.bad&&!q.here):[],q=L[0],t=q?q.n+q.bad+L.length:'';
  if(t==shown)return;
  shown=t;
  chip.hidden=!q;
  if(!q)return;
  name.textContent=q.n;
  what.textContent=q.bad+(L.length>1?`, and ${L.length-1} more`:'')
}

/* ---- the page ---- */
function gauge(c,n,v,k,bad){
  const s=mk('section',c+(bad?' '+bad:''),mk('b','',n),mk('span','',v),mk('i'));
  dial(s,k);
  return s
}
function mark(id,again){
  const on=PINS.shows(id),b=mk('button',on?'on':'',on?'Marked':'Mark the way');
  b.setAttribute('aria-pressed',on);
  b.onclick=()=>{
    PINS.set(id,!on);
    again()
  };
  return b
}
function row(q,again){
  const h=q.h,g=h.g,a=SUPPORT.air(h),bat=g.on&&g.make<g.use,r=mk('div','metal small base gauge');
  r.append(mk('h3','',q.n,mk('small','',q.here?'You are here':toFeet(q.d)+' away')),
    gauge('p','Power',`${POWER.kw(g.use)}/${POWER.kw(g.make)} kW`,g.use/Math.max(g.use,g.make,1),!g.on?'low':bat?'bat':''),
    gauge('b','Battery',g.full==null?'None':Math.round(g.full*100)+'%',g.full||0,g.full!=null&&bat?g.full<.15?'low':'bat':''),
    gauge('o','Oxygen',SUPPORT.percent(a),a.level,a.free?'':['',q.people?'bat':'','low'][SUPPORT.grade(a.level)]),
    mk('p',q.bad?'bad':'',q.bad||(q.people?`${q.people} ${q.people==1?'person':'people'}`:'Nobody lives here yet')));
  if(!q.here)r.append(mark('base:'+q.n,again));
  return r
}
function page(again){
  const e=mk('div'),L=list(),h=podB(),S=mk('div','gems');
  e.id='invBases';
  for(const q of L)e.append(row(q,again));
  if(h){
    const d=Math.hypot(h.x-D.p.x,h.z-D.p.z),r=mk('div','metal small base gauge',mk('h3','',SHIP.b?'Your boat':'Your pod',mk('small','',D.in&&!D.camp?'You are here':toFeet(d)+' away')),
      mk('p','','Air, a bed and a workshop'));
    if(!D.in)r.append(mark('home',again));
    e.append(r)
  }
  if(!L.length)e.append(mk('p','none','Your first base shows up here as soon as you build a room.'));
  for(const q of[...stores(),{n:'Food',v:base.food,c:'#8fd14f'}]){
    const i=mk('i');
    i.style.background=q.c;
    S.append(mk('span','',i,mk('b','',q.v),mk('small','',q.n)))
  }
  e.append(mk('h4','','In your stores ',mk('small','','all your bases share them'+(G.dev||!G.story?'':`, with room for ${STORES.cap()} of each`))),S);
  return e
}
return{list,trouble,page,stores,step}
})();
