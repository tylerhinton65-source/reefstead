/* ---------- The cast: people who look real, made from ready-made ones ----------
   Everybody comes from the Microsoft Rocketbox library (free to use and sell, its licence is in every file in people/), repainted for this game.
   A person here is a skin over 80 bones with a few pictures. Jerry, Nora, the teller and the dealer are moved by recordings alone.
   The colonists are only a head in their own file. Their clothes are files too, one for men (m) and one for women (f): suit, tee, hood (a hoodie), easy (a T-shirt
   with leggings or sweatpants), logo (the same with the game's logo), active (gym shorts), tank, shorts, gym, dress, bed and swim, dyed in their colours. CAST.wear(r,w,kind) changes them, js/game/wardrobe.js says when. FOLK works out what they do
   and where their gear goes, CAST.dress(id) gives the body and CAST.follow(r,c,dt,clock) makes it do that. If a file can't be loaded, FOLK makes the person instead.
   people/<name>.js holds a body and its pictures, people/moves.js the recordings. They are only fetched when somebody asks for them:
   CAST.get('jerry') is 0 while loading, 1 when Jerry is there and -1 if Jerry can't be loaded (then use FOLK).
   CAST.rig(id) gives a body, CAST.pose(c,dt,clock) moves it by the same c.pose, c.says, c.mood, c.you and c.wave as FOLK.pose.
   The pictures are inside the .js files because the Windows app opens the game from disk, where a picture file can't go on a model. */
