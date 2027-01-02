/* ---------- The shapes of the corals, sponges and anemones ----------
   Tyler, Jan 1 2027: "we should look thru some of our coral and maybe up the graphics a bit better as long as we arent wrecking graphics
   cards". The plainest ones used to be stacks of cylinders and cones. Here each is one soft skin: limbs bend, rims are uneven, feet grow
   together, and the light and shade is painted into the corners, which costs nothing to draw. Most have fewer triangles than before.
   One global: CORALFORMS. Every function adds one coral to a Kit, about a metre tall, and only in light and dark: each coral is
   tinted where it is put. hi: the model for close by. Used by reef.js, gardens.js, bloom.js, wilds.js, places.js,
   cliffs.js, newcorals.js, scrub.js and atlantis.js. */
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
/* A round limb along a path. at(t): the middle, rad(t,a): how thick it is there (or [across, deep] for a flat one), tone(t,a): how light, or a colour. T: where its rings sit.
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
    const i=Math.round(v*n),f=F[i],a=-(Math.round(u*nu)%nu)/nu*TAU,r=rad(rings[i],a),x=S(a)*(r[0]??r),z=C(a)*(r[1]??r);
    return[f.p[0]+f.x[0]*x+f.z[0]*z,f.p[1]+f.x[1]*x+f.z[1]*z,f.p[2]+f.x[2]*x+f.z[2]*z]
  },(u,v)=>{
    const c=tone(rings[Math.round(v*n)],-u*TAU);
    return c.isColor?c:light(c)
  },kind,glow)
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

/* ---- corals with plates, caps and trumpets ---- */
// Toadstool: a thick ribbed foot that widens into a soft cap, and the edge of the cap hangs in deep folds
function toadstool(k,hi){
  const nu=hi?54:18,P=hi?[[.42,-.15],[.31,.1],[.27,.32],[.33,.52],[.6,.64],[.9,.7],[1,.765],[.93,.83],[.68,.85],[.36,.83],[0,.8]]
    :[[.42,-.15],[.28,.3],[.5,.6],[1,.75],[.66,.85],[0,.8]],n=P.length-1,turn=hi?6:3;
  const fold=a=>hi?S(a*6+.9*S(a*2+1))*.8+.35*S(a*2+.5):S(a*3+1)+.3*S(a*2);
  sheet(k,nu,n,(u,v)=>{
    const a=-(Math.round(u*nu)%nu)/nu*TAU,i=Math.round(v*n),[r,y]=P[i],e=Math.pow(r,3),cap=i>=turn-2?1:0,w=fold(a);
    const f=(1+e*cap*(.1*S(a*3+1)+.05*w))*(cap?1:1+.06*S(a*8));
    return[S(a)*r*f,y+cap*e*(.15*w-.05)+(cap?.05*S(a+1)*r:0),C(a)*r*f]
  },(u,v)=>{
    const i=Math.round(v*n),[r,y]=P[i],a=-u*TAU;
    if(i<turn-2)return light(.3+.8*y+.16*S(a*8));
    // below the cap it is dark, and the folds that come up catch the light
    return light(i<turn?.3+.1*S(a*18):.5+.16*r+.24*fold(a)*r*r+.09*S(a*18)*r*(hi?1:0)+(i==turn?.4:0))
  },12,.06)
}
// Staircase: one plate that winds upward round a stem, with a rippled pale edge
function stair(k,hi){
  const turns=2.7,nv=hi?92:28,U=hi?[0,.26,.43,.5,.57,.76,1]:[0,.4,.5,.6,1];
  // more steps below, where it is widest
  const m=U.length-1,wind=v=>v*(.72+.28*v);
  sheet(k,m,nv,(u,v)=>{
    v=wind(v);
    const t=U[Math.round(u*m)],a=v*turns*TAU,w=1-Math.abs(t-.5)*2,top=t<.5?1:-1;
    const R=(1.02-.68*v)*(1-.93*sst(.95,1,v))*(1+.1*S(a*1.7+1)+(hi?.055*S(a*6.1+S(a)):0)),o=.04+R*w,wave=hi?S(a*6.1+S(a)+1.2):S(a*3.1);
    const th=(w>.97?0:.028+.05*(1-w))*top;
    return[S(a)*o,.12+v*1.72+w*w*(.2-.1*v)+.075*R*wave*w*w*w+th,C(a)*o]
  },(u,v)=>{
    v=wind(v);
    const t=U[Math.round(u*m)],a=v*turns*TAU,w=1-Math.abs(t-.5)*2;
    return light(t>.52?.15+.4*w:.5+.35*w+(hi?.16*S(a*7):0)*w+.75*sst(.7,1,w))
  },SKIN,.05);
  limb(k,t=>[.03*S(t*5),-.2+2.02*t,.03*C(t*4)],t=>.19-.13*t,t=>.15+.6*t,hi?7:4,hi?[0,.12,.4,.7,.95,1]:[0,.5,1])
}
/* Elkhorn: flat broad branches that reach out and up, each one blade that splits into blunt fingers.
   A blade is built standing in its own plane, and then turned to where it goes */
