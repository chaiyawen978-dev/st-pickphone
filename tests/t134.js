// v1.3.4 测试：小米手机 UA · 打开、点击不穿透、模块抛错仍有入口+提示、改名文件夹+子路径加载
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs'); const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const TOASTR = `window.toastr={_e:[],error(m){this._e.push(m)},info(){},success(){},warning(){}};`;
const prep = () => { __ES.st_pickphone = { lock: false, splash: false }; window.__under = { click: 0, touch: 0, ptr: 0 };
  const u = document.createElement('div'); u.id = 'under'; u.style.cssText = 'position:fixed;inset:0;z-index:1;background:#044'; document.body.prepend(u);
  document.addEventListener('click', () => __under.click++); document.addEventListener('touchstart', () => __under.touch++); document.addEventListener('pointerdown', () => __under.ptr++); };
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[393, 873], [360, 780]]) {
    const ctxx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA });
    const p = await ctxx.newPage(); p.setDefaultTimeout(6000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(TOASTR);
    await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await p.evaluate(prep);
    await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1500);
    if (await p.$('.pp-dlg-ok')) await p.tap('.pp-dlg-ok');
    await p.waitForSelector('.pp-ci[data-id]', { timeout: 8000 }).catch(() => {});
    const r = await p.evaluate(() => { const e = document.getElementById('pp-root').getBoundingClientRect(); return { w: e.width, h: e.height, vis: !document.getElementById('pp-root').classList.contains('pp-hidden'), vh: document.documentElement.style.getPropertyValue('--pp-vh') }; });
    ok(r.vis && Math.round(r.w) === w && Math.round(r.h) === h, `${w}x${h} 打开且铺满 ${JSON.stringify(r)}`);
    await p.evaluate(() => { __under = { click: 0, touch: 0, ptr: 0 }; });
    await p.touchscreen.tap(w / 2, h / 2); await p.waitForTimeout(500);
    await p.evaluate(() => { window.__tc = 0; document.querySelector('.pp-tab[data-tab=people]').addEventListener('click', () => __tc++); });
    await p.tap('.pp-tab[data-tab=people]'); await p.waitForTimeout(700);
    ok(await p.evaluate(() => __tc) === 1, '按钮点一次只触发一次 click');
    const u = await p.evaluate(() => __under);
    ok(u.click === 0 && u.touch === 0 && u.ptr === 0, '点手机不穿透到酒馆 ' + JSON.stringify(u));
    ok(await p.$eval('.pp-tab[data-tab=people]', e => e.classList.contains('pp-on') || !!document.querySelector('.pp-pi')), '点击标签有反应（未双触发）');
    const hits = await p.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#pp-root') !== null);
    ok(hits, '最上层是手机');
    await p.screenshot({ path: OUT + `t134-${w}.png` });
    ok(errs.length === 0, 'no page errors ' + errs.join('|'));
    await ctxx.close();
  }
  // 模块加载抛错：仍有魔棒入口 + toastr 提示
  { const c = await b.newContext({ viewport: { width: 393, height: 873 }, isMobile: true, hasTouch: true, userAgent: UA });
    const p = await c.newPage(); p.setDefaultTimeout(6000); await p.addInitScript(TOASTR);
    await p.route('**/index.js', async rt => { const res = await rt.fetch(); let t = await res.text(); t = t.replace('/* ===== 50_discover.js ===== */', '/* ===== 50_discover.js ===== */\nthrow new Error("boom-test");'); rt.fulfill({ response: res, body: t }); });
    await p.goto('http://127.0.0.1:8765/tests/harness.html');
    await p.waitForSelector('#pp-wand', { timeout: 5000 }).catch(() => {});
    ok(!!(await p.$('#pp-wand')), '模块抛错：魔棒入口仍在');
    await p.tap('#pp-wand').catch(() => {}); await p.waitForTimeout(300);
    const e = await p.evaluate(() => toastr._e);
    ok(e.some(x => /boom-test/.test(x)), '模块抛错：显示错误提示 ' + JSON.stringify(e));
    await c.close(); }
  // 打开时出错：提示而不是白屏
  { const c = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, userAgent: UA });
    const p = await c.newPage(); p.setDefaultTimeout(6000); await p.addInitScript(TOASTR); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await p.evaluate(() => { __ES.st_pickphone = { lock: false, splash: false }; window.__ppMock = async () => { throw new Error('open-boom'); }; const KVget = indexedDB.open; indexedDB.open = () => { throw new Error('idb denied'); }; try { localStorage.setItem = () => { throw new Error('quota'); }; } catch (e) {} });
    await p.tap('#pp-wand'); await p.waitForTimeout(2500);
    ok(await p.evaluate(() => !document.getElementById('pp-root').classList.contains('pp-hidden')), '存储全部失败时仍能打开');
    ok(errs.length === 0, '无未捕获错误 ' + errs.join('|'));
    await c.close(); }
  // 改名文件夹 St-Pickphone + 子路径 /st/ + type=module 加载
  { const c = await b.newContext({ viewport: { width: 393, height: 873 }, isMobile: true, hasTouch: true, userAgent: UA });
    const p = await c.newPage(); p.setDefaultTimeout(6000); await p.addInitScript(TOASTR); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    await p.goto('http://127.0.0.1:8766/st/index.html'); await p.waitForSelector('#pp-wand', { timeout: 8000 }).catch(() => {});
    const base = await p.evaluate(() => window.PickPhone && window.PickPhone.base);
    ok(base === 'http://127.0.0.1:8766/st/scripts/extensions/third-party/St-Pickphone/', '子路径+改名：base=' + base);
    const st = await p.evaluate(async b => (await fetch(b + 'assets/stickers.webp')).status, base);
    ok(st === 200, '素材相对 base 能加载 ' + st);
    await p.evaluate(() => { __ES.st_pickphone = { lock: false, splash: false }; });
    await p.tap('#pp-wand'); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => { const r = document.getElementById('pp-root'); return r && !r.classList.contains('pp-hidden') && r.getBoundingClientRect().height > 700; }), '子路径下能打开');
    const thumbs = bad.filter(x => !/thumbnail|world-info|personas/.test(x));
    ok(thumbs.length === 0, '无 404（除酒馆自身接口） ' + bad.join(' | '));
    ok(errs.length === 0, 'no page errors ' + errs.join('|'));
    await c.close(); }
  await b.close();
})();
