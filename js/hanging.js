/* What grows on the Hanging Gardens: coral trees, tables, mounds and pillars, and the weed that pours over every edge.
   Load after models.js. One global: HANGKIT. js/babylon.js says where each one stands, js/game/babylon.js draws them.
   HANGKIT.L[kind] = {mk(k,low), sway, r}. Each is made twice: with every leaf for close by, and a light one for further off.
   They are nearly white, because each gets its own colour where it is planted. One unit is a metre at size 1. */
const HANGKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS;
const grey=v=>new T.Color(v,v,v);
// a leaf from its foot along +y, bending to +z. n: how many pieces long
function leaf(L,w,bend,n=2,tip=.05){
  const p=[],u=[],ix=[];
  for(let i=0;i<=n;i++){
    const t=i/n,W=w*(S(Math.min(1,t*.85+.13)*PI)*.95+tip)*.5;
    for(const e of[-1,1]){
      p.push(e*W,L*t*(1-bend*t*.25),L*bend*t*t*.6);
      u.push(e*.5+.5,t)
    }
    if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g
}
// a rounded lump, a little uneven
function lump(r,seed,a,b,flat=1){
  const g=new T.SphereGeometry(r,a,b),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,f=1+.13*S(x*4+seed)*S(z*4.4+seed*2)+.09*S(y*5+seed*3+x*3);
    p.setXYZ(i,x*r*f,y*r*f*flat,z*r*f)
  }
  g.computeVertexNormals();
  return g
}
// a plate of table coral with a wavy rim, its top at y 0
function plate(r,seed,seg){
  const g=new T.LatheGeometry([[r*.12,-r*.3],[r*.5,-r*.13],[r*.97,-r*.02],[r,.02],[r*.93,.05],[r*.45,-.01],[0,-.03]].map(q=>new T.Vector2(...q)),seg),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i)),q=Math.hypot(p.getX(i),p.getZ(i))/r,f=1+q*(.12*S(a*3+seed)+.07*S(a*7+seed*2));
    p.setXYZ(i,p.getX(i)*f,p.getY(i)+q*q*.09*r*S(a*4+seed),p.getZ(i)*f)
  }
  g.computeVertexNormals();
  return g
}
// a spread of twigs that rise from one point and end nearly level, as staghorn does: thin arms outwards, fingers standing up on them
function twigs(k,x,y,z,r,seed,low){
  const n=low?7:11;
  k.add(low?new T.ConeGeometry(r*.95,r*.4,9,1,true).rotateX(PI).translate(0,-r*.16,0):plate(r*.86,seed,14),(a,b,c)=>grey(.72+.4*Math.pow(Math.hypot(a,c||0)/r,2)),.05,k.m(x,y+r*.24,z,.1*S(seed*2),seed,.1*C(seed*3)),10);
  for(let i=0;i<n;i++){
    const a=i*TAU/n+hash(i,seed)*.6,l=r*(.8+.45*hash(seed,i)),X=x+S(a)*l,Z=z+C(a)*l,Y=y+r*(.3+.22*hash(i,seed+3));
    k.dk=10;
    if(low)k.add(new T.ConeGeometry(.11*r+.03,r*.55,4,1,true),grey(1.15),.08,k.m(x+S(a)*l*.7,Y+.1*r,z+C(a)*l*.7,.35*C(a),0,-.35*S(a)),10);
    else{
      k.st([x,y-.03,z],[X,Y,Z],.034,grey(.8),4);
      for(let j=0;j<5;j++){
        const t=.38+j*.155,b=a+(j%2?.55:-.55),h=r*(.3+.22*hash(i+j,seed)),o=.1*r;
        const p=[x+(X-x)*t,y+(Y-y)*t,z+(Z-z)*t],q=[p[0]+S(b)*o*1.6,p[1]+h,p[2]+C(b)*o*1.6];
        k.st(p,q,.026,(u,v)=>grey(1+.35*Math.max(0,v)),4);
        k.add(new T.SphereGeometry(.04,5,3),grey(1.5),.25,k.m(...q),10)
      }
    }
    k.dk=undefined
  }
}
const fingers=(k,low,pot)=>{
    const n=low?5:9;
    for(let i=0;i<n;i++){
      const a=i*2.4,q=i?pot?.16+.035*i:.32+.13*i:0,h=(i?5.4-.42*i:6.4)*(.85+.3*hash(i,3)),w=(pot?.23:.34)-.012*i,m=low?4:9,seg=low?6:11,b0=pot?i?.5+.1*i:0:.35+.3*hash(i,4),lx=S(a)*b0,lz=C(a)*b0,p=[];
      for(let j=0;j<=m;j++){const t=j/m;p.push([w*(.72+.34*S(Math.min(1,t*1.06)*PI*.93)+.1*S(t*17+i)),h*t])}
      p.push([w*.4,h+w*.5],[0,h+w*.66]);
      const g=new T.LatheGeometry(p.map(e=>new T.Vector2(...e)),seg),P=g.attributes.position;
      for(let v=0;v<P.count;v++){const y=P.getY(v)/h,b=1+.09*S(Math.atan2(P.getX(v),P.getZ(v))*4+y*11+i);P.setXYZ(v,P.getX(v)*b+lx*y*y*2,P.getY(v),P.getZ(v)*b+lz*y*y*2)}
      g.computeVertexNormals();
      k.add(g,(x,y)=>grey(.55+.6*y/h),.05,k.m(S(a)*q,-.15,C(a)*q),10);
      if(!low)for(let j=0;j<26;j++){const y=.2+.78*(j+.5)/26,b=j*2.4,r=w*1.02;k.add(new T.ConeGeometry(.04,.08,5,1,true),grey(1.35),.14,k.m(S(a)*q+lx*y*y*2+S(b)*r,h*y-.15,C(a)*q+lz*y*y*2+C(b)*r,C(b)*1.3,0,-S(b)*1.3),10)}
    }
  };
