/* ---------------- 每个角色一部手机的数据 ---------------- */
let D = null;          // 当前手机的数据
let DKEY = '';
function blankData(ch) {
    return {
        v: 1, owner: ch ? ch.name : 'TA',
        contacts: null, groups: null,   // null = 还没生成
        world: {},                      // personId -> { card -> items }
        moments: null, forum: [], space: {}, posts: [], extra: [],
        profile: { nick: '', gender: '无', intro: '', avatar: '' },
        coins: 6, checkin: { days: 0, last: '' }, chatBg: '', fontBig: false, showMyAvatar: false,
        createdAt: Date.now(),
    };
}
// 1.8.8 同一个手机同时只读一次；读的途中换了角色就读新角色的；读不出来（存储卡住）不再当成空手机，免得空数据盖掉原来的记录
const loadQ = new Map();
async function loadData() {
    const ch = curChar();
    const key = 'phone:' + (ch ? ch.key : '_none');
    if (D && DKEY === key) return D;
    let p = loadQ.get(key);
    if (!p) { p = KV.read(key); loadQ.set(key, p); const clr = () => { if (loadQ.get(key) === p) loadQ.delete(key); }; p.then(clr, clr); }
    const r = await p;
    if (D && DKEY === key) return D;
    { const c2 = curChar(); const k2 = 'phone:' + (c2 ? c2.key : '_none'); if (k2 !== key) return loadData(); }
    if (!r.ok) throw new Error('读取手机数据超时（浏览器存储卡住了）。为了不用空白数据盖掉原来的聊天记录，这次没有打开手机，请稍后再试');
    let d = r.v;
    if (!d || typeof d !== 'object') d = blankData(ch);
    const b = blankData(ch);
    for (const k in b) if (d[k] === undefined) d[k] = b[k];
    try { for (const c of [...(d.contacts || []), ...(d.groups || []), ...(d.extra || [])]) if (c && Array.isArray(c.log)) c.log = fixLog(c.log); } catch (e) { /* ignore */ }   // 1.5.5 旧消息清理
    D = d; DKEY = key;
    return D;
}
let saveT = 0;
// 1.8.8 每个手机各自排队写：切换角色 / 账号时上一部手机还没写进去的改动不会被挤掉
const saveQ = new Map();
function saveData() { clearTimeout(saveT); if (D && DKEY) saveQ.set(DKEY, D); saveT = setTimeout(flushData, 250); }
// 立刻写入（切到后台 / 页面被系统回收前，低内存 WebView 会直接重载页面）
function flushData(unload) {
    clearTimeout(saveT); const q = [...saveQ]; saveQ.clear();
    for (const [k, d] of q) {
        if (!k || !d) continue;
        let js, v; try { js = JSON.stringify(d); v = JSON.parse(js); } catch (e) { try { console.warn('[捡手机] 数据无法保存', e); } catch (x) { /* ignore */ } continue; }
        KV.set(k, v);
        if (unload === true) KV.unloadCopy(k, js);
    }
}
try { window.addEventListener('pagehide', () => flushData(true)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushData(); }); } catch (e) { /* ignore */ }
function uid() { return Math.random().toString(36).slice(2, 10); }
function ownerName() { return (D && D.profile && D.profile.nick) || (curChar() || {}).name || 'TA'; }
function ownerAvatar() { return (D && D.profile && D.profile.avatar) || (curChar() || {}).avatar || ''; }
function ownerId() { return String(10000000 + (hash((curChar() || {}).key || 'x') % 89999999)); }
function personById(id) {
    if (id === 'owner') { const ch = curChar() || {}; return { id: 'owner', name: ch.name || 'TA', avatar: ownerAvatar(), relation: '手机的主人', intro: clip(ch.desc, 60), gender: '', owner: true }; }
    return (D.contacts || []).find(c => c.id === id) || (D.extra || []).find(c => c.id === id) || null;
}
function allPeople() { return [personById('owner'), ...(D.contacts || []), ...(D.extra || [])]; }
function personByName(n) { n = String(n || '').trim(); return allPeople().find(p => p.name === n) || null; }

/* ---------------- 生成器 ---------------- */
const busy = new Map();
// 同一项正在生成时，后来的调用等同一个结果（不再直接返回空）
function once(key, fn) {
    if (busy.has(key)) return busy.get(key);
    const p = (async () => { try { return await fn(); } finally { busy.delete(key); } })();
    busy.set(key, p);
    return p;
}
// 1.8.8 生成途中切换了剧情线 / 角色：结果不写进切过去的那条线
function lineGuard(c) { const l0 = c ? c.line : undefined, k0 = DKEY; return () => !!c && DKEY === k0 && c.line === l0; }
const LINE_GONE = '已切换剧情线，这次生成的内容已丢弃';
// 1.8.8 私聊里说话人的归属：对方的名字 / 备注（你本人那条还有你的真名）= 对方；写成了别的联系人 = 不是对方（不显示，提示出来）；
// 谁都对不上的名字（多半是模型把对方的名字写错了）= 对方
function replyWho(c, who) {
    const n = String(who || '').trim(); if (!c || c.group || !n) return 'unknown';
    const al = [c.name, remarkOf(c)]; if (c.isUser) { try { al.push(userName(), realUserName()); } catch (e) { /* ignore */ } }
    if (al.filter(Boolean).includes(n)) return 'them';
    const others = [];
    try { [...(D.contacts || []), ...(D.extra || [])].forEach(p => { if (p && p !== c && p.id !== c.id && !p.group) others.push(p.name, remarkOf(p)); }); } catch (e) { /* ignore */ }
    if (!c.isUser) { try { others.push(realUserName()); } catch (e) { /* ignore */ } }
    return others.filter(Boolean).includes(n) ? 'other' : 'unknown';
}
function replyAttr(c, log, skipped) {
    if (!c || c.group) return log;
    return log.filter(x => {
        if (!x || x.t !== 'msg' || x.me) return true;
        const w = replyWho(c, x.from);
        if (w === 'other') { skipped.push(x.from); return false; }
        if (w === 'unknown') x.from = c.name;
        return true;
    });
}
function normTime(t) { t = String(t || '').trim(); return t.length > 10 ? t.slice(0, 10) : t; }

