/* ---------------- 人物 tab ---------------- */
let peopleSub = 'ai';
function tabPeople(page) {
    page.innerHTML = `<div class="pp-tophd pp-tophd-tabs"><div class="pp-ptabs">${[['ai', 'AI人物'], ['kl', '角色扩列'], ['xxf', '香香饭']].map(([k, n]) => `<button type="button" class="pp-ptab ${peopleSub === k ? 'pp-on' : ''}" data-k="${k}">${n}</button>`).join('')}</div><div class="pp-tophd-r"><button type="button" class="pp-ib pp-people-plus" aria-label="添加">${I.plus}</button></div></div><div class="pp-psub"></div>`;
    page.querySelectorAll('.pp-ptab').forEach(b => b.addEventListener('click', () => { peopleSub = b.dataset.k; tabPeople(page); }));
    page.querySelector('.pp-people-plus').addEventListener('click', () => {
        if (peopleSub === 'xxf') return newPost(page);
        openCreateCard();
    });
    const box = page.querySelector('.pp-psub');
    if (peopleSub === 'ai') drawAiPeople(box);
    else if (peopleSub === 'kl') drawKuolie(box);
    else drawXxf(box);
}
function drawAiPeople(box) {
    box.innerHTML = `<button type="button" class="pp-search">${I.search}<span>点击搜索人物</span></button><div class="pp-plist"></div>`;
    const list = box.querySelector('.pp-plist');
    const draw = (q) => {
        const ps = allPeople().filter(p => !q || p.name.includes(q) || dn(p).includes(q) || (p.intro || '').includes(q) || (p.relation || '').includes(q));
        list.innerHTML = ps.map(p => `<button type="button" class="pp-pi" data-id="${p.id}">${avatarHTML(p, 'pp-av88 pp-sq')}<div class="pp-pi-m"><b>${esc(dn(p))}${genderBadge(p.gender)}</b><p>${esc(p.owner ? (curChar() || {}).desc || '' : [p.relation, p.intro].filter(Boolean).join('｜'))}</p></div></button>`).join('') || '<div class="pp-empty">没有找到</div>';
        list.querySelectorAll('.pp-pi').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    };
    box.querySelector('.pp-search').addEventListener('click', async () => {
        const r = await dialog({ title: '搜索人物', fields: [{ k: 'q', ph: '名字 / 关系 / 关键词' }], ok: '搜索' });
        if (r) draw(r.q);
    });
    lazy(list, () => !!D.contacts, () => once('contacts:' + DKEY, genContacts), () => draw(''), 'list');
}
function genderBadge(g) {
    if (g === '男') return '<span class="pp-gd pp-gd-m">♂</span>';
    if (g === '女') return '<span class="pp-gd pp-gd-f">♀</span>';
    return '';
}

