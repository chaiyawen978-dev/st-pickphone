// v1.3.8 测试：撤回重新编辑、复制/转发、查找聊天记录、已读、群聊@、拍一拍、红包拆开、转账收款/退还、位置地图、提示音、置顶、字体气泡细调、日夜手势、持久化
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs'); const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const setup = () => {
  __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false, patSuffix: '的小脑袋' });
  const m = window.__ppMock; window.__replies = []; window.__R = [];
  window.__ppMock = async (sys, u, ov) => {
    if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
    if (/接下来的回复/.test(u)) {
      window.__replies.push(u);
      await new Promise(r => setTimeout(r, 1500));
      if (/群聊「/.test(u)) return '老周：@沈砚 收到\n小李：好的好的';
      return window.__R.shift() || '小夏：嗯嗯';
    }
    if (/写出/.test(u) && /聊天记录/.test(u) && /群聊「/.test(u)) return '#时间 昨天 21:00\n老周：今晚加班\n小李：外卖到了！\n王姐：我也要';
    return m(sys, u, ov);
  };
};
(async () => {
  const b = await chromium.launch();
  const ctxx = await b.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA });
  const p = await ctxx.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctxx.newCDPSession(p);
  const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const center = async sel => p.$eval(sel, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const top = '.pp-push.pp-in:last-child';
  const longPress = async sel => { await p.$eval(sel, e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); const [x, y] = await center(sel); await touch('touchStart', [{ x, y }]); await p.waitForTimeout(650); await touch('touchEnd', []); await p.waitForTimeout(450); };
  const sheet = async label => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(400); const i = await p.$$eval('.pp-layer .pp-sheet-i', (e, l) => e.findIndex(x => x.textContent === l), label); if (i < 0) return false; await p.tap(`.pp-layer .pp-sheet-i[data-i="${i}"]`); await p.waitForTimeout(450); return true; };
  const labels = async () => p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent));
  const back = async () => { await p.tap(top + ' .pp-back'); await p.waitForTimeout(450); };
  const open = async () => {
    await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await p.evaluate(setup);
    await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1400);
    if (await p.$('.pp-dlg-ok')) await p.tap('.pp-dlg-ok');
    await p.waitForSelector('.pp-ci[data-id]');
  };
  const chatId = async t => p.evaluate(t => { const x = [...document.querySelectorAll('.pp-ci[data-id]')].find(x => x.textContent.includes(t)); return x && x.dataset.id; }, t);
  const openChat = async id => { await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(400); };
  const msgSel = async (side, txt) => { const i = await p.evaluate(([s, t, top]) => { const m = [...document.querySelectorAll(top + ' .pp-msg.' + s + '[data-i]')].filter(x => x.textContent.includes(t)).pop(); return m ? m.dataset.i : null; }, [side, txt, top]); return i == null ? null : `${top} .pp-msg[data-i="${i}"]`; };
  const sendTxt = async t => { await p.fill(top + ' .pp-ci-in', t); await p.press(top + ' .pp-ci-in', 'Enter'); };
  const lastText = async () => p.$eval(top + ' .pp-chat-inner', e => e.lastElementChild ? e.lastElementChild.textContent : '');

  await open();
  const xia = await chatId('小夏'), zhou = await chatId('老周'), grp = await p.evaluate(() => { const x = document.querySelector('.pp-ci[data-g="1"]'); return x && x.dataset.id; });
  // 先打开老周，生成记录（转发目标）
  await openChat(zhou); await back();
  await openChat(xia);
  /* ---------- 4. 已读 / 10. 提示音 ---------- */
  await p.evaluate(() => { window.__R.push('小夏：[红包]给你的\n小夏：[转账]88|奶茶钱\n小夏：[位置]城南分局'); });
  const snd0 = await p.evaluate(() => window.__ppSnd || 0);
  await sendTxt('今天累不累');
  await p.waitForTimeout(300);
  const rd0 = await p.$eval((await msgSel('pp-r', '今天累不累')) + ' .pp-rd', e => e.textContent).catch(() => '');
  ok(rd0 === '未读', '刚发出的消息显示「未读」 ' + rd0);
  await p.waitForFunction(() => window.__replies.length >= 1); await p.waitForTimeout(1800);
  const sel0 = await msgSel('pp-r', '今天累不累');
  ok(sel0 && (await p.$eval(sel0 + ' .pp-rd', e => e.textContent)) === '已读', '对方回复后变成「已读」');
  const snd1 = await p.evaluate(() => window.__ppSnd || 0);
  ok(snd1 - snd0 >= 2, '发送 + 收到各响一次提示音 ' + (snd1 - snd0));
  ok(/\[拍一拍\]/.test(await p.evaluate(() => window.__replies[0])), '回复提示词里有拍一拍规则');
  ok(/\[收款\]/.test(await p.evaluate(() => window.__replies[0])) && /\[领红包\]/.test(await p.evaluate(() => window.__replies[0])), '有未确认的转账/红包时提示词告诉模型 [收款]/[退还]/[领红包]');
  await p.screenshot({ path: OUT + 't138-read.png' });
  /* ---------- 7. 红包：拆开 ---------- */
  const hbSel = await msgSel('pp-l', '给你的');
  await p.$eval(hbSel + ' .pp-hb', e => e.scrollIntoView({ block: 'center' })); await p.tap(hbSel + ' .pp-hb');
  await p.waitForSelector('.pp-hbo-open'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 't138-hb-modal.png' });
  await p.tap('.pp-hbo-open'); await p.waitForSelector('.pp-hbo-amt', { timeout: 3000 });
  const amt = await p.$eval('.pp-hbo-amt span', e => e.textContent);
  ok(/^\d+\.\d\d$/.test(amt), '拆开后显示金额 ' + amt);
  await p.screenshot({ path: OUT + 't138-hb-open.png' });
  await p.tap('.pp-hbo-x'); await p.waitForTimeout(400);
  ok(/你领取了小夏的红包/.test(await p.$eval(top + ' .pp-chat-inner', e => e.textContent)), '聊天里出现「你领取了小夏的红包」');
  ok(await p.$eval(hbSel + ' .pp-hb', e => e.classList.contains('pp-paid') && /已领取/.test(e.textContent)), '红包气泡变成已领取');
  /* ---------- 8. 转账：收款 ---------- */
  const tfSel = await msgSel('pp-l', '88');
  await p.tap(tfSel + ' .pp-tf'); await p.waitForSelector(top + ' .pp-tfp-ok');
  ok(/待你收款/.test(await p.$eval(top + ' .pp-tfp-m', e => e.textContent)), '转账页：待你收款 + 收款按钮 + 退还');
  await p.screenshot({ path: OUT + 't138-tf-page.png' });
  await p.tap(top + ' .pp-tfp-ok'); await p.waitForTimeout(500);
  ok(/你已收款/.test(await p.$eval(top + ' .pp-tfp-m', e => e.textContent)), '收款后显示「你已收款」');
  await back();
  ok(/已收款/.test(await p.$$eval(top + ' .pp-msg.pp-r .pp-tfact', e => e.map(x => x.textContent).join(' '))), '我这边出现「已收款」转账气泡');
  ok(/已被接收/.test(await p.$eval(tfSel + ' .pp-tf', e => e.textContent)), '原转账气泡显示已被接收');
  /* ---------- 9. 位置 ---------- */
  const locSel = await msgSel('pp-l', '城南分局');
  await p.tap(locSel + ' .pp-mloc'); await p.waitForSelector(top + ' .pp-loc-map');
  ok(/城南分局/.test(await p.$eval(top + ' .pp-loc-card', e => e.textContent)) && !!(await p.$(top + ' .pp-loc-pin')), '位置页：地图 + 大头针 + 地名地址');
  await p.tap(top + ' .pp-loc-go'); await p.waitForTimeout(300);
  ok(/导航/.test(await p.$$eval('.pp-toast', e => e.map(x => x.textContent).join(' '))), '导航按钮只弹提示');
  await p.screenshot({ path: OUT + 't138-loc.png' });
  await back();
  /* ---------- 角色处理我的转账/红包、拍我 ---------- */
  await p.evaluate(() => { window.__R.push('小夏：[收款]谢谢老板\n小夏：[领红包]\n小夏：[拍一拍]'); });
  await sendTxt('收一下');
  await p.waitForFunction(() => window.__replies.length >= 2); await p.waitForTimeout(1900);
  const txt2 = await p.$eval(top + ' .pp-chat-inner', e => e.textContent);
  ok(/小夏领取了你的红包/.test(txt2), '角色写 [领红包]：显示「小夏领取了你的红包」');
  ok(/「小夏」拍了拍你的小脑袋/.test(txt2), '角色写 [拍一拍]：显示「小夏」拍了拍你 + 我的后缀');
  ok(/谢谢老板/.test(txt2), '[收款] 后面的话作为普通消息');
  const tf520 = await msgSel('pp-r', '520');
  ok(tf520 && /已被接收/.test(await p.$eval(tf520, e => e.textContent)), '角色写 [收款]：我的 ¥520 转账显示已被接收');
  ok(!!(await p.$(top + ' .pp-msg.pp-l .pp-tfact')), '角色那边出现「已收款」气泡');
  await p.screenshot({ path: OUT + 't138-char-events.png' });
  /* ---------- 6. 拍一拍：双击头像 ---------- */
  const avSel = (await msgSel('pp-l', '谢谢老板')) + ' .pp-av';
  await p.$eval(avSel, e => e.scrollIntoView({ block: 'center' }));
  await p.tap(avSel); await p.waitForTimeout(120); await p.tap(avSel); await p.waitForTimeout(200);
  ok(/你拍了拍「小夏」/.test(await p.$eval(top + ' .pp-chat-inner', e => e.textContent)), '双击对方头像：「你拍了拍「小夏」」');
  ok(await p.evaluate(top => !!document.querySelector(top + ' .pp-shake'), top), '被拍的头像抖一下');
  await p.screenshot({ path: OUT + 't138-pat.png' });
  await p.waitForFunction(() => window.__replies.length >= 3, null, { timeout: 6000 });
  ok(/刚刚拍了拍「小夏」/.test(await p.evaluate(() => window.__replies[2])), '拍一拍后自动让角色回应（提示词里有）');
  await p.waitForTimeout(1800);
  /* ---------- 1. 撤回 → 重新编辑 ---------- */
  await sendTxt('这句我要撤回'); await p.waitForFunction(() => window.__replies.length >= 4); await p.waitForTimeout(1800);
  await longPress(await msgSel('pp-r', '这句我要撤回'));
  const lb = await labels();
  ok(['复制', '转发', '引用', '置顶', '撤回'].every(x => lb.includes(x)) && lb[0] === '引用', '长按菜单：引用/复制/转发/置顶/撤回 ' + JSON.stringify(lb));
  await sheet('撤回');
  ok(!!(await p.$(top + ' .pp-reedit')) && /你撤回了一条消息/.test(await p.$eval(top + ' .pp-chat-inner', e => e.textContent)), '「你撤回了一条消息 重新编辑」');
  await p.tap(top + ' .pp-reedit'); await p.waitForTimeout(200);
  ok((await p.$eval(top + ' .pp-ci-in', e => e.value)) === '这句我要撤回', '点「重新编辑」原文回到输入框');
  await p.fill(top + ' .pp-ci-in', '');
  await p.screenshot({ path: OUT + 't138-recall.png' });
  /* ---------- 2. 复制 / 转发 ---------- */
  await longPress(await msgSel('pp-r', '今天累不累')); await sheet('复制');
  ok(/复制/.test(await p.$$eval('.pp-toast', e => e.map(x => x.textContent).join(' '))), '复制有提示');
  await longPress(await msgSel('pp-r', '今天累不累')); await sheet('转发');
  await p.waitForSelector(top + ' .pp-fw-i');
  await p.tap(`${top} .pp-fw-i[data-id="${zhou}"]`); await p.waitForSelector('.pp-dlg-ok'); await p.waitForTimeout(300); await p.tap('.pp-dlg-ok'); await p.waitForTimeout(600);
  await back(); await openChat(zhou);
  ok(/转发自「/.test(await p.$eval(top + ' .pp-msg.pp-r:last-of-type', e => e.textContent).catch(() => '')) && /今天累不累/.test(await lastText()), '老周的聊天里收到转发消息（带「转发自」标记）');
  await p.screenshot({ path: OUT + 't138-fwd.png' });
  await back(); await openChat(xia);
  /* ---------- 11. 置顶 ---------- */
  await longPress(await msgSel('pp-r', '今天累不累')); await sheet('置顶');
  await longPress(await msgSel('pp-r', '收一下')); await sheet('置顶');
  ok(await p.$eval(top + ' .pp-pinbar', e => getComputedStyle(e).display === 'flex' && /1\/2/.test(e.textContent)), '顶部置顶条，两条显示 1/2');
  await p.tap(top + ' .pp-pin-m'); await p.waitForTimeout(500);
  ok(/2\/2/.test(await p.$eval(top + ' .pp-pinbar', e => e.textContent)) && !!(await p.$(top + ' .pp-flash')), '点置顶条跳到消息并切到下一条');
  await p.screenshot({ path: OUT + 't138-pin.png' });
  await p.tap(top + ' .pp-pin-x'); await p.waitForTimeout(300);
  ok(!/\d\/\d/.test(await p.$eval(top + ' .pp-pinbar', e => e.textContent)), '✕ 取消一条置顶');
  /* ---------- 3. 查找聊天记录 ---------- */
  await p.tap(top + ' .pp-chat-menu'); ok(await sheet('查找聊天记录'), '☰ 菜单有「查找聊天记录」');
  await p.waitForSelector(top + ' .pp-srch-in'); await p.fill(top + ' .pp-srch-in', '奶茶'); await p.waitForTimeout(300);
  ok(await p.$eval(top + ' .pp-srch-i mark', e => e.textContent === '奶茶').catch(() => false), '关键词结果带高亮');
  await p.tap(top + ' .pp-srch-tabs button[data-k=hb]'); await p.waitForTimeout(200);
  await p.fill(top + ' .pp-srch-in', ''); await p.waitForTimeout(200);
  const nHb = await p.$$eval(top + ' .pp-srch-i', e => e.length);
  ok(nHb >= 2, '「红包」标签列出红包消息 ' + nHb);
  await p.tap(top + ' .pp-srch-tabs button[data-k=tf]'); await p.waitForTimeout(200);
  ok((await p.$$eval(top + ' .pp-srch-i', e => e.length)) >= 2, '「转账」标签');
  await p.tap(top + ' .pp-srch-tabs button[data-k=all]'); await p.fill(top + ' .pp-srch-in', '到家了吗'); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT + 't138-search.png' });
  await p.tap(top + ' .pp-srch-i'); await p.waitForTimeout(600);
  ok(await p.evaluate(top => { const f = document.querySelector(top + ' .pp-flash'); return !!f && /到家了吗/.test(f.textContent); }, top), '点结果跳回聊天并闪烁那条消息');
  await back();
  /* ---------- 5. 群聊 @ ---------- */
  await openChat(grp);
  await p.tap(top + ' .pp-ci-in'); await p.keyboard.type('@'); await p.waitForTimeout(300);
  const al = await labels().catch(() => []);
  ok(al[0] === '所有人' && al.length > 2, '输入 @ 弹出成员列表（第一项所有人） ' + JSON.stringify(al));
  await sheet('所有人');
  ok((await p.$eval(top + ' .pp-ci-in', e => e.value)) === '@所有人 ', '选择后输入框插入「@所有人 」');
  await p.keyboard.type('开会了'); await p.press(top + ' .pp-ci-in', 'Enter');
  await p.waitForTimeout(300);
  ok(!!(await p.$((await msgSel('pp-r', '开会了')) + ' .pp-at')), '我的气泡里 @所有人 高亮');
  await p.waitForFunction(() => window.__replies.some(u => /群聊「/.test(u))); 
  ok(/@所有人：每个能说话的成员都要回应/.test(await p.evaluate(() => window.__replies.filter(u => /群聊「/.test(u)).pop())), '提示词：@所有人 → 每个人都回应');
  await p.waitForTimeout(1300);
  ok(/有人@你/.test(await p.$$eval('.pp-toast', e => e.map(x => x.textContent).join(' '))), '角色 @我：弹「有人@你」');
  ok(!!(await p.$(top + ' .pp-msg.pp-l .pp-at-me')), '@我 高亮');
  await p.screenshot({ path: OUT + 't138-at.png' });
  await back();
  /* ---------- 12. 字体与气泡 / 10. 提示音开关 ---------- */
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500);
  ok(!!(await p.$(top + ' .pp-snd-t')) && !!(await p.$(top + ' .pp-pat-sfx')), '设置里有「消息提示音」「拍一拍后缀」');
  await p.$eval(top + ' .pp-snd-t', e => { e.checked = false; e.dispatchEvent(new Event('change')); });
  await p.tap(top + ' .pp-look-go'); await p.waitForSelector(top + ' .pp-lk');
  await p.$eval(top + ' .pp-lk[data-k=fs]', e => { e.value = 20; e.dispatchEvent(new Event('input')); });
  await p.$eval(top + ' .pp-lk[data-k=br]', e => { e.value = 4; e.dispatchEvent(new Event('input')); });
  const pv = await p.$eval(top + ' .pp-lk-pv .pp-bb', e => [getComputedStyle(e).fontSize, getComputedStyle(e).borderBottomLeftRadius]);
  ok(pv[0] === '20px' && pv[1] === '4px', '实时预览：字号 20px、圆角 4px ' + JSON.stringify(pv));
  await p.screenshot({ path: OUT + 't138-look.png' });
  await back(); await back(); await back();
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await openChat(xia);
  const fz = await p.$eval(top + ' .pp-msg .pp-bb', e => getComputedStyle(e).fontSize);
  ok(fz === '20px', '聊天页字号跟着变 ' + fz);
  const s0 = await p.evaluate(() => window.__ppSnd || 0);
  await sendTxt('静音测试'); await p.waitForTimeout(400);
  ok((await p.evaluate(() => window.__ppSnd || 0)) === s0, '关掉提示音后不响');
  await p.waitForTimeout(1500);
  /* ---------- 13. 日/夜：双指双击 + 长按状态栏 ---------- */
  const d0 = await p.$eval('#pp-root', e => e.classList.contains('pp-dark'));
  const tap2 = async () => { await touch('touchStart', [{ x: 150, y: 400, id: 1 }, { x: 240, y: 400, id: 2 }]); await p.waitForTimeout(60); await touch('touchEnd', []); };
  await tap2(); await p.waitForTimeout(120); await tap2(); await p.waitForTimeout(300);
  const d1 = await p.$eval('#pp-root', e => e.classList.contains('pp-dark'));
  ok(d1 !== d0, '双指双击切换夜间模式');
  await p.screenshot({ path: OUT + 't138-dark.png' });
  // 双指拖动（滚动）不切换
  await touch('touchStart', [{ x: 150, y: 400, id: 1 }, { x: 240, y: 400, id: 2 }]); await touch('touchMove', [{ x: 150, y: 300, id: 1 }, { x: 240, y: 300, id: 2 }]); await touch('touchEnd', []);
  await p.waitForTimeout(100);
  await touch('touchStart', [{ x: 150, y: 400, id: 1 }, { x: 240, y: 400, id: 2 }]); await touch('touchMove', [{ x: 150, y: 300, id: 1 }, { x: 240, y: 300, id: 2 }]); await touch('touchEnd', []);
  await p.waitForTimeout(200);
  ok((await p.$eval('#pp-root', e => e.classList.contains('pp-dark'))) === d1, '双指拖动不会误切换');
  const [sx, sy] = await center(top + ' .pp-hd-t');
  await touch('touchStart', [{ x: sx, y: sy }]); await p.waitForTimeout(800); await touch('touchEnd', []); await p.waitForTimeout(200);
  ok((await p.$eval('#pp-root', e => e.classList.contains('pp-dark'))) === d0, '长按顶部标题再切回来');
  /* ---------- 持久化 ---------- */
  await p.waitForTimeout(800);
  await open(); await openChat(xia);
  const t3 = await p.$eval(top + ' .pp-chat-inner', e => e.textContent);
  ok(/你领取了小夏的红包/.test(t3) && /你撤回了一条消息/.test(t3) && /你拍了拍「小夏」/.test(t3), '刷新后红包/撤回/拍一拍记录仍在');
  ok(!!(await p.$(top + ' .pp-reedit')), '刷新后仍可重新编辑');
  ok(/1|收一下|今天累不累/.test(await p.$eval(top + ' .pp-pinbar', e => e.textContent)) && (await p.$eval(top + ' .pp-pinbar', e => getComputedStyle(e).display)) === 'flex', '刷新后置顶仍在');
  ok(!errs.length, '无页面错误 ' + errs.join(' | '));
  await b.close();
})();
