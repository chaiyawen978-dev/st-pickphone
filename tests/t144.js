// v1.4.4 冒烟：回车不发送、点发送才发；送礼不弹框；论坛选发帖人 + 新类型；括号表情 → 表情包；通知逐条；版本
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.4.4'), '版本 1.4.4');
  const r = await p.evaluate(() => window.PickPhone._parse('Raymond：看到了……但我懒得去拿嘛[委屈]\nRaymond：[表情:哭]\nRaymond：[语音通话]', []));
  ok(r.length === 4 && r[0].text === '看到了……但我懒得去拿嘛' && r[1].k === 'sticker' && r[1].text === '委屈' && r[2].k === 'sticker' && /语音通话/.test(r[3].text), '括号表情变成真表情包 ' + JSON.stringify(r));
  const id = await p.evaluate(() => document.querySelector('.pp-ci[data-id]').dataset.id); await H.openChat(id);
  const n0 = await p.$$eval(top + ' .pp-msg[data-i]', e => e.length);
  await p.tap(top + ' .pp-ci-in'); await p.keyboard.type('第一行'); await p.keyboard.press('Enter'); await p.keyboard.type('第二行'); await p.waitForTimeout(300);
  const v = await p.$eval(top + ' .pp-ci-in', e => e.value);
  const n1 = await p.$$eval(top + ' .pp-msg[data-i]', e => e.length);
  ok(v === '第一行\n第二行' && n1 === n0, '回车只换行不发送 ' + JSON.stringify(v));
  ok(/发送/.test(await p.$eval(top + ' .pp-ci-send', e => e.textContent)), '有字时按钮显示「发送」');
  await p.tap(top + ' .pp-ci-send'); await p.waitForTimeout(500);
  const last = await p.$$eval(top + ' .pp-msg.pp-r .pp-bb', e => e.map(x => x.textContent).pop());
  ok(/第一行\s*第二行/.test(last || ''), '点发送才发出 ' + last);
  await p.waitForTimeout(1500);
  await p.tap(top + ' .pp-ci-gift'); await p.waitForTimeout(400); await p.tap(top + ' .pp-gf-i[data-i="12"]'); await p.waitForTimeout(500);
  ok(!(await p.$('.pp-layer .pp-dlg')), '送礼不弹确认框');
  ok(await p.$$eval(top + ' .pp-mgift', e => e.length) > 0, '礼物直接送出');
  await H.shot('t144-chat');
  await p.waitForTimeout(1500); await H.home();
  // 论坛
  await H.tab('discover'); await p.tap('.pp-drow[data-k=forum]'); await p.waitForTimeout(500);
  await p.tap(top + ' .pp-f-add'); await H.sheet('批量生成');
  const kinds = await p.$$eval(top + ' .pp-fgen-k .pp-chip', e => e.map(x => x.textContent));
  ok(kinds.length === 17 && kinds.includes('投票') && kinds.includes('同人') && !!(await p.$(top + ' .pp-fgen-who')), '论坛 17 种类型 + 发帖人 ' + kinds.join(','));
  await p.tap(top + ' .pp-fgen-who'); await p.waitForTimeout(500);
  const opts = await p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent));
  ok(opts[0].includes('AI挑选') && opts.some(x => /NPC/.test(x)), '发帖人选项 ' + opts.join('|'));
  await H.shot('t144-forum');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
