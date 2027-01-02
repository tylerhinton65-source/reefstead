/* ---------- Living in a round room: doors, things on the wall, furniture along it, and "Fill this room" ----------
   One global: ROUND, for the domes in js/domes.js (`soft` in their sky). Where you can walk is in js/game/skyline.js, like for the towers.
   - A two by two dome opens near its four corners. Both sides of a corner square lead to the same bit of wall, so one doorway there
     closes the other side (`corners`, `taken`).
   - Things stand with their back against the curve and face the middle (`snap`). Pictures hang on a wall you closed (`hang`).
   - `plan` furnishes a dome in the styles of furnish.js: groups along the wall, something nice in the middle, and every door kept clear. */
const ROUND=(()=>{
const PI=Math.PI,TAU=PI*2,EDGE=.3; // furniture stays this far inside the outline: the wall and a little air
const soft=m=>!!m&&!!SKYP(m.t)?.soft;
const size=m=>PIECES[m.t].w;
// the two outer sides of a corner square
const outer=(m,i,k)=>[i==m.i?3:1,k==m.k?2:0];
// 0 small, 1 the ordinary dome, 2 large. domeC covers as many squares as a large one
const kind=m=>size(m)==3&&SKYP(m.t).R<6?1:size(m)-1;
const pair=m=>soft(m)&&size(m)==2;
const id=(i,k,d)=>i+','+k+','+d;
const turnOf=a=>((a%TAU)+TAU)%TAU;

/* ---- which rooms are in the build list. Games from before Dec 28 2026 keep the square ones, and can build the domes too ---- */
const SQUARE=['roomS','roomM','roomL','farmdome'];
for(const t in PIECES)if(PIECES[t].was)SQUARE.push(PIECES[t].was); // js/roundrooms.js
// With the survival rules there is no farm dome: plots go in any dome (Tyler, Dec 30 2026: "scrap that as a building option")
const FARMS=['domeF','farmdome','bigdome'];
/* Out of the build list, but still in the bases that have them (Tyler, Dec 31 2026). The small dome was too small, and the two by two one
   could only open near its corners. To bring one back, take it out of this list */
const OLD=new Set(['domeS','domeM']);
for(const t in PIECES)if(PIECES[t].was&&PIECES[PIECES[t].was+'C']&&t.endsWith('R'))OLD.add(t);
const gone=t=>OLD.has(t)||G.craft&&FARMS.includes(t)||(G.domes?SQUARE.includes(t):t=='domeF'||!!PIECES[t]?.was);
// the room that comes furnished, as this game builds it: 'bath' or 'bathR', 'dorm' or 'dormC'
const now=t=>!G.domes?t:PIECES[t+'C']?t+'C':PIECES[t+'R']?t+'R':t;
const first=()=>G.domes?'domeC':'roomS',farm=()=>G.craft?'plotq':G.domes?'domeF':'farmdome';

/* ---- doors ---- */
const other=(m,i,k,d)=>outer(m,i,k).find(e=>e!=d);
const way=e=>e=='door'||e=='hatch';
/* when the base changes: a corner with something on both sides joins one of them. The piece that was there first wins, then a corridor
   over a hatch, so a base always comes out the same */
function corners(){
  for(const m of base.m)if(pair(m))m.no=null;
  for(const m of base.m)if(pair(m)){
    const no=new Set;
    for(const[i,k]of cellsOf(m)){
      const rank=d=>{const n=mateOf(m,i,k,d);return n&&!n.todo&&Math.abs(n.y0-m.y0)<.05?base.m.indexOf(n):m.w[id(i,k,d)]=='hatch'?1e6:1e9},
        [a,b]=outer(m,i,k),A=rank(a),B=rank(b);
      if(Math.min(A,B)<1e9)no.add(id(i,k,A<=B?b:a))
    }
    m.no=no
  }
}
const opens=(m,i,k,d)=>!m.no||!m.no.has(id(i,k,d));
// is the doorway of this corner used on its other side already?
const taken=(m,i,k,d,skip)=>{
  if(!pair(m))return false;
  const e=other(m,i,k,d),n=mateOf(m,i,k,e);
  return n?n!=skip&&edge(m,i,k,e)=='door':m.w[id(i,k,e)]=='hatch'
};
const TAKEN='There is already a door in this corner. Try another corner';

/* ---- the wall ---- */
// which way a side of a square looks, seen from the middle of the dome
const angleOf=(m,i,k,d)=>{
  // the stretch across a corner is right between two sides. In domeC its squares lie so far out that it counted as the side's own
  if(across(m,i,k,d))return turnOf(d*PI/2+PI/4);
  const[X,Z]=SKY.mid(m),x=i*CE-X,z=k*CE-Z,s=x*DZ[d]-z*DX[d];
  return turnOf(d*PI/2+Math.asin(clamp(s/SKYP(m.t).R,-1,1)))
};
/* A large dome, and domeC, also has a wall across each of its four corners. No door can go there, but it can be glass or solid like the others.
   Both outer sides of the corner square lead to it, and only one of them has its name: the one that comes right after the side's middle */
const across=(m,i,k,d)=>soft(m)&&size(m)==3&&outer(m,i,k).includes(d)&&(i-m.i)%2==0&&(k-m.k)%2==0&&
  (i-m.i-1)*DZ[d]-(k-m.k-1)*DX[d]>0;
const extra=m=>soft(m)&&size(m)==3?cellsOf(m).flatMap(([i,k])=>[0,1,2,3].filter(d=>across(m,i,k,d)).map(d=>({i,k,d}))):[];
const sides=m=>[...SKY.ports(m),...extra(m)];
const pane=w=>w=='win'||w=='solid'?w:'pano'; // what a corner's wall can be
const NOWAY='A hatch goes in the middle of a side';
/* Walls of a new room. A large dome comes with solid ones to put things against (Tyler, Dec 28 2026: a kitchen stood in front of bare
   glass, with its cupboards floating), and windows cost sand. So do a small and a medium one. The others keep the windows they come
   with, and there windows are free */
const COSTLY='domeL';
// A small and a medium dome are all wall too, so a kitchen has something to stand against (Tyler, Dec 30 2026)
const begin=m=>m.t==COSTLY||m.t=='domeS'||m.t=='domeC'||PIECES[m.t].shell=='domeC'?'solid':'pano';
const free=(m,t)=>soft(m)&&t!='hatch'&&(begin(m)!='solid'||t=='solid');
// games from the first day of the domes had glass all round in the large one (`all`). A side nothing is known about is a wall as well:
// the ready-made save had none, and its kitchen stood in front of bare glass (Tyler, Jan 2 2027)
function walled(all){
  for(const m of base.m)if(m.t==COSTLY)for(const p of sides(m)){
    const j=id(p.i,p.k,p.d);
    if(!m.w[j]||all&&m.w[j]=='pano')m.w[j]='solid'
  }
}
/* Until Jan 1 2027 the corners of domeC always showed a window, whatever was saved, and a window in the middle of a side never came.
   Older games keep the corners as they looked */
function cornered(){
  for(const m of base.m)if(soft(m)&&near(m))for(const p of extra(m))m.w[id(p.i,p.k,p.d)]='pano'
}
// the wall you point at in a large dome: a stretch is wider than you can reach across, so its angle decides
function facing(m,x,z){
  const[X,Z]=SKY.mid(m),n=slot(m,Math.atan2(x-X,z-Z));
  return sides(m).find(p=>slot(m,angleOf(m,p.i,p.k,p.d))==n)
}
const wide=m=>soft(m)&&size(m)==3;
const step=m=>TAU/(size(m)==1?4:8);
const slot=(m,a)=>Math.round(turnOf(a)/step(m))%Math.round(TAU/step(m));
// how far out the middle of something w wide and d deep can be, with its back corners against the wall
const reach=(m,w,d)=>Math.sqrt(Math.max(.01,(SKYP(m.t).R-EDGE)**2-w*w/4))-d/2;
// a picture or a cupboard on the wall you point at: {x,z,a}, or what is wrong
function hang(m,x,z,w,sign){
  const[X,Z]=SKY.mid(m),a=Math.atan2(x-X,z-Z),n=slot(m,a),S=sides(m).map(p=>({...p,e:edge(m,p.i,p.k,p.d),a:angleOf(m,p.i,p.k,p.d)}));
  if(sign){
    const p=S.find(p=>way(p.e)&&slot(m,p.a)==n);
    if(p){
      const r=Math.sqrt((SKYP(m.t).R-.36)**2-(SKYP(m.t).R*Math.sin(p.a-p.d*PI/2))**2);
      return{x:p.d%2?X+DX[p.d]*r:p.i*CE,z:p.d%2?p.k*CE:Z+DZ[p.d]*r,a:p.d*PI/2+PI,over:1}
    }
  }
  if(!S.some(p=>p.e=='solid'&&slot(m,p.a)==n))return'Hang this on a solid wall. You can close a window with one';
  const R=SKYP(m.t).R,half=Math.max(0,step(m)/2-(w/2+.1)/R),mid=n*step(m),off=clamp(((a-mid)%TAU+TAU+PI)%TAU-PI,-half,half),b=mid+Math.round(off*R*4)/4/R,
    r=Math.sqrt((R-.25)**2-w*w/4)-.03;
  return{x:X+Math.sin(b)*r,z:Z+Math.cos(b)*r,a:b+PI}
}
// where trouble starts on a wall: between two windows, and where you stand for it
function crack(m,i,k,d){
  const[X,Z]=SKY.mid(m),a=slot(m,angleOf(m,i,k,d))*step(m)+step(m)/2,R=SKYP(m.t).R,s=Math.sin(a),c=Math.cos(a);
  return{m,i,k,d,a,x:X+s*(R-.27),z:Z+c*(R-.27),sx:X+s*(R-1.1),sz:Z+c*(R-1.1)}
}

/* ---- one piece of furniture in your hand: near the wall it backs up against it, further in it stands as you like ---- */
function snap(m,I,x,z,turn,free){
  const[X,Z]=SKY.mid(m),q=turn*PI/4,C=Math.abs(Math.cos(q)),S=Math.abs(Math.sin(q)),w=C*I.w+S*I.d,d=S*I.w+C*I.d,
    most=I.brim?SKYP(m.t).R-EDGE-I.brim:reach(m,w,d);
  let r=Math.hypot(x-X,z-Z),a=Math.atan2(x-X,z-Z);
  if(!I.flat&&r>most-.7){
    a=Math.round(a*72/PI)*PI/72;
    return{x:X+Math.sin(a)*most,z:Z+Math.cos(a)*most,a:a+PI+q}
  }
  const c=Math.cos(free),s=Math.sin(free),
    far=r=>Math.max(...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([u,v])=>Math.hypot(Math.sin(a)*r+u*I.w/2*c+v*I.d/2*s,Math.cos(a)*r-u*I.w/2*s+v*I.d/2*c)));
  if(I.brim)r=Math.min(r,most);
  while(r>0&&far(r)>SKYP(m.t).R-EDGE-.02)r=Math.max(0,r-.1);
  return{x:X+Math.sin(a)*r,z:Z+Math.cos(a)*r,a:free}
}
// how far from the middle of its square, towards a door, the floor has to stay free
const DOORWAY=[.8,-.3,.4],INSIDE=[1.2,.35,1.15];
const near=m=>size(m)==3&&kind(m)==1; // domeC
const doorway=m=>near(m)?-1.25:DOORWAY[size(m)-1];
const hatchAt=m=>[near(m)?-.55:INSIDE[size(m)-1],4.1];

/* ---- "Fill this room" ----
   A step is ['wall',list] or ['mid',list], and `n` more tries of the same. A list is one group, best version first in V.
   On the wall: [piece, across, turn, out]. Without `out` its back is against the wall. In the middle: [piece, x, z, quarter turns] ---- */
// the furniture for round walls (js/curved.js) comes first. What does not fit falls back on the straight pieces
const side=(L,w=.75)=>L.map((t,i)=>[t,(i-(L.length-1)/2)*w]);
const V={
  bed:[[['cbed',0]],[['bunk',0],['nights',1.12]],[['bunk',0],['nights',-1.12]],[['bunk',0]],[['cnook',0]],[['twin',0,1]]],
  twin:[[['cnook',0]],[['twin',0],['nights',.85]],[['twin',0]],[['twin',0,1]]],
  bunks:[[['bunks',0]],[['bunks',0,1]]],
  kitchen:[side(['ckfrid','ckcount','cksink','ckstove','ckdoors']),side(['ckfrid','cksink','ckstove','ckcount']),side(['ckfrid','cksink','ckstove']),
    side(['cksink','ckstove']),[['kitchen',0]]],
  nook:[side(['ckfrid','cksink','ckstove']),side(['cksink','ckstove'])], // for a small dome, so a table fits too
  tv:[[['ctv',0],['rug',0,0,1.75],['coffee',0,0,1.75],['csofaS',0,4,3.3]],[['ctv',0],['rug',0,0,1.7],['coffee',0,0,1.7],['sofa',0,4,3.05]],
    [['ctv',0],['sofa2',0,4,2.5]],[['tv',0],['sofa2',0,4,2.3]],
    [['csofa',0],['coffee',0,0,1.75]],[['sofa',0],['coffee',0,0,1.6]]], // and without the plans for a television
  sofa:[[['csofa',0]],[['sofa2',0]],[['armch',0]]],
  long:[[['clong',0]],[['csofa',0]],[['sofa2',0]]],
  bench:[[['cbench',0]],[['armch',0]]],
  shelf:[[['cshelf',0]],[['clow',0]],[['shelf',0]]],
  low:[[['clow',0]],[['shelf',0]]],
  ward:[[['cward',0]],[['locker',0]]],
  plant:[[['cplant',0]],[['fern',0]]],
  eat:[[['cbooth',0]]],
  berth:[[['bunks',0]],[['bunks',0,1]]],
  desk:[[['cdesk',0]],[['desk',0]]]
};
const one=t=>[[[t,0]]];
const CHAT=[['rug2',0,0,0],['coffee',0,0,0],['armch',0,1.3,2],['armch',0,-1.3,0]],SEATS=[['rug2',0,0,0],['coffee',0,0,0],['sofa',0,1.5,2],['sofa',0,-1.5,0]],
  TABLE=[['rug2',0,0,0],['table',0,0,0]],LONG=[['rug2',0,0,0],['ltable',0,0,0]],RUG=[['rug2',0,0,0]];
const POTS=['monst','snake','palm','fern','plantp'];
// n: 0 small, 1 the ordinary dome, 2 large
const STYLES={
  bed:n=>[['wall',V.bed,[1,1,2][n]],['wall',V.bunks,[0,1,3][n]],['wall',V.twin,[0,0,2][n]],['mid',n>1?SEATS:n?RUG:null],['wall',V.ward,[0,1,2][n]],['wall',V.bench,[0,1,2][n]],
    ['wall',one('lampf'),[1,1,3][n]],['pot',[1,2,5][n]]],
  cook:n=>[['wall',n?V.kitchen:V.nook,1],...(n?[['wall',V.eat,1]]:[]),['mid',n>1?LONG:n?RUG:TABLE],['wall',V.shelf,[0,1,2][n]],['wall',V.sofa,[0,0,2][n]],['wall',one('lampf'),[0,1,3][n]],
    ...(n?[['wall',V.plant,1]]:[]),['pot',[1,2,5][n]]],
  live:n=>[n<2?['wall',V.tv,1]:['mid',SEATS],...(n>1?[['wall',V.long,1]]:[]),['wall',one('tank'),[0,1,2][n]],['wall',V.shelf,[1,1,2][n]],...(n>1?[['wall',V.sofa,1],['wall',V.bench,1]]:[]),
    ['wall',one('lampf'),[1,2,4][n]],['pot',[1,3,7][n]]],
  study:n=>[['wall',V.desk,[1,2,4][n]],['wall',V.shelf,[1,1,3][n]],['mid',n>1?SEATS:n?CHAT:null],['wall',V.low,[0,1,1][n]],['wall',V.sofa,[0,0,1][n]],['wall',one('lampf'),[0,1,3][n]],
    ['pot',[1,2,5][n]]],
  green:n=>[['wall',one('ftree'),[1,2,4][n]],['wall',V.plant,[1,2,4][n]],['mid',n?CHAT:RUG],['wall',V.bench,[0,1,2][n]],['wall',one('lampf'),[0,1,2][n]],['pot',[2,4,7][n]]],
  home:n=>[['wall',n?V.kitchen:V.nook,1],['wall',V.bed,1],['mid',n>1?LONG:TABLE],...(n>1?[['wall',V.desk,1],['wall',V.twin,1],['wall',V.shelf,2]]:[]),['wall',V.sofa,[0,1,2][n]],
    ['wall',V.ward,1],['wall',one('lampf'),[0,1,3][n]],['pot',[1,2,5][n]]],
  dorm:n=>[['wall',V.berth,[2,4,6][n]],['wall',one('nights'),[1,2,3][n]],['wall',V.ward,[0,1,2][n]],['mid',n>1?SEATS:RUG],['wall',one('lampf'),[0,1,2][n]],['pot',[1,1,3][n]]],
  gaps:n=>[['wall',one('lampf'),[1,1,3][n]],['pot',[2,4,8][n]],['mid',RUG]]
};
// points spread over the floor a piece stands on
function spread(t,x,z,r){
  const d=ITEMS[t],c=Math.cos(r),s=Math.sin(r),L=[],n=Math.ceil(d.w/.45),m=Math.ceil(d.d/.45);
  if(d.pts)return d.pts.map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=(i/n-.5)*d.w*.97,v=(j/m-.5)*d.d*.97;L.push([x+u*c+v*s,z-u*s+v*c])}
  return L
}
/* Windows and filled rooms (Tyler, Jan 1 2027: "make sure the prefilled rooms work with window placement too"). Nothing tall goes in front
   of a window, and half of the plain walls stay free, so there is room for more windows later. What is narrow fits between two windows */
