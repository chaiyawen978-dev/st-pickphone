// v1.4.0 测试 D：更新说明弹窗、夜间模式下的新页面、「我自己的号」带进手机、小窗时没有下拉把手
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
  await p.evaluate(() => { __ES.st_pickphone = { lock: false, splash: false, sound: false }; });
  await p.evaluate(() => { const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; });
  await p.$eval('#pp-wand', e => e.click()); await p.waitForSelector('.pp-layer .pp-dlg'); await p.waitForTimeout(300);
  const cl = await p.$eval('.pp-layer .pp-dlg', e => e.textContent);
  ok(/v1\.4\.3/.test(cl) && /亲密度/.test(cl) && /朋友圈/.test(cl) && /通知栏/.test(cl) && /自动同步/.test(cl) && /不再删聊天记录/.test(cl) && /省额度/.test(cl) && /背景/.test(cl), '打开后弹出当前版本（1.4.3）更新说明');
  await H.shot('t140-changelog');
  await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(300);
  // 夜间模式
  await H.tab('me'); await p.tap('.pp-moon'); await p.waitForTimeout(300);
  await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(300);
  const bg = await p.$eval('.pp-sh-p', e => getComputedStyle(e).backgroundColor);
  ok(!/246, 246, 248/.test(bg), '夜间模式下通知栏是深色 ' + bg);
  await H.shot('t140-dark-shade');
  await p.tap('.pp-sh-grip'); await p.waitForTimeout(300);
  await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-list'); await H.shot('t140-dark-acct');
  await H.back(); await p.tap('.pp-moon'); await p.waitForTimeout(300);
  // 「我自己的号」：酒馆角色是联系人，你说的在右边
  await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-add'); await p.tap(top + ' .pp-ac-add'); await H.sheet('我自己的号');
  await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(500);
  await p.tap('.pp-chat-plus'); await H.sheet('把酒馆聊天带进手机'); await p.waitForSelector(top + ' .pp-chat-inner .pp-msg'); await p.waitForTimeout(400);
  const ms = await p.$$eval(top + ' .pp-msg[data-i]', e => e.map(x => ({ side: x.classList.contains('pp-r') ? 'r' : 'l', t: (x.querySelector('.pp-bb') || {}).textContent || '' })).slice(-2));
  ok(ms[0].side === 'r' && /你今天又加班/.test(ms[0].t) && ms[1].side === 'l' && /案子还没结/.test(ms[1].t), '登自己的号带入：你说的在右边，角色在左边 ' + JSON.stringify(ms));
  await H.home();
  // 小窗
  await p.tap('.pp-tab[data-tab=me]'); await p.evaluate(() => { document.querySelector('.pp-tomini').click(); }); await p.waitForTimeout(400);
  ok(await p.$eval('.pp-shade-pull', e => getComputedStyle(e).display === 'none'), '小窗模式不显示下拉把手');
  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
