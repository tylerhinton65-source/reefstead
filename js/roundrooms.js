/* The rooms that come furnished, as domes (Dec 28 2026): what a new game gets in place of the square ones in js/venues.js.
   - An id is the square room's with an R behind it, `was` names the square one. ROUND.now('dorm') gives the one a game builds with.
   - The ordinary ones also come with a C behind it, as the dome that opens in the middle of its sides (Tyler, Dec 31 2026). New ones are
     those, the R ones of that size are only in older bases.
   - The theater is a large dome with solid walls, the pool and the shops are glass, the rest is an ordinary dome. The bathroom was a small
     one (bathR) until Tyler found it tight (Jan 1 2027).
   - The dorm comes empty (`bare`): people put in beds themselves, or press F. The ordinary ones start with solid walls, so every window
     is somebody's own choice (Tyler, Jan 1 2027).
   - A kit stands where no doorway can ever come: between them along the wall (`wall`), and in the middle. The smoke test
     "fill room, ready-made" walks in through every door. */
(()=>{
const{PIECES,ITEMS}=ROOMS,{DOMES}=DOMEKIT,PI=Math.PI,H=PI/2,S=Math.sin,C=Math.cos,EDGE=.32;
// one kit: L is a list of [piece, where round the wall in degrees, how far to the side, turned] or [piece, {x,z,r}] for the floor
function kit(R,lean,L){
  return L.map(([t,where,side=0,turn=0])=>{
    const I=ITEMS[t];
    if(typeof where=='object'){
      const{x=0,z=0,r=0}=where;
      return[t,x*C(lean)+z*S(lean),z*C(lean)-x*S(lean),r+lean]
    }
    const lies=Math.abs(S(turn))>.9,w=lies?I.d:I.w,d=lies?I.w:I.d,far=I.brim?R-EDGE-I.brim:Math.sqrt((R-EDGE)**2-w*w/4)-d/2,a=where*PI/180+lean+side/(R-d);
    return[t,S(a)*far,C(a)*far,a+PI+turn]
  })
}
// the seats of the theater, row by row
const SMALL='domeS',DOME='domeM',LARGE='domeL',SEATS=[-3.3,-2,-.7];
const KITS={
  dorm:[DOME,[['bunks',180,-.3,-H],['nights',180,1.1],['bunks',0,-.3,-H],['nights',0,1.1],['locker',90,-.35],['lampf',90,.85],['armch',270,.3],['plantp',270,-.65],['rug',{}]]],
  bath:[SMALL,[['shower',225],['wc',45],['basin',315],['towels',135]],
    [['shower',180,-.62],['shower',180,.62],['wc',0,-.6],['wc',0,.6],['basin',90,-.68],['basin',90,.68],['towels',270],['fern',270,-1],['monst',270,1.05],['rug2',{}]]],
  canteen:[DOME,[['food1',180],['ltable',{z:.55}],['palm',90,-.5],['plantp',90,.5],['monst',270,-.45],['snake',270,.5],['fern',0]]],
  bar:[DOME,[['bar3',180],['sofa',0],['juke',90,-.55],['palm',90,.6],['lampf',270,-.4],['monst',270,.45],['rug2',{z:.6}],['coffee',{z:.6}]]],
  gym:[DOME,[['tread',180,-.6],['tread',180,.6],['dumb',0,-.5],['towels',0,.85],['pbag',{z:.3}],['snake',90,-.4],['fern',90,.45],['plantp',270]]],
  workshop:[DOME,[['maker',180],['rackgoods',0],['cratest',90,-.45],['cart',90,.75],['cratest',270,-.4],['snake',270,.7]]],
  cinema:[LARGE,[['cscreen',180],['carpet',{z:-2}],...SEATS.flatMap(z=>[['cseats',{x:-1.9,z,r:PI}],['cseats',{x:1.9,z,r:PI}]]),['snack1',0],
    ['pframe',90],['pframe',270],['ticket',45],['reels',315],['palm',135],['snake',225]]],
  swim:[LARGE,[['pool',{x:.32}],['guard',{x:-3.7,r:H}],['lounge',0,-.95],['parasol',0],['lounge',0,.95],['hottub',180],['floats',90],
    ['lounge',270,-.6],['lounge',270,.6],['palm',45],['towels',135],['fern',225],['snake',315]]],
  shops:[LARGE,[['clothes1',180],['books1',270],['flowers1',90],['sofa',0],['rug2',{}],['palm',{}],['palm',315],['monst',45],['lampf',135],['lampf',225]]]
};
// a theater needs the dark, and nobody wants to be watched in the shower
const LOOK={cinema:{glass:0,cap:4.2,eye:1.5,blind:1},bath:{blind:1}};
const BARE=new Set(['dormC']);
for(const[id,end]of Object.keys(KITS).flatMap(id=>KITS[id][0]==DOME||KITS[id][2]?[[id,'R'],[id,'C']]:[[id,'R']])){
  const[was,L0,LC]=KITS[id],L=end=='C'&&LC||L0,shell=end=='C'?'domeC':was,t=id+end,P=PIECES[shell],Q=DOMES[t]={...DOMES[shell],n:PIECES[id].n,...(end=='C'?{}:LOOK[id])};
  if(VENUES.FLOOR[id])VENUES.FLOOR[t]=VENUES.FLOOR[id];
  // domeC has its doors where the kits for domeM stand, so there they go an eighth of a turn round
  // a large dome has a door in the middle of each side as well, so there everything stands a sixteenth of a turn round
  PIECES[t]={...P,n:Q.n,sky:{...P.sky},shell,was:id,kit:BARE.has(t)?null:kit(Q.R,shell==LARGE?PI/8:end=='C'?PI/4:0,L)};
  if(BARE.has(t))PIECES[t].bare=1;
  ROOMS.MORE[t]=ROOMS.MORE[shell];
  const T=VENUES.TABS.town;
  T.splice(T.indexOf(id)+1,0,t)
}
})();
