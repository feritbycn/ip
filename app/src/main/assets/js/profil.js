'use strict';
/* ================= Yönetim ayarları =================
   Varsayılanlar. ayarlar/oyun-ayarlari.json dosyası uzaktan bunların üzerine yazar (bkz. README). */
const AYAR={
 reklam:{acik:true,baslangicBolum:6,gecisHerBolum:3,gecisMinSaniye:180,geriAlBolumBasi:1,ipucuBolumBasi:2,altinGunluk:3},
 altin:{bolum:20,yildiz:5,altinMakara:15,reklam:40,vipCarpan:2},
 fiyat:{geriAl:60,ipucu:50,yuva:120},
 hiz:{adimMs:52,ucretsizSn:120,reklamSn:60},
 yas:{cocukUst:12,gencUst:17}};
const SINIR={'reklam.baslangicBolum':[6,999],'reklam.gecisHerBolum':[1,99],'reklam.gecisMinSaniye':[60,86400],'reklam.geriAlBolumBasi':[0,5],'reklam.ipucuBolumBasi':[0,10],'reklam.altinGunluk':[0,20],'altin.bolum':[0,500],'altin.yildiz':[0,100],'altin.altinMakara':[0,200],'altin.reklam':[0,500],'altin.vipCarpan':[1,5],'fiyat.geriAl':[1,5000],'fiyat.ipucu':[1,5000],'fiyat.yuva':[1,5000],'hiz.adimMs':[26,120],'hiz.reklamSn':[15,600],'yas.cocukUst':[12,17],'yas.gencUst':[13,20]};
function ayarUygula(j){if(!j||typeof j!=='object')return;if(j.reklam&&typeof j.reklam.acik==='boolean')AYAR.reklam.acik=j.reklam.acik;
 for(const[k,[a,b]]of Object.entries(SINIR)){const[g,h]=k.split('.'),v=j[g]&&j[g][h];if(Number.isFinite(v))AYAR[g][h]=Math.max(a,Math.min(b,Math.round(v)))}}

/* ================= Mağaza ürünleri =================
   Fiyat burada YOKTUR; Google Play'den gelir. tur: 'kalici' (geri yüklenir) | 'tuketilir' */
