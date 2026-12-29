'use strict';
/* ================= Oyun akışı ================= */
let L=null,S=null,R=null,hinted=-1,accum=0,lastTime=0,lastSave=0,dirty=false,oyunda=false;
/* Açık yuvalar: ilk 4 ücretsiz; 5 ve 6 satın alınmışsa kalıcı, reklam/altınla açıldıysa yalnız bu bölümde. */
const yuvaAcik=i=>i<UCRETSIZ_YUVA||varMi('yuva'+(i-3))||R.gecici[i-UCRETSIZ_YUVA];
const yuvaSay=()=>[0,1,2,3,4,5].filter(yuvaAcik).length;
const serbest=()=>L.n<AYAR.reklam.baslangicBolum&&L.n<=5;// öğretici bölümlerde yardım sınırsız
/* Yarım kalan bölüm saklanmaz: uygulama kapatılıp açılınca bölüm baştan başlar. */
function init(n){vurgu=null;Zincir.sifirla();L=bolumYap(n);S=yeniDurum(L);R={rack:copy(L.rack),left:L.TOTAL,kazan:0,birlesme:0,altinMakara:0,gecici:[false,false],undos:0,reklamGeri:0,reklamIpucu:0,ekYuva:0,undoStack:[],nextId:1000,tikali:false,bitti:false};hinted=-1;accum=0;
 fx.reset();rackEls.forEach(e=>e.remove());rackEls.clear();introT=now();bake();snapFabric();closeDialog();render()}
const copy=v=>JSON.parse(JSON.stringify(v));
function snap(){R.undoStack.push({heights:[...S.heights],tray:copy(S.tray),round:S.round,done:S.done,rack:copy(R.rack),left:R.left,kazan:R.kazan,birlesme:R.birlesme,altinMakara:R.altinMakara});if(R.undoStack.length>10)R.undoStack.shift()}
/* Örgü, makara miktarları, puan ve yuva doluluğu önceki hamleye döner. Açılmış yuva açık kalır. */
function geriAl(){if(!R.undoStack.length||R.bitti)return false;const s=R.undoStack.pop(),donen=s.rack.filter(o=>o.chainGroupId!=null&&!R.rack.some(p=>p.id===o.id)),nerede=donen.map(o=>fx.yer(o.id));S.heights=s.heights;S.tray=s.tray;S.round=s.round;S.done=s.done;for(const k of['rack','left','kazan','birlesme','altinMakara'])R[k]=s[k];R.undos++;R.tikali=false;hinted=-1;fx.reset();closeDialog();render();donen.forEach((o,i)=>zincirGeriGetir(o,nerede[i]));for(const k of new Set(donen.map(o=>o.chainGroupId)))Zincir.kur(k,380);sfx.undo();toast('Son hamle geri alındı');return true}
function select(id,zorla){if(R.bitti||R.tikali)return false;const o=R.rack.find(x=>x.id===id);if(!o)return false;let al=zorla?[o]:secim(S,R.rack,o,yuvaSay());
 const grup=zincirGrubu(R.rack,o);if(o.chainGroupId!=null)zincirVurgula(o.chainGroupId);
 if(!Array.isArray(al)){if(al==='sira'&&o.chainGroupId==null)return false;if(al==='sira')al='es';sfx.no();if(o.chainGroupId!=null)Zincir.titret(o.chainGroupId);for(const m of grup){const e=rackEls.get(m.id);if(e){e.classList.remove('hayir');void e.offsetWidth;e.classList.add('hayir')}}toast({dolu:'Tezgâh dolu!',buz:'Buz için '+(o.buz-S.done)+' makara daha doldur',kilit:'Önce kilitteki rengi tamamen sök',es:'Zincirli makaraların ikisi de önde olmalı',iki:'Zincirli ikili için iki boş yuva gerekir'}[al]);return false}
 if(S.tray.length+al.length>yuvaSay())return false;snap();const zincirli=al.length>1,yer=zincirli?Zincir.halkalar(al[0].chainGroupId,al):[],renk=zincirli?zincirRengi(al[0]):'';
 for(const m of al){const y=fx.rackPos(m.id);R.rack.splice(R.rack.indexOf(m),1);S.tray.push(m);fx.launch(m,y);delete m.chainGroupId}if(zincirli)fx.zincirKir(yer,renk);hinted=-1;sfx.pick();buzz(12);
 birlestir(S.tray,()=>R.nextId++,(g,m,i)=>{R.kazan+=100;R.birlesme++;fx.merge(g,m,i)});render();checkStatus();return true}
