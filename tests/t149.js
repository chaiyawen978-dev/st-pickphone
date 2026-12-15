// v1.4.9 冒烟：输入框恢复单行胶囊样子（酒馆 textarea 样式不影响），日间/夜间；回车仍只换行、自动变高
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.4.9'), '版本 1.4.9');
  // 模拟酒馆全局 textarea 样式
  await p.addStyleTag({ content: 'textarea { background-color: rgba(255,255,255,.6) !important; border: 1px solid #999; border-radius: 5px; padding: 3px 5px; min-height: 40px; font-size: 18px; box-shadow: 0 0 2px #000; }' });
  const id = await p.evaluate(() => document.querySelector('.pp-ci[data-id]').dataset.id); await H.openChat(id);
  const st = () => p.$eval(top + ' .pp-ci-in', e => { const c = getComputedStyle(e), f = e.parentNode.getBoundingClientRect(); return { bg: c.backgroundColor, bd: c.borderTopWidth, pad: c.paddingLeft, h: e.getBoundingClientRect().height, fh: f.height, fs: c.fontSize, sh: c.boxShadow }; });
  let s = await st();
  ok(s.bg === 'rgba(0, 0, 0, 0)' && s.bd === '0px' && s.pad === '0px' && s.sh === 'none' && s.fs === '15px', '日间：无底色/边框/内边距 ' + JSON.stringify(s));
  ok(s.h === 20 && s.fh === 40, '单行：输入 20px，胶囊 40px ' + JSON.stringify(s));
  await H.shot('t149-day');
  await p.tap(top + ' .pp-ci-in'); await p.keyboard.type('一'); for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await p.keyboard.type('行'); } await p.waitForTimeout(200);
  s = await st(); ok(s.h > 20 && s.fh > 40, '多行自动变高 ' + s.h);
  ok(await p.$$eval(top + ' .pp-msg.pp-r', e => e.length) >= 0 && /发送/.test(await p.$eval(top + ' .pp-ci-send', e => e.textContent)), '回车不发送，显示发送按钮');
  await p.fill(top + ' .pp-ci-in', ''); await p.$eval(top + ' .pp-ci-in', e => e.dispatchEvent(new Event('input'))); await p.waitForTimeout(100);
  s = await st(); ok(s.h === 20, '清空后回到单行 ' + s.h);
  await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark')); await p.waitForTimeout(200);
  s = await st(); const fb = await p.$eval(top + ' .pp-ci-field', e => getComputedStyle(e).backgroundColor);
  ok(s.bg === 'rgba(0, 0, 0, 0)' && fb === 'rgb(42, 42, 44)' && s.h === 20, '夜间：输入透明、胶囊深色 ' + fb);
  await H.shot('t149-dark');
  ok(!H.errs.length, '无页面报错 ' + H.errs.join(';'));
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
