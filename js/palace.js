/* The royal palace of Atlantis: three floors you can swim all the way through. Load after masonry.js. One global: PALACE.
   Everything is in the palace's own space: 0,0 is the middle, the floor of the great rooms is 0, the front looks along +z at the temple.
   Floors: cellar (-7.6), great rooms (0), private rooms (UP), roof garden (ROOF). Each room is a function of its own.
   Ten of the twenty fragments (js/parts.js) are in here. */
const PALACE=(()=>{
const{T,PI,TAU,S,C,hash,STONE,PALE,DARK,GOLD,AQUA,EMBER,frame,within,note,post,block,sweep,archWall,put,tone,blk,column,rubble,lamp,grow,mark,shard,brazier,light,glowRing,cornice,tower,mural,
  stand,jar,chest,lantern,throne,planet,telescope,tilt}=ATLANTIS.kit,K=ATLANTIS.kit,M=MASONRY;
const{NAVY,WINE,TEAL,WOOD,DIM,inside,wall,floor,dome,spike,rail,flight,pillar,band,sconce,chandelier,box,turn,turnAt,table,bench,stool,plate,cup,carpet,banner,bed,chair,cupboard,disc,pool,trim,causeway,glowRingAt}=M;
const W=32,D=24,UP=9,ROOF=16.6,LOW=-7.6,HALL=[0,-2];
const VOID=[19.6,-23.4,31.4,-8.6]; // the winter garden is open to the sky
let small=false;

/* ---------- the building itself ---------- */
function podium(k){
  // the rock-high foot of the palace, with the cellar inside. The boathouse opens to the sea on the east side
  const b=-9.8,h=-.8-b;
  wall(k,[-W-1,D+1],[W+1,D+1],b,h,[[11,3,5,2.2],[W+1-9,3,5,2.2],[W+1+9,3,5,2.2],[2*W-9,3,5,2.2]],{out:1,t:1.4,c:DARK});
  wall(k,[W+1,D+1],[W+1,-D-1],b,h,[[14,10,7.4,1.2]],{out:1,t:1.4,c:DARK});
  wall(k,[W+1,-D-1],[-W-1,-D-1],b,h,[],{out:1,t:1.4,c:DARK});
  wall(k,[-W-1,-D-1],[-W-1,D+1],b,h,[[12,3,5,2.2],[36,3,5,2.2]],{out:1,t:1.4,c:DARK});
  for(const[a,c]of[[[-W-1,D+1],[W+1,D+1]],[[W+1,D+1],[W+1,-D-1]],[[W+1,-D-1],[-W-1,-D-1]],[[-W-1,-D-1],[-W-1,D+1]]])band(k,a,c,-1.7,1.3,.72);
  floor(k,-W-1.02,-D-1.02,W+1.02,D+1.02,LOW+.01,[],{at:[0,0]});
  // the landing in front, where the causeway arrives
  blk(k,34,3,10,0,-1.5,D+6,STONE,0,0,0,.2);blk(k,35,.5,10.8,0,-.27,D+6,PALE,0,0,0,.12,47);
  for(const s of[-1,1])for(const z of[27.5,32.5])blk(k,3,8,3,s*13,-6,z,DARK,0,0,0,.2);
  put(k,archWall(33.9,7.4,3,22,6.4,small?8:16),STONE,40,0,-9.9,D+9.4);
  block(0,D+6,34,10,-3,.02);
  for(const s of[-1,1]){rail(k,[s*17,D+1.6],[s*17,D+10.8],0);rail(k,[s*5.6,D+10.8],[s*17,D+10.8],0);block(s*13,D+5,3,8,-10,-3)}
}
function shell(k){
  const w=[1.7,4.2,2],l=(...a)=>a.map(x=>[x,...w]),O={out:1};
  // great rooms
  wall(k,[-W,D],[W,D],0,8.4,[[W,5.4,7.2],...l(5.2,9.5,14.5),...l(2*W-5.2,2*W-9.5,2*W-14.5),[W-7.5,1.7,4.2,2],[W+7.5,1.7,4.2,2]],O);
  wall(k,[W,-D],[-W,-D],0,8.4,[[5.6,2.4,5,1.6],[10.2,2.4,5,1.6],...l(2*W-5.3,2*W-9)],O);
  wall(k,[W,D],[W,-D],0,8.4,[...l(5,9,14,19,24,29),[35.8,3,5.4,1],[41.2,3,5.4,1]],O);
  wall(k,[-W,-D],[-W,D],0,8.4,l(5.6,9.5,15,20,28,33,38,42.6),O);
  // private rooms
  const v=[1.9,4.2,1.2],m=(...a)=>a.map(x=>[x,...v]);
  wall(k,[-W,D],[W,D],UP,7,[[W,3.4,5.6],...m(5,10,15,W-7.5,W+7.5,2*W-5,2*W-10,2*W-15)],O);
  wall(k,[W,-D],[-W,-D],UP,7,[[5.6,2.4,4.8,1],[10.2,2.4,4.8,1],...m(W-6,W,W+6,2*W-5.4,2*W-9)],O);
  wall(k,[W,D],[W,-D],UP,7,[...m(5,10,16,23,28),[35.8,3,5,1],[41.2,3,5,1]],O);
  wall(k,[-W,-D],[-W,D],UP,7,m(5.6,9.5,17,22,27,33,38,42.6),O);
  // the stone ledges that run round it, with golden points along the top
  // flat piers stand between the windows: how far along each side
  const PIERS=[[7.3,12.3,19.5,28.2,35.8,44.5,51.7,56.7],[7,21,32.5,38.4],[12.6,20,29,35,44,50],[7.55,12.3,24.5,30.5,35.5,40.5]];
  for(const[i,[a,c]]of[[[-W,D],[W,D]],[[W,D],[W,-D]],[[W,-D],[-W,-D]],[[-W,-D],[-W,D]]].entries()){
    const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,L=Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1]),r=Math.atan2(a[1]-c[1],c[0]-a[0]),X=x+S(r)*.3,Z=z+C(r)*.3;
    for(const[y,h,d]of[[8.75,.6,1.7],[.2,.7,1.3],[16.45,.7,2.1]]){
      // the lowest ledge leaves the front door open
      if(!i&&y<1){const l=(L+d-.4)/2-3.15;for(const s of[-1,1])blk(k,l,h,d,X+s*(3.15+l/2),y,Z,PALE,0,r,0,.12,47)}
      else blk(k,L+d-.4,h,d,X,y-(i%2)*.015,Z,PALE,0,r,0,.12,47)
    }
    band(k,a,c,7.7,1,.46);band(k,a,c,15.5,1,.46);
    rail(k,[a[0]+S(r)*.2,a[1]+C(r)*.2],[c[0]+S(r)*.2,c[1]+C(r)*.2],ROOF);
    for(const e of PIERS[i]){const t=e-L/2,px=X+C(r)*t,pz=Z-S(r)*t;blk(k,1,16.2,.7,px,8.2,pz,PALE,0,r,0,.1,47)}
  }
}
function floors(k){
  const T0=[-11.6,-13.7,11.6,9.6]; // its far edge is inside the wall
  floor(k,-W-1,-D-1,W+1,D+1,0,[[-15.5,-21.4,-12.4,-12.6],[12.4,-21.4,15.5,-12.6]],{t:.8,at:HALL});
  floor(k,-W,-D,W,D,UP,[T0,VOID,[-18.6,-21.4,-15.5,-12.6],[15.5,-21.4,18.6,-12.6],[-8,-19,1.3]],{at:[0,17]});
  floor(k,-W-.4,-D-.4,W+.4,D+.4,ROOF,[[...HALL,10.4],VOID,[-18.6,-20.4,-15.5,-13.8]],{open:1,at:[0,17]});
}
function innerWalls(k){
  // great rooms
  for(const s of[-1,1])wall(k,[s*12,-D],[s*12,D],0,8.4,[[41,3.4,5.2],[29,3,5],[s<0?16:13,2.4,4.2]]);
  wall(k,[-12,10],[12,10],0,8.4,[[12,6.4,7.6]]);
  wall(k,[-12,-14],[12,-14],0,16,[[19.5,2.1,3.8],[7,2,4,10.1],[12,2,4,10.1],[17,2,4,10.1]]);
  wall(k,[-W,0],[-12,0],0,8.4,[[5,2.8,4.4],[16.5,2.6,4.4]]);wall(k,[-19,-D],[-19,0],0,8.4,[[19,2.6,4.4]]);
  wall(k,[12,-8],[W,-8],0,8.4,[[3.5,2.6,4.4],[13.5,4,6]]);wall(k,[19,-D],[19,-8],0,8.4,[[13.4,2.4,4.4]]);
  // private rooms. The throne room is as high as both floors, and the rooms round it look down into it
  for(const s of[-1,1])wall(k,[s*12,-D],[s*12,D],UP,7,[[41,2.6,4.6],[5,2.2,4.2],[16,2.6,4.2,1],[22,2.6,4.2,1]]);
  wall(k,[-12,10],[12,10],UP,7,[[5.5,3.6,4.2,.9],[12,3.6,4.2,.9],[18.5,3.6,4.2,.9]]);
  wall(k,[-W,4],[-12,4],UP,7,[[7,2.4,4.2],[16.5,2.4,4.2]]);wall(k,[-19,-D],[-19,4],UP,7,[[22,2.4,4.2],[1.75,2,4]]);wall(k,[-W,-10],[-19,-10],UP,7,[[2.4,2.2,4]]);
  wall(k,[12,4],[W,4],UP,7,[[3.5,2.4,4.2],[13,2.6,4.4]]);wall(k,[19,-D],[19,4],UP,7,[[24,2.4,4.2],[7,3,4.8,1]]);wall(k,[19,-8],[W,-8],UP,7,[[6.5,3.6,5,1]]);
}
function crownOf(k){
  // the drum with its twelve windows, and the great dome over the throne
  const R=11.8,y=ROOF,n=12,seg=small?48:96,open=a=>Math.abs(((a/TAU*n)%1+1)%1-.5)<.24;
  k.at(...[HALL[0],0,HALL[1]],0,()=>{
    const P=[[R,y-.2],[R,y+1.2],[R,y+6.4],[R,y+8]],skip=(a,t,i,j)=>j==1&&open(a);
    put(k,sweep(P,0,TAU,seg,{skip}),STONE,40);
    inside(k,()=>put(k,sweep(P.map(p=>[p[0]-.8,p[1]]).reverse(),0,TAU,seg,{skip}),STONE,40));
    for(let i=0;i<n;i++){
      const a=(i+.5)/n*TAU;
      k.at(S(a)*(R-.4),y+1.2,C(a)*(R-.4),a,()=>put(k,archWall(3.5,5.3,1.2,2.6,4.8,small?6:10),PALE,47));
      const b=i/n*TAU;k.at(S(b)*(R+.35),y,C(b)*(R+.35),b,()=>{blk(k,.9,7.6,.8,0,3.8,0,PALE,0,0,0,.1,47)})
    }
    K.bandRing(k,R+.06,y+6.7,1,0,TAU,seg);cornice(k,R,y+7.6,1.1,0,TAU,seg);cornice(k,R,y,.7,0,TAU,seg);
    inside(k,()=>put(k,sweep([[R-.8,y+9.3],[R-.8,y+7.98]],0,TAU,seg),NAVY,47)); // closes the gap up to the dome
    // a piece of the dome has fallen in, and light comes down on the throne
    dome(k,R+.1,13.5,y+8.5,{gone:(a,t)=>Math.hypot(K.angle(a-.7)*.95*(1-t*.6),(t-.55)*1.5)+(K.n3(S(a)*3.6,t*6,C(a)*3.6)-.5)*.5<.4})
  });
  note((X,Y,Z)=>{const r=Math.hypot(X,Z-HALL[1]);if(Y<y||Y>y+8.4||r<R-.9||r>R+.7)return false;return!(open(Math.atan2(X,Z-HALL[1]))&&Y>y+1.2&&Y<y+6)},-13,13,-15,11)
}
function towers(k){
  // the wide foot of a corner tower stays outside: it goes from the middle of one wall round to the middle of the other
  const foot=(x,z,r)=>{
    const e=Math.asin(1/(r*1.27)),in0=x<0?z<0?0:PI/2:z<0?-PI/2:PI; // where the quarter that is indoors starts
    return[in0+PI/2-e,in0+TAU+e]
  };
  for(const[x,z,h,r]of[[-W-1,D+1,31,4.3],[W+1,D+1,31,4.3],[-W-1,-D-1,43,5],[W+1,-D-1,43,5]]){
    tower(k,x,z,h,r,Math.round(x+z*2+300),{blind:[Math.atan2(-x,-z*W/D),ROOF-3],foot:foot(x,z,r)});put(k,sweep([[r*1.5,-10],[r*1.35,-1.8]],0,TAU,small?14:28),DARK,40,x,0,z);post(x,z,r*1.42,-10,0)
  }
  // lights that still burn in the tops of the towers, so the palace shows from far away
  for(const[x,z,h]of[[-W-1,D+1,31],[W+1,D+1,31],[-W-1,-D-1,43],[W+1,-D-1,43]])lamp(x,h-5,z,9,0,EMBER);
  lamp(0,ROOF+25,HALL[1],13,0,EMBER);
  // two small golden domes on the front corners of the roof
  for(const s of[-1,1])k.at(s*22,ROOF,14,0,()=>{
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;pillar(k,S(a)*4.2,0,C(a)*4.2,.32,4.4)}
    put(k,sweep([[4.8,4.4],[4.8,5.1],[4.5,5.1]],0,TAU,32),PALE,47);put(k,sweep([[3.6,4.4],[4.8,4.4]],0,TAU,32),PALE,47);cornice(k,4.6,4.5,.6,0,TAU,32);
    const P=[];for(let i=0;i<=8;i++){const a=i/8*PI/2;P.push([C(a)*4.6*(1+.06*S(a*2)),5.1+S(a)*4.2])}
    const g=sweep(P,0,TAU,small?20:36,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%((small?20:36)+1)/(small?20:36)*12);put(k,g,GOLD,43);
    put(k,sweep(P.map(p=>[p[0]*.96,p[1]-.1]).reverse(),0,TAU,small?20:36,{round:1}),NAVY,47);spike(k,0,9.3,0,.7)
  })
}
function portico(k){
  for(const x of[-13,-8,-3.9,3.9,8,13])column(k,x,0,D+7.4,.85,8.6,{ry:0});
  // the balcony of the council room lies on the columns
  floor(k,-15,D+.3,15,D+9,UP+.02,[],{t:.9,open:1,at:[0,D+4]});band(k,[-15,D+8.95],[15,D+8.95],UP-.44,.8,.05);
  for(const s of[-1,1])band(k,s>0?[15,D+9]:[-15,D+.3],s>0?[15,D+.3]:[-15,D+9],UP-.44,.8,.05);
  rail(k,[-15,D+8.7],[15,D+8.7],UP);for(const s of[-1,1])rail(k,[s*14.7,D+.6],[s*14.7,D+8.7],UP);
  // the sign of the royal house over the door: a golden shell, held by two tridents
  for(let i=0;i<13;i++){const t=(i-6)/6;turnAt(k,0,15.2,D+.8,-t*1.2,3.4-.8*t*t,i%2?PALE:GOLD)}
  k.sp(.6,0,15.3,D+1,AQUA,.6,1,1,.6,12);
  for(const s of[-1,1])banner(k,s*3.9,15.2,D+.45,0,1.7,5.4,TEAL);
  for(const s of[-1,1]){brazier(k,s*15,0,D+9.2,1.1,16);brazier(k,s*6.6,0,D+2.6,.9,13,EMBER)}
}
/* ---------- great rooms ---------- */
function entrance(k){
  trim(k,-12,10,12,D,8.4,1.5,NAVY);
  carpet(k,0,0,17.2,3.4,12.6);
  for(const s of[-1,1]){K.face(k,s*8.6,0,12.4,s>0?-.7:.7,1.2,1);sconce(k,s*11.6,4.6,20.6,-s*PI/2);sconce(k,s*11.6,4.6,13.2,-s*PI/2);
    for(let i=0;i<3;i++)jar(k,s*(10.6-i*.9),0,22.6-(i%2)*.7,.7+.2*i,i*3+s+4);banner(k,s*5.8,7.6,10.45,0,1.8,4.6,s>0?WINE:TEAL)}
  chandelier(k,0,8.4,17,2.4,2);
}
function throneRoom(k){
  trim(k,-12,-14,12,10,15.9,.9,WINE);
  const[x,z]=HALL;
  // pillars down both sides, the carpet, and the great shell behind the throne
  for(const s of[-1,1])for(const q of[-10.4,-5,.4,6])pillar(k,s*8.6,0,q,.62,16);
  carpet(k,0,0,3.4,3.2,10.8);carpet(k,0,0,-8.6,9,5.4,NAVY);
  throne(k,0,0,-10.4);
  for(let i=0;i<17;i++){const t=(i-8)/8;turnAt(k,0,2.2,-13.3,-t*1.35,9.4-2.6*t*t,i%2?PALE:GOLD)}
  for(const s of[-1,1]){
    chair(k,s*3.9,0,-9.6,-s*.25,1.5,TEAL);K.leap(k,s*6.6,3.2,-10.6,s>0?PI*.75:PI*.25,1.05,1.6,GOLD);stand(k,s*6.6,0,-10.6,1.4,1.6);
    brazier(k,s*5.4,0,-5.4,1,18,EMBER,3);banner(k,s*11.5,14.3,-5,-s*PI/2,1.9,6.2,WINE);banner(k,s*11.5,14.3,4.6,-s*PI/2,2.2,6.2,NAVY);
    for(const q of[8.4,.9])sconce(k,s*11.6,4,q,-s*PI/2,EMBER,11);
  }
  lamp(0,6,-10.6,0,17,EMBER,3.2); // so the throne shines
  // what came down from the dome
  rubble(k,3.4,6.4,small?4:9,1.9,.8);// a thick piece of its shell, gold outside and blue inside, lying on its back
  tilt(k,[-4.4,.55,5.6],[-1.42,.5,.1],1,()=>{
    const b=k.cur.m.length/3;
    put(k,sweep([[10.65,0],[11,0],[10.86,1.2],[10.6,2.4],[10.2,3.5],[9.7,4.6],[9.37,4.5],[9.86,3.4],[10.25,2.3],[10.5,1.15],[10.65,0]],0,.36,small?4:8,{ends:true}),GOLD,43,0,0,-10.5)
  });
  block(-4.4,5.6,3.6,4.2,0,.9,.5);
  // it hangs from two golden bars across the drum
  for(const a of[PI/12,PI*7/12])k.st([x+S(a)*11.2,ROOF+7,z+C(a)*11.2],[x-S(a)*11.2,ROOF+7,z-C(a)*11.2],.13,GOLD,small?5:8);
  chandelier(k,x,ROOF+7,z,8.5,3.4,AQUA,26,3.4)
}
function strongroom(k){
  trim(k,-12,-D,12,-14,8.4,1.5,'#6a4a3c');
  // the bronze gate has been bent open
  for(let i=0;i<6;i++)if(i<2||i>4)k.st([6.55+i*.36,0,-14],[6.55+i*.36+(i==1?-.3:0),3.6,-14+(i==1?.3:0)],.05,GOLD,5);
  for(const[x,z,r]of[[-9.6,-22,.6],[-6.4,-22.6,.1],[-3.2,-22.2,-.2],[9.8,-22,-.7],[10.2,-19,-1.3]])chest(k,x,0,z,r);
  // heaps of coins
  for(const[x,z,r,h]of[[-7.5,-18.6,3.2,1.7],[1.8,-21.4,2.8,1.3],[5.6,-20.6,1.9,.9]]){
    put(k,sweep([[r,0],[r*.7,h*.45],[r*.3,h*.9],[0,h]],0,TAU,small?12:24,{round:1}),'#ffffff',51,x,0,z);
    post(x,z,r*.6,0,h*.7)
  }
  turn(k,[[.3,0],[.12,.2],[.1,.9],[.5,1.2],[.62,1.8],[.5,2.1],[.4,2],[0,1.6]],1.8,1.1,-21.4);k.sp(.3,-7.5,1.8,-18.6,AQUA,.6,1,1.2,1,8);
  for(let i=0;i<4;i++)turn(k,[[.24,0],[.08,.16],[.08,.4],[.3,.6],[.34,1],[.28,.95],[0,.6]],-1.6+i*.8,1.72,-14.95);box(k,3.6,1.7,.8,-.4,.85,-14.95,STONE);block(-.4,-14.95,3.6,.8,0,1.7);
  // a stand waits, empty, under a ring of light: something was kept here
  stand(k,9.4,0,-16,1.2,1.4);glowRingAt(k,9.4,.04,-16,1.5);
  lantern(k,-3,8.4,-18.6,2.2,EMBER,16);lantern(k,6.4,8.4,-18.6,2.6,EMBER,14)
}
function banquet(k){
  trim(k,-W,0,-12,D,8.4,1.5,WINE);
  const x=-22;
  carpet(k,x,0,12.5,7,18,TEAL);
  table(k,x,0,12.5,2.6,15,.98);
  for(const s of[-1,1])for(let i=0;i<6;i++){const z=6.4+i*2.45;chair(k,x+s*2.2,0,z,s>0?-PI/2:PI/2,.92,i%2?WINE:NAVY);if(hash(i,s)>.2)plate(k,x+s*.95,.98,z);if(hash(i,s+4)>.3)cup(k,x+s*.62,.98,z+.4)}
  chair(k,x,0,3.6,0,1.35);chair(k,x,0,21.4,PI,1.35);
  for(let i=0;i<4;i++){const z=7+i*3.7;i%2?turn(k,[[.3,0],[.1,.1],[.08,.35],[.55,.5],[.62,.62],[0,.5]],x,.98,z):turn(k,[[.24,0],[.05,.08],[.05,.8],[.12,.86],[0,.8]],x,.98,z);
    if(i%2)for(let j=0;j<5;j++)k.sp(.14,x+S(j*1.3)*.27,1.68,z+C(j*1.3)*.27,['#d0713c','#c9a23c','#8c3340'][j%3],0,1,1,1,7);else shard(k,x,2.05,z,.09,.4,0,0,EMBER)}
  for(const z of[7.2,17.6])chandelier(k,x,8.4,z,2.6,1.7,EMBER,17);
  // the pictures the royal family ate under
  k.at(-12.45,4.4,11,-PI/2,()=>mural(k,1.75,1));for(const z of[8,22])banner(k,-12.45,7.6,z-.2,-PI/2,1.6,4.6,WINE);
  k.at(-21,4.9,.45,0,()=>mural(k,1.6,3));
  cupboard(k,-20.4,0,.4,0,2.6,2.6);for(let i=0;i<4;i++)jar(k,-30.6,0,2+i*1.1,.6+hash(i,2)*.3,i+11);
}
function kitchen(k){
  trim(k,-W,-D,-19,0,8.4,1.5,'#b98a4a');
  // two ovens with golden mouths, a long bench, and pans that still hang
  for(const x of[-24.7,-21]){k.at(x,0,-21.8,0,()=>{put(k,sweep([[1.7,0],[1.7,1.2],[1.5,2.2],[.9,2.9],[.5,3.1],[.5,8]],0,TAU,small?12:24,{round:1}),tone('#b98a6a',x),47);
  put(k,archWall(1.7,1.65,1.1,1,1.15,small?6:12),PALE,47,0,.6,1.5);
  blk(k,2,.2,1.35,0,2.32,1.5,PALE,0,0,0,.05,47);
  blk(k,2,.2,1.5,0,.55,1.55,PALE,0,0,0,.05,47);
    put(k,new T.PlaneGeometry(1,1.2),'#c9571c',46,0,1.2,1.66,0,0,0,.15);for(let i=0;i<5;i++)shard(k,-.32+i*.16,.78,1.82,.07,.26+.12*(i%2),.2*(i%2),.3*(i-2)*.3,EMBER)});
    post(x,-21.8,1.75,0,3);
    post(x,-21.8,.55,3,8);
    block(x,-20.2,2,1.5,0,2.4);
    lamp(x,2,-17.6,2.4,8,EMBER,.9)}
  table(k,-25.5,0,-11,2.2,8,1);
  for(let i=0;i<6;i++){
    const z=-14+i*1.15;
    i%3==0?turn(k,[[.3,0],[.42,.2],[.38,.26],[0,.1]],-25.4,1,z,'#b98a6a',47):i%3==1?plate(k,-25.8,1,z):k.at(-25.5,1.05,z,i,()=>{
      box(k,.7,.06,.4,0,0,0,WOOD,.01);
      k.sp(.16,-.1,.12,0,'#c9a27a',0,1.6,.7,.8,7)
    })
  }
  k.st([-29.6,5.2,-14.5],[-29.6,5.2,-7],.06,GOLD,5);
  for(const z of[-14.4,-7.1])k.st([-29.6,5.2,z],[-29.6,8.5,z],.04,GOLD,5);
  for(let i=0;i<7;i++){
    const z=-14+i*1.05,s=.32+.12*hash(i,3);
    k.st([-29.6,5.2,z],[-29.6,4.44-s,z],.02,GOLD,4);
    k.at(-29.6,4.5-s,z,0,()=>put(k,sweep([[0,-.1],[s,0],[s,.24],[s*.9,.24],[s*.9,.04],[0,-.04]],0,TAU,10),GOLD,43))
  }
  for(let i=0;i<9;i++)jar(k,-30.9+(i%3)*.95,0,-2.6-Math.floor(i/3)*1.1,.6+hash(i,4)*.4,i+20,i==7);
  cupboard(k,-31.4,0,-11.75,PI/2,2.5,3);
  for(let j=0;j<2;j++){box(k,.6,.14,6,-19.68,2.2+j*1.3,-11,WOOD);for(let i=0;i<6;i++)jar(k,-19.8,2.27+j*1.3,-13.4+i*.95,.34+.1*hash(i,j),i+j*7)}
  // the basin, where water still wells up
  k.at(-20.3,0,-16.4,0,()=>{put(k,sweep([[1,0],[1,1],[.8,1],[.7,.5],[0,.5]],0,TAU,small?12:22),PALE,47);pool(k,new T.CircleGeometry(.78,18).rotateX(-PI/2),0,.86,0)});post(-20.3,-16.4,1,0,1);
  lantern(k,-25.5,8.4,-11,2.6,EMBER,16)
}
function baths(k){
  trim(k,12,-8,W,D,8.4,1.5,TEAL);
  const x=22,z=10,R=6.4;
  // a round pool of glowing water, three steps down to it, and a ring of pillars
  put(k,sweep([[R+1.6,0],[R+1.6,.35],[R+.9,.35],[R+.9,.7],[R,.7],[R,.1],[0,.1]],0,TAU,small?28:56),PALE,47,x,0,z);
  k.add(new T.TorusGeometry(R+.1,.13,6,small?28:56),GOLD,0,k.m(x,.72,z,PI/2),43);
  pool(k,new T.CircleGeometry(R,small?24:48).rotateX(-PI/2),x,.52,z);post(x,z,R+1.4,-.5,.5);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;pillar(k,x+S(a)*8.1,0,z+C(a)*8.1,.42,8.4)}
  K.leap(k,x,2.9,z,.6,1.3,.5,PALE);
  for(let i=0;i<4;i++){const a=i/4*TAU;turn(k,[[.5,0],[.7,.4],[.5,.9],[.2,1],[0,.9]],x+S(a)*5,.5,z+C(a)*5,PALE,47);shard(k,x+S(a)*5,1.8,z+C(a)*5,.16,.8);}
  lamp(x,2.4,z,9,20,AQUA,3.4);
  // stone couches, towels and oil jars
  for(const[a,b,r]of[[30.6,1.5,-PI/2],[30.4,16.6,-PI/2],[14,21.8,PI*.75]])k.at(a,0,b,r,()=>{
    box(k,3,.5,1.2,0,.45,0,PALE,.12);
    box(k,.8,.4,1.2,-1.2,.85,0,PALE,.12);
    box(k,1.7,.1,1,.3,.74,0,TEAL,.03);
    for(const s of[-1,1])box(k,.3,.3,.9,s*1.1,.12,0,GOLD,.04,43)
  });
  for(let i=0;i<6;i++)jar(k,13.2+(i%2)*.7,0,-.4-i*.95,.5+.3*hash(i,5),i+31);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)k.at(29-i*.5,.2+j*.3,-6.6,0,()=>k.add(new T.CylinderGeometry(.16,.16,.9,8),['#efe8d6',TEAL,WINE][(i+j)%3],0,k.m(0,0,0,PI/2),47));
  k.at(12.45,4.8,12,PI/2,()=>mural(k,2,1));for(const q of[7.5,17.5])sconce(k,31.6,4.6,q,-PI/2,AQUA,11);
  for(let i=0;i<5;i++)grow('fern',25.6-i*.7,.05,22.7-(i%2)*.6,1+hash(i,8),'#7fa84a')
}
function garden(k){
  // the winter garden: two floors high, open to the sky, and very much alive
  const x=25.5,z=-16;
  put(k,sweep([[4.4,0],[4.4,.8],[3.8,.8],[3.7,.5],[0,.6]],0,TAU,small?20:40),PALE,47,x,0,z);post(x,z,4.3,-.5,.6);
  k.add(new T.TorusGeometry(4.1,.12,5,small?20:40),GOLD,0,k.m(x,.84,z,PI/2),43);
  for(let i=0;i<(small?5:9);i++){
    const a=i*2.4,r=1.1+(i%3)*.9;
    grow(['gkelp','stag','fanc','kelp','anem'][i%5],x+S(a)*r,.5,z+C(a)*r,i%5==0?.75:1.3+hash(i,2),['#8c9e3d','#ff8a5c','#b98cff','#7f9a3c','#ff7fa6'][i%5])
  }
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,.25]]){
    const X=x+a*4.9,Z=z+b*6;
    turn(k,[[.7,0],[.9,.5],[.8,1],[.6,1],[0,.8]],X,0,Z,'#b98a6a',47,16);
    post(X,Z,.8,0,1);
    grow(a*b>0?'fern':'frill',X,.8,Z,2,a*b>0?'#7fa84a':'#ffc04d')
  }
  // vines hang down from the edge of the roof, between the windows
  for(const[i,z0]of[-9.2,-14.2,-14.9,-19.9].entries())grow('vine',31.25,ROOF-.05,z0,1.3+hash(i,6)*1.1,i%2?'#7fa84a':'#93ad52',0,-PI/2);
  for(const[i,x0]of[20.2,23.8,24.5,28].entries())grow('vine',x0,ROOF-.05,-23.25,1.3+hash(i,9)*1.1,i%2?'#93ad52':'#7fa84a',0,0);
  bench(k,20.3,0,-18.4,2.4,PI/2);lamp(x,4,z,6,18,'#a8ffb0',2.6);shard(k,x,1.6,z,.4,2.2,0,0,'#8dffb8')
}
function stairsAll(k){
  // two flights side by side in each stairwell: down to the cellar by the inner wall, up to the private rooms by the outer one
  const a=-12.6,b=-21.4,w=3.06;
  for(const s of[-1,1]){
    flight(k,s*13.95,b,a,w,LOW,0,[-1,1],s);flight(k,s*17.05,a,b,w,0,UP,[-s]);
    rail(k,[s*12.5,b-.2],[s*15.5,b-.2],0);rail(k,[s*15.3,a],[s*15.3,b+.3],UP);trim(k,-19*(s<0)+12*(s>0),-D,-12*(s<0)+19*(s>0),s<0?0:-8,8.4,1.2,s<0?TEAL:NAVY)
  }
  // only the west side goes on up to the roof
  flight(k,-17.05,-12.3,-20.3,w,UP,ROOF,[1]);rail(k,[15.5,a+.2],[18.6,a+.2],UP);
  sconce(k,-12.4,5,-13,-PI/2);sconce(k,12.4,5,-20.4,PI/2);sconce(k,-12.4,UP+4,-5,-PI/2);sconce(k,12.4,UP+4,-5,PI/2);
  for(const s of[-1,1])for(let i=0;i<3;i++)jar(k,s*[18,18.1,17.2][i],UP,[2.2,3.2,3.3][i],.6+.12*i,i+40)
}

