/* Monuments and status symbols: a diver statue, a fountain of light, a leaping whale, a giant billboard, a gold statue of Jerry, a pyramid
   you can walk into, and the giant Poseidon of Atlantis as he once was. Only shapes, prices and what they are worth are here. How they behave is in js/game/monuments.js.
   All but the pyramid are things for the outside (ROOMS.ITEMS, with the marks explained at the top of js/yard.js), and two more:
   big: large enough to get a lighter version from far off (FARAWAY)    man: whose figure stands on it, {who, y, s, c}, from people/statues.js
   The pyramid is a base piece like the grand dome (PIECES with `sky`). Its marks: solo: nothing goes on top and it has no elevator,
   pad: how much sooner you stop at the walls, because they lean in, hit: is there a pillar or the tomb here? */
const MONUMENTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,C:{HUL,GRY,STL,DRK,PET,COR,TEA,AMB,RED,PNK,VIO}}=MODELS,{ITEMS:I,PIECES}=ROOMS,V=(x,y,z)=>new T.Vector3(x,y,z);
const PEARL='#dfe6e5',SILVER='#b4c0c3',GOLD='#eab02c',GLOW='#fff0d4',ICE='#a8f4ff',INK='#10222b',NAVY='#1b2c38',LIME='#cfc8b8';
const lathe=(k,P,c,n=64,kd=0,g=0)=>k.la(P,0,0,0,c,g,n,kd);

/* ---- what they stand on: two round steps, a drum with a line of light, and room for a plaque. It reaches far down for uneven ground ---- */
function plinth(k,R,h){
  lathe(k,[[R+.1,-6],[R+.1,.02],[R+.04,.1],[R-.24,.12]],PET);
  lathe(k,[[R-.2,.1],[R-.2,.3],[R-.26,.36],[R-.5,.38]],HUL);
  const r=R-.62;
  lathe(k,[[R-.45,.36],[r+.12,.46],[r,.66],[r-.05,h-.4],[r+.04,h-.24],[r+.18,h-.18],[r+.2,h-.08],[r+.14,h],[0,h]],PEARL,72);
  k.to(R-.2,.03,0,.2,0,TEA,1,PI/2,0,TAU,72);
  k.to(r+.15,.022,0,h-.22,0,AMB,1,PI/2,0,TAU,64);
  return r
}
// a plaque on the front of a drum of radius r
function plaque(k,r,y,w,h,L){
  k.rb(w+.16,h+.16,.12,.05,0,y,r-.01,GOLD,0,0,2);
  k.rb(w,h,.08,.03,0,y,r+.05,INK,0,0,21);
  for(const[t,s,o]of L)k.sign(t,s,0,y+o,r+.1,0,'#ffd98a','#10222b')
}
// lamps in the step that shine up at whoever stands there
const uplights=(k,r,n,y=.42)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,x=S(a)*r,z=C(a)*r;k.la([[.13,-.04],[.14,.05],[.1,.09]],x,y,z,DRK,0,16);k.cy(.1,.1,.02,x,y+.08,z,GLOW,1,16)}};

/* ---- the diver, holding up a light ---- */
I.mdiver={n:'Diver statue',w:3.4,d:3.4,h:7.4,round:1,out:1,sea:1,free:1,steep:2.4,big:1,gap:y=>y<1.5?0:.85,
  man:{who:'diver',y:3.45,s:2,c:'#c9d2d1',kd:15,also:['visor',GOLD]},
  glow:{at:[-.55,6.25,.5],r:5.5,c:0},mk(k){
    const r=plinth(k,1.7,1.45);
    plaque(k,r,.78,1.5,.4,[['THE FOUNDER',1.35,0]]);
    uplights(k,1.36,4);
    // the lantern the diver holds up
    k.at(-.54,6.02,.42,0,()=>{
      k.to(.16,.022,0,.1,0,GOLD,0,0,0,TAU,20);
      k.la([[.1,-.21],[.27,-.21],[.27,-.17],[.1,-.06],[0,-.04]],0,0,0,GOLD,0,24,2);
      k.la([[.19,-.52],[.235,-.36],[.19,-.21]],0,0,0,GLOW,1,24);
      k.la([[0,-.67],[.1,-.66],[.24,-.6],[.26,-.52],[.12,-.51]],0,0,0,GOLD,0,24,2);
      for(let i=0;i<4;i++){const a=i/4*TAU+.4;k.pipe([[S(a)*.23,-.2,C(a)*.23],[S(a)*.275,-.36,C(a)*.275],[S(a)*.22,-.53,C(a)*.22]],.016,GOLD)}
    });
    k.lamps.push([-.54,5.66,.42,AMB,6])
  }};

/* ---- Jerry, in gold, telling you to get back to work ---- */
I.mjerry={n:'Gold statue of Jerry',w:5,d:5,h:8.4,round:1,out:1,sea:1,free:1,steep:2.4,big:1,gap:y=>y<2.6?0:1.4,
  man:{who:'jerry',y:2.6,s:3,c:'#ffc53a',kd:2,glow:.16},
  glow:{at:[0,3.4,1.6],r:7,c:0},mk(k){
    const r=plinth(k,2.5,2.6);
    plaque(k,r,1.5,2.5,1.02,[['JERRY',1.9,.2],['EMPLOYEE OF THE MONTH',2.3,-.17],['(ONLY JERRY VOTED)',1.5,-.38]]);
    uplights(k,2.16,8);
    k.to(1.35,.05,0,2.62,0,GOLD,0,PI/2,0,TAU,56);
    // the mug never leaves his hand. It is empty: he told somebody to fill it
    k.at(.66,6.36,.98,.5,()=>{
      k.la([[0,-.27],[.18,-.27],[.2,-.24],[.2,.22],[.215,.25],[.18,.25],[.17,-.2],[0,-.2]],0,0,0,'#f0b62e',.1,24,2);
      k.to(.12,.035,.27,0,0,'#f0b62e',.1,0,0,TAU,18)
    });
    // and the other hand has your paperwork, a bit of everything that was due yesterday
    k.at(-.78,6.1,.98,.1,()=>{
      for(let i=0;i<9;i++)k.bx(.64,.034,.9,(i*37%10-5)*.007,.02+i*.038,(i*53%10-5)*.008,i%3==1?'#d99a1f':'#ffcf5c',.1,0,(i*29%10-5)*.014)
    })
  }};

