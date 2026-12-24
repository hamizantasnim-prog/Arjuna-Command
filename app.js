const $=id=>document.getElementById(id);
let S={tasks:[],history:[],settings:{lang:'ms-MY',tts:true,name:'Bos',api:'',links:{}}},db;
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('ijan-cc',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const load=()=>new Promise(ok=>{const r=db.transaction('kv').objectStore('kv').get('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok()});
const save=()=>{db&&db.transaction('kv','readwrite').objectStore('kv').put(S,'s');window.onSaved?.()};
const core=s=>$('core').dataset.s=s;
const status=t=>$('status').textContent=t;
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};

function bubble(t,me){const d=document.createElement('div');d.className='msg'+(me?' me':'');d.textContent=t;
 if(!me){d.title='Tekan untuk salin';d.onclick=()=>navigator.clipboard?.writeText(t).then(()=>status('Disalin.'))}
 $('chat').append(d);$('chat').scrollTop=1e9;if(!me)d.scrollIntoView({block:'nearest'})}
function say(t){bubble(t);if(!S.settings.tts||!window.speechSynthesis)return core('idle');
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=S.settings.lang;
 u.onstart=()=>core('speaking');u.onend=u.onerror=()=>core('idle');core('idle');speechSynthesis.speak(u)}

function when(t){let date='',time='',m;
 if(/\blusa\b/i.test(t))date=plus(2);else if(/\b(esok|tomorrow)\b/i.test(t))date=plus(1);else if(/\b(hari ini|today)\b/i.test(t))date=plus(0);
 else if(m=t.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}))?\b/)){const d=new Date(+(m[3]||new Date().getFullYear()),m[2]-1,+m[1]);if(d.getDate()==m[1])date=ymd(d)}
 if(m=t.match(/(?:pukul|jam|at)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(pagi|tengah ?hari|petang|malam|am|pm)?/i)){let h=+m[1];const p=(m[3]||'').toLowerCase();
  if(/petang|malam|pm|tengah/.test(p)&&h<12&&!(p.startsWith('tengah')&&h>9))h+=12;if(/pagi|am|malam/.test(p)&&+m[1]===12)h=0;
  if(h<24){time=String(h).padStart(2,'0')+':'+(m[2]||'00');date=date||plus(0)}}
 return{date,time}}
const clean=t=>t.replace(/\b(untuk |pada )?(esok|lusa|hari ini|tomorrow|today)\b|\b\d{1,2}[\/-]\d{1,2}([\/-]\d{4})?\b|(pukul|jam)\s*\d{1,2}([:.]\d{2})?\s*(pagi|tengah ?hari|petang|malam|am|pm)?/gi,'').trim();
const pending=()=>S.tasks.filter(t=>!t.done);
const list=a=>a.length?a.map(t=>`${S.tasks.indexOf(t)+1}. ${t.title}${t.date?' ('+t.date+(t.time?' '+t.time:'')+')':''}`).join('\n'):'Tiada.';

function bridge(op){return new Promise(ok=>{if(!window.BroadcastChannel)return ok();const c=new BroadcastChannel('ijan-bridge'),id=Date.now();
 const end=v=>{clearTimeout(timer);c.close();ok(v)},timer=setTimeout(end,1500);
 c.onmessage=e=>{if(e.data?.type==='res'&&e.data.id===id)end(e.data.data)};c.postMessage({type:'req',id,op})})}
async function ai(q){const context={today:kl(),tasks:pending(),cars:S.cars||[],birthdays:S.bdays||[],finance:finText()};
 const r=await fetch(S.settings.api,{method:'POST',headers:{'Content-Type':'application/json','X-Token':sessionStorage.getItem('token')||''},body:JSON.stringify({message:q,context})});
 if(!r.ok)throw Error('Backend AI ralat '+r.status);const j=await r.json(),out=[j.reply||''];
 for(const{name,input}of j.actions||[]){const title=String(input?.title||'').trim().slice(0,200),date=input?.date||'';if(!title||date&&!validDate(date))continue;
  if(name==='create_task'){const time=/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)?input.time:'';if(!confirm(`Tambah tugasan "${title}" ${date} ${time}?`))continue;
   S.tasks.push({title,date:date||(time?kl():''),time,done:false});out.push('Tugasan ditambah: '+title)}
  else if(name==='add_finance'){const amount=+input.amount,type=input.type;if(!(amount>0)||!['Masuk','Keluar'].includes(type)||!confirm(`Rekod ${type} RM${amount} untuk "${title}"?`))continue;
   (S.fin||=[]).push({title,amount,type,date:date||kl()});out.push('Kewangan direkodkan: '+title)}}
 return out.filter(Boolean).join('\n')||'Tiada tindakan dibuat.'}

