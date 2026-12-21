/* ---------------- 1.4.3 酒馆剧情自动同步进手机 ---------------- */
// 酒馆每收到 / 发出一条消息（以及重新生成、切换回复、编辑、删除），手机自动把新剧情记下来（不调用 API），
// 之后手机里生成任何内容时，这些剧情会作为上下文带给模型，所以手机里的人物知道剧情走到哪了。
// 重新生成 / 左右切换回复：只替换那一条剧情记录，手机里的聊天记录一条都不动。
const SYNC_MAX = 60;          // 最多记最近多少条酒馆消息
const SYNC_CLIP = 800;        // 每条最多存多少字
let syncT = 0, syncGen = 0, syncToastAt = 0;
function storyStore() { if (!D.story || typeof D.story !== 'object') D.story = {}; const st = D.story; if (!Array.isArray(st.list)) st.list = []; return st; }
function stEntries() {
    const c = ctx(); const chat = Array.isArray(c.chat) ? c.chat : [];
    const out = []; chat.forEach((m, i) => { if (m && !m.is_system && m.mes && String(m.mes).trim()) out.push({ i, m }); });
    return out;
}
// 现在的手机数据就是酒馆当前角色 / 账号的（没打开过手机就不读数据，打开时会补上）
function syncReady() { if (!D || !DKEY) return false; const ch = curChar(); return DKEY === 'phone:' + (ch ? ch.key : '_none'); }
// 把酒馆当前聊天和手机里记下的剧情对一遍：新消息加进来，内容变了（重新生成 / 切换 / 编辑）就替换，删掉的去掉
function syncStory() {
    if (!syncReady()) return null;
    const st = storyStore(); const ck = stChatKey();
    if (st.ck !== ck) { st.ck = ck; st.list = []; st.gone = {}; }
    const ents = stEntries().slice(-SYNC_MAX);
    const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    const old = new Map(st.list.map(x => [x.i, x]));
    const gone = st.gone && typeof st.gone === 'object' ? st.gone : {};
    const now = Date.now();
    let add = 0, rep = 0, del = 0;
    const live = new Set(ents.map(e => e.i));
    st.list.forEach(x => { if (!live.has(x.i)) { del++; gone[x.i] = now; } });
    const next = ents.map(({ i, m }) => {
        const t = stClean(m.mes); const h = hash(t);
        const o = old.get(i);
        if (o && o.h === h) return o;
        if (o || (gone[i] && now - gone[i] < 10 * 60e3)) rep++; else add++;
        delete gone[i];
        return { i, u: m.is_user ? 1 : 0, n: String(m.name || (m.is_user ? realUserName() : cn)), t: clip(t, SYNC_CLIP), h, at: now };
    });
    Object.keys(gone).forEach(k => { if (now - gone[k] > 10 * 60e3) delete gone[k]; });
    st.gone = gone;
    if (!add && !rep && !del) return { add, rep, del };
    st.list = next; st.at = now; st.n = (st.n || 0) + add;
    saveData();
    return { add, rep, del };
}
// 记下来的剧情里，比「当前主线剧情」窗口更早的部分（带给模型当前情提要，不用每条消息都生成一次）
function syncedOlder(firstLiveI, n) {
    if (!syncReady() || !D.story || D.story.ck !== stChatKey()) return [];
    return (D.story.list || []).filter(x => x.i < firstLiveI).slice(-n);
}
// 酒馆事件来了：等这一轮生成结束、消息稳定后再同步（流式输出时不会一直重复同步）
function syncSoon(why) {
    clearTimeout(syncT);
    syncT = setTimeout(() => {
        if (why !== 'open' && syncGen && Date.now() - syncGen < 180e3) return;   // 酒馆还在生成，结束时会再来（1.6.8：打开手机时总要检查一次）
        syncGen = 0;
        let r = null; try { r = syncStory(); } catch (e) { console.warn('[捡手机] 同步剧情', e); }
        try { offPushSoon(); } catch (e) { console.warn('[捡手机] 线上线下剧情同步', e); }   // 1.5.7
        if (why === 'open' || !r || !(r.add || r.rep) || !root || root.classList.contains('pp-hidden')) return;
        if (r.rep) { toast('酒馆重新生成了，手机里的剧情已跟着更新（聊天记录不受影响）'); syncToastAt = Date.now(); return; }
        if (!offSyncOn() && Date.now() - syncToastAt > 20e3) { toast('已同步酒馆最新剧情'); syncToastAt = Date.now(); }
    }, why === 'open' ? 0 : 700);
}
function hookSync(eventSource, E) {
    const on = (k, f) => { if (E[k]) eventSource.on(E[k], (...a) => { try { f(...a); } catch (e) { console.warn('[捡手机] 酒馆事件', k, e); } }); };
    ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'CHAT_CHANGED'].forEach(k => on(k, () => syncSoon(k)));
    on('GENERATION_STARTED', (type, o, dry) => { if (dry || (o && o.quiet_prompt) || type === 'quiet') return; syncGen = Date.now(); });
    ['GENERATION_ENDED', 'GENERATION_STOPPED'].forEach(k => on(k, () => { syncGen = 0; syncSoon(k); }));
}