const CAST=(()=>{
const VERSION=14,SEX={jerry:'m',nora:'f'}; // raise VERSION whenever a file in people/ changes, or browsers keep the old one
const all={};
let clips=null,names=null;

/* ---- paint: the same light as everything else, plus skin that lets a little light in ----
   Surface kinds only used here: 60 clothes, 61 skin and hair on the head, 62 eyes, 63 inside of the mouth, 64 loose hair, 65 a baseball hat */
KINDS.cast=[];
// u: whose colours the suit gets, and whether they are indoors (shared by everything one person is made of)
const plain=()=>({uSuit:{value:new T.Color},uTrim:{value:new T.Color},uSkin:{value:new T.Color},uDry:{value:1},uDome:{value:new T.Vector4(0,9,0,9)}});
// dye: 1 for clothes, which get their wearer's colors. Below 0 for a head on them, and how high up its neck ends
function paint(map,normalMap,u=plain(),dye=0){
  // one effect for all of it: a flat bump picture and a cut-out edge cost nothing, a second effect costs loading time
  const m=wet(std({map,normalMap,side:T.DoubleSide,alphaTest:.35,envMapIntensity:.45}),{kinds:'cast'}),base=m.onBeforeCompile;
  m.onBeforeCompile=s=>{
    base(s);
    Object.assign(s.uniforms,u,{uDye:{value:dye}});
    // in the helmet a ponytail is tucked in: nothing on the head reaches past the glass
    s.vertexShader='uniform float uDry;uniform vec4 uDome;\n'+s.vertexShader
      .replace('#include <skinning_vertex>','if(uDry<.5&&abs(mk.y-60.)>.5&&transformed.y>uDome.y-.13){vec3 dm=transformed-uDome.xyz;transformed=uDome.xyz+dm*min(1.,uDome.w/length(dm));}\n#include <skinning_vertex>')
      .replace('vU=uv;vO=position;','vMk.z=uDry>.5?-1.:0.;vU=uv;vO=position;');
    s.fragmentShader='uniform float uDye;uniform vec3 uSuit,uTrim,uSkin;\n'+s.fragmentShader
      // how solid a dot on the suit's picture is says what it is: 1 as painted, .85 the suit, .7 the trim, .55 skin
      .replace('#include <alphatest_fragment>',`float bare=0.;{float dA=diffuseColor.a,dw=fwidth(dA)*.6+.004;
        // the head's neck ends somewhere on the neck the clothes bring: towards there it takes the same tone, or you see a ragged edge
        if(abs(vMk.y-61.)<.5&&uDye<-.5)diffuseColor.rgb=mix(diffuseColor.rgb,uSkin*1.07,smoothstep(.515,.455,vO.y+uDye));
        if(uDye>.5){float dg=diffuseColor.g/.343;vec3 q=uSkin*dg*.95;bare=1.-smoothstep(.6,.65,dA);
          q=mix(q,uTrim*dg,smoothstep(.625-dw,.625+dw,dA));q=mix(q,uSuit*dg,smoothstep(.775-dw,.775+dw,dA));diffuseColor.rgb=mix(q,diffuseColor.rgb,smoothstep(.925-dw,.925+dw,dA));diffuseColor.a=1.;if(abs(vMk.y-65.)<.5)diffuseColor.rgb=vColor.rgb;}}
        #include <alphatest_fragment>`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        roughnessFactor=kd(60.)?mix(.86,.62,bare):kd(61.)?.62:kd(62.)?.12:kd(64.)?.55:.9;`.replace(/kd\((\d+)\.\)/g,'(abs(vMk.y-$1.)<.5)'))
      .replace('float rm=1.-abs(dot(normal,normalize(vViewPosition)));',`float rm=1.-abs(dot(normal,normalize(vViewPosition)));
        {float K=vMk.y;vec3 Lk=normalize((viewMatrix*vec4(.35,.8,.45,0.)).xyz);float wr=dot(normal,Lk);
          float sk=abs(K-61.)<.5?1.:abs(K-60.)<.5?bare:0.; // arms and legs are lit like the face, or the neck shows where they meet
          if(sk>0.)outgoingLight+=sk*diffuseColor.rgb*vec3(1.,.42,.3)*smoothstep(.06,.2,diffuseColor.r)*(.11*smoothstep(-.6,.2,wr)*smoothstep(.8,.1,wr)+.12*rm*rm);
          else if(abs(K-62.)<.5){vec3 h=normalize(normalize(vViewPosition)+normalize((viewMatrix*vec4(.3,.8,.25,0.)).xyz+vec3(0.,0.,.9)));outgoingLight=outgoingLight*.82+vec3(.8)*smoothstep(.986,.994,dot(normal,h));}
          else if(abs(K-63.)<.5)outgoingLight=diffuseColor.rgb*.42;                       // no lamp reaches in there
          else if(abs(K-64.)<.5)outgoingLight+=diffuseColor.rgb*.35*rm*rm;
          if(vMk.z>-.5&&K>60.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.82,.62)*.5*clamp(.55+.45*normal.z,0.,1.);}   // the lamp inside the helmet`)
  };
  m.customProgramCacheKey=()=>'cast';
  return m
}
const dot4=(r,g,b)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t};
const flat=dot4(128,128,255),white=dot4(255,255,255);
white.colorSpace=T.SRGBColorSpace;

/* ---- fetching ---- */
const src={};
function fetchJs(n){
  if(src[n])return;
  src[n]=document.createElement('script');
  src[n].src=`people/${n}.js?v=${VERSION}`;
  src[n].onerror=()=>src[n].bad=true;
  document.head.append(src[n])
}
// a brother or sister is somebody of their own in here, with the head from the other one's file (`face` in js/neighbors.js)
const faceOf=Object.fromEntries([...PEOPLE.WHO,...PEOPLE.MORE].filter(w=>w.face).map(w=>[w.id,w.face]));
function get(id){
  const n=faceOf[id]||id;
  fetchJs('moves');
  fetchJs(n);
  if(src[n].bad||src.moves.bad||all[n]&&all[n].bad)return-1;
  if(!all[n]||!all[n].ready||!clips)return 0;
  const a=all[id]=all[id]||{ready:true,H:all[n].H,sex:all[n].sex,pics:all[n].pics,geo:all[n].head||all[n].geo};
  if(a.H.suit&&!a.mats){ // a colonist: the head needs its suit
    fetchJs('suitm'); // the pictures of both suits are in here
    fetchJs(a.H.suit);
    if(src.suitm.bad||src[a.H.suit].bad)return-1;
    const b=all[a.H.suit],own=b&&b.ready&&b.pics[2],p=own?b:all.suitm; // swimwear (Ada) brings its own pictures, and its own neck
    if(!b||!b.ready||!p||!p.ready)return 0;
    a.head=a.geo;
    a.geo=dressed(n,'suit',a.head,b.geo,a.H,b.H,!!own);
    const u=a.u=plain();
    a.mats=[paint(a.pics[0],a.pics[1],u,own?0:a.sex=='m'?-1.04:-1),paint(p.pics[2],p.pics[3],u,1),paint(a.pics[4],flat,u)];
    a.fits={suit:{geo:a.geo,mats:a.mats}}
  }
  return 1
}
// one shape for each head in each kind of clothes, whoever shares it. `on` counts who has it on
const shapes={};
function dressed(n,kind,h,b,H,B,neck){
  const k=n+' '+kind;
  if(!shapes[k]){
    shapes[k]=thin(sew(h,b,H,B,neck));
    shapes[k].on=0
  }
  return shapes[k]
}
// a man's workout clothes are the tank top and shorts, in other colors. There is no dress for men
const fileOf=(kind,sex)=>sex=='m'&&kind=='gym'?'tankm':sex=='m'&&kind=='dress'?'shortsm':kind+sex;
// changes the clothes of somebody made by dress. False while the file is still coming, then ask again
function wear(r,w,kind){
  const a=all[w.id],cap=w.cap&&HATS.has(kind)?w.cap:null,who=faceOf[w.id]||w.id;
  if(r.kind==kind)return true;
  if(!a.fits[kind]){
    const n=fileOf(kind,a.sex);
    fetchJs(n);
    const b=all[n];
    if(src[n].bad||!b||!b.ready)return false;
    const c=cap?hat(who,a,b,cap):b;
    a.fits[kind]={geo:dressed(who,cap?kind+cap:kind,a.head,c.geo,a.H,c.H,true),mats:[a.mats[0],paint(b.pics[2],b.pics[3],a.u,1),a.mats[2]]}
  }
  const f=a.fits[kind],was=r.body.geometry;
  f.geo.on++;
  if(--was.on<1&&r.kind!='suit')was.dispose(); // the card only keeps the suits and what somebody has on
  r.body.geometry=f.geo;
  r.body.material=f.mats;
  r.kind=kind;
  dye(a.u,w,kind);
  return true
}
// somebody who is gone for good
function gone(r){
  const g=r.body.geometry;
  if(g.on!=null&&--g.on<1&&r.kind!='suit')g.dispose()
}
/* Far off, a tenth of the triangles will do. Corners within a few centimetres of each other become one of them, so it is only a second list of
   triangles over the same corners, right behind the first. Every part of a body has its place in both: near and far in its group. */
function thin(g){
  const p=g.attributes.position,I=g.index.array,n=p.count,up=new Int32Array(n).map((_,i)=>i),L=[...I];
  const top=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i};
  for(let i=0;i<I.length;i+=3){up[top(I[i])]=top(I[i+1]);up[top(I[i+1])]=top(I[i+2])}
  for(const[e,q]of g.groups.entries()){
    const S=[.034,.052,.05][e],best=new Map,to=new Map,seen=new Set,from=L.length;
    // the corner nearest to the middle of each little cube, for each loose piece of the shape
    const cube=i=>{const x=p.getX(i)/S,y=p.getY(i)/S,z=p.getZ(i)/S,a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);return[top(i)+','+a+','+b+','+c,Math.hypot(x-a-.5,y-b-.5,z-c-.5)]};
    for(let j=q.start;j<q.start+q.count;j++){
      const i=I[j];
      if(to.has(i))continue;
      const[k,d]=cube(i),o=best.get(k);
      to.set(i,k);
      if(!o||d<o[1])best.set(k,[i,d])
    }
    for(let j=q.start;j<q.start+q.count;j+=3){
      const t=[0,1,2].map(e=>best.get(to.get(I[j+e]))[0]);
      if(t[0]==t[1]||t[1]==t[2]||t[0]==t[2])continue;
      const k=[...t].sort((a,b)=>a-b).join();
      if(seen.has(k))continue;
      seen.add(k);
      L.push(...t)
    }
    q.near=[q.start,q.count];
    q.far=[from,L.length-from]
  }
  g.setIndex(L);
  return g
}
// which list to draw, picked for each person just before they are drawn
function pick(gl,scene,cam,geo,mat,group){
  if(group&&group.far)[group.start,group.count]=this.far?group.far:group.near
}
const cloth=(k,to)=>{const q=new T.Color(k),g=q.r*.3+q.g*.59+q.b*.11;q.lerp(new T.Color(g,g,g),.14);if(to)q.lerp(new T.Color('#e9e4da'),to);return q.multiplyScalar(.8)}; // cloth, not paint
function dye(u,w,kind){
  const own=kind=='tee'||kind=='hood';
  if(['easy','logo','active','tank','shorts','dress','gym'].includes(kind)){ // the top, and the shorts, skirt, leggings or sweatpants (`looks` and `gym` in wardrobe.js)
    const[,a,b]=[w.gym,...w.looks||[]].find(q=>q&&q[0]==kind)||[0,w.home[1],{dress:w.home[1],easy:'#3a3f4a',logo:'#3a3f4a'}[kind]||'#5f7898'];
    u.uSuit.value=cloth(a);
    u.uTrim.value=cloth(b);
    return
  }
  u.uSuit.value=cloth(own?w.home[1]:w.suit,kind=='bed'?.45:0);
  u.uTrim.value=cloth(own?w.home[2]||w.trim:w.trim,kind=='bed'?.5:0);
  if(kind=='swim'&&w.bust)u.uTrim.value.copy(u.uSuit.value).multiplyScalar(.42) // the sides of a swimsuit, a darker shade of the same color
}
/* ---- baseball hats ----
   Made to measure: how far the head and the hair reach is felt in every direction, and the hat goes just over that. It is part of the clothes'
   shape and sits on the head's bone, so it costs one more list of triangles and nothing else. */