/* Dokunulan zincirin bütün makaraları kısa süre birlikte parlar. */
let vurgu=null,vurguT=0;
function zincirVurgula(g){vurgu=g;clearTimeout(vurguT);vurguT=setTimeout(()=>{vurgu=null;if(R)renderRack()},1100);renderRack()}
/* Geri alınan ikili birlikte yuvadan kuyruğa döner, zincir üzerlerinde yeniden oluşur. */
function zincirGeriGetir(o,y){const e=rackEls.get(o.id);if(!e||!e.animate)return;const z=e.querySelector('.zn'),r=e.getBoundingClientRect(),t=e.style.transform;if(y&&r.width)e.animate([{transform:'translate('+(y.x-r.width/2)+'px,'+(y.y-fx.rackUst()-40)+'px)'},{transform:t}],{duration:380,easing:'cubic-bezier(.3,1.2,.5,1)'});if(z)z.animate([{opacity:0,transform:'scale(1.7) rotate(12deg)'},{opacity:0,transform:'scale(1.7) rotate(12deg)',offset:.45},{opacity:1,transform:'scale(.94)',offset:.8},{opacity:1,transform:'none'}],{duration:720})}
const buzluIdler=()=>R.rack.filter(o=>o.buz&&S.done<o.buz).map(o=>o.id);
function restart(){init(L.n);toast('Bölüm yeniden başladı')}
/* --- Yardımlar: önce hak, yoksa altın, reklam veya mağaza --- */
function geriTus(){if(!R.undoStack.length||R.bitti)return;if(serbest())return geriAl();if(P.geri>0){P.geri--;kaydet();return geriAl()}geriSecenek()}
function geriSecenekleri(){const r=reklamBolumu(L.n),kal=AYAR.reklam.geriAlBolumBasi-R.reklamGeri,Q=[];
 if(r)Q.push({ikon:'video',yazi:'Reklam izle, 1 hamle geri al',alt:kal<=0?'Bu bölümdeki hakkını kullandın':Platform.odulHazir?'Bu bölümde '+kal+' kez':'Reklam yükleniyor',renk:'mor',kapali:kal<=0||!Platform.odulHazir,is:()=>odulluIzle('geri',{geri:1},()=>{R.reklamGeri++;geriAl()})});
 if(P.geri>0)Q.push({ikon:'geri',yazi:'Geri alma hakkını kullan',sag:P.geri+' adet',renk:'blue',is(){P.geri--;kaydet();geriAl()}});
 if(serbest())Q.push({ikon:'geri',yazi:'Hamleyi geri al',sag:'Ücretsiz',renk:'blue',is:geriAl});
 else Q.push({ikon:'altin',yazi:'Altınla geri al',sag:fiyatYazi(AYAR.fiyat.geriAl),renk:'sari',kapali:P.altin<AYAR.fiyat.geriAl,is(){if(harca(AYAR.fiyat.geriAl)){kaydet();geriAl()}}});return Q}
function geriSecenek(){secenekler('Geri alma','Geri alma hakkın kalmadı.',[...geriSecenekleri(),{ikon:'magaza',yazi:'Mağazadan al',renk:'blue',is:()=>magazaGit('yardim')},{yazi:'Vazgeç',renk:'gri',is(){closeDialog()}}])}
function ipucuBul(){const m=acikRenkler(S),sira=L.sira.find(id=>R.rack.some(r=>r.id===id)),alinir=[0,1,2,3].map(q=>onDeki(R.rack,q)).filter(o=>o&&Array.isArray(secim(S,R.rack,o,yuvaSay()))),yol=alinir.find(o=>o.id===sira||(o.chainGroupId!=null&&R.rack.some(x=>x.id===sira&&x.chainGroupId===o.chainGroupId)));
 const ihtiyac=c=>ulasilir(S,c)-S.tray.reduce((a,o)=>a+(o.c===c?o.n:0),0);if(yol&&m.has(yol.c))return yol;return alinir.filter(o=>m.has(o.c)&&ihtiyac(o.c)>0).sort((a,b)=>ihtiyac(b.c)-ihtiyac(a.c))[0]||(cekilebilir(S)?null:yol||alinir[0]||null)}
