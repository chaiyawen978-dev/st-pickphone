// v1.4.0 测试 A：通知栏下拉、特别关心、消息免打扰、黑名单、群公告、朋友圈可见范围
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  const xia = await H.chatId('小夏'), zhou = await H.chatId('老周'), ma = await H.chatId('妈');
  const grp = await p.evaluate(() => { const x = document.querySelector('.pp-ci[data-g="1"]'); return x && x.dataset.id; });
  ok(xia && zhou && ma && grp, '联系人和群聊都在');

  /* 1. 通知栏下拉 */
  ok(!!(await p.$('.pp-shade-pull')), '顶部有下拉把手');
  const pb = await p.$eval('.pp-shade-pull', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 6 }; });
  await H.touch('touchStart', [{ x: pb.x, y: pb.y }]); for (let i = 1; i <= 8; i++) { await H.touch('touchMove', [{ x: pb.x, y: pb.y + i * 14 }]); await p.waitForTimeout(16); } await H.touch('touchEnd', []);
  await p.waitForTimeout(450);
  ok(!!(await p.$('.pp-shade.pp-in')), '从顶部往下拉打开通知栏');
  ok(/没有新通知/.test(await p.$eval('.pp-sh-list', e => e.textContent)), '一开始显示「没有新通知」');
  await H.shot('t140-shade-empty');
  await p.tap('.pp-sh-grip'); await p.waitForTimeout(400);
  ok(!(await p.$('.pp-shade')), '点下面的横条收起通知栏');

  /* 2. 特别关心：小夏 */
  await H.taSet(xia);
  ok(!!(await p.$(top + ' input[data-fl="care"]')) && !!(await p.$(top + ' input[data-fl="dnd"]')) && !!(await p.$(top + ' input[data-fl="block"]')), 'TA的设定 有「特别关心 / 消息免打扰 / 加入黑名单」开关');
  await H.flip('care');
  ok(await p.$eval(top + ' input[data-fl="care"]', e => e.checked), '打开特别关心');
  await H.shot('t140-ta-relation');
  await H.home();
  ok(/★/.test(await p.$eval(`.pp-ci[data-id="${xia}"] .pp-ci-t b`, e => e.textContent)), '聊天列表小夏名字旁有 ★');
  // 发消息后马上退回列表：回复到达时弹横幅
  await H.openChat(xia);
  const snd0 = await p.evaluate(() => window.__ppSnd || 0);
  await H.sendTxt('今晚吃什么'); await p.waitForTimeout(150); await H.back();
  await p.waitForSelector('.pp-hu.pp-in', { timeout: 4000 }).catch(() => {});
  const hu = await p.$eval('.pp-hu', e => ({ care: e.classList.contains('pp-hu-care'), t: e.textContent })).catch(() => null);
  ok(hu && hu.care && /小夏/.test(hu.t) && /特别关心/.test(hu.t), '特别关心：不在聊天页时弹出带 ★特别关心 的专属横幅 ' + JSON.stringify(hu));
  ok((await p.evaluate(() => window.__ppSnd || 0)) > snd0, '收到特别关心的消息有提示音');
  await H.shot('t140-care-banner');
  ok(await p.$eval('.pp-shade-pull', e => e.classList.contains('pp-on')), '有新通知：下拉把手带小红点');
  // 点横幅进聊天
  await p.tap('.pp-hu'); await p.waitForTimeout(700);
  ok(await p.evaluate(top => { const pg = document.querySelector(top); return !!(pg && pg._chatId); }, top) && /小夏/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '点横幅打开小夏的聊天');
  await H.home();

  /* 3. 消息免打扰：老周 */
  await H.taSet(zhou); await H.flip('dnd'); await H.home();
  ok(!!(await p.$(`.pp-ci[data-id="${zhou}"] .pp-mk-dnd`)), '聊天列表老周有静音图标');
  await H.openChat(zhou);
  await H.sendTxt('报告呢'); await p.waitForTimeout(150); await H.back();
  const snd1 = await p.evaluate(() => window.__ppSnd || 0);   // 发送音之后再计数
  await p.waitForTimeout(1800);
  ok(!(await p.$('.pp-hu')), '免打扰：回复到了也不弹横幅');
  ok((await p.evaluate(() => window.__ppSnd || 0)) === snd1, '免打扰：不响提示音');

  /* 通知栏列表 */
  await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(350);
  const items = await p.$$eval('.pp-sh-i', e => e.map(x => ({ t: x.textContent, care: x.classList.contains('pp-sh-ci'), mute: x.classList.contains('pp-sh-mi') })));
  ok(items.length >= 2 && items.some(x => /老周/.test(x.t) && x.mute && /好的沈队/.test(x.t)) && items.some(x => /小夏/.test(x.t) && x.care), '通知栏列出最近消息（特别关心标 ★、免打扰标静音） ' + JSON.stringify(items));
  ok(!(await p.$eval('.pp-shade-pull', e => e.classList.contains('pp-on'))), '打开通知栏后小红点消失');
  await H.shot('t140-shade-list');
  const zi = await p.$$eval('.pp-sh-i', e => e.findIndex(x => /老周/.test(x.textContent)));
  await p.tap(`.pp-sh-i[data-i="${zi}"]`); await p.waitForTimeout(800);
  ok(/老周/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent).catch(() => '')), '点通知栏里的一条跳到对应聊天');
  await H.home();
  await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(300);
  await p.tap('.pp-sh-clr'); await p.waitForTimeout(300);
  ok(/没有新通知/.test(await p.$eval('.pp-sh-list', e => e.textContent)), '「清除」清空通知');
  await p.tap('.pp-sh-grip'); await p.waitForTimeout(400);

  /* 4. 黑名单：妈 */
  await H.taSet(ma); await H.flip('block');
  await p.waitForSelector('.pp-layer .pp-dlg'); ok(/不再收到/.test(await p.$eval('.pp-layer .pp-dlg', e => e.textContent)), '加入黑名单前确认');
  await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(400);
  ok(await p.$eval(top + ' input[data-fl="block"]', e => e.checked), '已加入黑名单');
  await H.home();
  ok(/已屏蔽/.test(await p.$eval(`.pp-ci[data-id="${ma}"] .pp-ci-t b`, e => e.textContent)), '聊天列表显示「已屏蔽」');
  await H.openChat(ma);
  ok(!!(await p.$(top + ' .pp-blk-tip')), '聊天底部提示已加入黑名单');
  const n0 = await p.evaluate(() => window.__replies.length);
  await H.sendTxt('妈我今晚不回去了'); await p.waitForTimeout(1800);
  ok((await p.evaluate(() => window.__replies.length)) === n0, '黑名单：TA不会回复（不请求生成）');
  ok(!(await p.$(top + ' .pp-typing')), '黑名单：不显示「正在输入」');
  await H.shot('t140-blocked');
  await p.$eval(top + ' .pp-unblk', e => e.scrollIntoView({ block: 'center' })); await p.tap(top + ' .pp-unblk'); await p.waitForTimeout(400);
  ok(!(await p.$(top + ' .pp-blk-tip')), '点「移出黑名单」恢复');
  await H.home();

  /* 5. 群公告 */
  await H.openChat(grp);
  await p.tap(top + ' .pp-chat-menu'); ok(await H.sheet('群公告'), '群聊菜单有「群公告」');
  await H.dlg({ v: '本周五晚上七点聚餐，不许请假。' });
  ok(!!(await p.$(top + ' .pp-gnc')) && /本周五/.test(await p.$eval(top + ' .pp-gnc', e => e.textContent)), '发布后聊天里出现群公告卡片');
  await H.shot('t140-notice-card');
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('群聊设置');
  ok(/本周五/.test(await p.$eval(top + ' .pp-gs-notice', e => e.textContent)), '群聊设置里显示群公告');
  ok(!!(await p.$(top + ' .pp-gs-dnd')), '群聊设置有「消息免打扰」');
  await H.back();
  const nr = await p.evaluate(() => window.__replies.length);
  await H.sendTxt('收到'); await p.waitForFunction(n => window.__replies.length > n, nr); 
  ok(await p.evaluate(() => /群公告/.test(window.__replies[window.__replies.length - 1]) && /聚餐/.test(window.__replies[window.__replies.length - 1])), '群成员回复时提示词里带群公告');
  await p.waitForTimeout(1200);
  await H.home(); await H.openChat(grp); await p.waitForTimeout(500);
  const pop1 = await p.$eval('.pp-layer .pp-dlg', e => e.textContent).catch(() => '');
  ok(/群公告/.test(pop1) && /聚餐/.test(pop1), '再次进群时弹出群公告');
  await H.shot('t140-notice-popup');
  await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(350);
  await H.home(); await H.openChat(grp); await p.waitForTimeout(600);
  ok(!(await p.$('.pp-layer .pp-dlg')), '同一条公告看过后不再弹');
  await H.home();

  /* 6. 朋友圈可见范围 */
  await H.tab('discover'); await p.tap('.pp-drow[data-k=moments]'); await p.waitForSelector(top + ' .pp-mo'); await p.waitForTimeout(300);
  await p.tap(top + ' .pp-m-add'); await p.waitForSelector(top + ' .pp-f-vis');
  ok(/公开/.test(await p.$eval(top + ' .pp-vis-v', e => e.textContent)), '发圈页有「谁可以看」，默认公开');
  await p.fill(top + ' .pp-big-ta', '结案了，请大家喝奶茶');
  await p.tap(top + ' .pp-f-vis'); await p.waitForSelector(top + ' .pp-vis-r');
  const opts = await p.$$eval(top + ' .pp-vis-r b', e => e.map(x => x.textContent));
  ok(JSON.stringify(opts) === JSON.stringify(['公开', '仅自己可见', '部分可见', '不给谁看']), '四个选项 ' + JSON.stringify(opts));
  await p.tap(top + ' .pp-vis-r[data-m="some"]'); await p.waitForTimeout(250);
  await p.tap(top + ' .pp-vis-ok'); await p.waitForTimeout(300);
  ok(/请选择/.test(await H.toasts()), '部分可见没选人时提示');
  await p.$$eval(top + ' .pp-vis-p', e => { const l = e.find(x => /老周/.test(x.textContent)); l.click(); }); await p.waitForTimeout(200);
  await H.shot('t140-vis-pick');
  await p.tap(top + ' .pp-vis-ok'); await p.waitForTimeout(450);
  ok(/部分可见（老周）/.test(await p.$eval(top + ' .pp-vis-v', e => e.textContent)), '回到发圈页显示「部分可见（老周）」');
  await p.tap(top + ' .pp-pub'); await p.waitForFunction(() => window.__mo.length >= 1); await p.waitForTimeout(700);
  ok(await p.evaluate(() => /只有这些人能看到：老周/.test(window.__mo[0])), '生成互动时只让能看到的人参与');
  await p.waitForFunction(t => /沈队威武/.test((document.querySelector(t + ' .pp-mo') || {}).textContent || ''), top, { timeout: 5000 }).catch(() => {});   // 1.4.3 互动陆续出现
  const mo = await p.$eval(top + ' .pp-mo', e => ({ t: e.textContent, vis: (e.querySelector('.pp-mo-vis') || {}).textContent || '' }));
  ok(/部分可见/.test(mo.vis), '动态上显示可见范围 ' + mo.vis);
  ok(/沈队威武/.test(mo.t) && !/早点回家/.test(mo.t) && !/妈/.test(mo.t.replace(/结案了.*?奶茶/, '')), '看不到的人（妈）不会点赞评论');
  await H.shot('t140-vis-post');
  // 仅自己可见：不会有人互动
  await p.tap(top + ' .pp-m-add'); await p.waitForSelector(top + ' .pp-f-vis');
  await p.fill(top + ' .pp-big-ta', '今天有点累');
  await p.tap(top + ' .pp-f-vis'); await p.waitForSelector(top + ' .pp-vis-r'); await p.tap(top + ' .pp-vis-r[data-m="self"]'); await p.waitForTimeout(200); await p.tap(top + ' .pp-vis-ok'); await p.waitForTimeout(450);
  await p.tap(top + ' .pp-pub'); await p.waitForTimeout(900);
  ok((await p.evaluate(() => window.__mo.length)) === 1, '仅自己可见：不请求生成互动');
  ok(/仅自己可见/.test(await p.$eval(top + ' .pp-mo', e => (e.querySelector('.pp-mo-vis') || {}).textContent || '')), '动态显示「仅自己可见」');
  // ·· 修改可见范围
  await p.tap(top + ' .pp-mo .pp-mo-dots'); ok(await H.sheet('修改可见范围'), '自己的动态 ·· 菜单里能修改可见范围');
  await p.waitForSelector(top + ' .pp-vis-r'); await p.tap(top + ' .pp-vis-r[data-m="all"]'); await p.waitForTimeout(200); await p.tap(top + ' .pp-vis-ok'); await p.waitForTimeout(450);
  ok(!(await p.$eval(top + ' .pp-mo', e => !!e.querySelector('.pp-mo-vis'))), '改成公开后不再显示标记');
  ok(!(await H.noOverflow()), '朋友圈页无横向溢出');
  await H.home();

  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const ce = H.cerr.filter(x => !/scripts\/(world-info|personas)\.js|Failed to load resource/.test(x));
  ok(ce.length === 0, '无控制台错误（除了模拟环境里没有的酒馆脚本 404） ' + ce.join(' | '));
  console.log('404s:', JSON.stringify(H.resp404));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
