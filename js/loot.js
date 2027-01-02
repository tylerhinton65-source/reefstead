/* Reefstead: loot and blueprints. Reasons to explore, for one player on their own.
   Load after models.js and places.js (and wilds.js, if it is there). One global: LOOT.
   LOOT.install(ctx)   once. ctx: {scene,H,Kit,build,bakeKit,U,gl,small,bubble, story(), has(cost), take(cost), give(goods), changed(), sound(name)}
   LOOT.update(dt,t,o) every frame. o: {on, p, fw}. on = swimming freely.
   LOOT.label()/open() what the action button says, and doing it.
   LOOT.n              what your gear does right now: {air,swim,lump,use,lamp,cut,scan}. The game reads these numbers.
   LOOT.marks(p)       compass marks from the scanner. LOOT.dump()/load(d) for the save.
   Works without wilds.js: finds meant for the far regions are then hidden around the home reef instead. */
const LOOT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,P=MODELS.C,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hs=(i,j,k=0)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(k|0,1103515245);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const V2=(x,y)=>new T.Vector2(x,y),tilt=(k,p,r,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(p[0],p[1],p[2],r[0],r[1],r[2]));f();k.o=o};

/* ---------- blueprints: find the pieces, make it once, keep it for good ---------- cost: iron, sand, copper */
const BP=[
{id:'fins',name:'Long fins',n:2,cost:[4,6,0],txt:'The better version of your swim fins. Swim a quarter faster.',fx:{swim:1.25}},
{id:'satchel',name:'Big satchel',n:2,cost:[3,8,2],txt:'Five more slots in your backpack, and one more piece from every lump of ore you clear.',fx:{lump:1}},
{id:'lamp',name:'Lamp head',n:2,cost:[4,6,6],txt:'Fits your multitool. A much stronger light for caves, wrecks and the deep.',fx:{lamp:2.1}},
{id:'cutter',name:'Cutter head',n:2,cost:[10,2,6],txt:'Fits your multitool. Cuts ore loose twice as fast.',fx:{cut:2},gone:1}, // out of the game (Tyler, Jan 2 2027): its pieces don't lie anywhere, and only who had made it still has it
{id:'tank',name:'Twin tank',n:3,cost:[12,4,8],txt:'A minute and a half more air on every dive.',fx:{air:90}},
{id:'scan',name:'Finder',n:3,cost:[6,8,12],txt:'Your compass points at crates, blueprints and keepsakes nearby.',fx:{scan:95}},
{id:'reb',name:'Deep rebreather',n:3,cost:[14,10,16],txt:'The better version of the rebreather. Your air lasts half again as long.',fx:{use:.66}},
{id:'scooter',name:'The Commuter',n:2,cost:[8,3,6],txt:'A dive scooter. It pulls you along, half as fast again as swimming. Hold Shift to go faster still.',fx:{}}];
/* ---------- models ---------- */
const wood=(b=1)=>(x,y,z)=>new T.Color('#8a6540').multiplyScalar(b*(.72+.4*hs(x*9,y*22,z*4)));
const M={
 // boxes come in two parts, so the lid can swing. The hinge is at the back, at y = hinge.
 chest:{hinge:.5,back:-.36,base(k){for(const e of[-1,1]){
   k.bx(1.15,.5,.07,0,.27,e*.335,'#8a6540',0,0,0,0,16);
   k.bx(.07,.5,.6,e*.54,.27,0,'#8a6540',0,0,0,0,16);
   k.bx(1.01,.42,.01,0,.29,e*.295,'#4a3322',0,0,0,0,16);
   k.bx(.01,.42,.58,e*.5,.29,0,'#4a3322',0,0,0,0,16);
   for(const x of[-.44,0,.44])k.bx(.09,.49,.02,x,.27,e*.38,'#5b626a',0,0,0,0,2)
 }
   // open on top, with a little gold left in the corner
   k.bx(1.01,.03,.6,0,.1,0,'#33231a',0,0,0,0,16);
   k.fine(()=>{for(let i=0;i<16;i++)k.cy(.045,.045,.012,.2+hs(i,1,2)*.26,.122+(i%4)*.011,-.24+hs(i,5,3)*.36,'#e0b04a',.1,12,(hs(i,2,7)-.5)*.5,0,(hs(i,4,9)-.5)*.5,2)});
   k.bx(1.2,.07,.8,0,.05,0,'#5a4028',0,0,0,0,16);
   k.fine(()=>{
     for(const s of[-1,1]){k.add(new T.TorusGeometry(.1,.018,8,20),'#b98a3c',0,k.m(s*.6,.3,0,0,PI/2),2);for(const x of[-.44,0,.44])for(const y of[.12,.42])k.sp(.022,x,y,s*.395,'#c9ced2',0,1,1,1,8)}
   })},
  lid(k){
    const g=new T.CylinderGeometry(.37,.37,1.15,22,1,false,-PI/2,PI);
    g.rotateZ(PI/2).rotateX(-PI/2);
    g.scale(1,.72,1);
    k.add(g,'#8a6540',0,k.m(0,.02,.36),16);
    k.bx(1.15,.04,.74,0,.01,.36,'#5a4028',0,0,0,0,16);
    k.bx(.98,.012,.57,0,-.014,.36,'#3a2820',0,0,0,0,17);
    for(const x of[-.44,0,.44]){const b=new T.CylinderGeometry(.385,.385,.09,22,1,false,-PI/2,PI);b.rotateZ(PI/2).rotateX(-PI/2);b.scale(1,.72,1);k.add(b,'#5b626a',0,k.m(x,.02,.36),2)}
    k.rb(.17,.2,.05,.03,0,-.03,.745,'#b98a3c',0,0,2);
    k.cy(.025,.025,.03,0,-.04,.78,'#2a1c12',0,10,PI/2)
  }},
 // a tub with walls and a floor, lined with foam that has a place cut out for everything (Tyler, Dec 31 2026)
 case:{hinge:.46,back:-.36,
  base(k){
    const OR='#d9622f',DK='#2c3f47',FOAM='#31525a',PIT='#14262c',ST='#c4ced1';
    for(const e of[-1,1]){
      k.rb(1.2,.44,.07,.03,0,.24,e*.345,OR,0,0,1);
      k.rb(.07,.44,.74,.03,e*.565,.24,0,OR,0,0,1);
      // the lining, lower than the rim
      k.bx(1.06,.33,.03,0,.235,e*.297,FOAM);
      k.bx(.03,.33,.6,e*.517,.235,0,FOAM);
      // bands over the outside only
      for(const f of[-1,1])k.rb(.12,.49,.045,.02,e*.43,.25,f*.395,DK,0,0,2);
      k.rb(.12,.045,.8,.02,e*.43,.03,0,DK,0,0,2);
      k.rb(.05,.09,.34,.02,e*.625,.3,0,ST,0,0,2);
      // a rubber edge all round
      k.bx(1.19,.022,.045,0,.462,e*.352,PIT);
      k.bx(.045,.022,.72,e*.572,.462,0,PIT)
    }
    k.rb(1.14,.05,.7,.03,0,.045,0,OR,0,0,1);
    k.bx(1.04,.06,.58,0,.115,0,PIT);
    // the foam stands between the cut outs, so they are really deep
    for(const[w,d,x,z]of[[1.04,.07,0,-.255],[1.04,.06,0,.262],[.07,.5,-.485,0],[.07,.5,.485,0],[.06,.5,-.1,0],[.52,.055,.19,.02],[.05,.24,.2,.15]])
      k.bx(w,.17,d,x,.17,z,FOAM);
    k.bx(1.22,.09,.03,0,.24,.386,'#16242b');
    k.fine(()=>{
      for(let i=0;i<5;i++)k.bx(.07,.055,.012,-.2+i*.1,.24,.405,'#f3c33b',0,0,0,.5);
      // what nobody needed any more: a flask, a coil of cord and a folded cloth
      k.cap(.062,.2,-.29,.205,.03,'#8fb9c2',0,PI/2,.35);
      k.cy(.04,.04,.05,-.245,.205,.17,ST,0,12,PI/2,.35,0,2);
      for(let i=0;i<3;i++)k.to(.075+.012*i,.016,.33,.16+i*.022,.145,i%2?'#f3c33b':'#e0a92c',0,PI/2,0,TAU,18);
      k.rb(.4,.05,.15,.02,.19,.16,-.115,'#e9efe9',.05,0);
      k.rb(.36,.04,.13,.02,.19,.2,-.115,'#d9622f',-.06,0)
    })
  },
  lid(k){
    const W='#e9efe9',DK='#2c3f47',FOAM='#31525a',ST='#c4ced1';
    k.rb(1.2,.06,.76,.03,0,.175,.36,W,0,0,1);
    for(const e of[-1,1]){
      k.rb(1.2,.17,.06,.025,0,.095,.36+e*.35,W,0,0,1);
      k.rb(.06,.17,.74,.025,e*.57,.095,.36,W,0,0,1);
      for(const f of[-1,1])k.rb(.12,.21,.045,.02,e*.43,.1,.36+f*.395,DK,0,0,2);
      k.rb(.12,.04,.82,.02,e*.43,.215,.36,DK,0,0,2);
      k.rb(.1,.14,.04,.015,e*.22,-.02,.765,ST,0,0,2)
    }
    // quilted lining, sunk in, with a net pocket and a card in it
    k.bx(1.08,.03,.64,0,.135,.36,FOAM);
    k.rb(.4,.03,.16,.05,0,.215,.36,P.TEA,0,.9);
    k.fine(()=>{
      for(let i=0;i<4;i++)k.bx(.03,.012,.5,-.12+i*.08,.208,.36,'#c3cbc7');
      for(let i=0;i<3;i++)k.bx(1.06,.008,.01,0,.118,.2+i*.16,'#22404a');
      for(let i=0;i<5;i++)k.bx(.01,.008,.62,-.36+i*.18,.118,.36,'#22404a');
      k.bx(.3,.008,.2,-.25,.112,.42,'#f4ecd6');
      for(let i=0;i<4;i++)k.bx(.2-.05*(i%2),.004,.012,-.25,.106,.36+i*.04,'#5b7680');
      k.bx(.46,.016,.02,-.25,.104,.3,'#d9622f');
      for(let i=0;i<8;i++)k.st([-.47+i*.063,.1,.3],[-.47+i*.063,.1,.6],.004,'#c4ced1',4);
      for(let i=0;i<4;i++)k.st([-.48,.099,.37+i*.07],[-.02,.099,.37+i*.07],.004,'#c4ced1',4)
    })
  }},
 shell:{hinge:.1,back:-.42,base(k){
   const g=new T.SphereGeometry(.62,34,12,0,TAU,PI/2,PI/2),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.08*S(a*9);p.setXYZ(i,p.getX(i)*f,p.getY(i)*.5+.32,p.getZ(i)*f*.75)}
   g.computeVertexNormals();
   k.add(g,'#d98fa6',0,null,8);
   k.cy(.56,.5,.05,0,.3,0,'#f3cfe0',.12,34,0,0,0);
   k.sp(.13,0,.38,.06,'#fff4fb',.75,1,1,1,20);
   k.lamp(0,.4,.06,'#ffd9f0',.7)
 },
  lid(k){
    const g=new T.SphereGeometry(.62,34,12,0,TAU,0,PI/2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.08*S(a*9);p.setXYZ(i,p.getX(i)*f,p.getY(i)*.55,p.getZ(i)*f*.75+.42)}
    g.computeVertexNormals();
    k.add(g,(x,y)=>new T.Color(S(y*46)>.1?'#e79ab0':'#b8607e'),0,k.m(0,.24,0),8)
  }},
 print(k){ // a blueprint sheet that glows
  k.bx(.62,.44,.012,0,0,0,'#2a7fe0',.5);
  for(const s of[-1,1]){k.cy(.028,.028,.68,0,s*.235,0,'#e8d9a8',0,14,0,0,PI/2);for(const e of[-1,1])k.sp(.04,e*.345,s*.235,0,'#d8a54a',0,1,1,1,12)}
  for(const f of[-1,1]){
    const z=f*.009;
    for(let i=0;i<5;i++)k.bx(.56,.003,.003,0,-.16+i*.08,z,'#8fd0ff',.55);
    for(let i=0;i<7;i++)k.bx(.003,.38,.003,-.24+i*.08,0,z,'#8fd0ff',.55);
    k.to(.105,.006,-.08,.02,z,'#ffffff',1,0,0,TAU,30);
    k.bx(.22,.009,.005,.14,.05,z,'#ffffff',1);
    k.bx(.16,.009,.005,.17,-.04,z,'#ffffff',1);
    k.bx(.009,.2,.005,.03,.0,z,'#ffffff',1)
  }
  k.lamp(0,0,0,'#6fc3ff',3)}};
