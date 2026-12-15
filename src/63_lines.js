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
function openLines(p, after) {
    const c = lineChatFor(p);
    if (!c || c.group) return toast('这里没有可以分剧情线的聊天');
    push(pg => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('剧情线')}<div class="pp-scroll pp-lines"><div class="pp-lines-tip">「${esc(dn(c))}」的每条剧情线各有自己的聊天记录、关系设定、亲密度、备注、记忆和TA的世界${c.isUser ? '、空间、朋友圈' : ''}，互不影响；表情包、气泡、聊天背景等设置共用。点一条即可切换。</div><div class="pp-lines-l"></div><button type="button" class="pp-ypill pp-lines-new">＋ 新建剧情线</button></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-lines-l');
        const draw = () => {
            const ls = linesOf(c) || [{ id: 'main', name: '主线', rel: '' }]; const cur = curLine(c) || ls[0];
            box.innerHTML = ls.map(l => `<div class="pp-line-i ${l.id === cur.id ? 'pp-on' : ''}" data-id="${l.id}" role="button"><div class="pp-line-m"><b>${esc(l.name)}${l.id === cur.id ? '<em>当前</em>' : ''}</b><small>${esc(l.rel ? '关系 / 身份：' + l.rel : '未填写关系设定（按人设和原来的关系）')}</small></div><button type="button" class="pp-ib pp-line-ed" aria-label="编辑">✎</button>${ls.length > 1 ? '<button type="button" class="pp-ib pp-line-del" aria-label="删除">✕</button>' : ''}</div>`).join('');
        };
        const done = sw => { draw(); try { refreshTab(); } catch (e) { /* ignore */ } if (sw && after) after(); };
        draw();
        box.addEventListener('click', async e => {
            const row = e.target.closest('.pp-line-i'); if (!row) return;
            const id = row.dataset.id; const ls = lineInit(c); const l = ls.find(x => x.id === id); if (!l) return;
            if (e.target.closest('.pp-line-ed')) {
                const r = await dialog({ title: '编辑剧情线', fields: [{ k: 'name', label: '名字', val: l.name, ph: '如：养父线' }, { k: 'rel', label: '关系设定 / 身份', val: l.rel || '', ph: '如：养父', type: 'textarea' }], ok: '保存' });
                if (!r) return; l.name = clip(r.name, 12) || l.name; l.rel = clip(r.rel || '', 300); saveData(); done(curLine(c).id === id); return;
            }
            if (e.target.closest('.pp-line-del')) {
                const ok = await dialog({ title: '删除剧情线', text: `确定删除「${l.name}」吗？这条线的聊天记录和相关内容会一起删除，无法恢复。`, ok: '删除' });
                if (!ok) return;
                const wasCur = curLine(c).id === id;
                if (wasCur) { const nx = ls.find(x => x.id !== id); if (!lineSwitch(c, nx.id)) return; }
                c.lines = c.lines.filter(x => x.id !== id); saveData(); toast('已删除'); done(wasCur); return;
            }
            if (lineSwitch(c, id)) { toast('已切换到「' + l.name + '」'); done(true); }
        });
        pg.querySelector('.pp-lines-new').addEventListener('click', async () => {
            const r = await dialog({ title: '新建剧情线', fields: [{ k: 'name', label: '名字', ph: '如：恋爱线' }, { k: 'rel', label: '关系设定 / 身份', ph: '如：恋人', type: 'textarea' }], ok: '创建并切换' });
            if (!r) return;
            const name = clip(r.name, 12); if (!name) return toast('请填写剧情线名字');
            const ls = lineInit(c); if (ls.some(x => x.name === name)) return toast('已经有同名的剧情线');
            const l = { id: uid(), name, rel: clip(r.rel || '', 300), snap: null }; ls.push(l);
            if (lineBusy(c)) { saveData(); toast('已创建；正在生成内容，等生成完再切换'); draw(); return; }
            const cur = curLine(c); cur.snap = lineSnap(c); c.line = l.id;   // 新线：空白开始
            saveData(); toast('已创建并切换到「' + name + '」'); done(true);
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
