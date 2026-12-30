/* ---------- Aquarium mode ----------
   Tyler, Dec 28 2026: Caleb watched the Painted Arch and its animals, "we could make this into a screensaver". A button in the main menu.
   Nothing on the screen, calm music, and the camera drifts round the arch by itself, through it and past the pools, and turns to look
   at whatever swims by. Escape leaves. Any other key, or the mouse, only shows its buttons, so small hands can't end it or reach a save.
   It is another game than yours: SHOTS.stage() makes sure nothing is saved, and the main menu puts its own scene back afterwards.
   "Hold still" stops the camera for screenshots (Tyler, Dec 29 2026: "one that just sits still where I can take some screenshots"): the
   animals and plants go on, the light stays as it is. Drag to aim, the wheel zooms, left and right go through VIEWS, Enter saves a picture.
   The big animals then cross the picture one after the other (parade.js), and "Make a video" films just that view.
   "Make a video" films it for YouTube, with the sound: LENGTHS minutes, each frame at its own pace like the ready-made shots, packed
   while it goes (js/longfilm.js). The sound is made afterwards from a list of who called when (SOUND.note and SOUND.score).
   AQUA.start(done), AQUA.leave(), AQUA.film(minutes), AQUA.pose(t): where the camera is after t seconds, for tests. */