const URUNLER=[
 {id:'reklamsiz_oyun',tur:'kalici',ad:'Reklamsız Oyun',metin:'Zorunlu reklamlar tamamen kalkar',hak:['reklamsiz'],simge:'reklamsiz',grup:'paket'},
 {id:'ek_yuva_1',tur:'kalici',ad:'1. Ekstra Yuva',metin:'Her bölümde kalıcı açık',hak:['yuva1'],simge:'yuva',grup:'paket'},
 {id:'ek_yuva_2',tur:'kalici',ad:'2. Ekstra Yuva',metin:'Her bölümde kalıcı açık',hak:['yuva2'],simge:'yuva',grup:'paket'},
 {id:'ek_yuva_ikili',tur:'kalici',ad:'İki Yuva Paketi',metin:'İki ekstra yuva birden kalıcı açılır',hak:['yuva1','yuva2'],simge:'yuva2',grup:'paket'},
 {id:'baslangic_paketi',tur:'kalici',ad:'Başlangıç Paketi',metin:'1.000 altın, 5 geri alma, 5 ipucu ve Şeker makara',hak:['makara:seker'],ver:{altin:1000,geri:5,ipucu:5},simge:'hediye',grup:'paket',tek:1},
 {id:'avantaj_paketi',tur:'tuketilir',ad:'Avantaj Paketi',metin:'2.500 altın, 12 geri alma ve 12 ipucu',ver:{altin:2500,geri:12,ipucu:12},simge:'hediye',grup:'paket'},
 {id:'mega_paket',tur:'kalici',ad:'Mega Paket',metin:'Reklamsız, iki kalıcı yuva, 6.000 altın, 25 geri alma, 25 ipucu',hak:['reklamsiz','yuva1','yuva2'],ver:{altin:6000,geri:25,ipucu:25},simge:'mega',grup:'paket',tek:1},
 {id:'vip_paketi',tur:'kalici',ad:'VIP Paketi',metin:'Mega haklarının yanında bölüm altını hep 2 kat, Kraliyet makara, Galaksi teması ve 10.000 altın',hak:['reklamsiz','yuva1','yuva2','vip','makara:kraliyet','tema:galaksi','cerceve:kraliyet'],ver:{altin:10000,geri:30,ipucu:30},simge:'vip',grup:'paket',tek:1},
 {id:'altin_kucuk',tur:'tuketilir',ad:'Bir Kese Altın',metin:'600 altın',ver:{altin:600},simge:'altin1',grup:'altin'},
 {id:'altin_orta',tur:'tuketilir',ad:'Bir Sandık Altın',metin:'2.000 altın',ver:{altin:2000},simge:'altin2',grup:'altin'},
 {id:'altin_buyuk',tur:'tuketilir',ad:'Altın Hazinesi',metin:'7.500 altın',ver:{altin:7500},simge:'altin3',grup:'altin'},
 {id:'geri_alma_10',tur:'tuketilir',ad:'10 Geri Alma',metin:'Yanlış hamleleri düzelt',ver:{geri:10},simge:'geri',grup:'yardim'},
 {id:'geri_alma_30',tur:'tuketilir',ad:'30 Geri Alma',metin:'Uzun süre yeter',ver:{geri:30},simge:'geri',grup:'yardim'},
 {id:'ipucu_10',tur:'tuketilir',ad:'10 İpucu',metin:'Doğru makarayı gör',ver:{ipucu:10},simge:'ipucu',grup:'yardim'},
 {id:'ipucu_30',tur:'tuketilir',ad:'30 İpucu',metin:'Uzun süre yeter',ver:{ipucu:30},simge:'ipucu',grup:'yardim'},
 {id:'makara_paketi',tur:'kalici',ad:'Özel Makara Paketi',metin:'Neon ve Kristal makara tasarımları',hak:['makara:neon','makara:kristal'],simge:'makara',grup:'gorunum'},
 {id:'tema_paketi',tur:'kalici',ad:'Özel Tema Paketi',metin:'Okyanus ve Şeker Diyarı temaları, Gökkuşağı çerçeve',hak:['tema:okyanus','tema:sekerdiyari','cerceve:gokkusagi'],simge:'tema',grup:'gorunum'}];
const URUN=Object.fromEntries(URUNLER.map(u=>[u.id,u]));
/* Görünümler: fiyat = altın; ozel = yalnızca paketle gelir */
const GORUNUM={
 makara:[{id:'klasik',ad:'Klasik',fiyat:0},{id:'ahsap',ad:'Ahşap',fiyat:400},{id:'celik',ad:'Çelik',fiyat:700},{id:'mermer',ad:'Mermer',fiyat:1200},{id:'seker',ad:'Şeker',ozel:1},{id:'neon',ad:'Neon',ozel:1},{id:'kristal',ad:'Kristal',ozel:1},{id:'kraliyet',ad:'Kraliyet',ozel:1}],
 tema:[{id:'atolye',ad:'Atölye',fiyat:0},{id:'orman',ad:'Orman',fiyat:350},{id:'gunbatimi',ad:'Gün Batımı',fiyat:600},{id:'gece',ad:'Gece',fiyat:900},{id:'okyanus',ad:'Okyanus',ozel:1},{id:'sekerdiyari',ad:'Şeker Diyarı',ozel:1},{id:'galaksi',ad:'Galaksi',ozel:1}],
 cerceve:[{id:'cam',ad:'Çam',fiyat:0},{id:'ceviz',ad:'Ceviz',fiyat:300},{id:'gumus',ad:'Gümüş',fiyat:650},{id:'altin',ad:'Altın',fiyat:1500},{id:'gokkusagi',ad:'Gökkuşağı',ozel:1},{id:'kraliyet',ad:'Kraliyet',ozel:1}]};

