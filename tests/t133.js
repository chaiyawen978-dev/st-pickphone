// v1.3.3 测试：编辑人物 · 人物设定取酒馆原文（主人=角色卡，联系人=世界书）
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const OUT = __dirname + '/shots/'; require('fs').mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const LONG = '沈砚，28岁，刑警队长，话少嘴硬。' + '他从警校毕业后一直在城南分局。'.repeat(40);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
  await p.evaluate(LONG => {
    __ES.st_pickphone = { lock: false, splash: false };
    const g = window.SillyTavern.getContext;
    window.SillyTavern.getContext = () => { const c = g(); c.characters = [Object.assign({}, c.characters[0], { description: LONG, data: { extensions: { world: '日常' }, character_book: { entries: [{ content: '城南分局刑侦支队', enabled: true }] } } })]; return c; };
    const m = window.__ppMock; window.__us = [];
    window.__ppMock = async (sys, u, ov) => { window.__us.push(u);
      if (/联系人和群聊/.test(u)) return JSON.stringify({ contacts: [{ name: '老周', gender: '男', relation: '副队长', intro: '队里的老油条', last: '报告放桌上了', time: '21:03' }, { name: '小夏', isUser: true, gender: '女', relation: '女朋友', intro: '法医', last: '早点睡', time: '23:41' }], groups: [] });
      return m(sys, u, ov); };
  }, LONG);
  await p.click('#pp-wand'); await p.waitForTimeout(1200);
  if (await p.$('.pp-dlg-ok')) await p.click('.pp-dlg-ok');
  await p.waitForSelector('.pp-ci[data-id]');
  const top = '.pp-push.pp-in:last-child';
  const openEdit = async id => { await p.click('.pp-tab[data-tab=people]'); await p.waitForTimeout(400); await p.click(`.pp-pi[data-id="${id}"]`); await p.waitForTimeout(600); await p.click(top + ' .pp-pd-tab[data-k=set]'); await p.waitForTimeout(300); await p.click(top + ' .pp-st-r[data-k=persona]'); await p.waitForTimeout(700); };
  const back = async () => { await p.click(top + ' .pp-back'); await p.waitForTimeout(350); };
  // 主人
  await openEdit('owner');
  let v = await p.$eval(top + ' .pp-ep-s', e => e.value);
  ok(v.startsWith('沈砚，28岁') && v.includes('性格：冷淡、可靠') && v.length > 500, '主人：角色卡描述+性格，长度 ' + v.length);
  ok((await p.$eval(top + ' .pp-ep-s', e => e.maxLength)) === -1, '1.3.5 人物设定不限字数（无 maxlength）');
  ok(!!(await p.$(top + ' .pp-ep-sync')), '有「从酒馆同步」按钮');
  await p.screenshot({ path: OUT + 't133-owner.png' });
  await back(p); await back(p);
  // 联系人：世界书条目
  await p.click('.pp-tab[data-tab=people]'); await p.waitForTimeout(400);
  const id = await p.evaluate(() => { const b = [...document.querySelectorAll('.pp-pi[data-id]')].find(x => x.textContent.includes('老周')); return b && b.dataset.id; });
  await openEdit(id);
  v = await p.$eval(top + ' .pp-ep-s', e => e.value);
  ok(v.includes('老周是副队长，爱喝茶'), '联系人：显示世界书条目 → ' + v);
  await p.screenshot({ path: OUT + 't133-npc.png' });
  // 手动修改 → 保存 → 再开仍是手动；同步后恢复
  await p.fill(top + ' .pp-ep-s', '我自己写的设定'); await p.click(top + ' .pp-done'); await p.waitForTimeout(500);
  await back(p); await openEdit(id);
  ok((await p.$eval(top + ' .pp-ep-s', e => e.value)) === '我自己写的设定', '手动修改保留');
  await p.click(top + ' .pp-ep-sync'); await p.waitForTimeout(500);
  ok((await p.$eval(top + ' .pp-ep-s', e => e.value)).includes('老周是副队长'), '从酒馆同步恢复原文');
  await p.click(top + ' .pp-done'); await p.waitForTimeout(500); await back(p);
  // 提示词里带完整设定
  await p.click('.pp-tab[data-tab=chat]'); await p.waitForTimeout(300);
  await p.click(`.pp-ci[data-id="${id}"]`); await p.waitForTimeout(800);
  const has = await p.evaluate(() => window.__us.filter(u => u.includes('老周是副队长')).length);
  ok(has > 0, '生成提示词里带上了世界书设定（' + has + ' 次）');
  ok(errs.length === 0, 'no page errors ' + errs.join('|'));
  await b.close();
})();
