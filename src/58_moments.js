/* ---------------- 1.4.3 朋友圈互动更真实 ---------------- */
// 点赞 / 评论不再一发出来就全部出现：每个人在发布后不同的时间陆续来（一次生成，按时间慢慢显示，不额外调用 API）；
// 你可以点别人的评论回复TA，TA会回你（只在你回复时才生成一次）；别人给你的动态点赞、评论、回复你时，通知栏会提醒。
const MO_REAL = `【让互动像真的一样】
- 不是每个人都会互动：大约一半的人点赞，其中只有一部分会评论；关系越近越可能评论、回得越快。
- 每条评论都要符合这个人的身份、性格和关系：长辈爱叮嘱操心，好友会损两句、开玩笑、接梗，同事客气或八卦，暧昧的人说得含蓄……
- 评论长短不一（2-30 字），可以只发一个表情、可以有错别字和网络用语、可以提问、可以说点只有他们俩懂的事；
- 不要千篇一律的夸奖（“好好看”“羡慕”“太棒了”“好美”），几条评论不能是一个意思，不要每条都带感叹号；
- 评论区要有来有回：可以有人回复别人的评论（to 写被回复的人）。`;
// 一条互动在发布后第几分钟出现：模型给的分钟数为准（最多 3 小时）；没给就按先后顺序排开
function moDelay(min, i, kind) {
    const m = Number(min);
    const base = Number.isFinite(m) && m >= 0 ? Math.min(m, 180) : (kind === 'like' ? [0.2, 1, 3, 6, 12, 25, 40][i] || 50 + i * 10 : [0.3, 3, 9, 20, 45, 80][i] || 90 + i * 15);
    return Math.round((Math.max(4e3, base * 60e3) + Math.random() * 15e3) / (window.__ppMoSpeed || 1));   // 最快也要几秒钟（有人正好在刷朋友圈）
}
// 模型输出 → { likes, likeAt, comments }（likes 兼容旧格式：名字数组）
function moFx(post, j, okN, opt) {
    opt = opt || {};
    const t0 = opt.t0 || Date.now();
    const likes = [], likeAt = Object.assign({}, post.likeAt || {});
    ((j && j.likes) || []).forEach((x, i) => {
        const n = stripNarr(typeof x === 'string' ? x : (x && (x.name || x.from)) || '');
        if (!n || !okN(n) || likes.includes(n) || (post.likes || []).includes(n)) return;
        likes.push(n); likeAt[n] = t0 + moDelay(x && x.min, i, 'like');
    });
    const seen = new Set((post.comments || []).map(c => c.from + '|' + c.text));
    let cs = ((j && j.comments) || []).map((c, i) => {
        const from = stripNarr(c && c.from), to = stripNarr((c && c.to) || '');
        const o = natFixTr({ from, to, text: natNorm(c && c.text), tr: c && c.tr }, from === (curChar() || {}).name ? '我' : from);
        return { ...o, text: stripNarr(o.text), _min: c && c.min, _i: i };
    }).filter(c => c.from && c.text && okN(c.from) && !seen.has(c.from + '|' + c.text) && !(seen.add(c.from + '|' + c.text) && false));
    // 回复一定比被回复的那条晚
    let last = {};
    cs = cs.map((c, i) => { let at = t0 + moDelay(c._min, i, 'cmt'); if (c.to && last[c.to]) at = Math.max(at, last[c.to] + 30e3 + Math.random() * 90e3); last[c.from] = Math.max(last[c.from] || 0, at); const o = { ...c, at }; delete o._min; delete o._i; return o; });
    cs.sort((a, b) => a.at - b.at);
    if (opt.past) { cs.forEach(c => { delete c.at; }); return { likes, likeAt: post.likeAt, comments: cs }; }
    return { likes, likeAt, comments: cs };
}
function moNow() { return Date.now(); }
function moLikes(m) { const at = m.likeAt || {}; const now = moNow(); return (m.likes || []).filter(n => !at[n] || at[n] <= now).sort((a, b) => (at[a] || 0) - (at[b] || 0)); }
function moComments(m) { const now = moNow(); return (m.comments || []).filter(c => !c.at || c.at <= now); }
// 还有没出现的互动：最近的那个什么时候出现
function moNext(list) {
    const now = moNow(); let t = Infinity;
    (list || D.moments || []).forEach(m => { Object.values(m.likeAt || {}).forEach(v => { if (v > now) t = Math.min(t, v); }); (m.comments || []).forEach(c => { if (c.at && c.at > now) t = Math.min(t, c.at); }); });
    return t;
}
// 别人在你的动态下点赞 / 评论、或回复你：到时间了就进通知栏（不调用 API）
function moTick() {
    if (!D || !Array.isArray(D.moments)) return 0;
    const me = ownerName(); const ch = curChar() || {}; const now = moNow();
    const fresh = [];
    D.moments.forEach(m => {
        const mine = m.mine || m.author === ch.name || m.author === '我';
        const seen = m.seenAt || m.at || 0;
        if (mine) Object.entries(m.likeAt || {}).forEach(([n, t]) => { if (t > seen && t <= now && n !== me && (m.likes || []).includes(n)) fresh.push({ who: n, t, txt: '赞了你的朋友圈' }); });
        (m.comments || []).forEach(c => { if (!c.at || c.at <= seen || c.at > now || c.from === me) return; if (mine || c.to === me) fresh.push({ who: c.from, t: c.at, txt: (c.to === me ? '回复了你：' : '评论了你：') + c.text }); });
        if (fresh.length || mine || (m.comments || []).some(c => c.to === me)) m.seenAt = Math.max(seen, now);
    });
    if (!fresh.length) return 0;
    const top = stack.length && stack[stack.length - 1].el;
    if (top && top._moDraw && root && !root.classList.contains('pp-hidden')) { saveData(); return 0; }   // 正看着朋友圈：不用再弹通知
    fresh.sort((a, b) => a.t - b.t);
    const l = fresh[fresh.length - 1]; const p = personByName(l.who);
    D.moNew = true; saveData();
    try { ppNotify({ cid: p && p.id ? p.id : '', kind: 'mo', title: '朋友圈', text: `${dnName(l.who)} ${l.txt}`, n: fresh.length, mute: !!(p && isMuted(p)) }); } catch (e) { /* ignore */ }
    try { const r = root && root.querySelector('.pp-drow[data-k=moments]'); if (r && !r.querySelector('.pp-dot')) r.insertAdjacentHTML('beforeend', '<em class="pp-dot"></em>'); } catch (e) { /* ignore */ }
    return fresh.length;
}
let moTickT = 0;
function moSchedule() {
    clearTimeout(moTickT);
    const t = moNext(); if (!Number.isFinite(t)) return;
    moTickT = setTimeout(() => { try { moTick(); stack.forEach(e => { if (e.el._moDraw) try { e.el._moDraw(true); } catch (er) { /* ignore */ } }); } catch (e) { /* ignore */ } moSchedule(); }, Math.min(Math.max(1000, t - moNow() + 200), 2147483000));
}
// 你回复了某人的评论 / 评论了别人的动态：对方回你一句（只在你回复时生成一次）
function moReplyTarget(m, c) {
    const me = ownerName(); const ch = curChar() || {};
    const authorIsMe = m.mine || m.author === ch.name || m.author === '我';
    const who = c.to || (authorIsMe ? '' : m.author);
    if (!who || who === me || who === ch.name) return null;
    const p = personByName(who);
    if (!p || p.owner || !aiSpeaker(p) || isBlocked(p)) return null;
    return p;
}
async function genMoReply(m, mine, p) {
    const ch = curChar() || { name: 'TA' }; const me = ownerName();
    const thread = moComments(m).slice(-8).map(c => `${c.from}${c.to ? '回复' + c.to : ''}：${c.text}`).join('\n');
    const j = await llmJSON(baseSystem(p), `【朋友圈回复】${m.author === ch.name || m.mine ? `「${ch.name}」` : `「${m.author}」`}的朋友圈：“${m.text}”${m.image ? '（配图：' + m.image + '）' : ''}
评论区：
${thread || '（暂无）'}
「${me}」刚刚${mine.to ? '回复' + mine.to : '评论'}说：“${mine.text}”。
写出「${p.name}」看到后在评论区回「${me}」的一句话：像TA本人在朋友圈评论区随手回的，口语、简短（2-30 字），符合TA的性格和你们的关系，接得上「${me}」说的话，不要客套话，不要动作描写。
${(() => { const r = natJSONRule([p.name]); return r ? r + '\n' : ''; })()}JSON：{"text":"回复内容"}`, 300, modelOf(p));
    const o = natFixTr({ from: p.name, to: me, text: natNorm((j && j.text) || ''), tr: j && j.tr }, p.name);
    const text = stripNarr(o.text);
    if (!text) throw new Error('对方没有回复');
    const r = { from: p.name, to: me, text, ...(o.tr ? { tr: o.tr } : {}), at: Date.now() + Math.round((15e3 + Math.random() * 75e3) / (window.__ppMoSpeed || 1)) };
    m.comments = m.comments || []; m.comments.push(r); saveData(); moSchedule();
    return r;
}
