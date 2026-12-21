const { launch, ok } = require('./h140');
(async () => {
  const ths = (process.argv[2] || 'xb').split(',');
  const H = await launch(); const { p } = H;
  await H.open();
  for (const th of ths) {
    await p.evaluate(t => { const d = t.startsWith('d-'); window.PickPhone._theme(d ? t.slice(2) : t); document.querySelector('#pp-root').classList.toggle('pp-dark', d); }, th);
    const id = await p.$eval('.pp-ci[data-id]:not([data-g="1"])', e => e.dataset.id); await H.openChat(id);
    const lbs = await p.$$('.pp-lpick-b'); if (lbs.length) { await lbs[1].tap(); await p.waitForTimeout(500); }
    if (th === ths[0]) { await p.evaluate(id => { const c = window.PickPhone._D().contacts.find(x => x.id === id); c.log.push({ t: 'msg', me: false, k: 'text', text: 'Mach die Zimmertür auf, oder ich benutze den Generalschlüssel. Sofort.', tr: '现在把手机放到床头柜上。不要震动。', tm: '01:39', id: 'zz1' }, { t: 'msg', me: false, k: 'text', text: '订阅第一天，先给你贴个夜猫子标签，这么晚还没睡是在等我回你吗', tm: '01:39', id: 'zz2' }); }, id); await H.home(); await H.openChat(id); await p.fill(H.top + ' .pp-ci-in', '好自恋'); await p.tap(H.top + ' .pp-bx-send'); await p.waitForTimeout(500); await p.tap(H.top + ' .pp-bx-send'); await p.waitForTimeout(2600); }
    await p.$eval(H.top + ' .pp-chat-body', e => { e.scrollTop = e.scrollHeight; });
    await p.waitForTimeout(400); await p.screenshot({ path: H.OUT + 'bx-' + th + '.png' });
    await H.home();
  }
  // 其他页面不变
  await H.tab('me'); await p.waitForTimeout(300); await p.screenshot({ path: H.OUT + 'bx-me.png' });
  console.log(H.errs.join('\n')); await H.b.close();
})();
