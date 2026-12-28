/* ---------- Hearth Hollow, and any other big level place in js/flats.js: lava, walls of basalt, corals and the sign ----------
   The middle stays bare, because that is where a base goes. Everything stands along the rim, and the north side is open for the view.
   The lava runs down the west wall and along the foot of it into a pool. It is the lava of the hot vents (mLava), so no new effect.
   Rocks and corals come and go with the 40 m squares of wilds.js, like the gardens (oases.js). */
const HOLLOW=(()=>{
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,SEE=150,{CELL}=WILDS.kit;
const cut=(a,b)=>Math.abs(Math.atan2(S(a-b),C(a-b))); // how far apart two directions are
const OPEN=Math.PI; // north, where the rim is low

/* ---- lava ---- */
// the highest ground close by, so the skin of lava never dips under it
const top=(x,z)=>Math.max(H(x,z),H(x+.4,z),H(x-.4,z),H(x,z+.4),H(x,z-.4))+.09;
function river(p){
  const path=new T.CatmullRomCurve3(p.lava.map(([x,z,w])=>new T.Vector3(x,w,z))),long=path.getLength(),N=Math.round(long/(coarse?1.6:.8)),M=coarse?8:14;
  const P=[],A=[],Q=[],I=[],lamps=[],v=new T.Vector3,d=new T.Vector3;
  for(let i=0;i<=N;i++){
    path.getPointAt(i/N,v);
    path.getTangentAt(i/N,d);
    const l=Math.hypot(d.x,d.z),nx=-d.z/l,nz=d.x/l,s=i/N*long;
    for(let j=0;j<=M;j++){
      const u=j/M*2-1,w=v.y*1.5*(1+.16*S(s*.7+u)+.1*S(s*1.9+2)),x=p.x+v.x+nx*u*w,z=p.z+v.z+nz*u*w;
      P.push(x-p.x,top(x,z)-p.y,z-p.z);
      A.push(Math.min(1,Math.abs(u)),.25);
      // turned so that the bright waves in the lava run downhill
      Q.push((s+u*w)*.707,(s-u*w)*.707)
    }
    if(i%Math.round(N/10)==5)lamps.push([v.x,H(p.x+v.x,p.z+v.z)-p.y+.8,v.z,'#ff4a14',7])
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
    const a=i*(M+1)+j,b=a+M+1;
    I.push(a,a+1,b,b,a+1,b+1)
  }
  return{g:SMOKERS.geo(P,A,Q,I),lamps}
}
function pool(p){
  const[X,Z,r0]=p.pond,r=r0*1.25,N=12,M=48,P=[X,top(p.x+X,p.z+Z)-p.y,Z],A=[0,.25],Q=[X,Z],I=[];
  for(let j=1;j<=N;j++)for(let i=0;i<M;i++){
    const a=i/M*TAU,w=r*j/N*(1+.09*S(a*3+1)+.06*S(a*5)),x=X+S(a)*w,z=Z+C(a)*w;
    P.push(x,top(p.x+x,p.z+z)-p.y+.01,z);
    A.push(j/N,.25);
    Q.push(x,z)
  }
  for(let i=0;i<M;i++){
    I.push(0,1+i,1+(i+1)%M);
    for(let j=0;j<N-1;j++){
      const q=1+j*M+i,s=1+j*M+(i+1)%M;
      I.push(q,q+M,s,s,q+M,s+M)
    }
  }
  return{g:SMOKERS.geo(P,A,Q,I),lamps:[[X,H(p.x+X,p.z+Z)-p.y+1.2,Z,'#ff4a14',15]]}
}
function flow(p){
  const g=new T.Group,L=[river(p),pool(p)];
  for(const q of L){
    const m=new T.Mesh(q.g,SMOKERS.mLava);
    m.renderOrder=1;
    g.add(m)
  }
  g.add(new T.Points(haloGeo(L.flatMap(q=>q.lamps)),mHalo));
  g.position.set(p.x,p.y,p.z);
  scene.add(g);
  return g
}

/* ---- what stands along the rim: a list for each square, worked out once ---- */
const RED=['#e8463c','#ff7a3c','#c23a5c','#ffb04d'],DUSK=['#7a3a58','#b0404a','#e0683c','#ff5436'],GOLD=['#ffc24d','#ff9d4d','#ffe08a'],STONE=['#7a5f5c','#5f4a4e','#87685c'];
function plan(p){
  const cells=new Map,all=[];
  let sd=0;
  const rn=()=>hash(sd++,p.x),pick=L=>L[Math.floor(rn()*L.length)];
  for(const[,x,z]of p.ore)all.push([p.x+x,p.z+z,11.5]);
  for(const[x,z]of p.vents)all.push([p.x+x,p.z+z,6.5]);
  for(const[x,z]of p.air)all.push([p.x+x,p.z+z,2.5]);
  const add=(kd,x,z,s,c,room,o={})=>{
    if(all.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+room)||FLATS.lava(x,z)<room+.8)return false;
    const k=Math.floor(x/CELL)+','+Math.floor(z/CELL),small=/^(tubes|glowg|frill|anem)$/.test(kd),f=small?.9:.3;
    const e={x,y:H(x,z)-(o.sink||.06)*s,z,s,r:o.turn??(small?0:rn()*TAU),b:room,c,rx:(H(x,z+1)-H(x,z-1))/2*f,rz:-(H(x+1,z)-H(x-1,z))/2*f};
    if(o.solid)e.rx=e.rz=0;
    all.push([x,z,room]);
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push({kd,e,solid:o.solid,h:o.h});
    return true
  };
  const at=(a,d)=>[p.x+S(a)*d,p.z+C(a)*d];
  // two tall stones and an arch, as a gate to the open side
  {
    const a=OPEN+.32,[x,z]=at(a,60);
    add('c_arch',x,z,2.1,null,3,{turn:a,arch:1});
    const l=cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL)).at(-1);
    l.arch=true;
    for(const e of[-1,1])all.push([x+C(a)*8.2*e,z-S(a)*8.2*e,3.4])
  }
  // walls of basalt columns, in groups that rise and fall
  for(let i=0,n=0;i<900&&n<(coarse?46:74);i++){
    const a=rn()*TAU,wall=.5+.5*S(a*4+1.3);
    if(cut(a,OPEN)<.75||rn()>.25+wall*.9)continue;
    const d=57+rn()*17,s=1.5+wall*2.1*rn()+(d-57)*.05;
    if(add('basalt',...at(a,d),s,pick(STONE),s*.8,{solid:1,h:1.7,sink:.12}))n++
  }
  for(let i=0;i<7;i++)add('c_spire',...at(OPEN+(i-3)*.42+.12,63+rn()*8),1.1+rn()*1.1,null,2,{solid:.8,h:2.6,sink:.15});
  // corals in clumps at the foot of the walls. Each clump has its own colours
  for(let c=0;c<(coarse?12:20);c++){
    const a=c/20*TAU+rn()*.2,D=52+rn()*7,[X,Z]=at(a,D),set=c%3?RED:DUSK;
    for(let i=0;i<(coarse?9:17);i++){
      const b=rn()*TAU,d=5.5*Math.sqrt(rn()),kd=pick(['c_fan','c_fan','c_table','c_pillars','c_thicket','c_brain','tubes','tubes','glowg','frill']);
      const s=kd=='c_fan'?1.1+1.5*rn():kd=='tubes'?1.5+1.2*rn():kd=='c_brain'?.5+.6*rn():kd=='glowg'||kd=='frill'?1.1+.7*rn():.9+.8*rn();
      add(kd,X+S(b)*d,Z+C(b)*d,s,kd=='glowg'?pick(GOLD):rn()<.15?'#ffc24d':pick(set),s*(kd=='c_table'?1:.45))
    }
  }
  // tube worms and small lights on the warm banks of the lava
  for(let i=0,n=0;i<1500&&n<(coarse?40:90);i++){
    const q=pick(p.lava.slice(3)),x=p.x+q[0]+(rn()-.5)*20,z=p.z+q[1]+(rn()-.5)*20,l=FLATS.lava(x,z);
    if(l>4.5)continue;
    const worm=rn()<.6;
    if(add(worm?'tubes':'glowg',x,z,worm?1.3+rn()*1.2:1+rn()*.7,worm?pick(['#ff5436','#ff7a45']):pick(GOLD),.35))n++
  }
  return cells
}
const L=FLATS.L.map(p=>({p,cells:plan(p),g:null,was:true}));