function elkhorn(k,hi){
  const n=hi?8:5,nu=hi?8:4,end=hi?[0,.3,.6,.84,.95,1]:[0,.6,.9,1];
  for(let i=0;i<n;i++){
    // three tiers, each a little shorter, and never evenly round the middle
    const d=i/n,L=(.62+.36*hash(i,3))*(1-.3*d),lie=1.4-.62*d+.5*(hash(i,5)-.5),W=(.25+.09*hash(i,4))*(1-.25*d),yaw=i*2.4+1.1*(hash(i,9)-.5);
    // along the blade: out from the middle, and curling up toward its end. s goes across it
    const at=(t,s=0)=>{
      const g=lie-.34*t,o=S(g+.2)*L*t;
      return[s,-.06+C(g)*L*t+.05*s*S(i*3),o]
    };
    k.at(0,.16*d,0,yaw,()=>{
      limb(k,t=>at(t),t=>[t>=1?.015:along([[0,.085],[.3,.1],[.84,W],[1,W*.86]],t),t>=1?.01:.062-.018*t],(t,a)=>.05+.85*t+.12*C(a),nu,hi?[0,.2,.42,.64,.84,.95,1]:[0,.45,.85,1]);
      const m=hi?5:3;
      for(let f=0;f<m;f++){
        const u=f/(m-1)-.5,e=(.17-.06*Math.abs(u))*(.55+.9*hash(i,f+7)),sd=i*3+f,o=1.7*u+.3*(hash(sd,2)-.5);
        limb(k,t=>at(.72+(.28+e/L)*t*(1-.1*Math.abs(u)),W*1.25*u+S(o)*e*1.15*t*(.6+.4*t)),t=>{
          const c=tip(t,.22);
          return[(.07-.012*t)*c,.045*c]
        },t=>.72+.42*t+.75*sst(.7,1,t),hi?6:4,end)
      }
    })
  }
  crust(k,.3,.16,hi,2)
}
// Trumpets: a bouquet of stalks that swell into ribbed mouths, each bending its own way
function trumpets(k,hi){
  const n=hi?13:8,nu=hi?14:6,R=hi?[0,.3,.58,.76,.88,.96,1,1.3,1.75,2]:[0,.5,.82,1,1.6,2];
  for(let i=0;i<n;i++){
    const a=i*2.4,d=Math.sqrt((i+.15)/n),h=(1.16-.5*d)*(.8+.4*hash(i,2)),r=.155+.06*hash(i,3),x=S(a),z=C(a),sd=i*1.7,o=.8*d,b=.14*(hash(i,6)-.5);
    const p=t=>{
      const e=.2*d+(o-.2*d)*(t*.5+.5*t*t*t);
      return[x*e+z*b*S(t*2.6),-.1+(h+.1)*(t-.12*d*t*t*t),z*e-x*b*S(t*2.6)]
    };
    const lip=w=>1+.07*S(w*2+sd)+.05*S(w*3+sd*2);
    limb(k,t=>p(t<=1?t:1-.16*(t-1)),(t,w)=>{
      if(t<=1)return along([[0,.07],[.3,.052],[.58,.062],[.78,.095],[.92,r*.86],[1,r]],t)*mix(1,lip(w),sst(.7,1,t))*(1+.05*S(w*7)*sst(.1,.5,t)*(t<1?1:0));
      return r*mix(.86,0,sst(.95,2,t))*lip(w)
    },(t,w)=>{
      const rib=hi?.26*C(w*7):0;
      if(t<=1)return .1+.8*sst(0,.95,t)+rib*.6*sst(.3,.8,t)+.75*sst(.94,1,t);
      return mix(1.15,-.1,sst(1.1,1.9,t))+rib*(2-t)
    },nu,R,SKIN,.06)
  }
  crust(k,.3,.14,hi,1)
}
// Spring coral: soft wires that wind upward and shine more and more toward a light at the tip
function springs(k,hi){
  const n=hi?6:5;
  for(let i=0;i<n;i++){
    const a=i*2.4,h=1.05+1.05*hash(i,2),d=.1+.42*Math.sqrt(i/n),r=.13+.07*hash(i,4),w=2.2+1.3*hash(i,5),dir=i%2?1:-1,N=Math.round(w*(hi?15:5));
    const at=t=>{
      const g=r*sst(0,.25,t)*(1-.55*t),b=a+dir*t*w*TAU;
      return[S(a)*d*(.35+t)+S(b)*g,-.1+h*t,C(a)*d*(.35+t)+C(b)*g]
    };
    // three skins, one brighter than the other: how much a skin shines is one number for all of it
    for(const[t0,t1,glow]of hi?[[0,.4,.16],[.4,.72,.4],[.72,1,.7]]:[[0,.6,.25],[.6,1,.6]]){
      const m=Math.max(2,Math.round(N*(t1-t0)));
      limb(k,at,t=>(hi?.03:.034)*(1-.5*t)+(hi?.006*S(t*N*1.9):0),t=>.05+1.2*t,hi?4:3,Array.from({length:m+1},(_,j)=>mix(t0,t1,j/m)),SKIN,glow)
    }
    k.add(new T.OctahedronGeometry(.05,hi?1:0),'#ffffff',.85,k.m(...at(1),0,0,0,1,1.35,1),5)
  }
}

