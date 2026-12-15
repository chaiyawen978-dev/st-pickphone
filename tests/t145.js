// v1.4.5 冒烟：世界书按关键词触发（只用到的条目）；设置页只列正在用的世界书；预设名 + 条目开关
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.4.5'), '版本 1.4.5');
  await p.evaluate(() => {
    const s = __ES.st_pickphone; s.wi.on = true; s.wi.books = ['城南分局']; s.wi.off = {}; s.api.preset = true;
    __c0.chat = [{ is_user: true, name: '我', mes: '老周今天来了吗' }];
    __c0.chatCompletionSettings = { preset_settings_openai: '测试预设', prompts: [{ identifier: 'a', name: '文风', content: '文风规则AAA' }, { identifier: 'b', name: '思维链', content: '思考BBB' }, { identifier: 'c', name: '额外', content: '额外CCC' }], prompt_order: [{ character_id: 100001, order: [{ identifier: 'a', enabled: true }, { identifier: 'b', enabled: true }, { identifier: 'c', enabled: false }] }] };
  });
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(800);
  const w = await p.evaluate(() => window.PickPhone._wi('沈队', ''));
  ok(/老周是副队长/.test(w.t) && !/12人/.test(w.t) && w.hits.length === 1, '只注入被关键词触发的条目 ' + JSON.stringify(w));
  const pr = await p.evaluate(() => window.PickPhone._preset());
  ok(pr.name === '测试预设' && /AAA/.test(pr.text) && !/BBB|CCC/.test(pr.text), '预设：默认只发开着的条目 ' + pr.text);
  // 设置页：只列正在用的世界书（城南分局），不列「日常」
  await p.click(top + ' .pp-back'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(800);
  const rows = await p.$$eval(top + ' .pp-wi-row', e => e.map(x => x.dataset.b));
  ok(rows.length === 1 && rows[0] === '城南分局' && !!(await p.$(top + ' .pp-wi-more')), '世界书只显示正在用的 ' + rows.join(','));
  ok(/测试预设/.test(await p.$eval(top + ' .pp-preset-v', e => e.textContent)), '显示当前预设名');
  await p.$eval(top + ' .pp-preset-go', e => e.scrollIntoView({ block: 'center' })); await p.click(top + ' .pp-preset-go'); await p.waitForTimeout(600);
  await p.$eval(top + ' input[data-u="c"]', e => e.closest('label').click()); await p.waitForTimeout(300);
  const pr2 = await p.evaluate(() => window.PickPhone._preset());
  ok(/CCC/.test(pr2.text), '打开预设条目后会发送 ' + pr2.text);
  await H.shot('t145-preset'); await H.back(); await p.waitForTimeout(400);
  await p.$eval(top + ' .pp-wi-list', e => e.scrollIntoView({ block: 'center' })); await H.shot('t145-wi');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
