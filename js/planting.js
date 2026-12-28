/* What grows in the beds on the towers: light cousins of the reef's corals and sea plants, 30 to 130 triangles each, because one
   terrace holds over a hundred. PLANTING.bed(k,i,at) plants piece i of a bed. It goes in a Kit of its own, k.plants, measured from the top
   of the soil (k.soil; k.plants2 and k.soil2 for a second height), so it can sway like the plants on the sea floor. js/game/base.js draws it, only while you are near. */
const PLANTING=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,hash}=MODELS;
const col=c=>new T.Color(c),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// a bent stem or finger through points P, as thick as r(t), n sides. A little darker at the foot, pale at the tip
function stem(k,P,r,n,c,tip,kind=10,glow=0){
  const p=[],u=[],ix=[],K=[],m=P.length-1,a=col(c),b=col(tip);
  P.forEach(([x,y,z],j)=>{
    const t=j/m,w=r(t),A=P[Math.max(0,j-1)],B=P[Math.min(m,j+1)],d=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize(),
      e=new T.Vector3(d.y,-d.x,.31).cross(d).normalize(),f=new T.Vector3().crossVectors(d,e);
    for(let i=0;i<n;i++){
      const q=i/n*TAU,s=S(q)*w,v=C(q)*w;
      p.push(x+e.x*s+f.x*v,y+e.y*s+f.y*v,z+e.z*s+f.z*v);
      u.push(i/n,t);
      if(j<m)ix.push(j*n+i,j*n+(i+1)%n,(j+1)*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
    }
    K.push(a.clone().multiplyScalar(.6+.4*t).lerp(b,ss(.55,1,t)))
  });
  put(k,p,u,ix,v=>K[v/n|0],kind,glow)
}
// corners, texture places, triangles, and a color for each corner
function put(k,p,u,ix,c,kind,glow=0){
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  g.computeVertexNormals();
  let v=0;
  k.add(g,()=>c(v++),glow,null,kind)
}
// a blade along points P, w wide in the middle, lying across the way (sx, sz)
function blade(k,P,w,sx,sz,c,tip){
  const p=[],u=[],ix=[],m=P.length-1,a=col(c),b=col(tip);
  P.forEach(([x,y,z],j)=>{
    const t=j/m,q=w*Math.pow(S(PI*Math.min(1,.12+t*.88)),.8);
    p.push(x-sx*q,y,z-sz*q,x+sx*q,y,z+sz*q);
    u.push(0,t,1,t);
    if(j<m){const o=j*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}
  });
  put(k,p,u,ix,v=>a.clone().multiplyScalar(.65+.35*(v>>1)/m).lerp(b,ss(.5,1,(v>>1)/m)),19)
}
/* the kinds. s: how tall, h: a number that makes each one different, [c, tip]: colors, a: the way out from the building */
const KINDS={
  // staghorn: arms that fork twice
  stag(k,x,y,z,s,h,[c,tip]){
    for(let i=0;i<4;i++){
      const a=i/4*TAU+h*9,l=s*(.6+.4*hash(i,h)),o=l*(.3+.25*hash(h,i)),X=x+S(a)*o,Z=z+C(a)*o,M=[x+S(a)*o*.45,y+l*.4,z+C(a)*o*.45];
      stem(k,[[x,y-.04,z],M,[X,y+l,Z]],t=>s*(.085-.045*t),4,c,tip);
      for(const e of[-1,1]){const b=a+e*.9,q=l*.34;stem(k,[M,[M[0]+S(b)*q*.8,M[1]+q*1.15,M[2]+C(b)*q*.8]],t=>s*(.055-.025*t),3,c,tip)}
    }
  },
  // sea fan: one flat, finely forked sheet that stands across the view
  fan(k,x,y,z,s,h,[c,tip],a){
    const p=[],u=[],ix=[],K=[],A=col(c),B=col(tip),ex=C(a+(h-.5)*.7),ez=-S(a+(h-.5)*.7);
    const go=(X,Y,t,l,w,n)=>{
      const x2=X+S(t)*l,y2=Y+C(t)*l,o=p.length/3,v=w*.62,nx=C(t),ny=-S(t),f=(3-n)/3;
      for(const[q,r,e]of[[X,Y,w],[X,Y,-w],[x2,y2,v],[x2,y2,-v]]){const g=q+nx*e;p.push(x+ex*g,y+r+ny*e,z+ez*g+.05*S(g*7+h*9)*s)}
      u.push(0,0,1,0,0,1,1,1);
      ix.push(o,o+1,o+2,o+1,o+3,o+2);
      K.push(A.clone().multiplyScalar(.7+.3*f).lerp(B,f*.7),A.clone().lerp(B,Math.min(1,f+.2)));
      if(n)for(const e of n>1?[-1,0,1]:[-1,1])go(x2,y2,t+e*(.42+.12*hash(n+e,h+X)),l*(.72+.16*hash(e,Y+h)),v,n-1)
    };
    go(0,-.03,0,s*.3,s*.045,3);
    put(k,p,u,ix,v=>K[v>>1],10)
  },
  // tube sponges: open pipes with a dark inside
  tubes(k,x,y,z,s,h,[c,tip]){
    for(let i=0;i<4;i++){
      const a=i*2.4+h*7,o=i?s*.2:0,l=s*(i?.45+.3*hash(i,h):.95),X=x+S(a)*o,Z=z+C(a)*o,q=S(a)*l*.14,w=C(a)*l*.14,r=s*(.12-.012*i);
      stem(k,[[X,y-.04,Z],[X+q*.5,y+l*.6,Z+w*.5],[X+q,y+l,Z+w]],t=>r*(.75+.4*t*t),7,c,tip);
      stem(k,[[X+q,y+l,Z+w],[X+q*.85,y+l-r*1.6,Z+w*.85]],t=>r*(1.13-.6*t),7,tip,'#1a0f1c')
    }
  },
  // anemone: a crown of soft arms
  anem(k,x,y,z,s,h,[c,tip]){
    for(let i=0;i<11;i++){
      const a=i*2.4+h*5,q=Math.sqrt((i+.4)/11),o=s*q,l=s*(1.05-.35*q);
      stem(k,[[x+S(a)*o*.3,y-.02,z+C(a)*o*.3],[x+S(a)*o*.8,y+l*.6,z+C(a)*o*.8],[x+S(a+.7)*o*.95,y+l*.95,z+C(a+.7)*o*.95]],t=>s*(.1-.045*t),4,c,tip,24,.06)
    }
  },
  // brain coral: a low dome
  brain(k,x,y,z,s,h,[c]){k.add(new T.SphereGeometry(s,11,5,0,TAU,0,PI/2),c,0,k.m(x,y-.03,z,0,h*6,0,1,.72,.86),9)},
  // sea fern: blades that arch out
  fern(k,x,y,z,s,h,[c,tip]){
    for(let i=0;i<8;i++){
      const a=i*2.4+h*6,l=s*(.75+.4*hash(i,h)),o=l*(.3+.45*(i/8)),X=S(a),Z=C(a);
      blade(k,[[x,y-.03,z],[x+X*o*.35,y+l*.55,z+Z*o*.35],[x+X*o*.8,y+l*.86,z+Z*o*.8],[x+X*o*1.35,y+l*(.8-.35*i/8),z+Z*o*1.35]],s*.058,Z,-X,c,tip)
    }
  },
  // greenery that climbs over the edge and hangs down. a: the way out, s: how far down it reaches
  trail(k,x,y,z,s,h,[c,tip],a,out){
    const X=S(a),Z=C(a),sx=Z,sz=-X;
    for(let i=0;i<2;i++){
      const e=(i-.5)*.32+(hash(i,h)-.5)*.1,l=s*(.6+.4*hash(h,i)),P=(o,Y,w)=>[x+X*o+sx*(e+w),y+Y,z+Z*o+sz*(e+w)],w=.12*(hash(i,h+2)-.5);
      const L=[P(0,.02,0),P(out*.55,.2,0),P(out,.07,w),P(out+.09,-l*.35,w*1.6),P(out+.06,-l*.7,w*.8),P(out+.09,-l,w*2)];
      blade(k,L,.022,sx,sz,c,c);
      for(let j=1;j<6;j++)for(const q of[-1,1]){
        const A=L[j],B=L[j-1],t=q>0?.15:.6,b=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],d=.15-.013*j;
        blade(k,[b,[b[0]+sx*q*d*.6+X*.05,b[1]+.015,b[2]+sz*q*d*.6+Z*.05],[b[0]+sx*q*d*1.15+X*.05,b[1]-d*.55,b[2]+sz*q*d*1.15+Z*.05]],.05,X*.45,Z*.45,c,tip)
      }
    }
  }
};
const REDS=[['#ff5f86','#ffd3dc'],['#ff7f45','#ffe2b0'],['#ffb92e','#fff0b8']],COOL=[['#9a6bff','#e6d6ff'],['#2fc4b2','#c8fff0'],['#4f9dff','#d5ecff']],
  LEAF=[['#3f8f4c','#a6d45a'],['#2f8f74','#86e0b0'],['#6f9a35','#d8dc6a']];
