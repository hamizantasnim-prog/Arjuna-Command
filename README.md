# ARJUNA AI Command Center
## Pasang (GitHub Pages)
1. Cipta repo, muat naik semua fail (kekalkan folder backend).
2. Settings > Pages > Deploy from a branch > main / root.
3. Buka di Chrome Android > menu > Add to Home screen.

## Mod AI
Hos `backend/server.js` di Render/Railway dll (`node server.js`) dengan env var dalam fail itu. Isi URL dan token di Tetapan. Jangan letak API key dalam repo. Tugasan belum selesai dihantar kepada AI.

## Sambung IJAN LIFE OS (origin yang sama, cth nama.github.io)
Tambah dalam JS Life OS dan ganti dengan data sebenar:
```js
const c=new BroadcastChannel('ijan-bridge');
c.onmessage=e=>{const {type,id,op}=e.data;if(type!=='req')return;
 const api={getFinancialSummary:()=>'Baki: RM...',getVehicleInformation:()=>'Servis: ...'};
 if(api[op])c.postMessage({type:'res',id,data:api[op]()})};
```
Life OS mesti sedang terbuka.

## Had
Peringatan hanya berfungsi semasa app terbuka. Input suara bergantung pada browser (Chrome disyorkan) dan mungkin perlukan internet.
