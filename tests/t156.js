// v1.5.6 冒烟：触摸补发后迟到的真点击被吞掉，同一页面不会推两层
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.6'), '版本 1.5.6');
  const xia = await H.chatId('小夏');
  await H.openChat(xia); await p.waitForTimeout(500);
  const n1 = await p.evaluate(() => document.querySelectorAll('#pp-root .pp-push').length);
  await p.evaluate(() => { const b = document.querySelector('#pp-root .pp-back'); b.click(); }); await p.waitForTimeout(400);
  // 连点两次同一个聊天：只推一层
  await H.openChat(xia); await H.openChat(xia).catch(() => {}); await p.waitForTimeout(500);
  const n2 = await p.evaluate(() => document.querySelectorAll('#pp-root .pp-push').length);
  console.log(n1, n2); ok(n2 === n1, '重复打开只推一层 ' + n2);
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
