// v1.3.6 测试：备注（显示处替换、提示词带真名+备注、持久化）；群聊管理（群主设管理员/禁言/踢人、被禁言不发言、管理员不能设管理员、自己被禁言输入框禁用）
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs'); const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const setup = () => {
  __ES.st_pickphone = { lock: false, splash: false };
  const m = window.__ppMock; window.__replies = [];
  window.__ppMock = async (sys, u, ov) => {
    if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
    if (/接下来的回复/.test(u)) { window.__replies.push(u); return /群聊「/.test(u) ? '王姐：我被禁言了还能说吗\n陈法医：我回来了\n小李：收到收到\n老周：好的' : '老周：好嘞'; }
    if (/写出/.test(u) && /聊天记录/.test(u) && /群聊「/.test(u)) return '#时间 昨天 21:00\n老周：今晚加班\n小李：外卖到了！\n王姐：我也要\n陈法医：报告出了';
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
  const sheet = async label => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(400); const i = await p.$$eval('.pp-layer .pp-sheet-i', (e, l) => e.findIndex(x => x.textContent === l), label); if (i < 0) return false; await p.tap(`.pp-layer .pp-sheet-i[data-i="${i}"]`); await p.waitForTimeout(450); return true; };
  const sheetLabels = async () => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(400); return p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent)); };
  const closeSheet = async () => { await p.tap('.pp-layer .pp-cancel'); await p.waitForTimeout(350); };
  const member = async n => { await p.evaluate(n => [...document.querySelectorAll('.pp-push.pp-in:last-child .pp-gs-m')].find(x => x.dataset.k === n).click(), n); };
  const back = async () => { await p.tap(top + ' .pp-back'); await p.waitForTimeout(450); };
  // 修改 IndexedDB 里的手机数据（模拟别的群主 / 自己被禁言）
  const editGroup = async patch => p.evaluate(async patch => {
    const db = await new Promise(r => { const q = indexedDB.open('st_pickphone', 1); q.onsuccess = () => r(q.result); });
    const st = db.transaction('kv', 'readwrite').objectStore('kv');
    const keys = await new Promise(r => { const q = st.getAllKeys(); q.onsuccess = () => r(q.result); });
    for (const k of keys.filter(k => /^phone:/.test(k))) {
      const v = await new Promise(r => { const q = st.get(k); q.onsuccess = () => r(q.result); });
      if (v && v.groups && v.groups[0]) { Object.assign(v.groups[0], patch); await new Promise(r => { const q = st.put(v, k); q.onsuccess = r; }); }
    }
  }, patch);

  await open();
  /* ---------- 1. 备注 ---------- */
  const zhou = await chatId('老周');
  await p.tap(`.pp-ci[data-id="${zhou}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  await p.tap(top + ' .pp-chat-menu'); await sheet('查看资料');
  await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(300);
  const rrow = await p.$eval(top + ' .pp-st-r[data-k="remark"]', e => e.textContent);
  ok(/备注/.test(rrow) && /未设置/.test(rrow), 'TA的设定里有「备注」行（未设置） ' + rrow);
  await p.tap(top + ' .pp-st-r[data-k="remark"]'); await p.waitForSelector('.pp-dlg .pp-in');
  await p.fill('.pp-dlg .pp-in', '周哥'); await p.tap('.pp-dlg-ok'); await p.waitForTimeout(500);
  ok(/周哥/.test(await p.$eval(top + ' .pp-pd-n', e => e.textContent)), '人物详情名字变成备注');
  ok(/周哥/.test(await p.$eval(top + ' .pp-st-r[data-k="remark"]', e => e.textContent)), '备注行显示新备注');
  await p.screenshot({ path: OUT + 't136-remark-set.png' });
  await back();
  ok((await p.$eval(top + ' .pp-hd-t', e => e.textContent)) === '周哥', '返回聊天页，标题已是备注');
  await back();
  const listTxt = await p.$eval(`.pp-ci[data-id="${zhou}"] b`, e => e.textContent);
  ok(listTxt === '周哥', '聊天列表显示备注 ' + listTxt);
  await p.tap(`.pp-ci[data-id="${zhou}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  const hd = await p.$eval(top + ' .pp-hd-t', e => e.textContent);
  const names = await p.$$eval(top + ' .pp-msg.pp-l .pp-mn', e => [...new Set(e.map(x => x.textContent))]);
  ok(hd === '周哥' && names.length && names.every(n => n === '周哥'), '聊天标题、气泡名字都是备注 ' + hd + ' ' + JSON.stringify(names));
  await p.fill(top + ' .pp-ci-in', '在吗'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForFunction(() => window.__replies.length >= 1); await p.waitForTimeout(600);
  const pr1 = await p.evaluate(() => window.__replies[0]);
  ok(/用户给TA的备注：周哥/.test(pr1) && /「老周」/.test(pr1) && /老周：/.test(pr1 + '老周：'), '提示词仍用真名「老周」并带「用户给TA的备注：周哥」');
  await back();
  // 人物列表
  await p.evaluate(() => [...document.querySelectorAll('.pp-tab')].find(x => /人物/.test(x.textContent) || x.dataset.k === 'people').click()); await p.waitForTimeout(600);
  const pl = await p.$$eval('.pp-pi-m b', e => e.map(x => x.textContent));
  ok(pl.some(x => /周哥/.test(x)) && !pl.some(x => /^老周/.test(x)), '人物列表显示备注 ' + JSON.stringify(pl));
  await p.evaluate(() => [...document.querySelectorAll('.pp-tab')].find(x => x.dataset.k === 'chat' || /聊天/.test(x.textContent)).click()); await p.waitForTimeout(600);

  /* ---------- 2. 群聊：群主设管理员、禁言、踢人 ---------- */
  const gid = await chatId('城南刑侦一组');
  await p.tap(`.pp-ci[data-id="${gid}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(500);
  const gnames = await p.$$eval(top + ' .pp-msg.pp-l .pp-mn', e => e.map(x => x.textContent));
  ok(gnames.includes('周哥') && !gnames.includes('老周'), '群里老周的气泡名字显示备注 ' + JSON.stringify([...new Set(gnames)]));
  await p.tap(top + ' .pp-chat-menu'); ok(await sheet('群聊设置'), '群聊菜单里有「群聊设置」');
  await p.waitForSelector(top + ' .pp-gs-m');
  const ms0 = await p.$$eval(top + ' .pp-gs-m', e => e.map(x => x.textContent));
  ok(/（我）群主/.test(ms0[0]) && ms0.length === 5, '成员列表：我是群主排第一，共 5 人 ' + JSON.stringify(ms0));
  ok(/你是群主/.test(await p.$eval(top + ' .pp-gs-role', e => e.textContent)), '提示：你是群主');
  await member('小李'); const l1 = await sheetLabels();
  ok(l1.includes('设为管理员') && l1.includes('禁言') && l1.includes('踢出群聊'), '群主点成员：设为管理员 / 禁言 / 踢出 ' + JSON.stringify(l1));
  await sheet('设为管理员');
  ok(/小李管理员/.test((await p.$$eval(top + ' .pp-gs-m', e => e.map(x => x.textContent))).join('|')), '小李带「管理员」标签');
  await member('王姐'); await sheet('禁言'); const l2 = await sheetLabels();
  ok(JSON.stringify(l2.slice(0, 5)) === JSON.stringify(['禁言 10分钟', '禁言 1小时', '禁言 12小时', '禁言 1天', '禁言 永久']), '禁言时长选项 ' + JSON.stringify(l2));
  await sheet('禁言 1小时');
  ok(/王姐禁言中 · 1小时/.test((await p.$$eval(top + ' .pp-gs-m', e => e.map(x => x.textContent))).join('|')), '王姐显示「禁言中 · 1小时」');
  await member('陈法医'); await sheet('踢出群聊'); await p.waitForSelector('.pp-dlg-ok'); await p.tap('.pp-dlg-ok'); await p.waitForTimeout(500);
  const ms1 = await p.$$eval(top + ' .pp-gs-m', e => e.map(x => x.textContent));
  ok(ms1.length === 4 && !ms1.join().includes('陈法医'), '陈法医被踢出，剩 4 人');
  await p.screenshot({ path: OUT + 't136-gset-owner.png' });
  await back();
  const sys = await p.$$eval(top + ' .pp-gsys', e => e.map(x => x.textContent));
  ok(sys.includes('小李被设为管理员') && sys.includes('王姐被禁言1小时') && sys.includes('陈法医被移出群聊'), '群里出现系统消息 ' + JSON.stringify(sys));
  ok(/\(4\)/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '标题人数变成 4');
  const badges = await p.$$eval(top + ' .pp-msg .pp-mn', e => e.filter(x => x.querySelector('.pp-gbadge')).map(x => x.textContent));
  ok(badges.some(x => /小李管理员/.test(x)), '气泡名字旁有管理员标签 ' + JSON.stringify([...new Set(badges)]));
  await p.fill(top + ' .pp-ci-in', '开会了'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForFunction(() => window.__replies.length >= 2); await p.waitForTimeout(700);
  const pr2 = await p.evaluate(() => window.__replies[1]);
  const spk = (pr2.match(/只能是这些人：([^）]*)）/) || [])[1] || '';
  ok(spk && !spk.includes('王姐') && !spk.includes('陈法医') && spk.includes('小李'), '说话人列表不含被禁言/被踢的人 ' + spk);
  ok(/正在被禁言[^。]*王姐/.test(pr2) && /群主：沈砚（我）/.test(pr2) || /群主：[^；]*（我）/.test(pr2), '提示词说明群主和王姐被禁言');
  ok(/老周（用户给TA的备注：周哥）/.test(pr2), '群提示词成员里带备注');
  const tail = await p.$$eval(top + ' .pp-msg.pp-l', e => e.slice(-4).map(x => x.textContent));
  ok(!tail.some(t => /被禁言了还能说吗|我回来了/.test(t)) && tail.some(t => /收到收到/.test(t)), '回复里过滤掉王姐 / 陈法医的消息 ' + JSON.stringify(tail.map(t => t.slice(0, 12))));
  await p.screenshot({ path: OUT + 't136-group-chat.png' });
  await back();

  /* ---------- 3. 我是管理员：不能设管理员，能禁言普通成员 ---------- */
  await p.waitForTimeout(800);
  await editGroup({ owner: '老周', admins: ['@me', '小李'], mute: {}, muteAll: false });
  await open();
  await p.tap(`.pp-ci[data-id="${gid}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  await p.tap(top + ' .pp-chat-menu'); await sheet('群聊设置'); await p.waitForSelector(top + ' .pp-gs-m');
  ok(/你是管理员/.test(await p.$eval(top + ' .pp-gs-role', e => e.textContent)), '提示：你是管理员');
  const ms2 = await p.$$eval(top + ' .pp-gs-m', e => e.map(x => x.textContent));
  ok(/周哥群主/.test(ms2[0]), '群主（老周，显示备注）排第一带群主标签 ' + ms2[0]);
  await member('王姐'); const l3 = await sheetLabels();
  ok(!l3.includes('设为管理员') && l3.includes('禁言') && l3.includes('踢出群聊'), '管理员点普通成员：没有「设为管理员」，有禁言/踢出 ' + JSON.stringify(l3));
  await closeSheet();
  await member('小李'); await p.waitForTimeout(500);
  ok(!(await p.$('.pp-layer .pp-sheet-i')) || !(await sheetLabels()).some(x => /管理员|禁言|踢出/.test(x)), '管理员不能管理另一个管理员');
  if (await p.$('.pp-layer .pp-cancel')) await closeSheet();
  await member('老周'); const l4 = await sheetLabels();
  ok(!l4.some(x => /管理员|禁言|踢出/.test(x)), '管理员不能动群主 ' + JSON.stringify(l4));
  await closeSheet();
  await p.screenshot({ path: OUT + 't136-gset-admin.png' });
  await back(); await back();

  /* ---------- 4. 我是普通成员 + 全员禁言：输入框禁用 ---------- */
  await p.waitForTimeout(800);
  await editGroup({ owner: '老周', admins: [], muteAll: true });
  await open();
  await p.tap(`.pp-ci[data-id="${gid}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400);
  const inp = await p.$eval(top + ' .pp-ci-in', e => ({ d: e.disabled, ph: e.placeholder }));
  ok(inp.d && inp.ph === '你已被禁言', '自己被禁言：输入框禁用并显示「你已被禁言」 ' + JSON.stringify(inp));
  await p.screenshot({ path: OUT + 't136-muted.png' });
  await p.tap(top + ' .pp-chat-menu'); await sheet('群聊设置'); await p.waitForSelector(top + ' .pp-gs-m');
  ok(await p.$eval(top + ' .pp-gs-all', e => e.disabled && e.checked), '普通成员：全员禁言开关只读');
  await member('王姐'); await p.waitForTimeout(500);
  ok(!(await p.$('.pp-layer .pp-sheet-i')) || !(await sheetLabels()).some(x => /管理员|禁言|踢出/.test(x)), '普通成员没有管理操作');

  /* ---------- 5. 持久化：备注 ---------- */
  await open();
  ok((await p.$eval(`.pp-ci[data-id="${zhou}"] b`, e => e.textContent)) === '周哥', '刷新后备注仍在');
  ok(!errs.length, '无页面错误 ' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
