/* ---------- A save seen through a porthole ----------
   Saved games shows no cards: every save is a round window, and through it you see the base as it stands in that save (Tyler, Jan 1 2027:
   "we should make something original"). Drawn flat on a small canvas from what the save knows, so nothing is loaded and nothing extra is
   stored: domes, corridors and towers where they stand, the boat above while the base is small, and the light of that time of day.
   PORTVIEW.draw(canvas,save,size) */
const PORTVIEW=(()=>{
const TAU=Math.PI*2,C=Math.cos(.42),S=Math.sin(.42); // the base is seen a little from the side, or a row of domes could hide itself
const mixC=(a,b,t)=>{
  const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=p(a),B=p(b);
  return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t))})`
};
const dice=n=>()=>(n=(n*16807+11)%2147483647)/2147483647;
const up=(x,a,b,q)=>{const g=x.createLinearGradient(0,a,0,b);q.forEach(([t,c])=>g.addColorStop(t,c));return g};
const BOLD={domeS:3.6,bridge:3,hall:3,turn:3,ramp:5};
// everything with a round roof, a canteen in a dome as well
const roof=t=>!!PIECES[t].shell||/^(dome|grand)/.test(t)||!!SKYP(t)?.soft;
const highOf=(t,top)=>BOLD[t]||(SKYP(t)&&!roof(t)?top?Math.max(5,SKYP(t).tall||6):LV:PIECES[t].high||DOME(t)?.high||SKYP(t)?.tall||4);

// the pieces of the town with the most around it, as boxes on the screen: across, up, how far, wide, high
function plan(s){
  const M=(s.base&&s.base.m||[]).filter(a=>PIECES[a[0]]&&a[0]!='found').map(a=>{
    const[t,i,k,l,y0,r]=a,[w,d]=dims(t,r||0),x=(i+(w-1)/2)*CE,z=(k+(d-1)/2)*CE;
    return{t,i,k,l,x,z,y:y0+l*LV,w:Math.min(w,d)*CE,long:[w*CE,d*CE]}
  });
  let best=null,most=0;
  for(const a of M){const n=M.filter(b=>Math.hypot(a.x-b.x,a.z-b.z)<70).length;if(n>most){most=n;best=a}}
  const L=M.filter(b=>Math.hypot(best.x-b.x,best.z-b.z)<95),had=new Set(L.map(q=>q.i+','+q.k+','+q.l));
  for(const q of L){
    q.top=!had.has(q.i+','+q.k+','+(q.l+1));
    q.low=!had.has(q.i+','+q.k+','+(q.l-1));
    q.h=highOf(q.t,q.top);
    q.round=!!SKYP(q.t)||roof(q.t);
    q.u=q.x*C+q.z*S;
    q.far=q.z*C-q.x*S;
    q.wide=q.round?Math.max(...q.long)*.98:q.long[0]*C+q.long[1]*S
  }
  return L.sort((a,b)=>a.far-b.far||a.l-b.l)
}

function water(x,day,R){
  x.fillStyle=up(x,0,200,[[0,mixC('#123a63','#7fe3e4',day)],[.3,mixC('#0b2b4e','#2b9fb0',day)],[.72,mixC('#071c36','#0f5f77',day)],[1,mixC('#04101f','#08384a',day)]]);
  x.fillRect(0,0,200,200);
  x.globalCompositeOperation='screen';
  for(let n=0;n<6;n++){
    const a=22+n*30+R()*14,w=5+R()*11,lean=-26+R()*16;
    x.fillStyle=up(x,0,150,[[0,`rgba(190,250,240,${(.07+R()*.11)*(.35+day)})`],[1,'rgba(190,250,240,0)']]);
    x.beginPath();x.moveTo(a,0);x.lineTo(a+w,0);x.lineTo(a+w*2.2+lean,150);x.lineTo(a-w+lean,150);x.fill()
  }
  x.globalCompositeOperation='source-over'
}
function hills(x,day,R,y,rise,c){
  x.fillStyle=c;
  x.beginPath();x.moveTo(0,200);
  const a=R()*6,b=R()*6;
  for(let u=0;u<=200;u+=5)x.lineTo(u,y-rise*(.5+.32*Math.sin(u/31+a)+.18*Math.sin(u/12+b)));
  x.lineTo(200,200);x.fill()
}
function fish(x,day,R,n){
  x.fillStyle=mixC('#9fc6dd','#e9fbf4',day);
  const a=38+R()*90,b=42+R()*26,way=R()<.5?-1:1;
  for(let i=0;i<n;i++){
    const u=a+R()*36,v=b+R()*18,s=1.5+R()*1.1;
    x.globalAlpha=.45+R()*.35;
    x.beginPath();x.ellipse(u,v,s*1.7,s*.62,0,0,TAU);x.fill();
    x.beginPath();x.moveTo(u-way*s*1.3,v);x.lineTo(u-way*s*2.7,v-s*.8);x.lineTo(u-way*s*2.7,v+s*.8);x.fill()
  }
  x.globalAlpha=1
}
function boat(x,day){
  // seen from below: a small dark hull in the bright surface, and its ladder
  x.fillStyle=mixC('#0a2038','#12505f',day);
  x.beginPath();x.moveTo(70,15);x.bezierCurveTo(78,31,122,31,136,13);x.lineTo(70,12);x.fill();
  x.fillStyle=mixC('#1b3b57','#e8f4ea',day);
  x.fillRect(82,5,34,8);
  x.fillStyle='#ffd98a';
  for(const u of[86,95,104])x.fillRect(u,7,5,3.4)
}
function piece(x,q,at,k,night){
  const[u,v]=at(q),w=q.wide*k,h=q.h*k,lit=.45+night*.5;
  const hull=up(x,v-h,v,[[0,mixC('#e8f3f1','#8fb4c6',night)],[1,mixC('#8fabb0','#33566e',night)]]);
  const glow=(a,b,r)=>{x.fillStyle=`rgba(255,214,140,${lit})`;x.beginPath();x.roundRect(a-r,b-r*.7,r*2,r*1.4,r*.5);x.fill()};
  // legs, where nothing stands under it
  if(q.low&&q.l>0){x.fillStyle=mixC('#6d8a90','#2a475c',night);for(const o of[-.28,.28])x.fillRect(u+w*o-.6,v,1.2,40)}
  if(roof(q.t)){
    if(q.t=='grand'||q.t=='grand1'){x.fillStyle=hull;x.fillRect(u-w/2,v-h,w,h);for(let a=-.4;a<=.41;a+=.16)glow(u+w*a,v-h*.5,Math.max(.7,w*.03));return}
    const g=x.createRadialGradient(u,v-h*.15,0,u,v,w*.56);
    g.addColorStop(0,`rgba(255,226,160,${.5+night*.45})`);g.addColorStop(.6,mixC('#a9efe6','#3d8fa6',night));g.addColorStop(1,mixC('#dffcf6','#6fd6da',night));
    x.fillStyle=g;
    x.beginPath();x.ellipse(u,v-h*.1,w/2,h*.92,0,Math.PI,TAU);x.fill();
    x.strokeStyle=mixC('#ffffff','#a8f4ee',night);x.globalAlpha=.75;x.lineWidth=Math.max(.5,k*.16);
    for(const o of[1,.5]){x.beginPath();x.ellipse(u,v-h*.1,w/2*o,h*.92,0,Math.PI,TAU);x.stroke()}
    x.globalAlpha=1;
    x.fillStyle=hull;x.beginPath();x.roundRect(u-w*.53,v-h*.2,w*1.06,h*.2+.6,Math.min(2,h*.1));x.fill();
    return
  }
  x.fillStyle=hull;
  if(SKYP(q.t)){
    const cap=q.top?h-LV*k:0,b=LV*k;
    x.beginPath();x.roundRect(u-w/2,v-b,w,b+.4,Math.min(2,b*.24));x.fill();
    if(cap>0){x.beginPath();x.moveTo(u-w*.46,v-b+.4);x.bezierCurveTo(u-w*.4,v-b-cap*.5,u-w*.06,v-b-cap*.7,u,v-b-cap);x.bezierCurveTo(u+w*.06,v-b-cap*.7,u+w*.4,v-b-cap*.5,u+w*.46,v-b+.4);x.fill()}
    for(let a=-.38;a<=.39;a+=.19)glow(u+w*a,v-b*.5,Math.max(.6,w*.045))
  }else{
    const thin=/hall|turn|bridge|ramp/.test(q.t);
    x.beginPath();x.roundRect(u-w*.52,v-h,w*1.04,h,thin?h*.45:Math.min(3,h*.25));x.fill();
    for(let a=-.28;a<=.29;a+=.28)glow(u+w*a,v-h*.55,Math.max(.6,Math.min(w*.08,h*.2)))
  }
}
function reef(x,day,R){
  const dark=mixC('#03101c','#05303a',day);
  for(const[a,n]of[[16,5],[168,5]])for(let i=0;i<n;i++){
    const u=a+i*5+R()*3,h=34+R()*48,b=R()*8-4;
    x.strokeStyle=i%2?dark:mixC('#082538','#0d5a52',day);x.lineWidth=2+R()*1.6;x.lineCap='round';
    x.beginPath();x.moveTo(u,196);x.bezierCurveTo(u+b,196-h*.35,u-b*1.6,196-h*.7,u+b,196-h);x.stroke()
  }
  const P=['#ff8f7a','#ffc46b','#e58ad0','#7fe0c9'];
  for(let i=0;i<9;i++){
    const u=34+R()*132,v=181+R()*11,r=1.6+R()*2.8;
    x.fillStyle=mixC(P[i%4],'#0a2438',.25+.45*(1-day));
    for(let j=0;j<3;j++){x.beginPath();x.arc(u+(j-1)*r*1.1,v-(j==1?r*.8:0),r*.8,0,TAU);x.fill()}
  }
}
function draw(c,s,size){
  const x=c.getContext('2d'),R=dice(Math.round((s.b&&s.b[0]?s.b[0][1]:3)*7+(s.base&&s.base.m?s.base.m.length*131:0)+Math.round((s.time||0)*1e3))+77);
  c.width=c.height=size;
  x.scale(size/200,size/200);
  const day=.12+.88*clamp(sunAt((s.time??.3)%1),0,1),night=1-day,L=plan(s);
  water(x,day,R);
  hills(x,day,R,142,46,mixC('#0a2745','#1f7f92',day));
  hills(x,day,R,156,34,mixC('#071d35','#125f72',day));
  if(L.length<12)boat(x,day);
  fish(x,day,R,9);
  // the floor of the sea
  x.fillStyle=up(x,146,200,[[0,mixC('#1a3a52','#7fb7a4',day)],[1,mixC('#081b2c','#2d6a68',day)]]);
  x.beginPath();x.moveTo(0,158);x.bezierCurveTo(60,148,130,150,200,160);x.lineTo(200,200);x.lineTo(0,200);x.fill();
  if(L.length){
    const B=[1/0,-1/0,1/0,-1/0,1/0,-1/0];
    for(const q of L){
      B[0]=Math.min(B[0],q.u-q.wide/2);B[1]=Math.max(B[1],q.u+q.wide/2);
      B[2]=Math.min(B[2],q.y);B[3]=Math.max(B[3],q.y+q.h);
      B[4]=Math.min(B[4],q.far);B[5]=Math.max(B[5],q.far)
    }
    const k=Math.min(5.2,176/(B[1]-B[0]),118/(B[3]-B[2]+(B[5]-B[4])*.24)),mid=(B[0]+B[1])/2,foot=171;
    const at=q=>[100+(q.u-mid)*k,foot-(q.y-B[2])*k-(B[5]-q.far)*k*.24];
    // the light it throws into the water
    const g=x.createRadialGradient(100,foot-20,4,100,foot-20,92);
    g.addColorStop(0,`rgba(255,220,150,${.1+.3*night})`);g.addColorStop(1,'rgba(255,220,150,0)');
    x.fillStyle=g;x.fillRect(0,0,200,200);
    for(const q of L)piece(x,q,at,k,night)
  }
  reef(x,day,R);
  // the glass: darker at the edge, with a soft shine
  const v=x.createRadialGradient(100,94,70,100,100,103);
  v.addColorStop(0,'rgba(1,14,22,0)');v.addColorStop(1,'rgba(1,14,22,.7)');
  x.fillStyle=v;x.fillRect(0,0,200,200);
  x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=5;x.lineCap='round';
  x.beginPath();x.arc(100,100,85,Math.PI*1.13,Math.PI*1.37);x.stroke();
  x.beginPath();x.arc(100,100,85,Math.PI*1.41,Math.PI*1.44);x.stroke();
  return c
}
return{draw}
})();
