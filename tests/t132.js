// v1.3.2 测试：TA的设定 里的 时间模式 / 所在地区 / 记忆系统；设置里时间、记忆系统在双语翻译下面
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const OUT = __dirname + '/shots/'; require('fs').mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const KO_CHAT = `#时间 昨天 22:10
我：到宿舍了吗
金敏俊：응 방금 도착했어|||嗯，刚到
金敏俊：오늘 너무 피곤하다
金敏俊：今天好累啊
我：早点睡
金敏俊：알았어, 형도 일찍 자 (知道了，哥你也早点睡)
金敏俊：[表情包]挥手的小熊
金敏俊：내일 수업 몇 시야?｜｜明天几点上课？
我：九点`;
const KO_REPLY = '金敏俊：진짜? 대박|||真的？太厉害了\n金敏俊：밥 먹었어?\n翻译：吃饭了吗？\n金敏俊：[表情包]开心的小狗';
async function boot(b, card) {
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'Asia/Shanghai' });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p._errs = errs;
  await p.goto('http://127.0.0.1:8765/tests/harness.html');
  await p.waitForSelector('#pp-wand');
  await p.evaluate(({ card, KO_CHAT, KO_REPLY }) => {
    __ES.st_pickphone = { lock: false, splash: false };
    if (card) { const g = window.SillyTavern.getContext; window.SillyTavern.getContext = () => { const c = g(); c.characters = [Object.assign({}, c.characters[0], card)]; return c; }; }
    const m = window.__ppMock; window.__us = [];
    window.__ppMock = async (sys, u, ov) => {
      window.__us.push({ sys, u });
      if (/联系人和群聊/.test(u)) return JSON.stringify({ contacts: [{ name: '小夏', isUser: true, gender: '女', relation: '女朋友', intro: '法医', last: '早点睡', time: '23:41', native: '中文' }, { name: '金敏俊', gender: '男', relation: '学弟', intro: '首尔来的交换生', last: '형 뭐해?|||哥在干嘛？', time: '22:10', native: '韩语' }, { name: '老周', gender: '男', relation: '副队长', intro: '队里的老油条', last: '报告放桌上了', time: '21:03', native: '中文' }], groups: [] });
      if (/线上聊天记录/.test(u) && /和「金敏俊」/.test(u)) return KO_CHAT;
      if (/接下来的回复/.test(u) && /「金敏俊」接下来/.test(u)) return KO_REPLY;
      if (/线上聊天记录/.test(u) && /【语言/.test(u)) return '#时间 昨天 21:03\n我：도착했어?|||到家了吗？\n小夏：刚到\n我：일찍 자|||早点睡\n小夏：好';
      if (/空间”App/.test(u) && /【语言/.test(u)) return '#성실함 #다정함|||#踏实 #温柔\n그녀는 시끄럽다.|||她很吵。\n\n하지만 그녀 없이는 안 된다.|||但没她不行。';
      if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
      return m(sys, u, ov);
    };
  }, { card, KO_CHAT, KO_REPLY });
  await p.click('#pp-wand'); await p.waitForTimeout(1200);
  if (await p.$('.pp-dlg-ok')) await p.click('.pp-dlg-ok');
  await p.waitForSelector('.pp-ci[data-id]');
  return p;
}
const shot = async (p, n) => { await p.waitForTimeout(350); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: OUT + n + '.png' }); };
const top = '.pp-push.pp-in:last-child';
const openChatNamed = async (p, nm) => { await p.click(`.pp-ci:has-text("${nm}")`); await p.waitForTimeout(700); };
const back = async p => { await p.click(top + ' .pp-back'); await p.waitForTimeout(350); };
(async () => {
  const b = await chromium.launch();
  const p = await boot(b);
  await openChatNamed(p, '金敏俊'); await back(p);
  await p.click('.pp-rec-i:has-text("金敏俊")'); await p.waitForTimeout(600);
  await p.click(top + ' .pp-pd-tab[data-k=set]'); await p.waitForTimeout(300);
  const order = await p.$eval(top + ' .pp-st-card', c => [...c.querySelectorAll('.pp-st-r')].map(x => x.dataset.k + ':' + x.querySelector('em').textContent));
  console.log(JSON.stringify(order));
  ok(order.map(x => x.split(':')[0]).join() === 'persona,talk,lang,tmode,tz,memsys', '三行在「角色母语」正下方');
  await shot(p, 't132-ta-rows');
  // 时间模式
  await p.click(top + ' .pp-st-r[data-k=tmode]'); await p.waitForTimeout(400);
  await shot(p, 't132-tmode-sheet');
  await p.click('.pp-sheet-i:has-text("跟剧情时间")'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => __ES.st_pickphone.timeMode)) === 'story', '时间模式改成跟剧情时间');
  ok((await p.$eval(top + ' .pp-st-r[data-k=tmode] em', e => e.textContent)) === '跟剧情时间', '行内显示更新');
  // 所在地区
  await p.click(top + ' .pp-st-r[data-k=tz]'); await p.waitForTimeout(500);
  ok(!(await p.$eval(top + ' .pp-tz-dd', e => e.classList.contains('pp-hide'))), '所在地区页打开，地区列表已展开');
  await p.fill(top + ' .pp-tz-q', '东京'); await p.waitForTimeout(200); await shot(p, 't132-tz');
  await p.click(top + ' .pp-tz-i'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => __ES.st_pickphone.tz)) === 'Asia/Tokyo', '选了东京');
  await back(p);
  ok(/东京/.test(await p.$eval(top + ' .pp-st-r[data-k=tz] em', e => e.textContent)), '返回后 TA的设定 显示东京');
  // 记忆系统
  await p.click(top + ' .pp-st-r[data-k=memsys]'); await p.waitForTimeout(500);
  await p.click(top + ' .pp-mem-seg button[data-v="50"]'); await p.waitForTimeout(200);
  await p.click(top + ' .pp-switch:has(.pp-mem-t)'); await p.waitForTimeout(200);
  await shot(p, 't132-mem');
  ok((await p.evaluate(() => __ES.st_pickphone.mem.every)) === 50, '记忆系统改成每 50 条');
  await p.click(top + ' .pp-sum-open'); await p.waitForTimeout(500);
  ok(!!(await p.$(top + ' .pp-sum')), '打开聊天总结页');
  await back(p); await back(p);
  ok((await p.$eval(top + ' .pp-st-r[data-k=memsys] em', e => e.textContent)) === '关', '返回后显示「关」');
  // 设置页顺序
  await back(p);
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500);
  const hs = await p.$$eval(top + ' .pp-set-h', e => e.map(x => x.textContent));
  console.log(JSON.stringify(hs));
  const i = hs.indexOf('双语翻译');
  ok(hs[i + 1] === '时间' && hs[i + 2] === '记忆系统', '设置里 时间、记忆系统 在双语翻译正下方');
  await p.click(top + ' .pp-tz-box'); await p.waitForTimeout(200);
  ok(!(await p.$eval(top + ' .pp-tz-dd', e => e.classList.contains('pp-hide'))), '设置页地区列表仍能打开');
  ok(!!(await p.$(top + ' .pp-sum-open')), '设置页聊天总结入口还在');
  await shot(p, 't132-settings');
  ok(!p._errs.length, '无页面报错 ' + p._errs.join('|'));
  await b.close();
})();
