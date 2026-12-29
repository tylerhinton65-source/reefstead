/* Three colorful fish of the reefs (models only, js/game/localfish.js moves them): a clown triggerfish, a harlequin tuskfish and
   a royal gramma. All face +z and are about 1.6 long. Tyler, Dec 29 2026: "adding more coral types or tropical fish". */
const BRIGHTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS,{sheet,torso,nz}=CREATURES,{sail,edgeOf,eye,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const hump=u=>Math.pow(S(PI*Math.min(1,u*.86+.1)),.65);
const sideFin=(k,B,y0,z0,s,len,col,hi)=>{
  const[x,y,z]=B.on(B.aOf(y0,z0,s),z0);
  sail(k,hi?11:5,hi?6:3,u=>{const f=mix(-.8,.8,u);return[[x-s*.01,y+.055*f,z],[s*.55,S(f)*.8,-C(f)*.8],[.7,0,s*.5]]},()=>len,col)
};
/* ---------- clown triggerfish ---------- black with big white moons on its belly, a leopard's saddle and bright yellow lips */
function trigger(hi){
  const k=new Kit,INK=K('#0c0d14'),WHITE=K('#fffdf4'),YEL=K('#ffcf1c'),ORANGE=K('#ff9420'),BLUE=K('#2b5f9c'),SKY=K('#a9dcff');
  const B=torso([[-.7,.02,.002,.03],[-.68,.02,.028,.075],[-.56,.02,.046,.085],[-.42,.02,.074,.15],[-.2,.012,.112,.3],[.05,.0,.138,.385],[.26,-.005,.142,.37],[.46,-.02,.125,.275],[.62,-.04,.094,.175],[.73,-.055,.066,.105],[.79,-.06,.048,.07],[.815,-.062,.03,.042],[.822,-.062,.001,.002]],oval);
  // the moons lie in three rows, smaller toward the tail
  const MOONS=[];
  for(let r=0;r<3;r++)for(let i=0;i<5-(r>1?1:0);i++)MOONS.push([-.085-.105*r+.02*S(i*2+r),.4-i*.19-(r&1)*.095,.062-.008*i-.004*r]);
  sheet(k,hi?104:20,hi?156:30,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=INK.clone().lerp(BLUE,.22*sst(.15,-.2,y));
    for(const[a,b,w]of MOONS)c.lerp(WHITE,sst(.012,-.012,Math.hypot(y-a,z-b)-w)*sst(.3,.26,-y+.0));
    // the saddle: yellow with dark spots, under the fin on its back
    const saddle=sst(1.08,.86,Math.hypot((z-.12)/.3,(y-.36)/.17));
    if(saddle>0){
      const f=hi?Math.max(0,S(z*62+S(y*40))*S(y*70+z*12)):.2;
      c.lerp(YEL.clone().lerp(INK,sst(.3,.55,f)),saddle)
    }
    // the lips, with a white ring behind them, and a pale bridge before the eyes
    const f=z+.12*Math.abs(y+.06);
    c.lerp(WHITE,.95*sst(.68,.695,f)*sst(.735,.72,f));
    c.lerp(ORANGE.clone().lerp(YEL,.5+.5*S(z*70)),sst(.725,.742,f));
    c.lerp(WHITE,.9*sst(.03,.018,Math.abs(z-.545-.25*(y-.1)))*sst(.08,.11,y));
    // the root of the tail
    c.lerp(YEL,.95*sst(.028,.014,Math.abs(z+.5)));
    const d=y+.062;
    return c.lerp(INK,sst(.79,.805,z)*Math.exp(-d*d*30000)*.9)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?30:10,m=hi?6:3;
  const edge=(u,v)=>SKY.clone().lerp(WHITE,.5).lerp(ORANGE,.95*sst(.3,.12,v)).lerp(BLUE,.55*sst(.8,.96,v));
  // two soft fins that ripple, a short stiff one in front of them: the trigger
  sail(k,n,m,u=>{const z=mix(-.02,-.52,u);return[[0,back(z)-.02,z],[0,.9,-.42]]},u=>.05+.15*hump(u)*(1+.05*S(u*70)),edge);
  sail(k,n,m,u=>{const z=mix(-.06,-.52,u);return[[0,under(z)+.02,z],[0,-.9,-.42]]},u=>.05+.14*hump(u)*(1+.05*S(u*70)),edge);
  sail(k,hi?9:5,m,u=>{const z=mix(.24,.03,u);return[[0,back(z)-.02,z],[0,.86,-.5]]},u=>.15*(1-u*.85)+.02,(u,v)=>INK.clone().lerp(YEL,.5*sst(.5,.9,v)));
  sail(k,3,3,u=>[[0,under(.0)+.03,.03-.1*u],[0,-.8,-.6]],u=>.09*(1-u)+.02,()=>YEL);
  sail(k,hi?20:8,m+2,u=>{const f=mix(-1,1,u);return[[0,.02+.075*f,-.67],[0,S(f*.55),-C(f*.55)]]},u=>.27-.035*Math.pow(2*u-1,2),(u,v)=>{
    const c=INK.clone().lerp(YEL,sst(.06,.14,v)*sst(.42,.34,v));
    c.lerp(WHITE,sst(.4,.46,v)*sst(.82,.76,v)*.92);
    return c
  });
  for(const s of[-1,1]){
    sideFin(k,B,-.03,.42,s,.15,(u,v)=>YEL.clone().lerp(WHITE,.5*v),hi);
    eye(k,B,.135,.5,s,.034,'#e8b13a',hi)
  }
  return k
}
/* ---------- harlequin tuskfish ---------- orange bars with electric blue edges on pale blue, and blue teeth */
function tusk(hi){
  const k=new Kit,PALE=K('#bfe6f2'),ORANGE=K('#ff5a1c'),BLUE=K('#1c3cff'),SKY=K('#39c6ff'),LIME=K('#9fdc8a'),ROSE=K('#ff7a5c'),TOOTH=K('#2f7dff');
  const B=torso([[-.74,.0,.002,.03],[-.72,.0,.03,.095],[-.6,.0,.048,.11],[-.42,.0,.082,.17],[-.16,.0,.125,.255],[.1,.0,.146,.285],[.32,.0,.146,.27],[.5,-.01,.128,.222],[.64,-.03,.096,.155],[.73,-.045,.066,.1],[.785,-.055,.042,.058],[.8,-.057,.03,.04],[.808,-.057,.001,.002]],oval);
  const wave=(y,z)=>z+.03*S(y*11)+.05*y;
  sheet(k,hi?64:18,hi?200:30,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=PALE.clone().lerp(LIME,.45*sst(.0,.25,y)).lerp(K('#ffffff'),.4*sst(0,-.2,y)),q=(wave(y,z)+.56)/.205,i=Math.floor(q),f=Math.abs(q-i-.5);
    if(i>=0&&i<6){
      c.lerp(BLUE,sst(.33,.29,f));
      c.lerp(ORANGE,sst(.245,.2,f))
    }
    // the face glows orange, fine blue lines run back from the mouth
    const face=sst(.6,.68,z);
    c.lerp(ORANGE.clone().lerp(ROSE,.5),face*.85);
    c.lerp(SKY,.9*sst(.52,.6,z)*Math.max(sst(.014,.005,Math.abs(y-.02-.5*(z-.72))),sst(.014,.005,Math.abs(y+.13+.1*(z-.7)))));
    // scales: a soft shimmer in rows
    if(hi)c.multiplyScalar(.93+.1*Math.pow(Math.abs(S(z*46+(Math.floor(y*24)&1)*1.57)),.5));
    const d=y+.057;
    return c.lerp(K('#5a1408'),sst(.72,.74,z)*Math.exp(-d*d*26000)*.8)
  },24);
  // four small blue tusks that stick out, two above and two below
  for(const s of[-1,1])for(const[y,a]of[[-.047,-.8],[-.068,.7]])k.add(new T.ConeGeometry(.009,.038,hi?8:5),TOOTH.getStyle(),0,k.m(s*.017,y+(a<0?-.006:.006),.806,PI/2-a),24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?34:10,m=hi?6:3;
  const lined=(u,v)=>ORANGE.clone().lerp(SKY,.95*sst(.16,.06,Math.abs(v-.42))).lerp(BLUE,sst(.82,.9,v));
  sail(k,n,m,u=>{const z=mix(.38,-.56,u);return[[0,back(z)-.02,z],[0,.86,-.5]]},u=>.07+.085*hump(u)*(1+.1*Math.abs(S(u*34)))+.06*sst(.7,.95,u),lined);
  sail(k,n,m,u=>{const z=mix(-.02,-.56,u);return[[0,under(z)+.02,z],[0,-.86,-.5]]},u=>.05+.09*hump(u)+.06*sst(.7,.95,u),lined);
  sail(k,hi?18:8,m+2,u=>{const f=mix(-1,1,u);return[[0,.085*f,-.7],[0,S(f*.42),-C(f*.42)]]},u=>.27+.03*Math.pow(2*u-1,2),(u,v)=>PALE.clone().lerp(ORANGE,.9*sst(.65,.8,v)*sst(.98,.93,v)).lerp(BLUE,sst(.93,.97,v)));
  for(const s of[-1,1]){
    sideFin(k,B,-.04,.36,s,.2,(u,v)=>ORANGE.clone().lerp(PALE,.75*sst(.2,.7,v)),hi);
    sail(k,5,4,u=>[[s*.05,-.25,.2-.07*u],[s*.25,-.75,-.6]],u=>.2*(1-u)+.04,(u,v)=>ORANGE.clone().lerp(BLUE,sst(.6,.95,v)));
    eye(k,B,.07,.555,s,.034,'#ff4a22',hi)
  }
  return k
}
/* ---------- royal gramma ---------- small, violet in front and golden behind, as if it had been dipped */
function gramma(hi){
  const k=new Kit,VIOLET=K('#8a1be0'),PURPLE=K('#5410b8'),PINK=K('#e24bff'),GOLD=K('#ffc414'),SUN=K('#ffe65a'),INK=K('#14082a');
  const B=torso([[-.68,.0,.002,.025],[-.66,.0,.028,.08],[-.52,.0,.05,.1],[-.28,.0,.088,.155],[0,.0,.116,.196],[.26,.0,.124,.202],[.46,-.005,.114,.175],[.61,-.018,.088,.128],[.71,-.03,.058,.08],[.755,-.036,.034,.046],[.768,-.038,.001,.002]],oval);
  // the two colors run into each other in small dots
  const dip=(x,y,z)=>sst(.1,-.14,z+.13*(nz(y*34+5,z*34+9)-.5)+.1*(nz(y*13+40,z*13+x*4)-.5)-.12*y);
  const paint=(x,y,z,l=0)=>VIOLET.clone().lerp(PURPLE,.6*sst(.0,.2,y)).lerp(PINK,.35*sst(.02,-.16,y)+l).lerp(GOLD.clone().lerp(SUN,.4*sst(.1,-.1,y)),dip(x,y,z));
  sheet(k,hi?64:16,hi?110:24,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=paint(x,y,z);
    // a dark line through the eye, up to its back
    c.lerp(INK,.85*sst(.016,.007,Math.abs(y-.055+.42*(z-.53)))*sst(.28,.36,z)*sst(.76,.7,z));
    c.lerp(SUN,.7*sst(.012,.005,Math.abs(y-.085+.42*(z-.53)))*sst(.34,.42,z)*sst(.66,.6,z));
    const d=y+.045;
    return c.lerp(INK,sst(.69,.71,z)*Math.exp(-d*d*26000)*.7)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?30:9,m=hi?6:3;
  sail(k,n,m,u=>{const z=mix(.34,-.5,u);return[[0,back(z)-.02,z],[0,.82,-.56]]},u=>.08+.085*hump(u)*(1+.14*Math.abs(S(u*30))*(1-u))+.08*sst(.65,.92,u),(u,v)=>{
    const c=paint(0,.1,mix(.34,-.5,u),.4*v);
    return c.lerp(INK,.97*sst(1.15,.85,Math.hypot((u-.1)/.055,(v-.62)/.2))) // one black spot at the front
  });
  sail(k,n,m,u=>{const z=mix(-.06,-.5,u);return[[0,under(z)+.02,z],[0,-.82,-.56]]},u=>.05+.11*hump(u)+.05*sst(.65,.92,u),(u,v)=>GOLD.clone().lerp(PINK,.35*sst(.7,1,v)));
  sail(k,hi?18:7,m+1,u=>{const f=mix(-1,1,u);return[[0,.07*f,-.64],[0,S(f*.5),-C(f*.5)]]},u=>.25+.07*Math.pow(Math.abs(2*u-1),2),(u,v)=>GOLD.clone().lerp(SUN,.7*v));
  for(const s of[-1,1]){
    sideFin(k,B,-.03,.32,s,.16,(u,v)=>PINK.clone().lerp(SUN,.5*v),hi);
    // long violet ribbons below
    sail(k,5,5,u=>[[s*.04,-.17,.24-.06*u],[s*.18,-.7,-.7]],u=>.3*(1-u*.7),(u,v)=>VIOLET.clone().lerp(PINK,v));
    eye(k,B,.058,.53,s,.038,'#e9c7ff',hi)
  }
  return k
}
return{trigger,tusk,gramma}})();
