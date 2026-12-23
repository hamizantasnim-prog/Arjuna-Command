// Node 18+. Env: ANTHROPIC_API_KEY, ACCESS_TOKEN, ALLOW_ORIGIN (cth https://nama.github.io), MODEL, PORT
const http=require('http'),E=process.env;
if(!E.ANTHROPIC_API_KEY||!E.ACCESS_TOKEN||!E.ALLOW_ORIGIN)throw Error('Set ANTHROPIC_API_KEY, ACCESS_TOKEN, ALLOW_ORIGIN');
http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin',E.ALLOW_ORIGIN);r.setHeader('Access-Control-Allow-Headers','Content-Type,X-Token');
 const send=(c,o)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(JSON.stringify(o))};
 if(q.method==='OPTIONS')return send(204,{});if(q.method!=='POST'||q.headers['x-token']!==E.ACCESS_TOKEN)return send(401,{});
 let b='';q.on('data',d=>{b+=d;if(b.length>20000)q.destroy()});q.on('end',async()=>{try{const {message,tasks}=JSON.parse(b);
  const a=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':E.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
  body:JSON.stringify({model:E.MODEL||'claude-haiku-5-5',max_tokens:600,system:'Anda ARJUNA, pembantu ringkas berbahasa Melayu. Anda tidak boleh mengubah data. Tugasan pengguna: '+JSON.stringify(tasks),messages:[{role:'user',content:String(message)}]})});
  if(!a.ok)return send(502,{});const j=await a.json();send(200,{reply:j.content.filter(c=>c.type==='text').map(c=>c.text).join('')})}catch{send(400,{})}})
}).listen(E.PORT||3000);
