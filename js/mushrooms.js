'use strict';
// Mushrooms of the Lantern Cave: a bent stalk with a ruffled skirt, a thick wavy cap with bumps that stand up from it,
// and real gills underneath, lit from within. The light comes from below, so the caps stay dark enough to look round.
const MUSHROOMS=(()=>{
  const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
  const hash=(a,b)=>{const s=S(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const tmp=new T.Color;

  // a grid of points turned into a surface; at(u,v) gives a place, u and v run from 0 to 1
  function sheet(nu,nv,at){
    const p=[],ix=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...at(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const a=j*(nu+1)+i,b=a+nu+1;
      ix.push(a,a+1,b,b,a+1,b+1)
    }
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g
  }
  // the colours are worked out per corner, in the order the corners were made
  function paint(k,g,tone,glow,kind){
    let n=0;
    k.add(g,()=>tone(n++),glow,null,kind)
  }
  // both sides of a round sheet meet at u=0 and u=1: share the direction there, or a seam shows
  function seam(g,nu,nv){
    const n=g.attributes.normal;
    for(let j=0;j<=nv;j++){
      const a=j*(nu+1),b=a+nu,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
      n.setXYZ(a,v.x,v.y,v.z);
      n.setXYZ(b,v.x,v.y,v.z)
    }
    return g
  }

  // s = size (the cap is about 1.1 s across), c = colour, id = any number that makes this one different
  function lantern(k,s,c,id){
    const big=s>1,A=new T.Color(c),deep=A.clone().offsetHSL(.045,.05,-.24),pale=A.clone().lerp(new T.Color('#fff6de'),.6);
    const tall=.3+hash(id,1)*.26,lean=(hash(id,2)-.5)*.3,turn=hash(id,3)*TAU,wave=3+Math.floor(hash(id,4)*3),R=.56;
    const nu=big?44:16,nv=big?13:6;
    // the stalk bends a little and comes out straight under the cap
    const mid=t=>{const b=S(t*PI)*.07+lean*t*t*.5;return[S(turn)*b,t*.72,C(turn)*b]},top=mid(1);
    const sr=t=>.07+.075*(1-ss(0,.3,t))+.05*ss(.8,1,t);
    const sn=big?16:8,sm=big?10:5;
    const stalk=seam(sheet(sn,sm,(u,v)=>{
      const m=mid(v*1.12-.12<0?0:v*1.12-.12),a=u*TAU,r=sr(v)*(1+.07*S(a*5+id)*(1-v));
      return[(m[0]+S(a)*r)*s,(v*.86-.12)*s,(m[2]+C(a)*r)*s]
    }),sn,sm);
    paint(k,stalk,n=>{
      const v=Math.floor(n/(sn+1))/sm,u=(n%(sn+1))/sn;
      return tmp.set('#8a93a0').multiplyScalar(.4+.5*v+.16*S(u*TAU*5)).lerp(A,.12+.5*v*v)
    },.16,24);
    const out=(u,r)=>1+.05*S(u*TAU*wave+id)*r*r;
    const drop=(u,r)=>.035*S(u*TAU*(wave+1)+id*2)*r*r*r;
    const at=(u,r,y)=>{const a=u*TAU,q=r*R*out(u,r);return[(top[0]+S(a)*q)*s,(.66+y+drop(u,r))*s,(top[2]+C(a)*q)*s]};
    // cap: from the middle over the top, round a thick lip and a little way in underneath
    const prof=v=>v<.8?[S(v/.8*PI/2)*.985,.06+tall*Math.pow(C(v/.8*PI/2),.85)]:[.93+.07*C((v-.8)/.2*PI*.9),.025+.045*C((v-.8)/.2*PI)];
    // u runs backwards here, so that the outside of the cap is its front
    const cap=seam(sheet(nu,nv,(w,v)=>{
      const[r,y]=prof(v),u=1-w;
      return at(u,r,y+.022*S(u*TAU*13+id)*ss(.3,.75,v)*(1-ss(.8,1,v)))
    }),nu,nv);
    paint(k,cap,n=>{
      const v=Math.floor(n/(nu+1))/nv,u=1-(n%(nu+1))/nu,r=prof(v)[0];
      const streak=.74+.26*S(u*TAU*13+id)*ss(.2,.5,v);
      return tmp.copy(deep).multiplyScalar(.4).lerp(A,.04+.8*Math.pow(r,2.2)).multiplyScalar(streak).lerp(pale,.9*ss(.7,.9,v))
    },.13,24);
    // the ceiling under the cap, and gills that hang from it
    const roof=q=>.03+tall*.42*(1-q*q);
    paint(k,sheet(nu,3,(u,v)=>{const q=.16+v*.8;return at(u,q,roof(q))}),n=>{
      const v=Math.floor(n/(nu+1))/3;
      return tmp.copy(A).multiplyScalar(1.05-.45*v)
    },.9,0);
    const gills=big?38:12,gm=big?5:3;
    const leaf=()=>{
      for(let i=0;i<gills;i++){
        const u=(i+.5)/gills,short=i%2?.42:.17;
        for(const side of[0,1]){
          const g=sheet(gm,1,(a,b)=>{
            const q=short+(.85-short)*a,hang=(.06+tall*.12)*S((.12+.8*a)*PI)+.012;
            return at(side?u:u+.0012,q,roof(q)-b*hang)
          });
          if(!side){
            const x=g.index.array;
            for(let t=0;t<x.length;t+=3)[x[t+1],x[t+2]]=[x[t+2],x[t+1]];
            g.computeVertexNormals()
          }
          paint(k,g,n=>n>gm?tmp.copy(pale).multiplyScalar(.95):tmp.copy(A).multiplyScalar(.3),.6,0)
        }
      }
    };
    if(big)k.fine(leaf);
    // bumps that stand up from the cap, bigger near the middle
    const bumps=big?26:6;
    const dots=()=>{
      for(let i=0;i<bumps;i++){
        const u=(i*.382+hash(id,i+9)*.08)%1,v=.12+.6*Math.sqrt((i+.4)/bumps),[r,y]=prof(v),b=(.008+.026*hash(i,id)*hash(id,i))*(1.25-v)*(big?1:1.3);
        const p=at(u,r,y),w=v/.8*PI/2,a=u*TAU,up=new T.Vector3(S(a)*S(w)*.6,C(w)+.25,C(a)*S(w)*.6).normalize();
        const m=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),up),new T.Vector3(1,.75,1));
        const g=new T.SphereGeometry(b*s,big?9:6,big?5:3,0,TAU,0,PI*.55);
        k.add(g,(x,h)=>tmp.copy(A).lerp(pale,.35+.65*ss(0,b*s,h)),.42,m,0)
      }
    };
    k.fine(dots);
    if(!big)return;
    // a ruffled skirt round the stalk, and drops of light along the lip
    k.fine(()=>{
      const ring=mid(.62),n=30;
      for(const f of[0,1]){
        const g=sheet(n,3,(u,v)=>{
          const a=(f?1-u:u)*TAU,q=.085+.1*v,y=.5-.11*v*v+.018*v*S(a*9);
          return[(ring[0]+S(a)*q)*s,y*s,(ring[2]+C(a)*q)*s]
        });
        paint(k,g,m=>tmp.set('#aab4bd').lerp(A,.25+.2*Math.floor(m/(n+1))),.22,24)
      }
      for(let i=0;i<9;i++){
        const u=(i+hash(id,i+40)*.6)/9,p=at(u,.97,-.03),l=(.03+.09*hash(i,id+3))*s;
        k.st(p,[p[0],p[1]-l,p[2]],.0035*s,pale,3,.5);
        k.sp(.013*s,p[0],p[1]-l,p[2],pale,1.1,1,1.35,1,6)
      }
    })
  }

  // shelf mushrooms for the walls, facing +z, in grays because every copy gets its own colour
  function shelf(k){
    for(let i=0;i<4;i++){
      const r=.38-i*.06,x=(i-1.4)*.27,y=S(i*2.1)*.1,nu=14,nv=6;
      const rim=u=>1+.07*S(u*21+i*2)+.04*S(u*47+i);
      const prof=v=>v<.7?[v/.7,.1+.09*C(v/.7*PI/2)+.012*S(v/.7*19)]:[1-.03*(v-.7)/.3,.1-.055*(1-C((v-.7)/.3*PI))*.5-.02*S((v-.7)/.3*PI)];
      const at=(u,q,h)=>{const a=(u-.5)*PI*1.16;return[x+S(a)*q*r*rim(u),y+h*r*1.6+.05*q*q*r,.02-.06+C(a)*q*r*1.12*rim(u)]};
      const g=sheet(nu,nv+2,(u,v)=>{const[q,h]=prof(v);return at(1-u,q,h)});
      let n=0;
      k.add(g,()=>{
        const v=Math.floor(n++/(nu+1))/(nv+2),b=v/.7;
        return tmp.setScalar(v<.7?(.16+.34*b*b)*(.78+.32*S(b*19)):1.25)
      },.24,null,0);
      // underneath: fine folds with the light between them
      const m=26;
      let q=0;
      k.add(sheet(m,2,(u,v)=>at(u,.05+.92*v,.045-.012*(Math.round(u*m)%2)*S(v*PI))),()=>{const u=q++%(m+1);return tmp.setScalar(u%2?.95:.4)},.7,null,0)
    }
  }
  /* A place on a wall where all four caps of a shelf touch it: p a spot on the wall, n the level way out of it, s the size, rock(x,y,z) over 0
     inside the rock. It goes a little deeper, or gets smaller. {p,s}, or null where the wall is too uneven */
  function snug(p,n,s,rock){
    for(;s>.55;s*=.85)for(let t=0;t<=.24;t+=.06){
      let ok=true;
      for(let i=0;i<4&&ok;i++)for(const e of[-.7,0,.7]){
        const X=((i-1.4)*.27+(.38-i*.06)*e)*s,Y=S(i*2.1)*.1*s,Z=-(t+.05)*s;
        // the caps may bend out of the wall by a hand's breadth at most
        if(rock(p[0]+n.z*X+n.x*Z,p[1]+Y,p[2]-n.x*X+n.z*Z)<-.03){ok=false;break}
      }
      // and the big cap must still be seen
      if(ok&&rock(p[0]-n.z*.38*s+n.x*(.36-t)*s,p[1],p[2]+n.x*.38*s+n.z*(.36-t)*s)<0)return{p:[p[0]-n.x*t*s,p[1],p[2]-n.z*t*s],s}
    }
    return null
  }
  return{lantern,shelf,snug}
})();