/* ---------------- 1.5.7 线上线下剧情同步：线下（酒馆）有新剧情 → 打开手机时自动推送成手机里的新消息 ---------------- */
// 设置 → 聊天 →「线上线下剧情同步」（默认开启）。每个酒馆聊天记住已推送到哪一条；只有新剧情时才调用一次 API（一次批量生成）。
function offSyncOn() { try { return S().offSync !== false; } catch (e) { return true; } }
let offRun = false, offAgain = false;
function offState() { const st = storyStore(); if (!st.off || typeof st.off !== 'object') st.off = {}; return st.off; }
function offHint(on) {
    if (!root) return; const scr = root.querySelector('.pp-screen'); if (!scr) return;
    let h = scr.querySelector('.pp-sync-hint');
    if (!on) { if (h) h.remove(); return; }
    if (!h) { h = el('<div class="pp-sync-hint">线下剧情同步中…</div>'); scr.appendChild(h); }
}
function offTargets(txt, hasUser) {
    const cs = (D.contacts || []).filter(c => c && !c.group && !isBlocked(c));
    const hit = cs.filter(c => aiSpeaker(c) && [c.name, dn(c)].some(n => n && n.length >= 1 && txt.includes(n)));
    hit.sort((a, b) => txt.lastIndexOf(b.name) - txt.lastIndexOf(a.name));
    const out = hit.slice(0, 2);
    const u = cs.find(c => c.isUser);
    if (out.length < 2 && u && (hasUser || txt.includes(u.name))) out.push(u);
    return out;
}
// 只在手机开着时运行；关着时等下次打开（open 时会走 syncSoon('open')）
function offPushSoon() {
    if (!offSyncOn() || !syncReady()) return;
    if (offRun) { offAgain = true; return; }
    const st = storyStore(); const ck = st.ck; if (!ck || st.ck !== stChatKey()) return;
    const off = offState(); const list = st.list || []; if (!list.length) return;
    const maxI = list[list.length - 1].i;
    if (typeof off[ck] !== 'number') { off[ck] = maxI; saveData(); return; }   // 第一次见到这个酒馆聊天：从现在开始算新剧情（旧剧情已作为背景带给模型）
    if (off[ck] > maxI) { off[ck] = maxI; saveData(); return; }   // 酒馆里删了消息
    const fresh = list.filter(x => x.i > off[ck]);
    if (!fresh.length) return;
    if (!root || root.classList.contains('pp-hidden') || !Array.isArray(D.contacts)) return;   // 手机没开 / 联系人还没生成：先不推，下次打开再推
    let txt = fresh.map(x => `${x.n}：${x.t}`).join('\n'); if (txt.length > 4000) txt = '……' + txt.slice(-4000);
    let tg = offTargets(txt, fresh.some(x => x.u));
    if (!tg.length) {   // 1.6.8 剧情里没点到联系人的名字：以前整批跳过、以后也不推了；现在推给「你」，没有就推给最近聊过的人
        const cs = (D.contacts || []).filter(c => c && !c.group && !isBlocked(c));
        const u = cs.find(c => c.isUser);
        const recent = cs.filter(c => c.log && c.log.length).sort((a, b) => b.log.length - a.log.length)[0];
        const f = u || recent || cs[0]; if (f) tg = [f];
    }
    const prev = off[ck];
    off[ck] = maxI; saveData();   // 这一批只推一次
    if (!tg.length) return;
    const fk = '_f:' + ck;
    offRun = true; offHint(true); const key = DKEY;
    genOffPush(tg, txt).then(r => {
        if (DKEY !== key || !r.length) return;
        r.forEach(({ c, log }) => { if (aiSpeaker(c)) { try { notifyMsgs(c, log); } catch (e) { /* ignore */ } } });
        offRefreshUI(r.map(x => x.c));
        delete off[fk]; saveData();
        toast('已同步线下剧情');
    }).catch(e => {
        console.warn('[捡手机] 线上线下剧情同步', e);
        // 1.6.8 失败了：退回去，下次打开手机再试（同一批最多重试 2 次，不会一直调用）
        try { if (DKEY === key && (off[fk] || 0) < 2) { off[fk] = (off[fk] || 0) + 1; off[ck] = prev; saveData(); toast('线下剧情同步没成功，下次打开手机会再试'); } } catch (x) { /* ignore */ }
    }).finally(() => {
        offRun = false; offHint(false);
        if (offAgain) { offAgain = false; setTimeout(() => { try { offPushSoon(); } catch (e) { /* ignore */ } }, 300); }
    });
}
async function genOffPush(tg, txt) {
    const ch = curChar() || { name: 'TA' };
    const gs = new Map(tg.map(c => [c, lineGuard(c)]));   // 1.8.8 生成途中切换了剧情线的人：这批消息不写进新线
    const parts = tg.map(c => {
        const ai = aiSpeaker(c);
        const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, ai ? { noMe: true } : undefined) || langFallback();
        const recent = logToText(memLog(c).slice(-12), ch.name, c.name);
        return `=== ${c.name} ===
${chatTarget(c)}
${pc ? pc + '\n' : ''}${recent ? '最近的线上聊天：\n' + recent + '\n' : ''}${ai ? `写「${c.name}」因为刚发生的线下剧情，接着发给「${ch.name}」的 1-3 条消息；只写「${c.name}」的消息，不要写“我”的消息。` : `写「${ch.name}」（“我”）因为刚发生的线下剧情，接着发给「${c.name}」的 1-3 条消息；只写“我”的消息，不要替「${c.name}」说话。`}
${rr ? rr + '\n' : ''}${nr || ''}`;
    }).join('\n\n');
    const t = await llm(baseSystem(tg[0]), `【线上线下剧情同步】线下（酒馆）刚发生了下面的新剧情，手机里的线上聊天要和它一致、自然接上（线下当前关系 / 状态以此为准）：
${txt}
${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」。` : `现在是 ${nowStr()}。`; })()}
请为下面每个聊天各写 1-3 条新消息，每个聊天先单独一行写「=== 聊天名 ===」，再按格式写消息。消息要像真的在手机上发的，不要复述剧情、不要写动作描写；不要发语音；表情包只按格式写，不要在文字里写「[表情包]」，不要发单独的数字。
${fitRule()}

