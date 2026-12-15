// v1.6.3 找 bug 巡检：点遍主要页面，收集报错（pageerror / console.error）
const { launch, ok } = require('./h140');
const MODE = process.argv[2] || 'fresh'; const PART = process.argv[3] || 'a,b,c,d';
const want = k => PART.split(',').includes(k);
(async () => {
  const H = await launch(); const { p, top } = H;
  const log = [];
  p.on('close', () => console.log('PAGE CLOSED')); p.on('crash', () => console.log('PAGE CRASH'));
  p.on('pageerror', e => log.push('PAGEERR@' + H.__at + ': ' + e.message));
  p.on('console', m => { if ((m.type() === 'error' && !/Failed to load resource/.test(m.text())) || (m.type() === 'warning' && /捡手机/.test(m.text()))) log.push(m.type() + '@' + H.__at + ': ' + m.text().slice(0, 300)); });
  const at = s => { H.__at = s; };
  const safe = async (name, fn) => { at(name); console.log('..', name); try { await fn(); } catch (e) { log.push('STEP-FAIL ' + name + ': ' + e.message.split('\n')[0]); } try { await H.home(); } catch (e) { /* */ } };
  await H.open();
  if (MODE === 'dark') await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark'));
  const cs = await p.evaluate(() => window.PickPhone._D().contacts.map(c => ({ id: c.id, n: c.name, u: !!c.isUser })));
  const gid = await p.evaluate(() => (window.PickPhone._D().groups[0] || {}).id);
  if (want('a')) {
  // 私聊
  await safe('私聊', async () => { await H.openChat(cs[1].id); await H.sendTxt('在吗'); await p.waitForTimeout(300); const rb = await p.$(top + ' .pp-ci-reply'); if (rb) { await rb.tap(); await rb.tap().catch(() => {}); } await p.waitForTimeout(2500); });
  await safe('私聊-双击回复', async () => { await H.openChat(cs[1].id); const n0 = await p.evaluate(() => window.__replies.length); await H.sendTxt('再问'); await p.waitForTimeout(200); const rb = await p.$(top + ' .pp-ci-reply'); if (rb) { await p.evaluate(s => { const b = document.querySelector(s); b.click(); b.click(); b.click(); }, top + ' .pp-ci-reply'); } await p.waitForTimeout(2500); const n1 = await p.evaluate(() => window.__replies.length); if (n1 - n0 > 1) log.push('BUG 双击回复按钮生成了 ' + (n1 - n0) + ' 次'); });
  await safe('群聊', async () => { await H.openChat(gid); await H.sendTxt('大家好'); await p.waitForTimeout(300); const rb = await p.$(top + ' .pp-ci-reply'); if (rb) await rb.tap(); await p.waitForTimeout(2500); await p.tap(top + ' .pp-chat-menu'); await p.waitForTimeout(500); const items = await p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent)); log.push('INFO 群菜单 ' + items.join('|')); });
  // 通话：见 t137
  }
  if (want('b')) {
  // 发现
  for (const k of ['moments', 'forum', 'space', 'company', 'welfare', 'archive']) await safe('发现-' + k, async () => { await H.tab('discover'); await p.tap(`.pp-drow[data-k="${k}"]`); await p.waitForTimeout(2500); });
  // 我的
  for (const k of ['persona', 'bg', 'wallet', 'fb', 'vf', 'teen', 'sos', 'bday', 'fav', 'theme', 'ach', 'book', 'more']) await safe('我的-' + k, async () => { await H.tab('me'); await p.tap(`.pp-gi[data-k="${k}"]`); await p.waitForTimeout(1500); if (await p.$('.pp-layer .pp-dlg-no')) await p.tap('.pp-layer .pp-dlg-no'); });
  await safe('设置', async () => { await H.tab('me'); await p.tap('.pp-gi[data-k="more"]'); await p.waitForTimeout(400); await p.tap(top + ' .pp-ml-i[data-k="acct"]'); await p.waitForTimeout(800); const sub = await p.$$eval(top + ' .pp-set-link', e => e.length); for (let i = 0; i < sub; i++) { at('设置-' + i); const ls = await p.$$(top + ' .pp-set-link'); if (!ls[i]) break; const n = await ls[i].textContent(); if (/清空|删除|重置|导出|导入/.test(n)) continue; await ls[i].scrollIntoViewIfNeeded(); await ls[i].tap().catch(()=>{}); await p.waitForTimeout(600); if (await p.$('.pp-layer .pp-dlg-no')) await p.tap('.pp-layer .pp-dlg-no'); if (await p.$('.pp-layer .pp-sheet-i')) { await p.mouse.click(5,5); await p.waitForTimeout(400);} const d = await p.$$('.pp-push.pp-in'); if (d.length > 2) await H.back(); } await p.evaluate(()=>document.querySelectorAll('.pp-layer').forEach(x=>x.remove())); await H.tab('me'); await p.tap('.pp-gi[data-k="more"]'); await p.waitForTimeout(300); await p.tap(top + ' .pp-ml-i[data-k="log"]'); await p.waitForTimeout(500); });
  }
  if (want('c')) {
  // 人物 & TA的世界
  await safe('人物-世界', async () => {
    await H.openChat(cs.find(c => c.u).id); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.waitForSelector(top + ' .pp-wgrid'); await p.waitForTimeout(300);
    await p.tap(top + ' .pp-wgen-all');
    await p.waitForFunction(t => { const b = document.querySelector(t + ' .pp-wgen-all'); return b && !b.disabled && /一键生成/.test(b.textContent); }, top, { timeout: 30000 }).catch(() => log.push('INFO 一键生成超时'));
    const ks = await p.$$eval(top + ' .pp-wc', e => e.map(x => x.dataset.k));
    for (const k of ks) { at('世界-' + k); await p.tap(`${top} .pp-wc[data-k="${k}"]`); await p.waitForTimeout(1500); const it = await p.$(top + ' .pp-w-list [data-i]'); if (it) { await it.tap(); await p.waitForTimeout(400); await H.back(); } await H.back(); }
    at('TA的设定'); await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(600);
  });
  }
  if (want('d')) {
  await safe('剧情线', async () => { await H.openChat(cs[1].id); await p.tap(top + ' .pp-chat-menu'); await p.waitForTimeout(400); const ok2 = await H.sheet('剧情线'); if (!ok2) { log.push('INFO 菜单无剧情线'); return; } await p.waitForTimeout(400); });
  await safe('人物tab', async () => { await H.tab('people'); await p.tap('.pp-pi[data-id="owner"]'); await p.waitForTimeout(1500); });
  await safe('通知栏', async () => { await p.tap('.pp-shade-pull'); await p.waitForTimeout(600); const g = await p.$('.pp-sh-grip'); if (g) await g.tap(); await p.waitForTimeout(400); });
  // 关掉再打开手机 3 次：查重复监听
  await safe('重开', async () => {
    const cnt = () => p.evaluate(() => document.querySelectorAll('#pp-root, .pp-shade-pull, .pp-tabbar').length);
    const c0 = await cnt();
    for (let i = 0; i < 3; i++) { await p.evaluate(() => window.PickPhone.close()); await p.waitForTimeout(400); await p.evaluate(() => window.PickPhone.open()); await p.waitForTimeout(900); }
    const c1 = await cnt(); if (c1 !== c0) log.push('BUG 重开后节点数 ' + c0 + '→' + c1);
    // 发一条消息看提示音/通知是否被触发多次
  });
  }
  await p.waitForTimeout(1000);
  const out = [...new Set(log)].concat(H.errs.map(e => 'H.err ' + e));
  console.log([...new Set(H.resp404)].join('\n')); console.log(out.join('\n') || 'CLEAN');
  await H.b.close();
})();
