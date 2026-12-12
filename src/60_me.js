/* ---------------- 我的 tab（机主就是这部手机的主人） ---------------- */
function tabMe(page) {
    const ch = curChar() || { name: 'TA' };
    const heat = (D.posts || []).reduce((a, p) => a + p.likes, 0);
    page.innerHTML = `<div class="pp-tophd"><h1>我的</h1><div class="pp-tophd-r"><span class="pp-coin-pill pp-coin-g">${coinSvg()}<b>${D.coins}</b></span><button type="button" class="pp-ib pp-moon" aria-label="夜间">${I.moon}</button></div></div>
<div class="pp-me"><div class="pp-me-top">${avatarHTML({ owner: true, name: ch.name }, 'pp-av74')}<div class="pp-me-info"><b>${esc(ownerName())}</b><span>ID:${ownerId()} <button type="button" class="pp-ib pp-me-cp">${I.copy}</button></span></div><button type="button" class="pp-opill pp-me-gift">${giftColor()}</button><button type="button" class="pp-opill pp-me-edit">编辑资料</button></div>
<div class="pp-stats"><div><b>${(D.posts || []).length}</b><span>香香饭</span></div><div><b>${heat}</b><span>热度</span></div><div><b>${(D.contacts || []).length}</b><span>粉丝</span></div><div><b>${(D.extra || []).length}</b><span>关注</span></div></div>
<button type="button" class="pp-vip"><span class="pp-crown"><svg viewBox="0 0 40 30"><path d="M3 8l9 7 8-12 8 12 9-7-3 19H6z" fill="#3a2424"/></svg></span><b>年度会员限时优惠</b><span class="pp-chev">${I.chevR}</span></button>
<div class="pp-grid">${[['persona', '我的人设', I.idcard], ['bg', '聊天背景', I.bg], ['fb', '反馈建议', I.feedback], ['vf', '实名认证', I.verify], ['teen', '青少年模式', I.teen], ['sos', '紧急联系人', I.sos], ['more', '更多', I.more]].map(([k, n, ic]) => `<button type="button" class="pp-gi" data-k="${k}">${ic}<span>${n}</span></button>`).join('')}</div><div class="pp-me-line"></div></div>`;
    page.querySelector('.pp-me-cp').addEventListener('click', () => copyText(ownerId()));
    page.querySelector('.pp-me-edit').addEventListener('click', openEditProfile);
    page.querySelector('.pp-me-gift').addEventListener('click', openWelfare);
    page.querySelector('.pp-moon').addEventListener('click', () => setDark(!S().dark));
    page.querySelector('.pp-vip').addEventListener('click', () => toast('这不是你的手机，就别帮TA充会员啦'));
    page.querySelectorAll('.pp-gi').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        if (k === 'persona') openPerson('owner');
        else if (k === 'bg') pickBg();
        else if (k === 'more') openSettings();
        else if (k === 'sos') { const u = (D.contacts || []).find(c => c.isUser); toast(u ? `紧急联系人：${u.name}` : '没有设置紧急联系人'); }
        else toast({ fb: '感谢你的反馈', vf: '已实名认证', teen: '青少年模式未开启' }[k]);
    }));
}
function giftColor() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="4" rx="1" fill="#f0584a"/><rect x="5" y="13" width="14" height="7.5" rx="1" fill="#f0584a"/><rect x="11" y="9" width="2" height="11.5" fill="#ffc94a"/><path d="M12 9c-1-3-5-4-5-1.5S11 9 12 9zm0 0c1-3 5-4 5-1.5S13 9 12 9z" fill="#ffc94a"/></svg>'; }
function pickBg() {
    const opts = [['默认', ''], ['雾霭蓝', '#b2c3d3'], ['奶油黄', '#f3e8c8'], ['樱花粉', '#f2d4da'], ['薄荷绿', '#cfe5d6'], ['夜空灰', '#5d6470']];
    actionSheet(opts.map(([n, v]) => ({ label: n, fn: () => { D.chatBg = v; saveData(); toast('聊天背景已更换'); } })));
}
function openEditProfile() {
    push((pg) => {
        pg.classList.add('pp-white');
        const pf = D.profile;
        let av = pf.avatar || '', gender = pf.gender || '无';
        pg.innerHTML = `${header('编辑资料', { right: '<button type="button" class="pp-hd-txt pp-done">完成</button>' })}<div class="pp-scroll pp-form">
<div class="pp-f-av pp-f-av2"><label class="pp-ep-av">${avatarHTML({ owner: true, name: ownerName() }, 'pp-av96 pp-round')}<input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-ep-n" maxlength="15" value="${esc(ownerName())}"><em class="pp-cnt">${ownerName().length}/15</em></div>
<div class="pp-f-row"><span>性别</span><div class="pp-chips pp-chips-in">${['男', '女', '无'].map(g => `<button type="button" class="pp-chip ${g === gender ? 'pp-on pp-dark' : ''}" data-g="${g}">${g}</button>`).join('')}</div></div>
<div class="pp-f-row pp-f-col"><span>简介</span><textarea class="pp-f-ta pp-ep-i" maxlength="100" placeholder="简单介绍一下自己吧">${esc(pf.intro || '')}</textarea><em class="pp-cnt pp-cnt-b">${(pf.intro || '').length}/100</em></div></div>`;
        bindBack(pg);
        const n = pg.querySelector('.pp-ep-n'), it = pg.querySelector('.pp-ep-i');
        n.addEventListener('input', () => { pg.querySelector('.pp-cnt').textContent = `${n.value.length}/15`; });
        it.addEventListener('input', () => { pg.querySelector('.pp-cnt-b').textContent = `${it.value.length}/100`; });
        pg.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { gender = b.dataset.g; pg.querySelectorAll('[data-g]').forEach(x => { x.classList.toggle('pp-on', x === b); x.classList.toggle('pp-dark', x === b); }); }));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 320).then(d => { av = d; pg.querySelector('.pp-ep-av .pp-av').outerHTML = `<span class="pp-av pp-av96 pp-round"><img src="${d}" alt=""></span>`; }).catch(() => toast('图片读取失败')));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const ch = curChar() || { name: 'TA' };
            pf.nick = n.value.trim() && n.value.trim() !== ch.name ? n.value.trim() : '';
            pf.gender = gender; pf.intro = it.value.trim(); pf.avatar = av; saveData();
            pop(); refreshTab(); toast('保存成功');
        });
    });
}