const dress=WILDS.dress;
WILDS.dress=c=>{
  dress(c);
  for(const o of L){
    const list=o.cells.get(c.i+','+c.j);
    if(!list)continue;
    const G={};
    let sd=0;
    for(const{kd,e,solid,h,arch}of list){
      const q={...e};
      (G[kd]||=[]).push(q);
      if(solid)c.rocks.push({o:q,q:e.s*solid,h});
      // you swim under an arch: only its feet and its top are in the way
      if(arch){
        for(const k of[-1,1])for(let i=0;i<2;i++){
          const w=(4.1-i*.4)*e.s*k;
          c.rocks.push({o:{x:e.x+C(e.r)*w,y:e.y+i*2*e.s,z:e.z-S(e.r)*w},q:1.35*e.s,h:1})
        }
        c.rocks.push({o:{x:e.x,y:e.y+4.5*e.s,z:e.z},q:1.2*e.s,h:1})
      }
    }
    OASES.plant(c,G,()=>hash(c.i*7+sd++,c.j*5))
  }
};
// the plants of the region keep off the lava, the ore and the level ground
const plot=WILDS.plot;
WILDS.plot=(x,z,reach)=>{
  const f=FLATS.near(x,z);
  return f&&(f[0]>.97||FLATS.lava(x,z)<1||DEPOSITS.at(x,z,2))?f[1]:plot(x,z,reach)
};

let wait=0;
function step(dt,here){
  if((wait-=dt)>0)return;
  wait=.3;
  const c=cam.position;
  for(const o of L){
    const d=Math.hypot(c.x-o.p.x,c.z-o.p.z);
    if(d<SEE+o.p.R&&!o.g)o.g=flow(o.p);
    if(o.g)o.g.visible=d<SEE+o.p.R;
    // the name, each time you come from far away
    if(!here)continue;
    if(d<o.p.R-8&&!o.was){o.was=true;placeCard({region:o.p})}
    else if(d>240)o.was=false
  }
}
// on the map: a ? once you have the neighbors' chart, its name once you have been there
const marks=chart=>FLATS.L.filter(p=>chart||WILDS.knows(p.x,p.z)).map(p=>{
  const n=WILDS.knows(p.x,p.z);
  return{x:p.x,z:p.z,s:5,c:n?'#ffb07a':'#d9c89a',n:n?p.name:'?'}
});
return{step,marks,list:L}
})();
