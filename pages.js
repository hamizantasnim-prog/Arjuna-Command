const kl=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
const left=d=>Math.round((Date.parse(d)-Date.parse(kl()))/864e5);
const label=n=>n===0?'Hari ini':n>0?n+' hari lagi':'Lewat '+-n+' hari';
// Takwim Malaysia 2027 (jangkaan, tertakluk rukyah). Tambah tarikh tahun seterusnya di sini.
const RAYA=[['Israk dan Mikraj','2027-01-06'],['Awal Ramadan','2027-02-08'],['Nuzul al-Quran','2027-02-24'],['Hari Raya Aidilfitri','2027-03-10'],['Hari Raya Aidiladha','2027-05-17'],['Awal Muharam (Maal Hijrah)','2027-06-06'],['Maulidur Rasul','2027-08-15'],['Israk dan Mikraj','2027-12-26']];
function nextBday(d){const y=+kl().slice(0,4),f=y=>new Date(Date.UTC(y,d.slice(5,7)-1,+d.slice(8))).toISOString().slice(0,10);return left(f(y))<0?f(y+1):f(y)}
function row(title,date,n,actions=[]){const d=document.createElement('div');d.className='msg'+(n!==null&&n<=7?' soon':'');
 d.textContent=`${title}\n${date?date.split('-').reverse().join('/')+(n===null?'':', '+label(n)):'Tiada tarikh'}`;
 const r=document.createElement('div');r.className='row';for(const[t,f]of actions){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();save();draw()};r.append(b)}
 if(actions.length)d.append(r);return d}
const del=(a,x)=>['Padam',()=>{if(confirm('Padam "'+x.title+'"?'))a.splice(a.indexOf(x),1)}];
let page='home';
function draw(){S.cars||=[];S.bdays||=[];drawMore();
 const by=(a,b)=>(a[2]??1e9)-(b[2]??1e9),show=(id,rows)=>{$(id).replaceChildren(...rows.sort(by).map(r=>row(...r)));if(!rows.length)$(id).textContent='Belum ada rekod. Tambah di atas.'};
 if(page==='fin')drawFin();
 if(page==='task')show('l-task',S.tasks.map(x=>[(x.done?'✓ ':'')+x.title,x.date,x.date&&!x.done?left(x.date):null,[[x.done?'Buka semula':'Siap',()=>x.done?x.done=false:complete(x)],ed(x,[['title','Tugasan'],F_DATE]),del(S.tasks,x)]]));
 if(page==='car')$('car-sum').textContent='Kos direkodkan tahun ini: '+rm(carCost());
 if(page==='car')show('l-car',S.cars.map(x=>[x.title+(x.cost?' · '+rm(x.cost):''),x.date,left(x.date),[ed(x,[['title','Catatan'],F_DATE,['cost','Kos (RM)']]),del(S.cars,x)]]));
 if(page==='bday')show('l-bday',S.bdays.map(x=>{const d=nextBday(x.date);return[x.title,d,left(d),[ed(x,[['title','Nama'],['date','Tarikh lahir (TTTT-BB-HH)']]),del(S.bdays,x)]]}));
 if(page==='raya'){$('today').textContent='Hari ini (waktu Malaysia): '+kl().split('-').reverse().join('/');show('l-raya',RAYA.filter(r=>left(r[1])>=0).map(([t,d])=>[t,d,left(d)]))}}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{page=b.dataset.p;if(page==='home')solat();for(const s of document.querySelectorAll('[data-page]'))s.hidden=s.dataset.page!==page;
 for(const x of document.querySelectorAll('nav button'))x.setAttribute('aria-current',x===b);draw()};
function add(id,fn){$(id).onclick=()=>{const p=$(id).parentNode,t=p.querySelector('.t').value.trim(),d=p.querySelector('[type=date]').value;
 if(!t||(!d&&id!=='a-task'))return alert('Isi maklumat dan tarikh.');S.cars||=[];S.bdays||=[];fn(t,d);p.querySelectorAll('input').forEach(i=>i.value='');save();draw()}}
add('a-task',(title,date)=>S.tasks.push({title,date:date||($('rep').value?kl():''),time:'',done:false,repeat:$('rep').value}));
add('a-car',(t,date)=>S.cars.push({title:$('type').value+': '+t,date,cost:Math.max(0,+$('car-cost').value||0)}));
add('a-bday',(title,date)=>S.bdays.push({title,date}));
setInterval(()=>{page==='home'?solat():draw()},60000);