const TALL=1.2,GLASS=m=>({domeS:1.95,domeM:2.6,domeL:3.4})[PIECES[m.t].shell||m.t]||2.75;
// which stretches of wall would have q in front of their window
function covers(m,q){
  const d=ITEMS[q.t];
  if(d.h<TALL||d.wall||d.flat)return[];
  const[X,Z]=SKY.mid(m),R=SKYP(m.t).R,half=(GLASS(m)/2-.25)/R,L=new Set;
  for(const[x,z]of spread(q.t,q.x,q.z,q.r)){
    if(Math.hypot(x-X,z-Z)<R-1.7)continue;
    const a=Math.atan2(x-X,z-Z),n=slot(m,a),v=a-n*step(m);
    if(Math.abs(Math.atan2(Math.sin(v),Math.cos(v)))<half)L.add(n)
  }
  return[...L]
}
function plan(m,style,seed,skip){
  let s=seed*7919+13;
  const rnd=()=>(s=(s*16807)%2147483647)/2147483647,[X,Z]=SKY.mid(m),y=m.y0+m.l*LV,n=kind(m),R=SKYP(m.t).R-EDGE+.03,out=[],
    // what is here already
    was=base.it.filter(q=>!q.out&&!ITEMS[q.t].wall&&!(skip||[]).includes(q)&&Math.abs(q.y-y)<1&&cellAt(q.x,q.y+.4,q.z)?.m==m),
    // the way in from each door, to where you can walk round
    ways=cellsOf(m).flatMap(([i,k])=>[0,1,2,3].filter(d=>way(edge(m,i,k,d))).flatMap(d=>{
      // straight in for a step, then towards the middle
      const o=hatchAt(m)[0],to=v=>[i*CE+DX[d]*v,k*CE+DZ[d]*v],A=to(o+1),B=to(o-(n?.7:.9)),f=n?Math.min(1,(R-2.4)/Math.hypot(B[0]-X,B[1]-Z)):.2;
      return[[A,B],[B,[X+(B[0]-X)*f,Z+(B[1]-Z)*f]]]
    })),
    off=([x,z],[[a,b],[c,d]])=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a-u*t,z-b-v*t)};
  function free(L,mid){
    const at=L.map(q=>({q,flat:!!ITEMS[q.t].flat,P:spread(q.t,q.x,q.z,q.r)}));
    return at.every(({q,flat,P})=>{
      if(P.some(([x,z])=>Math.hypot(x-X,z-Z)>R))return false;
      if(!flat){
        if(P.some(p=>ways.some(w=>off(p,w)<.62)))return false;
        // walls keep out of the middle, so there is a way round
        if(!mid&&q.r!=null&&!q.in&&P.some(([x,z])=>Math.hypot(x-X,z-Z)<(n?[0,1.75,3.6][n]:.42)))return false;
        if(D.dry&&Math.abs(D.feet-y)<1&&inRect(q,D.p.x,D.p.z,.35))return false
      }
      return[...was,...out].every(o=>!!ITEMS[o.t].flat!=flat||!P.some(([x,z])=>inRect(o,x,z,flat?0:.04))&&!spread(o.t,o.x,o.z,o.r).some(([x,z])=>inRect(q,x,z,flat?0:.04)))
    })
  }
  const onWall=(L,a)=>L.map(([t,x,q=0,far])=>{
    const I=ITEMS[t],r=q*PI/4;
    if(far!=null){
      const o=R-far;
      return{t,x:X+Math.sin(a)*o+Math.cos(a)*x,z:Z+Math.cos(a)*o-Math.sin(a)*x,r:a+PI+r,in:1}
    }
    if(I.bend)return CURVES.onWall(t,m,a,x);
    // turn is in eighths here, so a bed can lie along the wall: 1 means a quarter
    const along=q==1,w=along?I.d:I.w,d=along?I.w:I.d,o=reach(m,w,d)-.01,b=a+x/(R-d);
    return{t,x:X+Math.sin(b)*o,z:Z+Math.cos(b)*o,r:b+PI+(along?PI/2:0)}
  });
  const put=L=>{for(const q of L){const{t,x,z,r}=q;out.push({t,x,z,y,r});covers(m,q).forEach(n=>full.add(n))}};
  // the windows there are, the walls with something tall in front, and how many of those there may be
  const faces=sides(m).map(p=>({n:slot(m,angleOf(m,p.i,p.k,p.d)),e:edge(m,p.i,p.k,p.d)})),panes=new Set(faces.filter(f=>f.e=='win'||f.e=='pano').map(f=>f.n)),
    full=new Set(was.flatMap(q=>covers(m,q))),most=Math.max(1,Math.floor(new Set(faces.filter(f=>f.e=='solid').map(f=>f.n)).size/2));
  // what this would cost in walls: 0 for nothing new, -1 for not allowed
  const shade=Q=>{
    const L=[...new Set(Q.flatMap(q=>covers(m,q)))],more=L.filter(n=>!full.has(n)).length;
    return L.some(n=>panes.has(n))||more&&full.size+more>most?-1:more
  };
  // what is still locked is left out, and a group without its main piece makes room for the next one
  const may=q=>!TECH.no(q[0]),groups=list=>list.filter(L=>L.every(q=>may(q)||ITEMS[q[0]].flat));
  // must: the one thing this room is for goes in front of glass rather than not at all
  function wall(list,must){
    const from=rnd()*TAU;
    for(const any of must?[0,1]:[0])for(const L of groups(list)){
      let b=null;
      for(let i=0;i<72;i++){
        const a=from+i/72*TAU,Q=onWall(L,a);
        const dark=shade(Q);
        if(dark<0&&!any||!free(Q))continue;
        // nice and even: away from what stands there, but not all on one side
        const v=rnd()*.7-(dark<0?3:dark*2.5)+Math.min(1.6,...out.filter(o=>!ITEMS[o.t].flat).map(o=>Math.hypot(o.x-Q[0].x,o.z-Q[0].z)*.4));
        if(!b||v>b.v)b={v,Q}
      }
      if(b)return put(b.Q)
    }
  }
  function mid(list){
    if(!list)return;
    const a=Math.floor(rnd()*8)*PI/8;
    for(let i=0;i<8;i++){
      const r=a+i*PI/8,Q=list.filter(may).map(([t,x,z,q])=>({t,x:X+x*Math.cos(r)+z*Math.sin(r),z:Z-x*Math.sin(r)+z*Math.cos(r),r:r+q*PI/2}));
      if(free(Q,1))return put(Q)
    }
  }
  const pots=POTS.filter(t=>!TECH.no(t));
  rnd();
  for(const[j,[k,a,c=1]]of STYLES[style](n).entries()){
    if(k=='mid')mid(a);
    else if(k=='wall')for(let i=0;i<c;i++)wall(a,!j&&!i);
    else for(let i=0;i<a;i++)wall(one(pots[Math.floor(rnd()*pots.length)]))
  }
  return out
}
return{slot,near,SQUARE,gone,now,first,farm,soft,pair,corners,covers,opens,taken,TAKEN,hang,crack,snap,doorway,hatchAt,angleOf,plan,across,pane,sides,wide,facing,begin,free,walled,cornered,NOWAY,where:(m,i,k,d)=>slot(m,angleOf(m,i,k,d))*step(m),fits:m=>soft(m)&&!DOME(m.t)&&!PIECES[m.t].kit}
})();
