package com.ipatolyesi.game;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import com.google.ads.mediation.admob.AdMobAdapter;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AgeRestrictedTreatment;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import org.json.JSONObject;

/** AdMob: ödüllü ve geçiş reklamları. Hiçbir yaş grubunda kişiselleştirilmiş reklam istenmez. */
final class Reklam {
    private static final long OMUR = 55 * 60 * 1000L;
    private final Activity ekran;
    private final Kopru kopru;
    private final Handler el = new Handler(Looper.getMainLooper());
    private boolean istendi, basladi;
    private RewardedAd odullu;
    private InterstitialAd gecis;
    private long odulluZaman, gecisZaman;
    private int odulluHata, gecisHata;

    Reklam(Activity ekran, Kopru kopru) { this.ekran = ekran; this.kopru = kopru; }

    void baslat(String yas) {
        if (istendi) return;
        istendi = true;
        if (!"yetiskin".equals(yas)) { kur(yas); return; }
        // Avrupa vb. bölgelerde yetişkinden onay istenir; çocuk ve gençte onay formu gösterilmez.
        ConsentInformation bilgi = UserMessagingPlatform.getConsentInformation(ekran);
        boolean test = BuildConfig.ODULLU.contains("3940256099942544");
        Runnable devam = () -> { if (bilgi.canRequestAds() || test) kur(yas); };
        bilgi.requestConsentInfoUpdate(ekran, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(ekran, hata -> devam.run()), hata -> devam.run());
    }

    private void kur(String yas) {
        if (basladi) return;
        basladi = true;
        boolean cocuk = !"genc".equals(yas) && !"yetiskin".equals(yas);
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
            .setAgeRestrictedTreatment(cocuk ? AgeRestrictedTreatment.CHILD : "genc".equals(yas) ? AgeRestrictedTreatment.TEEN : AgeRestrictedTreatment.UNSPECIFIED)
            .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
        new Thread(() -> MobileAds.initialize(ekran.getApplicationContext(), durum -> ekran.runOnUiThread(() -> {
            MobileAds.setAppMuted(false);
            odulluYukle();
            gecisYukle();
        }))).start();
    }

    private AdRequest istek() {
        Bundle b = new Bundle();
        b.putString("npa", "1");
        return new AdRequest.Builder().addNetworkExtrasBundle(AdMobAdapter.class, b).build();
    }

    private boolean kapali() { return ekran.isFinishing() || ekran.isDestroyed(); }
    private static long bekleme(int hata) { return Math.min(300_000L, 15_000L << Math.min(5, hata)); }

    private void bildir() {
        try { kopru.olay("reklamDurumu", new JSONObject().put("odul", odullu != null).put("gecis", gecis != null)); } catch (Exception ignored) { }
    }

    private void odulluYukle() {
        if (kapali()) return;
        RewardedAd.load(ekran, BuildConfig.ODULLU, istek(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd ad) {
                odullu = ad; odulluHata = 0; odulluZaman = SystemClock.elapsedRealtime(); bildir();
                el.postDelayed(() -> { if (odullu == ad) { odullu = null; bildir(); odulluYukle(); } }, OMUR);
            }
            @Override public void onAdFailedToLoad(LoadAdError e) { odullu = null; bildir(); el.postDelayed(Reklam.this::odulluYukle, bekleme(odulluHata++)); }
        });
    }

    private void gecisYukle() {
        if (kapali()) return;
        InterstitialAd.load(ekran, BuildConfig.GECIS, istek(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd ad) {
                gecis = ad; gecisHata = 0; gecisZaman = SystemClock.elapsedRealtime(); bildir();
                el.postDelayed(() -> { if (gecis == ad) { gecis = null; bildir(); gecisYukle(); } }, OMUR);
            }
            @Override public void onAdFailedToLoad(LoadAdError e) { gecis = null; bildir(); el.postDelayed(Reklam.this::gecisYukle, bekleme(gecisHata++)); }
        });
    }

    private void sonuc(String ad, int id, String alan, boolean deger) {
        try { kopru.olay(ad, new JSONObject().put("id", id).put(alan, deger)); } catch (Exception ignored) { }
    }

    /** Ödül ancak AdMob "kazanıldı" bildirimi geldiyse ve reklam kapandıktan sonra verilir. */
    void odulluGoster(int id) {
        RewardedAd ad = odullu;
        odullu = null;
        bildir();
        if (ad == null || SystemClock.elapsedRealtime() - odulluZaman > OMUR) { sonuc("odul", id, "kazandi", false); odulluYukle(); return; }
        boolean[] kazandi = {false};
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { sonuc("odul", id, "kazandi", kazandi[0]); odulluYukle(); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { sonuc("odul", id, "kazandi", false); odulluYukle(); }
        });
        ad.show(ekran, odul -> kazandi[0] = true);
    }

    void gecisGoster(int id) {
        InterstitialAd ad = gecis;
        gecis = null;
        bildir();
        if (ad == null || SystemClock.elapsedRealtime() - gecisZaman > OMUR) { sonuc("gecis", id, "gosterildi", false); gecisYukle(); return; }
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { sonuc("gecis", id, "gosterildi", true); gecisYukle(); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { sonuc("gecis", id, "gosterildi", false); gecisYukle(); }
        });
        ad.show(ekran);
    }

    void gizlilik() {
        ConsentInformation bilgi = UserMessagingPlatform.getConsentInformation(ekran);
        if (bilgi.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED)
            UserMessagingPlatform.showPrivacyOptionsForm(ekran, hata -> { });
        else android.widget.Toast.makeText(ekran, "Kişiselleştirilmiş reklam kullanılmıyor", android.widget.Toast.LENGTH_SHORT).show();
    }
}