/* ---------------- 人物详情 ---------------- */
const WORLD_ICON = {
    browse: '<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="8" fill="#ffc3d6"/><circle cx="15" cy="25" r="8" fill="#ffb0c8"/><circle cx="33" cy="25" r="8" fill="#ffb0c8"/><circle cx="19" cy="34" r="8" fill="#ff9fbc"/><circle cx="29" cy="34" r="8" fill="#ff9fbc"/><circle cx="24" cy="26" r="5.5" fill="#ffe27a"/></svg>',
    spend: '<svg viewBox="0 0 48 48"><rect x="6" y="13" width="36" height="25" rx="7" fill="#ffcf5a"/><rect x="6" y="13" width="36" height="8" rx="4" fill="#f5b83a"/><rect x="28" y="22" width="14" height="10" rx="5" fill="#fff3c4"/><circle cx="34" cy="27" r="2.3" fill="#f5b83a"/></svg>',
    loc: '<svg viewBox="0 0 48 48"><path d="M8 27l30-14c3-1.3 5 1.5 3 3.5L22 35l-2 8-5-7-8-3c-2-.8-1.6-5 1-6z" fill="#8ecbff"/><path d="M22 35l-2 8-5-7z" fill="#5aa9f0"/></svg>',
    note: '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="27" height="34" rx="5" fill="#ffd07a"/><rect x="15" y="12" width="19" height="25" rx="3" fill="#fff6dc"/><path d="M19 19h11M19 24h11M19 29h7" stroke="#f0b24a" stroke-width="2.4" stroke-linecap="round"/></svg>',
    mail: '<svg viewBox="0 0 48 48"><path d="M30 8a14 14 0 1 0 8 24A12 12 0 0 1 30 8z" fill="#ffd66b"/><circle cx="35" cy="13" r="2" fill="#ffe9a8"/><circle cx="40" cy="20" r="1.5" fill="#ffe9a8"/></svg>',
    mood: '<svg viewBox="0 0 48 48"><path d="M24 40S9 31 9 19.5A8 8 0 0 1 24 15a8 8 0 0 1 15 4.5C39 31 24 40 24 40z" fill="#ff8a9c"/><path d="M17 17c1.5-2 3.5-2.5 5-2" stroke="#ffd0d8" stroke-width="2.4" stroke-linecap="round"/></svg>',
    // 1.4.2 新卡片
    diary: '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="5" fill="#c9a8ff"/><rect x="11" y="7" width="7" height="34" rx="3.5" fill="#a987f0"/><path d="M28 28.5s-5.5-3.3-5.5-6.8a2.8 2.8 0 0 1 5.5-1 2.8 2.8 0 0 1 5.5 1c0 3.5-5.5 6.8-5.5 6.8z" fill="#f4ecff"/></svg>',
    search: '<svg viewBox="0 0 48 48"><circle cx="21" cy="21" r="12" fill="#9fd8ff"/><circle cx="21" cy="21" r="7.5" fill="#e3f4ff"/><path d="M30 30l9 9" stroke="#5aa9f0" stroke-width="5.5" stroke-linecap="round"/><path d="M17 18a5 5 0 0 1 4-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
    cart: '<svg viewBox="0 0 48 48"><path d="M6 10h5l4.5 20h21l4-14H14" fill="none" stroke="#ff9f5a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 16h25l-4 14H17.3z" fill="#ffc28f"/><circle cx="19" cy="37" r="3.4" fill="#ff9f5a"/><circle cx="33" cy="37" r="3.4" fill="#ff9f5a"/></svg>',
    takeout: '<svg viewBox="0 0 48 48"><path d="M10 17h28l-2.6 22a3 3 0 0 1-3 2.6H15.6a3 3 0 0 1-3-2.6z" fill="#ffd36b"/><path d="M17 17v-3a7 7 0 0 1 14 0v3" fill="none" stroke="#f0a93a" stroke-width="3" stroke-linecap="round"/><rect x="8" y="15" width="32" height="5" rx="2.5" fill="#f5b83a"/><circle cx="24" cy="29" r="4.5" fill="#ff8a6b"/></svg>',
    calls: '<svg viewBox="0 0 48 48"><path d="M15.5 8.5l5 1.2 2.6 7.6-3.6 3.2a20 20 0 0 0 8 8l3.2-3.6 7.6 2.6 1.2 5c.4 1.8-.8 3.5-2.6 3.7C24 37.4 10.6 24 11.8 11.1c.2-1.8 1.9-3 3.7-2.6z" fill="#7dd8a0"/><path d="M28 9a11 11 0 0 1 11 11M28 15a5 5 0 0 1 5 5" stroke="#4fbf7c" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    steps: '<svg viewBox="0 0 48 48"><ellipse cx="17" cy="17" rx="6" ry="9" fill="#7fe0d4"/><ellipse cx="17" cy="31.5" rx="4.2" ry="3.4" fill="#7fe0d4"/><ellipse cx="31" cy="22" rx="6" ry="9" fill="#4fcabb"/><ellipse cx="31" cy="36.5" rx="4.2" ry="3.4" fill="#4fcabb"/></svg>',
    express: '<svg viewBox="0 0 48 48"><path d="M24 6l16 8v20l-16 8-16-8V14z" fill="#f5c27a"/><path d="M8 14l16 8 16-8M24 22v20" stroke="#d99a45" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M15 10.5l16 8" stroke="#fff3df" stroke-width="3" stroke-linecap="round"/></svg>',
    alarm: '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="14" fill="#ff9e8a"/><circle cx="24" cy="26" r="10" fill="#fff1ec"/><path d="M24 20v6.5l4 2.5" stroke="#ff7a62" stroke-width="2.8" stroke-linecap="round" fill="none"/><path d="M9 13l6-5M39 13l-6-5" stroke="#ff7a62" stroke-width="3.4" stroke-linecap="round"/></svg>',
    draft: '<svg viewBox="0 0 48 48"><path d="M9 11.5A3.5 3.5 0 0 1 12.5 8h23A3.5 3.5 0 0 1 39 11.5v17a3.5 3.5 0 0 1-3.5 3.5H20l-8 7v-7h.5A3.5 3.5 0 0 1 9 28.5z" fill="#9ccfff"/><path d="M16 17h16M16 23h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M33 36l7-7 3 3-7 7h-3z" fill="#5aa9f0"/></svg>',
    music: '<svg viewBox="0 0 48 48"><path d="M19 33V12l20-4v21" fill="none" stroke="#b18cff" stroke-width="3.6" stroke-linejoin="round"/><path d="M19 12l20-4v6l-20 4z" fill="#b18cff"/><ellipse cx="14.5" cy="34" rx="6" ry="4.8" fill="#d2b8ff"/><ellipse cx="34.5" cy="30" rx="6" ry="4.8" fill="#d2b8ff"/></svg>',
};
function openPerson(id) {
    const p = personById(id);
    if (!p) return toast('找不到这个人物');
    push((pg) => {
        pg.classList.add('pp-white');
        let tab = 'world';
        pg.innerHTML = `${header('', { right: `<button type="button" class="pp-ib pp-pd-share">${I.shareBox}</button><button type="button" class="pp-ib pp-pd-menu">${I.menu}</button>` })}
<div class="pp-pd"><div class="pp-pd-top">${avatarHTML(p, 'pp-av88')}<div class="pp-pd-info"><b class="pp-pd-n">${esc(dn(p))}${genderBadge(p.gender)}</b><span class="pp-pd-id">人物ID:${String(1000000 + hash(p.id + p.name) % 8999999)} <button type="button" class="pp-ib pp-cp-id">${I.copy}</button></span></div><button type="button" class="pp-heart"><div class="pp-heart-i">${I.heartF}<span>${intimOf(p.id)}</span></div><em>亲密度</em></button></div>
<div class="pp-pd-tabs"><button type="button" class="pp-pd-tab pp-on" data-k="world">TA 的世界</button><button type="button" class="pp-pd-tab" data-k="set">TA的设定</button></div><div class="pp-pd-body"></div></div>`;
        bindBack(pg);
        const body = pg.querySelector('.pp-pd-body');
        const draw = () => {
            if (tab === 'world') {
                body.innerHTML = `<div class="pp-wbar"><span>共 ${WORLD_CARDS.length} 项 · 内容按角色生成</span><button type="button" class="pp-ypill pp-wgen-all">一键生成</button></div><div class="pp-wprog pp-hide"><div class="pp-wprog-bar"><i></i></div><span></span></div><div class="pp-wgrid">${WORLD_CARDS.map(w => `<button type="button" class="pp-wc" data-k="${w.k}"><div><b>${w.name}</b><span>${w.sub}</span></div><i class="pp-wc-ic">${WORLD_ICON[w.k]}</i><em class="pp-wc-st"></em></button>`).join('')}</div>`;
                body.querySelectorAll('.pp-wc').forEach(b => b.addEventListener('click', () => openWorldCard(p, b.dataset.k)));
                bindWorldAll(p, body);
                try { fortuneMount(p, body); } catch (e) { console.warn('[捡手机] 今日运势', e); }
            } else {
                drawSettingTab(p, body);
            }
        };
        draw();
        pg.querySelectorAll('.pp-pd-tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.k; pg.querySelectorAll('.pp-pd-tab').forEach(x => x.classList.toggle('pp-on', x === b)); draw(); }));
        pg.querySelector('.pp-heart').addEventListener('click', () => openIntimacy(p));
        pg._redraw = () => { const n = pg.querySelector('.pp-pd-n'); if (n) n.innerHTML = esc(p.owner ? ownerName() : p.name) + genderBadge(p.owner ? '' : p.gender); const h = pg.querySelector('.pp-heart-i span'); if (h) h.textContent = intimOf(p.id); const av = pg.querySelector('.pp-pd-top .pp-av'); if (av) av.outerHTML = avatarHTML(p.owner ? personById('owner') : p, 'pp-av88'); };
        // 1.9.6 点头像换头像
        const pdTop = pg.querySelector('.pp-pd-top'); const avFi = document.createElement('input'); avFi.type = 'file'; avFi.accept = 'image/*'; avFi.hidden = true; pg.appendChild(avFi);
        const setAv = v => {
            const ua = isUserAcct(); const isSTChar = ua ? !!p.isUser : isOwnerP(p); const isMe = ua ? isOwnerP(p) : !!p.isUser;
            if (isSTChar) { const ch = rawChar(); setAvOv('char', ch ? (ch.avatar || ch.name) : '_', v); if (isOwnerP(p) && D.profile) D.profile.avatar = ''; }
            else if (isMe) { const u = realUser(); setAvOv('user', u.key || u.name, v); if (isOwnerP(p) && D.profile) D.profile.avatar = ''; }
            else p.avatar = v; saveData(); pg._redraw(); refreshTab(); stack.forEach(e => { if (e.el !== pg && e.el._refresh) try { e.el._refresh(); } catch (er) { /* ignore */ } }); };
        avFi.addEventListener('change', () => { const f = avFi.files[0]; avFi.value = ''; if (f) readImg(f, 320).then(d => { setAv(d); toast('头像已更换', true); }).catch(() => toast('图片读取失败')); });
        pdTop.addEventListener('click', e => { if (!e.target.closest('.pp-pd-top > .pp-av')) return; actionSheet([{ label: '从相册选一张', fn: () => avFi.click() }, { label: '恢复默认头像', fn: () => { setAv(''); toast('已恢复默认', true); } }]); });
        pg.querySelector('.pp-cp-id').addEventListener('click', () => copyText(pg.querySelector('.pp-pd-id').textContent.replace(/[^\d]/g, '')));
        pg.querySelector('.pp-pd-share').addEventListener('click', () => shareSheet('分享文本', `${p.name}\n${p.owner ? clip((curChar() || {}).desc, 200) : [p.relation, p.intro].filter(Boolean).join('，')}`));
        pg.querySelector('.pp-pd-menu').addEventListener('click', () => actionSheet([
            { label: '👍点赞', fn: () => toast('点赞成功') },
            { label: '🦶踩一下', fn: () => toast('已收到你的反馈') },
            { label: '纠错', fn: () => { if (D.world[p.id]) delete D.world[p.id]; saveData(); toast('已清空TA的世界，点开卡片会重新生成'); } },
            { label: '举报', fn: () => toast('举报成功') },
            { label: '停止拟人化', danger: true, fn: () => toast('已停止拟人化') },
            ...(p.owner ? [{ label: '删除人物', danger: true, fn: () => toast('这是手机主人，不能删除') }] : [{ label: '删除人物', danger: true, fn: async () => { const ok = await dialog({ title: '删除人物', text: `确定删除「${p.name}」和TA的聊天记录吗？`, ok: '删除' }); if (!ok) return; D.contacts = (D.contacts || []).filter(x => x.id !== p.id); D.extra = (D.extra || []).filter(x => x.id !== p.id); saveData(); pop(); refreshTab(); toast('已删除'); } }]),
        ], { noCancel: true }));
    }, 'pp-white');
}
function worldItems(k, arr) {
    arr = arr || [];
    const t = x => `<time>${esc(x.time || '')}</time>`;
    const gt = '<i class="pp-wgo">›</i>';
    // 1.6.2 每一项都能点开详情（data-i）
    if (k === 'browse') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><span class="pp-wl-ic">${I.search}</span><div class="pp-wl-m"><b>${esc(x.title || '')}</b>${x.site ? `<small>${esc(x.site)}</small>` : ''}</div>${t(x)}${gt}</div>`).join('')}</div>`;
    if (k === 'spend') return `<div class="pp-card">${arr.map((x, i) => { const a = String(x.amount || ''); const plus = /^\+/.test(a); return `<div class="pp-wl pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.item || '')}</b><small>${esc([x.category, x.time].filter(Boolean).join(' · '))}</small></div><span class="pp-amt ${plus ? 'pp-plus' : ''}">${esc(a)}</span>${gt}</div>`; }).join('')}</div>`;
    if (k === 'loc') return `<div class="pp-tl">${arr.map((x, i) => `<div class="pp-tl-i pp-wtap" data-i="${i}"><i></i><div><b>${esc(x.place || '')}</b><small>${esc([x.time, x.note].filter(Boolean).join(' · '))}</small></div></div>`).join('')}</div>`;
    if (k === 'note') return arr.map((x, i) => `<div class="pp-card pp-note pp-wtap" data-i="${i}"><b>${esc(x.title || '')}${x.tag ? `<em class="pp-wtag">${esc(x.tag)}</em>` : ''}</b><p class="pp-w2l">${esc(x.content || '')}</p>${t(x)}</div>`).join('');
    if (k === 'mail') return arr.map((x, i) => `<div class="pp-card pp-mail pp-wtap" data-i="${i}"><div class="pp-mail-h"><b>${esc(x.from || '')}</b>${t(x)}</div><div class="pp-mail-s">${esc(x.subject || '')}</div><p class="pp-w2l">${esc(x.content || '')}</p></div>`).join('');
    const v142 = worldItems142(k, arr); if (v142) return v142;
    if (k === 'mood') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-mood pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.mood || '')}<em>${esc(String(x.score == null ? '' : x.score))}</em></b><div class="pp-bar"><i style="width:${clamp(+x.score || 0, 0, 100)}%"></i></div><p>${esc(x.text || '')}</p></div>${t(x)}</div>`).join('')}</div>`;
    return '';
}