async function run(q){
 q=q.trim().replace(/^(hey|hai)\s+arjuna[,.!]?\s*/i,'');if(!q)return say('Ya, '+S.settings.name+'?');
 let m;
 if(asked&&/^(sudah|dah|belum)\b/i.test(q))return answerSolat(!/^belum/i.test(q));
 const quick=quickAnswer(q);if(quick)return quick;
 if(/^bantuan|^help/i.test(q))return 'Cuba:\nTambah tugasan beli barang dapur esok\nIngatkan saya bayar bil esok pukul 9 pagi\nSiap 1\nPadam 1\nUbah 1 jadi beli beras\nCari bil\nBerapa hari lagi 17/3/2027\nTambah pintasan Halal Manager https://...\nBuka Halal Manager\nRingkasan kewangan\nServis kereta';
 if(m=q.match(/^(?:tambah|catat|add)\s+(?:tugasan|task|reminder|peringatan)\s*(.*)|^(?:ingatkan|remind)\s+(?:saya|me)?\s*(.*)/i)){
  const raw=m[1]??m[2],title=clean(raw);if(!title)return 'Apa tugasannya? Contoh: tambah tugasan beli beras esok.';
  S.tasks.push({title,...when(raw),done:false});return 'Disimpan:\n'+list([S.tasks.at(-1)])}
 if(m=q.match(/^(siap|selesai|done|padam|delete)\s+(\d+)$/i)){const t=S.tasks[m[2]-1];if(!t)return 'Nombor itu tiada.';
  if(/padam|delete/i.test(m[1])){if(!confirm('Padam "'+t.title+'"?'))return 'Dibatalkan.';S.tasks.splice(m[2]-1,1);return 'Dipadam.'}
  complete(t);return 'Selesai: '+t.title}
 if(m=q.match(/^ubah\s+(\d+)\s+(?:jadi|kepada)\s+(.+)/i)){const t=S.tasks[m[1]-1];if(!t)return 'Nombor itu tiada.';const w=when(m[2]);t.title=clean(m[2])||t.title;if(w.date)Object.assign(t,w,{notified:false});return 'Dikemas kini:\n'+list([t])}
 if(m=q.match(/^tambah pintasan\s+(.+?)\s+(https:\/\/\S+)$/i)){S.settings.links[m[1].toLowerCase()]=m[2];return 'Pintasan disimpan.'}
 if(m=q.match(/^(?:buka|paparkan(?: aplikasi)?|open)\s+(?:aplikasi\s+)?(.+)/i)){const u=S.settings.links[m[1].toLowerCase()];
  if(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent='Buka '+m[1];a.className='msg';$('chat').append(a);return 'Tekan pautan di atas.'}}
 if(/simpanan|saving/i.test(q))return saveText();
 if(/kewangan|finance/i.test(q)){return finText()}
 if(/kereta|servis|kenderaan|road ?tax|lesen/i.test(q))return carText();
 if(/\bkerja\b/i.test(q))return kerjaText();
 const r=RAYA.find(([n,d])=>left(d)>=0&&(q.toLowerCase().includes(n.toLowerCase().split(' (')[0])||(/raya (puasa|aidilfitri)/i.test(q)&&n.includes('Aidilfitri'))||(/raya (haji|aidiladha)/i.test(q)&&n.includes('Aidiladha'))));if(r)return r[0]+': '+label(left(r[1]))+' (jangkaan).';
 if(/puasa/i.test(q))return puasaText();
 if(/berapa hari/i.test(q)){const {date}=when(q);if(!date)return 'Beri tarikh, contoh: berapa hari lagi 17/3/2027.';return Math.round((new Date(date)-new Date(plus(0)))/864e5)+' hari dari hari ini ke '+date+'.'}
 if(/ringkas|briefing|hari ini/i.test(q)){const t=plus(0);return `Hari ini, ${S.settings.name}:\n${list(pending().filter(x=>x.date===t))}\n\nTertunggak:\n${list(pending().filter(x=>x.date&&x.date<t))}\n\nAkan datang:\n${list(pending().filter(x=>x.date>t))}`}
 if(/belum selesai|senarai|tugasan saya/i.test(q))return list(pending());
 if(m=q.match(/^cari\s+(.+)/i))return list(S.tasks.filter(t=>t.title.toLowerCase().includes(m[1].toLowerCase())));
 if(S.settings.api)return ai(q);
 return 'Saya belum faham arahan itu dalam mod lokal. Taip "bantuan".'}