function ipucuGoster(o){hinted=o.id;closeDialog();renderRack();sfx.star(1);toast('Parlayan makaraya dokun')}
function hint(){if(R.bitti||R.tikali)return;const o=ipucuBul();if(!o){toast(cekilebilir(S)?'Makaraların ipi toplamasını bekle':'Bir hamle geri almayı dene');return}if(hinted===o.id){toast('Parlayan makaraya dokun');return}
 if(serbest())return ipucuGoster(o);if(P.ipucu>0){P.ipucu--;kaydet();ipucuGoster(o);renderStats();return}
 const kal=AYAR.reklam.ipucuBolumBasi-R.reklamIpucu;secenekler('İpucu','İpucu hakkın kalmadı.',[...(reklamBolumu(L.n)?[{ikon:'video',yazi:'Reklam izle, ipucu kazan',alt:kal<=0?'Bu bölümdeki hakkını kullandın':Platform.odulHazir?'':'Reklam yükleniyor',renk:'mor',kapali:kal<=0||!Platform.odulHazir,is:()=>odulluIzle('ipucu',{ipucu:1},()=>{R.reklamIpucu++;P.ipucu++;kaydet();closeDialog();hint()})}]:[]),{ikon:'altin',yazi:'Altınla ipucu al',sag:fiyatYazi(AYAR.fiyat.ipucu),renk:'sari',kapali:P.altin<AYAR.fiyat.ipucu,is(){if(harca(AYAR.fiyat.ipucu)){kaydet();ipucuGoster(ipucuBul()||o);renderStats()}}},{ikon:'magaza',yazi:'Mağazadan al',renk:'blue',is:()=>magazaGit('yardim')},{yazi:'Vazgeç',renk:'gri',is:closeDialog}])}
function yuvaAc(i){R.gecici[i-UCRETSIZ_YUVA]=true;R.ekYuva++;R.tikali=false;closeDialog();render();sfx.merge();toast('Yuva bu bölüm için açıldı')}
function yuvaPenceresi(i){if(!reklamBolumu(L.n)&&L.n<AYAR.reklam.baslangicBolum){sfx.no();toast(AYAR.reklam.baslangicBolum+'. bölümden itibaren açılabilir');return}const u=URUN['ek_yuva_'+(i-3)],f=Platform.fiyat(u.id);
 secenekler((i-3)+'. ekstra yuva','Reklam veya altınla açılan yuva yalnızca bu bölümde kalır.',[{ikon:'video',yazi:'Reklam izle ve aç',alt:Platform.odulHazir?'':'Reklam yükleniyor',renk:'mor',kapali:!Platform.odulHazir,is:()=>odulluIzle('yuva',{yuva:1},()=>yuvaAc(i))},{ikon:'altin',yazi:'Altınla aç',sag:fiyatYazi(AYAR.fiyat.yuva),renk:'sari',kapali:P.altin<AYAR.fiyat.yuva,is(){if(harca(AYAR.fiyat.yuva)){kaydet();yuvaAc(i)}}},{ikon:'yuva',yazi:'Kalıcı aç',alt:'Sonraki tüm bölümlerde açık',sag:f||'Şu an yok',kapali:!f,is:()=>satinAlBasla(u.id)},{yazi:'Vazgeç',renk:'gri',is(){closeDialog();pencereKapandi()}}])}
