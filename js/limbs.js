/* Your own leg in the opening at the office: slacks and a shoe, for kicking. There were arms and hands as well, and they never looked
   right (Tyler, Dec 31 2026), so kicks do everything now. Load after models.js. One global: LIMBS.
   The leg is three stiff pieces that a hip and a foot pull into place: pose(root, end, turn of the foot, bend, up). */
const LIMBS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const SLACKS='#3a4352',SHOE='#4a2f20';
// cloth or skin around the z axis, from [z, half width, half height] on, with folds
function tube(k,rings,c,kd,fold=0,seed=0){
  const m=28,n=(rings.length-1)*6,p=[],id=[];
  for(let i=0;i<=n;i++){
    const u=i/6,a=Math.min(rings.length-2,Math.floor(u)),t=ss(0,1,u-a),[z0,x0,y0]=rings[a],[z1,x1,y1]=rings[a+1],z=mix(z0,z1,u-a);
    for(let j=0;j<m;j++){
      const g=j/m*TAU,f=1+fold*(S(z*150+C(g+seed)*2.2+seed)*.6+S(z*83+S(g*2+seed)*1.7)*.5+.4*S(g*3+z*40));
      p.push(C(g)*mix(x0,x1,t)*f,S(g)*mix(y0,y1,t)*f,z)
    }
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;id.push(a,b,a+m,b,b+m,a+m)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(id);
  g.computeVertexNormals();
  k.add(g,c,0,null,kd)
}
// every piece starts at its own joint and points to +z
const LEG=[.45,.43]; // upper and lower
const PIECES={
  thigh:()=>k=>tube(k,[[-.12,.03,.03],[-.1,.095,.1],[.05,.098,.103],[.2,.086,.09],[.38,.073,.076],[.45,.07,.073],[.5,.055,.058],[.51,.01,.01]],SLACKS,17,.012,1),
  shin:()=>k=>{
    tube(k,[[-.05,.05,.05],[-.02,.069,.071],[.1,.068,.071],[.25,.062,.065],[.38,.061,.066],[.41,.063,.068]],SLACKS,17,.014,3);
    tube(k,[[.38,.036,.04],[.45,.036,.042]],'#b8492f',17) // red socks: the only rule you ever broke
  },
  // ankle at the start, sole towards +z, toes to +y
  shoe:()=>k=>{
    const L=[[-.075,.026,.05],[-.06,.036,.066],[-.01,.0385,.075],[.05,.041,.06],[.11,.0485,.046],[.16,.046,.036],[.19,.034,.028],[.205,.012,.018]];
    const p=[],id=[],m=20,n=(L.length-1)*5;
    for(let i=0;i<=n;i++){
      const u=i/5,a=Math.min(L.length-2,Math.floor(u)),t=u-a,e=ss(0,1,t),y=mix(L[a][0],L[a+1][0],t),w=mix(L[a][1],L[a+1][1],e),h=mix(L[a][2],L[a+1][2],e);
      for(let j=0;j<m;j++){const g=j/m*TAU,c=C(g),s=S(g);p.push(Math.sign(c)*Math.pow(Math.abs(c),.8)*w,y,.075-h*.5+s*h*.5)}
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;id.push(a,a+m,b,b,a+m,b+m)}
    for(const[i,f]of[[0,1],[n,0]])for(let j=1;j<m-1;j++)id.push(i*m,i*m+(f?j:j+1),i*m+(f?j+1:j));
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(id);
    g.computeVertexNormals();
    k.add(g,SHOE,0,null,21);
    const sole=new T.Shape;
    sole.absellipse(0,.118,.053,.092,0,PI);sole.lineTo(-.036,.03);sole.absellipse(0,-.04,.04,.04,PI,TAU);sole.closePath();
    k.add(new T.ExtrudeGeometry(sole,{depth:.018,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:16}),'#1d1613',0,k.m(0,0,.072),18);
    k.bx(.07,.055,.016,0,-.045,.094,'#1d1613',0,0,0,0,18);
    for(let i=0;i<4;i++)k.st([-.017,.03+i*.017,.013+i*.0062],[.017,.036+i*.017,.013+i*.0062],.0028,'#20150e',6)
  }
};
const X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3,E=new T.Vector3,D=new T.Vector3,Q=new T.Matrix4;
// a piece from a to b, its +y towards `up`
function lay(o,a,b,up){
  Z.subVectors(b,a).normalize();
  X.crossVectors(up,Z).normalize();
  Y.crossVectors(Z,X);
  o.position.copy(a);
  o.quaternion.setFromRotationMatrix(Q.makeBasis(X,Y,Z))
}
function limb(mesh,names,s,len){
  const g=new T.Group,[a,b,c]=names.map(n=>{const k=new MODELS.Kit;k.indoor=true;PIECES[n](s)(k);const o=mesh(k);o.frustumCulled=false;g.add(o);return o});
  const to=new T.Vector3,W=new T.Vector3;
  g.visible=false;
  g.tip=c;
  // root: shoulder or hip. end: wrist or ankle, with the turn of the hand in q. bend: which way the elbow or knee points
  g.pose=(root,end,q,bend,up)=>{
    to.subVectors(end,root);
    const d=Math.min(to.length(),len[0]+len[1]-.004),x=(d*d+len[0]*len[0]-len[1]*len[1])/(2*d),h=Math.sqrt(Math.max(0,len[0]*len[0]-x*x));
    to.normalize();
    D.copy(bend).addScaledVector(to,-bend.dot(to)).normalize();
    E.copy(root).addScaledVector(to,x).addScaledVector(D,h);
    W.copy(root).addScaledVector(to,d);
    lay(a,root,E,up);
    lay(b,E,W,up);
    g.tip.position.copy(W);
    g.tip.quaternion.copy(q)
  };
  return g
}
const leg=mesh=>limb(mesh,['thigh','shin','shoe'],1,LEG);

/* ---- the kick ---- body(mesh) keeps the leg out of sight until there is something to do. Everything is in the room's own space.
   step(dt,me) wants where your eyes are and where they look: me.x y z yaw. kick(point,hit): your foot goes there, hit() is the moment it lands.
   wear(leg) puts on a real one (js/sleeves.js). nod: how much your head moves with it */
const body=mesh=>{
  const g=new T.Group;
  let lg=leg(mesh),c=null,real=false;
  g.add(lg);
  const f=new T.Vector3,r=new T.Vector3,root=new T.Vector3,end=new T.Vector3,bend=new T.Vector3,dir=new T.Vector3,UPW=new T.Vector3(0,1,0),q=new T.Quaternion;
  const b={g,nod:0,get real(){return real},wear:foot=>{
    g.remove(lg);
    lg=foot;
    lg.visible=false;
    g.add(foot);
    real=true
  }};
  b.reset=()=>{c=null;b.nod=0;lg.visible=false};
  b.kick=(p,hit)=>{if(c)return false;c={p:new T.Vector3(...p),t:0,on:hit};return true};
  b.step=(dt,me)=>{
    let nod=0;
    lg.visible=!!c;
    if(c){ // knee up, out, and back
      const t0=c.t;
      c.t+=dt;
      f.set(-S(me.yaw),0,-C(me.yaw));
      r.set(C(me.yaw),0,-S(me.yaw));
      dir.set(c.p.x-me.x,0,c.p.z-me.z);
      const d=dir.length();
      dir.normalize();
      root.set(me.x,me.y-.7,me.z).addScaledVector(r,.1);
      const low=new T.Vector3(me.x,.12,me.z).addScaledVector(r,.12).addScaledVector(f,.05),up1=root.clone().addScaledVector(dir,.36).setY(Math.min(c.p.y+.05,me.y-.78)),at=new T.Vector3(c.p.x,c.p.y,c.p.z).addScaledVector(dir,-.09).addScaledVector(r,.04);
      const x=ss(0,.17,c.t),y=ss(.17,.28,c.t),z=ss(.38,.66,c.t);
      end.lerpVectors(low,up1,x).lerp(at,y*(1-z)).lerp(low,z);
      dir.y=mix(-.75,.12,y*(1-z));
      dir.normalize();
      X.crossVectors(UPW,dir).normalize();
      Y.crossVectors(dir,X);
      q.setFromRotationMatrix(Q.makeBasis(X,Y,dir));
      bend.copy(UPW).addScaledVector(f,.35);
      lg.pose(root,end,q,bend,bend);
      nod-=.04*y*(1-z);
      if(d>.86&&c.t<.27&&b.lunge)b.lunge(dir.x*(d-.84)*dt/.2,dir.z*(d-.84)*dt/.2);
      if(t0<.27&&c.t>=.27)c.on();
      if(c.t>.66){c=null;lg.visible=false}
    }
    b.nod+=(nod-b.nod)*Math.min(1,dt*22)
  };
  b.show=(on=true)=>{lg.visible=on}; // to prepare it before it is needed
  return b
};
return{leg,body}
})();