const HATS=new Set(['tee','hood','easy','logo','active','tank','shorts']),AROUND=20,UP=6;
const sizes={}; // by whose head it is
function measure(n,a){
  if(sizes[n])return sizes[n];
  const p=a.head.attributes.position,eye=bindOf(a.H,'LEye').p,P=[],O=[];
  let back=0;
  for(let i=0;i<p.count;i++)if(p.getY(i)>eye.y+.005)P.push([p.getX(i),p.getY(i)-eye.y,p.getZ(i)]);
  for(const q of P)back=Math.min(back,q[2]);
  const mid=(eye.z+back)/2;
  // it starts above the brows and comes down behind
  const low=t=>.047-.03*(1-Math.cos(t))/2;
  for(let j=0;j<=UP;j++)for(let i=0;i<AROUND;i++){
    const t=i/AROUND*PI*2,e=j/UP*PI/2,y0=low(t),d=[Math.sin(t)*Math.cos(e),Math.sin(e),Math.cos(t)*Math.cos(e)];
    let r=.07;
    for(const q of P){
      const v=[q[0],q[1]-y0,q[2]-mid],l=Math.hypot(...v),k=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/l;
      if(v[1]>-.012&&k>.965)r=Math.max(r,l)
    }
    O.push(r)
  }
  // no bumps: every spot takes after those around it
  const at=(j,i)=>O[Math.min(j,UP)*AROUND+(i+AROUND)%AROUND];
  for(let n=0;n<6;n++){
    const was=O.slice(),g=(j,i)=>was[j*AROUND+(i+AROUND)%AROUND];
    for(let j=0;j<=UP;j++)for(let i=0;i<AROUND;i++)O[j*AROUND+i]=g(j,i)*.4+(g(j,i-1)+g(j,i+1))*.15+(g(Math.max(0,j-1),i)+g(Math.min(UP,j+1),i))*.15
  }
  // and round on top, without a point
  O.fill(O.slice(-2*AROUND,-AROUND).reduce((a,x)=>a+x)/AROUND,-AROUND);
  return sizes[n]={at,low,mid,y:eye.y}
}
function hat(n,a,b,[color,brim]){
  const{at,low,mid,y}=measure(n,a),V=[],C=[],I=[],top=cloth(color),peak=cloth(brim||color);
  const put=(p,c,k=1)=>{V.push(p);C.push([c.r*k,c.g*k,c.b*k]);return V.length-1};
  const spot=(j,i,out=0)=>{
    const t=i/AROUND*PI*2,e=Math.min(j,UP)/UP*PI/2,front=Math.max(0,Math.cos(t))*Math.sin(e*2)*.005,r=at(j,((i%AROUND)+AROUND)%AROUND)+.007+front+out;
    return[Math.sin(t)*Math.cos(e)*r,y+low(t)+Math.sin(e)*r,mid+Math.cos(t)*Math.cos(e)*r]
  };
  // the crown: six panels with a seam between them, and a band along the edge
  const G=[];
  for(let j=0;j<UP;j++)for(let i=0;i<=AROUND;i++)G.push(put(spot(j,i),top,j?i%(AROUND/4)==0?.84:1:.8));
  const tip=[0,y+low(PI/2)+at(UP,0)+.007,mid],crown=put(tip,top);
  for(let j=0;j<UP;j++)for(let i=0;i<AROUND;i++){
    const A=G[j*(AROUND+1)+i],B=G[j*(AROUND+1)+i+1];
    if(j==UP-1)I.push(A,B,crown);else{
      const D=G[(j+1)*(AROUND+1)+i],E=G[(j+1)*(AROUND+1)+i+1];
      I.push(A,B,E,A,E,D)
    }
  }
  // the button on top
  const knob=[0,1,2,3,4,5].map(i=>put([Math.sin(i*PI/3)*.009,tip[1]-.002,mid+Math.cos(i*PI/3)*.009],peak)),cap=put([0,tip[1]+.006,mid],peak);
  knob.forEach((v,i)=>I.push(v,knob[(i+1)%6],cap));
  // the brim, bent down at the sides: the same again a little lower is its underside
  const W=12,wide=PI*.36;
  for(const under of[0,1]){
    const R=[];
    for(let j=0;j<4;j++)for(let i=0;i<=W;i++){
      const u=i/W*2-1,t=u*wide,p=spot(0,(t/(PI*2)*AROUND+AROUND)%AROUND|0),r0=at(0,Math.round(t/(PI*2)*AROUND))+.006,len=.072*Math.sqrt(Math.max(0,1-u*u))*j/3;
      const x=Math.sin(t)*r0,z=mid+Math.cos(t)*r0+len;
      R.push(put([x*(1-.06*j/3),y+low(t)+.004-len*.16-x*x*2.2*(j/3)-under*.0035,z],peak,under?.62:j==3?.88:1))
    }
    for(let j=0;j<3;j++)for(let i=0;i<W;i++){
      const A=R[j*(W+1)+i],B=A+1,D=A+W+1,E=D+1;
      if(under)I.push(A,B,E,A,E,D);else I.push(A,E,B,A,D,E)
    }
  }
  const g=new T.BufferGeometry,at0=b.geo.attributes,m=b.H.n,N=V.length,head=b.H.b.findIndex(q=>q[0]=='Head');
  const own=new T.BufferGeometry;
  own.setAttribute('position',new T.BufferAttribute(Float32Array.from(V.flat()),3));
  own.setIndex(I);
  own.computeVertexNormals();
  const nor=own.attributes.normal.array;
  const more={
    position:V.flat(),normal:Array.from(nor,x=>x*127),uv:new Array(N*2).fill(.5),skinIndex:V.flatMap(()=>[head,0,0,0]),skinWeight:V.flatMap(()=>[255,0,0,0]),
    color:C.flat().map(x=>Math.min(255,x*255)),mk:V.flatMap(()=>[0,65,0])
  };
  for(const k in at0){
    const o=at0[k],v=new o.array.constructor(o.array.length+more[k].length);
    v.set(o.array);
    v.set(more[k],o.array.length);
    g.setAttribute(k,new T.BufferAttribute(v,o.itemSize,o.normalized))
  }
  g.setIndex([...b.geo.index.array,...I.map(i=>i+m)]);
  return{geo:g,H:{...b.H,n:m+N}}
}
// a head and its clothes in one shape, so a person stays one skin
function sew(h,b,H,B,neck){
  const g=new T.BufferGeometry,n=H.n,m=B.n,to=B.b.map(q=>H.b.findIndex(k=>k[0]==q[0]));
  for(const k in h.attributes){
    const x=h.attributes[k],y=b.attributes[k],v=new x.array.constructor(x.array.length+y.array.length);
    v.set(x.array);
    v.set(k=='skinIndex'?y.array.map(i=>to[i]):y.array,x.array.length);
    g.setAttribute(k,new T.BufferAttribute(v,x.itemSize,x.normalized))
  }
  const I=[...h.index.array.slice(0,H.i[0])],suit=Array.from(b.index.array,i=>i+n),hair=h.index.array.slice(H.i[0]);
  g.setIndex([...I,...suit,...hair]);
  if(neck){ // open necklines show the clothes' own neck: whatever the head has further down goes in under it
    const p=g.attributes.position,q=g.attributes.normal,up=H.sex=='m'?1.5:1.48;
    for(let i=0;i<n;i++){
      const k=.014*ss(up,up-.05,p.getY(i))+.025*ss(up-.06,up-.14,p.getY(i));
      if(k&&p.getZ(i)>-.105)p.setXYZ(i,p.getX(i)-q.getX(i)*k,p.getY(i)-q.getY(i)*k,p.getZ(i)-q.getZ(i)*k)
    }
    // a man's body reaches up to under the chin, where it showed through as a light line: a little higher, inside the head
    if(H.sex=='m')for(let i=n;i<n+m;i++)p.setY(i,p.getY(i)+.014*ss(1.535,1.555,p.getY(i))*ss(.055,.07,p.getZ(i)))
  }
  g.addGroup(0,I.length,0);
  g.addGroup(I.length,suit.length,1);
  if(hair.length)g.addGroup(I.length+suit.length,hair.length,2);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=h.morphAttributes.position.map(q=>{
    const f=new Float32Array((n+m)*3);
    f.set(q.array);
    return new T.BufferAttribute(f,3)
  });
  return g
}
const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
function moves(n,H,data){
  const b=bytes(data);
  let at=0;
  names=n;
  for(const s in H)for(const k in H[s]){
    const c=H[s][k];
    c.q=new Int16Array(b,at,c.n*n.length*4);
    at+=c.q.byteLength;
    c.p=new Int16Array(b,at,c.n*3);
    at+=c.p.byteLength
  }
  clips=H
}
async function picture(url,color){
  const i=new Image;
  i.src=url;
  await i.decode();
  let from=i;
  if(coarse&&i.width>512){ // a phone's screen can't show more
    from=document.createElement('canvas');
    from.width=i.width/2;
    from.height=i.height/2;
    from.getContext('2d').drawImage(i,0,0,from.width,from.height)
  }
  const t=new T.Texture(from);
  if(color)t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=8;
  t.needsUpdate=true;
  gl.initTexture(t); // one at a time as they arrive, not all in the frame they first show
  return t
}
// a file in people/ calls this: H says how the numbers in data are laid out
function got(id,H,data,pics){
  const a=all[id]={ready:false,H,sex:H.sex||SEX[id]||'m'},b=bytes(data),n=H.n,hips=H.b.findIndex(k=>k[0]=='Pelvis'),root=H.b[hips][1];
  if(root>=0){H.b[hips][1]=-1;H.b[root][1]=hips} // some come with a bone above the hips. The hips lead here
  let at=0;
  const take=(A,k)=>{const r=new A(b,at,k);at+=Math.ceil(r.byteLength/4)*4;return r};
  const g=a.geo=new T.BufferGeometry,att=(k,v,s,norm)=>g.setAttribute(k,new T.BufferAttribute(v,s,norm));
  att('position',Float32Array.from(take(Int16Array,n*3),x=>x/8192),3);
  att('normal',new Int8Array(take(Int8Array,n*3)),3,true);
  const uv=new Float32Array(take(Float32Array,n*2));
  att('uv',uv,2);
  att('skinIndex',Uint16Array.from(take(Uint8Array,n*4)),4);
  att('skinWeight',new Uint8Array(take(Uint8Array,n*4)),4,true);
  att('color',new Uint8Array(n*3).fill(255),3,true);
  const idx=[],mk=new Float32Array(n*3),at3=g.attributes.position.array;
  H.i.forEach((k,j)=>{
    const t=take(Uint16Array,k);
    g.addGroup(idx.length,k,j);
    for(const v of t){
      idx.push(v);
      const x=uv[v*2],y=uv[v*2+1];
      // on the head's picture the mouth and the eye sit in the corner below the neck
      mk[v*3+1]=j==1?60:j==2?64:y<.16&&x>.2&&x<.36?62:y<.405&&x<.225&&Math.abs(at3[v*3])<.05&&at3[v*3+1]>1.45?63:61
    }
  });
  g.setIndex(idx);
  att('mk',mk,3);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=H.m.map(k=>{
    const v=take(Uint16Array,k),d=take(Int16Array,k*3),f=new Float32Array(n*3);
    v.forEach((q,i)=>{for(let e=0;e<3;e++)f[q*3+e]=d[i*3+e]/65536});
    return new T.BufferAttribute(f,3)
  });
  Promise.all(['head','head_normal','body','body_normal','opacity'].map(k=>pics[k]?picture(pics[k],!/normal/.test(k)):k=='opacity'?white:null)).then(p=>{
    a.pics=p;
    if(p[0]&&p[2])a.mats=[paint(p[0],p[1]),paint(p[2],p[3]),paint(p[4],flat)];
    a.ready=true
  },()=>a.bad=true)
}

