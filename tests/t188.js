// v1.8.8 稳定性回归测试（真实运行 index.js，无头 Chromium）：
// API 超时 / 取消、连续请求、SSE 中文流式 + 最后一段无换行、JSON 嵌套、IndexedDB 写入恢复、localStorage 备份、
// 旧数据迁移、多角色消息归属、剧情线隔离、连续发送 + 重回、生成路径（genChat / 剧情线生成 / 续写）、菜单不溢出
// 运行：python3 -m http.server 8765 &  node tests/t188.js
const { launch, ok: ok0 } = require('./h140');
const ok = (c, m) => ok0(c, m);
const fs = require('fs');
const MANI = JSON.parse(fs.readFileSync(__dirname + '/../manifest.json', 'utf8'));

(async () => {
  const H = await launch(); const { p } = H;
  const ev = (fn, arg) => p.evaluate(fn, arg).catch(e => ({ __err: String(e.message || e).slice(0, 200) }));   // 某一段出错只算这一段失败，后面照常跑
  await H.open();
  try { ok(await p.evaluate(v => window.PickPhone.version === v, MANI.version), '代码里的版本号 = manifest ' + MANI.version); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- JSON 解析 ---------- */
  const js = await ev(() => {
    const { parseJSON } = window.PickPhone._t();
    const R = {};
    R.fence = parseJSON('好的，以下是结果：\n```json\n{"a":[1,{"b":"x}y"}],"c":{"d":[]}}\n```\n希望你喜欢！');
    R.prose = parseJSON('参考[1]和【设定】：{"contacts":[{"name":"老周","tags":["a]","b{"]}],"groups":[]} 以上。{注意}');
    R.arr = parseJSON('结果如下 [{"t":"他说\\"[引用]\\"了"},{"t":"二"}] 完');
    R.trail = parseJSON('{"a":[1,2,],}');
    R.nested = parseJSON('{"x":{"y":{"z":[[1],[2,[3]]]}}}');
    R.bad = parseJSON('这里没有 JSON，只有一句话 [不是数组]');
    R.badOuter = parseJSON('{"a": 1, "b": {"c": 2} oops}');
    return R;
  });
  try { ok(js.fence && js.fence.a[1].b === 'x}y' && Array.isArray(js.fence.c.d), 'JSON：```json 代码块 + 前后说明文字 + 字符串里的括号'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(js.prose && js.prose.contacts[0].tags[0] === 'a]' && Array.isArray(js.prose.groups), 'JSON：前面有 [1]【】等括号的说明文字，取到完整对象'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(Array.isArray(js.arr) && js.arr.length === 2 && js.arr[0].t.includes('[引用]'), 'JSON：数组 + 字符串里的转义引号和括号'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(js.trail && js.trail.a.length === 2, 'JSON：多余逗号'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(js.nested && js.nested.x.y.z[1][1][0] === 3, 'JSON：多层嵌套'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(js.bad === null, 'JSON：没有 JSON 时返回 null（不拿 [不是数组] 充数）'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(js.badOuter === null, 'JSON：外层坏了不拿里面的一小段充数（会重试）'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  const jerr = await ev(async () => {
    const T = window.PickPhone._t(); const m = window.__ppMock; let n = 0;
    window.__ppMock = async () => { n++; return '抱歉，我无法生成这个内容。'; };
    try { await T.llmJSON('sys', 'u'); return 'no error'; } catch (e) { return { msg: e.message, raw: e.raw, n }; } finally { window.__ppMock = m; }
  });
  try { ok(jerr.n === 2 && /模型回的是：抱歉/.test(jerr.msg) && /无法生成/.test(jerr.raw), 'JSON：两次都不对时报错里带模型原文，不静默丢弃'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- SSE 流式（真实 llmInner + 自定义 API + 模拟 fetch 分块） ---------- */
  const sse = await ev(async () => {
    const T = window.PickPhone._t(); const S = window.SillyTavern.getContext().extensionSettings.st_pickphone;
    const api0 = JSON.parse(JSON.stringify(S.api)); const mock = window.__ppMock; const f0 = window.fetch;
    Object.assign(S.api, { mode: 'custom', url: 'http://fake.local/v1', model: 'm', key: 'k', stream: true });
    window.__ppMock = undefined;
    const enc = new TextEncoder();
    const ev = s => 'data: ' + JSON.stringify({ choices: [{ delta: { content: s } }] });
    const resp = (chunks, opt = {}) => new Response(new ReadableStream({
      async start(ctl) { for (const c of chunks) { if (c === 'ERR') { ctl.error(new TypeError('network error')); return; } ctl.enqueue(typeof c === 'string' ? enc.encode(c) : c); await new Promise(r => setTimeout(r, 5)); } ctl.close(); },
    }), { status: opt.status || 200, headers: { 'content-type': opt.ct || 'text/event-stream' } });
    const R = {};
    const run = async (mk) => { window.fetch = async (u, o) => { R.lastSignal = o && o.signal; return mk(); }; try { return await T.llm('系统', '用户'); } catch (e) { return 'ERR:' + e.message; } };
    // 1) 中文字被切在两块之间 + 事件跨块 + 最后一段没有换行、没有 [DONE]
    const all = enc.encode(ev('你好，') + '\n\n' + ev('今天下雨了') + '\n\n' + ev('，记得带伞。'));
    const cut1 = all.indexOf(0xE4, 10) + 1, cut2 = Math.floor(all.length / 2) + 1;   // 切在一个汉字的 UTF-8 字节中间
    R.split = await run(() => resp([all.slice(0, cut1), all.slice(cut1, cut2), all.slice(cut2)]));
    // 2) \r\n、keep-alive 注释、event: 行、[DONE] 之后的内容不要
    R.crlf = await run(() => resp([': ping\r\n', 'event: message\r\n' + ev('第一句') + '\r\n\r\n' + ev('第二') + '\r\n', '\r\n' + ev('句') + '\r\n\r\ndata: [DONE]\r\n\r\n' + ev('不该出现')]));
    // 3) 一个事件的 JSON 拆成多行 data:
    R.multi = await run(() => resp(['data: {"choices":[{"delta":\n', 'data: {"content":"多行事件"}}]}\n\n']));
    // 4) 出错事件
    R.err = await run(() => resp(['data: {"error":{"message":"quota exceeded"}}\n\n']));
    // 5) 网络中断
    R.cut = await run(() => resp([ev('半句') + '\n\n', 'ERR']));
    // 6) 开了流式但接口直接回 JSON
    R.json = await run(() => new Response(JSON.stringify({ choices: [{ message: { content: '普通回复' } }] }), { headers: { 'content-type': 'application/json' } }));
    // 7) 非 2xx 带错误信息
    R.http = await run(() => new Response(JSON.stringify({ error: { message: 'invalid key' } }), { status: 401, headers: { 'content-type': 'application/json' } }));
    // 8) 长回复 2000 个汉字，按 7 字节一块切
    const long = Array.from({ length: 200 }, (_, i) => '第' + (i % 10) + '句中文测试。').join('');
    const lb = enc.encode(long.match(/.{1,13}/g).map(ev).join('\n\n'));
    const parts = []; for (let i = 0; i < lb.length; i += 7) parts.push(lb.slice(i, i + 7));
    R.long = (await run(() => resp(parts))) === long;
    window.fetch = f0; window.__ppMock = mock; Object.assign(S.api, api0);
    return R;
  });
  try { ok(sse.split === '你好，今天下雨了，记得带伞。', 'SSE：中文字跨数据块、最后一段没有换行也完整 → ' + sse.split); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(sse.crlf === '第一句第二句', 'SSE：\\r\\n、注释行、[DONE] 之后的内容不要 → ' + sse.crlf); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(sse.multi === '多行事件', 'SSE：一个事件拆成多行 data'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(/API 报错：quota exceeded/.test(sse.err), 'SSE：出错事件显示接口的报错 → ' + sse.err); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(/流式输出中断/.test(sse.cut), 'SSE：网络中断有明确提示 → ' + sse.cut); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(sse.json === '普通回复', 'SSE：开了流式但接口回 JSON 也能用'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(/API 返回 401：invalid key/.test(sse.http), '非 2xx：显示状态码和接口报错 → ' + sse.http); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(sse.long === true, 'SSE：2600 字中文按 7 字节一块切，完整无乱码'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 超时 / 取消 / 资源释放 ---------- */
  const to = await ev(async () => {
    const T = window.PickPhone._t(); const S = window.SillyTavern.getContext().extensionSettings.st_pickphone;
    if (!T.llmCtl) return { aborted: [], t: '没有超时中止（旧版会一直等 150 秒，跳过）' };
    const api0 = JSON.parse(JSON.stringify(S.api)); const mock = window.__ppMock; const f0 = window.fetch;
    Object.assign(S.api, { mode: 'custom', url: 'http://fake.local/v1', model: 'm', stream: false });
    window.__ppMock = undefined; const R = { aborted: [] };
    // 永远不返回的请求：收到 abort 时才结束
    window.fetch = (u, o) => new Promise((res, rej) => { const sg = o && o.signal; if (sg) sg.addEventListener('abort', () => { R.aborted.push(Date.now()); const e = new Error('aborted'); e.name = 'AbortError'; rej(e); }); });
    window.__ppTimeout = 400;
    const t0 = Date.now();
    try { await T.llm('s', 'u'); R.t = 'no'; } catch (e) { R.t = e.message; }
    R.ms = Date.now() - t0; R.left1 = T.llmCtl.size;
    window.__ppTimeout = 60000;
    const pr = T.llm('s', 'u').then(() => 'ok', e => e.message);
    await new Promise(r => setTimeout(r, 100)); R.mid = T.llmCtl.size;
    [...T.llmCtl].forEach(c => c.abort());   // 切换角色时 llmAbortAll 做的事
    R.cancel = await pr; R.left2 = T.llmCtl.size;
    // 失败后能恢复：下一次正常返回
    window.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: '恢复了' } }] }), { headers: { 'content-type': 'application/json' } });
    R.after = await T.llm('s', 'u');
    delete window.__ppTimeout; window.fetch = f0; window.__ppMock = mock; Object.assign(S.api, api0);
    return R;
  });
  try { ok(/生成超时/.test(to.t) && to.ms < 2000 && to.aborted.length >= 1, `超时：${to.ms}ms 报超时，并且真的中止了请求（abort 次数 ${to.aborted.length}）`); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(to.left1 === 0 && to.mid === 1 && to.left2 === 0, '请求结束后 AbortController 被释放（进行中 1 个，结束后 0 个）'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(to.cancel === '请求已取消', '取消：中止后得到「请求已取消」，不会卡住'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(to.after === '恢复了', '失败 / 取消后下一次请求正常'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 多角色消息归属 ---------- */
  const ids = await ev(() => { const D = window.PickPhone._D(); const u = D.contacts.find(c => c.isUser); const z = D.contacts.find(c => c.name === '老周'); return { u: u.id, uname: u.name, z: z.id }; });
  const attr = await p.evaluate(async ids => {
    const T = window.PickPhone._t(); const D = window.PickPhone._D(); const R = {};
    const c = T.findChat(ids.z) || D.contacts.find(x => x.id === ids.z);
    c.log = c.log && c.log.length ? c.log : [{ t: 'msg', me: true, from: '我', k: 'text', text: '在吗' }];
    const mock = window.__ppMock; let reply = '';
    window.__ppMock = async (s, u, o) => /接下来的回复/.test(u) ? reply : mock(s, u, o);
    const go = async txt => { reply = txt; const n = c.log.length; try { const r = await T.genReply(c, ''); return { r: r.map(x => x.from + '：' + x.text), skipped: r.skipped || [], added: c.log.slice(n).filter(x => x.t === 'msg').map(x => x.from + '：' + x.text) }; } catch (e) { return { err: e.message, raw: e.raw, added: c.log.slice(n).length }; } };
    R.other = await go(`老周：收到\n${ids.uname}：我替他回一句`);          // 写成了别的联系人（你本人）
    R.alias = await go('周哥：报告放你桌上了');                         // 名字写错了（谁都对不上）
    R.plain = await go('好的，以下是老周的回复：\n报告放桌上了\n（喝茶）你先看');   // 整段没写说话人 + 说明文字
    R.me = await go('我：在的\n我：你说');                              // 写成了“我”
    R.fence = await go('```\n#时间 今天 10:02\n老周：[引用:在吗]在，怎么了\n老周：[表情包]敬礼\n```');
    window.__ppMock = mock;
    return R;
  }, ids);
  try { ok(attr.other.r.length === 1 && attr.other.r[0] === '老周：收到' && attr.other.skipped.includes(ids.uname), '归属：写成别的联系人的消息不算老周的（并记录下来提示）'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(attr.alias.r.length === 1 && attr.alias.r[0] === '老周：报告放你桌上了', '归属：谁都对不上的名字（写错名）仍算对方，说话人改成老周'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(attr.plain.r && attr.plain.r.join('|') === '老周：报告放桌上了|老周：你先看', '强制回复：整段没写说话人时才算对方，「好的，以下是…」说明文字不当消息 → ' + JSON.stringify(attr.plain.r)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(attr.me.err && /说话人写成了“我”/.test(attr.me.err) && /模型回的是：我：在的/.test(attr.me.err) && attr.me.added === 0, '写成“我”的回复不强行算成对方的，报错里有模型原文 → ' + (attr.me.err || '')); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(attr.fence.r && attr.fence.r.length === 2, '回复被 ``` 包住、带 #时间 行也能解析'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  // 群聊：多人发言各归各的
  const grp = await ev(async () => {
    const T = window.PickPhone._t(); const D = window.PickPhone._D(); const g = (D.groups || [])[0]; if (!g) return null;
    g.log = g.log || []; g.log.push({ t: 'msg', me: true, from: '我', k: 'text', text: '大家好' });
    const r = await T.genReply(g, ''); return r.map(x => x.from);
  });
  try { ok(grp && grp.join(',') === '老周,小李', '群聊：多个说话人各自归属不变 → ' + JSON.stringify(grp)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 连续请求：同一个聊天只发一次请求 ---------- */
  await H.openChat(ids.z);
  const rapid = await ev(() => window.__replies.length);
  await H.sendTxt('连发第一条'); await p.waitForTimeout(150); await H.sendTxt('连发第二条'); await p.waitForTimeout(150);
  await p.evaluate(() => { const b = document.querySelector('.pp-push.pp-in:last-child .pp-ci-reply'); b.click(); b.click(); b.click(); });
  const lastIsReply = () => p.waitForFunction(() => { const c = window.PickPhone._D().contacts.find(x => x.name === '老周'); const l = c.log[c.log.length - 1]; return l && l.t === 'msg' && !l.me && !window.PickPhone._t().busy.has('reply:' + c.id); }, null, { timeout: 10000 }).then(() => true, () => false);
  await lastIsReply(); await p.waitForTimeout(300);
  const rr = await p.evaluate(n0 => { const D = window.PickPhone._D(); const c = D.contacts.find(x => x.name === '老周'); const tail = c.log.filter(x => x.t === 'msg').slice(-3).map(x => (x.me ? '我' : x.from) + '：' + x.text); return { calls: window.__replies.length - n0, tail }; }, rapid);
  try { ok(rr.calls === 1, '连续点三次「回复」只发一次请求'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(rr.tail[0] === '我：连发第一条' && rr.tail[1] === '我：连发第二条' && rr.tail[2].indexOf('老周：') === 0, '连发两条后回复，顺序正确 → ' + JSON.stringify(rr.tail)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 连续发送 + 重回：失败时不丢新发的消息 ---------- */
  await p.evaluate(() => { window.__rrFail = 1; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/接下来的回复/.test(u) && window.__rrFail) { await new Promise(r => setTimeout(r, 1200)); window.__rrFail = 0; throw new Error('模拟网络错误'); } return m(s, u, o); }; });
  const before = await ev(() => { const c = window.PickPhone._D().contacts.find(x => x.name === '老周'); return c.log.filter(x => x.t === 'msg').map(x => x.text); });
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child')._reroll());
  await p.waitForTimeout(300);
  await H.sendTxt('重回时插进来的消息');
  await p.waitForFunction(() => !window.PickPhone._t().busy.has('reply:' + window.PickPhone._D().contacts.find(x => x.name === '老周').id), null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(200);
  const after = await ev(() => { const c = window.PickPhone._D().contacts.find(x => x.name === '老周'); return c.log.filter(x => x.t === 'msg').map(x => x.text); });
  try { ok(JSON.stringify(after.slice(0, before.length)) === JSON.stringify(before) && after[after.length - 1] === '重回时插进来的消息', '重回失败：原来的回复恢复，重回期间新发的消息也在 → 末尾 ' + JSON.stringify(after.slice(-3))); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  // 重回成功
  await H.sendTxt('再来一条'); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child .pp-ci-reply').click()); await lastIsReply(); await p.waitForTimeout(200);
  const n1 = await ev(() => window.__replies.length);
  await p.evaluate(() => document.querySelector('.pp-push.pp-in:last-child')._reroll()); await p.waitForTimeout(300); await lastIsReply();
  const ok2 = await p.evaluate(n1 => { const c = window.PickPhone._D().contacts.find(x => x.name === '老周'); const m = c.log.filter(x => x.t === 'msg'); return { calls: window.__replies.length - n1, last: m.slice(-2).map(x => (x.me ? '我' : x.from) + '：' + x.text), vers: c.rr && c.rr.vers.length }; }, n1);
  try { ok(ok2.calls === 1 && ok2.last[0] === '我：再来一条' && /^老周：/.test(ok2.last[1]) && ok2.vers === 2, '重回成功：只换掉那批回复，保留两个版本 → ' + JSON.stringify(ok2)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 生成路径：生成聊天记录 / 续写 / 剧情线生成，用真实格式的模型回复 ---------- */
  const gen = await ev(async () => {
    const T = window.PickPhone._t(); const D = window.PickPhone._D(); const R = {};
    const c = D.contacts.find(x => x.name === '妈'); const mock = window.__ppMock; let reply = '';
    window.__ppMock = async (s, u, o) => /线上聊天记录/.test(u) ? (await new Promise(r => setTimeout(r, 400)), reply) : mock(s, u, o);
    reply = '好的，下面是聊天记录：\n```\n#时间 昨天 23:41\n妈：睡了没\n我：还没\n#时间：3月2日 晚上9:14\n妈：周末回家吃饭吗\n我：看情况\n—— 今天 08:30 ——\n妈：[图片]刚做好的红烧肉\n```\n以上就是全部内容。';
    c.log = [];
    const p1 = T.genChat(c, false);
    await new Promise(r => setTimeout(r, 100)); c.log.push({ t: 'msg', me: true, from: '我', k: 'text', text: '生成途中发的', u: 1 });   // 生成途中你发了一条
    await p1;
    R.first = c.log.map(x => x.t === 'time' ? '#' + x.text : (x.me ? '我' : x.from) + '：' + (x.k === 'img' ? '[图]' : '') + x.text);
    reply = '#时间 今天 12:00\n妈：吃饭了吗\n我：吃了';
    await T.genChat(c, true); R.more = c.log.slice(-3).map(x => x.t === 'time' ? '#' + x.text : x.text);
    reply = '这次只回了一句解释，没有聊天记录。';
    try { await T.genChat(c, true); R.err = 'no'; } catch (e) { R.err = e.message; }
    window.__ppMock = mock;
    return R;
  });
  try { ok(gen.first.length === 9 && gen.first[0] === '#昨天 23:41' && gen.first[3] === '#3月2日 晚上9:14' && gen.first[6] === '#今天 08:30' && gen.first[7] === '妈：[图]刚做好的红烧肉', '生成聊天记录：代码块 + 前后说明 + 三种 #时间 写法都解析 → ' + JSON.stringify(gen.first)); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(gen.first[8] === '我：生成途中发的', '生成聊天记录：生成途中你发的消息接在后面，不被整段替换掉'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(gen.more.join('|') === '#今天 12:00|吃饭了吗|吃了', '续写生成：接在后面'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(/没有生成出聊天记录.*模型回的是/.test(gen.err), '没解析出来时报错带模型原文'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  /* ---------- 剧情线隔离 ---------- */
  const line = await ev(async () => {
    const T = window.PickPhone._t(); const D = window.PickPhone._D(); const R = {};
    const c = D.contacts.find(x => x.name === '老周');
    const ls = T.lineInit(c); if (!ls.find(l => l.id === 'L2')) ls.push({ id: 'L2', name: '支线测试', rel: '', snap: null, blank: true });
    const mainLog = c.log.slice(); const mock = window.__ppMock;
    // 1) 回复生成途中切换剧情线：被拦下（提示等生成完）
    window.__ppMock = async (s, u, o) => /接下来的回复/.test(u) ? (await new Promise(r => setTimeout(r, 600)), '老周：主线的回复') : mock(s, u, o);
    const pr = T.busy.has('reply:' + c.id) ? null : (() => { const k = 'reply:' + c.id; const pp = T.genReply(c, ''); T.busy.set(k, pp); pp.finally(() => T.busy.delete(k)).catch(() => {}); return pp; })();
    await new Promise(r => setTimeout(r, 100));
    R.blocked = T.lineSwitch(c, 'L2') === false && c.line !== 'L2';
    await pr.catch(() => {});
    // 2) 绕过拦截直接切线（比如后台任务没登记）：回复不写进新线
    const pr2 = T.genReply(c, '').then(() => 'ok', e => e.message);
    await new Promise(r => setTimeout(r, 100));
    R.sw = T.lineSwitch(c, 'L2'); R.l2log = (c.log || []).length;
    R.r2 = await pr2; R.l2after = (c.log || []).length;
    // 3) 后台总结途中切回主线：总结不写进主线
    c.log = []; for (let i = 0; i < 4; i++) c.log.push({ t: 'msg', me: i % 2 === 0, from: i % 2 ? '老周' : '我', k: 'text', text: '支线消息' + i });
    window.__ppMock = async (s, u, o) => /总结/.test(s) ? (await new Promise(r => setTimeout(r, 600)), '支线的总结') : mock(s, u, o);
    const ps = T.summarize(c, false);
    await new Promise(r => setTimeout(r, 100));
    R.back = T.lineSwitch(c, 'main');
    R.sum = await ps; R.mainSums = (c.sums || []).length;
    R.l2snap = (c.lines.find(l => l.id === 'L2').snap || {}).c || {};
    R.l2sums = (R.l2snap.sums || []).length; R.l2msgs = (R.l2snap.log || []).filter(x => /支线消息/.test(x.text)).length;
    R.mainHasBranch = c.log.some(x => /支线消息/.test(x.text || ''));
    window.__ppMock = mock;
    return R;
  });
  try { ok(line.blocked, '剧情线：回复生成途中不能切换（提示等生成完）'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(line.sw === true && line.r2 === '已切换剧情线，这次生成的内容已丢弃' && line.l2after === line.l2log, '剧情线：绕过拦截切了线，旧线的回复也不会写进新线'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(line.back === true && line.sum === false && line.mainSums === 0 && line.l2sums === 0, '剧情线：总结途中切线，总结不写进任何一条线'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  try { ok(line.l2msgs === 4 && !line.mainHasBranch, '剧情线：两条线的聊天记录互不混入'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }

  H.errs.length && console.log('页面报错', H.errs);
  try { ok(!H.errs.length, '无页面报错'); } catch (e) { ok(false, '（这一项出错：' + e.message + '）'); }
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
