/* ---------------- 1.6.1 剧情线：同一个人可以有多条完全分开的剧情线（如 养父线 / 恋爱线） ----------------
 * c.lines = [{ id, name, rel, snap }]，c.line = 当前线 id。
 * 当前线的数据就放在原来的位置（c.log、D.intim[c.id]、D.world[c.id] …），所以其它功能都不用改；
 * 切换时把当前线的数据收进它的 snap，再把目标线的 snap 放回原位。没建过剧情线的人 = 只有「主线」，数据原样不动。
 * 共享（不分线）：头像 / 名字 / 母语 / 气泡皮肤 / 聊天背景 / 表情包等聊天设置（D.cset / D.skin / D.cbg）/ 大模型 / 免打扰 / 黑名单 / 生日。
 */
const LINE_CK = ['log', 'last', 'time', 'unread', 'rr', 'pins', 'tsrc', 'lastAt', 'sums', 'sumUpto', 'sumFail', 'memCut', 'stSig', 'stMin', 'stDate', 'hiFail', 'hiAt', 'gb'];
const LINE_DK = ['intim', 'mem', 'longMem', 'events', 'tl', 'album', 'albumDel', 'gifts', 'world', 'fortune', 'remark', 'met'];
// 和「你」有关的机主内容（只在你本人那条联系人的剧情线里分开）：TA的世界 / 运势 / 空间 / 朋友圈
const LINE_OK = ['world', 'fortune', 'intim', 'mem', 'events', 'tl', 'album'];
function linesOf(c) { return c && !c.group && Array.isArray(c.lines) && c.lines.length ? c.lines : null; }
function curLine(c) { const ls = linesOf(c); if (!ls) return null; return ls.find(l => l.id === c.line) || ls[0]; }
function lineTag(c) { const ls = linesOf(c); if (!ls || ls.length < 2) return ''; const l = curLine(c); return l ? l.name : ''; }
function lineTagHTML(c) { const t = lineTag(c); return t ? `<em class="pp-line-tag"> · ${esc(t)}</em>` : ''; }
function userContact() { return (D && D.contacts || []).find(c => c && c.isUser) || null; }
function lineChatFor(p) { if (!p) return null; if (isOwnerP(p)) return userContact(); return findChat(p.id) || p; }
function lineInit(c) { if (!linesOf(c)) { c.lines = [{ id: 'main', name: '主线', rel: '', snap: null }]; c.line = 'main'; } return c.lines; }
function lineSnap(c) {
    const s = { c: {}, d: {}, o: {}, g: {} };
    LINE_CK.forEach(k => { if (c[k] !== undefined) { s.c[k] = c[k]; delete c[k]; } });
    LINE_DK.forEach(k => { const m = D[k]; if (m && typeof m === 'object' && m[c.id] !== undefined) { s.d[k] = m[c.id]; delete m[c.id]; } });
    if (c.isUser) {
        LINE_OK.forEach(k => { const m = D[k]; if (m && typeof m === 'object' && m.owner !== undefined) { s.o[k] = m.owner; delete m.owner; } });
        s.g.space = D.space || {}; s.g.moments = D.moments; s.g.moKeep = D.moKeep;
        D.space = {}; D.moments = null; delete D.moKeep;
    }
    return s;
}
function lineRestore(c, s) {
    s = s || { c: {}, d: {}, o: {}, g: {} };
    Object.keys(s.c || {}).forEach(k => { c[k] = s.c[k]; });
    Object.keys(s.d || {}).forEach(k => { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; D[k][c.id] = s.d[k]; });
    if (c.isUser) {
        Object.keys(s.o || {}).forEach(k => { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; D[k].owner = s.o[k]; });
        const g = s.g || {}; D.space = g.space || {}; D.moments = g.moments === undefined ? null : g.moments; if (g.moKeep !== undefined) D.moKeep = g.moKeep;
    }
}
function lineBusy(c) { return [...busy.keys()].some(k => String(k).includes(c.id) || (c.isUser && /^(moments|automo|space:|world|(wbatch|mood|ft|ev|mem):owner)/.test(String(k)))); }
function lineSwitch(c, id) {
    const ls = lineInit(c); const to = ls.find(l => l.id === id); const cur = curLine(c);
    if (!to || (cur && cur.id === id)) return false;
    if (lineBusy(c)) { toast('正在生成内容，等生成完再切换'); return false; }
    try { flushData(); } catch (e) { /* ignore */ }
    if (cur) cur.snap = lineSnap(c);
    lineRestore(c, to.snap); to.snap = null; c.line = to.id;
    saveData();
    return true;
}
// 写进提示词：当前剧情线的关系 / 身份
function lineNote(c) {
    const l = curLine(c); if (!l) return '';
    const ls = linesOf(c); const rel = String(l.rel || '').trim();
    if (!rel && ls.length < 2) return '';
    const ch = curChar() || { name: 'TA' };
    const other = c.isUser ? userName() : c.name;
    return `【当前剧情线：${l.name}${ls.length > 1 ? '（这个人物有多条互不相干的剧情线，现在是这一条）' : ''}】${rel ? `这条线里「${ch.name}」和「${other}」的关系 / 身份是：${rel}。` : ''}只按这条线的关系和这条线里的聊天记录来写，不要提到或混入其它剧情线的内容。`;
}
function lineNoteSys(c) {
    try {
        let t = c && !c.group && !isOwnerP(c) ? c : null;
        if (t && !(D.contacts || []).includes(t) && !(D.extra || []).includes(t)) t = findChat(t.id) || t;
        if (!t) t = userContact();
        return t ? lineNote(t) : '';
    } catch (e) { return ''; }
}
// 1.6.4 新建的线是完全空白的（没有聊天记录、记忆、事件、时间线、备注、亲密度、TA的世界、运势），打开聊天时不自动生成
function lineBlankNow(c) { const l = curLine(c); return !!(l && l.blank && !(c.log || []).some(x => x && x.t === 'msg')); }
function lineAutoName(ls) { let n = ls.filter(x => x.id !== 'main').length + 1; while (ls.some(x => x.name === '支线' + n)) n++; return '支线' + n; }
// 切换 / 新建后直接进这条线的聊天
function lineGoChat(c) { setTimeout(() => { try { dropStack(); switchTab('chat'); openChat(c); } catch (e) { console.warn('[捡手机] 剧情线', e); } }, 260); }
function openLines(p, after) {
    const c = lineChatFor(p);
    if (!c || c.group) return toast('这里没有可以分剧情线的聊天');
    push(pg => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('剧情线')}<div class="pp-scroll pp-lines"><p class="pp-lines-tip">每条线的聊天记录、记忆、亲密度、备注和TA的世界各自独立；新建的线从空白开始。点一条即可切换并进入聊天。</p><div class="pp-lines-card"></div><button type="button" class="pp-ybtn pp-lines-new">＋ 新建剧情线</button></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-lines-card');
        const draw = () => {
            const ls = linesOf(c) || [{ id: 'main', name: '主线', rel: '' }]; const cur = curLine(c) || ls[0];
            box.innerHTML = ls.map(l => `<div class="pp-line-i ${l.id === cur.id ? 'pp-on' : ''}" data-id="${l.id}" role="button"><div class="pp-line-m"><div class="pp-line-n"><b>${esc(l.name)}</b>${l.id === cur.id ? '<em class="pp-line-badge">当前</em>' : ''}</div><small>${esc(l.rel ? l.rel : '未填写')}</small></div><button type="button" class="pp-ib pp-line-ed" aria-label="编辑">${I.edit}</button>${l.id !== 'main' ? `<button type="button" class="pp-ib pp-line-del" aria-label="删除">${I.trash}</button>` : ''}</div>`).join('');
        };
        draw();
        box.addEventListener('click', async e => {
            const row = e.target.closest('.pp-line-i'); if (!row) return;
            const id = row.dataset.id; const ls = lineInit(c); const l = ls.find(x => x.id === id); if (!l) return;
            if (e.target.closest('.pp-line-ed')) {
                const r = await dialog({ title: '编辑剧情线', fields: [{ k: 'name', label: '名字', val: l.name, ph: '如：养父线' }, { k: 'rel', label: '描述 / 关系设定（可不填）', val: l.rel || '', ph: '如：养父', type: 'textarea' }], ok: '保存' });
                if (!r) return; l.name = clip(r.name, 12) || l.name; l.rel = clip(r.rel || '', 300); saveData(); draw(); try { refreshTab(); } catch (er) { /* ignore */ } return;
            }
            if (e.target.closest('.pp-line-del')) {
                if (id === 'main') return toast('主线不能删除');
                const ok = await dialog({ title: '删除剧情线', text: `确定删除「${l.name}」吗？这条线的聊天记录和相关内容会一起删除，无法恢复。`, ok: '删除' });
                if (!ok) return;
                const wasCur = curLine(c).id === id;
                if (wasCur && !lineSwitch(c, 'main')) return;
                c.lines = c.lines.filter(x => x.id !== id); saveData(); toast('已删除'); draw(); try { refreshTab(); } catch (er) { /* ignore */ } return;
            }
            const cur = curLine(c);
            if (cur && cur.id === id) return lineGoChat(c);
            if (lineSwitch(c, id)) { toast('已切换到「' + l.name + '」'); try { refreshTab(); } catch (er) { /* ignore */ } lineGoChat(c); }
        });
        pg.querySelector('.pp-lines-new').addEventListener('click', async () => {
            const r = await dialog({ title: '新建剧情线', text: '新的线是完全空白的，从头开始。名字和描述都可以不填。', fields: [{ k: 'name', label: '名字', ph: '不填自动命名，如：支线1' }, { k: 'rel', label: '描述 / 关系设定', ph: '如：恋人', type: 'textarea' }], ok: '创建并进入' });
            if (!r) return;
            const ls = lineInit(c);
            let name = clip(r.name || '', 12).replace(/…$/, ''); if (!name) name = lineAutoName(ls);
            if (ls.some(x => x.name === name)) return toast('已经有同名的剧情线');
            if (lineBusy(c)) return toast('正在生成内容，等生成完再新建');
            try { flushData(); } catch (e) { /* ignore */ }
            const l = { id: uid(), name, rel: clip(r.rel || '', 300), snap: null, blank: true }; ls.push(l);
            const cur = curLine(c); cur.snap = lineSnap(c); c.line = l.id;   // 主线数据原样收进它的 snap，一点不动
            c.log = []; c.last = ''; c.time = '';                               // 新线：完全空白
            saveData(); toast('已创建「' + name + '」'); try { refreshTab(); } catch (e) { /* ignore */ }
            lineGoChat(c);
        });
    }, 'pp-white');
}
// 切换后刷新：关掉剧情线页，重开下面的聊天页 / 人物页
function lineReopen(kind, id) {
    return () => setTimeout(() => {
        pop();
        setTimeout(() => { pop(); setTimeout(() => { const c = findChat(id); if (kind === 'chat' && c) openChat(c); else if (kind === 'person') openPerson(id); }, 280); }, 120);
    }, 350);
}
