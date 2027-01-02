// Places to find: Atlantis, the galleon, the harbor, the carrier, the gardens
module.exports=async({p,run,start})=>{
  await start();
  // the first eleven: an old save with twelve opens without the one who left, and the last one keeps what was theirs
  await run('cast saves',`const was=F.dump(),o={v:1,story:1,time:.4,best:0,b:[['pod',0,0,.7,0]],l:[],told:1,kit:1},T=[0,1,2,3,4,5,6,7,8,9,10,11];F.load({...o,co:{v:1,tot:T,nd:[]}});const a=F.COLONY.L.map(c=>c.w.id+c.total).join(),d=F.dump();F.load(d);const b=F.COLONY.L.map(c=>c.w.id+c.total).join();
    F.load(was);return{a,fail:!/freya9,bo11$/.test(a)?'the last ones are wrong':a!=b?'saved again it is '+b:0}`);
  await run('cast',`const wrong=EVERY.filter(n=>CAST.get(n)<0).map(n=>n+' is missing'),P=['stand','walk','sit','eat','sleep','floor','bed','desk','cut','run','curl','punch','wash','shop','soak','crawl','swim'];let n=0;
    for(const w of[...PEOPLE.WHO,...PEOPLE.MORE]){if(!CAST.SUITED.has(w.id))continue;for(let i=0;i<9&&!FOLK.ready(w);i++)for(let t=performance.now();performance.now()-t<13;);const r=FOLK.rig(w),c={i:n++,w,r,p:new THREE.Vector3(0,9,0),yaw:1,speed:1,stride:0,legs:[],task:{up:.5}};r.g.visible=true;if(!r.skin){wrong.push(w.id+' is the old one');continue}
      for(const q of P){c.pose=q;c.out=q=='swim'||q=='cut';FOLK.wear(r,c.out);for(let i=0;i<40;i++){c.stride+=1/30;FOLK.pose(c,1/30,i/30)}r.g.updateMatrixWorld(true);
        const y=b=>r.skin.j[b].matrixWorld.elements[13]-9,low=Math.min(y('L_Toe0'),y('R_Toe0')),top=y('Head');if(!isFinite(low+top))wrong.push(w.id+' '+q+' is lost');if(!c.out&&!['soak','sleep','crawl'].includes(q)&&(low<-.12||low>.35))wrong.push(w.id+' '+q+' has feet at '+low.toFixed(2));if(/stand|walk|eat|desk|shop/.test(q)&&(top<1.25||top>1.8))wrong.push(w.id+' '+q+' has the head at '+top.toFixed(2))}
      for(const k of['tee','hood','bed','swim','tank','shorts','gym','dress','easy','active','logo','suit'])if(!CAST.wear(r.skin,w,k)||r.skin.body.geometry.groups.length<2)wrong.push(w.id+' has no '+k);
      F.scene.remove(r.g)}
    // what they put on: at work, at home, in the water, in bed, outside
    const W=(c,k)=>{const g=WARDROBE.wish({w:PEOPLE.WHO[0],...c},99);if(g!=k)wrong.push('wears '+g+', not '+k)};
    W({pose:'stand',out:true},'suit');W({pose:'desk',task:{job:'farm'}},'suit');W({pose:'sit',task:{job:'care'}},'tee');W({pose:'sit',nights:1,task:{job:'care'}},'easy');W({pose:'sit',nights:2,task:{job:'care'}},'tank');W({pose:'sit',nights:4,task:{job:'care'}},'tee');for(const w of[...PEOPLE.WHO,...PEOPLE.MORE])for(const[k]of w.looks)if(!CLOTHES.includes(k+(w.bust?'f':'m')))wrong.push(w.id+' has no such clothes as '+k);W({pose:'run',task:{job:'care'}},'gym');W({pose:'sit',wear:'shorts',task:{job:'farm'}},'shorts');W({pose:'soak',task:{job:'care'}},'swim');W({pose:'sleep'},'bed');W({pose:'cut',task:{job:'care',pose:'cut'}},'suit');
    return{people:n,fail:wrong.slice(0,6).join(', ')}`);
  await run('city',`go(2);return{buildings:F.city.b.length}`);
  await run('swim',`F.diveIn();go(1);return{y:+D.p.y.toFixed(1)}`);
  await run('far out',`D.p.set(-250,F.H(-250,40)+5,40);D.v.set(0,0,0);go(2);const y=D.p.y-F.H(D.p.x,D.p.z);return{x:Math.round(D.p.x),above:+y.toFixed(1),region:WILDS.region&&WILDS.region.name||WILDS.region,fail:D.p.x>-200?'pushed back to the old edge':y<0?'under the ground':0}`);
  // the wide sea: swim at each far landmark, the map, and what it costs to draw
  for(const id of['bones','arch','cave','wreck','ring','harbor','babylon'])await run('far '+id,`const b=PLACES.sites.find(b=>b.t=='${id}'),r=PLACES.list[b.t].r,a=.6,put=(d,u)=>{const x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;D.p.set(x,Math.max(b.y+u,F.H(x,z)+3),z)};put(r+9,9);D.v.set(0,0,0);D.yaw=a;D.pit=-.12;go(4);const at=D.p.clone();put(r+1,6);go(.1);D.p.copy(at);D.v.set(0,0,0);go(1);const o={m:Math.round(Math.hypot(b.x,b.z)),deep:Math.round(62-b.y),region:WILDS.region,seen:b.seen,shown:PLACES.sites.filter(b=>b.g.visible&&!PLACES.list[b.t].own).length,cells:WILDS.stats().cells};return{...o,fail:!b.seen?'landmark not found on arrival':o.shown>1?'other landmarks are being drawn':0}`);
  await run('map',`WILDS.toggle(true);for(let i=0;i<150;i++)F.step(1/60);WILDS.zoom(1e9);for(let i=0;i<60;i++)F.step(1/60);return{}`);await p.evaluate('WILDS.toggle(false)');
  // Atlantis: made a little at a time as you come near, walls you can't swim through, and the shortcut only in dev mode
  await run('atlantis',`const A=ATLANTIS,P=A.PLAN,b={get hidden(){return TRAVEL.el.hidden},click(){TRAVEL.el.querySelector('[data-t=atlantis]').click()}},lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),dev=F.G.dev;
    const put=(x,y,z)=>{const q=A.toWorld(x,z);D.p.set(q[0],P.y+y,q[1]);D.v.set(0,0,0);F.G.air=99};
    let frames=0,worst=0;put(0,30,290);while(!RUINS.made&&frames++<3000){put(0,30,290);const t=performance.now();RUINS.step(1/60,frames/60);worst=Math.max(worst,performance.now()-t);F.cam.position.copy(D.p)}
    F.G.dev=false;WILDS.toggle(true);const shut=b.hidden;F.G.dev=true;WILDS.toggle(true);const open=!b.hidden;b.click();F.G.dev=dev;go(1);const at=A.toLocal(D.p.x,D.p.z);
    put(70,3,5);D.yaw=Math.atan2(-(A.toWorld(0,5)[0]-D.p.x),-(A.toWorld(0,5)[1]-D.p.z));D.pit=0;F.keys.KeyW=1;go(6);F.keys.KeyW=0;const wall=A.toLocal(D.p.x,D.p.z)[0];RUINS.go();go(1);
    // through the doors: the temple hall, up through its round opening, a house, the arena and the observatory
    const shutOut=[];for(const[n,a,t]of[['the hall',[52,12,0],[10,12,0]],['the round opening',[0,13,2],[0,25,2]],['a house',[-18,2.8,96.1],[-27,2.8,96.1]],['the arena',[-96,3,66.5],[-112,3,55]],['the observatory',[100,3,63.5],[113,4,56]]]){
      put(...a);const q=A.toWorld(t[0],t[2]);let near=99;for(let i=0;i<480&&near>1;i++){const x=q[0]-D.p.x,y=t[1]+P.y-D.p.y,z=q[1]-D.p.z;near=Math.hypot(x,y,z);D.yaw=Math.atan2(-x,-z);D.pit=Math.atan2(y,Math.hypot(x,z));F.keys.KeyW=1;F.G.air=99;F.step(1/30)}
      F.keys.KeyW=0;if(near>1)shutOut.push(n)}
    RUINS.go();go(1);
    return{frames,worst:Math.round(worst),wall:+wall.toFixed(1),fail:!RUINS.made?'the city was never finished':!shut?'the shortcut shows outside dev mode':!open?'no shortcut in dev mode':Math.hypot(at[0]-2,at[1]-168)>6?'the shortcut went to '+at:wall<58?'swam through the terrace':shutOut.length?'could not swim into '+shutOut:lights()!=n0?'the number of lights changed':0}`);
  // the galleon: made a little at a time, wood you can't swim through, a way into every deck, and a relic that opens the everlights
  await run('atlantis sealed door',`const was=F.dump(),wrong=[],A=ATLANTIS;SEAL.go();for(let i=0;i<4000&&!RUINS.made;i++){SEAL.go();F.step(1/30)}
    const free=(x,y,z)=>!A.solid(...SEALED.toWorld(x,y,z)),want=(ok,t)=>{if(!ok)wrong.push(t)};
    // from the hall down the stair to the door, and not through it, nor through the floor
    for(const p of[[0,11,16],[0,11,22],[0,10.5,25],[0,8,29],[0,5,33],[0,9,35.4],[4,12,34]])want(free(...p),'in the way at '+p);
    for(const p of[[0,9.7,36.6],[0,9.7,37.4],[0,8,22.4],[6,11,22.3],[7,9,30],[0,17.9,30],[0,2.5,34]])want(!free(...p),'a hole at '+p);
    SEAL.go();F.step(1/30);want(SEAL.hum()<14,'no hum at the door: '+SEAL.hum());F.draw();
    // only dev mode opens it. Then you swim through the water to the city below, and back
    const near=()=>{D.on=true;D.in=D.dry=D.boat=false;D.p.set(...SEALED.toWorld(0,8,32));D.v.set(0,0,0);F.step(1/30)},dev=G.dev;
    G.dev=false;near();want(!SEAL.label()&&!SEAL.act(),'it opens in a normal game');G.dev=true;near();want(SEAL.label()=='Open the door','no button: '+SEAL.label());SEAL.act();
    for(let i=0;i<90;i++){near();if(i==60)F.draw()}want(!SEALED.open&&!free(0,9.7,36.6),'open too soon');for(let i=0;i<160;i++)near();F.draw();want(SEALED.open&&free(0,9.7,36.6),'it does not open');
    D.p.set(...SEALED.toWorld(0,8,35.8));F.step(1/30);F.step(1/30);want(BELOW.deep&&BELOW.open(D.p),'the water does not lead to the city');
    D.p.copy(BELOW.world(0,UNDERCITY.LAND.up.y+1.62,UNDERCITY.LAND.up.z+8.6));F.step(1/30);F.step(1/30);want(!BELOW.deep&&D.p.distanceTo(SEAL.at)<9,'no way back');
    G.dev=false;F.step(1/30);want(!SEALED.open&&!free(0,9.7,36.6),'it does not shut');G.dev=dev;BELOW.drop();
    F.load(was);if(wrong.length)throw Error(wrong.join('; '));return{fail:0}`);
  await run('atlantis city below',`const was=F.dump(),wrong=[],want=(ok,t)=>{if(!ok)wrong.push(t)},U=UNDERCITY,O=BELOW.O,L=U.LAND,e=1.62,S=Math.sin,C=Math.cos;G.dev=true;if(D.in)F.podOut();
    const lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights();BELOW.go();D.on=true;D.in=D.dry=D.boat=false;F.step(1/30);want(BELOW.made&&BELOW.deep,'it was not made');F.draw();
    // walk from place to place: how high the floor is where you end up
    const walk=(from,P)=>{if(from){D.p.copy(BELOW.world(...from));D.v.set(0,0,0)}for(const[x,z]of P){for(let i=0;i<260&&Math.hypot(O.x+x-D.p.x,O.z+z-D.p.z)>.5;i++){D.yaw=Math.atan2(D.p.x-O.x-x,D.p.z-O.z-z);D.pit=0;keys.KeyW=true;F.step(1/30)}}keys.KeyW=false;const d=P[P.length-1];return Math.hypot(O.x+d[0]-D.p.x,O.z+d[1]-D.p.z)>.7?'stuck at '+[D.p.x-O.x,D.p.y-O.y-e,D.p.z-O.z].map(v=>v.toFixed(1)):+(D.p.y-O.y-e).toFixed(1)};
    const ring=(r,a,b,n,z=0)=>[...Array(n+1)].map((_,i)=>[S(a+(b-a)*i/n)*r,C(a+(b-a)*i/n)*r+z]);
    let h=walk([0,L.up.y+e,L.up.z+11],[...ring(11.4,.2,6.283,22,L.up.z),[0,-83]]);want(Math.abs(h-L.y2)<.2,'down the great stair: '+h);
    const b=Math.PI-.62;h=walk([S(b+.27)*70,L.y2+e,C(b+.27)*70],[...ring(66.2,b+.27,b-.25,8),...ring(63.6,b-.25,b+.27,4),...ring(59.7,b+.27,b-.25,8)]);want(Math.abs(h-L.y0)<.3,'down to the quay: '+h);
    h=walk([0,L.y0+e,-58],[[0,-48],[0,-35],[0,-22],[0,-10]]);want(h>4,'over the bridges to the heart: '+h);
    D.p.copy(BELOW.world(48,-1,8));D.v.set(0,0,0);for(let i=0;i<60;i++)F.step(1/30);want(Math.abs(D.p.y-O.y-.12)<.2,'not afloat: '+(D.p.y-O.y));keys.Space=true;for(let i=0;i<40;i++)F.step(1/30);keys.Space=false;for(let i=0;i<20;i++)F.step(1/30);want(BELOW.foot,'could not climb out of the canal');
    want(lights()==n0,'the number of lights changed');h=walk([0,L.up.y+e,L.up.z+12],[[0,L.up.z+8.6]]);want(!BELOW.open(D.p),'the water in the arch does not lead back: '+h);
    F.step(1/30);want(!BELOW.deep&&!BELOW.g.visible,'still drawn from outside');F.load(was);BELOW.drop();if(wrong.length)throw Error(wrong.join('; '));return{fail:0}`);
  await run('atlantis walls',`const was=F.dump(),A=ATLANTIS,P=A.PLAN,keep=b=>{const[X,Z]=A.toWorld(b[0],b[1]);D.on=true;D.in=false;D.boat=false;D.p.set(X,P.y+b[2]+4,Z);D.v.set(0,0,0);F.G.air=99};
    for(let i=0;i<4000&&!RUINS.made;i++){keep(P.palace);F.step(1/30)}
    let bad=0,near=99;for(const b of[P.palace,P.library])for(let i=0;i<400;i++){keep(b);F.step(1/20);if(i>60)for(const q of[...SWIMMERS.pod.L,...SWIMMERS.sharks])if(q.on){near=Math.min(near,q.p.distanceTo(D.p));if(A.solid(q.p.x,q.p.y,q.p.z))bad++}}
    F.load(was);if(bad>20||near<8)throw Error('dolphins or sharks in the walls: '+bad+', nearest to a diver indoors '+near);return{bad,near}`);
  await run('galleon',`const A=GALLEON,P=A.PLAN,b={get hidden(){return TRAVEL.el.hidden},click(){TRAVEL.el.querySelector('[data-t=galleon]').click()}},lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),dev=F.G.dev,story=F.G.story,res={...F.G.res},was=LOOT.dump();
    const put=(...q)=>{D.p.copy(A.toWorld(...q));D.v.set(0,0,0);F.G.air=99};
    let frames=0,worst=0;put(40,30,60);while(!MAGPIE.made&&frames++<3000){put(40,30,60);F.cam.position.copy(D.p);const t=performance.now();MAGPIE.step(1/60,frames/60);worst=Math.max(worst,performance.now()-t)}
    F.G.dev=false;WILDS.toggle(true);const shut=b.hidden;F.G.dev=true;WILDS.toggle(true);const open=!b.hidden;b.click();F.G.dev=dev;go(1);const at=A.toShip(D.p.x,D.p.y,D.p.z);
    const swim=(a,t,n=300)=>{put(...a);const q=A.toWorld(...t);let near=99;for(let i=0;i<n&&near>1;i++){const x=q.x-D.p.x,y=q.y-D.p.y,z=q.z-D.p.z;near=Math.hypot(x,y,z);D.yaw=Math.atan2(-x,-z);D.pit=Math.atan2(y,Math.hypot(x,z));F.keys.KeyW=1;F.G.air=99;F.step(1/30)}F.keys.KeyW=0;return near<=1};
    const shutOut=[],thru=[];
    for(const[n,a,t]of[['the hold',[30,8,1],[6,7,1]],['the vault',[0,5.6,-10],[0,5.6,-24]],['the brig',[0,6,13],[0,6,20]],['the gun deck',[0,6.4,4.4],[0,12.5,4.4]],['the cabins',[0,11.6,-12],[0,11.4,-36]],['the galley',[3.4,17.3,15],[3.4,17.3,25]],['the long room',[3.5,17.4,-9],[3.5,17.4,-18]],['the captain through the window',[0,18.8,-62],[0,18.8,-42]],['the bedroom',[0,22.8,-25],[0,22.8,-34]]])if(!swim(a,t))shutOut.push(n);
    if(swim([-24,14,-10],[0,14,-10],200))thru.push('the side');if(swim([-6,20,0],[-6,12,0],200))thru.push('the deck');if(swim([-1.5,23.3,34.4],[4.6,23.3,34.4],200))thru.push('the chimney');
    // the relic: taken, carried to the workbench, and only then the everlights
    F.G.dev=false;F.G.story=true;LOOT.made.delete('everlight');const q=LOOT.items.find(i=>i.d.t=='relic');q.got=false;q.g.visible=true;
    const r=A.toWorld(...A.relic);put(0,18,-34.6);D.yaw=Math.atan2(D.p.x-r.x,D.p.z-r.z);D.pit=Math.atan2(r.y-D.p.y,2.4);const stay=D.p.clone();for(let i=0;i<30;i++){D.p.copy(stay);D.v.set(0,0,0);F.G.air=99;F.step(1/30)}
    const label=LOOT.label(),hum=MAGPIE.hum(),k0=MAGPIE.known('everin');if(label)LOOT.open();go(.5);const k1=MAGPIE.known('everin'),goal=MAGPIE.goal();NEEDS.bench();const k2=MAGPIE.known('everin'),kept=JSON.stringify(LOOT.dump()).includes('everlight');
    const e={t:'everin',x:0,y:0,z:0};base.it.push(e);const lit=EVERLIGHT.near({x:2,y:1.6,z:2})&&!EVERLIGHT.near({x:30,y:1.6,z:2});base.it.pop();
    const n1=lights();LOOT.load(was);Object.assign(F.G.res,res);F.G.story=story;F.G.dev=dev;MAGPIE.go();go(1);
    return{frames,worst:Math.round(worst),fail:!MAGPIE.made?'the ship was never finished':!shut?'the shortcut shows outside dev mode':!open?'no shortcut in dev mode':Math.hypot(at[0]-66,at[2]-58)>8?'the shortcut went to '+at:shutOut.length?'could not swim into '+shutOut:thru.length?'swam through '+thru:label!='Take the relic'?'could not take the relic, only '+label:hum>10?'the relic does not hum':k0||k1?'everlights before the workbench':!goal?'no hint to carry the relic home':!k2||!kept?'the workbench did not open the everlights':!lit?'an everlight lights the wrong rooms':n1!=n0?'the number of lights changed':0}`);
  // the sunken harbor: made a little at a time, a way into every kind of room, the giant and the ships, and walls that hold
  // her story: PAM's words are the words in the log, the first book you reach is part one, nothing is said over anything else, and a pause only delays it
  await run('galleon story',`const was=F.dump(),A=GALLEON,vox=document.getElementById('vox'),L=[1,2].map(i=>PLACES.items.find(q=>q.log==i)),R=LOOT.items.find(q=>q.d.t=='relic');
    const bad=[],want=(ok,s)=>{if(!ok)bad.push(s)},heard=[];let last='';
    const stay=(p,sec)=>{const a=A.toWorld(...p);for(let i=0;i<sec*10;i++){D.p.copy(a);D.v.set(0,0,0);F.G.air=99;F.step(.1);const t=vox.hidden?'':vox.lastChild.textContent;if(t&&t!=last)heard.push(t);last=t}};
    [1,2].forEach(i=>want(L[i-1].txt.slice(1,-1)==LINES['magpielog'+i][0],'PAM does not read what log '+i+' says'));
    A.logs.forEach((q,i)=>want(!A.solid(...A.toWorld(q[0],q[1]+.4,q[2]).toArray())&&A.indoors(q[0],q[1]+.4,q[2]),'log '+(i+1)+' cannot be reached'));
    D.in=D.boat=D.dry=false;D.on=true;F.G.dev=false;F.G.story=true;F.G.said={};L.forEach(q=>{q.got=false;q.m.visible=true});R.got=false;VOICE.reset();
    for(let i=0;i<60&&!VOICE.text;i++)stay([0,7,-2],1);VOICE.hush();last='';stay([2,17.7,-30],3);want(L[0].got&&!L[1].got,'the first book found is not the first part');
    stay([0,17.9,-34],40);want(heard.indexOf(LINES.magpiefound[0])==heard.indexOf(LINES.magpielog1[0])-1&&heard.length>2&&!heard.some(t=>t==LINES.magpielog2[0]||t==LINES.magpiehum[0]),'before the second log: '+heard);
    const far=MAGPIE.hum();stay([3,17.7,-23],2);want(L[1].got,'the second log was not found');stay([0,17.9,-34],45);
    const S=heard.filter(t=>['magpie','magpielog1','magpielog2','magpiehum'].some(n=>LINES[n][0]==t));
    want(S.join()==[LINES.magpie[0],LINES.magpie[0],LINES.magpielog1[0],LINES.magpielog2[0],LINES.magpiehum[0]].join(),'told in the wrong order: '+S.map(t=>t.slice(0,30)));
    want(MAGPIE.follow()&&MAGPIE.hum()<far*.7,'the humming does not swell');want(F.dump().said.magpiehum&&F.dump().pl.got.includes('galleon5'),'the story is not saved');
    // the storm: not a word with 4 artifacts, a guess with 5, the crew with 8, and no guess once the log has told it
    {const C=TECH.count,T0=TECH.tree;let n=4;TECH.count=()=>n;TECH.tree=()=>true;try{const told=s=>!!F.G.said[s],begin=s=>{F.G.said=s;VOICE.reset()};L.forEach(q=>{q.got=false});
      begin({magpie:1});stay([0,7,-2],12);want(!told('magpiestorm'),'the storm after 4 artifacts');n=5;stay([0,7,-2],12);want(told('magpiestorm')&&!told('magpiesouls'),'5 artifacts: '+Object.keys(F.G.said));n=8;stay([0,7,-2],25);want(told('magpiesouls'),'nothing after 8 artifacts');
      last='';heard.length=0;begin({magpie:1,magpielog1:1,magpielog2:1,magpiehum:1});n=5;stay([0,7,-2],12);want(told('magpiestorm')&&!heard.includes(LINES.magpiestorm[0]),'she guesses what the log said')}finally{TECH.count=C;TECH.tree=T0}}
    F.load(was);VOICE.reset();return{heard:heard.length,fail:bad.length?bad.join('; '):0}`);
  // the carrier's story: a piece for so many artifacts found, always in the same order, the log wherever you find it, and the end only when all is found and you leave
  await run('carrier story',`const was=F.dump(),A=CARRIER,vox=document.getElementById('vox'),N=[1,2,3,4,5,6,7].map(i=>'fleet'+i),T=LOOT.items.filter(q=>q.where=='wreck'&&q.d.t=='part'),bad=[],want=(ok,s)=>{if(!ok)bad.push(s)};
    const book=PLACES.items.find(q=>q.site.t=='wreck'&&q.log==1),stone=T.find(q=>q.d.name=='Warm stone'),rest=T.filter(q=>q!=stone);let heard=[],last='';
    const stay=(p,sec)=>{const a=A.toWorld(...p);for(let i=0;i<sec*10;i++){D.p.copy(a);D.v.set(0,0,0);F.G.air=99;F.step(.1);const t=vox.hidden?'':vox.lastChild.textContent;if(t&&t!=last){const n=[...N,'fleetfound','fleetlog'].find(n=>LINES[n][0]==t);if(n)heard.push(n)}last=t}};
    const fresh=()=>{D.in=D.boat=D.dry=false;D.on=true;F.G.dev=false;F.G.story=true;F.G.said={};T.forEach(q=>q.got=false);book.got=false;book.m.visible=true;VOICE.reset();heard=[];last=''},has=n=>rest.forEach((q,i)=>q.got=i<n),upto=n=>N.slice(0,n).join();
    want(book.txt.slice(1,-1)==LINES.fleetlog[0],'PAM does not read what the log says');want(T.filter(q=>q.d.note).length==5,'notes on the artifacts');
    fresh();stay([-14.5,22,9],15);want(!heard.length,'before anything is found: '+heard);has(1);stay([-14.5,22,9],12);want(heard.join()=='fleet1','one found: '+heard);has(2);stay([-14.5,22,9],40);want(heard.join()==upto(3),'two found: '+heard);
    stay([-14.6,28.4,7.4],30);want(heard.splice(3).join()=='fleetfound,fleetlog'&&book.got,'the log is not read');has(4);stay([0,3.5,36.5],15);want(heard.length==3,'the stone before it is found: '+heard);
    stone.got=true;stay([0,3.5,36.5],25);want(heard.join()==upto(4),'with the stone: '+heard);has(7);stay([14,6,7],45);want(heard.join()==upto(6),'eight found: '+heard);
    stay([90,20,0],20);want(heard.length==6,'the end with things still to find');T.forEach(q=>q.got=true);stay([90,20,0],20);want(heard.join()==N.join(),'leaving: '+heard);want(F.dump().said.fleet7,'the story is not saved');
    F.load(was);VOICE.reset();return{fail:bad.length?bad.join('; '):0}`);
  // the wreckage on the sand: the way in is free, big things are solid, and all of it lies where nobody can build
  await run('galleon wreckage',`const was=F.dump(),A=GALLEON,P=A.PLAN,W=(a,y,b)=>{const c=Math.cos(P.ry),s=Math.sin(P.ry);return[P.at[0]+a*c+b*s,P.y+y,P.at[1]-a*s+b*c]},bad=[];
    D.on=true;D.in=false;const q=W(70,8,-4);D.p.set(...q);F.G.air=99;MAGPIE.now=true;for(let i=0;i<400&&!MAGPIE.made;i++)MAGPIE.step(.05,i);if(!MAGPIE.made)bad.push('not made');
    let n=0;for(let i=1;i<FLOTSAM.PATH.length;i++)for(let t=0;t<1;t+=.04){const[a,b]=FLOTSAM.PATH[i-1],[c,d]=FLOTSAM.PATH[i],x=a+(c-a)*t,z=b+(d-b)*t;for(const[u,v,w]of[[0,0,0],[.45,0,0],[-.45,0,0],[0,.45,0],[0,-.45,0],[0,0,.45],[0,0,-.45]]){n++;const s=W(x+u,3.2+v,z+w);if(solidAt(...s))bad.push('in the way at '+[x,z].map(v=>v.toFixed(1)))}}
    for(const[k,a,y,b]of[['chest',53,1.2,-7.6],['boat',49,.8,-15],['mast',39.2,1.1,-33]])if(!solidAt(...W(a,y,b)))bad.push('you swim through the '+k);
    const names=['wave','rowing boat','fallen mast','chain','cannons','cargo','planks out'],v=new THREE.Vector3;let far=0;
    for(const k of names){const m=MAGPIE.pieces.find(p=>p.m.name==k)?.m;if(!m){bad.push('no '+k);continue}m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);far=Math.max(far,Math.hypot(v.x-P.at[0],v.z-P.at[1]))}}
    if(!(far<60.5))bad.push('it reaches '+far+' m out');F.load(was);if(bad.length)throw Error([...new Set(bad)].join(', '));return{n,far}`);
  await run('harbor',`const A=HARBOR,P=A.PLAN,b={get hidden(){return TRAVEL.el.hidden},click(){TRAVEL.el.querySelector('[data-t=harbor]').click()}},lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),dev=F.G.dev;
    const V=(x,y,z)=>{const[a,b]=A.toWorld(x,z);return new THREE.Vector3(a,y+P.y,b)},of=(Q,q)=>{const[a,b]=Q?Q.to(q[0],q[2]):[q[0],q[2]];return V(a,q[1]+(Q?Q.y:0),b)};
    let frames=0,worst=0;while(!PORT.made&&frames++<4000){D.on=true;D.in=false;D.p.copy(V(0,30,170));D.v.set(0,0,0);F.G.air=99;F.cam.position.copy(D.p);const t=performance.now();PORT.step(1/60,frames/60);worst=Math.max(worst,performance.now()-t)}
    F.G.dev=false;WILDS.toggle(true);const shut=b.hidden;F.G.dev=true;WILDS.toggle(true);const open=!b.hidden;b.click();F.G.dev=dev;go(1);const at=A.toLocal(D.p.x,D.p.z);
    const swim=(Q,path,n=170)=>{D.on=true;D.in=false;D.p.copy(of(Q,path[0]));D.v.set(0,0,0);let near=99;
      for(const t of path.slice(1)){const q=of(Q,t);near=99;for(let i=0;i<n&&near>1;i++){const x=q.x-D.p.x,y=q.y-D.p.y,z=q.z-D.p.z;near=Math.hypot(x,y,z);D.yaw=Math.atan2(-x,-z);D.pit=Math.atan2(y,Math.hypot(x,z));F.keys.KeyW=1;F.G.air=99;F.step(1/30)}if(near>1)break}
      F.keys.KeyW=0;return near<=1};
    const g=(...q)=>COLOSSUS.at(...q),fr=q=>ATLANTIS.kit.frame(q.x,q.z,P.high,q.a+Math.PI),door=[[0,2,4],[0,2.3,-3],[0,2.6,-6]],hold=OLDSHIPS.inHold(0),tall=A.HOUSES.find(q=>q.tall),low=A.HOUSES.find(q=>!q.tall);
    const shutOut=[],thru=[];
    for(const[n,Q,p]of[['the bar',A.shopAt('tavern'),door],['the statue shop',A.shopAt('statues'),door],['a home',A.HOMES.find(q=>q.home).F,door],['a small house',fr(low),[[0,2,8],[0,2.2,0]]],['upstairs in a tall house',fr(tall),[[0,2,8],[.5,2.4,0],[2.2,3,-2],[2.2,7.6,-2],[0,7.4,0]]],
      ['the hall of departures',A.HALL,[[0,3,4],[0,3,-12],[3,3,-26]]],['the harbor master upstairs',A.MASTER,[[0,2,4],[0,2.6,-3],[-2,3,-10],[-4,3.4,-10],[-4,5.4,-6],[-4,7.6,-4.2],[1.5,7.6,-2.5],[4,7.6,-3.5],[4,10.6,-7],[4,13,-7.4],[0,13,-6]]],
      ['the lighthouse, to the top',PHAROS.F,[[0,3,14],[0,3,3],[0,10,0],[0,17,0],[0,24,0],[0,30,0]]],['the ship sheds',OLDSHIPS.SH,[[0,4,-12],[0,4,-2]]],['the hold of a trader',null,[[hold.x,hold.y+9,hold.z],[hold.x,hold.y+.6,hold.z]]],
      ['the giant, up to his eyes',null,[g(.06,5.55,1.1),g(.06,5.5,0),g(0,6.4,0),g(0,7.4,.05)]],['the back of the giant',null,[g(-.12,4.95,-1.1),g(-.12,4.95,-.2),g(0,5.2,0),g(.06,5.55,1.1)]]])if(!swim(Q,p))shutOut.push(n);
    for(const[n,Q,p]of[['the quay wall',null,[[0,3,-40],[0,3,-56]]],['the lighthouse wall',PHAROS.F,[[13,4.5,0],[4,4.5,0]]],['the giant',null,[g(-1.1,5.6,-.9),g(-.1,5.8,0)]],['the wall of the hall',A.HALL,[[18,2,-11.5],[8,2,-11.5]]]])if(swim(Q,p,110))thru.push(n);
    const buried=LOOT.items.filter(q=>q.where=='harbor'&&(solidAt(q.x,q.y,q.z)||!q.spin.children.length)).map(q=>q.d.name),n1=lights();PORT.go();go(1);
    return{frames,worst:Math.round(worst),fail:!PORT.made?'the harbor was never finished':!shut?'the shortcut shows outside dev mode':!open?'no shortcut in dev mode':Math.hypot(at[0]+10,at[1]-152)>8?'the shortcut went to '+at:shutOut.length?'could not swim into '+shutOut:thru.length?'swam through '+thru:buried.length?'in a wall or without a shape: '+buried:n1!=n0?'the number of lights changed':0}`);
  // the broken city on the hills behind the harbor: a way into every house and temple, and houses that stand on the ground
  await run('harbor city',`const A=HARBOR,V=VILLAGE,Q=QUARTERS,fr=ATLANTIS.kit.frame,bad=[],B=(f,x,y,z)=>{const[a,b]=f.to(x,z),[X,Z]=A.toWorld(a,b);return V.ground(a,b)>y+f.y-.2||solidAt(X,y+f.y+A.PLAN.y,Z)};
    for(const q of V.HOUSES){if(q.over)continue;const f=fr(q.x,q.z,q.y,q.ry);for(let z=1.8;z>-.8;z-=.4)if(B(f,-.9,1.3,q.d/2+z)){bad.push('house '+q.i);break}for(const a of[-1,1])for(const b of[-1,1])if(V.ground(...f.to(a*q.w/2,b*q.d/2))<q.y-(q.deep||3.2))bad.push('house '+q.i+' floats')}
    const line=(n,f,a,b)=>{for(let t=0;t<=1.001;t+=.04)if(B(f,...a.map((v,i)=>v+(b[i]-v)*t))){bad.push(n);break}};
    line('Eshmun',Q.ESHMUN,[0,2,13],[0,2,-2.5]);line('Helios',Q.HELIOS,[0,2,16],[0,2,0]);line('the Serapeum',Q.SERAPIS,[0,2,26],[0,3.6,-8]);line('the smaller library, by the crack',Q.SERAPIS,[-25,-3.6,.5],[-18,-3.6,.5]);line('the smaller library, by the stairs',Q.SERAPIS,[13.5,3,-15.5],[13.5,-2.2,-10]);line('the theater',Q.THEATER,[0,2,4],[0,9,-17]);
    const sandy=V.HOUSES.filter(q=>!q.over&&[-.8,0,.8].some(x=>[-.8,0,.8].some(z=>V.ground(...ATLANTIS.kit.frame(q.x,q.z,q.y,q.ry).to(x*q.w/2,z*q.d/2))>q.y+.1))).map(q=>q.i);
    return{houses:V.HOUSES.length,fail:V.HOUSES.length<110?'only '+V.HOUSES.length+' houses':V.HOUSES.some(q=>q.n>3)?'a house of more than 3 floors':sandy.length?'sand above the floor in house '+sandy:bad.length?'no way in: '+bad:0}`);
  // the Hanging Gardens: made a little at a time, a way into every room, and walls that hold
  await run('babylon',`const A=BABYLON,P=A.PLAN,lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights();
    const V=(x,y,z)=>{const[a,b]=A.toWorld(x,z);return new THREE.Vector3(a,y+P.y,b)};
    let frames=0,worst=0;while(!EDEN.made&&frames++<6000){D.on=true;D.in=false;D.p.copy(V(0,-10,190));D.v.set(0,0,0);F.G.air=99;F.cam.position.copy(D.p);const t=performance.now();EDEN.step(1/60,frames/60);worst=Math.max(worst,performance.now()-t)}
    const swim=(path,n=170)=>{D.on=true;D.in=false;D.p.copy(V(...path[0]));D.v.set(0,0,0);let near=99;
      for(const t of path.slice(1)){const q=V(...t);near=99;for(let i=0;i<n&&near>1;i++){const x=q.x-D.p.x,y=q.y-D.p.y,z=q.z-D.p.z;near=Math.hypot(x,y,z);D.yaw=Math.atan2(-x,-z);D.pit=Math.atan2(y,Math.hypot(x,z));F.keys.KeyW=1;F.G.air=99;F.step(1/30)}if(near>1)break}
      F.keys.KeyW=0;return near<=1};
    const shutOut=[],thru=[],W=Object.entries({'the gate':[[0,-22,170],[0,-22,140],[0,-20,118]],'the hall':[[0,6,62],[0,6,34],[0,5,8]],'the golden tree':[[5,4,0],[5,4,-11],[0,3.6,-13],[0,3.6,-20],[0,3.6,-27]],
      'the workshop':[[-23.75,3.5,51],[-23.75,3.5,44],[-24,3.5,38]],'the brewery':[[23.75,3.5,51],[23.75,3.5,44],[22.6,3.5,39]],'the screw':[[-27,3.5,34],[-27,3.5,20],[-27,3.5,8]],'the upstairs doors by the screw':[[-26,12,-5],[-26,12,3],[-26,12,13],[-26,12,20]],'the upstairs doors by the seeds':[[26,12,-5],[26,12,3],[26,12,13],[26,12,20]],
      'the balcony to supper':[[0,13,27],[-6.4,12.2,27],[-12,12.2,27],[-20,12.4,27]],'the balcony to the perfume':[[0,13,27],[6.4,12.2,27],[12,12.2,27],[19,12.4,27]],'the workshop from the hall':[[-5,3.6,34],[-12,3.6,34],[-19,3.6,34]],'the brewery from the hall':[[5,3.6,34],[12,3.6,34],[19,3.6,34]],
      'the harbor stair':[[0,-42,290],[0,-38,268],[0,-30,246],[0,-22,222]],'the harbor master':[[-18.8,-39,264],[-18.8,-39,258.5],[-17.5,-39,255]],'the upper floor by the harbor':[[-32.5,-39,264],[-32.5,-39,258.5],[-29,-39,253],[-27.7,-39,251.2],[-27.7,-35,251.2]],
      'the house behind':[[-16,-39,240.6],[-20,-39,240.6],[-24,-39,241.5]],'the other side of the harbor':[[29.6,-39,262],[29.6,-39,257.5],[31,-39,253]],'the small house':[[16,-39,240.4],[20,-39,240.4],[24,-39,241]],
      'the window by the telescope':[[30,12.8,-42],[30,12.8,-37],[30,12.8,-33]],'the seeds':[[27,3.5,20],[27,3.5,14.5],[22,4,12]],
      'the mountains':[[-44,3.5,-24],[-37.6,4,-24]],'the bath':[[44,3.5,-24],[37.6,4,-24]],'supper':[[-22.8,12.4,42],[-22.8,12.4,36],[-22,12.8,30]],'the perfume':[[22.8,12.4,42],[22.8,12.4,36],[22,12.8,30]],
      'the bedroom':[[-44,12.4,-22],[-38,12.4,-22],[-33,12.4,-22]],'the stars':[[44,12.4,-22],[38,12.4,-22],[33,12.4,-22]],'the seedlings':[[-23.5,21.4,32],[-23.5,21.4,24],[-23.5,21.6,18.4]],'the king':[[23.5,21.4,32],[23.5,21.4,24],[22,21.4,12]],
      'the hanging room':[[25,30.4,-6.6],[18,30.4,-6.6],[10,30.4,-6.6]],'the cellar':[[17,-22,90],[17,-21.4,70],[17,-21,45]],'the well':[[0,5,26],[0,-12,26]],'the shaft':[[0,46,-5],[0,31,-5],[0,20,-5]],'the back door':[[0,3.4,-52],[0,3.4,-46],[0,3.4,-38]],'the hanging room in front':[[0,30.2,20],[0,30.2,15],[0,30.2,6]]});
    // no door reaches into the vault of a room: then its wall would hang down into the opening
    for(const d of A.HOLES)if(d.kind=='door')for(const r of Object.values(A.R))if(r.rise&&r.ax!=d.ax&&d.c>r.a&&d.c<r.b&&Math.abs(d.y-r.y)<.1&&[d.a,d.b].some(t=>Math.abs(Math.abs(t-r.c)-r.w)<.03)&&d.h>r.h-r.rise)shutOut.push('a door of '+r.id);
    for(const[x,y,z,n]of[[0,-15,158,'The Ishtar Gate'],[0,-24,190,'The Processional Way'],[24,4,8,'The library of seeds'],[-24,13,-22,"The queen's bedroom"]]){const v=V(x,y,z);if(A.nameAt(v.x,v.y,v.z)!=n)shutOut.push('the name of '+n)}
    for(const[n,p]of W)if(!swim(p))shutOut.push(n);
    for(const q of LOOT.items){const d=Math.hypot(q.x-30,q.z-980);if(d>200&&d<420&&(q.y-H(q.x,q.z)>2.6||q.y<H(q.x,q.z)-.3))thru.push('nothing: '+q.where+' hangs over the lower sea floor')}
    for(const[n,p]of[['the back wall',[[5,-20,-80],[5,-20,-66]]],['the gate tower',[[9.6,-20,172],[9.6,-20,158]]],['the great arch',[[24,20,60],[12,20,50]]]])if(swim(p,110))thru.push(n);
    // the canal carries you all the way round, under every bridge, without a push from you; the reed halls and quiet corners are open; and you can swim out
    const K=CANALPARK,wet=[];{const q=A.loopAt(5);D.on=true;D.in=D.dry=false;D.p.copy(V(q.x,K.TOP+.2,q.z));D.v.set(0,0,0);F.G.air=99;F.step(1/30);let lap=0,was=null,off=0;
      for(let i=0;i<5200;i++){D.v.set(0,0,0);LAZY.step(.1,i*.1);const[x,z]=A.toLocal(D.p.x,D.p.z),b=Math.atan2(x,z-A.LOOP.mid);if(was!=null)lap+=Math.atan2(Math.sin(b-was),Math.cos(b-was));was=b;if(!LAZY.in)off++}
      for(const o of LAZY.boats){D.p.copy(o.m.getWorldPosition(new THREE.Vector3));const c=D.p.clone();D.p.x+=.3;for(let i=0;i<6;i++)LAZY.step(1e-4,520);if(D.p.distanceTo(c)<1.2){wet.push('you can swim through a basket boat');break}}
      if(Math.abs(lap)<6.4)wet.push('went only '+(lap/6.283).toFixed(2)+' times round');if(off)wet.push('washed out of the canal')}
    for(const s of K.HALLS){const p=(d,y)=>{const f=K.at(s,d);return[f.x,A.kit.GL+y,f.z]};if(!swim([p(0,-2.4),p(4,2.6),p(12.5,2.4),p(20,2.2)]))shutOut.push('a reed hall')}
    for(const s of K.BOWERS){const p=(d,y)=>{const f=K.at(s,d);return[f.x,A.kit.GL+y,f.z]};if(!swim([p(8,2.4),p(12,2.4),p(17,2.2)]))shutOut.push('a quiet corner')}
    const buried=LOOT.items.filter(q=>q.where=='babylon'&&(solidAt(q.x,q.y,q.z)||!q.spin.children.length)).map(q=>q.d.name),n1=lights();EDEN.go();go(1);
    return{frames,worst:Math.round(worst),fail:!EDEN.made?'the gardens were never finished':wet.length?'the canal: '+wet:shutOut.length?'could not swim into '+shutOut:thru.length?'swam through '+thru:buried.length?'in a wall or without a shape: '+buried:n1!=n0?'the number of lights changed':0}`);
  // the aircraft carrier: made a little at a time, a way into every room and the submarine, and steel you can't swim through
  await run('carrier',`const A=CARRIER,dev=F.G.dev,lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),at=(q,m)=>m?A.fromSub(...q):A.toWorld(...q);
    const put=(q,m)=>{D.p.copy(at(q,m));D.v.set(0,0,0);F.G.air=99};let frames=0,worst=0;
    put([60,30,60]);while(!FLATTOP.made&&frames++<3000){put([60,30,60]);F.cam.position.copy(D.p);const t=performance.now();FLATTOP.step(1/60,frames/60);worst=Math.max(worst,performance.now()-t)}
    F.G.dev=true;WILDS.toggle(true);TRAVEL.el.querySelector('[data-t=wreck]').click();F.G.dev=dev;go(1);const here=A.toShip(D.p.x,D.p.y,D.p.z);
    const swim=(a,t,m,n=260,ok=1)=>{put(a,m);const q=at(t,m);let near=99;for(let i=0;i<n&&near>ok;i++){const x=q.x-D.p.x,y=q.y-D.p.y,z=q.z-D.p.z;near=Math.hypot(x,y,z);D.yaw=Math.atan2(-x,-z);D.pit=Math.atan2(y,Math.hypot(x,z));F.keys.KeyW=1;F.G.air=99;F.step(1/30)}F.keys.KeyW=0;return near<=ok};
    const shutOut=[],thru=[];
    for(const[n,a,t,m]of[['the boilers',[24,5,5],[2,4.6,4]],['the engines',[0,4,-6],[0,4,-16]],['the magazine',[0,4,8],[0,4,14]],['the stores',[0,4,21],[-.9,4,28]],['the cold room',[0,4,32],[0,4,38]],['the mess',[.5,3,25.2],[.5,8.4,28.4]],['the bunks straight from the stairs',[.5,7.4,30],[0,7.4,40]],['the bunks from the hangar stair',[-7.2,7.4,31.7],[-.6,7.4,32]],['the war room',[-14.2,21.6,4.6],[-14.3,21.6,12.6]],['the far side of the war room',[-17.6,21.6,6],[-17.7,21.6,12]],['the bunks',[0,8,33],[0,8,42]],['the hangar by the lift',[0,26,44],[0,15,44]],['the ready room',[0,14,-51],[0,8.6,-50]],['the passage from the stern stair',[0,8.6,-50],[0,7.9,-46.5]],['the parachute room',[0,7.9,-47],[-2.9,7.9,-46.6]],['the last artifact',[-2.9,7.9,-46.6],[-2.6,7.8,-42.3]],['the tower',[-6,22,4.3],[-15,22,4.3]],['the submarine',[0,.4,-8],[0,.4,2],1],['the submarine bunks',[0,.4,9],[0,.4,21],1],['the hangar up the mess stair',[-7.4,7.5,30.5],[-7.4,12.3,27.6]],['the radio room',[-18.2,21.4,3.4],[-18.2,25.4,5.6]],['the bridge',[-13.8,24.8,3.4],[-13.8,28.6,5.8]],['the cabin',[-16,25,6],[-16,25,0]],['the cabin from outside',[-9,25,-5.5],[-15,25,-5.5]]])if(!swim(a,t,m))shutOut.push(n);
    for(const[n,a,t,m]of[['the side',[-24,8,40],[-4,8,40]],['the flight deck',[8,24,10],[8,14,10]],['the hangar floor',[6,13,-10],[6,7,-10]],['the submarine',[8,0,4],[0,0,4],1],['the mess stair',[-4.6,8.5,28.6],[-10,8.5,28.6]],['the back wall of the radio room',[-18.4,25,4],[-18.4,25,0]]])if(swim(a,t,m,160))thru.push(n);
    // every stair can be used both ways, up and well past the landing (Tyler, Dec 27 2026)
    for(const[n,...P]of[['stores stair',[.5,2.6,24.6],[.5,4.4,26.3],[.5,7.6,28.7],[.5,7.6,31]],['mess stair',[-7.4,7.2,31.6],[-7.4,8.8,29.8],[-7.4,11.8,27.4],[-7.4,11.9,25.4]],['ready room stair',[0,7.2,-50.2],[0,9,-51.9],[0,11.9,-54.1],[2.2,11.9,-54.9]],['plot room stair',[-18.2,21,2.7],[-18.2,22.6,3.6],[-18.2,24.8,5.2],[-17,24.8,8]],['radio room stair',[-13.8,24.4,2.7],[-13.8,26,3.6],[-13.8,28.2,5.2],[-15,28.2,8]],['stair to the top',[-18.2,27.8,2.7],[-18.2,29.4,3.6],[-18.2,31.6,5.2],[-17.6,31.6,9.6]]])
      for(const Q of[P,[...P].reverse()])if(!Q.slice(1).every((q,i)=>swim(i?A.toShip(D.p.x,D.p.y,D.p.z):Q[0],q,0,260,.7)))shutOut.push(n+(Q==P?' up':' down'));
    // the hangar floor reaches both walls, also where the hull is narrower
    for(const s of[-10,10])for(const z of[-53,-40,40,53]){const w=A.toWorld(s,10.2,z);if(!A.solid(w.x,w.y,w.z))thru.push('a gap in the hangar floor at '+[s,z])}
    // floors and walls are thick enough that a diver never ends up inside one (Tyler got stuck in the tower)
    let caught=0;for(let i=0;i<20000;i++){const r=k=>MODELS.hash(i*1.37,k),w=A.toWorld(-19.4+6.8*r(1),20+12*r(2),2+13*r(3));if(!BODY.some(o=>A.solid(w.x+o[0],w.y+o[1],w.z+o[2]))&&BODY.some(o=>[.3,.6].some(k=>A.solid(w.x+o[0]*k,w.y+o[1]*k,w.z+o[2]*k))))caught++}
    // the little drone that takes a find home doesn't go through the hangar's roof
    const b0=F.G.story,q=LOOT.items.find(q=>q.where=='wreck'&&q.d.t=='box'),had=q.got,look={p:new THREE.Vector3(q.x,q.y+2,q.z),fw:new THREE.Vector3(0,-1,0)};let top=-99,in_=0;F.G.story=false;q.got=false;LOOT.update(.01,0,{...look,on:true});LOOT.open();
    const X=F.DEPOT,sent=X.flying.length;for(let i=0;X.flying.length&&i<3000;i++){F.cam.position.set(q.x,q.y+2,q.z);X.step(1/30,i/30);const c=X.flying[0];if(c){const h=A.toShip(c.p.x,c.p.y,c.p.z);if(Math.hypot(c.p.x-q.x,c.p.z-q.z)<6)top=Math.max(top,h[1]);if(A.solid&&A.solid(c.p.x,c.p.y,c.p.z))in_++}}const up=X.flying.length,tr=A.fromSub(0,-.8,26.5);X.send(tr.x,tr.y,tr.z);const out=X.flying[0]&&X.flying[0].p.y-tr.y;X.clear();q.got=had;F.G.story=b0;
    const n1=lights();FLATTOP.go();go(1);
    return{frames,worst:Math.round(worst),caught,top:+top.toFixed(1),fail:!FLATTOP.made?'the ship was never finished':Math.hypot(here[0]-70,here[2]-72)>8?'travel went to '+here:shutOut.length?'could not swim into '+shutOut:thru.length?'swam through '+thru:caught>40?'spots in the tower that trap a diver: '+caught:sent!=1||up||top>19.5||in_>3?'the drone of a find: '+[sent,up,top,in_]:!(out>2)?'a drone is stuck in the submarine: '+out:n1!=n0?'the number of lights changed':0}`);
  // Hearth Hollow, the level place far out: room for a base, its mines, vents and air plants all work, and nothing big stands in the middle
  await run('hollow',`const P=FLATS.L[0],was=F.dump(),wrong=[],want=(ok,s)=>ok||wrong.push(s),lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights();
    F.load({v:1,story:1,time:.45,best:0,b:[],l:[],told:1,boat:1,res:{iron:99,sand:99,copper:99}});F.podOut();go(1);
    const put=(x,y,z)=>{D.p.set(P.x+x,P.y+y,P.z+z);D.v.set(0,0,0);F.G.air=99};put(0,6,20);for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});go(1);
    let lo=99,hi=-99;for(let a=0;a<40;a++)for(let r=0;r<46;r+=5){const y=F.H(P.x+Math.sin(a*.157)*r,P.z+Math.cos(a*.157)*r);lo=Math.min(lo,y);hi=Math.max(hi,y)}want(hi-lo<1.2,'the ground is not level: '+[lo,hi]);
    want(Math.hypot(P.x,P.z)-P.R*1.14>WILDS.CORE,'it changes the ground where old bases stand');want(HOLLOW.list[0].g&&HOLLOW.list[0].g.visible,'no lava');want(/Hollow/.test(document.getElementById('place').textContent),'no name card');
    for(const d of DEPOSITS.L.filter(d=>Math.hypot(d.x-P.x,d.z-P.z)<60))for(const s of d.spots){const w=F.why('mine',s.x,s.z);want(!w,d.k+' is blocked: '+w)}
    for(const v of FLATS.vents)want(!F.why('geo',v.x,v.z),'a vent is blocked: '+F.why('geo',v.x,v.z));
    for(let x=-25;x<=25;x+=5)for(let z=-25;z<=20;z+=5)if(WILDS.tallest(P.x+x,P.z+z,1)>P.y+1.5)want(0,'something stands in the middle at '+[x,z]);
    for(const a of FLATS.air){D.p.set(a.x,P.y+3,a.z);D.v.set(0,0,0);F.step(1/60);want(WILDS.air,'no air at an air plant')}
    put(0,4,10);D.yaw=0;D.pit=-.2;F.step(1/60);F.beginPart('roomL');go(.2);const no=F.bp.bad;F.placePart();F.cancel();want(F.base.m.length==1,'no room fits: '+no);
    want(WILDS.marks().some(m=>m.n==P.name),'not on the map');const n1=lights();put(0,9,-30);D.yaw=Math.PI*.75;D.pit=-.1;go(.5);F.load(was);want(n1==n0,'lights changed');return{fail:wrong.slice(0,5).join(', ')}`);
  // Ember Ridge: lava pools under arches that you can swim through, and that are gone again when you leave
  await run('embers',`const L=EMBERLIFE.big(9),o=L[1],wrong=[],want=(ok,s)=>ok||wrong.push(s),pools=()=>{let n=0;F.scene.traverse(m=>{if(m.parent==F.scene&&m.material==SMOKERS.mLava)n++});return n},lights=()=>{let n=0;F.scene.traverse(q=>{if(q.isLight)n++});return n},n0=lights();
    const to=(x,z)=>{D.p.set(x,F.H(x,z)+4,z);D.v.set(0,0,0);F.G.air=99;for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});go(.3)};
    if(!D.on)F.diveIn();to(-300,520);const a=pools();to(o.x,o.z);const b=pools();want(b>a,'no lava: '+[a,b]);const c=Math.cos(o.turn),s=Math.sin(o.turn);
    D.p.set(o.x-s*9,F.H(o.x,o.z)+4,o.z-c*9);D.v.set(0,0,0);D.yaw=Math.atan2(-s,-c);D.pit=0;F.keys.KeyW=1;let near=99;for(let i=0;i<150;i++){F.G.air=99;F.step(1/30);near=Math.min(near,(D.p.x-o.x)*-s+(D.p.z-o.z)*-c)}F.keys.KeyW=0;want(near<-4,'the arch can not be swum through: '+near);
    to(-300,520);want(pools()==a,'pools are left behind: '+[a,pools()]);want(L.every(q=>!FLATS.near(q.x,q.z)&&WILDS.flatAt(q.x,q.z)<.2),'a pool on building ground');want(lights()==n0,'lights changed');return{a,b,near:+near.toFixed(1),fail:wrong.join(', ')}`);
  // Table Reefs: every kind of big stone is there, solid, off building ground, and the arch can be swum through
  await run('table reefs',`const L=MESALIFE.big(9),wrong=[],want=(ok,s)=>ok||wrong.push(s),n0=(()=>{let n=0;F.scene.traverse(q=>{if(q.isLight)n++});return n})();if(!D.on)F.diveIn();
    const swim=(o,ax,az,d,n)=>{D.p.set(o.x+ax*d,o.y+4,o.z+az*d);D.v.set(0,0,0);for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});D.yaw=Math.atan2(ax,az);D.pit=0;F.keys.KeyW=1;let t=99,r=99;for(let i=0;i<n;i++){F.G.air=99;F.step(1/30);t=Math.min(t,(D.p.x-o.x)*ax+(D.p.z-o.z)*az);r=Math.min(r,Math.hypot(D.p.x-o.x,D.p.z-o.z))}F.keys.KeyW=0;return[t,r]};
    for(const k of['m_arch','m_balance','hoods'])want(L.some(o=>o.kd==k),'none of '+k);want(L.every(o=>!FLATS.near(o.x,o.z)&&WILDS.flatAt(o.x,o.z)<.2),'one stands on building ground');
    const a=L.filter(o=>o.kd=='m_arch').at(-1),b=L.find(o=>o.kd=='m_balance'),thru=swim(a,Math.sin(a.turn),Math.cos(a.turn),9,150)[0],stop=swim(b,1,0,8,90)[1];
    want(thru<-4,'the arch can not be swum through: '+thru);want(stop>.8,'you swim through the balanced stone: '+stop);let n1=0;F.scene.traverse(q=>{if(q.isLight)n1++});want(n1==n0,'lights changed');return{stones:L.length,thru:+thru.toFixed(1),stop:+stop.toFixed(1),fail:wrong.join(', ')}`);
};