/* ---- a body ---- */
function skin(id){
  const a=all[id],H=a.H,g=new T.Group,bones=H.b.map(([n])=>{const b=new T.Bone;b.name=n;return b}),J={},from=new T.Matrix4,one=new T.Vector3(1,1,1);
  const place=H.b.map(([,,p,q])=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion(...q),one));
  H.b.forEach(([n,u],i)=>{
    J[n]=bones[i];
    (u<0?g:bones[u]).add(bones[i]);
    if(u>=0)from.copy(place[u]).invert().multiply(place[i]);else from.copy(place[i]);
    from.decompose(bones[i].position,bones[i].quaternion,bones[i].scale)
  });
  g.updateMatrixWorld(true);
  const body=new T.SkinnedMesh(a.geo,a.mats);
  body.bind(new T.Skeleton(bones),new T.Matrix4);
  body.frustumCulled=false;
  body.receiveShadow=true;
  body.onBeforeRender=pick;
  if(a.geo.on!=null)a.geo.on++;
  g.add(body);
  for(const i in H.f)bones[i].quaternion.fromArray(H.f[i]); // relaxed fingers
  const eye=['LEye','REye'].map(n=>({b:J[n],q:J[n].quaternion.clone()}));
  return{g,j:J,body,id,cast:true,moves:clips[a.sex],drive:names.map(n=>J[n]),wt:{idle:1},t:{},eye}
}
const WEAR={ada:{suit:'#1f6f63',trim:'#17343f'},barnaby:{suit:'#24506b',trim:'#e8dcc0'}}; // the colors of what somebody wears who is no colonist but has clothes of theirs
function rig(id){
  const r=skin(id),a=all[id];
  if(a.mats&&a.u){
    dye(a.u,WEAR[id],'suit');
    a.u.uSkin.value=new T.Color().setRGB(...a.H.skin,T.SRGBColorSpace)
  }
  r.g.visible=false;
  r.body.castShadow=true;
  return Object.assign(r,{w:{id,size:1},turn:[0,0],look:[0,0],blink:2,dart:0,to:[0,0],u:{uFeel:{value:new T.Vector4}}})
}

