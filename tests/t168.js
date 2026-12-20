// v1.6.8 冒烟：线下剧情同步（没点名也推、失败重试、打开手机必检查）+ 快速生成精简提示词
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H;
  await H.open();
  await p.evaluate(() => { const c0 = window.__c0; const L = {}; c0.eventTypes = { MESSAGE_RECEIVED: 'message_received', GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', CHAT_CHANGED: 'chat_id_changed' }; c0.eventSource = { on: (k, f) => { (L[k] = L[k] || []).push(f); }, emit: (k, ...a) => (L[k] || []).forEach(f => f(...a)) }; window.__emit = (k, ...a) => c0.eventSource.emit(c0.eventTypes[k], ...a); window.__hooked = () => !!(L.message_received && L.message_received.length); });
  await p.waitForFunction(() => window.__hooked(), null, { timeout: 8000 });
  ok(await p.evaluate(() => window.PickPhone.version === '1.6.8'), '版本 1.6.8');
  const uname = await p.evaluate(() => window.PickPhone._D().contacts.find(c => c.isUser).name);
  await p.evaluate(un => { window.__offN = 0; window.__fail = 1; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/【线上线下剧情同步】/.test(u)) { window.__offN++; window.__offU = u; await new Promise(r => setTimeout(r, 300)); if (window.__fail > 0) { window.__fail--; throw new Error('网络错误'); } return `=== ${un} ===\n我：刚才走得急，到家了吗`; } window.__lastSys = s; window.__lastU = u; return m(s, u, o); }; }, uname);
  await p.evaluate(() => window.__emit('MESSAGE_RECEIVED', 1)); await p.waitForTimeout(1200);
  // 新剧情里没有任何联系人名字、也不是用户说的
  await p.evaluate(() => window.__c0.chat.push({ is_user: false, name: '旁白', mes: '雨下得更大了，街口的灯一盏盏熄灭。' }) && window.__emit('MESSAGE_RECEIVED', 2));
  await p.waitForTimeout(2500);
  ok(await p.evaluate(() => window.__offN === 1), '没点到名也会推送（第一次失败）');
  // 酒馆开始生成但结束事件没来：打开手机仍要检查（失败的那批重试）
  await p.evaluate(() => window.__emit('GENERATION_STARTED', 'normal', {}, false));
  await p.evaluate(() => { const r = document.getElementById('pp-root'); window.PickPhone.close(); }); await p.waitForTimeout(400);
  await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(3000);
  const r = await p.evaluate(un => { const c = window.PickPhone._D().contacts.find(x => x.isUser); return { n: window.__offN, last: (c.log || []).slice(-2).map(x => x.text) }; }, uname);
  console.log(JSON.stringify(r));
  ok(r.n === 2 && r.last.join('|').includes('到家了吗'), '失败后打开手机重试成功，推给了「你」');
  await p.evaluate(() => window.__emit('MESSAGE_RECEIVED', 3)); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => window.__offN === 2), '同一批不重复调用');
  // 快速生成：最新剧情不重复
  await p.evaluate(() => { for (let i = 0; i < 12; i++) window.__c0.chat.push({ is_user: i % 2 === 1, name: i % 2 ? '林夏' : '沈砚', mes: '第' + i + '句剧情内容ABC' + i }); });
  const sysFast = await p.evaluate(() => window.PickPhone._story());
  ok(!sysFast.includes('第11句剧情内容') && sysFast.includes('第7句剧情内容'), '快速生成：系统提示里不含最后 4 条（在末尾单独发）');
  await p.evaluate(() => { __ES.st_pickphone.fast = false; });
  const sysFull = await p.evaluate(() => window.PickPhone._story());
  ok(sysFull.includes('第11句剧情内容'), '关掉快速生成：和以前一样全带上');
  await p.evaluate(() => { __ES.st_pickphone.fast = true; });
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
