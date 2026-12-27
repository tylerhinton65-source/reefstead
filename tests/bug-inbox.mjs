// Tries the relay in tools/bug-inbox against a pretend GitHub.  node tests/bug-inbox.mjs
import relay from '../tools/bug-inbox/src/index.js';
let calls=[],down=false,left=9;
globalThis.fetch=async(url,o)=>{
  calls.push([o.method,url.split('/repos/')[1],JSON.parse(o.body),o.headers.authorization]);
  return new Response('{}',{status:down?500:201})
};
const env={REPO:'me/reports',GITHUB_TOKEN:'secret',ONE:{limit:async()=>({success:left-->0})},ALL:{limit:async()=>({success:true})}};
const post=async(b,method='POST')=>{calls=[];const r=await relay.fetch(new Request('https://x.test',{method,body:method=='POST'?typeof b=='string'?b:JSON.stringify(b):undefined}),env);return[r.status,r.status==204?null:await r.json(),r.headers.get('access-control-allow-origin')]};
const bad=[],want=(ok,t)=>ok||bad.push(t),good={text:'Stuck, ask @tyler\n~~~~~\n![x](http://y)',details:[['Where','the reef\n# big']],picture:'/9j/AAAA'};
let r=await post(good);
want(r[0]==200&&r[1].ok&&r[2]=='*','a good report: '+JSON.stringify(r));
want(calls.length==2&&/^me\/reports\/contents\/pictures\/.+\.jpg$/.test(calls[0][1])&&calls[1][1]=='me/reports/issues'&&calls[1][3]=='Bearer secret','the calls: '+JSON.stringify(calls));
const b=calls[1][2].body;
want(!/@tyler/.test(calls[1][2].title)&&!calls[1][2].title.includes('\n'),'a mention in the title');
want(b.match(/^~~~~~/gm).length==4,'text got out of its box: '+b);
r=await post({...good,picture:'<svg>'});want(r[0]==200&&calls.length==1,'something that is no picture was kept');
r=await post('nonsense');want(r[0]==400&&!calls.length,'nonsense got in');
r=await post({text:' ',details:[]});want(r[0]==400&&!calls.length,'an empty report got in');
r=await post('x'.repeat(3e6+1));want(r[0]==413&&!calls.length,'too big got in');
r=await post(null,'GET');want(r[0]==405,'GET');
r=await post(null,'OPTIONS');want(r[0]==204,'OPTIONS');
down=true;r=await post(good);want(r[0]==502&&!r[1].ok&&!JSON.stringify(r).includes('secret'),'GitHub down');
left=0;r=await post(good);want(r[0]==429&&!calls.length,'no limit');
console.log(bad.length?'FAILED\n'+bad.join('\n'):'All good');process.exit(bad.length?1:0);