/* ---- moving ---- */
const qA=new T.Quaternion,qB=new T.Quaternion,qC=new T.Quaternion,vA=new T.Vector3,vB=new T.Vector3,vC=new T.Vector3,eul=new T.Euler(0,0,0,'YXZ');
const read=(q,A,i)=>q.set(A[i]/32767,A[i+1]/32767,A[i+2]/32767,A[i+3]/32767);
// turn a bone about directions seen from the front of the whole body, on top of what it is doing
function nudge(r,b,q){
  b.parent.updateWorldMatrix(true,false);
  b.parent.getWorldQuaternion(qB).premultiply(r.back);
  b.quaternion.premultiply(qB).premultiply(q).premultiply(qB.invert())
}
// point a limb somewhere: b is the bone, n the next one along
function aim(r,b,n,x,y,z,k){
  b.updateWorldMatrix(true,true);
  vA.setFromMatrixPosition(n.matrixWorld).sub(vB.setFromMatrixPosition(b.matrixWorld)).normalize().applyQuaternion(r.back);
  qA.setFromUnitVectors(vA,vC.set(x,y,z).normalize());
  nudge(r,b,qC.identity().slerp(qA,k))
}
// how much of each recording to use. They fade into each other. Leaves the place of the hips in vC
function play(r,c,dt,k,to){
  for(const n in r.moves)r.wt[n]=mix(r.wt[n]||0,to(n),k);
  let sum=0;
  vC.set(0,0,0);
  for(const n in r.moves){
    const w=r.wt[n],m=r.moves[n];
    if(w<.004)continue;
    // a walk keeps step with the ground, the others with the clock
    const go=m.go*(c.size||1),t=r.t[n]=m.go?(c.stride||0)/go%1*m.n:((r.t[n]??(c.i*31)%m.n)+dt/m.d*m.n)%m.n,i=Math.floor(t),f=t-i,o=(i+1)%m.n,N=names.length*4,h=w/(sum+=w);
    r.drive.forEach((b,j)=>{
      read(qA,m.q,i*N+j*4).slerp(read(qB,m.q,o*N+j*4),f);
      if(h>=1)b.quaternion.copy(qA);else b.quaternion.slerp(qA,h)
    });
    for(let e=0;e<3;e++)vC.setComponent(e,mix(vC.getComponent(e),mix(m.p[i*3+e],m.p[o*3+e],f)/8192,h))
  }
}
function pose(c,dt,clock){
  const r=c.r,g=r.g,go=c.pose=='walk'&&c.speed>.05,say=c.says||0,loud=c.mood&&c.mood[1]>.55;
  const want=c.pose=='sit'?'sit':go?'walk':'',k=1-Math.exp(-dt*(c.pose=='sit'||r.wt.sit>.02?30:7));
  play(r,c,dt,k,n=>want?(n==want?1:0):n=='idle'?1-say:n=='talk'?(loud&&r.moves.mad?0:say):n=='mad'?(loud?say:0):0);
  r.j.Pelvis.position.copy(vC);
  g.position.copy(c.p);
  g.rotation.set(0,c.yaw,0);
  g.updateMatrixWorld(true);
  r.back=(r.back||new T.Quaternion).setFromAxisAngle(vA.set(0,1,0),-c.yaw);
  if(c.wave>clock&&c.pose!='sit')wave(r,ss(0,.4,c.wave-clock)*ss(0,.35,r.wave=(r.wave||0)+dt),clock);else r.wave=0;
  // the head turns to whoever they talk to. The recording still nods along
  let yaw=0,pit=0;
  const J=r.j,to=c.you?vA.set(c.you.p.x,cam.position.y,c.you.p.z):null;
  J.Head.updateWorldMatrix(true,false);
  if(c.scrub>.01){
    scrub(r,c.scrub,clock);
    if(!to)pit=.5*c.scrub
  }
  if(to){
    vB.setFromMatrixPosition(J.Head.matrixWorld);
    vB.y+=.08;
    to.sub(vB);
    yaw=clamp(angle(Math.atan2(to.x,to.z)-c.yaw),-1.1,1.1);
    pit=clamp(-Math.atan2(to.y,Math.hypot(to.x,to.z)),-.6,.6)
  }
  const see=to?1:c.scrub||0,s=1-Math.exp(-dt*5);
  r.see=mix(r.see||0,see,s);
  // where the recording holds the head, seen from the front: mostly undone while they look at you
  J.Head.getWorldQuaternion(qA).premultiply(r.back).multiply(r.head0||(r.head0=headRest(r)));
  eul.setFromQuaternion(qA);
  r.turn[0]=mix(r.turn[0],yaw,s);
  r.turn[1]=mix(r.turn[1],pit,s);
  const hy=(r.turn[0]*.85-eul.y*.85)*r.see,hx=(r.turn[1]*.8-eul.x*.75)*r.see,hz=-eul.z*.6*r.see;
  nudge(r,J.Neck,qC.setFromEuler(eul.set(hx*.4,hy*.4,0)));
  nudge(r,J.Head,qC.setFromEuler(eul.set(hx*.6,hy*.6,hz)));
  features(r,c,dt,clock,to?yaw-r.turn[0]*.85:0,to?pit-r.turn[1]*.8:0)
}
const headRest=r=>new T.Quaternion(...all[r.id].H.b.find(b=>b[0]=='Head')[3]).invert();
// washing something in a tub on a table: the left hand holds it, the right one goes round and round. k: how much
function scrub(r,k,clock){
  const J=r.j,a=clock*5.2,rest=.5+.5*Math.sin(clock*.37),m=ss(.12,.3,rest);
  aim(r,J.L_UpperArm,J.L_Forearm,.2,-.86,.46,k);
  aim(r,J.L_Forearm,J.L_Hand,-.34,-.22,.91,k);
  aim(r,J.R_UpperArm,J.R_Forearm,-.24+.04*Math.cos(a)*m,-.84,.48+.05*Math.sin(a)*m,k);
  aim(r,J.R_Forearm,J.R_Hand,.36+.13*Math.cos(a)*m,-.2+.07*Math.sin(a)*m,.9,k)
}
function wave(r,k,clock){
  const J=r.j,m=Math.sin(clock*8.5);
  aim(r,J.R_UpperArm,J.R_Forearm,-.62,-.62,.42,k);
  aim(r,J.R_Forearm,J.R_Hand,-.22-.26*m,.95,.28,k);
  // then turn the palm to the front
  J.R_Hand.updateWorldMatrix(true,true);
  const at=(n,v)=>v.setFromMatrixPosition(J[n].matrixWorld),along=at('R_Finger2',vA).sub(at('R_Hand',vB)).normalize().clone(),across=at('R_Finger1',vA).sub(at('R_Finger4',vB)).clone();
  const palm=across.cross(along).normalize().applyQuaternion(r.back);
  along.applyQuaternion(r.back);
  const a=Math.atan2(vA.crossVectors(palm,vB.set(0,0,1)).dot(along),palm.z)*k;
  nudge(r,J.R_Forearm,qC.setFromAxisAngle(along,a*.45));
  nudge(r,J.R_Hand,qC.setFromAxisAngle(along,a*.55))
}
// calm: how friendly the face is when it rests
// lips: how far open, and how much of that is wide, spread and round, where a recording says so (js/lips.js)
function mouth(body,f,lid,open,t,s,calm=0,lips=null){
  const F=body.morphTargetInfluences,kind=Math.sin(t*7.3)*.6+Math.sin(t*11.9)*.4;
  const to=[calm?Math.min(.46,Math.max(0,f.x)*.4+calm):Math.max(0,f.x)*.75,Math.max(0,-f.x)*.9,Math.max(0,f.y)+calm*.35,Math.max(0,f.z),0,open*.5*ss(-.5,.1,kind)*ss(.95,.4,kind),open*.65*ss(.2,.8,kind),open*.6*ss(-.1,-.7,kind)];
  if(lips)to[5]=lips[1]*.62,to[6]=lips[3]*.8,to[7]=lips[2]*.72,to[0]*=.6;
  to.forEach((v,i)=>F[i]=mix(F[i]||0,v,s));
  F[4]=Math.max(lid,clamp(f.w,0,1)*.55)
}
// smile, sad, brows up, brows down, blink, and three shapes of an open mouth
function features(r,c,dt,clock,ex,ey){
  const open=FEEL.face(c,dt,clock,false),lips=c.lips&&c.talk>clock?c.lips():null,s=Math.min(1,dt*20);
  r.blink-=dt;
  if(r.blink<-.16)r.blink=1.4+R()*4;
  mouth(r.body,r.u.uFeel.value,r.blink<0?Math.sin(clamp(-r.blink/.16,0,1)*PI):0,open,clock+c.i,lips?Math.min(1,dt*28):s,0,lips);
  // a broad smile, for somebody who is really glad to see you (`grin`, 0 to 1)
  r.grin=mix(r.grin||0,c.grin||0,Math.min(1,dt*5));
  const F=r.body.morphTargetInfluences;
  F[0]=Math.max(F[0],r.grin);
  if((r.dart-=dt)<0){r.dart=.5+R()*2.2;r.to=c.you?[(R()-.5)*.07,(R()-.5)*.05]:[(R()-.5)*.5,(R()-.6)*.18]}
  r.look[0]=mix(r.look[0],clamp(ex+r.to[0],-.45,.45),s);
  r.look[1]=mix(r.look[1],clamp(ey+r.to[1],-.25,.25),s);
  for(const e of r.eye){e.b.quaternion.copy(e.q);nudge(r,e.b,qC.setFromEuler(eul.set(r.look[1],r.look[0],0)))}
}