/* ---- a fountain. Water would not show down here, so it is a fountain of light and bubbles, with three dolphins leaping round it ---- */
// a jet is a hair of light that swells a little towards where it lands
const arc=([r0,y0,r1,y1,up],a,t)=>{const r=r0+(r1-r0)*t;return[S(a)*r,y0+(y1-y0)*t+up*4*t*(1-t),C(a)*r]};
const row=(n,A,w,turn,c)=>[
  {mk(k){for(let i=0;i<n;i++)k.pipe(Array.from({length:10},(_,j)=>arc(A,i/n*TAU,j/9)),w*.32,c,.8)},an(m,t){m.rotation.y=t*turn}}
];
let dolphin=null;
I.mfount={n:'Fountain of light',w:7.6,d:7.6,h:6.4,round:1,out:1,sea:1,stop:1,steep:2.4,big:1,gap:y=>y<1.1?0:y<3?1.9:2.7,bub:[0,5.2,0],mk(k){
  lathe(k,[[3.9,-6],[3.9,.02],[3.82,.1],[3.5,.12]],PET,80);
  lathe(k,[[3.55,.1],[3.62,.3],[3.72,.72],[3.74,.86],[3.62,.95],[3.42,.93],[3.34,.8],[3.3,.42],[0,.4]],PEARL,88);
  k.to(3.6,.03,0,.3,0,TEA,1,PI/2,0,TAU,88);
  // light in the bowl, and rings that run out from the middle
  lathe(k,[[3.31,.5],[0,.52]],'#1c6f88',72,0,.55);
  for(const r of[1.5,2.15,2.8])k.to(r,.028,0,.53,0,ICE,.95,PI/2,0,TAU,72);
  lathe(k,[[.95,.4],[.8,.55],[.44,.9],[.36,1.6],[.5,1.95],[.9,2.15],[1.75,2.38],[1.86,2.5],[1.78,2.58],[1.6,2.52],[.9,2.4],[0,2.38]],PEARL,72);
  k.to(1.8,.026,0,2.42,0,AMB,1,PI/2,0,TAU,64);
  lathe(k,[[.3,2.38],[.2,2.7],[.17,3.2],[.28,3.5],[.86,3.7],[.93,3.79],[.86,3.85],[0,3.76]],PEARL,56);
  k.to(.89,.02,0,3.74,0,AMB,1,PI/2,0,TAU,48);
  k.la([[.16,3.76],[.1,4],[.16,4.2]],0,0,0,GOLD,0,28,2);
  k.sp(.34,0,4.5,0,GLOW,1,1,1,1,24);
  k.lamps.push([0,4.5,0,'#bff6ff',7]);
  if(!dolphin)dolphin=CREATURES.dolphin(false);
  // the same dolphins that swim by, in polished silver
  for(let i=0;i<3;i++){
    const a=i/3*TAU,o=k.o;
    k.o=o.clone().multiply(k.m(S(a)*2.5,1.62,C(a)*2.5,0,a+PI/2)).multiply(k.m(0,0,0,-.55,0,.2,.82,.82,.82));
    k.add(plain(dolphin),'#d3dee0',.08,null,21);
    k.o=o;
    k.la([[.42,.45],[.3,.62],[.16,.8],[.1,1.3]],S(a)*2.5,0,C(a)*2.5,'#bfeef6',.55,18)
  }
  k.fine(()=>{for(let i=0;i<24;i++){const a=i/24*TAU;k.rb(.3,.24,.1,.03,S(a)*3.66,.55,C(a)*3.66,i%2?GOLD:SILVER,a,0,2)}})
},dyn:[
  // the two rows of jets turn against each other
  ...row(12,[.75,3.82,1.72,2.6,.55],.034,.12,ICE),
  ...row(16,[1.7,2.55,3,.6,.8],.042,-.08,'#7fe9ff'),
  ...row(7,[.12,4.7,.74,3.85,1.05],.034,.3,'#ffffff')
]};
// an animal's shape without its colours, to cast in metal
function plain(g){
  if(g.geo)g=g.geo();
  const q=new T.BufferGeometry;
  for(const n of['position','normal','uv'])q.setAttribute(n,g.attributes[n].clone());
  q.setIndex(g.index?g.index.clone():null);
  return q
}

/* ---- a humpback whale leaping out of a wave ---- */
I.mwhale={n:'Leaping whale',w:9,d:9,h:15.2,round:1,out:1,sea:1,free:1,steep:2.6,big:1,gap:y=>y<2.2?0:y<4.6?1.6:2.9,glow:{at:[0,2.4,3.4],r:8,c:2},mk(k){
  lathe(k,[[4.6,-6],[4.6,.02],[4.52,.1],[4.1,.12]],PET,88);
  // a drum lifts the wave clear of the sand, which is nearly its colour
  lathe(k,[[4.3,.1],[4.28,.28],[4.06,.42],[3.98,.6],[3.98,1.1],[4.2,1.32]],'#8fa3aa',88);
  k.to(4.02,.03,0,.62,0,AMB,1,PI/2,0,TAU,88);
  k.at(0,1.2,0,0,()=>{
    lathe(k,[[4.2,.1],[4.24,.42],[4.16,.52],[0,.7]],PEARL,88);
    k.to(4.23,.035,0,.26,0,TEA,1,PI/2,0,TAU,88);
    uplights(k,3.8,10,.52);
    const o=k.o;
    // the whale, a little on its side, with its tail still in the wave
    k.o=o.clone().multiply(k.m(0,6.35,.35,-1.06,.35,0)).multiply(k.m(0,0,0,0,0,.42,.76,.76,.76));
    k.add(plain(CREATURES.whale(false)),'#cfdadb',.05,null,21);
    k.o=o;
    // the wave: curls of pearl and glass that open outwards
    for(let ring=0;ring<3;ring++){
      const n=[9,11,13][ring],R=[1.1,1.9,2.7][ring],H=[3,2.2,1.4][ring];
      for(let i=0;i<n;i++){
        const a=(i+ring*.5)/n*TAU+ring*.3,h=H*(.82+.3*MODELS.hash(i,ring+3)),glass=(i+ring)%3==1;
        fin(k,a,R,h,[.5,.52,.5][ring],glass)
      }
    }
    k.sign('LOOK UP',1.7,0,.3,4.27,0,'#a8f4ff','#0c3441')
  })
}};
// one curl: broad at the foot, bending out and over to a point
function fin(k,a,R,h,w,lit){
  const p=[],ix=[],N=10,M=4,cx=S(a),cz=C(a);
  for(let j=0;j<=N;j++){
    const t=j/N,r=R+h*(.05*t+.5*t*t*t),y=.5+h*(t-.18*t*t*t*t),b=w*Math.pow(1-t,.62)*(1+.5*t);
    for(let i=0;i<=M;i++){const u=i/M*2-1,d=r-.16*(1-u*u)*(1-t*.6);p.push(cx*d+cz*u*b,y,cz*d-cx*u*b)}
  }
  for(let j=0;j<N;j++)for(let i=0;i<M;i++){const q=j*(M+1)+i;ix.push(q,q+1,q+M+2,q,q+M+2,q+M+1,q,q+M+2,q+1,q,q+M+1,q+M+2)}
  // both sides are seen, and each has its own way of facing
  const one=(I,s)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p.map((v,i)=>v+(i%3==0?cx:i%3==2?cz:0)*s),3));g.setIndex(I);g.computeVertexNormals();return g},A=[],B=[];
  for(let i=0;i<ix.length;i+=12){A.push(...ix.slice(i,i+6));B.push(...ix.slice(i+6,i+12))}
  for(const[L,s]of[[A,.015],[B,-.015]])k.add(one(L,s),lit?'#8fe3f0':'#eef6f5',lit?.4:.16,null,0)
}

