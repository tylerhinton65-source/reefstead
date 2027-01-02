/* ---------- Aiming and placing a new piece ---------- */
/* aiming a new piece */
const mGhost=new T.MeshBasicMaterial({color:0x3df0dc,transparent:true,opacity:.34,depthWrite:false,fog:false}),
  holo=g=>{
    g.traverse(o=>{if(o.isMesh){o.material=mGhost;o.castShadow=o.receiveShadow=false;delete o.userData.fine;o.renderOrder=4}else if(o.isPoints)o.visible=false});
    return g
  };
const GB={};
function ghostOf(t){
  const g=GB[t];
  if(g)return g;
  let r;
  if(PIECES[t]){
    if(DECKS.flat(t))r=build(kitB(DECKS.is(t)?DECKS.ghost(t):foundation([0,0,0,0])));else{
      const m={t,i:0,k:0,l:0,r:0,w:{}},w=PIECES[t].w,d=PIECES[t].d,L=cellsOf(m);
      r=build(kitB(buildModule({
        t,
        r:0,
        i:0,
        k:0,
        l:0,
        cells:L.map(([i,k])=>({
          x:i-(w-1)/2,
          z:k-(d-1)/2,
          e:[0,1,2,3].map(q=>t=='hall'||t=='bridge'?(q%2?'win':'door'):t=='turn'?(q<2?'door':'win'):RAMP(t)?'door':L.some(c=>c[0]==i+DX[q]&&c[1]==k+DZ[q])?'open':first(t)),
          hu:0,
          hd:0,
          top:false,
          legs:false
        }))
      })));
      if(t=='grand')SKY.sample(r,t,1)
    }
  }
  else if(WALLS[t]){const k=new Kit;ROOMS.wall(k,t,CE,0,1);r=build(kitB(k))}else r=itemG(t);
  return GB[t]=holo(r)
}
/* a corridor's outline is the real thing: it bends and opens towards what it would join */
function hallGhost(b){
  if(b.t=='bridge')return BRIDGE.ghost(b);
  const n=[0,1,2,3].map(q=>{const x=b.i+DX[q],z=b.k+DZ[q],m=cm.get(key(x,z,b.l));return!!m&&m!=b.mod&&portOf(m,x,z,(q+2)%4)==b.l}),e=n.map(q=>q?'door':'win');
  let r=b.r%4;
  if(b.t=='turn'){
    // one end meets your base, and R goes through the ways to do that
    const fit=[0,1,2,3].filter(q=>n[q]||n[(q+1)%4]);
    if(fit.length)r=fit[b.r%fit.length]
  }
  else r%=2;
  b.rr=r;
  const j=b.t+e.join()+r;
  if(b.gk==j)return;
  b.gk=j;
  if(!GB[j])GB[j]=holo(build(kitB(buildModule({t:b.t,r,i:0,k:0,l:0,cells:[{x:0,z:0,e,hu:0,hd:0,top:false,legs:false}]}))));
  const p=b.g.position.clone();
  scene.remove(b.g);
  b.g=GB[j];
  b.g.position.copy(p);
  b.g.rotation.y=0;
  b.g.visible=true;
  scene.add(b.g)
}
// another version of the same piece in your hand
function ghostTo(b){
  scene.remove(b.g);
  b.g=ghostOf(b.t);
  scene.add(b.g)
}
function beginPart(t,from){
  if(t=='auto')return FURNISH.open();
  if(t=='paint')return PAINTS.show();
  if(!from&&TECH.no(t))return say(TECH.no(t));
  select(null);
  cancel();
  closeCard();
  const q=from;
  const mod=q&&PIECES[t]?q:null; // moving a whole room: its own shape is the ghost, so you see where the hatch will be
  bp={t,from,mod,r:mod&&!RAMP(t)?mod.r:t=='quay'?QUAY.facing():0,g:mod&&!HALL(t)&&!RAMP(t)?holo(build(mod.B)):ghostOf(t),bad:'Aim where you want it'};
  if(q){
    q.g.visible=false;
    if(!mod)bp.on=TABLETOP.riders(q); // what stands on it comes along
    for(const o of mod?roomItems(mod):bp.on)o.g.visible=false
  }
  scene.add(bp.g);
  D.menu=false;
  diveUI();
  document.activeElement&&document.activeElement.blur();
  if(lastPtr!='touch')lock();
  aimPart();
  partCard()
}
const roomItems=m=>base.it.filter(o=>onRoof(o,m)||!o.out&&!o.link&&MONO.whole(cellAt(o.x,o.y+.5,o.z)?.m)==m);
function endPart(){
  if(!bp)return;
  scene.remove(bp.g);
  if(bp.from)bp.from.g.visible=true;
  if(bp.on)for(const o of bp.on)o.g.visible=true;
  if(bp.mod)for(const o of roomItems(bp.mod))o.g.visible=true;
  bp=null
}
const turns=b=>b.mod||HALL(b.t)||RAMP(b.t)||PIECES[b.t]&&PIECES[b.t].w!=PIECES[b.t].d||!PIECES[b.t]&&!WALLS[b.t]&&!['stairs','ladder','art'].includes(b.t); // can R turn it?
// a piece can stand higher or lower on its legs, a metre at a time. If it joins your base, the base comes along
function hoist(n){if(!bp||!PIECES[bp.t])return;bp.up=(bp.used??bp.up??0)+n;aimPart()}
const partCard=()=>{
  if(!bp)return;
  card(PN(bp.t),bp.bad||(PIECES[bp.t]?(RAMP(bp.t)?(bp.down?'Goes down one level from here.':'Goes up one level from here.')+(coarse?' Rotate switches between up and down.':' The wheel or R switches between up and down.'):bp.l>0&&bp.under?'Upstairs. Add stairs or a ladder to reach it.':base.m.length||base.f.length?DECKS.is(bp.t)?DECKS.hint(bp):bp.t!='found'&&!bp.joins?'It does not touch your base here, so nobody can walk across. Move it closer until a green ring shows.':'Joins your base at the green ring.':'Your base starts here.')+(bp.t=='bridge'?BRIDGE.note(bp):'')+LEVEL.note(bp.lift,bp.used):'Looks good here.')+SUPPORT.note(bp.t)+TOWN.note(bp.t)+POWER.note(bp.t),[[bp.from||bp.mod?'Cancel':'Back',()=>TOOLBAR.back()],...(!turns(bp)?[]:[['Rotate',()=>{
    bp.r++;
    aimPart()
  }]]),...(PIECES[bp.t]?[['Lower',()=>hoist(-1)],['Raise',()=>hoist(1)]]:[]),[bp.from?'Move here':'Place',placePart,'go',!!bp.bad]])
};
/* Nothing is built right in front of a hatch, or over one (Tyler, Jan 2 2027: "I think i built a coridor right over my hatch, dont let me
   do that"), and no hatch goes where something stands right outside */