/* --- 2x hız: ilk 2 dakika hediye, sonra her reklam 1 dakika. Süre yalnızca oyun akarken azalır, istenince duraklatılır. --- */
const adimMs=()=>AYAR.hiz.adimMs/(P.hiz.acik?2:1);
const sureYazi=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let hizGor='';
function hizCiz(){const h=P.hiz,k=(h.acik?'A':h.kalan>0?'D':'R')+sureYazi(h.kalan);if(k===hizGor)return;hizGor=k;const b=$('hizBtn');b.className='hizBtn'+(h.acik?' acik':h.kalan>0?'':' bos');$('hizSure').textContent=h.kalan>0?sureYazi(h.kalan):'';b.setAttribute('aria-label',h.acik?'2x hız açık, kapat':h.kalan>0?'2x hızı aç':'Reklamla 2x hız aç')}
function hizBas(){const h=P.hiz;if(R.bitti)return;sfx.tap();if(h.acik){h.acik=false;kaydet();hizCiz();toast('2x durdu, kalan süren saklandı');return}
 if(h.kalan>0){h.acik=true;kaydet();hizCiz();return}
 if(!reklamBolumu(L.n)){toast(AYAR.reklam.baslangicBolum+'. bölümden itibaren reklamla açılır');return}
 secenekler('2x hız','İpler '+AYAR.hiz.reklamSn+' saniye boyunca iki kat hızlı sarılsın.',[{ikon:'video',yazi:'Reklam izle ve aç',alt:Platform.odulHazir?'':'Reklam yükleniyor',renk:'mor',kapali:!Platform.odulHazir,is:()=>odulluIzle('hiz',{hiz:1},()=>{h.kalan=P.hiz.kalan=AYAR.hiz.reklamSn;P.hiz.acik=true;kaydet();closeDialog();hizCiz();sfx.merge();pencereKapandi()})},{yazi:'Vazgeç',renk:'gri',is(){closeDialog();pencereKapandi()}}])}
function hizSay(ms){const h=P.hiz;if(!h.acik)return;h.kalan=Math.max(0,h.kalan-ms/1000);if(!h.kalan){h.acik=false;kaydet();toast('2x süresi bitti')}hizCiz()}
/* Kurtarma ekranı */
function kurtarma(){const Q=R.undoStack.length?geriSecenekleri():[],bos=[4,5].find(i=>!yuvaAcik(i));if(!serbest()&&bos!=null)Q.push({ikon:'yuva',yazi:'Ek makara yuvası aç',alt:'Reklam, altın veya kalıcı',is:()=>yuvaPenceresi(bos)});Q.push({ikon:'yenile',yazi:'Bölümü yeniden başlat',alt:'Her zaman ücretsiz',renk:'pink',is:restart});
 secenekler('Tezgâh tıkandı','Şu an sökülecek açık renk kalmadı. Nasıl devam edelim?',Q,'kurtarma')}
function pencereKapandi(){if(oyunda&&R&&R.tikali&&$('modal').hidden&&$('sayfa').hidden)kurtarma()}
function magazaGit(s){closeDialog();sayfaDonus='oyun';sayfaAc('magaza',s)}
function oyunaDon(){render();temaUygula();renderRack();mekanikVeyaBekle()}
function mekanikVeyaBekle(){if(R.tikali)kurtarma()}

function step(t,mesgul){const once=buzluIdler(),n=ilerle(S,mesgul,(o,j)=>{if(o.altin)R.altinMakara++;fx.done(o,j);dirty=true},()=>{dirty=true;sfx.star(0)});R.left-=n;R.kazan+=n*10;if(n)fx.gain(n,t);if(dirty)for(const id of once)if(!buzluIdler().includes(id))fx.buzKir(id);return n>0}
function checkStatus(){
 if(R.left===0&&!R.bitti){R.bitti=true;const yildiz=3-(R.ekYuva?1:0)-(R.undos?1:0);Istatistik.olay('win',yildiz,L.n);const biten=L.n,puan=P.puan+R.kazan,kazanc=bolumBitir(L,{puan,yildiz,birlesme:R.birlesme,altinMakara:R.altinMakara});render();fx.win();const resim=kucukResim(L,Math.floor(560/L.W)),LL=L;setTimeout(()=>{if(L===LL&&R.bitti)kazandin(biten,yildiz,kazanc,resim)},900);return}
 if(!R.tikali&&!R.bitti){const o=engelKaldir(S,R.rack,yuvaSay(),R.left);if(o){const ci=S.tray.includes(o);render();fx.buzKir(o.id);buzz(25);toast(ci?'Çok renkli makara renk değiştirdi':'Yol tıkanmasın diye makara açıldı!')}}
 if(!R.tikali&&!R.bitti&&tikandi(S,R.rack,yuvaSay(),R.left)){R.tikali=true;Istatistik.olay('tik','',L.n);const LL=L,r=R;setTimeout(()=>{if(L===LL&&R===r&&R.tikali&&oyunda&&$('modal').hidden&&$('sayfa').hidden){sfx.fail();buzz([40,60,40]);kurtarma()}},800)}}