/* ================= Oyuncu profili ================= */
const YENI=()=>({v:3,level:1,puan:0,altin:100,geri:3,ipucu:3,yas:null,hak:[],islenen:[],alinan:[],secili:{makara:'klasik',tema:'atolye',cerceve:'cam'},
 album:{},tanitim:[],izleme:{n:0,by:{}},log:[],hediye:[],istat:{yildiz:0,bolum:0,ilmek:0,birlesme:0,ucyildiz:0},basari:[],
 giris:{gun:'',seri:0,alindi:''},gunluk:{gun:'',bolum:0,ilmek:0,birlesme:0,al:[],reklam:0},hafta:{no:'',bolum:0,ilmek:0,gun:0,sonGun:'',al:[]},sonGecis:0,hiz:{kalan:AYAR.hiz.ucretsizSn,acik:false},ayar:{ses:true,titresim:true,sade:false,istatistik:true}});
let P=YENI();
const gunNo=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function haftaNo(d=new Date()){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate());t.setDate(t.getDate()-(t.getDay()+6)%7);return gunNo(t)}
const varMi=h=>P.hak.includes(h)||P.alinan.includes(h);
const ekle=(v)=>{if(v.altin)P.altin+=v.altin;if(v.geri)P.geri+=v.geri;if(v.ipucu)P.ipucu+=v.ipucu};
/* Saat geri alınarak ödül tekrar alınamaz: gün yalnızca ileri gider. */
function gunYenile(simdi=new Date()){const g=gunNo(simdi),h=haftaNo(simdi);if(g>P.gunluk.gun)P.gunluk={gun:g,bolum:0,ilmek:0,birlesme:0,al:[],reklam:0};if(h>P.hafta.no)P.hafta={no:h,bolum:0,ilmek:0,gun:0,sonGun:'',al:[]};if(g>P.hafta.sonGun){P.hafta.sonGun=g;P.hafta.gun++}}
const GIRIS=[{altin:30},{altin:40},{ipucu:1},{altin:60},{geri:2},{altin:80},{altin:150,ipucu:2,geri:2}];
function girisDurumu(simdi=new Date()){const g=gunNo(simdi);if(P.giris.alindi>=g)return{hazir:false,gun:(P.giris.seri-1+7)%7};const dun=new Date(simdi);dun.setDate(dun.getDate()-1);const seri=P.giris.alindi===gunNo(dun)?P.giris.seri:0;return{hazir:true,gun:seri%7,seri}}
function girisAl(simdi=new Date()){const d=girisDurumu(simdi);if(!d.hazir)return null;P.giris={gun:gunNo(simdi),alindi:gunNo(simdi),seri:d.seri+1};const o=GIRIS[d.gun];ekle(o);kaydet();return o}
const GUNLUK=[{id:'g1',tur:'bolum',hedef:3,ad:'3 bölüm tamamla',odul:{altin:50}},{id:'g2',tur:'ilmek',hedef:8000,ad:'8.000 ilmek sök',odul:{altin:40}},{id:'g3',tur:'birlesme',hedef:2,ad:'2 kez makara birleştir',odul:{ipucu:1}}];
const HAFTALIK=[{id:'h1',tur:'bolum',hedef:15,ad:'15 bölüm tamamla',odul:{altin:200}},{id:'h2',tur:'ilmek',hedef:50000,ad:'50.000 ilmek sök',odul:{altin:150,geri:2}},{id:'h3',tur:'gun',hedef:5,ad:'5 farklı gün oyna',odul:{altin:100,ipucu:2}}];
const albumSay=()=>Object.keys(P.album).length;
const BASARI=[{id:'b1',ad:'İlk örgü',hedef:1,al:()=>P.istat.bolum,odul:{altin:30}},{id:'b10',ad:'10 bölüm tamamla',hedef:10,al:()=>P.istat.bolum,odul:{altin:100}},{id:'b50',ad:'50 bölüm tamamla',hedef:50,al:()=>P.istat.bolum,odul:{altin:300,ipucu:3}},{id:'b100',ad:'100 bölüm tamamla',hedef:100,al:()=>P.istat.bolum,odul:{altin:700,geri:5}},{id:'i1',ad:'100.000 ilmek sök',hedef:1e5,al:()=>P.istat.ilmek,odul:{altin:250}},{id:'m1',ad:'25 makara birleştir',hedef:25,al:()=>P.istat.birlesme,odul:{altin:150}},{id:'y1',ad:'20 bölümü 3 yıldızla bitir',hedef:20,al:()=>P.istat.ucyildiz,odul:{altin:200}},{id:'a10',ad:'Albümde 10 desen',hedef:10,al:albumSay,odul:{altin:120}},{id:'a50',ad:'Albümü tamamla',hedef:DESENLER.length,al:albumSay,odul:{altin:1500}}];
function gorevAl(tur,id){const L=tur==='gunluk'?GUNLUK:tur==='hafta'?HAFTALIK:BASARI,g=L.find(x=>x.id===id),liste=tur==='basari'?P.basari:P[tur].al;if(!g||liste.includes(id))return null;const v=tur==='basari'?g.al():P[tur][g.tur];if(v<g.hedef)return null;liste.push(id);ekle(g.odul);kaydet();return g.odul}
/* Alınabilir ödüller [tür, kimlik, ödül]; hepsiniAl hepsini tek kayıtta verir. */
const bekleyenOdul=()=>[...GUNLUK.filter(g=>!P.gunluk.al.includes(g.id)&&P.gunluk[g.tur]>=g.hedef).map(g=>['gunluk',g]),...HAFTALIK.filter(g=>!P.hafta.al.includes(g.id)&&P.hafta[g.tur]>=g.hedef).map(g=>['hafta',g]),...BASARI.filter(g=>!P.basari.includes(g.id)&&g.al()>=g.hedef).map(g=>['basari',g])];
const odulTopla=L=>L.reduce((t,[,g])=>{for(const k in g.odul)t[k]=(t[k]||0)+g.odul[k];return t},{});
function hepsiniAl(){const L=bekleyenOdul();if(!L.length)return null;const t=odulTopla(L);for(const[tur,g]of L)(tur==='basari'?P.basari:P[tur].al).push(g.id);ekle(t);kaydet();return t}
const alinabilir=()=>bekleyenOdul().length;
/* Bölüm bitişi: istatistik, albüm, altın ve sonraki bölüm tek kayıtta yazılır. */
function bolumBitir(L,{puan,yildiz,birlesme,altinMakara}){gunYenile();const kazanc=(AYAR.altin.bolum+yildiz*AYAR.altin.yildiz+altinMakara*AYAR.altin.altinMakara)*(varMi('vip')?AYAR.altin.vipCarpan:1);
 P.altin+=kazanc;P.puan=puan;P.istat.bolum++;P.istat.yildiz+=yildiz;P.istat.ilmek+=L.TOTAL;P.istat.birlesme+=birlesme;if(yildiz===3)P.istat.ucyildiz++;
 for(const k of[P.gunluk,P.hafta]){k.bolum++;k.ilmek+=L.TOTAL}P.gunluk.birlesme+=birlesme;
 const a=P.album[L.kimlik]||(P.album[L.kimlik]={c:[],n:0});if(!a.c.includes(L.cesit))a.c.push(L.cesit);if(L.nadir)a.n=1;P.level=L.n+1;kaydet();return kazanc}
