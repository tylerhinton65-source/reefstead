/* ---------- The diving bell: how new people come to live with you ----------
   Survival only. You build a landing pad (`pad`, an item outside). A boat stops overhead, lowers a bell on a cable, the door slides
   open and up to three people walk out with their suitcases. The first three come by themselves once the base is ready (colony.js).
   After that you call the bell from the pad, when there are beds and air for more people and life is good here (TOWN).
   - One trip at a time, in `trip`. Its `at` goes come, down, wait, open, shut, up, go; `t` is the seconds since that began.
   - The people only exist from the moment the door opens (COLONY.land). A game closed before that has lost nothing: the first three
     come again, and anyone else can be called again. So a trip is never saved.
   Models: js/bell.js. */
const BELL=(()=>{
const TUNE={
  most:3,       // people in one bell
  sail:15,      // seconds for the boat to arrive, and to leave
  from:95,      // how far off it starts
  drop:3.4,     // metres a second for the bell, at most
  gap:1.7,      // seconds between two people walking out
  walk:1.15
};
const {TOP,RAD,FLOOR,EYE,HOOK,DOOR}=BELLKIT,HANG=1.2; // the top of the bell waits this deep under the boat
const SEEN=230,WIDE=2.15;
let trip=null,kit=null,told=false,making=null;
const v=new T.Vector3,isPad=q=>q.t=='pad',pads=()=>base.it.filter(isPad);

/* ---- where a pad can go: open water, all the way up ---- */
function blocked(x,y,z){
  if(62-y<16)return'Too shallow here. The bell needs deeper water';
  const p=podB();
  if(p&&Math.hypot(p.x-x,p.z-z)<17)return`Too close to your ${podWord()}. The boat needs room`;
  if(Math.hypot(x,z)>WILDS.EDGE-30)return'Too close to the edge of the sea';
  for(let h=y+4.2;h<58;h+=2.4)for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]])
    if(baseSolid(x+a,h,z+b))return'Something is in the way above. The bell comes straight down';
  if(city.l.some(l=>l.pts.some(q=>Math.hypot(q.x-x,q.z-z)<5&&q.y>y)))return'A monorail track runs over this spot';
  return''
}
ROOMS.ITEMS.pad={
  n:'Landing pad',w:RAD*2+.2,d:RAD*2+.2,h:3.2,out:1,round:1,legs:1.7,
  gap:h=>h<TOP?0:99, // only the deck is solid: you can swim over it and under the arch
  mk:BELLKIT.pad,clear:blocked,verb,use,text
};
COST.pad=[4,4,1];

/* ---- the models, made the first time a boat is on its way ---- */
function make(){
  const one=f=>{const k=new Kit;f(k);return build(bakeKit(k))};
  const bell=one(BELLKIT.bell),door=one(BELLKIT.door),boat=one(BELLKIT.boat),cable=one(BELLKIT.cable);
  bell.add(door);
  boat.rotation.order=bell.rotation.order='YXZ';
  for(const g of[boat,cable])g.traverse(o=>{o.castShadow=false});
  const small=[];
  for(const g of[bell,boat])g.traverse(o=>{if(o.userData.fine)small.push(o)});
  for(const g of[bell,boat,cable]){g.visible=false;scene.add(g)}
  return{bell,door,boat,cable,small}
}

/* ---- who can come ---- */
// how many people there is room for now, and if none, why
function room(){
  if(trip)return{n:0,why:trip.n?'The bell is on its way.':'The boat is overhead.'};
  if(!COLONY.here)return{n:0,why:COLONY.ready()?COLONY.night()?'Your first three people come down here in the morning.':'Your first three people are on their way.':
    'Your first three people come down here, once your base has power, oxygen, clean water and a door.'};
  if(COLONY.night())return{n:0,why:'The boat only comes by day.'};
  const left=COLONY.MOST-COLONY.L.length;
  if(G.dev)return{n:Math.min(TUNE.most,left),show:!left};
  const n=Math.min(TUNE.most,left,TOWN.room());
  return n>0?{n}:{n:0,why:TOWN.next()}
}
const some=n=>['nobody','one new person','two new people','three new people'][n];
const can=()=>{const r=room();return r.n>0||r.show};
function verb(){return can()?'Call the diving bell':'Check the landing pad'}
function use(q){
  if(can())call(q);
  else itemCard(q)
}
function text(){
  const r=room();
  return r.n?`There is room for ${some(r.n)}. Call the bell and they come down.`:r.show?'Everyone is here, but you can still call the bell to look at it.':r.why
}
function call(q){
  const r=room();
  if(come(q,r.n))say(r.n?`The boat is on its way with ${some(r.n)}`:'The boat is on its way')
}

