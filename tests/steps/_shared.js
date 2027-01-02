// Pieces of code that steps in more than one file begin with
// new games start on the boat: wake in the cabin, walk up on deck, dive in, climb back, and it all saves. A save with a pod keeps its pod
const boat=`const S=F.SHIP,wrong=[],want=(ok,t)=>{if(!ok)wrong.push(t)},key=c=>document.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true})),walk=(yaw,s)=>{D.yaw=S.b.r+yaw;D.pit=0;F.keys.KeyW=1;go(s);F.keys.KeyW=0},stand=(x,z,f)=>{S.me.x=x;S.me.z=z;S.me.f=f;go(.1)};`;
// a base, two stations and their power: dark without it, lit with it, and saves from before power stay lit
const world=(b,pw)=>`const h=(x,z)=>{let a=-99;for(let i=-6;i<7;i++)for(let j=-6;j<7;j++)a=Math.max(a,F.H(x+i,z+j));return a},y0=h(-27.5,12.5)+.6;F.load({v:1,story:1,time:.5,best:0,b:[['pod',0,0,.7,0],['station',-30,-14,0,0],['station',34,-22,0,0]${b}],l:[[1,2]],told:1,res:{iron:200,sand:200,copper:200},base:{m:[['roomL',-6,2,0,y0,0,{'-6,2,2':'hatch'}]],f:[],it:[['bunk',-31.2,y0,14,0,0,0,0,0],['lampf',-28.6,y0,16.4,0,0,0,0,0]],food:0}${pw?',pw:{v:1}':''}});F.podOut();D.p.set(-26,y0+1.62,11);D.dry=true;D.feet=y0;D.yaw=.8;`;
const ride=`go(1);const g=F.base.m[0].pg,tr=F.city.l[0],s=tr.s;let moved=0;for(let i=0;i<24;i++){go(.5);moved=Math.max(moved,tr.v)}`;
// one generator is enough for 6 people and fills the base bit by bit, a generator in your hand doesn't change the numbers,
// running on battery is yellow, and all turbines face the same way
const line=`const h=(x,z)=>{let a=-99;for(let i=-6;i<7;i++)for(let j=-6;j<7;j++)a=Math.max(a,F.H(x+i,z+j));return a},P=F.POWER,A=h(-27.5,12.5)+.6,B=h(60,60)+.6,wrong=[],want=(ok,s)=>ok||wrong.push(s),pn=c=>document.querySelector('#pwr .'+c).textContent,out=(t,x,z,g)=>[t,x,F.H(x,z)+.1,z,0,0,g||0,1,0];`;
module.exports={boat,world,ride,line};
