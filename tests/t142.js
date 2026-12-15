// v1.4.2 测试：TA的世界新卡片 + 一键生成、论坛批量生成 + NPC 回帖、提示音音色、消息弹窗样式（全局 / 单人）
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  const xia = await H.chatId('小夏'), zhou = await H.chatId('老周');
  ok(xia && zhou, '有小夏和老周');
  const toWorld = async id => { await H.openChat(id); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.waitForSelector(top + ' .pp-wgrid'); await p.waitForTimeout(300); };
  const cards = () => p.$$eval(top + ' .pp-wc', e => e.map(x => ({ k: x.dataset.k, n: x.querySelector('b').textContent, st: x.querySelector('.pp-wc-st').textContent })));

  /* 1. TA的世界：16 张卡片（1.6.2 起），浏览记录不重复 */
  await toWorld(xia);
  const c0 = await cards();
  const names = c0.map(x => x.n);
  ok(c0.length === 16, 'TA的世界共 16 张卡片 ' + names.join('/'));
  ok(['浏览记录', '消费记录', '位置', '备忘录', '信箱', '情绪', '日记', '搜索记录', '购物车', '外卖订单', '通话记录', '运动步数', '音乐歌单', '快递', '闹钟/日程', '草稿箱'].every(n => names.includes(n)), '全部 16 张都在（记事本已改名备忘录）');
  ok(names.filter(n => /浏览/.test(n)).length === 1, '浏览历史合并在「浏览记录」里，没有重复卡片');
  ok(!!(await p.$(top + ' .pp-wgen-all')), 'TA的世界有「一键生成」按钮');
  ok(await p.$$eval(top + ' .pp-wc-ic svg', e => e.length) === 16, '每张卡片都有图标');
  await H.shot('t142-world-grid');

  /* 2. 一键生成：购物车模拟失败，其余成功 */
  await p.evaluate(() => { window.__wfail = ['购物车']; });
  await p.tap(top + ' .pp-wgen-all');
  await p.waitForTimeout(150);
  ok(await p.$eval(top + ' .pp-wgen-all', e => e.disabled && /生成中/.test(e.textContent)), '点了以后按钮变「生成中…」');
  ok(/正在生成 \d+\/16/.test(await p.$eval(top + ' .pp-wprog span', e => e.textContent)), '显示进度「正在生成 x/16」');
  await H.shot('t142-world-progress');
  await p.waitForFunction(t => { const b = document.querySelector(t + ' .pp-wgen-all'); return b && !b.disabled; }, top, { timeout: 15000 });
  const c1 = await cards();
  ok(c1.find(x => x.k === 'cart').st === '生成失败' && c1.filter(x => x.st === '✓ 已生成').length === 15, '部分失败：购物车「生成失败」，其他 15 项「已生成」 ' + JSON.stringify(c1.map(x => x.st)));
  ok(/已生成 15 项，1 项失败/.test(await p.$eval(top + ' .pp-wprog span', e => e.textContent)), '进度条下面写明 15 项成功、1 项失败');
  await H.shot('t142-world-done');
  // 逐张打开新卡片
  const open = async k => { await p.tap(`${top} .pp-wc[data-k="${k}"]`); await p.waitForTimeout(450); const r = await p.$eval(top + ' .pp-scroll', e => e.textContent.replace(/\s+/g, '')); return r; };
  const expect = { diary: '法医中心楼下', search: '女生生气了怎么哄', takeout: '不要香菜', calls: '未接', steps: '12,034', music: '深夜开车', browse: '知乎' };
  for (const k in expect) {
    const t = await open(k);
    ok(t.indexOf(expect[k]) >= 0, `「${c1.find(x => x.k === k).n}」显示生成的内容（含「${expect[k]}」）`);
    if (k === 'steps' || k === 'calls' || k === 'takeout' || k === 'music') await H.shot('t142-card-' + k);
    ok(!(await H.noOverflow()), `「${c1.find(x => x.k === k).n}」没有横向溢出`);
    await H.back();
  }
  // 失败的购物车：点开是空的，右上角重新生成
  await p.evaluate(() => { window.__wfail = []; });
  let t = await open('cart');
  ok(/购物车是空的/.test(t), '失败的购物车点开是空的');
  await p.tap(top + ' .pp-w-re'); await p.waitForSelector(top + ' .pp-wcart-sum'); await p.waitForTimeout(200);
  t = await p.$eval(top + ' .pp-scroll', e => e.textContent);
  ok(/羊绒围巾/.test(t) && /合计 ¥658\.00/.test(t), '购物车单独重新生成：有商品和合计金额');
  await H.shot('t142-card-cart');
  await H.back();
  // 再点一键生成：已有内容先确认
  await p.tap(top + ' .pp-wgen-all'); await p.waitForSelector('.pp-layer .pp-dlg');
  ok(/全部 16 项/.test(await p.$eval('.pp-layer .pp-dlg', e => e.textContent)), '已有内容时一键生成先确认「会重新生成全部 16 项」');
  await p.tap('.pp-layer .pp-dlg-ok');
  await p.waitForFunction(t => { const b = document.querySelector(t + ' .pp-wgen-all'); return b && !b.disabled && /一键生成/.test(b.textContent); }, top, { timeout: 15000 });
  ok((await cards()).every(x => x.st === '✓ 已生成'), '第二次一键生成全部成功');
  ok(/已生成全部 16 项/.test(await H.toasts()), '提示「已生成全部 16 项」');
  // 按人物保存：老周的世界是空的
  await H.home(); await toWorld(zhou);
  t = await open('diary'); ok(/还没有日记/.test(t), '另一个人物（老周）的日记是空的：按人物分开保存');
  await H.home();
  // 刷新后还在
  await H.open(); await toWorld(xia);
  t = await open('music'); ok(/夜空中最亮的星/.test(t), '刷新后小夏的音乐歌单还在');
  await H.home();

  /* 3. 论坛体：批量生成多种类型，NPC 发帖回帖，部分失败 */
  await H.tab('discover'); await p.tap('.pp-drow[data-k=forum]'); await p.waitForSelector(top + ' .pp-flist'); await p.waitForTimeout(300);
  await p.tap(top + ' .pp-f-add'); ok(await H.sheet('批量生成'), '论坛 + 菜单有「批量生成（选类型和篇数）」');
  await p.waitForSelector(top + ' .pp-fgen');
  const kinds = await p.$$eval(top + ' .pp-fgen-k .pp-chip', e => e.map(x => x.textContent));
  ok(kinds.length >= 8 && ['帖子', '八卦', '树洞', '问答', '吐槽', 'CP讨论', '新闻', '热搜'].every(k => kinds.includes(k)), '可选类型 ' + kinds.join('/'));
  for (const k of ['热搜', 'CP讨论']) await p.tap(`${top} .pp-fgen-k .pp-chip[data-k="${k}"]`);
  await p.tap(`${top} .pp-fgen-k .pp-chip[data-k="帖子"]`);   // 取消帖子
  await p.tap(`${top} .pp-fgen-n button[data-v="8"]`);
  await H.shot('t142-forum-gen');
  await p.evaluate(() => { window.__fb = 0; window.__ffail = 3; });
  await p.tap(top + ' .pp-fgen-go'); await p.waitForTimeout(350);
  ok(/正在生成论坛内容 \d\/8/.test(await p.$eval(top + ' .pp-fgen-p', e => e.textContent).catch(() => '')), '回到列表，显示生成进度「正在生成论坛内容 x/8」');
  await H.shot('t142-forum-progress');
  await p.waitForFunction(t => !document.querySelector(t + ' .pp-fgen-p') && document.querySelectorAll(t + ' .pp-fc').length > 0, top, { timeout: 15000 });
  await p.waitForTimeout(100);
  const fcs = await p.$$eval(top + ' .pp-fc', e => e.map(x => x.querySelector('.pp-fk').textContent));
  ok(fcs.length === 6, '8 篇分 3 批，第 3 批失败：生成了 6 篇 ' + JSON.stringify(fcs));
  const ft = await H.toasts(); ok(/生成了 6 篇，2 篇失败/.test(ft), '提示「生成了 6 篇，2 篇失败」 ' + ft);
  ok(!fcs.includes('帖子') && ['八卦', '树洞', '吐槽', 'CP讨论', '热搜'].every(k => fcs.includes(k)), '类型按所选轮流分配 ' + fcs.join('/'));
  const tabs = await p.$$eval(top + ' .pp-fk-t', e => e.map(x => x.textContent));
  ok(tabs[0] === '全部' && tabs.includes('树洞'), '列表上方有类型筛选 ' + tabs.join('/'));
  ok(/128\.6万/.test(await p.$eval(top + ' .pp-flist', e => e.textContent)), '热搜带热度');
  await H.shot('t142-forum-list');
  await p.tap(`${top} .pp-fk-t[data-k="树洞"]`); await p.waitForTimeout(250);
  const f2 = await p.$$eval(top + ' .pp-fc .pp-fk', e => e.map(x => x.textContent));
  ok(f2.length === 1 && f2[0] === '树洞', '筛选「树洞」只剩树洞');
  await p.tap(top + ' .pp-fc'); await p.waitForSelector(top + ' .pp-fp'); await p.waitForTimeout(300);
  ok(/树洞/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '帖子页标题显示类型');
  const who = await p.$$eval(top + ' .pp-fp-who', e => e.map(x => x.textContent));
  ok(who.includes('老周') && who.includes('馄饨店老板'), 'NPC 也在回帖，认得出的角色有名字标签 ' + who.join('/'));
  const r0 = (await p.$$(top + ' .pp-fp-r')).length;
  await p.tap(top + ' .pp-fp-more');
  await p.waitForFunction(([t, n]) => document.querySelectorAll(t + ' .pp-fp-r').length > n, [top, r0], { timeout: 5000 });
  ok((await p.$$(top + ' .pp-fp-r')).length === r0 + 2 && /陈法医/.test(await p.$eval(top + ' .pp-fp', e => e.textContent)), '「再来几楼」：NPC（陈法医）和网友继续回复');
  await p.$eval(top + ' .pp-scroll', e => { e.scrollTop = e.scrollHeight; });
  await H.shot('t142-forum-post');
  ok(!(await H.noOverflow()), '帖子页没有横向溢出');
  await H.home();
  // 单篇生成也带 kind（旧入口仍可用）
  await H.tab('discover'); await p.tap('.pp-drow[data-k=forum]'); await p.waitForSelector(top + ' .pp-flist');
  await p.tap(top + ' .pp-f-add'); await H.sheet('让AI生成一篇'); await H.sheet(''); await p.waitForTimeout(1500);   // 1.6.x 起先选发帖人
  ok((await p.$$(top + ' .pp-fc')).length === 7, '「让AI生成一篇」仍然可用（重新打开论坛时筛选回到「全部」）');
  await H.home(); await H.tab('chat');

  /* 4. 全局：提示音音色 + 弹窗样式 */
  const openSet = async () => { await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500); };
  await openSet();
  ok(!!(await p.$(top + ' .pp-snd-t')) && /叮咚/.test(await p.$eval(top + ' .pp-tone-go', e => e.textContent)) && /iOS横幅/.test(await p.$eval(top + ' .pp-hs-go', e => e.textContent)), '设置 → 聊天：提示音开关 + 「提示音音色 叮咚」「消息弹窗样式 iOS横幅」');
  await p.$eval(top + ' .pp-tone-go', e => e.scrollIntoView({ block: 'center' })); await p.tap(top + ' .pp-tone-go'); await p.waitForSelector(top + ' .pp-tn-r');
  const tones = await p.$$eval(top + ' .pp-tn-r', e => e.map(x => x.dataset.k));
  ok(tones.filter(x => x && x !== 'none').length >= 6 && tones.includes('none'), '内置音色 ≥ 6 种 + 「无」 ' + tones.join('/'));
  const sn0 = await p.evaluate(() => window.__ppSnd || 0);
  await p.tap(`${top} .pp-tn-r[data-k="drop"]`); await p.waitForTimeout(250);
  ok((await p.evaluate(() => window.__ppTone)) === 'drop' && (await p.evaluate(() => window.__ppSnd || 0)) > sn0, '点「水滴」试听');
  ok(await p.$eval(`${top} .pp-tn-r[data-k="drop"]`, e => e.classList.contains('pp-on')), '「水滴」打勾');
  await H.shot('t142-tone-pick');
  const sn1 = await p.evaluate(() => window.__ppSnd || 0);
  await p.tap(`${top} .pp-tn-r[data-k="none"]`); await p.waitForTimeout(250);
  ok((await p.evaluate(() => window.__ppSnd || 0)) === sn1, '「无」不出声');
  await p.tap(`${top} .pp-tn-r[data-k="drop"]`); await p.waitForTimeout(200);
  await H.back();
  ok(/水滴/.test(await p.$eval(top + ' .pp-tone-go', e => e.textContent)), '返回设置页显示「水滴」');
  await p.$eval(top + ' .pp-hs-go', e => e.scrollIntoView({ block: 'center' })); await p.tap(top + ' .pp-hs-go'); await p.waitForSelector(top + ' .pp-hs-i');
  const hs = await p.$$eval(top + ' .pp-hs-i', e => e.map(x => [x.dataset.k, x.querySelector(':scope > span').textContent, !!x.querySelector('.pp-hud')]));
  ok(hs.length >= 6 && hs.every(x => x[2]), '弹窗样式 ≥ 6 种，每种都有预览 ' + hs.map(x => x[1]).join('/'));
  ok(['iOS横幅', '安卓通知', '微信式', 'QQ式', '灵动岛', '卡片气泡', '极简'].every(n => hs.some(x => x[1].indexOf(n) === 0)), '有 iOS横幅 / 安卓通知 / 微信式 / QQ式 / 灵动岛 / 卡片气泡 / 极简 ' + JSON.stringify(hs.map(x => x[1])));
  await H.shot('t142-hs-pick-1');
  await p.$eval(top + ' .pp-scroll', e => { e.scrollTop = e.scrollHeight; }); await p.waitForTimeout(200);
  await H.shot('t142-hs-pick-2');
  await p.tap(`${top} .pp-hs-i[data-k="island"]`); await p.waitForSelector('.pp-hu.pp-hs-island.pp-in', { timeout: 3000 }).catch(() => {});
  ok(!!(await p.$('.pp-hu.pp-hs-island')), '点「灵动岛」：屏幕顶部真的弹出灵动岛预览');
  await p.waitForTimeout(400); await H.shot('t142-hs-island-live');
  for (const k of ['android', 'wx', 'qq', 'bubble', 'mini', 'glass', 'ios']) {
    await p.$eval(`${top} .pp-hs-i[data-k="${k}"]`, e => e.scrollIntoView({ block: 'center' }));
    await p.tap(`${top} .pp-hs-i[data-k="${k}"]`); await p.waitForTimeout(420);
    const r = await p.$eval('.pp-hu', e => { const b = e.getBoundingClientRect(); return { k: [...e.classList].find(c => /^pp-hs-/.test(c)), l: b.left, r: b.right, top: b.top }; }).catch(() => null);
    ok(r && r.k === 'pp-hs-' + k && r.l >= 0 && r.r <= 393 && r.top >= 0, `「${k}」预览弹窗在屏幕内 ` + JSON.stringify(r));
    await H.shot('t142-hs-live-' + k);
  }
  await p.tap(`${top} .pp-hs-i[data-k="island"]`); await p.waitForTimeout(200);
  await H.back();
  ok(/灵动岛/.test(await p.$eval(top + ' .pp-hs-go', e => e.textContent)), '全局弹窗样式设为灵动岛');
  // 夜间模式下的样式选择页
  await H.back(); await H.back(); await p.tap('.pp-moon'); await p.waitForTimeout(300);
  await openSet(); await p.$eval(top + ' .pp-hs-go', e => e.scrollIntoView({ block: 'center' })); await p.tap(top + ' .pp-hs-go'); await p.waitForSelector(top + ' .pp-hs-i'); await p.waitForTimeout(300);
  await H.shot('t142-hs-pick-dark');
  await p.tap(`${top} .pp-hs-i[data-k="qq"]`); await p.waitForTimeout(450); await H.shot('t142-hs-live-qq-dark');
  await p.tap(`${top} .pp-hs-i[data-k="island"]`); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const s = __ES.st_pickphone; return s.tone === 'drop' && s.hs === 'island'; }), '全局设置已保存（水滴 / 灵动岛）');
  await H.home(); await H.tab('me'); await p.tap('.pp-moon'); await p.waitForTimeout(300); await H.tab('chat');

  /* 5. 单个人物：TA的设定 → 其他设置 */
  // 先关掉两人的「主动来电」（回复后有小几率来电，会挡住后面的点击）
  const noCall = async id => { await H.taSet(id); await p.$eval(top + ' .pp-callin', e => { if (e.checked) e.closest('label').click(); }); await p.waitForTimeout(250); await H.home(); };
  await noCall(zhou); await noCall(xia);
  await H.taSet(xia);
  const rows = await p.$$eval(top + ' .pp-st-r', e => e.map(x => x.textContent.replace(/\s+/g, '')));
  ok(rows.some(x => /^消息提示音跟随全局/.test(x)) && rows.some(x => /^弹窗样式跟随全局/.test(x)), '其他设置有「消息提示音」「弹窗样式」，默认跟随全局');
  const oi = rows.findIndex(x => /^气泡皮肤/.test(x)), ti = rows.findIndex(x => /^消息提示音/.test(x)), bi = rows.findIndex(x => /^聊天背景/.test(x));
  ok(oi >= 0 && oi < ti && ti < bi, '位置在「其他设置」组里（气泡皮肤 与 聊天背景 之间）');
  await H.stRow('tone'); await p.waitForSelector(top + ' .pp-tn-r');
  ok(/跟随全局（水滴）/.test(await p.$eval(top + ' .pp-pick', e => e.textContent)), '单人提示音第一项「跟随全局（水滴）」');
  await p.tap(`${top} .pp-tn-r[data-k="xylo"]`); await p.waitForTimeout(200); await H.back();
  await H.stRow('hs'); await p.waitForSelector(top + ' .pp-hs-i');
  await p.tap(`${top} .pp-hs-i[data-k="qq"]`); await p.waitForTimeout(300); await H.back();
  await p.waitForTimeout(300);
  const rows2 = await p.$$eval(top + ' .pp-st-r', e => e.map(x => x.textContent.replace(/\s+/g, '')));
  ok(rows2.some(x => /^消息提示音木琴/.test(x)) && rows2.some(x => /^弹窗样式QQ式/.test(x)), 'TA的设定显示「木琴」「QQ式」');
  await H.shot('t142-ta-other');
  await H.home();
  // 小夏的消息：QQ式 + 木琴
  await H.openChat(xia); await H.sendTxt('在吗'); await p.waitForTimeout(150); await H.back();
  await p.waitForSelector('.pp-hu.pp-in', { timeout: 4000 }).catch(() => {});
  let hu = await p.$eval('.pp-hu', e => ({ c: e.className, t: e.textContent })).catch(() => null);
  ok(hu && /pp-hs-qq/.test(hu.c) && /小夏/.test(hu.t), '小夏的消息用她单独设的 QQ式 弹窗 ' + JSON.stringify(hu));
  ok((await p.evaluate(() => window.__ppTone)) === 'xylo', '小夏的消息用她单独设的「木琴」提示音');
  await H.shot('t142-banner-qq');
  await p.waitForTimeout(3800);
  // 老周的消息：全局灵动岛 + 水滴
  await H.openChat(zhou); await H.sendTxt('报告'); await p.waitForTimeout(150); await H.back();
  await p.waitForSelector('.pp-hu.pp-in', { timeout: 4000 }).catch(() => {});
  hu = await p.$eval('.pp-hu', e => ({ c: e.className, t: e.textContent })).catch(() => null);
  ok(hu && /pp-hs-island/.test(hu.c) && /老周/.test(hu.t), '老周没单独设：用全局灵动岛 ' + JSON.stringify(hu));
  ok((await p.evaluate(() => window.__ppTone)) === 'drop', '老周的消息用全局「水滴」');
  await H.shot('t142-banner-island');
  await p.waitForTimeout(3800);
  // 特别关心 + 单独样式：仍带 ★ 特别关心
  await H.taSet(xia); await H.flip('care'); await H.home();
  await H.openChat(xia); await H.sendTxt('晚安'); await p.waitForTimeout(150); await H.back();
  await p.waitForSelector('.pp-hu.pp-in', { timeout: 4000 }).catch(() => {});
  hu = await p.$eval('.pp-hu', e => ({ c: e.className, t: e.textContent })).catch(() => null);
  ok(hu && /pp-hu-care/.test(hu.c) && /pp-hs-qq/.test(hu.c) && /特别关心/.test(hu.t), '特别关心：QQ式弹窗也带「★ 特别关心」');
  await H.shot('t142-banner-care-qq');
  await p.waitForTimeout(5400);
  // 特别关心但没单独设音色：用星光
  await H.taSet(xia); await H.stRow('tone'); await p.waitForSelector(top + ' .pp-tn-r'); await p.tap(`${top} .pp-tn-r[data-k=""]`); await p.waitForTimeout(200); await H.back(); await H.home();
  await H.openChat(xia); await H.sendTxt('嗯'); await p.waitForTimeout(150); await H.back();
  await p.waitForSelector('.pp-hu.pp-in', { timeout: 4000 }).catch(() => {});
  ok((await p.evaluate(() => window.__ppTone)) === 'star', '特别关心、跟随全局时用专属「星光」');
  await p.waitForTimeout(5400);
  // 免打扰：不弹不响
  await H.taSet(zhou); await H.flip('dnd'); await H.home();
  await H.openChat(zhou); await H.sendTxt('收到没'); await p.waitForTimeout(150); await H.back();
  const sn2 = await p.evaluate(() => window.__ppSnd || 0);
  await p.waitForTimeout(1800);
  ok(!(await p.$('.pp-hu')) && (await p.evaluate(() => window.__ppSnd || 0)) === sn2, '免打扰：换了样式也不弹、不响');
  // 刷新后设置还在
  await H.open();
  await H.taSet(xia);
  const rows3 = await p.$$eval(top + ' .pp-st-r', e => e.map(x => x.textContent.replace(/\s+/g, '')));
  ok(rows3.some(x => /^弹窗样式QQ式/.test(x)), '刷新后小夏的单独样式还在');
  await H.home();

  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const ce = H.cerr.filter(x => !/scripts\/(world-info|personas)\.js|Failed to load resource|requestfailed .*thumbnail/.test(x));
  ok(ce.length === 0, '无控制台错误（除了模拟环境里没有的酒馆脚本 404） ' + ce.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
