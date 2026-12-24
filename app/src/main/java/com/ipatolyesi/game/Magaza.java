package com.ipatolyesi.game;

import android.app.Activity;
import android.util.Base64;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Google Play Billing. Akış: Play imzası doğrulanır, ödül profile yazılır, ancak ondan sonra
 * satın alma onaylanır ya da tüketilir. Uygulama arada kapanırsa Play işlemi yeniden bildirir,
 * profil de aynı jetonu ikinci kez kabul etmez.
 */
final class Magaza {
    private final Activity ekran;
    private final Kopru kopru;
    private final Map<String, Boolean> kalici = new HashMap<>();
    private final Map<String, ProductDetails> urun = new HashMap<>();
    private final Set<String> onayli = new HashSet<>();
    private BillingClient play;
    private boolean elle, kapandi;

    Magaza(Activity ekran, Kopru kopru) { this.ekran = ekran; this.kopru = kopru; }

    void durum(String d, String mesaj) {
        try { JSONObject o = new JSONObject().put("durum", d); if (mesaj != null) o.put("mesaj", mesaj); kopru.olay("magazaDurumu", o); } catch (Exception ignored) { }
    }

    void baslat(JSONArray liste) throws Exception {
        if (play != null) { urunSor(); yenile(); return; }
        for (int i = 0; i < liste.length(); i++) kalici.put(liste.getJSONObject(i).getString("id"), liste.getJSONObject(i).getBoolean("kalici"));
        // Lisans anahtarı olmadan imza doğrulanamaz; bu yüzden mağaza kapalı tutulur.
        if (BuildConfig.LISANS.isEmpty()) { durum("yok", null); return; }
        play = BillingClient.newBuilder(ekran.getApplicationContext()).setListener(this::sonuc)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection().build();
        play.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                ekran.runOnUiThread(() -> { if (r.getResponseCode() == BillingResponseCode.OK) { urunSor(); yenile(); } else durum("yok", null); });
            }
            @Override public void onBillingServiceDisconnected() { }
        });
    }

    private void urunSor() {
        List<QueryProductDetailsParams.Product> q = new ArrayList<>();
        for (String id : kalici.keySet()) q.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(q).build(), (r, cevap) -> ekran.runOnUiThread(() -> {
            if (r.getResponseCode() != BillingResponseCode.OK) { durum("yok", null); return; }
            JSONObject f = new JSONObject();
            for (ProductDetails d : cevap.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails t = d.getOneTimePurchaseOfferDetails();
                if (t == null) continue;
                urun.put(d.getProductId(), d);
                try { f.put(d.getProductId(), t.getFormattedPrice()); } catch (Exception ignored) { }
            }
            if (f.length() == 0) durum("yok", null); else kopru.olay("fiyatlar", f);
        }));
    }

    void satinAl(String id) {
        ProductDetails d = urun.get(id);
        if (play == null || d == null || d.getOneTimePurchaseOfferDetails() == null) { durum("yok", "Mağaza şu an kullanılamıyor"); return; }
        BillingFlowParams.ProductDetailsParams.Builder p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        String teklif = d.getOneTimePurchaseOfferDetails().getOfferToken();
        if (teklif != null && !teklif.isEmpty()) p.setOfferToken(teklif);
        play.launchBillingFlow(ekran, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(p.build())).build());
    }

    private void sonuc(BillingResult r, List<Purchase> liste) {
        ekran.runOnUiThread(() -> {
            int k = r.getResponseCode();
            if (k == BillingResponseCode.OK && liste != null) { for (Purchase p : liste) isle(p); yenile(); }
            else if (k == BillingResponseCode.ITEM_ALREADY_OWNED) yenile();
            else if (k != BillingResponseCode.USER_CANCELED) durum("hazir", "Satın alma tamamlanamadı, ücret alınmadıysa tekrar deneyebilirsin");
        });
    }

    private void isle(Purchase p) {
        if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) { durum("hazir", "Ödemen bekliyor, onaylanınca ürün eklenecek"); return; }
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || !imzaGecerli(p)) return;
        if (p.isAcknowledged()) onayli.add(p.getPurchaseToken());
        for (String id : p.getProducts()) if (kalici.containsKey(id)) try {
            kopru.olay("satinalma", new JSONObject().put("id", id).put("jeton", p.getPurchaseToken()).put("onayli", p.isAcknowledged()));
        } catch (Exception ignored) { }
    }

    /** Sahip olunan ürünleri Play'den yeniden okur; açılışta, dönüşte ve "geri yükle"de çalışır. */
    void yenile() {
        if (play == null || kapandi || !play.isReady()) { if (elle) { elle = false; durum("yok", "Google Play'e bağlanılamadı"); } return; }
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, liste) -> ekran.runOnUiThread(() -> {
            boolean e = elle;
            elle = false;
            if (r.getResponseCode() != BillingResponseCode.OK) { if (e) durum("hazir", "Geri yükleme başarısız, tekrar dene"); return; }
            JSONArray idler = new JSONArray();
            for (Purchase p : liste) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && imzaGecerli(p))
                for (String id : p.getProducts()) if (Boolean.TRUE.equals(kalici.get(id))) idler.put(id);
            try { kopru.olay("sahiplik", new JSONObject().put("idler", idler).put("elle", e)); } catch (Exception ignored) { }
            for (Purchase p : liste) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) isle(p);
        }));
    }

    void geriYukle() { elle = true; yenile(); }

    void bitir(String jeton, boolean tuket) {
        if (play == null) return;
        if (tuket) play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(jeton).build(), (r, t) -> { });
        else if (!onayli.contains(jeton)) play.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(jeton).build(),
            r -> { if (r.getResponseCode() == BillingResponseCode.OK) ekran.runOnUiThread(() -> onayli.add(jeton)); });
    }

    private static boolean imzaGecerli(Purchase p) { return imzaGecerli(BuildConfig.LISANS, p.getOriginalJson(), p.getSignature()); }

    static boolean imzaGecerli(String anahtar, String veri, String imza) {
        try {
            PublicKey k = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(anahtar, Base64.DEFAULT)));
            Signature s = Signature.getInstance("SHA1withRSA");
            s.initVerify(k);
            s.update(veri.getBytes("UTF-8"));
            return s.verify(Base64.decode(imza, Base64.DEFAULT));
        } catch (Exception e) { return false; }
    }

    void kapat() { kapandi = true; if (play != null) play.endConnection(); }
}
