// v1.3.7 测试：语音通话（加号面板入口、去电→通话中→打字→挂断→通话记录、强制来电 接听/挂断）；气泡皮肤（选择页、锁定、只影响该联系人）
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs'); const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const setup = () => {
  __ES.st_pickphone = { lock: false, splash: false };
  const m = window.__ppMock; window.__callP = []; window.__forceCall = false; window.__replies = [];
  window.__ppMock = async (sys, u, ov) => {
    if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
    if (/【语音通话】/.test(u)) { window.__callP.push(u); return '小夏：喂？\n小夏：怎么突然打电话呀'; }
    if (/接下来的回复/.test(u)) { window.__replies.push(u); return window.__forceCall ? '小夏：等下\n小夏：[语音通话]' : '小夏：嗯嗯'; }
    return m(sys, u, ov); };
};
(async () => {
  const b = await chromium.launch();
  const ctxx = await b.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA });
  const p = await ctxx.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const top = '.pp-push.pp-in:last-child';
  const open = async () => {
    await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await p.evaluate(setup);
    await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1400);
    if (await p.$('.pp-dlg-ok')) await p.tap('.pp-dlg-ok');
    await p.waitForSelector('.pp-ci[data-id]');
  };
  const chatId = async t => p.evaluate(t => [...document.querySelectorAll('.pp-ci[data-id]')].find(x => x.textContent.includes(t)).dataset.id, t);
  const sheet = async label => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(400); const i = await p.$$eval('.pp-layer .pp-sheet-i', (e, l) => e.findIndex(x => x.textContent === l), label); await p.tap(`.pp-layer .pp-sheet-i[data-i="${i}"]`); await p.waitForTimeout(450); };
  const back = async () => { await p.tap(top + ' .pp-back'); await p.waitForTimeout(450); };
  const panel2 = async () => { await p.tap(top + ' .pp-cplus'); await p.waitForTimeout(350); await p.tap(top + ' .pp-cp-dots i:nth-child(2)'); await p.waitForTimeout(200); };

  await open();
  const xia = await chatId('小夏'), zhou = await chatId('老周');
  await p.tap(`.pp-ci[data-id="${xia}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  /* ---------- 1. 加号面板第二页 ---------- */
  await panel2();
  const p2 = await p.$$eval(top + ' .pp-cp-i', e => e.map(x => x.textContent));
  ok(p2.includes('语音通话') && p2[0] === '重回', '加号面板第二页有「语音通话」 ' + JSON.stringify(p2));
  ok(await p.$eval(top + ' .pp-cp-i[data-k="call"] .pp-cp-c svg', e => !!e), '语音通话是圆形图标按钮');
  await p.screenshot({ path: OUT + 't137-panel.png' });
  /* ---------- 2. 去电 → 通话中 → 打字 → 挂断 ---------- */
  await p.tap(top + ' .pp-cp-i[data-k="call"]'); await p.waitForSelector('.pp-call.pp-in');
  ok(/正在呼叫/.test(await p.$eval('.pp-call-st', e => e.textContent)) && !!(await p.$('.pp-cb-hang')), '去电界面：正在呼叫… + 挂断');
  await p.screenshot({ path: OUT + 't137-out-ring.png' });
  await p.waitForSelector('.pp-call-live', { timeout: 5000 });
  await p.waitForSelector('.pp-call-l', { timeout: 6000 });
  const btns = await p.$$eval('.pp-call-b span', e => e.map(x => x.textContent));
  ok(JSON.stringify(btns) === JSON.stringify(['静音', '挂断', '免提']), '通话中按钮：静音 / 挂断 / 免提 ' + JSON.stringify(btns));
  ok(!(await p.$('.pp-call-ptt')) && !(await p.$('.pp-call-rate')), '没有按住说话 / 语速（纯文字通话）');
  await p.waitForTimeout(1800);
  ok(/喂/.test(await p.$eval('.pp-call-tr', e => e.textContent)), '对方的话以字幕出现');
  const cp0 = await p.evaluate(() => window.__callP[0] || '');
  ok(/刚接通/.test(cp0) && /语音电话/.test(cp0), '通话模式提示词');
  await p.tap('.pp-cb-spk'); await p.waitForTimeout(200);
  ok(await p.$eval('.pp-cb-spk', e => e.classList.contains('pp-on')), '免提可切换（视觉）');
  await p.fill('.pp-call-txt', '想听听你的声音'); await p.tap('.pp-call-send');
  await p.waitForFunction(() => window.__callP.length >= 2); await p.waitForTimeout(2600);
  ok(/想听听你的声音/.test(await p.evaluate(() => window.__callP[1])), '通话中打字进入提示词');
  const lines = await p.$$eval('.pp-call-l', e => e.length);
  ok(lines >= 5, '通话字幕：对方 2 + 我 1 + 对方 2 = ' + lines);
  await p.screenshot({ path: OUT + 't137-live.png' });
  await p.waitForTimeout(1200);
  await p.tap('.pp-cb-hang'); await p.waitForTimeout(700);
  ok(!(await p.$('.pp-call')), '挂断后通话界面关闭');
  const rec = await p.$eval(top + ' .pp-msg:last-of-type .pp-mcall', e => e.textContent).catch(() => '');
  ok(/通话时长 00:0\d/.test(rec), '聊天里出现通话记录气泡 ' + rec);
  ok(await p.$eval(top + ' .pp-msg:last-of-type', e => e.classList.contains('pp-r')), '我打出的记录在右侧');
  await p.screenshot({ path: OUT + 't137-record.png' });
  await p.tap(top + ' .pp-msg:last-of-type .pp-mcall'); await p.waitForTimeout(500);
  ok(/通话记录/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)) && /想听听你的声音/.test(await p.$eval(top + ' .pp-cd', e => e.textContent)), '点记录可看通话内容');
  await back();
  // 下一次回复提示词里带通话
  await p.fill(top + ' .pp-ci-in', '刚才说到哪了'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForFunction(() => window.__replies.length >= 1); await p.waitForTimeout(600);
  const pr = await p.evaluate(() => window.__replies[0]);
  ok(/\[语音通话·通话时长/.test(pr) && /通话内容：/.test(pr), '通话记录简要进入回复提示词');
  ok(/\[语音通话\]/.test(pr), '提示词告诉模型可以发 [语音通话] 来电');
  /* ---------- 3. 来电（模型写 [语音通话]） ---------- */
  await p.evaluate(() => { window.__forceCall = true; });
  await p.fill(top + ' .pp-ci-in', '你在忙吗'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForSelector('.pp-call.pp-in', { timeout: 6000 });
  ok(/邀请你语音通话/.test(await p.$eval('.pp-call-st', e => e.textContent)), '来电界面：邀请你语音通话…');
  const ib = await p.$$eval('.pp-call-b span', e => e.map(x => x.textContent));
  ok(ib.includes('接听') && ib.includes('挂断'), '来电：接听 / 挂断 ' + JSON.stringify(ib));
  ok(!(await p.$$eval(top + ' .pp-bb', e => e.some(x => /\[语音通话\]/.test(x.textContent)))), '[语音通话] 标记不显示在聊天里');
  await p.screenshot({ path: OUT + 't137-incoming.png' });
  await p.tap('.pp-cb-hang'); await p.waitForTimeout(700);
  const rj = await p.$eval(top + ' .pp-msg:last-of-type', e => ({ t: e.textContent, l: e.classList.contains('pp-l') }));
  ok(/已拒绝/.test(rj.t) && rj.l, '拒接来电 → 左侧「已拒绝」 ' + rj.t);
  // 再来一次：接听
  await p.fill(top + ' .pp-ci-in', '再打一次'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForSelector('.pp-call.pp-in', { timeout: 6000 });
  await p.tap('.pp-cb-pick'); await p.waitForSelector('.pp-call-live'); await p.waitForTimeout(2200);
  ok((await p.$$eval('.pp-call-l', e => e.length)) >= 1, '接听后进入通话、出字幕');
  await p.tap('.pp-cb-hang'); await p.waitForTimeout(700);
  ok(/通话时长/.test(await p.$eval(top + ' .pp-msg:last-of-type', e => e.textContent)), '接听后挂断有时长记录');
  await p.evaluate(() => { window.__forceCall = false; });
  /* ---------- 4. 主动来电开关 + 气泡皮肤 ---------- */
  await p.tap(top + ' .pp-chat-menu'); await sheet('查看资料');
  await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(300);
  ok(!!(await p.$(top + ' .pp-callin')) && await p.$eval(top + ' .pp-callin', e => e.checked), 'TA的设定有「主动来电」开关（默认开）');
  ok(/默认/.test(await p.$eval(top + ' .pp-st-r[data-k="skin"]', e => e.textContent)), 'TA的设定有「气泡皮肤」行');
  await p.screenshot({ path: OUT + 't137-ta.png' });
  await p.tap(top + ' .pp-st-r[data-k="skin"]'); await p.waitForSelector(top + ' .pp-skin-grid'); await p.waitForTimeout(400);
  const locked = await p.$$eval(top + ' .pp-skin-i.pp-skin-lk', e => e.map(x => x.dataset.k));
  ok(locked.includes('note') && /亲密度达到200解锁/.test(await p.$eval(top + ' .pp-skin-i[data-k="note"]', e => e.textContent)), '便签锁定，显示「亲密度达到200解锁」 ' + JSON.stringify(locked));
  await p.screenshot({ path: OUT + 't137-skins.png' });
  await p.tap(top + ' .pp-skin-i[data-k="note"]'); await p.waitForTimeout(300);
  ok(!(await p.$eval(top + ' .pp-skin-i[data-k="note"]', e => e.classList.contains('pp-on'))), '锁定的皮肤选不了');
  await p.tap(top + ' .pp-skin-i[data-k="pink"]'); await p.waitForTimeout(300);
  ok(await p.$eval(top + ' .pp-skin-i[data-k="pink"]', e => e.classList.contains('pp-on')), '选中粉色');
  await back(); await back();
  const bg = await p.$eval(top + ' .pp-msg.pp-r .pp-bb', e => getComputedStyle(e).backgroundColor);
  const bgl = await p.$eval(top + ' .pp-msg.pp-l .pp-bb', e => getComputedStyle(e).backgroundColor);
  ok(bg === 'rgb(255, 143, 177)' && bgl === 'rgb(255, 230, 239)', '小夏的聊天气泡变成粉色（两侧） ' + bg + ' ' + bgl);
  await p.screenshot({ path: OUT + 't137-pink-chat.png' });
  await back();
  await p.tap(`.pp-ci[data-id="${zhou}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  const zb = await p.$eval(top + ' .pp-msg.pp-l .pp-bb', e => getComputedStyle(e).backgroundColor);
  ok(zb === 'rgb(255, 255, 255)', '老周的聊天仍是默认气泡 ' + zb);
  await back();
  /* ---------- 5. 持久化 ---------- */
  await p.waitForTimeout(600);
  await open();
  await p.tap(`.pp-ci[data-id="${xia}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  ok(await p.$eval(top, e => e.classList.contains('pp-skin-pink')), '刷新后皮肤仍在');
  ok((await p.$$eval(top + ' .pp-mcall', e => e.length)) >= 3, '刷新后通话记录仍在');
  ok(!errs.length, '无页面错误 ' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
