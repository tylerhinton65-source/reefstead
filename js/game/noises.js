/* ---------- What you hear yourself and your base do: hatches, footsteps, building, machines, submarines, power ----------
   Like voice.js this only watches the game, so other files need no hooks. The sounds themselves are made in js/sound.js. */
const NOISES=(()=>{
const STRIDE=1.55;                                  // metres between footsteps
const EAR={air:9,spin:26,dig:34};                   // how far off each kind of machine can be heard
const KIND={oxygen:'air',filter:'air',turbine:'spin',mine:'dig'};
let was=null,step0=0,wait=0,weld=0,near={air:0,spin:0,dig:0};
const last=new T.Vector3;

// loudest machine of each kind that has power
function machines(){
  const p=cam.position,n={air:0,spin:0,dig:0};
  for(const L of[base.it,city.b])for(const q of L){
    const k=KIND[q.t];
    if(!k||!POWER.on(q))continue;
    const v=1-Math.hypot(q.x-p.x,q.y+1-p.y,q.z-p.z)/EAR[k];
    if(v>n[k])n[k]=v
  }
  near=n
}
function feet(on,p){
  const d=Math.hypot(p.x-last.x,p.z-last.z),up=Math.abs((p.y||0)-last.y);
  if(on&&d<1)step0+=D.climb?up*2.6:d;               // a jump further than that is not a step
  last.set(p.x,p.y||0,p.z);
  if(!on)return void(step0=STRIDE*.6);
  if(step0>(D.climb?1:STRIDE)){step0=0;SOUND.play(D.climb?'rung':'step')}
}
function step(dt){
  if(!D.on||ride||menuUp){was=null;SOUND.near(null);return}
  const s=D.sub,walks=!!s&&D.sm=='walk',home=!!(D.dry||D.in),grids=POWER.grids.filter(g=>g.rooms),
    n={home,sub:s,held:TOOLBAR.held,out:G.out,dark:grids.some(g=>!g.on),rooms:base.m.length,
      done:SITES.all().reduce((a,q)=>a+q.done,0),air:G.story&&!G.dev&&!home&&!s?G.air:99,high:D.dry&&D.p.y-D.feet>1.95};
  const o=was;
  was=n;
  if((wait-=dt)<0){wait=.3;machines()}
  SOUND.near({...near,dull:home,sub:s?1:0,push:s?Math.abs(s.s.thr):0});
  const flat=!D.sit&&!podGo;
  feet(home&&flat&&!n.high||walks,walks?foot:D.p);
  if(!o)return;
  // through a hatch, but not when you wake up in the pod or change from one dry place to another
  if(!n.out&&!o.out&&n.sub==o.sub&&!s){
    if(o.home&&!home)SOUND.play('plunge');
    else if(!o.home&&home)SOUND.play('drain')
  }
  if(o.high&&!n.high&&home)SOUND.play('land');
  if(n.held!=o.held)SOUND.play('switch');
  if(n.rooms==o.rooms&&n.dark!=o.dark&&grids.length)SOUND.play(n.dark?'powerdown':'powerup');
  if(n.air<=10&&o.air>10)SOUND.alarm();
  // someone is building within earshot
  if((weld-=dt)<0&&n.done>o.done){
    weld=.32+R()*.25;
    if(SITES.all().some(q=>{const b=SITES.box(q);return q.done>0&&Math.hypot(b.x-cam.position.x,b.z-cam.position.z)<22}))SOUND.play('weld')
  }
}
return{step}
})();