/* Ember tubes, the orange sponges of Ember Ridge (Tyler, Jan 2 2027: "super cool! can we up the graphics a bit?"). They bend, swell and
   narrow under a flared lip, with furrows up their sides, dark as coal at the foot and hot gold in the mouth. In their own colours */
const HOT=['#2a1216','#7c2018','#e8481c','#ff8a2c','#ffd265','#fff0b0'].map(c=>new T.Color(c)),ember=x=>{
  const i=Math.min(4,Math.max(0,Math.floor(x)));
  return q.copy(HOT[i]).lerp(HOT[i+1],Math.min(1,Math.max(0,x-i)))
};
function embers(k,hi){
  for(let i=0;i<(hi?6:3);i++){
    const a=i*2.4,o=i?.1+.09*Math.sqrt(i):0,h=(i?.3:.62)+.28*hash(i,5),r=.052+.02*hash(i,6),x=S(a),z=C(a),sd=i*1.7+1,nu=hi?i?9:12:5,turn=.16*(hash(i,8)-.5);
    const p=t=>{
      const e=o+h*(i?.3*t-.2*t*t+.13*t*t*t*t:.09*S(t*3)-.13*t*t*t*t),w=turn*S(t*2.4);
      return[x*e+z*w,-.12+(h+.12)*t,z*e-x*w]
    };
    const lump=(t,b)=>1+.1*S(b*2+sd)+.07*S(b*3+t*5+sd*2);
    const at=t=>p(t<=1?t:1-.3*(t-1));
    const rad=(t,b)=>t<=1?r*along([[0,1.05],[.22,.82],[.5,1.04],[.78,.84],[.94,1.2],[1,1.24]],t)*lump(t,b):r*mix(.98,0,sst(1.15,2,t))*lump(1,b);
    const tone=(t,b)=>{
      // a gold rim, orange just inside it, and the hottest light deep down
      if(t>1)return ember(hi?t<1.3?2.75:mix(3.3,4.9,sst(1.5,2,t)):4.4);
      const groove=hi?.3*C(b*(i?3:4)+sd+t*3)*sst(.1,.3,t)*(1-sst(.8,.95,t)):0;
      return ember(hi?.15+2.2*sst(.12,.85,t)+1.2*sst(.94,1,t)+groove:.1+2.35*sst(.05,.95,t))
    };
    if(!hi){
      limb(k,at,rad,tone,nu,[.05,.95,2],0,.4);
      continue
    }
    // the mouth is a skin of its own, because it shines more
    limb(k,at,rad,tone,nu,i?[0,.28,.58,.93,1]:[0,.18,.38,.6,.8,.95,1],SKIN,.34);
    limb(k,at,rad,tone,nu,i?[1,1.15,2]:[1,1.15,1.6,2],SKIN,.75)
  }
}