const ATHATCH='There is a hatch right here. Use another side, or take the hatch out first';
// (the open water inside a quay is its own, and stays fine)
const shutIn=q=>!q.top&&q.d<4&&(o=>o&&!QUAY.own(o,q.m)&&!QUAY.own(q.m,o))(cm.get(key(q.i+DX[q.d],q.k+DZ[q.d],q.m.l)))?'Something is built right outside. A hatch needs open water':'';
function fitStruct(t,i,k,l,r,skip,up=0,wait=false){
  const me={t,i,k,l,r:r%4},L=cellsOf(me),touch=[],mine=q=>QUAY.own(q,skip),near=q=>q&&!mine(q)&&touch.push(q);
  let side=false,under=false,back='',corner=false;
  const high=SKY.fits(t,L,l,r,skip);
  if(high)return{bad:high};
  for(const[a,b]of L){
    const o=DECKS.flat(t)?fm.get(a+','+b):cm.get(key(a,b,l));
    if(o&&!mine(o)||RAMP(t)&&cm.has(key(a,b,l+1))&&!mine(cm.get(key(a,b,l+1)))||l<0&&fm.has(a+','+b))return{bad:'Something is already there'};
    for(let q=LOW;q<=HIGH;q++){const m=cm.get(key(a,b,q));if(m&&!mine(m)){
      if(DECKS.flat(t)&&q<0)return{bad:'Something is already there'};
      touch.push(m);
      if(q==l-1)under=!HALL(m.t)&&!RAMP(m.t)&&!m.of;
      if(q==l-1&&DOME(m.t)||q>l&&DOME(t))return{bad:'A farm dome needs open water above its glass'};
      if(q==l-1&&PIECES[m.t].open||q>l&&PIECES[t].open)return{bad:'The drones need open water above a warehouse'}
    }}
    near(fm.get(a+','+b));
    for(let q=0;q<4;q++){
      near(fm.get((a+DX[q])+','+(b+DZ[q])));
      const at=portOf(me,a,b,q);
      for(let e=LOW;e<=HIGH;e++){
        const m=cm.get(key(a+DX[q],b+DZ[q],e));
        if(!m||mine(m))continue;
        if(e==l&&!m.todo&&edge(m,a+DX[q],b+DZ[q],(q+2)%4)=='hatch')return{bad:ATHATCH};
        touch.push(m);
        if(e==at&&!m.of&&portOf(m,a+DX[q],b+DZ[q],(q+2)%4)==e){
          if(ROUND.taken(m,a+DX[q],b+DZ[q],(q+2)%4,skip))corner=true;else side=true
        }else if(e==at&&ROUND.taken(m,a+DX[q],b+DZ[q],(q+2)%4,skip))corner=true
      }
    }
  }
  if(corner&&!side)return{bad:ROUND.TAKEN};
  if(DECKS.is(t)&&DECKS.beside(L))side=true;
  if(!DECKS.flat(t)&&l&&!under&&!side)return{bad:'Needs a room below or beside it'};
  for(const[a,b]of L){
    const x=a*CE,z=b*CE;
    if(Math.hypot(x,z)>WILDS.EDGE-20)return{bad:'Too close to the edge of the sea'};
    if(VEIL.no(x,z,CE/2))return{bad:VEIL.no(x,z,CE/2)};
    if(HARBOR.street(x,z))return{bad:'Too close to '+TYPES.harbor.name};
    for(const c of[...city.b,...PLACES.sites])if(!c.m&&offCell(x,z,c.x,c.z)<TYPES[c.t].r+.3)return{bad:'Too close to the '+TYPES[c.t].name.toLowerCase()};
    if(NOOKS.taken(x,z,CE/2))return{bad:'Somebody left something here. Try a little further away'};
    if(VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6))return{bad:'Leave the hot vent clear'}
  }
  const f=LEVEL.plan(t,t=='quay'?[...L,...QUAY.slip(me)]:L,l,touch,skip,up);
  if(f.bad)return f;
  const no=MONO.clash(t,L,l,f.y0,r,skip)||QUAY.clash(t,l,f.y0,r,i,k,skip);
  if(no)return{bad:no};
  const Y=f.y0+l*LV;
  for(const[a,b]of L){
    const x=a*CE,z=b*CE;
    for(const q of base.it)if(q.out&&!(skip&&onRoof(q,skip))&&q.y>Y-2.5&&q.y<Y+(RAMP(t)?7:3.5)&&offCell(x,z,q.x,q.z)<Math.min(ITEMS[q.t].w,ITEMS[q.t].d)/2)return{bad:`The ${ITEMS[q.t].n.toLowerCase()} is in the way`};
    for(const c of city.l)for(const q of c.pts)if(Math.abs(q.x-x)<3.6&&Math.abs(q.z-z)<3.6&&q.y>Y-1&&q.y<Y+(DOME(t)?DOME(t).high+1:RAMP(t)?9:t=='grand'?18:(PIECES[t].high||4)+1))return{bad:'A monorail track runs through here'};
    if(!D.dry&&Math.abs(D.p.x-x)<3.1&&Math.abs(D.p.z-z)<3.1&&D.p.y>Y-1&&D.p.y<Y+(RAMP(t)?8:t=='grand'?18:(PIECES[t].high||3.6)+.8))back='Back up a little'
  }
  // a tower keeps its place and waits for you to swim clear, and so does a piece in your hand that would join your base (`wait`).
  // Other pieces look for a spot beside you
  if(back&&(!SKYP(t)||SKYP(t).soft)&&!(wait&&side))return{bad:back};
  return{...f,side,under,back}
}
/* where you are pointing. Aim at a room and it is the place on that side of it, or on its roof */
function pointAt(w,d,skip){
  const p=cam.position,max=D.dry?26:8+(w+d)*1.4+(bp&&SKYP(bp.t)&&!SKYP(bp.t).soft?10:0);
  let far=D.dry?3.4+(w+d)*.9:max,out=false;
  for(let q=1;q<max+(D.dry?0:8);q+=.25){
    const x=p.x+fw.x*q,y=p.y+fw.y*q,z=p.z+fw.z*q,c=cellAt(x,y,z),m=c&&c.m!=skip&&c.m;
    if(D.dry){
      // from inside: the first open water past your own rooms
      if(c)continue;
      far=q+1.5;
      break
    }
    if(m&&RAMP(m.t)){
      // whichever end is nearer
      const o=onRamp(m,x,z);
      if(Math.abs(o.u)<1.5&&y>o.h-.4&&y<o.h+2.8){
        const e=rampSide(m,o.s),s=DX[e.d]?w:d;
        return{X:(e.i+DX[e.d]*(s+1)/2)*CE,Y:sideY(m,e.d)+1.7,Z:(e.k+DZ[e.d]*(s+1)/2)*CE,hit:1}
      }
    }
    else if(m&&(!SKYP(m.t)||SKY.solid(m,x,z))){
      const Y=m.y0+c.l*LV,X=c.i*CE,Z=c.k*CE;
      if(SKYP(m.t)){
        // the same tower in hand: its next floor. Anything else: the nearest side that can be joined
        const up=bp&&SKY.above(m,bp,y-Y);
        if(up)return up;
        const f=SKY.face(m,p.x,p.z);
        if(f){const s=DX[f.d]?w:d;return{X:(f.i+DX[f.d]*(s+1)/2)*CE,Y:Y+1.7,Z:(f.k+DZ[f.d]*(s+1)/2)*CE,hit:1}}
      }
      // a tower or a dome never stands on an ordinary room, so aimed at its roof it goes beside it
      if(p.y>Y+LV&&c.y>LV-.9&&!(bp&&SKYP(bp.t)&&!SKYP(m.t)))return{X,Y:Y+LV+1.7,Z,hit:1};
      const bx=p.x-X,bz=p.z-Z,e=Math.abs(c.x)>Math.abs(c.z)?(c.x>0?1:3):c.z>0?0:2,s=DX[e]?w:d;
      if(bx*DX[e]+bz*DZ[e]>0)return{X:X+DX[e]*CE*(s+1)/2,Y:Y+1.7,Z:Z+DZ[e]*CE*(s+1)/2,hit:1}
    }
    const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));
    if(f&&y<f.y0&&y>f.y0-1)return DECKS.aim(f,w,d,x,z)||{X:f.i*CE,Y:f.y0+1.7,Z:f.k*CE,hit:1};
    if(y<H(x,z)){far=Math.max(Math.min(q,max),4.5);break}
  }
  return{X:p.x+fw.x*far,Y:p.y+fw.y*far,Z:p.z+fw.z*far}
}
/* a sloping corridor always starts at a side of your base. An even turn goes up from there, an odd one down */
function aimRamp(b){
  if(!base.m.length)return b.g.visible=false,'Build a room first';
  const{X,Y,Z}=pointAt(1,1,b.mod),I=Math.round(X/CE),K=Math.round(Z/CE);
  let best=null,bv=1e9,bad='';
  b.down=b.r%2==1;
  for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(let q=0;q<4;q++)for(let l=base.low;l<=HIGH;l++){
    // this end's square, and the piece on its side q
    const i=I+a,k=K+c,n=cm.get(key(i+DX[q],k+DZ[q],l));
    if(!n||n==b.mod||portOf(n,i+DX[q],k+DZ[q],(q+2)%4)!=l)continue;
    const r=b.down?q:(q+2)%4,L=b.down?l-1:l;
    if(L<LOW||L>=HIGH)continue;
    // the square given is the corner of the two
    const back=(q+2)%4,i0=Math.min(i,i+DX[back]),k0=Math.min(k,k+DZ[back]),dx=i*CE-X,dz=k*CE-Z,v=dx*dx+dz*dz+((n.y0+l*LV+1.7-Y)*1.15)**2;
    if(v>90||v>=bv)continue;
    const f=fitStruct(b.t,i0,k0,L,r,b.mod,b.up||0);
    if(f.bad){if(!a&&!c)bad=f.bad;continue}
    bv=v;
    best={i:i0,k:k0,l:L,rr:r,y0:f.y0,lift:f.lift,used:f.up,under:false}
  }
  if(!best){b.lift=null;b.g.visible=false;return bad||'Aim at a side of a room or the end of a corridor'}
  Object.assign(b,best);
  const m={t:b.t,i:b.i,k:b.k,l:b.l,r:b.rr,w:{},y0:b.y0},[w,d]=dims(b.t,b.rr),
    e=rampEnds(m).map(([i,k])=>[0,1,2,3].map(q=>{const n=mateOf(m,i,k,q);return n&&n!=b.mod?'door':'win'})),j=b.t+b.rr+e.join();
  if(b.gk!=j){
    b.gk=j;
    if(!GB[j])GB[j]=holo(build(kitB(buildModule({t:b.t,r:b.rr,i:0,k:0,l:0,cells:e.map(e=>({e,legs:false}))}))));
    scene.remove(b.g);
    b.g=GB[j];
    scene.add(b.g)
  }
  b.g.visible=true;
  b.g.rotation.y=0;
  b.g.position.set((b.i+(w-1)/2)*CE,b.y0+b.l*LV,(b.k+(d-1)/2)*CE);
  return''
}
function aimPart(){
  const b=bp,t=b.t,p=cam.position;
  let bad='';
  b.g.visible=true;
  if(RAMP(t))bad=aimRamp(b);
  else if(PIECES[t]){
    const[w,d]=dims(t,b.r);
    const{X,Y,Z}=pointAt(w,d,b.mod),I=Math.round(X/CE-(w-1)/2),K=Math.round(Z/CE-(d-1)/2);
    let best=null,bv=1e9;
    for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)for(let l=DECKS.flat(t)?0:base.low;l<(DECKS.flat(t)||!base.m.length?1:HIGH);l++){
      const f=fitStruct(t,I+a,K+c,l,t=='bridge'?BRIDGE.facing(I+a,K+c,l,b.r,b.mod):b.r,b.mod,b.up||0,true);
      if(f.bad){if(!a&&!c&&!l)bad=f.bad;continue}
      const cx=(I+a+(w-1)/2)*CE-X,cz=(K+c+(d-1)/2)*CE-Z,cy=(f.y0-f.up+l*LV+1.7-Y)*(base.m.length?1.15:.15),
        // a dome upstairs needs stairs to get in, so it goes beside your rooms unless you aim well up.
        // a spot that joins your rooms beats one that leaves a gap
        v=cx*cx+cz*cz+cy*cy+(DOME(t)||SKYP(t)?.soft?l*45:0)-(f.side?DOME(t)||SKYP(t)?.soft?110:60:0)+(l&&!f.under?12:0)+(!f.back||SKYP(t)&&!SKYP(t).soft?0:DOME(t)||SKYP(t)?105:55)+f.lift.reduce((q,g)=>q+Math.abs(g[1]-f.up)*2,0);
      if(v<bv){bv=v;best={i:I+a,k:K+c,l,y0:f.y0,lift:f.lift,used:f.up,under:f.under,back:f.back}}
    }
    if(best&&bv<110){
      bad=best.back;
      Object.assign(b,best);
      b.g.position.set((b.i+(w-1)/2)*CE,b.y0+b.l*LV,(b.k+(d-1)/2)*CE);
      b.g.rotation.y=b.mod?(b.r-b.mod.r)*PI/2:t=='quay'?b.r%4*PI/2:PIECES[t].w!=PIECES[t].d&&b.r%2?PI/2:0
    }else{
      b.g.visible=false;
      bad=bad||'Aim at open space'
    }
    if(HALL(t)&&!bad)hallGhost(b)
  }
  else if(WALLS[t]){
    const q=look3(14);
    if(q&&q.wall&&WALLS[q.e]&&q.m.t!='plat'){
      b.q=q;
      const h=RAMP(q.m.t)?.01:HALL(q.m.t)?(shapeAt(q.m,q.i,q.k).k=='hub'?-.85:.01):0;
      b.g.position.set(q.i*CE+DX[q.d]*h,sideY(q.m,q.d),q.k*CE+DZ[q.d]*h);
      b.g.rotation.y=q.d*PI/2;
      b.g.scale.set(h?.62:1.004,1.004,1.004);
      if(q.top)b.g.visible=t=='hatch';
      if(ROUND.soft(q.m)&&t!='hatch'){
        // on the curve itself
        const[X,Z]=SKY.mid(q.m),a=ROUND.where(q.m,q.i,q.k,q.d),R=SKYP(q.m.t).R,o=R>3?Math.sqrt(R*R-6.25)-2.5:-.4;
        b.g.position.set(X+Math.sin(a)*o,b.g.position.y,Z+Math.cos(a)*o);
        b.g.rotation.y=a
      }
      if(q.top&&t!='hatch')bad='Windows and walls go on the sides. Only a hatch fits up here';
      else if(q.e==t)bad=q.top?'This roof already has a hatch':'That wall already has one';
      else if(t=='hatch'&&ROUND.across(q.m,q.i,q.k,q.d))bad=ROUND.NOWAY;
      else if(t=='hatch'&&ROUND.taken(q.m,q.i,q.k,q.d))bad=ROUND.TAKEN;
      else if(t=='hatch')bad=shutIn(q)
    }else{
      b.g.visible=false;
      bad=q&&q.m&&q.m.t=='plat'?'The platform keeps its glass':q&&q.m&&q.m.t=='quay'?'The hall and its gate stay as they are. Aim at the back or the sides':q&&q.e=='tube'?'Corridor sides are glass. This goes on a room or at the end of a corridor':base.m.length?'Aim at an outside wall':'Build a room first'
    }
  }
  else{const I=ITEMS[t],q=look3(9);bad=aimItem(b,I,q)}
  if(!bad&&!b.from)bad=short(t);
  mGhost.color.set(bad?0xff5a36:0x3df0dc);
  const sh=LEVEL.note(b.lift,b.used),jn=b.joins;
  JOINS.show(b);
  if(b.bad!=bad||b.joins!=jn||b.cl!=b.l+(b.down?.5:0)||b.sh!=sh||b.pw!=POWER.aimText){b.bad=bad;b.cl=b.l+(b.down?.5:0);b.sh=sh;b.pw=POWER.aimText;partCard()}
}
function aimItem(b,I,q){
  if(I.gate)return LEAKS.aim(b);
  if(I.small)return TABLETOP.aim(b,I);
  const p=cam.position,no=m=>{b.g.visible=false;return m};
  if(I.wall){
    if(!q||!q.wall||!D.dry)return no('Aim at a solid wall inside');
    if(HALL(q.m.t)||RAMP(q.m.t)||q.m.t=='plat')return no('Hang this in a room');
    if(ROUND.soft(q.m)){
      if(!q.at)return no('Aim at a solid wall inside');
      const h=ROUND.hang(q.m,...q.at,I.w,I.sign);
      if(typeof h=='string')return no(h);
      Object.assign(b,{x:h.x,z:h.z,a:h.a,y:q.m.y0+q.m.l*LV+(h.over?SIGNS.OVER:I.at||clamp(q.y,1.1,2))});
      return hung(b,I)
    }
    // a sign also goes above a door
    const over=I.sign&&(q.e=='door'||q.e=='hatch');
    if(q.e!='solid'&&!over)return no('Hang this on a solid wall');
    // kitchen cupboards hang at one height and line up with each other, right into the corner
    const m=I.row?2.12-I.w/2:clamp(2-I.w/2,.5,1.5),s=over?0:clamp(Math.round(q.s*4)/4,-m,m),y=over?SIGNS.OVER:I.at||clamp(q.y,1.1,2.2);
    b.x=q.i*CE+DX[q.d]*2.13+DZ[q.d]*s;
    b.z=q.k*CE+DZ[q.d]*2.13-DX[q.d]*s;
    b.y=q.m.y0+q.m.l*LV+y;
    b.a=q.d*PI/2+PI
  }
  else{
    let x,y,z,c=null,top=null;
    const dist=q&&q.t?Math.max(1,q.t-.1):4.5;
    if(D.dry&&I.sea)return no('This goes outside. Swim out to place it');
    if(D.dry){
      const l=D.feet;
      let t=dist;
      if(fw.y<-.02)t=Math.min(dist,(p.y-l)/-fw.y);
      x=p.x+fw.x*t;
      z=p.z+fw.z*t;
      y=l;
      c=cellAt(x,l+.3,z)||cellAt(p.x,l+.3,p.z);
      if(!c)return no('Aim at the floor');
      y=c.m.y0+c.m.l*LV
      if(c.m.t=='plat'||c.m.t=='stop'&&I.snap)return no('This goes inside a room');
    }
    else{
      if(!I.out)return no('This goes inside a room');
      const far=I.big?36:16; // you stand well back for a monument
      let t=1;
      for(;t<far;t+=.15){
        const X=p.x+fw.x*t,Y=p.y+fw.y*t,Z=p.z+fw.z*t,f=fm.get(Math.round(X/CE)+','+Math.round(Z/CE));
        if(f&&Y<f.y0-.3&&Y>f.y0-1){y=f.y0-.32;break}
        if(I.sea&&fw.y<0&&(top=roofAt(X,Z,Y))&&Y<top.y){y=top.y;break}
        top=null;
        if(Y<H(X,Z)){y=null;break}
      }
      if(t>=far)return no(I.sea?'Aim at the seafloor, a foundation or a flat roof':'Aim at a foundation or the seafloor');
      x=p.x+fw.x*t;
      z=p.z+fw.z*t
    }
    if(c&&RAMP(c.m.t))return no('The floor slopes here');
    if(I.snap){
      if(!c)return no('This goes inside a room');
      if(I.lift){
        const bad=SKY.aimLift(b,c,p);
        b.g.position.set(b.x,b.y,b.z);
        b.g.rotation.y=b.a;
        return bad
      }
      let{m,i,k}=c;
      // look down at the floor of an upper room and it goes down from here
      const low=at3(i,k,m.l-1,m.y0),above=at3(i,k,m.l+1,m.y0),
        dn=low&&!HALL(low.t)&&!RAMP(low.t)&&!linkAt(i,k,low.l,m.y0)&&(!above||HALL(above.t)||RAMP(above.t)||fw.y<-.35);
      if(dn)m=low;
      b.i=i;
      b.k=k;
      b.l=m.l;
      b.y0=m.y0;
      if(HALL(m.t))return no('Needs a full room');
      if(ROUND.soft(m))return no('Nothing goes on top of a dome, so there is no way up');
      if(SKYP(m.t)&&SKYP(m.t).grand>=0)return no('The dome has its own elevator');
      b.y=m.y0+m.l*LV;
      let bad='';
      const up=at3(i,k,m.l+1,m.y0);
      if(!up||HALL(up.t)||RAMP(up.t))bad=m.l?'Needs a room above or below':'Build a room above this one first';else if(linkAt(i,k,m.l,m.y0))bad='There is already a way up here';else if(linkAt(i,k,m.l-1,m.y0))bad='Stairs come up here already';
      if(t0(b)=='stairs'){b.x=i*CE;b.z=k*CE;b.a=(Math.round(Math.atan2(p.x-b.x,p.z-b.z)/(PI/2))+(dn?1:0))*PI/2}else{ // the top step faces you when it goes down

        let D0=0,v=-9;
        const lx=x-i*CE,lz=z-k*CE;
        for(let d=0;d<4;d++){
          const e=edge(m,i,k,d),u=up&&edge(up,i,k,d);
          if(e=='door'||e=='open'||e=='hatch'||u=='door'||u=='open')continue;
          const w=lx*DX[d]+lz*DZ[d];
          if(w>v){v=w;D0=d}
        }
        if(v==-9)bad=bad||'Needs a wall to lean on';
        b.d=D0;
        b.x=i*CE+DX[D0]*1.88;
        b.z=k*CE+DZ[D0]*1.88;
        b.a=D0*PI/2+PI
      }
      const R=t0(b)=='stairs'?1.5:0;
      for(const o of base.it)
        if(!o.link&&!ITEMS[o.t].flat&&!ITEMS[o.t].wall&&(Math.abs(o.y-b.y)<.3||Math.abs(o.y-b.y-LV)<.3)&&(R?Math.hypot(o.x-b.x,o.z-b.z)<R+Math.min(ITEMS[o.t].w,ITEMS[o.t].d)/2:inRect(o,i*CE+DX[b.d]*1.5,k*CE+DZ[b.d]*1.5,.55)))bad=bad||'Move the furniture first';
      if(R&&Math.hypot(p.x-b.x,p.z-b.z)<1.6)bad=bad||'Back up a little';
      b.g.position.set(b.x,b.y,b.z);
      b.g.rotation.y=b.a;
      return bad
    }
    b.a=Math.round(Math.atan2(p.x-x,p.z-z)/(PI/2))*PI/2+b.r*PI/4;
    const C=Math.abs(Math.cos(b.a)),S=Math.abs(Math.sin(b.a)),hx=(C*I.w+S*I.d)/2,hz=(S*I.w+C*I.d)/2;
    x=Math.round(x*8)/8;
    z=Math.round(z*8)/8;
    const curve=c&&I.bend?CURVES.aim(b,c,x,z,b.a):null, // furniture for round walls picks its own place
      nest=c&&I.quarter&&SUPPORT.nest(c.m,x,z,b.from); // and a quarter plot clicks into a farm dome
    if(nest){
      x=nest.x;
      z=nest.z;
      b.a=nest.a
    }
    else if(curve&&(!curve.free||SKYP(c.m.t))){
      x=curve.x;
      z=curve.z;
      b.a=curve.a
    }
    else if(c&&ROUND.soft(c.m)){
      const s=ROUND.snap(c.m,I,x,z,b.r,b.a);
      x=s.x;
      z=s.z;
      b.a=s.a
    }
    else if(c){
      const{m,i,k}=c;
      let lx=x-i*CE,lz=z-k*CE;
      const lim=HALL(m.t)?1.15:2.12;
      for(let d=0;d<4;d++){if(edge(m,i,k,d)=='open')continue;const e=I.brim||(DX[d]?hx:hz),al=lx*DX[d]+lz*DZ[d];if(al+e>lim){const o=lim-e-al;lx+=DX[d]*o;lz+=DZ[d]*o}}
      x=i*CE+lx;
      z=k*CE+lz
    }
    else if(y==null){const[l,a]=I.big?groundUnder(x,z,I.w,I.d,b.a,4):groundUnder(x,z,hx*2,hz*2);y=I.root?l+(a-l)*.35:a+(I.big?.05:-.02);b.steep=a-l>(I.steep||I.legs||.8)}
    b.x=x;
    b.y=y;
    b.z=z;
    b.top=top?2:1;
    const me={t:b.t,x,z,r:b.a};
    b.g.position.set(x,y,z);
    b.g.rotation.y=b.a;
    if(!c&&I.clear){const no=I.clear(x,y,z);if(no)return no}
    const pts=o=>{
      const d=ITEMS[o.t],c=Math.cos(o.r),s=Math.sin(o.r),L=[];
      if(d.pts)return d.pts.map(([u,v])=>[o.x+u*c+v*s,o.z-u*s+v*c]);
      for(const u of[-1,-.5,0,.5,1])for(const v of[-1,-.5,0,.5,1])L.push([o.x+u*d.w*.48*c+v*d.d*.48*s,o.z-u*d.w*.48*s+v*d.d*.48*c]);
      return L
    };
    if(!c){
      if(top&&!pts(me).every(([X,Z])=>roofAt(X,Z,y)))return'Needs flat roof all the way round';
      if(!top&&b.steep&&y!=null&&!fm.get(Math.round(x/CE)+','+Math.round(z/CE)))return'Too steep here. Put a foundation under it';
      if(pts(me).some(([X,Z])=>baseSolid(X,y+.4,Z)))return'Something is in the way';
      for(const o of city.b)if(Math.hypot(o.x-x,o.z-z)<TYPES[o.t].r+Math.max(hx,hz))return'Too close to the '+TYPES[o.t].name.toLowerCase()
    }
    const P=pts(me);
    for(const o of base.it){
      if(o==b.from||Math.abs(o.y-y)>1||ITEMS[o.t].wall||ITEMS[o.t].small)continue;
      const d=ITEMS[o.t];
      if(!!d.flat!=!!I.flat&&!o.link)continue;
      if(o.link&&I.flat&&o.t=='ladder')continue;
      if(o.t=='stairs'||ITEMS[o.t].lift?P.some(([X,Z])=>Math.hypot(X-o.x,Z-o.z)<1.42):P.some(([X,Z])=>inRect(o,X,Z))||pts(o).some(([X,Z])=>inRect(me,X,Z)))return'Something is in the way'
    }
    if(c&&c.m.t=='quay'&&P.some(([X,Z])=>QUAY.local(c.m,X,Z)[1]>1.9))return'The docks stay free';
    if(c&&P.some(([X,Z])=>SUPPORT.mast(c.m,X,Z,.03)||!MONO.stand(cellAt(X,y+.3,Z)||c,X,Z,0)||!QUAY.stand(c.m,X,Z,0)||!SKY.holds(cellAt(X,y+.3,Z)?.m||c.m,X,Z)))return'Something is in the way';
    if(c&&!SKY.roomy(c.m,I,x,z))return'Too close to the glass';
    // a giant rug lies on the floor, not through the outer walls
    if(c&&I.flat&&I.w>CE&&!ROUND.soft(c.m)&&rim(I,x,z).some(([X,Z])=>!cellAt(X,y+.3,Z)))return'Too big for this room';
    if(c&&!I.flat){
      if(P.some(([X,Z])=>{
        const w=cellAt(X,y+.3,Z);
        if(!w)return true;
        const dn=linkAt(w.i,w.k,w.l-1,w.m.y0);
        if(dn&&(dn.t!='ladder'?Math.hypot(X-dn.x,Z-dn.z)<1.45:Math.abs(w.x-DX[dn.d]*1.5)<.6&&Math.abs(w.z-DZ[dn.d]*1.5)<.6))return true;
        return false
      }))return'Something is in the way';
      if(P.some(([X,Z])=>{
        const w=cellAt(X,y+.3,Z);
        return[0,1,2,3].some(d=>/door|hatch/.test(edge(w.m,w.i,w.k,d))&&w.x*DX[d]+w.z*DZ[d]>(ROUND.soft(w.m)?ROUND.doorway(w.m):1.35)&&Math.abs(w.x*DZ[d]-w.z*DX[d])<.8)
      }))return'Keep the doorway clear'
    }
    if(D.dry&&!I.flat&&inRect(me,p.x,p.z,.3))return'Back up a little';
    return''
  }
  return hung(b,I)
}
// a thing on the wall, shown where it goes. '' when nothing hangs there yet
function hung(b,I){
  b.g.position.set(b.x,b.y,b.z);
  b.g.rotation.y=b.a;
  const near=(o,w)=>Math.min(w=='w'?1.2:.9,(ITEMS[o.t][w]+I[w])/2-.02);
  return base.it.some(o=>o!=b.from&&ITEMS[o.t].wall&&Math.hypot(o.x-b.x,o.z-b.z)<near(o,'w')&&Math.abs(o.y-b.y)<near(o,'h'))?'Something hangs there':''
}
const t0=b=>b.t;
function newRoom(m){
  base.m.push(m);
  refreshBase();
  if(DOME(m.t))SUPPORT.furnish(m);
  if(SKYP(m.t))SKY.furnish(m);
  if(PIECES[m.t].kit)TOWN.furnish(m)
}
function placePart(){
  const b=bp;
  if(!b)return;
  if(b.bad)return say(b.bad);
  const t=b.t;
  SOUND.place();
  TOOLBAR.made(b.g.position.x,b.g.position.y+(PIECES[t]?1.7:.5),b.g.position.z);
  if(PIECES[t])LEVEL.apply(b.lift);
  if(b.mod){
    const m=b.mod,to={i:b.i,k:b.k,l:b.l,y0:b.y0,r:HALL(t)||RAMP(t)?b.rr:b.r};
    endPart();
    GUIDE.note('moved');
    FIX.carry(m,to,HALL(t)||RAMP(t)?0:to.r-m.r);
    cancel();
    after();
    return
  }
  if(t=='found'){pay(t,1);base.f.push({i:b.i,k:b.k,y0:b.y0});after()}
  else if(DECKS.is(t)){pay(t,1);DECKS.place(b);after()}
  else if(PIECES[t]){
    const shut=FIX.sealed().length;
    pay(t,1);
    const m={t,i:b.i,k:b.k,l:b.l,y0:b.y0,r:HALL(t)||RAMP(t)?b.rr:b.r%(t=='quay'?4:2),w:{}};
    if(t=='stop')m.w=MONO.doors(t,m);
    else if(t=='quay')m.w=QUAY.doors(m);
    else if(SKYP(t))m.w=SKY.walls(m,ROUND.begin(m));
    else if(first(t)!=plain(t))for(const[i,k]of cellsOf(m))for(let d=0;d<4;d++)m.w[i+','+k+','+d]=first(t);
    newRoom(m);
    if(b.span)BRIDGE.finish(b.span,m);
    if(FIX.sealed().length>shut){
      // a new base: next you pick where its door goes
      after();
      cancel();
      if(!FIX.door(m))lock();
      return
    }
    after();
    bubble(b.g.position.x,b.y0+1,b.g.position.z,40,3)
  }
  else if(WALLS[t]){
    const shut=FIX.sealed().length;
    pay(t,1);
    if(freeWall(b.q.m,t))refund(t);
    if(!freeWall(b.q.m,b.q.e))refund(b.q.e);
    b.q.m.w[b.q.i+','+b.q.k+','+b.q.d]=t;
    after();
    FURNISH.hides(b.q,t);
    if(shut&&!FIX.sealed().length){
      cancel();
      lock();
      return say(D.dry?'Now you can go in and out here':coarse?'Your base has a door. Swim to it and tap Go inside':'Your base has a door. Aim at it and press E to go inside')
    }
  }
  else{
    const from=b.from,q={t,x:b.x,y:b.y,z:b.z,r:b.a,out:ITEMS[t].out&&!D.dry?ITEMS[t].sea?b.top:1:0,crop:from?from.crop:0,age:from?from.age:POWER.charged(t),s:from?from.s:undefined,old:from?from.old:0};
    if(ITEMS[t].snap)Object.assign(q,{link:1,i:b.i,k:b.k,l:b.l,y0:b.y0,d:b.d});
    if(from&&from.name)q.name=from.name;
    if(from){from.g.visible=true;dropItem(from);b.from=null}else pay(t,1);
    addItem(q);
    if(from&&b.on)TABLETOP.follow(b.on,from,q);
    if(q.out){tidyDecor();ores.draw()}
    save();
    if(from){GUIDE.note('moved');cancel();lock();return}
    if(ITEMS[t].sign){cancel();return SIGNS.edit(q)}
  }
  if(lastPtr!='mouse'||short(t)||ITEMS[t]?.snap){cancel();lock()}else{b.bad='.';b.up=b.used=0;lock()}
}
const placeHint=()=>`${JOINS.words(bp)}Click to place${turns(bp)?', wheel or R to turn':''}${PIECES[bp.t]?', E higher, Q lower':''}, right click or B to go back`;
/* shared by swimming, walking and the pod */
function baseAim(dt){
  if(bp)aimPart();
  D.hint3=(D.hint3||0)-dt;
  if(D.hint3<0){
    D.hint3=.12;
    D.look=bp||hold||D.climb?null:look3(D.dry?3.3:6);
    const v=verb(D.look);
    if(D.dry||v){
      $('aimT').textContent=bp?bp.bad||(coarse?'':placeHint()):(v?(coarse?v:'E: '+v):D.look&&D.look.it?SEEDS.word(D.look.it)||ITEMS[D.look.it.t].n:'')+(D.look&&D.look.it?SEEDS.more(D.look.it):'');
      if(D.dry){const a=$('act');if(v)a.textContent=v.replace('Climb ','').replace('Go inside','Go in');a.hidden=!v}
    }
  }
}
let growT=0;
function baseStep(dt,t){
  growT+=dt;
  if(growT>2){grow(growT);growT=0}
  const p=cam.position,less=closer();
  HOME.step(t);
  KEEPSAKES.step(dt);
  SHOWS.step(t);
  FURNISH.step(dt);
  PAINTS.step(dt);
  OUTSIDE.step(dt);
  SKY.step(dt);
  JOINS.step();
  MONUMENTS.step(dt,t);
  HOMES.step(dt);
  FARAWAY.step(dt);
  LEAN.step(dt);
  FISHFARM.step(t);
  TRAPS.step(t);
  WATER.step(dt);
  DEPOT.step(dt,t);
  GOODS.step(dt);
  KEEPER.step(dt);
  for(const q of base.it){
    if(q.t!='oxygen'&&!ITEMS[q.t].stop||POWER.on(q))for(const[m,f]of q.g.userData.an)f(m,t);
    const d=p.distanceTo(q.g.position);
    // furniture leaves out its small parts sooner than things in the sea, and is not drawn at all from far off
    const far=FARAWAY.away(q)||!q.out&&d>(ITEMS[q.t].seen?400:ITEMS[q.t].small?TABLETOP.SHOWN*(coarse?.6:1):coarse?28:48)*less,fine=!far&&d<(coarse?7:q.out?22:14)*less;
    if(q.far!=far||q.fine!=fine){
      q.far=far;
      q.fine=fine;
      for(const o of q.g.children)if(!o.userData.fine)o.visible=!far&&!(o.isPoints&&q.g.userData.lit===false); // no glow without power
      q.g.traverse(o=>{if(o.userData.fine)o.visible=fine})
    }
    if((q.t=='filter'||q.t=='oxygen'&&POWER.on(q))&&!D.dry&&q.out&&R()<dt)bubble(q.x,q.y+2,q.z,1,.2)
  }
  for(const m of[...base.m,...base.f]){const d=p.distanceTo(m.g.position);m.g.traverse(o=>{if(o.userData.fine)o.visible=d<(coarse?20:48)*less+(o.userData.wide||0)})}
  if(!D.dry||!D.on){
    lampHome=false;
    OUTSIDE.lend(dt)
  }
  // the ceiling lamps: brighter as it gets dark outside
  U.uRoom.value=mix(U.uRoom.value,D.dry&&D.on||SLIPWAY.lit?mix(.42,.26,day):0,Math.min(1,dt*6));
  if(U.uRoom.value<.002)U.uRoom.value=0;
  // lamplight you see through the windows from outside: a warm glow at night
  U.uHome.value=mix(U.uHome.value,D.in||D.sub?0:D.dry&&D.on?.1:mix(1,.16,day),Math.min(1,dt*6))
}
