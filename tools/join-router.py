#!/usr/bin/env python3
"""app/data/router.bin을 조각에서 되살립니다. 깃허브가 파일 하나에 100MB 넘는 것을 받지 않아 네 조각으로 나눠 두었습니다.
사용법: python3 tools/join-router.py  (저장소 맨 위에서)"""
import hashlib, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
d = root / 'app' / 'data'
parts = sorted((d / 'router.parts').glob('router.bin.*'))
if not parts:
    sys.exit('조각이 없어요: app/data/router.parts/')
out = d / 'router.bin'
h = hashlib.sha256()
with out.open('wb') as f:
    for p in parts:
        b = p.read_bytes(); f.write(b); h.update(b)
print(f'{out} 만들었어요 · {out.stat().st_size:,} 바이트')
print('sha256', h.hexdigest())
