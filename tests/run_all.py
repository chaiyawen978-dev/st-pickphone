#!/usr/bin/env python3
"""捡手机 1.8.8 测试入口：python3 tests/run_all.py [--legacy]
1. 构建检查：build.py 重新生成的 index.js / style.css 和仓库里的一致；没有重复定义；node --check 语法通过
2. 版本检查：manifest.json、src/00_core.js 的 VERSION、CHANGELOG 第一条一致
3. 浏览器测试（无头 Chromium，真实运行 index.js）：tests/t188.js、tests/t188b.js、tests/t188c.js
   --legacy 另外跑和聊天 / 生成 / 剧情线有关的旧测试（旧测试里的「版本 x.y.z」断言是历史版本号，忽略）
需要：python3、node、/workspace/work/pw/node_modules/playwright（或改 tests/h140.js 里的路径），可用 PP_CHROME 指定浏览器。
"""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, threading, functools, http.server, socketserver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

# 1. 构建
tmp = tempfile.mkdtemp(prefix='pp-build-')
for n in ['build.py', 'dark.py']: shutil.copy(os.path.join(ROOT, n), tmp)
shutil.copytree(os.path.join(ROOT, 'src'), os.path.join(tmp, 'src'))
r = subprocess.run([sys.executable, 'build.py'], cwd=tmp, capture_output=True, text=True)
ok(r.returncode == 0, '构建成功（含重复定义检查）' + (('：' + r.stdout + r.stderr) if r.returncode else ''))
if r.returncode == 0:
    ok(sha(os.path.join(tmp, 'index.js')) == sha(os.path.join(ROOT, 'index.js')), 'index.js = build(src)，构建产物和源代码一致')
    ok(sha(os.path.join(tmp, 'style.css')) == sha(os.path.join(ROOT, 'style.css')), 'style.css = build(src/style.css)')
r = subprocess.run(['node', '--check', os.path.join(ROOT, 'index.js')], capture_output=True, text=True)
ok(r.returncode == 0, 'index.js 语法检查 ' + r.stderr.strip())
shutil.rmtree(tmp, ignore_errors=True)

# 2. 版本
mv = json.load(open(os.path.join(ROOT, 'manifest.json'), encoding='utf-8'))['version']
core = open(os.path.join(ROOT, 'src', '00_core.js'), encoding='utf-8').read()
vv = re.search(r"const VERSION = '([^']+)'", core).group(1)
cv = re.search(r"const CHANGELOG = \[[^\n]*\n\s*\{ v: '([^']+)'", core).group(1)
ok(mv == vv == cv, f'版本一致：manifest {mv} / VERSION {vv} / 更新记录 {cv}')
ok(not re.search(r"""import\(\s*['"]\.\./|['"]/api/""", core), '没有写死 /api 或 ../../../ 路径（00_core.js）')

# 3. 浏览器测试
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 8765), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
tests = [a for a in sys.argv[1:] if a.endswith('.js')] or ['t188.js', 't188b.js', 't188c.js']   # 也可以只跑指定的：run_all.py t188.js
legacy = ['t147.js', 't150.js', 't155.js', 't157.js', 't158.js', 't161.js', 't163.js', 't164.js', 't168.js'] if '--legacy' in sys.argv else []
for t in tests + legacy:
    print('== ' + t, flush=True)
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'tests', t)], capture_output=True, text=True, timeout=300)
        out = r.stdout + r.stderr
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''); out += '\nFAIL 超时'
    for ln in out.splitlines():
        if ln.startswith('PASS') or ln.startswith('FAIL'):
            if t in legacy and re.match(r'FAIL 版本 \d', ln): print('SKIP ' + ln[5:] + '（旧测试里的历史版本号）'); continue
            print(ln)
            if ln.startswith('FAIL'): fails.append(t + ': ' + ln[5:])
    if t in tests and 'PASS' not in out: fails.append(t + ' 没有跑起来：' + out[-500:]); print(out[-500:])
srv.shutdown()
print('\n结果：' + ('全部通过' if not fails else f'{len(fails)} 项失败'))
for f in fails: print('  - ' + f)
sys.exit(1 if fails else 0)
