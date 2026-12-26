# Taşkare

Reklamsız Android blok bulmaca oyunu. Telefon ve tablet, dikey ve yatay, açık ve koyu tema.

## İndir

**[taskare.apk](https://github.com/abdurrahmanayd1n/taskare/releases/latest/download/taskare.apk)** (Android 8 ve üstü)

Dosyayı telefonda aç. Android sorarsa tarayıcına "bilinmeyen uygulama yükleme" izni ver. Sonraki sürümleri uygulama açılışta kendisi sorar.

## Nasıl oynanır

- Üç parçayı 8x8 tahtaya sürükle. Dolan satır ve sütun silinir.
- **Klasik:** Yer bitene kadar puan topla, rekorunu geç.
- **Günlük bulmaca:** Her gün yeni tahta ve hedef (inci topla ya da puan yap). Her gün bitirdikçe serin uzar.
- Taş başına 1 puan. Bir hamlede 1-6 çizgi 10, 20, 60, 120, 200, 300 puan; kombo ile çarpılır, uzun komboda 1,5 ve 2 kat daha artar. Kombo silinen çizgi kadar büyür, üç hamle silmezsen biter. Tahtayı tümden temizlemek 300 puan.
- Dönüşleriyle 41 şekil var. Gelen her üçlünün üçünü de yerleştirmenin en az bir yolu vardır.
- Oyun her hamlede telefona kaydedilir; kapatıp açınca kaldığı yerden sürer.

İnternet yalnız yeni sürüm denetimi ve indirmesi için kullanılır.

## Geliştirme

`web/` düz HTML, CSS ve JavaScript'tir (`mantik.js` kurallar, `arayuz.js` ekranlar, `cizim.js` taş görüntüleri, `efekt.js` parçacıklar, `ses.js` sesler); `android/` onu WebView ile paketler.

```
node test.js            # kurallar, dağıtımın adilliği, kayıt
node ses/paketle.js     # ses/*.mp3 değişince
bash android/build.sh   # APK (Windows, Git Bash, Android SDK 35, build-tools 36.1.0, JDK)
```

Yeni sürüm: `AndroidManifest.xml` ve `surum.json` içindeki sürümü artır, APK'yı GitHub sürümüne `taskare.apk` adıyla ekle, **sonra** `surum.json`'ı `main`'e gönder. Uygulama açılışta bu dosyaya bakar.

Ses efektleri ElevenLabs ile üretildi. Yazı tipi Outfit, [SIL Open Font License 1.1](web/outfit-OFL.txt).
