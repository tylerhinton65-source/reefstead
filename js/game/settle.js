/* ---------- The first steps of running a base: PAM walks you through giving jobs, places to eat, wash and have fun, and shops ----------
   Survival rules only, once somebody lives with you (Tyler, Jan 2 2027: "somehow we need to guide people through the basics of assigning people
   jobs, making sure shops exist to keep them happy, and building entertainment for them. Maybe PAM can walk us through that as secondary objectives?").
   One global: SETTLE. Each step is a secondary objective under the main one (GUIDE.side), one at a time and only at home. N sends it away for good
   (G.said[id]). A step that is done already, or whose piece is still locked, is passed over without a word.
   PAM says LINES[id] once, when a step comes up. To add one: a line in STEPS, and a list with the same name in js/lines.js. */
const SETTLE=(()=>{
const FIRST=40,GAP=75; // seconds between somebody moving in and the first step, and between one step and the next
const press=coarse?'Tap the people button':'Press T',now=t=>ROUND.now(t),open=t=>!TECH.no(t);
const fun=()=>['bar','gym','swim','cinema'].map(now).filter(open);
const STEPS=[
  {id:'sidelook',say:'See how your base is doing',tip:press,done:()=>CREW.open&&COLONY.here},
  {id:'sidejobs',say:'Give your colonists jobs',tip:press+', then plus beside Farming',done:()=>COLONY.JOBS.some(j=>COLONY.want[j.id]>0)},
  {id:'sideeat',say:'Build a place to eat together',tip:'A table with seats makes them happier',want:()=>now('canteen'),done:()=>base.it.some(q=>!q.out&&ITEMS[q.t].eat)},
  {id:'sidewash',say:'Build a bathroom',tip:'Clean colonists are happy colonists',want:()=>now('bath'),done:()=>base.it.some(q=>!q.out&&(ITEMS[q.t].does||'').startsWith('wash'))},
  {id:'sidefun',say:'Build something fun for them',tip:()=>fun().length>2?'A bar, a gym, a pool or a theater':'A bar or a gym',want:fun,ok:()=>fun().length>0,done:()=>TOWN.has('fun')},
  {id:'sideshop',say:'Build a shop',tip:'Something nice to look forward to',want:()=>now('shops'),ok:()=>open(now('shops')),done:()=>base.it.some(KEEPER.is)},
  {id:'sidekeep',say:'Put somebody in the shop',tip:press+', then plus beside Shopkeeping',ok:()=>base.it.some(KEEPER.is),done:()=>COLONY.want.shop>0}
];
let at='',calm=FIRST,wait=0;
function step(dt){
  if((wait-=dt)>0)return;
  const d=.5-wait;
  wait=.5;
  if(!G.story||!G.craft||G.dev||!COLONY.here||!D.on)return at='';
  // what is done stays done: a table you take away again is your own business
  for(const s of STEPS)if(!G.said[s.id]&&s.done()){
    G.said[s.id]=1;
    if(at==s.id)calm=GAP
  }
  if(at&&G.said[at]){at='';calm=Math.max(calm,GAP)}
  if(at)return;
  if(GUIDE.home(140))calm-=d;
  const s=calm<0&&VOICE.quiet()&&STEPS.find(s=>!G.said[s.id]&&(!s.ok||s.ok()));
  if(!s)return;
  at=s.id;
  if(!G.said[at+'1']){G.said[at+'1']=1;VOICE.say(at)}
}
const load=()=>{at='';calm=FIRST;wait=0};
if(GUIDE.side)for(const s of STEPS)GUIDE.side({id:s.id,say:s.say,tip:s.tip,want:s.want,when:()=>at==s.id});
return{STEPS,step,load,get at(){return at}}
})();
