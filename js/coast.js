/* The coast behind the boat dealer's dock (js/marina.js): a real beach with dunes, green hills with woods on them, a rocky point,
   a few houses among the trees, and shallow water in front (Tyler, Dec 28 2026: "too distinct from the rest of the game").
   +z is inland, the water lies at SEA. edge(x) is where the beach meets the water; js/surface.js works out the same line for the
   pale shallows and the foam, so change both. Behind the hills stands a green ridge with bare rock (Tyler, Dec 31 2026: "take it another step up"). ground(x,z) is how high the land is. land(k) is the land and what stands still on it.
   woods(material) gives everything there is a lot of, and thin(level) draws less of it on Medium and Low. gulls(material) are three or four birds, step(t) flies them. Load after cliffs.js. One global: COAST. */
const COAST=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,SEA=-.72;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const POINT=28; // the rocky point with the lighthouse
const edge=x=>21.3+26*(1-Math.exp(-x*x/9000))+1.1*S(x*.17+.4)*(1-Math.exp(-x*x/60))-8.5*Math.exp(-((x-POINT)**2)/110);
// smooth bumps: 0 to 1
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=ss(0,1,x-i),b=ss(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const hills=(x,z)=>vn(x*.017+3,z*.017)*.62+vn(x*.041,z*.041+7)*.27+vn(x*.1+5,z*.1)*.11;
const END=250; // how far the land goes to each side
// the ridge: sharp crests with valleys between them, highest left of the shop
const crest=(x,z)=>{const r=(a,b)=>1-Math.abs(vn(a,b)*2-1);return r(x*.0125+2.3,z*.011+1)*.6+r(x*.029+8,z*.026+3)*.27+r(x*.07+1,z*.066)*.13};
const ridge=(x,z,d)=>ss(62,170,d)*(9+62*crest(x,z)**1.7)*(.4+.75*Math.exp(-((x+48)**2)/1500)+.5*Math.exp(-((x-70)**2)/1100)+.35*Math.exp(-((x+130)**2)/1800))*(1-ss(130,END,Math.abs(x)));
function ground(x,z){
  const d=z-edge(x);
  if(d<0)return Math.max(SEA-3,SEA+d*.13);
  const dune=ss(9,17,d)*(.25+1.1*vn(x*.13+9,z*.16))*(1-.75*Math.exp(-(x*x)/70)); // low behind the shop
  return SEA+.95*(1-Math.exp(-d*.11))+dune+ss(16,75,d)*(2+23*Math.max(0,hills(x,z)-.22))*(1-ss(150,END,Math.abs(x)))+ridge(x,z,d)
}
// how much of the ground is green at a spot
const green=(x,z)=>ss(10,17,z-edge(x)+(vn(x*.5,z*.5)-.5)*7);
const slope=(x,z)=>Math.hypot(ground(x+.7,z)-ground(x-.7,z),ground(x,z+.7)-ground(x,z-.7))/1.4;
// is this spot taken? By the shop, by the dock, or by one of the houses
const HOUSES=[[-25,41,.25,'#e8b9a0'],[-39,48,.5,'#9cc6c9'],[-56,52,.3,'#f0dca8'],[44,49,-.45,'#a9cfae'],[60,55,-.3,'#efc3b4'],[-78,60,.5,'#dfe6e2'],[84,64,-.6,'#a8c4dc'],[-15,55,.1,'#f3e6c4']];
const taken=(x,z,r=0)=>Math.abs(x)<6+r&&z<30+r||Math.hypot(x-23,z-32)<2.6+r||HOUSES.some(h=>Math.hypot(x-h[0],z-h[1])<6+r);

/* ---- the land ---- a net that is fine at the water and wide in the hills */
function net(d0,d1,rows,cols,colour){
  const p=[],ix=[],g=new T.BufferGeometry;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols*2-1,x=END*(.32*u+.68*u*u*u),z=edge(x)+mix(d0,d1,Math.pow(j/rows,1.5));
    p.push(x,ground(x,z),z)
  }
  const w=cols+1;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return[g,colour]
}
const cs=n=>new T.Color(n),SAND=cs('#e6d2a4'),WET=cs('#bfa985'),DRY=cs('#a9a865'),GRASS=cs('#6f8f45'),DEEP=cs('#3f6233'),EARTH=cs('#8b7a55'),ROCK=cs('#8c8577'),FOREST=cs('#46693f'),HAZE=cs('#8fb3bd'),out=new T.Color;
function paint(x,y,z){
  const d=z-edge(x),n=vn(x*.35+2,z*.35),far=ss(70,240,Math.hypot(x,z));
  out.copy(WET).lerp(SAND,ss(.4,3.2,d+(n-.5)*1.2));
  out.lerp(DRY,ss(8,13,d+(n-.5)*8)*.8);
  out.lerp(GRASS,green(x,z));
  out.lerp(DEEP,ss(22,45,d)*(.35+.6*vn(x*.06,z*.06+4)));
  const steep=slope(x,z);
  out.lerp(EARTH,ss(.55,.95,steep)*.6);
  out.lerp(FOREST,ss(80,105,d));
  out.lerp(ROCK,ss(.95,1.35,steep+(n-.5)*.5)*ss(55,90,d)*.9);
  return out.lerp(HAZE,far*.5)
}
function house(k,x,z,ry,c){
  const trim=['#4f7f86','#b5573f','#4c6f58','#d9a441'][Math.abs(x)%4|0],y=ground(x,z)-.5,W=7.5,D=6,H=3.2,g=(q,o=0)=>{const s=new T.Shape;s.moveTo(-D/2-o,0);s.lineTo(D/2+o,0);s.lineTo(0,2);return new T.ExtrudeGeometry(s,{depth:q,bevelEnabled:false}).translate(0,0,-q/2).rotateY(PI/2)};
  // a window in a wall that faces +z at d: the glass 10 cm in front of the wall and the white wood 10 cm in front of that,
  // side by side and never thin layers, or it flickers from out at sea (Tyler, Dec 31 2026)
  const frame=(x,d)=>{
    k.bx(.95,1.15,.26,x,2.75,d,'#34505c',0,0,0,0,21);
    for(const s of[1,-1]){
      k.bx(.1,1.35,.4,x+s*.525,2.75,d,'#f7f4ea');
      k.bx(.95,.1,.4,x,2.75+s*.625,d,'#f7f4ea')
    }
    k.bx(.07,1.15,.4,x,2.75,d,'#f7f4ea');
    k.bx(.95,.07,.39,x,2.75,d,'#f7f4ea')
  };
  k.at(x,y,z,ry+PI,()=>{
    k.bx(W+.5,1.2,D+.5,0,.3,0,'#b9b2a2');
    // siding: real boards 5 cm in front of the wall, with the darker wall showing between them (Tyler, Dec 31 2026)
    const dark='#'+new T.Color(c).multiplyScalar(.5).getHexString();
    k.bx(W,H,D,0,.9+H/2,0,dark);
    k.add(g(W),dark,0,k.m(0,.9+H,0));
    for(let i=0,h=0;h<H+1.8;i++,h=i*.235){
      const top=h+.2,w=h<H-.1?D+.1:(D+.1)*(1-(top-H)/2);
      if(w>.2)k.bx(W+.1,.2,w,0,.9+h+.1,0,c)
    }
    for(const a of[1,-1])for(const b of[1,-1])k.bx(.26,H+.02,.26,a*(W/2-.03),.9+H/2,b*(D/2-.03),'#f7f4ea');
    for(const s of[1,-1]){
      const l=Math.hypot(D/2+.6,2.4);
      k.at(0,.9+H+.92,s*(D/4+.12),s>0?0:PI,()=>{
        // the roof, and shingles on it: rows that lie over each other, each one a little lighter or darker
        const tilt=Math.atan2(2,D/2),up=C(tilt),in_=S(tilt),L=new T.Color('#7d6a5c');
        k.bx(W+.9,.12,l,0,0,0,'#5f5046',0,0,tilt);
        for(let r=0;r<10;r++)for(let i=-1;i<9;i++){
          const w=(W+.96)/8.5,x0=Math.max(-W/2-.48,-W/2-.48+(i+(r%2?.5:1))*w),x1=Math.min(W/2+.48,-W/2-.48+(i+1+(r%2?.5:1))*w-.03),t=(r+.5)/10-.5;
          if(x1-x0<.05)continue;
          k.bx(x1-x0,.07,l/10+.05,(x0+x1)/2,-t*l*in_+.1*up,t*l*up+.1*in_,'#'+L.clone().multiplyScalar(.82+.36*hash(r*13+i,x+s)).getHexString(),0,0,tilt+.07)
        }
      });
      frame(s*2.1,D/2);
      for(const q of[1,-1])k.bx(.36,1.35,.26,s*2.1+q*.8,2.75,D/2,trim);
      k.at(0,0,.3,s*PI/2,()=>frame(0,W/2));
      k.bx(2.9,.05,.05,s*2.1,1.75,D/2+1.85,'#f7f4ea');
      for(let i=0;i<8;i++)k.bx(.045,.8,.045,s*(.85+i*.36),1.35,D/2+1.85,'#f7f4ea')
    }
    k.bx(W+1,.12,.34,0,.9+H+2.06,0,'#665548');
    for(const s of[1,-1])k.bx(.11,2.2,.4,s*.5,2,D/2,'#f7f4ea');
    k.bx(1.11,.11,.4,0,3.05,D/2,'#f7f4ea');
    k.bx(.88,2.1,.26,0,1.95,D/2,trim);
    k.bx(.8,1.7,.8,-W*.28,.9+H+1.5,-1,'#b07a62');
    for(let i=0;i<4;i++)k.bx(1.6,.18,.34,0,.72-i*.2,D/2+2.1+i*.32,'#d8d2c2');
    k.bx(W,.14,1.9,0,.86,D/2+1,'#a58a66',0,0,0,0,16);
    k.bx(W+.4,.1,2.2,0,3.75,D/2+1.05,'#f3efe4',0,0,.1);
    for(const q of[-3.5,-1.2,1.2,3.5])k.bx(.12,2.9,.12,q,2.3,D/2+1.85,'#f7f4ea')
  })
}
function land(k){
  k.add(...net(-9,15,30,150,paint),0,null,7);
  k.add(...net(15,95,24,120,paint),0,null,20);
  k.add(...net(95,290,34,150,paint),0,null,20);
  beach(k);
  for(const h of HOUSES)house(k,...h);
  // the point: broken rock, higher towards the middle, wet and dark at the bottom
  for(let i=0;i<34;i++){
    const a=i*2.4,r=1.5+7.2*Math.sqrt(hash(i,2)),x=23.5+S(a)*r*1.1,z=edge(23.5)+1.2+C(a)*r*.55,b=.35+1.05*hash(i,6)*(1-r/13);
    k.add(CLIFFS.hew(2,i%7,[b*1.3,b*.85,b*1.1],13),['#8d8471','#9a917d','#7b7466'][i%3],.004,k.m(x,Math.max(SEA-.1,ground(x,z))+b*.12,z,.3*S(i),i*1.7,.3*C(i)),8)
  }
}

