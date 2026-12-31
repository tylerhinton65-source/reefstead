/* ---------- The clock in the top bar ----------
   Tyler, Dec 31 2026: "We need a clock so people can anticpate night, especially if its too cold to be out". It says what time it is and how
   long until dark, or until it is light again, and turns red when dark is close and you are out in water that will be too cold for you.
   Its place and its looks are #pClock in index.html and css/topbar.css. One global: CLOCK.
   CLOCK.hour(t)  the hour, 0 to 24, at a time of day (city.time).  CLOCK.text(t)  as words, 7:10 pm
   CLOCK.dark     it is night.  CLOCK.left  seconds until it gets dark or light, or null when time stands still */
const CLOCK=(()=>{
const DUSK=.74,DAWN=.195,SOON=150; // half the light is gone, half of it is back (sunAt in main.js). SOON: seconds before dark that count as close
// the game's day is not cut like ours: light from about half past five until eight in the evening
const AT=[[DAWN,5.5],[.3,7],[.68,18.5],[DUSK,20],[1+DAWN,29.5]];
function hour(t){
  t=((t-DAWN)%1+1)%1+DAWN;
  const i=AT.findIndex((q,i)=>i&&t<=q[0]),[a,x]=AT[i-1],[b,y]=AT[i];
  return(x+(y-x)*(t-a)/(b-a))%24
}
function text(t){
  // in steps of ten minutes, so it is easy to read
  const m=Math.floor(hour(t)*6)*10%1440,h=m/60|0;
  return`${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'am':'pm'}`
}
const isDark=t=>t>=DUSK||t<DAWN;
let el=null,wait=0,was=-1,held=0,left=null;
const put=(e,v)=>{if(e.textContent!=v)e.textContent=v};
// the bar has a place for it. Without one it hangs behind the other gauges
function make(){
  const e=document.createElement('section');
  e.id='pClock';
  e.innerHTML='<b>Time</b><span></span><i><u></u></i><small></small>';
  e.style.cssText=`--c:#ffd98a;--i:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1.300 4.500v5l3.500 3.500-1.800 1.800L10.700 12.500v-6z'/%3E%3C/svg%3E")`;
  $('me').append(e);
  return e
}
function step(dt){
  if((wait-=dt)>0)return;
  wait=.5;
  el=el||$('pClock')||make();
  const show=G.story&&D.on;
  if(el.hidden==show)el.hidden=!show;
  if(!show)return;
  const t=city.time,dark=isDark(t);
  // before the first dive, and while the first day waits for a bed, time stands still: then there is nothing to count down
  held=t==was?held+1:0;
  was=t;
  left=held>3?null:(((dark?DAWN:DUSK)-t)%1+1)%1*CRAFT.day;
  const min=left==null?0:Math.ceil(left/60),cold=!dark&&left!=null&&left<SOON&&WARM.nightly(),
    cls='clock'+(dark?' night':'')+(cold?' low':'');
  put(el.querySelector('span'),text(t));
  put(el.querySelector('small'),left==null?dark?'Night':t>.5?'Afternoon':'Day':left<60?dark?'Almost light':'Almost dark':`${dark?'Light':'Dark'} in ${min} min`);
  if(el.className!=cls)el.className=cls;
  // the day runs from dawn to dusk, and the night back again
  dial(el,dark?(((t-DUSK)%1+1)%1)/(1+DAWN-DUSK):(t-DAWN)/(DUSK-DAWN))
}
return{step,hour,text,get dark(){return isDark(city.time)},get left(){return left}}})();
