#!/bin/bash
# build.sh <web app folder> <versionCode> <versionName> <keystore> <password file> <out.apk>
set -e; unset JAVA_TOOL_OPTIONS; cd "$(dirname "$0")"; W=$(mktemp -d); F=/usr/share/android-framework-res/framework-res.apk; J=/usr/lib/android-sdk/platforms/android-23/android.jar
mkdir -p "$W/assets/app" "$W/cls" "$W/gen"; cp -r "$1/." "$W/assets/app/"; cp android.js "$W/assets/app/android.js"
sed -i '0,/<link rel="icon"/s//<script src="android.js"><\/script><link rel="icon"/' "$W/assets/app/index.html"; grep -q 'src="android.js"' "$W/assets/app/index.html"
javac -nowarn -source 8 -target 8 -bootclasspath $J -d "$W/cls" $(find src stub -name '*.java') 2>&1 | grep -v 'warning\|^$' || true
rm -r "$W/cls/android"; dalvik-exchange --dex --min-sdk-version=26 --output="$W/classes.dex" "$W/cls"
aapt package -f -M AndroidManifest.xml -S res -A "$W/assets" -I $F --version-code "$2" --version-name "$3" -F "$W/a.apk" >/dev/null
(cd "$W" && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 "$W/a.apk" "$W/b.apk"
apksigner sign --ks "$4" --ks-pass "file:$5" --v1-signing-enabled false --v2-signing-enabled true --v3-signing-enabled true --out "$6" "$W/b.apk"
apksigner verify --verbose --print-certs "$6" | head -8; aapt dump badging "$6" 2>/dev/null | head -12; ls -la "$6"
