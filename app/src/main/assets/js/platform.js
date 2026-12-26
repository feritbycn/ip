'use strict';
/* ================= Android köprüsü =================
   window.Android yalnızca uygulamada vardır. Tarayıcıda reklam ve mağaza kapalıdır;
   ?sim=1 ile geliştirme benzetimi açılır (uygulamada etkisizdir). */
const Platform=(()=>{const A=()=>window.Android,SIM=!window.Android&&/[?&]sim=1/.test(location.search);
 let odul=false,gecis=false,basladi=false,no=0,fiyat={},magaza='bekliyor';const bekle=new Map(),agBek=new Map();let agNo=0;
 const api={get odulHazir(){return SIM?basladi:odul},get gecisHazir(){return SIM?basladi:gecis},get magaza(){return magaza},fiyat:id=>fiyat[id]||null,SIM,degisti:()=>{},satin:()=>{},mesaj:()=>{},
  /* Reklam sistemi ancak yaş bilindikten sonra ve ilk 5 bölüm biterken başlatılır. */
  reklamBaslat(){if(basladi||!P.yas)return;basladi=true;if(A())A().reklamBaslat(P.yas)},
  odulluGoster(cb){if(!api.odulHazir||bekle.size)return cb(false,'hazir_degil');const id=++no;bekle.set(id,cb);if(SIM)return simReklam(true,k=>olay('odul',{id,kazandi:k}));odul=false;A().odulluGoster(id)},
  gecisGoster(cb){if(!api.gecisHazir||bekle.size)return cb(false);const id=++no;bekle.set(id,cb);if(SIM)return simReklam(false,()=>olay('gecis',{id,gosterildi:true}));gecis=false;A().gecisGoster(id)},
  /* Reklamdan dönüldüğü hâlde yanıt gelmediyse oyun beklemede kalmaz; ödül de verilmez. */
  dondu(){const id=no;if(bekle.has(id)&&!SIM)setTimeout(()=>{const cb=bekle.get(id);if(cb){bekle.delete(id);cb(false)}},4000)},
  magazaBaslat(){if(A())A().magazaBaslat(JSON.stringify(URUNLER.map(u=>({id:u.id,kalici:u.tur==='kalici'}))));else if(SIM){URUNLER.forEach((u,i)=>fiyat[u.id]='TEST '+(i+1));magaza='hazir'}else magaza='yok'},
  satinAl(id){if(A())A().satinAl(id);else if(SIM)olay('satinalma',{id,jeton:'sim'+Date.now()+Math.random(),onayli:false})},
  geriYukle(){if(A())A().geriYukle();else api.mesaj('Satın alma yalnızca telefondaki uygulamada çalışır')},
  /* Panel bağlantısı uygulamada yerel katmandan geçer (yalnızca izinli Firebase adresleri). */
  ag(yontem,adres,govde,jeton){return new Promise(c=>{const id=++agNo;agBek.set(id,c);setTimeout(()=>{if(agBek.delete(id))c({durum:0,govde:''})},15000);if(A())A().ag(id,yontem,adres,govde,jeton);else fetch(adres,{method:yontem,headers:{'content-type':'application/json',...(jeton?{authorization:'Bearer '+jeton}:{})},body:govde||undefined,keepalive:true}).then(async r=>olay('ag',{id,durum:r.status,govde:await r.text()})).catch(()=>olay('ag',{id,durum:0,govde:''}))})},
  gizlilik(){if(A())A().gizlilikSecenekleri()},titre(p){if(A())A().titre(Array.isArray(p)?p.reduce((a,b)=>a+b,0):p);else try{navigator.vibrate?.(p)}catch(e){}}};
 function olay(ad,v){
  if(ad==='odul'){const cb=bekle.get(v.id);bekle.delete(v.id);cb&&cb(v.kazandi===true);return}
  if(ad==='gecis'){const cb=bekle.get(v.id);bekle.delete(v.id);cb&&cb(v.gosterildi===true);return}
  if(ad==='ag'){const c=agBek.get(v.id);agBek.delete(v.id);c&&c(v);return}
  if(ad==='reklamDurumu'){odul=!!v.odul;gecis=!!v.gecis;api.degisti();return}
  if(ad==='fiyatlar'){fiyat=v;magaza='hazir';api.degisti();return}
  if(ad==='magazaDurumu'){magaza=v.durum;if(v.mesaj)api.mesaj(v.mesaj);api.degisti();return}
  if(ad==='sahiplik'){sahiplikEsitle(v.idler||[]);api.degisti();if(v.elle)api.mesaj(v.idler.length?'Satın almaların geri yüklendi':'Geri yüklenecek satın alma bulunamadı');return}
  if(ad==='satinalma'){const s=satinAlmaIsle(v.id,v.jeton,v.onayli===true);// Ödül kaydedildikten SONRA Play'e onay/tüketim bildirilir.
   if(s!=='gecersiz'&&A())A().satinAlmaBitir(v.jeton,URUN[v.id].tur==='tuketilir');if(s==='yeni')api.satin(URUN[v.id]);api.degisti();return}
  if(ad==='ayar'){ayarUygula(v);api.degisti()}}
 function simReklam(odullu,cb){const d=document.createElement('div');d.className='simreklam';d.innerHTML='<b>TEST REKLAMI</b><span>Tarayıcı benzetimi</span><button>'+(odullu?'İzledim':'Kapat')+'</button>'+(odullu?'<button>Vazgeç</button>':'');document.body.appendChild(d);[...d.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{d.remove();cb(i===0)})}
 window.onAndroid=(ad,j)=>{try{olay(ad,typeof j==='string'?JSON.parse(j):j)}catch(e){console.error(e)}};
 api.olay=olay;return api})();
