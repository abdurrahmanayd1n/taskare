package io.github.abdurrahmanayd1n.taskare;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.widget.Toast;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Son sürümü indirir ve Android'in kurulum onayını açar. Android yalnız aynı anahtarla imzalı APK'yı üstüne kurar. */
public class Guncelleyici extends BroadcastReceiver {
    private static final String APK = "https://github.com/abdurrahmanayd1n/taskare/releases/latest/download/taskare.apk";

    /** Ağ kullanır, arka planda çağrılmalı. */
    static void indirVeKur(Context c) throws IOException {
        HttpURLConnection b = (HttpURLConnection) new URL(APK).openConnection();
        b.setConnectTimeout(15000);
        b.setReadTimeout(30000);
        PackageInstaller kurucu = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        int no = kurucu.createSession(p);
        try (PackageInstaller.Session s = kurucu.openSession(no)) {
            if (b.getResponseCode() != 200) throw new IOException("HTTP " + b.getResponseCode());
            long boy = b.getContentLengthLong(), toplam = 0;
            try (InputStream g = b.getInputStream(); OutputStream y = s.openWrite("taskare", 0, -1)) {
                byte[] t = new byte[65536];
                for (int n; (n = g.read(t)) > 0; toplam += n) y.write(t, 0, n);
                s.fsync(y);
            }
            if (boy >= 0 && boy != toplam) throw new IOException("Eksik indirme");
            // Sistem sonucu bu Intent'e yazdığı için değiştirilebilir olmalı
            int bayrak = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, no, new Intent(c, Guncelleyici.class), bayrak).getIntentSender());
        } catch (IOException | RuntimeException e) {
            try { kurucu.abandonSession(no); } catch (RuntimeException kapali) { /* oturum zaten kapanmış */ }
            throw e;
        } finally {
            b.disconnect();
        }
    }

    static void tarayicidaAc(Context c) {
        try { c.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(APK)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (RuntimeException e) { Toast.makeText(c, "Güncelleme indirilemedi", Toast.LENGTH_LONG).show(); }
    }

    @Override public void onReceive(Context c, Intent i) {
        int durum = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (durum == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent onay = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (onay != null) c.startActivity(onay.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } else if (durum != PackageInstaller.STATUS_SUCCESS && durum != PackageInstaller.STATUS_FAILURE_ABORTED) {
            tarayicidaAc(c);
        }
    }
}