${parts}

${LOG_FORMAT}`, 1400, modelOf(tg[0]));
    const segs = {}; let cur = null;
    String(t || '').split('\n').forEach(l => { const m = l.match(/^\s*={2,}\s*(.+?)\s*={2,}\s*$/); if (m) { cur = m[1]; segs[cur] = []; } else if (cur) segs[cur].push(l); });
    if (!Object.keys(segs).length && tg.length === 1) segs[tg[0].name] = String(t || '').split('\n');
    const out = [];
    tg.forEach(c => {
        if (!gs.get(c)()) return;
        const k = Object.keys(segs).find(n => n === c.name || n.includes(c.name) || c.name.includes(n)); if (!k) return;
        const ai = aiSpeaker(c);
        let log = parseLog(segs[k].join('\n'), [ch.name], { soft: isStory(c), nat: natParseOpt(c) }).filter(x => x.t === 'msg' && (ai ? !x.me : x.me) && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
        if (!csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
        log = log.slice(0, 3); if (!log.length) return;
        c.log = c.log || [];
        const tm = phoneStamp(c, { chip: true });
        log.forEach(x => { x.from = x.me ? ch.name : c.name; x.tm = tm; x.offs = true; });
        c.log.push(...log);
        log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
        c.last = previewOf(log[log.length - 1]); c.time = tm; touchChat(c);
        if (ai && !viewingChat(c.id)) c.unread = (c.unread || 0) + log.length;
        D.contacts = [c, ...D.contacts.filter(x => x !== c)];
        out.push({ c, log });
    });
    if (out.length) saveData();
    return out;
}
// 只刷新受影响的聊天页 / 聊天列表，不整页重绘
function offRefreshUI(cs) {
    const ids = new Set(cs.map(c => c.id));
    try { stack.forEach(e => { if (ids.has(e.el._chatId) && e.el._refresh) { const c = findChat(e.el._chatId); if (c && viewingChat(c.id)) c.unread = 0; try { e.el._refresh(); } catch (er) { /* ignore */ } } }); } catch (e) { /* ignore */ }
    try { if (!stack.length) { const box = root.querySelector('.pp-chatlist-wrap'); if (box && box.isConnected && D.contacts) drawChatList(box); } } catch (e) { /* ignore */ }
    saveData();
}
