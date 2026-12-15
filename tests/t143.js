// v1.4.3 测试：亲密度页显示你的头像、通知栏真·下拉跟手、酒馆剧情自动同步（不调用 API）、
// 重新生成不删聊天记录、朋友圈互动陆续出现 + 回复评论、省额度（主动功能限流）、夜间模式背景图和看不清的字
const { launch, ok } = require('./h140');
const audit = require('./contrast');
const USERAV = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#f4a7c0"/><circle cx="50" cy="42" r="20" fill="#fff"/></svg>');
const SECT = process.env.SECT || '';
const want = k => !SECT || SECT.split(',').includes(k);
(async () => {
  const H = await launch(); const { p, top } = H;
  const readD = async () => { await p.waitForTimeout(450); return p.evaluate(async () => {
    const db = await new Promise(r => { const q = indexedDB.open('st_pickphone', 1); q.onsuccess = () => r(q.result); });
    const st = db.transaction('kv').objectStore('kv');
    const keys = await new Promise(r => { const q = st.getAllKeys(); q.onsuccess = () => r(q.result); });
    const k = keys.filter(k => /^phone:/.test(k)).find(k => !/^phone:me#/.test(k)) || keys.find(k => /^phone:/.test(k));
    return new Promise(r => { const q = st.get(k); q.onsuccess = () => r(q.result); });
  }); };
  const writeD = async fn => p.evaluate(async src => {
    const f = eval(src);
    const db = await new Promise(r => { const q = indexedDB.open('st_pickphone', 1); q.onsuccess = () => r(q.result); });
    const st = db.transaction('kv', 'readwrite').objectStore('kv');
    const keys = await new Promise(r => { const q = st.getAllKeys(); q.onsuccess = () => r(q.result); });
    for (const k of keys.filter(k => /^phone:/.test(k) && !/^phone:me#/.test(k))) { const v = await new Promise(r => { const q = st.get(k); q.onsuccess = () => r(q.result); }); f(v); await new Promise(r => { const q = st.put(v, k); q.onsuccess = r; }); }
  }, fn.toString());
  // 酒馆事件（harness 默认没有）：给 context 加一个 eventSource，测试里可以 emit
  const addEvents = () => p.evaluate(() => {
    const c0 = window.__c0; const L = {};
    c0.eventTypes = { APP_READY: 'app_ready', CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped', MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped' };
    c0.eventSource = { on: (k, f) => { (L[k] = L[k] || []).push(f); }, emit: (k, ...a) => (L[k] || []).forEach(f => f(...a)) };
    window.__emit = (k, ...a) => c0.eventSource.emit(c0.eventTypes[k], ...a);
    window.__hooked = () => !!(L.message_received && L.message_received.length);
  });
  const openPhone = async () => {
    await H.open();
    await p.evaluate(av => { const d = document.createElement('div'); d.id = 'chat'; d.innerHTML = `<div class="mes" is_user="true"><div class="avatar"><img src="${av}"></div></div>`; document.body.appendChild(d); }, USERAV);
    await addEvents();
    await p.waitForFunction(() => window.__hooked(), null, { timeout: 8000 });
    await p.evaluate(() => {
      { const r = Math.random; Math.random = () => { const v = r(); return v < 0.1 ? v + 0.1 : v; }; }   // 不让随机来电（≤8%）打断测试
      const m = window.__ppMock; window.__api = [];
      window.__ppMock = async (sys, u, ov) => {
        window.__api.push(u.slice(0, 40)); window.__sysAll = (window.__sysAll || []).concat([sys]);
        if (/【朋友圈回复】/.test(u)) { window.__moR = u; return '{"text":"那你请客啊，我要芋泥波波"}'; }
        if (/发了一条朋友圈/.test(u)) { window.__mo.push(u); return JSON.stringify({ likes: [{ name: '老周', min: 1 }, { name: '妈', min: 25 }], comments: [{ from: '老周', to: '', text: '沈队请客？我先占个座', min: 3 }, { from: '妈', to: '', text: '少喝点甜的，胃不好', min: 40 }, { from: '老周', to: '妈', text: '阿姨放心我盯着他', min: 45 }] }); }
        if (/【主动打招呼】/.test(u)) return '小夏：在忙吗';
        return m(sys, u, ov);
      };
    });
  };
  await openPhone();
  const xia = await H.chatId('小夏'), zhou = await H.chatId('老周'), ma = await H.chatId('妈');
  ok(xia && zhou && ma, '有小夏（你）、老周、妈');

  /* 1. 亲密度页：一边是TA，一边是你（用户）的头像 */
  if (want('av')) {
    const avs = async () => p.$$eval(top + ' .pp-it-avs .pp-av', e => e.map(x => { const i = x.querySelector('img'); return i ? i.getAttribute('src') : 'txt:' + x.textContent; }));
    await H.openChat(xia); await p.tap(top + ' .pp-chat-heart'); await p.waitForSelector(top + ' .pp-it-avs');
    let a = await avs();
    ok(a.length === 2 && a[0] !== a[1], '「你」的联系人（小夏）的亲密度页：两边头像不一样 ' + a.map(x => x.slice(0, 30)).join(' | '));
    ok(a.includes(USERAV), '亲密度页显示用户自己的头像');
    await H.shot('t143-intimacy-you');
    await H.home();
    await H.openChat(zhou); await p.tap(top + ' .pp-chat-heart'); await p.waitForSelector(top + ' .pp-it-avs');
    a = await avs(); ok(a[0] !== a[1] && /txt:老/.test(a[0]), '联系人（老周）的亲密度页：左边老周，右边机主');
    await H.home();
    // 登「我自己的号」：机主就是你，酒馆角色是联系人 → 亲密度页右边是你的头像
    await H.tab('me'); await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-add'); await p.tap(top + ' .pp-ac-add'); await H.sheet('我自己的号');
    await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(500);
    const ids = await p.$$eval('.pp-ci[data-id]:not([data-g="1"])', e => e.map(x => x.dataset.id));
    await H.openChat(ids[0]); await p.tap(top + ' .pp-chat-heart'); await p.waitForSelector(top + ' .pp-it-avs');
    a = await avs();
    ok(a.length === 2 && a[0] !== a[1] && a[1] === USERAV, '登自己的号：亲密度页一边是角色，另一边是你的头像 ' + a.map(x => x.slice(0, 30)).join(' | '));
    await H.shot('t143-intimacy-self');
    await H.home(); await H.tab('me'); await p.tap('.pp-gi[data-k=acct]'); await p.waitForSelector(top + ' .pp-ac-list');
    await p.$$eval(top + ' .pp-ac-i, ' + top + ' .pp-ac-r, ' + top + ' [data-mode]', e => { const x = e.find(y => /角色的号|沈砚/.test(y.textContent) && !/自己/.test(y.textContent)); if (x) x.click(); }).catch(() => {});
    await p.waitForTimeout(800); await openPhone();
  }

  /* 2. 通知栏：手指往下拉，面板跟着手指走；松手按距离 / 速度决定展开还是弹回；展开后往上滑收起 */
  if (want('shade')) {
    const pb = await p.$eval('.pp-shade-pull', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 6 }; });
    const ty = async () => p.$eval('.pp-sh-p', e => new DOMMatrix(getComputedStyle(e).transform).m42).catch(() => null);
    const drag = async (x, y0, steps, dy, gap) => { await H.touch('touchStart', [{ x, y: y0 }]); for (let i = 1; i <= steps; i++) { await H.touch('touchMove', [{ x, y: y0 + dy * i / steps }]); await p.waitForTimeout(gap); } };
    // 拉一半停住：面板露出一部分，位置跟手指
    await drag(pb.x, pb.y, 6, 60, 40);
    const t1 = await ty(); const h = await p.$eval('.pp-sh-p', e => e.getBoundingClientRect().height);
    await H.touch('touchMove', [{ x: pb.x, y: pb.y + 120 }]); await p.waitForTimeout(60);
    const t2 = await ty();
    ok(t1 !== null && t1 < 0 && t1 > -h, `拉到一半：面板露出一部分（translateY=${Math.round(t1)}，高 ${Math.round(h)}）`);
    ok(t2 !== null && Math.abs((t2 - t1) - 60) < 6, `手指再往下 60px，面板也跟着下来 60px（${Math.round(t1)} → ${Math.round(t2)}）`);
    ok(await p.$eval('.pp-shade', e => parseFloat(getComputedStyle(e).backgroundColor.split(',')[3]) > 0.05 && parseFloat(getComputedStyle(e).backgroundColor.split(',')[3]) < 0.35), '背后的暗层随拉动的距离慢慢变深');
    await H.shot('t143-shade-mid');
    // 慢慢往回推到很少再松手：弹回去
    for (let i = 1; i <= 6; i++) { await H.touch('touchMove', [{ x: pb.x, y: pb.y + 120 - i * 18 }]); await p.waitForTimeout(40); }
    await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!(await p.$('.pp-shade')), '拉得不够就松手：面板弹回去');
    // 慢慢拉过一大半再松手：展开
    await drag(pb.x, pb.y, 10, 200, 40); await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!!(await p.$('.pp-shade.pp-in')) && Math.abs(await ty()) < 1, '拉过一大半松手：完全展开');
    // 展开后往上滑一点点（慢）：弹回展开
    const sy = await p.$eval('.pp-sh-top', e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
    await drag(pb.x, sy, 4, -24, 50);
    const t3 = await ty(); ok(t3 < -10, `在面板上往上滑：面板跟着手指往上走（translateY=${Math.round(t3)}）`);
    await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!!(await p.$('.pp-shade.pp-in')) && Math.abs(await ty()) < 1, '只往上推了一点就松手：弹回展开');
    // 往上滑够距离：收起
    await drag(pb.x, sy + 60, 8, -160, 35); await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!(await p.$('.pp-shade')), '往上滑够距离：通知栏收起');
    // 快速往下一甩（距离短）：也能展开
    await drag(pb.x, pb.y, 3, 45, 8); await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!!(await p.$('.pp-shade.pp-in')), '从顶部快速往下一甩：展开');
    // 快速往上一甩：收起
    await drag(pb.x, sy, 3, -45, 8); await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!(await p.$('.pp-shade')), '在面板上快速往上一甩：收起');
    // 从屏幕最顶上任意位置（不只是把手）往下拉也行
    await drag(60, 8, 8, 220, 30); await H.touch('touchEnd', []); await p.waitForTimeout(450);
    ok(!!(await p.$('.pp-shade.pp-in')), '从屏幕顶部边缘（把手以外）往下拉也能展开');
    await p.tap('.pp-sh-grip'); await p.waitForTimeout(450);
    ok(!(await p.$('.pp-shade')), '点下面的横条收起');
    await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); ok(true, '轻点把手也能展开'); await p.tap('.pp-sh-grip'); await p.waitForTimeout(400);
    // 在聊天列表中间往下滑：不会误开通知栏
    await drag(200, 400, 6, 150, 30); await H.touch('touchEnd', []); await p.waitForTimeout(400);
    ok(!(await p.$('.pp-shade')), '在屏幕中间往下滑不会打开通知栏');
  }

  /* 3. 酒馆剧情自动同步：收到 / 发出消息自动带进手机，不调用 API；重新生成只替换那一条剧情，聊天记录不动 */
  if (want('sync')) {
    await H.openChat(zhou); await H.home();
    const before = await readD();
    const logs0 = JSON.stringify((before.contacts || []).map(c => c.log));
    const api0 = await p.evaluate(() => window.__api.length);
    await p.evaluate(() => { const c = window.__c0; for (let i = 1; i <= 26; i++) c.chat.push({ is_user: i % 2 === 1, name: i % 2 ? '林夏' : '沈砚', mes: i === 3 ? '第3段剧情：林夏在法医中心门口捡到一只橘猫，取名叫“报告”。' : `第${i}段剧情：日常对话${i}` }); window.__emit('MESSAGE_RECEIVED', c.chat.length - 1); });
    await p.waitForTimeout(1000);
    let d = await readD();
    ok(d.story && d.story.list && d.story.list.length >= 28, '酒馆收到消息后自动同步进手机（' + (d.story && d.story.list ? d.story.list.length : 0) + ' 条剧情）');
    ok(/已同步酒馆最新剧情/.test(await H.toasts()), '手机打开时提示「已同步酒馆最新剧情」');
    // 用户在酒馆发一条
    await p.evaluate(() => { const c = window.__c0; c.chat.push({ is_user: true, name: '林夏', mes: '*把伞递给他* 下雨了，今晚别去现场了。' }); window.__emit('MESSAGE_SENT', c.chat.length - 1); });
    await p.waitForTimeout(1000); d = await readD();
    ok(/别去现场/.test(d.story.list[d.story.list.length - 1].t), '酒馆里你发的消息也自动同步');
    // 生成过程中（流式）不反复同步，结束后才同步
    await p.evaluate(() => { const c = window.__c0; window.__emit('GENERATION_STARTED', 'normal', {}, false); c.chat.push({ is_user: false, name: '沈砚', mes: '嗯' }); window.__emit('MESSAGE_RECEIVED', c.chat.length - 1); });
    await p.waitForTimeout(900); d = await readD();
    ok(!/^嗯$/.test(d.story.list[d.story.list.length - 1].t), '酒馆还在生成时先不同步');
    await p.evaluate(() => { const c = window.__c0; c.chat[c.chat.length - 1].mes = '*接过伞* 嗯，听你的。明早我去接你。'; window.__emit('GENERATION_ENDED'); });
    await p.waitForTimeout(1000); d = await readD();
    const n1 = d.story.list.length;
    ok(/明早我去接你/.test(d.story.list[n1 - 1].t), '生成结束后同步最终内容');
    // 酒馆重新生成 / 切换回复：只替换最后一条剧情
    await p.evaluate(() => { const c = window.__c0; window.__emit('MESSAGE_SWIPED', c.chat.length - 1); window.__emit('GENERATION_STARTED', 'swipe', {}, false); c.chat[c.chat.length - 1].mes = '*沉默片刻* 我送你回去，现场让老周盯着。'; window.__emit('GENERATION_ENDED'); });
    await p.waitForTimeout(1100); d = await readD();
    ok(d.story.list.length === n1 && /让老周盯着/.test(d.story.list[n1 - 1].t) && !d.story.list.some(x => /明早我去接你/.test(x.t)), '酒馆重新生成：只把那一条剧情换成新的，条数不变');
    ok(/重新生成了.*聊天记录不受影响/.test(await H.toasts()), '提示「酒馆重新生成了…聊天记录不受影响」');
    ok(JSON.stringify((d.contacts || []).map(c => c.log)) === logs0, '酒馆同步 / 重新生成都没有动手机里的任何聊天记录');
    // 删除消息
    await p.evaluate(() => { const c = window.__c0; c.chat.pop(); window.__emit('MESSAGE_DELETED', c.chat.length); });
    await p.waitForTimeout(1000); d = await readD();
    ok(d.story.list.length === n1 - 1, '酒馆删掉消息：手机里的这条剧情也去掉');
    ok((await p.evaluate(() => window.__api.length)) === api0, '同步全程没有调用 API（' + api0 + ' 次 → ' + (await p.evaluate(() => window.__api.length)) + ' 次）');
    // 手机里生成时，带着同步的剧情（包括比最近窗口更早的）
    await H.openChat(zhou); const r1 = await p.evaluate(() => window.__replies.length); await H.sendTxt('今晚还加班吗');
    await p.waitForFunction(n => window.__replies.length > n, r1, { timeout: 8000 }); await p.waitForTimeout(1300);
    const sys = await p.evaluate(() => (window.__sysAll || []).slice(-1)[0] || '');
    ok(/让老周盯着/.test(sys) || /别去现场/.test(sys), '手机里的人回复时知道酒馆最新剧情');
    ok(/橘猫/.test(sys), '更早的剧情（第3段，已超出最近 15 条的窗口）也作为前情带给模型');
    await H.home();
  }

  /* 4. 重新生成聊天记录：不删聊天记录 */
  if (want('regen')) {
    await H.openChat(ma); await p.waitForSelector(top + ' .pp-msg'); await p.waitForTimeout(300);
    let d = await readD(); let c = d.contacts.find(x => x.name === '妈'); const first = JSON.stringify(c.log);
    await p.tap(top + ' .pp-chat-menu'); await H.sheet('继续生成聊天记录'); await p.waitForTimeout(1200);
    d = await readD(); c = d.contacts.find(x => x.name === '妈'); const n2 = c.log.length;
    ok(n2 > JSON.parse(first).length, '继续生成：接在后面');
    await p.tap(top + ' .pp-chat-menu'); await H.sheet('重新生成聊天记录'); await p.waitForTimeout(1300);
    d = await readD(); c = d.contacts.find(x => x.name === '妈');
    ok(JSON.stringify(c.log.slice(0, JSON.parse(first).length)) === first && c.log.length >= JSON.parse(first).length + 2, '重新生成只换掉最后一段自动生成的记录，之前的记录原样保留');
    ok(/已重新生成最后一段/.test(await H.toasts()), '提示「已重新生成最后一段，之前的聊天记录都保留着」');
    // 你发过消息之后再点重新生成：不覆盖，问要不要接着生成
    const r0 = await p.evaluate(() => window.__replies.length);
    await H.sendTxt('妈我今晚回家吃饭'); await p.waitForFunction(n => window.__replies.length > n, r0, { timeout: 8000 }); await p.waitForTimeout(1300);
    d = await readD(); c = d.contacts.find(x => x.name === '妈'); const withMine = JSON.stringify(c.log); const nMine = c.log.length;
    await p.tap(top + ' .pp-chat-menu'); await H.sheet('重新生成聊天记录');
    await p.waitForSelector('.pp-layer .pp-dlg'); ok(/不会覆盖/.test(await p.$eval('.pp-layer .pp-dlg', e => e.textContent)), '最后一段有你发的消息：弹窗说明不会覆盖');
    await H.shot('t143-regen-dlg');
    await p.tap('.pp-layer .pp-dlg-no'); await p.waitForTimeout(400);
    d = await readD(); c = d.contacts.find(x => x.name === '妈');
    ok(c.log.length === nMine, '取消：聊天记录一条都没少');
    await p.tap(top + ' .pp-chat-menu'); await H.sheet('重新生成聊天记录'); await p.waitForSelector('.pp-layer .pp-dlg'); await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(1300);
    d = await readD(); c = d.contacts.find(x => x.name === '妈');
    const txt = l => JSON.stringify(l.map(x => [x.t, x.from, x.text]));
    ok(c.log.length > nMine && txt(c.log.slice(0, nMine)) === txt(JSON.parse(withMine)) && c.log.some(x => x.text === '妈我今晚回家吃饭'), `选「接着生成」：在后面加新的一段，你发的消息还在（${nMine} → ${c.log.length} 条）`);
    await H.home();
    // 重新生成联系人和群聊：聊过的人连同聊天记录都保留
    const keepIds = d.contacts.filter(x => x.log && x.log.some(y => y.t === 'msg')).map(x => x.name + ':' + x.log.length);
    await p.tap('.pp-chat-plus'); await H.sheet('重新生成联系人和群聊'); await p.waitForSelector('.pp-layer .pp-dlg');
    ok(/会连同聊天记录一起保留/.test(await p.$eval('.pp-layer .pp-dlg', e => e.textContent)), '重新生成联系人的提示写明聊过的会保留');
    await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(800);
    d = await readD();
    const after = d.contacts.map(x => x.name + ':' + ((x.log || []).length));
    ok(keepIds.length >= 1 && keepIds.every(k => after.includes(k)), '重新生成联系人后，聊过的人和聊天记录都还在 ' + keepIds.join(','));
    ok(new Set(d.contacts.map(x => x.name)).size === d.contacts.length, '没有重复的联系人');
  }

  /* 5. 朋友圈：互动陆续出现、来自不同的人、回复评论有来有回、通知栏提醒 */
  if (want('mo')) {
    await p.evaluate(() => { window.__ppMoSpeed = 6; });   // 1 分钟 → 10 秒
    await H.tab('discover'); await p.tap('.pp-drow[data-k=moments]'); await p.waitForSelector(top + ' .pp-mo'); await p.waitForTimeout(300);
    const api0 = await p.evaluate(() => window.__api.length);
    await p.tap(top + ' .pp-m-add'); await p.waitForSelector(top + ' .pp-big-ta');
    await p.fill(top + ' .pp-big-ta', '下雨天，加班第三天'); await p.tap(top + ' .pp-pub');
    await p.waitForFunction(() => window.__mo.length >= 1); await p.waitForTimeout(500);
    const prompt = await p.evaluate(() => window.__mo[window.__mo.length - 1]);
    ok(/不是每个人都会互动/.test(prompt) && /不要千篇一律/.test(prompt) && /min/.test(prompt), '生成互动的提示词要求真实：不是人人互动、不要模板化夸奖、带出现时间');
    const fb = () => p.$eval(top + ' .pp-mo', e => e.textContent);
    let t = await fb();
    ok(!/少喝点甜的/.test(t) && !/阿姨放心/.test(t), '刚发出去：评论还没有一下子全出来');
    await p.waitForFunction(tp => /我先占个座/.test(document.querySelector(tp + ' .pp-mo').textContent), top, { timeout: 40000 });
    t = await fb(); ok(/老周/.test(t) && !/阿姨放心/.test(t), '过一会儿：先来的人的点赞 / 评论出现了，后面的还没到');
    await H.shot('t143-mo-partial');
    await p.evaluate(() => { window.__ppMoSpeed = 600; });
    // 退出朋友圈，过了一个小时：剩下的互动到点了，通知栏提醒（正看着朋友圈时不弹）
    await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(300);
    ok(!/朋友圈/.test(await p.$eval('.pp-sh-list', e => e.textContent)), '正看着朋友圈时，已经出现的互动不再弹通知');
    await p.tap('.pp-sh-clr'); await p.waitForTimeout(200); await p.tap('.pp-sh-grip'); await p.waitForTimeout(400);
    await H.back();
    await p.evaluate(() => { const real = Date.now; const off = 60 * 60e3; Date.now = () => real() + off; });
    await p.waitForFunction(() => document.querySelector('.pp-shade-pull.pp-on'), null, { timeout: 25000 });
    await p.tap('.pp-shade-pull'); await p.waitForSelector('.pp-shade.pp-in'); await p.waitForTimeout(300);
    const shT = await p.$eval('.pp-sh-list', e => e.textContent);
    ok(/朋友圈/.test(shT) && /评论了你|赞了你/.test(shT), '退出朋友圈后，到点的互动进通知栏：「' + shT.slice(0, 40) + '」');
    await p.tap('.pp-sh-grip'); await p.waitForTimeout(400);
    ok(!!(await p.$('.pp-drow[data-k=moments] .pp-dot')), '发现页的朋友圈有小红点');
    await p.tap('.pp-drow[data-k=moments]'); await p.waitForSelector(top + ' .pp-mo'); await p.waitForTimeout(300);
    t = await fb(); ok(/少喝点甜的/.test(t) && /老周回复妈/.test(t.replace(/\s/g, '')), '全部出现：不同的人评论，还有人回复别人的评论');
    ok((await p.evaluate(() => window.__api.length)) - api0 === 1, '整条动态的所有互动只调用了 1 次 API');
    // 点老周的评论回复他：老周过一会儿回你
    const ci = await p.$$eval(top + ' .pp-mo:first-child .pp-mo-c', e => e.findIndex(x => /我先占个座/.test(x.textContent)));
    const cis = await p.$$(top + ' .pp-mo:first-child .pp-mo-c'); await cis[ci].tap();
    await p.waitForSelector('.pp-layer .pp-dlg'); ok(/回复老周/.test(await p.$eval('.pp-layer .pp-dlg', e => e.textContent)), '点别人的评论：弹出「回复老周」');
    await p.fill('.pp-layer .pp-in[data-k="v"]', '占座可以，奶茶你请'); await p.tap('.pp-layer .pp-dlg-ok'); await p.waitForTimeout(400);
    t = await fb(); ok(/沈砚回复老周：占座可以，奶茶你请/.test(t.replace(/\s/g, '')), '你的回复显示在评论区');
    await p.waitForFunction(tp => /芋泥波波/.test(document.querySelector(tp + ' .pp-mo').textContent), top, { timeout: 15000 });
    t = await fb(); ok(/老周回复沈砚：那你请客啊/.test(t.replace(/\s/g, '')), '老周过一会儿回复你（有来有回）');
    ok(/占座可以，奶茶你请/.test(await p.evaluate(() => window.__moR || '')), '回复时带着评论区的上下文');
    ok((await p.evaluate(() => window.__api.length)) - api0 === 2, '回复评论只在你回复时生成 1 次');
    await H.shot('t143-mo-reply');
    ok(!(await H.noOverflow()), '朋友圈页没有横向溢出');
    await p.evaluate(() => { delete window.__ppMoSpeed; });
    await H.home();
  }

  /* 6. 省额度：主动打招呼 / 主动发朋友圈限流 */
  if (want('quota')) {
    await writeD(v => { v.intim = v.intim || {}; (v.contacts || []).forEach(c => { v.intim[c.id] = 300; c.lastAt = Date.now() - 10 * 3600e3; if (!c.log || !c.log.length) c.log = [{ t: 'msg', me: false, from: c.name, k: 'text', text: '在吗', tm: '10:00' }]; }); delete v.bgUse; });
    await openPhone();
    await p.waitForTimeout(2500);
    const bgN = async () => { const d = await readD(); return (d.contacts || []).filter(c => c.hiAt || c.hiFail).length + (d.moments || []).filter(m => m.auto).length + Object.keys(d.moFail || {}).length; };
    let hi = await bgN();
    ok(hi === 1, '好几个人都很久没聊：一次只有 1 个人主动打招呼（以前最多 3 个）' + ' 实际 ' + hi);
    for (let i = 0; i < 3; i++) { await H.tab('people'); await H.tab('chat'); await p.waitForTimeout(600); }
    await H.tab('discover'); await p.waitForTimeout(1500);
    hi = await bgN();
    ok(hi === 1, '反复切换页面：20 分钟内不会再自动生成（主动打招呼 / 主动发圈都算）实际 ' + hi);
    let d = await readD(); ok(d.bgUse && d.bgUse.n === 1, '记录今天主动功能用了 1 次（每天最多 6 次）');
    // 过了 20 分钟：可以再来一次；一天最多 6 次
    await writeD(v => { v.bgUse.at = Date.now() - 21 * 60e3; v.bgUse.n = 6; });
    await openPhone(); await H.tab('discover'); await p.waitForTimeout(1500);
    ok((await bgN()) === 1, '今天已经用满 6 次：不再自动生成');
    await writeD(v => { v.bgUse.at = Date.now() - 21 * 60e3; v.bgUse.n = 1; });
    await openPhone(); await p.waitForTimeout(1500); await H.tab('discover'); await p.waitForTimeout(1500);
    ok((await bgN()) === 2, '隔了 20 分钟、还没用满：可以再自动生成 1 次（实际 ' + (await bgN()) + '）');
    await H.tab('chat');
  }

  /* 7. 夜间模式：设了背景就一直显示（夜间加暗层）；没设背景就是纯深色；看不清的字修好 */
  if (want('dark')) {
    await H.openChat(zhou);
    const bgInfo = () => p.$eval(top + '.pp-chatpage, ' + top + ' .pp-chatpage', e => { const cs = getComputedStyle(e); return { img: cs.backgroundImage, col: cs.backgroundColor, sh: cs.boxShadow }; }).catch(async () => p.$eval('.pp-chatpage', e => { const cs = getComputedStyle(e); return { img: cs.backgroundImage, col: cs.backgroundColor, sh: cs.boxShadow }; }));
    let b = await bgInfo(); ok(b.img === 'none', '没设背景（日间）：默认纯色底');
    await p.evaluate(() => { document.querySelector('#pp-root').classList.add('pp-dark'); });
    b = await bgInfo(); ok(b.img === 'none' && b.col.match(/\d+/g).slice(0, 3).every(x => +x < 60), '没设背景（夜间）：纯深色底，不显示图 ' + b.col);
    await H.home(); await p.evaluate(() => { document.querySelector('#pp-root').classList.remove('pp-dark'); });
    await H.tab('me'); await p.click('.pp-gi[data-k=bg]'); await p.waitForTimeout(400);
    await p.$$eval(top + ' button.pp-bg-i[data-i]', e => e[2].click()); await p.waitForTimeout(300); await H.home(); await H.tab('chat');
    await H.openChat(zhou);
    b = await bgInfo(); ok(/gradient/.test(b.img), '设了背景（日间）：显示背景 ' + b.img.slice(0, 40));
    await H.shot('t143-bg-day');
    await p.evaluate(() => { document.querySelector('#pp-root').classList.add('pp-dark'); });
    await p.waitForTimeout(200);
    b = await bgInfo(); ok(/gradient/.test(b.img), '设了背景（夜间）：背景照样显示 ' + b.img.slice(0, 40));
    ok(/inset/.test(b.sh) && /rgba\(0, 0, 0, 0\.45\)/.test(b.sh), '夜间只在背景上加一层暗色 ' + b.sh);
    await H.sendTxt('收到'); await p.waitForTimeout(3500);
    await H.shot('t143-bg-night');
    const bad = await p.evaluate(`(${audit.toString()})(${JSON.stringify(top)})`);
    ok(bad.length === 0, '夜间 + 背景图的聊天页：没有看不清的文字 ' + JSON.stringify(bad.slice(0, 4)));
    ok(await p.evaluate(() => { const r = document.querySelector('.pp-push.pp-in:last-child .pp-rd'); if (!r) return true; const c = getComputedStyle(r).color; return !/40, 50, 60/.test(c); }), '夜间「已读」不再是深灰色（以前看不见）');
    // 编辑人物：设定输入框不再是白底浅字
    await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(400);
    await H.stRow('persona'); await p.waitForSelector(top + ' textarea');
    const ta = await p.$$eval(top + ' textarea', e => e.map(x => [getComputedStyle(x).backgroundColor, getComputedStyle(x).color]));
    ok(ta.length && ta.every(([bg]) => !/255, 255, 255|250, 250, 250|248, 248, 248/.test(bg)), '夜间编辑人物：输入框是深色底 ' + JSON.stringify(ta[0]));
    const bad2 = await p.evaluate(`(${audit.toString()})(${JSON.stringify(top)})`);
    ok(bad2.length === 0, '夜间编辑人物页：没有看不清的文字 ' + JSON.stringify(bad2.slice(0, 4)));
    await H.shot('t143-edit-night');
    await H.home();
    // 类型选中的那个看得出来
    await p.evaluate(() => { document.querySelector('#pp-root').classList.remove('pp-dark'); });
  }

  /* 版本 */
  const v = await p.evaluate(() => window.PickPhone && window.PickPhone.version);
  ok(v === '1.4.3', '版本号 1.4.3（' + v + '）');
  ok(H.errs.length === 0, '无页面错误 ' + H.errs.join(' | '));
  const cerr = H.cerr.filter(x => !/404 \(File not found\)|requestfailed .*\/(scripts\/|thumbnail)/.test(x));
  ok(cerr.length === 0, '控制台无报错（测试页里酒馆脚本 / 头像 404 除外） ' + cerr.join(' | '));
  await H.b.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
