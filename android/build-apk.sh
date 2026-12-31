#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-$HOME/workspace/tools/android-sdk}"
JAVA_HOME="${JAVA_HOME:-$HOME/workspace/tools/jdk17}"
BT="$SDK/build-tools/34.0.0"; JAR="$SDK/platforms/android-34/android.jar"
OUT="$ROOT/build/manual"; FINAL="$ROOT/Dizzi-v1.0.3.apk"; KS="$ROOT/debug.keystore"
export JAVA_HOME PATH="$JAVA_HOME/bin:$BT:$PATH"
rm -rf "$OUT" "$ROOT/app/src/main/assets/www"
mkdir -p "$OUT/compiled" "$OUT/classes" "$OUT/dex" "$OUT/gen" "$ROOT/app/src/main/assets/www"
cp -r "$ROOT/../app-src/dist/." "$ROOT/app/src/main/assets/www/"
rm -rf "$ROOT/app/src/main/assets/www/assets/aistudio"
"$BT/aapt2" compile --dir "$ROOT/app/src/main/res" -o "$OUT/compiled/res.zip"
"$BT/aapt2" link -o "$OUT/resources.apk" -I "$JAR" --manifest "$ROOT/app/src/main/AndroidManifest.xml" --java "$OUT/gen" --min-sdk-version 24 --target-sdk-version 34 --version-code 4 --version-name 1.0.3 "$OUT/compiled/res.zip"
javac -encoding UTF-8 -source 17 -target 17 -classpath "$JAR" -d "$OUT/classes" $(find "$ROOT/app/src/main/java" "$OUT/gen" -name '*.java')
"$BT/d8" --lib "$JAR" --min-api 24 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
cp "$OUT/resources.apk" "$OUT/unsigned.apk"
(cd "$OUT/dex" && zip -q "$OUT/unsigned.apk" classes.dex)
(cd "$ROOT/app/src/main" && zip -q -r "$OUT/unsigned.apk" assets)
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
if [ ! -f "$KS" ]; then keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Dizzi Debug,O=Srujan,C=IN"; fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --out "$FINAL" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$FINAL"
ls -lh "$FINAL"