/* ---------- private rooms ---------- */
function council(k){
  trim(k,-12,10,12,D,ROOF-.6,.95,TEAL);
  // the council sat round a table with the whole sea carved into it
  const y=UP;carpet(k,0,y,17,9,9,NAVY);
  turn(k,[[1.3,0],[.8,.2],[.7,.7],[2.5,.86],[2.7,.9],[2.7,1.05],[0,1.05]],0,y,17,PALE,47,40);post(0,17,2.6,y,y+1.1);k.add(new T.TorusGeometry(2.7,.07,5,40),GOLD,0,k.m(0,y+1.04,17,PI/2),43);
  put(k,new T.CircleGeometry(2.5,small?20:36).rotateX(-PI/2),NAVY,47,0,y+1.07,17);
  for(let i=0;i<22;i++){const a=hash(i,1)*TAU,r=Math.sqrt(hash(i,2))*2.2,h=.06+.16*hash(i,3);k.sp(.16+.2*hash(i,4),S(a)*r,y+1.05,17+C(a)*r,tone('#c9b27a',i,.2),0,1.2,h*3,1,7)}
  shard(k,.5,y+1.28,16.5,.07,.4);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;chair(k,S(a)*3.9,y,17+C(a)*3.9,a+PI,1,i%2?TEAL:WINE)}
  chandelier(k,0,ROOF-.6,17,1.8,1.8,EMBER,16);
  for(const s of[-1,1]){planet(k,s*10,y,12,.6,s>0?'#3f8fb0':'#c8643c',s+1);k.at(s*11.55,y+3.6,20.6,-s*PI/2,()=>mural(k,1.3,s>0?2:0))}
}
function kingsRoom(k){
  trim(k,-W,4,-12,D,ROOF-.6,.95,NAVY);
  const y=UP;carpet(k,-23,y,13,11,9,WINE);
  bed(k,-28.4,y,13.6,PI/2,3.4,4.4,NAVY);
  for(const z of[10.6,16.6]){box(k,.9,.8,.9,-30.8,y+.4,z,WOOD);turn(k,[[.14,0],[.05,.1],[.05,.4],[.16,.5],[0,.5]],-30.8,y+.8,z);shard(k,-30.8,y+1.55,z,.1,.45,0,0,EMBER)}
  lamp(-30,y+2,13.6,5,13,EMBER,2.4);
  cupboard(k,-20,y,4.45,0,3.4,3.6);disc(k,-13-.05+.6,y+3.2,10.4,-PI/2,1.2);
  table(k,-17.4,y,18.4,2.6,1.3,.95,WOOD);chair(k,-17.4,y,16.8,0,1.1);plate(k,-17,y+.95,18.4);cup(k,-18.2,y+.95,18.2);box(k,.7,.03,.5,-17.6,y+.97,18.5,'#e6d9b0',.01);
  // his armour still stands by the bed: a helmet, a trident and a shield
  k.at(-29.6,y,6,.8,()=>{
    turn(k,[[.5,0],[.4,.15],[.1,.2],[.08,1],[.4,1.2],[.46,1.8],[.3,2.05],[0,2.1]],0,0,0,'#b08a4a',43);
    turn(k,[[.24,2.1],[.3,2.35],[.22,2.65],[0,2.75]],0,0,0);
    k.st([.9,0,0],[.9,3.4,0],.05,GOLD,6);
    for(const q of[-.24,0,.24])k.st([.9+q,3.1,0],[.9+q,3.9-(q?.15:0),0],.04,GOLD,5);
    k.st([.64,3.1,0],[1.16,3.1,0],.045,GOLD,5)
  });
  chest(k,-24.4,y,21.8,PI);chandelier(k,-22,ROOF-.6,13,1.6,1.4);k.at(-31.5,y+3.9,11.5,PI/2,()=>mural(k,.85,0))
}
function dressing(k){
  trim(k,-W,-10,-19,4,ROOF-.6,.95,'#a86a7a');
  const y=UP;carpet(k,-25.5,y,-3,6,6,TEAL);
  disc(k,-25.5,y+2.9,-9.5,0,1.6);table(k,-25.5,y,-8.6,3.6,1,.95);stool(k,-25.5,y,-7.2);
  for(let i=0;i<5;i++)turn(k,[[.12,0],[.16,.2],[.05,.32],[.07,.42],[0,.42]],-26.9+i*.62,y+.95,-8.8,['#4fb0a8',GOLD,'#b05a78'][i%3],i%3==1?43:47,8);
  cupboard(k,-31.4,y,.5,PI/2,2.1,3.8);cupboard(k,-31.4,y,-4.5,PI/2,2.1,3.8);
  // robes on a golden rail, along the wall between the two doors
  k.at(-20.15,y,-6.6,PI/2,()=>{
    k.st([-2.6,2.6,0],[2.6,2.6,0],.06,GOLD,6);
    for(const x of[-2.6,2.6])k.st([x,0,0],[x,2.75,0],.06,GOLD,6);
    for(let i=0;i<6;i++){
      const g=sweep([[.5,0],[.34,.9],[.3,1.6],[.36,2],[.1,2.3],[0,2.35]],0,TAU,small?6:10,{round:1}).scale(.75,1,.5);
      put(k,g,[WINE,TEAL,'#e6d9b0',NAVY,'#7a4a8c'][i%5],47,-2.1+i*.84,.25,0)
    }
  });
  lantern(k,-25.5,ROOF-.6,-3,1.6,EMBER,14)
}
function childrensRoom(k){
  trim(k,-W,-D,-19,-10,ROOF-.6,.95,'#c9893c');
  const y=UP;carpet(k,-25.5,y,-17,7,8,'#c9a23c');
  bed(k,-30,y,-13.4,PI/2,1.7,2.8,'#c8643c',false);bed(k,-29.4,y,-18.4,PI/2,1.7,2.8,TEAL,false);
  // a dolphin to rock on, toy boats, blocks and a ball
  K.leap(k,-24.6,y+1,-15.2,.5,.5,y+.2,GOLD);
  k.at(-24.6,y,-15.2,.5,()=>{
    for(const s of[-1,1])k.add(new T.TorusGeometry(1.1,.06,5,14,1.4),WOOD,0,k.m(0,1.15,s*.3,0,0,-PI/2-.7),47);
    for(const s of[-1,1])for(const q of[-1,1])k.st([q*.53,.19,s*.3],[q*.18,1.02,0],.045,WOOD,5)
  });
  const boat=(x,Y,z,r,c)=>k.at(x,Y,z,r,()=>{k.sp(.3,0,.12,0,WOOD,0,1.5,.55,.65,8);k.st([0,.1,0],[0,.75,0],.02,GOLD,4);put(k,new T.ConeGeometry(.3,.5,3),c,47,.02,.48,0,0,0,0)});
  boat(-26.6,y+.05,-18.4,.4,WINE);boat(-27.6,y+.05,-17.2,2,'#e6d9b0');boat(-22.6,y+.77,-23.2,.2,TEAL);boat(-24,y+.77,-23.2,-.3,'#c9a23c');
  for(let i=0;i<9;i++)box(k,.42,.42,.42,-22.4+(i%3)*.5+(i>5?.2:0),y+.21+(i>5?.42:0),-19.4+(i%2)*.55,[WINE,TEAL,'#c9a23c','#e6d9b0'][i%4],.05,47,hash(i,3));
  k.sp(.36,-25.2,y+.36,-20.6,'#c8643c',0,1,1,1,14);box(k,4,.14,.7,-23.4,y+.72,-23.2,WOOD);
  for(let i=0;i<3;i++)k.at(-19.5,y+4.2,-18.6+i*2.6,-PI/2,()=>{
    k.sp(.5,0,0,.05,['#ff8a5c','#5fd0e6','#ffc04d'][i],0,1.5,.8,.12,10);
    put(k,new T.ConeGeometry(.34,.5,3),['#ff8a5c','#5fd0e6','#ffc04d'][i],47,-.85,0,.05,0,0,-PI/2)
  });
  // stars hang from the ceiling
  for(let i=0;i<9;i++){const x=-29+hash(i,1)*8,z=-22+hash(i,2)*10,d=.7+hash(i,3)*1.3;k.st([x,ROOF-.6,z],[x,ROOF-.6-d,z],.012,GOLD,3);k.sp(.12,x,ROOF-.7-d,z,'#ffd27a',.6,1,1,1,6)}
  lamp(-25.5,y+4.6,-17,4,14,EMBER,2.6)
}
function study(k){
  trim(k,-12,-D,12,-14,ROOF-.6,.95,WINE);
  // the king's study. A round shaft goes down into the strongroom: that was a secret
  const y=UP;carpet(k,1,y,-19,7,5,WINE);
  table(k,2,y,-19,3.4,1.6,1,WOOD);chair(k,2,y,-20.8,0,1.3);
  box(k,1,.04,.7,1.6,y+1.03,-19,'#e6d9b0',.01);turn(k,[[.1,0],[.13,.14],[.06,.2],[0,.2]],2.6,y+1,-18.8,NAVY,47,8);k.sp(.2,3.2,y+1.2,-19.2,AQUA,.6,1,1,1,8);
  M.shelf(k,9.45,y,-23.4,0,4,5);M.shelf(k,-9,y,-14.5,PI,4.4,5);
  k.add(new T.TorusGeometry(1.4,.16,6,small?16:32),GOLD,0,k.m(-8,y+.05,-19,PI/2),43);
  // the stone lid that hid it, pushed aside
  tilt(k,[-9.6,y+.35,-21.2],[.25,0,.12],1,()=>{put(k,new T.CylinderGeometry(1.35,1.35,.25,small?16:28),PALE,47);k.add(new T.TorusGeometry(.35,.05,5,14),GOLD,0,k.m(0,.16,0,PI/2),43)});
  telescope(k,-3,y,-19.9,PI);lantern(k,2,ROOF-.6,-19,1.7,EMBER,15);sconce(k,-11.6,y+3.6,-21.6,PI/2,AQUA,10)
}
function musicRoom(k){
  trim(k,12,4,W,D,ROOF-.6,.95,'#5a4a8c');
  const y=UP;carpet(k,23,y,14,10,10,NAVY);
  // a harp: the sound box slants up from the foot, the neck swings over from its top to the pillar, and every string runs between the two
  const harp=(x,z,r,s)=>{
    k.at(x,y,z,r,()=>{
      const V=(a,b)=>new T.Vector3(a*s,b*s,0),neck=new T.CatmullRomCurve3([[-.95,2.75],[-.62,2.95],[-.2,2.7],[.25,2.62],[.72,3.05],[.98,3.2]].map(p=>V(...p))),A=V(.55,.42),B=V(-.95,2.75);
      k.add(new T.TubeGeometry(neck,small?10:20,.1*s,7),GOLD,0,null,43);
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.62,.35],[.95,1.1],[1.02,2.1],[.96,3.15]].map(p=>V(...p))),small?8:14,.085*s,7),GOLD,0,null,43);
      k.add(new T.CylinderGeometry(.13*s,.27*s,A.distanceTo(B),small?7:12),WOOD,0,new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()),new T.Vector3(1,1,1)),47);
      k.sp(.16*s,.98*s,3.24*s,0,GOLD,0,1,1,1,10);box(k,1.5*s,.3*s,.85*s,.5*s,.15*s,0,PALE);
      for(let i=0;i<13;i++){const t=(i+.7)/13.4,a=A.clone().lerp(B,t),q=neck.getPoint(1-t*.97),n=q.y>a.y?q:a;k.st([a.x,a.y,0],[n.x,n.y,0],.011*s,i%4?'#f3ead2':'#d8604a',4)}
    });
    post(x,z,.8*s,y,y+3.2*s)
  };
  harp(20.6,11,.5,1.25);harp(26.4,10.6,-.6,1);
  // a water organ: golden pipes that never rust
  k.at(23,y,22.6,PI,()=>{
    box(k,8,1.3,1.4,0,.65,0,WOOD,.08);
    for(let i=0;i<17;i++){const h=1.8+2.6*Math.pow(Math.abs(i-8)/8,1.1);turn(k,[[.16,0],[.2,.12],[.2,h-.2],[.24,h],[.15,h],[.15,h-.4]],-3.6+i*.45,1.3,-.1,i%2?GOLD:'#c08a3a',43,8)}
    for(let i=0;i<22;i++)box(k,.14,.05,.5,-1.6+i*.155,1.2,.85,i%3==1?NAVY:'#efe8d6',.01);
    box(k,3.7,.14,.7,0,1.1,.85,PALE)
  });
  block(23,22.4,8,1.6,y,y+3);
  stool(k,23,y,20.6);
  // drums, a lyre on the wall and seats to listen from
  for(const[x,z,s]of[[29.6,19.6,1],[30.4,17.8,.7]]){
    turn(k,[[.7*s,0],[.85*s,.5*s],[.7*s,1.1*s],[0,1.1*s]],x,y,z,WINE,47,16);
    k.add(new T.TorusGeometry(.72*s,.06,5,16),GOLD,0,k.m(x,y+1.08*s,z,PI/2),43)
  }
  for(let i=0;i<4;i++)bench(k,18.4+(i%2)*6,y,16.6-(i>1?2:0),3.4);
  k.at(12.45,y+3.5,12,PI/2,()=>{
    // a lyre: a round sound box, two arms that curve up from it, a bar across, and the strings
    k.sp(.62,0,-.62,.1,WOOD,0,1,.82,.32,small?10:18);k.add(new T.TorusGeometry(.2,.035,5,16),GOLD,0,k.m(0,-.55,.29),43);
    for(const s of[-1,1])k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.42,-.42],[.82,-.02],[.72,.5],[.5,.86],[.62,1.24]].map(p=>new T.Vector3(p[0]*s,p[1],.12))),small?8:16,.07,6),GOLD,0,null,43);
    k.st([-.74,.98,.14],[.74,.98,.14],.055,GOLD,6);for(const s of[-1,1])k.sp(.1,.62*s,1.27,.12,GOLD,0,1,1,1,8);
    box(k,.5,.06,.1,0,-.86,.3,GOLD,.01,43);
    for(let i=0;i<7;i++)k.st([-.21+i*.07,-.86,.34],[-.3+i*.1,.98,.2],.011,'#f3ead2',3)
  });
  chandelier(k,22.4,ROOF-.6,13.6,1.7,2);sconce(k,31.6,y+4.2,11,-PI/2);k.at(12.5,y+4,20.4,PI/2,()=>mural(k,1.2,1))
}
function trophies(k){
  trim(k,19,-8,W,4,ROOF-.6,.95,TEAL);
  // what the divers of Atlantis brought home from the deep
  const y=UP;carpet(k,25.5,y,-2,7,5,TEAL);
  for(const[i,x]of[21.6,25.5,29.4].entries()){stand(k,x,y,-6.4,1.2,1.3);
    if(i==0)for(let j=0;j<9;j++)turnAt(k,x,y+1.3,-6.4,-(j-4)*.26,1.1-.05*Math.abs(j-4),j%2?PALE:'#e08a78');
    if(i==1){k.add(new T.TorusGeometry(.5,.2,8,20,5),'#d9c39a',0,k.m(x,y+1.96,-6.4,.3),47);k.add(new T.ConeGeometry(.24,1,10),'#d9c39a',0,k.m(x+.62,y+2.16,-6.4,0,0,-.4),47)}
    if(i==2)for(let j=0;j<6;j++)shard(k,x+S(j*1.05)*.2,y+1.68+.1*(j%3),-6.4+C(j*1.05)*.2,.13,.9,C(j)*.4,-S(j)*.4,['#c58bff','#7dfbe8'][j%2])}
  // a great jaw on the wall, and spears
  k.at(29.1,y+3.2,3.56,PI,()=>{
    k.add(new T.TorusGeometry(1.3,.16,6,24,PI*1.5),PALE,0,k.m(0,0,.2,0,0,-PI*.25),47);
    for(let i=0;i<13;i++){const a=-PI*.2+i/12*PI*1.4;put(k,new T.ConeGeometry(.09,.36,5),'#fff8e6',47,C(a)*1.08,S(a)*1.08,.2,0,0,a+PI/2)}
  });
  for(let i=0;i<5;i++)k.st([20+i*.4,y,3.4],[20.3+i*.4,y+3.6,3.5],.04,i%2?GOLD:WOOD,5);
  lantern(k,25.5,ROOF-.6,-2,1.6,EMBER,13)
}

