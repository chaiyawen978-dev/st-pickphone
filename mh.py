# 1.6.9 美化（整套换肤，仿星泡 bubble）：根据 style.css 自动生成每款美化的覆盖规则 + 手写的气泡 / 头像框 / 顶栏
import re
import colorsys
from dark import LIGHT_BG, LINES, strip_comments

YELLOW = {'#fde55b', '#fbe14b', '#f2d23a', '#fbe54f', '#ffe066', '#f2c400', '#f7d94c', '#ffd84d', '#fce35a', '#f5d63c'}
PALE_Y = {'#fffbe0', '#fff8d6', '#fff9db', '#fffae6', '#fff7cc', '#fffbe6', '#fff6d5', '#fff3c4'}

# 键, 名字, 调色板
MH = [
    ('xb', '星泡蓝', dict(bg='#ffffff', soft='#f4f7fb', line='#e8edf4', acc='#4a90e2', accInk='#ffffff', accText='#3a80d2', accSoft='#eaf2fc', room='#ededed', them='#ffffff', themInk='#1e1e1e', me='linear-gradient(135deg,#6b8cf7,#5bc2f5)', meInk='#ffffff', ring='#7fb2f5', tabOn='#4a90e2', time='#a6a6a6')),
    ('xp', '星泡紫', dict(bg='#ffffff', soft='#f7f4fc', line='#eee8f6', acc='#8e5cf0', accInk='#ffffff', accText='#8e5cf0', accSoft='#f1eafd', room='#ededed', them='#ffffff', themInk='#1e1e1e', me='linear-gradient(135deg,#8a5cf6,#b784f2)', meInk='#ffffff', ring='#a06cf2', tabOn='#8e5cf0', time='#a6a6a6')),
    ('white', '白色', dict(bg='#ffffff', soft='#f7f7f7', line='#eeeeee', acc='#111111', accInk='#ffffff', accText='#111111', accSoft='#f2f2f2', room='#f2f2f2', them='#ffffff', themInk='#1e1e1e', me='#1f1f1f', meInk='#ffffff', ring='#dcdcdc', tabOn='#111111', time='#a6a6a6')),
    ('black', '黑色', dict(bg='#111113', soft='#1b1b1e', line='#2a2a2d', acc='#f2f2f2', accInk='#111111', accText='#f2f2f2', accSoft='#2a2a2d', room='#0c0c0d', them='#232326', themInk='#f2f2f2', me='#f2f2f2', meInk='#111111', ring='#3a3a3e', tabOn='#f2f2f2', time='#6e6e72')),
    ('pink', '淡粉', dict(bg='#ffffff', soft='#fff5f8', line='#f7e4eb', acc='#f08baa', accInk='#ffffff', accText='#e0789a', accSoft='#fdebf1', room='#fdeff3', them='#ffffff', themInk='#3a2a30', me='#f294b1', meInk='#ffffff', ring='#f6b6c9', tabOn='#e0789a', time='#c4a9b2')),
    ('green', '淡绿', dict(bg='#ffffff', soft='#f3faf5', line='#e2f0e7', acc='#62b985', accInk='#ffffff', accText='#4fa673', accSoft='#e7f5ec', room='#edf6f0', them='#ffffff', themInk='#22302a', me='#6cbf8e', meInk='#ffffff', ring='#a9ddbd', tabOn='#4fa673', time='#a3b8ab')),
]
DARK_TXT = {'#000', '#111', '#1a1a1a', '#1b1b1b', '#222', '#232323', '#2a2a2a', '#333', '#1f1f1f', '#161616', '#121212', '#202020', '#252525'}


def _rgb(h):
    h = h[1:]; h = ''.join(c * 2 for c in h) if len(h) == 3 else h
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def is_yellow(h):
    if not h.startswith('#'): return False
    if h in YELLOW: return True
    hh, l, s = colorsys.rgb_to_hls(*_rgb(h))
    return 0.11 <= hh <= 0.17 and s > 0.6 and 0.5 <= l <= 0.82


def is_pale_y(h):
    if not h.startswith('#'): return False
    if h in PALE_Y: return True
    hh, l, s = colorsys.rgb_to_hls(*_rgb(h))
    return 0.11 <= hh <= 0.17 and s > 0.5 and 0.82 < l < 0.98


def first_hex(v):
    m = re.search(r'#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|\bwhite\b', v)
    return m.group(0) if m else ''


