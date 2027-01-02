/* ---------- Where you can stand, walk and look inside your base ---------- */
/* where am I */
const cellAt=(x,y,z)=>{
  const i=Math.round(x/CE),k=Math.round(z/CE);
  for(const y0 of y0s){const l=Math.floor((y-y0+.3)/LV),m=l>=LOW&&(at3(i,k,l,y0)||QUAY.hallAt(i,k,l,y0));if(m)return{m,i,k,l,x:x-i*CE,z:z-k*CE,y:y-y0-l*LV}}
  return null
};
const inHall=(c,h,a)=>{
  if(BRIDGE.is(c.m))return BRIDGE.inside(c,a);
  const E=[0,1,2,3].map(d=>edge(c.m,c.i,c.k,d)),s=hallShape(E,c.m.r,c.m.t=='turn'),
    al=d=>c.x*DX[d]+c.z*DZ[d],
    stop=h<1.3?1.95:h<1.55?2.2:2.6; // a closed end is a wall
  if(s.ends.some(d=>E[d]!='door'&&al(d)>stop)&&s.k!='hub')return false;
  if(s.k=='line')return Math.abs(al(s.d+1))<a;
  if(s.k=='bend')return Math.abs(Math.hypot(CE/2-al(s.d),CE/2-al((s.d+1)%4))-CE/2)<a;
  if(Math.abs(c.x)<h&&Math.abs(c.z)<h)return true;
  return E.some((o,d)=>o=='door'&&al(d)>=0&&Math.abs(c.x*DZ[d]-c.z*DX[d])<a)
};
/* The last half metre of a corridor before a room is as narrow as the doorway. Without it you could stand with your face in the
   door frame, and look right through it at the sea (Tyler, Jan 1 2027) */
