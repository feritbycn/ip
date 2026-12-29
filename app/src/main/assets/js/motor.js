'use strict';
/* ================= Bölüm motoru =================
   Saf mantık: ekrana ya da cihaza bağlı değildir, testler doğrudan bunu çalıştırır. */
const KUYRUK=4,UCRETSIZ_YUVA=4,TOPLAM_YUVA=6;
const BASAMAK=[
 {ad:'Çok kolay',son:5,  parca:230,yuva:3},
 {ad:'Kolay',    son:15, parca:230,yuva:4},
 {ad:'Orta',     son:30, parca:240,yuva:4},
 {ad:'Zor',      son:50, parca:250,yuva:4},
 {ad:'Çok zor',  son:100,parca:250,yuva:4},
 {ad:'Gelişmiş', son:1e9,parca:255,yuva:4}];
const basamakNo=n=>BASAMAK.findIndex(b=>n<=b.son);
/* Örgü büyüklüğü ve renk sınırı basamak içinde de bölüm bölüm artar. */
const ara=(n,T)=>{for(let i=1;i<T.length;i++)if(n<=T[i][0]){const[a,p]=T[i-1],[b,q]=T[i];return p+(q-p)*(n-a)/(b-a)}return T.at(-1)[1]};
const olcu=n=>{const W=Math.round(ara(n,[[1,42],[5,48],[15,56],[30,64],[50,72],[100,80],[160,88]])/2)*2;return{W,H:Math.round(W/1.1),renk:Math.floor(ara(n,[[1,5],[10,6],[20,7],[35,8],[60,9],[100,10]])+1e-6)}};
/* Hedef: ortalama bir oyuncunun yardım almadan geçme olasılığı. Bölüm ilerledikçe düşer. */
const hedefOran=n=>ara(n,[[1,1],[5,.95],[15,.75],[30,.55],[50,.38],[100,.22],[200,.12]]);
/* Özel mekaniklerin ilk göründüğü bölümler */
const MEKANIK=[
 {id:'birlesme',bolum:3, ad:'Üçlü birleşme',metin:'Aynı renkten 3 makara tezgâhta birleşir ve ipi çok daha hızlı toplar.'},
 {id:'altin',   bolum:8, ad:'Altın makara',metin:'Altın makarayı doldur, bölüm sonunda ek altın kazan.'},
 {id:'gizli',   bolum:12,ad:'Gizli makara',metin:'Soru işaretli makaranın rengi, kuyruğun önüne gelince belli olur.'},
 {id:'buzlu',   bolum:16,ad:'Buzlu makara',metin:'Üzerindeki sayı kadar makara doldurunca buzu çözülür.'},
 {id:'cift',    bolum:22,ad:'Çok renkli makara',metin:'Önce üstteki rengi sarar, bitince alttaki renge geçer.'},
 {id:'zincir',  bolum:28,ad:'Zincirli makaralar',metin:'Zincirli iki makara birlikte alınır. İkisi de kuyruğun önünde olmalı ve iki boş yuva gerekir.'},
 {id:'kilit',   bolum:34,ad:'Renk kilidi',metin:'Kilitteki renk örgüde tamamen bitince makara açılır.'},
 {id:'dugum',   bolum:40,ad:'Dolaşık iplik',metin:'Düğümlü sütunlar birbirini bekler. Hepsi düğüme inince ip çözülür.'}];
const MEK=Object.fromEntries(MEKANIK.map(m=>[m.id,m.bolum]));
const GUC=[0,4,10,20,30];

