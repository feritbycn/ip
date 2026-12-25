// Gerçek APK'yı emülatörde açar; WebView hata ayıklama kapısından oyunu sürer. (GitHub Actions'ta çalışır.)
import{execSync as calis}from'node:child_process';import{mkdirSync,writeFileSync}from'node:fs';import assert from'node:assert/strict';
const PK='com.ipatolyesi.game',bekle=ms=>new Promise(r=>setTimeout(r,ms)),adb=(s,o={})=>calis('adb '+s,{maxBuffer:5e7,...o});mkdirSync('cihaz',{recursive:true});
const cek=ad=>writeFileSync('cihaz/'+ad+'.png',adb('exec-out screencap -p'));
let soket,no=0;const bek=new Map();
async function baglan(){for(let i=0;i<40;i++){try{const pid=adb('shell pidof '+PK).toString().trim();adb('forward tcp:9222 localabstract:webview_devtools_remote_'+pid,{stdio:'pipe'});const l=await(await fetch('http://127.0.0.1:9222/json')).json(),h=l.find(x=>x.url.includes('android_asset'));if(h){soket=new WebSocket(h.webSocketDebuggerUrl);await new Promise((a,b)=>{soket.onopen=a;soket.onerror=b});soket.onmessage=m=>{const v=JSON.parse(m.data);bek.get(v.id)?.(v)};return}}catch(e){}await bekle(1500)}throw Error('WebView bulunamadı')}
const js=s=>new Promise((a,b)=>{const id=++no;bek.set(id,v=>{bek.delete(id);v.result?.exceptionDetails?b(Error(v.result.exceptionDetails.exception?.description||'js')):a(v.result.result.value)});soket.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:s,returnByValue:true,awaitPromise:true}}))});
const kadar=async(s,sn,ad)=>{for(let i=0;i<sn;i++){if(await js(s))return true;await bekle(1000)}console.log('ZAMAN AŞIMI: '+ad);return false};
const ustte=()=>adb('shell dumpsys activity activities').toString().match(/(?:topResumedActivity|mResumedActivity).*?\s(\S+\/\S+)/)?.[1]||'';
const ac=async()=>{adb('shell am start -W -n '+PK+'/.MainActivity');await bekle(5000);await baglan();await kadar("typeof P==='object'&&!!P",20,'yükleme')};
try{
 adb('install -r app-debug.apk');adb('shell settings put secure immersive_mode_confirmations confirmed');await ac();cek('1-ilk-acilis');
 assert.equal(await js('!!window.Android'),true);assert.match(await js("document.getElementById('modalContent').textContent"),/doğum/);
 await js("(()=>{const y=document.getElementById('yil');y.value='1990';y.onchange();document.getElementById('yasTamam').onclick()})()");await bekle(1000);assert.equal(await js('P.yas'),'yetiskin');assert.equal(await js('L.n'),1);await js("document.getElementById('start').onclick()");await bekle(1800);await js('select(L.sira[0])');await bekle(1500);cek('2-bolum-1');assert.ok(await js('R.left<L.TOTAL'));
 // Kayıt: süreç öldürülüp açılır
 await js("P.level=9;P.altin=777;P.sonGecis=0;P.tanitim=['temel',...MEKANIK.map(m=>m.id)];P.giris.alindi='9999-01-01';kaydet();R=null");adb('shell am force-stop '+PK);await bekle(1000);await ac();assert.equal(await js('P.altin'),777,'kalıcı kayıt');cek('3-ana-ekran');
 await js('oyunuAc()');await bekle(2500);cek('4-bolum-9');
 const hazir=await kadar('Platform.odulHazir&&Platform.gecisHazir',90,'test reklamı yükleme');console.log('Reklam hazır:',hazir);
 if(hazir){ // ödüllü: erken kapatılırsa ödül yok
  await js("yuvaPenceresi(4);document.querySelector('#modalContent .sec').onclick()");await bekle(5000);cek('5-odullu-reklam');console.log('Üstteki ekran:',ustte());assert.match(ustte(),/AdActivity/);assert.equal(await js('yuvaSay()'),4,'reklam bitmeden ödül verilmez');
  await bekle(35000);cek('6-odullu-son');adb('shell input keyevent 4');await bekle(3000);if(/AdActivity/.test(ustte())){adb('shell input tap 1000 150');await bekle(3000)}cek('7-odul-sonrasi');console.log('Yuva sayısı:',await js('yuvaSay()'),ustte());
  if(/AdActivity/.test(ustte())){adb('shell am force-stop '+PK);await bekle(1000);await ac();await js('oyunuAc()');await kadar('Platform.gecisHazir',90,'geçiş')}
  else await kadar('Platform.gecisHazir',60,'geçiş')}
 await js("closeDialog();(()=>{let k=0;while(!R.bitti&&k++<400){const i=L.sira.find(i=>R.rack.some(r=>r.id===i));if(i!=null)select(i);let j=0;while(step(performance.now())&&j++<5000);checkStatus()}})()");assert.equal(await js('P.level'),10);await bekle(4000);cek('8-kazandin');
 const g=await js('gecisGerekli(9)&&Platform.gecisHazir');await js("document.getElementById('next').onclick()");await bekle(5000);cek('9-gecis');console.log('Geçiş beklendi:',g,ustte());if(g){assert.match(ustte(),/AdActivity/);for(const[x,y]of[[0,0],[1000,150],[80,150],[1000,220],[80,220],[1010,90]]){await bekle(3500);if(!/AdActivity/.test(ustte()))break;x?adb('shell input tap '+x+' '+y):adb('shell input keyevent 4')}await bekle(2500);cek('10-gecis-sonrasi');const kapandi=!/AdActivity/.test(ustte());console.log('Geçiş kapandı:',kapandi);if(kapandi){assert.equal(await js('P.sonGecis>0&&!oyunda&&P.level===10'),true,'reklam sonrası akış');await js('oyunuAc()');await bekle(2500);assert.equal(await js('L.n'),10);assert.equal(await js('gecisGerekli(12)'),false);console.log('Reklam sonrası 10. bölüm açıldı')}}
 console.log('Mağaza:',await js('Platform.magaza'));if(!/AdActivity/.test(ustte())){await js("closeDialog();sayfaAc('magaza')");await bekle(1200);cek('11-magaza')}
 console.log('Ekran:',await js("JSON.stringify({w:innerWidth,h:innerHeight,yazi:document.fonts.check('800 20px \"Baloo 2\"'),surum:navigator.userAgent.match(/Chrome\\/\\d+/)?.[0]})"));const log=adb('logcat -d').toString();writeFileSync('cihaz/logcat.txt',log);assert.ok(!new RegExp('FATAL EXCEPTION[\\s\\S]{0,300}'+PK).test(log),'çökme');console.log('PASS cihaz');process.exit(0)
}catch(e){console.error(e);try{cek('hata');writeFileSync('cihaz/logcat.txt',adb('logcat -d'))}catch(_){}process.exit(1)}
