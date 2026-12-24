# İplik Atölyesi 2.0

Dikey ekranlı, çevrimdışı ip sökme bulmacası (Android).

## İndir
- [APK (telefona kur)](https://github.com/feritbycn/ip/releases/latest/download/Iplik-Atolyesi.apk)
- [AAB (Google Play için)](https://github.com/feritbycn/ip/releases/latest/download/Iplik-Atolyesi.aab)

![Oyun ekranı](docs/ekran.png)

## Oynanış
1. Dört kuyruğun önündeki makaralardan, örgünün altında görünen renkte olanı seç.
2. Makara o rengin ipini söküp sarar, örgü aşağı kayar. Dolan makara yuvasını boşaltır.
3. Aynı renk ve seviyeden üç makara birleşir ve ipi daha hızlı toplar (+100).
4. Tezgâhı tıkamadan tüm örgüyü sök. Takılırsan geri al, ipucu veya ek yuva kullan.

80 × 72 ilmeklik on desen, artan bölüm numaralarında yeni makara dağılımlarıyla tekrar gelir. Her bölüm üretilirken beş yuvayla baştan sona çözülerek doğrulanır.

## Geliştirme
Oyunun tamamı `app/src/main/assets/index.html` içindedir; tarayıcıda da açılır.

- Mekanik testi: `node tests/mechanics.test.cjs`
- Derleme: JDK 17, Android SDK 36, Gradle 8.13 ile `gradle assembleRelease bundleRelease`
- `main` dalına her gönderimde GitHub Actions APK ve AAB derleyip Releases sayfasına koyar.

## Google Play öncesi: kendi imza anahtarın
`signing/test.keystore` herkese açık bir **test** anahtarıdır. Mağazaya yüklemeden önce kendi anahtarını oluştur ve şu Actions gizli değişkenlerini tanımla:
`RELEASE_KEYSTORE_BASE64`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`.
Anahtar değişince test sürümünü telefondan kaldırıp yeniden kurmak gerekir.

Yazı tipi: Baloo 2, SIL Open Font License 1.1 (`FONT-LICENSE.txt`).
