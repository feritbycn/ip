const assert=require('node:assert/strict'),{oyun}=require('./ortak.cjs');
const prof=(o={})=>new Map([['profil',JSON.stringify({v:3,level:1,puan:0,altin:500,geri:2,ipucu:2,yas:'yetiskin',hak:[],islenen:[],alinan:[],tanitim:['temel','birlesme','altin','gizli','buzlu','cift','zincir','kilit','dugum'],...o})]]);
const gunce=[];const android=()=>({reklamBaslat:y=>gunce.push('baslat:'+y),odulluGoster:i=>gunce.push('odul:'+i),gecisGoster:i=>gunce.push('gecis:'+i),magazaBaslat:j=>gunce.push('magaza'),satinAl:i=>gunce.push('al:'+i),satinAlmaBitir:(t,k)=>gunce.push('bitir:'+t+':'+k),geriYukle(){},gizlilikSecenekleri(){},titre(){}});
const son=p=>gunce.filter(x=>x.startsWith(p)).at(-1);
const oturt=q=>q('(()=>{let k=0;while(step(0))if(++k>9000)throw Error("durdu");checkStatus()})()');
const coz=q=>{let k=0;while(!q('R.bitti')){const once=q('R.left');if(!q('R.rack.length?select(L.sira.find(i=>R.rack.some(r=>r.id===i))):true'))throw Error('seçilemedi bölüm '+q('L.n'));oturt(q);if(q('R.left')===once&&++k>200)throw Error('takıldı')}};
const esit=q=>q('R.rack.concat(S.tray).reduce((a,o)=>a+o.n+(o.next?o.next.n:0),0)===R.left');
{// İlk 5 bölüm: 4 yuva, reklam başlatılmaz (5'e kadar), yuva açılamaz, geri alma ücretsiz
 const d=prof(),q=oyun(d,android());gunce.length=0;q('oyunuAc()');assert.equal(q('yuvaSay()'),4);q('yuvaPenceresi(4)');assert.equal(q.el('modal').hidden,true);
 q('select(L.sira[0])');oturt(q);assert.ok(esit(q));const g=q('P.geri');q('geriTus()');assert.equal(q('P.geri'),g);assert.equal(q('R.left'),q('L.TOTAL'));
 for(let n=1;n<=5;n++){assert.equal(q('L.n'),n);coz(q);assert.equal(q('P.level'),n+1);assert.ok(!gunce.some(x=>x.startsWith('gecis')));q('sonrakiBolum('+n+')')}
 assert.equal(q('L.n'),6);assert.equal(son('baslat'),'baslat:yetiskin');
 // 6. bölüm: reklam yüklenmemişse akış sürer
 coz(q);q('sonrakiBolum(6)');assert.equal(q('L.n'),7);assert.ok(!son('gecis'));}
{// Geçiş reklamı: 6. bölümden sonra bir kez; ilerleme reklamdan önce kayıtlı
 const d=prof({level:6}),q=oyun(d,android());gunce.length=0;q('oyunuAc()');q.olay('reklamDurumu',{odul:true,gecis:true});coz(q);assert.equal(JSON.parse(d.get('profil')).level,7);
 // Ödülü ikiye katlama: yarıda kesilen reklam ödül vermez, tamamlanan bir kez verir
 q.bekleyen.filter(b=>b[1]===900).forEach(b=>b[0]());let a=q('P.altin');q.el('ikiKat').onclick();q.olay('odul',{id:Number(son('odul').split(':')[1]),kazandi:false});assert.equal(q('P.altin'),a);
 q.olay('reklamDurumu',{odul:true,gecis:true});q.el('ikiKat').onclick();const id=Number(son('odul').split(':')[1]);q.olay('odul',{id,kazandi:true});const b=q('P.altin');assert.ok(b>a);q.olay('odul',{id,kazandi:true});assert.equal(q('P.altin'),b,'çift ödül yok');
 q('sonrakiBolum(6)');assert.ok(son('gecis'));q.olay('gecis',{id:Number(son('gecis').split(':')[1]),gosterildi:true});assert.ok(q('P.sonGecis')>0);assert.equal(q('oyunda'),false,'reklam sonrası ana ekran');assert.equal(q('gecisGerekli(9)'),false,'180 sn');}
{// Yuvalar: reklamla ayrı ayrı açılır, yeni bölümde kilitlenir; kalıcı olan kalır
 const d=prof({level:7}),q=oyun(d,android());q('oyunuAc()');q('yuvaAc(4)');assert.equal(q('yuvaSay()'),5);q('yuvaAc(5)');assert.equal(q('yuvaSay()'),6);
 const q2=oyun(new Map(d),android());q2('oyunuAc()');assert.equal(q2('yuvaSay()'),4,'kapatıp açınca bölüm baştan');assert.equal(q2('L.n'),7);assert.equal(q2('R.left'),q2('L.TOTAL'));q('evGit();oyunuAc()');assert.equal(q('yuvaSay()'),6,'ana ekrandan dönünce sürer');coz(q);q('sonrakiBolum(7)');assert.equal(q('yuvaSay()'),4);
 q.olay('satinalma',{id:'ek_yuva_1',jeton:'Y1',onayli:false});assert.equal(son('bitir'),'bitir:Y1:false');assert.equal(q('yuvaSay()'),5);coz(q);q('sonrakiBolum(8)');assert.equal(q('yuvaSay()'),5);
 q.olay('satinalma',{id:'altin_kucuk',jeton:'A1',onayli:false});const a=q('P.altin');q.olay('satinalma',{id:'altin_kucuk',jeton:'A1',onayli:false});assert.equal(q('P.altin'),a);assert.equal(son('bitir'),'bitir:A1:true');}
{// Kurtarma: tıkanma, reklamla geri alma bölümde bir kez, tam geri dönüş
 let sinandi=0;for(let n=6;n<=60&&sinandi<4;n++){const q=oyun(prof({level:n,geri:0,altin:200}),android());q('oyunuAc()');q.olay('reklamDurumu',{odul:true,gecis:true});let once=null,k=0;
  while(!q('R.tikali')&&!q('R.bitti')&&k++<60){const id=q('(()=>{const m=acikRenkler(S),f=[0,1,2,3].map(i=>onDeki(R.rack,i)).filter(o=>o&&Array.isArray(secim(S,R.rack,o,yuvaSay())));const o=f.find(o=>!m.has(o.c))||f[0];return o?o.id:-1})()');if(id<0)break;once=q('JSON.stringify([S.heights,S.tray,R.rack,R.left,R.kazan,S.done,yuvaSay()])');q('select('+id+')');oturt(q)}
  if(!q('R.tikali'))continue;sinandi++;q('kurtarma()');assert.match(q.el('modalContent').innerHTML,/Reklam izle, 1 hamle geri al/);assert.match(q.el('modalContent').innerHTML,/yeniden başlat/);
  q('geriSecenekleri()[0].is()');q.olay('odul',{id:Number(son('odul').split(':')[1]),kazandi:true});assert.equal(q('JSON.stringify([S.heights,S.tray,R.rack,R.left,R.kazan,S.done,yuvaSay()])'),once);assert.equal(q('R.tikali'),false);assert.ok(esit(q));
  q.olay('reklamDurumu',{odul:true,gecis:true});assert.equal(q('geriSecenekleri()[0].kapali'),true,'ikinci reklam hakkı yok');
  const al=q('P.altin');q('select([0,1,2,3].map(i=>onDeki(R.rack,i)).find(o=>o&&Array.isArray(secim(S,R.rack,o,yuvaSay()))).id)');q("geriSecenekleri().find(x=>x.ikon==='altin').is()");assert.equal(q('P.altin'),al-60)}
 assert.ok(sinandi>=3,'tıkanma sınanamadı '+sinandi);}
{// Özel mekanikli bölümler gerçek oyun akışıyla biter; kapatılıp açılan bölüm baştan başlar
 for(const n of[8,12,16,22,28,34,40,52,77,101,140]){const d=prof({level:n}),q=oyun(d,android());q('oyunuAc()');for(let i=0;i<5;i++){q('select(L.sira.find(i=>R.rack.some(r=>r.id===i)))');oturt(q);assert.ok(esit(q))}const q2=oyun(new Map(d),android());q2('oyunuAc()');assert.equal(q2('R.left'),q2('L.TOTAL'),'baştan başlar');assert.equal(q2('S.tray.length'),0);coz(q2);assert.equal(q2('P.level'),n+1)}}
{// 2x hız: 2 dk hediye, duraklatma, bitince reklam (tamamlanırsa 60 sn), ilk 5 bölümde reklam yok
 const q=oyun(prof({level:7}),android());q('oyunuAc()');assert.equal(q('P.hiz.kalan'),120);assert.equal(q('adimMs()'),52);q('hizSay(5000)');assert.equal(q('P.hiz.kalan'),120,'kapalıyken azalmaz');q('hizBas()');assert.equal(q('adimMs()'),26);q('hizSay(30000)');assert.equal(q('P.hiz.kalan'),90);q('hizBas()');assert.equal(q('adimMs()'),52);q('hizBas();hizSay(90000)');assert.equal(q('P.hiz.acik'),false);assert.equal(q('P.hiz.kalan'),0);
 q.olay('reklamDurumu',{odul:true,gecis:true});let ol;const dene=k=>{q("secenekler=(b,m,Q)=>{globalThis.Q=Q}");q('hizBas();Q[0].is()');q.olay('odul',{id:Number(son('odul').split(':')[1]),kazandi:k})};dene(false);assert.equal(q('P.hiz.kalan'),0);q.olay('reklamDurumu',{odul:true,gecis:true});dene(true);assert.equal(q('P.hiz.kalan'),60);assert.equal(q('P.hiz.acik'),true);
 const e=oyun(prof({level:3,hiz:{kalan:0,acik:false}}),android());gunce.length=0;e('oyunuAc()');e('hizBas()');assert.ok(!son('odul'));assert.equal(e('P.hiz.acik'),false);}
{// Zincir: yetersiz yuvada hareket yok, tek dokunuşla ikisi birden, yuvada bağımsız, geri alınca zincir yeniden kurulur
 let sinandi=0;for(let n=28;n<=70&&sinandi<6;n++){const q=oyun(prof({level:n}),android());q('oyunuAc()');q('while(!R.rack.some(o=>o.chainGroupId!=null&&Array.isArray(secim(S,R.rack,o,yuvaSay())))&&!R.bitti){select(L.sira.find(i=>R.rack.some(r=>r.id===i)));let k=0;while(step(0)&&k++<9000);checkStatus()}');if(q('R.bitti'))continue;
  const id=q('R.rack.find(o=>o.chainGroupId!=null&&Array.isArray(secim(S,R.rack,o,yuvaSay()))).id');const goz='JSON.stringify([S.tray,R.rack,R.left,S.heights])';
  q('globalThis.gercek=S.tray;S.tray=[...S.tray];while(S.tray.length<3)S.tray.push({id:-S.tray.length-1,c:0,n:1,cap:1,grade:1+S.tray.length*7})');const once=q(goz);assert.equal(q('select('+id+')'),false);assert.equal(q(goz),once,'yetersiz yuvada hiçbir şey değişmez');q('S.tray=gercek');
  if(q('S.tray.length')>2)continue;const bas=q(goz),k=q('S.tray.length');assert.equal(q('select('+id+')'),true);assert.ok(!q("S.tray.some(o=>o.chainGroupId!=null)"),'yuvada bağımsız');const kalan=JSON.parse(bas)[1].length-q('R.rack.length');assert.equal(kalan,2,'ikisi birden alındı');
  q('geriAl()');assert.equal(q(goz),bas,'geri alınca aynı');assert.equal(q('R.rack.filter(o=>o.chainGroupId===R.rack.find(x=>x.id==='+id+').chainGroupId).length'),2);sinandi++}
 assert.ok(sinandi>=4,'zincir sınanamadı '+sinandi);}
{// Yaş ve ebeveyn onayı: çocukta satın alma soruyla korunur; yaş bilinmeden reklam başlamaz
 gunce.length=0;const q=oyun(prof({level:9,yas:null}),android());assert.ok(!son('baslat'));const c=oyun(prof({level:9,yas:'cocuk'}),android());assert.equal(son('baslat'),'baslat:cocuk');c.olay('fiyatlar',{altin_kucuk:'₺1'});c("satinAlBasla('altin_kucuk')");assert.ok(!son('al:'));assert.match(c.el('modalContent').innerHTML,/Ebeveyn onayı/);const y=oyun(prof({level:9}),android());y.olay('fiyatlar',{altin_kucuk:'₺1'});y("satinAlBasla('altin_kucuk')");assert.equal(son('al:'),'al:altin_kucuk');}
console.log('PASS oyun: bölüm geçişi, reklam zamanlaması, ödüller, yuvalar, kurtarma, geri alma, kayıt, özel mekanikler, ebeveyn onayı');
