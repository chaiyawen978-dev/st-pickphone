// v1.6.0 冒烟：收藏 / 长按翻译朗读收藏 / 主题商店 / 成就 / 今日运势 / 在线状态 / 推荐群聊 / TA的通讯录 / 骚扰拦截 / 节日提示
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top, touch } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.6.0'), '版本 1.6.0');
  await p.evaluate(() => { const m = window.__ppMock; window.__calls = []; window.__ppMock = async (s, u, o) => {
    if (/翻译成/.test(u)) { window.__calls.push('tr'); return '你好呀'; }
    if (/推荐 3-4 个/.test(u)) { window.__calls.push('grec'); const n = window.PickPhone._D().contacts.filter(c => !c.isUser).map(c => c.name); return JSON.stringify([{ name: '推荐测试群', members: n.slice(0, 2), owner: '我', why: '一起加班' }]); }
    if (/通讯录里给每个人存的备注/.test(u)) { window.__calls.push('book'); const cs = window.PickPhone._D().contacts; return JSON.stringify(cs.map((c, i) => ({ name: c.name, remark: '备注' + i, group: i ? '同事' : '家人' }))); }
    if (/生成拦截记录/.test(u)) { window.__calls.push('spam'); return '{"calls":[{"num":"13800000000","tag":"房产中介","n":3,"time":"今天"}],"sms":[{"num":"10690000","text":"您有一笔贷款待领取","time":"昨天"}]}'; }
    if (/今日运势/.test(u)) { window.__calls.push('ft'); return '{"all":5,"love":4,"work":3,"money":2,"color":"红","num":"7","item":"警徽","say":"专属运势测试","do":"出警","dont":"熬夜"}'; }
    return m(s, u, o); }; });
  const D = () => p.evaluate(() => JSON.parse(JSON.stringify(window.PickPhone._D())));
  // 在线状态：聊天列表小圆点
  ok(await p.$$eval('.pp-ci .pp-sdot', e => e.length) > 0, '聊天列表有在线状态圆点');
  // 私聊：发消息 → 成就；标题旁状态
  const cid = await p.evaluate(() => window.PickPhone._D().contacts.find(c => !c.isUser).id);
  await H.openChat(cid); await p.waitForTimeout(1500);
  ok(!!(await p.$(top + ' .pp-hd-t .pp-sttag')), '聊天标题旁显示状态');
  await H.sendTxt('hello there'); await p.waitForTimeout(500);
  ok((await D()).ach && (await D()).ach.msg1, '成就：第一次发消息');
  // 长按菜单
  const center = async sel => p.$eval(sel, e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const sel = top + ' .pp-msg.pp-r:last-of-type .pp-bb';
  const lpress = async () => { const [x, y] = await center(sel); await p.waitForTimeout(200); await touch('touchStart', [{ x, y }]); await p.waitForTimeout(650); await touch('touchEnd', []); await p.waitForTimeout(450); };
  await lpress();
  const lb = await p.$$eval('.pp-layer .pp-sheet-i', e => e.map(x => x.textContent));
  ok(['引用', '复制', '翻译', '朗读', '收藏', '撤回'].every(x => lb.includes(x)), '长按菜单有 翻译/朗读/收藏 且保留旧项 ' + JSON.stringify(lb));
  await H.sheet('收藏'); await p.waitForTimeout(300);
  ok((await D()).fav.length === 1, '收藏成功');
  await lpress(); await H.sheet('翻译'); await p.waitForTimeout(900);
  const last = (await D()).contacts.find(c => c.id === cid).log.filter(x => x.me).pop();
  ok(last.tr === '你好呀', '翻译结果缓存到消息');
  await lpress(); await H.sheet('翻译'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => window.__calls.filter(x => x === 'tr').length)) === 1, '再次翻译不再调用 API');
  await H.home();
  // 我的 → 收藏夹 / 主题 / 成就 / 通讯录
  await H.tab('me');
  await p.tap('.pp-gi[data-k="fav"]'); await p.waitForTimeout(400);
  ok(await p.$$eval(top + ' .pp-fav-i', e => e.length) === 1, '收藏夹列表');
  await p.tap(top + ' .pp-fav-x'); await p.waitForTimeout(300);
  ok((await D()).fav.length === 0, '收藏可移除'); await H.back();
  await p.evaluate(() => { window.PickPhone._D().coins = 100; });
  await p.tap('.pp-gi[data-k="theme"]'); await p.waitForTimeout(400);
  await p.tap(top + ' .pp-th-buy[data-k="sakura"]'); await p.waitForTimeout(300); await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.getElementById('pp-root').classList.contains('pp-th-sakura')), '买主题并应用');
  ok((await D()).coins < 100 && (await D()).theme.own.includes('sakura'), '扣金币、已拥有');
  await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark'));
  const bgD = await p.evaluate(() => getComputedStyle(document.querySelector('.pp-tabbar')).backgroundColor);
  await p.evaluate(() => document.getElementById('pp-root').classList.remove('pp-dark'));
  ok(bgD === 'rgb(48, 35, 42)', '主题夜间版生效 ' + bgD);
  await H.shot('t160-theme'); await H.back();
  await p.tap('.pp-gi[data-k="ach"]'); await p.waitForTimeout(400);
  ok(await p.$$eval(top + ' .pp-ach-i.pp-on', e => e.length) >= 3, '成就页显示已解锁'); await H.back();
  await p.tap('.pp-gi[data-k="book"]'); await p.waitForTimeout(1500);
  ok((await D()).taBook.at && /备注/.test(await p.$eval(top + ' .pp-bk', e => e.textContent)), 'TA的通讯录：备注 + 分组生成并显示');
  ok(await p.$$eval(top + ' .pp-bk-g h4', e => e.length) >= 1, '通讯录分组');
  await p.tap(top + ' .pp-bk-spam'); await p.waitForTimeout(1200);
  ok(/13800000000/.test(await p.$eval(top + ' .pp-sp', e => e.textContent)), '骚扰拦截生成');
  await H.back(); await H.back();
  await H.back().catch(() => {});
  ok((await p.evaluate(() => window.__calls.filter(x => x === 'book' || x === 'spam').length)) === 2, '通讯录 / 拦截各只调用一次');
  // 今日运势
  await H.tab('people'); await p.tap('.pp-pi[data-id="owner"]'); await p.waitForTimeout(500);
  ok(!!(await p.$(top + ' .pp-ft')), '人物页有今日运势（模板）');
  ok((await p.evaluate(() => window.__calls.filter(x => x === 'ft').length)) === 0, '运势模板不调用 API');
  await p.tap(top + ' .pp-ft-go'); await p.waitForTimeout(1000);
  ok(/专属运势测试/.test(await p.$eval(top + ' .pp-ft', e => e.textContent)) && !(await p.$(top + ' .pp-ft-go')), '专属运势生成并缓存');
  await H.home(); await H.tab('chat');
  // 推荐群聊
  await p.tap('.pp-chat-plus'); await H.sheet('推荐群聊'); await p.waitForTimeout(1200);
  await p.tap(top + ' .pp-grec-go'); await p.waitForTimeout(900);
  const g = (await D()).groups.find(x => x.name === '推荐测试群');
  ok(g && g.owner === '@me' && (await D()).ach.group1, '一键创建推荐群聊 + 成就');
  await H.home();
  // 节日提示进提示词
  const hint = await p.evaluate(() => { window.__lu = ''; return true; });
  ok(hint, '');
  await p.evaluate(() => { const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/接下来的回复/.test(u)) window.__sys = s; return m(s, u, o); }; });
  await H.openChat(cid); await H.sendTxt('在吗'); await p.waitForTimeout(300); await p.tap(top + ' .pp-ci-reply'); await p.waitForTimeout(4500);
  ok(/【季节·节日】现在是冬天/.test(await p.evaluate(() => window.__sys || '')), '提示词带季节 / 节日提示');
  await p.screenshot({ path: __dirname + '/shots/t160.png' });
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
