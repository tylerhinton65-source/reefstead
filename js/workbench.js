/* ---------- A workbench for your base ----------
   The same workshop as on the boat, so nobody has to swim back for every tool (Tyler, Dec 28 2026). It opens the window of js/game/gear.js
   and takes ancient finds as well. In the build list under Tools, open from the start, and the tutorial asks for it after the farm dome. */
{
const{board}=FURNITURE,WOOD=29,OAK='#c99a63',DARK='#26343a',STEEL='#aebbc0',TEAL='#2f9fb0',CORAL='#ff7a4d',PALE='#e9efe9',GOLD='#f2cf86',GLOW='#8ff5e4',PI=Math.PI;
ROOMS.ITEMS.workbench={n:'Workbench',w:1.7,d:.8,h:2.05,power:0,act:'Use the workbench',use:()=>NEEDS.bench(),mk(k){
  // the bench: a thick top on a steel frame, drawers on the right
  board(k,1.7,.075,.74,0,.9,.02,OAK,WOOD,.02);
  for(const s of[-1,1]){
    k.rb(.07,.86,.07,.012,s*.78,.43,.31,DARK,0,0,2);
    k.rb(.07,.86,.07,.012,s*.78,.43,-.27,DARK,0,0,2)
  }
  k.rb(1.5,.05,.05,.01,0,.2,-.27,DARK,0,0,2);
  board(k,1.5,.035,.54,0,.24,.02,OAK,WOOD,.01);
  board(k,.5,.6,.56,.5,.56,.02,'#3d6470',0,.015);
  for(const y of[.4,.58,.76]){
    board(k,.45,.155,.02,.5,y,.305,PALE,0,.008);
    k.fine(()=>k.pipe([[.42,y+.02,.315],[.42,y+.02,.34],[.58,y+.02,.34],[.58,y+.02,.315]],.008,GOLD))
  }
  // boxes of ore on the shelf below: iron, sand, copper
  [['#8c4a35',-.6],['#e0cd9a',-.27],['#2f9a86',.06]].forEach(([c,x])=>{
    k.rb(.28,.17,.34,.02,x,.345,.03,'#274550');
    k.fine(()=>{for(let i=0;i<5;i++)k.sp(.055,x-.08+(i%3)*.08,.43,-.05+(i>>1)*.09,c,0,1,.8,1,7)})
  });
  // the wall of tools behind it, with a light along the top
  board(k,1.66,.86,.03,0,1.44,-.33,'#23505e',0,.012);
  k.rb(1.7,.05,.2,.015,0,1.93,-.26,DARK,0,0,2);
  k.bx(1.5,.014,.05,0,1.9,-.22,'#fff0c9',.95);
  // two posts carry the wall and the light
  for(const s of[-1,1])k.rb(.05,1.05,.035,.01,s*.76,1.42,-.36,DARK,0,0,2);
  k.fine(()=>{
    // wrench
    k.rb(.035,.3,.02,.008,-.66,1.45,-.3,STEEL,0,0,2);
    k.to(.045,.016,-.66,1.63,-.3,STEEL,0,0,0,4.6,18);
    k.to(.032,.013,-.66,1.28,-.3,STEEL,0,0,0,PI*2,18);
    // hammer
    k.cy(.014,.017,.34,-.46,1.42,-.3,OAK,0,12);
    k.rb(.16,.055,.055,.012,-.46,1.61,-.29,DARK);
    // screwdrivers
    [CORAL,TEAL,GOLD].forEach((c,i)=>{
      k.cy(.016,.02,.11,-.27+i*.075,1.58,-.3,c,0,12);
      k.cy(.006,.006,.14,-.27+i*.075,1.455,-.3,STEEL,0,8)
    });
    // a coil of hose
    for(const r of[.13,.105])k.to(r,.014,.13,1.5,-.295,CORAL,0,0,0,PI*2,26);
    // the plan of what comes next, white on blue
    k.bx(.42,.3,.006,.54,1.52,-.31,'#2a62a6');
    for(const[a,b,c,d]of[[.4,1.44,.4,1.55],[.4,1.55,.54,1.62],[.54,1.62,.68,1.55],[.68,1.55,.68,1.44],[.68,1.44,.4,1.44]])k.st([a,b,-.304],[c,d,-.304],.0035,'#f2f8ff',5);
    // a vise on the left corner
    k.rb(.12,.06,.16,.015,-.68,.965,.2,TEAL,0,0,21);
    for(const z of[.14,.27])k.rb(.14,.09,.035,.01,-.68,1.03,z,TEAL,0,0,21);
    k.st([-.68,1.01,.29],[-.68,1.01,.4],.01,STEEL,8);
    k.st([-.74,1.01,.4],[-.62,1.01,.4],.007,STEEL,8);
    // two oil cans
    k.cy(.035,.04,.1,.7,.99,-.1,CORAL,0,18);
    k.cy(.004,.018,.09,.7,1.08,-.1,STEEL,0,10);
    k.cy(.04,.04,.07,.58,.975,-.17,PALE,0,18)
  });
  // the plate in the middle, with a little thing in the making
  k.cy(.2,.215,.035,0,.955,.05,DARK,0,30);
  k.to(.19,.008,0,.975,.05,GLOW,1,PI/2,0,PI*2,30);
  k.fine(()=>{
    k.rb(.08,.075,.19,.02,0,1.03,.05,PALE,0,0,21);
    k.cy(.02,.028,.05,0,1.03,.17,CORAL,0,16,PI/2);
    k.bx(.05,.004,.07,0,1.07,.03,GLOW,.9)
  });
  // a lamp on an arm
  k.st([.36,.94,-.24],[.36,1.24,-.16],.011,GOLD,8);
  k.st([.36,1.24,-.16],[.2,1.34,.0],.011,GOLD,8);
  k.la([[.018,.05],[.03,.04],[.075,-.03]],.19,1.33,.01,GOLD,0,20,2);
  k.sp(.026,.19,1.305,.01,'#fff3cc',1)
}}
}
