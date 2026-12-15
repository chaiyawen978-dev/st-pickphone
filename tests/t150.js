// v1.5.0 冒烟：发送不自动回复，点「回复」才回；可连发多条；翻译里的 [引用:] 不显示，引用块在气泡下
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.0'), '版本 1.5.0');
  const id = await p.evaluate(() => document.querySelector('.pp-ci[data-id]').dataset.id); await H.openChat(id);
  const send = async t => { await p.fill(top + ' .pp-ci-in', t); await p.$eval(top + ' .pp-ci-in', e => e.dispatchEvent(new Event('input'))); await p.tap(top + ' .pp-ci-send'); await p.waitForTimeout(300); };
  const n0 = await p.evaluate(() => window.__replies.length);
  await send('第一条'); await send('第二条'); await p.waitForTimeout(1500);
  ok(await p.evaluate(n => window.__replies.length === n, n0), '发送两条后没有自动回复');
  ok(await p.$eval(top + ' .pp-ci-reply', e => getComputedStyle(e).display !== 'none'), '「回复」按钮出现');
  await p.evaluate(() => { window.__R.push('小夏：[引用:第一条]嗯|||[引用:第一条]嗯嗯'); });
  await p.tap(top + ' .pp-ci-reply'); await p.waitForTimeout(1800);
  const u = await p.evaluate(() => window.__replies[window.__replies.length - 1] || '');
  ok(await p.evaluate(n => window.__replies.length === n + 1, n0), '点回复后生成一次');
  ok(/连续发了 \d+ 条/.test(u), "提示里包含连发多条 " + (u.match(/连续发了 \d+ 条/) || [""])[0]);
  const html = await p.$eval(top + ' .pp-chat-body', e => e.innerText);
  ok(!/\[引用/.test(html), '气泡里不显示 [引用:] ' );
  const q = await p.evaluate(t => { const m = [...document.querySelectorAll(t + ' .pp-msg.pp-l')].pop(); const qb = m && m.querySelector('.pp-quote'); return qb ? { txt: qb.innerText, after: !!qb.previousElementSibling && qb.previousElementSibling.classList.contains('pp-mrow') } : null; }, top);
  ok(q && /第一条/.test(q.txt) && q.after, '引用块指向第一条且在气泡下 ' + JSON.stringify(q));
  ok(await p.$eval(top + ' .pp-ci-reply', e => getComputedStyle(e).display === 'none'), '回复后按钮隐藏');
  await H.shot('t150');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
