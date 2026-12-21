const { launch } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H; await H.open();
  await H.tab('me'); await p.waitForTimeout(300);
  await p.tap('#pp-root [data-k="dama"]'); await p.waitForTimeout(400);
  const chips = await p.$$eval(H.top + ' .pp-dm-pk', es => es.map(e => e.dataset.n)); console.log('people', chips.join(','));
  await p.$eval(H.top + ' .pp-dm-on', e => { e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); });
  const pks = await p.$$(H.top + ' .pp-dm-pk'); await pks[0].tap(); await p.waitForTimeout(150); await (await p.$$(H.top + ' .pp-dm-pk'))[2].tap(); await p.waitForTimeout(300);
  await p.screenshot({ path: H.OUT + 'dm-page.png' });
  await p.tap(H.top + ' .pp-back'); await p.waitForTimeout(400); await H.tab('chat'); await p.waitForTimeout(500);
  console.log('masked spans', await p.$$eval('#pp-root .pp-dm-m', es => es.length));
  await p.screenshot({ path: H.OUT + 'dm-list.png' });
  const id = await p.$eval('.pp-ci[data-id]:not([data-g="1"])', e => e.dataset.id); await H.openChat(id); await p.waitForTimeout(600);
  await p.screenshot({ path: H.OUT + 'dm-chat.png' });
  console.log(H.errs.join('\n')); await H.b.close();
})();
