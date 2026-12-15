/* ---------------- 1.4.0 多账号切换 / 酒馆一键带进手机 ---------------- */
function stCharNow() { const c = ctx(); try { if (c.characterId !== undefined && c.characterId !== null && c.characters) return c.characters[c.characterId] || null; } catch (e) { /* ignore */ } return null; }
function stCharByAv(av) { try { return (ctx().characters || []).find(x => x && x.avatar === av) || null; } catch (e) { return null; } }
function stAvUrl(ch) { return ch && ch.avatar && ch.avatar !== 'none' ? `${stUrl('thumbnail')}?type=avatar&file=${encodeURIComponent(ch.avatar)}` : ''; }
function acctKey(a) { return a.mode === 'other' ? 'other:' + (a.avatar || '') : a.mode; }
function acctInfo(a) {
    if (a.mode === 'user') { const u = realUser(); return { name: u.name || '我', avatar: u.avatar, sub: '我自己的号' }; }
    const ch = a.mode === 'other' ? stCharByAv(a.avatar) : stCharNow();
    return { name: (ch && ch.name) || (a.mode === 'other' ? '已删除的角色' : '当前角色'), avatar: stAvUrl(ch), sub: a.mode === 'other' ? '其他角色的号' : '当前聊天角色的号', gone: a.mode === 'other' && !ch };
}
function acctList() {
    const s = S(); if (!Array.isArray(s.accts)) s.accts = [];
    s.accts = s.accts.filter(a => a && ['char', 'user', 'other'].includes(a.mode));
    return s.accts;
}
// 每次打开手机：把当前登录的号记进账号列表
function acctRemember() {
    const s = S(); const cur = { mode: s.account.mode, avatar: s.account.mode === 'other' ? s.account.avatar : '' };
    if (cur.mode === 'other' && !cur.avatar) return;
    const L = acctList(); const k = acctKey(cur);
    const i = L.findIndex(a => acctKey(a) === k);
    if (i >= 0) L[i].at = Date.now(); else L.push({ mode: cur.mode, avatar: cur.avatar, at: Date.now() });
    if (L.length > 12) L.splice(0, L.length - 12);
    saveSettings();
}
function acctSwitch(a) {
    const s = S();
    if (acctKey(a) === acctKey({ mode: s.account.mode, avatar: s.account.avatar })) return toast('已经是这个账号');
    try { flushData(); } catch (e) { /* ignore */ }
    s.account.mode = a.mode; if (a.mode === 'other') s.account.avatar = a.avatar; saveSettings();
    relogin();
}
function openAccounts() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-acctpg');
        const s = S();
        const draw = () => {
            acctRemember();
            const curK = acctKey({ mode: s.account.mode, avatar: s.account.avatar });
            const L = acctList().slice().sort((a, b) => (acctKey(a) === curK ? -1 : acctKey(b) === curK ? 1 : (b.at || 0) - (a.at || 0)));
            pg.innerHTML = `${header('切换账号')}<div class="pp-scroll"><p class="pp-skin-tip">每个账号的聊天记录、零钱、朋友圈都分开保存，随时切回来</p><div class="pp-set-card pp-ac-list">${L.map((a, i) => { const f = acctInfo(a); const on = acctKey(a) === curK; return `<div class="pp-ac-r ${on ? 'pp-on' : ''}" role="button" data-i="${i}">${avatarHTML({ name: f.name, avatar: f.avatar }, 'pp-av44')}<span class="pp-ac-n"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small></span>${on ? '<em class="pp-ac-cur">当前使用</em>' : `<button type="button" class="pp-ac-x" data-x="${i}" aria-label="移除">${I.close}</button>`}</div>`; }).join('')}<button type="button" class="pp-ac-add"><span class="pp-ac-plus">${I.plus}</span><b>添加账号</b></button></div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ac-r').forEach(r => r.addEventListener('click', e => {
                const a = L[+r.dataset.i]; if (!a) return;
                if (e.target.closest('.pp-ac-x')) { const all = acctList(); const j = all.indexOf(a); if (j >= 0) all.splice(j, 1); saveSettings(); draw(); toast('已移除账号（数据还在，重新添加即可找回）'); return; }
                if (acctInfo(a).gone) return toast('这个角色已经不在酒馆里了');
                acctSwitch(a);
            }));
            pg.querySelector('.pp-ac-add').addEventListener('click', () => actionSheet([
                { label: '当前角色的号', fn: () => acctSwitch({ mode: 'char' }) },
                { label: '我自己的号', fn: () => acctSwitch({ mode: 'user' }) },
                { label: '其他角色的号…', fn: pickOther },
            ]));
        };
        const pickOther = () => {
            const cs = (ctx().characters || []).filter(x => x && x.name && x.avatar);
            if (!cs.length) return toast('酒馆里没有其他角色');
            actionSheet(cs.slice(0, 40).map(x => ({ label: x.name, fn: () => acctSwitch({ mode: 'other', avatar: x.avatar }) })));
        };
        draw();
    });
}

/* ---------------- 酒馆一键带进手机 ---------------- */
// 把酒馆当前聊天里最近的对话，变成手机里「你」和「TA」的私聊消息（只带纯台词，去掉动作描写）
function stChatKey() { const c = ctx(); try { if (typeof c.getCurrentChatId === 'function') { const k = c.getCurrentChatId(); if (k) return String(k); } } catch (e) { /* ignore */ } if (c.chatId) return String(c.chatId); const m = stMsgs()[0]; return 'h' + hash((m && m.mes) || '') + ':' + ((rawChar() || {}).avatar || ''); }
function stImportTarget() {
    const mode = S().account.mode;
    if (mode === 'other') return { err: '现在登录的是「其他角色」的号，酒馆这段聊天不是TA的。切到「角色的号」或「我自己的号」再带入' };
    if (!Array.isArray(D.contacts)) return { err: '联系人还在生成中，稍等一下再试' };
    if (mode === 'user') {
        const ch = charCard(); if (!ch) return { err: '酒馆里没有打开角色' };
        let c = D.contacts.find(x => x.stChar === ch.key) || D.contacts.find(x => x.isUser) || D.contacts.find(x => x.name === ch.name);
        if (!c) { c = { id: uid(), name: ch.name, avatar: ch.avatar, gender: '', relation: '酒馆角色', intro: clip(ch.desc, 40), stChar: ch.key, log: [] }; D.contacts.unshift(c); }
        return { c, meIsUser: true };
    }
    let c = D.contacts.find(x => x.isUser);
    if (!c) { c = { id: uid(), name: realUserName(), isUser: true, gender: '', relation: '你', intro: '', log: [] }; D.contacts.unshift(c); }
    return { c, meIsUser: false };
}
function stLines(raw) {
    let t = stClean(raw);
    t = t.replace(/「([^」]*)」|“([^”]*)”/g, (m, a, b) => '\n' + (a || b || '') + '\n');
    const out = String(t).split(/\n+/).map(l => stripNarr(l)).map(l => l.replace(/^["'「“]+|["'」”]+$/g, '').trim()).filter(l => l && l.length > 0 && !/^[\s.。…,，!！?？~～-]+$/.test(l));
    return out.slice(0, 4).map(l => clip(l, 200));
}
async function importST(opt) {
    opt = opt || {};
    await loadData();
    const all = stMsgs();
    if (!all.length) { toast('酒馆当前聊天是空的'); return 0; }
    if (S().account.mode !== 'other' && !Array.isArray(D.contacts)) { toast('正在生成联系人…'); try { await once('contacts', genContacts); } catch (e) { toast(e.message); return 0; } }
    const tg = stImportTarget(); if (tg.err) { toast(tg.err); return 0; }
    const c = tg.c; const ck = stChatKey();
    D.stImp = D.stImp && typeof D.stImp === 'object' ? D.stImp : {};
    const done = +(D.stImp[ck] || 0);
    let from = done > all.length ? 0 : done;   // 酒馆那边删过消息：从头算
    if (!from) from = Math.max(0, all.length - 20);   // 第一次最多带最近 20 条
    const pick = all.slice(from);
    if (!pick.length) { toast('酒馆里没有新的对话可以带入'); return 0; }
    const tm = nowHM(); const items = [];
    pick.forEach(m => {
        const fromUser = !!m.is_user; const me = tg.meIsUser ? fromUser : !fromUser;
        stLines(m.mes).forEach(l => items.push({ t: 'msg', me, from: me ? '我' : c.name, k: 'text', text: l, tm, st: 1 }));
    });
    D.stImp[ck] = all.length;
    if (!items.length) { saveData(); toast('这几条都是动作描写，没有可以带入的台词'); return 0; }
    c.log = c.log || [];
    const p = zParts();
    c.log.push({ t: 'time', text: `${p.mo}月${p.d}日 ${tm} · 从酒馆带入` }, ...items);
    delete c.rr;
    const last = items[items.length - 1]; c.last = previewOf(last); c.time = tm; touchChat(c);
    D.contacts = [c, ...D.contacts.filter(x => x !== c)];
    markMet(c.id);
    tlAdd(c.id, 'st', '从酒馆带进了手机', `带入了 ${items.length} 条对话`);
    saveData();
    toast(`已带入 ${items.length} 条对话`);
    if (opt.open !== false && root && !root.classList.contains('pp-hidden')) { stack.splice(0).forEach(e => e.el.remove()); switchTab('chat'); openChat(c); }
    return items.length;
}
// 酒馆扩展设置里的按钮：打开手机后再带入
async function importSTOpen() {
    try { await safeOpen(); await sleep(400); while (root && root.querySelector('.pp-lock, .pp-splash')) await sleep(300); await importST(); }
    catch (e) { ppErr('带进手机', e); }
}