/* --- Durum: S={L,heights,tray,round,done} --- */
function sutunAcik(L,hs,x){const h=hs[x];if(h<0)return false;const k=L.dugum[x];if(k)for(const d of k)if(d.y===h){for(let q=d.a;q<=d.b;q++)if(hs[q]>h)return false}return true}
function acikRenkler(S){const s=new Set(),{L,heights:hs}=S;for(let x=0;x<L.W;x++)if(sutunAcik(L,hs,x))s.add(L.cells[x][hs[x]]);return s}
function cekilebilir(S){const s=acikRenkler(S);return S.tray.some(o=>s.has(o.c))}
function ulasilir(S,c){const{L,heights:hs}=S;let n=0;for(let x=0;x<L.W;x++){if(!sutunAcik(L,hs,x))continue;for(let y=hs[x];y>=0&&L.cells[x][y]===c;y--)n++}return n}
function kalanRenk(S,c){const{L,heights:hs}=S;for(let x=0;x<L.W;x++)for(let y=hs[x];y>=0;y--)if(L.cells[x][y]===c)return true;return false}
/* Bir adım: her makara, rengi açıkta olan farklı sütunlardan gücü kadar ilmek çeker. */
function ilerle(S,mesgul,bitti,renkDegisti){let top=0;const{L,heights:hs}=S,W=L.W;for(let j=0;j<S.tray.length;j++){const o=S.tray[j];if(mesgul&&mesgul(o))continue;
  let k=Math.min(o.n,GUC[Math.min(4,o.grade)]),r=S.round;const say=[];
  for(let i=0;i<W&&say.length<k;i++){const x=(r+i)%W;if(hs[x]>=0&&L.cells[x][hs[x]]===o.c&&sutunAcik(L,hs,x))say.push(x)}
  for(const x of say){hs[x]--;o.n--;top++;S.round=(x+1)%W}
  if(o.n===0){if(o.next){o.c=o.next.c;o.n=o.cap=o.next.n;o.next=null;renkDegisti&&renkDegisti(o)}else{S.tray.splice(j,1);S.done+=o.adet||1;bitti&&bitti(o,j);j--}}}
 return top}
function birlestir(tray,yeniId,cb){for(;;){let hit=null;for(const a of tray){if(a.next)continue;const g=tray.filter(b=>!b.next&&b.c===a.c&&b.grade===a.grade).slice(0,3);if(g.length===3){hit=g;break}}if(!hit)return;
 const ilk=tray.indexOf(hit[0]),m={id:yeniId(),c:hit[0].c,q:hit[0].q,n:hit.reduce((s,x)=>s+x.n,0),cap:hit.reduce((s,x)=>s+x.cap,0),grade:hit[0].grade+1,adet:hit.reduce((s,x)=>s+(x.adet||1),0)};if(hit.some(x=>x.altin))m.altin=1;
 for(const x of hit)tray.splice(tray.indexOf(x),1);tray.splice(Math.min(ilk,tray.length),0,m);cb&&cb(hit,m,tray.indexOf(m))}}
/* Makaranın kendi engeli (kuyruk sırası hariç): null | 'buz' | 'kilit' */
function engel(S,o){if(o.buz&&S.done<o.buz)return'buz';if(o.kilit!=null&&kalanRenk(S,o.kilit))return'kilit';return null}
function onDeki(rack,q){return rack.find(o=>o.q===q)}
/* Zincir grubu: aynı chainGroupId değerini taşıyan makaralar. Hepsi önde, engelsiz ve hepsine boş yuva varsa birlikte alınır. */
const zincirGrubu=(rack,o)=>o.chainGroupId==null?[o]:rack.filter(p=>p.chainGroupId===o.chainGroupId);
/* Seçilince alınacak makaralar; alınamıyorsa neden metni */
function secim(S,rack,o,yuva){if(onDeki(rack,o.q)!==o)return'sira';const e=engel(S,o);if(e)return e;
 if(o.chainGroupId==null)return S.tray.length>=yuva?'dolu':[o];
 const es=rack.find(p=>p!==o&&p.chainGroupId===o.chainGroupId);if(!es)return S.tray.length>=yuva?'dolu':[o];
 if(onDeki(rack,es.q)!==es)return'es';const f=engel(S,es);if(f)return f;return S.tray.length+2>yuva?'iki':[o,es]}
/* Kural: boş yuva varken oyun asla kilitlenmez. Sökülecek ip ve alınabilecek makara kalmadıysa öndeki bir makaranın
   buzu ya da renk kilidi kendiliğinden açılır. Zincir açılmaz; zincirli ikili her zaman iki boş yuva ister. Açılan makarayı döndürür. */
function engelKaldir(S,rack,yuva,left){if(left<=0||cekilebilir(S))return null;
 // Çok renkli makara: ilk rengi kendi ikinci renginin altında kaldıysa renk sırası değişir.
 const acik=acikRenkler(S),cift=S.tray.find(o=>o.next&&acik.has(o.next.c));if(cift){const n=cift.next;cift.next={c:cift.c,n:cift.n};cift.c=n.c;cift.n=cift.cap=n.n;return cift}
 if(S.tray.length>=yuva)return null;const f=[];for(let q=0;q<KUYRUK;q++){const o=onDeki(rack,q);if(!o)continue;if(Array.isArray(secim(S,rack,o,yuva)))return null;f.push(o)}
 // Zincir asla kendiliğinden kopmaz: zincirli makara burada yalnızca zinciri olmayan engeller (buz, kilit) yüzünden seçilebilir.
 const g=f.filter(o=>o.chainGroupId==null);if(!g.length)return null;const o=g.find(o=>acik.has(o.c))||g[0];delete o.buz;delete o.kilit;return o}
