const firebaseConfig={apiKey:"AIzaSyBJbs1acqjlQDVlpexnp0UnO_4dgAG-dQw",authDomain:"arjuna-29a07.firebaseapp.com",projectId:"arjuna-29a07",storageBucket:"arjuna-29a07.firebasestorage.app",messagingSenderId:"783856654163",appId:"1:783856654163:web:90eb9bb5751f723fdcb3a6"};
addEventListener('arjuna-ready',()=>{
 const info=t=>$('sync').textContent=t;
 if(!window.firebase?.firestore||!db){$('login').disabled=true;return info('Cloud tidak tersedia (offline?). Data kekal dalam phone.')}
 firebase.initializeApp(firebaseConfig);const auth=firebase.auth(),fs=firebase.firestore();
 let user,busy,again,timer,held;
 const pick=()=>({tasks:S.tasks,cars:S.cars||[],bdays:S.bdays||[],fin:S.fin||[],budget:S.settings.budget||0,name:S.settings.name,links:S.settings.links||{},work:S.work||[],projects:S.projects||[],ibadah:S.ibadah||{},savings:S.savings||[]});
 const isEmpty=p=>!p.tasks.length&&!p.cars.length&&!p.bdays.length&&!p.fin.length&&!p.budget&&!p.savings.length&&!p.work.length&&!p.projects.length&&!Object.keys(p.ibadah).length&&!Object.keys(p.links).length;
 const backup=json=>db.transaction('kv','readwrite').objectStore('kv').put(json,'backup');
 const mark=(rev,json)=>{S.rev=rev;S.syncJson=json;S.uid=user.uid;save()};
 function pull(r){const{budget,name,links,...lists}=JSON.parse(r.json);Object.assign(S,lists);Object.assign(S.settings,{budget,name,links});mark(r.rev,JSON.stringify(pick()));fill();if(page!=='home')draw()}
 async function push(ref,base,json){await fs.runTransaction(async t=>{const cur=(await t.get(ref)).data();if((cur?.rev||0)!==base)throw Error('Data cloud berubah, cuba sync lagi.');t.set(ref,{rev:base+1,json,at:new Date().toISOString()})});mark(base+1,json)}
 async function sync(){if(!user||held)return;if(busy)return again=true;busy=true;
  try{const ref=fs.collection('users').doc(user.uid),r=(await ref.get({source:'server'})).data(),local=JSON.stringify(pick()),same=S.uid===user.uid;
   if(!r)await push(ref,0,local);
   else if(same&&r.rev===S.rev){if(local!==S.syncJson)await push(ref,r.rev,local)}
   else if(r.json===local)mark(r.rev,local);
   else if(same?local===S.syncJson:isEmpty(pick()))pull(r);
   else if(confirm('Data dalam phone dan cloud berbeza.\n\nOK = guna data CLOUD\nCancel = pilihan lain')){backup(local);pull(r)}
   else if(confirm('Ganti data CLOUD dengan data phone ini?')){backup(r.json);await push(ref,r.rev,local)}
   else{held=true;return info('Sync ditangguhkan. Buka semula app untuk pilih.')}
   info('Sync: '+new Date().toLocaleTimeString('ms-MY')+' · '+user.email)
  }catch(e){info('Belum sync: '+e.message)}
  finally{busy=false;if(again){again=false;queue()}}}
 const queue=()=>{clearTimeout(timer);timer=setTimeout(sync,2000)};
 window.onSaved=queue;addEventListener('online',queue);document.addEventListener('visibilitychange',()=>!document.hidden&&queue());
 auth.onAuthStateChanged(u=>{user=u;held=false;$('login').textContent=u?'Log keluar':'Log masuk Google';if(u)sync();else info('Belum log masuk. Data dalam phone sahaja.')});
 $('login').onclick=()=>user?auth.signOut():auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>info('Gagal log masuk: '+e.code));
 $('bak').onclick=()=>{const r=db.transaction('kv').objectStore('kv').get('backup');r.onsuccess=()=>{if(!r.result)return info('Tiada salinan sandaran.');
  const{budget,name,links,...lists}=JSON.parse(r.result),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...lists,settings:{budget,name,links}})],{type:'application/json'}));a.download='arjuna-sandaran.json';a.click()}};
});