/* ---- colonists: a body for FOLK ----
   FOLK's joints are put where this body has them (place), its angles are carried over to the bones, and the gear and whatever they hold are pinned back on. */
const SUITED=new Set([...PEOPLE.WHO,...PEOPLE.MORE].map(w=>w.id));
const down=new T.Vector3(0,-1,0),one3=new T.Vector3(1,1,1),bindOf=(H,n)=>{const b=H.b.find(k=>k[0]==n);return{p:new T.Vector3(...b[2]),q:new T.Quaternion(...b[3])}};
// where the joints go, seen from the hips, in the words of BONES in people.js
const DOME={m:[-.043,.022],f:[-.047,.012]}; // and how much lower and further forward the helmet sits on that chest
const GEAR={m:[.032,.004],f:[-.036,-.046]}; // how much higher and further forward the chest, tank and helmet sit than on the bodies made in code
function place(id){
  const a=all[id];
  if(a.place)return a.place;
  const at=n=>bindOf(a.H,n).p,hip=at('L_Thigh').y+.04,[dy,dz]=GEAR[a.sex],h=at('Head'),P={chest:[0,.16+dy,dz],head:[0,h.y-hip,h.z],tail:[0,h.y-hip+.08,h.z-.09]};
  const sh=at('L_UpperArm'),up=sh.distanceTo(at('L_Forearm')),lo=at('L_Forearm').distanceTo(at('L_Hand')),th=at('L_Thigh').distanceTo(at('L_Calf')),ca=at('L_Calf').distanceTo(at('L_Foot'))+.05;
  for(const s of[1,-1]){
    const e=s>0?'L':'R',x=s*sh.x,y=sh.y-hip,l=s*.088;
    P['arm'+e]=[x,y,sh.z];P['elbow'+e]=[x,y-up,sh.z];P['hand'+e]=[x,y-up-lo,sh.z];P['grip'+e]=[x,y-up-lo-.08,sh.z];
    P['leg'+e]=[l,-.04,0];P['knee'+e]=[l,-.04-th,0];P['foot'+e]=[l,-.04-th-ca,0];P['fin'+e]=[l,-.04-th-ca-.035,PEOPLE.BONES.find(b=>b[0]=='fin'+e)[2][2]]
  }
  return a.place={P,hip,dy,dz,at:{hip:[.088,-.04,0],knee:-th,ankle:-ca}}
}
// how far out the front (s 1) or back (s -1) of the suit is, for straps and tank. The numbers are those of a body made in code
function depth(id){
  const a=all[id],{hip,dy,dz}=place(id),p=a.geo.attributes.position,I=a.geo.index.array,[from,count]=a.geo.groups[1].near,F=[];
  for(let i=from;i<from+count;i+=3){
    const t=[I[i],I[i+1],I[i+2]].map(v=>[p.getX(v),p.getY(v)-hip-dy,p.getZ(v)-dz]);
    if(t.every(v=>Math.abs(v[0])<.24&&v[1]>-.1&&v[1]<.62))F.push(t)
  }
  return(x,y,s)=>{
    let z=null;
    for(const[A,B,C]of F){
      const d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]),u=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/d,v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/d;
      if(!(u>=0&&v>=0&&u+v<=1))continue;
      const q=u*A[2]+v*B[2]+(1-u-v)*C[2];
      if(z==null||(q-z)*s>0)z=q
    }
    return z??s*.11
  }
}
function dress(w){
  const a=all[w.id],r=skin(w.id),H=a.H,{hip,P}=place(w.id),fit={},B=n=>bindOf(H,n);
  const u=a.u;
  r.kind='suit';
  dye(u,w,'suit');
  u.uSkin.value=new T.Color().setRGB(...H.skin,T.SRGBColorSpace);
  u.uDome.value.set(0,hip+P.chest[1]+.592+DOME[a.sex][0]-.0152,P.chest[2]-.006+DOME[a.sex][1],.151);
  // every bone as it is when FOLK's joint is not turned at all: arms straight down, palms in
  const line=(n,o)=>{const b=B(n);return new T.Quaternion().setFromUnitVectors(B(o).p.sub(b.p).normalize(),down).multiply(b.q)};
  for(const n of['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','R_Clavicle','L_Foot','R_Foot'])fit[n]=B(n).q;
  r.curl=[];
  for(const e of['L','R']){
    const s=e=='L'?1:-1,f=n=>B(e+'_'+n);
    fit[e+'_Thigh']=line(e+'_Thigh',e+'_Calf');
    fit[e+'_Calf']=line(e+'_Calf',e+'_Foot');
    fit[e+'_UpperArm']=line(e+'_UpperArm',e+'_Forearm');
    fit[e+'_Forearm']=line(e+'_Forearm',e+'_Hand');
    const h=f('Hand'),along=f('Finger2').p.sub(h.p).normalize(),palm=f('Finger1').p.sub(f('Finger4').p).cross(along).multiplyScalar(-s).normalize();
    const m=new T.Matrix4,face=(x,y)=>new T.Quaternion().setFromRotationMatrix(m.makeBasis(x,y,new T.Vector3().crossVectors(x,y)));
    palm.addScaledVector(along,-palm.dot(along)).normalize();
    fit[e+'_Hand']=face(new T.Vector3(-s,0,0),down).multiply(face(palm,along).invert()).multiply(h.q);
    // half of the turn of the wrist happens in the forearm
    const q=new T.Quaternion().setFromUnitVectors(f('Hand').p.sub(f('Forearm').p).normalize(),down),was=palm.clone().applyQuaternion(q),turn=Math.atan2(-was.z*-s,was.x*-s);
    fit[e+'_Forearm'].premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-turn*.5));
    // which way each finger bends, as its own bone sees it
    for(const i of[0,1,2,3,4])for(const o of['','1','2']){
      const n=e+'_Finger'+i+o;
      if(!r.j[n])continue;
      const b=B(n),x=new T.Vector3().crossVectors(along,palm).normalize().applyQuaternion(b.q.clone().invert());
      r.curl.push({b:r.j[n],q:r.j[n].quaternion.clone(),x,k:i?o?1.05:.85:.3,e})
    }
  }
  const hb=fit.Head.clone();
  r.headIn=hb.clone().invert();
  r.headB=hb;
  for(const n in fit)r.j[n].bind=fit[n];
  // pins: a joint of FOLK as seen from the bone it sits on
  const pin=(n,x,y,z)=>new T.Matrix4().compose(new T.Vector3(x,y,z).applyQuaternion(fit[n].clone().invert()),fit[n].clone().invert(),one3),s2=B('Spine2').p;
  r.pins=[['chest','Spine2',pin('Spine2',P.chest[0]-s2.x,P.chest[1]+hip-s2.y,P.chest[2]-s2.z)]];
  for(const e of['L','R'])r.pins.push(['hand'+e,e+'_Hand',pin(e+'_Hand',0,0,0)],['foot'+e,e+'_Foot',pin(e+'_Foot',0,-.05,0)]);
  r.hip=hip;
  r.rest=r.j.Pelvis.position.clone();
  r.dry=u.uDry;
  r.k=0;
  r.g.position.y=-hip;
  return r
}
/* ---- arms that stay out of the body ----
   How wide the clothes are at each height is measured once for every shape, as ovals five centimetres apart, and an arm that sinks in is turned out. */
