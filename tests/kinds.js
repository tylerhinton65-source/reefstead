/* Looks for the same kinds of mistakes in everything that is modelled, without a browser. Takes four minutes, or one for a part of it.
   node tests/kinds.js                all of it; fails on anything more than tests/kinds-known.json allows
   node tests/kinds.js items          only some: items items2 rooms opening small boats galleon carrier harbor atlantis under babylon
   node tests/kinds.js items only=sofa           only pieces with that in their name
   node tests/kinds.js items all                 also list what is known already
   node tests/kinds.js accept                    take today's list as known. Look at each new line first!
   The kinds, each from a bug Tyler found:
   torn      a rounded corner folded over itself (the notch in the coffee table)
   inside    a closed shape with its outside in, so you look into it
   blink     two surfaces of different colors in one plane (hot tub ring, lighthouse floor)
   loose     a part that touches nothing (the lantern, the gun next to its base, the canoe)
   open      a back, an end or an inside that is see-through (front of the sub, back of the boat) */
const fs=require('fs'),vm=require('vm'),path=require('path'),{spawn}=require('child_process');
const ROOT=path.join(__dirname,'..'),KNOWN=path.join(__dirname,'kinds-known.json');
const WHERE=['items','items2','rooms','opening','small','boats','galleon','carrier','harbor','atlantis','under','babylon'];
const A=process.argv.slice(2),has=q=>A.includes(q);
const only=(A.find(a=>a.startsWith('only='))||'').slice(5);

if(!process.env.KINDS_ONE){ // ---- one process for each place, a few at once
  const todo=WHERE.filter(w=>!A.some(a=>WHERE.includes(a))||has(w)),out=[],errs=[];
  let on=0;
  const next=()=>{
    if(!todo.length)return on||finish();
    const w=todo.shift(),p=spawn(process.execPath,['--max-old-space-size=3000',__filename,w,...A.filter(a=>a.includes('='))],{env:{...process.env,KINDS_ONE:1}});
    let s='';
    on++;
    p.stdout.on('data',d=>s+=d);
    p.stderr.resume();
    p.on('close',c=>{
      on--;
      const l=s.split('\n').filter(l=>l.startsWith('{'));
      if(c||!l.length)errs.push(w+' stopped: '+s.slice(-600));
      for(const q of l){const o=JSON.parse(q);o.done?console.log(o.done):o.err?errs.push(o.err):out.push(o)}
      next()
    })
  };
  const finish=()=>{
    // what is known is kept as a number for each kind and part, so it still fits after code or places have moved
    const old=fs.existsSync(KNOWN)?JSON.parse(fs.readFileSync(KNOWN,'utf8')):{},key=o=>[o.kind,o.in,o.part].join(' | '),now={};
    for(const o of out)now[key(o)]=(now[key(o)]||0)+1;
    if(has('accept')){
      const some=A.some(a=>WHERE.includes(a))||only;
      if(errs.length||some)return console.log('Accept only a full run without errors.',errs.join('\n')),process.exitCode=1;
      fs.writeFileSync(KNOWN,'{\n'+Object.keys(now).sort().map(k=>JSON.stringify(k)+':'+now[k]).join(',\n')+'\n}\n');
      return console.log('known now:',out.length)
    }
    const more=o=>now[key(o)]>(old[key(o)]||0),fresh=out.filter(more),show=has('all')?out:fresh;
    show.sort((a,b)=>a.kind<b.kind?-1:a.kind>b.kind?1:b.size-a.size);
    for(const o of show)console.log(`${o.kind.padEnd(6)} ${o.in} ${o.part} at ${o.at}  ${o.say}  ${o.code}  (${now[key(o)]} here, ${old[key(o)]||0} known)`);
    for(const e of errs)console.log('ERROR',e);
    console.log(`${out.length} in all, ${fresh.length} in parts that have more than they had`);
    process.exitCode=fresh.length||errs.length?1:0
  };
  for(let i=0;i<3;i++)next();
  return
}

