// v1.3.0/1.3.1 测试：角色母语 + 双语翻译。node tests/t130.js（先在项目根目录起 http.server 8765）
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
  // ===== 1. 中文机主（沈砚），联系人里有一个韩国学弟 =====
  const p = await boot(b);
  await openChatNamed(p, '金敏俊');
  const genU = await p.evaluate(() => window.__us.filter(x => /线上聊天记录/.test(x.u)).pop().u);
  ok(/【语言｜最高优先级】/.test(genU) && /「金敏俊」是韩国人/.test(genU) && /\|\|\|/.test(genU), '韩国联系人：生成聊天记录的提示词要求「原文|||中文」');
  ok(!/“我”（沈砚）是/.test(genU), '中文机主不在语言规则里');
  const bis = await p.$$eval(top + ' .pp-bi', e => e.map(x => [x.childNodes[0].textContent, (x.querySelector('.pp-tr') || {}).textContent]));
  console.log(JSON.stringify(bis));
  ok(bis.length === 4, '4 条韩语消息都带翻译（含另起一行、括号、全角分隔符三种写法）');
  ok(bis.some(([a, t]) => a === '응 방금 도착했어' && t === '嗯，刚到'), '「|||」拆分正确');
  ok(bis.some(([a, t]) => a === '오늘 너무 피곤하다' && t === '今天好累啊'), '漏了分隔符、翻译另起一行：并回上一条');
  ok(bis.some(([a, t]) => a === '알았어, 형도 일찍 자' && t === '知道了，哥你也早点睡'), '括号里的翻译能拆出来');
  ok(bis.some(([a, t]) => a === '내일 수업 몇 시야?' && t === '明天几点上课？'), '全角「｜｜」分隔也认');
  const meTxt = await p.$$eval(top + ' .pp-msg.pp-r .pp-bb', e => e.map(x => x.textContent));
  ok(meTxt.includes('到宿舍了吗') && !(await p.$(top + ' .pp-msg.pp-r .pp-tr')), '机主（我）的消息不变、不带翻译');
  await shot(p, 't130-ko-chat');
  // 用户发消息 → 回复也是双语
  await p.fill(top + ' .pp-ci-in', '还没呢'); await p.press(top + ' .pp-ci-in', 'Enter'); await p.waitForTimeout(900);
  const repU = await p.evaluate(() => window.__us.filter(x => /接下来的回复/.test(x.u)).pop().u);
  ok(/「金敏俊」是韩国人/.test(repU), '回复的提示词带语言规则');
  const last = await p.$$eval(top + ' .pp-bi', e => e.slice(-2).map(x => [x.childNodes[0].textContent, (x.querySelector('.pp-tr') || {}).textContent]));
  ok(last[0][0] === '진짜? 대박' && last[0][1] === '真的？太厉害了' && last[1][0] === '밥 먹었어?' && last[1][1] === '吃饭了吗？', '回复双语，「翻译：」单独一行也并回去 ' + JSON.stringify(last));
  const myLast = await p.$$eval(top + ' .pp-msg.pp-r .pp-bb', e => e.pop().textContent);
  ok(myLast === '还没呢', '用户自己发的消息原样不动');
  await shot(p, 't130-ko-reply');
  // 点一下气泡收起单条翻译
  const n0 = await p.$$eval(top + ' .pp-bi .pp-tr', e => e.filter(x => x.offsetParent).length);
  await p.click(top + ' .pp-bi >> nth=0'); await p.waitForTimeout(300);
  const n1 = await p.$$eval(top + ' .pp-bi .pp-tr', e => e.filter(x => x.offsetParent).length);
  ok(n1 === n0 - 1 && !!(await p.$(top + ' .pp-trh .pp-trf')), '点气泡收起这一条的翻译，显示「译」');
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child .pp-chat-body').scrollTop = 0);
  await shot(p, 't130-ko-fold');
  await p.click(top + ' .pp-bi >> nth=0'); await p.waitForTimeout(300);
  ok((await p.$$eval(top + ' .pp-bi .pp-tr', e => e.filter(x => x.offsetParent).length)) === n0, '再点展开');
  await back(p);
  // 中文联系人不受影响
  await openChatNamed(p, '老周');
  const zhU = await p.evaluate(() => window.__us.filter(x => /线上聊天记录/.test(x.u)).pop().u);
  ok(!/【语言｜最高优先级】/.test(zhU), '中文联系人：提示词里没有语言规则');
  ok(!(await p.$(top + ' .pp-tr')) && (await p.$$(top + ' .pp-bb')).length > 3, '中文联系人：气泡没有翻译');
  await shot(p, 't130-zh-chat');
  await back(p);
  // TA的设定 → 角色母语；编辑人物里的母语选项
  await p.click('.pp-rec-i:has-text("金敏俊")'); await p.waitForTimeout(600);
  await p.click(top + ' .pp-pd-tab[data-k=set]'); await p.waitForTimeout(300);
  const langRow = await p.$eval(top + ' .pp-st-r[data-k=lang] em', e => e.textContent);
  ok(langRow === '韩语 · 双语', 'TA的设定 显示「韩语 · 双语」');
  await shot(p, 't130-ta-setting');
  await p.click(top + ' .pp-st-r[data-k=persona]'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child .pp-ep-nat').scrollIntoView({ block: 'center' }));
  ok((await p.$eval(top + ' .pp-nat-ch .pp-on', e => e.dataset.v)) === 'ko', '编辑人物：母语选中「韩语」');
  ok((await p.$$(top + ' .pp-nat-ch .pp-chip')).length === 39 && (await p.$eval(top + ' .pp-nat-ch [data-v="pt-br"]', e => e.textContent)) === '葡萄牙语 · 巴西', '编辑人物：37 种语言 + 中文 + 自定义，带国家');
  await p.fill(top + ' .pp-nat-q', '巴西'); await p.waitForTimeout(200);
  const vis = await p.$$eval(top + ' .pp-nat-ch .pp-chip', e => e.filter(x => !x.classList.contains('pp-hide')).map(x => x.dataset.v));
  ok(vis.includes('pt-br') && vis.includes('ko') && vis.length === 2, '搜索「巴西」只剩巴西葡语（和已选中的） ' + vis);
  await p.fill(top + ' .pp-nat-q', '');
  ok(!(await p.$(top + ' .pp-tr-ch')), '没有「翻译成」');
  await shot(p, 't130-edit-person');
  await back(p); await back(p);
  // 1.3.1：让角色说中文
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await p.click('.pp-rec-i:has-text("金敏俊")'); await p.waitForTimeout(600);
  await p.click(top + ' .pp-pd-tab[data-k=set]'); await p.waitForTimeout(300);
  await p.click(top + ' .pp-st-r[data-k=persona]'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child .pp-zh-row').scrollIntoView({ block: 'center' }));
  await shot(p, 't131-edit-person');
  await p.click(top + ' .pp-zh-row .pp-switch i'); await p.click(top + ' .pp-done'); await p.waitForTimeout(500);
  await back(p); await p.click('.pp-rec-i:has-text("金敏俊")'); await p.waitForTimeout(600); await p.click(top + ' .pp-pd-tab[data-k=set]'); await p.waitForTimeout(300);
  ok((await p.$eval(top + ' .pp-st-r[data-k=lang] em', e => e.textContent)) === '说中文', 'TA的设定 显示「说中文」');
  await shot(p, 't131-ta-setting');
  await back(p);
  await p.evaluate(() => { const m = window.__ppMock; window.__ppMock = async (sys, u, ov) => (/接下来的回复/.test(u) && /「金敏俊」接下来/.test(u)) ? (window.__us.push({ sys, u }), '金敏俊：真的吗？太厉害了') : m(sys, u, ov); });
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await openChatNamed(p, '金敏俊');
  const nb = (await p.$$(top + ' .pp-bi')).length;
  await p.fill(top + ' .pp-ci-in', '你好'); await p.press(top + ' .pp-ci-in', 'Enter'); await p.waitForTimeout(900);
  const zU = await p.evaluate(() => window.__us.filter(x => /接下来的回复/.test(x.u)).pop().u);
  ok(!/【语言｜最高优先级】/.test(zU), '说中文：提示词没有语言规则');
  ok((await p.$$(top + ' .pp-bi')).length === nb && (await p.$$eval(top + ' .pp-msg.pp-l .pp-bb', e => e.pop().textContent)) === '真的吗？太厉害了', '说中文：新消息没有翻译行');
  await back(p);
  // 全局开关：设置里关掉 → 不显示翻译、提示词不带规则
  await p.click('.pp-tab[data-tab=me]'); await p.waitForTimeout(300); await p.click('.pp-gi[data-k=more]'); await p.waitForTimeout(400); await p.click('.pp-ml-i[data-k=acct]'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.pp-bi-t').scrollIntoView({ block: 'center' }));
  await shot(p, 't130-settings');
  await p.click(top + ' .pp-bi-t + i'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => window.SillyTavern.getContext().extensionSettings.st_pickphone.bi)) === false, '总开关关闭');
  await back(p); await back(p);
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await openChatNamed(p, '金敏俊');
  ok(!(await p.$(top + ' .pp-tr')), '总开关关闭后不显示翻译');
  await back(p);
  console.log(p._errs.join('\n') || 'no page errors (1)');
  // ===== 2. 角色卡写着韩国人：机主自动识别为韩语，「我」的消息、空间都是双语 =====
  const q = await boot(b, { name: '朴智旻', avatar: 'jimin.png', description: '朴智旻，25岁，韩国人，首尔出身，偶像练习生出道。对{{user}}很温柔。' });
  const own = await q.evaluate(() => 1);
  await openChatNamed(q, '小夏');
  const u2 = await q.evaluate(() => window.__us.filter(x => /线上聊天记录/.test(x.u)).pop().u);
  ok(/“我”（朴智旻）是韩国人/.test(u2), '角色卡写「韩国人」→ 机主自动识别为韩语');
  ok(!(await q.evaluate(() => window.__us.some(x => /【母语识别】/.test(x.u)))), '明确写了国籍：只用正则，不额外调 API');
  const ob = await q.$$eval(top + ' .pp-msg.pp-r .pp-bi', e => e.map(x => [x.childNodes[0].textContent, x.querySelector('.pp-tr').textContent]));
  ok(ob.length === 2 && ob[0][1] === '到家了吗？', '机主（AI 写的“我”）消息双语 ' + JSON.stringify(ob));
  ok(!(await q.$(top + ' .pp-msg.pp-l .pp-tr')), '中文的小夏没有翻译');
  await q.evaluate(() => { window.SillyTavern.getContext().extensionSettings.st_pickphone.dark = false; });
  await shot(q, 't130-owner-ko');
  await q.fill(top + ' .pp-ci-in', '你好'); await q.press(top + ' .pp-ci-in', 'Enter'); await q.waitForTimeout(800);
  ok((await q.$$eval(top + ' .pp-msg.pp-r .pp-bb', e => e.pop().textContent)) === '你好', '用户冒充机主发的消息原样不动');
  await back(q);
  await q.click('.pp-tab[data-tab=discover]'); await q.waitForTimeout(300); await q.click('.pp-drow[data-k=space]'); await q.waitForTimeout(400);
  await q.click(top + ' .pp-sp-row[data-k=impress]'); await q.waitForTimeout(900);
  ok((await q.$$(top + ' .pp-sp-tr')).length === 3, '空间：每行原文下面一行中文翻译');
  await shot(q, 't130-space-ko');
  console.log(q._errs.join('\n') || 'no page errors (2)');
  // ===== 3. 拿不准的角色（只提到首尔）：调用一次 AI 判断，判成中文就不开 =====
  const r = await boot(b, { name: '林墨', avatar: 'linmo.png', description: '林墨，24岁，在首尔读研的中国留学生。' });
  await r.waitForTimeout(500);
  ok(await r.evaluate(() => window.__us.filter(x => /【母语识别】/.test(x.u)).length === 1), '拿不准时只问一次 AI');
  await openChatNamed(r, '小夏');
  ok(!(await r.evaluate(() => /“我”（林墨）是/.test(window.__us.filter(x => /线上聊天记录/.test(x.u)).pop().u))), 'AI 判断是中文 → 不加语言规则');
  console.log(r._errs.join('\n') || 'no page errors (3)');
  await b.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
