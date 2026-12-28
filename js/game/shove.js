/* ---------- A train does not go through you: it bumps you out of the way ----------
   Only while you swim, and it never hurts. The way out is always one with room: beside the train, over it or under it, never into a
   wall, a rock or the sand. A train that stands still is just solid. */
const SHOVE=(()=>{
const WIDE=1.7,TOP=3.25,LOW=-.75,LONG=2.6,NOSE=.8; // the shape of a car with room for you around it, from its rail. NOSE: the first car is longer
const AHEAD=.16;                                     // seconds. You are on your way before the nose is there
const WORDS=['Mind the train','The train says sorry','It really does have right of way','That is one way to catch a train'];
let go=null,rest=0,n=0;
const q=new T.Vector3,to=new T.Vector3,way=new T.Vector3,fore=new T.Vector3,iq=new T.Quaternion;
const free=(x,y,z)=>y>H(x,z)+.9&&!blocked(x,y,z);
// is there room all the way from where you are?
function clear(a,b){
  const m=Math.max(1,Math.ceil(a.distanceTo(b)/.35));
  for(let i=1;i<=m;i++)if(!free(mix(a.x,b.x,i/m),mix(a.y,b.y,i/m),mix(a.z,b.z,i/m)))return false;
  return true
}
const inside=(q,front,back)=>Math.abs(q.x)<WIDE&&q.y>LOW&&q.y<TOP&&q.z<front&&q.z>-back;
function hit(l){
  const p=D.p,run=l.wait>0?0:l.v,last=l.cars.length-1;
  for(let i=0;i<=last;i++){
    const c=l.cars[i];
    if(c.position.distanceTo(p)>9)continue;
    q.copy(p).sub(c.position).applyQuaternion(iq.copy(c.quaternion).invert());
    // the last car looks backwards. fwd: does the train go the way this car looks?
    const fwd=l.d>0==(i!=last),nose=i==0||i==last?NOSE:0;
    if(!inside(q,LONG+nose+(fwd?run*AHEAD:0),LONG+(fwd?0:run*AHEAD)))continue;
    const s=q.x<0?-1:1;
    for(const[x,y]of[[s*(WIDE+.1),q.y],[q.x,TOP+.1],[-s*(WIDE+.1),q.y],[s*(WIDE+.1),TOP+.1],[-s*(WIDE+.1),TOP+.1],[q.x,LOW-.1]]){
      to.set(x,y,q.z).applyQuaternion(c.quaternion).add(c.position);
      if(!clear(p,to))continue;
      way.copy(to).sub(p).normalize();
      fore.set(0,0,fwd?1:-1).applyQuaternion(c.quaternion);
      return{run}
    }
    return null
  }
  return null
}
function step(dt){
  rest-=dt;
  if(!D.on||D.dry||D.in||D.boat||D.sub||ride||podGo||D.climb){go=null;return}
  const p=D.p;
  if(!go){
    for(const l of city.l){
      const h=hit(l);
      if(!h)continue;
      go={to:to.clone(),way:way.clone(),speed:h.run>1?14:5};
      if(h.run>1){
        // knocked aside, and carried along a little
        D.v.copy(way).multiplyScalar(5).addScaledVector(fore,h.run*.35);
        D.v.y+=1;
        D.cruise=false;
        bubble(p.x,p.y-.3,p.z,14,.5);
        if(rest<0){
          rest=4;
          SOUND.play('land');
          SOUND.play('horn');
          say(WORDS[n++%WORDS.length])
        }
      }
      break
    }
    if(!go)return
  }
  const far=p.distanceTo(go.to),d=Math.min(far,go.speed*dt);
  q.copy(p).lerp(go.to,far>.01?d/far:1);
  if(!free(q.x,q.y,q.z)){go=null;return}
  p.copy(q);
  if(far-d<.02)go=null
}
return{step,get on(){return!!go}}
})();