// ---- the game's models, loaded with a pretend page
const el=()=>new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:k=='style'?{}:k in t?t[k]:el(),set:(t,k,v)=>(t[k]=v,true),apply:()=>el(),construct:()=>el()});
Object.assign(globalThis,{window:globalThis,document:{createElement:el,getElementById:()=>null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},matchMedia:()=>({matches:false}),location:{href:'',search:'',hash:''}});
const warn=console.warn;
console.warn=()=>{};
for(const[,f]of fs.readFileSync(path.join(ROOT,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)){
  if(f.startsWith('js/game/')||/boot|fresh/.test(f))continue;
  try{vm.runInThisContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{filename:path.join(ROOT,f)})}
  catch(e){console.log(JSON.stringify({err:'loading '+f+': '+e.message}))}
}
console.warn=warn;
const G=n=>vm.runInThisContext(n),T=THREE,Kit=G('MODELS').Kit,add=Kit.prototype.add,tell=o=>console.log(JSON.stringify(o));
globalThis.GAMENAME='The game';
globalThis.coarse=false;
const SHEET=new Set([19,25,26]);           // leaves are one thin sheet on purpose
let pieces=[],leaf=false; // leaf: what goes into the plants' own material, which shows both sides

// ---- one shape by itself: torn or inside out. Measured before it is moved to its place
function alone(g){
  const P=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:P.length/3,ids=new Map,id=new Int32Array(P.length/3),E=new Map,X=/Extrude/.test(g.type)&&new Map;
  for(let i=0;i<P.length;i+=3){
    const k=Math.round(P[i]*2e4)+','+Math.round(P[i+1]*2e4)+','+Math.round(P[i+2]*2e4);
    let q=ids.get(k);
    if(q==null)ids.set(k,q=ids.size);
    id[i/3]=q
  }
  let open=0,vol=0,area=0,tear=0;
  for(let i=0;i<n;i+=3){
    const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2,A=a*3,B=b*3,C=c*3;
    if(id[a]==id[b]||id[b]==id[c]||id[a]==id[c])continue;
    for(const[p,q]of[[id[a],id[b]],[id[b],id[c]],[id[c],id[a]]]){
      const r=q*1e7+p,k=p*1e7+q;
      if(E.get(r)>0)E.set(r,E.get(r)-1),open--;else E.set(k,(E.get(k)||0)+1),open++
    }
    const ux=P[B]-P[A],uy=P[B+1]-P[A+1],uz=P[B+2]-P[A+2],vx=P[C]-P[A],vy=P[C+1]-P[A+1],vz=P[C+2]-P[A+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);
    area+=l/2;
    vol+=(P[A]*nx+P[A+1]*ny+P[A+2]*nz)/6;
    if(X&&l>1e-12)for(const[p,q,u,v]of[[id[a],id[b],A,B],[id[b],id[c],B,C],[id[c],id[a],C,A]]){
      const k=Math.min(p,q)*1e7+Math.max(p,q),m=[nx/l,ny/l,nz/l,l/Math.hypot(P[u]-P[v],P[u+1]-P[v+1],P[u+2]-P[v+2])],e=X.get(k);
      // m[3]: how far it reaches from this edge. A sliver of a millimeter can't be seen
      if(!e)X.set(k,m);
      else if(e[0]*m[0]+e[1]*m[1]+e[2]*m[2]<-.3&&Math.min(e[3],m[3])>.002)tear=Math.max(tear,Math.hypot(P[u]-P[v],P[u+1]-P[v+1],P[u+2]-P[v+2]))
    }
  }
  return{tear:tear>.004?tear:0,inside:!open&&vol<-.002*Math.pow(area,1.5)?area:0}
}
Kit.prototype.add=function(g,...a){
  const b=this.cur,f=alone(g),v0=b.p.length/3,i0=b.i.length,r=add.call(this,g,...a);
  const code=new Error().stack.split('\n').slice(2).map(l=>(l.match(/js\/(\w+)\.js:(\d+)/)||[]).slice(1).join(':')).filter((l,i,L)=>l&&!/^models:[1-9]\d?$/.test(l)&&L.indexOf(l)==i).slice(0,3).join('<');
  pieces.push({k:this,b,v0,v1:b.p.length/3,i0,i1:b.i.length,code,leaf,...f});
  return r
};

// glass is see-through, but things can hang on it
const gl=Kit.prototype.gl;
Kit.prototype.gl=function(g,m,...a){
  const q=g.clone().applyMatrix4(m?this.o.clone().multiply(m):this.o),n=q.attributes.position.count,r=gl.call(this,g,m,...a);
  pieces.push({k:this,glass:1,b:{p:q.attributes.position.array,i:q.index?q.index.array:Uint32Array.from({length:n},(_,i)=>i),c:new Float32Array(n*3),m:new Float32Array(n*3)},i0:0,i1:q.index?q.index.count:n,code:'glass'});
  return r
};

