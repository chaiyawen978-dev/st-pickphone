# 根据 style.css 自动生成夜间模式规则（深灰底、浅色字；聊天区和气泡保持原样，黄色不变）
import re
LIGHT_BG = {'#fff','#ffffff','white','#fafafa','#f8f8f8','#f7f7f7','#f6f6f6','#f5f5f5','#f4f4f4','#f3f3f3','#f2f2f2','#f0f0f0','#f7f7f8','#f9f9f9','#eee','#eeeeee','#efefef','#f1f1f1','#ededed','#ebebeb','#e9e9e9'}
DARK_TXT = {'#000','#111','#1a1a1a','#1b1b1b','#222','#232323','#2a2a2a','#333','#3a3a3a','#1f1f1f','#161616','#121212','#202020','#252525'}
MID_TXT = {'#444','#555','#666','#6b6b6b','#777'}
LINES = {'#f0f0f0','#f2f2f2','#f4f4f4','#eee','#eeeeee','#e8e8e8','#ececec','#e5e5e5','#ebebeb','#f1f1f1','#e6e6e6','#ddd','#e0e0e0','#f5f5f5','#f6f6f6'}
KEEP = re.compile(r'pp-bb|pp-msg|pp-chat-body|pp-chat-inner|pp-intro|pp-mode-pill|pp-mpay|pp-mimg|pp-mloc|pp-mstk|pp-mgift|pp-mvoice|pp-mv-txt|pp-tsep|pp-typing|pp-gen-tip|pp-yellow|pp-buy-b|pp-toast|pp-dlg-ok|pp-on\.pp-dark|pp-mn\b|pp-recall|pp-mb\b|pp-mrow|pp-call-|pp-mcall|pp-hs-|pp-hud|pp-pick|pp-fk')
def strip_comments(c): return re.sub(r'/\*.*?\*/', '', c, flags=re.S)
def gen(css):
    css = strip_comments(css)
    out = []
    i = 0; depth = 0
    # 只处理顶层规则
    for m in re.finditer(r'([^{}@]+)\{([^{}]*)\}', css):
        start = m.start()
        pre = css[:start]
        if pre.count('{') - pre.count('}') != 0: continue
        sel, body = m.group(1).strip(), m.group(2)
        if not sel.startswith('#pp-root') or 'pp-dark' in sel: continue
        decl = dict()
        for d in body.split(';'):
            if ':' in d:
                k, v = d.split(':', 1); decl[k.strip()] = v.strip().replace('!important', '').strip()
        sels = [x.strip() for x in sel.split(',') if x.strip().startswith('#pp-root') and not KEEP.search(x)]
        if not sels: continue
        bg = (decl.get('background-color') or decl.get('background') or '').lower()
        col = decl.get('color', '').lower()
        res = []
        bgw = bg.split()[0] if bg else ''
        yellow = any(y in bg for y in ('#fbe14b', '#fde55b', '#ffe', '#fbe', '#fde', '#f7d', '#ffd', '#fce'))
        if bgw in LIGHT_BG:
            res.append('background-color: ' + ('#2a2a2c' if bgw not in ('#fff', '#ffffff', 'white') else '#1c1c1e') + ' !important; background-image: none')
        if bgw in ('#1b1b1b', '#111', '#222', '#1a1a1a'):
            res.append('background-color: #f2f2f2 !important')
            if col in ('#fff', '#ffffff', 'white'): res.append('color: #111 !important')
        if not yellow and bgw not in ('#1b1b1b', '#111', '#222', '#1a1a1a'):
            if col in DARK_TXT: res.append('color: #f2f2f2 !important')
            elif col in MID_TXT: res.append('color: #a8a8a8 !important')
        for k in ('border-bottom', 'border-top', 'border', 'border-left', 'border-right'):
            v = decl.get(k, '').lower()
            for c in LINES:
                if re.search(re.escape(c) + r'\b', v):
                    res.append(f'{k}-color: #333 !important'); break
        bs = decl.get('box-shadow', '').lower()
        if '#fff' in bs or 'inset' in bs and '#222' in bs: pass
        if res:
            out.append(','.join(x.replace('#pp-root', '#pp-root.pp-dark', 1) for x in sels) + ' { ' + '; '.join(res) + '; }')
    return '\n'.join(out)
EXTRA = '''
#pp-root.pp-dark .pp-phone, #pp-root.pp-dark .pp-screen, #pp-root.pp-dark .pp-tabsview, #pp-root.pp-dark .pp-tabpage { background-color: #1c1c1e !important; color: #f2f2f2; }
#pp-root.pp-dark .pp-ib, #pp-root.pp-dark .pp-hd, #pp-root.pp-dark .pp-hd-t, #pp-root.pp-dark .pp-tophd h1 { color: #f2f2f2; }
#pp-root.pp-dark input, #pp-root.pp-dark textarea { color: #f2f2f2 !important; }
#pp-root.pp-dark input::placeholder, #pp-root.pp-dark textarea::placeholder { color: #777 !important; }
#pp-root.pp-dark .pp-chat-input, #pp-root.pp-dark .pp-cpanel, #pp-root.pp-dark .pp-spanel, #pp-root.pp-dark .pp-gpanel, #pp-root.pp-dark .pp-gf-hd { background-color: #1c1c1e !important; }
#pp-root.pp-dark .pp-ci-field { background-color: #2a2a2c !important; }
#pp-root.pp-dark .pp-chatpage .pp-hd { background: transparent; }
#pp-root.pp-dark .pp-stk-i { background-color: transparent !important; }
#pp-root.pp-dark .pp-dlg, #pp-root.pp-dark .pp-sheet { background-color: #2a2a2c !important; color: #f2f2f2; }
#pp-root.pp-dark .pp-dlg .pp-in, #pp-root.pp-dark .pp-dlg-no { background-color: #3a3a3c !important; color: #f2f2f2 !important; }
#pp-root.pp-dark .pp-dlg-t, #pp-root.pp-dark .pp-dlg-x, #pp-root.pp-dark .pp-sheet-i:not(.pp-red) { color: #f2f2f2 !important; }
#pp-root.pp-dark .pp-tab { color: #8a8a8a; } #pp-root.pp-dark .pp-tab.pp-on { color: #f2f2f2; }
#pp-root.pp-dark .pp-homebar, #pp-root.pp-dark .pp-home-ind { background-color: #555 !important; }
#pp-root.pp-dark .pp-st-r .pp-chev svg, #pp-root.pp-dark .pp-ml-i svg { color: #ddd; }
#pp-root.pp-dark .pp-bb, #pp-root.pp-dark .pp-mgift { color: #222; }
#pp-root.pp-dark .pp-chatpage { --pp-chatbg: #1c1c1e !important; }
#pp-root.pp-dark .pp-chatpage .pp-mn, #pp-root.pp-dark .pp-mrow time, #pp-root.pp-dark .pp-tsep, #pp-root.pp-dark .pp-recall, #pp-root.pp-dark .pp-gen-tip, #pp-root.pp-dark .pp-typing { color: #8e8e93 !important; }
#pp-root.pp-dark .pp-intro { background: #3a3a3c !important; color: #d0d0d0 !important; }
#pp-root.pp-dark .pp-mode-pill { background: #3a3a3c !important; color: #d0d0d0 !important; }
#pp-root.pp-dark .pp-gf-ic { background-color: #2c2c2e; }
'''
def dark_css(css): return '\n/* ===== 夜间模式（build 自动生成） ===== */\n' + gen(css) + EXTRA
