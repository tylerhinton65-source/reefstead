/* ---------- A seagull ----------
   Models only, js/game/gulls.js moves them. It faces +z, is about 1.1 long and 2.4 from wing tip to wing tip.
   GULLKIT.build(hi) gives {body, sit, head, legs, inL, inR, outL, outR}: body flies, sit has its wings folded, and both take the
   same head, which turns on NECK in the air and is HELD higher at rest. Each wing has two parts, so it can bend: `in` turns on SHOULDER (left is +x), `out` on the end
   of the inner one, WRIST metres further out. Surface kinds: 0. */
const GULLKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS,{sheet,torso,nz}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const NECK=[0,.045,.29],HELD=[0,.09,.24],SHOULDER=[.062,.055,.13],WRIST=.44;
const WHITE=K('#fbfaf5'),SHADE=K('#d3d9dc'),GRAY=K('#909da8'),SLATE=K('#717e89'),BLACK=K('#1c2024'),BEAK=K('#f3b52c'),RED=K('#d8391f'),PINK=K('#e2a294');
const oval=(s,c,z,y,w,h)=>[s*w,y+c*h];
// soft rows of small feathers, only a breath darker at their edges
const down=(c,x,y,z,a=.1)=>c.lerp(SHADE,a*sst(.45,.8,nz(z*34+7,Math.atan2(x,y)*6+20))+.16*sst(.02,-.1,y));
// a fan of tail feathers behind z0
function tail(k,hi,z0,y0){
  const n=hi?48:12;
  for(const f of[1,-1])sheet(k,n,hi?6:2,(u,v)=>{
    const a=mix(-.42,.42,u),feather=1-.07*Math.pow(Math.abs(S(u*6*PI)),1.6),r=.27*v*feather;
    return[S(a)*(r+.06),y0+f*.006*(1-v)-.02*v+.012*C(a*3),z0-C(a)*r]
  },(u,v)=>WHITE.clone().lerp(SHADE,(f>0?.18:.4)+.4*Math.pow(Math.abs(C(u*6*PI)),14)),0,0,f>0)
}
function trunk(k,hi,sit){
  const B=torso([[-.42,.012,.004,.004],[-.4,.012,.028,.02],[-.28,.01,.066,.056],[-.12,-.004,.1,.096],[.06,-.01,.113,.113],...(sit?[[.17,.012,.102,.112],[.235,.045,.084,.095],[.275,.07,.066,.074],[.305,.08,.034,.038],[.312,.08,.001,.001]]:[[.18,.0,.1,.106],[.25,.018,.083,.09],[.29,.032,.074,.08],[.33,.044,.064,.068],[.365,.05,.04,.042],[.38,.05,.001,.001]])],oval);
  sheet(k,hi?44:14,hi?56:16,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=down(WHITE.clone(),x,y,z);
    // the gray cloak over its shoulders
    return sit?c:c.lerp(GRAY,sst(.03,.055,y)*sst(.2,.13,z)*sst(-.3,-.2,z))
  },0);
  tail(k,hi,-.34,.012)
}
function body(hi){
  const k=new Kit;
  trunk(k,hi,false);
  // feet folded back under the tail
  for(const s of[-1,1])k.st([s*.035,-.075,-.16],[s*.03,-.035,-.36],.009,'#dd9a8c',hi?7:4);
  return k
}
// at rest: the wings lie folded along its back, their black tips crossed over the tail
function sit(hi){
  const k=new Kit;
  trunk(k,hi,true);
  for(const s of[-1,1]){
    const n=hi?56:16;
    sheet(k,hi?26:10,n,(u,v)=>{
      const a=u*TAU,z=mix(.235,-.62,v),w=.052*Math.pow(S(PI*Math.min(1,v*.86+.09)),.6)*sst(1.02,.8,v)+.003,h=.098*Math.pow(S(PI*Math.min(1,v*.72+.1)),.7)*sst(1.03,.6,v)+.004;
      const out=.078*sst(1.05,.25,v)*(1-.25*sst(.2,0,v)),lift=.036+.03*sst(.45,1,v);
      return[s*(out+C(a)*w-.02*S(a)),lift+S(a)*h,z]
    },(u,v,x,y,z)=>{
      const low=S(u*TAU),c=GRAY.clone().lerp(SLATE,.25*nz(z*20,low*3+9));
      // rows of feathers, a white seam along the lower edge, black tips with white ends
      const row=Math.abs(S((z*9+low*.9)*PI));
      if(hi)c.lerp(SLATE,.55*Math.pow(1-row,5)*sst(-1,.3,low+.4));
      c.lerp(WHITE,.9*sst(-.55,-.8,low)*sst(.12,.3,v)*sst(.72,.6,v));
      c.lerp(WHITE,.95*sst(.6,.635,v)*sst(.69,.66,v));
      c.lerp(BLACK,sst(.655,.69,v));
      for(const at of[.76,.86,.95])c.lerp(WHITE,.95*sst(.017,.009,Math.abs(v-at))*sst(-.5,.1,low));
      return c
    },0,0,s<0)
  }
  return k
}
function head(hi){
  const k=new Kit;
  const B=torso([[-.095,-.026,.002,.002],[-.08,-.024,.04,.045],[-.04,-.017,.069,.076],[0,-.006,.071,.077],[.06,.016,.063,.068],[.11,.03,.06,.063],[.15,.032,.056,.058],[.19,.026,.044,.045],[.215,.02,.03,.031],[.23,.017,.02,.021],[.238,.016,.002,.002]],oval);
  sheet(k,hi?40:14,hi?48:14,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>down(WHITE.clone(),x,y,z,.07).lerp(SHADE,.25*sst(.02,.0,Math.abs(y-.03+.2*(z-.15)))*sst(.1,.13,z)),0);
  // the beak: yellow, hooked, with the red spot below
  const N=torso([[.205,.017,.023,.024],[.245,.015,.018,.0205],[.285,.012,.0135,.0175],[.315,.007,.011,.0165],[.337,-.001,.0078,.0135],[.35,-.011,.004,.0075],[.354,-.018,.001,.002]],oval);
  sheet(k,hi?24:8,hi?30:7,(u,v)=>N.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=BEAK.clone().lerp(K('#fbdf8c'),.6*sst(.03,.0,Math.abs(y-.026))*sst(.34,.27,z)),mouth=y-.008+.25*Math.max(0,z-.29);
    c.lerp(RED,sst(.022,.012,Math.hypot(z-.305,(y+.004)*1.4))*sst(.004,-.002,mouth));
    return c.lerp(K('#6d4a12'),.8*sst(.0035,.001,Math.abs(mouth))*sst(.345,.333,z))
  },0);
  for(const s of[-1,1]){
    // a pale eye in an orange ring, with a stern look, because gulls have one
    const y=.043,z=.142,[x]=B.on(B.aOf(y,z,s),z),g=hi?16:8;
    k.sp(.0155,x-s*.0062,y,z,'#e2622a',0,.6,1,1,g);
    k.sp(.0142,x-s*.004,y,z,'#f4e7a0',0,.6,1,1,g);
    k.sp(.0078,x+s*.002,y,z+.0015,'#0b0c0e',0,.6,1,1,g);
    if(hi){
      k.sp(.0024,x+s*.0065,y+.004,z+.005,'#ffffff',.8,.6,1,1,6);
      k.sp(.0035,s*.0148,.021,.262,'#7d5714',0,.4,.6,1.8,7)
    }
  }
  return k
}
function legs(hi){
  const k=new Kit;
  for(const s of[-1,1]){
    k.st([s*.04,-.08,.0],[s*.042,-.15,-.012],.0105,'#dd9a8c',hi?9:5);
    k.st([s*.042,-.15,-.012],[s*.042,-.228,.012],.0085,'#dd9a8c',hi?9:5);
    // three toes with skin between them
    for(const f of[1,-1])sheet(k,hi?16:6,hi?5:2,(u,v)=>{
      const a=mix(-.62,.62,u),r=.1*v*(1-.22*Math.pow(Math.abs(S(u*2*PI)),1.3));
      return[s*.042+S(a)*r,-.23+f*.004+.004*Math.pow(Math.abs(C(u*2*PI)),6),.008+C(a)*r]
    },(u,v)=>PINK.clone().lerp(K('#b87566'),.5*Math.pow(Math.abs(S(u*2*PI)),2)),0,0,f>0)
  }
  return k
}
/* a wing part, u round it and v outward. lead and trail: where its front and back edge are. The back edge is a row of feathers */
function wing(hi,s,L,lead,trail,thick,feathers,col,from=0){
  const k=new Kit;
  sheet(k,hi?36:12,hi?96:16,(u,v)=>{
    const a=u*TAU,q=.5+.5*C(a),f=lead(v),b=trail(v),tooth=(v*feathers)%1,edge=1-.09*Math.pow(tooth,2.2)*sst(1,.93,tooth)*sst(1,.9,v);
    const z=mix(f,b,(1-q)*(q<.3?mix(1,edge,1-q/.3):1)),th=thick*(1-.55*v)*Math.pow(q,.55)*Math.abs(S(a))+.0015;
    return[s*(L*v-from),(S(a)>0?1:-.45)*th+(from?.0125:.02)*S(PI*q)*(1-.4*v),z]
  },(u,v)=>{
    const q=.5+.5*C(u*TAU),top=S(u*TAU)>0,c=col(q,v,top);
    // the lines between the feathers
    return c.lerp(top?SLATE:SHADE,.6*Math.pow(Math.abs(C(v*feathers*PI)),16)*sst(.62,.4,q))
  },0,0,s<0);
  return k
}
const inner=(hi,s)=>wing(hi,s,WRIST,v=>.085+.1*sst(0,1,v)-.03*sst(.15,0,v),v=>-.17-.02*S(v*PI)+.035*v,.03,11,(q,v,top)=>{
  if(!top)return WHITE.clone().lerp(SHADE,.35*sst(.5,.1,q));
  const row=Math.pow(Math.abs(S(v*22*PI+(q>.6?1.57:0))),.7);
  return GRAY.clone().lerp(SLATE,.3*(1-row)*sst(.45,.5,q)+.3*sst(.03,.0,Math.abs(q-.55))).lerp(WHITE,.95*sst(.2,.13,q)+.4*sst(.93,1,q))
});
const outer=(hi,s)=>wing(hi,s,.74,v=>.187-.052*v-.36*Math.pow(v,2.1),v=>mix(-.137,-.24,Math.pow(v,.8))+.02*sst(.9,1,v),.0142,9,(q,v,top)=>{
  const c=top?GRAY.clone():WHITE.clone().lerp(SHADE,.35*sst(.5,.1,q));
  if(top)c.lerp(WHITE,.95*sst(.2,.13,q)*sst(.62,.45,v)+.4*sst(.93,1,q));
  // black toward the tip, reaching further in along the front, with two white windows
  const dark=v+.16*(q-.5);
  c.lerp(BLACK,sst(.6,.68,dark)*(top?1:.85));
  c.lerp(WHITE,.95*sst(.05,.035,Math.abs(v-.86))*sst(.24,.3,q)*sst(.86,.8,q));
  return c.lerp(WHITE,.95*sst(.975,.985,v))
},.045);
return{build:hi=>({body:body(hi),sit:sit(hi),head:head(hi),legs:legs(hi),inL:inner(hi,1),inR:inner(hi,-1),outL:outer(hi,1),outR:outer(hi,-1)}),NECK,HELD,SHOULDER,WRIST}})();
