/* The big ore deposits. Three lie far enough out (64 to 76 from the pod) to leave the ground round home free to build on, the
   others are in the big level places far away (FLATS.ore). They are
   the only places a mine can stand. Rules for mines are in js/game/mines.js.
   DEPOSITS.L: what each one is, where it is and how far it reaches. spots are where a mine fits, three on each.
   pieces(d) lists its lumps, model(kind,hi) is one lump about a metre across. Add a new deposit by adding a line to L:
   it needs fairly level ground, clear of big rocks, vents and landmarks. */
const DEPOSITS=(()=>{
const T=THREE,S=Math.sin,C=Math.cos,{Kit,ORE,hash}=MODELS;
const NAME={iron:'Iron deposit',sand:'Sand deposit',copper:'Copper deposit',glass:'Fire glass deposit'},COL={iron:'#ff8a5c',sand:'#ffe6a0',copper:'#4fd6b0',glass:FIREGLASS.COL};
const L=[['sand',40,-50],['iron',-2,76],['copper',-74,10],...FLATS.ore].map(([k,x,z])=>({
  k,x,z,r:9,
  n:NAME[k],
  c:COL[k],
  spots:[[5,0],[-2,-4],[-2,4]].map(([a,b])=>({x:x+a,z:z+b}))
}));
const at=(x,z,more=0)=>L.find(d=>Math.hypot(d.x-x,d.z-z)<d.r+more);
// how much grass may grow here, 0 to 1
function bare(x,z){
  let v=1;
  for(const d of L){
    const q=Math.min(1,Math.max(0,(Math.hypot(d.x-x,d.z-z)-d.r*.7)/(d.r*.45)));
    v*=q*q*(3-2*q)
  }
  return v
}
// lumps from big in the middle and round the rim to crumbs outside; the ones under a mine go when it is built
function pieces(d){
  const P=[],q=d.x*.37+d.z*.11;
  const add=(a,r,s)=>P.push({x:d.x+S(a)*r,z:d.z+C(a)*r,s,r:hash(q,a*3)*6.3});
  add(1,.6,2.7);
  // the rim stands between the spots, so it stays when all three are taken
  for(let i=0;i<3;i++){
    const a=Math.PI/6+i*Math.PI*2/3;
    add(a,8.2,2.5+hash(i,q)*.5);
    add(a+.3,8.7,1.7);
    add(a-.27,7.6,1.3)
  }
  for(let i=0;i<22;i++)add(i*2.4,2.4+7*Math.sqrt(i/22),.7+hash(i,q)*1.1);
  for(let i=0;i<16;i++)add(i*2.4+1,8+hash(q,i)*4,.3+hash(i,q+4)*.35);
  return P
}
function model(kind,hi){
  const k=new Kit;
  if(kind=='sand'){
    // a drift of pale sand with quartz standing in it
    ORE.sand(k,hi);
    k.add(new T.SphereGeometry(1,hi?26:12,hi?10:6),'#ecd9a6',0,k.m(.3,-.14,.25,0,.5,0,1.25,.5,.95),7)
  }else{
    // rock with the ore breaking out of it
    ORE[kind](k,hi);
    const c={iron:'#8a5a48',glass:'#3a2c30'}[kind]||'#7c8a86';
    k.add(CLIFFS.hew(hi?3:1,kind.length*7,[.95,.5,.8]),c,0,k.m(-.12,.02,-.1,0,.6),CLIFFS.ROCK);
    // up close, broken pieces and bright nuggets all over it
    if(hi&&kind=='iron')for(let i=0;i<26;i++){
      const a=i*2.4,r=.2+.6*Math.sqrt(i/26),s=.05+hash(i,3)*.1;
      k.add(CLIFFS.hew(1,i,[s*1.3,s,s]),i%3?'#7d4a38':'#f08a4a',i%3?0:.06,k.m(S(a)*r,.72-r*r*.75+hash(i,5)*.08,C(a)*r,i,i*2),13)
    }
    k.add(CLIFFS.hew(hi?2:1,kind.length*5,[.5,.4,.45]),c,0,k.m(.5,0,-.45,0,2),CLIFFS.ROCK)
  }
  return k.geo()
}
return{L,at,bare,pieces,model}
})();
