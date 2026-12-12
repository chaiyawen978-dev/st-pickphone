#!/usr/bin/env python3
# 把 src/ 下的 js 按文件名顺序拼成 index.js（包在一个 IIFE 里），src/style.css 复制为 style.css
import glob, os, shutil
d = os.path.dirname(os.path.abspath(__file__))
js = sorted(glob.glob(os.path.join(d, 'src', '*.js')))
with open(os.path.join(d, 'index.js'), 'w', encoding='utf-8') as f:
    f.write('// 捡手机 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）\n(function () {\n\'use strict\';\n')
    for p in js:
        f.write('\n/* ===== ' + os.path.basename(p) + ' ===== */\n')
        f.write(open(p, encoding='utf-8').read())
    f.write('\n})();\n')
shutil.copy(os.path.join(d, 'src', 'style.css'), os.path.join(d, 'style.css'))
print('built', len(js), 'js')