/* ---- thin branches ---- */
// Red whip coral: bendy stems that fork into long fingers, pale at the ends
function brush(k,hi){
  const n=hi?5:3,w=hi?.024:.032;
  for(let i=0;i<n;i++){
    const a=i*2.4,lean=.12+.62*Math.sqrt(i/n),L=.62+.16*hash(i,2);
    // one path from the foot to a tip, and the others leave it on the way
    const go=(from,a0,g0,l,sd)=>t=>{
      const g=g0*(1-.55*t),b=a0+.35*S(t*2.6+sd)*t,o=S(g)*l*t;
      return[from[0]+S(b)*o,from[1]+C(g)*l*t,from[2]+C(b)*o]
    };
    const arm=(at,r,t0,rows)=>limb(k,at,t=>r*(1-.22*t)*(1+.1*S(t*9+i))*(t>=1?0:tip(t,.1)),t=>t0+(1.15-t0)*sst(0,.8,t)+.7*sst(.86,.97,t),hi?5:3,rows);
    const stem=go([S(a)*.03,-.05,C(a)*.03],a,lean,L,i);
    arm(stem,w*1.15,.15,hi?[0,.15,.35,.55,.75,.9,.97,1]:[0,.4,.9,1]);
    for(let j=0;j<(hi?3:2);j++){
      const t=[.3,.5,.16][j]+.1*hash(i,j+3),s=j%2?1:-1,sd=i*4+j;
      arm(go(stem(t),a+s*(.9+.9*hash(sd,5)),lean*.6+.5+.2*hash(sd,6),L*(.98-t)*(.85+.3*hash(sd,7)),sd),w*.95,.15+.8*t,hi?[0,.25,.5,.75,.9,.97,1]:[0,.5,.92,1])
    }
  }
}
// Sea whips: long thin wires from one foot, swinging wide, with a soft pale end
function whips(k){
  const hs=WILDS.kit.hs,R=[0,.14,.3,.47,.64,.8,.93,.98,1];
  for(let i=0;i<9;i++){
    const a=i*2.4,h=1.6+hs(i,1)*1.9,q0=.12+hs(i,2)*.3;
    limb(k,t=>[S(a)*q0*(.8+1.7*t*t)+S(t*4.4+i)*.16*t,-.06+(t*1.04-.04*t*t)*h,C(a)*q0*(.8+1.7*t*t)+C(t*3.4+i)*.16*t],
      t=>t>=1?0:(.034-.016*t)*(1+.12*S(t*21+i))+.007*sst(.86,.96,t),t=>.1+.95*sst(0,.7,t)+.7*sst(.88,1,t),5,R,SKIN,.08)
  }
}
// Sea pen: one fleshy quill with a feathered wing on each side, waved and notched like a real feather
function pen(k){
  const at=t=>[.05*S(t*3),-.1+2*t,.3*t*t],n=26;
  limb(k,at,t=>t>=1?0:.062*(1-.62*t)+.03*S(Math.min(1,t/.24)*PI)*(t<.24?1:0),t=>.45+.7*t,6,[0,.06,.13,.22,.5,.8,.97,1],WET,.05);
  for(const s of[-1,1])sheet(k,2,n,(u,v)=>{
    const t=.24+.75*v,p=at(t),odd=Math.round(v*n)%2,w=.6*Math.pow(S((v*.9+.07)*PI),.75)*(odd?1:.72),i=Math.round(u*2)/2,g=(odd?.5:.28)*w;
    return[p[0]+s*w*i*.88,p[1]+w*i*(.5+.25*i)*(odd?1:.85),p[2]+g*i*(1.3-.5*i)+(odd?.03:0)*(1-i)]
  },(u,v)=>light(.5+.55*u+(Math.round(v*n)%2?.55:0)*(.4+.6*u)),WET,.14,s<0)
}
// Feather star: thin arms with a fine fringe down both sides. They rise, spread and roll up at their ends, some more than others
function feather(k){
  const n=12,m=16;
  for(let i=0;i<n;i++){
    const a=i*2.4,L=.78+.36*hash(i,2),g0=1.05-.85*hash(i,5),roll=i%3?1.3+1.5*hash(i,9):-1.2-.8*hash(i,9),l=L/m,Q=[],c=[];
    let x=S(a)*.05,y=.02,z=C(a)*.05,old=null;
    for(let j=0;j<=m;j++){
      const t=j/m,g=g0+.75*S(t*2.2)-roll*t*t*1.6,b=a+.3*S(i*2+t*3),sg=S(g),cg=C(g),w=.013*(1.2-t),now=[x,y,z,w,b];
      const put=(s,u,v,e)=>{
        // s across the arm, u along it, v up from it
        Q.push(x+C(b)*s+S(b)*(sg*u-cg*v),y+cg*u+sg*v,z-S(b)*s+C(b)*(sg*u-cg*v));
        c.push(e)
      };
      if(old){
        const[ox,oy,oz,ow,ob]=old,A=[ox-C(ob)*ow,oy,oz+S(ob)*ow],B=[ox+C(ob)*ow,oy,oz-S(ob)*ow],D=[x-C(b)*w,y,z+S(b)*w],E=[x+C(b)*w,y,z-S(b)*w];
        Q.push(...A,...B,...D,...B,...E,...D);
        for(let q=0;q<6;q++)c.push(.3+.3*t)
      }
      const f=.15*(1-.6*t*t)*sst(-.06,.2,t);
      for(const s of[-1,1]){
        put(0,-.016,0,.35+.3*t);
        put(0,.016,0,.35+.3*t);
        put(s*f,.055,f*.42,1.25+.4*t)
      }
      old=now;
      x+=S(b)*sg*l;
      y+=cg*l;
      z+=C(b)*sg*l
    }
    const G=new T.BufferGeometry;
    G.setAttribute('position',new T.BufferAttribute(new Float32Array(Q),3));
    G.computeVertexNormals();
    let at=0;
    k.add(G,()=>light(c[at++]),.08,null,WET)
  }
  limb(k,t=>[0,-.05+.13*t,0],t=>t>=1?0:.075-.03*t,t=>.3+.5*t,6,[0,.6,1],WET,.05)
}