/* ---------- keepsakes ---------- */
const KEEP={
 teacup:{name:'The last teacup',txt:'Nine crates of teacups went down with the Cold Comfort. This is the only one without a chip.',mk(k){
   k.la([[.05,0],[.13,.02],[.2,.13],[.225,.25],[.212,.25],[.185,.13],[.12,.035],[0,.03]],0,.03,0,'#f6f1e4',0,34);
   k.add(new T.TorusGeometry(.075,.018,10,24),'#f6f1e4',0,k.m(.245,.16,0));
   k.la([[0,0],[.2,.01],[.3,.05],[.31,.065],[.2,.03],[0,.02]],0,0,0,'#f6f1e4',0,36);
   k.to(.219,.007,0,.275,0,'#d8a54a',0,PI/2,0,TAU,36);
   for(let i=0;i<8;i++){const a=i/8*TAU;k.sp(.02,S(a)*.207,.18,C(a)*.207,i%2?'#d8553a':'#2f7f8a',0,1,1,.4,8)}
 }},
 musicbox:{name:'Music box',txt:'Wind it up and it plays four notes, then thinks for a while, then plays the rest.',mk(k){
   k.rb(.44,.2,.32,.04,0,.1,0,'#7a4a2c',0,0,16);
   tilt(k,[0,.2,-.15],[-1.1,0,0],()=>k.rb(.44,.04,.32,.03,0,.02,.16,'#8a5836',0,0,16));
   k.cy(.06,.06,.26,0,.22,0,'#d8a54a',0,20,0,0,PI/2);
   for(let i=0;i<12;i++)k.sp(.01,-.11+i*.02,.22+S(i*2.1)*.06,C(i*2.1)*.06,'#fff0c0',0,1,1,1,6);
   k.st([.22,.12,0],[.31,.12,0],.012,'#d8a54a',8);
   k.st([.31,.12,0],[.31,.19,0],.012,'#d8a54a',8);
   k.sp(.024,.31,.2,0,'#d8553a',0,1,1,1,10)
 }},
 whale:{name:'Carved whale',txt:'Whale-shaped, thumb-sized, worn smooth. Someone carried this in a pocket for years.',mk(k){
   const g=new T.LatheGeometry([[0,-.34],[.03,-.3],[.07,-.18],[.14,.02],[.15,.14],[.1,.24],[0,.28]].map(p=>V2(...p)),26).rotateX(PI/2);
   k.add(g,'#c99a63',0,k.m(0,.16,0),16);
   for(const s of[-1,1]){
     k.add(new T.SphereGeometry(.12,14,8),'#c99a63',0,k.m(s*.09,.21,-.34,.25,s*.5,0,1,.16,.5),16);
     k.add(new T.SphereGeometry(.1,12,8),'#b98a55',0,k.m(s*.16,.1,.06,0,s*.5,-s*.4,1,.16,.5),16);
     k.sp(.014,s*.115,.19,.16,'#20140c',0,1,1,1,8)
   }
 }},
 pebble:{name:'Warm pebble',txt:'It has been at the bottom of the sea for a very long time and it is still warm. If you hold it still enough, it ticks.',mk(k){
   k.sp(.15,0,.11,0,'#a8524e',.12,1.15,.72,.95,26);
   k.to(.135,.006,0,.115,0,'#ffb35c',1,PI/2+.35,.2,TAU,34);
   k.to(.1,.005,.02,.14,.01,'#ff6a5c',1,PI/2-.5,.6,PI*1.2,26);
   k.sp(.045,.09,.17,.05,'#ffd9a0',.9,1,.5,1,12)
 }},
 flute:{name:'Whalebone flute',txt:'It lay on the table when the ring woke up. It has five holes and plays five notes. You already know the tune.',mk(k){
   k.cap(.034,.46,0,.09,0,'#e9dfc6',0,0,0,PI/2);
   for(let i=0;i<5;i++)k.cy(.013,.013,.012,-.1+i*.062,.122,0,'#59f5e0',1,10);
   for(const x of[-.2,-.15,.2])k.to(.036,.008,x,.09,0,'#b98a3c',0,0,PI/2,TAU,18);
   k.cy(.016,.016,.014,-.18,.121,0,'#2c2620',0,10)
 }},
 bowl:{name:'Singing bowl',txt:'Tap the rim and it hums the same note as the great ring. Quietly, out of respect.',mk(k){
   k.la([[0,0],[.1,.01],[.2,.07],[.26,.18],[.27,.25],[.245,.25],[.235,.18],[.18,.09],[0,.035]],0,0,0,'#b98a3c',0,40);
   k.to(.262,.012,0,.25,0,'#e8c070',0,PI/2,0,TAU,40);
   k.to(.25,.004,0,.2,0,'#59f5e0',1,PI/2,0,TAU,40);
   k.cap(.028,.24,.33,.06,.05,'#7a4a2c',0,PI/2,.4)
 }},
 compass:{name:'Stubborn compass',txt:'Points at home. Not north, home. It has never been wrong and nobody knows how.',mk(k){
   k.cy(.24,.26,.08,0,.04,0,'#d8a54a',0,40);
   k.cy(.21,.21,.02,0,.085,0,'#f4ecd6',.12,40);
   k.to(.225,.018,0,.09,0,'#b98a3c',0,PI/2,0,TAU,40);
   for(let i=0;i<16;i++){const a=i/16*TAU;k.bx(i%4?.006:.014,.004,i%4?.03:.055,S(a)*.18,.097,C(a)*.18,'#33261a',0,a)}
   k.add(new T.ConeGeometry(.022,.15,4),'#d8453a',0,k.m(S(.6)*.07,.108,C(.6)*.07,PI/2,.6));
   k.add(new T.ConeGeometry(.022,.15,4),'#2c4a58',0,k.m(-S(.6)*.07,.108,-C(.6)*.07,-PI/2,.6));
   k.sp(.02,0,.11,0,'#d8a54a',0,1,1,1,12)
 }},
 duck:{name:'Captain Duck',txt:'A rubber duck in a tiny captain\'s hat. Rank unverified. Morale: excellent.',mk(k){
   k.sp(.2,0,.17,0,'#ffd22e',0,1,.78,1.25,28);
   k.sp(.125,0,.38,.13,'#ffd22e',0,1,1,1,24);
   k.add(new T.SphereGeometry(.07,16,10),'#ff8a2a',0,k.m(0,.355,.26,0,0,0,1,.4,1));
   k.add(new T.ConeGeometry(.08,.16,12),'#ffd22e',0,k.m(0,.24,-.25,-.9));
   for(const s of[-1,1]){k.sp(.02,s*.055,.415,.235,'#14202a',0,1,1.2,.6,10);k.add(new T.SphereGeometry(.12,16,10),'#f5c020',0,k.m(s*.17,.19,-.03,0,0,s*.2,.35,.7,1.1))}
   k.cy(.12,.105,.05,0,.5,.12,'#ffffff',0,26);
   k.cy(.1,.1,.03,0,.468,.12,'#1c3a52',0,26);
   k.add(new T.CylinderGeometry(.09,.09,.012,20,1,false,-1.2,2.4),'#14202a',0,k.m(0,.462,.19,.25));
   k.sp(.016,0,.475,.222,'#d8a54a',0,1,1,1,8)
 }},
 pearl:{name:'Meadow pearl',txt:'As big as an orange and always a little warm. The turtles seem to approve of you having it.',mk(k){
   k.sp(.17,0,.2,0,'#fff2fb',.4,1,1,1,34);
   const g=new T.SphereGeometry(.28,30,10,0,TAU,PI/2,PI/2),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.08*S(a*9);p.setXYZ(i,p.getX(i)*f,p.getY(i)*.5+.14,p.getZ(i)*f)}
   g.computeVertexNormals();
   k.add(g,'#e0b8c8',0,null,8);
   k.cy(.25,.22,.02,0,.115,0,'#ffd9ea',.2,30)
 }},
 lantern:{name:'Ember lantern',txt:'Cooled lava with a light still in it. It glows a bit brighter when you talk to it.',mk(k){
   k.cy(.15,.17,.05,0,.025,0,'#3a2c2c',0,8);
   k.cy(.12,.12,.26,0,.18,0,'#ff8a35',.95,8);
   for(let i=0;i<6;i++){const a=i/6*TAU;k.st([S(a)*.14,.04,C(a)*.14],[S(a)*.13,.33,C(a)*.13],.016,'#3a2c2c',6)}
   k.la([[.17,.32],[.1,.4],[.04,.44],[0,.45]],0,0,0,'#3a2c2c',0,8);
   k.to(.07,.012,0,.5,0,'#8a6a4a',0,0,0,TAU,22);
   k.lamp(0,.2,0,'#ff9a4a',2.4)
 }},
 feather:{name:'Gold tail feather',txt:'From the figurehead of the Greedy Magpie. It fell off by itself, and has been trying to roll toward shiny things since.',mk(k){
   k.st([0,.02,0],[0,.62,.1],.012,'#d8a54a',8);
   for(let i=0;i<13;i++){const t=.14+i*.036,w=.13*S(Math.min(1,(i+2)/13)*PI*.86);for(const s of[-1,1])k.st([0,t,t*.16],[s*w,t+.09,t*.16+.03],.011,i%4==3?'#59f5e0':'#e8c070',6)}
   k.sp(.03,0,.64,.1,'#59f5e0',.6,1,1,1,10)
 }},
 diver:{name:'Little brass diver',txt:'Found standing upright at the bottom, facing the reef, as if waiting for a ride.',mk(k){
   k.cap(.085,.13,0,.2,0,'#c08a3c');
   k.sp(.1,0,.4,0,'#d8a54a',0,1,1,1,26);
   k.cy(.055,.055,.03,0,.41,.085,'#17323a',.1,20,PI/2);
   k.to(.058,.012,0,.41,.1,'#b98a3c',0,0,0,TAU,22);
   k.to(.09,.016,0,.315,0,'#b98a3c',0,PI/2,0,TAU,26);
   for(const s of[-1,1]){
     k.st([s*.08,.28,0],[s*.14,.15,.06],.03,'#c08a3c',10);
     k.sp(.035,s*.145,.14,.065,'#7a5228',0,1,1,1,12);
     k.st([s*.045,.13,0],[s*.055,.03,.01],.036,'#c08a3c',10);
     k.rb(.07,.04,.12,.02,s*.055,.02,.025,'#5a4a3a')
   }
   k.cy(.17,.18,.02,0,0,0,'#7a4a2c',0,30)
 }},
 brush:{name:'The last pink',txt:'A brush and a pot of paint, shade number forty-one. The label says: this is the one.',mk(k){
   k.cy(.13,.12,.2,0,.1,0,'#f3ead6',0,22);
   k.cy(.115,.115,.02,0,.2,0,'#ff4f9a',.35,22);
   k.add(new T.TorusGeometry(.13,.012,8,24),'#c9b48a',0,k.m(0,.2,0,PI/2));
   k.bx(.15,.1,.01,0,.1,.127,'#ff4f9a',.2);
   k.st([.03,.16,0],[.2,.5,.03],.014,'#b07a44',8);
   k.st([.04,.18,0],[.075,.25,.006],.024,'#c9ced2',10);
   k.st([-.09,.2,.02],[-.13,.02,.12],.012,'#ff4f9a',7,.3)
 }},
 jar:{name:'Painted jar',txt:'Red clay, with tiny flat-topped mountains painted around it. One of them has a door.',mk(k){
   k.la([[0,0],[.09,.005],[.17,.12],[.2,.25],[.15,.38],[.085,.44],[.1,.5],[.085,.5],[.07,.44],[0,.42]],0,0,0,'#c4623c',0,36);
   for(let i=0;i<7;i++){const a=i/7*TAU;k.at(0,0,0,a,()=>{k.bx(.075,.05,.012,0,.24,.196,'#f3e3c4',0,0,-.05);k.bx(.045,.03,.012,0,.28,.19,'#f3e3c4',0,0,-.15)})}
   for(const y of[.17,.33])k.to(y<.2?.186:.181,.006,0,y,0,'#33261a',0,PI/2,0,TAU,36);
   for(const s of[-1,1])k.pipe([[s*.09,.47,0],[s*.19,.43,0],[s*.17,.33,0]],.016,'#c4623c')
 }}};
