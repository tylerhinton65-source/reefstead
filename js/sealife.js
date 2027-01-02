/* More animals for the sea: a sea lion, a yellowfin tuna, a mahi mahi and a blue tang (models only, js/game/sealife.js moves them).
   All face +z. The sea lion is about 3 long like the dolphin, so it can swim with the same effect. The fish are about 1.7 long. */
const SEAKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,cut,limb,curve,fin,torso,nz}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const oval=(s,c,z,y,w,h)=>[s*w,y+c*h];
/* A ring of skin round an eye, with rolled lids. Call it with k.o at the middle of the eyeball, z out of the head. r: the eyeball,
   open: how far the lids stand open to the side, above and below (radians), col(v): its color from the edge of the lid outward */
function lids(k,r,open,thick,col,kind,hi){
  sheet(k,hi?36:14,hi?10:4,(u,v)=>{
    const g=u*TAU,c=C(g),n=S(g),o=1/Math.sqrt(c*c/(open[0]*open[0])+n*n/Math.pow(n>0?open[1]:open[2],2)),t=o+v*(2-o),R=r*1.05+thick*S(Math.min(1,v*2.4)*PI/2)*(n>0?1.2:.9)-thick*.5*v;
    return[c*S(t)*R,n*S(t)*R,C(t)*R]
  },(u,v)=>col(v),kind,0,false)
}
/* ---------- sea lion ----------
   body: everything but the front flippers. left and right: a front flipper each, with its shoulder at 0, stretched out to the side.
   SHOULDER is where the left one (+x) goes on the body. The fur is painted dot by dot (kind 30, HIDE in game/graphics.js): it turns to
   bare skin wherever the color is nearly black. */