const jamb=c=>{
  for(let d=0;d<4;d++){
    const al=c.x*DX[d]+c.z*DZ[d];
    if(al<2.05||Math.abs(c.x*DZ[d]-c.z*DX[d])<=Math.max(.58,.58+(2.25-al)*1.2)||edge(c.m,c.i,c.k,d)!='door')continue;
    const o=at3(c.i+DX[d],c.k+DZ[d],c.l,c.m.y0);
    if(o&&!HALL(o.t))return true
  }
  return false
};
// which end of a corridor a point on its skin belongs to; the sides are only glass
const hallSide=(c,out)=>{
  const s=shapeAt(c.m,c.i,c.k);
  let b=0,bv=-9;
  for(let d=0;d<4;d++){
    const v=c.x*DX[d]+c.z*DZ[d],e=edge(c.m,c.i,c.k,d);
    if(v>bv&&s.ends.includes(d)&&(out||e!='door')){bv=v;b=d}
  }
  return{d:b,e:s.k=='hub'||bv>1.6?edge(c.m,c.i,c.k,b):'tube'}
};
// the flat roof under a point: how high it is and whose, or null. Things from the Outside tab may stand on it (out is 2)
const ROOF=3.62;
function roofAt(x,z,y){
  const i=Math.round(x/CE),k=Math.round(z/CE);
  for(const y0 of y0s)for(let l=4;l>=0;l--){
    const m=at3(i,k,l,y0),Y=y0+l*LV+ROOF;
    if(m&&Math.abs(Y-y)<.3)return(/^room/.test(m.t)||PIECES[m.t].shell&&!PIECES[m.t].open)&&!cm.get(key(i,k,l+1))?{m,y:Y}:null
  }
  return null
}
const onRoof=(q,m)=>q.out==2&&roofAt(q.x,q.z,q.y)?.m==m;
// points along the edge of a big round rug
const rim=(I,x,z)=>[0,1,2,3,4,5,6,7].map(n=>[x+Math.sin(n*PI/4)*I.w*.45,z+Math.cos(n*PI/4)*I.w*.45]);
const inRect=(q,x,z,g=0)=>{const c=Math.cos(q.r),s=Math.sin(q.r),dx=x-q.x,dz=z-q.z,d=ITEMS[q.t];if(d.arc)return d.arc(dx*c-dz*s,dx*s+dz*c,g);if(d.round)return Math.hypot(dx,dz)<d.w/2+g;return Math.abs(dx*c-dz*s)<d.w/2+g&&Math.abs(dx*s+dz*c)<d.d/2+g};
// what stands outside, listed once a frame
let outs=[],outsAt=null;
function outNow(){
  const v=U.uT.value+base.it.length*1e6;
  if(outsAt!==v||outs.of!=base.it){
    outsAt=v;
    outs=base.it.filter(q=>q.out);
    outs.of=base.it
  }
  return outs
}
function baseSolid(x,y,z){
  if(!y0s.length)return false;
  const c=cellAt(x,y,z);
  if(c&&RAMP(c.m.t)){
    const q=onRamp(c.m,x,z);
    if(Math.abs(q.u)<1.42&&y>q.h-.45&&y<q.h+2.85)return true
  }else if(c&&(SKYP(c.m.t)?SKY.solid(c.m,x,z):!HALL(c.m.t)||inHall(c,1.75,1.42,0)))return true;
  if(SKY.bowl(x,y,z)||SUPPORT.roof(x,y,z)||MONO.solid(x,y,z)||QUAY.solid(x,y,z))return true;
  const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));
  if(f&&y>f.y0-.8&&y<f.y0-.28)return true;
  return outNow().some(q=>y>q.y&&y<q.y+(q.t=='plot'?.5:ITEMS[q.t].h)&&inRect(q,x,z,ITEMS[q.t].gap?-ITEMS[q.t].gap(y-q.y):0))
}
const nearBase=(p,m=4)=>feetL.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+m&&p.y<b.y+b.h+m+1);
function stepH(q,x,z){
  const dx=x-q.x,dz=z-q.z,r=Math.hypot(dx,dz);
  if(r>1.36)return null;
  const a=((Math.atan2(dx,dz)-q.r)%(PI*2)+PI*2)%(PI*2),A=PI*2*.88;
  return{r,h:a<=A?a/A*LV:LV,land:a>A} // the last gap is a landing at the top
}
// does a step from a to b, with your feet at y, go through the railing of some spiral stairs?
function railing(ax,az,bx,bz,y){
  for(const q of SPOTS.links){
    if(q.t!='stairs'||y<q.y-.3||y>q.y+LV+.9)continue;
    const ra=Math.hypot(ax-q.x,az-q.z),rb=Math.hypot(bx-q.x,bz-q.z);
    if(ra>1.9&&rb>1.9)continue;
    const turn=(x,z)=>((Math.atan2(x-q.x,z-q.z)-q.r)%(PI*2)+PI*2)%(PI*2),a=turn(ax,az),b=turn(bx,bz),h=y-q.y,up=h>1.9;
    // the rail across the landing, from the pole outward
    if(up&&Math.min(ra,rb)<1.38&&Math.abs(a-b)>PI)return true;
    if(ra<1.3==rb<1.3)continue;
    // round the hole upstairs, then along the steps
    if(up&&b<ROOMS.STEPOFF)return true;
    const Y=b/(PI*2*.88)*LV;
    if(b>ROOMS.STEPON&&b<ROOMS.STEPOFF&&h<Y+.94&&h+1.7>Y)return true
  }
  return false
}
function floorAt(x,z,y){
  const i=Math.round(x/CE),k=Math.round(z/CE);
  let best=null;
  for(const y0 of y0s){const l=Math.round((y-y0)/LV),m=QUAY.hallAt(i,k,l,y0);if(m)return y0+l*LV}
  for(const y0 of y0s)for(let l=Math.min(HIGH,Math.floor((y+.65-y0)/LV));l>=LOW;l--){
    const m=at3(i,k,l,y0);
    if(!m)break;
    if(RAMP(m.t)){
      const h=onRamp(m,x,z).h;
      if(h<=y+.65&&(best==null||h>best))best=h;
      break
    }
    const f=y0+l*LV,dn=linkAt(i,k,l-1,y0);
    for(const q of[linkAt(i,k,l,y0),dn])if(q&&q.t=='stairs'){const s=stepH(q,x,z);if(s){const Y=q.y+s.h;if(Y<=y+.65&&(best==null||Y>best))best=Y}}
    if(dn&&dn.t=='stairs'&&Math.hypot(x-dn.x,z-dn.z)<1.33)continue;
    if(best==null||f>best)best=f;
    break
  }
  return best
}
const NEAR_IT=Math.max(5,...Object.values(ITEMS).filter(d=>!d.out||d.solidIn).map(d=>Math.hypot(d.w||0,d.d||0)/2+.3)); // nothing indoors reaches further than this
// up: how high you are jumping or standing above the floor. Only you have that, so only you get onto a bed (PERCH in moves.js)
function canStand(x,z,y,up){
  const c=cellAt(x,y+.2,z);
  if(!c||SUPPORT.mast(c.m,x,z,.24)||!MONO.stand(c,x,z)||!QUAY.stand(c.m,x,z)||!SKY.stand(c.m,x,z))return false;
  const{m}=c,hall=QUAY.floor(c,x,z);
  if(hall!=null)return hall;
  if(RAMP(m.t)){
    const q=onRamp(m,x,z);
    if(Math.abs(q.u)>.82||q.h<y-.95||q.h>y+.65)return false;
    return q.s>.6&&q.s<9.4||rampSide(m,q.s).e=='door'
  }
  if(HALL(m.t)){if(!inHall(c,1.18,.82,0)||!BRIDGE.is(m)&&jamb(c))return false}else
    for(let d=0;d<4;d++){
      const al=c.x*DX[d]+c.z*DZ[d];
      if(al<1.86)continue;
      const e=edge(m,c.i,c.k,d);
      if(e=='open')continue;
      if(e=='door'){if(Math.abs(c.x*DZ[d]-c.z*DX[d])>.58)return false}else return false
    }
  for(const q of SPOTS.near(x,z)){
    if(Math.abs(q.x-x)>NEAR_IT||Math.abs(q.z-z)>NEAR_IT||Math.abs(q.y-y)>1.2&&!q.link)continue;
    const d=ITEMS[q.t];
    if(d.lift){if(Math.hypot(q.x-x,q.z-z)<1.4&&y>q.y0+q.lo*LV-1&&y<q.y0+q.hi*LV+1)return false;continue}
    if(q.t=='stairs'){
      const s=stepH(q,x,z);
      if(!s||q.i!=c.i||q.k!=c.k||y<q.y-.3||y>q.y+LV+.3)continue;
      if(s.r<.3)return false;
      const Y=q.y+s.h;
      if(Y>y+.65&&Y<y+1.75)return false
      continue
    }
    if(q.t=='ladder'){if(q.i==c.i&&q.k==c.k&&q.l==c.l-1&&Math.abs(q.y0-m.y0)<.05&&Math.abs(c.x-DX[q.d]*1.5)<.68&&Math.abs(c.z-DZ[q.d]*1.5)<.68)return false;continue}
    if(d.flat||d.wall||q.out&&!d.solidIn)continue;
    // a piece you are moving is in your hands: where it stood is free (Tyler, Jan 1 2027: "having trouble moving around")
    if(bp&&(q==bp.from||bp.on&&bp.on.includes(q)))continue;
    if(inRect(q,x,z,.24)&&!(up&&PERCH.top(q.t)&&PERCH.top(q.t)<=up+.06))return false
  }
  const f=floorAt(x,z,y);
  return f!=null&&f>y-.95
}
/* pick what the eye is on */
function look3(reach){
  const p=cam.position,o={};
  // only what is close enough to be pointed at
  const L=base.it.filter(q=>{
    const d=ITEMS[q.t],r=reach+1+(d.w||2)+(d.d||2);
    return Math.abs(q.x-p.x)<r&&Math.abs(q.z-p.z)<r
  });
  const aiming=!!bp&&bp.t=='hatch',lids=LID.near(p,reach,aiming);
  for(let t=.15;t<reach;t+=.05){
    const x=p.x+fw.x*t,y=p.y+fw.y*t,z=p.z+fw.z*t;
    const lid=lids.length&&LID.hit(lids,x,y,z,aiming);
    if(lid)return{t,...lid};
    for(const q of L){
      const d=ITEMS[q.t];
      if(d.flat&&t<reach&&!D.dry)continue;
      const Y=y-q.y;
      if(d.wall?Math.hypot(x-q.x,z-q.z)<.6&&Math.abs(Y)<.45:Y>-.02&&Y<Math.max(.08,q.t=='stairs'?3.4:q.t=='ladder'?4.7:d.h)&&(q.t=='stairs'?Math.hypot(x-q.x,z-q.z)<.35:inRect(q,x,z,q.t=='ladder'?.1:0)))return D.dry&&TABLETOP.over(q,t)||{it:q,t}
    }
    const c=cellAt(x,y,z);
    if(c&&RAMP(c.m.t)){
      const q=onRamp(c.m,x,z),dy=y-q.h,o=rampSide(c.m,q.s),end=o.e!='door'&&(q.s<.3||q.s>9.7);
      if(D.dry){
        if(dy<0)return{t,m:c.m,floor:1};
        if(end||Math.abs(q.u)>1.25||dy>2.6)return{t,m:c.m,...o,e:end||o.e!='door'&&(q.s<1.5||q.s>8.5)?o.e:'tube',wall:1};
        continue
      }
      if(Math.abs(q.u)<1.35&&dy>-.4&&dy<2.7)return{t,m:c.m,...o,e:q.s<1.2||q.s>8.8?o.e:'tube',wall:1}
    }
    else if(D.dry){
      if(!c)return{t};
      if(c.m.t=='quay'&&c.y>=0){const q=QUAY.look(c,x,y,z);if(q)return{t,...q};if(q===null)continue}
      if(c.y<0||c.y>2.98)return{t,m:c.m,floor:c.y<0};
      if(HALL(c.m.t)){
        if(!inHall(c,1.5,1.25))return{t,m:c.m,i:c.i,k:c.k,...hallSide(c),wall:1}
      }
      else if(ROUND.soft(c.m)){
        if(!SKY.inWall(c.m,x,z)){
          // the porch of a hatch is open up to the hatch itself (Tyler, Jan 2 2027: "i cant get past the canteen into the hatch")
          const d=[0,1,2,3].find(d=>c.x*DX[d]+c.z*DZ[d]>2.18&&Math.abs(c.x*DZ[d]-c.z*DX[d])<.9&&edge(c.m,c.i,c.k,d)=='hatch');
          if(d!=null)return{t,m:c.m,i:c.i,k:c.k,d,e:'hatch',wall:1,s:9,y:c.y,at:[x,z]};
          continue
        }
        const f=SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2);
        return{t,m:c.m,i:c.i,k:c.k,d:0,e:'tube',...(f?{...f,e:edge(c.m,f.i,f.k,f.d)}:{}),wall:1,s:9,y:c.y,at:[x,z]}
      }
      else
        for(let d=0;d<4;d++){
          const al=c.x*DX[d]+c.z*DZ[d];
          if(al>2.18){
            const e=edge(c.m,c.i,c.k,d),f=SKYP(c.m.t)&&e!='open'&&SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2);
            if(f)return{t,m:c.m,...f,e:edge(c.m,f.i,f.k,f.d),wall:1,s:9,y:c.y};
            if(e!='open'&&(e!='door'||Math.abs(c.x*DZ[d]-c.z*DX[d])>.85||c.y>2.4))return{t,m:c.m,i:c.i,k:c.k,d,e,wall:1,s:c.x*DZ[d]-c.z*DX[d],y:c.y}
          }
        }
    }
    else if(c&&(SKYP(c.m.t)?SKY.solid(c.m,x,z):!HALL(c.m.t)||inHall(c,1.6,1.32,0))){
      if(c.m.t=='quay'){const q=QUAY.face(c,x,y,z);if(q)return{t,...q}}
      if(SKYP(c.m.t)){const f=SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2.2);return{t,m:c.m,i:c.i,k:c.k,d:0,e:'tube',...(f?{...f,e:edge(c.m,f.i,f.k,f.d)}:{}),wall:1}}
      if(HALL(c.m.t))return{t,m:c.m,i:c.i,k:c.k,...hallSide(c,true),wall:c.y>0&&c.y<3.3?1:0};
      let b=0,bv=-9;
      for(let d=0;d<4;d++){const v=c.x*DX[d]+c.z*DZ[d];if(v>bv){bv=v;b=d}}
      return{t,m:c.m,i:c.i,k:c.k,d:b,e:edge(c.m,c.i,c.k,b),wall:c.y>0&&c.y<3.3?1:0}
    }
    else{const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));if(f&&y<f.y0-.3&&y>f.y0-.8)return{f,t}}
    if(!D.dry&&y<H(x,z))return{t,ground:1}
  }
  return null
}
/* going in and out */
const quick=f=>{
  $('fade').style.transition='opacity .16s';
  $('fade').style.opacity=1;
  setTimeout(()=>{$('fade').style.opacity=0;f();setTimeout(()=>$('fade').style.transition='',300)},170)
};
// through the hatch in a roof: down to a free spot by the ladder, or up into the water above it
function lidGo(m){
  const out=D.dry,v=out?LID.outside(m,new T.Vector3):LID.inside(m,new T.Vector3);
  if(out&&blocked(v.x,v.y,v.z))return say('Something is blocking this hatch');
  SOUND.door();
  quick(()=>{
    closeCard();
    D.cruise=false;
    D.v.set(0,0,0);
    D.sit=null;
    D.pit=0;
    D.p.copy(v);
    if(out){D.dry=false}
    else{D.dry=true;D.feet=v.y;D.p.y+=EYE}
    diveUI()
  })
}
function hatchGo(q){
  if(q.d==LID.UP)return lidGo(q.m);
  const y=sideY(q.m,q.d),hx=q.i*CE,hz=q.k*CE,out=!D.dry,[s,o]=hatchOff(q.m,q.i,q.k),dock=q.m.t=='quay';
  if(!out){const[X,Z]=dock?QUAY.doorOut(q.m):[hx+DX[q.d]*o,hz+DZ[q.d]*o];let Y=Math.max(y+1.5,H(X,Z)+1.1);if(blocked(X,Y,Z))return say('Something is blocking this hatch')}
  SOUND.door();
  quick(()=>{
    closeCard();
    D.cruise=false;
    D.v.set(0,0,0);
    D.sit=null;
    if(out){
      D.dry=true;
      D.feet=y;
      D.p.set(hx+DX[q.d]*s,y+EYE,hz+DZ[q.d]*s);
      D.yaw=Math.atan2(DX[q.d],DZ[q.d]);
      D.pit=-.04;
      if(!G.told2){G.told2=1;say(coarse?'You\'re inside and dry. Walk with your left thumb.':'You\'re inside and dry. WASD to walk, Shift to hurry, Space to jump.')}
    }
    else{D.dry=false;D.p.set(hx+DX[q.d]*o,Math.max(y+1.5,H(hx+DX[q.d]*o,hz+DZ[q.d]*o)+1.1),hz+DZ[q.d]*o);D.yaw=Math.atan2(-DX[q.d],-DZ[q.d]);D.pit=0}
    if(dock)QUAY.pass(q.m,!out);
    diveUI()
  })
}
const lampR=new T.PointLight(0xffe2b8,0,13,1.5);scene.add(lampR);
let lampHome=false; // it is the lamp of the room you are in, not one lent to the outside
function walk(dt){
  const kk=(...c)=>c.some(q=>keys[q])?1:0,f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),t=U.uT.value,p=D.p;
  let sp=0;
  if(D.climb){
    const c=D.climb;
    c.t=Math.min(1,c.t+dt/(c.T||1.1));
    const e=c.t,m=c.dn?1-e:e,y=mix(c.y0,c.y1,ss(.1,.85,m)),q=m<.85?0:(m-.85)/.15;
    p.set(mix(c.lx,c.x,q),y+EYE,mix(c.lz,c.z,q));
    if(c.from){
      // step into the elevator, and out of it at the end
      const a=ss(0,.13,e),b=ss(.9,1,e);
      p.x=mix(mix(c.from.x,c.x,a),c.to.x,b);
      p.z=mix(mix(c.from.z,c.z,a),c.to.z,b)
    }
    if(e>=1){D.climb=null;D.feet=c.dn?c.y0:c.y1;p.set(c.dn?c.lx:c.x,D.feet+EYE,c.dn?c.lz:c.z);if(c.end)c.end()}
  }
  else if(D.sit){if(Math.hypot(f,r)>.35||keys.Space||hopAsk){p.copy(D.sit.back);D.sit=null}else p.set(D.sit.x,D.sit.y,D.sit.z)}
  else{
    const s=Math.sin(D.yaw),c=Math.cos(D.yaw),v=(kk('ShiftLeft','ShiftRight')?6.2:3.7)*LEAKS.wade()*SUPPORT.pace();
    wish.set(c*r-s*f,0,-s*r-c*f);
    if(wish.lengthSq()>1)wish.normalize();
    wish.multiplyScalar(v);
    D.v.y=0;
    D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
    if(!canStand(p.x,p.z,D.feet,hopY))unstick(p);
    const n=Math.max(1,Math.ceil(D.v.length()*dt/.08));
    for(let i=0;i<n;i++)for(const a of['x','z']){
      const o=p[a];
      p[a]+=D.v[a]*dt/n;
      if(!canStand(p.x,p.z,D.feet,hopY)||railing(a=='x'?o:p.x,a=='z'?o:p.z,p.x,p.z,D.feet)){p[a]=o;D.v[a]*=.2}else{const g=floorAt(p.x,p.z,D.feet);if(g!=null)D.feet=clamp(mix(D.feet,g,Math.min(1,dt/n*14)),g-.2,g+.8)}
    }
    BODIES.player(p,D.feet,dt);
    const g=floorAt(p.x,p.z,D.feet);
    if(g!=null)D.feet=clamp(mix(D.feet,g,Math.min(1,dt*14)),g-.2,g+.8); // never far behind on steep steps
    const on=PERCH.at(p.x,p.z,D.feet),up=hopStep(dt,true,on,on?2.6:4.4);
    p.y=D.feet+EYE+up;
    sp=D.v.length();
    if(up<=on)D.stride=(D.stride||0)+sp*dt
  }
  cam.position.copy(p);
  cam.position.y+=Math.abs(Math.sin((D.stride||0)*1.75))*.035*Math.min(1,sp/3)-.01;
  cam.rotation.set(D.pit,D.yaw,Math.sin((D.stride||0)*1.75)*.004*Math.min(1,sp/3),'YXZ');
  cam.updateMatrixWorld();
  fw.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  V.now=22;
  V.x=V.gx=p.x;
  V.z=V.gz=p.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0;
  const c=cellAt(p.x,p.y-.6,p.z);
  if(c){
    // on your way in the light is simply on: sliding here from a lamp outside looked like a flicker
    lampR.position.lerp(RAMP(c.m.t)?va.set(p.x,p.y+.6,p.z):va.set(c.i*CE,c.m.y0+c.l*LV+2.1,c.k*CE),lampHome?Math.min(1,dt*5):1);
    lampR.intensity=mix(lampR.intensity,mix(11,12,day)*(POWER.on(c.m)||EVERLIGHT.near(p)?1:.06)*(HALL(c.m.t)?.5:1),lampHome?Math.min(1,dt*4):1);
    if(!lampHome){
      U.uRoom.value=mix(.42,.26,day);
      U.uHome.value=.1
    }
    lampHome=true
  }
  $('sDep').textContent=depthText(p.y);
  HANDS.step(dt,t,0,innerWidth<innerHeight);
  baseAim(dt);
  homeMark()
}
