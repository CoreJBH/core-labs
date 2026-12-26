#!/usr/bin/env bash
# build_unsigned.sh <web-root> <versionCode> <versionName> x x <out.apk> [--preview]
set -euo pipefail
unset JAVA_TOOL_OPTIONS
APP="$(realpath "$1")"; VC="$2"; VN="$3"; OUT="$(realpath -m "$6")"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:?Android SDK not set}}"
TOOLS="$SDK/build-tools/34.0.0"
J="$SDK/platforms/android-34/android.jar"
for f in "$TOOLS/aapt" "$TOOLS/d8" "$TOOLS/zipalign" "$J"; do test -e "$f" || { echo "Missing SDK component: $f" >&2; exit 1; }; done
cd "$ROOT/android/src-app"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
mkdir -p "$W/assets/app" "$W/cls" "$W/dex" "$(dirname "$OUT")"
cp -r "$APP/." "$W/assets/app/"
cp android.js "$W/assets/app/android.js"
sed -i '0,/<link rel="icon"/s//<script src="android.js"><\/script><link rel="icon"/' "$W/assets/app/index.html"
grep -q 'src="android.js"' "$W/assets/app/index.html"
cp AndroidManifest.xml "$W/AndroidManifest.xml"
if [ "${7:-}" = "--preview" ]; then sed -i 's/package="com.core.labs"/package="com.core.labs.preview"/;s/android:label="Core Labs"/android:label="Core Labs QA"/;s/android:name=".MainActivity"/android:name="com.core.labs.MainActivity"/' "$W/AndroidManifest.xml"; fi
find src -name '*.java' -print0 | xargs -0 javac -source 8 -target 8 -bootclasspath "$J" -d "$W/cls"
jar cf "$W/classes.jar" -C "$W/cls" .
"$TOOLS/d8" --lib "$J" --min-api 29 --output "$W/dex" "$W/classes.jar"
"$TOOLS/aapt" package -f -M "$W/AndroidManifest.xml" -S res -A "$W/assets" -I "$J" --version-code "$VC" --version-name "$VN" -F "$W/a.apk"
cp "$W/dex/classes.dex" "$W/classes.dex"
(cd "$W" && "$TOOLS/aapt" add a.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$W/a.apk" "$OUT"
"$TOOLS/aapt" dump badging "$OUT" | head -12 || true
bash "$ROOT/checks/apkmatch.sh" "$OUT" "$APP"
sha256sum "$OUT"
