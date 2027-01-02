/* ---------- The fish of the big schools near home ----------
   Models only, js/game/fish.js moves them. They used to be one shape in eleven colors (fishShape in models.js, which still hangs in
   rooms and lies on plates). Now each school is a real kind, in the color that school always had.
   SCHOOLKIT.build(i,hi) is school i, SCHOOLKIT.small(i,hi) one of the little ones by the corals. hi is for a school close by; the plain one
   costs as little as the old fish did, because there are hundreds of them. All face +z, about 1.55 long, and thinner than .17, or
   the fish effect would wave their sides like fins. Patterns are shapes sliced with `cut`, so they have crisp edges. */
const SCHOOLKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS,{sheet,cut,torso,nz}=CREATURES,{edgeOf,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const INK=K('#0b0f16'),WHITE=K('#ffffff');
// a band between two places along the body, leaning by k, above 0 inside
const band=(a,b,k=0)=>Object.assign((x,y,z)=>Math.min(z+k*y-a,b-z-k*y),{at:[a,b],k});
// a thin line from head to tail: y as a function of z, where it starts and ends, half its width. A pattern thinner than a triangle
// would break up into dots, so lines are ribbons laid on the skin
const line=(y,z0,z1,w)=>({y,z0,z1,w});
const along=(h,w,z0=-.62,z1=.5)=>line(z=>h*mix(1,.36,sst(.15,-.66,z))*mix(1,.72,sst(.3,.6,z)),z0,z1,w);
/* tall: how high the body is, up and low: height of the top and bottom fin, fork: how deep the tail is cut, tail: how long,
   marks: [shape or line, color] painted in this order, back and belly: how the color changes up and down, fin and tailC: their colors */
const KINDS=[
  // orange-striped butterflyfish
  {tall:.43,c:'#ffa51f',belly:'#fff3dc',up:.13,low:.13,fork:.12,snout:.13,fin:'#ffb52e',edge:'#ffffff',
    marks:[[band(.1,.27,-.1),'#fffaf0'],[band(-.33,-.16,-.1),'#fffaf0'],[band(.43,.5,-.1),'#20160f'],[band(-.64,-.58),'#20160f']]},
  // blue chromis
  {tall:.3,c:'#25a8f2',back:'#1560d8',belly:'#a8ecff',up:.14,low:.12,fork:.5,tail:.42,fin:'#2f8ff0',edge:'#0e2f86',marks:[[along(.2,.012,-.64,.6),'#0c2a7c'],[along(.02,.006,-.62,.3),'#9be4ff']]},
  // squirrelfish: big eyes and white pinstripes on red
  {tall:.3,c:'#e8401f',back:'#b3200f',belly:'#ffd9c8',up:.17,low:.13,fork:.42,tail:.36,eye:.075,fin:'#ff6a45',edge:'#fff0e6',spiny:1,
    marks:[.2,.13,.06,-.01,-.08,-.15].map(y=>[along(y,.0085,-.6,.36),'#ffe9dc'])},
  // silver fusiliers, with a yellow tail
  {tall:.235,c:'#c3d7e2',back:'#2f6f9e',belly:'#f6fbfc',up:.09,low:.08,fork:.55,tail:.44,fin:'#cfe0e8',tailC:'#ffd23f',small:1,shine:1,
    marks:[[along(.09,.014,-.66,.6),'#ffd23f'],[along(.045,.005,-.64,.34),'#4c86b0']]},
  // purple queen: violet with a golden back
  {tall:.31,c:'#8b46e8',back:'#7a2fd0',belly:'#d99cff',up:.16,low:.15,fork:.62,tail:.5,fin:'#a65cf5',edge:'#ffd24a',
    marks:[[(x,y,z)=>y-.17+.24*z-.12*sst(.35,.6,z),'#ffc93a']]},
  // sergeant major: yellow over silver, five black bars
  {tall:.43,c:'#eef0dc',back:'#ffd21a',belly:'#ffffff',up:.15,low:.14,fork:.34,tail:.34,fin:'#e6d23a',side:'#5e6152',edge:'#4b4a30',
    marks:[[band(.3,.39,-.08),'#14181c'],[band(.1,.2,-.08),'#14181c'],[band(-.11,-.01,-.08),'#14181c'],[band(-.31,-.22,-.08),'#14181c'],[band(-.52,-.45,-.05),'#14181c']]},
  // lyretail anthias
  {tall:.3,c:'#ff5f8f',back:'#ff7a4a',belly:'#ffc0d0',up:.17,low:.15,fork:.78,tail:.6,plume:1,fin:'#ff86a8',edge:'#b04cff',
    marks:[[line(z=>.0-.13*(.56-z)/.36,.24,.54,.011),'#ffb02e']]},
  // moon wrasse: green with a pink face and fins
  {tall:.25,c:'#16b077',back:'#0b6a68',belly:'#7ff0c0',up:.085,low:.085,fork:.5,tail:.36,long:1,fin:'#e0489c',edge:'#35d6e8',tailC:'#ffd84a',
    marks:[[line(z=>.1+.045*S((z-.2)*13),.26,.52,.011),'#ff5fae'],[line(z=>.0+.03*S((z-.1)*12),.3,.66,.011),'#ff5fae'],[line(z=>-.085-.02*S(z*12),.3,.6,.011),'#ff5fae'],[along(-.02,.007,-.64,.2),'#0a5f5a']]},
  // powder blue tang: black face, white chin, yellow top fin
  {tall:.41,c:'#4f8dfa',back:'#2f62e8',belly:'#8fc0ff',up:.13,low:.12,fork:.24,tail:.3,small:1,fin:'#ffd21f',lowC:'#eaf2ff',edge:'#101828',tailC:'#eaf2ff',
    marks:[[(x,y,z)=>z+.35*y-.34-.25*Math.max(0,-y),'#0d1220'],[(x,y,z)=>Math.min(z-.36,.012-.055-y+.22*(z-.5),.68-z),'#ffffff'],[(x,y,z)=>.034-Math.hypot((z+.58)*.55,y),'#ffd21f']]},
  // blue-lined snapper
  {tall:.33,c:'#ffb321',back:'#f59a14',belly:'#fff2d8',up:.14,low:.11,fork:.22,tail:.34,fin:'#ffc53a',edge:'#fff6dc',spiny:1,
    marks:[.235,.15,.06,-.03].flatMap(y=>[[along(y,.0165,-.6,.56),'#2746a0'],[along(y,.009,-.59,.55),'#8adcff']])},
  // schooling bannerfish: white and black, with a long white pennant
  {tall:.43,c:'#fbfbf4',belly:'#ffffff',up:.13,low:.16,fork:.1,tail:.3,snout:.15,pennant:1,fin:'#ffd62e',side:'#5e6162',lowC:'#14181e',edge:'#ffffff',tailC:'#ffd62e',
    marks:[[band(.16,.34,-.35),'#14181e'],[band(-.4,-.17,-.62),'#14181e'],[(x,y,z)=>Math.min(z-.45,y-.02-.35*(z-.45),.64-z),'#2a2f36']]}
];
const SMALL=[
  null, // the clownfish has a model of its own (localfish.js)
  // yellowtail damsel
  {tall:.36,c:'#1f5cf5',back:'#173bd0',belly:'#4f9bff',up:.12,low:.12,fork:.26,tail:.34,fin:'#1b4ae0',edge:'#0c1c6a',tailC:'#ffd21f',marks:[[(x,y,z)=>-.4-z+.5*Math.max(0,-y),'#ffd21f']]},
  // yellow tang
  {tall:.46,c:'#ffdb1f',back:'#ffd000',belly:'#ffe75a',up:.19,low:.17,fork:.16,tail:.3,snout:.14,small:1,fin:'#ffd814',marks:[[(x,y,z)=>.022-Math.hypot((z+.56)*.5,y),'#ffffff']]},
  // fairy wrasse
  {tall:.29,c:'#f055b8',back:'#c52f9a',belly:'#fff0dd',up:.15,low:.11,fork:.1,tail:.36,long:1,fin:'#ffb02e',edge:'#7a3cff',marks:[[(x,y,z)=>Math.min(y-.1+.1*z,z+.6,.35-z),'#ff9a2e']]}
];
/* splitfin flashlight fish (Ember Ridge, js/game/flashfish.js): black, a breath of blue on the edges of its fins, big dark eyes, and a
   bean full of glowing bacteria under each eye. lamps() are those two beans by themselves, in the same place, so a school can blink */
const FLASH={tall:.33,c:'#171c24',back:'#10141b',belly:'#232b36',up:.17,low:.13,fork:.62,tail:.36,snout:-.11,split:1,matte:1,eye:.07,iris:'#39485a',fin:'#1c2632',edge:'#3f9be8',side:'#04080d',marks:[]};
function lamps(){
  const k=new Kit,B=fish(FLASH,false).body,c=K('#c9f6ff'),e=K('#58cdf5');
  for(const s of[-1,1])sheet(k,12,2,(u,v)=>{
    const a=2*u-1,z=.55+.07*a,y=-.012+.01*a*a+(v-.5)*.06*Math.sqrt(Math.max(.02,1-a*a*a*a)),p=B.on(B.aOf(y,z,s),z);
    p[0]+=s*.007;
    return p
  },(u,v)=>c.clone().lerp(e,Math.abs(2*u-1)**3),5,2.4,s<0);
  return k
}
function fish(q,hi){
  // matte: black skin turned pure white in the light of your lamp
  const k=new Kit,FIN=q.matte?12:24,base=K(q.c),back=K(q.back||q.c),belly=K(q.belly||q.c),h=q.tall,w=Math.min(.15,.075+h*.17),n=q.snout||0;
  const B=torso([[-.68,.0,.002,.05],[-.66,0,.022,.062+h*.03],[-.56,0,.036,.07+h*.06],[-.4,0,w*.62,h*.56],[-.18,.0,w*.9,h*.9],[.06,0,w,h],[.28,-.004,w*.97,h*(.9-n*.5)],[.46,-.014,w*.82,h*(.67-n*1.4)],[.6,-.026,w*.58,h*(.42-n*1.3)],[.7,-.034,w*.36,h*.22-n*.2],[.76,-.038,w*.2,h*.1],[.775,-.038,.001,.001]],(s,c,z,y,a,b)=>{
    // a blunt wedge above and below rather than an egg, and the edge of the gill cover
    const g=1+.05*Math.exp(-Math.pow((z-.36-.16*(1-c*c))/.022,2))*Math.abs(s);
    return[s*a*g*(1-.12*c*c),y+c*b]
  });
  k.body=B;
  const M=q.marks.filter(m=>m[0].call),from=k.cur.i.length,v0=k.cur.p.length/3,gill=(x,y,z)=>z-.36-.16*(1-Math.pow(y/h,2));
  // the plain one has its rings where the bands begin and end, so those are just as crisp on it
  const bars=hi?[]:M.filter(m=>m[0].at),lean=bars.length?bars[0][0].k:0,R=bars.flatMap(([f])=>f.at.flatMap(z=>[z-.004,z+.004])).sort((a,b)=>a-b);
  if(R.length)for(const z of[-.655,-.5,-.05,.3,.6,.72])if(!R.some(q=>Math.abs(q-z)<.07))R.push(z);
  const V=R.length?[0,...R.sort((a,b)=>a-b),.775]:null;
  sheet(k,hi?16:8,hi?30:V?V.length-1:15,(u,v)=>{
    if(!V)return B.skin(u*TAU,v);
    const i=Math.round(v*(V.length-1)),z=V[i];
    return !i||i==V.length-1?B.skin(u*TAU,i?1:0):B.on(u*TAU,Math.max(-.67,Math.min(.77,z-lean*B.on(u*TAU,z)[1])))
  },(u,v,x,y,z)=>{
    const t=y/h,f=nz(z*9+3,y*12+x*9+5)-.5,c=base.clone().lerp(back,sst(.15,.85,t)).lerp(belly,sst(-.05,-.85,t)*.9);
    for(const[s,p]of M)if(s(x,y,z)>0)c.copy(K(p));
    c.multiplyScalar(1+.12*f);
    if(hi)c.multiplyScalar(1-.3*Math.exp(-Math.pow(gill(x,y,z)/.014,2))*sst(.95,.6,Math.abs(t)));
    return c.lerp(INK,.55*sst(.735,.765,z))
  },q.matte?12:11,q.shine?.03:0);
  if(hi)for(const[f]of M)cut(k,from,f);
  for(const[f,c]of q.marks)if(!f.call)for(const s of[-1,1]){
    const o=K(c);
    sheet(k,1,hi?14:5,(u,v)=>{
      const z=mix(f.z0,f.z1,v),t=f.w*(hi?1:1.25)*Math.sqrt(Math.max(.02,1-Math.pow(2*v-1,4))),p=B.on(B.aOf(f.y(z)+(u?t:-t),z,s),z);
      p[0]+=s*(c[1]>'6'?.0035:.0022);
      return p
    },()=>o,11,0,s>0)
  }
  if(q.small||hi)for(let i=v0;i<k.cur.p.length/3;i++)if(q.small)k.cur.m[i*3+2]+=120; // small scales (kind 11 in game/graphics.js)
  /* fins: flat, seen from both sides, with rays. at(u): root and direction, len(u): how long */
  const fin=(nu,nv,at,len,col)=>{
    for(const s of hi?[1,-1]:[1,-1])sheet(k,nu,nv,(u,v)=>{
      const[p,d]=at(u),r=len(u)*v;
      return[p[0]+d[0]*r+s*.006*(1-v),p[1]+d[1]*r,p[2]+d[2]*r]
    },col,FIN,0,s<0)
  };
  const F=K(q.fin),LOW=K(q.lowC||q.fin),TAIL=K(q.tailC||q.fin),SIDE=q.side?K(q.side):K(q.fin).lerp(base,.45),E=q.edge?K(q.edge):null,top=edgeOf(B,1),bot=edgeOf(B,-1),nu=hi?13:6,nv=hi?3:1;
  const ray=(c,m)=>(u,v)=>{
    const o=c.clone().multiplyScalar(hi?.82+.3*Math.abs(S(u*m*PI)):1).lerp(WHITE,.12*v);
    return E&&v>.86?o.lerp(E,hi?.9:.5):o
  };
  const hump=u=>Math.pow(S(PI*Math.min(1,u*.84+.12)),.6),jag=u=>q.split?1-.85*Math.exp(-Math.pow((u-.36)/.07,2)):q.spiny&&hi&&u<.55?1-.22*Math.abs(C(u*11*PI)):1;
  const z0=q.long?.36:.28,z1=-.52;
  fin(nu,nv,u=>{
    const z=mix(z0,z1,u);
    return[[0,top(z)-.02,z],[0,.8,-.6]]
  },u=>.03+q.up*hump(u)*jag(u)+.1*sst(.6,.92,u)*sst(1.04,.94,u)+(q.pennant?.95*Math.exp(-Math.pow((u-.17)/.05,2)):0),q.pennant?(u,v)=>u<.34?WHITE.clone():ray(F,14)(u,v):ray(F,14));
  fin(hi?10:5,nv,u=>{const z=mix(q.long?.12:-.04,z1,u);return[[0,bot(z)+.02,z],[0,-.8,-.6]]},u=>.03+q.low*hump(u)+.07*sst(.6,.92,u)*sst(1.04,.94,u),ray(LOW,11));
  // the tail: two lobes with a fork between them, and with plume the tips run out into threads
  const L=q.tail||.28;
  fin(hi?16:6,nv,u=>{const f=mix(-1,1,u);return[[0,(.05+h*.05)*f,-.655],[0,S(f*.62),-C(f*.62)]]},u=>{
    const f=Math.abs(2*u-1);
    return L*(1-q.fork*(1-Math.pow(f,1.25)))*(1-.35*sst(.9,1,f)*(q.plume?0:1))
  },ray(TAIL,12));
  for(const s of[-1,1]){
    // fins at its sides and under its chest
    const[x,y,z]=B.on(B.aOf(-h*.2,.26,s),.26);
    sheet(k,hi?6:3,hi?2:1,(u,v)=>{
      const f=mix(-.75,.55,u),r=.21*v*(1-.3*u);
      return[x-s*.006+s*r*.42,y+.035*f+S(f)*r*.85,z-C(f)*r*.9]
    },(u,v)=>SIDE.clone().lerp(WHITE,(.06+.14*v)*(q.matte?.3:1)),FIN,0,s>0);
    sheet(k,hi?6:3,hi?2:1,(u,v)=>{
      const f=mix(-.75,.55,u),r=.21*v*(1-.3*u);
      return[x-s*.006+s*r*.42,y+.035*f+S(f)*r*.85,z-C(f)*r*.9]
    },(u,v)=>SIDE.clone().lerp(WHITE,(.06+.14*v)*(q.matte?.3:1)),FIN,0,s<0);
    const b=bot(.18);
    if(hi)for(const o of[1,-1])sheet(k,3,2,(u,v)=>{const r=(.2-.13*u)*v;return[s*(.03+r*.2),b+.03-r*.72,.2-.07*u-r*.62]},ray(LOW,4),FIN,0,o*s<0);
    // the eye: a bright ring, a big dark pupil and a spark of light
    const r=q.eye||.05,ey=h*(.16-n*.5),[ax,ay,az]=B.on(B.aOf(ey,.56,s),.56);
    k.sp(r,ax-s*r*.3,ay,az,q.iris||(q.small?'#e8c65a':'#f2ead2'),0,.55,1,1,hi?12:6);
    k.sp(r*.68,ax-s*r*.02,ay,az+r*.04,'#07090c',0,.55,1,1,hi?11:6);
    if(hi)k.sp(r*.2,ax+s*r*.33,ay+r*.3,az+r*.25,'#ffffff',.6,1,1,1,6)
  }
  return k
}
return{build:(i,hi)=>fish(KINDS[i],hi),small:(i,hi)=>fish(SMALL[i],hi),flash:hi=>fish(FLASH,hi),lamps,KINDS,SMALL}})();
