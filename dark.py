# 根据 style.css 自动生成夜间模式规则（深灰底、浅色字；聊天区和气泡保持原样，黄色不变）
import re
LIGHT_BG = {'#fff','#ffffff','white','#fafafa','#f8f8f8','#f7f7f7','#f6f6f6','#f5f5f5','#f4f4f4','#f3f3f3','#f2f2f2','#f0f0f0','#f7f7f8','#f9f9f9','#eee','#eeeeee','#efefef','#f1f1f1','#ededed','#ebebeb','#e9e9e9'}
DARK_TXT = {'#000','#111','#1a1a1a','#1b1b1b','#222','#232323','#2a2a2a','#333','#3a3a3a','#1f1f1f','#161616','#121212','#202020','#252525'}
MID_TXT = {'#444','#555','#666','#6b6b6b','#777'}
LINES = {'#f3f3f3','#efefef','#f0f0f0','#f2f2f2','#f4f4f4','#eee','#eeeeee','#e8e8e8','#ececec','#e5e5e5','#ebebeb','#f1f1f1','#e6e6e6','#ddd','#e0e0e0','#f5f5f5','#f6f6f6'}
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
        # 1.4.3 浅色的彩色底（淡黄 / 淡粉 / 淡蓝……）上保持深色字，不然夜间会变成白字配浅底看不清
        if not yellow and re.fullmatch(r'#[0-9a-f]{6}|#[0-9a-f]{3}', bgw or '') and bgw not in LIGHT_BG:
            h = bgw[1:]; h = ''.join(c * 2 for c in h) if len(h) == 3 else h
            r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
            if 0.2126 * r + 0.7152 * g + 0.0722 * b > 190 and max(r, g, b) - min(r, g, b) > 8: yellow = True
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
#pp-root.pp-dark .pp-ft { background: #2a2620 !important; border-color: #4a3f2a !important; }
#pp-root.pp-dark .pp-ft-h small { color: #b8a58f !important; }
#pp-root.pp-dark .pp-ft-r em i { color: #5a5040 !important; }
#pp-root.pp-dark .pp-ft-t span { background: #3a3326 !important; color: #e2c48a !important; }
#pp-root.pp-dark .pp-ach-i span, #pp-root.pp-dark .pp-ach-i small { color: #b0b0b0 !important; }
#pp-root.pp-dark .pp-wd-res b { color: #7cb0ff !important; }
#pp-root.pp-dark .pp-tl-i::before { background: #3a3a3c !important; }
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
#pp-root.pp-dark .pp-chatpage:not(.pp-hasbg) { --pp-chatbg: #1c1c1e !important; }
#pp-root.pp-dark .pp-chatpage.pp-hasbg, #pp-root.pp-dark .pp-chatpage.pp-dyn { box-shadow: inset 0 0 0 100vmax rgba(0, 0, 0, .45); }
#pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-hd, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-hd { background: rgba(28, 28, 30, .55) !important; }
#pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-mn, #pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-mrow time, #pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-recall, #pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-gen-tip, #pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-typing, #pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-rd,
#pp-root.pp-dark .pp-chatpage.pp-dyn .pp-mn, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-mrow time, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-recall, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-gen-tip, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-typing, #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-rd { color: rgba(255, 255, 255, .82) !important; text-shadow: 0 1px 2px rgba(0, 0, 0, .45); }
#pp-root.pp-dark .pp-rd, #pp-root.pp-dark .pp-rd.pp-rd-y { color: #8e8e93; }
#pp-root.pp-dark .pp-chip:not(.pp-on) { border-color: #4a4a4e !important; }
#pp-root.pp-dark .pp-chip.pp-on:not(.pp-dark) { color: #222 !important; }
#pp-root.pp-dark .pp-ep .pp-chip.pp-on.pp-dark, #pp-root.pp-dark .pp-chip.pp-on.pp-dark { background-color: rgba(255, 255, 255, .12) !important; border-color: #f2f2f2 !important; color: #fff !important; }
#pp-root.pp-dark .pp-tab span { color: #9a9a9f; } #pp-root.pp-dark .pp-tab.pp-on span { color: #f2f2f2; }
#pp-root.pp-dark .pp-mo-n, #pp-root.pp-dark .pp-mo-dots, #pp-root.pp-dark .pp-mo-likes, #pp-root.pp-dark .pp-mo-c b { color: #9fb3dc !important; }
#pp-root.pp-dark .pp-chatpage .pp-tsep { color: #c7c7cc !important; }
#pp-root.pp-dark .pp-chatpage.pp-hasbg .pp-tsep:not(.pp-recall), #pp-root.pp-dark .pp-chatpage.pp-dyn .pp-tsep:not(.pp-recall) { color: rgba(255, 255, 255, .92) !important; background: rgba(0, 0, 0, .3); }
#pp-root.pp-dark textarea, #pp-root.pp-dark .pp-f-ta, #pp-root.pp-dark .pp-in { background-color: #2a2a2c !important; }
#pp-root.pp-dark .pp-chatpage .pp-mn, #pp-root.pp-dark .pp-mrow time, #pp-root.pp-dark .pp-tsep, #pp-root.pp-dark .pp-recall, #pp-root.pp-dark .pp-gen-tip, #pp-root.pp-dark .pp-typing { color: #8e8e93 !important; }
#pp-root.pp-dark .pp-intro { background: #3a3a3c !important; color: #d0d0d0 !important; }
#pp-root.pp-dark .pp-mode-pill { background: #3a3a3c !important; color: #d0d0d0 !important; }
#pp-root.pp-dark .pp-gf-ic { background-color: #2c2c2e; }
'''
# 1.4.3 设了聊天背景（图片 / 纯色 / 渐变 / 动态壁纸）：夜间照样显示，只在上面盖一层暗色
def keep_bg(css):
    out = ['#pp-root.pp-dark .pp-chatpage.pp-hasbg { background: var(--pp-chatbg) !important; }']
    for m in re.finditer(r'#pp-root \.pp-dyn\.(pp-dyn-[a-z]+)\s*\{([^}]*)\}', strip_comments(css)):
        ds = []
        for d in m.group(2).split(';'):
            d = d.strip()
            if not d.startswith('background'): continue
            k, v = d.split(':', 1)
            if k.strip() == 'background': k = 'background-image'   # 只用分开的属性，不盖住动画里的 background-position
            ds.append(f'{k.strip()}: {v.strip()} !important')
        body = '; '.join(ds)
        if body: out.append(f'#pp-root.pp-dark .pp-chatpage.pp-dyn.{m.group(1)} {{ {body}; }}')
    return '\n'.join(out) + '\n'
def dark_css(css): return '\n/* ===== 夜间模式（build 自动生成） ===== */\n' + gen(css) + EXTRA + keep_bg(css)
