/* Big rock you can swim through: pillars, arches, a hill with a cave in it, a canyon, a stone gate and a giant stone turtle.
   One global: CRAGS. Load after cliffs.js. Only shapes: js/game/crags.js puts them in the sea.
   Every shape is a function f(x,y,z) that says how far a spot is from its stone: below 0 is inside. The same function makes the
   model and stops a swimmer, so what you see is exactly what you bump into. y = 0 is the sand, and one unit is a metre.
   CRAGS.L[id]  {f, box:[low corner, high corner], r: how far it reaches, paint: 'reef' or 'kelp', st: size of the finest net}
   CRAGS.mesh(id, st)  the model, with a net of st metres: {p,n,c,i} */
const CRAGS=(()=>{
const S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2,{n3}=PLACES,hyp=Math.hypot,abs=Math.abs,min=Math.min,max=Math.max;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const cap=(x,y,z,a,b,r,q=r)=>{
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);
  return hyp(px-bx*t,py-by*t,pz-bz*t)-mix(r,q,t)
};
const egg=(x,y,z,a,b,c)=>{
  const k=hyp(x/a,y/b,z/c),g=hyp(x/(a*a),y/(b*b),z/(c*c));
  return g<1e-6?-min(a,b,c):k*(k-1)/g
};
/* Layers: hard beds stick out as ledges, soft ones are washed out beneath them. The beds dip a little and are not all as thick */
const beds=(x,y,z,s)=>{
  const v=(y+x*.05+z*.03+1.6*n3(x*.09+s,y*.05,z*.09))/3.1,i=Math.floor(v),t=v-i,hard=.45+.75*n3(i*7.3+s,1.5,2.5);
  return hard*(ss(.12,.5,t)*ss(1,.9,t)-.35)*(.25+1.25*ss(.3,.7,n3(x*.13+s,y*.08,z*.13+7)))
};
const rough=(x,y,z,s)=>(n3(x*.17+s,y*.13,z*.17)-.5)*3.2+(n3(x*.5+s,y*.42,z*.5+3)-.5)*1.1+(n3(x*1.25,y*1.1+s,z*1.25)-.5)*.42;
// weathered limestone: a plain shape with beds and lumps on it. am: how strong
const worn=(d,x,y,z,s,am=1)=>d>4?d-1.6:d-am*(beds(x,y,z,s)*1.05+rough(x,y,z,s)*.8);

/* a pillar: thin at the waist, a wide head like a tree. lean: how far the top is to one side */
function pillar(x,y,z,h,r,s,lean=0){
  const u=y/h,b=lean*u*u,q=hyp(x-b*C(s*2.1),z-b*S(s*2.1)),w=r*(.72+.62*ss(.22,-.06,u)+.5*ss(.45,.86,u)+.12*S(u*9+s));
  return smax((q-w)*.86,y-h-.9*(n3(x*.2,s,z*.2)-.5)*2,3.2)
}
// an arch along a curve of points, thicker at the feet
const bow=(x,y,z,P,r)=>{
  let d=1e9;
  for(let i=1;i<P.length;i++)d=smin(d,cap(x,y,z,P[i-1],P[i],r(P[i-1][1]),r(P[i][1])),1.4);
  return d
};
const L={};
const add=(id,o)=>L[id]={id,st:.55,paint:'reef',...o};

/* ---- the home reef ---- */
// three towers with a hollow crown between them, joined high up by two bridges
add('towers',{r:25,fine:.68,box:[[-25,-3,-24],[25,41,24]],f(x,y,z){
  let d=pillar(x+9,y,z-5,36,6.2,1,2);
  d=min(d,pillar(x-10,y,z-7,27,5.6,2.4,-1.5));
  d=min(d,pillar(x-1,y,z+12,21,6.6,4.1,1));
  d=min(d,pillar(x+17,y,z+11,12,4,5.3,0));
  d=min(d,pillar(x-18,y,z+7,9,3.6,6.7,0));
  d=smin(d,bow(x,y,z,[[-8,21,5],[-3,24.5,7],[4,24,8],[10,20,7]],()=>1.7),3);
  d=smin(d,bow(x,y,z,[[-9,12,3],[-7,16,-3],[-3,16.5,-8],[1,13,-12]],()=>1.6),3);
  d=worn(d,x,y,z,3);
  // a round window through the tallest one
  return smax(d,-(hyp(x+9.5,y-13.5,(z-5)*.12)-2.6),1.2)
}});
// a green hill that is hollow: three ways in, and a roof with holes where the sun falls through
add('cave',{r:22,fine:.62,lush:.36,box:[[-23,-3,-22],[23,19,22]],hollow:[0,3.5,0,12.5,8.6,11.5],f(x,y,z){
  let d=egg(x,y+1,z,19,15.5,18);
  d=smin(d,egg(x-13,y,z+9,8,8,7),5);
  d=smin(d,egg(x+14,y,z-8,7,10,7),5);
  d=worn(d,x,y,z,9,.95);
  if(d>3)return d;
  const j=(n3(x*.3,y*.3+4,z*.3)-.5)*2.2;
  let h=egg(x,y-3,z,12.5,8.4,11.5)+j;
  h=smin(h,cap(x,y,z,[4,2.4,8],[7,2.6,21],3.3,3.9)+j*.5,2);
  h=smin(h,cap(x,y,z,[-8,3,2],[-22,3.4,5],2.8,3.6)+j*.5,2);
  h=smin(h,cap(x,y,z,[3,3,-8],[-3,4.4,-22],2.7,3.5)+j*.5,2);
  // holes in the roof
  h=min(h,hyp(x-1.5,z-1.5)-3+j*.5+max(0,4-y));
  h=min(h,hyp(x+6.4,z+3.4)-1.7+j*.3+max(0,4-y));
  h=min(h,hyp(x-6.6,z+5)-1.35+j*.3+max(0,4-y));
  // it keeps two stone columns inside
  h=max(h,-(hyp(x-6,z+1.5)-1-.05*(y-5)*(y-5)));
  h=max(h,-(hyp(x+5.4,z-5.6)-.8-.05*(y-4)*(y-4)));
  return smax(d,-h,.9)
}});
/* The sleeping turtle: a hill somebody carved long ago. It faces +z. Its shell is hollow */
const plate=(x,z)=>{
  // the plates of a shell: a row down the middle and two on each side, with grooves between them. [how close to a groove, which plate]
  const X=abs(x),mid=X<3.5,v=(z+(mid?0:2.7))/5.4,i=Math.round(v),e=mid?3.5-X:min(X-3.5,abs(X-10.2)),edge=min(e,(.5-abs(v-i))*5.4);
  return[ss(.75,.1,edge),i*3+(mid?0:X<10.2?1:2)*(x<0?7:11)]
};
// the heights of the closed eyelids and of the mouth, along the head
const LIFT=2,lid=z=>6.7+.13*(z-25)*(z-25),gape=z=>4.75+.03*(z-25.5)*(z-25.5);
add('turtle',{r:29,kind:20,fine:.47,lush:.16,box:[[-27,-3,-24],[27,17,33]],hollow:[0,1,-1,8.6,8,11],free:(x,y,z)=>y>5&&z<9&&plate(x,z+2)[0]>.2,
  // stone plates in two warm tones, green in the grooves
  tint(x,y,z,c){
    if(z>13.5||y<4.4){
      const X=abs(x),K=[.80,.66,.43];
      let l=0;
      if(z>13.5){
        // the head: a darker horny beak, seams between big scales, the eyelids and the mouth
        const Y=y-LIFT,b=ss(26,27.2,z+(6-Y)*.25),e=hyp(X-2.75,Y-7.2,z-24.8);
        K[0]=mix(K[0],.46,b);K[1]=mix(K[1],.31,b);K[2]=mix(K[2],.14,b);
        l=max(e<2.1?ss(.42,.2,abs(Y-lid(z))):0,ss(.36,.12,abs(e-1.7)),ss(.36,.14,abs(Y-gape(z)))*ss(22.6,23.4,z));
        if(e>1.95&&Y>5.6&&b<.5)l=max(l,ss(.34,.12,min(X>1.3||z<21?abs(z-20.9-.1*X*X):9,abs(z-17.9-.1*X*X),abs(hyp(x/1.5,(z-22.9)/2.1)-1)*1.5,z>25?X:9)))
      }
      for(const i of[0,1,2])c[i]=mix(c[i],K[i],.8)*(1-.72*l);
      return
    }
    const[g,i]=plate(x,z+2),t=.8+.45*n3(i*3.3,1.5,.5),K=[.86*t,.62*t,.34*t],M=[.15,.24,.07];
    for(const q of[0,1,2])c[q]=mix(mix(c[q],K[q],.7),M[q],g*.85)
  },f(x,y,z){
  const X=abs(x);
  // shell: a dome with a rim
  let d=egg(x,y-1.6,z+2,14,11.6,16.8);
  if(d<3)d+=.95*plate(x,z+2)[0]*ss(4,5.4,y)-.35;
  d=smin(d,smax(egg(x,y-3.1,z+2,17,2.6,20),y-4.9,.8),1);
  // neck and head, lifted a little, looking out over the sand
  const Y=y-LIFT,e=hyp(X-2.75,Y-7.2,z-24.8);
  let h=cap(x,y,z,[0,3.6,13],[0,5.2+LIFT,20.5],3.3,2.7);
  h=smin(h,egg(x,Y-6.3,z-22.8,4,3.6,4.8),1.6);
  // a beak like a hawk's: short, narrow and sloping down, with a hook over the lower jaw
  h=smin(h,cap(x,Y,z,[0,6.4,24.6],[0,5,28.6],2.9,.75),.8);
  h=smin(h,cap(x,Y,z,[0,5,28.3],[0,3.4,28.9],.8,.3),.7);
  h=smin(h,cap(x*.85,Y,z,[0,4.1,22.5],[0,4,27.2],2,.85),.5);
  h=smin(h,e-1.5,.15); // eye
  h=smax(h,-max(abs(Y-gape(z))-.17,22.8-z,z-27.6),.15); // mouth
  h=max(h,-max(abs(Y-lid(z))-.16,e-1.9,1.2-e)); // the line of the closed lids
  d=smin(d,h,1.2);
  // flippers, front and back, and a tail
  let f=smin(egg(X*.82+z*.57-18.5,(y-1.9),z*.82-X*.57+1.6,8.6,1.35,3.4),cap(X,y,z,[9,2.8,10],[14,2,10],2.6,2),2);
  f=smin(f,egg((X-13)*.75-(z+18)*.66,y-1.5,(z+18)*.75+(X-13)*.66,5,1.1,2.5),1);
  f=smin(f,cap(x,y,z,[0,2,-17],[0,1,-22.5],1.6,.4),1);
  d=smin(d,f,.9);
  if(d>3)return d;
  d-=.4*(n3(x*.3,y*.3,z*.3)-.5)+.26*(n3(x*1.1,y*1.1,z*1.1)-.5);
  // the room under the shell, its doors on both sides behind the front flippers, and lost plates in the roof
  const j=(n3(x*.35,y*.35+9,z*.35)-.5)*1.6;
  let k=egg(x,y-1,z+2,10.6,8.6,12.8)+j;
  k=smin(k,cap(X,y,z,[6,2.2,-3],[21,2.6,-6],2.5,3)+j*.4,1.5);
  const hole=(a,b,r)=>{k=min(k,max(abs(x-a),abs(z-b))-r+max(0,4-y))};
  hole(0,-2,2.5);hole(6.8,-4.7,2);hole(-6.8,-10.1,2);
  return smax(d,-k,.4)
}});
// two long walls with a lane of sand between them, and stone bridges over it
const lane=z=>7*S(z*.075)+2*S(z*.19+1);
add('canyon',{r:36,fine:.66,box:[[-24,-3,-36],[24,22,36]],f(x,y,z){
  const e=ss(36,24,abs(z)),v=x-lane(z),a=abs(v),left=v<0,top=(left?15:12)*(.62+.38*S(z*.13+(left?0:2)))*e+3*n3(z*.12,left?1:5,2)-(1-e)*4;
  const w=9.6+1.4*S(z*.21+(left?3:0)); // the middle of the wall
  // walls lean over the lane at the top
  let d=smax((abs(a+.16*y-w)-3.6-.12*max(0,7-y))*.85,y-top,2.6);
  d=smin(d,bow(v,y,z+9,[[-9,8,0],[-4,11.4,.6],[3,11.2,0],[9,7,-1]],()=>1.5),2.4);
  d=smin(d,bow(v,y,z-13,[[-9,7,1],[-3,9.8,0],[4,9.6,0],[9,6,1]],()=>1.25),2.2);
  d=worn(d,x,y,z,14);
  // windows in the walls
  d=smax(d,-(hyp((x+10-lane(1))*.15,y-3.4,z-1)-2.7),1);
  return smax(d,-(hyp((x-10-lane(20))*.15,y-3,z+20)-2.4),1)
}});
// a single arch and a mushroom of stone, for close to home
add('arch',{r:10,box:[[-11,-2.5,-5],[11,13,5]],f:(x,y,z)=>worn(bow(x,y,z,[[-6.8,-2,0],[-6.2,3.6,.4],[-3.6,7.6,0],[.6,9.2,-.3],[4.4,7.2,0],[6.6,3,.3],[7,-2,0]],q=>1.5+.9*ss(4,-1,q)),x,y,z,21,.62)});
add('table',{r:9,box:[[-10,-2.5,-10],[10,12,10]],f(x,y,z){
  let d=hyp(x*.95,z)-(1.9+1.9*ss(3,-1,y)+4.6*ss(3.4,7.2,y));
  d=smax(d*.72,y-8.6,2);
  return worn(d,x,y,z,33,.6)
}});
// a ring of cut stone, taller than a house, with a piece broken out of it
add('gate',{r:13,kind:20,lush:.5,box:[[-14,-3,-6],[14,20,6]],cut:1,f(x,y,z){
  const q=hyp(x,y-7.6),a=Math.atan2(x,y-7.6),n=(a/TAU+1)*26,seam=ss(.44,.5,abs(n%1-.5));
  let d=max(abs(q-8.4)-1.35,abs(z)-1.15);
  d=smax(d,-(hyp(abs(q-8.4),abs(z)-1.5)-.55),.12);        // a groove along the middle of both faces
  d=max(d,-(max(abs(q-8.4)-.0,-1)-.0)*0-9);
  d+=seam*.16;
  d=max(d,-(hyp(x-5.4,y-14.6,z*.6)-2.1+n3(x*1.4,y*1.4,z*1.4)*.9)); // the missing piece
  // two steps and a broken stone lying in front
  d=min(d,max(abs(x)-7.4,abs(z)-3.4,y-.55)+.1*n3(x,y,z));
  d=min(d,max(abs(x)-5.8,abs(z)-2.4,y-1.1)+.1*n3(x,y,z));
  const u=x-8.6,w=z-4,c=C(.5),s=S(.5);
  d=min(d,max(abs(u*c-w*s)-1.5,abs(u*s+w*c)-1,abs(y-.6)-1.05)-.08);
  return d-.16*(n3(x*1.3,y*1.3,z*1.3)-.4)
}});
/* ---- lower and rounder: hills and tiny caves (Tyler, Dec 31 2026: "not all of the new landscape should be spires") ---- */
// a green hill: smooth on top, broken off in a cliff on its +z side, with a short tunnel through one end
const hill=(x,y,z,s)=>{
  let d=egg(x,y+3,z+2,21,18.5,16);
  d=smin(d,egg(x+13,y+2,z-1,10,10,10),6);
  d-=1.3*(n3(x*.12+s,2,z*.12)-.5)+.35*(n3(x*.5,y*.5+s,z*.5)-.5);
  if(d>4)return d-1;
  const c=z-9-2.5*S(x*.16+s)-.12*(y-4),face=worn(c,x,y,z,s+4,.7);
  d=smax(d,face,1.1);
  let h=cap(x+13,y,z,[-1,2.3,-13],[2,2.9,13],2.9,3.5)+(n3(x*.35,y*.35+s,z*.35)-.5)*1.5;
  h=smin(h,egg(x-7,y-2.8,z-8,5.4,4.4,5)+(n3(x*.4,y*.4,z*.4+s)-.5)*1.2,1); // a hollow under the cliff
  return smax(d,-h,.8)
};
add('hill',{r:24,grass:5,lush:.12,fine:.62,box:[[-25,-3,-19],[23,18.5,15]],f:(x,y,z)=>hill(x,y,z,3)});
// boulders heaped over one small room: a door, a back way out and a hole in the roof
const den=(x,y,z,s)=>{
  let d=egg(x,y,z,7.4,6.4,6.8);
  d=smin(d,egg(x-5.4,y,z+3,4,3.6,3.8),1.2);
  d=smin(d,egg(x+5,y,z-3.4,3.7,4.3,3.4),1.2);
  d=worn(d,x,y,z,s,.62);
  if(d>2.5)return d;
  const j=(n3(x*.5,y*.5+s,z*.5)-.5)*1.1;
  let h=egg(x,y-1.6,z,4.6,3.3,4.2)+j;
  h=smin(h,cap(x,y,z,[0,1.7,2],[1.5,1.9,9],1.5,1.9)+j*.4,1);
  h=smin(h,cap(x,y,z,[-2,1.8,-2],[-5,2,-8],1.35,1.6)+j*.4,1);
  h=min(h,hyp(x+.6,z+.4)-1.1+j*.3+max(0,3-y));
  return smax(d,-h,.5)
};
add('den',{r:11,lush:.5,fine:.46,box:[[-10.5,-2,-9],[10.5,8.5,9]],hollow:[0,1.6,0,4.8,3.6,4.4],f:(x,y,z)=>den(x,y,z,41)});
// flat slabs that slid against each other, with gaps to swim under
add('slabs',{r:13,lush:.16,fine:.44,box:[[-12,-2.5,-9],[12,10,9]],f(x,y,z){
  let d=9;
  for(const[a,b,c,t,q,w,h,l]of[[-5,2.6,.5,.55,.1,5.6,.85,4.6],[1.2,3.6,-1,.62,-.25,6.2,.9,4],[6.6,2,1.4,.3,.3,4.2,.8,5],[-1,.4,4.6,-.12,.7,4.4,.9,2.6]]){
    const cq=C(q),sq=S(q),X=(x-a)*cq-(z-c)*sq,Z=(x-a)*sq+(z-c)*cq,Y=y-b,u=X*C(t)+Y*S(t),v=Y*C(t)-X*S(t);
    const p=abs(u)-w,r=abs(v)-h,g=abs(Z)-l;
    d=min(d,hyp(max(p,0),max(r,0),max(g,0))+min(0,max(p,r,g))-.45)
  }
  return worn(d,x,y,z,52,.42)
}});
// a long low back with holes clean through it
add('ridge',{r:25,grass:2.5,lush:.3,fine:.6,box:[[-25,-3,-9],[25,11,10]],f(x,y,z){
  const c=3*S(x*.11),t=ss(25,8,abs(x)),h=(6.6+1.6*S(x*.23+1))*t;
  let d=smax(hyp((z-c)*.92,max(0,y-h+4.6))-4.4-1.1*S(x*.31),y-h,2);
  d=max(d,abs(x)-24);
  d=worn(d,x,y,z,63,.7);
  if(d>3)return d;
  const j=(n3(x*.4,y*.4+7,z*.4)-.5)*1.3;
  let k=1e9;
  for(const[a,b,r]of[[-13,2.2,2.1],[-4.5,3.4,1.5],[4,2,2.4],[13.5,2.2,1.8]])k=min(k,hyp(x-a-.25*z,y-b)-r-.05*abs(z-c)+j);
  return smax(d,-k,.6)
}});
// a low ring of stone with a coral garden in it
add('bowl',{r:16,lush:1,fine:.6,box:[[-15,-2.5,-15],[15,6.5,15]],f(x,y,z){
  const q=hyp(x,z*1.08),a=Math.atan2(x,z),top=3.4+1.7*S(a*2+1)+1*S(a*5);
  let d=smax(abs(q-10.5-1.2*S(a*3))-2-.35*max(0,3-y),y-top,1.4);
  d=smin(d,egg(x-1,y,z+1,3,1.6,2.6),1.5);
  d=max(d,-(hyp(x*.8-2*S(z*.3),y-1.5)-2.7+max(0,-z)));  // the way in
  return worn(d,x,y,z,74,.6)
}});
/* ---- the Tall Kelp: a forest of stone ---- */
for(const[i,h,r,s,le]of[[1,40,6.4,1.7,3],[2,31,5,3.9,-2.5],[3,23,5.6,6.2,1.6],[4,15,4.4,8.8,0]])
  add('k'+i,{paint:'kelp',r:r*1.7+3,box:[[-r*2-3,-4,-r*2-3],[r*2+3,h+4,r*2+3]],f:(x,y,z)=>worn(pillar(x,y,z,h,r,s,le),x,y,z,s*5)});
// two pillars that have fallen against each other, with a gate below
add('k5',{paint:'kelp',r:19,box:[[-20,-4,-10],[20,31,10]],f(x,y,z){
  let d=pillar(x+11,y,z,27,5.2,2.2,0);
  d=min(d,pillar(x-11,y,z-1,21,4.8,5.1,0));
  d=smin(d,bow(x,y,z,[[-11,17,0],[-5,20.6,.5],[2,20.5,.4],[10,15,1]],()=>2.1),4);
  return worn(d,x,y,z,27)
}});

// and between the pillars something rounder: a small green hill with a hollow, and a boulder heap with a room in it
add('k6',{paint:'kelp',r:19,grass:3,lush:.3,fine:.66,box:[[-19.5,-3,-15],[18,14.5,12]],f:(x,y,z)=>hill(x*1.28,y*1.28,z*1.28,8)/1.28});
add('k7',{paint:'kelp',r:17,lush:.5,fine:.62,box:[[-16.5,-3,-14],[16.5,13,14]],hollow:[0,2.6,0,7.5,5.7,7],f:(x,y,z)=>den(x/1.6,y/1.6,z/1.6,47)*1.6});

/* The cave between the two holes in the reef's south-east slope (Tyler, Dec 31 2026: "the holes are begging for a cave to connect
   them"). The sea floor can't have a roof, so wilds.js digs a ditch from hole to hole and this stone lies in it, level with the sand
   round it: a passage with a room in the middle, and a window in the roof. y = 0 is the floor of the cave.
   UNDERPASS: where it stands, where the floor is, and how far x,z (in the sea) is from the passage, below 0 inside. */
const ROOM=[4.6,2.6],UNDERPASS={x:90,y:-23,z:122,far(x,z){
  const X=x-90,Z=z-122,a=cap(X,0,Z,[7,0,-8],[1,0,-.5],2.9),b=cap(X,0,Z,[1,0,-.5],[-6.5,0,9],3);
  return min(a,b,hyp(X-ROOM[0],Z-ROOM[1])-5.2)
},dig(x,z,h){
  // how deep the ditch is here. Only ever lower than it was
  if(x<74||x>108||z<104||z>142)return h;
  const t=ss(4.6,.4,UNDERPASS.far(x,z));
  return t>0?min(h,mix(h,UNDERPASS.y,t)):h
}};
add('tunnel',{r:19,lush:.22,fine:.52,box:[[-15,-2,-13],[17,15,16]],hollow:[ROOM[0],2,ROOM[1],5.9,5,5.9],
  // its sides are in the sand: things only grow on the roof and at the two mouths
  free:(x,y,z)=>y>11||hyp(x-7.4,z+7.6)<9||(z-x)*.707>4.5,f(x,y,z){
  const w=UNDERPASS.far(x+90,z+122),top=12.9+x*.05+(n3(x*.16,5,z*.16)-.5)*2.4;
  // as wide as the ditch and a little more, and cut back where the two holes are
  let d=smax(w-7.2,y-top,2.5);
  d=smax(d,5.6+max(0,y)*.2-hyp(x-7.4,z+7.6),1.5);
  d=smax(d,(z-x)*.707-3.6-max(0,13-y)*.5,1.5);
  d=worn(d,x,y,z,71,.6);
  if(d>3)return d;
  const j=(n3(x*.35,y*.35+9,z*.35)-.5)*1.5;
  let h=cap(x,y*.92,z,[11,2.3,-13],[1,2.5,-.5],2.9)+j*.6;
  h=min(h,cap(x,y*.92,z,[1,2.5,-.5],[-11,2.6,14.5],3,3.3)+j*.6);
  h=smin(h,egg(x-ROOM[0],y-2.4,z-ROOM[1],5.4,5.2,5.4)+j,1.8);
  h=min(h,hyp(x-ROOM[0]-.5,z-ROOM[1])-1.5+j*.3+max(0,4-y));
  return smax(d,-h,.7)
}});
/* The crest north-east of the boat was a ridge of sand-thin ground (Tyler, Jan 2 2027: "make this mountain near the starter zone
   thicker so it looks less 2d at the top"). The ground may not rise where people may have built, so this is rock laid over it: a back
   as high as the old edge, with a broad round top and steep sides. CREST.lay(H) feels where the edge runs, once, before the net is made.
   It makes way for a building like every other rock. x and z: where its middle is; y = 0 is that height in the sea. */
const CREST={x:74,z:-136,lay(H){
  const A=52,N=A*2+1,edge=[],T=CREST.T=new Float32Array(N*N);
  for(let x=-42;x<=42;x+=1.5)for(let z=-32;z<=32;z+=1.5){
    const X=x+CREST.x,Z=z+CREST.z,h=H(X,Z);
    if(h<9||hyp(x/42,z/32)>1)continue;
    // how far the ground drops on both sides, in the direction where it drops most
    let s=0;
    for(let a=0;a<8;a++){const c=C(a*PI/8)*5,e=S(a*PI/8)*5;s=max(s,min(h-H(X+c,Z+e),h-H(X-c,Z-e)))}
    if(s>2.5)edge.push([x,z,h+1-5*ss(.72,1,hyp(x/42,z/32))])
  }
  for(let i=0;i<N;i++)for(let k=0;k<N;k++){
    const x=i-A,z=k-A;
    let t=-9;
    for(const[a,b,h]of edge){const d=hyp(a-x,b-z);if(d<15)t=smax(t,h-Math.pow(d,2.3)/9.5,1.5)}
    T[i*N+k]=t
  }
},top(x,z){
  // the height of its back, between four spots a metre apart
  const A=52,N=A*2+1,a=cl(x+A,0,N-1.01),b=cl(z+A,0,N-1.01),i=Math.floor(a),k=Math.floor(b),u=a-i,v=b-k,T=CREST.T,o=i*N+k;
  return mix(mix(T[o],T[o+N],u),mix(T[o+1],T[o+N+1],u),v)
}};
add('crest',{r:46,lush:.16,fine:.8,box:[[-46,-4,-36],[46,35,36]],f(x,y,z){
  const t=CREST.top(x,z);
  if(y-t>12)return y-t-6;
  const a=CREST.top(x+1,z)-CREST.top(x-1,z),b=CREST.top(x,z+1)-CREST.top(x,z-1);
  return worn((y-t)/hyp(1,a*.5,b*.5),x,y,z,91,.75)
},tint(x,y,z,c){
  // the blue-green rock of the ground it lies on
  const l=(c[0]+c[1]+c[2])/3;
  c[0]=mix(c[0],l*.72,.75);c[1]=mix(c[1],l*1.12,.75);c[2]=mix(c[2],l*1.16,.75)
}});

/* ---- mossy boulders for the dales of Turtle Meadows: round, green on top, and never a spire ---- */
add('m1',{r:9,grass:1,lush:.35,fine:.58,box:[[-9,-2.5,-8.5],[9,11,8.5]],f(x,y,z){
  let d=egg(x,y-2.7,z,7.2,6.3,6.2);
  d=smin(d,egg(x-5,y-.6,z+3.4,3.6,3.6,3.4),1);
  return worn(d,x,y,z,111,.6)
}});
add('m2',{r:13,grass:1,lush:.35,fine:.66,box:[[-13,-2.5,-8],[13,10,8]],f(x,y,z){
  // a long one, cracked in two: the gap is wide enough to swim through
  let d=egg(x,y-1.8,z-S(x*.25),11.4,5.9,5.4);
  d=smax(d,-(abs(x-1.6-.25*z-.14*y)-1.25-.12*y),.6);
  return worn(d,x,y,z,123,.6)
}});
add('m3',{r:11.5,grass:1,lush:.35,fine:.62,box:[[-11.5,-2.5,-8],[11.5,13,8]],f(x,y,z){
  // one leans against the other, with a shady way through between them
  const c=C(.95),s=S(.95),u=(x-3.6)*c-(y-3.9)*s,v=(x-3.6)*s+(y-3.9)*c;
  let d=egg(x+4.8,y-2.8,z,5.4,6.6,5.8);
  d=min(d,egg(u,v,z+.5,7.6,2.3,5));
  return worn(d,x,y,z,137,.5)
}});

/* ---------- a net over a shape ---------- */
const COL={
  reef:{light:[.66,.55,.41],dark:[.42,.35,.30],pink:[.64,.33,.40],moss:[.20,.27,.08],low:[.55,.48,.36]},
  kelp:{light:[.60,.58,.44],dark:[.30,.33,.29],pink:[.62,.40,.24],moss:[.17,.25,.07],low:[.42,.43,.33]}
};
function mesh(id,st){
  const o=L[id],{f}=o,[a,b]=o.box,nx=Math.ceil((b[0]-a[0])/st)+1,ny=Math.ceil((b[1]-a[1])/st)+1,nz=Math.ceil((b[2]-a[2])/st)+1;
  const D=new Float32Array(nx*ny*nz).fill(9),at=(i,j,k)=>i+nx*(j+ny*k),B=4;
  // feel in big steps first: most of the box is empty water or solid stone
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const m=(B-1)/2,d=f(a[0]+(i+m)*st,a[1]+(j+m)*st,a[2]+(k+m)*st),far=abs(d)>st*B*1.25+1.6;
    for(let w=k;w<min(nz,k+B);w++)for(let v=j;v<min(ny,j+B);v++)for(let u=i;u<min(nx,i+B);u++)D[at(u,v,w)]=far?d:f(a[0]+u*st,a[1]+v*st,a[2]+w*st)
  }
  const id2=new Int32Array(nx*ny*nz).fill(-1),p=[],n=[],c=[],ix=[],E=[];
  for(let q=0;q<8;q++)for(const d of[1,2,4])if(!(q&d))E.push([q,q|d]);
  const e=max(.14,st*.4),V=new Float32Array(8),K=COL[o.paint];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;
    for(let q=0;q<8;q++){V[q]=D[at(i+(q&1),j+(q>>1&1),k+(q>>2&1))];if(V[q]<0)m++}
    if(!m||m==8)continue;
    let X=0,Y=0,Z=0,w=0;
    for(const[q,d]of E){
      if(V[q]<0==V[d]<0)continue;
      const t=V[q]/(V[q]-V[d]);
      X+=(q&1)+((d&1)-(q&1))*t;Y+=(q>>1&1)+((d>>1&1)-(q>>1&1))*t;Z+=(q>>2&1)+((d>>2&1)-(q>>2&1))*t;w++
    }
    const x=a[0]+(i+X/w)*st,y=a[1]+(j+Y/w)*st,z=a[2]+(k+Z/w)*st;
    const f0=f(x,y,z);
    let gx=f(x+e,y,z)-f0,gy=f(x,y+e,z)-f0,gz=f(x,y,z+e)-f0;
    const l=hyp(gx,gy,gz)||1;
    gx/=l;gy/=l;gz/=l;
    id2[at(i,j,k)]=p.length/3;
    p.push(x,y,z);
    n.push(gx,gy,gz);
    // how open the water is in front of it: corners and caves are darker
    const open=cl(.25+.3*f(x+gx*1.6,y+gy*1.6,z+gz*1.6)+.12*f(x+gx*4,y+gy*4+1,z+gz*4),0,1);
    const u=n3(x*.35,y*.35,z*.35),v=n3(x*1.6+5,y*1.6,z*1.6),up=ss(.45,.8,gy+(v-.5)*.35),bed=ss(.3,.7,n3(3,(y+x*.05)*.8,7));
    const pk=ss(.52,.72,n3(x*.22+9,y*.3,z*.22))*(1-up)*ss(-1,.2,-gy+.6)*.75;
    const T3=[0,0,0],lit=(.8+.4*v)*mix(.42,1.06,open);
    for(let q=0;q<3;q++){
      let g=mix(K.dark[q],K.light[q],.32+.3*bed+.5*(u-.3));
      g=mix(g,K.pink[q],pk);
      g=mix(g,K.moss[q]*(.8+.5*v)*(o.grass?1.7:1),up*(o.cut?.45:.9)*ss(.5,3,y));
      g=mix(K.low[q],g,ss(-.5,2.6,y));
      T3[q]=g
    }
    o.tint&&o.tint(x,y,z,T3);
    c.push(T3[0]*lit,T3[1]*lit,T3[2]*lit)
  }
  const face=(A,Q,R,W,s)=>{if(A<0||Q<0||R<0||W<0)return;s?ix.push(A,Q,R,A,R,W):ix.push(A,R,Q,A,W,R)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const s=D[at(i,j,k)]<0;
    if(s!=D[at(i+1,j,k)]<0)face(id2[at(i,j-1,k-1)],id2[at(i,j,k-1)],id2[at(i,j,k)],id2[at(i,j-1,k)],s);
    if(s!=D[at(i,j+1,k)]<0)face(id2[at(i-1,j,k-1)],id2[at(i-1,j,k)],id2[at(i,j,k)],id2[at(i,j,k-1)],s);
    if(s!=D[at(i,j,k+1)]<0)face(id2[at(i-1,j-1,k)],id2[at(i,j-1,k)],id2[at(i,j,k)],id2[at(i-1,j,k)],s)
  }
  return{p,n,c,i:ix}
}
return{UNDERPASS,CREST,L,mesh}
})();