// on the sand: what the sea brought, and what people left there for the day
function beach(k){
  const on=(x,d,ry,f)=>k.at(x,ground(x,edge(x)+d),edge(x)+d,ry,f);
  // wet rocks in the shallows and on the sand
  for(let i=0;i<46;i++){
    const u=hash(i,31)*2-1,x=(u<0?-9:9)+u*78,d=mix(-3.2,3.4,hash(i,32)),b=.18+.75*hash(i,33)**2.2,z=edge(x)+d;
    if(Math.abs(x-POINT)<12)continue;
    k.add(CLIFFS.hew(2,i%7,[b*1.35,b*.8,b],9),['#7d7566','#8f8674','#6c675c'][i%3],0,k.m(x,Math.max(SEA-.12,ground(x,z))+b*.1,z,.3*S(i),i*1.7,0),8)
  }
  // driftwood, bleached by the sun
  for(const[x,d,a,l]of[[-12,5.2,.3,2.6],[-31,4.6,-.5,3.4],[14.5,5.6,2.7,2.2],[45,5,.2,3.1],[-52,5.4,.9,2.7]])on(x,d,a,()=>{
    k.pipe([[-l/2,.1,0],[-l*.2,.17,.12],[l*.2,.13,-.05],[l/2,.3,.1]],.085,'#c3b7a2');
    k.pipe([[0,.16,.05],[l*.12,.38,.3],[l*.2,.62,.38]],.04,'#b8ab95');
    k.pipe([[-l*.25,.15,.08],[-l*.33,.35,-.22]],.035,'#b8ab95')
  });
  // two loungers under a parasol, three times
  for(const[x,d,a,c]of[[-13.5,7.4,.15,'#2f8f9a'],[-19.5,7.8,-.1,'#e8b23c'],[12.2,7.6,-.2,'#d9603c']])on(x,d,a,()=>{
    k.st([0,-.2,0],[.1,2.35,0],.03,'#f5f3ec',10);
    for(let i=0;i<10;i++){
      const g=new T.ConeGeometry(1.45,.5,1,1,true,i*TAU/10,TAU/10),h=g.clone().scale(1,1,1),J=h.index.array;
      for(let j=0;j<J.length;j+=3)[J[j],J[j+1]]=[J[j+1],J[j]];
      for(const q of[g,h])k.add(q,i%2?'#f5f3ec':c,.02,k.m(.1,2.2,0),17)
    }
    for(const s of[1,-1])k.at(s*.95,.02,-.1,0,()=>{
      k.bx(.66,.05,1.35,0,.3,-.25,'#f7f4ea');
      k.bx(.66,.05,.8,0,.55,.72,'#f7f4ea',0,0,-.72);
      k.bx(.56,.05,1.3,0,.345,-.25,c,0,0,0,0,17);
      k.bx(.56,.05,.72,0,.6,.71,c,0,0,-.72,0,17);
      for(const e of[-.8,.35])for(const q of[-.28,.28])k.bx(.05,.3,.05,q,.15,e,'#f7f4ea')
    })
  });
  // kayaks for hire, pulled up beside the shop
  ['#d9603c','#e8b23c','#2f8f9a','#7fae52'].forEach((c,i)=>on(8.6+i*1.05,5.6+.25*(i%2),.12-.05*i,()=>{
    k.add(new T.SphereGeometry(1,20,12).scale(.36,.2,1.75),c,0,k.m(0,.17,0),21);
    k.add(new T.SphereGeometry(1,16,8).scale(.2,.09,.5),'#22312f',0,k.m(0,.31,-.05),0)
  }))
}

