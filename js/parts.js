/* ---------- The ancient things each landmark hides: ten that together open its tech pack ----------
   Load after galleon.js and before loot.js. One global: PARTS. The packs themselves are in js/game/tech.js.
   PARTS.galleon   {n, one, more, L}: the landmark, what one find is called, and more than one. L is the finds:
     name, txt      what the card says when you take it
     room           where to look, for the hint: "Try the galley"
     at             where it floats, in the landmark's own space
     mk(k)          its shape, about half a metre, round the middle of the Kit. Kinds of js/masonry.js: 46 crystal, 52 old gold
   LOOT turns every one into a find of type 'part' (key galleon7 and on), so what you have is saved with the other finds.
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
// the relic in the captain's cabin is the tenth
const RELIC={galleon:{room:'the captain\'s cabin, behind the big windows'}};
return{galleon,RELIC}
})();
