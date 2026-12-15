// v1.6.3 冒烟（只修 bug）：新页面里连点、连点去重、切换角色不串数据、重开手机收尾、夜间模式
const { launch, ok } = require('./h140'); const CT = require('./contrast');
(async () => {
  const H = await launch(); const { p, top } = H; await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.6.3'), '版本 1.6.3');
  // 1. 「更多」刚打开就点「常见问题」
  await H.tab('me'); await p.evaluate(() => document.querySelector('.pp-gi[data-k="more"]').click()); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('.pp-push:last-child .pp-ml-i[data-k="faq"]').click()); await p.waitForTimeout(500);
  ok(/常见问题/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '新页面里 0.6 秒内的点击照常打开下一页');
  await H.home();
  // 2. 同一个入口连点两次只推一页
  await H.tab('me'); await p.evaluate(() => { const b = document.querySelector('.pp-gi[data-k="more"]'); b.click(); setTimeout(() => b.click(), 200); }); await p.waitForTimeout(600);
  ok(await p.$$eval('.pp-push', e => e.length) === 1, '同一入口连点只推一页');
  await H.home();
  // 4. 夜间模式：运势卡 / 搜索结果
  await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark'));
  await H.tab('people'); await p.tap('.pp-pi[data-id="owner"]'); await p.waitForTimeout(800);
  const bad = (await p.evaluate(CT, top + ' .pp-ft')).filter(x => x.cr < 2.5 && !/★/.test(x.t));
  ok(!bad.length, '夜间：今日运势卡文字看得清 ' + JSON.stringify(bad));
  await H.home(); await p.evaluate(() => document.getElementById('pp-root').classList.remove('pp-dark'));
  // 5. 生成途中切换角色：结果不写进新角色的手机
  await p.evaluate(() => { const c0 = window.__c0; const L = {}; c0.eventTypes = { CHAT_CHANGED: 'cc' }; c0.eventSource = { on: (k, f) => { (L[k] = L[k] || []).push(f); }, emit: (k, ...a) => (L[k] || []).forEach(f => f(...a)) }; window.__hooked = () => !!(L.cc && L.cc.length); });
  await p.waitForFunction(() => window.__hooked(), null, { timeout: 8000 });
  await p.evaluate(() => { const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/一次生成|手机里的「/.test(u)) { await new Promise(r => setTimeout(r, 1500)); const o2 = {}; (u.match(/"(\w+)":\[…\]/g) || []).forEach(x => { const k = x.match(/"(\w+)"/)[1]; o2[k] = [{ title: 'OLD', content: 'OLD', time: '今天' }]; }); return /一次生成/.test(u) ? JSON.stringify(o2) : '[{"title":"OLD","content":"OLD"}]'; } return m(s, u, o); }; });
  const cid = await p.evaluate(() => window.PickPhone._D().contacts.find(c => c.isUser).id);
  await H.tab('chat'); await H.openChat(cid); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.waitForSelector(top + ' .pp-wgrid');
  await p.tap(top + ' .pp-wgen-all'); await p.waitForTimeout(300);
  await p.evaluate(() => { const c0 = window.__c0; c0.characters.push({ name: '新角色', avatar: 'new.png', description: '另一个人' }); c0.characterId = 1; c0.eventSource.emit('cc'); });
  await p.waitForTimeout(6000);
  const r = await p.evaluate(() => { const D = window.PickPhone._D(); return { owner: D.owner, w: JSON.stringify(D.world) }; });
  ok(r.owner === '新角色' && !/OLD/.test(r.w), '切换角色后，旧角色还在生成的TA的世界没有写进新角色的手机 ' + r.w.slice(0, 80));
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
