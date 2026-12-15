// v1.5.1 冒烟：设置 → 聊天 →「通知栏」开关；隐藏后不能下拉 / 点开，无顶部横条；重开恢复；持久化
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.1'), '版本 1.5.1');
  ok(await p.$eval('.pp-shade-pull', e => getComputedStyle(e).display !== 'none'), '默认开启：有顶部横条');
  const openSet = async () => { await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500); };
  await openSet();
  ok(await p.$eval(top + ' .pp-shade-t', e => e.checked), '设置 → 聊天：「通知栏」开关默认开');
  await p.$eval(top + ' .pp-shade-t', e => { e.checked = false; e.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(300);
  ok(await p.$eval('.pp-shade-pull', e => getComputedStyle(e).display === 'none'), '隐藏后顶部横条不显示');
  await p.$eval('.pp-shade-pull', e => e.click()); await p.waitForTimeout(400);
  ok(!(await p.$('.pp-shade')), '隐藏后点横条打不开');
  const scr = await p.$eval('.pp-screen', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 3 }; });
  const cdp = await p.context().newCDPSession(p);
  const tp = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: scr.x, y }] });
  await tp('touchStart', scr.y); for (let i = 1; i <= 8; i++) { await tp('touchMove', scr.y + i * 30); await p.waitForTimeout(16); } await tp('touchEnd'); await p.waitForTimeout(500);
  ok(!(await p.$('.pp-shade')), '隐藏后从顶部下拉打不开');
  const persisted = await p.evaluate(() => { try { return JSON.stringify(SillyTavern.getContext().extensionSettings).includes('"shadeOff":true') || JSON.stringify(localStorage).includes('shadeOff'); } catch (e) { return 'err ' + e.message; } });
  ok(persisted === true, '设置已保存 ' + persisted);
  await p.$eval(top + ' .pp-shade-t', e => { e.checked = true; e.dispatchEvent(new Event('change')); }); await p.waitForTimeout(300);
  ok(await p.$eval('.pp-shade-pull', e => getComputedStyle(e).display !== 'none'), '重新开启：横条回来');
  await p.$eval('.pp-shade-pull', e => e.click()); await p.waitForSelector('.pp-shade.pp-in', { timeout: 3000 });
  ok(!!(await p.$('.pp-shade.pp-in')), '重新开启后点横条能打开');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
