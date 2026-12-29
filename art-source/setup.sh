#!/bin/sh
# Unpacks everything into art-source/work, which is not saved to the project. Run once: sh setup.sh
set -e
cd "$(dirname "$0")"; mkdir -p work; cp -r kit/*.py kit/*.json kit/packs3d work/
python3 - <<'P'
import glob,os
from PIL import Image
for f in glob.glob('kit/img/**/*.*',recursive=True):
 o='work/'+f[8:]
 if f.endswith('.svg'):os.makedirs(os.path.dirname(o),exist_ok=True);open(o,'wb').write(open(f,'rb').read());continue
 o=o[:-5];os.makedirs(os.path.dirname(o),exist_ok=True);m=Image.open(f);m.convert('RGB' if o.endswith(('jpg','jpeg')) else m.mode).save(o)
P
# The scripts were written in this folder's old home
sed -i "s#/home/claude/australia2028electionsimulator/#$(cd .. && pwd)/#g" work/*.py
cd work && npm install --silent && echo "Ready. Work in art-source/work"
echo "Also needed: pip install pillow numpy opencv-python rembg onnxruntime playwright"
