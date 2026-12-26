#!/bin/bash
# The APK must hold exactly the app folder it was built from: only android.js and the one <script> line the build
# injects into index.html may differ. Run it after every build: checks/apkmatch.sh <apk> <app folder>
set -u
APK=${1:?apk}; SRC=${2:?app folder}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
unzip -q "$APK" 'assets/app/*' -d "$T" || { echo "cannot read $APK"; exit 1; }
A="$T/assets/app"
python3 - "$A" "$SRC" <<'PY'
import os,sys,hashlib,re
A,B=sys.argv[1],sys.argv[2]
def walk(d):
    out={}
    for r,_,fs in os.walk(d):
        for f in fs: p=os.path.join(r,f); out[os.path.relpath(p,d)]=p
    return out
a,b=walk(A),walk(B)
bad=[]
for k in sorted(set(a)|set(b)):
    if k=='android.js': continue
    if k not in a: bad.append('missing in apk: '+k); continue
    if k not in b: bad.append('extra in apk: '+k); continue
    x,y=open(a[k],'rb').read(),open(b[k],'rb').read()
    if k=='index.html':
        x=x.replace(b'<script src="android.js"></script>',b'')
    if hashlib.sha256(x).hexdigest()!=hashlib.sha256(y).hexdigest(): bad.append('differs: '+k)
print('files', len(b), 'mismatched', len(bad))
for m in bad[:20]: print(' ', m)
sys.exit(1 if bad else 0)
PY