/* ---- the giant billboard: a screen on both sides, as big as a house, with the news running under it ---- */
const BW=15.2,BH=7.6,BY=9.1;
I.mbill={n:'Giant billboard',w:17.6,d:3.2,h:15.6,out:1,sea:1,stop:1,steep:3.4,big:1,gap:y=>y<3.4?9:.5,
  scr:[0,1].flatMap(s=>[[0,BY,1.02,BW,BH,0,0,0],[0,4.62,1.06,BW,.86,0,1,0],[0,14.05,.86,4.6,1.15,0,1,3]].map(q=>s?[-q[0],q[1],-q[2],q[3],q[4],PI,q[6],q[7]+4]:q)),mk(k){
    for(const s of[-1,1]){
      k.la([[1.24,-6],[1.2,.06],[1.12,.26],[.9,.4],[0,.4]],s*5.4,0,0,PET,0,44);
      k.la([[.86,.3],[.6,.8],[.52,1.6],[.52,4.2]],s*5.4,0,0,HUL,0,40);
      k.to(.6,.04,s*5.4,.86,0,TEA,1,PI/2,0,TAU,40);
      k.to(.545,.05,s*5.4,2.4,0,AMB,1,PI/2,0,TAU,36);
      // a swept wing of light at each end
      k.at(s*8.1,0,0,0,()=>{
        k.rb(.5,11.4,2.5,.2,0,9.3,0,HUL);
        for(const[z,c]of[[-.75,PNK],[-.25,VIO],[.25,TEA],[.75,AMB]])k.bx(.05,10.6,.1,s*.27,9.3,z,c,1);
        k.la([[.42,-.3],[.3,.1],[.1,.9],[0,1]],0,15,0,HUL,0,28);
        k.beacon(0,15.8,0,s>0?COR:TEA,3.4,.8)
      })
    }
    k.rb(BW+.9,BH+1.9,1.7,.2,0,8.75,0,PET);
    for(const s of[-1,1]){
      k.bx(BW+.1,BH+.1,.06,0,BY,s*.96,INK,0,0,0,0,21);
      k.bx(BW+.1,.96,.06,0,4.62,s*.99,INK,0,0,0,0,21);
      for(const[y,h]of[[BY+BH/2+.13,.2],[BY-BH/2-.12,.18],[4.1,.16]])k.rb(BW+.8,h,.36,.05,0,y,s*.98,SILVER,0,0,2);
      // the crown: a smaller strip in an arch
      k.bx(4.8,1.3,.06,0,14.05,s*.79,INK,0,0,0,0,21);
      for(const e of[-1,1])k.st([e*2.6,12.9,s*.6],[e*6.9,13.6,s*.3],.09,PEARL,12);
      // the rows of bulbs every proper sign needs
      k.fine(()=>{
        for(let i=0;i<48;i++)for(const y of[BY+BH/2+.13,BY-BH/2-.12])k.sp(.045,(i-23.5)*BW/48,y,s*1.18,i%2?AMB:'#fff6e2',1,1,1,1,6);
        k.rail([[-7.2,3.92,s*1.5],[7.2,3.92,s*1.5]],.5)
      });
      k.rb(BW-.2,.08,.8,.03,0,3.9,s*1.25,STL)
    }
    k.rb(5.4,1.7,1.5,.3,0,14.05,0,HUL);
    k.bx(5.1,.06,1.56,0,14.92,0,AMB,1);
    k.fine(()=>{
      for(let i=0;i<7;i++)k.bx(.12,.3,3.2,(i-3)*2.1,3.72,0,STL,0,0,0,0),k.bx(.12,.6,1.1,(i-3)*2.1,3.84,0,STL);
      k.ladder(-5.4,-.62,.4,4.2)
    })
  },dyn:[{mk(k){for(const s of[-1,1])for(let i=0;i<10;i++)k.bx(.34,.1,.08,(i-4.5)*.5,15.02,s*.6,i%2?PNK:TEA,1)},an(m,t){m.visible=t%1.2<.7}}]};

/* ---- the giant from Atlantis, new again: both arms, white stone, and gold that shines. PS: metres to one eighth of him, PY: where he stands.
   His shape comes from the same distance formulas as the old one (js/atlantis.js). It takes a while, so js/game/monuments.js makes it a bit at a time ---- */
