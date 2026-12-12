const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const OUT = __dirname + '/shots/'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const vw = process.argv[2] === 'desk' ? { width: 1280, height: 860 } : { width: 390, height: 844 };
  const p = await b.newPage({ viewport: vw, deviceScaleFactor: 2, isMobile: vw.width < 500, hasTouch: vw.width < 500 });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/tests/harness.html');
  await p.waitForSelector('#pp-wand');
  const shot = async n => { await p.waitForTimeout(450); await p.screenshot({ path: OUT + n + '.png' }); };
  const c = s => p.click(s);
  await c('#pp-wand'); await p.waitForTimeout(500); await shot('00-splash');
  if (vw.width > 500) { await p.waitForTimeout(1400); await shot('desk'); console.log(errs.join('\n')); await b.close(); return; }
  await p.waitForTimeout(1400); await shot('01-changelog');
  await c('.pp-dlg-ok'); await shot('02-chatlist');
  await c('.pp-ci[data-id]:not([data-g="1"])'); await p.waitForTimeout(600); await shot('03-chat');
  await c('.pp-cplus'); await shot('04-panel');
  await c('.pp-cplus');
  await p.fill('.pp-ci-in', '在吗'); await p.press('.pp-ci-in', 'Enter'); await p.waitForTimeout(700); await shot('05-reply');
  await c('.pp-chat-menu'); await shot('06-chatmenu'); await c('.pp-cancel'); await p.waitForTimeout(300);
  await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(400);
  // 群聊
  await c('.pp-ci[data-g="1"]'); await p.waitForTimeout(600); await shot('07-group'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(400);
  // 人物
  await c('.pp-tab[data-tab=people]'); await shot('08-people');
  await c('.pp-pi'); await shot('09-person');
  await c('.pp-pd-menu'); await shot('10-psheet'); await c('.pp-cancel'); await p.waitForTimeout(300);
  await c('.pp-pd-share'); await shot('11-share'); await c('.pp-share-x'); await p.waitForTimeout(300);
  await c('.pp-wc[data-k=spend]'); await p.waitForTimeout(500); await shot('12-world');
  await c('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-ptab[data-k=kl]'); await shot('13-kuolie');
  await c('.pp-find'); await p.waitForTimeout(500); await shot('13b-match');
  await c('.pp-orb-me'); await shot('14-create'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-ptab[data-k=xxf]'); await shot('15-xxf-empty');
  await c('.pp-people-plus'); await c('.pp-dlg-ok'); await p.waitForTimeout(800); await shot('16-post');
  await c('.pp-swipe-hint'); await shot('16b-post2');
  await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300); await shot('17-xxf-list');
  // 发现
  await c('.pp-tab[data-tab=discover]'); await shot('18-discover');
  await c('.pp-drow[data-k=moments]'); await p.waitForTimeout(500); await shot('19-moments');
  await c('.pp-m-add'); await shot('20-fa-quan'); await c('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-drow[data-k=forum]'); await shot('21-forum'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-drow[data-k=space]'); await shot('22-space');
  await p.evaluate(() => document.querySelector('.pp-push.pp-in .pp-scroll').scrollTop = 600); await shot('22b-space-low');
  await c('.pp-sp-row[data-k=impress]'); await p.waitForTimeout(400); await shot('23-space-item');
  await c('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-drow[data-k=company]'); await shot('24-company'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-drow[data-k=welfare]'); await shot('25-welfare'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-tab[data-tab=me]'); await shot('26-me');
  await c('.pp-me-edit'); await shot('27-edit'); await c('.pp-push.pp-in .pp-back'); await p.waitForTimeout(300);
  await c('.pp-gi[data-k=more]'); await shot('28-settings');
  await p.click('.pp-api-mode button[data-v=custom]'); await shot('28b-settings-custom');
  const text = await p.evaluate(() => [...document.querySelectorAll('.pp-push')].length);
  console.log('stack', text, 'calls', JSON.stringify(await p.evaluate(() => __calls.length)));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