const AQUA=(()=>{
const LENGTHS=[[10,'10 minutes'],[60,'1 hour']],RATE=12e6,FPS=60; // bits a second for the picture: 0.9 GB for 10 minutes, 5.4 GB for an hour
const CALM=['jelly','home','home2','mesa','waltz','sands','lantern','meadow','kelp']; // songs that suit it, in this order in a film
const TIMES=[[1,'10 minute loop'],[6,'1 hour']],FADE=3; // a still film: ten minutes that go round, once or six times in the file, and the seconds in which the end becomes the beginning
const PACE=.85; // metres a second
const VIEWS=[0,13,40,66,95,122,150,250,290,325]; // good places to hold still, in metres along the way
// what "Change the light" goes through
const LIGHTS=[['Daylight',.5],['Soft sunset',.69],['Deep sunset',.735],['Night',0]];
const api={on:false,start,leave,film,key,pose,step:moment,score,hold,view:show,light:shine,picture,last:null,get filming(){return filming},get still(){return still}};

/* ---- the way it swims ---- a figure of eight, in the arch's own metres: across, up from its foot, and along the way through it */
const WAY=[[-1.5,6,-26.5],[0,4.6,-17],[0,3.9,-6],[0,3.9,6],[1,5,18],[10,7.5,29],[24,9,27],[33,9.5,12],[33,10,-6],[23,9.5,-21],[8,8.5,-27],
  [-10,8.5,-28],[-27,9,-27],[-36,9.5,-9],[-36,10,9],[-25,10.5,25],[-8,11,31],[9,11.5,27],[21,12,14],[24,12,-4],[17,10.5,-19],[8,8.3,-28],[2,7.2,-29.5]];
let way=null,mid=null,long=1;
const spot=new T.Vector3,next=new T.Vector3,dir=new T.Vector3,side=new T.Vector3;
function plan(){
  if(way)return;
  const b=PLACES.sites.find(b=>b.t=='arch'),c=Math.cos(b.r??.35),s=Math.sin(b.r??.35);
  mid=new T.Vector3(b.x,b.y+5,b.z);
  way=new T.CatmullRomCurve3(WAY.map(([x,y,z])=>new T.Vector3(b.x+x*c+z*s,b.y+y,b.z-x*s+z*c)),true,'centripetal');
  way.arcLengthDivisions=900;
  long=way.getLength()
}
// where it is after t seconds, and which way it looks when nobody swims by: ahead, but at the arch whenever that is not behind it
function pose(t){
  plan();
  const u=t*PACE/long%1;
  way.getPointAt(u,spot);
  way.getPointAt((u+13/long)%1,next);
  dir.copy(next).sub(spot).normalize();
  side.copy(mid).sub(spot);
  const d=side.length();
  side.normalize();
  dir.lerp(side,.92*ss(-.75,.1,dir.dot(side))*ss(9,20,d)).normalize();
  return{p:spot,yaw:Math.atan2(-dir.x,-dir.z),pit:Math.asin(clamp(dir.y,-1,1)),long}
}

/* ---- who swims by ---- */
let who=null,held=0,yaw=0,pit=0,vy=0,vp=0;
function*animals(){
  if(WHALE.im.visible)yield[WHALE.p,75,3];
  for(const q of SEALIFE.lions.L)if(q.on!==false)yield[q.p,26,1.6];
  for(const q of SWIMMERS.pod.L)if(q.on)yield[q.p,34,1.5];
  for(const m of turtles)yield[m.position,24,1.2];
  for(const m of rays)yield[m.position,28,1.1]
}
// the head turns like something heavy: it speeds up and slows down gently, and never faster than a slow look round
function watch(o,dt){
  held-=dt;
  const seen=(p,far)=>{
    side.copy(p).sub(o.p);
    const d=side.length();
    if(d<4||d>far||p.y<H(p.x,p.z)-1)return null;
    const a=angle(Math.atan2(-side.x,-side.z)-o.yaw),b=Math.asin(side.y/d);
    return Math.abs(a)<1.15&&Math.abs(b)<.75?{a,b,d}:null
  };
  let q=who&&seen(who[0],who[1]*1.15);
  if(who&&(!q||held<-14))who=q=null;
  if(!who&&held<0){
    let most=0;
    for(const w of animals()){
      const e=seen(w[0],w[1]);
      if(!e)continue;
      const k=w[2]*(1.3-e.d/w[1])*(1.4-Math.abs(e.a));
      if(k>most){most=k;who=w;q=e}
    }
    held=who?7:1.5
  }
  const toY=o.yaw+(q?q.a*.72:0),toP=clamp(q?mix(o.pit,q.b,.6):o.pit,-.5,.6),MOST=.2;
  vy+=(clamp(angle(toY-yaw)*.45,-MOST,MOST)-vy)*(1-Math.exp(-dt*.9));
  vp+=(clamp((toP-pit)*.45,-MOST,MOST)-vp)*(1-Math.exp(-dt*.9));
  yaw=angle(yaw+vy*dt);
  pit+=vp*dt
}

/* ---- one moment of it ---- */
let t=0,sun=0,roll=0,lion=0,still=false;
// a day takes twenty minutes: mostly light, a long sunset, and a short night in which the corals glow
function hour(s){
  const m=(s/60+1)%20;
  return m<12?mix(.3,.67,m/12):m<15?mix(.67,.79,(m-12)/3):m<17.5?mix(.79,1.15,(m-15)/2.5)%1:mix(.15,.3,(m-17.5)/2.5)
}
const eye={p:new T.Vector3,yaw:0,pit:0};
function first(){
  t=sun=0;
  roll=22;
  lion=48;
  who=null;
  held=6;
  vy=vp=0;
  const o=pose(0);
  yaw=o.yaw;
  pit=o.pit;
  aim(o)
}
function aim(o){
  eye.p.copy(o.p);
  eye.p.y+=Math.sin(t*.37)*.12;
  eye.yaw=yaw+Math.sin(t*.21)*.01;
  eye.pit=pit+Math.sin(t*.29)*.008
}
function moment(dt){
  if(still){
    lens();
    city.time=noon;
    PARADE.step(dt)
  }else{
    t+=dt;
    sun+=dt;
    const o=pose(t);
    watch(o,dt);
    aim(o);
    city.time=hour(sun)
  }
  jump=null;
  if(!still&&(roll-=dt)<0){
    roll=60+R()*50;
    GATHER.roll()
  }
  if(!still&&(lion-=dt)<0){
    lion=130+R()*90;
    SEALIFE.hello()
  }
  D.v.set(0,0,0);
  step(dt);
  tidy();
  if(still&&anew){
    // the picture is another one now, so everybody finds a new way through it
    anew=false;
    PARADE.stop();
    PARADE.start(true)
  }
}
/* ---- holding still ---- */
let zoom=1,wide=0,set=0,light=0,anew=false,noon=.5; // noon: the light that stays
function shine(n=light++){
  const[name,a]=LIGHTS[n%LIGHTS.length];
  noon=a;
  return name
}
// a window of another shape has another lens, so what it was before zooming is looked up again each time somebody else changed it
function lens(){
  if(cam.fov!=set)wide=cam.fov;
  set=wide/zoom;
  if(cam.fov==set)return;
  cam.fov=set;
  cam.updateProjectionMatrix()
}
function hold(on=!still){
  if(on==still||!ready||filming)return;
  still=on;
  zoom=1;
  if(on){
    // from exactly where it is
    yaw=eye.yaw;
    pit=eye.pit;
    noon=city.time;
    light=0;
    PARADE.start()
  }else{
    PARADE.stop();
    lens();
    who=null;
    held=4;
    vy=vp=0
  }
  el.classList.toggle('still',on)
}
// another good place, n further on
function show(n){
  hold(true);
  const m=t*PACE%long,L=VIEWS,i=n>0?L.findIndex(v=>v>m+1):L.findLastIndex(v=>v<m-1);
  t=L[i<0?n>0?0:L.length-1:i]/PACE;
  const o=pose(t);
  zoom=1;
  eye.p.copy(o.p);
  yaw=eye.yaw=o.yaw;
  pit=eye.pit=o.pit;
  anew=true;
  restTune(3)
}
function turn(x,y){
  const k=cam.fov*PI/180/innerHeight; // what you hold stays under the mouse
  yaw=eye.yaw=angle(yaw+x*k);
  pit=eye.pit=clamp(pit+y*k,-1.2,1.2)
}
// the picture without the buttons, large and at the best quality
let taking=false,shots=0;
async function picture(o={}){
  if(!still||taking)return;
  taking=true;
  const was=level;
  let b=null;
  try{
    SHOTS.wide=o.wide||(coarse?1920:2560);
    SHOTS.k=coarse?1:1.5;
    if(was)setQuality(0);
    size();
    for(let i=0;i<4;i++)moment(1/240);
    fx.draw();
    const c=document.createElement('canvas');
    c.width=SHOTS.wide;
    c.height=SHOTS.wide*9/16;
    const x=c.getContext('2d',{alpha:false});
    x.imageSmoothingQuality='high';
    x.drawImage(gl.domElement,0,0,c.width,c.height);
    b=await new Promise((f,no)=>c.toBlob(b=>b?f(b):no(Error('no picture')),'image/png'));
    if(!o.quiet)SHOTS.save(b,`${GAMENAME} - Aquarium ${++shots}.png`);
    tell('Saved. Look in Downloads.',3000)
  }catch(e){
    console.error(e);
    tell('The picture failed: '+(e.message||e),8000)
  }finally{
    SHOTS.wide=0;
    SHOTS.k=2;
    if(was)setQuality(was);
    size();
    restTune(4);
    taking=false
  }
  if(quit)end();else live();
  return b
}
// blueprints and keepsakes float about here, waiting for a player. Nobody plays now
let hid=[];
function tidy(){
  for(const q of LOOT.items){
    if(!q.g.visible)continue;
    q.g.visible=false;
    if(!hid.includes(q.g))hid.push(q.g)
  }
  LOOT.gleam.visible=false;
  for(const q of PLACES.items)q.m.visible=false
}
function untidy(){
  for(const g of hid)g.visible=true;
  hid=[];
  LOOT.gleam.visible=true
}

/* ---- the screen ---- */
const el=document.createElement('div');
el.id='aqua';
el.hidden=true;
el.innerHTML=`<div class="cover"><p>Filling the aquarium</p></div>
  <div class="bar"><span><button data-a="still">Hold still</button></span><span class="held"><button data-a="next">Next view</button><button data-a="light">Change the light</button><button data-a="shoot">Save a picture</button><button data-a="go">Swim on</button></span><button data-a="film">Make a video</button><button data-a="leave">Main menu</button></div>
  <div class="ask metal" hidden><div class="plate"><h2>Make a video</h2></div>
    <p>A smooth 1080p film of the aquarium with its music, ready for YouTube. It lands in your Downloads.</p>
    <p class="held">The camera stays exactly where it is now, and all the animals come by. The end flows into the beginning, so it can play round and round. The hour takes no longer to film: it is the same ten minutes six times, with music for the whole hour.</p>
    <p class="swims">The camera swims around by itself. For a still shot, press Back and choose Hold still first.</p>
    <div class="held">${TIMES.map(([m,n])=>`<button class="go" data-m="10" data-times="${m}">${n}<small>about ${(m*600*(RATE+192e3)/8e9).toFixed(1)} GB</small></button>`).join('')}</div>
    <div class="swims">${LENGTHS.map(([m,n])=>`<button class="go" data-m="${m}">${n}<small>about ${(m*60*(RATE+192e3)/8e9).toFixed(1)} GB</small></button>`).join('')}</div>
    <p>You can use your computer while it films, but keep the game open.</p><button data-a="back">Back</button></div>`;
document.body.append(el);
const $q=s=>el.querySelector(s);
let view=null,done=null,ready=false,filming=false,halt=false,quit=false,timer=0,full=false;
function awaken(){
  if(!ready||filming)return;
  el.classList.add('awake');
  clearTimeout(timer);
  timer=setTimeout(()=>{if($q('.ask').hidden)el.classList.remove('awake')},still?2200:3500)
}
function ask(on){
  $q('.ask').hidden=!on;
  el.classList.toggle('asking',on);
  if(on)$q('.ask .go').focus();
  awaken()
}
let at=null,drag=null,dragged=false;
el.addEventListener('pointermove',e=>{
  if(drag&&drag[2]==e.pointerId){
    const x=e.clientX-drag[0],y=e.clientY-drag[1];
    if(!dragged&&Math.hypot(x,y)<5)return;
    // a clean picture while you aim
    dragged=true;
    el.classList.remove('awake');
    note.textContent='';
    turn(x,y);
    drag=[e.clientX,e.clientY,e.pointerId];
    at=[e.clientX,e.clientY];
    return
  }
  // the mouse sends a move by itself when something under it changes
  if(at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])>6)awaken();
  at=[e.clientX,e.clientY]
});
for(const n of['pointerdown','pointerup','pointermove','click','wheel','contextmenu'])el.addEventListener(n,e=>e.stopPropagation());
el.addEventListener('pointerdown',e=>{
  dragged=false;
  if(still&&!taking&&!e.target.closest('button,.ask'))drag=[e.clientX,e.clientY,e.pointerId];
  else awaken()
});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>drag=null);
el.addEventListener('wheel',e=>{
  e.preventDefault();
  if(still)zoom=clamp(zoom*Math.exp(-clamp(e.deltaY,-120,120)*.0015),1,5)
},{passive:false});
el.addEventListener('click',e=>{
  if(dragged)return void(dragged=false);
  const b=e.target.closest('button');
  // the first tap only brings the buttons
  if(!b||!el.classList.contains('awake'))return awaken();
  if(b.dataset.m)film(+b.dataset.m,{times:+b.dataset.times||1});
  else if(b.dataset.a=='film')ask(true);
  else if(b.dataset.a=='back')ask(false);
  else if(b.dataset.a=='leave')leave();
  else{
    ({still:()=>{hold(true);tell('Drag to aim and scroll to zoom. The left and right arrow keys change the view, Enter saves a picture.',6000)},
      next:()=>show(1),light:()=>tell(shine(),2500),shoot:picture,go:()=>hold(false)})[b.dataset.a]();
    awaken()
  }
});
// every key comes here first (film.js)
function key(e){
  if(e.code=='F3'||e.code=='F11'||e.altKey||e.metaKey||e.ctrlKey)return;
  e.stopImmediatePropagation();
  const asking=!$q('.ask').hidden;
  if(asking&&['Tab','Enter','Space'].includes(e.code))return;
  e.preventDefault();
  if(e.repeat)return;
  if(still&&!asking){
    if(e.code=='ArrowRight'||e.code=='ArrowLeft')return show(e.code=='ArrowRight'?1:-1);
    if(e.code=='Enter'||e.code=='NumpadEnter')return void picture()
  }
  if(e.code!='Escape')return awaken();
  if(filming)halt=true;
  else if(asking)ask(false);
  else leave()
}
// in a full screen the browser keeps Escape for itself and only says that the full screen is over
document.addEventListener('fullscreenchange',()=>{
  if(!api.on||document.fullscreenElement)return full=!!document.fullscreenElement;
  if(full&&!filming)leave();
  full=false
});

