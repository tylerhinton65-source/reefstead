/* ---------- How long a rock you emptied takes to come back ----------
   Tyler, Jan 2 2027: "so people have to go out from base to get resources if they arent using the mines". So once a mine of yours is digging,
   rocks near home take SLOW seconds (about two days of the game with a night's sleep in between). Before the first mine, and everywhere further
   out, they take ROCK.back (survival.js). Either way you have to be ROCK.far away before one fills up.
   REGROW.time(o)   seconds until rock o is back, asked when it is emptied
   REGROW.near(o)   is it near home: on the home reef, or within ROUND metres of a room you built
   A slow one that is still empty is saved (`rk`), or opening the game again would fill it. */
const REGROW=(()=>{
const SLOW=2700,ROUND=90;
const near=o=>Math.hypot(o.x,o.z)<ROCK.home||base.m.some(m=>Math.hypot(m.i*CE-o.x,m.k*CE-o.z)<ROUND);
const digging=()=>MINES.list().some(MINES.fed);
function time(o){
  if(o.k=='glass')return GLASS.BACK;
  o.slow=digging()&&near(o);
  return o.slow?SLOW:ROCK.back
}
const key=o=>Math.round(o.x)+','+Math.round(o.z);
function dump(){
  const L=ores.L.filter(o=>o.slow&&o.hp<=0).map(o=>[key(o),Math.max(0,Math.round(o.back))]);
  return L.length?{rk:L}:{}
}
// every rock is whole by now (load in main.js)
function load(s){
  const M=new Map(s.rk||[]);
  for(const o of ores.L){
    o.slow=o.k!='glass'&&M.has(key(o));
    if(!o.slow)continue;
    o.hp=0;
    o.back=M.get(key(o))
  }
}
return{SLOW,time,near,dump,load}
})();