const PS=3.2,PY=3.6;
I.mpos={n:'Giant Poseidon',w:15.6,d:11.6,h:39.5,out:1,sea:1,free:1,steep:3.6,big:1,gap:y=>y<2.4?0:y<PY?1.2:y<PY+13?2.4:3.2,
  man:{who:'poseidon',y:PY,s:PS,c:'#f4f5ef',kd:15,glow:.07},glow:{at:[1,5,5.4],r:9,c:2},mk(k){
    k.rb(15.6,7.2,11.6,.5,0,-3.4,0,PET);
    k.rb(14.8,.5,10.8,.4,0,.45,0,HUL);
    k.rb(13.6,2.1,9.6,.4,0,1.6,0,PEARL);
    k.rb(14.2,.4,10.2,.3,0,2.7,0,SILVER,0,0,2);
    k.rb(12.4,.75,8.4,.5,0,3.2,0,PEARL);
    // light round both edges, and waves of gold along the sides
    for(const[w,d,y,c]of[[14.86,10.86,.45,TEA],[14.24,10.24,2.7,AMB]])for(const e of[-1,1]){k.bx(w-.8,.07,.03,0,y,e*d/2,c,1);k.bx(.03,.07,d-.8,e*w/2,y,0,c,1)}
    for(const[l,d,r]of[[12,4.82,0],[12,4.82,PI],[8,6.82,PI/2],[8,6.82,-PI/2]])k.at(0,0,0,r,()=>{
      if(r)for(let i=0;i<l*.8;i++)curl(k,-l/2+(i+.6)/.8,1.45,d);
      else for(let i=0;i<9;i++)if(Math.abs(i-4)>1)curl(k,(i-4)*1.35,1.45,d)
    });
    plaque(k,4.82,1.55,3.5,1,[['POSEIDON',2.8,.18],['CO-FOUNDER',1.7,-.27]]);
    for(const x of[-5.6,5.6])for(const z of[-3.6,3.6]){k.la([[.3,-.05],[.34,.12],[.24,.22]],x,3.6,z,DRK,0,20);k.cy(.24,.24,.03,x,3.81,z,GLOW,1,20)}
    const P=(a,b,c)=>[a*PS,PY+b*PS,c*PS],[hx,,hz]=ATLANTIS.giant.HAND,tx=hx-.1,tz=hz-.02,gold=(L,r,n)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p=>V(...P(...p)))),n,r*PS,10),GOLD,.1,null,2);
    // the trident, with light running down its shaft
    k.st(P(tx,-.02,tz),P(tx,9.5,tz),.065*PS,GOLD,16,.1);
    for(const q of[-1,1])gold([[tx,9.35,tz],[tx+q*.36,9.4,tz],[tx+q*.52,9.75,tz],[tx+q*.46,10.45,tz]],.055,24);
    for(const[a,b,h,w]of[[0,9.45,1.75,.13],[-.46,10.4,.6,.12],[.46,10.4,.6,.12]])k.la([[.05,0],[w,.06],[w*.7,.25],[0,h]].map(q=>[q[0]*PS,q[1]*PS]),...P(tx+a,b,tz),GOLD,.12,4,2);
    for(const y of[.4,5.9,6.4,7.4,9.25])k.la([[.06,-.07],[.105,-.04],[.12,0],[.105,.04],[.06,.07]].map(q=>[q[0]*PS,q[1]*PS]),...P(tx,y,tz),GOLD,.1,24,2);
    for(const y of[7.6,9.05])k.cy(.09*PS,.09*PS,.09,...P(tx,y,tz),ICE,1,24);
    k.lamps.push([...P(tx,11.25,tz),'#bff6ff',11]);
    // the crown
    k.at(0,PY+8.02*PS,-.03*PS,0,()=>{
      k.la([[.46,-.06],[.49,0],[.47,.09],[.44,.09],[.43,-.06]].map(q=>[q[0]*PS,q[1]*PS]),0,0,0,GOLD,.12,48,2);
      for(let i=0;i<11;i++){const a=i/11*TAU;k.la([[.045,0],[.035,.14],[0,i%2?.27:.36]].map(q=>[q[0]*PS,q[1]*PS]),S(a)*.455*PS,.07*PS,C(a)*.455*PS,GOLD,.12,4,2);k.sp(.03*PS,S(a)*.485*PS,.02*PS,C(a)*.485*PS,i%2?ICE:COR,.9,1,1,1,8)}
    })
  }};
const curl=(k,x,y,z)=>{const P=[];for(let i=0;i<=14;i++){const t=i/14,a=-.4+t*4.6,r=.42*(1-t*.78);P.push([x+C(a)*r,y+S(a)*r*.9,z+.02])}k.pipe([[x-.62,y-.38,z+.02],[x+.1,y-.44,z+.02],...P.slice(1)],.045,GOLD)};
// his shape, whole: [distance, corner, corner, how fine]. The left hand is held out, open, over whoever built him
function giant(){
  const{bodyD,headD,smin,lim,ell}=ATLANTIS.giant;
  const arm=(x,y,z)=>{
    if(x<.9||y<4||z<-.4)return 9;
    let d=lim(x,y,z,[1.42,5.15,.12],[1.5,5.02,1.25],.215,.12);
    d=smin(d,ell(x,y,z,1.5,5.02,1.5,.16,.08,.21),.08);
    for(let i=0;i<4;i++){const a=(i-1.5)*.085;d=smin(d,lim(x,y,z,[1.5+a,5.01,1.62],[1.5+a*1.35,5.03,1.9-Math.abs(i-1.4)*.03],.045,.036),.03);d=smin(d,lim(x,y,z,[1.5+a*1.35,5.03,1.9-Math.abs(i-1.4)*.03],[1.5+a*1.5,5.1,2.03-Math.abs(i-1.4)*.04],.037,.028),.02)}
    return smin(d,lim(x,y,z,[1.38,5.03,1.4],[1.2,5.12,1.62],.05,.036),.05)
  };
  return[[(x,y,z)=>smin(bodyD(x,y,z),arm(x,y,z),.05),[-2.45,-.02,-1.42],[1.95,7.05,2.15],.062],[headD,[-.85,6.2,-.75],[.85,8.35,.85],.034]]
}

/* ---- the pyramid ----
   HB: half its width at the floor, HT: how high the point would be, CAPY: where the gold begins, G0 to G1: the band of glass */
const HB=12.3,HT=21,CAPY=16.6,G0=12.2,G1=16.3,IN=.42,GATE=1.36,GH=3.5;
const at=y=>HB*(1-y/HT);                       // how far out the outside of a wall is at a height
const PILLARS=[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[a*3.3,b*6.9],[a*6.9,b*3.3]])),TOMB=[1.5,2.5]; // half its steps
// the two sides of a gate
const cheek=(x,z,g)=>Math.max(Math.abs(x),Math.abs(z))>9.9-g&&Math.abs(Math.min(Math.abs(x),Math.abs(z))-GATE-.25)<.25+g;
PIECES.pyr={n:'Pyramid',w:5,d:5,high:HT,sky:{R:12.35,a:0,solo:1,pad:1.15,tall:HT,lift:[0,0,0],rad:t=>12.35/Math.max(Math.abs(S(t)),Math.abs(C(t))),
  // the walls lean in, in the corners too
  hit:(x,z,g)=>Math.max(Math.abs(x),Math.abs(z))>11-g||cheek(x,z,g)||Math.abs(x)<TOMB[0]+g&&Math.abs(z)<TOMB[1]+g||PILLARS.some(p=>Math.hypot(x-p[0],z-p[1])<.44+g)}};
