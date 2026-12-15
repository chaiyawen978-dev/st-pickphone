// v1.4.8 冒烟：论坛外语帖子——标题 / 正文 / 回帖都有中文翻译；ctr 误放标题翻译会被纠正；漏翻的一次批量补译
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.4.8'), '版本 1.4.8');
  await p.evaluate(() => { const m = window.__ppMock; window.__trCalls = []; window.__ppMock = async (sys, u, ov) => {
    if (/你是翻译/.test(sys)) { window.__trCalls.push(u); const n = (u.match(/^\d+\. /gm) || []).length; return JSON.stringify(Array.from({ length: n }, (_, i) => '补译' + (i + 1))); }
    if (/生成一篇论坛/.test(u)) return JSON.stringify({ title: 'Sur la gestion des limites contractuelles', author: 'Raymond', content: "Un contrat privé strictement encadré a subi une altération unilatérale en raison d'un message envoyé par inadvertance par la contrepartie. Faut-il restreindre ses marges ?", ctr: '关于契约边界的管理', replies: [{ nick: 'Silencieux_99', who: '', to: '', text: 'Il faut parler calmement.', tr: '要冷静地谈谈。' }, { nick: 'Lune', who: '', to: '', text: "C'est compliqué." }, { nick: '吃瓜', who: '', to: '', text: '看不懂但大受震撼' }] });
    return m(sys, u, ov); }; });
  await H.tab('discover'); await p.tap('.pp-drow[data-k=forum]'); await p.waitForTimeout(500);
  await p.tap(top + ' .pp-f-add'); ok(await H.sheet('让AI生成一篇'), '菜单：让AI生成一篇');
  await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(380); await p.tap('.pp-layer .pp-sheet-i[data-i="0"]');
  await p.waitForFunction(t => document.querySelectorAll(t + ' .pp-fc').length > 0, top, { timeout: 8000 }); await p.waitForTimeout(400);
  await p.tap(top + ' .pp-fc'); await p.waitForSelector(top + ' .pp-fp'); await p.waitForTimeout(1200);
  const g = s => p.$eval(top + ' ' + s, e => e.textContent).catch(() => '');
  ok(/关于契约边界的管理/.test(await g('.pp-fp-ttr')), '标题下：标题翻译（从 ctr 纠正过来）');
  ok(/补译1/.test(await g('.pp-fp-c .pp-tr')), '正文下：正文翻译（批量补译）');
  const trs = await p.$$eval(top + ' .pp-fp-r', a => a.map(x => (x.querySelector('.pp-fp-tr') || {}).textContent || ''));
  ok(trs[0] === '要冷静地谈谈。' && trs[1] === '补译2' && trs[2] === '', '回帖：外语都有翻译，中文不加 ' + JSON.stringify(trs));
  ok(await p.evaluate(() => window.__trCalls.length) === 1, '补译只调一次（批量）');
  await H.shot('t148-forum-tr');
  await H.back(); await p.tap(top + ' .pp-fc'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => window.__trCalls.length) === 1, '再打开不重复调用（已缓存）');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
