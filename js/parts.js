/* ---------- The ancient things each landmark hides: ten that together open its tech pack ----------
   Load after galleon.js and carrier.js, before loot.js. One global: PARTS. The packs themselves are in js/game/tech.js.
   PARTS.galleon, PARTS.wreck   {n, one, more, L}: the landmark, what one find is called, and more than one. L is the finds:
     name, txt      what the card says when you take it
     room           where to look, for the hint: "Try the galley"
     at             where it floats, in the landmark's own space
     mk(k)          its shape, about half a metre, round the middle of the Kit. Kinds of js/masonry.js: 46 crystal, 52 old gold
   LOOT turns every one into a find of type 'part' (keys galleon7, wreck13 and on), so what you have is saved with the other finds.
   Never change the order or take one out: saves count on their numbers. */
const PARTS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,GOLD='#e0ab45',PALE='#f0cf86',AQUA='#7dfbe8',SUN='#ffd98a',MOON='#d9ecff';
const V=(x,y)=>new T.Vector2(x,y);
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

const galleon={n:'The Greedy Magpie',one:'shiny thing',more:'shiny things',L:[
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
const wreck={n:'The Cold Comfort',one:'strange part',more:'strange parts',L:[
  {name:'The part nobody ordered',room:'the engine room, at the bottom',at:to(-1.6,Q.low+1.6,-19.6),
    txt:'The engineers fitted it by mistake. She went three knots faster, and nobody wanted to write the report.',
    mk(k){
      glow(k,ball(.13));
      for(const[a,b]of[[0,0],[PI/2,0],[0,PI/2]])gold(k,ring(.2,.02),0,0,0,a,b);
      for(const s of[-1,1]){gold(k,rod(.09,.1,.05),0,s*.25,0,s<0?PI:0);gold(k,rod(.03,.12),0,s*.34)}
    }},
  {name:'Warm stone',room:'the cold room, at the bottom near the front',at:to(0,Q.low+1.6,39.4),
    txt:'It is always warm. They kept it in the cold room to see who would win. The stone won.',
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
    mk(k){
      cog(k,.23,14);
      cog(k,.12,9,.09,PALE);
      for(const s of[-1,1])glow(k,ball(.07),0,0,s*.06,0,0,0,'#ffb6cf')
    }},
  {name:'Lucky die',room:'the bunks',at:to(0,Q.crew+1.65,47),
    txt:'It always lands on the number you were thinking of. Nobody would play with its owner anymore.',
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
      gold(k,new T.TorusGeometry(.2,.008,6,20,2),.1,-.12,.05,0,0,-1.4,SUN)
    }},
  {name:'Wheel that floats',room:'the hangar, by the engine on its stand',at:to(-2.4,Q.hang+1.7,1.9),
    txt:'It hangs a finger above any rail and will not say why. The mechanics used it as a doorstop.',
    mk(k){
      gold(k,ring(.24,.05));
      gold(k,ring(.24,.03),0,0,.06,0,0,0,PALE);
      for(let i=0;i<5;i++){const a=i/5*TAU;gold(k,rod(.016,.2),S(a)*.12,C(a)*.12,0,0,0,-a)}
      glow(k,ball(.075));
      glow(k,ring(.32,.01))
    }},
  {name:'Ring that listens',room:'the bridge, up in the tower',at:to(IX-.9,Q.isle[1]+1.6,5.2),
    txt:'It hums when the sea hums first. The radio man wrote "whales". He did not believe it either.',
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
// the galleon's tenth is the relic in the captain's cabin
const RELIC={galleon:{room:'the captain\'s cabin, behind the big windows'}};
return{galleon,wreck,RELIC}
})();
