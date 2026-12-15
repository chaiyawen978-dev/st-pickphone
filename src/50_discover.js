/* ---------------- 发现 tab ---------------- */
const DISC_IC = {
    moments: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#86cf5f"/><circle cx="15" cy="15" r="7.5" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="15" cy="15" r="2.6" fill="#fff"/></svg>',
    forum: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#69aff2"/><path d="M8.5 11.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-4l-3.5 2.6V19.5a3 3 0 0 1-2.5-3z" fill="#fff"/></svg>',
    space: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f4a77c"/><path d="M15 7.5l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff"/></svg>',
    company: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f6a24f"/><path d="M15 22s-7-4.2-7-9.2A3.9 3.9 0 0 1 15 10.6a3.9 3.9 0 0 1 7 2.2c0 5-7 9.2-7 9.2z" fill="#fff"/></svg>',
    welfare: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f6d35c"/><path d="M8 13h14v9H8zM7 10.5h16v3H7zM15 10.5V22M15 10.5c-1-2.4-4.5-3-4.5-1s3.5 1 4.5 1zm0 0c1-2.4 4.5-3 4.5-1s-3.5 1-4.5 1z" fill="#fff"/></svg>',
    archive: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#6c9df0"/><path d="M8 10.5a2 2 0 0 1 2-2h3.5l1.8 2H20a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#fff"/></svg>',
};
function tabDiscover(page) {
    const g = (rows) => `<div class="pp-dgroup">${rows.map(([k, n]) => `<button type="button" class="pp-drow" data-k="${k}"><i class="pp-dic">${DISC_IC[k]}</i><span>${n}</span>${(k === 'welfare' && !checkedToday()) || (k === 'moments' && D.moNew) ? '<em class="pp-dot"></em>' : ''}</button>`).join('')}</div>`;
    page.innerHTML = `<div class="pp-tophd"><h1>发现</h1></div><div class="pp-disc">${g([['moments', '朋友圈'], ['forum', '论坛体'], ['space', '空间']])}${g([['company', '陪伴模式'], ['welfare', '福利屋']])}${g([['archive', '存档']])}</div>`;
    page.querySelectorAll('.pp-drow').forEach(b => b.addEventListener('click', () => ({ moments: openMoments, forum: openForum, space: openSpace, company: openCompany, welfare: openWelfare, archive: openArchive })[b.dataset.k]()));
    // 亲密度 200「人物主动发朋友圈」：打开发现时，久没发圈的人可能会发一条新的
    runAutoMoments(() => { if (page.isConnected && curTab === 'discover') { const r = page.querySelector('.pp-drow[data-k=moments]'); if (r && !r.querySelector('.pp-dot')) r.insertAdjacentHTML('beforeend', '<em class="pp-dot"></em>'); } stack.forEach(e => { if (e.el._moDraw) try { e.el._moDraw(); } catch (er) { /* ignore */ } }); });
}

