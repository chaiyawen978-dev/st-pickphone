#!/usr/bin/env python3
# 把 src/ 下的 js 按文件名顺序拼成 index.js（包在一个 IIFE 里），src/style.css 复制为 style.css
import glob, os, shutil
d = os.path.dirname(os.path.abspath(__file__))
# 某个模块加载时抛错：仍放一个魔棒入口，并弹出错误提示（不依赖其它模块）
RESCUE = r'''var ppRescue = function (e) {
    var msg = '捡手机加载失败：' + ((e && (e.message || e)) || '未知错误');
    try { console.error('[捡手机] 加载失败', e); } catch (x) { /* ignore */ }
    var show = function () { try { if (window.toastr) window.toastr.error(msg, '', { timeOut: 10000 }); else alert(msg); } catch (x) { /* ignore */ } };
    var add = function () {
        if (document.getElementById('pp-wand')) return true;
        var menu = document.getElementById('extensionsMenu'); if (!menu) return false;
        var it = document.createElement('div'); it.id = 'pp-wand'; it.className = 'list-group-item flex-container flexGap5 interactable'; it.title = '捡手机';
        it.innerHTML = '<div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton"></div><span>捡手机</span>';
        it.addEventListener('click', show); menu.appendChild(it); return true;
    };
    try { if (window.toastr) show(); } catch (x) { /* ignore */ }
    if (!add()) { var n = 0; var t = setInterval(function () { if (add() || ++n > 60) clearInterval(t); }, 1000); }
};
'''
js = sorted(glob.glob(os.path.join(d, 'src', '*.js')))
with open(os.path.join(d, 'index.js'), 'w', encoding='utf-8') as f:
    f.write('// 捡手机 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）\n(function () {\n\'use strict\';\n' + RESCUE + 'try {\n')
    for p in js:
        f.write('\n/* ===== ' + os.path.basename(p) + ' ===== */\n')
        f.write(open(p, encoding='utf-8').read())
    f.write('\n} catch (e) { ppRescue(e); }\n})();\n')
import sys; sys.path.insert(0, d); from dark import dark_css
css = open(os.path.join(d, 'src', 'style.css'), encoding='utf-8').read()
open(os.path.join(d, 'style.css'), 'w', encoding='utf-8').write(css + dark_css(css))
print('built', len(js), 'js')
