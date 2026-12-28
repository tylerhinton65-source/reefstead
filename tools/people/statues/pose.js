// 2. how they stand. Change a pose here, run make.js and look at it in the game
(()=>{
const T=THREE,{aim,roll,turn,at}=PO,V=T.Vector3;
// ---- Jerry
const c=JC,r=JR,J=r.j;for(let i=0;i<30;i++)CAST.pose(c,1/30,i/30);r.g.updateMatrixWorld(true);
const palmOf=e=>{const h=at(J[e+'_Hand']),al=at(J[e+'_Finger2']).sub(h).normalize(),ac=at(J[e+'_Finger1']).sub(at(J[e+'_Finger4']));const p=ac.cross(al).multiplyScalar(e=='L'?-1:1).normalize();p.addScaledVector(al,-p.dot(al)).normalize();return[al,p]};
const curl=(e,k)=>{for(const i of[0,1,2,3,4]){const[al,p]=palmOf(e),x=al.clone().cross(p).normalize(),q=k[i];for(const o of['','1','2'])if(J[e+'_Finger'+i+o])turn(J,e+'_Finger'+i+o,x.x,x.y,x.z,q*(i?1:.35))}};
// the palm faces a way
const palm=(e,x,y,z,k=1)=>{for(const[b,f]of[['Forearm',.5],['Hand',1]]){const[al,p]=palmOf(e),t=new V(x,y,z);t.addScaledVector(al,-t.dot(al)).normalize();const a=Math.atan2(p.clone().cross(t).dot(al),p.dot(t))*k*f;turn(J,e+'_'+b,al.x,al.y,al.z,a)}};
turn(J,'Spine1',1,0,0,-.1);turn(J,'Head',1,0,0,-.05);turn(J,'Head',0,1,0,-.16);
// both arms low (Tyler, Dec 28 2026): paperwork for you on one, his mug in the other. Never an arm raised forward
aim(J,'R_UpperArm','R_Forearm',-.3,-.93,.1);aim(J,'R_Forearm','R_Hand',.1,-.06,.98);aim(J,'R_Hand','R_Finger2',.1,.02,.98);palm('R',0,1,0);curl('R',[.2,.18,.2,.22,.25]);
aim(J,'L_UpperArm','L_Forearm',.34,-.9,.12);aim(J,'L_Forearm','L_Hand',-.3,.32,.9);aim(J,'L_Hand','L_Finger2',-.25,.1,.95);palm('L',-1,0,-.1);curl('L',[.5,.75,.8,.8,.8]);
const F=r.body.morphTargetInfluences;F.fill(0);F[0]=1;F[3]=.35;
r.g.updateMatrixWorld(true);r.body.skeleton.update();
const jr=bakeMesh(r.body,r.g,[2]);jr.mug=at(J.L_Hand).toArray();jr.pile=[at(J.R_Forearm).toArray(),at(J.R_Hand).toArray(),at(J.R_Finger2).toArray()];const[al,pp]=palmOf('L');jr.mug2=[al.toArray(),pp.toArray(),at(J.L_Finger2).toArray()];
// ---- the diver
const d=DR,dc=DC,Q=d.j;dc.pose='stand';dc.out=true;for(let i=0;i<40;i++)FOLK.pose(dc,1/30,i/30);
const E=(n,x,y,z)=>Q[n].rotation.set(x,y,z,'YXZ');
E('armR',-2.72,0,-.12);E('elbowR',-.12,0,0);E('armL',.35,0,.75);E('elbowL',-1.75,.3,0);E('legL',-.06,0,.12);E('legR',.05,0,-.12);E('chest',-.06,.05,0);E('head',-.12,.22,0);
if(d.a){d.a.gR=1.3;d.a.gL=1}
CAST.follow(d,dc,1/30,1,0,0,false);d.g.updateMatrixWorld(true);d.skin.body.skeleton.update();
d.g.visible=true;const meshes=[];d.g.traverseVisible(o=>{if(o.isSkinnedMesh&&o!=d.visor)meshes.push(o)});
const J2={p:[],n:[],i:[]};for(const m of meshes){if(m.skeleton)m.skeleton.update();const b=bakeMesh(m,d.g,m==d.skin.body?[2]:[]),v=J2.p.length/3;J2.p.push(...b.p);J2.n.push(...b.n);for(const i of b.i)J2.i.push(i+v)}
const vis=bakeMesh(d.visor,d.g);
J2.hand=at(Q.gripR).toArray();J2.head=at(Q.head).toArray();
window.BAKED={jerry:jr,diver:J2,visor:vis};
})()