/* ---------------- 角色扩列 ---------------- */
let matches = [];
function drawKuolie(box) {
    const ch = curChar() || { name: 'TA' };
    const orbit = [...(D.extra || []), ...(D.contacts || [])].slice(0, 6);
    const pos = [[12, 30], [84, 22], [90, 64], [8, 70], [50, 4], [50, 96]];
    box.innerHTML = `<div class="pp-orbit"><div class="pp-orb1"></div><div class="pp-orb2"></div>
${orbit.map((p, i) => `<button type="button" class="pp-orb-av" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-id="${p.id}">${avatarHTML(p, 'pp-av44')}</button>`).join('')}
<i class="pp-orb-dot" style="left:30%;top:9%"></i><i class="pp-orb-dot" style="left:76%;top:86%"></i><i class="pp-orb-dot pp-sm" style="left:20%;top:84%"></i><i class="pp-orb-dot pp-sm" style="left:93%;top:44%"></i>
<div class="pp-orb-c"><div class="pp-orb-tip">当前角色</div><button type="button" class="pp-orb-me">${avatarHTML({ owner: true, name: ch.name }, 'pp-av96')}<span class="pp-orb-plus">${I.plus}</span></button><b>点击添加扩列角色</b></div></div>
<div class="pp-match"></div>
<div class="pp-kl-foot"><button type="button" class="pp-ybtn pp-find">寻找同频角色</button></div>`;
    box.querySelectorAll('.pp-orb-av').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    box.querySelector('.pp-orb-me').addEventListener('click', openCreateCard);
    const mb = box.querySelector('.pp-match');
    const drawM = () => {
        mb.innerHTML = matches.map(m => `<div class="pp-mc">${avatarHTML(m, 'pp-av54')}<div class="pp-mc-m"><b>${esc(m.name)}${genderBadge(m.gender)}</b><div class="pp-tags">${m.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><p>${esc(m.intro)}</p></div><button type="button" class="pp-ypill" data-id="${m.id}">添加</button></div>`).join('');
        mb.querySelectorAll('.pp-ypill').forEach(b => b.addEventListener('click', () => {
            const m = matches.find(x => x.id === b.dataset.id); if (!m) return;
            D.extra = [m, ...(D.extra || [])]; matches = matches.filter(x => x !== m); saveData();
            toast('添加成功', true); drawKuolie(box);
        }));
    };
    drawM();
    box.querySelector('.pp-find').addEventListener('click', async () => {
        mb.innerHTML = skeleton('list', 3);
        try { const r = await once('match', genMatches); if (r) matches = r; } catch (e) { toast(e.message); }
        drawM();
    });
}
const KL_TAGS = ['温柔', '高冷', '毒舌', '话痨', '社恐', '腹黑', '学霸', '运动系', '文艺', '夜猫子', '吃货', '游戏宅', '傲娇', '年下', '年上', '同担', '树洞', '搭子'];
function openCreateCard() {
    push((pg) => {
        pg.classList.add('pp-white');
        const sel = new Set();
        let avatar = '';
        pg.innerHTML = `${header('创建扩列卡片', { right: '<button type="button" class="pp-hd-txt pp-done">+完成</button>' })}<div class="pp-scroll pp-form">
<div class="pp-f-av"><label class="pp-f-avbox"><span class="pp-f-avimg">${TABI.people}</span><input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-kl-name" placeholder="请输入昵称"><em class="pp-cnt">0字</em></div>
<div class="pp-f-row pp-f-rowc"><span>点击选择剧组</span><span class="pp-chev">${I.chevR}</span></div>
<div class="pp-f-row pp-f-col"><span>扩列标签</span><div class="pp-chips">${KL_TAGS.map(t => `<button type="button" class="pp-chip" data-t="${t}">${t}</button>`).join('')}</div></div>
<div class="pp-f-row pp-f-col"><span>简介</span><textarea class="pp-f-ta pp-kl-intro" placeholder="简单介绍一下TA吧"></textarea></div></div>`;
        bindBack(pg);
        const nm = pg.querySelector('.pp-kl-name');
        nm.addEventListener('input', () => { pg.querySelector('.pp-cnt').textContent = `${nm.value.length}字`; });
        pg.querySelectorAll('.pp-chip').forEach(b => b.addEventListener('click', () => { if (sel.has(b.dataset.t)) sel.delete(b.dataset.t); else if (sel.size < 4) sel.add(b.dataset.t); b.classList.toggle('pp-on', sel.has(b.dataset.t)); }));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => toast('剧组就是当前这部手机的主人'));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 240).then(d => { avatar = d; pg.querySelector('.pp-f-avimg').innerHTML = `<img src="${d}" alt="">`; }));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const name = nm.value.trim(); if (!name) return toast('请输入昵称');
            const p = { id: uid(), name, gender: '', tags: [...sel], intro: pg.querySelector('.pp-kl-intro').value.trim(), relation: '扩列好友', avatar, log: null };
            D.extra = [p, ...(D.extra || [])]; saveData();
            pop(); toast('添加成功', true); refreshTab();
        });
    });
}
function readImg(file, max) {
    return new Promise((res, rej) => {
        if (!file) return rej(new Error('no file'));
        const r = new FileReader();
        r.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.85)); }; img.onerror = rej; img.src = r.result; };
        r.onerror = rej; r.readAsDataURL(file);
    });
}

