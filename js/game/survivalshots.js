/* ---------- Film shots for the "Survive" part of the promo video ----------
   Asked for by Tyler, Dec 30 2026: "we need to put "survive" in the intro video with some of our new footage too". What Tyler loves in it:
   "seeing your base built out and knowing its loaded with shit to keep you alive ... and the initial struggle to survive".
   They work like every other shot (shots.js) and 0 films the ones with `next:1`. They have number 20 on the storyboard.
   One small home (`home`) is the stage for all of them: the same domes as in the shot where it is built, now with everything that keeps
   you alive. WEATHER.film sets the storm by hand, so a flash falls exactly where it is wanted. */
(()=>{
const{flight,aimed,plain,swim,settle,hold}=SHOTS;
const ease=t=>t*t*(3-2*t),up=(a,b,t)=>ease(clamp((t-a)/(b-a),0,1));
const DAY=.4,NIGHT9=.95;
const P=[['domeM',-6,2,0,{'-5,3,0':'hatch','-6,2,2':'solid'}],['hall',-7,2,1,{}],['domeF',-9,2,0,{}],['hall',-4,2,1,{}],['domeL',-3,1,0,{}],
  ['hall',-2,4,0,{}],['domeS',-2,5,0,{'-2,5,1':'win'}]];
const RAFTS=[[-46,-2],[-50,20],[-38,-12],[-58,8]];
// what stands along the wall of the large dome: what, and at how many degrees, seen from its middle
const WALL=[['shelf',28],['battery',50],['battery',62],['oxygen',80],['filter',102],['heater',126],['foodbox',145],['kitchen',172],['aid',200],['workbench',222],['locker',244],
  ['tank',300],['ftree',325]];
let floor=0,X9=0,Z9=0; // the floor of the home, and the middle of its large dome
const inside=(deg,r,u)=>[X9+Math.sin(deg*PI/180)*r,floor+u,Z9+Math.cos(deg*PI/180)*r];
const put=(t,x,z,r)=>addItem({t,x,y:floor,z,r,out:0,crop:t=='ftree'?'orange':0,age:t=='ftree'||t=='battery'?1e5:0});
function furnish(m){
  [X9,Z9]=SKY.mid(m);
  for(const[t,deg]of WALL){
    const[x,,z]=inside(deg,SKYP('domeL').R-.45-ITEMS[t].d/2,0);
    put(t,x,z,(deg+180)*PI/180)
  }
  const at=(t,deg,r,turn)=>put(t,inside(deg,r,0)[0],inside(deg,r,0)[2],turn*PI/180);
  at('rug2',126,2.6,36);
  at('coffee',126,2.6,36);
  at('sofa',126,.8,126);
  at('armch',165,3.1,60)
}
function home(time){
  plain(time);
  const y=floor=Math.max(...P.flatMap(([t,i,k])=>cellsOf({t,i,k,l:0,r:0}).map(c=>LEVEL.seat(c[0],c[1])[0])))+.95;
  load({v:1,story:1,cr:1,time,best:0,b:RAFTS.map(([x,z])=>['solar',x,z,0,0]),l:[],told:1,told3:1,hello:1,kit:1,ox:1,pw:{v:1},
    base:{m:P.map(([t,i,k,r,w])=>[t,i,k,0,y,r,w]),f:[],it:[],food:30}});
  for(const m of base.m){
    const[X,Z]=SKY.mid(m);
    if(m.t=='domeL')furnish(m);
    if(m.t=='domeF')['tomato','wheat','wheat','tomato'].forEach((crop,i)=>{
      addItem({t:'bedgrow',x:X+(i%2?1.5:-1.5),y:m.y0,z:Z+(i>1?1.3:-1.3),r:0,out:0,crop,age:CROPS[crop].time})
    })
  }
  swim()
}
const NEW={no:20,next:1};
// stand in the large dome, so its lamps are as you see them from inside
function enter(deg,r){
  D.dry=true;
  D.feet=floor;
  D.p.set(...inside(deg,r,1.62))
}

// low over the waves, between the solar rafts. The lightning shows how small they are
SHOTS.LIST.push({no:20,name:'The storm reaches the solar rafts',storm:1,sec:3.5,async set(){
  home(DAY);
  const S=SURFACE.SEA;
  this.pose=flight([[-37,S+2.6,10],[-38,S+2.3,7.5],[-39,S+2.1,5]],[[-47,S+1.4,-2],[-47.5,S+1.3,-3]],this.sec,.2);
  D.p.copy(this.pose(0).p);
  await settle(6,()=>WEATHER.film(1))
},each(t){
  hold(DAY);
  WEATHER.film(1);
  if(t>=1&&!this.b){this.b=1;WEATHER.bolt(1)}
}});

// the light goes, the grass and the kelp lie down, and only the lamps of the home are left
SHOTS.LIST.push({no:20,name:'The storm comes over your home',sec:5,async set(){
  home(DAY);
  this.pose=flight([[-18,floor+1.1,41],[-19.5,floor+1.3,39],[-21,floor+1.6,37]],[[-27,floor+4.6,10],[-26,floor+4.2,10]],this.sec,.2);
  await settle(6,()=>WEATHER.film(.12,.05))
},each(t){
  const k=up(.4,2.4,t);
  hold(mix(DAY,.79,up(.4,2.2,t)));
  WEATHER.film(mix(.12,1,k),mix(.05,.95,k));
  if(t>=2.5&&!this.b){this.b=1;WEATHER.bolt(1)}
}});

// how bright the lamps are, by second: they stutter, go out, and the batteries bring them back
const LAMPS=[[0,1],[.9,1],[.95,.25],[1.05,.9],[1.15,.15],[1.3,.75],[1.38,.04],[2.4,.04],[2.46,.7],[2.54,.2],[2.66,1.25],[3,1]];
function lamps(t){
  let i=0;
  while(i<LAMPS.length-1&&LAMPS[i+1][0]<=t)i++;
  const[a,v]=LAMPS[i],[b,w]=LAMPS[i+1]||[a+1,v];
  return mix(v,w,clamp((t-a)/(b-a),0,1))
}
const LIT=['uGlow','uHome','uRoom','uCab'];
SHOTS.LIST.push({no:20,name:'The lamps flicker, the batteries take over',sec:4.5,async set(){
  home(.79);
  this.pose=flight([[-20.5,floor+2.5,28],[-19.8,floor+2.4,26.5]],[[-14.5,floor+3.2,10],[-14,floor+3.1,10]],this.sec,.2);
  await settle(6,()=>WEATHER.film(.9))
},each(t){
  hold(.79);
  WEATHER.film(.9);
  // these ease towards their goal from where they were, so they get their own value back first
  if(this.was)LIT.forEach((n,i)=>U[n].value=this.was[i]);
  if(t>=1.3&&!this.b){this.b=1;WEATHER.bolt(.8)}
},after(){
  const k=lamps(this.now||0);
  this.was=LIT.map(n=>U[n].value);
  for(const n of LIT)U[n].value*=k
}});

SHOTS.LIST.push({...NEW,name:'Warm inside while the storm goes on',sec:4.5,async set(){
  home(.8);
  enter(200,3);
  this.pose=flight([inside(168,3.7,1.25),inside(178,3.2,1.35),inside(192,2.9,1.45)],[inside(126,6.4,.85),inside(121,6.4,1)],this.sec,.2);
  await settle(6,()=>WEATHER.film(1))
},each(t){
  hold(.8);
  WEATHER.film(1);
  if(t>=1.6&&!this.b){this.b=1;WEATHER.bolt(2.6)}
}});

// slowly along everything that keeps you alive: power, air, water, heat, food, first aid
SHOTS.LIST.push({no:20,name:'A home full of what keeps you alive',sec:6,async set(){
  home(.8);
  enter(300,3);
  this.pose=flight([inside(320,3.4,1.75),inside(290,3.4,1.75),inside(265,3.6,1.75)],[inside(66,6,1),inside(110,6,1),inside(165,6,1.1)],this.sec,.2);
  await settle(6,()=>WEATHER.film(.8))
},each(t){
  hold(.8);
  WEATHER.film(.8);
  if(t>=3&&!this.b){this.b=1;WEATHER.bolt(.7)}
}});

// through your own eyes: a dark sea, your lamp, and the lights of home
SHOTS.LIST.push({...NEW,name:'A cold night swim to the lights of home',hands:true,sec:6,async set(){
  home(NIGHT9);
  HANDS.wear(2); // gloves, for cold water. film() in shots.js takes them off again
  this.a=new T.Vector3(-14,floor+4.4,44);
  this.to=new T.Vector3(-19,floor+3.2,12);
  this.go=()=>{
    const o=aimed(D.p,this.to);
    D.yaw=o.yaw;
    D.pit=o.pit;
    D.v.set(-Math.sin(o.yaw)*Math.cos(o.pit),Math.sin(o.pit),-Math.cos(o.yaw)*Math.cos(o.pit)).multiplyScalar(3.2)
  };
  D.p.copy(this.a);
  this.go();
  await settle(8,()=>{WEATHER.film(.6,.55);D.p.copy(this.a)});
  for(let n=0;n<100&&HANDKIT.get()!=1;n++)await new Promise(r=>setTimeout(r,100)); // they are a file of their own
  TOOLBAR.use('none')
},each(t){
  hold(NIGHT9);
  WEATHER.film(.6,.55);
  if(!this.n){this.n=1;D.p.copy(this.a)}
  if(t>=2.5&&!this.b){this.b=1;WEATHER.bolt(2.6)} // the whole dark sea lights up
  this.go()
}});

// your own hands along a row of ripe tomatoes, with the storm outside the glass (Tyler, Dec 30 2026: "or maybe farming")
const PICKS=[.95,1.9,2.85],REACH=.34; // when each one comes off, and how long the hand is on its way
SHOTS.LIST.push({...NEW,name:'Picking crops while the storm goes on',hands:true,sec:4.2,async set(){
  home(.8);
  HANDS.wear(0,true); // no gloves, it is warm in here, and both hands
  const m=base.m.find(m=>m.t=='domeF');
  // the tomatoes closest to the glass, so the sea is right behind them
  this.q=base.it.filter(q=>q.t=='bedgrow'&&q.crop=='tomato').sort((a,b)=>a.z-b.z)[0];
  const q=this.q;
  SEEDS.start();
  SEEDS.choose('tomato');
  D.dry=true;
  D.feet=m.y0;
  this.stand=t=>{
    const k=up(.5,3.4,t),x=mix(-.6,.3,k);
    D.p.set(q.x+x*.55,m.y0+1.5,q.z+1.12);
    const o=aimed(D.p,new T.Vector3(q.x+x,q.y+.95,q.z));
    D.yaw=o.yaw;
    D.pit=o.pit;
    D.v.set(0,0,0)
  };
  this.stand(0);
  await settle(6,()=>{WEATHER.film(.8);this.stand(0)});
  for(let n=0;n<100&&HANDKIT.get()!=1;n++)await new Promise(r=>setTimeout(r,100));
  TOOLBAR.use('seeds');
  this.done=0
},each(t){
  hold(.8);
  WEATHER.film(.8);
  this.stand(t);
  if(t>=1.1&&!this.b){this.b=1;WEATHER.bolt(2.6)}
  if(t>=PICKS[this.done]){
    this.done++;
    SEEDS.act(this.q)
  }
},after(){
  // the hand goes out to the plant and comes back with it
  const t=this.now||0;
  let k=0;
  for(const p of PICKS)k=Math.max(k,1-Math.abs(t-p)/REACH);
  k=ease(Math.max(0,k));
  SEEDS.ring.visible=false;
  HANDS.root.position.z-=.13*k;
  HANDS.root.position.y+=.03*k
}});
})();
