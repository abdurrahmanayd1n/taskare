# Taşkare

Reklamsız Android blok bulmaca oyunu. Telefon ve tablet, dikey ve yatay, açık ve koyu tema.

## İndir

**[taskare.apk](https://github.com/abdurrahmanayd1n/taskare/releases/latest/download/taskare.apk)** (Android 8 ve üstü)

Dosyayı telefonda aç. Android sorarsa tarayıcına "bilinmeyen uygulama yükleme" izni ver. Sonraki sürümleri uygulama açılışta kendisi sorar.

## Nasıl oynanır

- Üç parçayı 8x8 tahtaya sürükle. Dolan satır ve sütun silinir.
- Taş başına 1 puan; bir hamlede 1, 2, 3, 4 çizgi 10, 30, 60, 100 puan.
- Art arda silersen kombo çarpanı büyür; üç hamle silmezsen biter. Tahtayı tümden temizlemek 300 puan.
- Dönüşleriyle 50 şekil var. Gelen her üçlünün üçünü de yerleştirmenin en az bir yolu vardır.
- Oyun her hamlede telefona kaydedilir; kapatıp açınca kaldığı yerden sürer.

İnternet yalnız yeni sürüm denetimi ve indirmesi için kullanılır.

## Geliştirme

`web/` düz HTML, CSS ve JavaScript'tir (`mantik.js` kurallar, `arayuz.js` ekran, `ses.js` üretilen sesler); `android/` onu WebView ile paketler.

```
node test.js            # kurallar, dağıtımın adilliği, kayıt
bash android/build.sh   # APK (Windows, Git Bash, Android SDK 35, build-tools 36.1.0, JDK)
```

Yeni sürüm: `AndroidManifest.xml` ve `surum.json` içindeki sürümü artır, APK'yı GitHub sürümüne `taskare.apk` adıyla ekle, **sonra** `surum.json`'ı `main`'e gönder. Uygulama açılışta bu dosyaya bakar.
