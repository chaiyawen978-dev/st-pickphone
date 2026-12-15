// v1.4.1 测试：群管理（你永远是群主、群成员页、拉人、踢人、群黑名单、禁言+自定义、全员禁言、管理员、QQ式头衔、群回复遵守禁言/踢人/拉黑）
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  const grp = await p.evaluate(() => { const x = document.querySelector('.pp-ci[data-g="1"]'); return x && x.dataset.id; });
  ok(!!grp, '有群聊');
  // 先进一次群生成聊天记录
  await H.openChat(grp); await p.waitForSelector(top + ' .pp-msg'); await H.home();
  // 模拟以前的群：群主是老周（旧数据）
  await p.evaluate(async () => {
    const db = await new Promise(r => { const q = indexedDB.open('st_pickphone', 1); q.onsuccess = () => r(q.result); });
    const st = db.transaction('kv', 'readwrite').objectStore('kv');
    const keys = await new Promise(r => { const q = st.getAllKeys(); q.onsuccess = () => r(q.result); });
    for (const k of keys.filter(k => /^phone:/.test(k))) {
      const v = await new Promise(r => { const q = st.get(k); q.onsuccess = () => r(q.result); });
      if (v && v.groups && v.groups[0]) { v.groups[0].owner = '老周'; v.groups[0].admins = []; delete v.groups[0].titles; delete v.groups[0].ban; await new Promise(r => { const q = st.put(v, k); q.onsuccess = r; }); }
    }
  });
  await H.open();
  const rows = async () => p.$$eval(top + ' .pp-gs-m[data-k]', e => e.map(x => [...x.querySelectorAll('.pp-gs-n, .pp-gs-mu')].map(y => y.textContent).join('').replace(/\s+/g, '')));
  const tapMember = async k => { await p.tap(`${top} .pp-gs-m[data-k="${k}"]`); };
  const labels = async () => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(380); return p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent)); };
  const cancel = async () => { await p.tap('.pp-layer .pp-cancel'); await p.waitForTimeout(350); };

  /* 1. 旧群迁移：你是群主，原群主变管理员 */
  await H.openChat(grp);
  await p.tap(top + ' .pp-chat-menu'); ok(await H.sheet('群聊设置'), '群聊菜单有「群聊设置」');
  ok(/你是群主/.test(await p.$eval(top + ' .pp-gs-role', e => e.textContent)), '旧群迁移后：你是群主');
  const r0 = await rows();
  ok(/（我）群主/.test(r0[0]) && r0.some(x => /^老周管理员/.test(x)), '列表第一个是你（群主），原群主老周变管理员 ' + JSON.stringify(r0));
  ok(!!(await p.$(top + ' .pp-gs-inv')) && !!(await p.$(top + ' .pp-gs-ban')) && !!(await p.$(top + ' .pp-gs-all-m')), '群聊设置有「邀请成员」「群黑名单」「群成员 · 查看全部」');
  await H.shot('t141-settings');

  /* 2. 群成员页 */
  await p.tap(top + ' .pp-gs-all-m'); await p.waitForSelector(top + ' .pp-gm-list'); await p.waitForTimeout(350);
  ok(/群成员\(5\)/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)) && (await rows()).length === 5, '群成员页：标题「群成员(5)」，列出 5 人');
  await p.fill(top + ' .pp-gm-q', '小'); await p.waitForTimeout(300);
  const rq = await rows(); ok(rq.length === 1 && /小李/.test(rq[0]), '搜索「小」只剩小李 ' + JSON.stringify(rq));
  await p.fill(top + ' .pp-gm-q', ''); await p.waitForTimeout(300);

  /* 3. 长按小李 → 设置头衔 */
  const bx = await p.$eval(`${top} .pp-gs-m[data-k="小李"]`, e => { const r = e.getBoundingClientRect(); return { x: r.left + 120, y: r.top + r.height / 2 }; });
  await H.touch('touchStart', [{ x: bx.x, y: bx.y }]); await p.waitForTimeout(650); await H.touch('touchEnd', []);
  const l1 = await labels();
  ok(['设置头衔', '设为管理员', '禁言', '踢出群聊', '加入群黑名单'].every(x => l1.includes(x)), '长按成员弹出管理菜单 ' + JSON.stringify(l1));
  await H.shot('t141-longpress');
  await H.sheet('设置头衔'); await H.dlg({ v: '干饭王' });
  ok((await rows()).some(x => /^小李干饭王/.test(x)), '小李名字旁显示头衔「干饭王」');
  // 给自己设头衔
  await tapMember('@me'); const lme = await labels(); ok(lme.includes('设置头衔') && !lme.includes('踢出群聊'), '点自己：只能设头衔 ' + JSON.stringify(lme));
  await H.sheet('设置头衔'); await H.dlg({ v: '沈队本队' });
  ok((await rows())[0].indexOf('群主沈队本队') > 0, '自己的头衔：群主标签 + 头衔 ' + (await rows())[0]);
  ok(await p.$eval(`${top} .pp-gs-m[data-k="小李"] .pp-gb-t`, e => getComputedStyle(e).color !== getComputedStyle(e.closest('.pp-gs-n').querySelector('b')).color), '头衔是彩色标签');

  /* 4. 禁言：选项 + 自定义 + 解除 */
  await tapMember('王姐'); await H.sheet('禁言');
  const lm = await labels();
  ok(JSON.stringify(lm.slice(0, 4)) === JSON.stringify(['禁言 10分钟', '禁言 1小时', '禁言 1天', '自定义时长']), '禁言时长：10分钟 / 1小时 / 1天 / 自定义 ' + JSON.stringify(lm));
  await H.sheet('自定义时长'); await H.dlg({ v: '2小时' });
  ok((await rows()).some(x => /^王姐.*禁言中·2小时/.test(x)), '自定义禁言 2小时 生效');
  await tapMember('老周'); await H.sheet('禁言'); await H.sheet('禁言 10分钟');
  ok((await rows()).some(x => /^老周.*禁言中·10分钟/.test(x)), '老周禁言 10分钟');
  await tapMember('老周'); const lz = await labels(); ok(lz.some(x => /^禁言（剩余10分钟）/.test(x)), '已禁言的人菜单显示剩余时间 ' + JSON.stringify(lz));
  await H.sheet('禁言（剩余'); const lz2 = await labels(); ok(lz2.includes('解除禁言'), '禁言子菜单有「解除禁言」');
  await H.sheet('解除禁言');
  ok(!(await rows()).some(x => /^老周.*禁言中/.test(x)), '老周被解除禁言');

  /* 5. 管理员 */
  await tapMember('小李'); await H.sheet('设为管理员');
  await tapMember('老周'); await H.sheet('取消管理员');
  const ra = await rows(); ok(ra.some(x => /^小李管理员干饭王/.test(x)) && ra.some(x => /^老周$/.test(x) || /^老周[^管]*$/.test(x)), '小李设为管理员（管理员 + 头衔并排），老周取消管理员 ' + JSON.stringify(ra));

  /* 6. 踢人 */
  await tapMember('陈法医'); await H.sheet('踢出群聊');
  await p.waitForSelector('.pp-layer .pp-dlg'); ok(!!(await p.$('.pp-layer .pp-dlg-alt')), '踢人确认框有「踢出并拉黑」');
  await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(450);
  ok(!(await rows()).some(x => /陈法医/.test(x)) && /群成员\(4\)/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '陈法医被踢出，成员变 4 人');

  /* 7. 拉人 */
  await p.tap(top + ' .pp-gm-inv'); await p.waitForSelector(top + ' .pp-gp-list'); await p.waitForTimeout(350);
  const cands = await p.$$eval(top + ' .pp-gp-list .pp-vis-p', e => e.map(x => x.textContent));
  ok(cands.some(x => /妈/.test(x)) && cands.some(x => /陈法医.*曾在群里/.test(x)) && !cands.some(x => /老周|小李|王姐/.test(x)), '邀请页列出不在群里的联系人和曾在群里的人 ' + JSON.stringify(cands));
  await H.shot('t141-invite');
  await p.$eval(`${top} .pp-gp-list input[data-k="妈"]`, e => e.closest('label').click()); await p.waitForTimeout(200);
  ok(/邀请\(1\)/.test(await p.$eval(top + ' .pp-gp-ok', e => e.textContent)), '勾选后按钮显示「邀请(1)」');
  await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(500);
  ok((await rows()).some(x => /^妈/.test(x)) && /群成员\(5\)/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent)), '妈被拉进群，成员变 5 人');
  await H.shot('t141-members');

  /* 8. 群黑名单 */
  await H.back();   // 回到群聊设置
  await p.tap(top + ' .pp-gs-ban'); await p.waitForSelector(top + ' .pp-gb-add'); await p.waitForTimeout(300);
  ok(/群黑名单是空的/.test(await p.$eval(top + ' .pp-gs', e => e.textContent)), '群黑名单一开始是空的');
  await p.tap(top + ' .pp-gb-add'); await p.waitForSelector(top + ' .pp-gp-list'); await p.waitForTimeout(300);
  await p.$eval(`${top} .pp-gp-list input[data-k="老周"]`, e => e.closest('label').click()); await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(500);
  ok((await rows()).some(x => /老周/.test(x)), '老周加入群黑名单');
  await H.shot('t141-ban');
  await H.back();
  ok(/1人/.test(await p.$eval(top + ' .pp-gs-ban', e => e.textContent)) && !(await p.$(`${top} .pp-gs-ms .pp-gs-m[data-k="老周"]`)), '设置页显示黑名单 1 人，老周已不在群里');
  await p.tap(top + ' .pp-gs-inv'); await p.waitForSelector(top + ' .pp-gp-list'); await p.waitForTimeout(300);
  ok(await p.$eval(`${top} .pp-gp-list input[data-k="老周"]`, e => e.disabled && /群黑名单/.test(e.closest('label').textContent)), '邀请页里黑名单的老周不能选');
  await H.back();
  // 移出再加回：测试「移出」
  await p.tap(top + ' .pp-gs-ban'); await p.waitForSelector(top + ' .pp-gb-rm'); await p.tap(top + ' .pp-gb-rm'); await p.waitForTimeout(400);
  ok(/群黑名单是空的/.test(await p.$eval(top + ' .pp-gs', e => e.textContent)), '「移出」后黑名单为空');
  await p.tap(top + ' .pp-gb-add'); await p.waitForSelector(top + ' .pp-gp-list'); await p.waitForTimeout(300);
  await p.$eval(`${top} .pp-gp-list input[data-k="老周"]`, e => e.closest('label').click()); await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(400);
  await H.back();

  /* 9. 全员禁言开关 */
  await p.$eval(top + ' .pp-gs-all', e => e.closest('label').click()); await p.waitForTimeout(350);
  ok(await p.$eval(top + ' .pp-gs-all', e => e.checked), '全员禁言打开');
  await p.$eval(top + ' .pp-gs-all', e => e.closest('label').click()); await p.waitForTimeout(350);
  ok(!(await p.$eval(top + ' .pp-gs-all', e => e.checked)), '全员禁言关闭');
  ok(!(await H.noOverflow()), '群聊设置页没有横向溢出');
  await H.back();   // 回到聊天

  /* 10. 聊天里：系统消息、头衔标签；群回复遵守禁言 / 踢人 / 拉黑 */
  const ht = await p.$eval(top + ' .pp-hd-t', e => e.textContent); ok(/\(4\)$/.test(ht), '聊天标题人数随成员变化（拉黑老周后 4 人） ' + ht);
  const sys = await p.$$eval(top + ' .pp-gsys', e => e.map(x => x.textContent));
  const need = ['小李获得群主授予的「干饭王」头衔', '王姐被禁言2小时', '老周被禁言10分钟', '老周被解除禁言', '小李被设为管理员', '老周被取消管理员', '陈法医被移出群聊', '你邀请了妈加入群聊', '老周被移出群聊', '群主或管理员开启了全员禁言', '全员禁言已关闭'];
  ok(need.every(n => sys.includes(n)), '聊天里出现系统消息 ' + JSON.stringify(need.filter(n => !sys.includes(n))));
  await p.evaluate(() => { const m = window.__ppMock; window.__ppMock = async (s, u, o) => (/接下来的回复/.test(u) && /群聊「/.test(u)) ? (window.__replies.push(u), '王姐：我被禁言了还能说吗\n陈法医：我又回来了\n老周：我被拉黑了吗\n小李：干饭王收到\n妈：儿子吃饭没') : m(s, u, o); });
  const n0 = await p.evaluate(() => window.__replies.length);
  await H.sendTxt('今晚聚餐');
  await p.waitForFunction(n => window.__replies.length > n, n0); await p.waitForTimeout(900);
  const pr = await p.evaluate(() => window.__replies[window.__replies.length - 1]);
  const spk = (pr.match(/只能是这些人：([^）)]*)/) || [])[1] || '';
  ok(spk.includes('小李') && spk.includes('妈') && !spk.includes('王姐') && !spk.includes('陈法医') && !spk.includes('老周'), '说话人只有没被禁言 / 踢 / 拉黑的人 ' + spk);
  ok(/群头衔[^；]*小李「干饭王」/.test(pr) && /沈砚（我）「沈队本队」/.test(pr) && /群主：沈砚（我）/.test(pr), '提示词带群主和头衔');
  ok(/正在被禁言[^；]*王姐/.test(pr) && /不在群里的人[^；]*陈法医/.test(pr) && /不在群里的人[^；]*老周/.test(pr), '提示词写明谁被禁言 / 踢出 / 拉黑');
  await p.waitForTimeout(600);
  const msgs = await p.$$eval(top + ' .pp-msg.pp-l', e => e.slice(-6).map(x => x.textContent.replace(/\s+/g, '')));
  ok(!msgs.some(t => /被禁言了还能说吗|又回来了|被拉黑了吗/.test(t)) && msgs.some(t => /干饭王收到/.test(t)) && msgs.some(t => /儿子吃饭没/.test(t)), '回复里过滤掉王姐 / 陈法医 / 老周 ' + JSON.stringify(msgs.slice(-3)));
  const tag = await p.evaluate(top => { const m = [...document.querySelectorAll(top + ' .pp-msg.pp-l')].reverse().find(x => /干饭王收到/.test(x.textContent)); return m ? [...m.querySelectorAll('.pp-mn .pp-gbadge')].map(e => e.textContent) : null; }, top);
  ok(JSON.stringify(tag) === JSON.stringify(['管理员', '干饭王']), '群消息里小李名字旁有「管理员」「干饭王」标签 ' + JSON.stringify(tag));
  const mine = await p.$$eval(top + ' .pp-msg.pp-r .pp-mn .pp-gbadge', e => e.map(x => x.textContent));
  ok(mine.length === 0 || (mine.includes('群主') && mine.includes('沈队本队')), '自己的消息（显示名字时）带群主 + 头衔 ' + JSON.stringify(mine.slice(0, 2)));
  await p.$eval(top + ' .pp-chat-body', e => { e.scrollTop = e.scrollHeight; });
  await H.shot('t141-chat-tags');
  ok(!(await H.noOverflow()), '聊天页没有横向溢出');

  /* 11. 刷新后数据还在 */
  await H.home(); await H.open(); await H.openChat(grp);
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('群成员'); await p.waitForSelector(top + ' .pp-gm-list'); await p.waitForTimeout(300);
  const rp = await rows();
  ok(rp.some(x => /^小李管理员干饭王/.test(x)) && rp.some(x => /^王姐.*禁言中/.test(x)) && !rp.some(x => /老周|陈法医/.test(x)) && rp.some(x => /^妈/.test(x)), '刷新后头衔 / 管理员 / 禁言 / 成员都还在 ' + JSON.stringify(rp));
  // 夜间模式下群成员页
  await H.home(); await H.tab('me'); await p.tap('.pp-moon'); await p.waitForTimeout(300); await H.tab('chat');
  await H.openChat(grp); await p.tap(top + ' .pp-chat-menu'); await H.sheet('群成员'); await p.waitForSelector(top + ' .pp-gm-list'); await p.waitForTimeout(350);
  await H.shot('t141-members-dark');
  await H.home(); await H.tab('me'); await p.tap('.pp-moon'); await p.waitForTimeout(300);

  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const ce = H.cerr.filter(x => !/scripts\/(world-info|personas)\.js|Failed to load resource|requestfailed .*thumbnail/.test(x));
  ok(ce.length === 0, '无控制台错误（除了模拟环境里没有的酒馆脚本 404） ' + ce.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