async function genContacts() {
    const s = S(); const ch = curChar() || { name: 'TA' }; const u = curUser();
    const j = await llmJSON(baseSystem(), `请列出「${ch.name}」手机聊天 App 里的联系人和群聊。
要求：
- 联系人 ${s.nContacts} 个，必须包含「${u.name}」本人（isUser 设为 true，name 用「${ch.name}」给TA存的备注名，要符合两人关系）；其余是人设和剧情里出现过的人，不够再补充符合人设的人（家人、朋友、同事、对头、外卖小哥等）。
- 群聊 ${s.nGroups} 个，每个群 3-8 个成员（不含「${ch.name}」本人），成员名可以和联系人重名。
- 按最近聊天时间从新到旧排序。
JSON 格式：
{"contacts":[{"name":"备注名","isUser":false,"gender":"男或女","relation":"和${ch.name}的关系","intro":"一句话介绍，30字内","last":"最后一条消息的文字","time":"MM-DD 或 昨天 或 HH:mm","native":"TA的母语：人设里明确是外国人才写外语（如 韩语 / 日语 / 英语），否则写 中文"}],
"groups":[{"name":"群名","members":["成员名"],"admins":["管理员名，可以为空"],"last":"某人：最后一条消息","time":"MM-DD"}]}`, 2500);
    const cs = (Array.isArray(j.contacts) ? j.contacts : []).filter(x => x && x.name).map(x => ({
        id: uid(), name: clip(stripNarr(x.name), 12) || '联系人', isUser: !!x.isUser, gender: /女/.test(x.gender) ? '女' : /男/.test(x.gender) ? '男' : '',
        relation: stripNarr(x.relation || ''), intro: stripNarr(x.intro || ''), last: stripNarr(x.last || '').replace(/\s*(\|{2,}|｜{2,}).*$/, ''), time: normTime(x.time), log: null, _nat: x.native,
    }));
    cs.forEach(c => { natFromGen(c, c._nat); delete c._nat; });
    if (!cs.some(c => c.isUser)) cs.unshift({ id: uid(), name: u.name, isUser: true, gender: '', relation: '', intro: '', last: '', time: '', log: null });
    const gs = (Array.isArray(j.groups) ? j.groups : []).filter(x => x && x.name).map(x => ({
        id: uid(), group: true, name: clip(stripNarr(x.name), 16), members: (Array.isArray(x.members) ? x.members : []).map(m => clip(stripNarr(m), 10)).filter(Boolean).slice(0, 12),
        last: stripNarr(x.last || ''), time: normTime(x.time), log: null,
    })).map(g => gFromGen(g, j.groups.find(x => x && clip(stripNarr(x.name), 16) === g.name), ch));
    // 1.4.3 重新生成联系人时保留下来的（有聊天记录的）人和群放在最前面，新生成的同名的不要
    const keep = D.keepChats; delete D.keepChats;
    if (keep && (keep.c.length || keep.g.length)) {
        const kn = new Set(keep.c.map(c => c.name)), gn = new Set(keep.g.map(g => g.name));
        const kUser = keep.c.some(c => c.isUser);
        D.contacts = [...keep.c, ...cs.filter(c => !kn.has(c.name) && !(kUser && c.isUser))]; D.groups = [...keep.g, ...gs.filter(g => !gn.has(g.name))];
    } else { D.contacts = cs; D.groups = gs; }
    saveData();
    return D;
}
async function genOneGroup() {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const j = await llmJSON(baseSystem(), `「${ch.name}」手机里还有一个群聊。已有联系人：${names}。请再给出 1 个新的群聊（不要和已有群重名），3-8 个成员（不含「${ch.name}」）。
JSON：{"name":"群名","members":["成员名"],"admins":["管理员名，可以为空"],"last":"某人：最后一条消息","time":"MM-DD"}`, 800);
    const g = Array.isArray(j) ? j[0] : j;
    if (!g || !g.name) throw new Error('没有生成出群聊');
    const it = { id: uid(), group: true, name: clip(stripNarr(g.name), 16), members: (g.members || []).map(m => clip(stripNarr(m), 10)).filter(Boolean).slice(0, 12), last: stripNarr(g.last || ''), time: normTime(g.time), log: null };
    gFromGen(it, g, ch);
    D.groups = [it, ...(D.groups || [])]; saveData();
    return it;
}
function gFromGen(it, x, ch) {
    x = x || {}; const ms = it.members || [];
    // 1.4.1：群主永远是你（${ch.name}自己）；模型给的管理员仍保留
    it.owner = GME;
    it.admins = (Array.isArray(x.admins) ? x.admins : []).map(a => gKeyOf(clip(stripNarr(a), 10), ch)).filter(a => a !== it.owner && (a === GME || ms.includes(a))).filter((a, i, A) => A.indexOf(a) === i).slice(0, 3);
    it.mute = {}; it.titles = {}; it.ban = []; return it;
}
function chatTarget(c) {
    const ch = curChar() || { name: 'TA' };
    if (c.group) return `群聊「${c.name}」，成员：${ch.name}（就是“我”）、${gMemberLine(c)}。${gPromptNote(c)}说话人写成员名，「${ch.name}」自己的消息说话人写“我”。`;
    const who = c.isUser ? `「${c.name}」（这是${ch.name}给${userName()}的备注，就是${userName()}本人）` : `「${c.name}」（${c.relation || '联系人'}${c.intro ? '，' + c.intro : ''}）`;
    return `「${ch.name}」和${who}的私聊。「${ch.name}」的消息说话人写“我”，对方的消息说话人写“${c.name}”。`;
}
function gActRule(c) { return c.group ? '' : `如果「${c.name}」在聊天里真的决定拉个群（比如说要建个群一起聊），可以单独写一行「${c.name}：[建群:群名|成员1、成员2]」，成员只能从${ownerName()}的联系人里选；只有剧情里确实要建群时才用，不要乱用。\n`; }
function memLog(c) { return (c.log || []).slice(c.memCut || 0); }
async function genChat(c, more) {
    const s = S(); const ch = curChar() || { name: 'TA' };
    if (!Array.isArray(c.log)) c.log = [];
    const g0 = lineGuard(c), log0 = c.log, n0 = c.log.length;   // 1.8.8 生成期间你新发的消息不丢
    const mlog = memLog(c);
    const prev = more && mlog.length ? `\n已有的聊天记录（接着往后写，时间继续向后推进，不要重复）：\n${logToText(mlog.slice(-24), ch.name, c.name)}\n` : '';
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c) || langFallback();
    const t = await llm(baseSystem(c), `写出${chatTarget(c)}
这是手机里的线上聊天记录${more ? '的后续' : ''}，共约 ${s.nMsgs} 条消息，可以跨越几天，用 #时间 行分隔不同时段。${c.group ? '群里大家说话风格各不相同，会@人、接梗、刷屏。' : ''}
${pc ? pc + '\n' : ''}${rr ? rr + '\n' : ''}${c.last && !more ? `最后一条消息大致是：${c.last}\n` : ''}${prev}
可以适当穿插图片、表情包、红包、转账、撤回，但以文字消息为主；不要发语音。
${(() => { const n = storyNote(true); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 3500, modelOf(c));
    if (!g0()) throw new Error(LINE_GONE);
    let log = parseLog(t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) });
    const skipped = []; log = replyAttr(c, log, skipped);   // 1.8.8 私聊里写成别的联系人的消息不算对方的
    if (skipped.length) { try { console.warn('[捡手机] 这些消息的说话人对不上，没有放进聊天：', skipped, t); } catch (e) { /* ignore */ } }
    if (!c.group && !csOf(c).emoji) log = log.filter(x => !(x.t === 'msg' && !x.me && x.k === 'sticker'));
    if (c.group && more) log = gFilter(c, log);
    { const keep = c.log; c.log = more && keep ? keep : []; log = applyTags(c, log); c.log = keep; }
    if (log.filter(x => x.t === 'msg').length < 2) { try { console.warn('[捡手机] 生成聊天记录没解析出消息，模型原文：', t); } catch (e) { /* ignore */ } throw new Error('没有生成出聊天记录，请重试。模型回的是：' + clip(String(t || '').replace(/\s+/g, ' ').trim(), 80)); }
    { const gb = c.gb = (c.gb || 0) + 1; log.forEach(x => { x.g = gb; }); }   // 1.4.3 标记「自动生成的聊天记录」：重新生成时只换这一段，你发过的消息和之前的记录都保留
    const added = !more && Array.isArray(c.log) && c.log === log0 ? c.log.slice(n0) : [];   // 1.8.8 生成期间你新发的消息接在后面，不被整段替换掉
    c.log = more && c.log ? [...c.log, ...log] : log.concat(added);
    c.log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
    if (!more) { delete c.memCut; delete c.sums; delete c.sumUpto; delete c.tsrc; }
    touchChat(c);
    const lastMsg = [...c.log].reverse().find(x => x.t === 'msg');
    if (lastMsg) c.last = (c.group && !lastMsg.me ? lastMsg.from + '：' : '') + previewOf(lastMsg);
    saveData();
    return c;
}
async function genReply(c, text) {
    const ch = curChar() || { name: 'TA' };
    const g0 = lineGuard(c);
    if (c.group && !gSpeakers(c).length) throw new Error('群里其他人都被禁言了，没人能说话');
    const win = !c.group && (D.longMem || {})[c.id] ? 100 : 30;
    const sumT = sumText(c);   // 记忆系统：之前的聊天总结；已经总结过的旧消息只留最后 10 条衔接
    const mlog = (sumT ? (c.log || []).slice(Math.max(c.memCut || 0, (c.sumUpto || 0) - 10)) : memLog(c)).slice(-win);
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, { noMe: true }) || langFallback();
    const lastMe = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    // 1.5.0：“我”可能先连发了几条才让对方回复：这几条一起看，里面每条引用都要回应
    const tail = []; for (let j = (c.log || []).length - 1; j >= 0; j--) { const x = c.log[j]; if (x.t !== 'msg') continue; if (!x.me) break; tail.unshift(x); }
    const qs = tail.filter(x => x.quote && x.quote.text);
    const qRule = (tail.length > 1 ? `“我”连续发了 ${tail.length} 条消息才等回复，请把这几条一起看、一起回应，不要只回最后一条。\n` : '')
        + qs.map(m => { const uq = m.quote; return `【引用】“我”的一条消息引用了${uq.from === ownerName() ? '自己之前说的' : `「${uq.from}」的`}一句话：「${uq.text}」，“我”说的是「${previewOf(m)}」。回复要具体针对被引用的这句话来回应，不要答非所问。\n`; }).join('')
        + `可以引用：如果想专门回应“我”之前的某一条消息，可以在那条回复的冒号后面先写 [引用:那条消息的前几个字] 再写回复，例如「${c.group ? '某成员' : c.name}：[引用:明天几点]八点吧」。偶尔用，不要每条都引用。\n`;
    let t = await llm(baseSystem(c), `${chatTarget(c)}
${pc ? pc + '\n' : ''}${sumT ? `【之前的聊天总结（更早聊过的事，必须记得，不能矛盾）】\n${sumT}\n` : ''}下面是最近的聊天记录。${ch.isMe ? `最后一条“我”的消息是「${ch.name}」本人发的。` : `最后一条“我”的消息其实是捡到手机的${userName()}冒充「${ch.name}」发出的，但${c.group ? '群里的人' : '对方'}不知道，以为是「${ch.name}」本人。`}
${logToText(mlog, ch.name, c.name)}
请写出${c.group ? `群成员（只能是这些人：${gSpeakers(c).join('、')}）` : '「' + c.name + '」'}接下来的回复，1-5 条，只写${c.group ? '群成员' : '对方'}的消息，不要写“我”的消息。
${qRule}${gActRule(c)}${evtRules(c)}${c.group ? '' : callPromptRule(c)}${rr ? rr + '\n' : ''}${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 1200, modelOf(c));
    if (!g0()) throw new Error(LINE_GONE);
    // 1.3.9 拍一拍等：角色可以选择不回应（[无回应]）
    const NR = /\[\s*无回应\s*\]/;
    const ga = gActStrip(t, c); t = ga.text;   // 1.5.9 群操作：建群 / 角色群主设管理员
    const noResp = NR.test(t);
    const full = parseLog(noResp ? String(t).split(/\r?\n/).filter(l => !NR.test(l)).join('\n') : t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) });
    let log = full.filter(x => x.t === 'msg' && !x.me);
    // 1.8.8 归属校验：私聊里写成别的联系人的消息不算对方的（不显示，但会提示）；名字写错的仍算对方
    const skipped = []; log = replyAttr(c, log, skipped);
    // 1.8.7 强制回复 → 1.8.8 只在能确认是对方时才强制：私聊里整段回复都没写说话人（也没有写成“我”的行）才当成对方的消息；
    // 写成“我”/机主的行无法确认是谁说的，不再算到对方头上，报错里给出模型原文
    let why = '';
    if (!log.length && !noResp && !skipped.length && String(t || '').trim() && !c.group) {
        const meN = full.filter(x => x.t === 'msg' && x.me).length;
        const META = /^(好的|好，|嗯，以下|以下|下面是|下面|这是|这里是|注[:：意]|备注[:：]|说明[:：]|提示[:：]|（注|\(注|输出[:：]|回复如下|note\b|sure\b|here\b|ok[,，]|当然)/i;
        const lines = String(t).split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^#\s*时间/.test(l) && !/^[—\-=]{2,}/.test(l) && !NR.test(l) && !/^```/.test(l));
        const NARW = /^(旁白|叙述|系统|narrator|动作|心理|内心|场景|环境)$/i;
        const labOf = l => { const m = l.match(/^([^：:\[\]（）()]{1,18}?)\s*[：:]\s*(\S.*)?$/); return m && m[2] ? m[1].trim() : ''; };   // 「好的，以下是回复：」这种冒号后面没内容的是说明，不算说话人
        const labeled = lines.filter(l => { const w = labOf(l); return w && !NARW.test(w); });
        if (meN) why = '说话人写成了“我”，没法确认是谁说的';
        else if (!labeled.length) {
            const nat = natParseOpt(c); const isNat = !!(nat && nat(c.name, false));
            log = lines.filter(l => !labOf(l) && !META.test(l) && !/[：:]$/.test(l)).map(l => stripNarr(l)).filter(Boolean).slice(0, 5)
                .map(tx => { const x = { t: 'msg', from: c.name, me: false, k: 'text', text: tx }; if (isNat) { const sp = splitNat(tx); if (sp) { x.text = sp[0]; x.tr = sp[1]; } } return x; });
        }
    }
    if (skipped.length) { try { console.warn('[捡手机] 这些回复的说话人对不上，没有显示：', skipped, t); } catch (e) { /* ignore */ } if (!log.length) why = `说话人写成了「${[...new Set(skipped)].join('、')}」，不是「${c.name}」`; }
    log = gFilter(c, log);
    log = applyTags(c, log);
    log.forEach(x => resolveQuote(x, c));
    if (!c.group && !csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
    let wantCall = false;
    if (!c.group) { const cs0 = callTagStrip(log); log = cs0.log; wantCall = cs0.want; }
    if (ga.acts.length) { gActApply(c, ga.acts); if (!log.length) return []; }
    if (!log.length && wantCall) { const r0 = []; r0.call = true; return r0; }   // 只发了 [语音通话]：直接来电
    if (!log.length && (noResp || (lastMe && lastMe.me && lastMe.k === 'pat'))) return [];   // 不理你：不出消息、不报错
    if (!log.length) { try { console.warn('[捡手机] 对方回复没解析出消息，模型原文：', t); } catch (e) { /* ignore */ } const er = new Error('对方没有回复' + (why ? '（' + why + '）' : '') + '。模型回的是：' + clip(String(t || '').replace(/\s+/g, ' ').trim(), 120)); er.raw = t; throw er; }
    const tm = phoneStamp(c);   // 以酒馆最新剧情时间为准，不比上一条早
    log.forEach(x => { x.tm = tm; });
    c.log.push(...log);
    const lastMsg = log[log.length - 1];
    c.last = (c.group ? lastMsg.from + '：' : '') + previewOf(lastMsg);
    c.time = tm; touchChat(c);
    saveData();
    maybeSummarize(c);   // 后台总结，不阻塞聊天
    if (wantCall) log.call = true;
    if (skipped.length) log.skipped = [...new Set(skipped)];
    return log;
}
// 模型写的 [引用:前几个字] → 找到聊天里对应的那条（优先“我”的消息，从新到旧）
function resolveQuote(x, c) {
    const raw = x.qRaw; delete x.qRaw; if (!raw) return;
    const key = raw.replace(/[…\.。！？!?，,\s]+$/g, '').replace(/\s+/g, '');
    const log = (c.log || []).filter(m => m.t === 'msg' && m.k !== 'recall');
    const norm = m => String(previewOf(m) || '').replace(/\s+/g, '');
    const hit = ms => ms.reverse().find(m => key && (norm(m).indexOf(key) === 0)) || ms.find(m => key && norm(m).indexOf(key) >= 0);
    const m = hit(log.filter(m => m.me).slice()) || hit(log.slice());
    // 1.5.0：对不上（比如模型把引用写成了外语）就引用“我”最近的一条，不再把模型写的字当原文
    const lm = log.slice().reverse().find(m => m.me);
    x.quote = m ? quoteOf(m, c) : lm ? quoteOf(lm, c) : { id: '', from: ownerName(), text: raw };
}
function previewOf(x) {
    if (!x) return '';
    if (x.k === 'tf' && x.tfact) return x.tfact === 'ok' ? '[已收款]' : '[已退还]';
    return { call: '[语音通话]', img: '[图片]', voice: '[语音]', sticker: '[表情包]', gift: '[礼物]', hb: '[红包]', tf: '[转账]', loc: '[位置]', recall: '撤回了一条消息', pat: '[拍一拍]', hbget: '[领取红包]' }[x.k] || x.text || '';
}
function nowHM() { return zHM(); }   // 所选地区的现实时间

/* TA的世界 */
const WORLD_CARDS = [
    { k: 'browse', name: '浏览记录', sub: 'TA的浏览记录', fmt: '[{"title":"看过的网页 / 帖子 / 视频 / App页面的标题","site":"所在的网站或App","summary":"这个页面上写了什么，40-80字","time":"时间"}]，8-12 条，像手机浏览器和各个App里的浏览历史（只写点开看过的内容，搜索词放在「搜索记录」里）' },
    { k: 'spend', name: '消费记录', sub: 'TA的账单流水', fmt: '[{"item":"买了什么/付给谁","amount":"-38.00","category":"分类，如 餐饮 / 交通 / 购物 / 转账 / 收入","method":"支付方式，如 零钱 / 银行卡","note":"账单备注或一句话，说明这笔钱的来龙去脉","time":"时间"}]，8-12 条，金额带正负号' },
    { k: 'loc', name: '位置', sub: 'TA最近的足迹', fmt: '[{"place":"地点","time":"时间","note":"手机定位备注，10字内","stay":"停留时长，如 2小时","detail":"TA去那里做了什么，一两句"}]，6-10 条' },
    { k: 'note', name: '备忘录', sub: 'TA偷偷记下的关于你', fmt: '[{"title":"备忘录标题","tag":"关于{U} / 生活 / 工作","content":"备忘录正文，{O}自己随手记的，像手机备忘录的样子，可以分行、带清单","time":"时间"}]，5-7 条，全部是{O}本人写给自己看的（我={O}）；其余是{O}自己的生活 / 工作琐事，至少一半是{O}记下的关于{U}的事：{U}的喜好和忌口、生日和纪念日、要给{U}买的东西、{U}随口说过的话——写成{O}的笔记（如「{U}不吃香菜」「下周三{U}生日，礼物还没买」），不是{U}写的，也不要用“你”称呼{U}' },
    { k: 'mail', name: '信箱', sub: 'TA收到的信件', fmt: '[{"from":"发件人","subject":"标题","content":"正文","time":"时间"}]，4-6 封，可以是邮件、短信、通知' },
    { k: 'mood', name: '情绪', sub: 'TA的情绪记录', fmt: '[{"mood":"情绪词","score":0到100的数字,"text":"手机情绪App里记下的一句话","time":"时间"}]，6-8 条' },
    // 1.4.2 新增
    { k: 'diary', name: '日记', sub: 'TA偷偷写下的心事', fmt: '[{"date":"日期，如 12月14日","weather":"天气","title":"这篇日记的标题，可以为空","content":"日记正文，{O}的第一人称（我={O}），120-260字"}]，从今天往前连续 5-7 天、每天一篇；是{O}写的日记，写{O}当天对{U}的真实想法和心情，尤其是聊天里没说出口的话、嘴硬背后的在意，结合当天发生的具体的事' },
    { k: 'search', name: '搜索记录', sub: 'TA都搜过些什么', max: 3400, fmt: '[{"query":"{O}在搜索框里输入的原话","app":"在哪搜的（浏览器 / 某个App / 地图等）","time":"时间","results":[{"title":"搜索结果标题","site":"来源网站","snippet":"摘要，30-50字"}]}]，10-12 条，像真实的搜索历史，口语化、可以有错别字和连续改搜的痕迹，其中几条和{U}有关（如 怎么哄生气的人 / 送什么礼物）；每条带 2-3 个搜索结果' },
    { k: 'cart', name: '购物车', sub: '想买还没下单的', fmt: '[{"item":"商品名（带规格）","price":"¥199.00","shop":"店铺名","note":"一句话：为什么加购 / 犹豫什么 / 打算送谁","time":"加入时间"}]，5-8 件' },
    { k: 'takeout', name: '外卖订单', sub: 'TA最近点的外卖', fmt: '[{"shop":"店名","items":"菜品×数量，用顿号隔开","amount":"¥38.50","status":"已送达 / 已取消 / 配送中","note":"订单备注，如 不要香菜，没有就空","addr":"送到哪里，如 公司前台 / 家","time":"下单时间"}]，5-8 单，可以有一两单是点给{U}的' },
    { k: 'calls', name: '通话记录', sub: 'TA和谁打过电话', fmt: '[{"name":"联系人备注名（陌生号码就写号码）","type":"呼入 / 呼出 / 未接","duration":"通话时长，如 3分12秒，未接写空","note":"一句话：大概聊了什么 / 为什么没接","time":"时间"}]，8-12 条' },
    { k: 'steps', name: '运动步数', sub: 'TA最近一周的步数', fmt: '[{"date":"日期，如 12-14","steps":步数数字,"km":"公里数，如 5.6","note":"这天走这么多 / 这么少的原因，一句话"}]，最近 7 天' },
    { k: 'music', name: '音乐歌单', sub: 'TA最近在听的歌', fmt: '[{"playlist":"所在歌单名","song":"歌名","artist":"歌手","note":"TA听这首歌的原因或写下的评论，一句话"}]，8-12 首，分属 2-3 个歌单；歌曲要符合TA所在世界（现代世界用真实存在的歌，非现代世界就写这个世界里的曲子）' },
    // 1.6.2 新增
    { k: 'express', name: '快递', sub: 'TA的快递和包裹', fmt: '[{"item":"包裹里是什么","company":"快递公司","no":"运单号","from":"寄件方 / 店铺","status":"已下单 / 运输中 / 派送中 / 待取件 / 已签收","gift":是否是买给{U}的礼物 true/false,"note":"一句话，TA为什么买 / 打算怎么送","time":"最新状态时间","track":[{"time":"时间","text":"物流节点描述"}]}]，5-7 个，其中 1-2 个是给{U}的礼物；track 3-5 个节点，最新的在最前' },
    { k: 'alarm', name: '闹钟/日程', sub: 'TA的闹钟和日程安排', fmt: '[{"type":"闹钟 或 日程","time":"闹钟写 07:30；日程写 日期+时间段，如 12月18日 19:00-21:00","label":"闹钟标签 / 日程标题（课表、加班、和{U}约会等）","repeat":"闹钟的重复，如 工作日 / 每天 / 仅一次；日程写空","on":闹钟是否开着 true/false,"place":"日程地点，闹钟写空","note":"备注，一句话"}]，闹钟 4-6 个，日程 4-6 个' },
    { k: 'draft', name: '草稿箱', sub: 'TA打了没发 / 撤回的话', fmt: '[{"kind":"草稿 或 已撤回","to":"本来要发给谁","text":"完整内容，TA真正想说的话","time":"打字 / 撤回的时间，如 12月14日 23:47","why":"为什么没发出去 / 为什么撤回，一句话"}]，5-7 条，大部分是想发给{U}却没发出去或发了又撤回的话' },
];
function personBrief(p) {
    const ch = curChar() || { name: 'TA' };
    if (!p || p.owner) return `「${ch.name}」本人`;
    return `「${p.name}」（${ch.name}的联系人：${p.relation || ''}${p.intro ? '，' + p.intro : ''}${p.isUser ? '，就是' + userName() + '本人' : ''}${(() => { const t = settingOf(p); return t ? '。设定：' + t : ''; })()}）`;
}
// 1.6.4 TA的世界：手机主人 = 这个人物自己（{O}），{U} = TA最在意的那个人（手机主人页 → 使用者；联系人页 → 手机主人）
function worldOwn(p) { return pName(p); }
function worldTgt(p) { const ch = curChar() || {}; const t = isOwnerP(p) ? userName() : (ch.name || 'TA'); return t === worldOwn(p) ? (isOwnerP(p) ? 'TA在意的人' : userName()) : t; }
function worldFmt(p, def) { return def.fmt.replace(/\{U\}/g, worldTgt(p)).replace(/\{O\}/g, worldOwn(p)); }
// 视角一致性规则（一键生成 / 单项生成 / 刷新 / 情绪日历 / 今日运势共用）
function worldPov(p) {
    const o = worldOwn(p), u = worldTgt(p);
    return `【视角（必须遵守）】这是「${o}」自己的手机，所有内容都是「${o}」本人的：${o}的日记、${o}的备忘录、${o}的搜索、${o}的账单、${o}的足迹……由${o}亲手记下 / 产生，用${o}自己的第一人称口吻（“我”=${o}），符合${o}的性格和说话方式。「${u}」不是作者：提到${u}时写名字或${o}平时对${u}的称呼（第三人称），不要用“你”称呼${u}，不要写成${u}写的或${u}视角的内容；关于${u}的条目是${o}记下的关于${u}的事。别人发给${o}的信件 / 来电，收件人是${o}；草稿箱里是${o}准备发给对方的原话，可以直接对收信人说“你”。所有条目视角统一，不要一会儿是${o}、一会儿是${u}的口吻。`;
}
function worldClean(j) { return (Array.isArray(j) ? j : ((j && (j.items || j.list)) || [])).filter(x => x && typeof x === 'object').map(x => { const o = {}; for (const k in x) o[k] = typeof x[k] === 'string' ? stripNarr(x[k]) : x[k]; return o; }); }
function worldIntro(p) { const pc = personCtx(p); return `${worldPov(p)}\n内容要具体、生活化，能从中看出TA的性格、身份、处境、最近在忙什么、和身边人（尤其是${worldTgt(p)}）的关系，最好藏一些耐人寻味的细节。\n${pc ? pc + '\n' : ''}${fitRule()}\n时间按从近到远排列。`; }
async function genWorld(p, card) {
    const def = WORLD_CARDS.find(x => x.k === card);
    const j = await llmJSON(baseSystem(p), `生成${personBrief(p)}（「${worldOwn(p)}」自己的手机）里的「${def.name}」。${worldIntro(p)}
JSON 数组：${worldFmt(p, def)}`, def.max || 2200, modelOf(p));
    const arr = worldClean(j);
    if (!arr.length) throw new Error('没有生成出内容');
    if (!D.world[p.id]) D.world[p.id] = {};
    D.world[p.id][card] = arr; stampWorld(p, card); saveData();
    return arr;
}
// 1.6.2 一键生成：几张卡片合成一次请求（少调用 API），返回成功的卡片
async function genWorldBatch(p, ks) {
    const defs = ks.map(k => WORLD_CARDS.find(x => x.k === k)).filter(Boolean);
    const j = await llmJSON(baseSystem(p), `一次生成${personBrief(p)}（「${worldOwn(p)}」自己的手机）里的 ${defs.length} 个App内容：${defs.map(d => '「' + d.name + '」').join('、')}。${worldIntro(p)}
各项格式：
${defs.map(d => `"${d.k}"（${d.name}）：${worldFmt(p, d)}`).join('\n')}
JSON 对象：{${defs.map(d => `"${d.k}":[…]`).join(',')}}`, Math.min(7000, defs.reduce((a, d) => a + (d.max || 2000), 0)), modelOf(p));
    const okk = [];
    defs.forEach(d => { const arr = worldClean(j && !Array.isArray(j) ? j[d.k] : null); if (!arr.length) return; if (!D.world[p.id]) D.world[p.id] = {}; D.world[p.id][d.k] = arr; stampWorld(p, d.k); okk.push(d.k); });
    if (okk.length) saveData();
    return okk;
}

/* 朋友圈 */
async function genMoments() {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const j = await llmJSON(baseSystem(), `生成「${ch.name}」手机里朋友圈能看到的 6 条动态：其中 2-3 条是「${ch.name}」自己发的，其余是联系人（${names}）发的。每条带点赞的人和评论（评论是线上文字，可以互相回复）。
${MO_REAL}
${(() => { const r = natJSONRule([ch.name, ...(D.contacts || []).map(c => c.name)].map(n => n === ch.name ? '我' : n)).replace(/「我」/g, `「${ch.name}」`); return r ? r + '\n' : ''; })()}JSON 数组：[{"author":"发布者名字（${ch.name}本人写“${ch.name}”）","text":"正文","image":"配图内容描述，没有配图就写空字符串","time":"MM-DD HH:mm","likes":["点赞人"],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论"}]}]`, 2600);
    const own = a => (a === ch.name ? '我' : a);
    const arr = (Array.isArray(j) ? j : []).filter(x => x && x.author).map(x => natFixTr({ id: uid(), author: stripNarr(x.author), text: natNorm(x.text), tr: x.tr, image: stripNarr(x.image || ''), time: clip(String(x.time || ''), 16).replace(/…$/, ''), likes: (x.likes || []).map(stripNarr).filter(Boolean), comments: (x.comments || []).map(c => natFixTr({ from: stripNarr(c.from), to: stripNarr(c.to || ''), text: natNorm(c.text), tr: c.tr }, own(stripNarr(c.from)))).map(c => ({ ...c, text: stripNarr(c.text) })).filter(c => c.from && c.text) }, own(stripNarr(x.author)))).map(x => ({ ...x, text: stripNarr(x.text) }));
    if (!arr.length) throw new Error('没有生成出朋友圈');
    // 1.4.3 重新生成朋友圈时，你自己发的和人物主动发的动态保留
    const keep = Array.isArray(D.moKeep) ? D.moKeep : []; delete D.moKeep;
    D.moments = [...keep, ...arr]; saveData();
    return arr;
}
async function genMomentReplies(post) {
    const ch = curChar() || { name: 'TA' };
    const allow = visNames(post); if (!allow.length) { post.likes = []; post.comments = []; saveData(); return; }
    const names = allow.join('、');
    const vNote = visNorm(post.vis).m !== 'all' ? `这条朋友圈设置了可见范围（${visText(post.vis)}），只有这些人能看到：${names}。其他人看不到，绝对不要写其他人点赞或评论。\n` : '';
    const me = ownerName();
    // 1.4.3 一次生成全部互动（带出现时间），之后按时间陆续显示；不替动态的主人回复（你自己点评论回复）
    const j = await llmJSON(baseSystem(), `${vNote}${ch.isMe ? `「${ch.name}」发了一条朋友圈：` : `${userName()}用「${ch.name}」的手机发了一条朋友圈（大家以为是${ch.name}发的）：`}
“${post.text}”${post.image ? '（配图：' + post.image + '）' : ''}
写出联系人（只能从这些人里选：${names}）看到后的点赞和评论（评论 2-5 条）。
${MO_REAL}
- 不要写「${ch.name}」/「${me}」本人的回复（TA会自己回）。
- 每个点赞和评论写上它在发布后第几分钟出现（min：0-180 的数字，大多数在 30 分钟内，越亲近越快；回复别人的评论要比那条晚）。
${(() => { const r = natJSONRule((D.contacts || []).map(c => c.name)); return r ? r + '\n' : ''; })()}JSON：{"likes":[{"name":"名字","min":2}],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论","min":5}]}`, 1200);
    const okSet = new Set(allow);
    const fx = moFx(post, j, n => okSet.has(n) && n !== me && n !== ch.name, { t0: post.at || Date.now() });
    post.likes = fx.likes; post.likeAt = fx.likeAt;
    post.comments = [...(post.comments || []).filter(c => c.from === me), ...fx.comments];
    saveData(); moSchedule();
}

/* 论坛体 */
// 1.4.2 多种论坛体：一次生成多种类型、多篇；主角、联系人和世界里的 NPC 都可以发帖 / 回帖
const FORUM_KINDS = [
    ['帖子', '普通讨论帖，楼主分享或讨论一件事'],
    ['八卦', '扒一扒 / 爆料帖，楼主以知情人口吻爆料，楼里有人补料、有人质疑'],
    ['树洞', '匿名倾诉心事，author 写“匿名”，不暴露真名，但字里行间能看出是谁'],
    ['问答', '标题是一个问题，正文补充背景；回复都是回答，其中一条是被采纳的最佳回答（text 开头写【最佳回答】）'],
    ['吐槽', '吐槽身边的人和事，语气冲、有梗'],
    ['CP讨论', '磕这个世界里两个人的CP，列糖点、分析细节，楼里有人嗑有人拆'],
    ['新闻', '新闻通稿体，发布者是这个世界里的媒体 / 官方账号，正文写清时间地点人物，评论区是网友和相关NPC'],
    ['热搜', '热搜词条：title 是词条（可带 #），content 是词条导语，heat 写热度（如 128.6万），回复是热评'],
    ['表白墙', '匿名投稿的表白墙，author 写“表白墙投稿”，正文是投稿内容，楼里有人起哄、有人认领'],
    ['求助', '求助帖，楼主遇到难题求支招，楼里有人出主意、有人歪楼'],
    ['日常', '日常碎碎念 / 生活记录帖，楼主分享今天的小事，楼里闲聊'],
    ['安利', '安利帖，楼主真心推荐一样东西（店、作品、好物、地方），楼里有人种草有人拔草'],
    ['晒图', '晒图帖，正文描述晒出的照片内容（用【图】开头描述画面），楼里夸、酸、追问'],
    ['投票', '投票帖，正文写投票问题和 2-4 个选项（A. B. C.）及当前票数，回复是网友投了哪个和理由'],
    ['吐槽大会', '多人接力吐槽同一个主题的帖子，楼里每层都在玩梗、互相接话，比普通吐槽更热闹'],
    ['同人', '同人创作帖：楼主发一段关于这个世界里角色的同人小段子 / 设定脑洞，楼里催更、嗑、点评'],
    ['寻物', '寻人寻物 / 失物招领帖，楼主描述丢了什么或捡到什么，楼里有人提供线索'],
];
function forumNames() {
    const ch = curChar() || { name: 'TA' };
    const names = [...(D.contacts || []), ...(D.extra || [])].filter(c => c && c.name && !c.isUser).map(c => c.name);
    return { ch, names };
}
// 1.4.6 主要角色：酒馆角色卡上的角色（群聊的所有成员）+ 联系人里同名的角色；登自己号时不含用户本人
function forumMains() {
    const out = []; const add = n => { n = String(n || '').trim(); if (n && !out.includes(n)) out.push(n); };
    let me = '';
    try {
        const ch = curChar() || {}; if (ch.isMe) me = ch.name; else add(ch.name);
        const card = charCard(); if (card) add(card.name);
        const c = ctx(); const chars = Array.isArray(c.characters) ? c.characters : [];
        if (c.groupId && c.groups) { const g = c.groups.find(x => x.id === c.groupId); ((g && g.members) || []).forEach(av => { const o = chars.find(x => x.avatar === av); if (o) add(o.name); }); }
        const stNames = new Set(chars.map(x => x && x.name).filter(Boolean));
        [...(D.contacts || []), ...(D.extra || [])].forEach(p => { if (p && p.name && (p.isUser && ch.isMe || stNames.has(p.name))) add(p.name); });
    } catch (e) { /* ignore */ }
    return out.filter(n => n !== me);
}
function forumCast() { const m = forumMains(); const { names } = forumNames(); return [...new Set([...m, ...names])]; }
function forumWhoRule() {
    const { ch } = forumNames(); const cast = forumCast();
    return `【谁来发帖 / 回帖】手机里的角色（${cast.length ? cast.join('、') : ch.name}）都要经常出场：发帖人经常是这些角色本人（可以用小号/匿名但要看得出是TA），每篇的回帖里也要有几位角色本人出来回复或楼中楼互动，不要整篇都是NPC。此外这个世界里的 NPC——世界书、人设和剧情里出现过的配角、同事、邻居、店主、记者、粉丝、对头等，以及看热闹的匿名网友也可以发帖回帖；每篇的回帖里至少有 2 个已知角色或 NPC 出场，各说各的立场和口吻。回帖用论坛昵称 nick；如果回帖的是角色或 NPC 本人，在 who 里写TA的真名（匿名网友 who 写空字符串）。回复之间可以楼中楼（to 写被回复的昵称）。`;
}
// 1.4.8 论坛双语：外语的标题 / 正文 / 回帖都要有中文翻译（tr 存下来，模型把「原文|||中文」塞进同一字段也拆开）
function fTrPair(t, tr) { t = natNorm(t || ''); tr = tr ? stripNarr(String(tr)) : ''; const sp = splitNat(t); if (sp) { t = sp[0]; tr = tr || sp[1]; } t = stripNarr(t); if (tr && isZh(t)) tr = ''; return [t, tr]; }
function fForeign(t) { t = String(t || ''); return !!t.trim() && !isZh(t) && /[A-Za-z\u00c0-\u024f\u0400-\u04ff\u0590-\u06ff\u0e00-\u0e7f\u3040-\u30ff\uac00-\ud7af]{2,}/.test(t); }
function forumReply(r) { const [text, tr] = fTrPair(r && r.text, r && r.tr); const o = { nick: stripNarr((r && r.nick) || '匿名'), who: stripNarr((r && r.who) || ''), to: stripNarr((r && r.to) || ''), text }; if (tr) o.tr = tr; return o; }
// 1.4.4 外国人物发帖 / 回帖用母语，另给 tr 中文翻译
function forumLangRule(extra) { const { ch, names } = forumNames(); const r = natJSONRule([ch.name, ...names, ...(extra || [])]); return (r ? r.replace('text（正文、评论）', 'title / content / text（标题、正文、回帖）') : langFallback()) + '\n【翻译格式｜必须遵守】每个人用自己的母语写；只要 title / content / text 不是中文（不管谁写的、是不是匿名昵称），就必须带简体中文翻译：标题的翻译写在 "ttr"，正文的翻译写在 "ctr"（翻译完整正文，不是标题），每条回帖的翻译写在该回帖的 "tr"。一条都不能漏；中文的内容不要写翻译字段。\n'; }
function forumPost(j, kind, opt) {
    const [title, ttr0] = fTrPair((j && j.title) || (opt && opt.title) || '无题', j && j.ttr);
    const [content, ctr0] = fTrPair((j && j.content) || (opt && opt.content) || '', j && j.ctr);
    let ttr = ttr0, ctr = ctr0;
    // 模型常把标题的翻译写进 ctr：ctr 比正文短得多、又没有 ttr → 当作标题翻译，正文翻译留给补译
    if (ctr && !ttr && fForeign(title) && content.length > 80 && ctr.length < content.length * 0.25) { ttr = ctr; ctr = ''; }
    return { id: uid(), kind: FORUM_KINDS.some(k => k[0] === kind) ? kind : '帖子', title, author: stripNarr((j && j.author) || (opt && opt.author) || '匿名'), content, heat: stripNarr((j && j.heat) || ''), ...(ttr ? { ttr } : {}), ...(ctr ? { ctr } : {}), replies: ((j && j.replies) || []).map(forumReply).filter(r => r.text), time: nowHM() };
}
async function genForum(opt) {
    const ch = curChar() || { name: 'TA' };
    // 1.4.4 发帖人可选：角色 / 联系人 / NPC / 用户本人（opt.author）；没指定时由 AI 从角色、联系人、NPC 里挑，不再默认是用户
    const auto = !(opt && opt.author);
    const who = auto ? '' : opt.author;
    const kind = opt && opt.kind && FORUM_KINDS.some(k => k[0] === opt.kind) ? opt.kind : '帖子';
    const kd = (FORUM_KINDS.find(k => k[0] === kind) || [])[1] || '';
    const mains = forumCast(); const mainS = mains.length ? mains.join('、') : ch.name;
    const whoDesc = auto ? `发帖人由你挑：优先（大约一半以上的概率）是手机里的某个角色（${mainS}）本人，每次随机换不同的角色，其次是这个世界里的 NPC（不要是“我”/用户本人），author 写TA的名字或论坛昵称` : `发帖人是「${who}」${who === ch.name ? '' : mains.includes(who) ? '（角色本人）' : opt.isUser ? '（用户本人）' : '（' + ch.name + '身边的人 / NPC）'}，用TA自己的口吻和立场来写`;
    const given = opt && (opt.title || opt.content) ? `帖子标题：${opt.title || '（自拟）'}\n帖子正文：${opt.content || '（根据标题自拟）'}\n` : '';
    const j = await llmJSON(baseSystem(), `生成一篇论坛「${kind}」${kd ? '（' + kd + '）' : ''}（像匿名论坛/贴吧的帖子），${whoDesc}，内容和${ch.name}的生活、人际关系或最近剧情有关，发帖人可以用匿名口吻。
${given}再生成 6-10 条楼层回复（网友口吻，各不相同，可以楼中楼互相回复，可以有知情人爆料）。
${forumWhoRule()}
${forumLangRule(who ? [who] : [])}${fitRule()}
JSON：{"title":"标题","ttr":"标题中文翻译（标题不是中文才写）","author":"${who || '发帖人'}","content":"正文","ctr":"正文中文翻译（正文不是中文才写）","heat":"","replies":[{"nick":"网友昵称","who":"","to":"","text":"回复","tr":"回复中文翻译（不是中文才写）"}]}`, 2200);
    const p = forumPost(j, kind, { ...opt, author: who || undefined });
    if (who) p.author = who;
    D.forum = [p, ...(D.forum || [])]; saveData();
    return p;
}
// 一次生成一批（一批最多 3 篇），kinds 是这一批每篇的类型
async function genForumBatch(kinds, poster) {
    const ch = curChar() || { name: 'TA' };
    const have = (D.forum || []).slice(0, 12).map(f => f.title).join('、');
    const j = await llmJSON(baseSystem(), `【论坛批量】生成「${ch.name}」所在世界的论坛 / 社交平台上的 ${kinds.length} 篇内容，按顺序类型分别是：${kinds.map((k, i) => `${i + 1}.「${k}」`).join(' ')}。
各类型的写法：
${[...new Set(kinds)].map(k => `· ${k}：${(FORUM_KINDS.find(x => x[0] === k) || [k, ''])[1]}`).join('\n')}
内容都要和「${ch.name}」的生活、身边的人、所在世界或最近剧情有关，篇与篇之间话题不要重复${have ? '，也不要和已有的帖子重复：' + have : ''}。每篇正文 60-220 字，回复 5-9 条，口吻各不相同。
${poster ? `【发帖人】这一批每篇的发帖人（author）都是「${poster}」，用TA的口吻和立场写（匿名类帖子也要看得出是TA）。\n` : '【发帖人】至少一半的帖子由手机里的角色（' + (forumCast().join('、') || (curChar() || {}).name || 'TA') + '）本人发，不同帖子换不同角色（可用小号/匿名口吻），其余由世界里的 NPC 发，不要写成“我”/用户本人。\n'}${forumWhoRule()}
${forumLangRule(poster ? [poster] : [])}${fitRule()}
JSON 数组：[{"type":"类型","title":"标题","ttr":"标题中文翻译（标题不是中文才写）","author":"发帖人（论坛昵称或真名）","content":"正文","ctr":"完整正文的中文翻译（正文不是中文才写）","heat":"热度，只有热搜 / 新闻写，其余写空字符串","replies":[{"nick":"昵称","who":"已知角色或NPC的真名，匿名网友写空","to":"被回复的昵称，没有就空","text":"回复","tr":"回复中文翻译（不是中文才写）"}]}]`, 3600);
    const arr = Array.isArray(j) ? j : (j && (j.posts || j.items || j.list)) || [];
    const out = arr.filter(x => x && (x.title || x.content)).slice(0, kinds.length).map((x, i) => { const p = forumPost(x, FORUM_KINDS.some(k => k[0] === x.type) ? x.type : kinds[i]); if (poster && !/匿名|投稿/.test(p.author)) p.author = poster; return p; });
    if (!out.length) throw new Error('没有生成出帖子');
    D.forum = [...out, ...(D.forum || [])]; saveData();
    return out;
}
// 批量：按选的类型轮流分配篇数，分批生成（两批并行），某一批失败不影响其他批
async function genForumMany(kinds, n, onStep, poster) {
    const list = Array.from({ length: n }, (_, i) => kinds[i % kinds.length]);
    const chunks = []; for (let i = 0; i < list.length; i += 3) chunks.push(list.slice(i, i + 3));
    let done = 0, fail = 0, made = 0; const errs = [];
    const q = chunks.slice();
    const worker = async () => { while (q.length) { const c = q.shift(); try { const r = await genForumBatch(c, poster); made += r.length; } catch (e) { fail += c.length; errs.push(e); } done += c.length; if (onStep) onStep(done, n, made); } };
    await Promise.all([worker(), worker()]);
    return { made, fail, errs };
}
// 帖子下面再来几楼（NPC / 联系人 / 网友回复）
async function genForumReplies(f) {
    const j = await llmJSON(baseSystem(), `【论坛加楼】下面这篇论坛${f.kind && f.kind !== '帖子' ? '「' + f.kind + '」' : '帖子'}下面再来 4-6 条新的回复，接着已有的楼层往下聊，可以回应之前的楼层（to 写被回复的昵称），不要重复已有的观点。
标题：${f.title}
发帖人：${f.author}
正文：${f.content}
已有回复：
${(f.replies || []).slice(-12).map(r => `${r.nick}${r.who && r.who !== r.nick ? '（' + r.who + '）' : ''}：${r.text}`).join('\n') || '（还没有回复）'}
${forumWhoRule()}
${forumLangRule()}${fitRule()}
JSON 数组：[{"nick":"昵称","who":"","to":"","text":"回复","tr":"回复中文翻译（不是中文才写）"}]`, 1600);
    const add = (Array.isArray(j) ? j : (j && j.replies) || []).map(forumReply).filter(r => r.text);
    if (!add.length) throw new Error('没有生成出回复');
    f.replies = [...(f.replies || []), ...add]; saveData();
    return add.length;
}

// 1.4.8 兜底补译：模型漏了翻译的外语标题 / 正文 / 回帖，一次批量翻译，结果存进帖子（缓存，不重复调）
function forumMissing(f) {
    // 旧帖：标题翻译被存进了 ctr（正文下面只有一句标题翻译）→ 挪到标题下，正文重新补译
    if (!f.ttr && f.ctr && fForeign(f.title) && String(f.content || '').length > 80 && f.ctr.length < f.content.length * 0.25) { f.ttr = f.ctr; delete f.ctr; }
    const m = [];
    if (fForeign(f.title) && !f.ttr) m.push({ k: 't', s: f.title });
    if (fForeign(f.content) && !f.ctr) m.push({ k: 'c', s: f.content });
    (f.replies || []).forEach((r, i) => { if (fForeign(r.text) && !r.tr) m.push({ k: i, s: r.text }); });
    return m;
}
async function forumFillTr(f) {
    if (!biOn() || !f) return 0;
    const m = forumMissing(f); if (!m.length) return 0;
    const key = m.map(x => x.k + ':' + x.s.length).join(',');
    if (f.trTried === key) return 0;
    f.trTried = key;
    let j; try { j = await llmJSON('你是翻译。把每一条外语逐条翻成自然的简体中文，条数和顺序不变，不要解释。', `${m.map((x, i) => `${i + 1}. ${x.s.replace(/\n+/g, ' / ')}`).join('\n')}\nJSON 数组（${m.length} 个字符串，按编号顺序）：["第1条的中文翻译", ...]`, Math.min(3000, 300 + m.reduce((a, x) => a + x.s.length, 0) * 2)); } catch (e) { delete f.trTried; throw e; }
    const arr = Array.isArray(j) ? j : (j && (j.list || j.tr || j.items)) || [];
    let n = 0;
    m.forEach((x, i) => { const t = arr[i] && stripNarr(String(arr[i])).replace(/^\d+[.、]\s*/, ''); if (!t) return; n++; if (x.k === 't') f.ttr = t; else if (x.k === 'c') f.ctr = t; else if (f.replies[x.k]) f.replies[x.k].tr = t; });
    if (n) saveData();
    return n;
}

/* 空间 */
const SPACE_ROWS = [
    { k: 'letter', name: 'TA写的信', sub: 'TA会给你写什么样的信', ask: `「${'{C}'}」写给{U}的一封信（300-500字，信件正文，第一人称，有称呼和落款）` },
    { k: 'impress', name: '好友印象', sub: 'TA对你的印象是什么样的', ask: '「{C}」对{U}的好友印象：先写 4-6 个印象标签（用 # 开头，一行），再写一段 150 字左右的评价，第一人称' },
    { k: 'diary', name: 'TA的日记', sub: 'TA会在日记里写什么', ask: '「{C}」最近的 3 篇日记，每篇以“日期 天气”开头一行，正文 120-220 字，第一人称，写真实的想法（日记本身是文字，允许写心情）' },
    { k: 'whisper', name: '想对你说的悄悄话', sub: 'TA想对你说的悄悄话', ask: '「{C}」想对{U}说、但当面说不出口的 5 句悄悄话，每句一行' },
    { k: 'praise', name: 'TA的夸夸', sub: 'TA会如何夸奖你？', ask: '「{C}」夸{U}的 5 句话，符合性格（嘴硬的就别扭地夸），每句一行' },
    { k: 'mood', name: '情绪状态', sub: 'TA此刻有着什么样的情绪', ask: '「{C}」此刻的情绪状态：第一行写“情绪：xx”和“指数：0-100”，然后写一段 100-180 字的第一人称心情签名' },
    { k: 'memory', name: '回忆', sub: 'TA会如何回忆你们', ask: '「{C}」回忆和{U}之间的 4 个片段，每段以“· 时间/地点”开头一行，接 60-120 字第一人称回忆' },
];
async function genSpace(k) {
    const row = SPACE_ROWS.find(x => x.k === k);
    const ch = curChar() || { name: 'TA' };
    const ask = row.ask.replace(/\{C\}/g, ch.name).replace(/\{U\}/g, userName());
    const n = natOf(personById('owner'));
    const nr = n ? `\n【语言｜最高优先级】「${ch.name}」是${n.who}，母语是${n.lang}：正文用${n.lang}写，每一行原文后面在同一行加「|||」再写这一行的简体中文翻译（格式：原文|||中文翻译；#标签、日期这类短行也一样）。` : '';
    const t = await llm(baseSystem(), `生成${ask}。这是写在手机“空间”App 里的文字。只输出正文，不要标题说明，不要括号动作。${nr}`, 1800);
    const text = t.split(/\r?\n/).map(l => { if (!n) return stripNarr(l.replace(/\s*(\|{2,}|｜{2,}).*$/, '')); const sp = splitNat(l); return sp ? stripNarr(sp[0]) + '|||' + stripNarr(sp[1]) : stripNarr(natNorm(l).replace(/\|{3}/g, ' ')); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) throw new Error('没有生成出内容');
    D.space[k] = { text, at: Date.now() }; saveData();
    return text;
}

/* 香香饭（捡手机文学） */
async function genPost(seed) {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const t = await llm(baseSystem(), `写一篇“捡手机文学”短篇：故事完全由「${ch.name}」手机里的聊天记录构成，没有任何叙述。主角是「${ch.name}」和联系人中的 1-2 人（可选：${names}）。${seed ? '素材：' + seed : '要有起承转合和反转，让读者看完聊天记录自己拼出故事。'}
共 4-6 页，每页 10-18 条消息，页与页之间时间推进。
格式：第一行写“标题：xxx”，第二行写“作者：一个网友昵称”，第三行写“主角：名字1、名字2”，然后每页以一行“=== 第N页”开始，页内按下面的聊天格式写；「${ch.name}」的消息说话人写“${ch.name}”。
${LOG_FORMAT}`, 4000);
    const title = (t.match(/标题[:：]\s*(.+)/) || [])[1] || '';
    const author = (t.match(/作者[:：]\s*(.+)/) || [])[1] || '';
    const cast = ((t.match(/主角[:：]\s*(.+)/) || [])[1] || '').split(/[、,，\s]+/).map(x => x.trim()).filter(Boolean);
    const body = t.replace(/^.*(标题|作者|主角)[:：].*$/gm, '');
    const pages = body.split(/^[ \t]*={2,}[^\n]*$/m).map(p => parseLog(p, []).filter(x => TAGK.indexOf(x.k) < 0)).filter(p => p.some(x => x.t === 'msg'));
    if (!pages.length) throw new Error('没有生成出故事，请重试');
    const speakers = []; pages.flat().forEach(x => { if (x.t === 'msg' && !speakers.includes(x.from)) speakers.push(x.from); });
    const right = speakers.includes(ch.name) ? ch.name : speakers[0];
    pages.forEach(pg => pg.forEach(x => { if (x.t === 'msg') x.me = x.from === right; }));
    const p = { id: uid(), title: stripNarr(title) || '无题', author: stripNarr(author) || '匿名太太', cast: cast.length ? cast : speakers.slice(0, 3), right, pages, likes: 20 + hash(title) % 900, fav: false, liked: false, time: Date.now() };
    D.posts = [p, ...(D.posts || [])]; saveData();
    return p;
}

/* 扩列 */
async function genMatches() {
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(), `「${ch.name}」在聊天 App 的“角色扩列”里寻找同频角色。请给出 3 个和${ch.name}气场相投或者有戏剧性火花的新角色（不在现有联系人里）。
JSON 数组：[{"name":"昵称","gender":"男或女","tags":["标签1","标签2","标签3"],"intro":"一句话介绍，30字内"}]`, 1200);
    return (Array.isArray(j) ? j : []).filter(x => x && x.name).slice(0, 3).map(x => ({ id: uid(), name: clip(stripNarr(x.name), 12), gender: /女/.test(x.gender) ? '女' : /男/.test(x.gender) ? '男' : '', tags: (x.tags || []).map(stripNarr).slice(0, 4), intro: stripNarr(x.intro || ''), relation: '扩列好友', log: null }));
}

/* 陪伴模式 */
async function genCompany(p, act) {
    const ch = curChar() || { name: 'TA' };
    const who = p.owner ? ch.name : p.name;
    const t = await llm(baseSystem(), `陪伴模式：「${who}」在线上陪「${ch.name}」${p.owner ? '（这里是陪手机的使用者）' : ''}一起${act}。请写出「${who}」发来的 3-5 条鼓励消息，符合TA的性格。
${LOG_FORMAT}
说话人写“${who}”。`, 800);
    return parseLog(t, []).filter(x => x.t === 'msg' && TAGK.indexOf(x.k) < 0).map(x => ({ ...x, from: who, me: false }));
}