function harca(n){if(P.altin<n)return false;P.altin-=n;return true}
function gorunumAl(tur,id){const g=GORUNUM[tur].find(x=>x.id===id),h=tur+':'+id;if(!g||g.ozel||varMi(h)||!harca(g.fiyat))return false;P.alinan.push(h);kaydet();return true}
const gorunumVar=(tur,g)=>g.fiyat===0||varMi(tur+':'+g.id);
/* ---- Satın alma: aynı işlem numarası ikinci kez ödül vermez ---- */
function satinAlmaIsle(id,jeton,onayli){const u=URUN[id];if(!u||!jeton)return'gecersiz';if(P.islenen.includes(jeton))return'tekrar';
 // Onaylı bir kalıcı ürün başka cihazdan geri yükleniyorsa tüketilebilir hediyeler yeniden verilmez.
 const geriYukleme=onayli&&u.tur==='kalici';if(u.ver&&!geriYukleme)ekle(u.ver);if(u.hak)for(const h of u.hak)if(!P.hak.includes(h))P.hak.push(h);P.islenen.push(jeton);if(P.islenen.length>500)P.islenen.shift();kaydet();return geriYukleme?'geri':'yeni'}
/* Google Play'in bildirdiği sahiplik esas alınır (iade edilen ürünün hakkı kalkar). */
function sahiplikEsitle(idler){P.hak=[...new Set(idler.flatMap(i=>URUN[i]&&URUN[i].tur==='kalici'?URUN[i].hak:[]))];for(const t of Object.keys(GORUNUM)){const g=GORUNUM[t].find(x=>x.id===P.secili[t]);if(!g||!gorunumVar(t,g))P.secili[t]=GORUNUM[t][0].id}kaydet()}
const urunSahip=u=>u.tur==='kalici'&&u.hak.every(h=>P.hak.includes(h));