const dmy=d=>d.split('-').reverse().join('/');
function dayText(n){const due=d=>d&&left(d)===n,out=[
 ...S.tasks.filter(t=>!t.done&&due(t.date)).map(t=>'Tugasan: '+t.title),
 ...(S.cars||[]).filter(c=>due(c.date)).map(c=>c.title),
 ...(S.bdays||[]).filter(b=>due(nextBday(b.date))).map(b=>'Birthday '+b.title),
 ...RAYA.filter(r=>due(r[1])).map(r=>r[0])];
 return (n?'Esok':'Hari ini')+':\n'+(out.join('\n')||'Tiada apa-apa.')}
function bdayText(){const a=(S.bdays||[]).map(b=>[b.title,nextBday(b.date)]).sort((x,y)=>x[1].localeCompare(y[1]));
 return a.length?a.map(([n,d])=>`${n}: ${dmy(d)}, ${label(left(d))}`).join('\n'):'Belum ada birthday direkodkan.'}
function puasaText(){const t=kl();if(t>='2027-02-08'&&t<='2027-03-09')return 'Sekarang bulan puasa, hari ke-'+(1-left('2027-02-08'))+'.';
 const r=RAYA.find(x=>x[0]==='Awal Ramadan'&&x[1]>=t);return r?`Puasa ${label(left(r[1]))}, pada ${dmy(r[1])} (jangkaan).`:'Tarikh puasa seterusnya belum dimasukkan.'}
function soonText(){const a=S.tasks.filter(t=>!t.done&&t.date&&left(t.date)>2&&left(t.date)<=7).sort((x,y)=>x.date.localeCompare(y.date));
 return a.length?'Peringatan tugasan minggu ini:\n'+a.map(t=>`${t.title}, ${label(left(t.date))}`).join('\n'):''}

const rm=n=>'RM '+n.toLocaleString('ms-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
function finText(){const m=kl().slice(0,7),a=(S.fin||[]).filter(x=>x.date.startsWith(m)),sum=t=>a.filter(x=>x.type===t).reduce((n,x)=>n+Math.round(x.amount*100),0)/100;
 const i=sum('Masuk'),o=sum('Keluar');
 return `Bulan ${m.split('-').reverse().join('/')}\nPendapatan: ${rm(i)}\nPerbelanjaan: ${rm(o)}\nBaki: ${rm((Math.round(i*100)-Math.round(o*100))/100)}`}
function drawFin(){S.fin||=[];drawSave();$('f-sum').textContent=finText();if(!$('f-date').value)$('f-date').value=kl();
 $('l-fin').replaceChildren(...[...S.fin].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>row(`${x.type==='Masuk'?'+':'−'} ${rm(x.amount)}  ${x.title}`,x.date,null,[ed(x,[['title','Butiran'],['amount','Jumlah (RM)'],F_DATE]),del(S.fin,x)])));}
$('f-add').onclick=()=>{const title=$('f-title').value.trim(),amount=+$('f-amt').value,date=$('f-date').value;
 if(!title||!(amount>0)||!date)return alert('Isi butiran, jumlah dan tarikh.');(S.fin||=[]).push({title,amount,date,type:$('f-type').value});$('f-title').value=$('f-amt').value='';save();drawFin()};

const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function nextDate(d,rep,day){const[y,m,dd]=d.split('-').map(Number);let n;
 if(rep==='monthly')n=new Date(Date.UTC(y,m,Math.min(day||dd,new Date(Date.UTC(y,m+1,0)).getUTCDate())));
 else n=new Date(Date.UTC(y,m-1,dd+(rep==='weekly'?7:1)));return n.toISOString().slice(0,10)}
function complete(t){t.done=true;if(!t.repeat||t.spawned)return;t.spawned=true;const base=t.date||kl(),day=t.day||+base.slice(8);
 S.tasks.push({...t,date:nextDate(base,t.repeat,day),day,done:false,spawned:false,notified:false})}
function edit(x,fields){const next={};for(const[k,label]of fields){const v=prompt(label,x[k]??'');if(v===null)return;const s=v.trim();
  if(k==='date'){if(s&&!validDate(s)||!s&&!('time'in x))return alert('Format tarikh: 2027-03-17')}
  else if(['amount','cost','target'].includes(k)){if(k==='amount'&&'type'in x&&!(+s>0)||!(+s>=0))return alert('Jumlah tidak sah.')}
  else if(!s)return alert('Tidak boleh kosong.');
  next[k]=['amount','cost','target'].includes(k)?+s:s}
 if('date'in next&&next.date!==x.date){next.notified=false;next.day=0}Object.assign(x,next)}
