// v1.4.0 测试 C：多账号切换、酒馆一键带进手机、精简版 / TT 酒馆兼容（没有扩展设置、事件、魔棒菜单）
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  const xia = await H.chatId('小夏');

  /* 1. 酒馆一键带进手机 */
  await p.tap('.pp-chat-plus'); ok(await H.sheet('把酒馆聊天带进手机'), '聊天页 + 菜单有「把酒馆聊天带进手机」');
  await p.waitForSelector(top + ' .pp-chat-inner .pp-msg'); await p.waitForTimeout(500);
  ok(/小夏/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '带入后打开和「你」（小夏）的私聊');
  const ms = await p.$$eval(top + ' .pp-msg[data-i]', e => e.map(x => ({ side: x.classList.contains('pp-r') ? 'r' : 'l', t: (x.querySelector('.pp-bb') || {}).textContent || '' })));
  const tail = ms.slice(-2);
  ok(tail.length === 2 && tail[0].side === 'l' && /你今天又加班/.test(tail[0].t) && tail[1].side === 'r' && /嗯，案子还没结/.test(tail[1].t), '酒馆里你说的在左边（你），角色说的在右边（机主） ' + JSON.stringify(tail));
  ok(!/揉了揉眉心/.test(tail[1].t), '去掉了动作描写，只留台词');
  ok(/从酒馆带入/.test(await p.$eval(top + ' .pp-chat-inner', e => e.textContent)), '有「从酒馆带入」时间条');
  await H.shot('t140-st-import');
  await H.home();
  await p.tap('.pp-chat-plus'); await H.sheet('把酒馆聊天带进手机'); await p.waitForTimeout(300);
  ok(/没有新的对话/.test(await H.toasts()), '再点一次：没有新内容就不重复带入');
  await p.evaluate(() => { window.__c0.chat.push({ is_user: true, name: '林夏', mes: '那我等你。' }, { is_user: false, name: '沈砚', mes: '*看了眼表* “别等，早点睡。”' }); });
  await p.waitForTimeout(1800);
  await p.tap('.pp-chat-plus'); await H.sheet('把酒馆聊天带进手机'); await p.waitForSelector(top + ' .pp-chat-inner .pp-msg'); await p.waitForTimeout(500);
  const ms2 = await p.$$eval(top + ' .pp-msg[data-i] .pp-bb', e => e.map(x => x.textContent));
  ok(ms2.filter(t => /你今天又加班/.test(t)).length === 1 && /那我等你/.test(ms2[ms2.length - 2]) && /别等，早点睡/.test(ms2[ms2.length - 1]), '酒馆有新对话：只带入新的两条 ' + JSON.stringify(ms2.slice(-2)));
  await H.home();
  // 扩展设置面板里的按钮
  ok(!!(await p.$('#pp-settings .pp-st-imp')), '酒馆扩展设置里有「一键带进手机」按钮');

  /* 2. 多账号切换 */
  await H.tab('me'); await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-list');
  let ac = await p.$$eval(top + ' .pp-ac-r', e => e.map(x => x.textContent));
  ok(ac.length === 1 && /沈砚/.test(ac[0]) && /当前使用/.test(ac[0]), '账号列表里有当前登录的号 ' + JSON.stringify(ac));
  await H.shot('t140-acct-1');
  await p.tap(top + ' .pp-ac-add'); await H.sheet('我自己的号');
  await p.waitForTimeout(1500); if (await p.$('.pp-layer .pp-dlg-ok')) await p.tap('.pp-layer .pp-dlg-ok');
  await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(400);
  await H.tab('me');
  ok(/林夏/.test(await p.$eval('.pp-me-info b', e => e.textContent)), '切到「我自己的号」：手机主人变成林夏');
  await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-list');
  ac = await p.$$eval(top + ' .pp-ac-r', e => e.map(x => ({ t: x.textContent, on: x.classList.contains('pp-on') })));
  ok(ac.length === 2 && ac[0].on && /林夏/.test(ac[0].t) && /沈砚/.test(ac[1].t), '两个账号都在列表里，当前的排最前 ' + JSON.stringify(ac));
  await H.shot('t140-acct-2');
  await p.tap(top + ' .pp-ac-r:not(.pp-on)'); await p.waitForTimeout(1500); if (await p.$('.pp-layer .pp-dlg-ok')) await p.tap('.pp-layer .pp-dlg-ok');
  await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(400);
  await H.tab('me');
  ok(/沈砚/.test(await p.$eval('.pp-me-info b', e => e.textContent)), '一点就切回角色的号');
  await H.tab('chat');
  ok(/嗯，案子还没结|早点睡/.test(await p.$eval(`.pp-ci[data-id="${xia}"]`, e => e.textContent).catch(() => '')), '切回来以后原来的数据还在（带入的聊天）');
  // 移除账号
  await H.tab('me'); await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-x');
  await p.tap(top + ' .pp-ac-x'); await p.waitForTimeout(300);
  ok((await p.$$eval(top + ' .pp-ac-r', e => e.length)) === 1, '可以从列表移除不用的账号');
  ok(!(await H.noOverflow()), '账号页无横向溢出');
  await H.home();
  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const ce = H.cerr.filter(x => !/scripts\/(world-info|personas)\.js|Failed to load resource|requestfailed .*thumbnail/.test(x));
  ok(ce.length === 0, '无控制台错误（除了模拟环境里没有的酒馆脚本 404） ' + ce.join(' | '));

  /* 3. 精简版 / TT 酒馆：没有 extensionSettings、saveSettingsDebounced、eventSource、扩展菜单 */
  const p2 = await p.context().newPage(); const e2 = [], c2 = [];
  p2.on('pageerror', e => e2.push(e.message)); p2.on('console', m => { if (m.type() === 'error') c2.push(m.text()); });
  await p2.goto('http://127.0.0.1:8765/tests/harness_tt.html');
  await p2.waitForSelector('#pp-fab', { timeout: 15000 }).catch(() => {});
  ok(!!(await p2.$('#pp-fab')), '没有魔棒菜单时出现浮动入口');
  await p2.evaluate(v => { localStorage.setItem('pp:settings', JSON.stringify({ st_pickphone: { lock: false, splash: false, seenVersion: v } })); window.__ppSettings = null; }, require('../manifest.json').version);
  await p2.tap('#pp-fab'); await p2.waitForSelector('.pp-ci[data-id]', { timeout: 15000 }).catch(() => {});
  ok(!!(await p2.$('.pp-ci[data-id]')), '点浮动入口能打开手机并生成联系人');
  await p2.screenshot({ path: H.OUT + 't140-tt.png' });
  await p2.click('.pp-tab[data-tab=me]'); await p2.waitForTimeout(300); await p2.tap('.pp-moon'); await p2.waitForTimeout(400);
  const ls = await p2.evaluate(() => JSON.parse(localStorage.getItem('pp:settings') || '{}'));
  ok(ls.st_pickphone && ls.st_pickphone.dark === true, '设置改存到浏览器本地（夜间模式已保存）');
  await p2.tap('.pp-moon'); await p2.waitForTimeout(300);
  // 新功能在这种环境下也能用
  await p2.tap('.pp-gi[data-k=bday]'); await p2.waitForSelector('.pp-push.pp-in:last-child .pp-bd-r');
  ok(true, '生日页能打开');
  await p2.tap('.pp-push.pp-in:last-child .pp-back'); await p2.waitForTimeout(300);
  await p2.tap('.pp-shade-pull'); await p2.waitForSelector('.pp-shade.pp-in'); ok(true, '通知栏能打开');
  await p2.tap('.pp-sh-grip'); await p2.waitForTimeout(300);
  ok(e2.length === 0, 'TT 环境无页面错误 ' + e2.join(' | '));
  const ce2 = c2.filter(x => !/Failed to load resource/.test(x));
  ok(ce2.length === 0, 'TT 环境无控制台错误 ' + ce2.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
