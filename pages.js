const kl=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
const left=d=>Math.round((Date.parse(d)-Date.parse(kl()))/864e5);
const label=n=>n===0?'Hari ini':n>0?n+' hari lagi':'Lewat '+-n+' hari';
// Takwim Malaysia 2027 (jangkaan, tertakluk rukyah). Tambah tarikh tahun seterusnya di sini.
const RAYA=[['Israk dan Mikraj','2027-01-06'],['Awal Ramadan','2027-02-08'],['Nuzul al-Quran','2027-02-24'],['Hari Raya Aidilfitri','2027-03-10'],['Hari Raya Aidiladha','2027-05-17'],['Awal Muharam (Maal Hijrah)','2027-06-06'],['Maulidur Rasul','2027-08-15'],['Israk dan Mikraj','2027-12-26']];
function nextBday(d){const y=+kl().slice(0,4),f=y=>new Date(Date.UTC(y,d.slice(5,7)-1,+d.slice(8))).toISOString().slice(0,10);return left(f(y))<0?f(y+1):f(y)}
function row(title,date,n,actions=[]){const d=document.createElement('div');d.className='msg'+(n!==null&&n<=7?' soon':'');
 d.textContent=`${title}\n${date?date.split('-').reverse().join('/')+', '+label(n):'Tiada tarikh'}`;
 const r=document.createElement('div');r.className='row';for(const[t,f]of actions){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();save();draw()};r.append(b)}
 if(actions.length)d.append(r);return d}
const del=(a,x)=>['Padam',()=>{if(confirm('Padam "'+x.title+'"?'))a.splice(a.indexOf(x),1)}];
let page='home';
function draw(){S.cars||=[];S.bdays||=[];
 const by=(a,b)=>(a[2]??1e9)-(b[2]??1e9),show=(id,rows)=>{$(id).replaceChildren(...rows.sort(by).map(r=>row(...r)));if(!rows.length)$(id).textContent='Belum ada rekod. Tambah di atas.'};
 if(page==='task')show('l-task',S.tasks.map(x=>[(x.done?'✓ ':'')+x.title,x.date,x.date&&!x.done?left(x.date):null,[[x.done?'Buka semula':'Siap',()=>x.done=!x.done],del(S.tasks,x)]]));
 if(page==='car')show('l-car',S.cars.map(x=>[x.title,x.date,left(x.date),[del(S.cars,x)]]));
 if(page==='bday')show('l-bday',S.bdays.map(x=>{const d=nextBday(x.date);return[x.title,d,left(d),[del(S.bdays,x)]]}));
 if(page==='raya'){$('today').textContent='Hari ini (waktu Malaysia): '+kl().split('-').reverse().join('/');show('l-raya',RAYA.filter(r=>left(r[1])>=0).map(([t,d])=>[t,d,left(d)]))}}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{page=b.dataset.p;for(const s of document.querySelectorAll('[data-page]'))s.hidden=s.dataset.page!==page;
 for(const x of document.querySelectorAll('nav button'))x.setAttribute('aria-current',x===b);draw()};
function add(id,fn){$(id).onclick=()=>{const p=$(id).parentNode,t=p.querySelector('.t').value.trim(),d=p.querySelector('[type=date]').value;
 if(!t||(!d&&id!=='a-task'))return alert('Isi maklumat dan tarikh.');S.cars||=[];S.bdays||=[];fn(t,d);p.querySelectorAll('input').forEach(i=>i.value='');save();draw()}}
add('a-task',(title,date)=>S.tasks.push({title,date,time:'',done:false}));
add('a-car',(t,date)=>S.cars.push({title:$('type').value+': '+t,date}));
add('a-bday',(title,date)=>S.bdays.push({title,date}));
setInterval(()=>{if(page!=='home')draw()},60000);