function kazandin(biten,yildiz,kazanc,resim){let ikiye=false;const r=reklamBolumu(biten);
 dialog('<h2 class="cheer">'+[...'Harika!'].map((c,i)=>'<span style="animation-delay:'+i*.08+'s">'+c+'</span>').join('')+'</h2><div class="stars">'+[0,1,2].map(i=>star(i<yildiz)).join('')+'</div><img class="shot'+(L.nadir?' nadir':'')+'" alt="'+L.ad+'" src="'+resim+'"><p><b>'+L.ad+'</b> albüme eklendi'+(L.nadir?' · Nadir örgü!':'')+'</p><div class="odul">'+IK.altin+'<span id="kazanc">+'+kazanc+'</span></div>'+(r?'<button class="big mor" id="ikiKat"'+(Platform.odulHazir?'':' disabled')+'><span class="bi">'+IK.video+'</span>Reklam izle, ödülü ikiye katla</button>':'')+'<button class="big" id="next">Devam</button>','win');
 for(let i=0;i<yildiz;i++)setTimeout(()=>sfx.star(i),200+i*160);setTimeout(()=>sfx.coin(),800);
 if(r)$('ikiKat').onclick=()=>odulluIzle('ikikat',{coins:kazanc},()=>{if(ikiye)return;ikiye=true;ekle({altin:kazanc});kaydet();sfx.coin();if($('ikiKat')){$('ikiKat').disabled=true;$('ikiKat').dataset.bitti=1;$('kazanc').textContent='+'+kazanc*2}});
 $('next').onclick=()=>{sfx.tap();$('next').disabled=true;sonrakiBolum(biten)}}
/* Geçiş reklamı yalnızca burada, sonuç ekranından sonra çıkar. Yüklenmediyse akış aynen sürer. */
function sonrakiBolum(biten){fx.reset();if(gecisGerekli(biten)&&Platform.gecisHazir){Platform.gecisGoster(ok=>{if(ok){Istatistik.olay('adauto','',biten);P.sonGecis=Date.now();kaydet()}closeDialog();evGit()});return}closeDialog();bolumeBasla()}
function bolumeBasla(){oyunda=true;$('sayfa').hidden=true;sayfa='';init(P.level);if(P.level>=AYAR.reklam.baslangicBolum-1)Platform.reklamBaslat();if(!P.tanitim.includes('temel'))tutorial();else mekanikTanit();}
function oyunuAc(){if(R&&!R.bitti&&L.n===P.level){oyunda=true;$('sayfa').hidden=true;sayfa='';render();temaUygula();pencereKapandi();return}bolumeBasla()}
function evGit(){oyunda=false;sayfaAc('ev');if(girisDurumu().hazir&&P.level>1&&$('modal').hidden)girisPenceresi()}

/* ================= Oyun ekranı ================= */
function renderTray(){let s='',j=0;for(let i=0;i<TOPLAM_YUVA;i++){if(!yuvaAcik(i)){s+='<button class="slot locked" data-kilit="'+i+'" aria-label="Kilitli yuva '+(i-3)+'">'+IK.kilit+(reklamBolumu(L.n)?'<span class="vid">'+IK.video+'</span>':'')+'</button>';continue}const o=S.tray[j++];s+='<div class="slot'+(o?' active':'')+(i>=UCRETSIZ_YUVA?' ek':'')+'"'+(o?' role="img" aria-label="'+label(o)+'"':'')+'></div>'}
 $('tray').innerHTML=s;$('tray').querySelectorAll('[data-kilit]').forEach(b=>b.onclick=()=>{sfx.tap();yuvaPenceresi(Number(b.dataset.kilit))});$('tray').classList[S.tray.length>=yuvaSay()&&!cekilebilir(S)?'add':'remove']('warn')}
