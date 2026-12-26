package io.github.abdurrahmanayd1n.taskare;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/** Oyun assets/ içindeki web dosyalarıdır; internet yalnız yeni sürüm denetimi ve indirmesi için kullanılır. */
public class MainActivity extends Activity {
    private WebView web;
    private SharedPreferences depo;
    private volatile boolean gece;
    private volatile String pay = "0,0,0,0";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        depo = getSharedPreferences("taskare", MODE_PRIVATE);
        gece = geceMi(getResources().getConfiguration());
        web = new WebView(this);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true); // uzun basış sürüklemeyi bölmesin
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        // Sistem yazı boyutu düzeni taşırmasın diye üst sınır
        web.getSettings().setTextZoom(Math.min(130, web.getSettings().getTextZoom()));
        web.addJavascriptInterface(new Kabuk(), "Kabuk");
        // Sayfa sistem çubuklarının arkasına uzanır, boşlukları kendi verir
        web.setOnApplyWindowInsetsListener((v, i) -> {
            float d = getResources().getDisplayMetrics().density;
            int u = i.getSystemWindowInsetTop(), s = i.getSystemWindowInsetRight(), a = i.getSystemWindowInsetBottom(), l = i.getSystemWindowInsetLeft();
            if (Build.VERSION.SDK_INT >= 30) {
                Insets k = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                u = k.top; s = k.right; a = k.bottom; l = k.left;
            }
            pay = Math.round(u / d) + "," + Math.round(s / d) + "," + Math.round(a / d) + "," + Math.round(l / d);
            js("kenarPay()");
            return i.consumeSystemWindowInsets();
        });
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            // 28-29'da çentik ölçüsü okunmadığı için yatayda çentiğe uzanma
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        setContentView(web);
        cubukYaz(gece);
        // Android 16 hedefinde onBackPressed çağrılmaz
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::geri);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void js(String kod) { web.evaluateJavascript("window.kenarPay&&" + kod, null); }

    private void cubukYaz(boolean koyu) {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | (koyu ? 0 : View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR));
        web.setBackgroundColor(koyu ? 0xFF0B3541 : 0xFF7FDCD2);
    }

    private static boolean geceMi(Configuration c) {
        return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** Sayfanın kullandığı Android işleri. */
    private class Kabuk {
        // WebView'in localStorage'ı diske gecikmeli yazar; aniden kapanınca son hamle kaybolmasın diye kayıt burada
        @JavascriptInterface public String oku() { return depo.getString("kayit", null); }
        @JavascriptInterface public void yaz(String kayit) { depo.edit().putString("kayit", kayit).apply(); }
        @JavascriptInterface public String pay() { return pay; }
        @JavascriptInterface public boolean gece() { return gece; }
        @JavascriptInterface public void cubuk(boolean koyu) { runOnUiThread(() -> cubukYaz(koyu)); }
        @JavascriptInterface public int surum() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; }
            catch (PackageManager.NameNotFoundException e) { return Integer.MAX_VALUE; }
        }
        @JavascriptInterface public String surumAdi() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
            catch (PackageManager.NameNotFoundException e) { return ""; }
        }
        @JavascriptInterface public void guncelle() {
            new Thread(() -> {
                try { Guncelleyici.indirVeKur(getApplicationContext()); }
                catch (Exception e) { runOnUiThread(() -> Guncelleyici.tarayicidaAc(MainActivity.this)); }
                runOnUiThread(() -> { if (!isDestroyed()) js("guncelHazir()"); });
            }).start();
        }
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        gece = geceMi(c);
        js("temaUygula()");
    }

    @Override public void onBackPressed() { geri(); }

    private void geri() {
        web.evaluateJavascript("geri()", sonuc -> { if (!"true".equals(sonuc)) finish(); });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
