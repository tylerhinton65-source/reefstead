// The sea floor, regions and animals
module.exports=async({p,phone,run,start})=>{
  await start();
  // travelling round the map in dev mode: you end up near the place, in open water, looking at it
  await run('travel',`const dev=F.G.dev,story=F.G.story,wrong=[];F.G.dev=true;const visit=(t,x,z,far)=>{WILDS.toggle(true);const b=TRAVEL.el.querySelector('[data-t='+t+']');if(!b)return wrong.push('no button for '+t);b.click();const d=Math.hypot(D.p.x-x,D.p.z-z);
      if(WILDS.open)wrong.push('the map stayed open');if(d>far)wrong.push(t+' is '+Math.round(d)+' m off');if(blocked(D.p.x,D.p.y,D.p.z)||D.p.y<H(D.p.x,D.p.z)+1)wrong.push(t+': inside something');go(.3);if(D.in||D.dry||!D.on)wrong.push(t+': not swimming')};
    for(const b of PLACES.sites)visit(b.t,b.x,b.z,TYPES[b.t].own?210:TYPES[b.t].r+30);const w=PLACES.sites.find(b=>b.t=='bones'),a=TYPES.bones.arrive;TYPES.bones.arrive={at:[30,14,0],to:[0,4,0]};visit('bones',w.x+30*Math.cos(w.r),w.z-30*Math.sin(w.r),2);TYPES.bones.arrive=a;for(const b of NOOKS.L)visit(b.id,b.x,b.z,70);for(const t in TRAVEL.PARTS_OF){const o=PLACES.sites.find(b=>b.t==TRAVEL.PARTS_OF[t][1]);visit(t,o.x,o.z,350)}for(const t in TRAVEL.DEEPS){TRAVEL.go(t);go(.3);if(!UNDER.deep||UNDER.solid(D.p.x,D.p.y,D.p.z))wrong.push(t+' is not in the caves')}const h=TRAVEL.home();visit('base',h.x,h.z,100);visit('garden',0,0,1400);visit('sand',0,0,1400);visit('vent',0,0,1400);F.G.dev=false;WILDS.toggle(true);if(!TRAVEL.el.hidden)wrong.push('it shows outside dev mode');WILDS.toggle(false);F.G.dev=dev;return{fail:wrong.join(', ')}`);
  await run('surface',`D.p.set(20,60.5,40);D.v.set(0,4,0);go(2);return{air:SURFACE.air,y:+D.p.y.toFixed(1),fail:SURFACE.air?0:'no air at the surface'}`);
  for(const i of[0,1,2])await run('sub '+i,`F.leaveSub();const d=F.city.b.find(b=>b.t=='dock');D.p.set(d.x+12,d.y+8,d.z);const e=F.launch(${i},d);if(!e)return{fail:'could not launch'};F.enterSub(e);F.keys.KeyW=1;const x=e.s.p.clone();go(3);F.keys.KeyW=0;const m=e.s.p.distanceTo(x);return{moved:+m.toFixed(1),act:F.subLabel(),fail:m<.5?'it did not move':0}`);
  // out of the sub before the fade after 'Stand up' is over
  await run('sub quick exit',`window.lastSub=D.sub;F.subAct();F.leaveSub()`);
  await p.waitForTimeout(600);
  await run('sub back aboard',`const dark=document.getElementById('fade').style.opacity;F.enterSub(window.lastSub);return{fail:dark!='0'?'the screen stayed dark':D.sm!='seat'?'not at the helm':0}`);
  await run('stand up',`F.subAct()`);await p.waitForTimeout(600);
  await run('manatee jump',`go(1);const y=()=>F.cam.position.y-D.sub.s.p.y,a=y();F.hop();let top=0;for(let i=0;i<9;i++){F.step(1/30);top=Math.max(top,y()-a)}return{mode:D.sm,top:+top.toFixed(2),fail:D.sm!='walk'||top<.35?'no jump in the Manatee':0}`);
  await run('save',`F.leaveSub();const a=F.dump();F.load(JSON.parse(JSON.stringify(a)));go(.5);const b=F.dump();return{subs:b.subs.length,fail:a.b.length!=b.b.length||a.subs.length!=b.subs.length?'a save did not load back the same':0}`);
  await run('pod',`F.load({v:1,story:1,time:.3,best:0,b:[['pod',0,0,.7,0]],l:[]});go(1);return{fail:D.in?0:'survival did not start in the pod'}`);
  await run('small map in pod',`return{fail:MINI.el.hidden?0:'it shows inside the pod'}`);
  await p.keyboard.press('KeyW');
  await run('walk in pod',`const tap=F.keys.KeyW,b=F.city.b.find(b=>b.t=='pod'),a=D.p.clone();F.step(1/30);const stuck=F.keys.KeyW;F.keys.KeyW=1;go(2);F.keys.KeyW=0;const m=D.p.distanceTo(a),r=Math.hypot(D.p.x-b.x,D.p.z-b.z);return{moved:+m.toFixed(2),fail:!D.in?'walked out through the wall':!tap?'a quick tap was lost':stuck?'W got stuck down':m<.8||r>2?'did not walk to the desk and stop':0}`);
  await run('fish keep out',`const b=F.city.b.find(b=>b.t=='pod'),m=new THREE.Matrix4,v=new THREE.Vector3;let n=0;for(let i=0;i<240;i++){F.step(1/30);for(const s of[...schools,...minnows])if(s.im.visible)for(let j=0;j<s.im.count;j++){s.im.getMatrixAt(j,m);v.setFromMatrixPosition(m);if(m.getMaxScaleOnAxis()>.03&&Math.hypot(v.x-b.x,v.z-b.z)<3&&v.y>b.y+1.5&&v.y<b.y+6)n++}}return{inside:n,fail:n?'fish swam through the pod':0}`);
  await run('whale',`WHALE.come();const W=WHALE,c=F.cam.position;let near=1e9,low=1e9,seen=0,n=0;while(n++<4000){F.step(1/20);near=Math.min(near,W.p.distanceTo(c));low=Math.min(low,W.p.y-F.H(W.p.x,W.p.z));if(W.im.visible)seen++;if(n>50&&W.p.distanceTo(c)>240)break}return{near:Math.round(near),low:+low.toFixed(1),seen,secs:n/20,fail:near>40?'the whale never came close':low<2?'the whale hit the ground':W.im.visible?'the whale never left':0}`);
  await run('swimmers',`const S=SWIMMERS,c=F.cam.position,b=F.city.b.find(b=>b.t=='pod');let near=1e9,low=1e9,inside=0,bad=0;for(let i=0;i<30;i++)F.step(1/30);S.visit();for(let i=0;i<2400;i++){F.step(1/30);if(i%600==599)S.visit();for(const q of[...S.pod.L,...S.sharks]){if(!q.on)continue;if(!isFinite(q.p.x+q.p.y+q.p.z+q.yaw))bad++;if(S.sharks.includes(q))near=Math.min(near,q.p.distanceTo(c));low=Math.min(low,q.p.y-F.H(q.p.x,q.p.z));if(Math.hypot(q.p.x-b.x,q.p.z-b.z)<2.5&&q.p.y>b.y+1.5&&q.p.y<b.y+5)inside++}}return{near:+near.toFixed(1),low:+low.toFixed(1),inside,fail:bad?'a swimmer got lost':near>16?'no shark came by':low<.5?'a swimmer hit the ground':inside?'a swimmer went through the pod':0}`);
  await run('octopus and lionfish',`const was=F.dump(),O=SHY.octo,L=SHY.lion,keep=(x,y,z)=>{D.on=true;D.in=false;D.p.set(x,y,z);D.v.set(0,0,0);F.G.air=99};let bad=0,jet=0,len=0;const y=F.H(18,22)+3;D.pit=0;keep(18,y,22);F.step(1/30);O.near(6);L.near(3);
    const ok=()=>{for(const a of O.pts)for(let i=0;i<a.length;i++)if(!isFinite(a[i]))bad++;for(let i=3;i<O.pts[0].length;i+=3)len=Math.max(len,Math.hypot(O.pts[0][i]-O.pts[0][i-3],O.pts[0][i+1]-O.pts[0][i-2],O.pts[0][i+2]-O.pts[0][i-1]))};
    for(let i=0;i<60;i++){keep(18,y,22);F.step(1/30);ok()}const sat=O.state,at=O.p.clone(),lit=L.im.visible;keep(at.x+1.5,at.y+1,at.z+1.5);for(let i=0;i<360;i++){F.step(1/30);keep(at.x+1.5,at.y+1,at.z+1.5);if(O.state=='jet')jet++;ok()}
    const far=O.p.distanceTo(at);F.load(was);go(.2);return{jet,far:+far.toFixed(1),len:+len.toFixed(2),fail:bad?'an arm was lost':sat!='sit'?'it fled from far away':!jet||far<5?'the octopus did not flee':len>.2?'an arm tore: '+len:!lit?'no lionfish':0}`);
  await run('schools keep out of the mountains',`const was=F.dump(),M=new T.Matrix4,v=new T.Vector3,bad=[];let n=0,small=0;
    for(const[x,z]of[[246,-144],[268,-323],[74,-136]]){let hit=0;
      for(let i=0;i<700;i++){D.on=true;D.in=false;D.p.set(x,F.H(x,z)+7,z);D.v.set(0,0,0);D.pit=0;F.G.air=99;D.yaw=i*.008;cam.updateMatrixWorld();F.step(1/20);if(i<60||i%5)continue;
        for(const s of schools)if(s.im.visible)for(let j=0;j<PERS;j+=3){s.im.getMatrixAt(j,M);v.setFromMatrixPosition(M);n++;if(v.y<F.H(v.x,v.z)||CRAG.solid(v.x,v.y,v.z))hit++}
        for(const L of minnows)if(L.im.visible)for(let j=0;j<L.f.length;j++){L.im.getMatrixAt(j,M);if(M.getMaxScaleOnAxis()<.03)continue;v.setFromMatrixPosition(M);if(CRAG.solid(v.x,v.y,v.z))small++}}
      if(hit)bad.push(hit+' school fish in rock at '+x+', '+z)}
    F.load(was);if(n<3000)bad.push('only '+n+' fish looked at');if(small>150)bad.push(small+' tiny fish in rock');if(bad.length)throw new Error(bad.join('; '));return n+' fish looked at on Ember Ridge and the crest by the boat, none of them in rock'`);
  await run('school fish',`const was=F.dump(),s=schools[5],bad=[],keep=()=>{D.on=true;D.in=false;D.p.set(18,F.H(18,22)+3,22);D.v.set(0,0,0);D.pit=0;F.G.air=99};for(let i=0;i<20;i++){keep();F.step(1/30)}
    for(const q of[...schools,...minnows])for(const g of[q.full,q.best])if(g){if(g.attributes.fi!=q.fi)bad.push('a look without its own strokes');for(const v of g.attributes.position.array)if(!isFinite(v)){bad.push('a broken model');break}}
    const look=d=>{const m=behind(s,5),c=cam.position.clone();cam.position.set(m[0]+d,m[1],m[2]);LEAN.step(9);const g=s.im.geometry;cam.position.copy(c);return g==s.best?'best':g==s.full?'plain':'thin'};
    const out={near:look(4),mid:look(25),far:look(90)};LEAN.step(9);F.load(was);go(.2);if(out.near!=(level>3||!s.best?'plain':'best')||out.mid=='best'||out.far=='best')bad.push('the wrong look');return{...out,level,fail:bad[0]||0}`);
  await run('gathering',`const was=F.dump(),b=PLACES.sites.find(b=>b.t=='arch'),x=b.x+24,z=b.z+14,y=F.H(x,z)+4,keep=()=>{D.on=true;D.in=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0;F.G.air=99};let rolled=0,seen=0;
    for(let i=0;i<240;i++){keep();F.step(1/30)}const on=GATHER.on,near=turtles.filter(m=>Math.hypot(m.position.x-b.x,m.position.z-b.z)<60).length,q=GATHER.roll();
    for(let i=0;i<560&&!rolled;i++){keep();F.step(1/30);if(q&&q.act&&q.act.done)rolled=(i+1)/30}
    GATHER.whale();seen=WHALE.p.distanceTo(D.p);F.load(was);for(let i=0;i<3;i++){D.on=true;D.p.set(18,F.H(18,22)+3,22);F.step(1/30)}
    if(!on||!near||!rolled||seen>130||GATHER.on)throw Error('gathering: '+JSON.stringify({on,near,rolled,seen,off:!GATHER.on}));return{near,rolled,seen}`);
  await run('painted land',`const was=F.dump(),A=PAINTED.A,R=A.room,b=PLACES.sites.find(b=>b.t=='arch'),keep=(x,y,z)=>{D.on=true;D.in=false;D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0};PAINTED.now=true;keep(b.x+24,b.y+6,b.z+14);for(let i=0;i<30;i++){keep(b.x+24,b.y+6,b.z+14);F.step(1/30)}
    const corals=A.garden.filter(q=>A.solid(q.x,q.y+.9*q.s,q.z)&&!['c_table','c_fan'].includes(q.kind)&&q.s>1.2).length;
    // in by the door, through the room and out of the window
    const way=[[-9.5,2.2,-2.1],[-5,2.2,-1.1],[-1.6,2,-.4],[.4,2.3,3],[.9,2.4,6],[1.3,2.6,10]],shut=[];for(let i=0;i<way.length-1;i++)for(let j=0;j<8;j++){const q=way[i].map((v,n)=>mix(v,way[i+1][n],j/8));if(blocked(R.x+q[0],R.y+q[1],R.z+q[2])||F.H(R.x+q[0],R.z+q[2])>R.y)shut.push([i,j])}
    // open water round the arch and along the path that leads through it
    let tight=0;for(let d=-32;d<33;d+=2)for(const w of[-3,0,3])if(Math.abs(d)>5&&A.solid(b.x+Math.sin(b.r)*d+Math.cos(b.r)*w,b.y+4,b.z+Math.cos(b.r)*d-Math.sin(b.r)*w))tight++;
    for(let i=0;i<20;i++){keep(R.x-1.6,R.y+2,R.z-.4);F.step(1/30)}const air=PAINTED.air,made=PAINTED.made;
    // low plants cover the sand (scrub.js), but not the path
    const low=scene.children.filter(o=>/^b_\\w+[^+]$/.test(o.userData.kd||'')).flatMap(o=>Array.from({length:o.instanceMatrix.count},(_,i)=>({x:o.instanceMatrix.array[i*16+12],z:o.instanceMatrix.array[i*16+14]}))),onPath=low.filter(q=>{const x=q.x-b.x,z=q.z-b.z,c=Math.cos(b.r),s=Math.sin(b.r);return Math.abs(x*c-z*s)<3.9&&Math.abs(x*s+z*c)<19}).length;
    const finds=[...LOOT.items.filter(q=>/^arch[23]$/.test(q.key)),...PLACES.items.filter(q=>q.id=='arch2').map(q=>({x:q.m.position.x,y:q.y,z:q.m.position.z}))].filter(q=>A.inRoom(q.x,q.y+.1,q.z)).length;for(let i=0;i<70;i++){keep(18,F.H(18,22)+3,22);F.step(1/30)}F.load(was);
    return{air,finds,garden:A.garden.length,corals,low:low.length,fail:!made?'it was never made':low.length<200?'only '+low.length+' low plants on the sand':onPath?onPath+' low plants on the path':shut.length?'the way through the hideout is shut at '+shut[0]:tight?'a stone stands on the path through the arch':!air?'no air in the hideout':finds!=3?'finds in the wrong place':0}`);
  // rock formations and grass on the way to the galleon (passage.js): solid, on the ground, off the clearings
  await run('passage',`const was=F.dump(),bad=[];for(const o of PASSAGE.SPOTS){D.on=true;D.in=false;D.dry=false;D.v.set(0,0,0);G.air=99;D.p.set(o.x,F.H(o.x,o.z)+9,o.z);for(let i=0;i<12;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});const kd={stack:'p_stack',fins:'p_fin',arch:'c_arch',spires:'c_spire'}[o.w],m=scene.children.filter(q=>q.userData.kd==kd).some(q=>{const a=q.instanceMatrix.array;for(let i=0;i<q.instanceMatrix.count;i++)if(Math.hypot(a[i*16+12]-o.x,a[i*16+14]-o.z)<6&&Math.abs(a[i*16+13]-F.H(a[i*16+12],a[i*16+14]))<2.5)return true;return false});if(!m)bad.push(o.w+' missing at '+Math.round(o.x)+','+Math.round(o.z));if(WILDS.flatAt(o.x,o.z)>.2)bad.push(o.w+' on a clearing')}const s=PASSAGE.SPOTS.find(o=>o.w=='stack'),q=new T.Vector3(s.x,F.H(s.x,s.z)+1,s.z);D.p.set(s.x,q.y+8,s.z);for(let i=0;i<12;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});const p0=q.clone();WILDS.push(q);if(q.distanceTo(p0)<.3)bad.push('you swim through the stone pile');if(PASSAGE.SPOTS.length<8)bad.push('only '+PASSAGE.SPOTS.length);if(!PASSAGE.LAWNS.some(l=>WILDS.grass(l.x,l.z,F.H(l.x,l.z),0)>.5))bad.push('no grass');F.load(was);if(bad.length)throw Error(bad.join('; '))`);
  // giant dunes (dunes.js): only ever lower than the old ground, clearings level, and what stood on the sand in an older save comes down with it.
  // The wreckage on the way to the galleon (wreckage.js): on the sand, off clearings, solid, and gone where somebody builds
  await run('dunes and wreckage',`const was=F.dump(),bad=[],S0=(x,z)=>WILDS.heightSmooth(x,z,0);let deep=0;
    for(let x=-700;x<300;x+=23)for(let z=150;z<1000;z+=23){const d=S0(x,z)-F.H(x,z);deep=Math.max(deep,d);if(d<-1e-6)bad.push('ground went up at '+x+','+z);if(d>.05&&WILDS.flatAt(x,z)>.97)bad.push('a clearing sank at '+x+','+z);if(d>.01&&Math.hypot(x,z)<165)bad.push('home sank at '+x+','+z)}
    if(deep<10)bad.push('no dunes: '+deep);
    const W=WRECKAGE.L;if(W.length<16)bad.push('only '+W.length+' pieces');
    for(const p of W){D.on=true;D.in=false;D.dry=false;D.v.set(0,0,0);G.air=99;D.p.set(p.x,F.H(p.x,p.z)+9,p.z);for(let i=0;i<12;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});cam.position.copy(D.p);WRECKAGE.step(1);
      if(!p.o||!p.o.visible){bad.push(p.id+' missing');continue}if(WILDS.flatAt(p.x,p.z)>.2)bad.push(p.id+' on a clearing');
      const b=p.balls[0].o,q=new T.Vector3(b.x+.05,b.y,b.z),q0=q.clone();WILDS.push(q);if(q.distanceTo(q0)<.1)bad.push(p.id+' lets you through')}
    // a room where the mast stands
    const m=W.find(p=>p.id=='mast'),CE=4,t0=WILDS.taken;WILDS.taken=(x,z,r)=>Math.hypot(x-m.x,z-m.z)<3;cam.position.set(m.x,10,m.z);WRECKAGE.step(1);if(m.o.visible)bad.push('the mast stands in a room');WILDS.taken=t0;WRECKAGE.step(1);
    // an older save with a lamp on the sand, where it is lower now
    let at=null;for(let i=0;i<400&&!at;i++){const u=345+i%90,v=-20+i%41,[x,z]=WRECKAGE.at(u,v);if(S0(x,z)-F.H(x,z)>6)at=[x,z]}
    const s=JSON.parse(JSON.stringify(was)),y0=S0(...at);s.wl={...s.wl,low:2};s.base={m:[],f:[],it:[['capout',at[0],y0,at[1],0,0,0,1,0]],food:0};
    F.load(s);const n=F.dump();if(n.wl.low!=4)bad.push('the save is not marked');const y1=F.base.it[0]?.y;if(!(Math.abs(y1-F.H(...at))<1.6))bad.push('a thing from an older save hangs at '+y1+' over '+F.H(...at));
    F.load(was);go(.2);if(bad.length)throw Error(bad.length+': '+bad.slice(0,6).join('; '));return{deep:+deep.toFixed(1),pieces:W.length}`);
  // the hills of Turtle Meadows (meadow.js): cut out, never piled up; boulders in groups; the thick mountain north-east of the boat
  await run('meadow and mountain',`const was=F.dump(),bad=[],M=(x,z)=>WILDS.regionAt(x,z)?.id=='meadow';let deep=0,n=0,at=null,rocks=0;
    for(let x=-1000;x<700;x+=19)for(let z=-1300;z<0;z+=19){const d=groundDunes(x,z)-F.H(x,z);if(d<-1e-6)bad.push('ground went up at '+x+','+z);if(!M(x,z))continue;n++;deep=Math.max(deep,d);
      if(d>.05&&WILDS.flatAt(x,z)>.97)bad.push('a clearing sank at '+x+','+z);if(d>.01&&Math.hypot(x,z)<165)bad.push('home sank at '+x+','+z);if(d>.01&&Math.hypot(x+104,z+495)<120)bad.push('the yard of bones sank');if(!at&&d>7&&Math.hypot(x,z)<700)at=[x,z]}
    if(deep<9||!at)bad.push('no hills: '+deep);
    for(let i=-25;i<18;i++)for(let j=-33;j<0;j++)for(const q of CRAG.forest(i,j)){if(!/^m/.test(q.id))continue;rocks++;if(WILDS.flatAt(q.x,q.z)>.1)bad.push('a boulder on a clearing');if(q.y>F.H(q.x,q.z))bad.push('a boulder hangs at '+q.x+','+q.z);if(Math.hypot(q.x,q.z)<150)bad.push('a boulder at home')}
    if(rocks<60)bad.push('only '+rocks+' boulders');
    // six metres under its top the mountain is at least seven metres thick, from every side
    const R=CRAG.HOME.find(q=>q.id=='crest');let thick=99;if(!R||R.off)bad.push('no mountain');else{const x0=60,z0=-130,S=Math.sin,C=Math.cos,PI=Math.PI;let top=-99;for(let y=45;y>0;y-=.5)if(CRAG.solid(x0,y,z0)){top=y;break}
      for(let a=0;a<8;a++){let w=0;for(let d=-12;d<=12;d+=.5){const x=x0+S(a*PI/8)*d,z=z0+C(a*PI/8)*d;if(CRAG.solid(x,top-6,z)||F.H(x,z)>top-6)w+=.5}thick=Math.min(thick,w)}if(!(thick>=7))bad.push('the mountain is thin: '+thick+' at '+top)}
    // an older save with a room and a lamp in what is a dale now
    const i=Math.round(at[0]/CE),k=Math.round(at[1]/CE),y0=groundDunes(i*CE,k*CE)+.7,s=JSON.parse(JSON.stringify(was)),lx=i*CE+14;s.wl={...s.wl,low:3};s.base={m:[['hall',i,k,0,y0,0,{}]],f:[],it:[['capout',lx,groundDunes(lx,k*CE),k*CE,0,0,0,1,0]],food:0};
    F.load(s);if(F.dump().wl.low!=4)bad.push('the save is not marked');const m=F.base.m[0],q=F.base.it[0];if(!m||Math.abs(m.y0-y0)>.01)bad.push('the room moved');
    else{const b=new T.Box3().setFromObject(m.g);if(b.min.y>F.H(i*CE,k*CE)+.3)bad.push('the room floats: '+b.min.y+' over '+F.H(i*CE,k*CE))}
    if(!q||Math.abs(q.y-F.H(lx,k*CE))>1.6)bad.push('a lamp hangs');
    F.load(was);go(.2);if(bad.length)throw Error(bad.length+': '+bad.slice(0,6).join('; '));return{deep:+deep.toFixed(1),rocks,thick}`);
  // each region has a coral of its own (newcorals.js), on the ground, and no other region's
  // no coral through a big stone, near or far, and clay jugs that stand still
  await run('stones',`const was=F.dump(),bad=[];let all=0,out=0,room=0;for(const[x,z]of[[190,590],[620,-620],[-420,760]]){D.on=true;D.in=false;D.dry=false;D.v.set(0,0,0);G.air=99;D.p.set(x,F.H(x,z)+12,z);for(let i=0;i<14;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});
    const L=[...STONES.live].filter(c=>c.on&&Math.hypot(c.x-x,c.z-z)<130);for(const c of L){const R=L.filter(o=>Math.abs(o.x-c.x)<45&&Math.abs(o.z-c.z)<45).flatMap(STONES.solids);for(const{a,kd,im}of c.big){const k=kd.replace(/\\+$|fine$/,'');if(!STONES.CROWN[k])continue;for(const e of a){if(e.hid){e.hid==2?room++:out++;continue}all++;if(e.y-F.H(e.x,e.z)<1&&STONES.through(k,e,R))bad.push(k+' in a stone at '+Math.round(e.x)+','+Math.round(e.z))}}}}
    if(!all||!out)bad.push('nothing to look at: '+all+', '+out);if(out>all*.12)bad.push('too many corals left out: '+out+' of '+all);if(room>all*.15)bad.push('too many left out for room: '+room+' of '+all);
    const j=scene.children.filter(o=>/^s_jars/.test(o.userData.kd||''));if(j.some(o=>o.material!=WILDS.kit.matOf('s_jars')))bad.push('the jugs sway');
    F.load(was);go(.2);if(bad.length)throw Error(bad.length+': '+bad.slice(0,5).join('; '));return{all,out,jars:j.length}`);
  await run('new corals',`const was=F.dump(),bad=[],at={sands:[-420,760],kelp:[-900,-60],meadow:[-300,-820],ember:[620,-620],deep:[800,120],mesa:[190,590]},got={};for(const k in at){const kd=NEWCORALS.HOME[k][0];let n=0;for(const dx of[0,-110,110])for(const dz of[0,-110,110]){if(n>9)continue;const x=at[k][0]+dx,z=at[k][1]+dz;D.on=true;D.in=false;D.dry=false;D.v.set(0,0,0);G.air=99;D.p.set(x,F.H(x,z)+6,z);for(let i=0;i<30;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});for(const m of scene.children){if(m.userData.kd!='c_'+kd)continue;const a=m.instanceMatrix.array;for(let i=0;i<m.instanceMatrix.count;i++){const s=Math.hypot(a[i*16],a[i*16+1],a[i*16+2]);if(s<.01)continue;n++;/* far off they stand on the simpler far ground */if(Math.hypot(a[i*16+12]-x,a[i*16+14]-z)<50&&Math.abs(a[i*16+13]-F.H(a[i*16+12],a[i*16+14]))>.5)bad.push(kd+' off the ground')}}}got[k]=n;if(n<4)bad.push('only '+n+' '+kd+' in '+k)}F.load(was);if(bad.length)throw Error(bad.slice(0,4).join('; '));return got`);
  // every region has low plants of its own (bloom.js), on the ground, and none on the lava, in the galleon or in Hearth Hollow
  await run('bloom',`const was=F.dump(),keep=(x,z)=>{D.on=true;D.in=false;D.dry=false;D.p.set(x,F.H(x,z)+4,z);D.v.set(0,0,0);G.air=99},all=()=>scene.children.filter(o=>/^b_\\w+[^+]$/.test(o.userData.kd||'')).flatMap(o=>Array.from({length:o.instanceMatrix.count},(_,i)=>{const m=o.instanceMatrix.array;return{kd:o.userData.kd.slice(2),x:m[i*16+12],y:m[i*16+13],z:m[i*16+14],s:Math.hypot(m[i*16],m[i*16+1],m[i*16+2])}})).filter(q=>q.s>.01);
    const spots={sands:[-200,400],kelp:[-1100,-200],meadow:[-900,-600],ember:[-900,-1000],deep:[400,0],hollow:[360,-346],galleon:PLACES.list.galleon.at},n={},bad=[];
    for(const k in spots){const[x,z]=spots[k];keep(x,z);for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});for(let i=0;i<3;i++){keep(x,z);F.step(1/30)}const L=all(),r=k=='galleon'?55:k=='hollow'?40:100,near=L.filter(q=>Math.hypot(q.x-x,q.z-z)<r);
      if(k=='hollow'||k=='galleon'){if(near.length)bad.push(near.length+' plants in '+k)}else{const own=[...BLOOM.LAND[k].drift,...(BLOOM.LAND[k].sand?.drift||[])].map(d=>d[0]);n[k]=near.filter(q=>own.includes(q.kd)).length;if(n[k]<150)bad.push('only '+n[k]+' in '+k)}
      if(L.some(q=>q.y>F.H(q.x,q.z)+.1))bad.push('a plant hangs in the water in '+k);if(L.some(q=>FLATS.lava(q.x,q.z)<0))bad.push('a plant in the lava')}
    F.load(was);return{...n,fail:bad.join(', ')||0}`);
  await run('atlantis hidden',`const on0=D.on,was=F.dump(),dev=F.G.dev,wrong=[],want=(ok,t)=>{if(!ok)wrong.push(t)},A=ATLANTIS,t=PLACES.sites.find(b=>b.t=='atlantis'),ring=PLACES.sites.find(b=>b.t=='ring');
    const lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),far3=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),go=(s,f)=>{for(let i=0;i<s*30;i++){f&&f();F.G.air=99;F.step(1/30)}},at=(x,y,z)=>()=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0)};
    F.setDev(false);SAVES.fresh({...START_STORY,of:0,gd:undefined});F.podOut();go(.2);want(A.hid&&F.dump().veil==1,'a new game shows the city');
    // over the middle: a garden, and nothing of a city
    const mid=at(t.x+4,-30,t.z+4);mid();for(let i=0;i<60;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});go(2,mid);let n=0;WILDS.each(c=>{for(const L of c.big)for(const o of L.a)if(o.free&&o.s)n++});
    want(n>(${phone}?150:400),'a bare garden: '+n);want(!t.seen&&!RUINS.g.visible&&!RUINS.made&&!A.solid(t.x,-20,t.z)&&!A.calm(t.x,t.z)&&!/Atlantis/.test(DISCORD.line()),'the city gives itself away');
    want(LOOT.items.filter(q=>q.where=='atlantis').every(q=>!q.g.visible)&&!TECH.goal(),'its finds show');want(/hums/.test(why('turbine',t.x+150,t.z))&&!/tlantis/.test(why('turbine',t.x,t.z)),'you can build there: '+why('turbine',t.x+150,t.z));
    // too early the tune only wakes the ring
    const by=at(ring.x,ring.y+12,ring.z),tune=()=>{for(const i of CHIMEKIT.TUNE)CHIMES.ring(i)};go(1,by);tune();go(12,by);want(CHIMES.awake&&A.hid&&!VEIL.on,'the tune came too early');
    for(const l of['galleon','wreck']){TECH.finds(l).forEach(q=>q.got=true);LOOT.made.add('pack-'+l)}GEAR.S.made.add('suit2');go(.1,by);want(VEIL.due()&&/own tune/.test(TECH.next()[0]),'the ring does not call');
    RUINS.now=true;for(let i=0;i<500&&!RUINS.ready;i++)go(.034,by);go(.1,by);want(RUINS.ready&&!RUINS.g.visible,'not ready, or shows');want(/own tune/.test(TECH.hunt()?.[0])&&TECH.hunt()[2],'the tune is not the main objective');tune();go(3,by);want(!VEIL.on&&VEIL.soon,'the scene does not wait for the ring');
    // the scene: you are safe, out of the picture, and back in the same spot
    let w=0;while(!VEIL.on&&w++<200){F.step(1/30)}want(VEIL.on&&FILM.scene,'the tune does nothing');const was1=FILM.was.p.toArray(),yaw1=FILM.was.yaw,air=F.G.air=50,warm=F.G.warm,hp=F.G.hp;keys.KeyW=1;
    while(VEIL.on&&VEIL.T<5)F.step(1/30);const vox=document.getElementById('vox').textContent;want(far3(cam.position,t)<260,'the camera is not at the city');want(F.dump().veil==0,'not saved at once');want(Math.abs(F.dump().p[0]-was1[0])<.1,'saved in the wrong place');want(/rising/.test(document.querySelector('#rise p').textContent),'no words');want(VOICE.mode=='off'||/Atlantis/.test(vox),'PAM says: '+vox);
    w=0;while(VEIL.on&&w++<400)F.step(1/30);keys.KeyW=0;want(Math.hypot(...D.p.toArray().map((v,i)=>v-was1[i]))<.01&&D.yaw==yaw1,'not back in the same spot');want(F.G.air==50&&F.G.warm===warm&&F.G.hp===hp,'the scene costs air, warmth or health');want(w<250,'the scene is long');go(1);want(!FILM.on&&document.getElementById('rise').hidden&&!document.body.classList.contains('film'),'the screen is not clear again');
    want(!VEIL.on&&!A.hid&&RUINS.made&&RUINS.g.visible&&RUINS.sink==0&&t.seen,'the city did not come');want(TECH.target()=='atlantis'&&TECH.signal().x==t.x,'the next goal is not Atlantis');
    // the same tune shows it again and changes nothing
    tune();w=0;while(!VEIL.on&&w++<250)F.step(1/30);want(VEIL.on&&A.hid,'it can not be seen again');while(VEIL.on)F.step(1/30);want(!A.hid&&F.dump().veil==0,'seen again, the city is gone');
    at(t.x+20,0,t.z+60)();for(let i=0;i<60;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:0,fast:true});go(.2);n=0;WILDS.each(c=>{for(const L of c.big)for(const o of L.a)if(o.free&&o.s)n++});want(!n,'corals left in the streets: '+n);want(lights()==n0,'lights '+lights());
    let hit=0;for(let i=0;i<80;i++)if(A.solid(t.x+i-40,-22,t.z))hit++;want(hit,'no walls');F.load(JSON.parse(JSON.stringify(F.dump())));go(.2);want(!A.hid&&F.dump().veil==0,'gone again after loading');
    // who else sees it: dev mode, and games that have been near
    F.load({...START_STORY,of:0});go(.1);want(A.hid,'hidden');F.setDev(true);go(.1);want(!A.hid,'dev mode hides it');F.setDev(false);go(.1);want(A.hid,'shown after dev mode');
    F.load({v:1,story:1,time:.3,b:[],l:[],tree:2,boat:1,pl:{seen:['ring'],got:[]}});go(.1);want(!A.hid,'a game that knew the ring lost the city');F.load({v:1,story:1,time:.3,b:[],l:[],boat:1});go(.1);want(!A.hid&&F.dump().veil==null,'an old game lost the city');
    RUINS.now=false;F.setDev(dev);F.load(was);if(on0&&!D.on)F.go(true);return{fail:wrong.join(', ')}`);
  await run('ring chimes',`WHALE.come();const was=F.dump(),K=CHIMES,b=PLACES.sites.find(b=>b.t=='ring'),c=Math.cos(b.r),s=Math.sin(b.r),W=(x,y,z)=>[b.x+x*c+z*s,b.y+y,b.z-x*s+z*c],Y=PLACES.list.ring.Y;if(D.in)F.podOut();K.now=true;
    const stand=(from,at,n=3)=>{const e=W(...from),t=W(...at),d=t.map((v,i)=>v-e[i]);for(let i=0;i<n;i++){D.on=true;D.in=false;D.dry=false;D.p.set(...e);D.v.set(0,0,0);G.air=99;D.yaw=Math.atan2(-d[0],-d[2]);D.pit=Math.atan2(d[1],Math.hypot(d[0],d[2]));F.step(1/30)}return blocked(...e)};
    K.load({});stand([0,Y+3,15],[0,Y+4,0],20);const labels=[],shut=[];
    // stand before each chime in the wrong order, then in the right one, and use the action button
    const go=i=>{const q=K.A.at[i],k=1-3.6/20,y=q.top+K.A.signAt(q);if(stand([q.x*k,y,q.z*k],[q.x,y,q.z]))shut.push(i);labels.push(subLabel());subAct()};
    go(1);go(0);go(2);go(0);const half=K.right,early=K.awake;for(const i of CHIMEKIT.TUNE.slice(1))go(i);const woke=K.awake;
    let came=1e9;const sung=WHALE.im.visible;for(let i=0;i<1100;i++){stand([0,Y+3,15],[0,Y+4,0],1);came=Math.min(came,WHALE.p.distanceTo(cam.position))}
    stand([0,Y+3.4,4.4],[0,Y+3.4,1.2]);const light=subLabel(),way=[];for(let z=2;z>-13;z-=.5)if(blocked(...W(0,Y+6.6,z)))way.push(z);
    const flute=LOOT.items.find(q=>q.d.id=='flute'),there=flute.g.visible,saved=F.dump().ring;
    for(let i=0;i<70;i++){D.p.set(18,F.H(18,22)+3,22);D.v.set(0,0,0);F.step(1/30)}F.load(was);
    const fail=!K.made?'never made':shut.length?'no room before chime '+shut:labels.some(l=>l!='Ring the chime')?'labels '+labels:half!=1||early?'wrong notes count '+half:!woke?'the tune did not wake it':came>45?'no whale, '+came:light!='Hear the tune'?'the light says '+light:way.length?'the ring is shut at '+way:!there?'no flute':G.story&&saved!=1?'not saved':K.awake!=!!was.ring?'stays awake in another game':'';
    if(fail)throw Error('ring chimes: '+fail);return{came,saved}`);
  await run('bone yard',`const was=F.dump(),K=BONES,A=K.A;if(D.in)F.podOut();K.now=true;const stand=(e,t,n=3)=>{const d=t.map((v,i)=>v-e[i]);for(let i=0;i<n;i++){D.on=true;D.in=false;D.dry=false;D.p.set(...e);D.v.set(0,0,0);G.air=99;D.yaw=Math.atan2(-d[0],-d[2]);D.pit=Math.atan2(d[1],Math.hypot(d[0],d[2]));F.step(1/30)}};
    K.load({});stand([-101,H(-101,-440)+5,-440],[-104,6,-495],20);const h=A.heartAt;
    // through the gate, along her chest and in to the heart
    const way=[A.un(-20,3,1.5),A.un(-15,1.8,.5),A.un(-13,1.7,.6),A.un(-9.4,1.6,1.9),A.un(-6.2,1.7,1.7),A.un(-3.2,2.2,.2)],shut=[];
    for(let i=0;i<way.length-1;i++)for(let j=0;j<8;j++){const q=way[i].map((v,n)=>mix(v,way[i+1][n],j/8));if(blocked(...q)||H(q[0],q[2])>q[1]-.6)shut.push(i)}
    const[gx,gz]=A.GATE;for(let z=gz-6;z<gz+7;z++)if(blocked(gx,H(gx,gz)+3,z))shut.push('gate');
    stand(way[5],h,10);const label=subLabel(),early=K.woken;subAct();const woke=K.woken;let up=0,odd=0;for(let i=0;i<47*20;i++){stand([-101,8,-500],[-108,24,-550],1);F.step(1/30);const q=K.g.children.at(-1);if(q.visible)up=Math.max(up,q.children.filter(m=>m.position.y>H(m.position.x,m.position.z)+8).length);if(q.children.some(m=>!isFinite(m.position.y)))odd++}
    const stuck=K.rising,saved=F.dump().heart,finds=[...LOOT.items.filter(q=>q.key=='bones5'),...PLACES.items.filter(q=>q.id=='bones2').map(q=>({x:q.m.position.x,y:q.y,z:q.m.position.z}))].filter(q=>A.inside(q.x,q.y+.4,q.z)&&!A.solid(q.x,q.y+.3,q.z)).length;
    for(let i=0;i<70;i++){D.p.set(18,F.H(18,22)+3,22);D.v.set(0,0,0);F.step(1/30)}F.load(was);
    const fail=!K.made?'never made':shut.length?'no way through at '+shut[0]:label!='Touch the heart'||early||!woke?'the heart says '+label:up<A.whales.length||odd?'ghosts '+up+', '+odd:stuck?'the ghosts never leave':finds!=2?'finds in the wrong place, '+finds:G.story&&saved!=1?'not saved':'';
    if(fail)throw Error('bone yard: '+fail);return{up,finds,flowers:A.garden.length}`);
  await run('lantern deep',`const was=F.dump(),K=UNDER.K,U=UNDER,O=U.O,lights=()=>{let n=0;F.scene.traverse(o=>{if(o.isLight)n++});return n},n0=lights(),wrong=[],want=(ok,t)=>{if(!ok)wrong.push(t)};if(D.in)F.podOut();U.now=true;G.dev=true;
    const at=(x,y,z)=>{D.on=true;D.in=false;D.dry=false;D.p.copy(U.world(x,y,z));D.v.set(0,0,0);G.air=99;cam.position.copy(D.p);F.step(1/30)};
    for(let i=0;i<9&&!U.made;i++)at(27,-25,0);want(U.made,'never made');want(lights()==n0,'a light was added');
    // trees with their own effect must never be sent to be made plainer: that stopped the whole game on High
    {const lv=level,lite=FARAWAY.lite;let n=0,bad=0;FARAWAY.lite=(m,g,...a)=>{n++;if(!g.attributes.mk||!g.attributes.uv||!g.attributes.color)bad++;return lite(m,g,...a)};
      for(const l of[0,2,3]){setQuality(l);for(const q of[[60,-44,-100],[50,-38,14]])for(let i=0;i<24;i++)at(...q)}
      FARAWAY.lite=lite;setQuality(lv);want(!bad,bad+' of '+n+' shapes can not be made plainer')}
    // shelf plants sit on the wall with all their caps
    {const bad=K.plants.shelf.filter(q=>[-.7,0,.7].some(e=>K.cav(q.p[0]+(q.n.z*(e*.38-.38)-q.n.x*.06)*q.s,q.p[1],q.p[2]-(q.n.x*(e*.38-.38)+q.n.z*.06)*q.s)<-.1));want(K.plants.shelf.length>90&&!bad.length,bad.length+' of '+K.plants.shelf.length+' shelves off the wall')}
    // the ways in and round are open, wide enough for a diver
    for(const[n,L]of Object.entries({shaft:K.SHAFT,gate:K.GATE,dive:K.DIVE,river:K.RIVER,nook:K.NOOK}))for(let i=0;i<L.length-1;i++)for(let j=0;j<=10;j++){const q=[0,1,2].map(v=>L[i][v]+(L[i+1][v]-L[i][v])*j/10);if([[0,0,0],[.7,0,0],[-.7,0,0],[0,0,.7],[0,0,-.7]].some(o=>K.solid(q[0]+o[0],q[1],q[2]+o[2]))){want(0,n+' is shut at '+q.map(v=>v.toFixed(1)));break}}
    // each cavern says its name, and every find hangs in open water or air
    for(const[k,x,y,z]of[['wood',27,-25,0],['vault',121,-51,31],['lake',70,-41,-74]]){at(x,y,z);at(x,y,z);want(U.deep&&U.where==k,'at the '+k+' it says '+U.where)}
    const L=TECH.finds('cave');want(L.length==10,L.length+' seeds');for(const q of L)want(!U.solid(q.x,q.y,q.z)&&U.open(q),(q.d.name||'a seed')+' is inside the rock');
    // air under the biggest cap, and feet on the island
    const a=K.air[0];at(a.x+a.r*.5,a.y+.8,a.z);want(U.air,'no air under the cap');G.dev=false;G.air=5;for(let i=0;i<30;i++)F.step(1/30);want(!G.story||G.air>5,'the air under the cap does not fill the tank');G.dev=true;
    at(80,-34,-102);for(let i=0;i<60;i++)F.step(1/30);want(U.foot&&U.air,'not standing on the island');
    // Noodle comes by herself, and the fish keep to the water
    at(74,-40,-84);const N=DEEPLIFE.noodle;N.next=0;F.step(1/30);want(N.come>0,'Noodle does not come');for(let i=0;i<90;i++)F.step(1/30);want(isFinite(N.p.x),'Noodle is lost');
    for(const q of DEEPLIFE.schools)for(const f of q.f)if(f.on&&!isFinite(f.p.x+f.yaw))want(0,'a fish is lost');
    const saved=F.dump().deep||'';want(!G.story||/lake/.test(saved),'not saved: '+saved);F.load(JSON.parse(JSON.stringify(F.dump())));
    F.load(was);const fail=wrong.join('; ');if(fail)throw Error('lantern deep: '+fail);return{lights:n0,saved}`);
  await run('sea lions and tuna',`const was=F.dump(),x=-15,z=72,y=F.H(x,z)+4,keep=()=>{D.on=true;D.in=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0;D.yaw=0;D.dry=false;F.G.air=99};for(let i=0;i<20;i++){keep();F.step(1/30)} // a moment, so it knows there is no roof here any more
    const q=SEALIFE.hello();let there=0,moved=0,close=99;SEALIFE.run();const last=q.p.clone();for(let i=0;i<500;i++){keep();F.step(1/30);moved=Math.max(moved,q.p.distanceTo(last));last.copy(q.p);close=Math.min(close,q.p.distanceTo(cam.position));if(q.there)there++}
    const tuna=SEALIFE.tunas.lead.on;SEALIFE.run(1);let mahi=0;for(let i=0;i<400;i++){keep();F.step(1/30);if(SEALIFE.mahis.ims[0].im.visible)mahi++}const tangs=LOCALS.near('tang').on;F.load(was);
    if(!there||!tuna||!mahi||!tangs||moved>.9||close<1.2)throw Error('sea life: '+JSON.stringify({there,tuna,mahi,tangs,moved,close}));return{there,moved,close,mahi}`);
  await run('starfish spots',`const L=[];for(const id of['sea5','s_pad','s_urchin'])for(const d of decor)if(d.im.geometry==WILDS.kit.geoOf(id))L.push(...d.L);let two=0,under=0;L.forEach((a,i)=>{for(let j=i+1;j<L.length;j++)if(Math.hypot(a.x-L[j].x,a.y-L[j].y,a.z-L[j].z)<.4)two++;if(a.y<sandAt(a.x,a.z)-.3)under++});const G=NEEDS.grapes.L||NEEDS.grapes,on=L.filter(a=>G.some(g=>Math.hypot(a.x-g.x,a.z-g.z)<.8*g.s)).length;if(L.length<60||two||under||on||!G.length)throw Error('starfish '+[L.length,two,under,on,G.length]);return{n:L.length,two,under,on}`);
  // the sea otters over the Tall Kelp: at the surface, paw in paw, and the diver comes down to you and goes home. The moray comes out of
  // each of its homes to look at you, and backs in when you are too close
  await run('sea otters and the moray',`const was=F.dump(),O=OTTERS,S=O.SITE,at=(x,y,z)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);F.G.air=99;F.step(1/30)},out={};let bad='';
    F.go(true);F.podOut&&F.podOut();O.hold();for(let i=0;i<150;i++)at(S.x+3,61,S.z+4);
    if(!O.held)bad+=' no hands held';for(const q of O.L)if(!q.diving&&Math.abs(q.p.y-SURFACE.level(q.p.x,q.p.z,U.uT.value))>1.5)bad+=' otter off the water';
    if(!O.mats.visible)bad+=' no kelp';
    if(!coarse){const q=O.dive();let low=99,back=0;for(let i=0;i<1500;i++){at(S.x+3,48,S.z+4);low=Math.min(low,q.p.distanceTo(D.p));if(!q.diving){back=i;break}}out.low=+low.toFixed(1);out.back=back;if(low>6)bad+=' the diver stays away';if(!back)bad+=' the diver never goes home'}
    for(let i=0;i<4;i++)at(18,20,22);if(O.on||O.sets.some(k=>k&&k.body.count))bad+=' otters drawn far away';
    for(const h of MORAYS.HOMES){const n=MORAYS.near(h.id,3.5);for(let i=0;i<120;i++){at(n.x,n.y,n.z);D.yaw=n.yaw}
      const far=MORAYS.E.out;if(MORAYS.E.home!=h||far<.8)bad+=' no moray in the '+h.id;if(!MORAYS.sets.some(k=>k&&k.body.visible))bad+=' moray not drawn at the '+h.id;
      if(solidAt(h.p.x+h.out.x*.6,h.p.y+h.out.y*.6,h.p.z+h.out.z*.6))bad+=' the '+h.id+' is in a wall';
      const c=MORAYS.near(h.id,1);for(let i=0;i<45;i++)at(c.x,c.y,c.z);out[h.id]=[+far.toFixed(2),+MORAYS.E.out.toFixed(2)];if(MORAYS.E.out>.5)bad+=' the moray is not shy'}
    F.load(was);return{...out,fail:bad||0}`);
  // rays never turn over, the stingray rests in the sand and glides off when you come close, the parrotfish pecks, and the two big ones come,
  // show themselves and leave without swimming into you
  await run('seagulls',`const was=F.dump(),out={},bad=[],X=60,Z=60,at=(y,yaw=0)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(X,y,Z);D.v.set(0,0,0);D.pit=0;D.yaw=yaw;F.G.air=99;F.step(1/30)};
    F.go(true);F.podOut&&F.podOut();city.time=.42;for(let i=0;i<40;i++)at(62.7);const all=k=>GULLS.sets.reduce((n,o)=>n+(o?o[k].count:0),0);
    out.fly=all('body');out.rest=GULLS.resting.map(q=>q.mode).join();if(out.fly<3)bad.push('no seagulls over you');if(all('inL')!=all('outR')||all('head')!=all('body')+all('sit'))bad.push('a seagull lost a part');
    let min=99,fall=0;for(let i=0;i<900;i++){at(62.7);for(const q of GULLS.flock.slice(0,4)){min=Math.min(min,q.p.distanceTo(cam.position));if(!(q.p.y>SURFACE.level(q.p.x,q.p.z,U.uT.value)+.1))fall++}}out.near=+min.toFixed(1);out.wet=fall;if(fall)bad.push('a seagull flies into the water');if(!(min>1.2))bad.push('a seagull flies into you');
    const q=GULLS.near(8);at(62.7);if(q.mode!='sit'||!all('sit'))bad.push('none sits on the water');const n=GULLS.near(2);at(62.7);for(let i=0;i<40;i++)at(62.7);out.off=n.mode;if(n.mode!='off'||n.p.distanceTo(cam.position)<3)bad.push('it does not fly off');
    let back='';for(let i=0;i<2400&&back!='sit';i++){at(62.7,i*.01);back=n.mode}out.back=back;if(back!='sit')bad.push('it never lands again');
    for(let i=0;i<5;i++)at(30);if(all('body')+all('sit'))bad.push('seagulls drawn in the deep');F.load(was);return{...out,fail:bad.join('; ')||0}`);
  await run('killer whales',`const was=F.dump(),out={},bad=[],X=-470,Z=790,at=y=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(X,y,Z);D.v.set(0,0,0);D.pit=0;const q=ORCAS.L[0];D.yaw=Math.atan2(X-q.p.x,Z-q.p.z);F.G.air=99;F.step(1/30)};
    F.go(true);F.podOut&&F.podOut();city.time=.42;const deep=F.H(X,Z)+12;for(let i=0;i<20;i++)at(deep);let near=99,wrong=0,shown=0,i=0;const look=()=>{for(const q of ORCAS.L){if(!q.on&&q.on!==undefined)continue;if(!isFinite(q.p.x+q.at3.y+q.yaw))wrong++}if(ORCAS.on)near=Math.min(near,...ORCAS.L.map(q=>q.at3.distanceTo(cam.position)))};
    ORCAS.run(40);for(;i<4500&&ORCAS.on;i++){at(deep);look();if(ORCAS.sets.some(o=>o&&Object.values(o).some(m=>m.visible)))shown++}out.under=[i,+near.toFixed(1),shown];if(!shown)bad.push('nobody saw them');if(ORCAS.on)bad.push('they never leave');if(near<2.4)bad.push('one swims into you');
    ORCAS.run(34);let grown=0,pace=0,was1=0;const calf=ORCAS.L.find(q=>q.calf);for(i=0;i<420;i++){at(62.9);if(i==200)calf.spin=.001;if(ORCAS.L.some(q=>q.spin&&!q.calf))grown++;pace=Math.max(pace,calf.spin-was1);was1=calf.spin}if(grown)bad.push('a grown one rolls');if(!pace||pace>.01)bad.push('the calf rolls too fast or never');for(const a of ['jump','spy']){let q=null,top=-9;for(i=0;i<900&&!q;i++){at(62.9);q=ORCAS.act(a)}if(!q){bad.push('none does '+a);continue}for(i=0;i<400&&q.act;i++){at(62.9);look();top=Math.max(top,q.at3.y-SURFACE.level(q.p.x,q.p.z,U.uT.value))}out[a]=+top.toFixed(1);if(!(top>(a=='jump'?.8:-2.5)))bad.push(a+' stays down')}
    if(wrong)bad.push('lost');ORCAS.away(99);F.load(was);return{...out,fail:bad.join('; ')||0}`);
  await run('manatees',`const was=F.dump(),out={},bad=[],S=MANATEES.SITE,X=S.x+5,Z=S.z+6,Y=F.H(X,Z)+2.5,at=()=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(X,Y,Z);D.v.set(0,0,0);D.pit=0;D.yaw=Math.atan2(X-S.x,Z-S.z);F.G.air=99;F.step(1/30)};
    F.go(true);F.podOut&&F.podOut();let low=9,near=99,wrong=0,roll=0;for(let i=0;i<60;i++)at();if(!MANATEES.on)bad.push('nobody grazes there');const q=MANATEES.greet(MANATEES.L[0]);
    for(let i=0;i<1500;i++){at();roll=Math.max(roll,q.roll);for(const o of MANATEES.L){if(!isFinite(o.p.x+o.p.y+o.yaw+o.roll))wrong++;low=Math.min(low,o.p.y-F.H(o.p.x,o.p.z));near=Math.min(near,o.p.distanceTo(cam.position))}}
    Object.assign(out,{low:+low.toFixed(2),near:+near.toFixed(1),roll:+roll.toFixed(1)});if(wrong)bad.push('lost');if(low<.05)bad.push('one is in the ground');if(near<.9)bad.push('one swims into you');if(roll<2)bad.push('no belly rub');F.load(was);return{...out,fail:bad.join('; ')||0}`);
  await run('stingrays and big fish',`const was=F.dump(),out={},at=(x,y,z)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0;F.G.air=99;F.step(1/30)};let bad='';
    F.go(true);F.podOut&&F.podOut();const X=18,Z=22,Y=F.H(X,Z)+12;let tip=0;for(let i=0;i<30;i++)at(X,Y,Z);
    const s=STINGRAYS.near(),y0=s.p.y;for(let i=0;i<30;i++)at(X,Y-9,Z);out.rest=+(s.p.y-F.H(s.p.x,s.p.z)).toFixed(2);if(s.up||Math.abs(out.rest)>.4)bad+=' the stingray does not rest on the sand '+out.rest;
    const g=STINGRAYS.near(true);let high=0;for(let i=0;i<60;i++){at(X,Y-9,Z);high=Math.max(high,g.p.y-F.H(g.p.x,g.p.z))}out.glide=+high.toFixed(2);if(!(g.up>.5))bad+=' the stingray does not glide';if(high>4)bad+=' the stingray flies';
    const f=LOCALS.near('parrot',3).f;let nod=0;for(let i=0;i<400;i++){at(X,F.H(X,Z)+3,Z);nod=Math.max(nod,f[0].nod,f[1].nod)}out.nod=+nod.toFixed(2);if(nod<.3)bad+=' the parrotfish does not nibble';
    WHALE.come(60);for(const id of ['sail','sword','sun']){const q=BIGFISH.run(id,18);let near=99,up=0,shown=0,i=0;for(;i<3600&&q.on;i++){D.yaw=Math.atan2(X-q.p.x,Z-q.p.z);at(X,Y,Z);near=Math.min(near,q.p.distanceTo(D.p));up=Math.max(up,q.up);if(q.ims.body.visible)shown++;if(i>30&&[...q.ims.body.instanceMatrix.array].some(n=>n!==n))bad+=' '+id+' is lost';for(const m of rays)tip=Math.max(tip,Math.abs(m.rotation.x))}
      out[id]=[i,+near.toFixed(1),+up.toFixed(1),shown];if(near<1.6)bad+=' '+id+' swims into you';if(!shown)bad+=' no '+id;if(q.on)bad+=' '+id+' never leaves';if(id=='sail'&&up<.8)bad+=' the sail stays down'}
    if(tip>.6)bad+=' a ray turned over';F.load(was);return{...out,fail:bad||0}`);
  await run('anemones',`const was=F.dump(),A=ANEMONES,out={},bad=[],keep=(x,y,z,a)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=-.2;D.yaw=Math.atan2(x-a.x,z-a.z);F.G.air=99;F.step(1/30)};
    F.go(true);F.podOut&&F.podOut();const a=A.nearest(0,0);if(!a)throw Error('no anemone near the start');out.home=Math.round(Math.hypot(a.x,a.z));if(out.home>60)bad.push('far from the start');
    for(let i=0;i<40;i++)keep(a.x+5,a.y+2.5,a.z+5,a);if(!A.arms.flat().some(m=>m&&m.n)||!A.clowns.some(m=>m&&m.n))bad.push('nothing to see');if(minnows[0].im.visible)bad.push('clownfish roam about');
    let outside=0,stray=0;for(let i=0;i<900;i++){keep(a.x+5,a.y+2.5,a.z+5,a);for(const f of a.f){if(!isFinite(f.p.x+f.p.y+f.p.z+f.yaw))bad.push('lost');const d=Math.hypot(f.p.x-a.x,f.p.z-a.z);if(f.out)outside++;stray=Math.max(stray,d);if(f.p.y<F.H(f.p.x,f.p.z))bad.push('in the ground')}}
    out.outside=outside;out.stray=+stray.toFixed(1);if(!outside)bad.push('they never come out');if(stray>a.s*1.6)bad.push('one strays '+stray);
    for(let i=0;i<120;i++)keep(a.x+1.3,a.y+1.3,a.z+1.3,a);if(a.f.some(f=>f.out))bad.push('they do not hide');const b=a.f[0],face=Math.atan2(D.p.x-b.p.x,D.p.z-b.p.z);out.face=+Math.abs(Math.atan2(Math.sin(face-b.yaw),Math.cos(face-b.yaw))).toFixed(2);if(out.face>.6)bad.push('the big one does not face you');
    F.load(was);return{...out,fail:[...new Set(bad)].join('; ')||0}`);
  await run('barracudas',`const was=F.dump(),B=BARRACUDAS,out={},bad=[],d=new THREE.Vector3;F.go(true);F.podOut&&F.podOut();const S=B.spot(),at=(x,y,z)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0;D.yaw=Math.atan2(x-B.p.x,z-B.p.z);F.G.air=99;F.step(1/30)},all=()=>B.ims.reduce((n,m)=>n+(m.visible?m.count:0),0);
    out.home=Math.round(Math.hypot(S.x,S.z));for(let i=0;i<60;i++)at(S.x+14,S.y,S.z);out.seen=all();if(!out.seen)bad.push('no barracudas at home');
    let near=99,quick=0,low=99;const old=B.L.map(f=>f.p.clone());for(let i=0;i<900;i++){const k=Math.min(1,i/500);at(S.x+14-14*k,S.y,S.z);if(!B.on)continue;for(const f of B.L.slice(0,all())){if(i>20)quick=Math.max(quick,f.p.distanceTo(old[f.i])*30);old[f.i].copy(f.p);if(i>60)near=Math.min(near,f.p.distanceTo(cam.position));low=Math.min(low,f.p.y-F.H(f.p.x,f.p.z));if(!(f.p.x===f.p.x))bad.push('one is lost')}}
    Object.assign(out,{near:+near.toFixed(2),quick:+quick.toFixed(1),low:+low.toFixed(1)});if(near<.9)bad.push('one swims into you');if(quick>9)bad.push('one jumps');if(low<.8)bad.push('one is in the sand');
    if(!B.near())bad.push('they do not come');B.away(5);at(S.x+14,S.y,S.z);if(all())bad.push('still in the picture');
    const b=PLACES.sites.find(b=>b.t=='arch');for(let i=0;i<180;i++)at(b.x,b.y+9,b.z+20);out.arch=Math.round(Math.hypot(B.p.x-b.x,B.p.z-b.z));if(!GATHER.on||out.arch>60)bad.push('not at the arch');if(B.L.some(f=>f.p.y<F.H(f.p.x,f.p.z)+.5))bad.push('in the ground at the arch');
    F.load(was);return{...out,fail:bad.length?bad.slice(0,5).join(', '):0}`);
  await run('flashlight fish',`const was=F.dump(),B=FLASHFISH,out={},bad=[];F.go(true);F.podOut&&F.podOut();const q=B.spot(),y=F.H(q.x,q.z)+3.3,s=Math.sin(q.turn),c=Math.cos(q.turn),n=()=>B.far.im.count+(B.fine==B.far?0:B.fine.im.count),at=(d,tm)=>{city.time=tm;D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(q.x+s*d,y,q.z+c*d);D.v.set(0,0,0);D.pit=0;D.yaw=Math.atan2(s*d,c*d);F.G.air=99;F.step(1/30)};
    for(let i=0;i<90;i++)at(14,.45);out.day=n();out.arch=B.arch;if(!out.day)bad.push('no school by day');if(!B.arch)bad.push('not under the arch');
    let quick=0,lit=0,low=99,wall=0,all=0;const old=B.L.map(f=>f.p.clone());for(let i=0;i<500;i++){at(14,.95);if(!B.on)continue;lit+=B.lamp.im.count;all+=n();for(let j=0;j<n();j++){const f=B.L[j];if(i>30)quick=Math.max(quick,f.p.distanceTo(old[j])*30);old[j].copy(f.p);low=Math.min(low,f.p.y-F.H(f.p.x,f.p.z));if(solidAt(f.p.x,f.p.y,f.p.z))wall++;if(!(f.p.x===f.p.x))bad.push('one is lost')}}
    Object.assign(out,{lit:+(lit/all).toFixed(2),quick:+quick.toFixed(1),low:+low.toFixed(1),wall});if(!(out.lit>.5&&out.lit<.98))bad.push('the lights do not blink');if(quick>8)bad.push('one jumps');if(low<.5)bad.push('one is in the ground');if(wall>all*.01)bad.push('one is in the rock');
    let run=0,dark=1;for(let i=0;i<240;i++){at(5-i/60,.95);if(B.run>0){run++;dark=Math.min(dark,B.lamp.im.count/Math.max(1,n()))}}Object.assign(out,{run,dark:+dark.toFixed(2)});if(!run||dark>.2)bad.push('no blink and run');
    for(let i=0;i<90;i++){D.on=true;D.in=false;D.p.set(18,F.H(18,22)+3,22);D.v.set(0,0,0);F.step(1/30)}if(B.on||n())bad.push('away from the lava zone');
    F.load(was);return{...out,fail:bad.length?bad.slice(0,5).join(', '):0}`);
  await run('sea lions keep aside',`const was=F.dump(),f=new T.Vector3,d=new T.Vector3;F.go(true);F.podOut&&F.podOut();let n=0,front=0,side=0;const keep=()=>{D.on=true;D.in=D.boat=D.deck=false;D.p.set(18,F.H(18,22)+9,22);D.v.set(0,0,0);G.air=99};for(let i=0;i<20;i++){keep();F.step(1/30)}SEALIFE.hello();SEALIFE.lions.L.forEach(q=>{q.mode='loop';q.left=1});for(let i=0;i<900;i++){keep();F.step(1/30);cam.getWorldDirection(f);for(const q of SEALIFE.lions.L)if(q.on){n++;if(q.mode=='side')side++;d.copy(q.p).sub(cam.position);if(d.length()<5&&d.normalize().dot(f)>.93&&q.v<1)front++}}F.load(was);if(!n||front>n*.02)throw Error('sea lion in the way '+[n,front]);return{n,side,front}`);
  await run('fish of each region',`const was=F.dump(),out={},at={mesa:0,ember:0,sands:0,meadow:0,kelp:0,deep:0};let bad='';
    for(let r=180;r<390;r+=15)for(let a=0;a<6.28;a+=.1){const x=Math.sin(a)*r,z=Math.cos(a)*r,q=WILDS.regionAt(x,z);if(q&&!at[q.id]&&WILDS.regionAt(x+25,z)==q&&WILDS.regionAt(x-25,z)==q&&!solidAt(x,F.H(x,z)+3,z))at[q.id]=[x,z]}
    for(const k of LOCALS.KINDS){if(!k.at)continue;const[x,z]=at[k.at],y=F.H(x,z)+3,keep=()=>{D.on=true;D.in=false;D.dry=false;D.p.set(x,y,z);D.v.set(0,0,0);D.pit=0;F.G.air=99};let n=0;
      for(let i=0;i<2400&&!n;i++){keep();D.yaw=i*.02;F.step(1/30);n=k.calm.im.count}out[k.id]=n;if(!n)bad+=' no '+k.id+' '+JSON.stringify([WILDS.regionAt(x,z)?.id,k.G.map(g=>[g.on,g.tries,+g.wait.toFixed(1),g.home.toArray().map(Math.round)]),[x,y,z].map(Math.round),!!D.sub,!!ride]);if(LOCALS.KINDS.some(o=>o!=k&&o.calm.im.count&&o.G.some(g=>g.on&&!g.f.length)))bad+=' mixed';
      if(k.id=='puffer'){const g=LOCALS.near('puffer',1.8);for(let i=0;i<20;i++){keep();F.step(1/30)}out.blown=g.f[0].blow;if(!(out.blown>.5))bad+=' puffer stays small'}}
    F.load(was);if(bad)throw Error(bad+JSON.stringify(out));return out`);
  await run('cave jellies',`const was=F.dump(),b=PLACES.sites.find(b=>b.t=='cave'),C=JELLIES.cave;let bad=0,far=0;for(let i=0;i<300;i++){D.on=true;D.in=false;D.p.set(b.x,b.y+3,b.z);D.v.set(0,0,0);F.G.air=99;F.step(1/30);if(i>2)for(const j of C){if(!isFinite(j.p.x+j.q.x))bad++;far=Math.max(far,Math.hypot(j.p.x-b.x,j.p.z-b.z))}}
    const on=JELLIES.kin.visible;F.load(was);if(bad||!on||far>9)throw Error('cave jellies: '+JSON.stringify({bad,on,far}));return{n:C.length,far}`);
  // crabs and lobsters keep out of each other: a heap of them comes apart, and nobody overlaps again
  await run('elbows',`const was=F.dump(),bad=[],X=18,Z=22,y=F.H(X,Z)+7,keep=()=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.set(X,y,Z);D.v.set(0,0,0);F.G.air=99;F.step(1/30)};
    F.go(true);F.podOut&&F.podOut();for(let i=0;i<5;i++)keep();const l=LOBSTERS.near(false,3),L=F.crabs.userData.L;L.forEach((q,i)=>{q.x=l.p.x+.05*i;q.z=l.p.z+.04*(i%3)});
    const deep=()=>{const A=ELBOWS.all();let m=0;A.forEach((a,i)=>A.slice(i+1).forEach(b=>m=Math.max(m,a.r+b.r-Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z))));return m};
    const at0=deep();for(let i=0;i<240;i++)keep();let most=0;for(let i=0;i<900;i++){keep();most=Math.max(most,deep())}if(at0<.4)bad.push('no heap');if(most>.12)bad.push('two walk through each other');
    F.load(was);go(.2);return{at0:+at0.toFixed(2),most:+most.toFixed(3),fail:bad.join('; ')}`);
  await run('lobsters',`const was=F.dump(),keep=(x,y,z)=>{D.on=true;D.in=false;D.p.set(x,y,z);D.v.set(0,0,0);F.G.air=99};let bad=0,up=0,curl=0,came=0,sat=0;
    const x=18,z=22,y=F.H(x,z)+3;D.pit=0;for(const l of LOBSTERS.L)l.wait=Math.min(l.wait,3);/* the octopus stays away for minutes at a time, so here its turn starts now */SHY.octo.gone=false;SHY.octo.stay=60;SHY.octo.wait=Math.min(SHY.octo.wait,3);for(let i=0;i<900;i++){keep(x,y,z);F.step(1/30);came=Math.max(came,LOBSTERS.L.filter(l=>l.on).length);if(SHY.octo.on)sat++}
    const l=LOBSTERS.near(false,1.5),h=l.den.clone();l.yaw=l.to=Math.atan2(D.p.x-l.p.x,D.p.z-l.p.z);
    for(let i=0;i<120;i++){keep(x,F.H(x,z)+1,z);F.step(1/30);up=Math.max(up,l.up);curl=Math.max(curl,l.curl);if(!isFinite(l.p.x+l.p.y+l.yaw)||Math.abs(l.p.y-F.H(l.p.x,l.p.z))>2.2)bad++}
    const went=Math.hypot(l.p.x-h.x,l.p.z-h.z);F.load(was);
    /* the octopus comes only now and then since Dec 31; it has its own step */if(bad||!came||up<.2||curl<.4||went<1.5)throw Error('lobsters: '+JSON.stringify({bad,came,sat,up,curl,went}));
    return{came,sat,up,curl,went}`);
  await run('groupers',`const was=F.dump(),keep=(x,y,z)=>{D.on=true;D.in=false;D.p.set(x,y,z);D.v.set(0,0,0);F.G.air=99};let gape=0,bad=0;
    keep(18,F.H(18,22)+3,22);D.pit=0;F.step(1/30);const g=GROUPERS.near(3.5),h=g.p.clone();
    for(let i=0;i<210;i++){keep(h.x+1.5,h.y+.2,h.z+.8);D.yaw=Math.atan2(D.p.x-g.p.x,D.p.z-g.p.z);F.step(1/30);gape=Math.max(gape,g.mouth);if(!isFinite(g.p.x+g.yaw+g.mouth))bad++}
    const went=g.p.distanceTo(h),w=GALLEON.toWorld(36,14,0),o=GROUPERS.old;let far=0;
    for(let i=0;i<900;i++){keep(w.x,w.y,w.z);F.step(1/30);if(o.on)far=Math.max(far,o.p.distanceTo(GROUPERS.WRECKS[0].way[0]));if(GALLEON.solid(o.p.x,o.p.y,o.p.z))bad++}
    const w2=CARRIER.toWorld(40,16,14);FLATTOP.now=true;keep(w2.x,w2.y,w2.z);FLATTOP.step(1/30,0);for(let i=0;i<900;i++){keep(w2.x,w2.y,w2.z);F.step(1/30);if(CARRIER.solid(o.p.x,o.p.y,o.p.z))bad++}
    const home=o.on;F.load(was);
    if(bad||gape<.4||went<1.5||!home||far<5)throw Error('groupers: '+JSON.stringify({bad,gape,went,home,far}));
    return{gape,went,far}`);
  await run('jellyfish sting',`const was=F.dump(),craft=F.G.craft,dev=F.G.dev,bad=[],out={};F.G.dev=false;const J=F.jelly.userData.L,put=(p,v)=>{D.on=true;D.in=D.boat=D.deck=D.dry=false;D.p.copy(p);D.v.copy(v);D.pit=0;F.G.air=99};
    F.go(true);F.podOut&&F.podOut();F.G.craft=1;const X=130,Z=60,V=(x,y,z)=>new THREE.Vector3(x,y,z),base=V(X,F.H(X,Z)+12,Z);for(let i=0;i<5;i++){put(base,V(0,0,0));F.step(1/30)}
    const j=J[0],set=()=>{for(const o of J)if(o!=j)o.p.y=o.y=55;j.x=X+6;j.z=Z;j.y=base.y;j.p.set(X+6,base.y,Z);j.v.set(0,0,0);if(j.off)j.off.set(0,0,0);JELLIES.rested();WARM.S.h=1};
    const ram=(v,ask)=>{set();const n=JELLIES.stung;for(let i=0;i<20&&JELLIES.stung==n;i++){j.p.set(X+6,base.y,Z);put(V(X+6-j.s-.2+(ask||0),base.y,Z),V(v,0,0));F.step(1/60)}return JELLIES.stung-n};
    out.s=J.map(j=>+j.s.toFixed(1)).join(' ');if(!ram(4))bad.push('no sting');out.h=+WARM.S.h.toFixed(2);if(out.h>.92||out.h<.88)bad.push('health '+out.h);if(!(WARM.red()>.4))bad.push('no flash');
    if(ram(0))bad.push('it stings a diver who keeps still');if(ram(-4))bad.push('it stings when you swim away');if(ram(4,-2.5))bad.push('it stings from afar');
    F.G.craft=0;if(ram(4))bad.push('it stings in an older game');F.G.craft=1;
    const B=podB(),b=B&&(B.x!=null?B:B.g.position);if(!b)bad.push('no home');else{j.x=b.x+5;j.z=b.z;j.y=18;j.p.set(j.x,b.y+14,j.z);const by=V(b.x+20,F.H(b.x+20,b.z+20)+9,b.z+20);put(by,V(0,0,0));F.step(1/30);for(let i=0;i<5400;i++)JELLIES.step(1/30,i/30);out.home=[j.x-b.x,j.z-b.z,j.p.x-b.x,j.p.z-b.z].map(Math.round).join(' ');if(Math.hypot(j.x-b.x,j.z-b.z)<40||Math.hypot(j.p.x-b.x,j.p.z-b.z)<24)bad.push('one lives at home')}
    F.G.craft=craft;F.G.dev=dev;F.load(was);return{...out,fail:bad.join(', ')||0}`);
  await run('jellyfish swim',`const was=F.dump(),J=F.jelly.userData.L.slice(0,F.jelly.userData.most),keep=()=>{D.on=true;D.in=false;D.p.set(18,F.H(18,22)+3,22);D.v.set(0,0,0);F.G.air=99};
    let bad=0,lions=0;keep();F.step(1/30);const from=J.map(j=>j.p.clone());J[0].x=GALLEON.PLAN.at[0];J[0].z=GALLEON.PLAN.at[1];
    for(let i=0;i<600;i++){keep();F.step(1/30);for(const j of J)if(!isFinite(j.p.x+j.q.x+j.dx)||GALLEON.near(j.p.x,j.p.z,0))bad++;lions=Math.max(lions,SHY.lions.filter(l=>l.on).length)}
    const still=J.filter((j,i)=>j.p.distanceTo(from[i])<.5).length;F.load(was);
    if(bad||still)throw Error('jellyfish: '+bad+' in the galleon or lost, '+still+' of '+J.length+' never moved');
    if(!lions)throw Error('no lionfish came');
    return J.length+' swim, '+lions+' lionfish near'`);
  await run('steer round',`const S=SWIMMERS,W=WHALE,was=F.dump();F.load({v:1,story:1,boat:1,time:.3,best:0,b:[['solar',-10,24,0,0],['solarbig',14,22,0,0]],l:[],told:1,kit:1});const wires=F.city.b.filter(b=>/^solar/.test(b.t));let hits=0,least=1e9,secs=0;W.come();
    for(let i=0;i<1400;i++){D.on=true;D.in=D.boat=D.deck=false;D.p.set(-2,F.H(-2,14)+9,14);D.v.set(0,0,0);F.G.air=99;F.step(1/20);secs+=1/20;const L=[...S.pod.L,...S.sharks].filter(q=>q.on).map(q=>[q.p,.25]);if(W.im.visible)L.push([W.p,1.5]);for(const[p,r]of L)for(const b of wires){const d=Math.hypot(p.x-b.x,p.z-b.z);least=Math.min(least,d-r);if(p.y>b.y&&p.y<b.y+(SOLARKIT.floats?99:3)&&d<r)hits++}}
    const n=AROUND.lines.length;F.load(was);return{ropes:n,least:+least.toFixed(1),fail:n<(SOLARKIT.floats?8:6)?'some ropes are not known: '+n:hits>3?'swam through a wire '+hits+' times':0}`);
};