const ed=(x,f)=>['Edit',()=>edit(x,f)],F_DATE=['date','Tarikh (TTTT-BB-HH)'];
function carCost(){const y=kl().slice(0,4);return (S.cars||[]).filter(c=>c.date.startsWith(y)).reduce((n,c)=>n+(c.cost||0),0)}

const IBADAH=['Subuh','Zohor','Asar','Maghrib','Isyak','Al-Quran','Selawat'];
function line(t){const d=document.createElement('div');d.className='msg';d.textContent=t;return d}
function fillList(id,els){$(id).replaceChildren(...els);if(!els.length)$(id).textContent='Belum ada rekod.'}
function drawMore(){S.work||=[];S.projects||=[];S.ibadah||={};
 if(page==='work')fillList('l-work',[...S.work].sort((a,b)=>a.done-b.done||a.date.localeCompare(b.date)).map(x=>row((x.done?'✓ ':'')+x.title,x.date,x.done?null:left(x.date),[[x.done?'Buka semula':'Siap',()=>x.done=!x.done],ed(x,[['title','Kerja'],F_DATE]),del(S.work,x)])));
 if(page==='proj')fillList('l-proj',S.projects.map(x=>{const d=row(`${x.title} (${x.progress}%)`,x.date,x.progress<100?left(x.date):null,[['−10%',()=>x.progress=Math.max(0,x.progress-10)],['+10%',()=>x.progress=Math.min(100,x.progress+10)],ed(x,[['title','Projek'],F_DATE]),del(S.projects,x)]),p=document.createElement('progress');p.max=100;p.value=x.progress;d.append(p);return d}));
 
 if(page==='islam'){const t=kl(),done=S.ibadah[t]||[];
  $('hijri').textContent='Tarikh Hijri (anggaran): '+new Intl.DateTimeFormat('ms-MY-u-ca-islamic-umalqura',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'long',year:'numeric'}).format(new Date())+`\nHari ini: ${done.length}/${IBADAH.length}`;
  $('l-islam').replaceChildren(...IBADAH.map(n=>{const b=document.createElement('button');b.textContent=(done.includes(n)?'✓ ':'○ ')+n;b.setAttribute('aria-pressed',done.includes(n));
   b.onclick=()=>{S.ibadah[t]=done.includes(n)?done.filter(x=>x!==n):[...done,n];save();draw()};return b}))}
 if(page==='stat'){const count=a=>`${a.filter(x=>x.done).length} siap, ${a.filter(x=>!x.done).length} belum, ${a.filter(x=>!x.done&&x.date&&left(x.date)<0).length} lewat`;
  const avg=S.projects.length?Math.round(S.projects.reduce((n,p)=>n+p.progress,0)/S.projects.length)+'%':'tiada projek';
  const out={};for(const f of S.fin||[])if(f.type==='Keluar'){const m=f.date.slice(0,7);out[m]=(out[m]||0)+f.amount}
  const months=Object.keys(out).sort().slice(-6),max=Math.max(...months.map(m=>out[m]),1);
  fillList('l-stat',[line('Tugasan: '+count(S.tasks)),line('Kerja: '+count(S.work)),line('Purata kemajuan projek: '+avg),line(finText()),
   ...months.map(m=>{const d=line(`Belanja ${m.split('-').reverse().join('/')}: ${rm(out[m])}`),p=document.createElement('progress');p.max=max;p.value=out[m];d.append(p);return d})])}}

const ZON={KDH01:'Kota Setar, Kubang Pasu, Pokok Sena',KDH02:'Kuala Muda, Yan, Pendang',KDH03:'Padang Terap, Sik',KDH04:'Baling',KDH05:'Kulim, Bandar Baharu',KDH06:'Langkawi',KDH07:'Gunung Jerai',WLY01:'Kuala Lumpur, Putrajaya'};
let solatBusy;
$('zone').onchange=()=>{S.settings.zone=$('zone').value;save();solat()};

async function prayers(){const zone=S.settings.zone;if(!zone)return null;const month=kl().slice(0,7),key=`solat-${zone}-${month}`;let p;try{p=JSON.parse(localStorage.getItem(key))}catch{}
 if(!p){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);const r=await fetch(`https://api.waktusolat.app/v2/solat/${zone}?year=${+month.slice(0,4)}&month=${+month.slice(5)}`,{signal:c.signal}),j=await r.json();clearTimeout(t);
   if(!r.ok||!j.prayers?.[0]?.fajr)return null;p=j.prayers;try{localStorage.setItem(key,JSON.stringify(p))}catch{}}catch{return null}}
 const d=p.find(x=>x.day===+kl().slice(8));return d?[['Subuh',d.fajr],['Zohor',d.dhuhr],['Asar',d.asr],['Maghrib',d.maghrib],['Isyak',d.isha]]:null}
