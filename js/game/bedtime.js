/* ---------- Going to bed and getting up ----------
   Tyler, Dec 31 2026: "Can we add graphic where it kinda of shows your vision as you go to bed and then get up?"
   You lie down on the pillow and look up, your eyelids get heavy, the hours run by in the dark, and in the morning you blink, sit up and
   stand where you stood before. One global: NAP.
   NAP.sleep(q,night,hours)   q: the bed, a piece in the base, or nothing on the boat, in the camp and in the pod. night() runs in the dark:
                              it moves the time on. hours: [from, to] for the little clock in the dark, as city.time
   NAP.camera(dt)  true while your eyes are not yours to move (camera() in subs.js).  NAP.stop()  at once, for another game
   Someone who asked for less motion on their computer only sees it get dark and light again. */
const NAP=(()=>{
const LIE=2.7,DARK=1.3,WAKE=1.7,RISE=1.9; // seconds: lying down until your eyes are shut, the night, waking up, getting up
const still=matchMedia('(prefers-reduced-motion:reduce)');
const css=document.createElement('style');
css.textContent=`#lids{position:fixed;inset:0;z-index:8;overflow:hidden;pointer-events:none}#lids[hidden]{display:none}
#lids>i{position:absolute;left:-30%;right:-30%;height:75%;background:radial-gradient(ellipse 62% 100% at 50% var(--at),#0a0605 82%,#0a0605e0 88%,#0a060500 100%);will-change:transform}
#lids>i:first-child{bottom:100%;--at:0%}#lids>i:nth-child(2){top:100%;--at:100%}
#lids>u{position:absolute;inset:0;background:#0a0605;opacity:0;will-change:opacity}
#lids>b{position:absolute;left:0;right:0;top:46%;text-align:center;font-size:30px;font-weight:600;letter-spacing:1px;color:#ffe3b8;opacity:0;font-variant-numeric:tabular-nums;will-change:opacity}
body.nap :is(#pack,#way,#side,#pins,#fillTip,#dive,#dock>:not(#msg)){opacity:0!important;pointer-events:none}`;
document.head.append(css);
const box=document.createElement('div');
box.id='lids';
box.hidden=true;
box.innerHTML='<i></i><i></i><u></u><b></b>';
document.body.append(box);
const[top,low,dim,num]=box.children;
let on=false,up=false,t=0,timer=0,bed=null,hours=null;
const eye=new T.Vector3,dir=new T.Vector3,from=new T.Vector3,qa=new T.Quaternion,qb=new T.Quaternion,qc=new T.Quaternion,qs=new T.Quaternion,eu=new T.Euler,m=new T.Matrix4,UP=new T.Vector3(0,1,0);

// where your head lies, and which way your feet point. Worked out every frame, because the boat never holds still
function lie(){
  if(bed){
    const[x,y,z,ry=0]=ITEMS[bed.t].beds[0],X=x-Math.sin(ry)*.6,Z=z-Math.cos(ry)*.6,c=Math.cos(bed.r),s=Math.sin(bed.r),a=bed.r+ry;
    eye.set(bed.x+X*c+Z*s,bed.y+y+.34,bed.z-X*s+Z*c);
    dir.set(Math.sin(a),.62,Math.cos(a))
  }else if(VISIT.on){
    VISIT.at(-1.72,1.75,1.72,eye);
    VISIT.at(-1.5,2.35,2.72,dir).sub(eye)
  }else if(D.camp){
    CAMP.at(1.4,CAMPKIT.FLOOR+.68,.62,eye);
    CAMP.at(1.4,CAMPKIT.FLOOR+.68+.7,-.38,dir).sub(eye)
  }else if(D.boat&&SHIP.b){
    SHIP.at(-.45,.68,3.72,eye);
    SHIP.at(-.3,1.18,2.72,dir).sub(eye)
  }else{
    eye.copy(D.p);
    eye.y-=.85;
    dir.set(-Math.sin(D.yaw),.7,-Math.cos(D.yaw))
  }
}
function lids(k){ // 0 wide open, 1 shut
  top.style.transform=`translateY(${(k*82).toFixed(2)}%)`;
  low.style.transform=`translateY(${(-k*70).toFixed(2)}%)`;
  dim.style.opacity=clamp((k-.72)/.28,0,1).toFixed(3)
}
// heavy eyes: they droop, open once more, and fall shut
const heavy=k=>k<.38?0:k<.58?.55*ss(.38,.58,k):k<.7?mix(.55,.3,ss(.58,.7,k)):mix(.3,1,ss(.7,1,k));
// two slow blinks against the light
const blink=k=>k<.3?mix(1,.5,ss(0,.3,k)):k<.45?mix(.5,.95,ss(.3,.45,k)):k<.7?mix(.95,.22,ss(.45,.7,k)):k<.8?mix(.22,.5,ss(.7,.8,k)):mix(.5,0,ss(.8,1,k));
function sleep(q,night,h){
  stop();
  on=true;
  up=false;
  t=0;
  bed=q&&ITEMS[q.t]?.beds?q:null;
  hours=h;
  D.v.set(0,0,0);
  from.copy(cam.position).sub(D.p);
  qa.copy(cam.quaternion);
  if(D.boat&&SHIP.b)qs.copy(SHIP.model.quaternion).invert().multiply(qa); // on the boat you turn with it
  box.hidden=false;
  document.body.classList.add('nap');
  num.style.opacity=0;
  lids(0);
  timer=setTimeout(()=>{
    timer=0;
    if(!on)return;
    up=true;
    t=0;
    num.style.opacity=0;
    night()
  },(LIE+DARK)*1000)
}
function stop(){
  clearTimeout(timer);
  timer=0;
  on=up=false;
  document.body.classList.remove('nap');
  box.hidden=true
}
function camera(dt){
  if(!on)return false;
  t+=dt;
  let k; // 0 on your feet, 1 on the pillow
  if(!up){
    k=ss(0,LIE*.72,t);
    lids(heavy(clamp(t/LIE,0,1)));
    const d=(t-LIE)/DARK;
    num.style.opacity=clamp(Math.min(d*6,(1-d)*6+.4),0,1);
    if(d>0&&hours)num.textContent=CLOCK.text(hours[0]+(((hours[1]-hours[0])%1+1)%1)*ss(.08,.85,d))
  }else{
    k=1-ss(WAKE,WAKE+RISE,t);
    lids(blink(clamp(t/WAKE,0,1)));
    if(t>=WAKE+RISE){stop();return false}
  }
  if(still.matches)k=0;
  if(D.boat&&SHIP.b){
    SHIP.at(SHIP.me.x,SHIP.me.y+EYE,SHIP.me.z,D.p);
    qa.copy(SHIP.model.quaternion).multiply(qs)
  }
  if(k>0){
    lie();
    // sitting on the edge first: down before back, and up before forward
    const h=ss(0,.62,k),p=ss(.25,1,k),y=mix(D.p.y+from.y,eye.y,h);
    cam.position.set(mix(D.p.x+from.x,eye.x,p),y,mix(D.p.z+from.z,eye.z,p));
    m.lookAt(eye,dir.add(eye),UP);
    qb.setFromRotationMatrix(m);
    cam.quaternion.copy(qa).slerp(qb,ss(.15,.95,k));
    // breathing, and the head rolling a little on the way
    qc.setFromEuler(eu.set(Math.sin(t*1.5)*.006*k,0,Math.sin(k*PI)*.09));
    cam.quaternion.multiply(qc)
  }else{
    cam.position.copy(D.p).add(from);
    cam.quaternion.copy(qa)
  }
  cam.updateMatrixWorld();
  cam.getWorldDirection(fw);
  return true
}
return{sleep,stop,camera,get on(){return on},get up(){return up}}})();