/* piece i of a bed: a short stretch of planting that belongs with its neighbours. The colors drift slowly from warm to cool along the bed.
   at(u,v): a spot in it, u from -.5 to .5 along the bed and v from 0 (by the wall) to 1 (the outer edge): [x, z, the way out]. rim: how far it is
   from the front row over the edge. few: only the two biggest plants */
function bed(k,i,at,soil,rim=.55,few=false){
  // a floor with a planted balcony and a garden on its roof has two heights of soil, so it gets a second Kit
  if(!k.plants){k.plants=new Kit;k.soil=soil}
  if(soil!=k.soil&&!k.plants2){k.plants2=new Kit;k.soil2=soil}
  const q=soil==k.soil?k.plants:k.plants2,R=n=>hash(i*3.7+n,n*5.1+i),drift=(i/4|0),warm=hash(drift,3)>.45,tone=n=>(warm?REDS:COOL)[(drift+n)%3],other=(warm?COOL:REDS)[drift%3],green=LEAF[drift%3];
  q.o=k.o.clone();
  const grow=(kind,u,v,s,c)=>{const[x,z,a]=at(u,v);KINDS[kind](q,x,0,z,s,R(u*9+v),c,a,rim)};
  // one tall thing at the back, a different one for each drift
  const tall=['fan','fern','stag','fan','tubes','fern'][(drift*5+i%2*3)%6];
  grow(tall,(R(1)-.5)*.3,.22,(tall=='fern'?.68:tall=='tubes'?.62:.78)*(.8+.45*R(2)),tall=='fern'?green:tone(0));
  // something round in the middle
  grow(['anem','brain','stag','anem','tubes'][(i*2+drift)%5],(R(3)>.5?.27:-.27),.6,.3+.13*R(4),i%3?tone(1):other);
  if(coarse||few)return; // enough for a phone, and for every second stretch of a balcony
  if(i%2)grow('brain',R(5)-.5,.9,.13+.07*R(6),tone(2));else grow('fern',R(5)-.5,.75,.34,green);
  if(R(7)>.35)grow('trail',(R(8)-.5)*.5,.95,.45+.9*R(9),LEAF[(drift+(i%5==0))%3])
}
return{bed,KINDS}
})();
