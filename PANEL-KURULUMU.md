# Yönetim paneli kurulumu

Panel `docs/admin` klasöründe, oyuncu bilgisi senin ücretsiz Firebase projendedir. Bus Puzzle projesini **kullanma**, ayrı proje aç: kurallar farklıdır.

## 1. Firebase
1. [Firebase Console](https://console.firebase.google.com) > **Proje ekle** > ad: `iplik-atolyesi`. Google Analytics gerekmez.
2. **Authentication** > Başla > Sign-in method: **Anonim** ve **Google** seçeneklerini aç.
3. Authentication > Settings > **Authorized domains** > `feritbycn.github.io` ekle.
4. **Firestore Database** > Veritabanı oluştur > üretim modu > konum: `eur3` ya da `europe-west`.
5. Firestore > **Rules**: `firebase/firestore.rules` dosyasının tamamını yapıştır, `ADMIN_EPOSTA` yerine panele gireceğin Gmail adresini yaz, **Yayınla**. E-postanı GitHub'daki dosyaya yazma, yalnızca Firebase'de değiştir.
6. Proje ayarları > Uygulamaların > **Web (</>)** > ad ver > çıkan `firebaseConfig` içindeki `apiKey`, `authDomain`, `projectId`, `appId` değerlerini al. Bunlar gizli değildir.

## 2. Oyun ve panel
- `docs/admin/config.js`: dört değer
- `app/src/main/assets/js/istatistik.js`: `apiKey` ve `projectId`

## 3. Paneli yayına alma
GitHub > `ip` deposu > Settings > **Pages** > Branch: `main`, klasör: `/docs` > Save. Adres: `https://feritbycn.github.io/ip/admin/`

## Toplanan bilgi
Rastgele "Oyuncu1234" adı ve anonim kimlik, bölüm, altın, yıldız, geri alma ve ipucu sayısı, izlenen reklam sayısı ve nedeni, son 30 oyun hareketi, son görülme zamanı, oyun sürümü. Gerçek ad, yaş, konum ve reklam kimliği gönderilmez. Oyuncu bunu Ayarlar'dan kapatabilir, kapatınca kaydı silinir.

Bunu gizlilik politikanda ve Play Console > Veri güvenliği formunda belirt ("Uygulama etkinliği" ve "Cihaz veya diğer kimlikler", amaç: analiz ve uygulama işlevi).

## Ücretsiz kota
Oyun açıkken iki dakikada bir bildirim gider. Firebase'in ücretsiz günlük yazma kotası dolarsa oyun etkilenmez, panel ertesi güne kadar güncellenmez.