/* ---- a trip ---- */
// the way the boat sails in: the one with the most room round your own boat and your towers
function heading(q){
  const p=podB();
  let best=0,most=-1e9;
  for(let i=0;i<16;i++){
    const a=i*PI/8+.2,x=Math.sin(a),z=Math.cos(a);
    let s=0;
    for(let d=-TUNE.from;d<=TUNE.from+20;d+=5){
      const X=q.x+x*d,Z=q.z+z*d;
      if(p&&Math.hypot(X-p.x,Z-p.z)<15)s-=9;
      if(H(X,Z)>52)s-=4;
      if(baseSolid(X,57,Z))s-=3
    }
    s+=Math.cos(a-q.r-PI/2)*.5; // rather from the side, seen from the arch
    if(s>most){most=s;best=a}
  }
  return best
}
function come(q,n,first){
  if(trip||!q)return false;
  const no=blocked(q.x,q.y,q.z);
  if(no){
    if(!first||!told)say(first?'The bell can\'t reach your landing pad. '+no:no);
    told=true;
    return false
  }
  told=false;
  kit=kit||make();
  trip={q,n,first,at:'come',t:0,a:heading(q),y:62-HANG-EYE-3,low:q.y+TOP,out:[]};
  if(cam.position.distanceTo(v.set(q.x,q.y,q.z))<90)horn();
  return true
}
const horn=()=>{SOUND.tone(116,.07,.06,1.5);SOUND.tone(174,.05,.06,1.5)};
const close=r=>D.on&&!!trip&&cam.position.distanceTo(v.set(trip.q.x,trip.y+1.5,trip.q.z))<r;
const next=at=>{trip.at=at;trip.t=0};
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function step(dt,t){
  if(!G.story)return clear();
  if(!trip)return;
  const c=trip,q=c.q;
  c.t+=dt;
  // the pad was moved or taken away: the bell goes back up. Whoever was still inside comes another time
  if(!base.it.includes(q)&&!c.gone){
    c.gone=true;
    if(/come|down|wait/.test(c.at)){say('The landing pad is gone, so the boat turned back');next('up')}
    else if(c.at=='open')next('shut')
  }
  const hang=62-HANG-EYE-3,far=hang-c.low,secs=Math.max(7,far/TUNE.drop*1.35);
  let slide=c.at=='open'?ease(c.t/1.3):c.at=='shut'?1-ease(c.t/1.3):0,along=0;
  if(c.at=='come'){
    along=-TUNE.from*Math.pow(1-Math.min(1,c.t/TUNE.sail),2);
    if(c.t>TUNE.sail+.8)next('down')
  }else if(c.at=='down'){
    c.y=hang-far*ease(c.t/secs);
    if(R()<dt*14)bubble(q.x,c.y+.4,q.z,2,1.6);
    if(c.t>=secs){c.y=c.low;land();next('wait')}
  }else if(c.at=='wait'){
    if(c.t>1.5){
      if(close(30))SOUND.door();
      bubble(q.x+Math.sin(q.r)*2,c.y+1,q.z+Math.cos(q.r)*2,18,.8);
      next('open')
    }
  }else if(c.at=='open'){
    if(!c.landed&&c.t>.25){c.landed=true;hello()}
    if(c.t>(c.n?3+c.n*TUNE.gap+3.5:5))next('shut')
  }else if(c.at=='shut'){
    if(c.t>1.6){next('up');dirtyShadow=true;bubble(q.x,c.y+.3,q.z,24,1.8)}
  }else if(c.at=='up'){
    if(c.t==dt||c.from==null)c.from=c.y;
    const s=Math.max(5,(hang-c.from)/TUNE.drop*1.2);
    c.y=c.from+(hang-c.from)*ease(c.t/s);
    if(R()<dt*8)bubble(q.x,c.y+.3,q.z,1,1.5);
    if(c.t>=s)next('go')
  }else if(c.at=='go'){
    along=(TUNE.from+30)*Math.pow(c.t/TUNE.sail,2);
    if(c.t>TUNE.sail)return clear()
  }
  draw(c,along,slide,t);
  push()
}
function land(){
  dirtyShadow=true;
  const{x,z}=trip.q;
  for(let i=0;i<14;i++){const a=i/14*PI*2;bubble(x+Math.sin(a)*2.2,trip.y+.2,z+Math.cos(a)*2.2,4,.5)}
  if(close(45)){SOUND.play('land');SOUND.bubble(9,.07)}
}
// the door is open: here they are, standing inside, and one after the other they walk out
const STAND=[[0,.35],[-.62,-.3],[.62,-.3]];
function hello(){
  const c=trip,q=c.q;
  if(!c.n)return;
  const si=Math.sin(q.r),co=Math.cos(q.r),y=q.y+TOP+PEOPLE.HIP;
  COLONY.land(c.n,c.first,i=>{
    let[x,z]=STAND[i],s=0;
    const at=(p,X,Z,Y)=>p.set(q.x+X*co+Z*si,y+Y,q.z-X*si+Z*co);
    return{
      place:p=>at(p,x,z,FLOOR),yaw:q.r,
      task:{key:'bell'+i,job:'care',x:q.x,y,z:q.z,yaw:q.r,out:false,pose:'stand',score:9,text:'Just arrived',step(w,dt){
        if(!base.it.includes(q))return true;
        const go=w.t-1.2-i*TUNE.gap;
        w.speed=0;
        if(go<0)return false;
        // to the middle of the doorway first, then straight out under the arch
        const tx=0,tz=z<1.2?1.25:4.05,d=Math.hypot(tx-x,tz-z),m=Math.min(d,TUNE.walk*dt);
        if(d>.001){x+=(tx-x)/d*m;z+=(tz-z)/d*m}
        w.pose='walk';
        w.speed=TUNE.walk;
        w.stride=(w.stride||0)+m;
        this.yaw=q.r+Math.atan2(tx-x,Math.max(.05,tz-z));
        at(w.p,x,z,FLOOR*(1-ease((z-1.75)/.55)));
        s=z;
        return s>4
      }}
    }
  });
  if(!c.first)TOWN.came()
}