const L={
  // a curtain of weed over an edge: its top is at 0, it hangs about 5 down and out along +z
  drape:{sway:.0035,r:3,mk(k,low){
    const n=low?8:11;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(3.3/n)+(hash(i,3)-.5)*.2,l=2.6+hash(i,2)*2.9,z=.12+hash(i,6)*.22,q=i*1.7,c=grey(.72+hash(i,9)*.5);
      if(low){
        // one zigzag ribbon that reads as a strand of leaves from further off
        const p=[],u=[],ix=[],m=7;
        for(let j=0;j<=m;j++){
          const t=j/m,w=(j%2?.3:.11)*(1-t*.45),y=.12-l*t,o=z+.35*S(Math.min(1,t*5)*PI/2)+.06*S(j+q);
          p.push(x-w,y,o,x+w,y-.06,o+.06*(j%2?1:-1));
          u.push(0,1-t,1,1-t);
          if(j)ix.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1)
        }
        const g=new T.BufferGeometry;
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
        g.setIndex(ix);
        g.computeVertexNormals();
        k.add(g,c,.03,null,19);
        continue
      }
      const at=t=>[x+.07*S(t*7+q),.14-l*t,z+.33*S(Math.min(1,t*5)*PI/2)+.05*S(t*9+q)];
      k.pipe([[x,.1,-.35],at(0),at(.1),at(.4),at(.7),at(1)],.017,'#8d8f55');
      const m=Math.round(l*5.2);
      for(let j=0;j<m;j++){
        const t=(j+.4)/m,[X,Y,Z]=at(t);
        k.add(leaf(.44*(1-t*.45),.21*(1-t*.35),.7,2),c,.03,k.m(X,Y,Z,1.9+S(j*2.1)*.35,j*2.4+q),19)
      }
      // a small flower here and there
      if(i%3==1)for(let j=0;j<4;j++){const[X,Y,Z]=at(.25+j*.21);for(let e=0;e<5;e++)k.add(leaf(.13,.1,.3,1),'#ffffff',.18,k.m(X,Y,Z+.1,1.1,e*1.257),10)}
    }
  }},
  // long glowing strings with a bead at every step, for the dark places
  beads:{sway:.004,r:2.4,mk(k,low){
    const n=low?5:9;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(2.6/n),l=1.8+hash(i,4)*3,z=.1+hash(i,8)*.4,m=Math.round(l*(low?1.4:3.4));
      k.st([x,.1,z],[x,-l,z+.08],.011,'#7d8a6a',3);
      for(let j=1;j<=m;j++)k.add(new T.SphereGeometry(.055+.03*hash(i,j),low?5:8,low?3:6),'#ffffff',.75,k.m(x,-l*j/m,z+.08*j/m),0)
    }
  }},
  // a coral tree: a bent trunk that forks into a wide crown, with a layered fan of fine twigs on every tip
  tree:{r:3,mk(k,low){
    const tip=[];
    const fork=(p,d,l,r,n,s)=>{
      const q=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l];
      k.dk=10;
      k.st(p,q,r*.85,grey(.62+.12*(2-n)),low?5:8);
      k.dk=undefined;
      if(!n){tip.push([q,s]);return}
      const m=n==2?4:2;
      for(let i=0;i<m;i++){
        const a=s*2.4+i*TAU/m+hash(s,i)*.7,o=.95+.35*hash(i,s),v=[d[0]*.5+S(a)*o,d[1]*.4+.32+.3*hash(s+i,3),d[2]*.5+C(a)*o],e=Math.hypot(...v);
        fork(q,v.map(t=>t/e),l*(.66+.2*hash(s,i+4)),r*.62,n-1,s*2+i+1)
      }
    };
    fork([0,-.2,0],[.12,.98,.08],1.35,.17,2,1);
    tip.forEach(([q,s])=>twigs(k,q[0],q[1],q[2],.62+.3*hash(s,5),s,low))
  }},
  // three tiers of twigs and blossom, for the great tree on top
  bloom:{r:2,mk(k,low){
    [[0,.3,0,1.25,1],[.75,-.15,.5,1,2],[-.7,-.05,.55,.95,3],[.05,-.3,-.85,1.05,4]].slice(0,low?3:4).forEach(([x,y,z,r,s])=>{
      twigs(k,x,y,z,r,s,low);
      const n=low?11:26;
      for(let j=0;j<n;j++){
        const a=j*2.4,q=Math.sqrt((j+.5)/n)*r*1.02,X=x+S(a)*q,Y=y+.3*r-.1*q+.12*hash(j,s),Z=z+C(a)*q;
        if(low)k.add(leaf(.85,.8,.3,1),grey(1.25),.16,k.m(X,Y,Z,.9,a),10);
        else for(let e=0;e<5;e++)k.add(leaf(.2,.15,.45,1),grey(1.25),.16,k.m(X,Y,Z,.95,a+e*1.257),10)
      }
    })
  }},
  // three tables of coral, one over the other
  plate:{r:2.2,mk(k,low){
    const n=low?11:26;
    k.dk=10;
    k.st([0,-.2,0],[.05,1.35,0],.2,grey(.55),low?5:9);
    k.st([.03,.5,0],[.62,.85,.3],.11,grey(.55),low?4:7);
    k.st([.03,.3,0],[-.55,.55,-.42],.11,grey(.55),low?4:7);
    k.dk=undefined;
    [[.05,1.4,0,1.35,1],[.75,.93,.36,.86,2],[-.68,.62,-.5,.92,3]].forEach(([x,y,z,r,s])=>{
      k.add(plate(r,s,n),(a,b,c)=>grey(.6+.62*Math.pow(Math.hypot(a,c||0)/r,3)),.05,k.m(x,y,z,.06*S(s*2),s,.06*C(s*3)),10);
      if(!low)for(let i=0;i<46;i++){const a=i*2.4,q=Math.sqrt((i+.5)/46)*r*.93;k.add(new T.ConeGeometry(.045,.15,4,1,true),grey(1.2),.08,k.m(x+S(a)*q,y+.07,z+C(a)*q),10)}
    })
  }},
  // a mound of fingers
  stag:{r:1.2,mk(k,low){
    const n=low?13:40;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,a=i*2.4,e=Math.sqrt(t),l=(.95-.35*t)*(.8+.4*hash(i,2)),dx=S(a)*e*.95,dz=C(a)*e*.95,p=[S(a)*e*.34,-.06,C(a)*e*.34],q=[p[0]+dx*l*.8,p[1]+l,p[2]+dz*l*.8];
      k.dk=10;
      k.st(p,q,low?.1:.062,(x,y)=>grey(.7+.5*y),low?4:6);
      k.dk=undefined;
      low?k.add(new T.OctahedronGeometry(.14),grey(1.4),.2,k.m(...q),10):k.add(new T.SphereGeometry(.075,7,5),grey(1.4),.2,k.m(...q),10);
      if(!low&&i%2){const m=p.map((v,j)=>v+(q[j]-v)*.55),b=a+1.3;k.dk=10;k.st(m,[m[0]+S(b)*.2,m[1]+.2,m[2]+C(b)*.2],.04,grey(1),5);k.dk=undefined}
    }
  }},
  brain:{r:1,mk(k,low){k.add(lump(.8,2,low?10:26,low?6:16,.78),(x,y)=>grey(.75+.35*Math.max(0,y)),.03,k.m(0,.3,0),9);if(!low)k.add(lump(.42,5,18,11,.8),(x,y)=>grey(.75+.35*Math.max(0,y)),.03,k.m(.78,.12,.34),9)}},
  // tall vases of sponge
  vase:{r:1.1,mk(k,low){
    for(let i=0;i<(low?4:7);i++){
      const a=i*2.4,r=.1+i*.085,h=.7+hash(i,3)*1.05,w=.13+hash(i,5)*.1;
      k.add(new T.LatheGeometry([[w*.55,-.1],[w*.8,h*.35],[w*1.05,h*.8],[w*1.2,h],[w*.92,h+.02],[w*.7,h*.7],[0,h*.55]].map(q=>new T.Vector2(...q)),low?7:14),(x,y)=>grey(.6+.6*y/h),.06,k.m(S(a)*r,0,C(a)*r,C(a)*.22,0,-S(a)*.22),10)
    }
  }},
  // a sea fan, flat, facing +z
  fan:{r:1.6,sway:.004,mk(k,low){
    const f=(x,y,a,l,d)=>{
      const X=x+S(a)*l,Y=y+C(a)*l;
      k.dk=10;
      k.st([x,y,.05*S(x*3)],[X,Y,.05*S(X*3)],.014+.013*d,grey(.75+.15*(3-d)),d>1&&!low?5:3);
      k.dk=undefined;
      if(d)for(const e of low&&d<2?[-.4,.4]:[-.52,0,.52])f(X,Y,a+e*(.85+hash(d,e)*.3),l*.74,d-1)
    };
    for(const a of low?[-.45,.45]:[-.5,0,.5])f(0,-.05,a,.62,low?2:3)
  }},
  // broad leaves in a tuft, to fill the gaps
  tuft:{r:1,sway:.02,mk(k,low){const n=low?9:20;for(let i=0;i<n;i++){const a=i*2.4,l=.75+hash(i,1)*.65;k.add(leaf(l,low?.32:.2,.95,low?2:4),grey(.75+hash(i,2)*.45),.02,k.m(S(a)*.08,-.05,C(a)*.08,.2+hash(i,3)*.55,a),19)}}},
  // pillar coral: a group of tall fingers, each a little bent, furry with small polyps
  pillar:{r:4,mk:(k,low)=>fingers(k,low)},
  // the same for a pot: its fingers start close together and lean out over the rim
  cactus:{r:4,mk:(k,low)=>fingers(k,low,1)},
  // a stand of tall kelp
  kelp:{r:4,sway:.003,mk(k,low){
    const n=low?5:8;
    for(let i=0;i<n;i++){
      const a=i*2.4,q=.25+.16*i,x=S(a)*q,z=C(a)*q,h=5+hash(i,6)*4.5,m=low?6:17,c=grey(.72+hash(i,7)*.5),at=t=>[x+.35*S(t*4+i*2)*t,h*t-.1,z+.35*C(t*3.4+i)*t];
      if(!low)k.pipe([at(0),at(.3),at(.6),at(1)],.022,'#8d8f55');
      for(let j=0;j<m;j++){const t=(j+.6)/m,[X,Y,Z]=at(t);k.add(leaf(low?1.9:1.05*(1.15-t*.5),low?.6:.24,.9,low?2:3),c,.03,k.m(X,Y,Z,1.05-t*.55,j*2.4+i),19)}
    }
  }}
};
return{L,leaf,lump}
})();
