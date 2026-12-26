const assert=require('node:assert/strict'),{oyun}=require('./ortak.cjs');
const prof=(o={})=>new Map([['profil',JSON.stringify({v:3,level:9,puan:0,altin:500,geri:2,ipucu:2,yas:'cocuk',hak:[],islenen:[],alinan:[],tanitim:['temel','birlesme','altin'],...o})]]);
const IZIN=['name','level','coins','stars','powerups','ads','adBy','log','online','ver'];
(async()=>{
 const db={oyuncu:null,hediye:[],kayitSayi:0},istek=[];let q;
 const sunucu=(y,u,g,t)=>{istek.push([y,u,g,t]);const b=g?JSON.parse(g):null;
  if(u.includes('accounts:signUp')){db.kayitSayi++;return[200,{localId:'U1',idToken:'T1',refreshToken:'R1',expiresIn:'3600'}]}
  if(u.includes('securetoken'))return b.refresh_token==='R1'?[200,{id_token:'T2',refresh_token:'R1',expires_in:'3600'}]:[400,{error:{message:'INVALID_REFRESH_TOKEN'}}];
  if(!/^T/.test(t))return[401,{}];
  if(y==='GET')return[200,{documents:db.hediye}];
  if(y==='DELETE'){if(u.includes('/grants/'))db.hediye=db.hediye.filter(d=>!u.endsWith(d.name));else db.oyuncu=null;return[200,{}]}
  const w=b.writes[0],f=w.update.fields;assert.deepEqual(Object.keys(f).sort(),[...IZIN].sort());assert.ok(w.update.name.endsWith('/players/U1'));if(w.currentDocument.exists!==!!db.oyuncu)return[409,{}];db.oyuncu={...db.oyuncu,...f};return[200,{}]};
 const android={ag:(id,y,u,g,t)=>{const[s,j]=sunucu(y,u,g,t);setImmediate(()=>q.olay('ag',{id,durum:s,govde:JSON.stringify(j)}))},reklamBaslat(){},magazaBaslat(){},odulluGoster:i=>{android.son=i},gecisGoster(){},titre(){},satinAlmaBitir(){}};
 const depo=prof();q=oyun(depo,android);assert.equal(istek.length,0,'ayar boşken bağlantı yok');
 const bekle=async()=>{for(let i=0;i<4;i++){await q('Istatistik.bekle()');await new Promise(r=>setImmediate(r))}};
 q("FIREBASE.apiKey='K';FIREBASE.projectId='proje';setInterval=()=>0;clearInterval=()=>{}");
 q('Istatistik.uyan()');await bekle();assert.equal(db.oyuncu.level.integerValue,'9');assert.match(db.oyuncu.name.stringValue,/^Oyuncu\d{4}$/);assert.equal(db.oyuncu.online.booleanValue,true);assert.ok(!/cocuk|yas/.test(JSON.stringify(istek)),'yaş bilgisi gitmez');
 // Reklam izleme ve bölüm bitişi panele yansır
 q('oyunuAc()');q.olay('reklamDurumu',{odul:true,gecis:true});q("odulluIzle('yuva',{yuva:1},()=>yuvaAc(4))");q.olay('odul',{id:android.son,kazandi:true});q.olay('reklamDurumu',{odul:true,gecis:true});q("odulluIzle('hiz',{hiz:1},()=>{throw 1})");q.olay('odul',{id:android.son,kazandi:false});
 q("Istatistik.olay('win',3,9)");q('Istatistik.uyu()');await bekle();assert.equal(db.oyuncu.online.booleanValue,false);assert.equal(db.oyuncu.ads.integerValue,'1');assert.equal(db.oyuncu.adBy.mapValue.fields['got-yuva'].integerValue,'1');assert.deepEqual(db.oyuncu.log.arrayValue.values.map(v=>v.mapValue.fields.k.stringValue),['ad','adskip','win']);
 // Hediye bir kez uygulanır, silinemese bile tekrar verilmez
 const h={name:'projects/proje/databases/(default)/documents/players/U1/grants/H1',fields:{coins:{integerValue:'250'},powerups:{mapValue:{fields:{ipucu:{integerValue:'3'}}}}}};db.hediye=[h];q('Istatistik.uyan()');await bekle();assert.equal(q('P.altin'),750);assert.equal(q('P.ipucu'),5);assert.equal(db.hediye.length,0);assert.equal(db.oyuncu.coins.integerValue,'750');
 db.hediye=[h];q('Istatistik.uyu();Istatistik.uyan()');await bekle();assert.equal(q('P.altin'),750);
 // Uygulama yeniden açılınca aynı oyuncu
 const ilk=q;q=oyun(depo,android);q("FIREBASE.apiKey='K';FIREBASE.projectId='proje';setInterval=()=>0;clearInterval=()=>{}");q('Istatistik.uyan()');await bekle();assert.equal(db.kayitSayi,1);
 // Kapatınca sunucudaki kayıt silinir ve bir daha gönderilmez
 q('Istatistik.kapat()');await bekle();assert.equal(db.oyuncu,null);const n=istek.length;q('Istatistik.uyan()');await bekle();assert.equal(istek.length,n);q('Istatistik.ac()');await bekle();assert.ok(db.oyuncu);
 console.log('PASS panel: anonim kayıt, çevrimiçi durumu, reklam ve hareketler, hediye, kapatma ve silme');
})().catch(e=>{console.error(e);process.exit(1)});