async function submit(q){q=q??$('text').value;if(!q.trim())return;$('text').value='';bubble(q,true);core('processing');
 let reply,ok=true;try{reply=await run(q)}catch(e){ok=false;reply=e.message}
 if(reply){S.history.unshift({q,at:new Date().toLocaleString('ms-MY'),ok,reply});S.history.length=Math.min(S.history.length,200);say(reply)}
 save();if(!ok){core('error');status('Arahan gagal.')}}

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec;
$('core').onclick=()=>{if(rec)return rec.stop();if(!SR){core('error');return status('Browser ini tiada input suara. Sila taip.')}
 speechSynthesis?.cancel();rec=new SR();rec.lang=S.settings.lang;rec.interimResults=true;
 rec.onresult=e=>$('text').value=[...e.results].map(r=>r[0].transcript).join('');
 rec.onerror=e=>{core('error');status('Mikrofon: '+e.error)};
 rec.onend=()=>{rec=null;if($('core').dataset.s==='listening'){core('idle');if(quickAnswer($('text').value))submit();else status('Semak teks, kemudian tekan Hantar.')}};
 core('listening');status('Mendengar… tekan sekali lagi untuk henti.');rec.start()};
$('send').onclick=()=>submit();$('text').onkeydown=e=>{if(e.key==='Enter')submit()};
$('quick').onclick=e=>{if(e.target.tagName==='BUTTON')submit(e.target.textContent)};
const mode=()=>$('mode').textContent=S.settings.api?'Mod AI (arahan tak dikenali)':'Mod lokal';
function fill(){for(const k of['lang','name','api'])$(k).value=S.settings[k];$('tts').checked=S.settings.tts;$('token').value=sessionStorage.getItem('token')||'';mode()}
for(const k of['lang','name','api','tts'])$(k).onchange=e=>{S.settings[k]=k==='tts'?e.target.checked:e.target.value.trim();save();mode()};
$('token').onchange=e=>sessionStorage.setItem('token',e.target.value);
$('hist').onclick=()=>bubble(S.history.slice(0,20).map(h=>`${h.at} ${h.ok?'✓':'✗'} ${h.q}`).join('\n')||'Tiada sejarah.');
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='ijan-backup.json';a.click()};
$('imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.tasks))throw 0;if(!confirm('Ganti semua data dengan fail ini?'))return;
 S={tasks:d.tasks,cars:d.cars||[],bdays:d.bdays||[],fin:d.fin||[],work:d.work||[],projects:d.projects||[],ibadah:d.ibadah||{},savings:d.savings||[],history:d.history||[],settings:{...S.settings,...d.settings,api:S.settings.api}};save();fill();status('Data diimport.')}catch{status('Fail tidak sah.')}};
$('clear').onclick=()=>{if(confirm('Padam semua tugasan dan sejarah?')){S.tasks=[];S.history=[];S.cars=[];S.bdays=[];S.fin=[];S.work=[];S.projects=[];S.ibadah={};S.savings=[];save();$('chat').textContent=''}};
function remind(){const n=new Date(),now=ymd(n)+' '+n.toTimeString().slice(0,5);
 for(const t of pending())if(t.time&&!t.notified&&t.date+' '+t.time<=now){t.notified=true;save();say('Peringatan: '+t.title);
  if(window.Notification?.permission==='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('ARJUNA',{body:t.title}))}}
(async()=>{try{db=await open();const d=await load();if(d)S=d}catch{status('Storan tidak tersedia; data tidak akan disimpan.')}
 fill();solat();remind();setInterval(remind,30000);navigator.serviceWorker?.register('sw.js');
 $('send').addEventListener('click',()=>window.Notification?.permission==='default'&&Notification.requestPermission(),{once:true});
 if(document.readyState==='loading')await new Promise(r=>addEventListener('DOMContentLoaded',r));dispatchEvent(new Event('arjuna-ready'));greet()})();