/* ---------- where things are ----------
   at: spot inside a place, in its own space. sand: y counts from the seafloor. base: y counts from the ring's platform. w: far region. */
const BOX=(at,kind,g,o={})=>({t:'box',at,kind,g,...o}),BPR=(at,id,o={})=>({t:'print',at,id,...o}),KP=(at,id,o={})=>({t:'keep',at,id,...o}),TEN=p=>p.L.map(({at,name,txt,room,note})=>({t:'part',at,name,txt,room,note}));
// off: taken out of the game (what it sent home went through the cave roof), but it keeps its number, because saves use it
const IN={
 wreck:[BOX(CARRIER.placed(-9.2,10.4,-4),'chest',{iron:16,copper:8},{ry:.5,rz:CARRIER.PLAN.lean}),BOX(CARRIER.placed(0,1.6,-37),'case',{iron:18,copper:10},{ry:-.4,rz:CARRIER.PLAN.lean}),BOX([25,0,-3],'chest',{sand:10,iron:8},{sand:1,ry:1.2}),
  BPR(CARRIER.placed(3.2,7.7,-54.6),'tank'),BPR(CARRIER.placed(0,7.6,54.6),'satchel'),KP(CARRIER.placed(1.4,2.1,26),'teacup'),
  ...[[[-13.7,26.8,13.7],'case',{copper:16,iron:8},-2.4],[[0,1.6,21.4],'chest',{iron:20},.2],[[0,1.6,42],'shell',{sand:18},.6],[[0,10.4,67],'chest',{iron:14,copper:8},2.9]].map(([at,k,g,ry])=>BOX(CARRIER.placed(...at),k,g,{ry,rz:CARRIER.PLAN.lean})),
  BOX(CARRIER.onSub(0,-1.35,26.6),'case',{iron:12,copper:12},{ry:CARRIER.PLAN.sub[2],rz:-.1}),
  ...TEN(PARTS.wreck)],
 cave:[BOX([4.9,0,-5.2],'shell',{sand:6,copper:4},{sand:1,ry:-.7,off:1}),BOX([-3.8,0,3.4],'case',{copper:6,iron:2},{sand:1,ry:2,off:1}),BPR([2.4,3.6,-3.2],'lamp'),...TEN(PARTS.cave)],
 ring:[BOX([6.4,.62,2.4],'chest',{copper:7,sand:4},{base:1,ry:-1.2}),BOX([-6.2,.62,3.6],'chest',{iron:4,copper:4},{base:1,ry:1.1}),BPR([0,6.6,-5.4],'scan',{base:1}),BPR([0,2.1,7.6],'reb',{base:1}),KP([3.1,1.2,-1.6],'bowl',{base:1}),KP([0,2.12,4.6],'flute',{base:1,wait:()=>CHIMES.awake})],
 arch:[BOX([3.4,0,6.6],'shell',{sand:8},{sand:1,ry:.4}),BPR([0,3.6,.4],'fins'),BOX(PLACES.painted(352.2,-7.33,552.2),'case',{iron:8,copper:8,sand:6},{ry:2.4}),KP(PLACES.painted(354.9,-6.72,549.1),'brush')],
 outpost:[BOX([-7.2,3.38,.25],'case',{iron:6,sand:4,copper:2},{ry:1.2}),BOX([10.6,3.36,2.4],'case',{sand:5,copper:3},{ry:-2.2}),BPR([-2.2,5.1,-.1],'tank'),KP([-2.6,4.21,-.1],'musicbox'),BPR([8.2,5,2.3],'scooter'),BPR([1.7,1.4,10.6],'scooter',{sand:1})],
 galleon:[...[[[-1.8,3.6,-11],'chest',{iron:16,copper:10},.4],[[.8,3.6,-27.2],'chest',{copper:22,sand:8},-.3],[[6,9.6,29.4],'chest',{iron:12,sand:12},-1.3],[[-6.2,21,-36],'chest',{iron:12,copper:14},1.5],[[-5.6,20.6,33],'chest',{sand:16,iron:8},.9]].map(([at,k,g,ry])=>BOX(GALLEON.placed(...at),k,g,{ry,rz:GALLEON.PLAN.lean})),
  KP(GALLEON.placed(4.6,17.3,-18.2),'feather'),{t:'relic',at:GALLEON.placed(...GALLEON.relic)},
  ...TEN(PARTS.galleon)],
 atlantis:TEN(PARTS.atlantis).map(d=>({...d,wait:()=>!ATLANTIS.hid})),
 harbor:TEN(PARTS.harbor),
 babylon:TEN(PARTS.babylon),
 bones:[BOX([-2,0,-6.4],'chest',{iron:7},{sand:1,ry:.8}),BOX([3.6,0,17.6],'shell',{sand:5,copper:3},{sand:1,ry:3}),BPR([1.1,1.7,2.4],'cutter',{sand:1}),KP([-.4,.75,-2.2],'whale',{sand:1}),BOX(PLACES.boneyard(-67.5,0,-481.5),'chest',{iron:8,copper:4},{sand:1,ry:2}),KP(PLACES.boneyard(-110.6,.55,-549.4),'pebble',{sand:1,wait:()=>BONES.woken})]};
