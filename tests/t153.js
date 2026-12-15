// v1.5.3 冒烟：进聊天先选语言再生成；外语行漏翻自动补译
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.3'), '版本 1.5.3');
  const id = await p.evaluate(() => {
    const D = window.PickPhone._D(); const c = D.contacts.find(x => !x.group && !x.isUser) || D.contacts[0];
    c.log = []; delete c.langSet; delete c.native; delete c.sayZh; window.__gen = 0;
    const m = window.__ppMock; window.__ppMock = async (s, u, o) => {
      if (/写出/.test(u) && /聊天记录/.test(u)) { window.__gen++; window.__genU = u; return `#时间 昨天 21:00\n${c.name}：Ce n'est rien.\n${c.name}：Ton poignet va mieux ?`; }
      if (/外语聊天消息/.test(s)) { window.__fill = (window.__fill || 0) + 1; return '["没什么。","你的手腕好点了吗？"]'; }
      return m(s, u, o);
    };
    return c.id;
  });
  await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForTimeout(800);
  ok(!!await p.$('.pp-lpick'), '先显示语言选择');
  ok(await p.evaluate(() => window.__gen === 0), '选之前不生成');
  await p.screenshot({ path: H.OUT + 't153-pick.png' });
  await p.tap('.pp-lpick-b[data-k="fr"]'); await p.waitForTimeout(2500);
  const r = await p.evaluate(id => { const c = window.PickPhone._D().contacts.find(x => x.id === id); return { gen: window.__gen, nat: c.native, set: c.langSet, rule: /法语/.test(window.__genU || ''), tr: (c.log || []).filter(x => x.tr).length, fill: window.__fill || 0, bi: document.querySelectorAll('.pp-push.pp-in:last-child .pp-tr').length }; }, id);
  ok(r.gen === 1 && r.nat && r.nat.k === 'fr' && r.set, '选完才生成且保存 ' + JSON.stringify(r));
  ok(r.rule, '提示词带法语规则');
  ok(r.tr === 2 && r.bi === 2, '每条外语都显示双语');
  await p.screenshot({ path: H.OUT + 't153-chat.png' });
  await H.back();
  await p.evaluate(id => { const c = window.PickPhone._D().contacts.find(x => x.id === id); c.log = [{ t: 'msg', me: false, from: c.name, k: 'text', text: "Ce n'est rien." }, { t: 'msg', me: true, k: 'text', text: '好多了' }, { t: 'msg', me: false, from: c.name, k: 'text', text: 'Ton poignet va mieux ?' }]; window.__fill = 0; }, id);
  await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForTimeout(1200);
  const f = await p.evaluate(() => ({ fill: window.__fill, bi: document.querySelectorAll('.pp-push.pp-in:last-child .pp-tr').length }));
  ok(!await p.$('.pp-lpick') && f.fill === 1 && f.bi === 2, '再进不弹；漏翻的行一次补译并显示 ' + JSON.stringify(f));
  await H.back(); await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForTimeout(600);
  ok(await p.evaluate(() => window.__fill === 1), '已缓存，不重复补译');
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