/* ---- what there is a lot of ---- */
const pushed=(p,ix,n)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
/* A crown of leaves: dark inside, and small leaves all over it that point outward. Each blob is [x, y, z, size, how flat] */
function crown(k,blobs,n,leaf,tones,seed){
  for(const[x,y,z,r,f]of blobs)k.add(new T.IcosahedronGeometry(r*.86,1),tones[0],0,k.m(x,y,z,0,seed,0,1,f,1),0);
  tones.forEach((c,t)=>{
    const p=[],ix=[],nn=[],v=new T.Vector3,a=new T.Vector3,b=new T.Vector3;
    for(let i=t;i<n;i+=tones.length){
      const[X,Y,Z,r,f]=blobs[i%blobs.length],y=1-1.75*hash(i,seed+1),g=i*2.4+hash(i,seed),q=Math.sqrt(1-Math.min(1,y*y)),low=y<-.1;
      if(low!=(t==0)&&tones.length>1&&hash(i,9)>.25)continue; // the dark ones hang below, the light ones on top
      v.set(S(g)*q,y,C(g)*q);
      a.set(C(g),.5*(hash(i,4)-.5),-S(g)).normalize();
      b.crossVectors(v,a).normalize();
      const o=v.clone().multiplyScalar(r*(.86+.24*hash(i,7))),s=leaf*(.7+.6*hash(i,3)),m=p.length/3;
      o.y*=f;
      for(const[e,h,w]of[[0,-.9,.05],[-.5,0,.12],[.5,0,.12],[0,1,-.1]])p.push(X+o.x+(a.x*e+b.x*h+v.x*w)*s,Y+o.y+(a.y*e+b.y*h+v.y*w)*s,Z+o.z+(a.z*e+b.z*h+v.z*w)*s);
      for(let j=0;j<4;j++)nn.push(v.x*.75,v.y*.6+.55,v.z*.75);
      ix.push(m,m+2,m+1,m+1,m+2,m+3,m,m+1,m+2,m+1,m+3,m+2)
    }
    k.add(pushed(p,ix,nn),c,.01,null,0)
  })
}
function palm(k,h,lean,fronds,seed){
  const at=t=>[lean*t*t,h*t,0],n=22,p=[],ix=[],nn=[];
  // the trunk in one piece, a little thicker at every ring
  for(let j=0;j<=n;j++)for(let i=0;i<8;i++){
    const t=j/n,[x,y]=at(t),a=i*TAU/8,r=mix(.2,.1,t**.6)*(j%2?1.1:.94)+.12*Math.exp(-t*16);
    p.push(x+S(a)*r,y,C(a)*r);
    nn.push(S(a),j%2?.35:-.35,C(a))
  }
  for(let j=0;j<n;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8;ix.push(a,b,b+8,a,b+8,a+8)}
  k.add(pushed(p,ix,nn),'#9a8468',0,null,0);
  const[X,Y]=at(1);
  for(let i=0;i<4;i++)k.sp(.12,X+S(i*1.9)*.17,Y-.12,C(i*1.9)*.17,'#6d5a2e',0,1,1.15,1,8);
  // leaves: a bent rib with narrow blades on both sides, the old ones hang and are yellower
  for(const[pick,c]of[[f=>f<fronds*.38,'#4f8a38'],[f=>f>=fronds*.38&&f<fronds*.8,'#356b2f'],[f=>f>=fronds*.8,'#8f9445']]){
    const q=[],id=[],no=[];
    for(let f=0;f<fronds;f++){
      if(!pick(f))continue;
      const a=f*2.4+seed,r=2.35+.35*S(f*5),up=1.25-1.75*f/fronds,B=t=>[X+S(a)*r*t*(1-.12*t),Y+.05+up*t*1.15-1.7*t*t,C(a)*r*t*(1-.12*t)],sx=C(a),sz=-S(a);
      for(let i=1;i<24;i++){
        const t=i/24,b=B(t),e=B(t+.05),l=.78*S(PI*Math.min(1,t*.86+.12))**.7,m=q.length/3;
        for(const s of[1,-1]){
          const o=q.length/3,tip=[b[0]+s*sx*l+S(a)*l*.5,b[1]-l*(.34+.2*t),b[2]+s*sz*l+C(a)*l*.5];
          q.push(...b,...e,...tip);
          for(let v=0;v<3;v++)no.push(s*sx*.35+S(a)*.2,.85,s*sz*.35+C(a)*.2);
          id.push(o,o+1,o+2,o,o+2,o+1)
        }
      }
      k.pipe([B(0),B(.35),B(.7),B(1)],.016,'#8a9a50')
    }
    k.add(pushed(q,id,no),c,.02,null,0)
  }
}
const SETS={
  tree:k=>{
    k.cy(.16,.3,3.2,0,1.6,0,'#6f5a43',0,8);
    k.st([0,2.4,0],[1.1,3.9,.3],.1,'#6f5a43',6);k.st([0,2.6,0],[-1,4,-.5],.1,'#6f5a43',6);
    crown(k,[[0,5.1,0,1.9,.8],[1.5,4.3,.5,1.35,.75],[-1.4,4.4,-.6,1.45,.75],[.1,4.2,-1.4,1.25,.75],[-.3,4.1,1.4,1.3,.75]],330,.42,['#2f4d2a','#47703a','#5f8b45'],3)
  },
  pine:k=>{
    k.cy(.1,.24,7.6,0,3.8,0,'#6a5140',0,8);
    crown(k,[[0,7.6,0,1,.7],[.9,6.6,.3,1,.5],[-.9,6.3,-.2,1.05,.5],[.2,5.7,-1,1,.5],[-.1,5.4,1,.95,.5],[.1,8.5,0,.6,.9]],250,.34,['#2b4a37','#3d6446','#557d50'],8)
  },
  // a palm: a ringed trunk that leans, a full head of feather leaves, and a few nuts
  palm:k=>palm(k,7,1.5,13,1),
  palmer:k=>palm(k,5.4,.5,12,2),
  // the ones that show what coast this is: a flame tree, and bougainvillea
  flame:k=>{
    k.cy(.14,.27,2.8,0,1.4,0,'#7a6550',0,8);
    for(const a of[0,2.1,4.2])k.st([0,2.3,0],[S(a)*1.5,3.6,C(a)*1.5],.09,'#7a6550',6);
    crown(k,[[0,4.2,0,1.7,.5],[1.6,3.8,.5,1.4,.5],[-1.5,3.8,-.7,1.45,.5],[.2,3.7,-1.7,1.25,.5],[-.4,3.7,1.6,1.3,.5]],420,.34,['#45622f','#d2492a','#f0803a'],4)
  },
  flower:k=>crown(k,[[0,.55,0,.8,.85],[.75,.4,.2,.6,.85],[-.65,.42,-.3,.65,.85]],260,.17,['#3c5f31','#d23d86','#f07ab0'],6),
  // broad leaves in a rosette, and ferns
  leafy:k=>{
    for(const[n,l,w,up,c]of[[9,1.1,.2,.55,'#3f7a3c'],[7,.85,.17,.95,'#69a04a']]){
      const p=[],ix=[],nn=[];
      for(let i=0;i<n;i++){
        const a=i*TAU/n+l,sa=S(a),ca=C(a),m=p.length/3;
        for(let j=0;j<=5;j++){
          const t=j/5,r=l*(1-.18*up)*t,y=l*up*1.3*t-.75*l*t*t*(1.25-up*.5),q=w*S(PI*Math.min(1,.1+t*.9))**.8;
          for(const e of[-1,0,1])p.push(sa*r+ca*q*e,y+(e?.05:0),ca*r-sa*q*e),nn.push(-sa*.2+ca*e*.25,.95,-ca*.2-sa*e*.25)
        }
        for(let j=0;j<5;j++)for(const e of[0,1]){const o=m+j*3+e;ix.push(o,o+1,o+4,o,o+4,o+3,o,o+4,o+1,o,o+3,o+4)}
      }
      k.add(pushed(p,ix,nn),c,.01,null,0)
    }
  },
  // far up the ridge only the round tops of the trees show
  canopy:k=>crown(k,[[0,1.6,0,2.6,.75],[2.7,1.1,.8,2,.75],[-2.4,1.2,-1,2.2,.75],[.3,1,-2.8,1.9,.75],[-.6,.9,2.6,1.9,.75]],90,1.15,['#456a46','#527a4a','#688f54'],7),
  bush:k=>crown(k,[[0,.42,0,.72,.75],[.62,.3,.2,.5,.8],[-.55,.32,-.25,.55,.75]],190,.2,['#33532c','#527a3c','#7a9b4c'],5),
  grass:k=>{
    for(const[c,o]of[['#8f9f56',0],['#b9b272',1]]){
      const p=[],ix=[],n=[];
      for(let i=o;i<16;i+=2){
        const a=i*2.4,l=.42+.3*hash(i,2),x=S(a)*.1,z=C(a)*.1,lean=.14+.22*hash(i,4),m=p.length/3,w=.013;
        for(const[t,q]of[[0,1],[.55,.8],[1,0]])for(const s of q?[1,-1]:[0])p.push(x+S(a)*lean*t*t+C(a)*w*q*s,l*t-.04,z+C(a)*lean*t*t-S(a)*w*q*s),n.push(S(a)*.3,.95,C(a)*.3);
        for(const[e,f,g]of[[0,1,2],[1,3,2],[2,3,4]])ix.push(m+e,m+f,m+g,m+e,m+g,m+f)
      }
      k.add(pushed(p,ix,n),c,.01,null,0)
    }
  }
};
// where they grow: [what, how many tries, from and to in metres from the water, how wide the strip is, sizes, how thick]
const GROW=[['grass',1700,6.5,24,75,[.8,1.5],(x,z)=>vn(x*.22,z*.22)>.42],['bush',380,11,46,110,[.8,1.9],(x,z)=>vn(x*.12+4,z*.12)>.38],
  ['leafy',420,10,34,90,[.8,1.7],(x,z)=>vn(x*.16+9,z*.16)>.45],['flower',130,10,32,90,[.8,1.6],(x,z)=>vn(x*.1+7,z*.1+2)>.5],
  ['palm',74,8.5,26,120,[.8,1.2],(x,z)=>vn(x*.09+1,z*.09)>.3],['palmer',60,8.5,34,130,[.75,1.15],(x,z)=>vn(x*.09+5,z*.09)>.35],
  ['flame',46,17,60,110,[.85,1.4],(x,z)=>vn(x*.07+3,z*.07)>.45],
  ['tree',520,22,100,215,[.85,1.5],(x,z)=>vn(x*.05+1,z*.05)>.36],['pine',150,40,112,215,[.8,1.35],(x,z)=>vn(x*.05+1,z*.05)<.5],
  ['canopy',2100,88,275,190,[.75,2.1],(x,z)=>slope(x,z)<1.05+.5*vn(x*.1,z*.1)]];
