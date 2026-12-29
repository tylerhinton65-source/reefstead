/* ---------- What F3 measures ----------
   One global: METER. Frames a second alone don't say what is slow. This shows how long each frame spends in the game's own code, in handing
   the picture to the graphics card, and in the card itself, and how much is drawn. The longest of the three is what holds it back. It only runs while F3 is open. */
const METER=(()=>{
const G=gl.getContext(),X=G.getExtension('EXT_disjoint_timer_query_webgl2'); // not in every browser
let n=0,code=0,send=0,card=0,cards=0,t0=0,t1=0,wait=null,asked=false,draws=0,tris=0,shade=0;
// the answer comes a few frames later
function read(){
  if(!wait)return;
  if(G.getParameter(X.GPU_DISJOINT_EXT)){G.deleteQuery(wait);wait=null;return}
  if(!G.getQueryParameter(wait,G.QUERY_RESULT_AVAILABLE))return;
  card+=G.getQueryParameter(wait,G.QUERY_RESULT)/1e6;
  cards++;
  G.deleteQuery(wait);
  wait=null
}
return{
  start(){t0=performance.now()},
  drawing(){
    t1=performance.now();
    if(gl.shadowMap.needsUpdate)shade++;
    if(X){
      read();
      if(!wait){
        wait=G.createQuery();
        G.beginQuery(X.TIME_ELAPSED_EXT,wait);
        asked=true
      }
    }
    gl.info.autoReset=false;
    gl.info.reset()
  },
  end(){
    if(asked)G.endQuery(X.TIME_ELAPSED_EXT);
    asked=false;
    draws=gl.info.render.calls;
    tris=gl.info.render.triangles;
    gl.info.autoReset=true;
    code+=t1-t0;
    send+=performance.now()-t1;
    n++
  },
  // the same as numbers, for the night check (night.js)
  take(){
    const o={game:n?code/n:0,send:n?send/n:0,card:cards?card/cards:null,draws,tris,shade:n?shade/n:0};
    n=code=send=card=cards=shade=0;
    return o
  },
  text(){
    if(!n)return'';
    const f=(a,b)=>(a/b).toFixed(1),s=`Each frame: game ${f(code,n)} ms, sending ${f(send,n)} ms, graphics card ${cards?f(card,cards)+' ms':'not known'}
${draws} drawings, ${(tris/1e6).toFixed(1)} million triangles, shadows ${shade} of ${n}`;
    n=code=send=card=cards=shade=0;
    return s
  }
}
})();