const jam=s=>new Date(s*1000).toLocaleTimeString('ms-MY',{timeZone:'Asia/Kuala_Lumpur',hour:'numeric',minute:'2-digit'});
async function solatText(){const zone=S.settings.zone;if(!zone)return 'Pilih zon solat di halaman ARJUNA.';const a=await prayers();if(!a)return 'Waktu solat tidak dapat dimuatkan.';
 const next=a.find(x=>x[1]>Date.now()/1000);return ZON[zone]+'\n'+a.map(x=>`${x[0]}: ${jam(x[1])}${x[1]<=Date.now()/1000?(ditanda(x[0],kl())?' · selesai':' · belum dibuat'):''}`).join('\n')}
async function solat(){$('zone').value=S.settings.zone||'';const box=$('solat'),a=await prayers();
 if(!a)return box.textContent=await solatText();
 const day=kl(),done=(S.ibadah||{})[day]||[],next=a.find(x=>x[1]>Date.now()/1000);
 const head=document.createElement('p');head.textContent=ZON[S.settings.zone];const g=document.createElement('div');g.className='solat';
 g.append(...a.map(x=>{const[n,t]=x,ok=done.includes(n),b=document.createElement('button'),past=t<=Date.now()/1000;b.textContent=ok?`✓ ${n}\nSelesai`:`${n}\n${past?'Belum dibuat':jam(t)}`;
  b.className=(ok?'ok':'')+(x===next?' next':'');b.setAttribute('aria-pressed',ok);
  b.onclick=()=>{S.ibadah||={};const d=S.ibadah[day]||[];S.ibadah[day]=ok?d.filter(y=>y!==n):[...d,n];save();solat()};return b}));
 box.replaceChildren(head,g)}
async function lastPrayer(){const a=await prayers();if(!a)return null;const p=[...a].reverse().find(x=>x[1]<=Date.now()/1000);
 return p?{name:p[0],date:kl()}:{name:'Isyak',date:new Date(Date.parse(kl())-864e5).toISOString().slice(0,10)}}
let asked=null;
function answerSolat(yes){if(!asked)return null;const{name,date}=asked;asked=null;$('ask')?.remove();if(!yes)return `Jom solat ${name} dulu.`;
 S.ibadah||={};S.ibadah[date]=[...new Set([...(S.ibadah[date]||[]),name])];save();solat();return `Alhamdulillah, ${name} ditanda.`}
const carText=()=>(S.cars||[]).length?[...S.cars].sort((a,b)=>a.date.localeCompare(b.date)).map(c=>`${c.title}: ${dmy(c.date)}, ${label(left(c.date))}`).join('\n'):'Belum ada rekod kereta.';
function kerjaText(){const a=[...S.tasks,...(S.work||[])].filter(t=>!t.done);return a.length?'Kerja anda:\n'+a.map(t=>t.title+(t.date?`, ${label(left(t.date))}`:'')).join('\n'):'Tiada kerja tertunggak.'}
function quickAnswer(q){const k=q.trim().toLowerCase().replace(/[?.!]+$/,'').replace(/^(sebut|tunjuk|apa)\s+/,'').replace(/\s+(aq|aku|saya|apa|siapa|sapa)$/,'');
 const map={'birthday':bdayText,'hari jadi':bdayText,'puasa':puasaText,'akan datang':akanText,'simpanan':saveText,'saving':saveText,'harini':()=>dayText(0),'hari ini':()=>dayText(0),'esok':()=>dayText(1),
  'kerja':kerjaText,'tugasan':kerjaText,'kereta':carText,'servis':carText,'servis kereta':carText,'road tax':carText,'roadtax':carText,'lesen':carText,'insurans':carText,
  'kewangan':finText,'duit':finText,'solat':solatText,'waktu solat':solatText,
  'ibadah':()=>'Ibadah hari ini: '+((S.ibadah||{})[kl()]||[]).join(', ')||'',
  'raya':rayaText,'perayaan':rayaText};
 return Object.hasOwn(map,k)?map[k]():null}