const OUT={
 sands:[BOX(0,'case',{iron:9,copper:4}),BOX(0,'shell',{sand:12}),BOX(0,'chest',{iron:6,sand:5}),BPR(0,'satchel'),BPR(0,'scan'),KP(0,'compass')],
 kelp:[BOX(0,'chest',{iron:7,copper:5}),BOX(0,'case',{copper:8,iron:3}),BOX(0,'shell',{sand:9}),BPR(0,'tank'),BPR(0,'reb'),KP(0,'duck')],
 meadow:[BOX(0,'shell',{sand:10,copper:2}),BOX(0,'chest',{iron:8}),BOX(0,'case',{iron:5,copper:5}),BPR(0,'fins'),KP(0,'pearl')],
 ember:[BOX(0,'case',{iron:14}),BOX(0,'case',{iron:9,copper:6}),BOX(0,'chest',{iron:10,sand:3}),BPR(0,'lamp'),BPR(0,'cutter'),KP(0,'lantern')],
 deep:[BOX(0,'case',{copper:14}),BOX(0,'chest',{copper:9,iron:7}),BOX(0,'shell',{sand:8,copper:8}),BPR(0,'reb'),KP(0,'diver')],
 mesa:[BOX(0,'chest',{sand:9,copper:5}),BOX(0,'case',{iron:8,copper:6}),BOX(0,'shell',{sand:11}),BPR(0,'scan'),KP(0,'jar')]};
