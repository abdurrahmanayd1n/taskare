#!/bin/bash
# Gradle'sız derleme: aapt2 + javac + d8 + apksigner. Çıktı: out/taskare.apk
set -e
cd "$(dirname "$0")"
node ../test.js
SDK="$LOCALAPPDATA/Android/Sdk"
BT="$SDK/build-tools/36.1.0"
JAR="$SDK/platforms/android-35/android.jar"
rm -rf out && mkdir -p out/compiled out/gen out/classes
"$BT/aapt2.exe" compile --dir res -o out/compiled
"$BT/aapt2.exe" link -I "$JAR" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 36 \
  -A ../web --java out/gen -o out/base.apk out/compiled/*.flat
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath "$JAR;$BT/core-lambda-stubs.jar" -d out/classes \
  $(find src out/gen -name '*.java')
"$BT/d8.bat" --lib "$JAR" --lib "$BT/core-lambda-stubs.jar" --min-api 26 --output out $(find out/classes -name '*.class')
(cd out && "$BT/aapt.exe" add base.apk classes.dex)
"$BT/zipalign.exe" -f -p 4 out/base.apk out/aligned.apk
# Bu anahtar kaybolursa telefondaki oyun bir daha güncellenemez; depoya konmaz
KS="$HOME/.android/taskare.jks"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias k \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Taskare"
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:android --out out/taskare.apk out/aligned.apk
"$BT/apksigner.bat" verify out/taskare.apk && echo BUILD_OK
