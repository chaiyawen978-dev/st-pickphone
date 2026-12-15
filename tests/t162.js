// v1.6.2 冒烟：TA的世界 16 张卡片、合批一键生成、每一项都能点开详情
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H; p.on('console', m => { if (/一键生成/.test(m.text())) console.log('CONSOLE', m.text()); });
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.6.2'), '版本 1.6.2');
  await p.evaluate(() => {
    const m = window.__ppMock; window.__n162 = 0;
    const S = {
      browse: [{ title: '如何挑围巾', site: '知乎', summary: '页面摘要内容', time: '昨天' }],
      spend: [{ item: '花店', amount: '-99.00', category: '购物', method: '零钱', note: '买花', time: '昨天' }],
      loc: [{ place: '花店', time: '昨天', note: '停留', stay: '1小时', detail: '挑花' }],
      note: [{ title: '她的喜好', tag: '关于你', content: '不吃香菜\n生日 3月2日', time: '今天' }],
      mail: [{ from: '银行', subject: '账单', content: '本月账单', time: '今天' }],
      diary: [{ date: '12月15日', weather: '晴', title: '没说出口', content: '今天其实很想见你。', time: '' }],
      search: [{ query: '女生生气了怎么哄', app: '浏览器', time: '23:10', results: [{ title: '十个哄人方法', site: '知乎', snippet: '真诚道歉最重要' }] }],
      cart: [{ item: '羊绒围巾', price: '¥299.00', shop: '旗舰店', note: '送她', time: '昨天' }],
      takeout: [{ shop: '粥铺', items: '皮蛋粥×1、油条×2', amount: '¥28.00', status: '已送达', note: '不要香菜', addr: '公司前台', time: '今天' }],
      calls: [{ name: '妈', type: '未接', duration: '', note: '在开会', time: '今天' }],
      steps: [{ date: '12-15', steps: 8000, km: '5.2', note: '走路' }],
      music: [{ playlist: '深夜', song: '晴天', artist: '周杰伦', note: '想起你' }],
      express: [{ item: '项链', company: '顺丰', no: 'SF123', from: '珠宝店', status: '运输中', gift: true, note: '纪念日送', time: '今天', track: [{ time: '今天 09:00', text: '已到达转运中心' }, { time: '昨天', text: '已揽收' }] }],
      alarm: [{ type: '闹钟', time: '07:30', label: '起床', repeat: '工作日', on: true }, { type: '日程', time: '12月18日 19:00-21:00', label: '和你吃饭', place: '江边餐厅', note: '订位' }],
      draft: [{ kind: '已撤回', to: '你', text: '其实我很想你', time: '12月14日 23:47', why: '怕你觉得我黏人' }],
    };
    window.__ppMock = async (sys, u, ov) => {
      if (/一次生成/.test(u)) { window.__n162++; const o = {}; (u.match(/"(\w+)":\[…\]/g) || []).forEach(x => { const k = x.match(/"(\w+)"/)[1]; o[k] = S[k]; }); return JSON.stringify(o); }
      if (/手机里的「/.test(u)) window.__n162++;
      if (/【情绪日历】/.test(u)) window.__n162++;
      return m(sys, u, ov);
    };
  });
  const cid = await p.evaluate(() => window.PickPhone._D().contacts.find(c => c.isUser).id);
  await H.openChat(cid); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.waitForSelector(top + ' .pp-wgrid'); await p.waitForTimeout(300);
  const names = await p.$$eval(top + ' .pp-wc b', e => e.map(x => x.textContent));
  ok(names.length === 16 && ['备忘录', '快递', '闹钟/日程', '草稿箱'].every(n => names.includes(n)) && !names.includes('记事本'), '16 张卡片，记事本改名备忘录，无重复 ' + names.join('/'));
  ok(await p.$$eval(top + ' .pp-wc-ic svg', e => e.length) === 16, '每张卡片都有图标');
  await p.tap(top + ' .pp-wgen-all');
  await p.waitForFunction(t => { const b = document.querySelector(t + ' .pp-wgen-all'); return b && !b.disabled && /一键生成/.test(b.textContent); }, top, { timeout: 20000 });
  const calls = await p.evaluate(() => window.__n162);
  ok(calls <= 6, '一键生成合批：调用次数 ' + calls + '（原来每张一次）');
  const sts = await p.$$eval(top + ' .pp-wc', e => e.map(x => x.dataset.k + ':' + x.querySelector('.pp-wc-st').textContent));
  ok(sts.every(x => /已生成/.test(x)), '全部 16 项生成 ' + sts.filter(x => !/已生成/.test(x)).join(','));
  const ks = await p.$$eval(top + ' .pp-wc', e => e.map(x => x.dataset.k));
  for (const k of ks) {
    await p.tap(`${top} .pp-wc[data-k="${k}"]`); await p.waitForTimeout(450);
    if (k === 'mood') {
      const n = await p.$$eval(top + ' .pp-md-rec[data-d]', e => e.length);
      ok(n > 0, '情绪：最近记录可点');
      if (n) { await p.tap(top + ' .pp-md-rec[data-d]'); await p.waitForTimeout(400); ok(!!(await p.$(top + ' .pp-wd')), '情绪 → 详情页'); await H.back(); }
      await H.back(); continue;
    }
    const items = await p.$$eval(top + ' .pp-w-list [data-i]', e => e.length);
    ok(items > 0, `「${k}」列表项都带 data-i（${items}）`);
    await p.tap(top + ' .pp-w-list [data-i]'); await p.waitForTimeout(400);
    const txt = await p.$eval(top + ' .pp-wd', e => e.textContent).catch(() => '');
    ok(txt.length > 3, `「${k}」点开有详情页`);
    if (k === 'search') { ok(/十个哄人方法/.test(txt), '搜索记录 → 搜索结果页'); await H.shot('t162-search'); }
    if (k === 'express') { ok(/已到达转运中心/.test(txt) && /买给你/.test(txt), '快递 → 物流时间线 + 礼物'); await H.shot('t162-express'); }
    if (k === 'draft') { ok(/其实我很想你/.test(txt) && /23:47/.test(txt), '草稿箱 → 全文 + 时间'); await H.shot('t162-draft'); }
    if (k === 'diary') await H.shot('t162-diary');
    ok(!(await H.noOverflow()), `「${k}」详情没有横向溢出`);
    await H.back(); await H.back();
  }
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