const label=o=>renkAdi(L.palette[o.c])+(o.next?' ve '+renkAdi(L.palette[o.next.c]):'')+', '+(o.n+(o.next?o.next.n:0))+' ilmek'+(o.altin?', altın makara':'');
const rackEls=new Map();let exposeKey='';
const acikKey=()=>[...acikRenkler(S)].sort().join()+'|'+S.done;
function renderRack(){const ex=acikRenkler(S),pos=[0,0,0,0],gor=new Set();exposeKey=acikKey();
 for(const o of R.rack){const i=pos[o.q]++;gor.add(o.id);const on=i===0,buz=o.buz&&S.done<o.buz?o.buz-S.done:0,kilit=o.kilit!=null&&kalanRenk(S,o.kilit)?o.kilit:null,giz=o.gizli&&!on;let b=rackEls.get(o.id);
  if(!b){b=document.createElement('button');b.type='button';b.dataset.id=o.id;b.innerHTML='<img alt="">'+(o.chainGroupId!=null?'<img class="zn" alt="">':'')+'<span class="num"></span>';b.onclick=()=>select(o.id);rackEls.set(o.id,b);$('rack').appendChild(b)}
  const im=b.querySelector('img'),src=sprite(o,on,buz,kilit);if(im&&im.src!==src)im.src=src;const zn=b.querySelector('.zn');if(zn&&o.chainGroupId!=null){const u=zincirSprite(on,zincirRengi(o));if(zn.src!==u)zn.src=u;b.style.setProperty('--zr',zincirRengi(o))}const nu=b.querySelector('.num');if(nu){nu.textContent=giz?'?':buz?buz:o.n+(o.next?o.next.n:0);nu.className='num'+(buz?' buz':'')+(kilit!=null?' kl':'')}
  b.className='spool'+(on?' front':'')+(ex.has(o.c)&&!buz&&kilit===null&&on?' match':'')+(hinted===o.id||(o.chainGroupId!=null&&R.rack.some(x=>x.id===hinted&&x.chainGroupId===o.chainGroupId))?' hinted':'')+(o.chainGroupId!=null?' zincirli':'')+(vurgu!=null&&o.chainGroupId===vurgu?' vurgu':'');b.style.transform='translate('+o.q*100+'%,'+(i?92+(i-1)*62:0)+'px)';b.disabled=!on&&o.chainGroupId==null;b.setAttribute('aria-label',giz?'Gizli makara':label(o)+(buz?', buzlu':'')+(kilit!==null?', kilitli':'')+(o.chainGroupId!=null?', zincirli':'')+(i?', sırada '+(i+1):''))}
 for(const[id,b]of rackEls)if(!gor.has(id)){b.remove();rackEls.delete(id)}}
let shownScore=-1;
function renderStats(){const pct=Math.floor((L.TOTAL-R.left)*100/L.TOTAL),sc=R.bitti?P.puan:P.puan+R.kazan;$('level').textContent='Bölüm '+L.n;$('progress').style.width=pct+'%';$('progress').parentElement.setAttribute('aria-valuenow',pct);if(sc!==shownScore){shownScore=sc;$('scoreNum').textContent=say(sc)}$('undo').disabled=!R.undoStack.length||R.bitti;$('undoN').textContent=serbest()?'∞':P.geri;$('hintN').textContent=serbest()?'∞':P.ipucu;$('altinNum').textContent=say(P.altin)}
function render(){dirty=false;hizCiz();renderTray();renderRack();renderStats();fx.measure()}

function loop(t){requestAnimationFrame(loop);const dt=Math.min(80,Math.max(1,t-lastTime||16));lastTime=t;if(!oyunda||!L||!$('sayfa').hidden)return;
 if(!$('modal').hidden)accum=0;else if(!R.bitti&&!R.tikali){hizSay(dt);accum+=dt;let d=false;const A=adimMs();while(accum>=A){accum-=A;if(step(t,fx.busy))d=true}
  if(dirty)render();if(d){renderStats();if(acikKey()!==exposeKey)renderRack();checkStatus();if(t-lastSave>1500){lastSave=t;if(P.hiz.acik)kaydet()}}else checkStatus()}
 drawLoom(t,dt);Zincir.ciz(t,dt);fx.draw(t,dt)}

