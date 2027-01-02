/* ---------- The ancient things each landmark hides: that together open its tech pack ----------
   Load after atlantis.js, galleon.js, carrier.js, harbor.js and what stands in the harbor, before loot.js. One global: PARTS. The packs themselves are in js/game/tech.js.
   PARTS.galleon, .wreck, .harbor, .atlantis, .cave (the Lantern Deep), .babylon   {n, one, more, L}: the landmark, what one find is called, and more than one. L is the finds:
     name           what the card says when you take it
     txt            its little story. Not shown: Tyler wants only names (Dec 28 2026)
     room           where to look, for the hint: "Artifact detected near the galley"
     note           words on a paper tag that is tied to it. Shown when you take it (Tyler, Jan 2 2027: "maybe some of them should have little notes attached")
     at             where it floats, in the landmark's own space
     mk(k)          its shape, about half a metre, round the middle of the Kit. Kinds of js/masonry.js: 46 crystal, 52 old gold
   LOOT turns every one into a find of type 'part' (keys galleon7, wreck11, atlantis0 and on), so what you have is saved with the other finds.
   Never change the order or take one out: saves count on their numbers. */
const PARTS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,GOLD='#e0ab45',PALE='#f0cf86',AQUA='#7dfbe8',SUN='#ffd98a',MOON='#d9ecff';
const V=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z);
const gold=(k,g,x=0,y=0,z=0,a=0,b=0,c=0,col=GOLD)=>k.add(g,col,0,k.m(x,y,z,a,b,c),52);
const glow=(k,g,x=0,y=0,z=0,a=0,b=0,c=0,col=AQUA)=>k.add(g,col,.6,k.m(x,y,z,a,b,c),46);
const ring=(R,w,n=40)=>new T.TorusGeometry(R,w,8,n);
const ball=(r,n=18)=>new T.SphereGeometry(r,n,Math.ceil(n*.6));
const gem=r=>new T.OctahedronGeometry(r);
const lathe=(L,n=28)=>new T.LatheGeometry(L.map(p=>V(...p)),n);
const rod=(r,h,r1=r)=>new T.CylinderGeometry(r1,r,h,12);
// a disc standing upright, with a rim on both sides
const disc=(k,R,col)=>{gold(k,rod(R,.035),0,0,0,PI/2,0,0,col);gold(k,ring(R,.028))};
const P=GALLEON.PLAN,on=(x,deck,up,z)=>GALLEON.placed(x,P[deck]+up,z);

const galleon={n:'The Greedy Magpie',one:'artifact',more:'artifacts',L:[
  {name:'Sun plate',room:'the hold',at:on(-3.6,'hold',1.7,-1.6),
    txt:'A golden plate with the sun on it. It is warm, as if somebody has only just finished lunch.',
    mk(k){
      disc(k,.3,PALE);
      for(const s of[-1,1])glow(k,ball(.12),0,0,s*.02,0,0,0,SUN);
      for(let i=0;i<12;i++){
        const a=i/12*TAU,r=i%2?.2:.215;
        for(const s of[-1,1])gold(k,new T.ConeGeometry(.024,i%2?.08:.13,4),S(a)*r,C(a)*r,s*.03,0,0,-a);
        glow(k,gem(.024),S(a)*.36,C(a)*.36)
      }
    }},
  {name:'Pocket moon',room:'the vault, behind the hold',at:on(.2,'hold',1.7,-27.4),
    txt:'It always shows tonight\'s moon. Down here that is worth more than all the gold around it.',
    mk(k){
      glow(k,ball(.17,24),0,0,0,0,0,0,MOON);
      for(const[a,b,r]of[[.3,.5,.05],[1.4,-.3,.035],[3.4,.2,.055],[4.6,-.5,.04],[5.4,.6,.03]])
        gold(k,ring(r,.008,16),S(a)*C(b)*.168,S(b)*.168,C(a)*C(b)*.168,-b,a,0,PALE);
      gold(k,new T.TorusGeometry(.27,.022,8,40,PI*1.5),0,0,0,0,0,PI*.75);
      for(const s of[-1,1])glow(k,gem(.045),s*.19,.19)
    }},
  {name:'Key without teeth',room:'the cells, at the front of the hold',at:on(-3.6,'hold',1.7,25.4),
    txt:'It fits no lock on this ship. The crew put it in a cell anyway, to be on the safe side.',
    mk(k){
      gold(k,rod(.028,.46),0,-.08,0);
      gold(k,ring(.12,.026),0,.27);
      glow(k,gem(.075),0,.27);
      gold(k,ball(.045),0,.13);
      gold(k,ball(.04),0,-.31);
      for(const y of[-.2,-.02])gold(k,ring(.036,.012,16),0,y,0,PI/2,0,0,PALE)
    }},
  {name:'Tuning fork',room:'the musician\'s cabin, on the deck with the cannons',at:on(3.5,'gun',1.7,-30.5),
    txt:'It rings by itself when you swim past. Always the same note, and always in tune, which the crew was not.',
    mk(k){
      gold(k,new T.TorusGeometry(.09,.025,8,20,PI),0,-.02,0,PI);
      for(const s of[-1,1]){gold(k,rod(.025,.36),s*.09,.16);glow(k,gem(.045),s*.09,.38)}
      gold(k,rod(.024,.2),0,-.21);
      gold(k,ball(.045),0,-.32);
      glow(k,ring(.16,.008),0,.22,0,PI/2)
    }},
  {name:'Star plate',room:'the chart room, at the back of the deck with the cannons',at:on(.2,'gun',2,-39.4),
    txt:'Stars, in gold. All of them are in the wrong place, unless you stand on the bottom of the sea.',
    mk(k){
      gold(k,rod(.3,.03),0,0,0,PI/2,0,0,'#2c6f86');
      gold(k,ring(.3,.028));
      gold(k,ring(.19,.01),0,0,.02);
      gold(k,ring(.19,.01),0,0,-.02);
      const L=[[-.18,.12],[-.08,.19],[.04,.1],[.15,.16],[.2,-.02],[.06,-.08],[-.06,-.19],[-.2,-.06]];
      for(const s of[-1,1])L.forEach(([x,y],i)=>glow(k,gem(i%3?.022:.034),x*s,y,s*.03,0,0,0,i%3?AQUA:SUN))
    }},
  {name:'Shell phone',room:'the crew\'s hammocks, under the front deck',at:on(0,'gun',2.1,31.5),
    txt:'Hold it to your ear and you hear the sea. Then the sea asks who is calling.',
    mk(k){
      for(let i=0;i<15;i++){
        const t=i/14,a=t*TAU*1.6,r=.17*(1-t*.8);
        gold(k,ball(.13*(1-t*.82),14),S(a)*r*.75,-.1+t*.36,C(a)*r*.75,0,0,0,i%2?GOLD:PALE)
      }
      glow(k,ball(.1,16).scale(1,1.3,.6),.02,-.14,.2);
      gold(k,ring(.12,.018,24).scale(1,1.3,1),.02,-.14,.2);
      glow(k,gem(.04),0,.33)
    }},
  {name:'Bottle of daylight',room:'the galley, at the front of the top deck',at:on(-5,'main',1.85,26.5),
    txt:'Somebody put an afternoon in a bottle. The cook used it to find the salt.',
    mk(k){
      glow(k,lathe([[0,-.24],[.13,-.24],[.16,-.2],[.16,.02],[.12,.1],[.05,.16],[.05,.24],[0,.24]]),0,0,0,0,0,0,SUN);
      for(const y of[-.2,.02])gold(k,ring(.165,.014),0,y,0,PI/2);
      for(let i=0;i<4;i++){const a=i/4*TAU;gold(k,rod(.01,.23),S(a)*.168,-.09,C(a)*.168)}
      gold(k,ball(.065),0,.28);
      gold(k,ring(.055,.014,20),0,.2,0,PI/2)
    }},
  {name:'Golden fork',room:'the long table, in front of the captain\'s door',at:on(4.6,'main',1.95,-21.4),
    txt:'Or a very small trident. The captain ate peas with it, one at a time.',
    mk(k){
      gold(k,rod(.022,.46),0,-.12);
      gold(k,rod(.02,.26),0,0,0,0,0,PI/2);
      gold(k,rod(.018,.3),0,.13);
      for(const s of[-1,1])gold(k,rod(.018,.2),s*.13,.09);
      for(const[x,y]of[[0,.32],[-.13,.23],[.13,.23]])gold(k,new T.ConeGeometry(.04,.1,4),x,y,0,0,0,0,PALE);
      glow(k,gem(.055),0,0,.02);
      gold(k,ball(.04),0,-.36)
    }},
  {name:'The drop that stays',room:'the bedroom, on top at the back',at:on(.7,'quarter',1.7,-37),
    txt:'One drop of water that will not mix with the rest of the sea. It was keeping the bathtub company.',
    mk(k){
      glow(k,lathe([[0,-.22],[.1,-.2],[.17,-.12],[.18,-.03],[.14,.08],[.07,.2],[.02,.3],[0,.33]]));
      gold(k,ring(.26,.018),0,-.04,0,PI/2);
      gold(k,ring(.26,.018),0,-.04,0,PI/2,.9);
      for(let i=0;i<3;i++){const a=i/3*TAU;gold(k,ball(.032),S(a)*.26,-.04,C(a)*.26,0,0,0,PALE)}
    }}
]};

