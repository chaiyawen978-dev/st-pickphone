// v1.8.8 测试（三）：IndexedDB 读得很慢（手机上冷启动卡住）时，打开手机不能用空白数据盖掉原来的聊天记录
// 不依赖内部接口，旧版也能跑（用来对比修复前后）。运行：python3 -m http.server 8765 &  node tests/t188c.js
const { ok: ok0 } = require('./h140');
const ok = (c, m) => ok0(c, m);
(async () => {
  const { chromium } = require('/workspace/work/pw/node_modules/playwright');
  const fs = require('fs');
  const exe = process.env.PP_CHROME || (fs.existsSync('/home/sandbox/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux-arm64/chrome-headless-shell') ? '/home/sandbox/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux-arm64/chrome-headless-shell' : undefined);
  const dir = fs.mkdtempSync(require('os').tmpdir() + '/pp-prof-');
  const ctx = await chromium.launchPersistentContext(dir, exe ? { executablePath: exe, viewport: { width: 393, height: 873 } } : { viewport: { width: 393, height: 873 } });
  const q = await ctx.newPage(); const errs = []; q.on('pageerror', e => errs.push(e.message));
  const boot = async () => {
    await q.goto('http://127.0.0.1:8765/tests/harness.html'); await q.waitForSelector('#pp-wand');
    await q.evaluate(() => { __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false }); const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; });
  };
  // 第一次：正常打开，生成联系人并存进 IndexedDB
  await boot(); await q.$eval('#pp-wand', e => e.click()); await q.waitForTimeout(2500); if (await q.$('.pp-dlg-ok')) { await q.click('.pp-dlg-ok'); await q.waitForTimeout(1500); }
  await q.evaluate(() => { const D = window.PickPhone._D(); D.coins = 777; D.contacts[0].log = [{ t: 'msg', me: true, from: '我', k: 'text', text: '很重要的聊天记录' }]; window.PickPhone._t().saveData(); });
  await q.waitForTimeout(1200);
  // 只留 IndexedDB 里的那份（去掉本地备份），这样第二次打开只能从 IndexedDB 读
  await q.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('pp:phone:') === 0 || k.indexOf('pp:ts:') === 0).forEach(k => localStorage.removeItem(k)));
  const real = await q.evaluate(() => new Promise(res => { const r = indexedDB.open('st_pickphone', 1); r.onsuccess = () => { const s = r.result.transaction('kv').objectStore('kv'); const a = s.getAllKeys(); a.onsuccess = () => { const k = a.result.find(x => String(x).indexOf('phone:') === 0); const g = s.get(k); g.onsuccess = () => { r.result.close(); res({ k, coins: g.result.coins, n: (g.result.contacts || []).length }); }; }; }; }));
  ok(real.coins === 777 && real.n > 0, '准备：手机数据已写进 IndexedDB（金币 777）');
  // 第二次：IndexedDB 读取卡住（get 永远不返回），打开手机
  // 只读事务一直没有回音（真实手机上 IndexedDB 冷启动卡住时就是这样）：事务和请求的回调都不触发
  await q.addInitScript(() => { const tx = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (st, mode) { if (window.__slow !== false && (!mode || mode === 'readonly')) { const hang = {}; return { objectStore: () => ({ get: () => hang, getAllKeys: () => hang }) }; } return tx.call(this, st, mode); }; });
  await boot();
  await q.$eval('#pp-wand', e => e.click());
  await q.waitForTimeout(16000);   // 新版最多等两轮（约 4 + 8 秒）后放弃；旧版 4 秒后当成空手机
  if (await q.$('.pp-dlg-ok')) { await q.click('.pp-dlg-ok'); }
  await q.waitForTimeout(3000);
  const shown = await q.evaluate(() => { const D = window.PickPhone._D(); return D ? { coins: D.coins, open: !document.getElementById('pp-root').classList.contains('pp-hidden') } : { coins: null, open: !document.getElementById('pp-root').classList.contains('pp-hidden') }; });
  await q.evaluate(() => { window.__slow = false; window.dispatchEvent(new Event('pagehide')); });
  await q.waitForTimeout(800);
  const after = await q.evaluate(k => new Promise(res => { const r = indexedDB.open('st_pickphone', 1); r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get(k); g.onsuccess = () => { r.result.close(); res({ coins: g.result && g.result.coins, n: g.result && (g.result.contacts || []).length, log: g.result && g.result.contacts && g.result.contacts[0] && (g.result.contacts[0].log || []).map(x => x.text) }); }; }; }), real.k);
  console.log('读卡住时：手机显示', JSON.stringify(shown), ' IndexedDB 里', JSON.stringify(after));
  ok(after.coins === 777 && (after.log || []).includes('很重要的聊天记录'), 'IndexedDB 读卡住：原来的数据没有被空白手机覆盖');
  ok(shown.coins !== 6, '读卡住时不显示空白的新手机（不让人以为数据丢了、在空手机上继续操作）');
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
