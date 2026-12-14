// v1.3.9 测试：零钱（领红包/收转账加钱、发红包/转账扣钱、零钱不足+充值、被退还退回、持久化）；拍一拍可不回应（[无回应]、连拍合并）；
// 已读：私聊开关、群聊「N人已读/全部已读」+ 群聊设置开关；气泡皮肤页触摸滚动到底、锁定卡片不挡滚动、小尾巴；其他子页面滚动样式
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs'); const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const setup = () => {
  __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false, sound: false });
  const m = window.__ppMock; window.__replies = []; window.__R = [];
  window.__ppMock = async (sys, u, ov) => {
    if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
    if (/接下来的回复/.test(u)) {
      window.__replies.push(u);
      await new Promise(r => setTimeout(r, 500));
      if (/群聊「/.test(u)) return '老周：收到\n小李：好的好的';
      return window.__R.length ? window.__R.shift() : '小夏：嗯嗯';
    }
    if (/写出/.test(u) && /聊天记录/.test(u) && /群聊「/.test(u)) return '#时间 昨天 21:00\n老周：今晚加班\n小李：外卖到了！';
    return m(sys, u, ov);
  };
};
(async () => {
  const b = await chromium.launch();
  const ctxx = await b.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA });
  const p = await ctxx.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctxx.newCDPSession(p);
  const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const top = '.pp-push.pp-in:last-child';
  const sheet = async label => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(350); const i = await p.$$eval('.pp-layer .pp-sheet-i', (e, l) => e.findIndex(x => x.textContent === l), label); if (i < 0) return false; await p.tap(`.pp-layer .pp-sheet-i[data-i="${i}"]`); await p.waitForTimeout(450); return true; };
  const back = async () => { await p.tap(top + ' .pp-back'); await p.waitForTimeout(400); };
  const open = async () => {
    await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await p.evaluate(setup);
    await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1300);
    if (await p.$('.pp-dlg-ok')) await p.tap('.pp-dlg-ok');
    await p.waitForSelector('.pp-ci[data-id]');
  };
  const chatId = async t => p.evaluate(t => { const x = [...document.querySelectorAll('.pp-ci[data-id]')].find(x => x.textContent.includes(t)); return x && x.dataset.id; }, t);
  const openChat = async id => { await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForSelector(top + ' .pp-msg[data-i]'); await p.waitForTimeout(350); };
  const msgSel = async (side, txt) => { const i = await p.evaluate(([s, t, top]) => { const m = [...document.querySelectorAll(top + ' .pp-msg.' + s + '[data-i]')].filter(x => x.textContent.includes(t)).pop(); return m ? m.dataset.i : null; }, [side, txt, top]); return i == null ? null : `${top} .pp-msg[data-i="${i}"]`; };
  const sendTxt = async t => { await p.fill(top + ' .pp-ci-in', t); await p.press(top + ' .pp-ci-in', 'Enter'); };
  const nRep = () => p.evaluate(() => window.__replies.length);
  const toasts = () => p.$$eval('.pp-toast', e => e.map(x => x.textContent).join(' '));
  const dlg = async (vals, okBtn = true) => { await p.waitForSelector('.pp-layer .pp-dlg'); await p.waitForTimeout(250); for (const k in vals) await p.fill(`.pp-layer .pp-in[data-k="${k}"]`, vals[k]); await p.tap(okBtn ? '.pp-layer .pp-dlg-ok' : '.pp-layer .pp-dlg-no'); await p.waitForTimeout(400); };
  const plus = async k => { if (!(await p.$eval(top, e => e.classList.contains('pp-panel-on')))) { await p.tap(top + ' .pp-cplus'); await p.waitForTimeout(300); } await p.tap(`${top} .pp-cp-i[data-k="${k}"]`); };
  const wallet = async () => { await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.tap('.pp-gi[data-k=wallet]'); await p.waitForSelector(top + ' .pp-wal-b'); await p.waitForTimeout(300); return { bal: await p.$eval(top + ' .pp-wal-b', e => e.textContent), rec: await p.$$eval(top + ' .pp-wal-r', e => e.map(x => x.textContent)) }; };
  const toChat = async () => { await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300); };
  const drag = async (x, y, dy) => { await touch('touchStart', [{ x, y }]); for (let i = 1; i <= 10; i++) { await touch('touchMove', [{ x, y: y - dy * i / 10 }]); await p.waitForTimeout(16); } await touch('touchEnd', []); await p.waitForTimeout(450); };

  await open();
  const xia = await chatId('小夏'), grp = await p.evaluate(() => { const x = document.querySelector('.pp-ci[data-g="1"]'); return x && x.dataset.id; });
  /* ---------- 1. 零钱 ---------- */
  ok(/零钱/.test(await p.evaluate(() => { document.querySelector('.pp-tab[data-tab=me]').click(); return new Promise(r => setTimeout(() => r((document.querySelector('.pp-gi[data-k=wallet]') || {}).textContent || ''), 300)); })), '「我」页有「零钱」入口');
  let w = await wallet();
  ok(w.bal === '¥0.00' && /还没有零钱记录/.test(await p.$eval(top + ' .pp-wal', e => e.textContent)), '初始零钱 ¥0.00、无记录');
  await p.screenshot({ path: OUT + 't139-wallet-empty.png' });
  await back(); await toChat();
  await openChat(xia);
  await p.evaluate(() => { window.__R.push('小夏：[红包]给你的\n小夏：[转账]88|奶茶钱'); });
  await sendTxt('在吗'); await p.waitForFunction(() => window.__replies.length >= 1); await p.waitForTimeout(900);
  const hbSel = await msgSel('pp-l', '给你的');
  await p.$eval(hbSel + ' .pp-hb', e => e.scrollIntoView({ block: 'center' })); await p.tap(hbSel + ' .pp-hb');
  await p.waitForSelector('.pp-hbo-open'); await p.waitForTimeout(250); await p.tap('.pp-hbo-open'); await p.waitForSelector('.pp-hbo-amt', { timeout: 3000 });
  const A = +(await p.$eval('.pp-hbo-amt span', e => e.textContent));
  await p.tap('.pp-hbo-x'); await p.waitForTimeout(350);
  const tfSel = await msgSel('pp-l', '88');
  await p.tap(tfSel + ' .pp-tf'); await p.waitForSelector(top + ' .pp-tfp-ok'); await p.tap(top + ' .pp-tfp-ok'); await p.waitForTimeout(400); await back();
  // 再点一次已领的红包不会重复加钱
  await p.tap(hbSel + ' .pp-hb'); await p.waitForTimeout(400); if (await p.$('.pp-hbo-x')) await p.tap('.pp-hbo-x'); await p.waitForTimeout(300);
  await back();
  w = await wallet();
  const exp1 = (A + 88).toFixed(2);
  ok(w.bal === '¥' + exp1, `领红包 ${A} + 收转账 88 = ¥${exp1}：${w.bal}`);
  ok(w.rec.length === 2 && w.rec.some(t => /小夏的红包/.test(t) && /\+/.test(t)) && w.rec.some(t => /小夏的转账/.test(t) && /\+88\.00/.test(t)), '零钱明细两条收入（来源 + 金额） ' + JSON.stringify(w.rec));
  ok(w.rec.every(t => /\d{1,2}:\d{2}/.test(t)), '每条明细有时间');
  await back(); await toChat(); await openChat(xia);
  // 转账 5000：零钱不足 → 取消充值 → 不发出
  const nTf0 = await p.$$eval(top + ' .pp-msg.pp-r .pp-tf', e => e.length);
  await plus('tf'); await dlg({ a: '5000', n: '' });
  ok(/零钱不足/.test(await toasts()), '余额不够：提示「零钱不足」');
  ok(/零钱不足/.test(await p.$eval('.pp-layer .pp-dlg-t', e => e.textContent).catch(() => '')) && (await p.$eval('.pp-layer .pp-in[data-k=a]', e => e.value)) === (5000 - A - 88).toFixed(2), '弹出充值框，默认填差额');
  await p.screenshot({ path: OUT + 't139-insufficient.png' });
  await p.tap('.pp-layer .pp-dlg-no'); await p.waitForTimeout(400);
  ok((await p.$$eval(top + ' .pp-msg.pp-r .pp-tf', e => e.length)) === nTf0, '不充值就不发转账');
  // 转账 1000：充值差额后发出；TA [退还] → 退回零钱
  await p.evaluate(() => { window.__R.push('小夏：[退还]\n小夏：不用给我钱啦'); });
  const r0 = await nRep();
  await plus('tf'); await dlg({ a: '1000', n: '房租' });
  await dlg({});   // 充值框：直接确定（差额）
  await p.waitForTimeout(300);
  ok(!!(await msgSel('pp-r', '1000')), '充值后转账 ¥1000 发出');
  await p.waitForFunction(r0 => window.__replies.length > r0, r0); await p.waitForTimeout(900);
  ok(/已退还/.test(await p.$eval((await msgSel('pp-r', '1000')) + ' .pp-tf', e => e.textContent)), 'TA [退还]：我的转账显示已退还');
  // 红包 6.66
  const r1 = await nRep();
  await plus('hb'); await dlg({ a: '6.66', v: '' });
  await p.waitForFunction(r1 => window.__replies.length > r1, r1); await p.waitForTimeout(900);
  await back();
  w = await wallet();
  ok(w.bal === '¥993.34', `充值差额 → 付 1000 → 退回 1000 → 发红包 6.66 = ¥993.34：${w.bal}`);
  const rs = w.rec.join(' | ');
  ok(/充值/.test(rs) && /转账给小夏.*-1000\.00/.test(rs) && /小夏退还的转账.*\+1000\.00/.test(rs) && /发红包给小夏.*-6\.66/.test(rs), '明细：充值 / 转账给小夏 -1000 / 小夏退还的转账 +1000 / 发红包给小夏 -6.66');
  ok(/发红包给小夏/.test(w.rec[0]), '最新的记录排在最前');
  await p.screenshot({ path: OUT + 't139-wallet.png' });
  // 零钱页的充值按钮
  await p.tap(top + ' .pp-wal-in'); await dlg({ a: '0.66' });
  ok((await p.$eval(top + ' .pp-wal-b', e => e.textContent)) === '¥994.00', '零钱页「充值」 +0.66 → ¥994.00');
  await back(); await toChat();
  /* ---------- 2. 拍一拍：连拍合并 + TA可以不回应 ---------- */
  await openChat(xia);
  const nL0 = await p.$$eval(top + ' .pp-msg.pp-l', e => e.length);
  await p.evaluate(() => { window.__R.push('[无回应]'); });
  const r2 = await nRep();
  const avSel = top + ' .pp-msg.pp-l[data-i] .pp-av';
  const pat = async () => { const s = await p.evaluate(top => { const a = [...document.querySelectorAll(top + ' .pp-msg.pp-l[data-i]')].pop(); a.scrollIntoView({ block: 'center' }); return a.dataset.i; }, top); const sel = `${top} .pp-msg[data-i="${s}"] .pp-av`; await p.tap(sel); await p.waitForTimeout(110); await p.tap(sel); await p.waitForTimeout(200); };
  await pat(); await pat();
  ok((await p.$$eval(top + ' .pp-pat', e => e.filter(x => /你拍了拍「小夏」/.test(x.textContent)).length)) >= 2, '连拍两下：两条「你拍了拍「小夏」」');
  await p.waitForTimeout(400);
  ok(!(await p.$(top + ' .pp-typing:not(.pp-typing-off)')), '拍一拍等待时不显示「对方正在输入…」');
  await p.waitForFunction(r2 => window.__replies.length > r2, r2, { timeout: 6000 }); await p.waitForTimeout(1200);
  ok((await nRep()) === r2 + 1, '连拍只触发一次回应');
  const pp = await p.evaluate(() => window.__replies[window.__replies.length - 1]);
  ok(/连着拍了2下/.test(pp) && /不是每次都要理/.test(pp) && /\[无回应\]/.test(pp), '提示词：TA按性格决定，可回 / 拍回 / [无回应]');
  ok((await p.$$eval(top + ' .pp-msg.pp-l', e => e.length)) === nL0, '[无回应]：TA不出任何消息');
  ok(!/对方没有回复/.test(await toasts()), '[无回应] 不弹错误');
  await p.screenshot({ path: OUT + 't139-pat-ignore.png' });
  // 再拍：这次拍回来
  await p.evaluate(() => { window.__R.push('小夏：[拍一拍]'); });
  const r3 = await nRep();
  await pat();
  await p.waitForFunction(r3 => window.__replies.length > r3, r3, { timeout: 6000 }); await p.waitForTimeout(1000);
  ok(/「小夏」拍了拍你/.test(await p.$eval(top + ' .pp-chat-inner', e => e.textContent)), 'TA也可以选择拍回来');
  // 下一次发消息时拍一拍仍在上下文里
  const r4 = await nRep(); await sendTxt('理我一下'); await p.waitForFunction(r4 => window.__replies.length > r4, r4); await p.waitForTimeout(900);
  ok(/拍了拍小夏/.test(await p.evaluate(() => window.__replies[window.__replies.length - 1])), '之后的回复上下文里有拍一拍记录');
  /* ---------- 3. 已读：私聊开关 ---------- */
  ok(!!(await p.$(top + ' .pp-msg.pp-r .pp-rd')), '私聊默认显示已读');
  await p.tap(top + ' .pp-chat-menu'); await sheet('聊天模式');
  await p.$eval(top + ' input[data-s="read"]', e => { e.checked = false; e.dispatchEvent(new Event('change')); });
  await back();
  ok(!(await p.$(top + ' .pp-msg.pp-r .pp-rd')), 'TA的设定关掉「已读回执」：私聊不显示');
  await back();
  /* ---------- 3. 已读：群聊 ---------- */
  await openChat(grp);
  await sendTxt('大家好'); await p.waitForTimeout(250);
  const g0 = await p.$eval((await msgSel('pp-r', '大家好')) + ' .pp-rd', e => e.textContent).catch(() => '');
  ok(g0 === '未读', '群聊：刚发出显示「未读」 ' + g0);
  await p.waitForTimeout(1500);
  const g1 = await p.$eval((await msgSel('pp-r', '大家好')) + ' .pp-rd', e => e.textContent).catch(() => '');
  ok(/^(\d+人已读|全部已读)$/.test(g1), '群聊：回复后显示「N人已读 / 全部已读」 ' + g1);
  await p.screenshot({ path: OUT + 't139-group-read.png' });
  await p.tap(top + ' .pp-chat-menu'); await sheet('群聊设置');
  ok(await p.$eval(top + ' .pp-gs-read', e => e.checked), '群聊设置里有「已读回执」开关（默认开）');
  await p.screenshot({ path: OUT + 't139-gset-read.png' });
  const gsSc = await p.$eval(top + ' .pp-scroll', e => { const s = getComputedStyle(e); return [s.overflowY, s.minHeight, s.touchAction]; });
  ok(gsSc[0] === 'auto' && gsSc[1] === '0px' && gsSc[2] === 'pan-y', '群聊设置页是正常滚动容器 ' + JSON.stringify(gsSc));
  await p.$eval(top + ' .pp-gs-read', e => { e.checked = false; e.dispatchEvent(new Event('change')); });
  await back();
  ok(!(await p.$(top + ' .pp-msg.pp-r .pp-rd')), '群聊设置关掉后：群里不显示已读');
  // 查找 / 转发 页的滚动容器
  await p.tap(top + ' .pp-chat-menu'); await sheet('查找聊天记录'); await p.waitForSelector(top + ' .pp-srch-list');
  const srSc = await p.$eval(top + ' .pp-srch-list', e => { const s = getComputedStyle(e); return [s.overflowY, s.minHeight, s.touchAction]; });
  ok(srSc[0] === 'auto' && srSc[1] === '0px' && srSc[2] === 'pan-y', '查找聊天记录列表是正常滚动容器');
  await back(); await back();
  /* ---------- 4. 气泡皮肤页：触摸滚动到底 ---------- */
  await openChat(xia);
  await p.tap(top + ' .pp-chat-menu'); await sheet('查看资料');
  await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(300);
  await p.tap(top + ' .pp-st-r[data-k="skin"]'); await p.waitForSelector(top + ' .pp-skin-grid'); await p.waitForTimeout(450);
  const sc = top + ' .pp-scroll';
  const dims = await p.$eval(sc, e => [e.scrollHeight, e.clientHeight, getComputedStyle(e).overflowY]);
  ok(dims[0] > dims[1] && dims[2] === 'auto', '皮肤页内容比屏幕高、可滚动 ' + JSON.stringify(dims));
  const lk = await p.$$eval(top + ' .pp-skin-i.pp-skin-lk', e => e.map(x => [x.dataset.k, getComputedStyle(x).touchAction, getComputedStyle(x).position, getComputedStyle(x).zIndex]));
  ok(lk.length >= 3 && lk.every(x => x[1] !== 'none' && x[2] === 'relative' && x[3] === 'auto'), '锁定的皮肤卡片不再带锁屏样式（不禁止触摸滚动） ' + JSON.stringify(lk));
  ok(!(await p.$(top + ' .pp-skin-i.pp-lock')), '皮肤卡片不再用 pp-lock 类');
  // 从锁定的卡片上开始往上滑
  const st = async k => p.$eval(`${top} .pp-skin-i[data-k="${k}"]`, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, Math.min(r.top + r.height / 2, 700)]; });
  let [x, y] = await st('purple');
  await drag(x, y, 280);
  const s1 = await p.$eval(sc, e => e.scrollTop);
  ok(s1 > 100, '手指按在锁定卡片上滑动也能滚动 scrollTop=' + s1);
  for (let i = 0; i < 4; i++) { const q = await p.$eval(sc, e => e.scrollTop + e.clientHeight >= e.scrollHeight - 2); if (q) break; [x, y] = await st('note').catch(() => [200, 600]); await drag(x, Math.max(300, Math.min(y, 650)), 260); }
  const bot = await p.$eval(sc, e => [e.scrollTop + e.clientHeight, e.scrollHeight]);
  ok(bot[0] >= bot[1] - 2, '能滚到最底部 ' + JSON.stringify(bot));
  const vis = await p.evaluate(top => { const s = document.querySelector(top + ' .pp-scroll').getBoundingClientRect(); const cards = [...document.querySelectorAll(top + ' .pp-skin-i')]; const last = cards[cards.length - 1].getBoundingClientRect(); const hb = document.querySelector('#pp-root .pp-homebar').getBoundingClientRect(); return [last.bottom, s.bottom, hb.height ? hb.top : 1e9]; }, top);
  ok(vis[0] <= vis[1] && vis[0] <= vis[2], '最后一行完整显示（不被底部挡住） ' + JSON.stringify(vis));
  await p.screenshot({ path: OUT + 't139-skin-bottom.png' });
  // 小尾巴：clip-path 的小三角，不是一大块
  const tail = await p.$eval(top + ' .pp-skin-i[data-k="def"] .pp-msg.pp-l .pp-bb', e => { const s = getComputedStyle(e, '::before'); return [s.width, s.height, s.borderRadius, s.clipPath || s.webkitClipPath]; });
  ok(tail[0] === '11px' && tail[1] === '10px' && /polygon/.test(tail[3]) && tail[2] === '0px', '预览气泡小尾巴是 11×10 的三角（不是圆块） ' + JSON.stringify(tail));
  await p.evaluate(sc => { document.querySelector(sc).scrollTop = 0; }, sc); await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + 't139-skin-top.png' });
  await p.$eval(top + ' .pp-skin-i[data-k="def"] .pp-skin-pv', e => e.scrollIntoView());
  await p.waitForTimeout(150);
  const cl = await p.$eval(top + ' .pp-skin-i[data-k="def"] .pp-skin-pv', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  await p.screenshot({ path: OUT + 't139-skin-tail.png', clip: cl });
  /* ---------- 持久化 ---------- */
  await p.waitForTimeout(600);
  await open();
  w = await wallet();
  ok(w.bal === '¥994.00' && w.rec.length >= 6, '刷新后零钱和明细仍在 ' + w.bal + ' / ' + w.rec.length);
  await back(); await toChat(); await openChat(grp);
  ok(!(await p.$(top + ' .pp-msg.pp-r .pp-rd')), '刷新后群聊已读开关仍是关');
  ok(!errs.length, '无页面错误 ' + errs.join(' | '));
  await b.close();
})();