const SHOULDER=[.23,-.12,.36];
function sealion(hi){
  const k=new Kit;
  const FUR=K('#8f5f36'),BACK=K('#55331c'),GOLD=K('#cf9c5c'),SNOUT=K('#c79c68'),SKIN=K('#1b1513'),INK=K('#0b0807');
  const lip=curve([[1.3,.03],[1.38,.008],[1.47,-.012],[1.56,-.006]]);
  // a stout chest, a long neck, a round skull and a dog's muzzle with full whisker pads over a small chin
  const B=torso([[-1.3,-.01,.002,.002],[-1.27,-.01,.05,.045],[-1.12,-.01,.085,.075],[-.9,0,.135,.128],[-.55,0,.222,.212],[-.15,0,.298,.285],[.15,0,.33,.322],[.42,.012,.305,.31],[.68,.035,.225,.243],[.88,.062,.17,.188],[1.04,.09,.158,.168],[1.17,.104,.163,.163],[1.27,.092,.145,.143],[1.36,.062,.109,.107],[1.44,.045,.094,.088],[1.51,.04,.083,.076],[1.55,.04,.06,.06],[1.57,.041,.03,.032],[1.577,.041,.002,.002]],(s,c,z,y,w,h)=>{
    const Y=y+c*h,d=Y-lip(z),m=sst(1.3,1.36,z)*sst(1.575,1.55,z),q=Math.abs(s);
    const stop=1-.1*Math.exp(-Math.pow((z-1.37)/.045,2))*sst(.2,.9,c);                                       // a small step from the forehead to the snout
    const brow=.1*Math.exp(-Math.pow((z-1.245)/.05,2)-Math.pow((q-.62)/.24,2))*sst(.2,.7,c);              // a soft brow over each eye
    const sock=.07*Math.exp(-Math.pow((z-1.285)/.035,2)-Math.pow((c-.28)/.3,2))*sst(.5,.9,q);              // and the hollow it sits in
    const pad=.17*Math.exp(-Math.pow((z-1.475)/.05,2)-Math.pow((c+.12)/.34,2))*sst(.25,.75,q);             // whisker pads
    const split=.1*Math.exp(-s*s*260)*sst(1.48,1.53,z)*sst(-.75,-.45,c)*sst(.5,.2,c);                       // the line from the nose to the mouth
    const chin=.15*m*sst(-.35,-.8,c),crease=.075*m*Math.exp(-d*d*16000);
    const roll=.009*S(z*52+c*1.6)*sst(.5,.64,z)*sst(1,.86,z)*(.4+.6*sst(.3,-.6,c));                        // rolls of skin in the neck
    const r=(1+brow-sock+pad-split-crease+roll);
    return[s*w*r*(1-chin*.5),y+c*h*stop*r*(1-chin)]
  });
  const nose=(x,y,z)=>.033-Math.hypot(x*.82,(y-.081)*1.25,(z-1.572)*.8);
  sheet(k,hi?96:24,hi?190:36,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*3+20,y*6+x*3+9)-.5,f=nz(z*9+5,y*12+x*12+30)-.5,h=y-.09*sst(.5,1.2,z)+.06*m,head=sst(1.02,1.16,z);
    const c=FUR.clone().lerp(BACK,sst(.0,.25,h)*.9);
    c.lerp(GOLD,sst(-.02,-.26,h)*.7);
    c.lerp(GOLD,sst(.5,.85,z)*sst(1.15,.9,z)*sst(.12,-.12,h)*.5);               // a paler throat and chest
    c.lerp(GOLD,head*.3*sst(1.3,1.1,z)*sst(.12,.22,y));                          // a light cap on the head
    c.lerp(SNOUT,sst(1.32,1.45,z)*.7);
    c.lerp(BACK,.55*sst(1.37,1.5,z)*sst(.075,.115,y));                           // darker along the top of the snout
    c.lerp(BACK,.6*Math.exp(-Math.pow((z-1.29)/.05,2)-Math.pow((y-.125)/.045,2))*sst(.06,.1,Math.abs(x))); // and round the eyes
    c.multiplyScalar(1+.3*f+.2*m);
    c.lerp(SKIN,sst(-.98,-1.16,z));
    if(nose(x,y,z)>0)return INK.clone();
    const d=y-lip(z);
    c.lerp(INK,sst(1.315,1.35,z)*Math.exp(-d*d*42000));                          // the mouth
    // dark dots in rows where the whiskers grow
    if(hi&&z>1.42&&z<1.53&&Math.abs(x)>.035){
      const a=(z-1.42)/.022,b=(y-.005)/.015+.5*(Math.floor(a)%2),q=Math.hypot((a%1-.5)*.022,((b%1+1)%1-.5)*.015);
      if(y>lip(z)+.008&&y<.062)c.lerp(INK,.75*sst(.0055,.0025,q))
    }
    return c
  },30);
  if(hi)cut(k,0,nose);
  for(const s of[-1,1]){
    const o=k.o;
    // big dark eyes, half the charm, wet and deep between dark lids
    const[ex,ey,ez]=B.on(B.aOf(.132,1.282,s),1.282);
    k.o=o.clone().multiply(k.m(ex-s*.021,ey-.002,ez-.008,-.1,s*1.02,0));
    k.dk=21;
    k.sp(.0405,0,0,0,'#1a0e08',0,1,1,1,hi?24:10);
    k.sp(.025,0,0,.0168,'#050303',0,1,1,1,hi?20:8);
    k.dk=undefined;
    lids(k,.0405,[1.02,.86,.84],.0085,v=>SKIN.clone().lerp(BACK,sst(.3,.75,v)).lerp(FUR,.5*sst(.6,1,v)),30,hi);
    k.sp(.0062,-.013,.0165,.0365,'#ffffff',.6,1,1,.5,8);
    k.sp(.003,.012,-.013,.0375,'#bcd8ea',.4,1,1,.5,6);
    // little rolled ears that point back and down
    const[rx,ry,rz]=B.on(B.aOf(.135,1.1,s),1.1);
    k.o=o.clone().multiply(k.m(rx-s*.004,ry,rz,.25,s*-.42,0));
    sheet(k,hi?14:6,hi?10:5,(u,v)=>{
      const a=u*TAU,r=.0165*Math.sqrt(Math.max(0,1-Math.pow(v,3)))*(.75+.6*S(v*PI));
      return[S(a)*r*.7+s*.012*v,C(a)*r-.03*v*v,-.085*v]
    },(u,v)=>BACK.clone().lerp(SKIN,v*.8),30,0,true);
    // the back flippers trail behind, soles together, with long scalloped toes
    k.o=o.clone().multiply(k.m(s*.045,-.012,-1.17,0,s*(PI/2-.2),s*-.5));
    fin(k,.46,t=>.05+.09*S(t*PI/2)-.03*t*t*t,t=>-.05-.1*t+.03*Math.abs(S(t*PI*3))*t,t=>.024*(1-t*.75),(u,v)=>SKIN.clone().lerp(BACK,.6*sst(.3,0,v)),30,hi?30:9,hi?12:5,s,.2);
    k.o=o;
    // whiskers: long, pale and bent back by the water
    if(hi)for(let i=0;i<12;i++){
      const r=i%5+.5*hash(i,5),q=Math.floor(i/5)+.5*hash(i,6),z0=1.447+r*.017,y0=.044-q*.017,[x0,y1,z1]=B.on(B.aOf(y0,z0,s),z0),l=.07+.1*hash(i,3)+.016*(4-r),d=.05+.6*hash(i,8)+.3*q;
      limb(k,[[x0*.97,y1,z1,.0019],[x0+s*l*.5,y1-.012-l*.15*d,z1+.01,.0015],[x0+s*l*.86,y1-.03-l*.4*d,z1-.035,.0011],[x0+s*l*1.02,y1-.05-l*.62*d,z1-.09,.0002]],4,3,()=>K('#e6d8bb'),0)
    }
    // the nostrils: two slits that lean together
    k.sp(.0125,s*.0155,.081,1.5725,'#000000',0,.42,1,.55,hi?12:6)
  }
  const arm=s=>{
    const a=new Kit;
    // long and dark, thick along the front edge, with the five fingers showing and a ragged back edge. Fur ends at the wrist
    fin(a,.96,t=>.17-.02*t-.36*t*t,t=>-.16-.05*S(t*PI)-.33*t*t-.028*Math.abs(S(t*PI*4.5))*t,t=>.042*(1-t*.82),(u,v)=>{
      const c=FUR.clone().lerp(BACK,.5+.3*nz(v*9,u*4)).lerp(SKIN,sst(.12,.34,v+.08*(nz(u*14,v*12)-.5)));
      return c.multiplyScalar(1+.3*(nz(v*20,u*9)-.5)+.35*sst(.3,.9,v)*S((u<.5?u:1-u)*PI*2*5)*.5)
    },30,hi?44:10,hi?16:5,s,.2);
    return a
  };
  return{body:k,left:arm(1),right:arm(-1)}
}
/* a flat fin along a line. at(u): where it is rooted and which way it points, len(u) how far */
function sail(k,n,m,at,len,col){
  for(const s of[1,-1])sheet(k,n,m,(u,v)=>{
    const[p,d,w=[1,0,0]]=at(u),r=len(u)*v,t=s*.012*(1-v*.8)*Math.sqrt(Math.max(0,1-Math.pow(2*u-1,6)));
    return[p[0]+d[0]*r+w[0]*t,p[1]+d[1]*r+w[1]*t,p[2]+d[2]*r+w[2]*t]
  },col,24,0,s<0)
}
// how high the back (side 1) or how low the belly (-1) is at z
const edgeOf=(B,side)=>z=>B.on(side>0?0:PI,z)[1];
function eye(k,B,y,z,s,r,ring,hi){
  const[x,ey,ez]=B.on(B.aOf(y,z,s),z);
  k.sp(r,x-s*r*.35,ey,ez,ring,0,.6,1,1,hi?16:9);
  k.sp(r*.66,x-s*r*.05,ey,ez+r*.05,'#080a0c',0,.6,1,1,hi?14:8);
  k.sp(r*.2,x+s*r*.32,ey+r*.3,ez+r*.3,'#ffffff',.6,1,1,1,6)
}
/* ---------- yellowfin tuna ---------- built like a torpedo, with long yellow sickles above and below */
function tuna(hi){
  const k=new Kit,BLUE=K('#12325a'),DEEP=K('#0b1d36'),GOLD=K('#ffc71f'),SILVER=K('#c9d6dc'),PEARL=K('#f1f4f2'),INK=K('#142029');
  const B=torso([[-.9,0,.002,.002],[-.88,0,.02,.028],[-.8,0,.026,.034],[-.68,0,.043,.062],[-.48,0,.09,.125],[-.2,0,.138,.194],[.08,0,.162,.228],[.32,-.002,.158,.218],[.52,-.008,.13,.175],[.67,-.016,.09,.118],[.77,-.024,.05,.064],[.82,-.028,.016,.02],[.825,-.028,.001,.001]],oval);
  const mouth=z=>-.052+.03*sst(.62,.82,z);
  sheet(k,hi?40:18,hi?60:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const h=y/.2,m=nz(z*6+3,y*10+8)-.5,c=SILVER.clone();
    c.lerp(PEARL,sst(-.1,-.7,h)*.8);
    // pale broken lines down the belly
    const l=Math.abs(((z*15+y*4)%1+1)%1-.5)*2;
    c.lerp(PEARL,.8*sst(.55,.85,l)*sst(-.1,-.35,h)*sst(.35,.15,z));
    c.lerp(K('#8fb0bf'),.35*sst(.5,.2,l)*sst(-.1,-.35,h)*sst(.35,.15,z));
    c.lerp(GOLD,.9*Math.exp(-Math.pow((h-.24-.05*m)/.13,2))*sst(.66,.42,z)*sst(-.86,-.6,z)); // the golden stripe
    c.lerp(BLUE,sst(.3,.46,h+.08*m));
    c.lerp(DEEP,sst(.62,1,h));
    c.lerp(BLUE,sst(-.72,-.86,z)*.8);
    const g=z-.44+.35*Math.pow(y+.01,2)*4;
    c.lerp(INK,.45*sst(.014,.003,Math.abs(g))*sst(.17,.12,Math.abs(y)));       // the edge of the gills
    const d=y-mouth(z);
    return c.lerp(INK,sst(.64,.69,z)*Math.exp(-d*d*30000)*.85)
  },24);
  const gold=(u,v)=>GOLD.clone().lerp(BLUE,.55*sst(.25,0,v)),dark=(u,v)=>BLUE.clone().lerp(GOLD,.35*v);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?12:6,m=hi?8:4;
  // the first fin on the back folds low, the second is the long sickle, with its twin below
  sail(k,n,m,u=>{const z=mix(.3,.02,u);return[[0,back(z)-.02,z],[0,.8,-.6]]},u=>.17*Math.pow(1-u,1.2)+.04,dark);
  for(const[top,edge]of[[1,back],[-1,under]]){
    sail(k,n,hi?12:6,u=>{const z=mix(-.06,-.2,u);return[[0,edge(z)-top*.02,z],[0,top*(.62-.1*u),-.52-.55*u]]},u=>.52*Math.pow(1-u,1.5)+.05,gold);
    // a row of small golden finlets back to the tail
    for(let i=0;i<7;i++)sail(k,2,2,u=>{const z=-.3-i*.066-u*.035;return[[0,edge(z)-top*.008,z],[0,top*.75,-.66]]},u=>.062*(1-u)+.008,()=>GOLD);
    // the tail is a narrow crescent
    sail(k,n,m,u=>{const z=mix(-.8,-.89,u);return[[0,top*.015,z],[0,top*.86,-.42-.3*u]]},u=>.43*Math.pow(1-u,.9)+.05,(u,v)=>BLUE.clone().lerp(GOLD,.5*sst(.4,.9,u)))
  }
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.005,.36,s),.36);
    sail(k,hi?8:4,m,u=>[[x-s*.01,y+.03-.06*u,z-.03*u],[s*.3,-.1-.12*u,-.95],[.8,0,s*.3]],u=>.36*Math.pow(1-u,.7)+.03,(u,v)=>BLUE.clone().lerp(GOLD,.3*v));
    sail(k,3,3,u=>[[s*.05,-.185,.24-.05*u],[s*.35,-.55,-.76]],u=>.14*(1-u)+.02,()=>SILVER);
    eye(k,B,.012,.64,s,.036,'#e9d9a0',hi)
  }
  return k
}
/* ---------- mahi mahi ---------- long and flat, gold below and green to blue above, sprinkled with blue dots, one long fin all
   along the back. bull: an old male, with the high square forehead */