/* 朋友圈 */
function openMoments() {
    push((pg) => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('朋友圈', { right: `<button type="button" class="pp-ib pp-m-re" aria-label="重新生成">${I.refresh}</button><button type="button" class="pp-ib pp-m-add" aria-label="发圈">${I.plus}</button>` })}<div class="pp-scroll pp-mlist"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-mlist');
        const draw = () => {
            box.innerHTML = (D.moments || []).map(m => {
                const p = m.author === (curChar() || {}).name || m.author === '我' ? { owner: true, name: ownerName() } : personForName(m.author);
                return `<div class="pp-mo" data-id="${m.id}">${avatarHTML(p, 'pp-av44')}<div class="pp-mo-m"><b class="pp-mo-n">${esc(p.owner ? ownerName() : m.author)}</b>${m.text ? `<p>${esc(m.text)}</p>${m.tr && biOn() ? `<p class="pp-mo-tr">${esc(m.tr)}</p>` : ''}` : ''}${m.image ? `<div class="pp-mo-img">${I.photo}<span>${esc(m.image)}</span></div>` : ''}<div class="pp-mo-meta"><span>${esc(m.time || '')} 回复由AI生成${visTag(m)}</span><button type="button" class="pp-mo-dots">··</button></div>${(() => { const lk = moLikes(m), cs = moComments(m); return lk.length || cs.length ? `<div class="pp-mo-fb">${lk.length ? `<div class="pp-mo-likes">${I.heart}<span>${lk.map(esc).join('，')}</span></div>` : ''}${cs.map(c => `<div class="pp-mo-c" role="button" data-ci="${(m.comments || []).indexOf(c)}"><b>${esc(c.from)}</b>${c.to ? `回复<b>${esc(c.to)}</b>` : ''}：${esc(c.text)}${c.tr && biOn() ? `<span class="pp-mo-ctr">${esc(c.tr)}</span>` : ''}</div>`).join('')}</div>` : ''; })()}</div></div>`;
            }).join('') || '<div class="pp-empty">还没有动态</div>';
        };
        pg._moDraw = quiet => { if (!quiet) { D.moNew = false; saveData(); } draw(); };
        try { moTick(); } catch (e) { /* ignore */ } moSchedule();
        const auto = () => runAutoMoments(() => { if (box.isConnected) pg._moDraw(); });
        const run = () => lazy(box, () => !!D.moments, () => once('moments', genMoments), () => { draw(); auto(); }, 'list');
        if (D.moNew) { D.moNew = false; saveData(); }
        run();
        // ·· 点赞 / 评论：算作和发布者的朋友圈互动
        box.addEventListener('click', e => {
            const b = e.target.closest('.pp-mo-dots'); if (!b) return;
            const m = (D.moments || []).find(x => x.id === b.closest('.pp-mo').dataset.id); if (!m) return;
            const me = ownerName(); const ch = curChar() || {};
            const au = m.author === ch.name || m.author === '我' ? personById('owner') : personByName(m.author);
            const bump = () => { if (au && au.id) bumpIntim(au.id, 'mo'); };
            m.likes = m.likes || []; m.comments = m.comments || [];
            const liked = m.likes.includes(me);
            const mine = m.author === ch.name || m.author === '我';
            actionSheet([
                ...(mine ? [{ label: '修改可见范围（' + visText(m.vis) + '）', fn: () => openVisPick(m.vis, v => { m.vis = v; saveData(); draw(); toast('可见范围：' + visText(v)); }) }] : []),
                { label: liked ? '取消赞' : '赞', fn: () => { if (liked) m.likes = m.likes.filter(x => x !== me); else { m.likes.push(me); bump(); } saveData(); draw(); } },
                { label: '评论', fn: async () => { const r = await dialog({ title: '评论', fields: [{ k: 'v', ph: '说点什么' }], ok: '发送' }); if (!r || !r.v) return; const mc = { from: me, to: '', text: r.v, at: Date.now() }; m.comments.push(mc); bump(); saveData(); draw(); moReplyBack(m, mc); } },
            ]);
        });
        // 1.4.3 点别人的评论：回复TA，TA过一会儿会回你
        const moReplyBack = (m, mc) => {
            const p = moReplyTarget(m, mc); if (!p) return;
            once('moreply:' + m.id, () => genMoReply(m, mc, p)).then(() => { if (box.isConnected) draw(); }).catch(e => console.warn('[捡手机] 朋友圈回复', e));
        };
        box.addEventListener('click', async e => {
            const cEl = e.target.closest('.pp-mo-c'); if (!cEl) return;
            const m = (D.moments || []).find(x => x.id === cEl.closest('.pp-mo').dataset.id); if (!m) return;
            const c = (m.comments || [])[+cEl.dataset.ci]; const me = ownerName(); if (!c || c.from === me) return;
            const r = await dialog({ title: '回复' + dnName(c.from), fields: [{ k: 'v', ph: '回复' + dnName(c.from) }], ok: '发送' }); if (!r || !r.v) return;
            const mc = { from: me, to: c.from, text: r.v, at: Date.now() }; m.comments.push(mc);
            const au = m.author === (curChar() || {}).name || m.author === '我' ? personById('owner') : personByName(m.author); if (au && au.id) bumpIntim(au.id, 'mo');
            saveData(); draw(); moReplyBack(m, mc);
        });
        pg.querySelector('.pp-m-re').addEventListener('click', () => { D.moKeep = (D.moments || []).filter(m => m && (m.mine || m.vis || m.auto)); D.moments = null; run(); });
        pg.querySelector('.pp-m-add').addEventListener('click', () => openPostMoment(draw));
    });
}
function openPostMoment(after) {
    push((pg) => {
        pg.classList.add('pp-white');
        let type = 'ai';
        pg.innerHTML = `${header('发圈', { right: '<button type="button" class="pp-hd-txt pp-pub">发布</button>' })}<div class="pp-scroll pp-form"><textarea class="pp-f-ta pp-big-ta" placeholder="说些什么..."></textarea><button type="button" class="pp-addimg">${I.plus}</button><div class="pp-addimg-desc"></div>
<div class="pp-f-row"><span>类型</span><div class="pp-chips pp-chips-in"><button type="button" class="pp-chip pp-on pp-dark" data-t="ai">AI回复</button><button type="button" class="pp-chip" data-t="custom">自定义</button></div></div>
<div class="pp-f-row pp-f-vis" role="button"><span class="pp-f-ic">${LOCK_IC}</span><span>谁可以看</span><span class="pp-who-v pp-vis-v">公开</span><span class="pp-chev">${I.chevR}</span></div>
<div class="pp-f-row pp-f-rowc"><span class="pp-f-ic">${I.edit}</span><span>指定互动人物</span><span class="pp-who-v"></span></div>
<div class="pp-f-row"><span class="pp-f-ic">${I.photo}</span><span>图像识别(10金币)</span><label class="pp-switch"><input type="checkbox" disabled><i></i></label></div></div>`;
        bindBack(pg);
        let img = '', vis = { m: 'all', names: [] };
        pg.querySelector('.pp-f-vis').addEventListener('click', () => openVisPick(vis, v => { vis = v; pg.querySelector('.pp-vis-v').textContent = visText(v); }));
        pg.querySelector('.pp-addimg').addEventListener('click', async () => { const r = await dialog({ title: '添加配图', fields: [{ k: 'v', ph: '配图里是什么', val: img }], ok: '好' }); if (r) { img = r.v; pg.querySelector('.pp-addimg-desc').textContent = img ? '配图：' + img : ''; } });
        pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(b => b.addEventListener('click', () => { type = b.dataset.t; pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(x => x.classList.toggle('pp-on', x === b)); pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(x => x.classList.toggle('pp-dark', x === b)); }));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => toast('评论会来自这部手机里的联系人'));
        pg.querySelector('.pp-pub').addEventListener('click', async () => {
            const text = pg.querySelector('.pp-big-ta').value.trim();
            if (!text && !img) return toast('说些什么吧');
            const post = { id: uid(), author: (curChar() || {}).name || '我', text, image: img, time: msgHM(), likes: [], comments: [], vis, mine: 1, at: Date.now() };
            D.moments = [post, ...(D.moments || [])]; saveData();
            pop(); after && after(); toast('发布成功', true);
            if (type === 'ai' && !visNames(post).length) { toast(vis.m === 'self' ? '仅自己可见，不会有人看到和互动' : '没有能看到这条动态的人'); return; }
            if (type === 'ai') { try { await once('mreply', () => genMomentReplies(post)); after && after(); } catch (e) { toast(e.message); } }
        });
    });
}

