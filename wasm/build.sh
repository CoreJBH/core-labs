#!/bin/bash
# python3 -m pip install ziglang
cd "$(dirname "$0")" && python3 -m ziglang cc -target wasm32-freestanding -O3 -msimd128 -nostdlib -ffast-math -Wl,--no-entry -Wl,--export-dynamic -Wl,-z,stack-size=65536 gem.c -o ../site/app/data/router.wasm
