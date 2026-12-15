// v1.5.7 冒烟：线下新剧情 → 手机开着时自动推送一次（一次 API），没有新剧情不调用
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H;
  await H.open();
  await p.evaluate(() => { const c0 = window.__c0; const L = {}; c0.eventTypes = { MESSAGE_RECEIVED: 'message_received', GENERATION_ENDED: 'generation_ended', CHAT_CHANGED: 'chat_id_changed' }; c0.eventSource = { on: (k, f) => { (L[k] = L[k] || []).push(f); }, emit: (k, ...a) => (L[k] || []).forEach(f => f(...a)) }; window.__emit = (k, ...a) => c0.eventSource.emit(c0.eventTypes[k], ...a); window.__hooked = () => !!(L.message_received && L.message_received.length); });
  await p.waitForFunction(() => window.__hooked(), null, { timeout: 8000 });
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.7'), '版本 1.5.7');
  await p.evaluate(() => { window.__offN = 0; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/【线上线下剧情同步】/.test(u)) { window.__offN++; window.__offU = u; await new Promise(r => setTimeout(r, 600)); return '=== 小夏 ===\n我：刚才在楼下没顾上你\n我：[表情包]抱歉\n小夏：不应该出现'; } return m(s, u, o); }; });
  await p.evaluate(() => window.__emit('MESSAGE_RECEIVED', 1)); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => window.__offN === 0), '没有新剧情不调用');
  await p.evaluate(() => window.__c0.chat.push({ is_user: false, name: '沈砚', mes: '*在楼下遇见小夏，没打招呼就走了* 先回局里。' }) && window.__emit('MESSAGE_RECEIVED', 2));
  await p.waitForTimeout(1200);
  const hint = await p.evaluate(() => !!document.querySelector('#pp-root .pp-sync-hint'));
  await p.waitForTimeout(4500);
  console.log(await p.evaluate(() => { const D = window.PickPhone._D(); const st = D.story || {}; return JSON.stringify({ ck: st.ck, off: st.off, n: (st.list || []).map(x => x.i), offN: window.__offN, names: (D.contacts || []).map(c => c.name + (c.isUser ? '*' : '')) }); }));
  const r = await p.evaluate(() => { const c = (window.PickPhone._D().contacts || []).find(x => x.name === '小夏'); return { n: window.__offN, last: c && c.log.slice(-3).map(x => x.k + ':' + x.text) }; });
  console.log(hint, JSON.stringify(r));
  ok(r.n === 1, '一批新剧情只调用一次');
  ok(r.last && r.last.join('|').includes('楼下') && !r.last.join('|').includes('不应该'), '和小夏的聊天里推送了「我」的新消息（不替对方说话）');
  ok(!r.last.join('|').includes('[表情包]'), '没有[表情包]文字');
  await p.evaluate(() => window.__emit('MESSAGE_RECEIVED', 2)); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => window.__offN === 1), '不重复调用');
  ok(!(await p.evaluate(() => !!document.querySelector('#pp-root .pp-sync-hint'))), '提示已消失');
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
