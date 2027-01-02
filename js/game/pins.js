/* ---------- Markers on the screen: a glass bubble on a line over the places you want to find back ----------
   Tyler, Dec 29 2026: a marker to swim to, on the screen as well as on the compass, and a page in the inventory to turn each one on or off.
   Only the marker of your main objective is on to begin with. When a place is out of view its bubble waits at the edge with an arrow.
   PINS.list()             everything that can have a marker: {id, kind, n, x, y, z, near}. near: closer than this it is not needed
   PINS.shows(id)          is it on.  PINS.set(id, on) turns it
   PINS.page(again)        the page in the inventory. again() is called when something was turned
   A new kind of place: a line in list(), and its picture and color in KINDS. */
const PINS=(()=>{
const KINDS={
  goal:{n:'Where to go next',c:'#d9a6ff',i:'<path d="M12 3l2.7 6.300L21 12l-6.3 2.700L12 21l-2.7-6.300L3 12l6.3-2.700z" fill="currentColor"/>'},
  side:{n:'Second goal',c:'#ffe3a1',i:'<path d="M12 4.500l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2 5.500-2z"/>'},
  ore:{n:'To gather',c:'#e3c67c',i:'<path d="M4 15.500L8 7l6-2.500 6 6-2 8.500H7zM8 7l4 5 8-1.500M12 12l-1.500 7"/>'},
  way:{n:'Your waypoints',c:'#c6ff5e',i:'<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11zM12 8.500v3"/>'},
  bag:{n:'What you left behind',c:'#ffb14d',i:'<path d="M8 8.500V7a4 4 0 0 1 8 0v1.500M5.500 8.500h13l-1 11h-11zM9.500 13h5"/>'},
  washed:{n:'Uncovered by a storm',c:'#ffd873',i:'<path d="M4 19v-8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8zM4 12.500h16M12 11v3.500"/>'},
  home:{n:'Home and bases',c:'#ff9a6c',i:'<path d="M4 11.500L12 4.500l8 7M6.5 10v9h11v-9M10.5 19v-5h3v5"/>'},
  sub:{n:'Your subs',c:'#6ff5e2',i:'<path d="M4 14a5 5 0 0 1 5-4.500h6.500a5 5 0 0 1 0 10H9A5 5 0 0 1 4 15zM11 9.500V6h4M15.5 14.500h.1"/>'},
  place:{n:'Places you found',c:'#ffe08a',i:'<path d="M4 20h16M6 20v-9M18 20v-9M12 20v-9M4.5 11h15L12 5z"/>'}
};
let on=new Set(['goal']);
const shows=id=>on.has(id);
const set=(id,v)=>{
  // one waypoint guides at a time
  if(v&&id.startsWith('way:'))for(const o of[...on])if(o.startsWith('way:'))on.delete(o);
  if(v)on.add(id);else on.delete(id);
  wait=0;
  save()
};
// on without a word about saving: for what the game itself wants you to find
const show=id=>{on.add(id);wait=0};
const SAME=25; // two markers closer than this are one place: the first in the list keeps it
function list(){
  // while the guide has something for you to do at home, the next landmark stays on the compass and the map only
  const L=[],next=GUIDE.at&&!['tadpole','tower','town','carrier','deep','silk'].includes(GUIDE.at)&&!GUIDE.signal()?null:CHART.next();
  const add=(id,kind,n,x,y,z,near)=>L.push({id,kind,n,x,y,z,near});
  const site=(x,z)=>PLACES.sites.find(b=>Math.hypot(b.x-x,b.z-z)<20);
  if(next){
    const b=site(next.x,next.z),ship=[SHIP.b,VISIT.b].some(o=>o&&Math.hypot(o.x-next.x,o.z-next.z)<20);
    add('goal','goal',next.n,next.x,ship?62:H(next.x,next.z)+(b?Math.min(TYPES[b.t].h||8,16):5),next.z,b?Math.max(26,Math.min(60,TYPES[b.t].r+4)):14) // inside a wreck its own marker only looks like a clue
  }
  for(const w of WAYPOINTS.L)add('way:'+w.i,'way',w.n,w.x,H(w.x,w.z)+5,w.z,14);
  if(!G.story)return L;
  for(const b of WARM.marks())add(b.id,'bag','Your things',b.x,b.y+2.4,b.z,5);
  for(const b of WEATHER.marks())add(b.id,'washed','Old chest',b.x,b.y+2,b.z,5);
  const h=podB();
  if(h)add('home','home',SHIP.b?'Your boat':'Your pod',h.x,SHIP.b?62:h.y+4,h.z,12);
  if(VISIT.b&&VISIT.met)add('society','place','Lost Cities Society',VISIT.b.x,64,VISIT.b.z,16);
  if(CAMP.b)add('camp','home','Your camp',CAMP.b.x,CAMP.b.y+5,CAMP.b.z,12);
  for(const q of POWER.bases||[]){
    if(!q.name||!q.pts.length)continue;
    const n=q.pts.length,x=q.pts.reduce((a,p)=>a+p[0],0)/n,z=q.pts.reduce((a,p)=>a+p[1],0)/n;
    // the middle of a base can be open water, so it hangs over the piece closest to it
    const p=q.pts.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-z)<Math.hypot(a[0]-x,a[1]-z)?b:a);
    add('base:'+q.name,'home',q.name,p[0],H(p[0],p[1])+7,p[1],16)
  }
  for(const e of fleet)if(e!=D.sub)add('sub:'+e.i,'sub',e.d.name,e.s.p.x,e.s.p.y+2,e.s.p.z,e.d.body.l+5);
  for(const b of PLACES.sites){
    if(!b.seen&&!G.dev||b.t=='atlantis'&&ATLANTIS.hid)continue;
    const t=TYPES[b.t];
    add('place:'+b.t,'place',t.name,b.x,b.y+Math.min(t.h||8,16),b.z,Math.min(60,t.r+4))
  }
  for(const b of NOOKS.marks(G.dev))add('nook:'+b.id,'place',b.n,b.x,b.y+9,b.z,30);
  return L
}

