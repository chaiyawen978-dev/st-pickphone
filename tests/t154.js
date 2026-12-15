// v1.5.4 冒烟：每个聊天自己的通知栏开关
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.4'), '版本 1.5.4');
  const xia = await H.chatId('小夏'), zhou = await H.chatId('老周');
  await p.evaluate(() => { window.PickPhone._D().notifs = []; });
  // 默认开：小夏的回复进通知栏
  await H.taSet(xia);
  ok(await p.$eval(`${top} input[data-fl="shade"]`, e => e.checked), 'TA的设定里有「通知栏」开关，默认开');
  await H.home(); await H.openChat(xia); await H.sendTxt('在吗'); await p.waitForTimeout(200);
  const rb = await p.$(top + ' .pp-ci-reply'); if (rb) await rb.tap(); await p.waitForTimeout(2500);
  const n1 = await p.evaluate(() => window.PickPhone._D().notifs.filter(n => n.kind === 'msg').length);
  ok(n1 >= 1, '开启时TA的消息进通知栏 ' + n1);
  ok(!(await p.evaluate(() => document.querySelector('#pp-root').classList.contains('pp-noshade'))), '开启的聊天里能拉通知栏');
  await H.home();
  // 老周隐藏
  await H.taSet(zhou); await H.flip('shade');
  ok(await p.evaluate(() => document.querySelector('#pp-root').classList.contains('pp-noshade')), '隐藏后在这个聊天里拉不出通知栏');
  await H.home();
  ok(!(await p.evaluate(() => document.querySelector('#pp-root').classList.contains('pp-noshade'))), '回到列表通知栏恢复');
  const before = await p.evaluate(() => window.PickPhone._D().notifs.length);
  await H.openChat(zhou); await H.sendTxt('报告'); await p.waitForTimeout(200);
  const rb2 = await p.$(top + ' .pp-ci-reply'); if (rb2) await rb2.tap(); await p.waitForTimeout(2500);
  const z = await p.evaluate(id => window.PickPhone._D().notifs.filter(n => n.cid === id).length, zhou);
  ok(z === 0, '隐藏的聊天消息不进通知栏');
  ok(await p.evaluate(() => document.querySelector('#pp-root').classList.contains('pp-noshade')), '在老周聊天里通知栏不可用');
  await H.home();
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
