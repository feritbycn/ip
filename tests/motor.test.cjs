const assert=require('node:assert/strict'),{saf}=require('./ortak.cjs');const q=saf();
// Her bölüm yalnızca ücretsiz yuvalarla (1-5: 3 yuva, sonrası 4), reklam ve satın alma olmadan çözülür.
const N=Number(process.env.BOLUM||300),o=q(`(()=>{const r={say:{},renk:[],top:[],mak:[],kat:new Set()};for(let n=1;n<=${N};n++){const L=bolumYap(n),B=BASAMAK[L.basamak];
 if(B.yuva>UCRETSIZ_YUVA)throw Error('ücretli yuva gerekiyor');if(!dogrula(L,L.rack,B.yuva))throw Error('çözülemiyor: '+n);
 const need=L.palette.map(()=>0);L.cells.forEach(s=>s.forEach(c=>need[c]++));L.rack.forEach(x=>{need[x.c]-=x.n;if(x.next)need[x.next.c]-=x.next.n});if(need.some(Boolean))throw Error('ilmek eşitsiz: '+n);
 // Kuyruk düzeniyle birebir oynat: sıradaki makara hep önde ve alınabilir olmalı.
 const S=yeniDurum(L),rack=L.rack.map(x=>({...x,next:x.next?{...x.next}:null}));let id=1e6;while(rack.length){const al=secim(S,rack,rack[0],UCRETSIZ_YUVA);if(!Array.isArray(al))throw Error('kuyruk kilitlendi: '+n+' '+al);if(tikandi(S,rack,UCRETSIZ_YUVA,1))throw Error('tıkandı '+n);for(const m of al){rack.splice(rack.indexOf(m),1);S.tray.push(m)}birlestir(S.tray,()=>id++);yerles(S)}
 if(S.heights.some(h=>h>=0))throw Error('örgü bitmedi: '+n);
 for(const x of L.rack)for(const k of['buz','kilit','zincir','altin','gizli','next'])if(x[k]!=null){const m={buz:'buzlu',next:'cift'}[k]||k;if(n<MEK[m])throw Error('erken mekanik '+m+' '+n);r.say[m]=(r.say[m]||0)+1}if(L.dugumler.length){if(n<MEK.dugum)throw Error('erken düğüm');r.say.dugum=(r.say.dugum||0)+1}
 if(L.palette.length>B.renk)throw Error('renk fazla '+n);(r.renk[L.basamak]=r.renk[L.basamak]||[]).push(L.palette.length);r.top[L.basamak]=L.TOTAL;(r.mak[L.basamak]=r.mak[L.basamak]||[]).push(L.rack.length);r.kat.add(L.kategori)}
 return JSON.stringify({...r,kat:r.kat.size})})()`),r=JSON.parse(o),ort=a=>a.reduce((x,y)=>x+y,0)/a.length;
assert.equal(r.kat,14);for(const m of['altin','gizli','buzlu','cift','zincir','kilit','dugum'])assert.ok(r.say[m]>0,m);
for(let i=1;i<r.top.length;i++){assert.ok(r.top[i]>r.top[i-1]);assert.ok(ort(r.renk[i])>=ort(r.renk[i-1])-.35)}
assert.ok(ort(r.renk.at(-1))>ort(r.renk[0])+1);assert.ok(ort(r.mak.at(-1))>ort(r.mak[0])*1.5);
// Ardışık desenler farklı, ilk 50 bölümde tekrar yok, her 10. bölüm nadir; üretim tekrarlanabilir.
q(`(()=>{const g=[];for(let n=1;n<=ESKI_SAYI;n++)g.push(bolumDeseni(n).desen);if(new Set(g).size!==g.length)throw Error('tekrar');if(YENI_KADRO.some((_,i)=>g.slice(5,30).indexOf(ESKI_SAYI+i)<0))throw Error('yeni karakterler ilk 30 bölümde değil');for(let n=1;n<=300;n++)g.push(bolumDeseni(n).desen);if(new Set(g).size!==DESENLER.length)throw Error('erişilemeyen desen');for(let n=2;n<400;n++){if(bolumDeseni(n).desen===bolumDeseni(n-1).desen)throw Error('ardışık aynı '+n);if(bolumDeseni(n).nadir!==(n%10===0))throw Error('nadir')}const a=JSON.stringify(bolumYap(77).rack),b=JSON.stringify(bolumYap(77).rack);if(a!==b)throw Error('kararsız')})()`);
// Rastgele oynanan hiçbir bölüm, boş yuva varken kilitlenmez; birleşen makaralar buz için üç sayılır.
q(`(()=>{let acilan=0;for(let n=8;n<=220;n+=2){const L=bolumYap(n);for(let t=0;t<8;t++){const rng=rasgele(n*50+t),S=yeniDurum(L),rack=L.rack.map(x=>({...x,next:x.next?{...x.next}:null}));let id=1e6,left=L.TOTAL;while(left>0){if(engelKaldir(S,rack,4,left)){acilan++;left-=yerles(S);continue}const f=[0,1,2,3].map(i=>onDeki(rack,i)).filter(o=>o&&Array.isArray(secim(S,rack,o,4)));if(!f.length){if(S.tray.length<4)throw Error('kilitlendi: '+n+'/'+t);break}const m=acikRenkler(S),a=f.filter(o=>m.has(o.c)),b=a.length?a:f;for(const x of secim(S,rack,b[Math.floor(rng()*b.length)],4)){rack.splice(rack.indexOf(x),1);S.tray.push(x)}birlestir(S.tray,()=>id++);left-=yerles(S)}}}if(!acilan)throw Error('sınanmadı');
 const tr=[1,2,3].map(i=>({id:i,c:0,n:5,cap:5,grade:1,q:0}));birlestir(tr,()=>9);if(tr.length!==1||tr[0].adet!==3)throw Error('adet')})()`);
// Zorluk eğrisi: taklit oyuncunun geçme oranı basamak basamak düşer.
const z=JSON.parse(q(`(()=>{const G=[[1,5],[6,15],[16,30],[31,50],[51,100],[101,200]];return JSON.stringify(G.map(([a,b])=>{let s=0,k=0;for(let n=a;n<=b;n+=b-a>40?3:1){s+=gecmeOrani(bolumYap(n),14,500);k++}return s/k}))})()`));assert.ok(z[0]>.88,'ilk 5 bölüm kolay '+z);for(let i=1;i<z.length;i++)assert.ok(z[i]<z[i-1]+.02,'zorluk artmıyor '+z);
console.log('Geçme oranı:',z.map(x=>'%'+Math.round(x*100)).join(' → '));
console.log('PASS motor: '+N+' bölüm çözüldü. Ortalama renk',r.renk.map(a=>ort(a).toFixed(1)).join(' → '),'| makara',r.mak.map(a=>ort(a).toFixed(0)).join(' → '));