// is a point in the water inside it? x and z from its middle, y from its floor
const inside=(x,y,z)=>y>0&&y<HT&&Math.max(Math.abs(x),Math.abs(z))<at(y)+.35;
// flat pieces with corners in any order. out: roughly where it should face
function flat(k,P,out,c,g=0,kd=0,uv){
  const a=P.map(q=>V(...q)),n=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(),turn=n.dot(V(...out))<0;
  if(turn){a.reverse();n.negate()}
  const q=new T.BufferGeometry,U=uv?(turn?uv.slice().reverse():uv):P.map((p,i)=>[a[i].x+a[i].z,a[i].y]),i=[];
  for(let j=1;j<a.length-1;j++)i.push(0,j,j+1);
  q.setAttribute('position',new T.Float32BufferAttribute(a.flatMap(v=>v.toArray()),3));
  q.setAttribute('normal',new T.Float32BufferAttribute(a.flatMap(()=>n.toArray()),3));
  q.setAttribute('uv',new T.Float32BufferAttribute(U.flat(),2));
  q.setIndex(i);
  return k.add(q,c,g,null,kd)
}
/* drawing on a sloping wall from the inside. u runs to the right, v up along the wall from height y. f gets a pen */
const LEAN=Math.atan2(HB,HT);
function onWall(k,y,f){
  const o=k.o,b=at(y)-IN-.02;
  k.o=o.clone().multiply(k.m(0,y,b,0,PI)).multiply(k.m(0,0,0,LEAN,0));
  const put=(g,c,l,z)=>k.add(g,c,l,k.m(0,0,z),2);
  f({
    disc:(x,y,r,c=GOLD,s=1,z=.012)=>put(new T.CircleGeometry(r,18).scale(1,s,1).translate(x,y,0),c,.3,z),
    ring:(x,y,r,w=.05,c=GOLD,a=0,l=TAU)=>put(new T.RingGeometry(r-w,r,28,1,a,l).translate(x,y,0),c,.3,.012),
    box:(x,y,w,h,c=GOLD,r=0,z=.01)=>put(new T.PlaneGeometry(w,h).rotateZ(r).translate(x,y,0),c,.3,z),
    line:(x0,y0,x1,y1,w=.07,c=GOLD,z=.014)=>{const l=Math.hypot(x1-x0,y1-y0);put(new T.PlaneGeometry(l+w*.6,w).rotateZ(Math.atan2(y1-y0,x1-x0)).translate((x0+x1)/2,(y0+y1)/2,0),c,.3,z)},
    poly:(P,c=GOLD,z=.012)=>put(new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p)))),c,.3,z)
  });
  k.o=o
}
// somebody as the old Egyptians would have drawn them: head and legs from the side, shoulders from the front. e: which way they look. arms: where the two hands are
function person(p,x,y,e,arms,o={}){
  const c=o.c||GOLD,s=o.s||1,X=q=>x+q*e*s,Y=q=>y+q*s,L=(a,b,d,f,w=.1)=>p.line(X(a),Y(b),X(d),Y(f),w*s,c);
  p.disc(X(.03),Y(1.72),.15*s,c,1.15);
  p.poly([[X(.16),Y(1.76)],[X(.24),Y(1.68)],[X(.15),Y(1.65)]],c);                         // the nose
  if(o.hair)p.poly([[X(-.02),Y(1.92)],[X(-.2),Y(1.82)],[X(-.22),Y(1.5)],[X(-.08),Y(1.5)]],NAVY,.018);
  if(o.dome)p.ring(X(.02),Y(1.73),.3*s,.05*s,ICE);
  p.poly([[X(-.28),Y(1.45)],[X(.28),Y(1.45)],[X(.14),Y(.88)],[X(-.14),Y(.88)]],c);
  p.box(X(.03),Y(1.53),.1*s,.14*s,c);
  if(o.tie)p.poly([[X(-.03),Y(1.44)],[X(.05),Y(1.44)],[X(.08),Y(1.02)],[X(.01),Y(.94)],[X(-.06),Y(1.02)]],COR,.02);
  if(o.sit){L(0,.86,.5,.84,.16);L(.5,.84,.52,.3,.13);L(.52,.28,.72,.28,.1)}
  else{
    p.poly([[X(-.16),Y(.9)],[X(.16),Y(.9)],[X(.27),Y(.55)],[X(-.2),Y(.55)]],c);            // a kilt, of course
    L(-.08,.56,-.18,.06,.12);L(-.18,.04,.02,.04,.09);L(.1,.56,.26,.06,.12);L(.26,.04,.48,.04,.09)
  }
  arms.forEach(([a,b,d,f],i)=>{const q=i?.24:-.24;L(q,1.38,a,b);L(a,b,d,f,.08)})
}
const STORY=[
  p=>{ // the office: the clock, the desk, and Jerry
    p.ring(0,3.3,.5,.07);p.line(0,3.3,0,3.62,.06);p.line(0,3.3,.22,3.2,.06);
    person(p,-1.1,0,1,[[-.02,1.1,.55,1.02],[.4,1.12,.72,1.02]],{sit:1});
    p.box(-1.14,.42,.5,.1);p.line(-1.14,.4,-1.14,.05,.08);
    p.box(.25,.86,1.7,.09);for(const x of[-.5,1])p.line(x,.84,x,.02,.08);
    p.box(.62,1.4,.72,.6);p.box(.62,1.4,.6,.48,'#2a8ea0',0,.02);p.line(.62,1.1,.62,.92,.1);
    person(p,2.7,0,-1,[[.5,1.6,.95,1.75],[.1,1.05,.5,1.25]],{tie:1,s:1.18});
    for(let i=0;i<4;i++)p.line(1.62-i*.02,2.2+i*.14,1.3-i*.03,2.24+i*.2,.05,COR);              // loud
    for(let i=0;i<5;i++)p.box(-3.1+(i%2)*.06,.08+i*.13,.9,.1);p.box(-3.05,.85,.7,.1,GOLD,.12)   // paperwork
  },
  p=>{ // the keyboard
    person(p,-.7,0,1,[[-.1,2.05,.35,2.45],[.5,1.95,.62,2.45]],{});
    p.box(.5,2.62,1.6,.3,GOLD,.35);for(let i=0;i<6;i++)p.box(-.02+i*.2,2.45+i*.073,.12,.12,NAVY,.35,.02);
    for(let i=0;i<11;i++){const a=i*2.4;p.box(2+S(a)*(.3+i*.09),1.5+C(a)*(.3+i*.1),.15,.15,i%3?GOLD:COR,a)}
    p.box(1.9,.62,1.5,.09);for(const x of[1.3,2.5])p.line(x,.6,x,.02,.08);
    person(p,-3,0,1,[[.1,1.75,.12,1.9],[.35,1.7,.2,1.92]],{tie:1,s:1.1});
    for(let i=0;i<12;i++){const a=i/12*TAU;p.line(.5+C(a)*1.3,2.65+S(a)*.8,.5+C(a)*1.6,2.65+S(a)*1,.045,AMB)}
  },
  p=>{ // all the savings go into a boat
    person(p,-3,0,1,[[-.1,1.1,.4,1.12],[.45,1.1,.8,1.18]],{});
    for(let i=0;i<4;i++)p.disc(-1.75+i*.33,1.35+.12*S(i*2),.13);
    p.poly([[-.4,.95],[3.5,.95],[3,.25],[.2,.25]]);p.poly([[.5,1],[2.3,1],[2.1,1.75],[.7,1.75]]);
    for(const x of[.98,1.45,1.9])p.disc(x,1.38,.13,'#2a8ea0',1,.02);
    p.line(1.4,1.75,1.4,3.1,.07);p.poly([[1.45,3.05],[2.4,2.8],[1.45,2.5]],COR);
    for(let j=0;j<2;j++)for(let i=0;i<9;i++)p.ring(-.55+i*.55,.05-j*.02+j*.1,.28,.05,ICE,.3,2.5);
    p.disc(3.1,3.2,.38,AMB);for(let i=0;i<12;i++){const a=i/12*TAU;p.line(3.1+C(a)*.48,3.2+S(a)*.48,3.1+C(a)*.68,3.2+S(a)*.68,.05,AMB)}
  },
  p=>{ // and down there it is
    person(p,-2.4,1.1,1,[[.5,1.6,.95,1.75],[-.45,1.05,-.2,.85]],{dome:1});
    for(let i=0;i<5;i++)p.ring(-2.6-.12*(i%2),3.3+i*.24,.06+.015*i,.03,ICE);
    p.poly([[.3,2.3],[1.8,3.15],[3.3,2.3]]);p.box(1.8,2.16,3,.16);
    for(let i=0;i<5;i++)p.box(.55+i*.625,1.3,.24,1.5);
    for(let i=0;i<3;i++)p.box(1.8,.42-i*.17,3.1+i*.4,.12);
    for(const[x,y,e]of[[-.6,.7,1],[-1.3,.35,1],[-.4,3.4,-1]]){p.disc(x,y,.3,'#7fe9ff',.5);p.poly([[x-e*.24,y],[x-e*.5,y+.2],[x-e*.5,y-.2]],'#7fe9ff');p.disc(x+e*.14,y+.03,.035,NAVY,1,.02)}
    for(let i=0;i<9;i++){const a=(i+.5)/9*PI;p.line(1.8+C(a)*1.3,2.9+S(a)*.7,1.8+C(a)*1.7,2.9+S(a)*1.05,.05,AMB)}
  }
];
// one row of small signs: mug, clock, wave, tie, fish, stapler, sun, sub
const SIGNS=[
  (p,x,y)=>{p.box(x-.04,y,.26,.32);p.ring(x+.13,y,.1,.04)},
  (p,x,y)=>{p.ring(x,y,.18,.045);p.line(x,y,x,y+.11,.035);p.line(x,y,x+.08,y,.035)},
  (p,x,y)=>{for(const q of[-.08,.08])p.line(x-.2,y+q,x-.07,y+q+.1,.04),p.line(x-.07,y+q+.1,x+.07,y+q-.02,.04),p.line(x+.07,y+q-.02,x+.2,y+q+.1,.04)},
  (p,x,y)=>p.poly([[x-.06,y+.2],[x+.06,y+.2],[x+.1,y-.1],[x,y-.2],[x-.1,y-.1]]),
  (p,x,y)=>{p.disc(x+.04,y,.15,GOLD,.6);p.poly([[x-.06,y],[x-.2,y+.11],[x-.2,y-.11]])},
  (p,x,y)=>{p.box(x,y-.12,.42,.07);p.box(x-.01,y+.02,.4,.09,GOLD,.22);p.line(x+.17,y-.1,x+.17,y+.08,.06)},
  (p,x,y)=>{p.disc(x,y,.1);for(let i=0;i<8;i++){const a=i/8*TAU;p.line(x+C(a)*.14,y+S(a)*.14,x+C(a)*.2,y+S(a)*.2,.03)}},
  (p,x,y)=>{p.disc(x,y-.03,.2,GOLD,.5);p.box(x,y+.1,.1,.1);p.line(x,y+.14,x+.08,y+.2,.03)}
];
function pyramid(k,sp){
  const p=SKYKIT.plan(sp),{s,cuts}=p,gate=d=>cuts.some(c=>c.d==d),len=Math.max(1.2,p.legs+.4);
  k.at(0,0,0,sp.r%2*PI/2,()=>{
    /* outside: a stone foot down to the sand, four smooth walls, a band of glass and a gold point */
    for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>{
      const q=(y0,y1,o,c,g,kd,x)=>flat(k,[[-at(y0)-o,y0,at(y0)+o],[at(y0)+o,y0,at(y0)+o],[at(y1)+o,y1,at(y1)+o],[-at(y1)-o,y1,at(y1)+o]],[0,.5,1],c,g,kd);
      // the foot
      flat(k,[[-13.1,-len,13.1],[13.1,-len,13.1],[12.75,-.16,12.75],[-12.75,-.16,12.75]],[0,.1,1],HUL,0,0);
      flat(k,[[-12.75,-.16,12.75],[12.75,-.16,12.75],[12.2,-.08,12.2],[-12.2,-.08,12.2]],[0,1,0],PEARL,0,0);
      k.bx(25.1,.07,.05,0,-.3,12.8,TEA,1);
      const open=gate(d),w=(y0,y1,o)=>{
        // a wall with a gap where the gate is
        if(!open)return q(y0,y1,o,PEARL,0,1);
        for(const e of[-1,1])flat(k,[[e*GATE,y0,at(y0)+o],[e*(at(y0)+o),y0,at(y0)+o],[e*(at(y1)+o),y1,at(y1)+o],[e*GATE,y1,at(y1)+o]],[0,.5,1],PEARL,0,1)
      };
      w(-.1,GH,0);
      q(GH,7.9,0,PEARL,0,1);
      q(8.05,G0,0,PEARL,0,1);
      q(7.88,8.07,-.03,AMB,1,5);
      // the glass and its bars
      const b=(y,o=0)=>[at(y)+o,y];
      {const[x0,y0]=b(G0,-.05),[x1,y1]=b(G1,-.05),g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-x0,y0,x0,x0,y0,x0,x1,y1,x1,-x0,y0,x0,x1,y1,x1,-x1,y1,x1],3));g.computeVertexNormals();k.gl(g)}
      for(let i=-3;i<4;i++){const t=i/4;k.st([t*at(G0),G0,at(G0)-.03],[t*at(G1),G1,at(G1)-.03],.05,SILVER,8)}
      for(const y of[G0,G1])k.st([-at(y),y,at(y)],[at(y),y,at(y)],.13,PEARL,12);
      k.st([-at(14.2),14.2,at(14.2)-.03],[at(14.2),14.2,at(14.2)-.03],.05,SILVER,8);
      // gold on top
      flat(k,[[-at(CAPY)-.12,CAPY,at(CAPY)+.12],[at(CAPY)+.12,CAPY,at(CAPY)+.12],[0,HT+.1,0]],[0,.5,1],GOLD,.12,2);
      flat(k,[[-at(CAPY)-.12,CAPY,at(CAPY)+.12],[at(CAPY)+.12,CAPY,at(CAPY)+.12],[at(CAPY)-.3,CAPY-.16,at(CAPY)-.3],[-at(CAPY)+.3,CAPY-.16,at(CAPY)-.3]],[0,-1,.2],GOLD,.1,2);
      k.st([-at(CAPY)-.02,CAPY-.2,at(CAPY)+.02],[at(CAPY)+.02,CAPY-.2,at(CAPY)+.02],.05,GLOW,10,1);
      // the four edges, with a line of light in each
      k.st([12.32,-.1,12.32],[at(G1),G1,at(G1)],.16,PEARL,12);
      k.st([12.45,.1,12.45],[at(G1)+.12,G1,at(G1)+.12],.05,ICE,8,1);
      // a thin gold triangle inlaid in each wall
      const T3=[[-6.2,4.4],[6.2,4.4],[0,11.6]].map(([x,y])=>[x,y,at(y)+.05]);
      for(let i=0;i<3;i++)k.st(T3[i],T3[(i+1)%3],.09,GOLD,10,.2);
      k.st([-2.1,8.6,at(8.6)+.02],[2.1,8.6,at(8.6)+.02],.08,GOLD,10,.2);
      k.add(new T.TorusGeometry(.62,.07,8,36),GOLD,.15,k.m(0,7.2,at(7.2)+.03,-LEAN));
      k.sp(.3,0,7.2,at(7.2),AMB,1,1,1,.4,16);
      if(!open)return;
      // the gate house: two cheeks and a roof that carry the doorway back to the leaning wall
      for(const e of[-1,1]){
        k.rb(.5,GH+.4,2.7,.08,e*(GATE+.22),GH/2+.1,11.15,PEARL,0,0,0);
        k.bx(.05,GH-.4,.05,e*(GATE+.22),GH/2,12.53,AMB,1)
      }
      k.rb(GATE*2+1.3,.5,2.9,.1,0,GH+.32,11.15,PEARL,0,0,0);
      k.rb(GATE*2+1.5,.14,3,.05,0,GH+.62,11.15,GOLD,0,0,2);
      k.sign('THE PYRAMID',2.5,0,GH+.38,12.63,0,'#ffd98a','#10222b')
    });
    k.lamps.push([0,HT+.3,0,AMB,9]);
    k.sp(.16,0,HT+.1,0,GLOW,1,1,1,1,12);

    /* inside */
    k.indoor=true;
    const lim='#f4e8cd';
    for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>{
      const B=y=>at(y)-IN,q=(y0,y1,c,g,kd)=>flat(k,[[-B(y0),y0,B(y0)],[B(y0),y0,B(y0)],[B(y1),y1,B(y1)],[-B(y1),y1,B(y1)]],[0,-.5,-1],c,g,kd);
      if(gate(d)){
        for(const e of[-1,1]){
          flat(k,[[e*GATE,0,B(0)],[e*B(0),0,B(0)],[e*B(GH),GH,B(GH)],[e*GATE,GH,B(GH)]],[0,-.5,-1],lim,.16,15);
          // the passage
          flat(k,[[e*GATE,0,9.9],[e*GATE,0,12.3],[e*GATE,GH,12.3],[e*GATE,GH,9.9]],[-e,0,0],NAVY,0,15);
          k.bx(.04,.04,2.3,e*(GATE-.03),GH-.12,11.1,AMB,1)
        }
        flat(k,[[-GATE,GH,9.9],[GATE,GH,9.9],[GATE,GH,12.3],[-GATE,GH,12.3]],[0,-1,0],lim,.16,15)
      }else q(0,GH,lim,.16,15);
      q(GH,G0,lim,.16,15);
      q(G1-.05,CAPY+3,'#ffcb5a',.55,2);
      // two lines of light frame the pictures
      for(const y of[3.72,8.5])k.st([-B(y)+.05,y,B(y)-.04],[B(y)-.05,y,B(y)-.04],.035,AMB,6,1);
      for(const y of[G0,G1])k.st([-B(y),y,B(y)],[B(y),y,B(y)],.1,GOLD,8);
      // a bench of light along the foot of the wall
      for(const[x,w]of gate(d)?[[-5.95,8.7],[5.95,8.7]]:[[0,20.6]]){
        k.bx(w,.05,.05,x,.9,10.98,GLOW,1);
        k.rb(w,.8,.5,.06,x,.4,11.2,NAVY,0,0,15)
      }
      onWall(k,4.1,STORY[d]);
      k.fine(()=>onWall(k,8.95,p=>{for(let i=0;i<13;i++)SIGNS[(i*3+d*5)%8](p,(i-6)*.82,.3)}))
    });
    /* the floor: dark polished stone. Its corners carry how far the wall is, which gives it its soft edge and its mirror (graphics.js, SHELLFX) */
    const E=11.75,M=8.2;
    for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>{
      flat(k,[[-E,0,E],[E,0,E],[M,0,M],[-M,0,M]],[0,1,0],'#3b4a52',0,15,[[600,1],[600,1],[603.6,1],[603.6,1]]);
      k.bx(M*2,.012,.09,0,.004,M,GOLD,.2,0,0,0,2);
      // rays of gold run in to the middle
      k.bx(.07,.012,4.6,0,.004,5.9,GOLD,.2,0,0,0,2);
      if(gate(d))flat(k,[[-GATE,.004,9.4],[GATE,.004,9.4],[GATE,.004,12.5],[-GATE,.004,12.5]],[0,1,0],NAVY,0,15)
    });
    flat(k,[[-M,0,M],[M,0,M],[M,0,-M],[-M,0,-M]],[0,1,0],'#27343b',0,15,[[604,1],[604,1],[604,1],[604,1]]);
    for(const r of[3.55,4.3])k.add(new T.RingGeometry(r-.05,r+.05,72).rotateX(-PI/2),GOLD,.2,k.m(0,.007,0),2);
    k.add(new T.RingGeometry(3.86,3.92,72).rotateX(-PI/2),AMB,.95,k.m(0,.008,0),5);
    for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;k.add(new T.CircleGeometry(.13,3).rotateX(-PI/2),GOLD,.2,k.m(S(a)*3.92,.009,C(a)*3.92,0,a),2)}
    // pillars like bundles of reeds, up to the leaning walls
    for(const[x,z]of PILLARS){
      const h=HT*(1-(Math.max(Math.abs(x),Math.abs(z))+IN+.5)/HB);
      k.la([[.46,0],[.46,.16],[.36,.22],[.3,.3]],x,0,z,NAVY,0,28,15);
      k.cy(.23,.28,h-1,x,.25+(h-1)/2,z,lim,.03,18);
      k.fine(()=>{for(let i=0;i<8;i++){const a=i/8*TAU;k.cy(.055,.065,h-1.1,x+S(a)*.235,.25+(h-1)/2,z+C(a)*.235,lim,.03,8)}});
      k.cy(.31,.31,.07,x,1.2,z,GOLD,.15,24);
      for(const q of[h-1.05,h-.92])k.cy(.3,.3,.07,x,q,z,GOLD,.15,24);
      k.la([[.24,h-.86],[.3,h-.6],[.52,h-.22],[.6,h-.12],[.6,h-.06],[.3,h]],x,0,z,GOLD,.12,28,2);
      k.cy(.34,.34,.03,x,.32,z,AMB,1,24)
    }
    tomb(k);
    k.indoor=false;
    SKYKIT.doors(k,p,sp.i*3+sp.k*5)
  })
}
/* in the middle: the golden coffin of your career, with a tie and a badge, on three steps */
function tomb(k){
  const lay=(g,c,l,y,kd=2)=>k.add(g.rotateX(-PI/2),c,l,k.m(0,y,0),kd);
  for(const[w,l,y,c]of[[3,5,.13,NAVY],[2.5,4.4,.39,'#d9d2c2'],[2,3.8,.62,NAVY]])k.rb(w,y==.62?.2:.26,l,.05,0,y,0,c,0,0,15);
  for(const[w,l,y]of[[3.02,5.02,.2],[2.02,3.82,.68]])for(const e of[-1,1]){k.bx(w,.03,.03,0,y,e*l/2,AMB,1);k.bx(.03,.03,l,e*w/2,y,0,AMB,1)}
  // the shape of a mummy's case: narrow feet, wide shoulders, round head. The feet are towards +z
  const s=(m,b)=>{const q=new T.Shape,P=[[.34,-1.6],[.42,-1.55],[.5,-.2],[.72,.62],[.62,.86],[.36,.98],[.42,1.25],[.3,1.55],[0,1.66]].map(([x,z])=>[x*m,z*m+(m<1?b:0)]);
    q.moveTo(-P[0][0],P[0][1]);q.lineTo(P[0][0],P[0][1]);
    q.lineTo(...P[1]);
    q.splineThru(P.slice(2).map(a=>new T.Vector2(...a)));
    q.splineThru(P.slice(1,-1).reverse().map(a=>new T.Vector2(-a[0],a[1])));
    q.lineTo(-P[0][0],P[0][1]);return q};
  const ex=(m,h,r,y,c,l)=>lay(new T.ExtrudeGeometry(s(m,0),{depth:h,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:8}),c,l,y);
  ex(1,.42,.05,.78,'#d59a20',.12);
  ex(1.02,.05,.03,1.24,NAVY,0);
  ex(.93,.1,.13,1.38,GOLD,.14);
  // the face, asleep at last
  k.sp(.27,0,1.6,-1.22,GOLD,.16,1,.75,1.15,24);
  for(const e of[-1,1]){k.bx(.1,.02,.025,e*.1,1.79,-1.27,NAVY,0,e*.12);k.rb(.13,.16,.62,.05,e*.31,1.56,-1.12,NAVY)}
  for(let i=0;i<5;i++)for(const e of[-1,1])k.bx(.135,.165,.05,e*.31,1.56,-1.38+i*.13,GOLD,.15);
  k.sp(.05,0,1.83,-1.2,GOLD,.16,.6,.8,1.2,10);
  k.bx(.11,.02,.02,0,1.8,-1.04,'#8a5a10');
  // folded arms, the tie, the name badge
  for(const e of[-1,1])k.pipe([[e*.56,1.55,-.55],[e*.4,1.68,-.18],[-e*.22,1.72,-.3]],.09,GOLD,.14);
  const tie=new T.Shape([[-.07,.72],[.07,.72],[.05,.6],[.13,-.2],[0,-.38],[-.13,-.2],[-.05,.6]].map(a=>new T.Vector2(...a)));
  k.add(new T.ExtrudeGeometry(tie,{depth:.03,bevelEnabled:false}).rotateX(-PI/2),COR,.12,k.m(0,1.66,.0),17);
  k.rb(.3,.03,.2,.01,.28,1.62,.32,'#f4f2ea',.1);
  for(let i=0;i<6;i++)k.bx(.86-.03*i,.03,.05,0,1.6,.55+i*.15,i%2?NAVY:'#2a8ea0',.1);
  k.sign('HERE LIES MY CAREER',1.9,0,.93,1.74,0,'#ffd98a','#10222b');
  k.sign('MON TO FRI, 9 TO 5',1.5,0,.93,-1.74,PI,'#ffd98a','#10222b')
}
ROOMS.MORE={...ROOMS.MORE,pyr:pyramid};
// the crystal that hangs in the light under the point. It comes with the pyramid and turns by itself (js/game/monuments.js)
function crystal(){
  const k=new Kit;
  k.indoor=true;
  k.add(new T.OctahedronGeometry(1,0).scale(.62,1.25,.62),ICE,.85,null,21);
  k.add(new T.OctahedronGeometry(1,0).scale(.36,.8,.36),'#ffffff',1,null,5);
  for(const[r,x]of[[1.25,.5],[1.55,-.35]])k.add(new T.TorusGeometry(r,.035,8,56),GOLD,.25,k.m(0,0,0,PI/2+x),2);
  return k
}

/* what shows where in the build list, what each costs in iron, sand and copper, the power it takes, and how happy it makes people */
const LIST=['mdiver','mfount','mwhale','mbill','mjerry','pyr','mpos'];
const TABS={monu:['Monuments',...LIST]};
// Jerry fits in two big warehouses, the pyramid and Poseidon in three (js/game/stores.js)
const COST={mdiver:[40,30,15],mfount:[70,90,50],mwhale:[160,120,60],mbill:[220,120,200],mjerry:[150,80,250],pyr:[300,400,200],mpos:[400,480,350]};
const USE={mfount:2,mbill:5,pyr:6},JOY={mdiver:2,mfount:3,mwhale:3,mbill:3,mjerry:4,pyr:8,mpos:9};
return{TABS,COST,USE,JOY,LIST,HT,giant,inside,crystal,CRY:10.6}
})();
