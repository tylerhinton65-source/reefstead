/* ---------- The lava city: a second ready-made city, among the lava of Hearth Hollow ----------
   Tyler, Dec 28 2026: one in the lava biome for the video, and "make sure it looks diff enough". The finished city spreads towers round
   the great dome. This one is a single peak: slim spires pressed together like basalt columns, joined in the air, with glass domes at
   their feet, mines on the ore and power plants over the hot vents. No monorail, no great dome.
   Dev mode only, and a game of its own, like the finished city. How both are built is in showcase.js; only the plan is here.
   EMBERCITY.at(x,y,z) turns a place measured from the middle of the hollow into one in the sea (y above its floor), for cameras. */
const EMBERCITY=(()=>{
const P=FLATS.L.find(p=>p.id=='hollow'),I=Math.round(P.x/CE),K=Math.round(P.z/CE);
const at=(x,y,z)=>[P.x+x,P.y+y,P.z+z];
/* All squares below are counted from the middle: i east, k south. They keep off the ore (FLATS.ore), the vents and the lava */
const up=(t,i,k,n,from=0)=>Array.from({length:n},(_,l)=>[t,i,k,l+from,0]);
const line=(t,i,k,n,l,east)=>Array.from({length:n},(_,q)=>[t,i+(east?q:0),k+(east?0:q),l,east?1:0]);
const PIECE=[
  // the peak: a wide base with a roof garden, and the highest spire on top of it
  ...up('wide',1,-4,2),...up('spire',2,-3,8,2),
  // west of it, east of it and south of it, each lower than the last
  ...up('spire',-3,-3,6),...up('spire',7,-3,7),...up('twist',2,2,5),...up('spire',-3,-8,4),
  ...line('hall',0,-2,1,0,1),...line('hall',6,-2,1,0,1),...line('hall',3,1,1,0,0),...line('hall',-2,-5,2,0,0),
  // bridges, higher the closer to the peak
  ...line('bridge',0,-2,2,4,1),...line('bridge',5,-2,2,5,1),...line('bridge',3,0,2,3,0),...line('bridge',-2,-5,2,2,0),
  // the glass domes in front, down towards the lava
  ...line('hall',-2,0,2,0,0),['swimR',-3,2,0,0],...line('hall',0,3,2,0,1),
  ...line('hall',-2,5,2,0,0),['domeL',-3,7,0,0],
  ['hall',-4,3,0,1],['domeS',-5,3,0,0],
  ['hall',-4,-2,0,1],['domeS',-5,-2,0,0],
  ['hall',-4,-7,0,1],['domeS',-5,-7,0,0],
  // and the farm, behind it all
  ['hall',8,-4,0,0],['domeF',8,-6,0,0]
].map(([t,i,k,l,r])=>[t,i+I,k+K,l,r]);
const from=L=>Object.fromEntries(Object.entries(L).map(([q,v])=>{const[i,k]=q.split(',').map(Number);return[(i+I)+','+(k+K),v]}));
const FILL=from({
  '1,-4':['canteen','shops'],
  '2,-3':[,,'lounge','office','homes','bunks','office','homes','lounge','bar'],
  '-3,-3':['lounge','bunks','homes','office','homes','bar'],
  '7,-3':['garden','gym','homes','office','bunks','homes','lounge'],
  '2,2':['lounge','gym','homes','office','bar'],
  '-3,-8':['garden','homes','office','lounge']
});
const PANES=from({
  '2,-3':[,,,,'tall',,,'tall'],
  '-3,-3':[,,'tall',,'tall'],
  '7,-3':[,'port','tall',,,'tall'],
  '2,2':[,'port','tall'],
  '-3,-8':[,'tall']
});
// on the sand, in metres from the middle: [what, x, z, turn]
const SAND=[
  ['oxygen',-22,3,1.5],['oxygen',-22,7,1.5],['oxygen',22,24,-1.5],['oxygen',22,28,-1.5],['filter',-22,-1,1.5],['radar',30,-26,.6],['mfount',6,29,0],
  ['lampo',-1,24,.8],['lampo',14,33,-2.4],['lampo',-19,25,0],['lampo',0,43,-1.5],['lampo',-20,41,1.5],['lampo',-21,-20,1.5],
  ['lampp',2,22,0],['lampp',0,34,0],['lampp',12,24,0],['gpot',-20,30,0],['gpot',2,38,0],['flood',-22,16,2.4],['flood',26,8,-2.4]
].map(([t,x,z,r])=>[t,P.x+x,P.z+z,r]);
// the plain domes, by their first square: a garden under glass in front, a place to sit in the small ones
const DOMES=from({'-3,7':'green','-5,3':'live','-5,-2':'study','-5,-7':'live'});
const DUG={iron:1,sand:2,copper:3,glass:4};
function more(){
  for(const m of base.m){
    const style=DOMES[m.i+','+m.k];
    if(style)for(const q of FURNISH.plan(m,style,1))addItem({...q,out:0,crop:0,age:0})
  }
  for(const[x,z]of P.vents)addB('geo',P.x+x,P.z+z,0,0,false);
  // two of the three places on each deposit, so the ore still shows
  for(const d of DEPOSITS.L)if(Math.hypot(d.x-P.x,d.z-P.z)<P.r)for(const s of d.spots.slice(0,2))addB('mine',s.x,s.z,Math.atan2(P.x-s.x,P.z-s.z),DUG[d.k],false)
}
const PLAN={
  id:'ember',name:'Lava city',TOWNS:[PIECE],WAY:[`${I-2},${K+5},1`],FILL,PANES,TURBINES:[],SAND,more,
  time:.8,people:24,eye:at(-60,22,66),look:at(8,14,-8),pit:-.08
};
SHOWCASE.add(PLAN);
return{at,PLAN,open:()=>SHOWCASE.open({},undefined,undefined,PLAN),stage:(time,skip)=>SHOWCASE.stage(time,skip,PLAN)}
})();
