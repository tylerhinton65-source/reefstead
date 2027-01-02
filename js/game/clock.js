/* ---------- The clock in the top bar ----------
   Tyler, Dec 31 2026: "We need a clock so people can anticpate night, especially if its too cold to be out". It says what time it is and when
   it gets dark, or light again, and turns red when dark is close and you are out in water that will be too cold for you.
   Its place and its looks are #pClock in index.html and css/topbar.css. One global: CLOCK.
   CLOCK.hour(t)  the hour, 0 to 24, at a time of day (city.time).  CLOCK.text(t)  as words, 7:10 pm
   CLOCK.cold(t,day)  how much of the night's cold is there, 0 to 1 (warm.js). day: how much daylight, as in main.js
   CLOCK.dark     it is night.  CLOCK.left  seconds until it gets dark or light, or null when time stands still */
const CLOCK=(()=>{
const DUSK=.8,DAWN=.195,SOON=150; // all the light is gone, half of it is back (sunAt in main.js). SOON: seconds before dark that count as close
// the game's day is not cut like ours: light from about half past five, the sun sinks from seven, and it is dark at nine (Tyler, Dec 31 2026:
// "make sure its dark by 9 pm and 8:30 it starts getting cold? By 9 it should be pretty chilly and cold by 10")
const AT=[[DAWN,5.5],[.3,7],[.68,19],[DUSK,21],[1+DAWN,29.5]];
// how cold the night is by now, 0 to 1: from half past eight, most of it by nine, all of it by ten. It goes with the morning light
const COLD=[[20.5,0],[21,.65],[22,1]];
function cold(t,day){
  if(t<.5)return 1-day;
  const h=hour(t);
  if(h<12)return 1;
  const i=COLD.findIndex(q=>h<=q[0]);
  if(i<1)return i?1:0;
  const[a,x]=COLD[i-1],[b,y]=COLD[i];
  return x+(y-x)*(h-a)/(b-a)
}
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
function step(dt){
  if((wait-=dt)>0)return;
  wait=.5;
  el=el||$('pClock');
  if(!el)return;
  const show=G.story&&D.on;
  if(el.hidden==show)el.hidden=!show;
  if(!show)return;
  const t=city.time,dark=isDark(t);
  // before the first dive, and while the first day waits for a bed, time stands still: then there is nothing to count down
  held=t==was?held+1:0;
  was=t;
  left=held>3?null:(((dark?DAWN:DUSK)-t)%1+1)%1*CRAFT.day;
  const icy=!dark&&left!=null&&left<SOON&&WARM.nightly(),
    storm=WEATHER.clock()||CURRENTS.clock(), // it takes the small line, in red (weather.js, currents.js)
    cls='clock'+(dark?' night':'')+(icy||storm?' low':'')+(storm?' storm':'');
  put(el.querySelector('span'),text(t));
  // in the clock's own time. It counted real minutes before, and an hour on this clock is about one of those, so "dark in 4 min" seemed to
  // stand still (Tyler, Dec 31 2026)
  put(el.querySelector('small'),storm||(left!=null&&left<60?dark?'Almost light':'Almost dark':dark?'Light at 5:30 am':'Dark at 9 pm'));
  if(el.className!=cls)el.className=cls;
  // the day runs from dawn to dusk, and the night back again
  dial(el,dark?(((t-DUSK)%1+1)%1)/(1+DAWN-DUSK):(t-DAWN)/(DUSK-DAWN))
}
return{step,hour,text,cold,get dark(){return isDark(city.time)},get left(){return left}}})();
