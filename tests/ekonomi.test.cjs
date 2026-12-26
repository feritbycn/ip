const assert=require('node:assert/strict'),{saf}=require('./ortak.cjs');const depo=new Map(),q=saf('',depo),J=s=>JSON.parse(q('JSON.stringify('+s+')'));
q('profilYukle()');
// Geçiş reklamı kuralları
const L=J('Array.from({length:30},(_,i)=>i+1).filter(n=>{P.sonGecis=0;return gecisGerekli(n)})');assert.deepEqual(L,[6,9,12,15,18,21,24,27,30]);
q('P.sonGecis=1e12');assert.equal(q('gecisGerekli(9,1e12+179000)'),false);assert.equal(q('gecisGerekli(9,1e12+180000)'),true);
q("P.hak=['reklamsiz']");assert.equal(q('gecisGerekli(9,2e12)'),false);q('P.hak=[]');
q("ayarUygula({reklam:{gecisHerBolum:5,gecisMinSaniye:1,baslangicBolum:2}})");assert.equal(q('AYAR.reklam.gecisHerBolum'),5);assert.equal(q('AYAR.reklam.gecisMinSaniye'),60,'alt sınır');assert.equal(q('AYAR.reklam.baslangicBolum'),6,'ilk 5 bölüm korunur');
q("ayarUygula({reklam:{gecisHerBolum:'x'},altin:null})");assert.equal(q('AYAR.reklam.gecisHerBolum'),5);
// Satın alma: aynı jeton bir kez
q('P.altin=0;P.geri=0;P.ipucu=0');assert.equal(q("satinAlmaIsle('altin_orta','T1',false)"),'yeni');assert.equal(q("satinAlmaIsle('altin_orta','T1',false)"),'tekrar');assert.equal(q('P.altin'),2000);assert.equal(q("satinAlmaIsle('altin_orta','T2',false)"),'yeni');assert.equal(q('P.altin'),4000);assert.equal(q("satinAlmaIsle('yok','T3',false)"),'gecersiz');
assert.equal(q("satinAlmaIsle('mega_paket','M1',false)"),'yeni');assert.equal(q('P.altin'),10000);assert.deepEqual(J('P.hak').sort(),['reklamsiz','yuva1','yuva2']);
// Kaydedilmiş hâliyle yeniden açılış: jeton hâlâ işlenmiş
const q2=saf('',depo);q2('profilYukle()');assert.equal(q2("satinAlmaIsle('mega_paket','M1',true)"),'tekrar');
// Yeni cihazda geri yükleme: haklar gelir, altın tekrar verilmez
const q3=saf();q3('profilYukle();P.altin=0');assert.equal(q3("satinAlmaIsle('vip_paketi','V1',true)"),'geri');assert.equal(q3('P.altin'),0);assert.ok(q3("varMi('vip')&&varMi('yuva2')&&varMi('makara:kraliyet')"));
q3("P.secili.makara='kraliyet';sahiplikEsitle([])");assert.equal(q3("varMi('vip')"),false,'iade');assert.equal(q3('P.secili.makara'),'klasik');
assert.ok(J('URUNLER').every(u=>!/₺|TL|\$|€/.test(JSON.stringify(u))&&u.fiyat===undefined),'sabit fiyat yok');
// Günlük ödül: seri, tekrar yok, saat geri alma işe yaramaz
const q4=saf();q4('profilYukle()');const t=(g,s='12')=>`new Date('2027-03-${g}T${s}:00:00')`;const a0=q4('P.altin');assert.ok(q4(`girisAl(${t('01')})`));assert.equal(q4('P.altin'),a0+30);assert.equal(q4(`girisAl(${t('01','20')})`),null);assert.ok(q4(`girisAl(${t('02')})`));assert.equal(q4('P.altin'),a0+70);assert.equal(q4(`girisAl(${t('01')})`),null);assert.equal(q4(`girisDurumu(${t('03')}).gun`),2);assert.equal(q4(`girisDurumu(${t('09')}).gun`),0,'seri bozulur');
// Görevler
const q5=saf();q5('profilYukle()');assert.equal(q5("gorevAl('gunluk','g1')"),null);q5("for(let n=1;n<=3;n++)bolumBitir(bolumYap(n),{puan:10,yildiz:3,birlesme:1,altinMakara:0})");assert.ok(q5("gorevAl('gunluk','g1')"));assert.equal(q5("gorevAl('gunluk','g1')"),null);assert.ok(q5("gorevAl('gunluk','g3')"));assert.ok(q5("gorevAl('basari','b1')"));assert.equal(q5('P.level'),4);assert.equal(q5('albumSay()'),3);assert.equal(q5('P.hafta.bolum'),3);
// Tümünü al: hazır ödüllerin hepsi bir kez verilir, hazır olmayanlar verilmez
const q7=saf();q7('profilYukle()');q7("for(let n=1;n<=3;n++)bolumBitir(bolumYap(n),{puan:10,yildiz:3,birlesme:1,altinMakara:0});P.hafta.bolum=15");{const o=J2=>JSON.parse(q7('JSON.stringify('+J2+')')),a=o('[P.altin,P.geri,P.ipucu]'),n=q7('alinabilir()'),t=o('odulTopla(bekleyenOdul())');assert.ok(n>=4);q7('hepsiniAl()');assert.deepEqual(o('[P.altin,P.geri,P.ipucu]'),[a[0]+t.altin,a[1]+(t.geri||0),a[2]+(t.ipucu||0)]);assert.equal(q7('alinabilir()'),0);assert.equal(q7('hepsiniAl()'),null);assert.equal(q7("gorevAl('hafta','h1')"),null);assert.ok(!q7("P.basari.includes('b50')"))}
// Altınla görünüm
q5('P.altin=399');assert.equal(q5("gorunumAl('makara','ahsap')"),false);q5('P.altin=400');assert.equal(q5("gorunumAl('makara','ahsap')"),true);assert.equal(q5('P.altin'),0);assert.equal(q5("gorunumAl('makara','neon')"),false);
// Eski sürümden geçiş
const q6=saf('',new Map([['iplik-atolyesi-v2',JSON.stringify({level:7,score:900,levelStartScore:700})]]));q6('profilYukle()');assert.equal(q6('P.level'),7);assert.equal(q6('P.puan'),700);
// Yaş grupları
const y=new Date().getFullYear();assert.equal(q6(`yasGrubu(${y-13})`),'cocuk');assert.equal(q6(`yasGrubu(${y-14})`),'genc');assert.equal(q6(`yasGrubu(${y-30})`),'yetiskin');
console.log('PASS ekonomi: reklam kuralları, satın alma, geri yükleme, iade, günlük ödül, görevler, görünümler, eski kayıt');