/* ---------- below and above ---------- */
function cellar(k){
  // under the west side: rows of great jars. The east side is the boathouse
  const y=LOW;wall(k,[4,-D-.4],[4,D+.4],y,6.8,[[14,3,5]]);wall(k,[-20,-D-.4],[-20,D+.4],y,6.8,[[20,3,5],[40,3,5]]);wall(k,[-20,6],[4,6],y,6.8,[[12,3.4,5]]);
  for(const x of[-14,-8,-2])for(const z of[-20,-1.6])if(x>-14||z>-9)pillar(k,x,y,z,.7,6.8);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const x=-1.6-i*.0-j*4.2,z=-19+i*1.9;
    if(hash(i,j)<.12||x<-12&&z>-13)continue;
    turn(k,[[.2,0],[.55,.7],[.62,1.3],[.3,1.9],[.2,2.1],[.3,2.25],[.18,2.25]],x,y,z,tone(['#c08a62','#a86a4a','#7fb3ad'][(i+j)%3],i,.15),47,12);
    if(i%2)post(x,z,.6,y,y+2)
  }
  // casks on their sides along the wall
  for(let i=0;i<5;i++)k.at(i<3?-21.4-i*1.8:-22.3-(i-3)*1.8,y+(i<3?.9:2.45),-22.6,0,()=>{
    put(k,sweep([[.6,-1],[.85,-.4],[.88,0],[.85,.4],[.6,1],[0,1]],0,TAU,small?10:16,{round:1}),WOOD,47,0,0,0,PI/2);
    for(const q of[-.6,.6])k.add(new T.TorusGeometry(.8,.05,5,16),GOLD,0,k.m(0,0,q),43)
  });
  block(-23.2,-22.6,5.4,2,y,y+3.3);
  // an old storeroom, a bed of crystals that broke through the floor
  for(let i=0;i<10;i++){const a=i*2.4,r=.4+.32*i;shard(k,-26+S(a)*r,y+.7,14+C(a)*r,.26+.12*(i%3),1.7+hash(i,3)*1.9,C(a)*.3,-S(a)*.3,'#b98cff')}lamp(-26,y+2.4,14,9,17,'#b98cff',3.6);
  rubble(k,-26,14,8,4.4,.8,y);
  for(let i=0;i<5;i++)jar(k,i<3?-5+i*1.3:-13.2+(i-3)*1.4,y,22.6-(i%2)*.8,.9+.3*hash(i,2),i+52,i==3);for(const[x,z,r]of[[-2,20,.4],[-14,18.6,-.5]])chest(k,x,y,z,r);
  for(const[x,z]of[[-8,-10],[-8,15],[-26,-8]])lantern(k,x,-.8,z,1.4,EMBER,17)
}
function boathouse(k){
  // the royal boat, a golden shell with glass eyes, on its cradle in front of the gate to the sea
  const y=LOW,x=21,z=11;
  for(const s of[-1,1])for(const q of[-3.2,3.2]){box(k,.5,1.7,.5,x+q,y+.85,z+s*1.7,WOOD,.05);box(k,.46,.3,3.6,x+q,y+.3,z,WOOD,.04)
    // an arm that reaches up to the hull
    const r=q>0?1.04:1.53;k.st([x+q,y+1.45,z+s*1.72],[x+q,y+3.1-r*.7,z+s*r*.72],.16,WOOD,6)}
  k.at(x,y+3.1,z,PI/2,()=>{
    const P=[];for(let i=0;i<=12;i++){const t=i/12,q=Math.sin(PI*Math.pow(t,.8));P.push([Math.max(.01,1.9*Math.pow(q,.75)),-5.2+t*10.2])}
    put(k,sweep(P,0,TAU,small?16:32,{round:1}),GOLD,43,0,0,0,PI/2);
    for(let i=0;i<7;i++){const t=(i+.5)/7,r=1.93*Math.pow(Math.sin(PI*Math.pow(.08+t*.84,.8)),.75);k.add(new T.TorusGeometry(r,.09,5,small?16:32),PALE,0,k.m(0,0,-5.2+(.08+t*.84)*10.2),47)}
    for(const s of[-1,1]){k.add(new T.SphereGeometry(.62,16,10),AQUA,.6,k.m(s*1.35,.35,2.7),46);k.add(new T.TorusGeometry(.66,.1,6,20),GOLD,0,k.m(s*1.4,.35,2.75,0,s*1.05),43);
      for(let i=0;i<5;i++)put(k,sweep([[.05,0],[.16,1.1],[.2,1.9],[0,2.3]],0,TAU,6,{round:1}).scale(1,1,.3),i%2?PALE:GOLD,i%2?47:43,s*1.5,-.3,-.6-i*.42,0,0,-s*(1.3+i*.12))}
    for(let i=0;i<5;i++)put(k,sweep([[.05,0],[.2,1],[.24,1.7],[0,2]],0,TAU,6,{round:1}).scale(.3,1,1),i%2?PALE:GOLD,i%2?47:43,0,.3,-4.4,-1.57+(i-2)*.42,0,0);
    put(k,sweep([[1.1,0],[1,.5],[.6,.9],[0,1.05]],0,TAU,16,{round:1}),AQUA,46,0,1.5,.5,0,0,0,.3)
  });
  block(x,z,9.6,3.4,y+1,y+4.8);
  // rails that run out through the gate, a crane, ropes and spare oars
  for(const s of[-1,1])box(k,16,.2,.24,x+5,y+.1,z+s*1.1,GOLD,.03,43);
  k.st([10,y,3],[10,y+5.6,3],.2,WOOD,7);
  k.st([10,y+5.4,3],[17,y+5.9,8],.16,WOOD,6);
  k.st([17,y+5.9,8],[17,y+4.4,8],.04,GOLD,4);
  k.add(new T.TorusGeometry(.25,.07,5,12,4.4),GOLD,0,k.m(17,y+4.1,8),43);
  post(10,3,.3,y,y+5.6);
  for(let i=0;i<5;i++)k.st([6+i*.5,y,23.8],[6.2+i*.5,y+4.6,24.2],.05,WOOD,5);
  table(k,26,y,-8,4,1.6,1,WOOD);for(let i=0;i<5;i++)box(k,.5,.12,.12,24.6+i*.65,y+1.08,-8,i%2?GOLD:DARK,.02,43);
  for(let i=0;i<7;i++)box(k,1.5,1.1,1.1,28.6-(i%3)*1.7,y+.55+(i>2?1.1:0)+(i>5?1.1:0),-18-(i%2)*.2,WOOD,.05,47,.1*(i%3));block(27,-18,5.6,1.6,y,y+2.4);
  for(const[a,b]of[[13,-6],[28,0]])lantern(k,a,-.8,b,1.3,EMBER,18);lamp(x,y+4,z,6,16,AQUA,2.6)
}
function roofGarden(k){
  const y=ROOF;
  const bedAt=(x,z,w,d,i)=>{
    blk(k,w,.9,d,x,y+.45,z,PALE,0,0,0,.08,47);
    block(x,z,w,d,y,y+.9);
    const n=Math.round(w*d/3);
    for(let q=0;q<n;q++)grow(['fern','frill','stag','anem','tubes'][(q+i)%5],x+(hash(q,i)-.5)*w*.8,y+.85,z+(hash(i,q)-.5)*d*.8,.9+hash(q,3)*1.1,['#7fa84a','#ffc04d','#ff8a5c','#ff7fa6','#e8503c'][(q+i)%5])
  };
  bedAt(-26,-2,3,12,1);bedAt(-21,-2,3,12,2);bedAt(20,2,7,3,3);bedAt(28,2,3,7,4);bedAt(0,19.5,14,3,5);
  for(const s of[-1,1])brazier(k,s*13.6,y,13.6,.9,14);
  // round the open top of the winter garden
  const[a,b,c,d]=VOID;rail(k,[a,d],[c,d],y);rail(k,[a,b],[a,d],y);
  rail(k,[-15.3,-13.6],[-15.3,-20.4],y);rail(k,[-18.7,-13.6],[-18.7,-20.4],y);rail(k,[-18.7,-13.6],[-15.3,-13.6],y);
  bench(k,-23.5,y,6.6,3);bench(k,9,y,21.6,3,PI);telescope(k,-26.5,y,-12,-2.2)
}