/* ---------------- 香香饭 ---------------- */
function drawXxf(box) {
    const ps = D.posts || [];
    if (!ps.length) {
        box.innerHTML = `<div class="pp-empty-card">${I.bowl}<span>这里是空的～点击右上角+号做饭吧</span></div>`;
        return;
    }
    box.innerHTML = `<div class="pp-xlist">${ps.map(p => `<button type="button" class="pp-xc" data-id="${p.id}"><div class="pp-xc-prev">${p.pages[0].filter(x => x.t === 'msg').slice(0, 3).map(x => `<div class="pp-xc-b ${x.me ? 'pp-r' : ''}">${esc(previewOf(x))}</div>`).join('')}</div><b>${esc(p.title)}</b><div class="pp-xc-f">${avatarHTML({ name: p.author }, 'pp-av20')}<span>${esc(p.author)}</span><em>${I.heart}${p.likes + (p.liked ? 1 : 0)}</em></div></button>`).join('')}</div>`;
    box.querySelectorAll('.pp-xc').forEach(b => b.addEventListener('click', () => { const p = ps.find(x => x.id === b.dataset.id); if (p) openPost(p); }));
}
async function newPost(page) {
    const r = await dialog({ title: '做一份香香饭', text: '生成一篇只由聊天记录组成的捡手机文学。', fields: [{ k: 'seed', ph: '想看的情节（选填）', type: 'textarea' }], ok: '开始做饭' });
    if (!r) return;
    peopleSub = 'xxf'; tabPeople(page);
    const box = page.querySelector('.pp-psub');
    const tip = el(`<div class="pp-gen-card">${skeleton('text', 4)}<span>正在做饭…</span></div>`);
    box.prepend(tip);
    try { const p = await once('post', () => genPost(r.seed)); if (p) { tabPeople(page); openPost(p); } }
    catch (e) { tip.remove(); box.prepend(errBox(e.message, () => newPost(page))); }
}
function openPost(p) {
    push((pg) => {
        pg.classList.add('pp-chatpage', 'pp-postpage');
        let idx = 0;
        const ttl = (p.cast && p.cast.length ? p.cast : [p.title]).join('、');
        pg.innerHTML = `${header(esc(ttl), { cls: 'pp-hd-chat', right: '<span class="pp-tt-pill">太太榜</span>' })}<div class="pp-post-title">${esc(p.title)}</div><div class="pp-chat-body pp-post-body"><div class="pp-chat-inner"></div></div><div class="pp-swipe-hint">← 左滑翻页 <span class="pp-pg-no"></span></div>
<div class="pp-post-bar">${avatarHTML({ name: p.author }, 'pp-av32')}<span class="pp-pb-n">${esc(p.author)}</span><button type="button" class="pp-follow">关注</button><button type="button" class="pp-pb-i pp-like">${I.heart}<span></span></button><button type="button" class="pp-pb-i pp-fav">${I.star}<span>收藏</span></button><button type="button" class="pp-pb-i pp-cmt">${I.comment}<span>评论</span></button></div>`;
        bindBack(pg);
        const inner = pg.querySelector('.pp-chat-inner');
        const sc = pg.querySelector('.pp-post-body');
        const fake = { name: '', group: true, members: [] };
        const draw = () => {
            inner.innerHTML = p.pages[idx].map(x => bubbleHTML(x, fake, { story: true, myAv: true, noTime: true })).join('');
            sc.scrollTop = 0;
            pg.querySelector('.pp-pg-no').textContent = `${idx + 1}/${p.pages.length}`;
            pg.querySelector('.pp-like span').textContent = p.likes + (p.liked ? 1 : 0);
            pg.querySelector('.pp-like').classList.toggle('pp-on', !!p.liked);
            pg.querySelector('.pp-fav').classList.toggle('pp-on', !!p.fav);
        };
        draw();
        const go = d => { const n = idx + d; if (n < 0) return toast('已经是第一页'); if (n >= p.pages.length) return toast('已经是最后一页'); idx = n; sc.classList.add(d > 0 ? 'pp-fl' : 'pp-fr'); setTimeout(() => sc.classList.remove('pp-fl', 'pp-fr'), 250); draw(); };
        let sx = 0, sy = 0;
        sc.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        sc.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1); });
        let mx = null;
        sc.addEventListener('mousedown', e => { mx = e.clientX; });
        sc.addEventListener('mouseup', e => { if (mx != null && Math.abs(e.clientX - mx) > 60) go(e.clientX < mx ? 1 : -1); mx = null; });
        pg.querySelector('.pp-swipe-hint').addEventListener('click', () => go(1));
        pg.querySelector('.pp-like').addEventListener('click', () => { p.liked = !p.liked; saveData(); draw(); });
        pg.querySelector('.pp-fav').addEventListener('click', () => { p.fav = !p.fav; saveData(); draw(); toast(p.fav ? '已收藏' : '已取消收藏'); });
        pg.querySelector('.pp-follow').addEventListener('click', e => { e.currentTarget.classList.toggle('pp-on'); e.currentTarget.textContent = e.currentTarget.classList.contains('pp-on') ? '已关注' : '关注'; });
        pg.querySelector('.pp-cmt').addEventListener('click', () => actionSheet([
            { label: '分享文本', fn: () => shareSheet('分享文本', `《${p.title}》\n` + p.pages.map((pgx, i) => `—— 第${i + 1}页 ——\n` + logToText(pgx, p.right, '').replace(/^我：/gm, p.right + '：')).join('\n')) },
            { label: '删除这份香香饭', danger: true, fn: () => { D.posts = (D.posts || []).filter(x => x !== p); saveData(); pop(); refreshTab(); } },
        ]));
    });
}