function tikandi(S,rack,yuva,left){if(left<=0||cekilebilir(S))return false;for(let q=0;q<KUYRUK;q++){const o=onDeki(rack,q);if(o&&Array.isArray(secim(S,rack,o,yuva)))return false}return true}

/* --- Çözüm denetimi: verilen sıra, reklam ve satın alma olmadan yalnızca ücretsiz yuvalarla oynanır. --- */
function yeniDurum(L){return{L,heights:Array(L.W).fill(L.H-1),tray:[],round:0,done:0}}
function yerles(S){let p,t=0;while((p=ilerle(S)))t+=p;return t}
function dogrula(L,sira,yuva,kayit){const S=yeniDurum(L);let id=1e6,kalan=L.TOTAL;for(let i=0;i<sira.length;i++){const al=[sira[i]];if(sira[i].chainGroupId!=null&&sira[i+1]&&sira[i+1].chainGroupId===sira[i].chainGroupId)al.push(sira[++i]);
  if(S.tray.length+al.length>yuva)return false;for(const o of al)if(engel(S,o))return false;
  if(kayit)kayit(i,S);for(const o of al)S.tray.push({...o,next:o.next?{...o.next}:null});birlestir(S.tray,()=>id++);kalan-=yerles(S)}
 return kalan===0&&!S.tray.length}

function uret(L,rng,parca,yuva,guclu){const toplam=L.palette.map(()=>0);for(const s of L.cells)for(const c of s)toplam[c]++;
 for(let d=0;d<26;d++){
  const taban=Math.max(50,parca-d*8),stok=toplam.map(n=>{const a=[];while(n>0){let q=Math.round(taban*(.7+rng()*.6)/10)*10;if(n-q<Math.min(40,taban*.3))q=n;a.push(q);n-=q}return a});
  const S=yeniDurum(L),sira=[];let id=1e6,ok=true,kalan=L.TOTAL;
  while(stok.some(a=>a.length)){
   if(S.tray.length>=yuva){ok=false;break}
   let en=-1,ev=0;stok.forEach((a,c)=>{if(!a.length)return;const v=(ulasilir(S,c)-S.tray.reduce((s,o)=>s+(o.c===c?o.n:0),0))*(d<18?.75+rng()*.5:1);if(v>ev){ev=v;en=c}});
   if(en<0){ok=false;break}
   // Tezgâh dolmak üzereyse, kısmen biten makara yerine tam doldurulabilecek miktar ayrılır.
   const a=stok[en];let n=a.pop();const u=ulasilir(S,en);if(S.tray.length>=yuva-1&&n>u){const f=n-u;n=u;if(a.length)a[a.length-1]+=f;else a.push(f)}
   else if(n>u&&u>=60&&rng()<.55){const f=n-u;n=u;if(f<30&&a.length)a[a.length-1]+=f;else a.push(f)}
   const o={id:sira.length,c:en,n,cap:n,grade:guclu&&n>=300?2:1};sira.push({...o});S.tray.push(o);birlestir(S.tray,()=>id++);kalan-=yerles(S)}
  if(ok&&kalan===0&&!S.tray.length)return sira}
 const S=yeniDurum(L),sira=[];let kalan=L.TOTAL;
 while(kalan>0){const u=L.palette.map((_,c)=>ulasilir(S,c)),c=u.indexOf(Math.max(...u)),n=u[c],o={id:sira.length,c,n,cap:n,grade:1};sira.push({...o});S.tray.push(o);kalan-=yerles(S)}
 return sira}

