# İplik Atölyesi 3.6

Dikey ekranlı ip sökme bulmacası (Android). İnternetsiz oynanır; reklam ve mağaza internet ister.

## İndir
- [APK (telefona kur)](https://github.com/feritbycn/ip/releases/latest/download/Iplik-Atolyesi.apk)
- [AAB (Google Play için)](https://github.com/feritbycn/ip/releases/latest/download/Iplik-Atolyesi.aab)

![Oyun ekranı](docs/ekran.png)

## Oynanış
1. Dört kuyruğun önündeki makaralardan, örgünün altında görünen renkte olanı seç.
2. Makara o rengin ipini söküp sarar. Dolan makara yuvasını boşaltır.
3. Aynı renkten üç makara birleşir ve ipi daha hızlı toplar.
4. Dört yuvayı tıkamadan tüm örgüyü sök.

14 kategoride 59 özgün desen, üçer renk çeşidiyle. Zorluk bölüm bölüm artar (bkz. `zorluk.js` ve `araclar/zorluk-uret.cjs`); altın, gizli, buzlu, çok renkli, zincirli ve kilitli makaralar ile dolaşık iplikler 8. bölümden başlayarak sırayla açılır.

## Proje düzeni
| Yer | İçerik |
|---|---|
| `app/src/main/assets/js/desenler.js` | Desenler |
| `.../motor.js` | Bölüm üretimi, zorluk, çözülebilirlik |
| `.../profil.js` | Altın, ürünler, görevler, albüm, kayıt |
| `.../platform.js` + `java/.../Reklam.java`, `Magaza.java` | AdMob ve Play Billing |
| `.../cizim.js`, `arayuz.js`, `oyun.js` | Çizim, ekranlar, oyun akışı |
| `oyun.properties` | Reklam kimlikleri ve lisans anahtarı |
| `ayarlar/oyun-ayarlari.json` | Uzaktan yönetim ayarları |

**Yayından önce [YAYIN-REHBERI.md](YAYIN-REHBERI.md) adımlarını tamamla.**

## Yönetim paneli
Oyuncu, reklam ve bölüm istatistikleri için bkz. [PANEL-KURULUMU.md](PANEL-KURULUMU.md).

## Geliştirme
- Android Studio'da klasörü aç ve çalıştır. Komutla: `./gradlew assembleRelease bundleRelease` (JDK 17, SDK 36).
- Testler: `node tests/motor.test.cjs`, `ekonomi.test.cjs`, `oyun.test.cjs`
- Tarayıcıda deneme: `app/src/main/assets/index.html?sim=1` (sahte reklam ve satın alma)
- GitHub Actions testleri çalıştırır, APK ve AAB üretir ve emülatörde dener. `main` dalı Releases sayfasını günceller.

## Google Play öncesi: kendi imza anahtarın
`signing/test.keystore` herkese açık bir **test** anahtarıdır. Mağazaya yüklemeden önce kendi anahtarını oluştur ve şu Actions gizli değişkenlerini tanımla:
`RELEASE_KEYSTORE_BASE64`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`.
Anahtar değişince test sürümünü telefondan kaldırıp yeniden kurmak gerekir.

Yazı tipi: Baloo 2, SIL Open Font License 1.1 (`FONT-LICENSE.txt`).
