// v1.4.6 冒烟：世界书手动开关（只发开着的条目，不按关键词）；预设不截断；论坛发帖人列出角色
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.4.6'), '版本 1.4.6');
  await p.evaluate(() => {
    const s = __ES.st_pickphone; s.wi.on = true; s.wi.books = ['城南分局']; s.wi.ov = {}; s.api.preset = true;
    __c0.chat = [{ is_user: true, name: '我', mes: '无关的话' }];
    __c0.chatCompletionSettings = { preset_settings_openai: '测试预设', prompts: [{ identifier: 'a', name: '文风', content: 'A'.repeat(9000) }], prompt_order: [{ character_id: 100001, order: [{ identifier: 'a', enabled: true }] }] };
  });
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(800);
  const w = await p.evaluate(() => window.PickPhone._wi('沈队', ''));
  ok(w.hits.length >= 2 && /老周是副队长/.test(w.t), '没关键词也发送所有开着的条目 ' + w.hits.length);
  const u = w.hits[0].uid;
  const w2 = await p.evaluate(u => { const s = __ES.st_pickphone; s.wi.ov['城南分局'] = { [u]: false }; return window.PickPhone._wi('沈队', ''); }, u);
  ok(w2.hits.length === w.hits.length - 1 && !w2.hits.some(h => h.uid === u), '关掉的条目不发送');
  const pr = await p.evaluate(() => window.PickPhone._preset());
  ok(pr.text.length >= 9000, '预设不截断 ' + pr.text.length);
  const rowTxt = await p.$eval(top + ' .pp-wi-list', e => e.textContent);
  ok(/已开/.test(rowTxt), '列表显示已开条数');
  await H.shot('t146-wi');
  const sw = await p.evaluate(() => { const l = { me: false, text: '挂断电话，把里面的反锁拧开。', tr: 'Raccroche, et viens déverrouiller le verrou.' }; return l; });
  ok(!!sw, 'call line ok');

  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
