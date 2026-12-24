package com.ipatolyesi.game;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Oyunu yerel WebView içinde gösterir; reklam, mağaza ve kayıt köprüsünü kurar. */
public class MainActivity extends Activity {
    private WebView game;
    private Kopru kopru;
    private int safeTop, safeBottom;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        hideBars();
        game = new WebView(this);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setBackgroundColor(0xff4a5470);
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        game.getSettings().setAllowFileAccess(false);
        game.getSettings().setAllowContentAccess(false);
        game.getSettings().setMediaPlaybackRequiresUserGesture(false);
        // Sistem yazı boyutu oyun düzenini bozmasın.
        game.getSettings().setTextZoom(100);
        game.setHapticFeedbackEnabled(false);
        game.setOnLongClickListener(v -> true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, android.webkit.WebResourceRequest request) { return true; }
            @Override public void onPageFinished(WebView view, String url) { applySafeArea(); kopru.sayfaHazir(); }
        });
        // Kamera çentiği payını sayfaya bildir.
        game.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout cut = insets.getDisplayCutout();
                safeTop = cut == null ? 0 : cut.getSafeInsetTop();
                safeBottom = cut == null ? 0 : cut.getSafeInsetBottom();
                applySafeArea();
            }
            return v.onApplyWindowInsets(insets);
        });
        setContentView(game);
        kopru = new Kopru(this, game);
        game.addJavascriptInterface(kopru, "Android");
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true);
        game.loadUrl("file:///android_asset/index.html");
    }

    private void applySafeArea() {
        if (game == null) return;
        float d = getResources().getDisplayMetrics().density;
        game.evaluateJavascript("(function(s){s.setProperty('--sat','" + Math.round(safeTop / d) + "px');s.setProperty('--sab','"
            + Math.round(safeBottom / d) + "px');window.dispatchEvent(new Event('resize'))})(document.documentElement.style)", null);
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        game.evaluateJavascript("!!(window.onAndroidBack&&window.onAndroidBack())", handled -> { if (!"true".equals(handled)) finish(); });
    }

    // pauseTimers kullanılmaz: tüm WebView'leri, dolayısıyla açık reklamı da durdurur.
    @Override protected void onPause() { game.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); game.onResume(); kopru.geriDondu(); }
    @Override protected void onDestroy() { if (game != null) { kopru.kapat(); game.destroy(); game = null; } super.onDestroy(); }
}