/* ---- on the screen ---- */
const css=document.createElement('style');
css.textContent=`#pins{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden}#pins[hidden]{display:none}
.pin{position:absolute;left:0;top:0;width:0;height:0;color:var(--c);transition:opacity .35s;will-change:transform}
/* the bubble hangs over its spot on a line that fades out */
.pin i{position:absolute;left:-17px;top:-60px;width:34px;height:34px;border-radius:50%;box-sizing:border-box;border:1.5px solid var(--c);
  background:radial-gradient(circle at 32% 26%,#fff 0 1.6px,#ffffff70 3.500px,#fff0 8px),radial-gradient(circle at 60% 82%,color-mix(in srgb,var(--c) 42%,transparent),#0000 62%),#04212cb8;
  box-shadow:0 0 0 1.5px #02141c90,0 0 13px -1px color-mix(in srgb,var(--c) 65%,transparent)}
.pin svg,.pinrow svg{position:absolute;inset:0;margin:auto;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.pin::before{content:"";position:absolute;left:-1px;top:-25px;width:2px;height:26px;background:linear-gradient(var(--c),#0000)}
.pin p{position:absolute;left:23px;top:-61px;margin:0;white-space:nowrap;font-size:14px;line-height:1.2;font-weight:600;color:#fff;text-shadow:0 1px 3px #00131b,0 0 3px #00131b}
.pin b{display:block;font-weight:600;transition:opacity .3s}.pin span{display:block;font-size:14px;font-weight:700;color:var(--c);font-variant-numeric:tabular-nums}
.pin.left p{left:auto;right:23px;text-align:right}.pin.far:not(.goal,.ore,.side) b{opacity:0}.pin.far:not(.goal,.ore,.side) p{transform:translateY(-8px)}
.pin.goal i{width:42px;height:42px;left:-21px;top:-68px}.pin.goal svg{width:25px;height:25px}.pin.goal p{left:27px;top:-65px}.pin.goal.left p{left:auto;right:27px}
/* out of view: no line, and an arrow that says which way to turn */
.pin.out::before{display:none}.pin em{display:none;position:absolute;left:0;top:-43px;width:0;height:0;transform:rotate(var(--a))}.pin.goal em{top:-47px}
.pin.out em{display:block}.pin em::before{content:"";position:absolute;left:22px;top:-6px;border:6px solid transparent;border-left:8px solid var(--c);border-right:0}.pin.goal em::before{left:26px}
/* the page in the inventory */
#invPins{display:grid;gap:14px}#invPins h3{margin:0 0 7px}#invPins .set{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:7px}
.pinrow{display:grid;grid-template-columns:36px 1fr auto;align-items:center;gap:0 10px;min-height:52px;padding:5px 11px 5px 8px;text-align:left;border-radius:11px;background:var(--well)!important;box-shadow:inset 0 1px 3px #000a!important}
.pinrow:hover{box-shadow:inset 0 0 0 1.5px #5ff0dc80!important}.pinrow i{position:relative;width:34px;height:34px;border-radius:50%;color:var(--c);border:1.5px solid var(--c);box-sizing:border-box}
.pinrow b{display:block;font-size:15px;font-weight:600;line-height:1.2}.pinrow small{font-size:13px;color:var(--soft)}.pinrow[aria-checked=false] i{opacity:.45}
.pinrow u{width:40px;height:22px;border-radius:11px;background:#02141c;box-shadow:inset 0 0 0 1.5px #7fa6ad;position:relative}.pinrow u::after{content:"";position:absolute;left:4px;top:4px;width:14px;height:14px;border-radius:50%;background:#7fa6ad;transition:transform .15s}
.pinrow[aria-checked=true] u{background:#0c857f;box-shadow:inset 0 0 0 1.5px var(--lit)}.pinrow[aria-checked=true] u::after{transform:translateX(18px);background:#fff}`;
document.head.append(css);
const box=document.createElement('div');
box.id='pins';
box.hidden=true;
box.setAttribute('aria-hidden','true');
document.body.append(box);
const shown=new Map,at=new T.Vector3;
let wait=0,L=[],bar=0,floor=0,taken=[]; // where the bar ends, and the boxes along the edges the bubbles keep clear of
function make(q){
  const e=document.createElement('div');
  e.style.setProperty('--c',q.c||KINDS[q.kind].c);
  e.innerHTML=`<i><svg viewBox="0 0 24 24">${KINDS[q.kind].i}</svg></i><em></em><p><b></b><span></span></p>`;
  box.append(e);
  return{e,b:e.querySelector('b'),d:e.querySelector('span'),cls:''}
}
const put=(e,t)=>{if(e.textContent!=t)e.textContent=t};
function step(dt){
  // not indoors, on rides or while you build: there the screen belongs to that
  const see=D.on&&(!D.in||D.deck)&&!D.dry&&!ride&&!menuUp&&!FILM.on&&!hold&&!bp&&!D.menu;
  if(box.hidden==see)box.hidden=!see;
  if(!see)return;
  // what there is changes rarely, where it is on the screen changes every frame
  if((wait-=dt)<=0){
    wait=.4;
    L=[];
    L.push(...SECRETS.pins());
    L.push(...FIRSTROCKS.pins()); // always on, and also when two are close to each other
    for(const q of list())if(on.has(q.id)&&!L.some(o=>o.kind!='ore'&&Math.hypot(o.x-q.x,o.z-q.z)<SAME))L.push(q);
    for(const[id,o]of shown)if(!L.some(q=>q.id==id)){
      o.e.remove();
      shown.delete(id)
    }
    bar=$('pack').getBoundingClientRect().bottom;
    // PAM's words stay readable
    floor=Math.min(...['vox','ltoast'].map(id=>$(id)).map(e=>e&&!e.hidden&&(e.id=='vox'||e.classList.contains('on'))&&e.offsetHeight?e.getBoundingClientRect().top-14:1e9));
    taken=['mini','goal'].map(id=>$(id)).filter(e=>e&&e.offsetWidth).map(e=>e.getBoundingClientRect())
  }
  const W=innerWidth,V=innerHeight,small=W<761||V<481,top=bar+142,low=Math.min(V-(small?170:130),floor),
    l=small?34:46,r=W-(small?92:104),p=D.sub?D.sub.s.p:D.p;
  const edge=[];
  for(const q of L){
    const o=shown.get(q.id)||shown.set(q.id,make(q)).get(q.id),d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z),flat=Math.hypot(q.x-p.x,q.z-p.z);
    at.set(q.x,q.y,q.z).applyMatrix4(cam.matrixWorldInverse);
    const back=at.z>-.1,f=V/2/Math.tan(cam.fov*PI/360),k=f/Math.max(.1,Math.abs(at.z));
    let x=W/2+at.x*k,y=V/2-at.y*k,out=back||x<l||x>r||y<top||y>low;
    if(out){
      // which way to turn: from the middle of the screen towards it, as far as the edge goes
      let a=at.x,b=back?-at.y-Math.abs(at.z)*.2:-at.y;
      if(back&&Math.abs(a)<.5)a=.5;
      const cx=(l+r)/2,cy=(top+low)/2,s=Math.min((r-l)/2/Math.max(.001,Math.abs(a)),(low-top)/2/Math.max(.001,Math.abs(b)));
      x=cx+a*s;
      y=cy+b*s;
      for(const t of taken)if(x>t.left-70&&x<t.right+70&&y>t.top&&y<t.bottom+74)y=t.bottom+74;
      // two places the same way: one bubble under the other
      for(const t of edge)if(Math.abs(x-t[0])<120&&Math.abs(y-t[1])<58)y=t[1]+58;
      edge.push([x,y]);
      o.e.style.setProperty('--a',Math.atan2(b,a).toFixed(2)+'rad')
    }
    const mid=Math.hypot(x-W/2,y-V/2),cls='pin '+q.kind+(out?' out':'')+(x>Math.min(W*.72,W-190)?' left':'')+(out||mid>Math.min(W,V)*.3?' far':'');
    if(o.cls!=cls)o.e.className=o.cls=cls;
    o.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    // gone once you are there, and out of the way of what you aim at
    const v=flat<q.near?0:mid<46&&!out?.5:1;
    if(o.v!==v)o.e.style.opacity=o.v=v;
    put(o.b,q.n);
    put(o.d,toFeet(flat)); // along the sea floor, like the compass and the objective
  }
}