async function start(f){
  if(api.on)return;
  done=f;
  api.on=true;
  ready=quit=halt=false;
  at=null;
  el.hidden=false;
  el.classList.remove('up','awake');
  ask(false);
  const page=document.documentElement;
  if(!document.fullscreenElement&&page.requestFullscreen)page.requestFullscreen().catch(()=>{});
  SHOTS.stage(true);
  view={...V};
  try{
    await SHOTS.breath();
    SHOTS.plain(hour(0));
    TRAVEL.go('arch');
    FILM.go();
    first();
    SHOTS.pose=()=>eye;
    SOUND.only(CALM);
    await SHOTS.settle(7);
    for(let i=0;i<4&&!quit;i++){
      fx.draw();
      await SHOTS.drawn()
    }
  }catch(e){
    console.error(e);
    quit=true
  }
  SHOTS.rush=false;
  if(quit)return end();
  ready=true;
  el.classList.add('up');
  awaken();
  restTune(6);
  live()
}
function leave(){
  if(!api.on)return;
  quit=true;
  halt=true;
  if(filming||taking)return; // film() or picture() ends first
  if(ready)end()
}
function end(){
  if(!api.on)return;
  hold(false);
  ready=false;
  clearTimeout(timer);
  untidy();
  if(FILM.on)FILM.stop();
  SHOTS.pose=null;
  SHOTS.stage(false);
  SOUND.only(null);
  api.on=false;
  el.hidden=true;
  jump=null;
  if(document.fullscreenElement&&full)document.exitFullscreen().catch(()=>{});
  full=false;
  const f=done;
  done=null;
  if(f)f();
  Object.assign(V,view); // the city view looks at home again, not at the arch
}
let was=0,run=0;
function live(){
  const me=++run;
  was=0;
  const go=now=>{
    if(me!=run||!ready||filming||taking)return;
    requestAnimationFrame(go);
    const raw=was?(now-was)/1000:.016;
    was=now;
    moment(Math.min(raw,.05));
    fx.draw();
    tune(raw)
  };
  requestAnimationFrame(go)
}

