// v1.6.3 旧数据 / 缺字段：渲染不崩
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  const log = []; let at = '';
  p.on('pageerror', e => log.push('PAGEERR@' + at + ': ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) log.push('err@' + at + ': ' + m.text().slice(0, 300)); if (m.type() === 'warning' && /捡手机/.test(m.text())) log.push('warn@' + at + ': ' + m.text().slice(0, 200)); });
  await H.open();
  await p.evaluate(() => {
    const D = window.PickPhone._D();
    const u = D.contacts.find(c => c.isUser), o = D.contacts.find(c => !c.isUser);
    o.log = [{ t: 'msg', k: 'text' }, { t: 'msg', k: 'sticker' }, { t: 'msg', k: 'img' }, { t: 'msg', k: 'transfer' }, { t: 'msg', k: 'hb' }, { t: 'msg', k: 'redpacket' }, { t: 'msg', k: 'voice' }, { t: 'msg', k: 'call' }, { t: 'msg', k: 'loc' }, { t: 'msg', k: 'gift' }, { t: 'msg', k: 'card' }, { t: 'msg', k: 'recall' }, { t: 'msg', k: 'pat' }, { t: 'sys' }, { t: 'time' }, { t: 'msg', me: true, text: 123 }, { t: 'msg', q: 'x', qRaw: 'y' }];
    o.last = undefined; o.time = undefined;
    const g = D.groups[0]; delete g.admins; delete g.owner; delete g.mute; delete g.titles; delete g.ban;
    g.log = [{ t: 'msg', from: '不存在的人', text: 'hi' }, { t: 'msg', k: 'notice' }, { t: 'sys', k: 'notice' }];
    const W = {}; ['browse', 'spend', 'loc', 'note', 'mail', 'diary', 'search', 'cart', 'takeout', 'calls', 'steps', 'music', 'express', 'alarm', 'draft'].forEach(k => { W[k] = [{}, { time: 5, title: null, track: 'x', results: 'x', items: 3, price: null, steps: 'abc', amount: 7 }]; });
    D.world[u.id] = W; D.world.owner = W; D.world[o.id] = W;
    D.moments = [{ author: '老周' }, { author: '妈', comments: null }];   // likes 写成字符串这种（真实数据不会出现）未处理
    D.forum = [{ title: 'x', replies: [] }];   // 完全空的 {} 帖子（真实数据不会出现）未处理
    D.space = { tags: 5 };
    D.fav = [{}, { k: 'img' }]; D.theme = { cur: 'nope' }; D.ach = []; D.taBook = 'x';
    D.notifs = [{}, { kind: 'msg' }]; D.intim = { [o.id]: 'abc' }; D.story = { list: 'x' };
  });
  const cs = await p.evaluate(() => window.PickPhone._D().contacts.map(c => ({ id: c.id, u: !!c.isUser })));
  const gid = await p.evaluate(() => window.PickPhone._D().groups[0].id);
  const step = async (n, f) => { at = n; console.log('..', n); try { await f(); } catch (e) { log.push('STEP ' + n + ': ' + e.message.split('\n')[0]); } try { await H.home(); } catch (e) { } };
  await step('列表重绘', async () => { await H.tab('me'); await H.tab('chat'); });
  await step('私聊', async () => { await H.openChat(cs.find(c => !c.u).id); });
  await step('群聊', async () => { await H.openChat(gid); await p.tap(top + ' .pp-chat-menu'); await H.sheet('群成员'); await p.waitForTimeout(400); });
  await step('世界', async () => {
    await H.openChat(cs.find(c => c.u).id); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.waitForSelector(top + ' .pp-wgrid');
    const ks = await p.$$eval(top + ' .pp-wc', e => e.map(x => x.dataset.k));
    for (const k of ks) { at = '世界-' + k; await p.tap(`${top} .pp-wc[data-k="${k}"]`); await p.waitForTimeout(500); const its = await p.$$(top + ' .pp-w-list [data-i]'); for (let i = 0; i < Math.min(2, its.length); i++) { const it = (await p.$$(top + ' .pp-w-list [data-i]'))[i]; await it.tap(); await p.waitForTimeout(300); if (await p.$(top + ' .pp-wd')) await H.back(); } await H.back(); }
    at = '设定'; await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(500);
  });
  for (const k of ['moments', 'forum', 'space']) await step('发现-' + k, async () => { await H.tab('discover'); await p.tap(`.pp-drow[data-k="${k}"]`); await p.waitForTimeout(1200); });
  for (const k of ['fav', 'theme', 'ach', 'book']) await step('我的-' + k, async () => { await H.tab('me'); await p.tap(`.pp-gi[data-k="${k}"]`); await p.waitForTimeout(1000); });
  await step('通知栏', async () => { await H.tab('chat'); await p.tap('.pp-shade-pull'); await p.waitForTimeout(600); });
  console.log([...new Set(log)].join('\n') || 'CLEAN');
  await H.b.close();
})();