/* ---- drawing it ---- */
function draw(c,along,slide,t){
  const{bell,door,boat,cable,small}=kit,q=c.q,si=Math.sin(c.a),co=Math.cos(c.a),
    X=q.x+si*(along-HOOK),Z=q.z+co*(along-HOOK),l=(a)=>SURFACE.level(X+si*a,Z+co*a,t);
  // the boat rides the swell
  const a=l(4),b=l(-4),e=SURFACE.level(X+co*2,Z-si*2,t)-SURFACE.level(X-co*2,Z+si*2,t);
  boat.position.set(X,(a+b)/2*.7+62*.3,Z);
  boat.rotation.set(-Math.atan2(a-b,8)*.6,c.a,Math.atan2(e,4)*.4);
  boat.updateMatrixWorld();
  v.set(0,4.5,HOOK).applyMatrix4(boat.matrixWorld);
  // the bell hangs still once it stands, and trails a little behind while they sail
  const free=ease((c.y-c.low)/4),sway=free*.035,lag=c.at=='come'?-Math.max(0,1-c.t/TUNE.sail)*2.4:c.at=='go'?-Math.min(2.4,c.t*.5):0;
  bell.position.set(q.x+si*(along+lag)+Math.sin(t*.7)*sway*6,c.y+free*(boat.position.y-62)*.8,q.z+co*(along+lag)+Math.cos(t*.53)*sway*6);
  bell.rotation.set(Math.sin(t*.83)*sway-lag*.05*Math.cos(c.a-q.r),q.r,Math.cos(t*.61)*sway+lag*.05*Math.sin(c.a-q.r));
  door.rotation.y=slide*(DOOR*2+.12);
  // the cable, from the ring on the bell to the wheel on the boat
  const x=bell.position.x,y=bell.position.y+EYE,z=bell.position.z,h=Math.hypot(v.x-x,v.y-y,v.z-z);
  cable.position.set(x,y,z);
  cable.scale.set(1,h,1);
  cable.quaternion.setFromUnitVectors(UP,v.sub(cable.position).normalize());
  const p=cam.position,near=p.distanceTo(bell.position);
  bell.visible=cable.visible=near<SEEN;
  boat.visible=Math.hypot(p.x-X,p.z-Z)<SEEN*1.6;
  const fine=Math.min(near,p.distanceTo(boat.position))<(coarse?22:45);
  for(const o of small)o.visible=fine
}
const UP=new T.Vector3(0,1,0);
// nobody swims through the bell, or gets caught under it
function push(){
  if(!D.on||D.dry||D.in||D.sub||ride)return;
  const b=kit.bell.position,p=D.p,y=p.y-b.y;
  if(y<-1.2||y>EYE+.3)return;
  const x=p.x-b.x,z=p.z-b.z,r=Math.hypot(x,z)||.01,w=y>2.7?WIDE-(y-2.7)*.8:WIDE;
  if(r<w){p.x+=x/r*(w-r);p.z+=z/r*(w-r)}
}
function clear(){
  trip=null;
  if(kit)for(const n of['bell','boat','cable'])kit[n].visible=false
}
// how loud its winch is where you are
const hum=()=>trip&&/down|up/.test(trip.at)?clamp(1-cam.position.distanceTo(kit.bell.position)/28,0,1):0;
return{TUNE,step,clear,come,room,blocked,hum,pads,kit:()=>kit=kit||make(),get trip(){return trip}}
})();