/* ---- a long film ---- */
async function sound(){
  if(!window.AudioEncoder)return null;
  for(const[codec,id]of[['mp4a.40.2','aac'],['opus','opus']]){
    const o={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};
    try{if((await AudioEncoder.isConfigSupported(o)).supported)return{o,id}}catch(e){}
  }
  return null
}
// all of the sound: one song after the other, each fading into the next while its last notes ring
// round: the end lies over the beginning, for a film that goes round and round
async function score(kind,calls,sec,told,round=false){
  const T1=LONGFILM.track('audio',kind.id,{extra:null}),OVER=6,R8=48000,IN=2,OUT=5;
  let L=[],bad=null,sent=0,tail=null;
  const enc=new AudioEncoder({
    output(c,m){
      const d=new Uint8Array(c.byteLength);
      c.copyTo(d);
      if(m&&m.decoderConfig&&m.decoderConfig.description&&!T1.facts.extra){
        const x=m.decoderConfig.description;
        T1.facts.extra=new Uint8Array(ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x.slice(0))
      }
      L.push({data:d})
    },
    error(e){bad=e}
  });
  enc.configure(kind.o);
  const all=Math.round(sec*R8);
  const songs=[],going=[],side=clamp((navigator.hardwareConcurrency||2)-1,1,4);
  for(let from=0;from<sec;){
    const id=CALM[songs.length%CALM.length],body=1.5+SOUND.turnOf(id)+1;
    songs.push({id,body,from});
    from+=body
  }
  const last=songs.length-1,over=OVER*R8;
  // each song has a processor core of its own, a few at a time
  const begin=({id,body,from})=>SOUND.score(id,Math.min(body,sec-from)+OVER,calls.filter(c=>c[0]>=from&&c[0]<from+body).map(([t,f,a])=>[t-from,f,a]),
    s=>({on:true,depth:48,speed:0,day:day9(from+s),region:'mesa'}));
  if(round){
    // what is still to be heard after the end comes first. The last song may be the first one too
    const b=await begin(songs[last]),n=all-songs.slice(0,-1).reduce((a,q)=>a+Math.round(q.body*R8),0);
    tail=[0,1].map(c=>b.getChannelData(c).slice(n,n+over));
    going[last]=b
  }
  for(let i=0;i<songs.length;i++){
    const{body}=songs[i];
    for(let j=i;j<Math.min(songs.length,i+side);j++)if(!going[j]){
      going[j]=begin(songs[j]);
      going[j].catch(()=>{}) // heard of when its turn comes
    }
    const b=await going[i];
    going[i]=true;
    const ch=[b.getChannelData(0),b.getChannelData(1)],n=Math.min(Math.round(body*R8),all-sent);
    // the end of the song before lies over the start of this one
    if(tail)for(let c=0;c<2;c++)for(let j=0;j<over&&j<ch[c].length;j++)ch[c][j]=ch[c][j]*Math.sin(j/over*PI/2)+tail[c][j]*Math.cos(j/over*PI/2);
    tail=i==last?null:ch.map(d=>d.slice(n,n+over));
    // the whole film starts and ends softly
    for(let c=0;c<2;c++)for(let j=0;j<n;j++){
      const at=(sent+j)/R8;
      if(round)break;
      if(at<IN)ch[c][j]*=at/IN;
      if(at>sec-OUT)ch[c][j]*=Math.max(0,sec-at)/OUT
    }
    for(let j=0;j<n;j+=R8){
      const m=Math.min(R8,n-j),d=new Float32Array(m*2);
      d.set(ch[0].subarray(j,j+m));
      d.set(ch[1].subarray(j,j+m),m);
      const a=new AudioData({format:'f32-planar',sampleRate:R8,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round((sent+j)*1e6/R8),data:d});
      enc.encode(a);
      a.close();
      if(bad)throw bad;
      while(enc.encodeQueueSize>20&&!bad)await SHOTS.breath()
    }
    sent+=n;
    told(Math.min(1,(i+1)/songs.length));
    await SHOTS.breath()
  }
  await enc.flush();
  if(bad)throw bad;
  enc.close();
  for(let i=0;i<L.length;i+=94)T1.add(L.slice(i,i+94));
  return T1
}
const day9=s=>{
  const a=still?noon:hour(s);
  return ss(.14,.25,a)*(1-ss(.68,.8,a))
};
// the logo in the bottom right corner of every video (Tyler, Dec 29 2026: "shameless promotion"). Never on a saved picture
async function signed(){
  const im=new Image,cv=document.createElement('canvas'),x=cv.getContext('2d',{alpha:false});
  cv.width=1920;
  cv.height=1080;
  x.imageSmoothingQuality='high';
  im.src=FILMLOGO;
  await im.decode();
  // a quarter of the picture, so it can be read on a phone. A logo in more lines is taller, so less wide
  const k=im.width/im.height,W=k>4?500:k>2?420:300;
  const h=W*im.height/im.width;
  return()=>{
    x.drawImage(gl.domElement,0,0,cv.width,cv.height);
    x.globalAlpha=.82;
    x.drawImage(im,cv.width-W-52,cv.height-h-48,W,h);
    x.globalAlpha=1;
    return cv
  }
}
// minutes: how long. o.save: gets the file instead of a download, for tests
async function film(minutes,o={}){
  if(!ready||filming)return;
  filming=true;
  halt=false;
  ask(false);
  el.classList.remove('awake');
  const loop=still,times=loop&&o.times||1,quality=level,all=Math.round(minutes*60*FPS),began=performance.now(),name=`Filming ${LENGTHS.find(q=>q[0]==minutes)?.[1]||minutes+' minutes'} of the aquarium`;
  let q=null,pic=null,word='';
  const put=()=>{
    const F=q.out();
    if(!pic){
      if(!F.length)return;
      pic=LONGFILM.track('video',q.id=='V_VP9'?'vp09':'avc1',{w:1920,h:1080,fps:FPS,extra:q.extra,color:q.color})
    }
    // pieces that begin with a whole picture, two seconds each
    let L=[];
    for(const f of F){
      if(f.key&&L.length>=FPS*2){
        pic.add(L);
        L=[]
      }
      L.push(f)
    }
    pic.add(L)
  };
  try{
    SHOTS.show('Getting ready',false,0,began);
    q=await SHOTS.camera(RATE);
    if(!q)throw Error('this computer has no way to make the video file');
    const kind=await sound(),sign=await signed();
    SHOTS.wide=1920;
    SHOTS.k=1.5; // drawn at 2880 x 1620 and shrunk
    setQuality(0);
    size();
    SOUND.note(0);
    if(still){
      // the view and the light stay as they are, and the animals begin again
      PARADE.stop();
      PARADE.start(true)
    }else first();
    SHOTS.rush=true;
    await SHOTS.settle(4);
    SHOTS.rush=false;
    SOUND.note(null);
    let fresh=true,lost=0;
    // a loop: its first seconds are put aside. At the end they come up through the last ones, and lead on to where the film began
    const fade=loop?Math.min(FADE*FPS,all>>1):0,opening=[];
    PARADE.left=loop?all/FPS:1e9;
    for(let i=0;i<fade&&!halt;i++){
      SOUND.note(0);
      moment(1/FPS);
      fx.draw();
      const c=sign();
      opening.push(await new Promise((f,no)=>c.toBlob(b=>b?f(b):no(Error('no picture')),'image/jpeg',.96)));
      if(i%30==1)SHOTS.show(name,true,0,began)
    }
    SOUND.note(null);
    while(q.n<all&&!halt){
      SOUND.note(q.n/FPS);
      if(loop)PARADE.left=(all-q.n)/FPS;
      moment(1/FPS);
      fx.draw();
      const cv=sign(),k=q.n-all+fade;
      if(k>=0&&fade){
        const b=await createImageBitmap(opening[k]),x=cv.getContext('2d'),u=(k+1)/(fade+1);
        x.globalAlpha=u*u*(3-2*u);
        x.drawImage(b,0,0);
        x.globalAlpha=1;
        b.close()
      }
      try{
        await q.take(fresh,cv);
        fresh=false;
        if(q.n%(FPS*10)==0){
          await q.keep();
          put();
          lost=0
        }
      }catch(e){
        // Windows can take the recorder away. A new one goes on from the last ten seconds that are safe
        if(!q.bad&&q.enc.state!='closed'||++lost>3)throw e;
        console.warn('the recorder was lost, going on: '+(e.message||e));
        q.back();
        fresh=true
      }
      if(q.n%30==1)SHOTS.show(name,true,q.n/all*.97,began);
      await SHOTS.drawn()
    }
    if(q.bad||q.enc.state=='closed')q.back();
    await q.keep();
    put();
    let calls=SOUND.note(null).filter(c=>c[0]<pic?.seconds);
    // the whole way round? Then as often as asked for. A film that was stopped has another end, and just fades out
    const round=loop&&pic&&q.n>=all,long=pic?pic.seconds:0;
    if(round&&times>1){
      pic.again(times);
      calls=Array.from({length:times},(_,i)=>calls.map(([t,f,a])=>[t+i*long,f,a])).flat()
    }
    if(pic&&(pic.seconds>=5||o.save)){
      let ear=null;
      if(kind)try{
        ear=await score(kind,calls,pic.seconds,k=>SHOTS.show('Adding the music and the sea',false,.97+.03*k,began),round)
      }catch(e){
        console.error(e);
        word=' It has no sound, because that part failed: '+(e.message||e)
      }
      else word=' It has no sound, because this computer can\'t pack it.';
      const b=LONGFILM.file([pic,ear]);
      api.last=b;
      if(o.save)o.save(b);else SHOTS.save(b,`${GAMENAME} - Aquarium.mp4`);
      word='Your video is ready. Look in Downloads if you weren\'t asked where.'+(times>1&&!round?' It was stopped early, so it is not repeated.':'')+word
    }else word='Stopped, and nothing was saved.'
  }catch(e){
    console.error(e);
    word='The video failed: '+(e.message||e);
    // an hour's work is not thrown away for its last minute
    if(pic&&pic.seconds>5){
      SHOTS.save(api.last=LONGFILM.file([pic]),`${GAMENAME} - Aquarium.mp4`);
      word+='. What was filmed before that is saved, without sound.'
    }
  }finally{
    PARADE.left=1e9;
    SOUND.note(null);
    try{q&&q.enc.state!='closed'&&q.enc.close()}catch(e){}
    SHOTS.wide=0;
    SHOTS.k=2;
    SHOTS.rush=false;
    SHOTS.hide();
    if(level!=quality)setQuality(quality);
    size();
    restTune(8);
    filming=halt=false
  }
  if(quit)return end();
  if(!still)first();
  tell(word);
  live()
}
const note=document.createElement('p');
note.className='word';
el.append(note);
let gone=0;
function tell(s,ms=20000){
  note.textContent=s;
  clearTimeout(gone);
  gone=setTimeout(()=>note.textContent='',ms)
}
return api})();