// ---- what there is to look at: [name, parts, options]. parts yields {n: name, kit, at, m}
const made=(n,f,o={})=>{const k=new Kit;Object.assign(k,o);try{f(k)}catch(e){if(!/stairs/.test(n))tell({err:n+': '+e.message})}return{n,kit:k}};
const turned=(k,q,f)=>{const o=new T.Object3D;try{if(q.at)o.position.set(...q.at);if(q.an)q.an(o,3)}catch(e){}o.updateMatrix();const s=k.o;k.o=s.clone().multiply(o.matrix);f();k.o=s};
const spin=(k,d)=>{for(const q of d.dyn||[])if(q.mk)turned(k,q,()=>q.mk(k))};
const site=(n,o)=>[n,function*(){const it=o.parts(false);for(;;){const q=o.guest?G('ATLANTIS').kit.lend(o.guest,false,()=>it.next()):it.next();if(q.done)break;if(q.value&&q.value.kit&&q.value.lod!='far')yield q.value}},
  {above:o.toWorld&&((x,y,z)=>{ // how high a spot is above the sand
    const w=o.toWorld.length>2?o.toWorld(x,y,z):[...o.toWorld(x,z)],[X,Y,Z]=w.x!=null?[w.x,w.y,w.z]:[w[0],y+o.PLAN.y,w[1]];
    return Y-G('WILDS').H(X,Z,0)})}];
function*list(w){
  if(/items/.test(w)){ // half of the furniture each, to keep it quick
    const I=G('ROOMS').ITEMS;
    for(const t of Object.keys(I).filter((_,i)=>i%2==(w=='items2'))){
      const d=I[t];
      if(!d.mk||/^(bigtree|vines|upool|stairs)|7$/.test(t))continue;
      yield[t,function*(){
        const hung=d.wall||d.at;
        yield{n:'*',kit:made('the room',k=>hung?k.bx(8,6,.2,0,0,-.1,'#888888'):k.bx(9,.2,9,0,-.1,0,'#888888')).kit};
        yield made(t,k=>{d.mk(k);leaf=true;if(d.pl)d.pl(k);leaf=false;spin(k,d)},{indoor:!d.out,leafy:true})
      },{fine:1,hung:d.wall||d.at,back:!d.out&&-d.d/2}]
    }
  }
  if(w=='rooms'){ // each kind of room as it stands in the two ready-made cities. tests/rooms.json: FATHOM.base.m[..].j
    const L=JSON.parse(fs.readFileSync(path.join(__dirname,'rooms.json'),'utf8'));
    for(const t in L)for(const[i,sp]of L[t].entries())yield[t+(i?' '+(i+1):''),function*(){yield{n:t,kit:G('ROOMS').buildModule(sp)}}]
  }
  if(w=='opening'){ // the office, the bank and the boat dealer, and what else is a model of its own
    const kit=(f,o={indoor:true})=>made('it',f,o),set=q=>function*(){
      yield kit(k=>{q.rooms(k);if(q.ceiling)q.ceiling(k)});
      for(const n in q.parts){const p=q.parts[n];yield{...made(n,p.mk,{indoor:true}),at:p.at,turn:1}}
    };
    yield['office',set(G('OFFICE'))];
    yield['bank',set(G('ERRANDS').bank||G('ERRANDS'))];
    yield['dealer',set(G('MARINA'))];
    const C=G('CAMPKIT'),B=G('BELLKIT'),Q=G('CABKIT'),S=G('SCOOTKIT'),K=G('GEARKIT');
    yield['camp',function*(){yield kit(k=>{C.shell(k);C.inside(k)})}];
    for(const[n,o,l]of[['bell',B,['pad','bell','door','boat','suitcase']],['train',Q,['cab','coach']],['gear',K,['builder','tank','fins']],['camp',C,['bag']]])
      for(const f of l)yield[n+' '+f,function*(){yield kit(k=>o[f](k,0))}];
    yield['scooter',function*(){yield kit(k=>S.body(k,true))}]
  }
  if(w=='small'){
    for(const b of G('NOOKKIT').L){b.floor=()=>0;yield[b.id||b.n,function*(){yield*G('NOOKKIT').parts(b,false)},{above:(x,y)=>y}]}
    const M=G('MODELS');
    for(const t of['mine','turbine','solar','geo','battery','batbig','pylon','pod'])if(M.TYPES[t])yield[t,function*(){yield made(t,k=>{M.TYPES[t].mk(k);spin(k,M.TYPES[t])})},{above:(x,y)=>y}]
  }
  if(w=='boats'){
    const M=G('MODELS'),B=G('BOAT'),S=G('SOCIETYKIT');
    yield['boat',function*(){yield made('boat',k=>{B.mk(k);for(const q of B.dyn)if(q.mk)turned(k,q,()=>q.mk(k))},{indoor:true})}];
    yield['society',function*(){yield made('society',k=>{S.mk(k);S.rooms(k);for(const q of S.dyn)if(q.mk)turned(k,q,()=>q.mk(k))})}];
    for(const v in M.VEH)if(typeof M.VEH[v]=='function')yield['veh '+v,function*(){yield made(v,k=>M.VEH[v](k))}]
  }
  const place={galleon:['GALLEON'],carrier:['CARRIER'],harbor:['HARBOR'],atlantis:['ATLANTIS'],under:['UNDERCITY'],babylon:['BABYLON']}[w];
  for(const n of place||[])yield site(n.toLowerCase(),G(n))
}