/* Bölüme göre desen seçimi: bütün desenler bitmeden aynı desen gelmez; her onuncu bölüm nadirdir. */
function karistir(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const turSira=new Map();
function turSirasi(t){if(turSira.has(t))return turSira.get(t);const rng=rasgele(9001+t*77),kolay=[],zor=[];DESENLER.slice(0,ESKI_SAYI).forEach((d,i)=>(d[3]?kolay:zor).push(i));
 let s;if(t===0){const k=karistir(kolay,rng);s=k.slice(0,5).concat(karistir(k.slice(5).concat(zor),rng))}else s=karistir(DESENLER.slice(0,ESKI_SAYI).map((_,i)=>i),rng);
 for(let i=1;i<s.length;i++)if(DESENLER[s[i]][2]===DESENLER[s[i-1]][2])for(let j=i+1;j<s.length;j++)if(DESENLER[s[j]][2]!==DESENLER[s[i-1]][2]){[s[i],s[j]]=[s[j],s[i]];break}
 /* Yeni kadro her turda dokuz bölümün yerini alır; ilk turda 6-30 arasına serpilir. */
 const yeni=karistir(YENI_KADRO.map((_,i)=>ESKI_SAYI+i),rng),yer=t===0?[5,7,10,12,15,18,21,24,27]:yeni.map((_,i)=>2+i*5+t%4),kat=i=>i==null?'':DESENLER[i][2];
 for(const y of yer){let k=yeni.findIndex(i=>kat(i)!==kat(s[y-1])&&kat(i)!==kat(s[y+1]));if(k<0)k=0;s[y]=yeni.splice(k,1)[0]}
 turSira.set(t,s);return s}
function bolumDeseni(n){const N=ESKI_SAYI,t=Math.floor((n-1)/N),i=turSirasi(t)[(n-1)%N],nadir=n%10===0;return{desen:i,cesit:nadir?2:t%2,nadir,b:basamakNo(n)}}
/* Düzen numarası 120 ve üstündeyse o bölümde iki renk az kullanılır (ayrıntılı desenleri yumuşatır). */
function kaplama(n,tohum=ZORLUK[n-1]||0){const d=bolumDeseni(n),rng=rasgele(n*131+7),tur=d.b===0?'sade':d.b===1?['zemin','sade','gece'][Math.floor(rng()*3)]:FON_TUR[1+Math.floor(rng()*7)];
 return{...d,fon:Math.floor(rng()*FONLAR.length),tur,...olcu(n),renk:Math.max(5,olcu(n).renk-(tohum>=120?2:0))}}

/* Taklit oyuncu: çoğunlukla en mantıklı görünen makarayı, bazen rastgele birini seçer. */
function oyuncu(L,rng){const yuva=UCRETSIZ_YUVA,S=yeniDurum(L),rack=L.rack.map(x=>({...x,next:x.next?{...x.next}:null}));let id=1e6,left=L.TOTAL;
 while(left>0){if(engelKaldir(S,rack,yuva,left)){left-=yerles(S);continue}const f=[0,1,2,3].map(i=>onDeki(rack,i)).filter(o=>o&&Array.isArray(secim(S,rack,o,yuva)));if(!f.length)return false;
  const m=acikRenkler(S),iht=c=>ulasilir(S,c)-S.tray.reduce((a,o)=>a+(o.c===c?o.n:0),0);let a=f.filter(o=>m.has(o.c)&&iht(o.c)>0);if(!a.length)a=f.filter(o=>S.tray.some(t=>t.c===o.c));if(!a.length)a=f;
  const o=rng()<.6?a.sort((x,y)=>iht(y.c)-iht(x.c))[0]:a[Math.floor(rng()*a.length)];for(const x of secim(S,rack,o,yuva)){rack.splice(rack.indexOf(x),1);S.tray.push(x)}birlestir(S.tray,()=>id++);left-=yerles(S);if(tikandi(S,rack,yuva,left))return false}return true}
function gecmeOrani(L,adet,bas=0){let k=0;for(let i=bas;i<bas+adet;i++)if(oyuncu(L,rasgele(L.n*1009+i)))k++;return k/adet}
/* Bölüm düzeni: ilk bölümlerin düzen numaraları zorluk.js içinde hazırdır, sonrakiler anında en uygun üç adaydan seçilir. */
function bolumYap(n){if(n<=ZORLUK.length)return bolumKur(n,ZORLUK[n-1]);let en=null,ev=9;for(let t=0;t<3;t++){const L=bolumKur(n,t),f=Math.abs(gecmeOrani(L,8)-hedefOran(n));if(f<ev){ev=f;en=L}}return en}
function bolumKur(n,tohum){const k=kaplama(n,tohum),B={...BASAMAK[k.b]},rng=rasgele(n*7919+13+tohum*104729);B.yuva=Math.min(B.yuva,[4,3,2][tohum%3]);B.parca=Math.round(B.parca*[1,.85,1.2,1.4][Math.floor(tohum/3)%4]*Math.min(1,k.W/56));const g=desenIzgara(k.desen,k.cesit,k.W,k.H,k),D=DESENLER[k.desen];
 const L={n,W:k.W,H:k.H,TOTAL:k.W*k.H,cells:g.hucre,kahraman:g.kahraman,palette:g.palet,dugum:Array.from({length:k.W},()=>null),dugumler:[],desen:k.desen,cesit:k.cesit,nadir:k.nadir,kimlik:D[0],ad:D[1],kategori:D[2],basamak:k.b};
 if(n>=MEK.dugum){const adet=1+Math.min(5,Math.floor((n-MEK.dugum)/12));for(let t=0,e=0;e<adet&&t<60;t++){const w=6+Math.floor(rng()*5),a=2+Math.floor(rng()*(L.W-w-4)),y=Math.floor(L.H*(.25+rng()*.6));if(L.dugumler.some(d=>a<=d.b+2&&a+w>=d.a-2&&Math.abs(d.y-y)<8))continue;const d={a,b:a+w,y};L.dugumler.push(d);for(let x=a;x<=d.b;x++)(L.dugum[x]=L.dugum[x]||[]).push(d);e++}}
 let sira=uret(L,rng,B.parca,B.yuva,n>=MEK.birlesme);
 sira=mekanikEkle(L,n,sira,rng,B.yuva);
 const len=Array(KUYRUK).fill(0),son={};sira.forEach((o,i)=>{o.id=i;const enaz=Math.min(...len);let ad=[0,1,2,3].filter(q=>len[q]<=enaz+(k.b>1?1:0));
  if(o.chainGroupId!=null&&son[o.chainGroupId]!=null){ad=ad.filter(q=>q!==son[o.chainGroupId]);if(!ad.length)ad=[0,1,2,3].filter(q=>q!==son[o.chainGroupId])}
  o.q=i<4?i:ad[Math.floor(rng()*ad.length)];if(o.chainGroupId!=null)son[o.chainGroupId]=o.q;if(o.gizli&&len[o.q]===0)delete o.gizli;len[o.q]++});
 L.rack=sira;L.sira=sira.map(o=>o.id);return L}

function mekanikEkle(L,n,sira,rng,yuva){const ileri=Math.max(0,basamakNo(n)-1);
 // Çok renkli: bir makara, sonra gelen küçük bir makarayı içine alır.
 if(n>=MEK.cift){const hedef=1+Math.floor(ileri/2);let e=0;for(let t=0;t<14&&e<hedef;t++){const i=1+Math.floor(rng()*(sira.length-3)),j=i+1+Math.floor(rng()*Math.min(5,sira.length-i-1)),a=sira[i],b=sira[j];if(!a||!b||a.next||b.next||a.c===b.c||a.grade>1||b.grade>1)continue;
   const y=sira.map(o=>({...o,next:o.next?{...o.next}:null}));y[i].next={c:b.c,n:b.n};y.splice(j,1);if(dogrula(L,y,yuva)){sira=y;e++}}}
 if(n>=MEK.zincir){const hedef=1+Math.floor(ileri/3);let e=0;for(let t=0;t<14&&e<hedef;t++){const i=1+Math.floor(rng()*(sira.length-3));if(sira[i].chainGroupId!=null||sira[i+1].chainGroupId!=null)continue;const y=sira.map(o=>({...o,next:o.next?{...o.next}:null}));y[i].chainGroupId=y[i+1].chainGroupId='B'+n+'-Z'+(e+1);if(dogrula(L,y,yuva)){sira=y;e++}}}
 // Buz ve renk kilidi: çözüm yolunda makaraya sıra geldiğinde engel zaten kalkmış olur.
 const an=[];dogrula(L,sira,yuva,(i,S)=>{const biten=[];L.palette.forEach((_,c)=>{if(!kalanRenk(S,c))biten.push(c)});an[i]={done:S.done,biten};if(sira[i].chainGroupId!=null&&i&&sira[i-1].chainGroupId===sira[i].chainGroupId)an[i-1]=an[i]});
 const bos=()=>karistir(sira.map((_,i)=>i).filter(i=>i>=4&&an[i]&&!sira[i].buz&&sira[i].kilit==null&&sira[i].chainGroupId==null&&!sira[i].altin&&!sira[i].gizli),rng);
 if(n>=MEK.kilit){let e=0;for(const i of bos()){if(e>=1+Math.floor(ileri/3))break;if(!an[i].biten.length)continue;sira[i].kilit=an[i].biten[Math.floor(rng()*an[i].biten.length)];e++}}
 if(n>=MEK.buzlu){let e=0;for(const i of bos()){if(e>=1+ileri)break;if(an[i].done<2)continue;sira[i].buz=Math.max(1,an[i].done-Math.floor(rng()*2));e++}}
 if(n>=MEK.altin){let e=0;for(const i of bos()){if(e>=(n%10===0?2:1))break;sira[i].altin=1;e++}}
 if(n>=MEK.gizli){let e=0;for(const i of bos()){if(e>=1+ileri)break;sira[i].gizli=1;e++}}
 return sira}