/* keep tall grass off the finds that lie on the sand at the old places */
const bare0=PLACES.bare;
PLACES.bare=(x,z)=>{
  let v=bare0(x,z);
  for(const b of PLACES.sites)for(const d of IN[b.t]||[])if(d.sand&&!d.off){const c=C(b.r),s=S(b.r);v*=ss(1,2.3,Math.hypot(b.x+d.at[0]*c+d.at[2]*s-x,b.z-d.at[0]*s+d.at[2]*c-z))}
  return v
};
/* more crates, all of them far out: a long trip should pay */
const FAROUT={
 sands:[BOX(0,'chest',{iron:14,copper:8}),BOX(0,'shell',{sand:24}),BOX(0,'case',{iron:12,copper:12})],
 kelp:[BOX(0,'case',{copper:18,iron:6}),BOX(0,'chest',{iron:16,sand:8}),BOX(0,'shell',{sand:18,copper:6})],
 meadow:[BOX(0,'shell',{sand:20,copper:6}),BOX(0,'chest',{iron:18}),BOX(0,'case',{iron:10,copper:12})],
 ember:[BOX(0,'case',{iron:26}),BOX(0,'chest',{iron:20,copper:10}),BOX(0,'case',{iron:16,copper:16})],
 deep:[BOX(0,'case',{copper:28}),BOX(0,'chest',{copper:20,iron:16}),BOX(0,'shell',{sand:20,copper:18})],
 mesa:[BOX(0,'chest',{sand:18,copper:12}),BOX(0,'case',{iron:18,copper:10}),BOX(0,'shell',{sand:24,iron:6})]};
for(const id in OUT)OUT[id].push(...FAROUT[id]); // always add at the end: saves remember finds by their number
/* Tyler, Dec 29 2026: two thirds fewer crates. These stay, by number: one near and one far in each region, and one or two at a landmark.
   The others are `off`, so they keep their number and nothing else moves */
// Outpost 7 stays empty until the tutorial sends you there (Tyler, Dec 30 2026), or people who swim over early skip a step they never saw
for(const d of IN.outpost){const was=d.wait;d.wait=()=>(G.dev||!G.craft||GUIDE.reached('ruins'))&&(!was||was())}
const STAY={wreck:[0,10],ring:[1],arch:[2],outpost:[0],galleon:[0,4],bones:[0]};
for(const id in IN)IN[id].forEach((d,n)=>{if(d.t=='box'&&!(STAY[id]||[]).includes(n))d.off=1});
for(const id in OUT){const far=OUT[id].length-3;OUT[id].forEach((d,n)=>{if(d.t=='box'&&n&&n!=far)d.off=1})}
const items=[],api={BP,KEEP,items,n:{},made:new Set,ready:false};let X=null,tgt=null,B={},toastT=0,el=null,tab='print',shots={};
const calc=()=>{
  const n={air:0,swim:1,lump:0,use:1,lamp:1,cut:1,scan:0};
  for(const b of BP)if(api.made.has(b.id)&&!(typeof WEAR!='undefined'&&WEAR.off(b.id)))Object.assign(n,b.fx);
  if(typeof GEAR!='undefined')GEAR.add(n);
  Object.assign(api.n,n)
};
calc();
api.count=calc; // GEAR (js/game/gear.js) adds what the workshop made
const wilds=()=>typeof WILDS!='undefined'&&WILDS;
/* pick quiet, level spots in each region, far enough from each other */
// every other find lies near enough to swim or take the Tadpole, the rest are spread over the far sea
const ring=(n,v)=>n%2||n>5?Math.sqrt(mix(430**2,(WILDS.EDGE-90)**2,v)):155+v*220;
function spread(){const used=[],W=wilds(),H=X.H,ok=(x,z,g,lim)=>{
  const y=H(x,z),s=Math.hypot(H(x+1.2,z)-y,H(x,z+1.2)-y)/1.2;
  return s<lim&&used.every(u=>Math.hypot(u[0]-x,u[1]-z)>g)&&!PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<PLACES.list[b.t].r+4)
};
  let r=0;
  for(const id in OUT){
    r++;
    OUT[id].forEach((d,n)=>{
      let at=null;
      for(let i=0;i<900&&!at;i++){
        const a=hs(i,n,r*7)*TAU,q=W?ring(n,hs(i,n,r*7+1)):58+hs(i,n,r*7+1)*42,x=S(a)*q,z=C(a)*q;
        if(W){if(FLATS.near(x,z))continue;const g=W.regionAt(x,z);if(!g||g.id!=id||W.clears.some(c=>Math.hypot(c.x-x,c.z-z)<c.r*.8))continue}
        if(ok(x,z,W?(i<500?42:20):i<500?13:7,i<500?.3:.6))at=[x,z]
      }
      if(!at)at=[S(n+r)*70,C(n+r)*70];
      used.push(at);
      if(!d.off&&!lost(d))items.push({key:id+n,d,x:at[0],z:at[1],y:H(...at)+(d.t=='print'?1.5:d.t=='keep'?.55:d.kind=='shell'?-.13:-.03),ry:hs(n,r,3)*TAU,where:id})
    })
  }}