// the crew pulled these up with the anchor, one by one, and found a use for each
const Q=CARRIER.PLAN,to=(x,y,z)=>CARRIER.placed(x,y,z),IX=-16;
const cog=(k,R,n,z=0,col=GOLD)=>{
  gold(k,ring(R,.035),0,0,z,0,0,0,col);
  for(let i=0;i<n;i++){const a=i/n*TAU;gold(k,new T.BoxGeometry(.05,.07,.06),S(a)*(R+.05),C(a)*(R+.05),z,0,0,-a,col)}
  for(let i=0;i<3;i++)gold(k,rod(.014,R*2),0,0,z,0,0,i/3*PI,PALE)
};
const wreck={n:'The Cold Comfort',one:'artifact',more:'artifacts',L:[
  {name:'The part nobody ordered',room:'the engine room, at the bottom',at:to(-1.6,Q.low+1.6,-19.6),
    txt:'The engineers fitted it by mistake. She went three knots faster, and nobody wanted to write the report.',
    note:'Not on any drawing. Engine runs smoother with it. Leave it in.',
    mk(k){
      glow(k,ball(.13));
      for(const[a,b]of[[0,0],[PI/2,0],[0,PI/2]])gold(k,ring(.2,.02),0,0,0,a,b);
      for(const s of[-1,1]){gold(k,rod(.09,.1,.05),0,s*.25,0,s<0?PI:0);gold(k,rod(.03,.12),0,s*.34)}
    }},
  {name:'Warm stone',room:'the cold room, at the bottom near the front',at:to(0,Q.low+1.6,39.4),
    txt:'It is always warm. They kept it in the cold room to see who would win. The stone won.',
    note:'Do not open this door after dark. It gets louder.',
    mk(k){
      glow(k,new T.IcosahedronGeometry(.19,0),0,0,0,0,0,0,'#ff9a5a');
      for(let i=0;i<4;i++)gold(k,new T.TorusGeometry(.23,.02,8,24,PI),0,0,0,PI,i/4*PI);
      gold(k,lathe([[0,-.3],[.14,-.3],[.09,-.25],[.04,-.2],[0,-.2]]))
    }},
  {name:'Patient spring',room:'the sickbay',at:to(4.2,Q.crew+1.6,18.4),
    txt:'It uncoils a little every day. The doctor looked in each morning and wrote: improving.',
    mk(k){
      const P=[];
      for(let i=0;i<=90;i++){const t=i/90,a=t*TAU*5;P.push(new T.Vector3(S(a)*(.15-.05*t),-.24+t*.48,C(a)*(.15-.05*t)))}
      gold(k,new T.TubeGeometry(new T.CatmullRomCurve3(P),110,.02,6));
      for(const s of[-1,1])gold(k,rod(.15-(s>0?.05:0),.03),0,s*.27);
      glow(k,gem(.07),0,.02)
    }},
  {name:'Ice cream gear',room:'the mess, by the ice cream machine',at:to(4.4,Q.crew+1.75,34.3),
    txt:'The secret of the ice cream. It turns by itself, and has never once asked for a break.',
    note:'Found in the sand with the rest. It fits the machine. Nobody tell the admiral.',
    mk(k){
      cog(k,.23,14);
      cog(k,.12,9,.09,PALE);
      for(const s of[-1,1])glow(k,ball(.07),0,0,s*.06,0,0,0,'#ffb6cf')
    }},
  {name:'Lucky die',room:'the bunks',at:to(0,Q.crew+1.65,47),
    txt:'It always lands on the number you were thinking of. Nobody would play with its owner anymore.',
    note:'From the beach. It hums when you hold it to your ear. So does everything else here.',
    mk(k){
      gold(k,new T.BoxGeometry(.3,.3,.3),0,0,0,.6,.5,.2);
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(.6,.5,.2)),v=new T.Vector3;
      const D=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]]];
      D.forEach((L,a)=>{for(const s of[-1,1])for(const[p,q]of L){v.setComponent(a,s*.152);v.setComponent((a+1)%3,p*.08);v.setComponent((a+2)%3,q*.08);v.applyMatrix4(m);glow(k,ball(.032,10),v.x,v.y,v.z)}});
      glow(k,ring(.3,.008),0,0,0,PI/2)
    }},
  {name:'Spool without end',room:'the parachute room, near the back',at:to(-2.5,Q.crew+1.6,-41.1),
    txt:'Golden thread. They sewed forty parachutes with it, and it is still full.',
    mk(k){
      for(const s of[-1,1])gold(k,rod(.18,.035),0,s*.19);
      for(let i=0;i<9;i++)gold(k,ring(.12,.022,24),0,-.15+i*.0375,0,PI/2,0,0,i%2?PALE:SUN);
      gold(k,rod(.05,.5));
      for(const s of[-1,1])glow(k,gem(.05),0,s*.28);
      // the loose end comes off the winding itself and hangs down in a curl
      const E=[[.1,.06,-.09],[.142,.06,.02],[.15,.05,.1],[.2,0,.16],[.25,-.1,.17],[.22,-.2,.12],[.25,-.28,.05],[.3,-.31,.1]].map(q=>V3(...q));
      gold(k,new T.TubeGeometry(new T.CatmullRomCurve3(E),40,.012,6),0,0,0,0,0,0,SUN)
    }},
  {name:'Wheel that floats',room:'the hangar, by the engine on its stand',at:to(-1.5,Q.hang+1.7,2.6),
    txt:'It hangs a finger above any rail and will not say why. The mechanics used it as a doorstop.',
    mk(k){
      gold(k,ring(.24,.05));
      gold(k,ring(.24,.03),0,0,.06,0,0,0,PALE);
      for(let i=0;i<5;i++){const a=i/5*TAU;gold(k,rod(.016,.2),S(a)*.12,C(a)*.12,0,0,0,-a)}
      glow(k,ball(.075));
      glow(k,ring(.32,.01))
    }},
  {name:'Ring that listens',room:'the bridge, up in the tower',at:to(IX-.9,Q.isle[1]+1.6,5.2),
    txt:'It hums when the sea hums first. The radio man wrote "enemy base". He did not believe it either.',
    note:'Quiet until midnight. Then it rang, once.',
    mk(k){
      gold(k,ring(.25,.03));
      for(let i=0;i<4;i++)glow(k,ring(.19-i*.05,.008,30),0,0,(i-1.5)*.03);
      for(let i=0;i<8;i++){const a=i/8*TAU;glow(k,gem(.028),S(a)*.3,C(a)*.3)}
      gold(k,rod(.03,.14),0,-.35)
    }},
  {name:'Admiral Biscuit\'s bell',room:'the captain\'s cabin, in the tower',at:to(IX+.5,Q.isle[0]+1.75,-3.4),
    txt:'From the cat\'s collar. It rings in rooms she has not walked into yet.',
    mk(k){
      gold(k,ball(.19,24));
      gold(k,ring(.193,.018),0,0,0,PI/2,0,0,PALE);
      glow(k,new T.BoxGeometry(.26,.02,.02),0,-.12,.14);
      for(const s of[-1,1])glow(k,ball(.032,10),s*.12,-.12,.13);
      gold(k,ring(.055,.018,20),0,.23);
      glow(k,gem(.045),0,.05,.2)
    }},
  {name:'Pocket propeller',room:'the submarine beside her',at:CARRIER.onSub(0,.3,4),
    txt:'No bigger than a hand, and it pulls like a much larger one. Hold on to your hat, and to it.',
    mk(k){
      for(let i=0;i<4;i++){
        const a=i/4*TAU,g=ball(.12,16).scale(.62,1,.12).rotateY(.6).translate(0,.17,0);
        gold(k,g.rotateZ(-a),0,0,0,0,0,0,i%2?PALE:GOLD)
      }
      gold(k,ball(.07).scale(1,1,1.6));
      glow(k,gem(.055),0,0,.12);
      glow(k,ring(.31,.009))
    }}
]};