def gen_one(css, k, T, dark):
    out = []
    pref = f'#pp-root.pp-mh-{k}'
    for m in re.finditer(r'([^{}@]+)\{([^{}]*)\}', css):
        pre = css[:m.start()]
        if pre.count('{') - pre.count('}') != 0: continue
        sel, body = m.group(1).strip(), m.group(2)
        if not sel.startswith('#pp-root') or re.search(r'pp-dark|pp-skin-|pp-th-|pp-mh-', sel): continue
        sels = [x.strip() for x in sel.split(',') if x.strip().startswith('#pp-root ') or x.strip().startswith('#pp-root.')]
        sels = [x for x in sels if not re.search(r'pp-skin-|pp-th-|pp-mh-|pp-dark|pp-sd|pp-coin|pp-medal|pp-rank|pp-fortune|pp-lv', x)]
        if not sels: continue
        decl = {}
        for d in body.split(';'):
            if ':' in d:
                a, b = d.split(':', 1); decl[a.strip().lower()] = b.strip().replace('!important', '').strip().lower()
        res = []
        bg = decl.get('background-color') or decl.get('background') or ''
        bgw = first_hex(bg)
        col = first_hex(decl.get('color', ''))
        if is_yellow(bgw):
            res.append(f'background-color: {T["acc"]} !important; background-image: none !important')
            if not col or col in DARK_TXT or col in ('#fff', '#ffffff', 'white'): res.append(f'color: {T["accInk"]} !important')
        elif is_pale_y(bgw):
            res.append(f'background-color: {T["accSoft"]} !important')
        elif not dark and bgw in LIGHT_BG and bgw not in ('#fff', '#ffffff', 'white') and T['soft'] != '#f7f7f7':
            res.append(f'background-color: {T["soft"]} !important')
        if is_yellow(col): res.append(f'color: {T["accText"]} !important')
        for p in ('border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'border-color'):
            v = decl.get(p, '')
            if not v: continue
            if any(is_yellow(x) for x in re.findall(r'#[0-9a-f]{6}\b|#[0-9a-f]{3}\b', v)): res.append(f'{p}-color: {T["acc"]} !important' if p != 'border-color' else f'border-color: {T["acc"]} !important')
            elif not dark and any(re.search(re.escape(c) + r'\b', v) for c in LINES): res.append((f'{p}-color' if p != 'border-color' else 'border-color') + f': {T["line"]} !important')
        if res:
            out.append(','.join(pref + x[len('#pp-root'):] for x in sels) + ' { ' + '; '.join(dict.fromkeys(res)) + '; }')
    # 手写：仿星泡的整体样子
    P = pref
    noskin = '.pp-chatpage:not([class*="pp-skin-"])'
    ring = T['ring']
    ring_css = (f'background: {ring}; padding: 2px;' if ring.startswith('linear') else f'box-shadow: 0 0 0 2px {T["bg"]}, 0 0 0 3.5px {ring};')
    out.append(f'''{P} .pp-tabbar {{ background: {T["bg"]} !important; box-shadow: 0 -1px 0 {T["line"]}; }}
{P} .pp-tab.pp-on, {P} .pp-tab.pp-on span {{ color: {T["tabOn"]} !important; }}
{P} .pp-tabpage, {P} .pp-page {{ background-color: {T["bg"]}; }}
{P} .pp-page.pp-gray, {P} .pp-gray {{ background-color: {T["soft"]} !important; }}
{P} .pp-set-card {{ background-color: {T["bg"]} !important; }}
{P} .pp-chatpage:not(.pp-hasbg):not(.pp-dyn) {{ --pp-chatbg: {T["room"]} !important; background: {T["room"]} !important; }}
{P} .pp-chatpage .pp-hd {{ background: {T["bg"]} !important; border-radius: 0 0 14px 14px; box-shadow: 0 1px 4px rgba(0,0,0,.06); }}
{P} .pp-chatpage .pp-chat-input {{ background: {T["bg"]} !important; }}
{P} .pp-chatpage .pp-ci-field {{ background: {T["soft"] if T["soft"] != T["bg"] else "#f6f6f6"} !important; border-radius: 22px; }}
{P} {noskin} .pp-msg .pp-bb::before {{ display: none !important; }}
{P} {noskin} .pp-msg.pp-l .pp-bb {{ background: {T["them"]} !important; color: {T["themInk"]} !important; border-radius: 4px calc(var(--pp-br, 18px) + 2px) calc(var(--pp-br, 18px) + 2px) calc(var(--pp-br, 18px) + 2px) !important; padding: 10px 14px !important; }}
{P} {noskin} .pp-msg.pp-r .pp-bb {{ background: {T["me"]} !important; color: {T["meInk"]} !important; border-radius: calc(var(--pp-br, 18px) + 2px) 4px calc(var(--pp-br, 18px) + 2px) calc(var(--pp-br, 18px) + 2px) !important; padding: 10px 14px !important; }}
{P} {noskin} .pp-msg.pp-r .pp-bb .pp-tr {{ color: {T["meInk"]} !important; opacity: .75; border-top-color: rgba(255,255,255,.3) !important; }}
{P} .pp-chatpage:not(.pp-hasbg) .pp-mrow time {{ color: {T["time"]} !important; }}
{P} .pp-msg > .pp-av, {P} .pp-ci-av > .pp-av, {P} .pp-pi > .pp-av, {P} .pp-rec-i .pp-av {{ border-radius: 50% !important; {ring_css} background-clip: padding-box; }}
{P} .pp-msg > .pp-av img, {P} .pp-ci-av > .pp-av img, {P} .pp-pi > .pp-av img {{ border-radius: 50%; }}
{P} .pp-switch input:checked + i {{ background: {T["acc"]} !important; border-color: {T["acc"]} !important; }}
{P} .pp-switch input:checked + i::after {{ background: {T["accInk"] if k == "black" else "#fff"} !important; }}
{P} .pp-range {{ accent-color: {T["acc"]}; }}''')
    if dark:
        out.append(f'''{P} .pp-phone, {P} .pp-screen, {P} .pp-tabsview, {P} .pp-tabpage, {P} .pp-page {{ background-color: {T["bg"]} !important; }}
{P} .pp-page.pp-gray, {P} .pp-gray {{ background-color: {T["bg"]} !important; }}
{P} .pp-set-card {{ background-color: {T["soft"]} !important; }}''')
    return '\n'.join(out)


def mh_css(css):
    css = strip_comments(css)
    return '\n/* ===== 美化（自动生成，mh.py） ===== */\n' + '\n'.join(gen_one(css, k, T, k == 'black') for k, n, T in MH) + '\n'