/* 论坛体 */
// 1.4.2：一次生成多种类型、多篇；NPC 也会发帖和回帖；1.4.4 新增 7 种类型、可选发帖人
let FGEN = null;   // { run, done, total, made, fail, subs }
let forumKind = '';
// 1.4.4 选谁来发帖：AI 挑 / 角色 / 联系人 / NPC / 用户本人；cb({ name, isUser, label }) ，AI 挑时 name 为空
function forumPosterSheet(cb) {
    const ch = curChar() || {}; const u = curUser() || {};
    const seen = new Set(); const items = [{ label: 'AI挑选（角色 / 联系人 / NPC）', fn: () => cb({ name: '', label: 'AI挑选' }) }];
    // 1.4.6 先列所有角色（角色卡 + 手机里的所有联系人），再列「我」和自定义 NPC
    forumMains().forEach(n => { if (seen.has(n)) return; seen.add(n); items.push({ label: n + '（角色）', fn: () => cb({ name: n, isUser: false, label: n }) }); });
    let meItem = null;
    allPeople().filter(p => p && p.name).forEach(p => {
        if (seen.has(p.name)) return;
        const me = p.owner && ch.isMe;
        if (me) { seen.add(p.name); meItem = { label: p.name + '（我）', fn: () => cb({ name: p.name, isUser: true, label: p.name }) }; return; }
        if (p.isUser) return;
        seen.add(p.name);
        items.push({ label: p.name + (p.owner ? '（角色）' : ''), fn: () => cb({ name: p.name, isUser: false, label: p.name }) });
    });
    if (meItem) items.push(meItem);
    else if (!ch.isMe && u.name && !seen.has(u.name)) items.push({ label: `我（${u.name}）`, fn: () => cb({ name: u.name, isUser: true, label: u.name }) });
    items.push({ label: '其他NPC（自己填名字）', fn: async () => { const r = await dialog({ title: '谁来发帖', fields: [{ k: 'v', ph: 'NPC 名字，如：楼下咖啡店老板' }], ok: '确定' }); if (r && r.v && r.v.trim()) cb({ name: clip(r.v.trim(), 16).replace(/…$/, ''), label: r.v.trim() }); } });
    actionSheet(items);
}
function forumGenMany(kinds, n, poster) {
    if (FGEN && FGEN.run) return FGEN.promise;
    const g = FGEN = { run: true, done: 0, total: n, made: 0, fail: 0, subs: FGEN ? FGEN.subs : new Set() };
    const ping = () => g.subs.forEach(f => { try { f(g); } catch (e) { /* ignore */ } });
    g.promise = genForumMany(kinds, n, (d, t, m) => { g.done = d; g.made = m; ping(); }, poster || '').then(r => { g.fail = r.fail; g.made = r.made; g.run = false; ping(); return r; }, e => { g.run = false; g.fail = n; ping(); throw e; });
    ping();
    return g.promise;
}
function openForum() {
    forumKind = '';
    push((pg) => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('论坛体', { right: `<button type="button" class="pp-ib pp-f-add" aria-label="发布">${I.plus}</button>` })}<div class="pp-fk-bar"></div><div class="pp-scroll pp-flist"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-flist'), bar = pg.querySelector('.pp-fk-bar');
        const draw = () => {
            if (!box.isConnected) return;
            const all = D.forum || [];
            const kinds = FORUM_KINDS.map(k => k[0]).filter(k => all.some(f => (f.kind || '帖子') === k));
            if (forumKind && !kinds.includes(forumKind)) forumKind = '';
            bar.innerHTML = kinds.length > 1 ? `<div class="pp-fk-tabs">${['', ...kinds].map(k => `<button type="button" class="pp-fk-t ${k === forumKind ? 'pp-on' : ''}" data-k="${k}">${k || '全部'}</button>`).join('')}</div>` : '';
            const fs = forumKind ? all.filter(f => (f.kind || '帖子') === forumKind) : all;
            const g = FGEN;
            const prog = g && g.run ? `<div class="pp-gen-card pp-fgen-p">${skeleton('text', 2)}<span>正在生成论坛内容 ${g.done}/${g.total}…</span></div>` : '';
            box.innerHTML = prog + (fs.length ? fs.map(f => `<button type="button" class="pp-fc" data-id="${f.id}"><div class="pp-fc-h"><em class="pp-fk pp-fk-${FORUM_KINDS.findIndex(k => k[0] === (f.kind || '帖子'))}">${esc(f.kind || '帖子')}</em><b>${esc(f.title)}</b></div>${f.heat ? `<small class="pp-fc-heat">热度 ${esc(f.heat)}</small>` : ''}<p>${esc(clip(f.content, 80))}</p><div class="pp-fc-f"><span>${esc(f.author)}</span><span>${I.comment}${f.replies.length}</span></div></button>`).join('') : (prog ? '' : `<div class="pp-empty-card">${I.pencil}<span>这里是空的～点击右上角+号做饭吧</span></div>`));
            box.querySelectorAll('.pp-fc').forEach(b => b.addEventListener('click', () => { const f = all.find(x => x.id === b.dataset.id); if (f) openForumPost(f, draw); }));
        };
        bar.addEventListener('click', e => { const b = e.target.closest('.pp-fk-t'); if (!b) return; forumKind = b.dataset.k; draw(); });
        const sub = g => { if (!box.isConnected) { g.subs.delete(sub); return; } draw(); };
        if (FGEN) FGEN.subs.add(sub); else FGEN = { run: false, subs: new Set([sub]) };
        draw();
        pg.querySelector('.pp-f-add').addEventListener('click', () => actionSheet([
            { label: '批量生成（选类型和篇数）', fn: () => openForumGen(sub) },
            { label: '让AI生成一篇（选发帖人）', fn: () => forumPosterSheet(async who => { box.prepend(el(`<div class="pp-gen-card">${skeleton('text', 3)}<span>正在生成${who.name ? '「' + esc(who.name) + '」的' : ''}帖子…</span></div>`)); try { await once('forum', () => genForum(who.name ? { author: who.name, isUser: !!who.isUser } : null)); } catch (e) { toast(e.message); } draw(); }) },
            { label: '自己发布', fn: () => openForumWrite(draw) },
        ]));
    });
}
// 选类型和篇数，一次生成
function openForumGen(sub) {
    push(pg => {
        pg.classList.add('pp-white');
        const S0 = S(); const last = S0.forumGen || {};
        const sel = new Set((Array.isArray(last.kinds) && last.kinds.length ? last.kinds : ['帖子', '八卦', '树洞', '吐槽']).filter(k => FORUM_KINDS.some(x => x[0] === k)));
        let n = [3, 5, 8, 10].includes(+last.n) ? +last.n : 5;
        pg.innerHTML = `${header('批量生成论坛')}<div class="pp-scroll pp-form pp-fgen">
<div class="pp-f-row pp-f-col"><span>内容类型（可多选）</span><div class="pp-chips pp-fgen-k">${FORUM_KINDS.map(([k, d]) => `<button type="button" class="pp-chip ${sel.has(k) ? 'pp-on' : ''}" data-k="${k}" title="${esc(d)}">${k}</button>`).join('')}</div><small class="pp-fgen-tip">选中的类型轮流分配篇数；发帖、回帖的除了主角和联系人，还有这个世界里的 NPC 和路人网友</small></div>
<div class="pp-f-row pp-f-rowc pp-fgen-who"><span>发帖人</span><span class="pp-who-v">AI挑选</span></div>
<div class="pp-f-row"><span>篇数</span><div class="pp-seg pp-fgen-n">${[3, 5, 8, 10].map(x => `<button type="button" data-v="${x}" class="${x === n ? 'pp-on' : ''}">${x}</button>`).join('')}</div></div>
<button type="button" class="pp-ybtn pp-fgen-go">开始生成</button></div>`;
        bindBack(pg);
        pg.querySelectorAll('.pp-fgen-k .pp-chip').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (sel.has(k)) sel.delete(k); else sel.add(k); b.classList.toggle('pp-on', sel.has(k)); }));
        let poster = '';
        pg.querySelector('.pp-fgen-who').addEventListener('click', () => forumPosterSheet(w => { poster = w.name; pg.querySelector('.pp-fgen-who .pp-who-v').textContent = w.label; }));
        pg.querySelectorAll('.pp-fgen-n button').forEach(b => b.addEventListener('click', () => { n = +b.dataset.v; pg.querySelectorAll('.pp-fgen-n button').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        pg.querySelector('.pp-fgen-go').addEventListener('click', () => {
            if (FGEN && FGEN.run) return toast('上一批还在生成中');
            if (!sel.size) return toast('至少选一种类型');
            const kinds = FORUM_KINDS.map(k => k[0]).filter(k => sel.has(k));
            S0.forumGen = { kinds, n }; saveSettings();
            forumKind = '';
            if (FGEN && sub) FGEN.subs.add(sub);
            pop();
            forumGenMany(kinds, n, poster).then(r => { toast(r.fail ? `生成了 ${r.made} 篇，${r.fail} 篇失败` : `生成了 ${r.made} 篇`, !r.fail); }, e => toast(e.message));
        });
    });
}
function openForumWrite(after) {
    push((pg) => {
        pg.classList.add('pp-white');
        let who = (curChar() || {}).name || 'TA';
        pg.innerHTML = `${header('论坛体', { right: '<button type="button" class="pp-hd-txt pp-pub">发布</button>' })}<div class="pp-scroll pp-form"><input class="pp-f-title" placeholder="输入标题" maxlength="40"><textarea class="pp-f-ta pp-big-ta" placeholder="说些什么..."></textarea><button type="button" class="pp-addimg">${I.plus}</button>
<div class="pp-f-row pp-f-rowc"><span class="pp-f-ic">${I.edit}</span><span>指定发布人物</span><span class="pp-who-v">${esc(who)}</span></div></div>`;
        bindBack(pg);
        pg.querySelector('.pp-addimg').addEventListener('click', () => toast('论坛体暂时只支持文字'));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => {
            actionSheet(allPeople().slice(0, 8).map(p => ({ label: p.name, fn: () => { who = p.name; pg.querySelector('.pp-who-v').textContent = who; } })));
        });
        pg.querySelector('.pp-pub').addEventListener('click', async () => {
            const title = pg.querySelector('.pp-f-title').value.trim(), content = pg.querySelector('.pp-big-ta').value.trim();
            if (!title && !content) return toast('请输入标题或内容');
            const btn = pg.querySelector('.pp-pub'); btn.textContent = '发布中…'; btn.disabled = true;
            try { const f = await once('forum', () => genForum({ title, content, author: who })); pop(); after && after(); if (f) openForumPost(f, after); }
            catch (e) { toast(e.message); btn.textContent = '发布'; btn.disabled = false; }
        });
    });
}
function openForumPost(f, after) {
    push((pg) => {
        pg.classList.add('pp-white');
        const draw = () => {
            const kind = f.kind || '帖子';
            pg.innerHTML = `${header(esc(kind), { right: `<button type="button" class="pp-ib pp-fp-del" aria-label="删除">${I.trash}</button>` })}<div class="pp-scroll pp-fp"><h2>${esc(f.title)}</h2>${f.ttr && biOn() ? `<div class="pp-tr pp-fp-ttr">${esc(f.ttr)}</div>` : ''}${f.heat ? `<div class="pp-fc-heat">热度 ${esc(f.heat)}</div>` : ''}<div class="pp-fp-a">${avatarHTML(personForName(f.author), 'pp-av32')}<span>${esc(f.author)}</span><time>${esc(f.time || '')}</time></div><div class="pp-fp-c">${esc(f.content)}${f.ctr && biOn() ? `<div class="pp-tr">${esc(f.ctr)}</div>` : ''}</div><div class="pp-fp-rh">全部回复 ${f.replies.length}</div>${f.replies.map((r, i) => `<div class="pp-fp-r">${avatarHTML(personForName(r.who || r.nick), 'pp-av32')}<div><b><span class="pp-fp-nk">${esc(r.nick)}${r.nick === f.author ? '<i class="pp-fp-lz">楼主</i>' : ''}${r.who && r.who !== r.nick ? `<i class="pp-fp-who">${esc(r.who)}</i>` : ''}</span><em>${i + 2}楼</em></b><p>${r.to ? `<span class="pp-fp-to">回复 ${esc(r.to)}：</span>` : ''}${esc(r.text)}</p>${r.tr && biOn() ? `<div class="pp-tr pp-fp-tr">${esc(r.tr)}</div>` : ''}</div></div>`).join('')}<button type="button" class="pp-fp-more">${busy.has('fmore:' + f.id) ? '正在加楼…' : '再来几楼（NPC / 网友回复）'}</button></div>`;
            bindBack(pg);
            pg.querySelector('.pp-fp-del').addEventListener('click', () => { D.forum = (D.forum || []).filter(x => x !== f); saveData(); pop(); after && after(); });
            pg.querySelector('.pp-fp-more').addEventListener('click', async e => {
                if (busy.has('fmore:' + f.id)) return;
                e.currentTarget.textContent = '正在加楼…';
                try { const n2 = await once('fmore:' + f.id, () => genForumReplies(f)); toast(`新增 ${n2} 条回复`); try { await forumFillTr(f); } catch (e3) { /* ignore */ } } catch (er) { toast(er.message); }
                if (pg.isConnected) { const sc = pg.querySelector('.pp-scroll'); const y = sc ? sc.scrollTop : 0; draw(); const sc2 = pg.querySelector('.pp-scroll'); if (sc2) sc2.scrollTop = y; }
                if (after) after();
            });
        };
        draw();
        // 1.4.8 漏了翻译的外语行：一次批量补译后重画
        if (biOn() && forumMissing(f).length && !busy.has('ftr:' + f.id)) once('ftr:' + f.id, () => forumFillTr(f)).then(n => { if (n && pg.isConnected) { const sc = pg.querySelector('.pp-scroll'); const y = sc ? sc.scrollTop : 0; draw(); const sc2 = pg.querySelector('.pp-scroll'); if (sc2) sc2.scrollTop = y; } }, () => {});
    });
}