const lost=d=>d.t=='print'&&!!BP.find(b=>b.id==d.id).gone;
const mesh=(id,f)=>{if(!B[id]){const k=new X.Kit;f(k);B[id]=X.bakeKit(k)}return X.build(B[id])};
api.install=ctx=>{X=ctx;const H=ctx.H;
  for(const id in IN){
    const b=PLACES.sites.find(b=>b.t==id);
    if(!b)continue;
    const c=C(b.r),s=S(b.r);
    IN[id].forEach((d,n)=>{
      if(d.off||lost(d))return;
      const[a,h,e]=d.at,x=b.x+a*c+e*s,z=b.z-a*s+e*c;
      items.push({key:id+n,d,x,z,y:(d.sand?H(x,z)-(d.kind=='shell'?.13:0):b.y+(d.base?PLACES.list[id].Y||0:0))+h,ry:b.r+(d.ry||0),rz:d.rz||0,where:id})
    })
  }
  if(typeof PLOTS!='undefined')for(const d of PARTS.SEEDS){
    const b=PLACES.sites.find(b=>b.t==d.site);
    if(!b)continue;
    const c=C(b.r),s=S(b.r),[a,h,e]=d.at;
    items.push({key:'seed-'+d.id,d,x:b.x+a*c+e*s,z:b.z-a*s+e*c,y:b.y+h,ry:b.r,rz:0,where:d.site})
  } // js/game/seeds.js
  spread();
  if(typeof NOOKKIT!='undefined')items.push(...NOOKKIT.finds(H)); // hidden furniture plans and old coins (js/nooks.js)
  for(const q of items){const g=new T.Group,d=q.d;
  if(d.t=='box'){
    const m=M[d.kind];
    g.add(mesh(d.kind+'B',m.base));
    const l=q.lid=new T.Group;
    l.position.set(0,m.hinge,m.back);
    l.add(mesh(d.kind+'L',m.lid));
    g.add(l)
  }else if(d.t=='part')g.add(q.spin=new T.Group);else if(d.t!='relic'){
    const s=q.spin=new T.Group;
    s.add(d.t=='seed'?mesh('seed-'+d.id,k=>PLOTS.sack(k,d.id)):d.t=='coin'?mesh('coin-'+d.id,NOOKKIT.COINS.find(m=>m.id==d.id).shape):d.t=='print'||d.t=='plan'?mesh('print',M.print):mesh(d.id,KEEP[d.id].mk));
    if(d.t=='keep'||d.t=='coin')s.scale.setScalar(1.35);
    g.add(s)
  }
    g.position.set(q.x,q.y,q.z);g.rotation.set(0,q.ry,q.rz||0,'YXZ');g.traverse(o=>{if(o.isMesh)o.castShadow=!ctx.small});ctx.scene.add(g);q.g=g;q.got=false;q.a=0;if(d.wait)q.hid=false}
  // a soft gleam so finds can be spotted from a distance
  const n=items.length,geo=new T.BufferGeometry,pos=new Float32Array(n*3),co=new Float32Array(n*3),kk=new Float32Array(n);
  items.forEach((q,i)=>{
    pos.set([q.x,q.y+(q.d.t=='box'?.75:.1),q.z],i*3);
    const c=new T.Color(q.d.t=='print'||q.d.t=='plan'?'#6fc3ff':q.d.t=='keep'||q.d.t=='coin'?'#ffd9f0':q.d.t=='part'?'#5ff5e2':'#ffd27a');
    co.set([c.r,c.g,c.b],i*3);
    kk[i]=1
  });
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('color',new T.BufferAttribute(co,3));
  geo.setAttribute('k',new T.BufferAttribute(kk,1));
  api.gleam=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:ctx.U.uT},vertexShader:'attribute vec3 color;attribute float k;varying vec3 c;uniform float uT;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z,b=pow(.5+.5*sin(uT*1.5+position.x*3.+position.z),6.);c=color*k*(.12+b)*smoothstep(75.,30.,d)*smoothstep(1.5,5.,d);gl_PointSize=clamp(620./d,6.,90.);gl_Position=k<.5?vec4(2.,2.,2.,1.):projectionMatrix*p;}',fragmentShader:'varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float d=length(q),s=smoothstep(.5,0.,d)*.35+.012/(abs(q.x)+.02)*smoothstep(.5,0.,abs(q.y))*smoothstep(.12,0.,abs(q.x))+.012/(abs(q.y)+.02)*smoothstep(.5,0.,abs(q.x))*smoothstep(.12,0.,abs(q.y));gl_FragColor=vec4(c*s,1.);}'}));
  api.gleam.frustumCulled=false;
  ctx.scene.add(api.gleam);
  ui();api.ready=true;return api};
api.near=(x,z,r)=>items.some(q=>Math.hypot(q.x-x,q.z-z)<r+1.4);
const word={iron:'iron',sand:'sand',copper:'copper'},goods=g=>Object.keys(word).filter(k=>g[k]).map(k=>g[k]+' '+k).join(', ');
const pieces=id=>items.filter(q=>q.got&&q.d.t=='print'&&q.d.id==id).length;api.pieces=pieces;api.cost=id=>BP.find(b=>b.id==id).cost;
const full=b=>pieces(b.id)>=b.n;
/* ---------- finding things ---------- */
api.label=()=>tgt?tgt.d.t=='box'?'Open':tgt.d.t=='relic'?'Take the relic':tgt.d.t=='part'?'Take it':tgt.d.t=='print'?'Take blueprint':tgt.d.t=='plan'?'Take the plan':tgt.d.t=='coin'?'Take the coin':tgt.d.t=='seed'?'Take the seeds':'Take keepsake':'';
api.open=()=>{const q=tgt;if(!q||q.got)return false;if(q.d.t=='box'&&!X.room(q.d.g)){X.full(q.d.g);return true}q.got=true;tgt=null;const d=q.d;mark(q);
  if(d.t=='box'){
    X.give(d.g);
    X.sound('note');
    toast(d.kind=='shell'?'Giant shell':d.kind=='chest'?'Sea chest':'Supply case',goods(d.g)[0].toUpperCase()+goods(d.g).slice(1)+'. A drone takes it back for you.');
    X.send(q.x,q.y+.4,q.z)
  }
  else if(d.t=='relic'){X.sound('place');q.g.visible=false;X.bubble(q.x,q.y,q.z,20,.5);MAGPIE.taken();TECH.taken(q,'The humming relic')}
  else if(d.t=='part'){X.sound('place');q.g.visible=false;X.bubble(q.x,q.y,q.z,14,.4);TECH.taken(q,d.name)}
  else if(d.t=='print'){
    const b=BP.find(b=>b.id==d.id),n=pieces(b.id);
    X.sound(full(b)?'place':'note');
    q.g.visible=false;
    X.bubble(q.x,q.y,q.z,8,.3);
    toast(b.name,full(b)?`That is the last piece. ${X.story()?`Make it at ${GEAR.benchAt()}`:`${api.hint()} to make it`}.`:`Blueprint piece ${n} of ${b.n}. ${b.txt}`);
    badge()
  }
  else if(d.t=='plan'||d.t=='coin'){X.sound('place');q.g.visible=false;X.bubble(q.x,q.y,q.z,8,.3);NOOKS.took(q)}
  else if(d.t=='seed'){X.sound('place');q.g.visible=false;X.bubble(q.x,q.y,q.z,8,.3);SEEDS.took(q)}
  else{
    const k=KEEP[d.id];
    X.sound('place');
    q.g.visible=false;
    X.bubble(q.x,q.y,q.z,8,.3);
    api.found(k.name,k.txt+KEEPSAKES.news(),`keepsake ${KEEPSAKES.count()} of ${Object.keys(KEEP).length}`,shot(d.id,k.mk))
  }
  X.changed();return true};
/* Made at a workbench, on the boat or in the base, with the rest of your gear (Tyler, Dec 28 2026: "so i need a crafter to make the commuter").
   js/game/gear.js shows them there. The old sandbox has no workbench, so there the journal still makes them. */