let sets=[];
function woods(mat){
  const o=new T.Object3D;
  sets=GROW.map(([n,tries,a,b,wide,[s0,s1],ok],t)=>{
    const L=[];
    for(let i=0;i<tries;i++){
      const u=hash(i,t*7+1)*2-1,x=wide*Math.sign(u)*Math.pow(Math.abs(u),1.25),z=edge(x)+mix(a,b,hash(i,t*7+2)**1.2);
      if(ok(x,z)&&!taken(x,z,/tree|flame|pine/.test(n)?1.5:0)&&(n=='grass'||n=='canopy'||slope(x,z)<.8)&&!(n.startsWith('palm')&&Math.abs(x)<8&&z<33))L.push([x,z,mix(s0,s1,hash(i,t*7+3)),hash(i,t*7+4)*TAU])
    }
    const k=new MODELS.Kit;
    SETS[n](k);
    const m=new T.InstancedMesh(k.geo(),mat,L.length);
    // in no order, so leaving out the last ones thins them out evenly
    L.forEach(([x,z,s,r],i)=>{o.position.set(x,ground(x,z)-.06*s,z);o.rotation.set(.05*S(i),r,.05*C(i));o.scale.set(s,s*(.9+.2*hash(i,5)),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
    m.computeBoundingSphere(); // nothing is drawn while you look out to sea
    m.receiveShadow=true;
    m.all=L.length;
    return m
  });
  return sets
}
let was=-1;
function thin(level){
  if(level==was)return;
  was=level;
  for(const m of sets)m.count=Math.round(m.all*(level<2?1:level<3?.6:.32))
}
/* ---- gulls ---- each on a ring of its own over the beach and the end of the dock */
const birds=[];
function gulls(mat){
  const g=GULLKIT.build(false),geo={};
  for(const n of['body','head','inL','inR','outL','outR'])geo[n]=g[n].geo();
  birds.length=0;
  return[[3,6,19,9,1],[-14,14,15,12,-1],[20,16,24,15,1],[-2,-12,17,11,-1]].map(([x,z,r,h,way],i)=>{
    const o=new T.Group,b={o,x,z,r,h,way,i,in:[],out:[]},mesh=(n,to,at)=>{const m=new T.Mesh(geo[n],mat);m.position.set(...at);m.castShadow=false;to.add(m);return m};
    mesh('body',o,[0,0,0]);
    mesh('head',o,GULLKIT.NECK);
    const[X,Y,Z]=GULLKIT.SHOULDER;
    for(const[s,n]of[[1,'L'],[-1,'R']]){const w=mesh('in'+n,o,[s*X,Y,Z]);b.in.push(w);b.out.push(mesh('out'+n,w,[s*GULLKIT.WRIST,0,0]))}
    birds.push(b);
    return o
  })
}
function step(t){
  for(const b of birds){
    const a=t*b.way*4.2/b.r+b.i*1.9,flap=ss(.35,.8,S(t*.37+b.i*2)),up=flap*.5*S(t*7.5+b.i);
    b.o.position.set(b.x+S(a)*b.r,b.h+1.4*S(t*.23+b.i),b.z+C(a)*b.r);
    b.o.rotation.set(0,a+b.way*PI/2,-b.way*.32,'YXZ');
    b.in.forEach((w,j)=>w.rotation.z=(j?-1:1)*(.12+up));
    b.out.forEach((w,j)=>w.rotation.z=(j?-1:1)*(-.2+up*.7-flap*.25*C(t*7.5+b.i)))
  }
}
return{edge,ground,land,woods,gulls,step,thin,POINT}
})();
