// v1.4.0 测试 B：亲密度解锁背景、动态壁纸、记忆时间线、共同相册、生日提醒
const { launch, ok } = require('./h140');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAHUlEQVR4nGP8z8DAwMDAxMDAwMDAwMDAwMDAwMAAACxIAf0oZ7RSAAAAAElFTkSuQmCC', 'base64');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  const xia = await H.chatId('小夏'), zhou = await H.chatId('老周');

  /* 1. 亲密度解锁背景（专属背景） */
  await H.taSet(xia);
  ok(/亲密度解锁/.test(await p.$eval(top + ' .pp-st-r[data-k="bg"]', e => e.textContent)), 'TA的设定「聊天背景」标注亲密度解锁');
  await H.stRow('bg'); await p.waitForSelector(top + ' .pp-ibg-grid');
  const ib = await p.$$eval(top + ' .pp-ibg-grid .pp-bg-i[data-k]', e => e.map(x => ({ k: x.dataset.k, lk: x.classList.contains('pp-ibg-lk'), t: x.textContent })));
  ok(ib.length >= 10 && ib.filter(x => x.lk).length >= 6 && ib.some(x => /^dyn:/.test(x.k) && x.lk), '多种背景、亲密度不够的显示🔒（含动态背景） ' + ib.filter(x => x.lk).length + ' 个锁定');
  await H.shot('t140-ibg');
  await p.tap(top + ' .pp-bg-i[data-k="dyn:stars"]'); await p.waitForTimeout(300);
  ok(/亲密度达到200解锁/.test(await H.toasts()), '点锁定的背景：提示亲密度要求');
  await p.tap(top + ' .pp-bg-i[data-k="mist"]'); await p.waitForTimeout(300);
  ok(await p.$eval(top + ' .pp-bg-i[data-k="mist"]', e => e.classList.contains('pp-on')), '选中「雾蓝」');
  await H.home(); await H.openChat(xia);
  ok(/dfe8f1/i.test(await p.$eval(top, e => e.style.getPropertyValue('--pp-chatbg'))), '和小夏的聊天用专属背景');
  await H.home(); await H.openChat(zhou);
  ok(!/dfe8f1/i.test(await p.$eval(top, e => e.style.getPropertyValue('--pp-chatbg'))), '其他人的聊天不受影响');
  await H.home();

  /* 2. 动态壁纸（我的 → 聊天背景） */
  await H.tab('me'); await p.tap('.pp-gi[data-k=bg]'); await p.waitForSelector(top + ' .pp-dyn-grid');
  const dyn = await p.$$eval(top + ' .pp-dyn-grid .pp-bg-i', e => e.map(x => x.textContent));
  ok(dyn.length === 5, '动态壁纸 5 种 ' + JSON.stringify(dyn));
  await p.tap(top + ' .pp-bg-i[data-dyn="snow"]'); await p.waitForTimeout(300);
  await H.shot('t140-dyn-pick');
  await H.home(); await H.tab('chat'); await H.openChat(zhou);
  const an = await p.$eval(top, e => ({ c: e.className, a: getComputedStyle(e).animationName, bp: getComputedStyle(e).backgroundPosition }));
  await p.waitForTimeout(700);
  const bp2 = await p.$eval(top, e => getComputedStyle(e).backgroundPosition);
  ok(/pp-dyn-snow/.test(an.c) && an.a === 'pp-dyn-snow', '聊天页挂上动态壁纸动画 ' + an.a);
  ok(bp2 !== an.bp, '壁纸在动（背景位置随时间变化）');
  await H.shot('t140-dyn-chat');
  await H.home(); await H.openChat(xia);
  ok(!/pp-dyn/.test(await p.$eval(top, e => e.className)), '有专属背景的人优先用专属背景');
  /* 3. 记忆时间线 */
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(300);
  await H.flip('care');
  await H.stRow('tl'); await p.waitForSelector(top + ' .pp-mtl, ' + top + ' .pp-wempty');
  let tl = await p.$$eval(top + ' .pp-mtl-i', e => e.map(x => x.textContent));
  ok(tl.some(t => /第一次在手机上聊天/.test(t)) && tl.some(t => /设为特别关心/.test(t)), '自动记下「第一次聊天」「设为特别关心」 ' + JSON.stringify(tl));
  await p.tap(top + ' .pp-tl-add'); await H.dlg({ t: '第一次一起出现场', x: '她说我开车太快' });
  tl = await p.$$eval(top + ' .pp-mtl-i', e => e.map(x => x.textContent));
  ok(tl.length >= 3 && /第一次一起出现场/.test(tl[0]), '手动添加的时刻出现在最上面');
  await H.shot('t140-timeline');
  await p.tap(top + ' .pp-mtl-i'); await H.sheet('删除这条记忆');
  ok(!(await p.$$eval(top + ' .pp-mtl-i', e => e.some(x => /第一次一起出现场/.test(x.textContent)))), '可以删除');
  ok(!(await H.noOverflow()), '时间线页无横向溢出');
  await H.back();
  /* 4. 共同相册（TA的设定入口） */
  await H.stRow('album'); await p.waitForSelector(top + ' .pp-alb-hd');
  let n = await p.$$eval(top + ' .pp-alb-i', e => e.length);
  ok(n >= 1, '聊天里互发的照片自动收进相册（' + n + ' 张）');
  await p.tap(top + ' .pp-alb-add'); await H.sheet('描述一张照片'); await H.dlg({ v: '海边的落日' });
  ok((await p.$$eval(top + ' .pp-alb-i', e => e.length)) === n + 1 && /海边的落日/.test(await p.$eval(top + ' .pp-alb-i', e => e.textContent)), '描述一张照片放进相册');
  await p.setInputFiles(top + ' .pp-alb-file', { name: 'a.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForSelector('.pp-layer .pp-dlg'); await H.dlg({ v: '合照' });
  ok((await p.$$eval(top + ' .pp-alb-i', e => e.length)) === n + 2 && !!(await p.$(top + ' .pp-alb-i img')), '上传图片放进相册');
  await H.shot('t140-album');
  await p.tap(top + ' .pp-alb-i'); await p.waitForSelector('.pp-alb-v'); await p.waitForTimeout(250);
  ok(/合照/.test(await p.$eval('.pp-alb-v', e => e.textContent)), '点开看大图和说明');
  await H.shot('t140-album-view');
  await p.tap('.pp-alb-del'); await p.waitForTimeout(400);
  ok((await p.$$eval(top + ' .pp-alb-i', e => e.length)) === n + 1, '可以从相册删除');
  ok(!(await H.noOverflow()), '相册页无横向溢出');
  await H.back(); await H.back();
  // 加号面板入口
  ok(await p.evaluate(top => !!document.querySelector(top + ' .pp-chatpage, ' + top), top), '回到聊天页');
  await p.tap(top + ' .pp-cplus'); await p.waitForTimeout(300);
  await p.tap(top + ' .pp-cp-dots i:nth-child(2)'); await p.waitForTimeout(200);
  ok(!!(await p.$(top + ' .pp-cp-i[data-k="album"]')), '聊天加号面板第二页有「共同相册」');
  await p.tap(top + ' .pp-cp-i[data-k="album"]'); await p.waitForSelector(top + ' .pp-alb-hd');
  ok((await p.$$eval(top + ' .pp-alb-i', e => e.length)) === n + 1, '从聊天打开同一个相册');
  // 时间线里也记下了相册
  await H.home();

  /* 5. 生日提醒 */
  await H.tab('me');
  ok(!!(await p.$('.pp-gi[data-k=bday]')) && !!(await p.$('.pp-gi[data-k=acct]')), '「我的」有「生日提醒」「切换账号」');
  await p.tap('.pp-gi[data-k=bday]'); await p.waitForSelector(top + ' .pp-bd-r');
  const rows = await p.$$eval(top + ' .pp-bd-r', e => e.map(x => x.textContent));
  ok(rows.length >= 5 && rows.some(r => /机主/.test(r)) && rows.some(r => /（你）/.test(r)), '列出机主、你和联系人 ' + rows.length);
  const today = await p.evaluate(() => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const tmr = await p.evaluate(() => { const d = new Date(Date.now() + 864e5); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; });
  const tmrS = await p.evaluate(() => { const d = new Date(Date.now() + 864e5); return (d.getMonth() + 1) + '.' + d.getDate(); });
  await p.tap(`${top} .pp-bd-r[data-id="${xia}"]`); await H.dlg({ v: today });
  await p.tap(`${top} .pp-bd-r[data-id="${zhou}"]`); await H.dlg({ v: tmrS });
  const r2 = await p.$$eval(top + ' .pp-bd-r', e => e.map(x => x.textContent));
  ok(/今天生日/.test(r2[0]) && /小夏/.test(r2[0]) && /还有 1 天/.test(r2[1]) && r2[1].indexOf(tmr) >= 0, '今天生日排最前、明天生日显示「还有 1 天」 ' + JSON.stringify(r2.slice(0, 2)));
  await p.tap(`${top} .pp-bd-r[data-id="${zhou}"]`); await H.dlg({ v: '13-40' });
  ok(/格式不对/.test(await H.toasts()), '日期不对时提示');
  await H.shot('t140-bday');
  await H.home(); await H.tab('chat');
  ok(/🎂/.test(await p.$eval(`.pp-ci[data-id="${xia}"] .pp-ci-t b`, e => e.textContent)), '聊天列表小夏名字旁有 🎂');
  await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(300);
  const sh = await p.$$eval('.pp-sh-i', e => e.map(x => x.textContent));
  ok(sh.some(t => /今天是小夏的生日/.test(t)) && sh.some(t => /老周的生日还有 1 天/.test(t)), '通知栏有生日提醒 ' + JSON.stringify(sh));
  await H.shot('t140-bday-shade');
  const bi = await p.$$eval('.pp-sh-i', e => e.findIndex(x => /生日/.test(x.textContent)));
  await p.tap(`.pp-sh-i[data-i="${bi}"]`); await p.waitForTimeout(700);
  ok(/生日提醒/.test(await p.$eval(top + ' .pp-hd-t', e => e.textContent).catch(() => '')), '点生日提醒打开生日页');
  await H.home();
  await H.openChat(xia); const nr = await p.evaluate(() => window.__replies.length);
  await H.sendTxt('今天什么日子'); await p.waitForFunction(n => window.__replies.length > n, nr);
  ok(await p.evaluate(() => /今天是「小夏」的生日/.test(window.__replies[window.__replies.length - 1])), '生日当天：TA回复时知道今天是谁的生日');
  ok(await p.evaluate(() => /记忆时间线里的关键时刻/.test(window.__replies[window.__replies.length - 1]) && /共同相册里有这些照片/.test(window.__replies[window.__replies.length - 1])), 'TA回复时参考记忆时间线和共同相册');
  await p.waitForTimeout(1200);
  await H.home();
  // 打开手机时的生日提醒只弹一次（刷新后不重复）
  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const ce = H.cerr.filter(x => !/scripts\/(world-info|personas)\.js|Failed to load resource|requestfailed .*thumbnail/.test(x));
  ok(ce.length === 0, '无控制台错误（除了模拟环境里没有的酒馆脚本 404） ' + ce.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