/* 空间 */
const SPACE_IC = {
    letter: ['#ffe2c4', '#ffcfa0', '<rect x="13" y="17" width="22" height="15" rx="3" fill="#ffb87a"/><path d="M13.5 18.5l10.5 7.5 10.5-7.5" stroke="#fff3e6" stroke-width="2" fill="none"/>'],
    impress: ['#ffd9e6', '#ffc0d4', '<path d="M24 34s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z" fill="#ff8fa6"/>'],
    diary: ['#d8e9ff', '#bcd8ff', '<rect x="16" y="13" width="17" height="22" rx="3" fill="#7fb4f5"/><path d="M24.5 27s-4-2.4-4-5a2 2 0 0 1 4-1 2 2 0 0 1 4 1c0 2.6-4 5-4 5z" fill="#e6f0ff"/><rect x="14" y="17" width="3" height="3" rx="1" fill="#5d9be8"/><rect x="14" y="25" width="3" height="3" rx="1" fill="#5d9be8"/>'],
    whisper: ['#e6dcff', '#d3c3ff', '<path d="M14 21a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6h-6l-5 3.5V29a6 6 0 0 1-3-5z" fill="#a98bf5"/><path d="M24 26s-3.5-2-3.5-4.2a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 2.2-3.5 4.2-3.5 4.2z" fill="#efe8ff"/>'],
    praise: ['#d9f7d2', '#bff0b3', '<path d="M17 23h4v11h-4zM21 23l4-8c2 0 3 1.5 2.5 3.5L27 22h5a2 2 0 0 1 2 2.4l-1.6 7.5A2.6 2.6 0 0 1 29.9 34H21z" fill="#6fd064"/>'],
    mood: ['#fff2c2', '#ffe69a', '<circle cx="24" cy="24" r="10" fill="#ffd54d"/><circle cx="20.5" cy="22" r="1.4" fill="#b58a1c"/><circle cx="27.5" cy="22" r="1.4" fill="#b58a1c"/><path d="M20 26.5c2.2 2.2 5.8 2.2 8 0" stroke="#b58a1c" stroke-width="1.8" fill="none" stroke-linecap="round"/>'],
    memory: ['#ffdff5', '#ffc8ee', '<path d="M17 25a5 5 0 0 1 4-7 6 6 0 0 1 10 1 4.5 4.5 0 0 1 1 8.5H19a3.5 3.5 0 0 1-2-2.5z" fill="#f58fd0"/><circle cx="19" cy="32" r="2" fill="#f58fd0"/><circle cx="16" cy="35.5" r="1.2" fill="#f58fd0"/>'],
};
function spaceIcon(k) { const [a, b, body] = SPACE_IC[k]; return `<svg viewBox="0 0 48 48"><defs><radialGradient id="ppS${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#ppS${k})"/>${body}</svg>`; }
function openSpace() {
    push((pg) => {
        const ch = curChar() || { name: 'TA' };
        pg.classList.add('pp-yellow');
        pg.innerHTML = `<div class="pp-scroll pp-space"><div class="pp-yhd"><div class="pp-wm">SPACE<br>MY HERE</div>${MASCOT}<button type="button" class="pp-ib pp-back pp-yback">${I.back}</button><h2>空间</h2></div>
<div class="pp-sp-card"><p>邀请TA入驻空间,即可在TA的空间里,偷看TA写的日记、查看给你写的信、以及TA想说的悄悄话等等,收获爆表的甜蜜指数!</p><div class="pp-sp-who">${avatarHTML({ owner: true, name: ch.name }, 'pp-av54')}<div><b>${esc(ch.name)} 已入驻</b><span>这是TA自己的手机，空间里的一切都看得见</span></div></div><button type="button" class="pp-bbtn pp-sp-inv">邀请</button></div>
<div class="pp-sp-h"><i></i><b>TA的空间</b><i></i></div>
<div class="pp-sp-grid">${WORLD_CARDS.map(w => `<button type="button" class="pp-sp-g" data-w="${w.k}"><i>${WORLD_ICON[w.k]}</i><span>${w.name}</span></button>`).join('')}</div>
<div class="pp-sp-h"><i></i><b>来空间看TA</b><i></i></div>
${SPACE_ROWS.map(r => `<button type="button" class="pp-sp-row" data-k="${r.k}"><i class="pp-sp-ic">${spaceIcon(r.k)}</i><div><b>${r.name}</b><span>${r.sub}</span></div></button>`).join('')}</div>`;
        bindBack(pg);
        pg.querySelector('.pp-sp-inv').addEventListener('click', () => toast(`${ch.name} 已经在空间里啦`, true));
        pg.querySelectorAll('.pp-sp-row').forEach(b => b.addEventListener('click', () => openSpaceItem(b.dataset.k)));
        pg.querySelectorAll('.pp-sp-g').forEach(b => b.addEventListener('click', () => openWorldCard(personById('owner'), b.dataset.w)));
    });
}
function openSpaceItem(k) {
    const row = SPACE_ROWS.find(x => x.k === k);
    push((pg) => {
        pg.classList.add('pp-yellow');
        pg.innerHTML = `${header(row.name, { cls: 'pp-hd-y', right: `<button type="button" class="pp-ib pp-s-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll"><div class="pp-sp-paper"><div class="pp-sp-ph"><i class="pp-sp-ic">${spaceIcon(k)}</i><b>${row.sub}</b></div><div class="pp-sp-text"></div></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sp-text');
        const draw = () => {
            const t = (D.space[k] && D.space[k].text) || '';
            if (k === 'impress') { const lines = t.split('\n'); const tagLine = lines.find(l => /#/.test(l)) || ''; const [tagO, tagT] = tagLine.split('|||'); const tags = tagO.match(/#[^#\s]+/g) || []; box.innerHTML = `<div class="pp-tags pp-tags-big">${tags.map(x => `<span>${esc(x.slice(1))}</span>`).join('')}</div>${tagT && biOn() ? `<div class="pp-sp-tr">${esc(tagT.trim())}</div>` : ''}${spaceTextHTML(lines.filter(l => l !== tagLine).join('\n').trim())}`; }
            else box.innerHTML = spaceTextHTML(t);
        };
        const run = () => lazy(box, () => !!(D.space[k] && D.space[k].text), () => once('space:' + k, () => genSpace(k)), draw, 'text');
        run();
        pg.querySelector('.pp-s-re').addEventListener('click', () => { delete D.space[k]; run(); });
    });
}

/* 陪伴模式 */
function openCompany() {
    push((pg, entry) => {
        pg.classList.add('pp-yellow');
        let who = null, act = '';
        pg.innerHTML = `<div class="pp-scroll pp-comp"><div class="pp-yhd pp-yhd-c"><div class="pp-wm">COMPANY<br>BE WITH ME</div>${MASCOT}<button type="button" class="pp-ib pp-back pp-yback">${I.back}</button><h2 class="pp-h-big">陪伴模式</h2></div>
<div class="pp-comp-rule">1.陪伴模式下,AI人物会陪你一起学习、运动等,还会不时给你鼓励<br>2.每陪伴10分钟将增加1点亲密度,每日上限为10点</div>
<div class="pp-comp-pick"><button type="button" class="pp-comp-sel"><span class="pp-comp-plus">${I.plus}</span><b>点击选择陪伴你的AI</b></button></div>
<div class="pp-comp-acts">${[['学习', I.book], ['工作', I.mouse], ['运动', I.shoe], ['专注', I.bulb]].map(([n, ic]) => `<button type="button" class="pp-comp-a" data-a="${n}">${ic}<span>${n}</span></button>`).join('')}</div></div>
<div class="pp-comp-foot"><button type="button" class="pp-bbtn pp-comp-go">开始</button></div>`;
        bindBack(pg);
        const sel = pg.querySelector('.pp-comp-sel');
        sel.addEventListener('click', () => actionSheet(allPeople().slice(0, 8).map(p => ({ label: p.name, fn: () => { who = p; sel.innerHTML = `${avatarHTML(p, 'pp-av96')}<b>${esc(p.name)}</b><span class="pp-sub">点击更换</span>`; } }))));
        pg.querySelectorAll('.pp-comp-a').forEach(b => b.addEventListener('click', () => { act = b.dataset.a; pg.querySelectorAll('.pp-comp-a').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        pg.querySelector('.pp-comp-go').addEventListener('click', () => {
            if (!who) return toast('请先选择陪伴你的AI');
            if (!act) return toast('请选择陪伴的事项');
            openCompanyRun(who, act);
        });
    });
}
function openCompanyRun(p, act) {
    push((pg, entry) => {
        pg.classList.add('pp-chatpage');
        const t0 = Date.now();
        pg.innerHTML = `${header(esc(p.name) + ' · ' + act, { cls: 'pp-hd-chat' })}<div class="pp-comp-timer"><b>00:00</b><span>${esc(p.name)} 正在陪你${act}</span></div><div class="pp-chat-body"><div class="pp-chat-inner"></div></div><div class="pp-comp-foot"><button type="button" class="pp-bbtn pp-comp-more">让TA说句话</button></div>`;
        bindBack(pg);
        const tm = pg.querySelector('.pp-comp-timer b');
        const iv = setInterval(() => { if (!pg.isConnected) return clearInterval(iv); const s = Math.floor((Date.now() - t0) / 1000); tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
        entry.onPop = () => clearInterval(iv);
        const inner = pg.querySelector('.pp-chat-inner');
        const c = { name: p.name };
        const say = async () => {
            const tip = el(`<div class="pp-typing">对方正在输入…</div>`); inner.appendChild(tip);
            try { const r = await once('comp', () => genCompany(p, act)); if (r) inner.insertAdjacentHTML('beforeend', r.map(x => bubbleHTML({ ...x, tm: msgHM() }, c)).join('')); }
            catch (e) { toast(e.message); }
            tip.remove(); const b = pg.querySelector('.pp-chat-body'); b.scrollTop = b.scrollHeight;
        };
        say();
        pg.querySelector('.pp-comp-more').addEventListener('click', say);
    });
}

/* 福利屋 */
const PRIZES = [['AI增强包', '7天', 'b'], ['聊天卡', '50条', 'p'], ['金币', 'x2', 'y'], ['聊天卡', '200条', 'p'], ['会员卡', '1天', 'g'], ['聊天卡', '100条', 'p'], ['AI增强包', '1天', 'b'], ['金币', 'x10', 'y']];
const CHECK = [3, 3, 4, 4, 5, 6, 12];
function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function checkedToday() { return D && D.checkin && D.checkin.last === today(); }
function openWelfare() {
    push((pg) => {
        pg.classList.add('pp-welfare');
        const draw = () => {
            const ck = D.checkin || { days: 0, last: '' };
            pg.innerHTML = `${header('福利屋', { right: `<span class="pp-coin-pill">${coinSvg()}<b>${D.coins}</b><i class="pp-coin-add">${I.plus}</i></span>` })}<div class="pp-scroll pp-wf">
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>转转乐</b><span>10金币转一次,可随机获得以下奖品</span></div><button type="button" class="pp-ypill pp-spin">转一次</button></div><div class="pp-prize">${PRIZES.map(([a, b, c], i) => `<div class="pp-pz pp-pz-${c}" data-i="${i}"><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>七日打卡</b><span>${checkedToday() ? `已连续打卡${ck.days}天` : '今日还没有打卡哦～'}</span></div><button type="button" class="pp-ypill pp-check">${checkedToday() ? '已打卡' : '打卡'}</button></div><div class="pp-check-row">${CHECK.map((n, i) => `<div class="pp-ck ${i < ck.days % 7 || (checkedToday() && ck.days % 7 === 0 && ck.days > 0) ? 'pp-on' : ''}"><b>${n}</b><span>金币</span></div>`).join('')}</div></section>
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>赚金币</b><span>做任务赚金币</span></div></div><div class="pp-task"><i class="pp-ad">AD</i><div><b>看广告赚金币</b><span>每次观看可获得6金币</span></div><button type="button" class="pp-ypill pp-ad-go">去完成</button></div></section></div>`;
            bindBack(pg);
            pg.querySelector('.pp-spin').addEventListener('click', spin);
            pg.querySelector('.pp-check').addEventListener('click', () => {
                if (checkedToday()) return toast('今天已经打过卡啦');
                const n = CHECK[(D.checkin.days || 0) % 7]; D.checkin.days = (D.checkin.days || 0) + 1; D.checkin.last = today(); D.coins += n; saveData(); toast(`打卡成功，获得${n}金币`, true); draw();
            });
            pg.querySelector('.pp-ad-go').addEventListener('click', async () => { toast('广告播放中…'); await sleep(1500); D.coins += 6; saveData(); toast('获得6金币', true); draw(); });
            pg.querySelector('.pp-coin-add').addEventListener('click', () => toast('去做任务赚金币吧'));
        };
        let spinning = false;
        const spin = async () => {
            if (spinning) return;
            if (D.coins < 10) return toast('金币不足');
            spinning = true; D.coins -= 10; saveData();
            const cells = [...pg.querySelectorAll('.pp-pz')];
            const order = [0, 1, 2, 3, 7, 6, 5, 4];
            const target = Math.floor(Math.random() * 8);
            const steps = 16 + order.indexOf(target);
            for (let s = 0; s <= steps; s++) { cells.forEach(c => c.classList.remove('pp-hit')); cells[order[s % 8]].classList.add('pp-hit'); await sleep(60 + s * 9); }
            const [a, b] = PRIZES[target];
            if (a === '金币') D.coins += b === 'x2' ? 2 : 10;
            saveData(); spinning = false;
            toast(`恭喜获得 ${a} ${b}`, true);
            setTimeout(draw, 900);
        };
        draw();
    });
}
function coinSvg() { return '<svg class="pp-coin" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f7c14a"/><circle cx="10" cy="10" r="6.3" fill="#f9d77a" stroke="#e9a930" stroke-width="1"/><path d="M7 10.5h6M10 7.5v5" stroke="#e9a930" stroke-width="1.4" stroke-linecap="round"/></svg>'; }

/* 存档 */
function openArchive() {
    push((pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('存档')}<div class="pp-scroll"><div class="pp-dgroup pp-dgroup-w">
<button type="button" class="pp-drow" data-k="exp"><i class="pp-dic pp-dic-s">${I.download}</i><span>导出这部手机</span></button>
<button type="button" class="pp-drow" data-k="imp"><i class="pp-dic pp-dic-s">${I.upload}</i><span>导入存档</span></button>
<button type="button" class="pp-drow pp-red" data-k="clr"><i class="pp-dic pp-dic-s">${I.trash}</i><span>清空这部手机的内容</span></button></div><p class="pp-note">存档保存在本机浏览器里，每个角色一部手机，互不影响。</p><input type="file" accept="application/json,.json" hidden></div>`;
        bindBack(pg);
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('[data-k=exp]').addEventListener('click', () => {
            const blob = new Blob([JSON.stringify({ app: 'st-pickphone', v: VERSION, key: DKEY, data: D }, null, 1)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `捡手机-${(curChar() || {}).name || 'TA'}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        });
        pg.querySelector('[data-k=imp]').addEventListener('click', () => fi.click());
        fi.addEventListener('change', async () => {
            try { const j = JSON.parse(await fi.files[0].text()); if (!j || !j.data) throw new Error(); D = Object.assign(blankData(curChar()), j.data); saveData(); toast('导入成功', true); refreshTab(); }
            catch (e) { toast('不是有效的存档文件'); }
            fi.value = '';
        });
        pg.querySelector('[data-k=clr]').addEventListener('click', async () => {
            const ok = await dialog({ title: '清空手机', text: '会删除这部手机里生成的所有内容，确定吗？', ok: '清空' }); if (!ok) return;
            D = blankData(curChar()); saveData(); pop(); toast('已清空'); refreshTab();
        });
    });
}
