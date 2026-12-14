// v1.2.9 测试：现实时间不跳剧情时间、切换地区、记忆系统总结并注入。node tests/t129.js
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const OUT = __dirname + '/shots/'; require('fs').mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'Asia/Shanghai' });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('http://127.0.0.1:8765/tests/harness.html');
  await p.waitForSelector('#pp-wand');
  // 酒馆剧情里带一个状态栏时间：6月22日 深夜23:25（老版本会跳到这个时间）
  await p.evaluate(() => {
    __ES.st_pickphone = { lock: false };
    const g = window.SillyTavern.getContext;
    window.SillyTavern.getContext = () => { const c = g(); c.chat = c.chat.concat([{ is_user: false, name: '沈砚', mes: '<div class="status">时间：6月22日 深夜23:25 | 地点：警局</div>嗯，还在加班。' }]); return c; };
    const m = window.__ppMock; window.__sumCalls = 0;
    window.__ppMock = async (sys, u, ov) => { if (/只总结【新的聊天记录】/.test(u)) { window.__sumCalls++; __calls.push('SUM'); return '小夏和沈砚聊了加班的事，沈砚答应早点回家，还给小夏转了520当夜宵钱。'; } return m(sys, u, ov); };
  });
  const shot = async n => { await p.waitForTimeout(400); await p.screenshot({ path: OUT + n + '.png' }); };
  await p.click('#pp-wand'); await p.waitForTimeout(1900);
  if (await p.$('.pp-dlg-ok')) await p.click('.pp-dlg-ok');
  await p.waitForSelector('.pp-ci[data-id]'); await p.click('.pp-ci[data-id]:not([data-g="1"])'); await p.waitForTimeout(700);
  const send = async t => { await p.fill('.pp-ci-in', t); await p.press('.pp-ci-in', 'Enter'); await p.waitForTimeout(500); };
  const chips = () => p.$$eval('.pp-push.pp-in .pp-chat-inner .pp-time, .pp-push.pp-in .pp-chat-inner [class*="pp-tchip"], .pp-push.pp-in .pp-chat-inner .pp-tm', e => e.map(x => x.textContent.trim()));
  const times = () => p.$$eval('.pp-push.pp-in .pp-chat-inner .pp-msg time', e => e.map(x => x.textContent.trim()));
  await send('在吗'); await send('你在干嘛'); await send('吃饭了吗');
  const html = await p.$eval('.pp-push.pp-in .pp-chat-inner', e => e.innerText);
  const realCN = await p.evaluate(() => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric' }).format(new Date()).replace('/', '月') + '日');
  ok(!/23:25|6月22日/.test(html), '现实时间模式没有跳到剧情时间 23:25 / 6月22日');
  ok(html.includes(realCN), '出现今天真实日期的时间条 ' + realCN);
  const tl = (await times()).slice(-12); const mins = tl.filter(Boolean).map(s => +s.slice(0, 2) * 60 + +s.slice(3));
  const lastChipIdx = 0; ok(mins.slice(-9).every((v, i, a) => !i || v >= a[i - 1]), '新消息时间不往回走 ' + tl.slice(-9).join(','));
  const u = await p.evaluate(() => window.__lastU), sys = await p.evaluate(() => window.__lastSys);
  ok(/【现在的时间】/.test(sys) && /手机本地时间/.test(sys), '提示词里带现在的真实时间');
  ok(!/剧情里现在是「/.test(sys + u), '提示词里没有剧情时间');
  await shot('t129-chat-real');
  // 记忆系统：继续聊到 30 条触发总结
  for (let i = 0; i < 6 && !(await p.evaluate(() => window.__sumCalls)); i++) await send('第' + i + '句');
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => window.__sumCalls) === 1, '聊满 30 条触发一次总结');
  await send('还记得吗');
  const u2 = await p.evaluate(() => window.__lastU);
  ok(/【之前的聊天总结/.test(u2) && u2.includes('答应早点回家'), '总结注入到下一次回复的提示词');
  // 切换地区：纽约
  await p.click('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(400);
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.pp-tz-f').scrollIntoView({ block: 'start' }));
  await shot('t129-settings');
  await p.click('.pp-tz-box'); await p.fill('.pp-tz-q', '纽约'); await p.waitForTimeout(200); await shot('t129-tz-search');
  await p.fill('.pp-tz-q', ''); await p.waitForTimeout(150); await shot('t129-tz-list');
  await p.fill('.pp-tz-q', '纽约'); await p.click('.pp-tz-i'); await p.waitForTimeout(300);
  const ny = await p.evaluate(() => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()));
  const clock = await p.$eval('#pp-root .pp-clock', e => e.textContent);
  ok(clock === ny, `状态栏时间变成纽约时间 ${clock} == ${ny}`);
  ok((await p.$eval('.pp-tz-cur', e => e.textContent)).includes('纽约'), '地区显示纽约');
  await p.evaluate(() => document.querySelector('.pp-sum-open').scrollIntoView({ block: 'center' }));
  await shot('t129-settings-mem');
  await p.click('.pp-sum-open'); await p.waitForTimeout(500); await shot('t129-summaries');
  ok((await p.$$('.pp-sum-tx')).length >= 1, '聊天总结页能看到总结');
  await p.click('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300);
  await p.click('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300);
  await p.click('.pp-push.pp-in:last-child .pp-back'); await p.waitForTimeout(300);
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await p.click('.pp-ci[data-id]:not([data-g="1"])'); await p.waitForTimeout(600);
  await send('现在几点');
  const html2 = await p.$eval('.pp-push.pp-in .pp-chat-inner', e => e.innerText);
  ok(html2.includes(ny.slice(0, 2) + ':'), '切到纽约后新消息用纽约时间 ' + ny);
  const sys2 = await p.evaluate(() => window.__lastSys);
  ok(/美国 纽约（东部）时间/.test(sys2), '提示词里的时间按纽约');
  ok(!/23:25|6月22日/.test(html2), '仍然没有剧情时间');
  await shot('t129-chat-ny');
  // 跟剧情时间（旧行为仍可用）
  await p.evaluate(() => { const s = window.SillyTavern.getContext().extensionSettings.st_pickphone; s.timeMode = 'story'; });
  await send('剧情模式');
  const html3 = await p.$eval('.pp-push.pp-in .pp-chat-inner', e => e.innerText);
  ok(/23:25/.test(html3), '切到「跟剧情时间」后才用剧情时间');
  console.log(errs.join('\n') || 'no page errors');
  await b.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