/* ================= Başlangıç ================= */
$('undoI').innerHTML=IK.geri;$('hintI').innerHTML=IK.ipucu;$('settings').innerHTML=IK.ayar;$('altinBtn').insertAdjacentHTML('afterbegin',IK.altin);
$('undo').onclick=()=>geriTus();$('hint').onclick=()=>hint();$('settings').onclick=()=>{if(!R.bitti){sfx.tap();menu(false)}};$('hizVid').innerHTML=IK.video;$('hizBtn').onclick=hizBas;$('altinBtn').onclick=()=>{if(!R.bitti){sfx.tap();magazaGit('altin')}};
Platform.degisti=()=>{temaUygula();if(!$('sayfa').hidden)sayfaYenile();else if(oyunda&&L){render();if(!$('modal').hidden&&$('modal').className.includes('kurtarma')&&R.tikali)kurtarma();const k=document.querySelector('#ikiKat');if(k&&!k.dataset.bitti)k.disabled=!Platform.odulHazir}};
Istatistik.hediye=t=>{Platform.degisti();sfx.win();toast('Hediyen geldi: '+[t.altin>0&&'+'+say(t.altin)+' altın',t.geri>0&&'+'+t.geri+' geri alma',t.ipucu>0&&'+'+t.ipucu+' ipucu'].filter(Boolean).join(', '))};
Platform.satin=u=>{Istatistik.olay('satin',u.ad);sfx.win();toast(u.ad+' hesabına eklendi');if(R&&R.tikali&&(u.hak||[]).some(h=>h.startsWith('yuva')))R.tikali=false};
Platform.mesaj=m=>toast(m);
// Android geri tuşu
window.onAndroidBack=()=>{if(!$('modal').hidden){if(!P.yas||(R&&R.bitti&&oyunda))return true;closeDialog();if(oyunda&&$('sayfa').hidden)pencereKapandi();return true}if(!$('sayfa').hidden){if(sayfa==='ev')return false;sayfaKapat();return true}if(oyunda&&!R.bitti){menu(false)}return true};
document.addEventListener('visibilitychange',()=>{sfx.pause(document.hidden);if(document.hidden){Istatistik.uyu();kaydet()}else{Istatistik.uyan();Platform.dondu();gunYenile();if(sayfa==='ev')sayfaYenile()}});window.addEventListener('pagehide',()=>kaydet());window.addEventListener('resize',()=>{if(L)fx.measure()});document.fonts?.ready.then(()=>{if(L)fx.measure()});
profilYukle();DEPO.yaz('bolum','');temaUygula();requestAnimationFrame(loop);Platform.magazaBaslat();
if(P.level>=AYAR.reklam.baslangicBolum-1&&P.yas)Platform.reklamBaslat();
/* Açılış ekranı: yazı tipi, ana ekran ve görseller hazır olunca kapanır; görünmesi için en az 1,6 sn kalır. */
(()=>{const g=$('giris'),b=$('girisBar'),t0=now();let hazir=false,bitti=false;const kapat=()=>{if(bitti)return;bitti=true;g.classList.add('bitti');setTimeout(()=>g.remove(),500)};
 Promise.all([document.fonts?document.fonts.ready:0,new Promise(r=>window.addEventListener('load',r))]).then(()=>hazir=true);
 const adim=()=>{if(bitti)return;const a=Math.min(1,(now()-t0)/1600),k=hazir?a*a*(3-2*a):Math.min(.9,a);b.style.transform='translateX('+(k*100-100)+'%)';if(k>=1)setTimeout(kapat,160);else requestAnimationFrame(adim)};requestAnimationFrame(adim);setTimeout(kapat,6000)})();
if(!document.hidden)Istatistik.uyan();
sayfaAc('ev');if(!P.yas)yasSor(()=>{Istatistik.uyan();if(P.level>=AYAR.reklam.baslangicBolum-1)Platform.reklamBaslat();if(P.level===1)oyunuAc();else evGit()});else if(girisDurumu().hazir&&P.level>1)girisPenceresi();
if(/[?&]test=1/.test(location.search)&&!window.Android)window.TEST={hizSay,hizBas,adimMs,init,select,geriAl,step,checkStatus,yuvaAc,kurtarma,bolumeBasla,sonrakiBolum,get L(){return L},get S(){return S},get R(){return R},get P(){return P},yuvaSay};
