package com.ipatolyesi.game;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

/** JavaScript ile Android arasındaki tek kapı. WebView yalnızca uygulama içindeki sayfayı açar. */
final class Kopru {
    private final Activity ekran;
    private final WebView web;
    private final SharedPreferences depo;
    private final Reklam reklam;
    private final Magaza magaza;
    private boolean ayarIstendi, kapandi;

    Kopru(Activity ekran, WebView web) {
        this.ekran = ekran;
        this.web = web;
        depo = ekran.getSharedPreferences("oyun", Context.MODE_PRIVATE);
        reklam = new Reklam(ekran, this);
        magaza = new Magaza(ekran, this);
    }

    /** Sayfaya olay bildirir. */
    void olay(String ad, JSONObject veri) {
        ekran.runOnUiThread(() -> {
            if (!kapandi) web.evaluateJavascript("window.onAndroid&&onAndroid(" + JSONObject.quote(ad) + "," + JSONObject.quote(veri.toString()) + ")", null);
        });
    }

    void sayfaHazir() {
        String s = depo.getString("ayar", "");
        if (!s.isEmpty()) ayarBildir(s);
        if (!ayarIstendi && BuildConfig.AYAR_ADRES.startsWith("https://")) { ayarIstendi = true; new Thread(this::ayarIndir).start(); }
    }

    private boolean ayarBildir(String s) {
        try { olay("ayar", new JSONObject(s)); return true; } catch (Exception e) { return false; }
    }

    private void ayarIndir() {
        HttpsURLConnection b = null;
        try {
            b = (HttpsURLConnection) new URL(BuildConfig.AYAR_ADRES).openConnection();
            b.setConnectTimeout(8000);
            b.setReadTimeout(8000);
            if (b.getResponseCode() != 200) return;
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (InputStream i = b.getInputStream()) {
                byte[] t = new byte[4096];
                for (int n; (n = i.read(t)) > 0; ) { o.write(t, 0, n); if (o.size() > 65536) return; }
            }
            String s = o.toString("UTF-8");
            if (ayarBildir(s)) depo.edit().putString("ayar", s).apply();
        } catch (Exception ignored) {
            // Ağ yoksa son bilinen ya da uygulamadaki ayarlar geçerlidir.
        } finally { if (b != null) b.disconnect(); }
    }

    void geriDondu() { magaza.yenile(); }
    void kapat() { kapandi = true; magaza.kapat(); }

    @JavascriptInterface public String oku(String ad) { return depo.getString("k_" + ad, null); }
    /** Altın ve satın alma kaydı içeren profil diske yazılmadan dönülmez. */
    @JavascriptInterface public void yaz(String ad, String deger) {
        SharedPreferences.Editor e = depo.edit().putString("k_" + ad, deger);
        if ("profil".equals(ad)) e.commit(); else e.apply();
    }
    @JavascriptInterface public void reklamBaslat(String yas) { ekran.runOnUiThread(() -> reklam.baslat(yas)); }
    @JavascriptInterface public void odulluGoster(int id) { ekran.runOnUiThread(() -> reklam.odulluGoster(id)); }
    @JavascriptInterface public void gecisGoster(int id) { ekran.runOnUiThread(() -> reklam.gecisGoster(id)); }
    @JavascriptInterface public void gizlilikSecenekleri() { ekran.runOnUiThread(reklam::gizlilik); }
    @JavascriptInterface public void magazaBaslat(String urunler) {
        ekran.runOnUiThread(() -> { try { magaza.baslat(new JSONArray(urunler)); } catch (Exception e) { magaza.durum("yok", null); } });
    }
    @JavascriptInterface public void satinAl(String id) { ekran.runOnUiThread(() -> magaza.satinAl(id)); }
    @JavascriptInterface public void satinAlmaBitir(String jeton, boolean tuket) { ekran.runOnUiThread(() -> magaza.bitir(jeton, tuket)); }
    @JavascriptInterface public void geriYukle() { ekran.runOnUiThread(magaza::geriYukle); }

    @SuppressWarnings("deprecation")
    @JavascriptInterface public void titre(int ms) {
        Vibrator v = (Vibrator) ekran.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null || !v.hasVibrator()) return;
        int sure = Math.max(1, Math.min(300, ms));
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(sure, VibrationEffect.DEFAULT_AMPLITUDE)); else v.vibrate(sure);
    }
}