/* ---- the page in the inventory ---- */
function page(again){
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const e=el('div'),all=list(),p=D.p;
  e.id='invPins';
  for(const kind in KINDS){
    const Q=all.filter(q=>q.kind==kind).map(q=>[q,Math.hypot(q.x-p.x,q.z-p.z)]).sort((a,b)=>a[1]-b[1]);
    if(!Q.length)continue;
    const part=el('div'),rows=el('div','set');
    for(const[q,d]of Q){
      const b=el('button','pinrow'),i=el('i'),t=el('span');
      b.style.setProperty('--c',KINDS[kind].c);
      i.innerHTML=`<svg viewBox="0 0 24 24">${KINDS[kind].i}</svg>`;
      t.append(el('b','',q.n),el('small','',toFeet(d)));
      b.append(i,t,el('u'));
      b.setAttribute('role','switch');
      b.setAttribute('aria-checked',shows(q.id));
      b.onclick=()=>{
        set(q.id,!shows(q.id));
        again()
      };
      rows.append(b)
    }
    part.append(el('h3','',KINDS[kind].n),rows);
    e.append(part)
  }
  if(!all.length)e.append(el('p','','Nothing to mark yet. Places you find show up here.'));
  return e
}
return{KINDS,list,shows,set,show,step,page,
  load:s=>{on=new Set(s.pn||['goal']);wait=0},
  dump:()=>on.size==1&&on.has('goal')?{}:{pn:[...on]}}
})();
