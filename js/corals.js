/* ---------- The shapes of the corals, sponges and anemones ----------
   Tyler, Jan 1 2027: "we should look thru some of our coral and maybe up the graphics a bit better as long as we arent wrecking graphics
   cards". The plainest ones used to be stacks of cylinders and cones. Here each is one soft skin: limbs bend, rims are uneven, feet grow
   together, and the light and shade is painted into the corners, which costs nothing to draw. Most have fewer triangles than before.
   One global: CORALFORMS. Every function adds one coral to a Kit, about a metre tall, and only in light and dark: each coral is
   tinted where it is put. hi: the model for close by. Used by reef.js, gardens.js, bloom.js, wilds.js, places.js and atlantis.js. */
const CORALFORMS=(()=>{
const T=THREE,{sheet}=CREATURES,{hash}=MODELS,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const q=new T.Color,SKIN=10,WET=24;
// from a cool dark foot (0) to the plain colour (1) and on to a pale growing tip (2)
const light=t=>{
  const a=sst(0,1,t),b=sst(1,2,t);
  return q.setRGB(mix(.34,1,a)+.5*b,mix(.31,1,a)+.62*b,mix(.42,1,a)+.5*b)
};
// a value read from a list of stops, [where, value], smoothly
const along=(L,t)=>{
  let i=1;
  while(i<L.length-1&&t>L[i][0])i++;
  const[a,b]=[L[i-1],L[i]];
  return mix(a[1],b[1],sst(a[0],b[0],t))
};
/* A round limb along a path. at(t): the middle, rad(t,a): how thick it is there, tone(t,a): how light. T: where its rings sit.
   Its rings stand square to the path, so it stays round where it bends */
const A=new T.Vector3,B=new T.Vector3,D=new T.Vector3,X=new T.Vector3,Z=new T.Vector3;
function limb(k,at,rad,tone,nu,rings,kind=SKIN,glow=.04){
  const n=rings.length-1,F=rings.map(t=>{
    const e=.02,u=Math.min(1,Math.max(0,t));
    A.set(...at(Math.max(0,u-e)));
    B.set(...at(Math.min(1,u+e)));
    D.copy(B).sub(A).normalize();
    X.set(1,0,0).addScaledVector(D,-D.x).normalize();
    Z.crossVectors(X,D);
    return{p:at(t),x:X.toArray(),z:Z.toArray()}
  });
  sheet(k,nu,n,(u,v)=>{
    const i=Math.round(v*n),f=F[i],a=-(Math.round(u*nu)%nu)/nu*TAU,r=rad(rings[i],a),x=S(a)*r,z=C(a)*r;
    return[f.p[0]+f.x[0]*x+f.z[0]*z,f.p[1]+f.x[1]*x+f.z[1]*z,f.p[2]+f.x[2]*x+f.z[2]*z]
  },(u,v)=>light(tone(rings[Math.round(v*n)],-u*TAU)),kind,glow)
}
// rings of a limb with a round end: n along it, and the last few close together where it rounds off. w: how much of it is the end
const round=(n,w,fine)=>[...Array.from({length:n},(_,i)=>i/n*(1-w)),1-w,...(fine?[1-w*.5,1-w*.16]:[1-w*.25]),1];
const tip=(t,w)=>t<1-w?1:Math.sqrt(Math.max(0,1-Math.pow((t-1+w)/w,2)));
// a crust that the limbs of one coral grow out of
function crust(k,r,h,hi,sd=0,c){
  const nu=hi?20:7,P=[[1.06,-.35],[.94,.28],[.62,.8],[.25,1],[0,1]],n=P.length-1;
  sheet(k,nu,n,(u,v)=>{
    const a=-(Math.round(u*nu)%nu)/nu*TAU,[w,y]=P[Math.round(v*n)],f=1+.13*S(a*3+sd)+.07*S(a*5+sd*2);
    return[S(a)*w*r*f,y*h*(1+.16*S(a*4+w*5)),C(a)*w*r*f]
  },(u,v)=>c?q.set(c).multiplyScalar(.6+.4*v):light(.25+.35*v),SKIN,.03)
}

/* ---- hollow tubes ----
   o: x,z foot; h height; r width of the mouth; dir,lean which way it bends and how far; sd: which one it is */
const WALL=[[0,.86],[.14,.66],[.45,.72],[.78,.9],[.95,1],[1,1.03]];
function path(o,t){
  const l=o.lean*o.h*(t*.45+t*t*.55);
  return[o.x+S(o.dir)*l,o.h*t-.08,o.z+C(o.dir)*l]
}
function hollow(k,o,hi,nu,lip){
  const{h,r,sd}=o,wave=a=>(lip?.45:.85)*(.03*S(a*2+sd)+.016*S(a*3+sd*3));
  // never a perfect pipe: it swells and narrows, with soft ribs up its side
  const lump=(t,a)=>.045*S(t*h*6.5+sd*2)+(hi?.05*S(a*3+sd+t*2.2)+.02*S(a*5+sd*1.7-t*3)*sst(0,.3,t):0);
  const out=hi?[-.04,.06,.2,.36,.52,.68,.82,.93]:[-.04,.3,.68,.93],tall=t=>t*h;
  // the outside, then over the rim (1 to 2), then down the throat (2 to 3)
  const rows=[...out,...(hi?[1,1.35,1.7,2]:[1,2]),...(hi?[2.35,2.75,3]:[3])];
  const spot=w=>w<=1?w:w<2?1:1-.46*(w-2);
  const skin=(list,glow,kind)=>{
    const n=list.length-1;
    const F=list.map(w=>{
      const t=spot(w),d=o.lean*(.45+1.1*t),m=Math.hypot(d,1);
      return{w,t,p:path(o,t),y:1/m,l:d/m}
    });
    sheet(k,nu,n,(u,v)=>{
      const{w,t,p,y,l}=F[Math.round(v*n)],a=-(Math.round(u*nu)%nu)/nu*TAU,thick=.17;
      let R=r*along(WALL,t)*(1+lump(t,a)),up=0;
      if(w>1)R=w<2?r*1.03*(1+lump(1,a))*(1-thick*(w-1)):r*(1.03-thick)*(1+lump(1,a))*mix(1,.72,w-2)*(w>=3?.02:1);
      if(w>.9)up=r*wave(a)*4*(w<2?1:3-w)+(w>1&&w<2?r*.1*S((w-1)*PI):0);
      const x=S(a)*R,z=C(a)*R;
      // z leans with the tube, x is level
      const f=S(o.dir),g=C(o.dir);
      return[p[0]+g*x+f*(z*y+up*l),p[1]-z*l+up*y,p[2]-f*x+g*(z*y+up*l)]
    },(u,v)=>{
      const{w,t}=F[Math.round(v*n)],a=-u*TAU;
      if(o.paint)return o.paint(w,lump(Math.min(1,t),a));
      if(w>2)return light(mix(.95,-.2,sst(2,2.6,w))).multiplyScalar(mix(1,.45,sst(2,2.9,w)));
      if(w>=1)return light(2);
      return light(.1+1*sst(-.05,.75,t)+.35*sst(.8,1,t)+lump(t,a)*3.2)
    },kind,glow)
  };
  if(!lip)return skin(rows,.05,SKIN);
  // a rim that shines is a skin of its own
  const a=rows.indexOf(1),b=rows.indexOf(2);
  skin(rows.slice(0,a+1),.1,SKIN);
  skin(rows.slice(a,b+1),lip,SKIN);
  skin(rows.slice(b),.22,SKIN)
}
// finds each tube a place where it touches none of the others, from foot to mouth
function spread(L){
  const done=[];
  for(const o of L){
    for(let i=0;i<60;i++){
      const hit=done.some(e=>[0,.25,.5,.75,.9,1].some(t=>{
        const p=path(o,t);
        return[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].some(w=>{
          const s=path(e,w);
          return Math.abs(s[1]-p[1])<.25*Math.max(o.r,e.r)+.1&&Math.hypot(s[0]-p[0],s[2]-p[2])<(o.r*along(WALL,t)+e.r*along(WALL,w))*1.07
        })
      }));
      if(!hit)break;
      o.d+=.035;
      o.dir+=.21;
      o.x=S(o.dir)*o.d;
      o.z=C(o.dir)*o.d
    }
    done.push(o)
  }
  return L
}
// tube sponges: a family of soft chimneys from one foot, the tall ones in the middle
function tubes(k,hi){
  const L=[];
  for(let i=0;i<(hi?8:7);i++){
    const d=i?.34+.13*i:.05,dir=i*2.4;
    L.push({d,dir,x:S(dir)*d,z:C(dir)*d,h:(2.55-.2*i)*(.82+.3*hash(i,3)),r:.27+.05*hash(i,8),lean:.06+.028*i,sd:i*1.9})
  }
  spread(L).forEach(o=>hollow(k,o,hi,hi?15:7));
  crust(k,.72,.15,hi,1)
}
// the air plant: fat tubes with a shining rim that puff out bubbles
function air(k){
  const foot=new T.Color('#9fcfca'),top=new T.Color('#2fa8a4'),rim=new T.Color('#62f2e4'),deep=new T.Color('#0c3a42');
  const L=[[1.9,.46,0,0],[1.36,.36,.8,1.3],[1.12,.33,.78,3.5],[1.5,.37,.84,5.1],[.8,.28,.72,2.4]].map(([h,r,d,dir],i)=>
    ({h,r,d,dir,x:S(dir)*d,z:C(dir)*d,lean:i?.16+.05*i:.03,sd:i*2.3+1,paint:(w,b)=>
      w>2?q.copy(rim).lerp(deep,sst(1.9,2.7,w)):w>=1?q.copy(rim):q.copy(foot).lerp(top,sst(.1,.85,w)).lerp(rim,.75*sst(.82,1,w)).multiplyScalar(.72+.35*sst(-.05,.5,w)+b*2.4)}));
  spread(L).forEach(o=>hollow(k,o,1,20,.75));
  crust(k,.85,.14,1,2,'#86b5b0')
}
// barrel sponge: one huge cup with deep knobbly ribs and a ragged rim
function barrel(k){
  const nu=54,P=[[.3,-.15,0],[.37,.04,.1],[.455,.28,.45],[.49,.52,.7],[.485,.76,.85],[.445,.97,1.1],[.415,1.1,1.5],[.375,1.13,1.6],[.335,1.05,.7],[.28,.8,.2],[.2,.5,-.3],[0,.42,-.6]],n=P.length-1;
  const rib=(a,i)=>i<7?S(a*13.5-(i%2)*.5)*S(a*13.5-(i%2)*.5)*(.75+.25*S(i*2.1+a*3)):.3;
  sheet(k,nu,n,(u,v)=>{
    const i=Math.round(v*n),a=-(Math.round(u*nu)%nu)/nu*TAU,[r,y]=P[i],f=r*(.9+.13*rib(a,i)+.035*S(a*2+y*3)),e=i>4&&i<9?.035*S(a*5+1)+.03*S(a*9):0;
    return[S(a)*f,y+e,C(a)*f]
  },(u,v)=>{
    const i=Math.round(v*n);
    return light(P[i][2]-.35+.7*rib(-u*TAU,i)).multiplyScalar(i>8?.6:1)
  },SKIN,.03)
}

/* ---- fingers and branches ---- */
// soft fingers that bend up and outward, some with a young one on their side
function fingers(k,hi,{n,w,h,out,far=6,nu=7,rings=7,flute=0}){
  const m=hi?n:far;
  for(let i=0;i<m;i++){
    const a=i*2.4,d=Math.sqrt(i/m),l=h*(1-.5*d)*(.78+.4*hash(i,3)),r=w*(hi?1:1.2)*(.85+.35*hash(i,9)),b=a+.5*(hash(i,4)-.5),sd=i*1.7,w1=Math.min(.4,r*1.25/l);
    const at=t=>{
      const e=out*d*(.45+.55*Math.sqrt(Math.max(0,t)))+.03*S(t*4+sd)*l;
      return[S(b)*e,l*t-.06,C(b)*e]
    };
    const rad=(t,e)=>r*(.84+.2*S(Math.min(1,t)*2.6))*tip(t,w1)*(hi?1+.07*S(t*l*15+sd+S(e+sd))+.05*S(e*2+sd+t*3)+flute*S(e*6+sd):1);
    limb(k,at,rad,t=>.12+1*sst(0,.7,t)+.65*sst(.72,1,t),hi?nu:4,hi?round(rings-4,w1,1):[0,1-w1*.6,1]);
    if(hi&&i%3==1){
      const p=at(.42),c=b+1.5+hash(i,6);
      limb(k,t=>[p[0]+S(c)*r*(.3+2.1*Math.sqrt(t)),p[1]+l*.34*t,p[2]+C(c)*r*(.3+2.1*Math.sqrt(t))],t=>r*.78*tip(t,.42),t=>.7+.85*t,nu,round(1,.42,1))
    }
  }
}
// bottlebrush staghorn: arms that reach up, set all round with short pale fingers
function stag(k,hi,tall=3){
  const n=hi?8:6,s=tall/3;
  for(let i=0;i<n;i++){
    const a=i/7*TAU+.4*hash(i,1),main=i==n-1,l=s*(main?2.9:1.5+1.1*hash(i,2)),tilt=main?.06:.34+.4*hash(2,i),r=.185*s*(hi?1:1.35),sd=i*2.1;
    const at=t=>{
      const e=l*S(tilt)*(t*1.25-.25*t*t)+.05*S(t*5+sd)*l*.5,o=.07*S(t*4+sd)*l*.5;
      return[S(a)*e+C(a)*o,l*C(tilt)*(.8*t+.2*t*t)-.1,C(a)*e-S(a)*o]
    };
    limb(k,at,(t,b)=>r*(1-.55*t)*tip(t,.08)*(hi?1+.08*S(t*19+b*2+sd):1),t=>.05+.95*sst(0,.75,t)+.8*sst(.85,1,t),hi?7:4,hi?round(4,.08):[0,.5,.92,1]);
    for(let j=1,m=hi?15:4;j<=m;j++){
      const t=.2+.74*j/(m+1),p=at(t),b=j*2.4+i,g=(hi?.3:.42)*s*(1.15-.75*t)*(.75+.5*hash(i,j)),w=r*(1-.5*t)*.62,c=tilt*.8;
      // out to the side, then up
      const f=[S(b),C(b)*C(c),-C(b)*S(c)],ux=f[0]*C(a)+f[1]*S(a),uz=-f[0]*S(a)+f[1]*C(a);
      limb(k,e=>[p[0]+ux*g*(1.1*e-.3*e*e),p[1]+(f[2]*.6+.35)*g*e+.45*g*e*e,p[2]+uz*g*(1.1*e-.3*e*e)],e=>w*(1-.35*e)*tip(e,.3),e=>.1+.95*sst(0,.75,t)+.9*e*e,hi?5:3,hi?[0,.6,.92,1]:[0,1])
    }
  }
}

/* ---- thin plates ---- */
/* One thin sheet that winds outward like a scroll: upright in the middle, lying back outside, with a wavy pale rim. No petals, so it
   never reads as a flower. nu: steps along it, nv: up it. back: a skin on the other side as well, for places where it is drawn with
   a material that shows one side only */
function scroll(k,{size,nu,nv,turns=3.3,open=.62,folds=10.3,back=0,sd=0}){
  const wave=a=>nu>60?S(a*folds+sd+1.3*S(a*1.7)):S(a*3.3+sd);
  const f=(U,v)=>{
    const u=Math.pow(U,.72),a=u*turns*TAU+sd,L=size*(.62+.25*u)*(1+.11*S(a*1.37+sd)+.08*S(a*3.1))*sst(1.02,.93,u)*(.55+.45*sst(0,.12,u));
    const o=L*v,lean=(.08+1*Math.pow(u,1.2)+.1*S(a*1.3+1))*open,d=lean*(.5+.75*v*v),ruf=L*Math.pow(v,1.7)*wave(a)*(.05+.06*u);
    const out=size*(.02+.3*u)+S(d)*o-C(d)*ruf,up=C(d)*o+S(d)*ruf;
    return[S(a)*out,up-.05,C(a)*out]
  };
  const col=(U,v)=>{
    const a=Math.pow(U,.72)*turns*TAU+sd;
    return light(.95*Math.pow(v,1.3)+(v>.97?.75:0)+.2*wave(a)*v)
  };
  sheet(k,nu,nv,f,col,SKIN,.05);
  if(back)sheet(k,nu,nv,f,col,SKIN,.05,true)
}
/* Table coral: wide crowns on a stem, with fine ribs that run out to a scalloped edge. L: [x,y,z,radius] of each crown.
   nu and nv: how fine, ribs: how many */
function table(k,L,nu,nv,stem=.24){
  const ribs=Math.round(nu/2.5),fine=nu>20;
  for(const[x,y,z,r]of L){
    const w=stem*Math.sqrt(r/1.5);
    limb(k,t=>[x*mix(.5,1,t*t),mix(-.2,y-.05,t),z*mix(.5,1,t*t)],t=>w*(1.15-.9*t+1.5*t*t*t),t=>.1+.45*t,fine?10:5,fine?[0,.3,.6,.85,1]:[0,.6,1]);
    // under the crown, round its edge and back over the top to the middle
    const P=nv>6?[[.06,-.13],[.5,-.07],[.86,.0],[1,.07],[.97,.125],[.78,.12],[.5,.085],[.22,.05],[0,.03]]:[[.06,-.13],[.7,-.04],[1,.07],[.9,.13],[.45,.08],[0,.03]],n=P.length-1,mid=P.length-(nv>6?6:4);
    const wob=a=>.1*S(a*2+x*3+1)+.075*S(a*3+z*5+y)+.05*S(a*7+x);
    const rib=(a,d)=>fine?S(a*ribs+S(a*3+d*4)*.8)*sst(.15,.75,d):0;
    sheet(k,nu,n,(u,v)=>{
      const a=-(Math.round(u*nu)%nu)/nu*TAU,i=Math.round(v*n),[d,h]=P[i],f=1+d*wob(a)+(d>.9?.028*rib(a,1):0),top=i>=mid;
      return[x+S(a)*d*r*f,y+h*(.6+.4*r)+d*d*(.1+.06*S(a*2+z*4)+.05*S(a*5+x))*r+(top?.016*rib(a,d)*(d<.9?1:.4):0),z+C(a)*d*r*f]
    },(u,v)=>{
      const i=Math.round(v*n),d=P[i][0],top=i>=mid;
      return light(top?.55+.5*d+.62*sst(.8,1,d)+.2*rib(-u*TAU,d):.12+.35*d)
    },SKIN,.04)
  }
}

/* ---- soft animals ---- */
/* An anemone: a fleshy column with a folded rim and a crown of arms that bend outward and hang. s: its size, n: arms.
   col: a colour for the column, or none for the coral's own */
function anemone(k,{s=1,n,sides,rings,nu,l=.82,w=.04}){
  const P=[[.43,-.16,0],[.37,.02,.2],[.335,.16,.55],[.38,.28,.85],[.43,.335,1.15],[.37,.35,1],[.16,.31,.55],[0,.29,.25]],m=P.length-1;
  sheet(k,nu,m,(u,v)=>{
    const a=-(Math.round(u*nu)%nu)/nu*TAU,i=Math.round(v*m),[r,y]=P[i],f=r*s*(1+(i==3||i==4?.07*S(a*6+1):.02*S(a*4)));
    return[S(a)*f,y*s,C(a)*f]
  },(u,v)=>light(P[Math.round(v*m)][2]+.14*S(u*TAU*8)),WET,.04);
  const R={7:[0,.3,.58,.82,.9,.96,1],6:[0,.35,.68,.89,.95,1],4:[0,.5,.9,1]}[rings];
  for(let i=0;i<n;i++){
    const d=Math.sqrt((i+.5)/n),a=i*2.4,b=a+.35*(hash(i,7)-.5),q0=d*.34*s,L=l*s*(.78+.4*hash(i,5))*(1-.22*d),open=.06+.62*d*(.8+.4*hash(i,2)),bend=.15+1.1*d*hash(i,11),sd=i*2.7,W=w*s;
    limb(k,t=>{
      // it starts off one way and falls further over as it goes
      const g=open+bend*t*.5,o=S(g)*L*t,sway=.07*L*S(t*3.6+sd)*t;
      return[S(a)*q0+S(b)*o+C(b)*sway,.3*s+C(g)*L*t,C(a)*q0+C(b)*o-S(b)*sway]
    },t=>{
      const c=(t-.93)/.07;
      return Math.max(W*(1-.5*t)*(t<1?1:0),Math.abs(c)<1?W*1.12*Math.sqrt(1-c*c):0)
    },t=>.22+.75*sst(0,.7,t)+.95*sst(.84,.92,t),sides,R,WET,.1)
  }
}
// tube worms: soft parchment pipes, each with a feathery red plume (never a flat crown: that reads as a flower)
function worms(k){
  for(let i=0;i<8;i++){
    const a=i*2.4,r=.05+i*.032,h=.35+hash(i,3)*.65,sd=i*1.9,at=t=>{
      const e=r+(.1+.75*r)*h*t*t+.03*S(t*5+sd)*t;
      return[S(a)*e,h*t-.1*(1-t),C(a)*e]
    };
    const from=k.cur.c.length;
    limb(k,at,t=>.034+.007*S(t*17+sd)+.008*t,t=>.3+.7*t,6,[0,.25,.5,.75,1],SKIN,.02);
    // the tint is red, the pipe a pale brown
    for(let j=from;j<k.cur.c.length;j+=3){k.cur.c[j]*=.72;k.cur.c[j+1]*=1.8;k.cur.c[j+2]*=2.1}
    const p=at(1),b=at(.9),nu=12,Y=[[0,.03],[.05,.052],[.13,.06],[.21,.046],[.27,.022],[.29,0]];
    const dx=(p[0]-b[0])*2.2/h,dz=(p[2]-b[2])*2.2/h;
    sheet(k,nu,5,(u,v)=>{
      const a=-(Math.round(u*nu)%nu)/nu*TAU,[y,w]=Y[Math.round(v*5)],f=w*(Math.round(u*nu)%2?1.15:.7),s=.75+.4*hash(i,4);
      return[p[0]+(S(a)*f+dx*y)*s,p[1]+y*s-.01,p[2]+(C(a)*f+dz*y)*s]
    },(u,v)=>light(.35+.6*v+(Math.round(u*nu)%2?.55:0)),0,.12)
  }
}
return{tubes,air,barrel,fingers,stag,scroll,table,anemone,worms,crust,limb,light}})();
