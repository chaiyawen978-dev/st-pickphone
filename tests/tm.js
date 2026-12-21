const { launch } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H; await H.open();
  await p.evaluate(() => window.PickPhone._theme('xb'));
  await H.tab('me'); await p.waitForTimeout(300);
  const tiles = await p.$$eval('.pp-push.pp-in:last-child [data-k], #pp-root [data-k]', es => es.map(e => e.dataset.k + ':' + e.textContent.trim()).slice(0, 40));
  const t = await p.$('#pp-root [data-k="mh"]'); if (t) await t.tap(); await p.waitForTimeout(500);
  await p.screenshot({ path: H.OUT + 'tm-page.png' });
  const sw = await p.$(H.top + ' .pp-mh-time'); console.log('switch', !!sw);
  if (sw) { await p.$eval(H.top + ' .pp-mh-time', e => { e.checked = false; e.dispatchEvent(new Event('change', { bubbles: true })); }); }
  console.log('notime', await p.$eval('#pp-root', e => e.classList.contains('pp-notime')));
  await p.tap(H.top + ' .pp-back'); await p.waitForTimeout(400); await H.tab('chat'); await p.waitForTimeout(300); const id = await p.$eval('.pp-ci[data-id]:not([data-g="1"])', e => e.dataset.id); await H.openChat(id);
  const lbs = await p.$$('.pp-lpick-b'); if (lbs.length) { await lbs[0].tap(); await p.waitForTimeout(400); }
  console.log('visible times', await p.$$eval(H.top + ' .pp-mrow time', es => es.filter(e => e.offsetParent).length));
  await p.screenshot({ path: H.OUT + 'tm-chat.png' });
  if (!t) console.log(tiles.join(' | '));
  console.log(H.errs.join('\n')); await H.b.close();
})();