api.whole=id=>full(BP.find(b=>b.id==id))&&!api.made.has(id);
api.make=(id,hush)=>{if(!api.whole(id))return false;api.made.add(id);calc();badge();hush||X.sound('build');X.changed();return true};
api.icon=id=>ICON[id];
api.hint=()=>X.small||matchMedia('(pointer:coarse)').matches?'Open your journal':'Press J';
const mark=q=>{const i=items.indexOf(q),a=api.gleam.geometry.attributes.k;a.setX(i,q.got?0:1);a.needsUpdate=true};
const e1=new T.Vector3,d0=q=>q.d.t=='relic';
api.update=(dt,t,o)=>{if(!api.ready)return;const p=o.p,fw=o.fw;let best=null,bs=0;const FAR=X.small?45:65,FN=X.small?10:18;
  for(const q of items){const dx=q.x-p.x,dz=q.z-p.z,h=Math.hypot(dx,dz);
  if(q.d.wait&&q.hid!==!q.d.wait()){q.hid=!q.hid;api.gleam.geometry.attributes.k.setX(items.indexOf(q),q.hid||q.got?0:1);api.gleam.geometry.attributes.k.needsUpdate=true}
  if(q.d.t!='box'&&q.got||q.hid){q.g.visible=false;continue}
  q.g.visible=h<(d0(q)?200:FAR);
  if(!q.g.visible)continue;
  q.g.traverse(o=>{if(o.userData.fine)o.visible=h<FN});
    if(q.spin){q.spin.rotation.y=t*.8+q.ry;q.spin.position.y=S(t*1.4+q.x)*.07}
    if(q.lid){if(q.got&&q.a<1)q.a=Math.min(1,q.a+dt*1.5);const e=1-Math.pow(1-q.a,3);q.lid.rotation.x=-e*(1.75+.12*S(Math.min(1,q.a*1.2)*PI*2)*(1-q.a))}
    if(o.on&&!q.got){const dy=q.y+(q.lid?.35:0)-p.y,d=Math.hypot(dx,dy,dz);if(d<3.8){const c=(dx*fw.x+dy*fw.y+dz*fw.z)/(d||1),v=c-d*.05;if(c>(d<1.8?.05:.55)&&v>bs){bs=v;best=q}}}}
  tgt=best;
  if(toastT>0&&(toastT-=dt)<=0)el.toast.classList.remove('on')};
api.marks=p=>[...TECH.marks(p),...(api.n.scan?items.filter(q=>!q.got&&!(q.d.wait&&!q.d.wait())).map(q=>[q,Math.hypot(q.x-p.x,q.z-p.z)]).filter(a=>a[1]<api.n.scan&&a[1]>4).sort((a,b)=>a[1]-b[1]).slice(0,3).map(([q,d])=>[q.x,q.z,q.d.t=='print'?'#6fc3ff':q.d.t=='keep'?'#ffb8e0':'#ffd27a',toFeet(d),0]):[])];
/* ---------- the journal ---------- */
api.toast=(a,b)=>toast(a,b);
/* something for your collection: a gold line says so, with a picture of it, and the journal opens on that page next time (Tyler, Jan 1 2027,
   picked up a coin with a bull: "is that a collectable? If so can we say you found a collectible") */
// any other find with a gold line and a picture (SECRETS.found)
api.card=(a,b,top,pic)=>{toast(a,b,top,pic);el.toast.classList.add('plan');tab='keep'};
api.found=(a,b,what,pic)=>{toast(a,`${b} ${X.small?'It is in your journal now':'Press J to see it in your collection'}.`,`Collectible found: ${what}`,pic);tab='keep'};
function toast(a,b,top='',pic=''){
  const q=s=>el.toast.querySelector(s),i=q('img');
  q('em').textContent=top;
  i.hidden=!pic;
  if(pic)i.src=pic;
  el.toast.classList.toggle('found',!!top);
  el.toast.classList.remove('plan');
  q('b').textContent=a;
  q('span').textContent=b;
  el.toast.classList.add('on');
  toastT=Math.max(7,NOTES.secs(b))
}
// journal pictures go through snap() in game/loading.js, which reuses effects that are already prepared
function shot(id,f){
  if(shots[id])return shots[id];
  const g=mesh(id,f);
  g.rotation.y=id=='print'?.3:-.5;
  g.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3),r=b.getSize(new T.Vector3).length()*.5,k=new T.PerspectiveCamera(27,240/190,.01,50);
  k.position.set(c.x,c.y+r*1.35,c.z+r*3.7);
  k.lookAt(c);
  return shots[id]=snap(g,k,{square:1,ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.4,from:[4,7,6]})
}
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function badge(){const n=BP.some(b=>full(b)&&!api.made.has(b.id));el.btn.classList.toggle('new',n||NOTES.fresh.length>0)}
api.badge=()=>el&&badge();
function ui(){const st=mk('style');
st.textContent=`#ltoast{position:fixed;left:50%;bottom:calc(var(--dock,120px) + 8px);transform:translate(-50%,14px);box-sizing:border-box;width:min(460px,calc(100vw - 20px));padding:9px 16px 12px;opacity:0;transition:opacity .4s,transform .4s,bottom .25s;pointer-events:none;z-index:5}#ltoast.on{opacity:1;transform:translate(-50%,0)}#ltoast em{display:none}#ltoast.found{display:grid;grid-template-columns:84px 1fr;column-gap:14px;align-items:center}#ltoast.found img{width:84px;height:84px;object-fit:contain;grid-row:1/4}#ltoast.found em{display:block;font-style:normal;font-size:15px;font-weight:700;color:var(--gold)}#ltoast b{display:block;font-size:20px;line-height:1.2}#ltoast span{display:block;font-size:16px;margin-top:3px}
#jr{position:fixed;inset:0;z-index:7;background:#03202cd9;display:grid;place-items:center;grid-template-rows:100%;padding:12px}#jr nav button{padding:0 14px;font-size:16px}#jr>div{width:min(860px,100%);height:min(660px,100%);display:grid;grid-template-rows:auto 1fr}
#jr main{overflow:auto;padding:14px;display:grid;gap:10px;align-content:start;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr))}#jr article{display:grid;grid-template-columns:76px 1fr;column-gap:12px;padding:12px;align-content:start;text-align:left}#jr article svg,#jr article img{width:76px;height:76px;grid-row:1/4;border-radius:8px;background:#0d3a48;object-fit:contain}#jr h3{margin:0;font-size:18px;line-height:1.2}#jr p{margin:3px 0 0;font-size:15px;line-height:1.35;color:var(--soft)}
#jr .pc{display:flex;gap:6px;margin-top:8px;align-items:center;font-size:14px;font-weight:600;color:var(--soft);flex-wrap:wrap}#jr .pc i{width:26px;height:18px;border-radius:4px;border:2px dashed #5f8289}#jr .pc i.on{background:#3f97f5;border:2px solid #8cc4ff;box-shadow:none}#jr article button{margin-top:9px;padding:0 16px;justify-self:start}#jr .done{box-shadow:inset 0 0 0 2px #2a9a8f}#jr .none{opacity:.72}#jr .full{grid-column:1/-1}
#bLog{position:relative}#bLog.new::after{content:'';position:absolute;right:5px;top:5px;width:11px;height:11px;border-radius:50%;background:#d8431f}@media(max-width:480px){#jr{padding:6px}#jr nav{gap:5px;padding:8px 6px}#jr nav button{padding:0 9px;font-size:15px}}`;
document.head.append(st);
  const toast=mk('div');
  toast.id='ltoast';
  toast.className='metal small';
  toast.setAttribute('role','status');
  toast.append(mk('img'),mk('em'),mk('b'),mk('span'));
  toast.firstChild.alt='';
  toast.firstChild.hidden=true;
  const jr=mk('div');
  jr.id='jr';
  jr.hidden=true;
  const box=mk('div','metal'),nav=mk('nav','plate'),main=mk('main');
  box.append(nav,main);
  jr.append(box);
  document.body.append(toast,jr);
  const btn=mk('button','ico');
  btn.id='bLog';
  btn.setAttribute('aria-label','Open your journal');
  btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 3.500h12.500v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM4 17.500h14.500M9 8h6M9 11.500h4"/></svg>';
  btn.onclick=()=>{api.toggle();btn.blur()};
  const sd=document.getElementById('side');
  sd&&sd.append(btn);
  el={toast,jr,nav,main,btn};
  jr.addEventListener('pointerdown',e=>{if(e.target==jr)api.toggle(false)});
  addEventListener('keydown',e=>{if(e.code=='KeyJ'&&!e.repeat&&!document.body.classList.contains('menu'))api.toggle();if(e.code=='Escape'&&!jr.hidden)api.toggle(false)})}