/* ================= Reklam kuralları ================= */
const reklamBolumu=n=>AYAR.reklam.acik&&n>=AYAR.reklam.baslangicBolum;
function gecisGerekli(biten,simdi=Date.now()){const r=AYAR.reklam;return reklamBolumu(biten)&&biten%r.gecisHerBolum===0&&!varMi('reklamsiz')&&!(simdi>=P.sonGecis&&simdi-P.sonGecis<r.gecisMinSaniye*1000)}

/* ================= Kayıt ================= */
const DEPO={al:k=>{try{return window.Android?window.Android.oku(k):localStorage.getItem(k)}catch(e){return null}},yaz:(k,v)=>{try{window.Android?window.Android.yaz(k,v):localStorage.setItem(k,v)}catch(e){}}};
function kaydet(){DEPO.yaz('profil',JSON.stringify(P))}
function profilYukle(){let s=null;try{s=JSON.parse(DEPO.al('profil')||'null')}catch(e){}
 if(s&&s.v===3){const y=YENI();P={...y,...s};for(const k of['secili','istat','giris','gunluk','hafta','hiz','izleme','ayar'])P[k]={...y[k],...s[k]}}
 else{P=YENI();// 2.0 ve 1.0 sürümünden bölüm, puan ve ayarlar taşınır
  try{const e=JSON.parse(localStorage.getItem('iplik-atolyesi-v2')||localStorage.getItem('iplik-atolyesi-v1')||'{}');P.level=Math.max(1,Math.floor(Number(e.level))||1);P.puan=Math.max(0,Number(e.levelStartScore??e.score)||0);const o=JSON.parse(localStorage.getItem('iplik-ayar')||'{}');if(typeof o.sound==='boolean')P.ayar.ses=o.sound;if(typeof o.vibe==='boolean')P.ayar.titresim=o.vibe;if(typeof o.calm==='boolean')P.ayar.sade=o.calm}catch(e){}kaydet()}
 gunYenile()}
const yasGrubu=yil=>{const y=new Date().getFullYear()-yil;return y<=AYAR.yas.cocukUst+1?'cocuk':y<=AYAR.yas.gencUst+1?'genc':'yetiskin'};