const OVALS=new WeakMap,LOW=.84,STEP=.05,BANDS=13;
function ovals(body){
  let O=OVALS.get(body.geometry);
  if(O)return O;
  const at=body.geometry.attributes,p=at.position,I=at.skinIndex,V=at.skinWeight,B=body.skeleton.bones.map(b=>/Pelvis|Spine/.test(b.name)),Z=[];
  O=Array.from({length:BANDS},()=>({w:0,a:9,b:-9}));
  for(let i=0;i<p.count;i++){
    let k=0;
    for(let j=0;j<4;j++)if(B[I.getComponent(i,j)])k+=V.getComponent(i,j);
    const n=Math.round((p.getY(i)-LOW)/STEP),o=O[n];
    if(!o||k<(V.normalized?.6:153))continue;
    const x=Math.abs(p.getX(i)),z=p.getZ(i);
    if(x>.24)continue;
    o.w=Math.max(o.w,x);
    o.a=Math.min(o.a,z);
    o.b=Math.max(o.b,z)
  }
  O.forEach((o,i)=>{if(!o.w)Object.assign(o,O[i-1]||{w:.15,a:-.1,b:.1})});
  OVALS.set(body.geometry,O);
  return O
}
const inB=new T.Matrix4,outB=new T.Matrix4,pS=new T.Vector3,pE=new T.Vector3,pH=new T.Vector3,pM=new T.Vector3,pT=new T.Vector3,pD=new T.Vector3,qF=new T.Quaternion;
// how far a point has to move to be m outside of the body, into pD (in the world). lay: down onto it as well, for a hand that rests on the belly
function push(O,p,m,lay){
  pT.copy(p).applyMatrix4(inB);
  const f=(pT.y-LOW)/STEP,i=Math.floor(f);
  pD.set(0,0,0);
  if(i<0||i>=BANDS-1)return 0;
  const A=O[i],B=O[i+1],t=f-i,w=mix(A.w,B.w,t)+m,a=mix(A.a,B.a,t)-m,b=mix(A.b,B.b,t)+m,z=pT.z-(a+b)/2,h=(b-a)/2;
  const e=Math.pow(Math.pow(Math.abs(pT.x)/w,2.4)+Math.pow(Math.abs(z)/h,2.4),1/2.4);
  if(e<.02||e>=1&&!(lay&&e<2.2&&z>0&&Math.abs(pT.x)<w*.85))return 0;
  // the ends fade in, so nothing jumps
  const g=(1/e-1)*Math.min(1,f*.7,(BANDS-1-f)*.7);
  pD.set(pT.x*(1+g),pT.y,(a+b)/2+z*(1+g)).applyMatrix4(outB).sub(p);
  return pD.length()
}
// turn bone b so that what is at `from` moves by `by`, seen from its joint
function swing(b,joint,from,by){
  vA.copy(from).sub(joint);
  vB.copy(vA).add(by).normalize();
  qF.setFromUnitVectors(vA.normalize(),vB);
  b.parent.getWorldQuaternion(qB);
  b.quaternion.premultiply(qB).premultiply(qF).premultiply(qB.invert());
  b.updateMatrixWorld(true)
}
const spineB={};
function clear(s,id,lay){
  const A=s.j,O=ovals(s.body),by=clear.by||(clear.by=new T.Vector3);
  const at=spineB[id]||(spineB[id]=(()=>{const b=bindOf(all[id].H,'Spine1');return new T.Matrix4().compose(b.p,b.q,one3).invert()})());
  outB.multiplyMatrices(A.Spine1.matrixWorld,at);
  inB.copy(outB).invert();
  for(const e of['L_','R_']){
    const U=A[e+'UpperArm'],F=A[e+'Forearm'],H=A[e+'Hand'],K=A[e+'Finger2'];
    for(let n=0;n<2;n++){
      pS.setFromMatrixPosition(U.matrixWorld);
      pE.setFromMatrixPosition(F.matrixWorld);
      if(push(O,pE,.045)>.002)swing(U,pS,pE,by.copy(pD));
      pE.setFromMatrixPosition(F.matrixWorld);
      pH.setFromMatrixPosition(H.matrixWorld);
      const h=push(O,pH,.036);
      by.copy(pD);
      if(push(O,pM.copy(pE).lerp(pH,.5),.042)*2>h)by.copy(pD).multiplyScalar(2);
      if(by.lengthSq()>4e-6)swing(F,pE,pH,by);
      pH.setFromMatrixPosition(H.matrixWorld);
      pM.setFromMatrixPosition(K.matrixWorld);
      if(push(O,pM,.024,lay)>.002)swing(H,pH,pM,by.copy(pD))
    }
  }
}
// turns a bone about a line through its joint
function twist(b,axis,angle){
  qF.setFromAxisAngle(axis,angle);
  b.parent.getWorldQuaternion(qB);
  b.quaternion.premultiply(qB).premultiply(qF).premultiply(qB.invert());
  b.updateMatrixWorld(true)
}
// sitting on the floor: each hand lies on its own knee, whoever it is and however long their arms are. k: how far along
const KN=Array.from({length:12},()=>new T.Vector3);
function onKnees(s,k){
  const A=s.j,at=(n,v)=>v.setFromMatrixPosition(A[n].matrixWorld),[S,E,H,K,thigh,shin,top,to,pole,by,tip,palm]=KN;
  for(const e of['L_','R_']){
    at(e+'UpperArm',S);
    at(e+'Forearm',E);
    at(e+'Hand',H);
    at(e+'Calf',K);
    thigh.copy(K).sub(at(e+'Thigh',to)).normalize();
    at(e+'Foot',shin).sub(K).normalize();
    top.copy(thigh).sub(shin).normalize();
    // the wrist a little above the knee and behind it, so the palm lies on the kneecap
    to.copy(K).addScaledVector(top,.078).addScaledVector(thigh,-.055);
    to.lerpVectors(H,to,k).sub(S);
    const a=S.distanceTo(E),b=E.distanceTo(H),d=clamp(to.length(),Math.abs(a-b)+.02,(a+b)*.995);
    to.normalize();
    // the elbow hangs down and a little out
    pole.copy(S).sub(at((e=='L_'?'R_':'L_')+'UpperArm',by)).normalize().multiplyScalar(.7);
    pole.y-=.8;
    pole.addScaledVector(to,-pole.dot(to)).normalize();
    const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
    by.copy(S).addScaledVector(to,x).addScaledVector(pole,h).sub(E).multiplyScalar(k);
    swing(A[e+'UpperArm'],S,E,by);
    at(e+'Forearm',E);
    at(e+'Hand',H);
    swing(A[e+'Forearm'],E,H,by.copy(S).addScaledVector(to,d).sub(H));
    // fingers over the kneecap, palm down
    at(e+'Hand',H);
    at(e+'Finger2',tip).sub(H);
    by.copy(thigh).multiplyScalar(.68).addScaledVector(shin,.58).normalize().multiplyScalar(tip.length()).sub(tip).multiplyScalar(k);
    swing(A[e+'Hand'],H,tip.add(H),by);
    at(e+'Finger2',tip).sub(H).normalize();
    at(e+'Finger1',by);
    at(e+'Finger4',palm).sub(by).cross(tip).normalize();
    if(e=='R_')palm.negate();
    by.crossVectors(palm,top.negate());
    const turn=Math.atan2(by.dot(tip),palm.dot(top))*k;
    twist(A[e+'Forearm'],to.copy(H).sub(E).normalize(),turn*.4);
    twist(A[e+'Hand'],tip,turn*.6)
  }
}
const TREE=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot'];
const W={},clipQ=TREE.map(()=>new T.Quaternion),m1=new T.Matrix4,m2=new T.Matrix4,qD=new T.Quaternion,qE=new T.Quaternion;
for(const n of TREE)W[n]=new T.Quaternion;
// r is FOLK's rig, already posed. see: how much the head keeps to where FOLK turned it while a recording plays
function follow(r,c,dt,clock,go,see,hello){
  const s=r.skin,J=r.j,A=s.j,g=r.g,Q=n=>J[n].quaternion,say=Math.max(c.talk>clock?1:0,FEEL.talking(c,clock));
  // standing, talking and walking are recordings. Everything else, and a wave, is FOLK's
  const want=!c.out&&(c.pose=='stand'||c.pose=='walk')?1:0,k=s.k=want||s.k>.002?mix(s.k,want,Math.min(1,dt*6)):0;
  if(k){
    play(s,{i:c.i,stride:c.stride,size:r.w.size},dt,1-Math.exp(-dt*7),n=>n=='walk'?go:n=='talk'?(1-go)*say:n=='idle'?(1-go)*(1-say):0);
    vA.copy(vC);
    TREE.forEach((n,i)=>clipQ[i].copy(A[n].quaternion))
  }
  // where FOLK wants each bone, seen from the hips
  const chest=Q('chest');
  W.Pelvis.identity();
  W.Spine.identity().slerp(chest,.35);
  W.Spine1.identity().slerp(chest,.75);
  W.Spine2.copy(chest);
  W.Head.copy(chest).multiply(Q('head'));
  W.Neck.copy(chest).slerp(W.Head,.3);
  for(const e of['L','R']){
    const q=e+'_';
    W[q+'UpperArm'].copy(chest).multiply(Q('arm'+e));
    W[q+'Forearm'].copy(W[q+'UpperArm']).multiply(Q('elbow'+e));
    W[q+'Hand'].copy(W[q+'Forearm']).multiply(Q('hand'+e));
    W[q+'Forearm'].multiply(qA.setFromAxisAngle(vB.set(0,1,0),J['hand'+e].rotation.y*.5));
    // an arm held high lifts the shoulder
    vB.set(0,-1,0).applyQuaternion(Q('arm'+e));
    const high=Math.max(0,Math.acos(clamp(-vB.y,-1,1))-1.2)*.38;
    W[q+'Clavicle'].copy(chest);
    if(high){vB.cross(down).normalize();W[q+'Clavicle'].multiply(qA.setFromAxisAngle(vB,-high))}
    W[q+'Thigh'].copy(Q('leg'+e));
    W[q+'Calf'].copy(W[q+'Thigh']).multiply(Q('knee'+e));
    W[q+'Foot'].copy(W[q+'Calf']).multiply(Q('foot'+e))
  }
  for(const n of TREE)W[n].multiply(A[n].bind);
  TREE.forEach((n,i)=>{
    const b=A[n],up=i?W[b.parent.name]:null,h=k;
    qA.copy(W[n]);
    if(up)qA.premultiply(qB.copy(up).invert());
    if(!i)qA.premultiply(qB.identity());
    b.quaternion.copy(qA);
    if(h)b.quaternion.slerp(clipQ[i],h)
  });
  A.Pelvis.position.copy(s.rest);
  // men's hips are slimmer from front to back: on a mattress they lie a little lower
  s.g.position.set(0,-s.hip,c.pose=='sleep'&&all[r.w.id].sex=='m'?-.025:0);
  s.g.quaternion.identity();
  g.updateWorldMatrix(true,false);
  if(k){
    // a recording stands on the floor and leans by itself, whatever FOLK's hips do
    A.Pelvis.position.lerp(vA,k);
    qB.copy(g.quaternion).invert();
    vB.copy(c.p).sub(g.position).applyQuaternion(qB).divideScalar(r.w.size);
    s.g.position.lerp(vB,k);
    s.g.quaternion.slerp(qB.multiply(qA.setFromAxisAngle(vC.set(0,1,0),c.yaw)),k)
  }
  s.g.updateMatrixWorld(true);
  if(k){
    // the head looks where FOLK wants it to
    g.getWorldQuaternion(qD);
    A.Neck.getWorldQuaternion(qE);
    qA.copy(qD).multiply(W.Head); // wanted
    A.Head.getWorldQuaternion(qB);
    qB.slerp(qA,see*k);
    A.Head.quaternion.copy(qE.invert().multiply(qB))
  }
  const u=r.u.uMood.value,f=!r.far;
  if(hello){
    s.back=(s.back||new T.Quaternion).setFromAxisAngle(vA.set(0,1,0),-c.yaw);
    wave(s,hello,clock);
    s.g.updateMatrixWorld(true)
  }
  if(f)clear(s,r.w.id,c.pose=='sleep');
  s.knees=mix(s.knees||0,c.pose=='floor'?1:0,Math.min(1,dt*5));
  if(s.knees>.02)onKnees(s,s.knees);
  if(f){
    for(const q of s.curl)q.b.quaternion.copy(q.q).multiply(qA.setFromAxisAngle(q.x,Math.max(0,r.a['g'+q.e]-.1)*q.k*(1-k)));
    qA.setFromEuler(eul.set(-u.z,u.y,0)).premultiply(s.headIn).multiply(s.headB);
    for(const e of s.eye)e.b.quaternion.copy(qA).multiply(e.q);
    mouth(s.body,r.u.uFeel.value,u.x,u.w,clock+c.i,Math.min(1,dt*20),.24)
  }
  s.g.updateMatrixWorld(true);
  // the gear, and what they hold, go where the bones went
  for(const[n,b,m]of s.pins){
    const j=J[n];
    j.parent.updateWorldMatrix(true,false);
    m2.copy(j.parent.matrixWorld).invert().multiply(m1.multiplyMatrices(A[b].matrixWorld,m));
    m2.decompose(j.position,j.quaternion,vB)
  }
}

