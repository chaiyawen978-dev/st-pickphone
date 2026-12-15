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
        if (syncGen && Date.now() - syncGen < 180e3) return;   // 酒馆还在生成，结束时会再来
        syncGen = 0;
        let r = null; try { r = syncStory(); } catch (e) { console.warn('[捡手机] 同步剧情', e); }
        if (why === 'open' || !r || !(r.add || r.rep) || !root || root.classList.contains('pp-hidden')) return;
        if (r.rep) { toast('酒馆重新生成了，手机里的剧情已跟着更新（聊天记录不受影响）'); syncToastAt = Date.now(); return; }
        if (Date.now() - syncToastAt > 20e3) { toast('已同步酒馆最新剧情'); syncToastAt = Date.now(); }
    }, why === 'open' ? 0 : 700);
}
function hookSync(eventSource, E) {
    const on = (k, f) => { if (E[k]) eventSource.on(E[k], (...a) => { try { f(...a); } catch (e) { console.warn('[捡手机] 酒馆事件', k, e); } }); };
    ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'CHAT_CHANGED'].forEach(k => on(k, () => syncSoon(k)));
    on('GENERATION_STARTED', (type, o, dry) => { if (dry || (o && o.quiet_prompt) || type === 'quiet') return; syncGen = Date.now(); });
    ['GENERATION_ENDED', 'GENERATION_STOPPED'].forEach(k => on(k, () => { syncGen = 0; syncSoon(k); }));
}
