#!/usr/bin/env python3
"""Pack v6-app/app into an unsigned APK. usage: make-unsigned.py BASE.apk APPDIR OUT.apk VERSION_NAME VERSION_CODE
Takes the program shell (dex, resources, manifest) from BASE.apk, replaces every file under assets/app with APPDIR, drops signatures, aligns to 4 bytes."""
import zipfile,struct,sys,os,re
src,app,dst,name,code=sys.argv[1:6];code=int(code)
z=zipfile.ZipFile(src);o=zipfile.ZipFile(dst,'w');done=set()
def put(fn,d,ct,attr):
    n=zipfile.ZipInfo(fn,(1980,1,1,0,0,0));n.compress_type=ct;n.external_attr=attr
    if ct==0:n.extra=b'\0'*((-(o.fp.tell()+30+len(fn.encode())))%4)
    o.writestr(n,d,compresslevel=9)
def manifest(d):
    # versionCode: the typed value right after the attribute named android:versionCode (resource 0x0101021b), versionName is a pool string
    hits=[m.start() for m in re.finditer(re.escape(struct.pack('<HBB',8,0,0x10)),d)]
    m0=z.read('AndroidManifest.xml');cur=OLD[1];c=[h for h in hits if struct.unpack('<I',d[h+4:h+8])[0]==cur]
    assert len(c)==1,(c,cur);d=d[:c[0]+4]+struct.pack('<I',code)+d[c[0]+8:]
    a,b=OLD[0].encode('utf-16le'),name.encode('utf-16le');assert len(a)==len(b)
    if d.count(a)==1:return d.replace(a,b)
    a,b=OLD[0].encode(),name.encode();assert d.count(a)==1;return d.replace(a,b)
OLD=(os.environ.get('OLD_NAME','0.8.1'),int(os.environ.get('OLD_CODE','801')))
for i in z.infolist():
    if i.filename.startswith('META-INF/'):continue
    d=z.read(i)
    if i.filename=='AndroidManifest.xml':d=manifest(d)
    if i.filename.startswith('assets/app/'):
        p=os.path.join(app,i.filename[11:])
        if not os.path.exists(p):print('dropped',i.filename);continue
        d=open(p,'rb').read()
    put(i.filename,d,i.compress_type,i.external_attr);done.add(i.filename)
for r,_,F in os.walk(app,followlinks=True):
    for f in sorted(F):
        fn='assets/app/'+os.path.relpath(os.path.join(r,f),app)
        if fn not in done:print('added',fn);put(fn,open(os.path.join(r,f),'rb').read(),8,0)
o.close();b=zipfile.ZipFile(dst)
print('changed',[n for n in b.namelist() if n in z.namelist() and z.read(n)!=b.read(n)],len(b.namelist()),'files',os.path.getsize(dst))
for i in b.infolist():
    if i.compress_type==0:
        with open(dst,'rb') as f:
            f.seek(i.header_offset+26);a,c=struct.unpack('<HH',f.read(4));assert (i.header_offset+30+a+c)%4==0,i.filename
print('aligned')