function rayaText(){return RAYA.filter(r=>left(r[1])>=0).slice(0,5).map(([n,d])=>`${n}: ${label(left(d))}`).join('\n')||'Tiada tarikh direkodkan.'}
async function greet(){const o=document.createElement('div');o.id='splash';const p=document.createElement('p'),b=document.createElement('button');b.textContent='Mula';o.append(p,b);document.body.append(o);
 const hi='Assalamualaikum, '+S.settings.name+'.\nJom selawat: Allahumma solli \'ala Sayyidina Muhammad.';p.textContent=hi;b.disabled=true;
 const last=await lastPrayer(),done=last&&((S.ibadah||{})[last.date]||[]).includes(last.name),soon=soonText();
 const today=(await prayers()||[]).filter(x=>x[1]<=Date.now()/1000).map(x=>[x[0],kl()]),list=today.length?today:last?[[last.name,last.date]]:[];
 const q=!last?'Pilih zon solat supaya saya boleh ingatkan.':list.map(([n,d])=>`Solat ${n} ${ditanda(n,d)?'selesai':'belum dibuat'}.`).join('\n');
 const text=[hi,q,soon].filter(Boolean).join('\n\n');p.textContent=text;b.disabled=false;b.focus();
 b.onclick=()=>{o.remove();say(text);if(last&&!done){asked=last;const r=document.createElement('div');r.className='row';r.id='ask';
   for(const[t,yes]of[['Sudah',true],['Belum',false]]){const x=document.createElement('button');x.textContent=t;x.onclick=()=>say(answerSolat(yes));r.append(x)}$('chat').append(r)}}}

const ditanda=(n,d)=>((S.ibadah||{})[d]||[]).includes(n);
function akanText(){const a=[...S.tasks.filter(t=>!t.done&&t.date).map(t=>['Tugasan: '+t.title,t.date]),...(S.cars||[]).map(c=>[c.title,c.date]),...(S.bdays||[]).map(b=>['Birthday '+b.title,nextBday(b.date)]),...RAYA].filter(x=>left(x[1])>0).sort((x,y)=>x[1].localeCompare(y[1])).slice(0,3);
 return a.length?'Akan datang:\n'+a.map(([t,d])=>`${t}, ${dmy(d)} (${label(left(d))})`).join('\n'):'Tiada kejadian akan datang.'}
const sisa=x=>Math.max(0,Math.round(x.target*100)-Math.round(x.amount*100))/100;
function saveInfo(x){let t=`${x.title}\nDah simpan: ${rm(x.amount)}`;if(x.target)t+=`\nSasaran: ${rm(x.target)}\n${sisa(x)?'Baki perlu simpan: '+rm(sisa(x)):'Sasaran tercapai, alhamdulillah.'}`;return t}
function saveText(){const a=S.savings||[];return a.length?a.map(saveInfo).join('\n\n'):'Belum ada simpanan.'}
function monthly(x){const m={};for(const l of x.log||[]){const k=l.date.slice(0,7);m[k]=(m[k]||0)+Math.round(l.amount*100)}
 return Object.keys(m).sort().reverse().slice(0,6).map(k=>`\n${k.split('-').reverse().join('/')}: ${rm(m[k]/100)}`).join('')}
function drawSave(){S.savings||=[];$('s-sum').textContent=saveText();
 $('l-save').replaceChildren(...S.savings.map(x=>{const d=line(saveInfo(x)+monthly(x)),r=document.createElement('div');r.className='row';
  const move=sign=>{const n=+prompt(sign>0?'Tambah simpanan (RM)':'Keluarkan simpanan (RM)');if(!n)return;const v=(Math.round(x.amount*100)+sign*Math.round(n*100))/100;if(!(n>0)||v<0)return alert('Jumlah tidak sah.');x.amount=v;(x.log||=[]).push({date:kl(),amount:sign*n})};
  for(const[t,f]of[['+ Simpan',()=>move(1)],['− Keluar',()=>move(-1)],ed(x,[['title','Nama simpanan'],['amount','Dah simpan (RM)'],['target','Sasaran (RM), 0 jika tiada']]),del(S.savings,x)]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();save();drawSave()};r.append(b)}
  if(x.target){const g=document.createElement('progress');g.max=x.target;g.value=x.amount;d.append(g)}d.append(r);return d}))}
$('s-add').onclick=()=>{const title=$('s-name').value.trim(),amount=+$('s-amt').value;if(!title||!(amount>=0))return alert('Isi nama dan jumlah.');const target=+$('s-target').value||0;(S.savings||=[]).push({title,amount,target,log:amount?[{date:kl(),amount}]:[]});$('s-name').value=$('s-amt').value=$('s-target').value='';save();drawSave()};
