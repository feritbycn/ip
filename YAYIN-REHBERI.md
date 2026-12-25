# Yayın rehberi

Proje çalışır durumda gelir: Google **test reklamlarını** gösterir, mağaza ise lisans anahtarın girilene kadar kapalıdır. Yayından önce aşağıdakileri tamamla.

## 1. AdMob
1. [AdMob](https://admob.google.com)'da Android uygulaması ekle, bir **Ödüllü** ve bir **Geçiş** reklam birimi oluştur.
2. Üç kimliği `oyun.properties` dosyasına yaz (`admob.uygulama`, `admob.odullu`, `admob.gecis`).
3. Avrupa'daki yetişkinler için AdMob > Gizlilik ve mesajlaşma bölümünden onay mesajı yayımla.

Kendi reklamlarına dokunma. Denemek için debug sürümünü kullan, o her zaman test reklamı gösterir.

## 2. Google Play satın alma
1. AAB dosyasını Play Console'da **dahili test** kanalına yükle ve ödeme profilini tamamla.
2. Para kazanma kurulumu > Lisanslama bölümündeki anahtarı `play.lisans=` satırına yaz.
3. **Tek seferlik ürün** olarak şu kimlikleri oluştur. Fiyatı orada belirlersin, oyun Play'den okur.

| Kimlik | Ürün | Tür |
|---|---|---|
| `reklamsiz_oyun` | Reklamsız Oyun | kalıcı |
| `ek_yuva_1`, `ek_yuva_2` | Ekstra yuvalar | kalıcı |
| `ek_yuva_ikili` | İki Yuva Paketi | kalıcı |
| `baslangic_paketi` | Başlangıç Paketi | kalıcı |
| `avantaj_paketi` | Avantaj Paketi | tekrar alınabilir |
| `mega_paket`, `vip_paketi` | Mega, VIP | kalıcı |
| `altin_kucuk`, `altin_orta`, `altin_buyuk` | Altın | tekrar alınabilir |
| `geri_alma_10`, `geri_alma_30` | Geri alma | tekrar alınabilir |
| `ipucu_10`, `ipucu_30` | İpucu | tekrar alınabilir |
| `makara_paketi`, `tema_paketi` | Görünümler | kalıcı |

4. Mağaza sayfası simgesi hazır: `magaza/simge-512.png`.
5. Lisans test kullanıcısı ekle ve şunları dene: satın alma, iptal, bekleyen ödeme, uygulamayı silip geri yükleme, iade.

**Güvenlik:** Play imzası telefonda doğrulanır ve her işlem bir kez ödül verir. Bu, sunucusuz bir oyun için olağan korumadır ama kırılmış telefonlara karşı kesin değildir. En yüksek güvenlik için satın alma jetonunu kendi sunucundan Play Developer API ile doğrulatmak gerekir.

## 3. İmza anahtarı
`signing/test.keystore` herkese açık test anahtarıdır, mağazaya onunla yükleme. Kendi anahtarını oluştur ve GitHub > Settings > Secrets > Actions bölümüne ekle: `RELEASE_KEYSTORE_BASE64`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`.

## 4. Çocuklar ve gizlilik
- Oyun ilk açılışta tarafsız biçimde doğum yılını sorar; yalnızca yaş grubunu telefonda saklar.
- Hiç kimseye kişiselleştirilmiş reklam istenmez, reklam içeriği en fazla **G** düzeyindedir, reklam kimliği izni kaldırılmıştır.
- Çocuk grubunda her satın alma ve yaş değişikliği öncesinde ebeveyn sorusu çıkar.
- Play Console'da sana kalanlar: gizlilik politikası adresi, hedef kitle, içerik derecelendirmesi, veri güvenliği formu, "reklam içerir" beyanı.
- Hedef kitlende çocuklar varsa, yükleyeceğin gün AdMob sürümünün (25.4.0) Google Play Aileler onaylı SDK listesinde olduğunu kontrol et.

## 5. Yönetim ayarları
`ayarlar/oyun-ayarlari.json` dosyası reklam sıklığını, ödülleri, altın fiyatlarını ve ip hızını belirler (`hiz.adimMs`: büyüdükçe yavaşlar). `main` dalında değiştirdiğinde oyun yeni değerleri bir sonraki açılışta alır, güncelleme yayınlamak gerekmez. Güvenli sınırlar oyundadır: ilk 5 bölümde reklam açılamaz, iki geçiş reklamının arası 60 saniyenin altına inemez.