// the paper tags, each on a bit of string
for(const q of wreck.L)if(q.note){
  const mk=q.mk;
  q.mk=k=>{
    mk(k);
    const s=new T.CatmullRomCurve3([[.02,-.2,.1],[.12,-.27,.15],[.2,-.26,.17],[.25,-.31,.18]].map(p=>V3(...p)));
    k.add(new T.TubeGeometry(s,14,.006,5),'#b9a77c',0,null,47);
    k.add(new T.BoxGeometry(.2,.26,.008),'#efe3c2',0,k.m(.29,-.44,.18,.12,.25,.22),47);
    for(let i=0;i<4;i++)k.add(new T.BoxGeometry(i==3?.08:.14,.01,.012),'#4a4a52',0,k.m(.29,-.44,.18,.12,.25,.22).multiply(k.m(i==3?-.03:0,.06-i*.045,0)),47)
  }
}

// Atlantis: twenty, one to a room. Each `at` is in the space of its own building
const A=ATLANTIS,AP=A.PLAN,fr=A.kit.frame;
const inF=(F,x,y,z)=>{const[a,b]=F.to(x,z);return[a,F.y+y,b]};
const pal=fr(...AP.palace),lib=fr(...AP.library),wing=i=>fr(0,0,0,i*PI/2,lib),house=i=>fr(AP.villas[i][0],AP.villas[i][1],0,AP.villas[i][2]);
const slab=(w,h,d)=>new T.BoxGeometry(w,h,d);
const atlantis={n:'Atlantis',one:'artifact',more:'artifacts',L:[
  {name:'First brick',room:'the hall under the temple',at:[7.4,10.7,7.4],
    txt:'The very first stone of the city. Somebody scratched on it: that will do for now.',
    mk(k){
      gold(k,slab(.5,.24,.28),0,0,0,0,0,0,'#e9e2cf');
      for(const x of[-.2,.2])gold(k,slab(.03,.26,.3),x);
      for(const s of[-1,1])for(let i=0;i<4;i++)glow(k,slab(.05,.012,.01),-.12+i*.08,.03*(i%2),s*.142)
    }},
  {name:'Second place',room:'the arena',at:[AP.arena[0]+5,2.4,AP.arena[1]+5],
    txt:'A golden wreath from the great shell race. It was worn proudly, with the writing turned to the back.',
    mk(k){
      gold(k,new T.TorusGeometry(.24,.016,8,40,5.4),0,0,0,0,0,PI/2+.44);
      for(let i=0;i<22;i++){const a=.5+i/21*5.28,e=i%2?.055:-.055;gold(k,ball(.05,8).scale(.42,1.2,.2),S(a)*(.24+e),C(a)*(.24+e),0,0,0,-a+PI/2+(i%2?.5:-.5),i%3?GOLD:PALE)}
      glow(k,gem(.05),0,-.25)
    }},
  {name:'Pocket north star',room:'the observatory',at:[AP.sky[0]+3.6,2.9,AP.sky[1]+3.2],
    txt:'For finding north when the real one is behind the sea. It is always a little smug about it.',
    mk(k){
      glow(k,ball(.1),0,0,0,0,0,0,SUN);
      for(let i=0;i<8;i++){const a=i/8*TAU,l=i%2?.12:.24;for(const s of[-1,1])gold(k,new T.ConeGeometry(.035,l,4),S(a)*(.08+l/2),C(a)*(.08+l/2),0,0,0,-a)}
      gold(k,ring(.2,.01))
    }},
  {name:'Everyone\'s key',room:'a house by the avenue',at:inF(house(0),0,2.2,1.4),
    txt:'It opens every door in Atlantis. They did not worry about that sort of thing.',
    mk(k){
      gold(k,rod(.026,.44),0,-.08);
      for(const[x,y]of[[0,.29],[-.09,.2],[.09,.2]])gold(k,ring(.07,.018,20),x,y);
      for(const y of[-.27,-.19])gold(k,slab(.1,.035,.03),.06,y);
      glow(k,gem(.05),0,.2,0)
    }},
  {name:'Shopping list',room:'a house by the avenue',at:inF(house(3),0,2.2,1.4),
    txt:'A tablet that writes by itself. It says: fish, lamp oil, fish.',
    mk(k){
      gold(k,slab(.36,.48,.04),0,0,0,0,0,0,'#2c6f86');
      for(const s of[-1,1]){gold(k,slab(.4,.035,.06),0,s*.25);gold(k,slab(.035,.52,.06),s*.19)}
      for(const s of[-1,1])for(let i=0;i<5;i++)glow(k,slab(.24-.05*(i*3%4),.022,.01),-.02,.16-i*.08,s*.024)
    }},
  {name:'Crown for guests',room:'the throne room of the palace',at:inF(pal,0,1.8,-6.8),
    txt:'The king had it made for visitors, so that nobody at the table would feel left out.',
    mk(k){
      gold(k,new T.CylinderGeometry(.21,.19,.12,28,1,true));
      gold(k,new T.CylinderGeometry(.2,.18,.12,28,1,true).scale(-1,1,1));
      for(const y of[-.06,.06])gold(k,ring(y<0?.19:.21,.016),0,y,0,PI/2);
      for(let i=0;i<8;i++){const a=i/8*TAU;gold(k,new T.ConeGeometry(.04,i%2?.12:.2,4),S(a)*.21,i%2?.12:.16,C(a)*.21);glow(k,gem(.026),S(a)*.21,i%2?.2:.28,C(a)*.21);glow(k,gem(.022),S(a)*.205,0,C(a)*.205)}
    }},
  {name:'Cup without a bottom',room:'the banquet hall of the palace',at:inF(pal,-22,2.05,12.5),
    txt:'It never runs dry. After the first party they kept it on the high shelf.',
    mk(k){
      gold(k,lathe([[0,-.28],[.13,-.28],[.12,-.24],[.03,-.2],[.03,-.06],[.12,.02],[.17,.14],[.18,.26],[.165,.26],[.15,.14],[0,.04]]));
      glow(k,new T.CircleGeometry(.16,24),0,.23,0,-PI/2);
      for(const s of[-1,1])gold(k,ring(.07,.015,20),s*.2,.14);
      for(let i=0;i<5;i++)glow(k,ball(.02,8),S(i*2.4)*.07,.29+i*.04,C(i*2.4)*.07)
    }},
  {name:'Royal whisk',room:'the palace kitchen',at:inF(pal,-22.4,1.75,-12.6),
    txt:'The cook was offered a title and a house for it. The cook said no.',
    mk(k){
      gold(k,rod(.026,.26),0,-.24);
      gold(k,ball(.04),0,-.38);
      for(let i=0;i<5;i++)gold(k,new T.TorusGeometry(.13,.009,6,32).scale(1,1.6,1),0,.1,0,0,i/5*PI);
      glow(k,ball(.055),0,.1)
    }},
  {name:'Old bubble',room:'the palace baths',at:inF(pal,25.4,2.1,13.4),
    txt:'A soap bubble from the king\'s bath. It is two thousand years old, and in no hurry.',
    mk(k){
      glow(k,ball(.2,28),0,0,0,0,0,0,'#cfeaff');
      for(const[x,y,z,r]of[[.24,.12,.05,.07],[-.2,.2,.06,.05],[.1,-.26,.02,.045]])glow(k,ball(r,14),x,y,z,0,0,0,'#ffd0ec');
      gold(k,ring(.3,.012),0,0,0,1.2,.3)
    }},
  {name:'Hammer of agreement',room:'the council room, upstairs in the palace',at:inF(pal,0,11.2,17),
    txt:'One knock, and everybody agrees. It was used once, about lunch.',
    mk(k){
      gold(k,rod(.022,.46),0,-.1);
      gold(k,rod(.085,.3),0,.16,0,0,0,PI/2);
      for(const s of[-1,1]){gold(k,ring(.088,.018,24),s*.12,.16,0,0,PI/2,0,PALE);glow(k,ball(.06).scale(.4,1,1),s*.15,.16)}
      gold(k,ball(.04),0,-.34)
    }},
  {name:'The king\'s other ring',room:'the king\'s bedroom, upstairs in the palace',at:inF(pal,-22.4,10.8,13),
    txt:'He kept it by the bed, for the days when he was only himself.',
    mk(k){
      gold(k,ring(.18,.04));
      gold(k,lathe([[0,0],[.09,0],[.11,.08],[0,.08]]),0,.2);
      glow(k,gem(.11),0,.32);
      for(const s of[-1,1])glow(k,gem(.035),s*.11,.24)
    }},
  {name:'Tireless top',room:'the children\'s room, upstairs in the palace',at:inF(pal,-21.8,10.6,-13.4),
    txt:'It has been spinning ever since somebody was called to dinner.',
    mk(k){
      gold(k,lathe([[0,-.28],[.03,-.24],[.1,-.12],[.24,.02],[.24,.07],[.1,.13],[.03,.16],[.03,.28],[0,.29]]));
      glow(k,ring(.235,.02),0,.045,0,PI/2);
      for(let i=0;i<6;i++){const a=i/6*TAU;glow(k,gem(.028),S(a)*.15,.115,C(a)*.15,0,0,0,i%2?SUN:AQUA)}
    }},
  {name:'Tiny lyre',room:'the music room, upstairs in the palace',at:inF(pal,23.4,10.8,13.4),
    txt:'It plays one song by itself, and always stops just before the end. Do not try to help.',
    mk(k){
      for(const s of[-1,1])gold(k,new T.TubeGeometry(new T.CatmullRomCurve3([[s*.05,-.24],[s*.2,-.1],[s*.13,.1],[s*.22,.28]].map(p=>new T.Vector3(...p))),20,.024,8));
      gold(k,rod(.018,.4),0,.24,0,0,0,PI/2);
      gold(k,ball(.1).scale(1.2,.6,.6),0,-.24);
      for(let i=0;i<5;i++)glow(k,rod(.006,.42),-.08+i*.04,.03);
      for(const s of[-1,1])glow(k,gem(.03),s*.22,.31)
    }},
  {name:'Heart seed',room:'the strongroom of the palace',at:inF(pal,9.4,2.35,-16),
    txt:'A crystal no bigger than a fist. The one over the temple was this small once.',
    mk(k){
      for(const[x,z,h,r]of[[0,0,.52,.09],[.1,.04,.32,.055],[-.09,.06,.28,.05],[.02,-.1,.24,.045]]){glow(k,new T.CylinderGeometry(r*.75,r,h*.6,6),x,h*.1,z);glow(k,new T.ConeGeometry(r*.75,h*.4,6),x,h*.6,z)}
      gold(k,lathe([[0,-.2],[.12,-.2],[.17,-.1],[.15,-.06],[0,-.1]]));
      for(let i=0;i<5;i++){const a=i/5*TAU;gold(k,ball(.07,8).scale(.6,1.2,.25),S(a)*.17,-.04,C(a)*.17,.4,a)}
    }},
  {name:'Anchor made of feathers',room:'the boathouse, under the palace',at:inF(pal,8.6,-5.8,8),
    txt:'It weighs nothing at all, and no storm has ever moved it.',
    mk(k){
      gold(k,rod(.024,.5));
      gold(k,ring(.06,.016,20),0,.3);
      gold(k,rod(.018,.26),0,.17,0,0,0,PI/2);
      gold(k,new T.TorusGeometry(.2,.026,8,24,PI),0,-.06,0,0,0,PI);
      for(const s of[-1,1])for(let i=0;i<4;i++)gold(k,ball(.05,8).scale(.35,1.5,.2),s*(.2-.012*i),-.02+i*.045,0,0,0,-s*(.7-.1*i),PALE);
      glow(k,gem(.05),0,.17,.02)
    }},
  {name:'Patient bookmark',room:'the round hall of the great library',at:inF(lib,3.9,1.8,3.9),
    txt:'It was left in a very long book, two pages before the end.',
    mk(k){
      gold(k,slab(.13,.46,.015));
      for(const s of[-1,1]){gold(k,slab(.012,.46,.03),s*.065);glow(k,gem(.04),0,.12*s,.012);glow(k,gem(.04),0,.12*s,-.012)}
      for(let i=0;i<5;i++)gold(k,rod(.007,.16),-.04+i*.02,-.31,0,0,0,(i-2)*.12,PALE);
      gold(k,ring(.03,.01,16),0,.25)
    }},
  {name:'The best one',room:'the hall of inventions in the great library',at:inF(wing(2),-5.8,2.2,35.6),
    txt:'The sign on its stand says: do not touch, it works. Nobody wrote down what it does. It hums when you think about building.',
    mk(k){
      glow(k,new T.IcosahedronGeometry(.1,0));
      for(let i=0;i<3;i++)gold(k,ring(.17+i*.05,.014+.003*i),0,0,0,i*1.1,i*.7);
      cog(k,.12,9,0,PALE);
      for(const s of[-1,1])gold(k,ball(.035),0,s*.29)
    }},
  {name:'The shortest book',room:'the keeper\'s study, upstairs in the great library',at:inF(wing(3),4.8,9.5,23.3),
    txt:'It was kept behind bronze bars. It has one page, and the page says: look up.',
    mk(k){
      for(const s of[-1,1]){gold(k,slab(.3,.03,.4),s*.15,-.02,0,.5,0,s*.25,'#7a2e2a');gold(k,slab(.27,.04,.36),s*.14,.015,.01,.5,0,s*.25,'#f0e6c8');glow(k,slab(.13,.01,.02),s*.14,.045,.02,.5,0,s*.25)}
      gold(k,rod(.02,.42),0,-.03,0,PI/2-.5+PI/2);
      glow(k,gem(.045),0,.2)
    }},
  {name:'Pin from the map',room:'the map room of the great library',at:inF(wing(1),0,2.5,26.4),
    txt:'It was stuck in the big map, exactly where your base is now.',
    mk(k){
      gold(k,new T.ConeGeometry(.022,.42,10),0,-.14,0,PI);
      glow(k,ball(.12,20),0,.14,0,0,0,0,'#ff8a6a');
      gold(k,ring(.125,.014),0,.14,0,PI/2);
      gold(k,rod(.07,.03),0,.03)
    }},
  {name:'The last tablet',room:'the archive, under the great library',at:inF(lib,0,-5.45,0),
    txt:'The last thing anybody wrote in Atlantis. It says: gone out, back soon.',
    mk(k){
      gold(k,lathe([[0,0],[.22,0],[.22,.05],[0,.05]]).rotateX(PI/2).scale(1,1.2,1),0,0,-.025,0,0,0,'#a89f8c');
      gold(k,ring(.225,.022).scale(1,1.2,1));
      for(const s of[-1,1])for(let i=0;i<4;i++)glow(k,slab(.26-.05*Math.abs(i-1),.024,.01),0,.13-i*.08,s*.03);
      for(let i=0;i<4;i++)glow(k,gem(.03),S(i/4*TAU)*.29,C(i/4*TAU)*.33)
    }}
]};
// what the travelers left at Farewell Harbor on the last day
const port=HARBOR.spotIn,shop=HARBOR.shopAt,tallHouse=(q=>ATLANTIS.kit.frame(q.x,q.z,HARBOR.PLAN.high,q.a+PI))(HARBOR.HOUSES[3]);
const free={y:0,to:(x,z)=>[x,z]},face=COLOSSUS.at(0,7.5,.02),hold=OLDSHIPS.inHold(0);
const harbor={n:'Farewell Harbor',one:'artifact',more:'artifacts',L:[
  {name:'Boat that winds itself',room:'the toy shop',at:port(shop('toys'),1.6,1.8,-7.9),
    txt:'Wind it once and it swims for a hundred years. The box says: batteries never included.',
    mk(k){
      gold(k,ball(.17,24).scale(.75,.7,1.5));
      gold(k,rod(.07,.12),0,.15,.03);
      for(const s of[-1,1])for(let i=0;i<3;i++)glow(k,ball(.032,10),s*.118,.03,-.1+i*.11,0,0,0,SUN);
      gold(k,rod(.014,.14),0,.02,-.31,PI/2);
      for(const s of[-1,1])gold(k,ring(.055,.016,18),s*.06,.02,-.4,0,0,0,PALE);
      glow(k,ring(.33,.008),0,0,0,PI/2)
    }},
  {name:'Compass with one direction',room:'the map shop',at:port(shop('maps'),-2,1.8,-8),
    txt:'It has no north. It only has Atlantis. The shop sold eleven of these, and ten people came back to ask how it works.',
    mk(k){
      disc(k,.27,PALE);
      for(const s of[-1,1]){glow(k,ring(.2,.008),0,0,s*.03);glow(k,new T.ConeGeometry(.035,.2,4),0,.08,s*.04,0,0,0,'#ff8a6a');gold(k,new T.ConeGeometry(.03,.14,4),0,-.07,s*.04,PI);gold(k,ball(.03,10),0,0,s*.045)}
      gold(k,ring(.06,.014,18),0,.34)
    }},
  {name:'Propeller for something big',room:'the empty slip in the ship sheds',at:port(OLDSHIPS.SH,9.6,5.6,16),
    txt:'It was made for a ship nobody finished building. A note is tied to it: "Goes on the back. Please."',
    mk(k){
      for(let i=0;i<4;i++){const a=i/4*TAU;gold(k,ball(.13,14).scale(.62,1.25,.16),S(a)*.18,C(a)*.18,0,0,.5,-a)}
      gold(k,lathe([[0,-.12],[.07,-.1],[.085,0],[.06,.1],[0,.16]]).rotateX(PI/2),0,0,0,0,0,0,PALE);
      glow(k,ring(.34,.012));
      glow(k,gem(.05),0,0,.17)
    }},
  {name:'Spare piece of sunlight',room:'the workshop, high up in the lighthouse',at:port(PHAROS.F,3.9,22.8,.4),
    txt:'It fell out of the big lamp one morning. The lamp has not noticed, and the keeper never brought it up.',
    mk(k){
      glow(k,gem(.17).scale(1,1.5,1),0,0,0,0,0,0,SUN);
      for(let i=0;i<8;i++){const a=i/8*TAU;gold(k,new T.ConeGeometry(.02,.12,4),S(a)*.27,C(a)*.27,0,0,0,-a)}
      gold(k,ring(.21,.014));
      gold(k,ring(.21,.014),0,0,0,0,PI/2)
    }},
  {name:'What the giant was thinking',room:'the fallen giant\'s head',at:port(free,...face),
    txt:'You always wanted to know what goes on in the head of somebody important. It is this. It hums a little.',
    mk(k){
      glow(k,new T.IcosahedronGeometry(.14,1),0,0,0,0,0,0,'#ff9fd0');
      for(let i=0;i<3;i++)gold(k,ring(.23+i*.03,.012),0,0,0,i*1.05,i*.8);
      for(let i=0;i<5;i++)glow(k,ball(.025,8),S(i*2.4)*.32,C(i*2.4)*.32,S(i*4)*.1)
    }},
  {name:'The harbor master\'s stamp',room:'the top floor of the harbor master\'s house',at:port(HARBOR.MASTER,-1.4,12.6,-5),
    txt:'It stamps "APPROVED" on anything, by itself, all day long. Jerry would have thrown it into the sea. Somebody did.',
    mk(k){
      gold(k,lathe([[0,-.2],[.2,-.2],[.2,-.12],[.07,-.07],[.045,.08],[0,.08]]));
      gold(k,ball(.1,18),0,.15,0,0,0,0,PALE);
      glow(k,ring(.15,.018),0,-.205,0,PI/2);
      glow(k,ring(.102,.01),0,.15,0,PI/2)
    }},
  {name:'Anchor that floats',room:'the anchor shop',at:port(shop('anchors'),0,1.9,-3.4),
    txt:'Half price. The seller called it "very easy to carry" and hoped nobody would ask.',
    mk(k){
      gold(k,rod(.026,.46),0,.02);
      gold(k,new T.TorusGeometry(.2,.03,8,22,PI),0,-.05,0,0,0,PI);
      for(const s of[-1,1])gold(k,new T.ConeGeometry(.055,.13,4),s*.2,-.01,0,0,0,s*-.25);
      gold(k,rod(.018,.24),0,.16,0,0,0,PI/2,PALE);
      gold(k,ring(.05,.014,18),0,.3);
      for(const s of[-1,1])glow(k,ball(.045,12),s*.13,.16);
      glow(k,ring(.35,.007),0,0,0,PI/2)
    }},
  {name:'Jar with some of yesterday',room:'the hold of the trading ship with the tall mast',at:port(free,hold.x,hold.y+.7,hold.z),
    txt:'The label says "do not open before tomorrow". It has been right every single day.',
    mk(k){
      gold(k,lathe([[0,-.26],[.06,-.24],[.07,-.2],[.17,.0],[.16,.1],[.07,.18],[.09,.24],[.06,.24],[.04,.18],[0,.16]]),0,0,0,0,0,0,'#d9935a');
      for(const s of[-1,1])gold(k,new T.TorusGeometry(.075,.014,8,18,PI),s*.12,.13,0,0,0,s>0?-PI/2:PI/2);
      for(const y of[-.02,.06])glow(k,ring(.172-Math.max(0,y)*.1,.01),0,y,0,PI/2);
      glow(k,ball(.05,12),0,.28,0,0,0,0,SUN)
    }},
  {name:'The last boarding call',room:'the hall of departures, in front of the big map',at:port(HARBOR.HALL,0,2.1,-28),
    txt:'A golden horn. Hold it to your ear and somebody very far away is still saying: last call, last call.',
    mk(k){
      gold(k,lathe([[.02,-.3],[.03,-.1],[.05,.06],[.11,.18],[.2,.26],[.185,.27],[.1,.19],[.03,.06]]),0,0,0,PI/2-.5);
      gold(k,new T.TorusGeometry(.09,.02,8,24),0,-.02,-.08,0,PI/2,0,PALE);
      for(let i=0;i<3;i++)glow(k,ring(.08+i*.07,.008,28),0,.13+i*.035,.23+i*.065,-.5)
    }},
  {name:'Key to a front door',room:'upstairs in the first tall house right of the hall',at:port(tallHouse,.1,7,.8),
    txt:'They locked up, took the ship to Atlantis, and remembered the stove halfway. It is fine. Everything is wet.',
    mk(k){
      gold(k,rod(.024,.4),0,-.08);
      gold(k,ring(.1,.026,26),0,.21,0,0,0,0,PALE);
      for(const[y,w]of[[-.2,.12],[-.26,.09]])gold(k,new T.BoxGeometry(w,.035,.03),w/2,y);
      glow(k,gem(.055),0,.21);
      glow(k,ring(.14,.008),0,.21)
    }}
]};
// the galleon's tenth is the relic in the captain's cabin
const RELIC={galleon:{room:'the captain\'s cabin, behind the big windows'}};
/* the Lantern Deep: seeds of light, each grown into something of its own. They need no gold: the cave made them, or the botanist did */
const deep=DEEPKIT.spot,stem=(k,p,r,c=GOLD)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),18,r,8),c,0,null,52);
const cave={n:'The Lantern Deep',one:'light seed',more:'light seeds',L:[
  {name:'Breath of a lantern',room:'the air inside the biggest lantern',at:deep(57.6,-30.6,6.2),
    txt:'A bubble the lantern has been holding since before there were lungs. Please do not pop it.',
    mk(k){
      glow(k,ball(.24,24),0,0,0,0,0,0,'#8fffe8');
      for(let i=0;i<3;i++)gold(k,ring(.29+i*.03,.01),0,0,0,i*1.05,i*.7);
      for(let i=0;i<5;i++)glow(k,ball(.03,10),S(i*1.3)*.36,-.2+i*.1,C(i*1.3)*.36,0,0,0,MOON)
    }},
  {name:'Hat for a small axolotl',room:'the edge of the lantern wood, under the big roots of rock',at:deep(44,-39.5,-28),
    txt:'Knitted out of light. It has a hole on each side for the feathers. There is a whole box of these somewhere.',
    mk(k){
      glow(k,lathe([[.25,-.1],[.24,.02],[.18,.14],[.08,.22],[0,.24]]),0,0,0,0,0,0,'#ffb0d0');
      gold(k,ring(.255,.028),0,-.1,0,PI/2);
      glow(k,ball(.07,14),0,.28,0,0,0,0,SUN);
      for(const s of[-1,1])gold(k,ring(.06,.012,18),s*.22,.02,0,0,PI/2)
    }},
  {name:'Seed with a bell in it',room:'the crown of the tall blue willow',at:deep(79.2,-22.1,-10.8),
    txt:'It rings by itself, once an hour, roughly. It has never been right.',
    mk(k){
      glow(k,ball(.17,20).scale(1,1.45,1),0,0,0,0,0,0,'#ffd0e8');
      for(let i=0;i<6;i++){const a=i/6*TAU;stem(k,[[S(a)*.02,-.27,C(a)*.02],[S(a)*.2,-.12,C(a)*.2],[S(a+.4)*.23,.1,C(a+.4)*.23],[S(a+.8)*.1,.3,C(a+.8)*.1]],.012)}
      glow(k,ring(.34,.008),0,0,0,PI/2)
    }},
  {name:'Crystal that grew square',room:'the floor of the crystal vault',at:deep(140,-68.9,52),
    txt:'Every other crystal here has six sides. This one did its own thing. The botanist wrote "same" on the label.',
    mk(k){
      glow(k,new T.BoxGeometry(.3,.3,.3),0,0,0,.6,.75,0,'#a98bff');
      gold(k,new T.BoxGeometry(.36,.02,.36),0,0,0,.6,.75);
      for(const s of[-1,1])glow(k,new T.BoxGeometry(.09,.09,.09),s*.32,s*.2,0,.4,.3,.5,'#7fe6ff')
    }},
  {name:'Icicle that never drips',room:'the floor of the crystal vault, near a pillar',at:deep(122,-70,30),
    txt:'It has been about to drip for nine thousand years. The tension down here is unbearable.',
    mk(k){
      glow(k,new T.ConeGeometry(.13,.62,6),0,-.02,0,PI,0,0,'#bfe8ff');
      gold(k,ring(.14,.022,6),0,.29,0,PI/2);
      glow(k,ball(.045,12),0,-.4,0,0,0,0,MOON)
    }},
  {name:'Bottle with a river in it',room:'the bend in the River of Light',at:deep(158,-60.6,-19),
    txt:'The river goes round and round inside. Shake it and there are rapids.',
    mk(k){
      glow(k,ball(.2,22),0,-.06,0,0,0,0,'#5fffe0');
      gold(k,rod(.06,.16,.05),0,.2,0);
      gold(k,ring(.062,.014,20),0,.28,0,PI/2);
      for(const s of[-1,1])stem(k,[[s*.05,.22,0],[s*.26,.16,0],[s*.28,-.1,0],[s*.1,-.26,0]],.013);
      glow(k,ring(.23,.012),0,-.06,0,PI/2,.35,0,MOON)
    }},
  {name:'Jar of daylight',room:'the desk on the island',at:deep(79.68,-35.2,-105.47),
    txt:'Best before: the ninth of June. Still good.',
    mk(k){
      glow(k,new T.CylinderGeometry(.13,.13,.28,32),0,0,0,0,0,0,'#b06a22');
      glow(k,ball(.06,16),0,0,0,0,0,0,'#ffd890');
      gold(k,new T.CylinderGeometry(.16,.16,.05,32),0,.17,0);
      gold(k,new T.CylinderGeometry(.16,.16,.03,32),0,-.16,0);
      // stones set in the lid
      for(let i=0;i<8;i++){const a=i/8*TAU;glow(k,gem(.022),S(a)*.16,.17,C(a)*.16,0,0,0,SUN)}
    }},
  {name:'Record of one long note',room:'the camp, by the folding chair',at:deep(78.4,-35.7,-100.9),
    txt:'Side A: Noodle, singing. Side B: Noodle, singing, but louder.',
    mk(k){
      gold(k,rod(.3,.02),0,0,0,PI/2,0,0,'#5a4a8a');
      for(let i=0;i<4;i++)glow(k,ring(.12+i*.045,.006),0,0,.012,0,0,0,i%2?AQUA:'#c9a7ff');
      glow(k,rod(.075,.03),0,0,0,PI/2,0,0,SUN)
    }},
  {name:'Noodle\'s favorite ball',room:'the bottom of the lake',at:deep(104,-52.9,-96),
    txt:'It has tooth marks all over, very soft ones. She will want it back. She will also forget by lunch.',
    mk(k){
      glow(k,ball(.25,26),0,0,0,0,0,0,'#ff8fb8');
      for(let i=0;i<3;i++)gold(k,ring(.255,.012),0,0,0,i*1.05,.5+i,0,PALE);
      for(let i=0;i<7;i++)gold(k,ball(.02,8),S(i*2.4)*.24,-.18+i*.06,C(i*2.4)*.2)
    }},
  {name:'The very first lantern',room:'behind the waterfall',at:deep(75,-39.5,-153),
    txt:'A tiny dry cap in a gold ring. The label says: this one started it. All of it. Sorry about the size of the others.',
    mk(k){
      glow(k,lathe([[.2,0],[.21,.03],[.16,.12],[.07,.17],[0,.18]]),0,.02,0,0,0,0,'#ffd98a');
      gold(k,rod(.03,.24,.04),0,-.1,0);
      gold(k,ring(.33,.02),0,0,0);
      for(let i=0;i<10;i++){const a=i/10*TAU;glow(k,ball(.018,8),S(a)*.33,C(a)*.33,.02,0,0,0,AQUA)}
    }}
]};
/* The Hanging Gardens: cuttings of light, one for each corner of the queen's garden */
const eden=(...q)=>BABYLON.kit.spot(...q),sprout=(k,n,R,y,c)=>{for(let i=0;i<n;i++){const a=i/n*TAU;k.add(HANGKIT.leaf(R,.12,.9,3),c,.5,k.m(0,y,0,.75,a),46)}};
const babylon={n:'The Hanging Gardens',one:'cutting',more:'cuttings',L:[
  {name:'Pot that waters itself',room:'the gardeners\' workshop, left of the great arch',at:eden(-24.6,3.3,29.4),
    txt:'Two thousand years without a gardener and the soil is still damp. We are not going to ask.',
    mk(k){
      gold(k,lathe([[0,-.26],[.15,-.26],[.22,.02],[.25,.03],[.25,.08],[.2,.08],[0,.04]]));
      sprout(k,6,.3,.06,'#9fff7a');
      for(let i=0;i<3;i++)glow(k,ball(.03,10),S(i*2.1)*.3,-.2+i*.13,C(i*2.1)*.3)
    }},
  {name:'The drip',room:'the cellar behind the falling sand, over the bucket',at:eden(1.4,-21.6,13),
    txt:'One drop, still on its way down. Somebody put a bucket under it and went to lunch.',
    mk(k){
      glow(k,lathe([[0,-.24],[.14,-.18],[.18,-.05],[.11,.12],[.03,.27],[0,.32]]),0,0,0,0,0,0,'#7fe6ff');
      for(const y of[-.3,-.36])gold(k,ring(.16+(y+.36)*1.4,.012),0,y,0,PI/2)
    }},
  {name:'Water that went uphill',room:'the tank at the top of the great screw',at:eden(-32.5,14.4,1.1),
    txt:'It climbed forty feet to get here and it will not shut up about it.',
    mk(k){
      const P=[];for(let i=0;i<=40;i++){const t=i/40;P.push(V3(S(t*TAU*3)*.16,-.3+.6*t,C(t*TAU*3)*.16))}
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),60,.035,8),'#7fe6ff',.6,null,46);
      gold(k,rod(.03,.72));
      for(const s of[-1,1])gold(k,rod(.2,.03),0,s*.35)
    }},
  {name:'Seed nobody could name',room:'the library of seeds, at the top of the ladder',at:eden(22,9.4,2.9),
    txt:'It was filed under "later". Every garden has a drawer like that.',
    mk(k){
      gold(k,ball(.17,20).scale(1,1.4,1),0,-.03,0,0,0,0,'#b8793a');
      for(let i=0;i<3;i++)glow(k,ring(.172,.012,30),0,-.16+i*.13,0,PI/2,0,0,SUN);
      sprout(k,2,.24,.18,'#9fff7a')
    }},
  {name:'Mountain for a homesick queen',room:'the little green hills, over the house with the towers',at:eden(-25.2,7.4,-26.4),
    txt:'She said she missed the mountains. He built all of this. Most people would have sent flowers.',
    mk(k){
      gold(k,new T.ConeGeometry(.26,.42,7),0,0,0,0,0,0,'#7a9a5a');
      gold(k,new T.ConeGeometry(.15,.28,7),.2,-.07,.06,0,0,0,'#6a8a50');
      glow(k,new T.ConeGeometry(.105,.17,7),0,.135,0,0,0,0,MOON);
      gold(k,ring(.34,.02),0,-.21,0,PI/2)
    }},
  {name:'Crown she bathed in',room:'the royal bath, over the middle of the water',at:eden(27,4.4,-27),
    txt:'She took off everything but this. People kept asking who was in charge.',
    mk(k){
      gold(k,ring(.19,.035),0,-.06,0,PI/2);
      for(let i=0;i<7;i++){const a=i/7*TAU;gold(k,new T.ConeGeometry(.045,.2,6),S(a)*.19,.05,C(a)*.19);glow(k,ball(.03,10),S(a)*.19,.17,C(a)*.19,0,0,0,i%2?SUN:'#ff9fd0')}
    }},
  {name:'Fruit you should not bite',room:'behind the golden tree, behind the falling sand',at:eden(1.9,3.5,-34.4),
    txt:'Solid ruby. There is one with a tooth mark, and next to it, a tooth.',
    mk(k){
      glow(k,new T.IcosahedronGeometry(.21,1),0,-.03,0,0,0,0,'#ff5a7a');
      gold(k,rod(.018,.16),.02,.22,0,0,0,-.2);
      gold(k,HANGKIT.leaf(.22,.13,.6,3),.03,.27,0,.9,.6)
    }},
  {name:'The one he approved',room:'the king\'s quiet office, in the tray on his desk',at:eden(22.2,20.95,1.6),
    txt:'A clay tablet asking for more leave. Everything else is still in the other pile. Jerry would have liked it here.',
    mk(k){
      gold(k,new T.BoxGeometry(.34,.46,.06),0,0,0,0,0,0,'#c98a5a');
      for(let i=0;i<5;i++)glow(k,new T.BoxGeometry(.22-.03*(i%3),.018,.02),-.015*(i%3),.15-i*.07,.035,0,0,0,SUN);
      gold(k,ring(.09,.018),.08,-.14,.045)
    }},
  {name:'Star that came loose',room:'the star room, over the cushions',at:eden(24,11.5,-23),
    txt:'If you lie on the cushions you can see where it goes. If you lie there long enough, you will not care.',
    mk(k){
      for(const[a,b]of[[0,0],[PI/2,0],[0,PI/2]])glow(k,new T.OctahedronGeometry(.13).scale(1,2.3,1),0,0,0,a,0,b,SUN);
      gold(k,ring(.24,.014),0,0,0,.4,.3)
    }},
  {name:'Blossom from the very top',room:'under the great coral tree, on top of everything',at:eden(3.6,44.7,-8.6),
    txt:'Nobody ever found the Hanging Gardens. You are holding a flower from them.',
    mk(k){
      for(let r=0;r<2;r++)for(let i=0;i<7;i++)k.add(HANGKIT.leaf(.3-.09*r,.17-.04*r,.5,3),r?'#ffe0ec':'#ff9fc8',.45,k.m(0,.02*r,0,1.15-.5*r,(i+r*.5)/7*TAU),46);
      glow(k,ball(.06,14),0,.06,0,0,0,0,SUN);
      gold(k,rod(.018,.3),0,-.14)
    }}
]};
/* Seeds to take home, one kind at each landmark (js/game/seeds.js). They count for nothing else. Only in games with the survival rules */
const now=()=>!!G.craft,seed=(id,site,at,wait=now)=>({t:'seed',id,site,at,wait});
const SEEDS=[
  // not before the tutorial sends you there (guide.js)
  seed('corn','outpost',[10.6,3.75,2.4],()=>now()&&(G.dev||!GUIDE.reached||GUIDE.reached('ruins'))),
  seed('lemon','galleon',on(-3.4,'main',1.5,26.5)),
  seed('carrot','wreck',to(3,Q.crew+1.4,34.3)),
  seed('berry','atlantis',inF(pal,-21,1.5,-12.6),()=>now()&&!ATLANTIS.hid),
  seed('lettuce','harbor',port(shop('anchors'),1.6,1.5,-3.4)),
  seed('gold','babylon',eden(22,4.6,5))
];
return{galleon,wreck,harbor,atlantis,cave,babylon,RELIC,SEEDS}
})();