/* ---------------- TA的设定 ---------------- */
function drawSettingTab(p, body) {
    D.longMem = D.longMem || {};
    const row = (k, n, hint) => `<button type="button" class="pp-st-r" data-k="${k}"><span>${n}</span><em>${hint}</em><span class="pp-chev">${I.chevR}</span></button>`;
    const sw = (k, n, sub, on) => `<div class="pp-st-r pp-st-sw"><span>${n}<small>${sub}</small></span><em></em><label class="pp-switch"><input type="checkbox" data-fl="${k}" ${on ? 'checked' : ''}><i></i></label></div>`;
    body.innerHTML = `<div class="pp-st">
<h3>基础设定</h3><div class="pp-st-card">${p.group || isOwnerP(p) ? '' : row('remark', '备注', esc(remarkOf(p) || '未设置'))}${row('persona', '人物设定', '基础设定')}${(() => { if (p.group) return ''; const lc = lineChatFor(p); if (!lc || lc.group) return ''; const l = curLine(lc); return row('line', '剧情线', esc(l ? l.name : '主线')); })()}${p.group ? '' : row('bday', '生日', esc(bdayLine(bdayOf(p.id))))}${row('talk', '对话设定', 'TA如何表达')}${p.group || (isOwnerP(p) && natIsUser(p)) ? '' : row('lang', '角色母语', esc(natSum(p)))}${row('tmode', '时间模式', timeMode() === 'real' ? '现实时间' : '跟剧情时间')}${row('tz', '所在地区', esc(tzLabel()))}${row('memsys', '记忆系统', S().mem.on ? `开 · 每 ${S().mem.every} 条` : '关')}</div>
<h3>进阶设定</h3><div class="pp-st-card">${row('mem', '记忆库', 'TA的记忆')}<div class="pp-st-r"><span>长记忆</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-lm" ${D.longMem[p.id] ? 'checked' : ''}><i></i></label></div>${row('event', '事件', '你们的共同经历')}${p.group ? '' : row('tl', '记忆时间线', '重要时刻')}${row('self', '自设', '你是谁')}</div>
<h3>其他设置</h3><div class="pp-st-card">${p.group || isOwnerP(p) ? '' : row('skin', '气泡皮肤', esc(skinName(p))) + `<div class="pp-st-r"><span>主动来电</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-callin" ${callOn(p) ? 'checked' : ''}><i></i></label></div>` + row('tone', '消息提示音', esc(perOf(p, 'tone') ? toneName(perOf(p, 'tone')) : '跟随全局')) + row('hs', '弹窗样式', esc(perOf(p, 'hs') ? hsName(perOf(p, 'hs')) : '跟随全局'))}${row('model', '模型切换', '获得不同体验')}${row('reset', '重启', '人物胡言乱语可重启')}${p.group || isOwnerP(p) ? row('bg', '聊天背景', '') : row('bg', '聊天背景', esc(cbgName(p)) + ' · 亲密度解锁')}</div>${p.group || isOwnerP(p) ? '' : `<h3>关系</h3><div class="pp-st-card">${row('album', '共同相册', albumOf(p.id).length ? albumOf(p.id).length + ' 张' : '')}${sw('care', '特别关心', '收到TA的消息有专属提示音和横幅', isCare(p))}${sw('dnd', '消息免打扰', '不响铃、不弹通知', isMuted(p))}${sw('block', '加入黑名单', '不再收到TA的消息和来电', isBlocked(p))}</div>`}</div>`;
    body.querySelector('.pp-lm').addEventListener('change', e => { D.longMem[p.id] = e.target.checked; saveData(); toast(e.target.checked ? '已开启长记忆，回复会参考更多聊天记录' : '已关闭长记忆'); });
    body.querySelectorAll('input[data-fl]').forEach(i => i.addEventListener('change', async () => {
        const k = i.dataset.fl, on = i.checked;
        if (k === 'block' && on) { const ok = await dialog({ title: '加入黑名单', text: `加入黑名单后，你将不再收到「${dn(p)}」的消息和来电。`, ok: '加入' }); if (!ok) { i.checked = false; return; } }
        setFlag(k, p, on);
        if (k === 'care' && on) tlAdd(p.id, 'care', '设为特别关心', '', 'care');
        toast({ care: on ? '已设为特别关心' : '已取消特别关心', dnd: on ? '已开启消息免打扰' : '已关闭消息免打扰', block: on ? '已加入黑名单' : '已移出黑名单' }[k]);
        refreshTab(); stack.forEach(e => { if (e.el._chatId === p.id && e.el._refresh) try { e.el._refresh(); } catch (er) { /* ignore */ } });
    }));
    const ci = body.querySelector('.pp-callin'); if (ci) ci.addEventListener('change', () => { csOf(p).callIn = ci.checked; saveData(); toast(ci.checked ? '已开启主动来电：TA偶尔会给你打语音电话' : '已关闭主动来电'); });
    body.querySelectorAll('button.pp-st-r').forEach(b => b.addEventListener('click', () => settingItem(p, b.dataset.k, body.closest('.pp-page'))));
}
function settingItem(p, k, pg) {
    const u = curUser();
    const chat = p.group ? null : chatOf(p);
    const redraw = () => { if (pg && pg._redraw) pg._redraw(); const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); };
    const show = (title, txt) => push(pg2 => { pg2.classList.add('pp-gray'); pg2.innerHTML = `${header(title)}<div class="pp-scroll"><div class="pp-card pp-st-text">${esc(txt || '暂无内容')}</div></div>`; bindBack(pg2); });
    if (k === 'remark') return editRemark(p, () => { const n = pg && pg.querySelector('.pp-pd-n'); if (n) n.innerHTML = esc(dn(p)) + genderBadge(p.gender); const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); });
    if (k === 'persona') return openEditPerson(p, redraw);
    if (k === 'line') return openLines(p, lineReopen('person', p.id));   // 1.6.4 剧情线并入基础设定
    if (k === 'talk') return openChatMode(p);
    if (k === 'lang') return openNatPick(p, () => { const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); });
    const reTab = () => { const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); };
    if (k === 'tmode') return actionSheet([['real', '现实时间（按所在地区的真实时间走）'], ['story', '跟剧情时间（按酒馆剧情里写的时间）']].map(([v, n]) => ({ label: (timeMode() === v ? '✓ ' : '') + n, fn: () => { S().timeMode = v; saveSettings(); reTab(); toast('时间模式：' + (v === 'real' ? '现实时间' : '跟剧情时间')); } })));
    if (k === 'tz') return openTzPage(reTab);
    if (k === 'skin') return openSkinPage(p, reTab);
    if (k === 'tone') return openTonePick(p, reTab);
    if (k === 'hs') return openHsPick(p, reTab);
    if (k === 'memsys') return openMemPage(reTab);
    if (k === 'mem') return openMemory(p);
    if (k === 'event') return openEvents(p);
    if (k === 'self') return show('自设', `${u.name}\n\n${u.desc || '（无）'}`);
    if (k === 'model') return openModelSwitch(p);
    if (k === 'bg') return p.group || isOwnerP(p) ? pickBg() : openIntimBg(p, reTab);
    if (k === 'bday') return editBday(p, reTab);
    if (k === 'tl') return openTimeline(p);
    if (k === 'album') return openAlbum(p);
    if (k === 'reset') return (async () => {
        const ok = await dialog({ title: '重启AI', text: '重启后,将遗忘之前的聊天记忆。如果AI对话不符合预期,可尝试重启。', ok: '重启' });
        if (!ok) return;
        if (chat && chat.log && chat.log.length) {
            delete chat.rr;
            chat.log.push({ t: 'time', text: '已重启AI · 之前的聊天记忆已遗忘' });
            chat.memCut = chat.log.length; delete chat.sums; chat.sumUpto = chat.memCut;
            const g = (personEdit(chat).greet || '').trim();
            if (g) { const tm = phoneStamp(chat); chat.log.push({ t: 'msg', me: false, from: chat.name, k: 'text', text: g, tm }); chat.last = g; chat.time = tm; }
        }
        saveData(); toast('已重启', true); refreshTab();
    })();
}
function chatOf(p) { return (D.contacts || []).find(x => x.id === p.id) || (D.extra || []).find(x => x.id === p.id && x.log) || null; }

/* ---------------- 我的人物（聊天页加号旁边的按钮） ---------------- */
function openMyPeople() {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            const list = [...(D.contacts || []), ...(D.extra || [])];
            pg.innerHTML = `${header('我的人物', { right: `<button type="button" class="pp-ib pp-mp-add">${I.plus}</button>` })}<div class="pp-scroll"><div class="pp-mplist">${list.map(x => `<button type="button" class="pp-mp" data-id="${x.id}">${avatarHTML(x, 'pp-av54')}<div class="pp-mp-m"><b>${esc(dn(x))}${genderBadge(x.gender)}</b><span>${esc(x.intro || x.relation || '')}</span></div></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-mp').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
            pg.querySelector('.pp-mp-add').addEventListener('click', () => switchTab('people'));
        };
        draw();
    });
}
