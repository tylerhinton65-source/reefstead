/* ---------- Coral gardens ---------- */
// A few places in the home reef where coral grows thick: big rocks in the middle, table and tree corals over them, plates,
// pillars and tubes around, small things at the edge. Between them the sand and grass stay calm. The single corals in
// reef.js were thinned out to pay for this. Where they are: GARDENS in reef.js. Everything here is ordinary decor: a base built over it hides it.
const CORALKIT={}; // the coral models [g: far, hi: near], also for oases.js
// a tapering limb along a curve
const taper=(k,pts,a,b,seg,sides,c,kind=10)=>{
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,1,sides),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
    const t=Math.floor(i/(sides+1))/seg,r=mix(a,b,t)*(t>.99?.35:1)-1;
    p.setXYZ(i,p.getX(i)+n.getX(i)*r,p.getY(i)+n.getY(i)*r,p.getZ(i)+n.getZ(i)*r)
  }
  k.add(g,c,.05,null,kind)
};
{
  const W=new T.Color('#ffffff'),q=new T.Color,S=Math.sin,C=Math.cos;
  // shade: dark and cool at the foot, pale at the growing tips. The colour of each coral is put over it
  const shade=(t,tip=1)=>q.setRGB(.42,.4,.48).lerp(W,ss(0,.8,t)).multiplyScalar(1+.5*ss(.82,1,t)*tip);
  const make=f=>{const k=new Kit;k.dk=10;f(k);return weld(k.geo())};
  const limb=taper;
  // staghorn thicket: arms that fork and all reach for the light
  const thicket=hi=>make(k=>{
    const grow=(p,a,tilt,l,w,d,sd)=>{
      const e=[p[0]+S(a)*S(tilt)*l,p[1]+C(tilt)*l,p[2]+C(a)*S(tilt)*l],m=[(p[0]+e[0])/2+S(a)*l*.07,(p[1]+e[1])/2-l*.05,(p[2]+e[2])/2+C(a)*l*.07];
      limb(k,[p,m,e],w,w*.62,hi?5:2,hi?6:3,(x,y)=>shade(y/2.1));
      if(!d)return;
      const n=d>1?3:2;
      for(let i=0;i<n;i++)grow(e,a+(i-(n-1)/2)*1.5+hash(sd,i)*.7,tilt*(.45+hash(i,sd+3)*.6),l*(.62+.2*hash(sd,i+7)),w*.68,d-1,sd*3+i+1)
    };
    const n=hi?8:6;
    for(let i=0;i<n;i++)grow([S(i*2.4)*.18,-.1,C(i*2.4)*.18],i*2.4,.35+.5*hash(i,2),.72+.3*hash(i,4),.105,hi?2:1,i+1)
  });
  // rose coral: thin ruffled plates curling out of a middle, like a cabbage
  const rose=hi=>make(k=>{
    const n=hi?17:9;
    for(let i=0;i<n;i++){
      const a=i*2.4,t=i/n,L=.42+.75*t,lean=.25+1.05*t,w=.55+.55*t;
      CREATURES.sheet(k,hi?12:4,hi?6:2,(u,v)=>{
        const e=(u-.5)*2,o=.06+L*v,b=a+e*w*(.6+.4*v),ruf=S(e*9+i*2)*.075*v*v*(.6+t),up=o*C(lean*(.55+.45*v))+ruf-Math.abs(e)*.1*v;
        const out=.05+.12*t+o*S(lean*(.55+.45*v))+ruf*.4;
        return[S(b)*out,up*.95-.04,C(b)*out]
      },(u,v)=>shade(v*.98+.04).clone(),10)
    }
  });
  // pillar corals: fat velvety fingers of all heights
  const pillars=hi=>make(k=>{
    const n=hi?11:8;
    for(let i=0;i<n;i++){
      const a=i*2.4,r=Math.sqrt(i/n)*.8,h=(1.9-r*1.1)*(.65+hash(i,8)*.6),w=.15+.07*hash(i,9);
      const g=new T.LatheGeometry([[w*.8,-.2],[w*.86,h*.25],[w*1.08,h*.6],[w,h*.85],[w*.66,h*.97],[0,h*1.02]].map(p=>new T.Vector2(...p)),hi?14:6);
      k.add(g,(x,y)=>shade(y/1.7,.4),.04,k.m(S(a)*r,0,C(a)*r,C(a)*r*.32,0,-S(a)*r*.32),10)
    }
  });
  // tree coral: a soft pale trunk with puffs of tiny flowers
  const tree=hi=>make(k=>{
    const pale=(x,y)=>q.setRGB(.95,.86,.84).multiplyScalar(.55+.4*Math.min(1,y));
    limb(k,[[0,-.15,0],[.08,.6,.05],[-.04,1.25,.02],[.05,1.9,0]],.17,.06,hi?8:4,hi?8:5,pale);
    for(let i=0;i<(hi?11:7);i++){
      const a=i*2.4,y=.55+i*(hi?.125:.2),l=.75-.035*i,e=[S(a)*l,y+.38,C(a)*l],m=[S(a)*l*.55,y+.1,C(a)*l*.55];
      limb(k,[[0,y,0],m,e],.06,.03,hi?4:2,hi?5:3,pale);
      const puffs=hi?13:2;
      for(let j=0;j<puffs;j++){
        const b=j*2.4+i,d=hi?.072*Math.sqrt(j):.08*j,s=(hi?.062+.03*hash(j,i):.2)*(1-.035*i);
        k.add(new T.SphereGeometry(s,hi?8:6,hi?6:5),(x,y)=>shade(.62+y/s*.38),.1,k.m(e[0]+S(b)*d,e[1]+(hi?.13-d*.32:.04+j*.05),e[2]+C(b)*d),20)
      }
    }
  });
  // table coral: wide flat crowns on a stem, their tops full of little knobs
  const table=hi=>make(k=>{
    for(const[x,y,z,r]of[[0,1.15,0,1.55],[.85,1.75,.35,1],[-.75,.7,.6,.85]]){
      limb(k,[[x*.45,-.2,z*.45],[x*.6,y*.5,z*.6],[x,y,z]],.26,.2,3,hi?9:5,(X,Y)=>shade(Y*.3));
      const n=hi?36:14,g=new T.LatheGeometry([[0,-.14],[r*.5,-.07],[r*.84,.03],[r,.12],[r*.98,.18],[r*.6,.12],[0,.06]].map(p=>new T.Vector2(...p)),n),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const X=p.getX(i),Z=p.getZ(i),a=Math.atan2(X,Z),d=Math.hypot(X,Z)/r,f=1+d*(.09*S(a*5+x)+.05*S(a*11+y));
        p.setXYZ(i,X*f,p.getY(i)+d*d*.09*S(a*4+z*4),Z*f)
      }
      g.computeVertexNormals();
      k.add(g,(X,Y,Z)=>shade(Y<.0?.25:.45+.55*ss(.55,1,Math.hypot(X,Z)/r)),.05,k.m(x,y,z),10);
      if(hi)for(let i=0;i<54;i++){
        const t=Math.sqrt(i/54)*r*.9;
        k.add(new T.ConeGeometry(.05,.1,6),(X,Y)=>shade(.85+Y*3),.12,k.m(x+S(i*2.4)*t,y+.14,z+C(i*2.4)*t),10)
      }
    }
  });
  const kinds={thicket,rose,pillars,tree,table};
  const G=CORALKIT;
  for(const k in kinds)G[k]={g:kinds[k](0),hi:kinds[k](1),mat:k=='rose'?mFarm:mRock};
  // from reef.js: staghorn, tubes, fans, brains
  ['stag','tubes','fan','brain'].forEach((k,i)=>G[k]={g:CORALS[i][0],hi:CORALS[i][1],mat:mRock});
  const rocks=decor.find(d=>d.rock).im.geometry;
  // what grows where: kind, how many, from and to (0 the middle, 1 the edge), size from, to, 1: in the colour that stands out
  const PLAN=[
    ['table',5,.2,.55,.9,1.5],['thicket',10,.25,.8,.8,1.35],['tree',7,.3,.85,.9,1.5,1],['pillars',7,.35,.85,.8,1.4],
    ['rose',16,.35,1,.55,1.15],['brain',7,.45,1,.5,1],['fan',5,.3,.8,.9,1.4,1],['tubes',6,.5,1.05,.6,1.05],['stag',6,.8,1.15,.4,.7]
  ];
  GARDENS.forEach((o,n)=>{
    const r=(a,b)=>hash(a*1.7+n*13.1,b*2.3+n*5.7);
    const put=(g,hi,mat,L,cast,see,rock)=>{
      if(!L.length)return;
      const im=new T.InstancedMesh(g,mat,L.length),b=new T.Box3;
      g.computeBoundingSphere();
      L.forEach((p,i)=>{im.setColorAt(i,p.c);b.expandByPoint(va0.set(p.x,p.y,p.z))});
      im.boundingSphere=b.getBoundingSphere(new T.Sphere);
      im.boundingSphere.radius+=(g.boundingSphere.radius+g.boundingSphere.center.length())*Math.max(...L.map(p=>p.s));
      im.castShadow=!!cast;
      im.receiveShadow=true;
      scene.add(im);
      let near=null;
      if(hi){
        near=new T.InstancedMesh(hi,mat,L.length);
        near.instanceColor=im.instanceColor;
        near.instanceMatrix=im.instanceMatrix;
        near.boundingSphere=im.boundingSphere;
        near.receiveShadow=true;
        near.visible=false;
        scene.add(near)
      }
      const d={im,L,see,hi:near};
      if(rock)d.rock=1;
      decor.push(d)
    };
    // the middle: a low ridge of rocks. rocklife.js covers them with small corals
    const turn=r(1,1)*6.3,R=[[0,0,3.3],[.38,.1,2.4],[-.36,-.08,2.7],[.1,-.4,1.7],[-.15,.42,1.9]].map(([a,b,s],i)=>{
      const x=o.x+(a*C(turn)+b*S(turn))*o.r,z=o.z+(b*C(turn)-a*S(turn))*o.r;
      return{x,z,y:H(x,z)-s*.12,s:s*(.85+.3*r(i,2)),r:r(i,3)*6.3,c:col(['#8b9c9e','#74888d','#9ba6a0'][i%3])}
    });
    put(rocks,null,mRock,R,1,260,1);
    const all=R.map(p=>[p.x,p.z,p.s*.8]);
    PLAN.forEach(([k,count,a,b,s0,s1,pop],j)=>{
      const L=[],want=Math.round(count*o.r/11*(coarse?.6:1));
      for(let i=0;i<want*8&&L.length<want;i++){
        const d=mix(a,b,Math.sqrt(r(i,j+20)))*o.r,q=r(i,j+40)*6.283,x=o.x+S(q)*d,z=o.z+C(q)*d,s=mix(s0,s1,r(i,j+60)),room=s*(k=='table'?1.15:k=='stag'||k=='fan'?.5:.7);
        if(all.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+room*.8))continue;
        const y=H(x,z);
        if(Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.3)continue;
        all.push([x,z,room]);
        const c=col(pop&&r(i,j+90)<.75?o.pop:o.c[Math.floor(r(i,j+70)*o.c.length)]);
        L.push({x,y,z,s,r:r(i,j+80)*6.3,c:c.offsetHSL((r(i,j+81)-.5)*.03,0,(r(i,j+82)-.5)*.08)})
      }
      put(G[k].g,G[k].hi,G[k].mat,L,k!='fan'&&k!='stag',k=='stag'?120:230)
    })
  })
}