/* ---------- piece by piece ---------- */
function*build({open,small:low,F:mk}){
  small=!!low;M.size(small);
  const[x,z,y,ry]=ATLANTIS.PLAN.palace,F=mk(x,z,y,ry),at=(a,b,c)=>{const[X,Z]=F.to(a,c);return[X,y+b,Z]};
  const outer=(n,p,r,f,see)=>{const[k,part]=open(n,at(...p),r,see);within(k,F,()=>f(k));return part};
  const inner=(p,r,...f)=>{const[k,part]=open('palace rooms',at(...p),r,48);within(k,F,()=>inside(k,()=>f.forEach(q=>q(k))));part.dark=1;return part};
  yield outer('palace',[0,0,0],46,podium);
  yield outer('palace',[0,8,0],42,shell);
  yield outer('palace',[0,8,0],42,k=>{floors(k)});
  yield outer('palace',[0,8,0],42,k=>innerWalls(k),130);
  yield outer('palace',[0,28,0],20,crownOf);
  yield outer('palace',[0,14,0],52,towers);
  yield outer('palace',[0,8,30],20,portico);
  {const[k,part]=open('causeway',at(0,-3,72),42);let q;within(k,F,()=>{q=causeway(k,F,D+11);
      light(k,[[0,q.y1+.04,Math.hypot(x,z)-53.4],[0,q.y1+.06,q.z1],[0,.06,q.z0],[0,.06,D],[0,.12,D-1],[0,.12,10],[0,.06,6.6]].reverse(),.15);glowRingAt(k,0,.1,1.6,5)});yield part}
  yield inner([0,4,17],14,entrance);
  yield inner([0,8,-2],16,throneRoom);
  yield inner([0,4,-19],13,strongroom,k=>study(k));
  yield inner([-22,4,12],14,banquet);
  yield inner([-25,4,-12],13,kitchen);
  yield inner([22,4,8],16,baths);
  {const p=outer('palace garden',[25.5,4,-16],10,garden,60);yield p}
  yield inner([0,4,-14],18,stairsAll);
  yield inner([0,12,17],12,council);
  yield inner([-22,12,14],12,kingsRoom);
  yield inner([-25,12,-10],14,dressing,childrensRoom);
  yield inner([22,12,14],12,musicRoom);
  yield inner([25,12,-2],8,trophies);
  yield inner([-10,-4,0],28,cellar);
  yield inner([20,-4,0],24,boathouse);
  yield outer('palace garden',[0,17,0],34,roofGarden,120)
}
ATLANTIS.more.push(build);
return{W,D,UP,ROOF,LOW}
})();