/* ---- on walls: +z points away from the wall ---- */
// brackets: half plates like steps, thick where they grow out of the rock, thin and scalloped at the edge
function brackets(k,low){
  const P=low?[[0,-.2],[.62,-.07],[1,.045],[.8,.1],[0,.05]]:[[0,-.26],[.5,-.14],[1,.03],[.96,.09],[.66,.08],[0,.07]],n=P.length-1,rim=2;
  let c=0;
  for(const[x,y,r]of[[0,0,1],[.55,.42,.72],[-.5,.62,.6],[.1,-.42,.55]]){
    const nu=low?6:Math.round(11+9*r),sd=c++*2.3,A0=PI/2+.25,edge=a=>low?.1*S(a*2.3+sd):.1*S(a*2.3+sd)+.07*S(a*6.3+sd*2);
    k.at(x,y,0,0,()=>sheet(k,nu,n,(u,v)=>{
      const a=-A0+2*A0*(1-u),i=Math.round(v*n),[d,h]=P[i],f=r*d*(1+d*edge(a))*(1-.12*Math.pow(Math.abs(u*2-1),4)),lift=d*d*(.14+.07*S(a*3.1+sd)+(low?0:.05*S(a*6.3+sd*2+1)));
      return[S(a)*f,(h*(.6+.4*d)+lift)*Math.sqrt(r),C(a)*f*.92]
    },(u,v)=>{
      const i=Math.round(v*n),d=P[i][0],a=-A0+2*A0*(1-u);
      return light(i<rim?.1+.4*d:i==rim?1.55:.4+.6*d+(i==rim+1?.35:0)+(low?0:.16*S(d*17+sd)+.1*S(a*9)*d))
    },SKIN,.06))
  }
}
// tube sponges that come out of the rock and turn upward
function pipes(k,low){
  const nu=low?6:10,R=low?[0,.5,1,1.5,2]:[0,.25,.55,.85,1,1.25,1.6,2];
  let c=0;
  for(const[x,y,h,r]of[[0,0,1.25,.2],[.42,-.12,.9,.16],[-.4,.1,.75,.17],[.15,-.35,.6,.13]]){
    const sd=c++*1.9,p=t=>[x*(1+.3*t)+.04*S(t*5+sd),y-.06+h*(.12*t+.72*t*t),-.06+h*(.86*t-.34*t*t)];
    limb(k,t=>p(t<=1?t:1-.3*(t-1)),(t,a)=>{
      const e=1+.05*S(a*3+sd)+.05*S(a*2+sd*2+t*3);
      return t<=1?r*along([[0,.95],[.25,.68],[.7,.92],[1,1.08]],t)*e*(1+.05*S(t*11+sd)):r*mix(.84,0,sst(1.2,2,t))*e
    },(t,a)=>t<=1?.15+.8*sst(0,.9,t)+.1*S(a*5+sd)+.75*sst(.88,1,t):mix(1.5,-.3,sst(1,1.55,t)),nu,R,SKIN,.07)
  }
}
return{tubes,air,barrel,fingers,stag,scroll,table,anemone,worms,crust,limb,light,
  toadstool,stair,elkhorn,trumpets,embers,springs,brush,whips,pen,feather,brackets,pipes}})();