function mahi(hi,bull=true){
  const k=new Kit,GOLD=K('#ffd02b'),LIME=K('#a6dc3a'),GREEN=K('#1fa27a'),BLUE=K('#1466c4'),DOT=K('#1b7fe6'),PALE=K('#fff0a8'),INK=K('#123044');
  const f=bull?1:0;
  const B=torso([[-.84,0,.002,.002],[-.82,0,.016,.036],[-.74,0,.022,.042],[-.58,0,.036,.07],[-.3,0,.062,.122],[0,.002,.086,.172],[.26,.004+.01*f,.1,.2+.012*f],[.46,.006+.02*f,.098,.198+.026*f],[.6,-.002+.026*f,.086,.168+.044*f],[.69,-.02+.026*f,.066,.124+.056*f],[.745,-.042+.018*f,.044,.08+.048*f],[.775,-.062,.022,.034+.018*f],[.785,-.07,.001,.002]],oval);
  sheet(k,hi?44:18,hi?72:28,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*5+9,y*9+3)-.5,c=GOLD.clone();
    c.lerp(PALE,sst(-.08,-.19,y)*.5);
    c.lerp(LIME,sst(-.03,.07,y+.05*m)*.85);
    c.lerp(GREEN,sst(.045,.125,y+.05*m));
    c.lerp(BLUE,sst(.11,.2,y+.03*m)*.9);
    c.lerp(GREEN,.45*sst(.55,.72,z)*sst(-.02,.08,y));
    // blue dots, thick along the middle and thinner toward the belly
    const gx=z*30,gy=y*30+(Math.floor(gx)%2)*.5,ix=Math.floor(gx),iy=Math.floor(gy);
    if(hi&&hash(ix+60,iy+40)>.5+.3*sst(-.02,-.16,y))c.lerp(DOT,.95*sst(.46,.2,Math.hypot(gx-ix-.5,gy-iy-.5))*sst(-.76,-.6,z)*sst(.54,.42,z));
    c.lerp(INK,.35*sst(.016,.003,Math.abs(z-.42+1.6*Math.pow(y-.01,2)))*sst(.16,.1,Math.abs(y)));
    const d=y+.075-.12*(z-.78);
    return c.lerp(INK,sst(.65,.69,z)*Math.exp(-d*d*26000)*.8)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?34:14,m=hi?5:3;
  // from the top of the head to the tail, highest just behind the head
  sail(k,n,m,u=>{
    const z=mix(.56,-.68,u);
    return[[0,back(z)-.02,z],[0,.82,-.58]]
  },u=>.05+.15*Math.pow(S(PI*Math.min(1,Math.pow(u,.6)*.88+.06)),.8)*(1-.35*u),(u,v)=>GREEN.clone().lerp(BLUE,.35+.5*v+.15*S(u*110)*(1-v)));
  sail(k,hi?18:8,m,u=>{const z=mix(-.02,-.66,u);return[[0,under(z)+.015,z],[0,-.8,-.6]]},u=>.045+.07*Math.pow(1-u,3),(u,v)=>GOLD.clone().lerp(LIME,.5*v));
  // a deep fork of a tail
  for(const t of[-1,1])sail(k,hi?10:6,m,u=>{const z=mix(-.76,-.84,u);return[[0,t*.02,z],[0,t*(.72-.2*u),-.7-.1*u]]},u=>.46*Math.pow(1-u,.8)+.07,(u,v)=>GOLD.clone().lerp(LIME,.4*v));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.03,.4,s),.4);
    sail(k,hi?8:4,m,u=>[[x-s*.01,y+.04-.08*u,z-.02*u],[s*.42,-.1-.2*u,-.9],[.8,0,s*.4]],u=>.26*Math.pow(1-u,.6)+.03,(u,v)=>LIME.clone().lerp(BLUE,.7*v));
    sail(k,4,3,u=>[[s*.04,-.18,.36-.06*u],[s*.25,-.6,-.76]],u=>.2*(1-u)+.03,(u,v)=>GOLD.clone().lerp(BLUE,.6*v));
    eye(k,B,-.012,.63,s,.029,'#e8f0c8',hi)
  }
  return k
}
/* ---------- blue tang ---------- a tall, flat, very blue fish with a black painter's palette on its side and a yellow tail */
function tang(hi){
  const k=new Kit,BLUE=K('#1650e8'),SKY=K('#2f86ff'),INK=K('#0a0f24'),GOLD=K('#ffd21a');
  const B=torso([[-.8,.0,.002,.03],[-.78,0,.02,.062],[-.68,0,.034,.078],[-.54,0,.058,.17],[-.34,0,.085,.31],[-.08,0,.108,.392],[.18,0,.117,.396],[.4,-.006,.112,.35],[.56,-.03,.094,.265],[.66,-.06,.07,.175],[.725,-.085,.045,.095],[.765,-.095,.03,.05],[.785,-.097,.012,.02],[.788,-.097,.001,.001]],oval);
  sheet(k,hi?44:18,hi?64:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*7+5,y*7+x*4+20)-.5,c=BLUE.clone().lerp(SKY,sst(.1,-.35,y)*.55+.2*m);
    // the palette: a black band from the eye along the back to the tail, that loops down and leaves a blue oval in its middle
    const top=.2+.07*S((z+.3)*2.2),band=sst(.135,.06,Math.abs(y-top+.02*m))*sst(.56,.46,z);
    const loop=Math.hypot((z+.2)/.4,(y-.03)/.215),ring=sst(1.4,1.12,loop)*sst(.66,.88,loop)*sst(.34,.18,z);
    const tail=sst(-.36,-.46,z)*sst(.17,.13,Math.abs(y));
    c.lerp(INK,Math.max(band,ring,tail,sst(.12,.06,Math.abs(y-.08-.35*(.5-z)))*sst(.6,.54,z)*sst(.36,.44,z)));
    // a yellow wedge on the root of the tail, pointing forward
    c.lerp(GOLD,sst(.012,-.012,Math.abs(y)-(-.48-z)*.3));
    return c.lerp(INK,sst(.735,.76,z)*Math.exp(-Math.pow(y+.098,2)*16000)*.8)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?22:10,m=hi?5:3;
  const rim=(u,v)=>BLUE.clone().lerp(SKY,.4*Math.pow(S(u*60),2)*(1-v)).lerp(INK,sst(.72,.92,v));
  sail(k,n,m,u=>{const z=mix(.36,-.6,u);return[[0,back(z)-.02,z],[0,.86,-.5]]},u=>.05+.11*Math.pow(S(PI*Math.min(1,u*.85+.12)),.6),rim);
  sail(k,n,m,u=>{const z=mix(.05,-.6,u);return[[0,under(z)+.02,z],[0,-.86,-.5]]},u=>.04+.11*Math.pow(S(PI*Math.min(1,u*.85+.12)),.6),rim);
  // the tail: yellow with a dark edge above and below
  sail(k,hi?18:9,m+1,u=>{const f=mix(-1,1,u);return[[0,.07*f,-.76],[0,S(f*.72),-C(f*.72)]]},u=>.27+.16*Math.pow(Math.abs(2*u-1),2),(u,v)=>GOLD.clone().lerp(INK,sst(.84,.93,Math.abs(2*u-1))));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.06,.34,s),.34);
    sail(k,hi?10:5,m,u=>{const f=mix(-.7,.8,u);return[[x-s*.01,y+.05*f,z],[s*.55,S(f)*.8,-C(f)*.75],[.7,0,s*.5]]},u=>.2+.09*u,(u,v)=>SKY.clone().lerp(GOLD,sst(.35,.9,v)*.9));
    sail(k,3,3,u=>[[s*.03,-.36,.22-.06*u],[s*.25,-.7,-.67]],u=>.17*(1-u)+.03,()=>BLUE);
    eye(k,B,.06,.555,s,.042,'#f3e7c0',hi)
  }
  return k
}
return{lids,sealion,SHOULDER,tuna,mahi,tang,sail,edgeOf,eye,oval}})();
