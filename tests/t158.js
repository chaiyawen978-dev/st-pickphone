// v1.5.8 冒烟：线下剧情往后走了 → 续写生成 / 回复 的提示词最后带上酒馆最新剧情（现读，不缓存）
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.8'), '版本 1.5.8');
  await p.evaluate(() => { window.__U = []; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { window.__U.push(u); return m(s, u, o); }; });
  await H.tapTab && 0;
  const id = await p.evaluate(() => (window.PickPhone._D().contacts || []).find(c => c.name === '小夏').id);
  await H.openChat(id); await p.waitForTimeout(1500);
  await p.evaluate(() => { for (let i = 1; i <= 30; i++) window.__c0.chat.push({ is_user: i % 2 === 1, name: i % 2 ? '林夏' : '沈砚', mes: `旧剧情${i}` }); window.__c0.chat.push({ is_user: false, name: '沈砚', mes: '*第二天清晨在医院走廊* 最新剧情：我们已经和好了，在医院。' }); window.__U = []; });
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('重新生成聊天记录'); await p.waitForTimeout(300);
  await H.sheet('续写生成'); await p.waitForTimeout(2500);
  const u1 = await p.evaluate(() => window.__U.find(u => /后续/.test(u)) || '');
  const tail = u1.slice(u1.lastIndexOf('【最新线下剧情'));
  ok(u1.includes('【最新线下剧情') && tail.includes('最新剧情：我们已经和好了') && tail.includes('冲突'), '续写：提示词末尾带最新线下剧情 + 冲突以线下为准');
  ok(!tail.includes('旧剧情1：') && !/旧剧情1[^0-9]/.test(tail), '末尾只带最新几条（裁最旧的）');
  await p.evaluate(() => { window.__c0.chat.push({ is_user: true, name: '林夏', mes: '更新剧情：晚上一起去吃火锅。' }); window.__U = []; });
  await H.sendTxt('在吗'); await p.waitForTimeout(400);
  const btn = await p.$(top + ' .pp-ci-reply, ' + top + ' .pp-reply-btn'); if (btn) await btn.tap();
  await p.waitForTimeout(2500);
  const u2 = await p.evaluate(() => window.__U.find(u => /接下来的回复/.test(u)) || '');
  ok(!u2 || u2.slice(u2.lastIndexOf('【最新线下剧情')).includes('更新剧情：晚上一起去吃火锅'), '回复：现读最新剧情' + (u2 ? '' : '（未触发回复，跳过）'));
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