const DIR=[];
for(let i=0;i<48;i++){const y=1-(i+.5)/24,r=Math.sqrt(1-y*y),a=i*2.39996;DIR.push([Math.cos(a)*r+1e-7,y+1e-7,Math.sin(a)*r+1e-7])}

function look(where,parts,o){
  pieces=[];
  const P0=[];
  for(const p of parts()){const mine=new Map;P0.push([p,pieces]);for(const c of pieces)c.p=p;pieces=[]}
  const use=P0.flatMap(([p,l])=>l.filter(c=>c.k==p.kit));
  let N=0;
  // which triangles are whose: curved.js cuts them up and bends them afterwards, so go by their corners
  const by=new Map;
  for(const c of use){c.T=[];if(c.glass)for(let i=0;i<c.i1;i+=3)c.T.push(i);else by.has(c.b)?by.get(c.b).push(c):by.set(c.b,[c])}
  for(const[b,l]of by){
    const own=new Int32Array(b.p.length/3).fill(-1);
    l.forEach((c,i)=>own.fill(i,c.v0,c.v1));
    let last=-1;
    for(let i=0;i<b.i.length;i+=3){
      const q=Math.max(own[b.i[i]],own[b.i[i+1]],own[b.i[i+2]]);
      if(q>=0)last=q;
      if(last>=0)l[last].T.push(i)
    }
  }
  for(const c of use){c.t0=N;N+=c.T.length;c.t1=N}
  if(!N)return 0;
  const P=new Float64Array(N*9),NR=new Float64Array(N*3),AR=new Float64Array(N),OW=new Int32Array(N),v=new T.Vector3;
  use.forEach((c,ci)=>{
    const at=c.p.at||[0,0,0],m=c.p.m;
    let t=c.t0;
    for(const i of c.T){
      for(let q=0;q<3;q++){
        const s=c.b.i[i+q]*3;
        v.set(c.b.p[s],c.b.p[s+1],c.b.p[s+2]);
        if(m)v.applyMatrix4(m);
        if(c.p.turn||m){v.x+=at[0];v.y+=at[1];v.z+=at[2]}
        P.set([v.x,v.y,v.z],t*9+q*3)
      }
      const p=t*9,ax=P[p+3]-P[p],ay=P[p+4]-P[p+1],az=P[p+5]-P[p+2],bx=P[p+6]-P[p],by=P[p+7]-P[p+1],bz=P[p+8]-P[p+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;
      AR[t]=l/2;
      NR.set([x/l,y/l,z/l],t*3);
      OW[t++]=ci
    }
  });
  const say=(kind,c,at,size,text)=>{if(c.p.n=='*')return;tell({kind,in:where,part:c.p.n+'',at:at.map(v=>(Math.round(v*5)/5||0).toFixed(1)).join(),size,say:text,code:c.code})};
  const mid=c=>{const b=[0,0,0];for(let t=c.t0;t<c.t1;t++)for(let e=0;e<3;e++)b[e]+=P[t*9+e]/(c.t1-c.t0);return b};
  for(const c of use){
    if(c.tear)say('torn',c,mid(c),c.tear,c.tear.toFixed(3)+' m of edge');
    if(c.inside)say('inside',c,mid(c),c.inside,c.inside.toFixed(3)+' m2')
  }
  // a tree of boxes, to find what is near a spot or in the way of a ray
  const ID=Int32Array.from({length:N},(_,i)=>i),LO=new Float64Array(N*3),HI=new Float64Array(N*3),bx=[],nd=[];
  for(let i=0;i<N;i++)for(let e=0;e<3;e++){LO[i*3+e]=Math.min(P[i*9+e],P[i*9+3+e],P[i*9+6+e]);HI[i*3+e]=Math.max(P[i*9+e],P[i*9+3+e],P[i*9+6+e])}
  (function build(a,b){
    const n=nd.length,B=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
    nd.push(0);
    for(let i=a;i<b;i++)for(let e=0;e<3;e++){B[e]=Math.min(B[e],LO[ID[i]*3+e]);B[3+e]=Math.max(B[3+e],HI[ID[i]*3+e])}
    bx.push(...B);
    if(b-a<=6){nd[n]=[a,b];return n}
    let ax=0;
    for(let e=1;e<3;e++)if(B[3+e]-B[e]>B[3+ax]-B[ax])ax=e;
    const s=ID.subarray(a,b).slice().sort((p,q)=>LO[p*3+ax]+HI[p*3+ax]-LO[q*3+ax]-HI[q*3+ax]),m=(a+b)>>1;
    ID.set(s,a);
    build(a,m);
    nd[n]=-build(m,b);
    return n
  })(0,N);
  const BX=new Float64Array(bx),stk=new Int32Array(400);
  const ray=(ox,oy,oz,dx,dy,dz,max,no=-1)=>{ // no: this piece doesn't count. -1: nor does glass
    const ix=1/dx,iy=1/dy,iz=1/dz;
    let s=1,best=max,hit=-1;
    stk[0]=0;
    while(s){
      const n=stk[--s],b=n*6,a0=(BX[b]-ox)*ix,a1=(BX[b+3]-ox)*ix,b0=(BX[b+1]-oy)*iy,b1=(BX[b+4]-oy)*iy,c0=(BX[b+2]-oz)*iz,c1=(BX[b+5]-oz)*iz;
      if(Math.min(Math.max(a0,a1),Math.max(b0,b1),Math.max(c0,c1))<Math.max(0,Math.min(a0,a1),Math.min(b0,b1),Math.min(c0,c1))||Math.max(Math.min(a0,a1),Math.min(b0,b1),Math.min(c0,c1))>best)continue;
      const q=nd[n];
      if(typeof q=='number'){stk[s++]=n+1;stk[s++]=-q;continue}
      for(let i=q[0];i<q[1];i++){
        const t=ID[i],p=t*9;
        if(OW[t]==no||no<0&&use[OW[t]].glass)continue;
        const e1x=P[p+3]-P[p],e1y=P[p+4]-P[p+1],e1z=P[p+5]-P[p+2],e2x=P[p+6]-P[p],e2y=P[p+7]-P[p+1],e2z=P[p+8]-P[p+2],hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,a=e1x*hx+e1y*hy+e1z*hz;
        if(Math.abs(a)<1e-12)continue;
        const f=1/a,sx=ox-P[p],sy=oy-P[p+1],sz=oz-P[p+2],u=f*(sx*hx+sy*hy+sz*hz);
        if(u<0||u>1)continue;
        const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,w=f*(dx*qx+dy*qy+dz*qz);
        if(w<0||u+w>1)continue;
        const d=f*(e2x*qx+e2y*qy+e2z*qz);
        if(d>1e-5&&d<best){best=d;hit=t}
      }
    }
    return[best,hit]
  };
  const tri=new T.Triangle,cp=new T.Vector3,pt=new T.Vector3;
  const dist=(t,x,y,z)=>{const p=t*9;tri.a.set(P[p],P[p+1],P[p+2]);tri.b.set(P[p+3],P[p+4],P[p+5]);tri.c.set(P[p+6],P[p+7],P[p+8]);tri.closestPointToPoint(pt.set(x,y,z),cp);return cp.distanceTo(pt)};
  const near=(x,y,z,r,f)=>{
    let s=1;
    stk[0]=0;
    while(s){
      const n=stk[--s],b=n*6;
      if(x<BX[b]-r||x>BX[b+3]+r||y<BX[b+1]-r||y>BX[b+4]+r||z<BX[b+2]-r||z>BX[b+5]+r)continue;
      const q=nd[n];
      if(typeof q=='number'){stk[s++]=n+1;stk[s++]=-q;continue}
      for(let i=q[0];i<q[1];i++)if(f(ID[i]))return true
    }
    return false
  };
  // the same sheet facing the other way: made to be seen from both sides
  const twin=(t,x,y,z)=>near(x,y,z,.0015,q=>q!=t&&NR[q*3]*NR[t*3]+NR[q*3+1]*NR[t*3+1]+NR[q*3+2]*NR[t*3+2]<-.9&&dist(q,x,y,z)<.0015);
  const kindOf=t=>{const c=use[OW[t]];return Math.floor(c.b.m[c.b.i[c.T[t-c.t0]]*3+1])};
  const col=t=>{const c=use[OW[t]],s=c.b.i[c.T[t-c.t0]];return[c.b.c[s*3],c.b.c[s*3+1],c.b.c[s*3+2],c.b.m[s*3+1]]};
  blink();
  loose();
  turnedOut();
  if(o.fine)open();
  return N;

  function blink(){
    const B=new Map,small=o.fine?.0008:.004,least=o.fine?.006:.1,gapMax=o.fine?.0005:.0016;
    const key=(t,k)=>{const n=t*3,p=t*9,d=NR[n]*P[p]+NR[n+1]*P[p+1]+NR[n+2]*P[p+2];return[Math.round(NR[n]*60),Math.round(NR[n+1]*60),Math.round(NR[n+2]*60),Math.floor(d/.05)+k].join()};
    for(let t=0;t<N;t++)if(AR[t]>small&&!use[OW[t]].glass)for(const k of[0,1]){const q=key(t,k);B.has(q)||B.set(q,[]);B.get(q).push(t)}
    const res=new Map,done=new Set;
    for(const l of B.values()){
      if(l.length<2)continue;
      const n=l[0]*3,w=new T.Vector3(NR[n],NR[n+1],NR[n+2]),u=new T.Vector3(...(Math.abs(w.y)<.9?[w.z,0,-w.x]:[1,0,0])).addScaledVector(w,0);
      u.addScaledVector(w,-u.dot(w)).normalize();
      const z=w.clone().cross(u),Q=l.map(t=>{const q=[0,3,6].map(e=>{v.set(P[t*9+e],P[t*9+e+1],P[t*9+e+2]);return[v.dot(u),v.dot(z)]}),X=q.map(a=>a[0]),Y=q.map(a=>a[1]);return{t,q,x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)}}).sort((a,b)=>a.x0-b.x0);
      for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length&&Q[j].x0<Q[i].x1-.01;j++){
        const a=Q[i],b=Q[j],s=a.t*3,r=b.t*3;
        if(OW[a.t]==OW[b.t]||b.y0>a.y1-.01||b.y1<a.y0+.01||NR[s]*NR[r]+NR[s+1]*NR[r+1]+NR[s+2]*NR[r+2]<.9997)continue;
        const id=Math.min(a.t,b.t)*N+Math.max(a.t,b.t);
        if(done.has(id))continue;
        const ca=col(a.t),cb=col(b.t);
        if(ca.every((v,i)=>Math.abs(v-cb[i])<.03))continue;
        let poly=a.q;
        const[p0,p1,p2]=b.q,sg=(p1[0]-p0[0])*(p2[1]-p0[1])-(p1[1]-p0[1])*(p2[0]-p0[0])>0?1:-1;
        for(let e=0;e<3&&poly.length;e++){
          const S=b.q[e],E=b.q[(e+1)%3],f=p=>sg*((E[0]-S[0])*(p[1]-S[1])-(E[1]-S[1])*(p[0]-S[0])),O=[];
          poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],g=f(p),h=f(q);if(g>=0)O.push(p);if(g*h<0){const m=g/(g-h);O.push([p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m])}});
          poly=O
        }
        if(poly.length<3)continue;
        let ar=0,cx=0,cy=0;
        poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];ar+=(p[0]*q[1]-q[0]*p[1])/2;cx+=p[0]/poly.length;cy+=p[1]/poly.length});
        ar=Math.abs(ar);
        if(ar<small)continue;
        const lift=t=>{const n=t*3,p=t*9,d=NR[n]*P[p]+NR[n+1]*P[p+1]+NR[n+2]*P[p+2],q=u.clone().multiplyScalar(cx).addScaledVector(z,cy);return q.addScaledVector(w,(d-q.x*NR[n]-q.y*NR[n+1]-q.z*NR[n+2])/(w.x*NR[n]+w.y*NR[n+1]+w.z*NR[n+2]))};
        const A=lift(a.t),gap=A.distanceTo(lift(b.t));
        if(gap>gapMax)continue;
        done.add(id);
        const k=Math.min(OW[a.t],OW[b.t])+'/'+Math.max(OW[a.t],OW[b.t])+'/'+key(a.t,0);
        let g=res.get(k);
        if(!g)res.set(k,g={a:OW[a.t],b:OW[b.t],ar:0,S:[],n:w.clone()});
        g.ar+=ar;
        g.S.push([ar,A]);
        g.gap=Math.max(g.gap||0,gap)
      }
    }
    for(const g of res.values()){
      if(g.ar<(o.fine||g.n.y>-.7?least:.6))continue; // nobody looks up at the underside of a small stone
      g.S.sort((a,b)=>b[0]-a[0]);
      if(!g.S.slice(0,4).some(([,p])=>free(p,g.n)))continue;
      say('blink',use[g.a],g.S[0][1].toArray(),g.ar,g.ar.toFixed(3)+' m2, '+(g.gap*1e3).toFixed(1)+' mm apart, facing '+g.n.toArray().map(v=>v.toFixed(1))+' with '+use[g.b].code)
    }
  }
  // can you see this spot, looking from the side n points to?
  function free(p,n){
    let ok=0,buried=0; // buried: you look at the backs of things, so this spot is inside something solid
    for(const[a,b,c]of DIR){
      if(a*n.x+b*n.y+c*n.z<.15)continue;
      const[,h]=ray(p.x+n.x*.02,p.y+n.y*.02,p.z+n.z*.02,a,b,c,o.fine?2:3);
      if(h<0)ok++;else if(a*NR[h*3]+b*NR[h*3+1]+c*NR[h*3+2]>.05)buried++
    }
    return ok>1&&buried<ok
  }
  // a shape whose back can be seen from all around, and its front from nowhere
  function turnedOut(){
    const far=o.fine?1.2:3;
    for(let ci=0;ci<use.length;ci++){
      const c=use[ci];
      if(c.glass||c.inside||c.leaf||c.p.n=='*'||SHEET.has(kindOf(c.t0)))continue;
      let ar=0,big=[];
      for(let t=c.t0;t<c.t1;t++){ar+=AR[t];big.push(t)}
      if(ar<(o.fine?.01:.15))continue;
      big.sort((a,b)=>AR[b]-AR[a]);
      const n=Math.min(10,big.length),st=Math.max(1,Math.floor(big.length*.6/n));
      let back=0,front=0,at=null;
      for(let q=0;q<n;q++){
        const t=big[q*st],p=t*9,x=(P[p]+P[p+3]+P[p+6])/3,y=(P[p+1]+P[p+4]+P[p+7])/3,z=(P[p+2]+P[p+5]+P[p+8])/3,a=NR[t*3],b=NR[t*3+1],d=NR[t*3+2];
        let bk=0,fr=0,buried=0;
        if(twin(t,x,y,z))continue;
        for(let i=q%3;i<48;i+=3){
          const D=DIR[i],w=D[0]*a+D[1]*b+D[2]*d;
          if(Math.abs(w)<.15||D[1]<-.3)continue;
          const s=(w<0?-1:1)*(o.fine?.0006:.004),[,h]=ray(x+a*s,y+b*s,z+d*s,...D,far);
          if(h<0)w<0?bk++:fr++;else if(w<0&&D[0]*NR[h*3]+D[1]*NR[h*3+1]+D[2]*NR[h*3+2]>.05)buried++
        }
        if(buried>bk)bk=0;
        front+=fr;
        back+=bk;
        if(bk>2&&!at)at=[x,y,z]
      }
      if(at&&back>n*1.2&&back>front*5)say('inside',c,at,ar,'you see its back from '+Math.round(back/n/8*100)+'% of all sides, its front from '+Math.round(front/n/8*100)+'%')
    }
  }
  function loose(){
    const up=use.map((_,i)=>i),find=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i},R=o.fine?.03:.1,least=o.fine?.03:.25;
    use.forEach((c,ci)=>{
      const n=c.t1-c.t0,st=Math.max(1,Math.floor(n/200));
      for(let t=c.t0;t<c.t1;t+=st)for(let q=0;q<3;q++){
        const p=t*9+q*3,r=t*9+(q+1)%3*3,dx=P[r]-P[p]+1e-9,dy=P[r+1]-P[p+1]+1e-9,dz=P[r+2]-P[p+2]+1e-9,l=Math.hypot(dx,dy,dz);
        let at=0,g=0;
        while(g++<6&&l>1e-4){
          const[d,h]=ray(P[p]+dx/l*at,P[p+1]+dy/l*at,P[p+2]+dz/l*at,dx/l,dy/l,dz/l,l-at,ci);
          if(h<0)break;
          up[find(OW[h])]=find(ci);
          at+=d+1e-4
        }
        near(P[p],P[p+1],P[p+2],R,t=>{if(OW[t]!=ci&&find(OW[t])!=find(ci)&&dist(t,P[p],P[p+1],P[p+2])<R)up[find(OW[t])]=find(ci);return false})
      }
    });
    const S=new Map;
    use.forEach((c,i)=>{const r=find(i);S.has(r)||S.set(r,[]);S.get(r).push(i)});
    const L=[...S.values()].sort((a,b)=>b.reduce((s,i)=>s+use[i].t1-use[i].t0,0)-a.reduce((s,i)=>s+use[i].t1-use[i].t0,0)),home=o.fine?L.find(l=>l.some(i=>use[i].p.n=='*')):L[0];
    for(const l of L){
      if(l==home)continue;
      const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
      let low=9e9;
      for(const i of l)for(let t=use[i].t0;t<use[i].t1;t++){
        for(let e=0;e<3;e++){B[e]=Math.min(B[e],LO[t*3+e]);B[3+e]=Math.max(B[3+e],HI[t*3+e])}
        if(o.above&&low>.15&&t%3==0)for(let p=t*9;p<t*9+9;p+=3)low=Math.min(low,o.above(P[p],P[p+1],P[p+2]))
      }
      const size=Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2]);
      if(size<least||low<.15||l.every(i=>use[i].glass||SHEET.has(kindOf(use[i].t0))))continue;
      if(o.back&&B[2]<o.back+.1)continue; // right at its back: it hangs on the wall it stands against
      const mine=new Set(l),V=[];
      for(const i of l)for(let t=use[i].t0;t<use[i].t1;t+=1+(use[i].t1-use[i].t0>>5))V.push(t*9);
      let gap=9;
      for(const r of[.04,.06,.08,.1,.15,.2,.3,.6,1.2,2.5])if(r>R&&V.some(p=>near(P[p],P[p+1],P[p+2],r,t=>!mine.has(OW[t])&&dist(t,P[p],P[p+1],P[p+2])<r))){gap=r;break}
      say('loose',use[l[0]],[0,1,2].map(e=>(B[e]+B[3+e])/2),size,l.length+' parts, '+[0,1,2].map(e=>(B[3+e]-B[e]).toFixed(2)).join(' x ')+', nothing within '+(gap==9?'2.5':'about '+gap)+' m'+(low<9e8?', '+low.toFixed(1)+' above the ground':''))
    }
  }
  // from every side a person can look from, the first thing you hit should show its front
  function open(){
    const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9],M=new Map;
    for(const c of use)if(c.p.n!='*')for(let t=c.t0;t<c.t1;t++)for(let e=0;e<3;e++){B[e]=Math.min(B[e],LO[t*3+e]);B[3+e]=Math.max(B[3+e],HI[t*3+e])}
    const R=Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2])/2+1.2,c=[0,1,2].map(e=>(B[e]+B[3+e])/2);
    let all=0;
    for(const[a,b,d]of DIR){
      const e=[c[0]+a*R,c[1]+b*R,c[2]+d*R];
      if(o.hung?e[2]<.3:e[1]<.15)continue;
      if(e[1]>3.2&&!o.hung&&B[4]<2.6)e[1]=3.2;
      for(let i=0;i<24;i++)for(let j=0;j<24;j++){
        const x=B[0]+(i+.5)/24*(B[3]-B[0]),y=B[1]+((i*7+j)%24+.5)/24*(B[4]-B[1]),z=B[2]+(j+.5)/24*(B[5]-B[2]),q=[x-e[0],y-e[1],z-e[2]],l=Math.hypot(...q),[h,t]=ray(...e,q[0]/l+1e-9,q[1]/l+1e-9,q[2]/l+1e-9,99);
        if(t<0)continue;
        all++;
        if(use[OW[t]].p.n=='*'||SHEET.has(kindOf(t))||(NR[t*3]*q[0]+NR[t*3+1]*q[1]+NR[t*3+2]*q[2])/l<.05||use[OW[t]].leaf||twin(t,e[0]+q[0]/l*h,e[1]+q[1]/l*h,e[2]+q[2]/l*h))continue;
        const k=OW[t];
        let m=M.get(k);
        if(!m)M.set(k,m=[]);
        m.push([e[0]+q[0]/l*h,e[1]+q[1]/l*h,e[2]+q[2]/l*h])
      }
    }
    for(const[k,l]of M)if(l.length>all*.0006+3)say('open',use[k],l[0],l.length/all,(l.length/all*100).toFixed(2)+'% of what you see of it')
  }
}
const t0=Date.now(),w=A.find(a=>WHERE.includes(a));
let n=0,c=0;
for(const[name,parts,o={}]of list(w)){if(only&&!new RegExp(only).test(name))continue;n++;c+=look(name,parts,o)}
tell({done:`${w}: ${n} looked at, ${c} triangles, ${((Date.now()-t0)/1000).toFixed(0)} s`});