/* ---------------- 设置（我的 → 更多） ---------------- */
function openSettings() {
    push((pg) => {
        pg.classList.add('pp-gray');
        const s = S();
        const seg = (k, opts) => `<div class="pp-seg" data-k="${k}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" class="${String(s[k]) === String(v) ? 'pp-on' : ''}">${n}</button>`).join('')}</div>`;
        pg.innerHTML = `${header('设置')}<div class="pp-scroll pp-set">
<div class="pp-set-h">登录账号</div>
<div class="pp-set-card"><div class="pp-seg pp-acct-seg">${[['char', '角色的号'], ['user', '我自己的号'], ['other', '其他角色']].map(([v, n]) => `<button type="button" data-v="${v}" class="${s.account.mode === v ? 'pp-on' : ''}">${n}</button>`).join('')}</div><small class="pp-acct-tip">${s.account.mode === 'user' ? '现在是你自己的手机，联系人里有当前角色' : s.account.mode === 'other' ? '登任意一个角色的号' : '捡到当前聊天角色的手机'}</small><div class="pp-acct-list ${s.account.mode === 'other' ? '' : 'pp-hide'}"></div></div>
<div class="pp-set-h">生成用的 API</div>
<div class="pp-set-card"><div class="pp-seg pp-api-mode"><button type="button" data-v="st" class="${s.api.mode === 'st' ? 'pp-on' : ''}">酒馆当前 API</button><button type="button" data-v="custom" class="${s.api.mode === 'custom' ? 'pp-on' : ''}">自定义 API</button></div>
<div class="pp-custom ${s.api.mode === 'custom' ? '' : 'pp-hide'}"><label>API 地址<input class="pp-set-in" data-a="url" placeholder="https://api.example.com/v1" value="${esc(s.api.url)}"></label><label>API Key<input class="pp-set-in" data-a="key" type="password" placeholder="sk-..." value="${esc(s.api.key)}"></label><label>模型<div class="pp-model-row"><input class="pp-set-in" data-a="model" list="pp-models" placeholder="模型名" value="${esc(s.api.model)}"><datalist id="pp-models">${s.api.models.map(m => `<option value="${esc(m)}">`).join('')}</datalist><button type="button" class="pp-pill pp-fetch">拉取模型</button></div></label><label>温度 <em class="pp-temp-v">${s.api.temp}</em><input type="range" class="pp-range" min="0" max="1.5" step="0.05" value="${s.api.temp}"></label><div class="pp-set-row"><span>输出方式</span><div class="pp-seg pp-stream-seg"><button type="button" data-v="0" class="${s.api.stream ? '' : 'pp-on'}">非流式</button><button type="button" data-v="1" class="${s.api.stream ? 'pp-on' : ''}">流式</button></div></div></div></div>
<div class="pp-set-h">世界书</div>
<div class="pp-set-card"><div class="pp-set-row"><span>使用世界书</span><label class="pp-switch"><input type="checkbox" class="pp-wi-t" ${s.wi.on ? 'checked' : ''}><i></i></label></div><div class="pp-wi-list ${s.wi.on ? '' : 'pp-hide'}"></div></div>
<div class="pp-set-h">条数</div>
<div class="pp-set-card"><div class="pp-set-row"><span>联系人数量</span>${seg('nContacts', [[4, '4'], [6, '6'], [8, '8'], [10, '10']])}</div><div class="pp-set-row"><span>群聊数量</span>${seg('nGroups', [[0, '0'], [1, '1'], [2, '2'], [3, '3']])}</div><div class="pp-set-row"><span>每段聊天消息数</span>${seg('nMsgs', [[20, '20'], [30, '30'], [45, '45'], [60, '60']])}</div><div class="pp-set-row"><span>参考酒馆聊天记录</span>${seg('nHistory', [[0, '不用'], [10, '10'], [20, '20'], [40, '40']])}</div></div>
<div class="pp-set-h">文风</div>
<div class="pp-set-card"><div class="pp-set-row pp-set-col"><span>纯线上程度</span>${seg('strict', [['strict', '严格'], ['normal', '标准'], ['loose', '宽松']])}<small>严格：提示词里加重禁令，并删掉疑似叙述的消息；宽松：只去掉括号和星号里的描写。</small></div></div>
<div class="pp-set-h">其他</div>
<div class="pp-set-card"><div class="pp-set-row"><span>夜间模式</span><label class="pp-switch"><input type="checkbox" class="pp-dark-t" ${s.dark ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>小窗模式（边玩酒馆边看）</span><label class="pp-switch"><input type="checkbox" class="pp-mini-t" ${s.mini ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>开屏动画</span><label class="pp-switch"><input type="checkbox" class="pp-splash-t" ${s.splash ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-cl-show">此次更新了什么<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-red pp-close-phone">放下手机</button></div>
<p class="pp-note">捡手机 v${VERSION}</p></div>`;
        bindBack(pg);
        const ap = s.api;
        pg.querySelectorAll('.pp-api-mode button').forEach(b => b.addEventListener('click', () => { ap.mode = b.dataset.v; saveSettings(); pg.querySelectorAll('.pp-api-mode button').forEach(x => x.classList.toggle('pp-on', x === b)); pg.querySelector('.pp-custom').classList.toggle('pp-hide', ap.mode !== 'custom'); }));
        pg.querySelectorAll('.pp-set-in').forEach(i => i.addEventListener('change', () => { ap[i.dataset.a] = i.value.trim(); saveSettings(); }));
        const rg = pg.querySelector('.pp-range');
        rg.addEventListener('input', () => { ap.temp = +rg.value; pg.querySelector('.pp-temp-v').textContent = rg.value; saveSettings(); });
        pg.querySelector('.pp-fetch').addEventListener('click', async e => {
            const b = e.currentTarget; b.textContent = '拉取中…';
            try { ap.models = await fetchModels(ap.url, ap.key); saveSettings(); pg.querySelector('#pp-models').innerHTML = ap.models.map(m => `<option value="${esc(m)}">`).join(''); toast(`拉取到 ${ap.models.length} 个模型`); if (!ap.model && ap.models[0]) { ap.model = ap.models[0]; pg.querySelector('[data-a=model]').value = ap.model; } }
            catch (er) { toast('拉取失败：' + er.message); }
            b.textContent = '拉取模型';
        });
        pg.querySelectorAll('.pp-seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            const k = sg.dataset.k; s[k] = k === 'strict' ? b.dataset.v : +b.dataset.v; saveSettings();
            sg.querySelectorAll('button').forEach(x => x.classList.toggle('pp-on', x === b));
        })));
        pg.querySelectorAll('.pp-stream-seg button').forEach(b => b.addEventListener('click', () => { ap.stream = b.dataset.v === '1'; saveSettings(); pg.querySelectorAll('.pp-stream-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        const al = pg.querySelector('.pp-acct-list');
        const drawAcct = () => {
            const cs = (ctx().characters || []).filter(x => x && x.name);
            if (!cs.length) { al.innerHTML = '<p class="pp-wi-empty">酒馆里没有角色</p>'; return; }
            al.innerHTML = cs.map(x => { const av = x.avatar && x.avatar !== 'none' ? `/thumbnail?type=avatar&file=${encodeURIComponent(x.avatar)}` : ''; return `<button type="button" class="pp-acct-i ${s.account.avatar === x.avatar ? 'pp-on' : ''}" data-a="${esc(x.avatar)}">${avatarHTML({ name: x.name, avatar: av }, 'pp-av38')}<span>${esc(x.name)}</span><i></i></button>`; }).join('');
            al.querySelectorAll('.pp-acct-i').forEach(b => b.addEventListener('click', () => { s.account.avatar = b.dataset.a; saveSettings(); relogin(); }));
        };
        drawAcct();
        pg.querySelectorAll('.pp-acct-seg button').forEach(b => b.addEventListener('click', () => {
            const v = b.dataset.v; if (v === s.account.mode && v !== 'other') return;
            s.account.mode = v; saveSettings();
            pg.querySelectorAll('.pp-acct-seg button').forEach(x => x.classList.toggle('pp-on', x === b));
            al.classList.toggle('pp-hide', v !== 'other');
            if (v === 'other' && !s.account.avatar) { pg.querySelector('.pp-acct-tip').textContent = '选一个角色登录'; return; }
            relogin();
        }));
        const wl = pg.querySelector('.pp-wi-list');
        const drawWI = () => {
            const names = wiNames();
            if (!names.length) { wl.innerHTML = '<p class="pp-wi-empty">没有找到世界书（请先在酒馆里创建或导入）</p>'; return; }
            wl.innerHTML = names.map(n => { const on = s.wi.books.includes(n); const off = (s.wi.off[n] || []).length; return `<div class="pp-wi-row" data-b="${esc(n)}"><label class="pp-wi-ck"><input type="checkbox" ${on ? 'checked' : ''}><i></i><span>${esc(n)}</span></label>${on ? `<button type="button" class="pp-wi-ent">${off ? '已关 ' + off + ' 条' : '全部条目'}<span class="pp-chev">${I.chevR}</span></button>` : ''}</div>`; }).join('');
            wl.querySelectorAll('.pp-wi-row').forEach(r => {
                const b = r.dataset.b;
                r.querySelector('input').addEventListener('change', async e => { if (e.target.checked) { if (!s.wi.books.includes(b)) s.wi.books.push(b); await wiEntries(b); } else s.wi.books = s.wi.books.filter(x => x !== b); saveSettings(); drawWI(); });
                const eb = r.querySelector('.pp-wi-ent'); if (eb) eb.addEventListener('click', () => openWIEntries(b, drawWI));
            });
        };
        drawWI();
        pg.querySelector('.pp-wi-t').addEventListener('change', async e => { s.wi.on = e.target.checked; saveSettings(); wl.classList.toggle('pp-hide', !s.wi.on); if (s.wi.on) await wiPreload(); });
        pg.querySelector('.pp-dark-t').addEventListener('change', e => setDark(e.target.checked));
        pg.querySelector('.pp-mini-t').addEventListener('change', e => setMini(e.target.checked));
        pg.querySelector('.pp-splash-t').addEventListener('change', e => { s.splash = e.target.checked; saveSettings(); });
        pg.querySelector('.pp-cl-show').addEventListener('click', () => { s.seenVersion = ''; showChangelog(); });
        pg.querySelector('.pp-close-phone').addEventListener('click', close);
    });
}

/* 世界书条目选择 */
function openWIEntries(book, onDone) {
    push(async (pg, entry) => {
        pg.classList.add('pp-gray');
        entry.onPop = onDone;
        const s = S();
        pg.innerHTML = `${header(book)}<div class="pp-scroll pp-set"><div class="pp-set-card"><p class="pp-wi-empty">读取中…</p></div></div>`;
        bindBack(pg);
        const list = await wiEntries(book, true);
        const card = pg.querySelector('.pp-set-card');
        const draw = () => {
            const off = s.wi.off[book] || [];
            if (!list.length) { card.innerHTML = '<p class="pp-wi-empty">这本世界书没有条目</p>'; return; }
            card.innerHTML = `<div class="pp-wi-tools"><button type="button" class="pp-pill" data-a="all">全选</button><button type="button" class="pp-pill" data-a="none">全不选</button><span>已选 ${list.length - off.length}/${list.length}</span></div>` + list.map(e => `<label class="pp-wi-ck pp-wi-e"><input type="checkbox" data-u="${esc(e.uid)}" ${off.includes(e.uid) ? '' : 'checked'}><i></i><span><b>${esc(e.name)}${e.disable ? '（酒馆里已禁用）' : ''}</b><small>${esc(clip(e.content.replace(/\s+/g, ' '), 60))}</small></span></label>`).join('');
            card.querySelectorAll('input[data-u]').forEach(i => i.addEventListener('change', () => { const o = new Set(s.wi.off[book] || []); if (i.checked) o.delete(i.dataset.u); else o.add(i.dataset.u); s.wi.off[book] = [...o]; saveSettings(); draw(); }));
            card.querySelectorAll('.pp-wi-tools button').forEach(b => b.addEventListener('click', () => { s.wi.off[book] = b.dataset.a === 'all' ? [] : list.map(e => e.uid); saveSettings(); draw(); }));
        };
        draw();
    });
}