api.toggle=v=>{
  const o=v??el.jr.hidden;
  if(!o&&el.jr.hidden)return;
  el.jr.hidden=!o;
  if(typeof INV!='undefined')o?INV.host('log'):INV.left('log');
  if(o){if(NOTES.fresh.length&&!el.toast.matches('.on.found'))tab='note';if(document.pointerLockElement)document.exitPointerLock();draw()}
  X.sound('map')
};
const ICON={scooter:'M8 32h34a10 10 0 0 1 0 20H8zM20 32V18h16v14M50 36h6M50 48h6M14 18h28',fins:'M10 34c0-14 4-26 10-26s7 12 6 26c-1 14-4 30-9 30S10 48 10 34zM36 34c0-14 4-26 10-26s7 12 6 26c-1 14-4 30-9 30S36 48 36 34z',satchel:'M12 28h40v28a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6zM20 28v-8a12 12 0 0 1 24 0v8M12 40h40M29 37h6v8h-6z',lamp:'M8 26h26v16H8zM34 22l10-4v32l-10-4zM50 26l8-4M51 34h9M50 42l8 4',cutter:'M10 54l22-22M28 22l14 14M35 15l14 14-7 7-14-14zM48 12v6M56 20h-6M55 11l-5 5',tank:'M14 22a8 8 0 0 1 16 0v34a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4zM34 22a8 8 0 0 1 16 0v34a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4zM22 14V8h20v6M32 8V4',scan:'M32 56a24 24 0 1 1 24-24M32 44a12 12 0 1 1 12-12M32 32l18-18M46 50l6 6M52 50l-6 6',reb:'M14 24h36v14a18 18 0 0 1-36 0zM24 38h16M14 28C6 28 6 48 16 50M50 28c8 0 8 20-2 22'};
function draw(){const{nav,main}=el,T3=[['print','Blueprints'],['keep','Collection'],['note','Notes']];
nav.replaceChildren(...T3.map(([k,n])=>{const b=mk('button','',n);b.setAttribute('aria-pressed',tab==k);b.onclick=()=>{tab=k;draw()};return b}));
const x=mk('button','x','Close');
x.onclick=()=>api.toggle(false);
nav.append(x);
const L=[];
  if(tab=='print')for(const b of BP){if(b.gone&&!api.made.has(b.id))continue;
  const n=pieces(b.id),a=mk('article'),on=api.made.has(b.id),known=n>0;
  a.className=on?'done':known?'':'none';
  a.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 64 68" fill="none" stroke="${known?'#7cc6ff':'#5f8289'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[b.id]}"/></svg>`);
  a.append(mk('h3','',known?b.name:'Unknown blueprint'),mk('p','',known?b.txt:'Look for glowing blue sheets.'));
  const r=mk('div','pc');
      if(on)r.append(mk('span','','Made. You have it with you.'));else{for(let i=0;i<b.n;i++)r.append(mk('i',i<n?'on':''));r.append(mk('span','',`${n} of ${b.n} pieces`))}
      a.append(r);
      if(!on&&full(b)){
        if(X.story())r.append(mk('span','',`Make it at ${GEAR.benchAt()}`));else{const bt=mk('button','go','Make it');bt.style.gridColumn='2';bt.onclick=()=>{api.make(b.id);draw()};a.append(bt)}
      }
      L.push(a)}
  else if(tab=='keep')L.push(KEEPSAKES.page(),NOOKS.page()); // js/game/keepsakes.js, nooks.js
  else{
    const F=PLACES.items.filter(q=>q.got);
    if(!F.length)L.push(mk('p','full','No notes yet. Little brass canisters hold them, at the old places around the reef.'));
    const nw=[...NOTES.fresh];
    for(const q of[...nw,...F.filter(q=>!nw.includes(q))]){
      const a=mk('article','full note'+(nw.includes(q)?' new':''));
      a.append(mk('h3','',q.name),mk('small','',TYPES[q.site.t].name+(nw.includes(q)?', new':'')),mk('p','',q.txt));
      L.push(a)
    }
    NOTES.read()
  }
  if(tab=='keep'){const t=TECH.list();if(t)L.push(mk('p','full',t))}
  const bx=items.filter(q=>q.d.t=='box');
  const s=mk('p','full',`${bx.filter(q=>q.got).length} of ${bx.length} crates opened, ${items.filter(q=>q.got&&q.d.t=='print').length} of ${items.filter(q=>q.d.t=='print').length} blueprint pieces, ${items.filter(q=>q.got&&q.d.t=='keep').length} of ${Object.keys(KEEP).length} keepsakes, ${PLACES.items.filter(q=>q.got).length} of ${PLACES.items.length} notes.`);
  s.style.fontWeight=600;
  main.replaceChildren(s,...L)}
// for the inventory: gear you made, and keepsakes you found with their pictures
api.gear=()=>BP.filter(b=>api.made.has(b.id)).map(b=>({id:b.id,name:b.name,txt:b.txt,icon:ICON[b.id]})); // where each is worn: js/game/wear.js
api.kept=()=>items.filter(q=>q.got&&q.d.t=='keep').map(q=>({name:KEEP[q.d.id].name,txt:KEEP[q.d.id].txt,pic:shot(q.d.id,KEEP[q.d.id].mk)}));
// the same for the collection (js/game/keepsakes.js): every keepsake, found or not
api.keeps=()=>items.filter(q=>q.d.t=='keep').map(q=>({id:q.d.id,got:q.got,where:q.where,name:KEEP[q.d.id].name,txt:KEEP[q.d.id].txt}));
api.shot=id=>shot(id,KEEP[id].mk);
// a crate to put anywhere, closed: turn userData.lid to open it (weather.js)
api.box=kind=>{const g=new T.Group,l=new T.Group,m=M[kind];g.add(mesh(kind+'B',m.base));l.position.set(0,m.hinge,m.back);l.add(mesh(kind+'L',m.lid));g.add(l);g.userData.lid=l;return g};
api.pic=shot; // the same picture for anything else: a name for it and its shape
api.model=id=>mesh(id,KEEP[id].mk);
api.show=t=>{tab=t;api.toggle(true)};
api.loads=0; // goes up with every game that is opened
api.dump=()=>({v:2,got:items.filter(q=>q.got).map(q=>q.key),made:[...api.made]});
api.load=d=>{api.loads++;
NOTES.reset();
d=d||{};
const g=new Set(d.got||[]);
api.made.clear();
for(const m of d.made||[])api.made.add(m);
if(d.got&&!d.v)api.made.add('scooter'); // everyone had the scooter before it was a blueprint
  for(const q of items){q.got=g.has(q.key);q.a=q.got?1:0;mark(q)}X.recall();tgt=null;calc();badge()};
return api})();
