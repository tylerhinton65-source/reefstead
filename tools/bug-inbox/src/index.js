/* The bug inbox: a small relay on Cloudflare between the game and a private GitHub repository.
   The game's code is public, so it can't hold a key. It sends a report here, and this relay, which does hold the key,
   turns it into an issue with the picture in it. The key is a secret in Cloudflare and never in this file.
   Whatever arrives is written by strangers: it is cut to size, checked, and shown as plain text.
   env.GITHUB_TOKEN  a key that may only write files and issues in REPO
   env.REPO          owner/name of the private repository
   env.ONE, env.ALL  how many reports a minute are let through, from one place and in all (wrangler.jsonc) */
const MOST=3e6; // bytes in one report. A picture is about 400,000
const OPEN={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST'};
const answer=(status,ok,why)=>new Response(JSON.stringify({ok,why}),{status,headers:{...OPEN,'content-type':'application/json'}});
// plain text in a box: no links, no pictures, and nobody gets a mention
const box=t=>'~~~~~text\n'+t.replace(/~{3,}/g,'~~')+'\n~~~~~';
const line=(v,n)=>String(v??'').replace(/[\r\n]+/g,' ').slice(0,n);

async function github(env,method,path,body){
  const r=await fetch(`https://api.github.com/repos/${env.REPO}/${path}`,{
    method,
    headers:{authorization:'Bearer '+env.GITHUB_TOKEN,accept:'application/vnd.github+json','user-agent':'bug-inbox','content-type':'application/json'},
    body:JSON.stringify(body)
  });
  if(!r.ok)throw Error(`GitHub said ${r.status} to ${path.split('/')[0]}`);
  return r.json()
}

export default{async fetch(q,env){
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:OPEN});
  if(q.method!='POST')return answer(405,false,'This is the bug inbox. It only takes reports from the game.');
  // the sender's address is only used to count, and is not kept
  const one=await env.ONE.limit({key:q.headers.get('cf-connecting-ip')||'unknown'}),all=one.success&&await env.ALL.limit({key:'all'});
  if(!one.success||!all.success)return answer(429,false,'Too many reports at once.');
  if(+q.headers.get('content-length')>MOST)return answer(413,false,'Too big.');
  let r;
  try{
    const t=await q.text();
    if(t.length>MOST)return answer(413,false,'Too big.');
    r=JSON.parse(t)
  }catch(e){return answer(400,false,'Not a report.')}
  const text=typeof r?.text=='string'?r.text.trim().slice(0,1000):'';
  if(!text||!Array.isArray(r.details))return answer(400,false,'Not a report.');
  const details=r.details.slice(0,20).filter(Array.isArray).map(([k,v])=>`${line(k,30)}: ${line(v,400)}`).join('\n');
  // only a real jpeg, which always starts like this
  const picture=typeof r.picture=='string'&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(r.picture)?r.picture:'';
  try{
    let shown='';
    if(picture){
      const name=`pictures/${new Date().toISOString().slice(0,19).replace(/:/g,'.')}-${crypto.randomUUID().slice(0,8)}.jpg`;
      await github(env,'PUT','contents/'+name,{message:'Picture of a bug',content:picture});
      shown=`\n\n![What the game showed](../blob/main/${name}?raw=true)`
    }
    // a zero-width space keeps an @name in the title from calling somebody
    await github(env,'POST','issues',{title:line(text,80).replace(/@/g,'@\u200b'),body:box(text)+shown+'\n\n'+box(details)});
    return answer(200,true)
  }catch(e){
    console.error(e.message);
    return answer(502,false,'The inbox could not be reached.')
  }
}};
