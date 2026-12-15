// v1.5.5 冒烟：文字中间的表情包拆开、纯数字气泡删除、≡ 菜单里的通知栏开关
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.5'), '版本 1.5.5');
  const xia = await H.chatId('小夏');
  await H.openChat(xia);
  await p.evaluate(() => { window.__R.push('小夏：哼……[表情包]小猫骄傲叉腰\n小夏：20\n小夏：好啊[表情:开心]'); });
  await H.sendTxt('在吗'); await p.waitForTimeout(200);
  const rb = await p.$(top + ' .pp-ci-reply'); if (rb) await rb.tap(); await p.waitForTimeout(4000);
  const bb = await p.$$eval(top + ' .pp-msg.pp-l .pp-bb', e => e.map(x => x.textContent));
  const stk = await p.$$eval(top + ' .pp-msg.pp-l .pp-mstk2', e => e.length);
  console.log(bb.slice(-4), stk);
  ok(!bb.some(t => /表情/.test(t)), '气泡里没有表情包文字');
  ok(!bb.some(t => /^\s*\d+\s*$/.test(t)), '没有纯数字气泡');
  ok(stk >= 2, '表情变成真表情包 ' + stk);
  await p.tap(top + ' .pp-chat-menu'); ok(await H.sheet('通知栏：已开启'), '≡ 菜单有通知栏开关');
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => localStorage.getItem('pp:shadeOff') === '1' || document.querySelector('#pp-root').classList.contains('pp-noshade')), '点了之后通知栏关闭');
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close();
})();