/* ---- loading and tidying ---- */
// something small with the same look, so the effect is ready before the first person walks in
function spare(){
  const g=new T.BufferGeometry,A=(k,n,v=0)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n).fill(v),n));
  A('position',3);A('normal',3,.5);A('uv',2);A('skinIndex',4);A('skinWeight',4,.25);A('color',3,1);A('mk',3);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=Array.from({length:8},()=>new T.BufferAttribute(new Float32Array(9),3));
  const o=new T.SkinnedMesh(g,paint(white,flat));
  o.bind(new T.Skeleton([new T.Bone]),new T.Matrix4);
  o.receiveShadow=true;
  o.frustumCulled=false;
  return[o]
}
// gives the graphics card its memory back when nobody is on screen. It all comes back by itself
function away(){for(const id in all){const a=all[id];if(a.ready&&!a.H.suit&&SEX[id]){a.geo.dispose();for(const p of a.pics)p&&p.dispose()}}}
return{SUITED,gone,
  // is a file, or a picture in one, still on its way?
  get busy(){return Object.keys(src).some(n=>!src[n].bad&&(n=='moves'?!clips:!(all[n]&&(all[n].ready||all[n].bad))))},
  paint,picture,bytes,sex:id=>all[id].sex,
  dome:id=>DOME[all[id].sex],get,rig,pose,got,moves,spare,away,place,depth,dress,wear,follow}
})();
