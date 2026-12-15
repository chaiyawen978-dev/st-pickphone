// v1.6.4 冒烟：剧情线进基础设定 / 剧情线页样式（含夜间）/ 新建空白线 / 根据酒馆生成 / 角色卡完整人设
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
    await H.open();
  await p.evaluate(() => { const c = window.__c0; const long = '<character_information>\n' + Array.from({ length: 40 }, (_, i) => `第${i + 1}段：沈砚的经历与性格细节，内容很长很长很长。`).join('\n\n') + '\n姓名：沈砚 沈砚从此不再相信任何人。\n</character_information>'; c.characters[0].description = long; c.characters[0].scenario = '雨夜的分局。'.repeat(60); window.__long = long; c.chat = [{ name: '沈砚', mes: '“你来了。”他把伞递过来。', is_user: false }, { name: '林夏', mes: '“嗯，案子怎么样？”', is_user: true }]; });
  ok(await p.evaluate(() => window.PickPhone.version === '1.6.4'), '版本 1.6.4');
  // 1. 剧情线在 TA的设定 → 基础设定里，没有浮动条
  const cid = await p.evaluate(() => window.PickPhone._D().contacts.find(c => c.isUser).id);
  await H.taSet(cid);
  ok(!(await p.$(top + ' .pp-line-bar')), '资料页顶部没有浮动的剧情线条');
  ok(/主线/.test(await p.$eval(top + ' .pp-st-r[data-k="line"]', e => e.textContent)), '基础设定里有「剧情线 主线」行');
  // 2. 人物设定：从酒馆同步拿到完整角色卡
  const owner = await p.evaluate(() => { const D = window.PickPhone._D(); return D; });
  await H.home(); await H.tab('people'); await p.tap('.pp-pi[data-id="owner"]'); await p.waitForTimeout(600);
  await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(300); await H.stRow('persona');
  await p.tap(top + ' .pp-ep-sync'); await p.waitForTimeout(600);
  const sv = await p.$eval(top + ' .pp-ep-s', e => e.value);
  ok(sv.includes('第1段') && sv.includes('第40段') && sv.includes('从此不再相信') && sv.includes('性格：') && /场景：(雨夜的分局。){60}/.test(sv), '从酒馆同步=完整描述+性格+场景 (' + sv.length + '字)');
  await H.home(); await H.tab('chat');
  // 3. 剧情线页样式 + 新建空白线
  await H.taSet(cid); await H.stRow('line'); await p.waitForSelector(top + ' .pp-lines-card');
  const st = await p.evaluate(top => { const g = s => getComputedStyle(document.querySelector(top + ' ' + s)); return { pad: g('.pp-lines').paddingLeft, card: g('.pp-lines-card').backgroundColor, btn: document.querySelector(top + ' .pp-lines-new').getBoundingClientRect().width, del: !!document.querySelector(top + ' .pp-line-i[data-id="main"] .pp-line-del') }; }, top);
  ok(st.pad === '18px' && st.card !== 'rgba(0, 0, 0, 0)' && st.btn > 300 && !st.del, '剧情线页有样式、主线不能删 ' + JSON.stringify(st));
  await H.shot('t164-lines');
  await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark')); await p.waitForTimeout(200); await H.shot('t164-lines-dark');
  await p.evaluate(() => document.getElementById('pp-root').classList.remove('pp-dark'));
  const before = await p.evaluate(id => { const D = window.PickPhone._D(); const c = D.contacts.find(x => x.id === id); return { n: (c.log || []).length, i: (D.intim || {})[id] || 0 }; }, cid);
  await p.evaluate(() => { window.__gen = 0; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/写出/.test(u) && /聊天记录/.test(u)) window.__gen++; return m(s, u, o); }; });
  await p.tap(top + ' .pp-lines-new'); await H.dlg({}); await p.waitForTimeout(900);
  const nw = await p.evaluate(id => { const D = window.PickPhone._D(); const c = D.contacts.find(x => x.id === id); return { line: c.lines.find(l => l.id === c.line).name, n: (c.log || []).length, i: (D.intim || {})[id] || 0, w: (D.world || {})[id], gen: window.__gen, blank: !!document.querySelector('.pp-push:last-child .pp-line-empty'), chat: !!document.querySelector('.pp-push:last-child .pp-chat-inner') }; }, cid);
  ok(nw.line === '支线1' && nw.n === 0 && nw.i === 0 && !nw.w && nw.gen === 0 && nw.blank && nw.chat, '新建=空白线，直接进空白聊天，不自动生成 ' + JSON.stringify(nw));
  await H.shot('t164-blank');
  await p.tap(top + ' .pp-line-gen'); await p.waitForTimeout(2500);
  const g = await p.evaluate(id => { const c = window.PickPhone._D().contacts.find(x => x.id === id); return { n: (c.log || []).filter(x => x.t === 'msg').length, gen: window.__gen }; }, cid);
  ok(g.gen === 1 && g.n >= 2, '根据酒馆生成聊天记录 ' + JSON.stringify(g));
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('剧情线'); await p.waitForSelector(top + ' .pp-lines-card');
  await p.tap(top + ' .pp-line-i[data-id="main"] .pp-line-m'); await p.waitForTimeout(900);
  const back = await p.evaluate(id => { const D = window.PickPhone._D(); const c = D.contacts.find(x => x.id === id); return { n: (c.log || []).length, i: (D.intim || {})[id] || 0, line: c.line }; }, cid);
  ok(back.line === 'main' && back.n === before.n && back.i === before.i, '切回主线数据原样 ' + JSON.stringify([before, back]));
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('剧情线'); await p.waitForSelector(top + ' .pp-lines-card'); await p.evaluate(() => document.getElementById('pp-root').classList.add('pp-dark')); await p.waitForTimeout(200); await H.shot('t164-lines2-dark');
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
