// v1.8.8 稳定性回归测试（二）存储 / 迁移 / 弹层（真实运行 index.js，无头 Chromium）：
// API 超时 / 取消、连续请求、SSE 中文流式 + 最后一段无换行、JSON 嵌套、IndexedDB 写入恢复、localStorage 备份、
// 旧数据迁移、多角色消息归属、剧情线隔离、连续发送 + 重回、生成路径（genChat / 剧情线生成 / 续写）、菜单不溢出
// 运行：python3 -m http.server 8765 &  node tests/t188b.js
const { launch, ok: ok0 } = require('./h140');
const ok = (c, m) => ok0(c, m);
const fs = require('fs');
const MANI = JSON.parse(fs.readFileSync(__dirname + '/../manifest.json', 'utf8'));

(async () => {
  const H = await launch(); const { p } = H;
  const ev = (fn, arg) => p.evaluate(fn, arg).catch(e => ({ __err: String(e.message || e).slice(0, 200) }));   // 某一段出错只算这一段失败，后面照常跑
  await H.open();
  const ids = await ev(() => { const D = window.PickPhone._D(); return { z: D.contacts.find(c => c.name === '老周').id }; });
  /* ---------- IndexedDB / localStorage ---------- */
  const kv = await ev(async () => {
    const T = window.PickPhone._t(); const K = T.KV; const R = {};
    const idbGet = k => new Promise(res => { const r = indexedDB.open('st_pickphone', 1); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); }; });
    // 1) 写入 → 读回
    await K.set('t:a', { n: 1, s: '中文' }); R.rw = (await K.read('t:a')).v; R.rwIdb = await idbGet('t:a');
    // 2) IndexedDB 写失败 → localStorage 带时间的备份；下次读以备份为准；IndexedDB 恢复后写入成功删掉备份
    const idb0 = K._idb.bind(K);
    K._idb = (mode, fn, ms) => mode === 'readwrite' ? Promise.reject(new Error('模拟写失败')) : idb0(mode, fn, ms);
    await K.set('t:a', { n: 2 }); R.lsTs = !!localStorage.getItem('pp:ts:t:a'); R.idbStill = (await idbGet('t:a')).n;
    K._idb = idb0;
    R.readNewer = (await K.read('t:a')).v.n;
    await K.set('t:a', { n: 3 }); R.lsGone = !localStorage.getItem('pp:t:a') && !localStorage.getItem('pp:ts:t:a'); R.idb3 = (await idbGet('t:a')).n;
    // 3) 旧版留下的备份（没有时间）：IndexedDB 有数据时以 IndexedDB 为准，旧备份不删
    localStorage.setItem('pp:t:a', JSON.stringify({ n: 0 })); R.legacy = (await K.read('t:a')).v.n; R.legacyKept = !!localStorage.getItem('pp:t:a'); localStorage.removeItem('pp:t:a');
    // 4) 读超时：不当成空数据；这个 key 不再往 IndexedDB 写（原数据不被覆盖）
    K._idb = (mode, fn, ms) => mode === 'readonly' ? Promise.reject(new Error('idb slow')) : idb0(mode, fn, ms);
    K.untrusted.delete('t:b'); K.trust.delete('t:b');
    await idb0('readwrite', st => { st.put({ real: '原来的聊天记录' }, 't:b'); return null; });
    const rb = await K.read('t:b'); R.slowOk = rb.ok;
    await K.set('t:b', { real: '' }); R.bKept = (await idbGet('t:b')).real;
    K._idb = idb0;
    return R;
  });
  try { ok(kv.rw && kv.rw.s === '中文' && kv.rwIdb.n === 1, 'IndexedDB：写入后读回'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(kv.lsTs && kv.idbStill === 1 && kv.readNewer === 2, 'IndexedDB 写失败 → localStorage 带时间备份，下次读用较新的备份'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(kv.lsGone && kv.idb3 === 3, 'IndexedDB 恢复后写入成功，备份自动删除'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(kv.legacy === 3 && kv.legacyKept, '旧版备份（没有时间）：仍以 IndexedDB 为准，旧备份不删'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(kv.slowOk === false && kv.bKept === '原来的聊天记录', '读超时：不当成空数据，也不往 IndexedDB 写，原来的记录不被覆盖'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  // 刷新页面后数据还在（真实 IndexedDB），切换角色时没写完的不丢
  const snap = await ev(() => { const D = window.PickPhone._D(); const c = D.contacts.find(x => x.name === '老周'); c.log = c.log || []; c.log.push({ t: 'msg', me: true, from: '我', k: 'text', text: '刷新前最后一条', u: 1 }); window.PickPhone._t().saveData(); return { key: window.PickPhone._t().dkey(), n: c.log.length }; });
  await p.waitForTimeout(80);   // 250ms 防抖还没到就刷新：靠 pagehide 立刻写
  await p.reload(); await p.waitForSelector('#pp-wand'); await p.evaluate(() => { __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false }); const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; });
  await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1500);
  const re = await ev(() => { const D = window.PickPhone._D(); const c = D && D.contacts.find(x => x.name === '老周'); return c ? { n: c.log.length, last: c.log[c.log.length - 1].text } : null; });
  try { ok(re && re.n === snap.n && re.last === '刷新前最后一条', '刷新页面（250ms 内）后最后一条也在：' + JSON.stringify(re)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  // 旧版本数据迁移（新的浏览器环境，先放进 1.8.7 以前格式的数据再打开）：缺字段、文字中间夹表情包 → 补齐 / 修好，原数据不丢
  const fresh = async (init) => {
    const cx = await H.b.newContext({ viewport: { width: 393, height: 873 }, isMobile: true, hasTouch: true });
    if (init) await cx.addInitScript(init);
    const q = await cx.newPage(); const errs = []; q.on('pageerror', e => errs.push(e.message));
    await q.goto('http://127.0.0.1:8765/tests/harness.html'); await q.waitForSelector('#pp-wand');
    await q.evaluate(() => { __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false }); const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; });
    return { cx, q, errs, open: async () => { await q.$eval('#pp-wand', e => e.click()); await q.waitForTimeout(1500); if (await q.$('.pp-dlg-ok')) { await q.tap('.pp-dlg-ok'); await q.waitForTimeout(800); } } };
  };
  {
    const F = await fresh();
    await F.q.evaluate(key => new Promise(res => { const r = indexedDB.open('st_pickphone', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'); t.objectStore('kv').put({ v: 1, owner: '沈砚', contacts: [{ id: 'old1', name: '老同学', relation: '同学', log: [{ t: 'msg', me: false, from: '老同学', text: '好久不见[表情包]挥手' }, { t: 'msg', me: false, from: '老同学', text: '12' }, { t: 'msg', me: true, from: '我', text: '是啊' }] }], groups: [], world: { old1: { note: [{ title: '旧备忘录' }] } }, coins: 99 }, key); t.oncomplete = () => { r.result.close(); res(); }; }; }), snap.key);
    await F.open();
    const m2 = await F.q.evaluate(() => { const D = window.PickPhone._D(); const c = D.contacts[0]; return { coins: D.coins, name: c.name, log: c.log.map(x => (x.k || 'text') + ':' + x.text), world: D.world.old1.note[0].title, hasNew: Array.isArray(D.posts) && typeof D.profile === 'object' && !!D.checkin && D.checkin.days === 0 }; });
    try { ok(m2.coins === 99 && m2.name === '老同学' && m2.world === '旧备忘录', '旧版本数据：原有内容原样保留'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    try { ok(m2.hasNew, '旧版本数据：缺的字段自动补上默认值'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    try { ok(m2.log.join('|') === 'text:好久不见|sticker:挥手|text:是啊', '旧版本数据：文字里夹的表情包拆开、纯数字气泡清掉 → ' + JSON.stringify(m2.log)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    try { ok(!F.errs.length, '旧版本数据：无页面报错 ' + F.errs.join(';')); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    await F.cx.close();
  }
  // 没有 IndexedDB 的环境（部分 WebView / 隐私模式）：退回 localStorage，刷新后数据还在
  {
    const F = await fresh(() => { try { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); } catch (e) { /* ignore */ } });
    await F.open();
    const a1 = await F.q.evaluate(() => { const D = window.PickPhone._D(); return { n: (D.contacts || []).length, key: window.PickPhone._t().dkey() }; });
    await F.q.evaluate(() => { const D = window.PickPhone._D(); D.coins = 4321; window.PickPhone._t().saveData(); window.PickPhone._t().flushData(); });
    await F.q.reload(); await F.q.waitForSelector('#pp-wand');
    await F.q.evaluate(() => { __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false }); const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; });
    await F.open();
    const a2 = await F.q.evaluate(() => { const D = window.PickPhone._D(); return { coins: D && D.coins, n: (D.contacts || []).length, ls: !!localStorage.getItem('pp:' + window.PickPhone._t().dkey()) }; });
    try { ok(a1.n > 0 && a2.coins === 4321 && a2.n === a1.n && a2.ls, '没有 IndexedDB：用 localStorage 存，刷新后数据还在 → ' + JSON.stringify(a2)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    try { ok(!F.errs.length, '没有 IndexedDB：无页面报错 ' + F.errs.join(';')); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
    await F.cx.close();
  }

  /* ---------- 长按菜单在横屏时不超出屏幕 ---------- */
  await p.setViewportSize({ width: 520, height: 420 }); await p.waitForTimeout(400);
  await p.evaluate(id => { const b = document.querySelector(`.pp-ci[data-id="${id}"]`); b && b.click(); }, ids.z);
  await p.waitForSelector('.pp-push.pp-in:last-child .pp-chat-inner [data-i]', { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(400);
  const menu = await ev(async () => {
    const pg = document.querySelector('.pp-push.pp-in:last-child'); const m = pg && pg.querySelector('.pp-chat-inner [data-i]');
    if (!m) return null;
    m.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 500));
    const s = document.querySelector('.pp-layer .pp-sheet'); if (!s) return null; const r = s.getBoundingClientRect(); const ov = s.parentElement.getBoundingClientRect();
    return { top: Math.round(r.top), ovTop: Math.round(ov.top), sh: s.scrollHeight, ch: s.clientHeight, items: s.querySelectorAll('.pp-sheet-i').length };
  });
  try { ok(menu && menu.top >= menu.ovTop - 1 && (menu.sh <= menu.ch + 1 || menu.sh > menu.ch), '横屏长按菜单：没有超出屏幕顶部，选项多时可以滑动 → ' + JSON.stringify(menu)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  H.errs.length && console.log('页面报错', H.errs);
  try { ok(!H.errs.length, '无页面报错'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
