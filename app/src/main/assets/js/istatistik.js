'use strict';
/* ================= Yönetim paneli bildirimi =================
   Yalnızca anonim oyun bilgisi gönderilir: rastgele "Oyuncu1234" adı, bölüm, altın, haklar, reklam sayıları, son hareketler.
   Gerçek ad, yaş, konum, telefon ya da reklam kimliği gönderilmez. Ayarlardan kapatılınca sunucudaki kayıt da silinir.
   Aşağıdaki iki değer boşken hiçbir bağlantı kurulmaz (bkz. PANEL-KURULUMU.md). Bunlar gizli değildir. */
const FIREBASE={apiKey:'',projectId:''};
const SURUM='3.8';
const Istatistik=(()=>{const ARALIK=120000,EN_AZ=15000,KOK='https://firestore.googleapis.com/v1/',KIM='https://identitytoolkit.googleapis.com/v1/accounts:';
 let kimlik=null,jeton='',bitis=0,sira=Promise.resolve(),son=0,sonLog=0,uyanik=false,saat=0,hediyeSayac=0;
 const acik=()=>!!(FIREBASE.apiKey&&FIREBASE.projectId&&P.yas&&P.ayar.istatistik);
 const oku=()=>{if(!kimlik){try{kimlik=JSON.parse(DEPO.al('kimlik')||'{}')||{}}catch(e){kimlik={}}}return kimlik},yaz=k=>{kimlik=k;DEPO.yaz('kimlik',JSON.stringify(k))};
 const anahtar='?key='+encodeURIComponent(FIREBASE.apiKey),yol=p=>'projects/'+FIREBASE.projectId+'/databases/(default)/documents'+(p?'/'+p:'');
 const iste=(m,u,b,t)=>Platform.ag(m,u,b?JSON.stringify(b):'',t||'').then(r=>{let j={};try{j=JSON.parse(r.govde||'{}')}catch(e){}return{ok:r.durum>=200&&r.durum<300,durum:r.durum,j}});
 async function jetonAl(){if(jeton&&Date.now()<bitis)return jeton;const k=oku();if(k.yenile){const r=await iste('POST','https://securetoken.googleapis.com/v1/token'+anahtar,{grant_type:'refresh_token',refresh_token:k.yenile});if(r.ok){yaz({...k,yenile:r.j.refresh_token});return kur(r.j.id_token,r.j.expires_in)}
   if(!/USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|TOKEN_EXPIRED/.test(r.j?.error?.message||''))return'';yaz({ad:k.ad})}
  const r=await iste('POST',KIM+'signUp'+anahtar,{returnSecureToken:true});if(!r.ok||!r.j.localId)return'';yaz({ad:oku().ad||'Oyuncu'+(1000+Math.floor(Math.random()*9000)),uid:r.j.localId,yenile:r.j.refreshToken,var:false});return kur(r.j.idToken,r.j.expiresIn)}
 const kur=(t,sn)=>{jeton=t;bitis=Date.now()+(Number(sn)-300)*1000;return t};
 const tam=v=>({integerValue:String(Math.max(0,Math.round(v)||0))}),harita=o=>({mapValue:{fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,tam(v)]))}});
 function kayit(yeni,online){const k=oku(),f={name:{stringValue:k.ad},level:tam(P.level),coins:tam(P.altin),stars:tam(P.istat.yildiz),powerups:harita({geri:P.geri,ipucu:P.ipucu}),ads:tam(P.izleme.n),adBy:harita(P.izleme.by),
   log:{arrayValue:{values:P.log.slice(-30).map(x=>({mapValue:{fields:{t:tam(x.t),k:{stringValue:x.k},p:{stringValue:x.p},v:tam(x.v)}}}))}},online:{booleanValue:online},ver:{stringValue:SURUM}},z=fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'});
  return{writes:[{update:{name:yol('players/'+k.uid),fields:f},updateMask:{fieldPaths:Object.keys(f)},updateTransforms:yeni?[z('lastSeen'),z('created')]:[z('lastSeen')],currentDocument:{exists:!yeni}}]}}
 const sayi=v=>v&&v.integerValue!==undefined?Math.trunc(Number(v.integerValue))||0:0;
 /* Panelden gönderilen hediye: önce kaydedilir, sonra sunucudan silinir; aynı hediye iki kez verilmez. */
 async function hediyeler(t){const r=await iste('GET',KOK+yol('players/'+oku().uid+'/grants')+'?pageSize=20','',t);if(!r.ok)return;const top={altin:0,geri:0,ipucu:0};
  for(const d of r.j.documents||[]){const id=d.name.split('/').pop(),f=d.fields||{},pw=f.powerups?.mapValue?.fields||{};if(!P.hediye.includes(id)){const v={altin:sayi(f.coins),geri:sayi(pw.geri),ipucu:sayi(pw.ipucu)};for(const k in v){const once=P[k];P[k]=Math.max(0,P[k]+v[k]);top[k]+=P[k]-once}P.hediye.push(id);if(P.hediye.length>100)P.hediye.shift();kaydet()}await iste('DELETE',KOK+d.name,'',t)}
  if(Object.values(top).some(v=>v>0))api.hediye(top);else if(Object.values(top).some(Boolean))Platform.degisti()}
 async function bildir(online){if(!acik())return false;const t=await jetonAl();if(!t)return false;if(online&&oku().var&&hediyeSayac++%3===0)await hediyeler(t);
  const u=KOK+yol('')+':commit',l=P.log.length?P.log[P.log.length-1].t:0,yeni=!oku().var;let r=await iste('POST',u,kayit(yeni,online),t);if(!r.ok&&[400,403,404,409].includes(r.durum))r=await iste('POST',u,kayit(!yeni,online),t);if(!r.ok)return false;if(yeni)yaz({...oku(),var:true});son=Date.now();sonLog=l;return true}
 const kuyruk=o=>(sira=sira.then(()=>bildir(o)).catch(()=>false));
 const api={hediye:()=>{},acik,bekle:()=>sira,
  uyan(){if(uyanik||!acik())return;uyanik=true;hediyeSayac=0;kuyruk(true);clearInterval(saat);saat=setInterval(()=>{const g=Date.now()-son,l=P.log.length?P.log[P.log.length-1].t:0;if(g>=(l!==sonLog?EN_AZ:ARALIK))kuyruk(true)},5000)},
  uyu(){if(!uyanik)return;uyanik=false;clearInterval(saat);if(acik())kuyruk(false)},
  olay(k,p='',v=0){P.log.push({t:Date.now(),k,p:String(p).slice(0,30),v});if(P.log.length>30)P.log.shift()},
  /* ne: neden izlendi; kazanc: {coins, geri, ipucu, yuva, hiz} */
  reklam(ne,kazanc={}){P.izleme.n++;const b=P.izleme.by;b[ne]=(b[ne]||0)+1;for(const k in kazanc)b['got-'+k]=(b['got-'+k]||0)+kazanc[k];api.olay('ad',ne,kazanc.coins||0);kaydet()},
  kapat(){P.ayar.istatistik=false;kaydet();uyanik=false;clearInterval(saat);sira=sira.then(async()=>{const k=oku();if(!k.uid)return;const t=await jetonAl();if(t&&(await iste('DELETE',KOK+yol('players/'+k.uid),'',t)).ok)yaz({...k,var:false})}).catch(()=>{});return sira},
  ac(){P.ayar.istatistik=true;kaydet();api.uyan()}};
 return api})();
