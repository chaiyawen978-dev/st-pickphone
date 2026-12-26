/* ---------------- 我的 tab（机主就是这部手机的主人） ---------------- */
function tabMe(page) {
    const ch = curChar() || { name: 'TA' };
    const heat = (D.posts || []).reduce((a, p) => a + p.likes, 0);
    page.innerHTML = `<div class="pp-tophd"><h1>我的</h1><div class="pp-tophd-r"><span class="pp-coin-pill pp-coin-g">${coinSvg()}<b>${D.coins}</b></span><button type="button" class="pp-ib pp-moon" aria-label="夜间">${I.moon}</button></div></div>
<div class="pp-me"><div class="pp-me-top">${avatarHTML({ owner: true, name: ch.name }, 'pp-av74')}<div class="pp-me-info"><b>${esc(ownerName())}</b><span>ID:${ownerId()} <button type="button" class="pp-ib pp-me-cp">${I.copy}</button></span></div><button type="button" class="pp-opill pp-me-gift">${giftColor()}</button><button type="button" class="pp-opill pp-me-edit">编辑资料</button></div>
<div class="pp-stats"><div class="pp-st-go" data-t="0"><b>${(D.posts || []).length}</b><span>香香饭</span></div><div><b>${heat}</b><span>热度</span></div><div class="pp-st-go" data-t="2"><b>${(D.contacts || []).length}</b><span>粉丝</span></div><div class="pp-st-go" data-t="1"><b>${(D.extra || []).length}</b><span>关注</span></div></div>
<button type="button" class="pp-vip"><span class="pp-crown"><svg viewBox="0 0 40 30"><path d="M3 8l9 7 8-12 8 12 9-7-3 19H6z" fill="#3a2424"/></svg></span><b>年度会员限时优惠</b><span class="pp-chev">${I.chevR}</span></button>
<div class="pp-grid">${[['persona', '我的人设', I.idcard], ['bg', '聊天背景', I.bg], ['wallet', '零钱', I.wallet], ['fb', '反馈建议', I.feedback], ['vf', '实名认证', I.verify], ['teen', '青少年模式', I.teen], ['sos', '紧急联系人', I.sos], ['acct', '切换账号', I.addUser], ['bday', '生日提醒', I.calendar], ['fav', '收藏夹', I.star], ['mh', '美化', I.bg], ['dama', '名字打码', I.verify], ['theme', '主题商店', I.bg], ['ach', '成就', I.heart], ['book', 'TA的通讯录', I.book], ['more', '更多', I.more]].map(([k, n, ic]) => `<button type="button" class="pp-gi" data-k="${k}">${ic}<span>${n}</span></button>`).join('')}</div><div class="pp-me-line"></div></div>`;
    page.querySelector('.pp-me-cp').addEventListener('click', e => { e.stopPropagation(); copyText(ownerId()); });
    page.querySelector('.pp-me-top .pp-av').addEventListener('click', openMyHome);
    page.querySelector('.pp-me-info b').addEventListener('click', openMyHome);
    page.querySelectorAll('.pp-st-go').forEach(b => b.addEventListener('click', () => b.dataset.t === '0' ? openMyHome() : openFollow(+b.dataset.t)));
    page.querySelector('.pp-me-edit').addEventListener('click', openEditProfile);
    page.querySelector('.pp-me-gift').addEventListener('click', openWelfare);
    page.querySelector('.pp-moon').addEventListener('click', () => setDark(!S().dark));
    page.querySelector('.pp-vip').addEventListener('click', () => toast('这不是你的手机，就别帮TA充会员啦'));
    page.querySelectorAll('.pp-gi').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        ({ persona: openPersonas, bg: pickBg, wallet: openWallet, acct: openAccounts, bday: openBirthdays, more: openMore, fav: openFavorites, theme: openThemeShop, mh: () => openMhPage(), dama: openDamaPage, ach: openAchievements, book: openTaBook, sos: openSos, fb: openFeedback, vf: openVerify, teen: openTeen })[k]();
    }));
}
function giftColor() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="4" rx="1" fill="#f0584a"/><rect x="5" y="13" width="14" height="7.5" rx="1" fill="#f0584a"/><rect x="11" y="9" width="2" height="11.5" fill="#ffc94a"/><path d="M12 9c-1-3-5-4-5-1.5S11 9 12 9zm0 0c1-3 5-4 5-1.5S13 9 12 9z" fill="#ffc94a"/></svg>'; }
const BGS = [
    ['', '#aebfd1'], ['', '#c9c9c9'], ['限免', 'linear-gradient(#cfe6f7,#eaf4fb 60%,#fff)'],
    ['限免', 'linear-gradient(#fff6c4,#fbe89a 70%,#f7df84)'], ['限免', 'linear-gradient(#dbeaf3 0 45%,#cfe6c4 45%,#a8cf8e)'], ['vip', 'linear-gradient(#fbe1e4,#f4c9cf)'],
    ['vip', 'linear-gradient(135deg,#f6e3a1,#bfe0ef 60%,#e9f3f6)'], ['vip', 'linear-gradient(#a6c98a,#7aa75f)'], ['vip', 'linear-gradient(#e7ebe6,#dfe5dd)'],
    ['vip', 'linear-gradient(#cdd8ee 0 60%,#e9eef6)'],
];
function pickBg() {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            pg.innerHTML = `${header('修改背景')}<div class="pp-scroll"><div class="pp-bggrid">${BGS.map(([t, v], i) => `<button type="button" class="pp-bg-i ${D.chatBg === v ? 'pp-on' : ''}" data-i="${i}" style="background:${v}">${t === 'vip' ? '<i class="pp-bg-vip">♛</i>' : t ? `<i>${t}</i>` : ''}</button>`).join('')}${D.chatBg && D.chatBg.startsWith('url') ? `<button type="button" class="pp-bg-i pp-on" style="background:${D.chatBg} center/cover"></button>` : ''}<label class="pp-bg-i pp-bg-add">${I.plus}<input type="file" accept="image/*" hidden></label></div><div class="pp-bg-h">动态壁纸</div><div class="pp-bggrid pp-dyn-grid">${DYN.map(([k, n]) => `<button type="button" ${bgThumb('dyn:' + k, D.chatBg === 'dyn:' + k ? 'pp-on' : '')} data-dyn="${k}"><span class="pp-ibg-n">${n}<em>动态</em></span></button>`).join('')}</div><p class="pp-skin-tip">所有聊天默认用这里的背景；和某个人的专属背景在「TA的设定 → 聊天背景」（亲密度解锁）</p></div>`;
            bindBack(pg);
            pg.querySelectorAll('button.pp-bg-i[data-i]').forEach(b => b.addEventListener('click', () => { D.chatBg = BGS[+b.dataset.i][1]; saveData(); reBg(); toast('聊天背景已更换'); draw(); }));
            pg.querySelectorAll('button.pp-bg-i[data-dyn]').forEach(b => b.addEventListener('click', () => { D.chatBg = 'dyn:' + b.dataset.dyn; saveData(); reBg(); toast('已换成动态壁纸「' + dynName(D.chatBg) + '」'); draw(); }));
            const fi = pg.querySelector('input[type=file]');
            fi.addEventListener('change', () => readImg(fi.files[0], 900).then(d => { D.chatBg = `url(${d})`; saveData(); toast('聊天背景已更换'); draw(); }).catch(() => toast('图片读取失败')));
        };
        draw();
    });
}
function simplePage(title, html, bind, cls = 'pp-white') { push(pg => { pg.classList.add(cls); pg.innerHTML = `${header(title)}<div class="pp-scroll">${html}</div>`; bindBack(pg); if (bind) bind(pg); }); }
function openVerify() {
    simplePage('', `<div class="pp-form2"><h2>实名认证</h2><p>应政策要求，18周岁以上用户需进行实名认证</p><input class="pp-in2" placeholder="请输入姓名" maxlength="20"><input class="pp-in2" placeholder="请输入身份证号" maxlength="18"><button type="button" class="pp-btn2 pp-black">立即认证</button></div>`,
        pg => pg.querySelector('.pp-btn2').addEventListener('click', () => toast('这不是你的手机，就别帮TA认证啦')));
}
function openSos() {
    simplePage('', `<div class="pp-form2"><h2>填写紧急联系人</h2><p>依据相关法规要求，填写紧急联系人用于安全应急干预。仅在识别到生命安全、重大财产等高风险情形时才会联系，日常不推送消息，号码加密保存</p><div class="pp-in2 pp-in2-ph"><span>+86</span><input placeholder="请输入手机号码" inputmode="tel" maxlength="11" value="${esc(D.sos || '')}"></div><button type="button" class="pp-btn2 pp-grayb">保存</button></div>`,
        pg => { const i = pg.querySelector('input'), b = pg.querySelector('.pp-btn2'); const up = () => b.classList.toggle('pp-black', /^1\d{10}$/.test(i.value)); i.addEventListener('input', up); up(); b.addEventListener('click', () => { if (!/^1\d{10}$/.test(i.value)) return toast('请输入正确的手机号'); D.sos = i.value; saveData(); toast('保存成功', true); pop(); }); });
}
function openTeen() {
    simplePage('青少年模式', `<div class="pp-teen"><svg viewBox="0 0 80 90" class="pp-shield"><path d="M40 6l30 11v24c0 21-13 36-30 43C23 77 10 62 10 41V17z" fill="none" stroke="#fbe14b" stroke-width="7" stroke-linejoin="round"/><path d="M27 45l10 10 17-19" fill="none" stroke="#fbe14b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><ul><li>每日累计使用时间不超过40分钟</li><li>每日晚10:00至次日早6:00限制使用</li><li>创建人物、发朋友圈功能不可用，并关闭充值功能</li></ul></div><div class="pp-teen-b"><button type="button" class="pp-btn2 pp-yellow">${D.teen ? '关闭青少年模式' : '开启青少年模式'}</button><small>未成年人隐私政策</small></div>`,
        pg => pg.querySelector('.pp-btn2').addEventListener('click', () => { D.teen = !D.teen; saveData(); toast(D.teen ? '已开启青少年模式' : '已关闭青少年模式', true); pop(); }), 'pp-gray');
}
function openFeedback() {
    simplePage('问题反馈', `<div class="pp-fb"><button type="button" class="pp-fb-faq"><span>常见问题</span><em>点击查看</em><span class="pp-chev">${I.chevR}</span></button><textarea class="pp-fb-ta" placeholder="写下你想说的话"></textarea><input class="pp-fb-in" placeholder="联系方式（可选）"><button type="button" class="pp-btn2 pp-fb-sub">提交</button></div>`,
        pg => {
            const ta = pg.querySelector('.pp-fb-ta'), b = pg.querySelector('.pp-fb-sub');
            ta.addEventListener('input', () => b.classList.toggle('pp-black', !!ta.value.trim()));
            pg.querySelector('.pp-fb-faq').addEventListener('click', openFaq);
            b.addEventListener('click', () => { if (!ta.value.trim()) return toast('请先写点什么'); toast('感谢你的反馈', true); pop(); });
        });
}
function openFaq() {
    simplePage('常见问题', `<div class="pp-card pp-st-text">捡到的手机内容从哪来？\n根据当前酒馆角色卡和聊天记录生成。\n\n生成很慢或失败？\n在「更多 → 账号管理」里换用自定义 API，或检查酒馆的连接。\n\n怎么换成我自己的手机？\n「更多 → 账号管理 → 登录账号」选「我自己的号」。</div>`, null, 'pp-gray');
}
function openMore() {
    const L = [['share', '分享给朋友', I.shareBox], ['star', '五星好评', I.star || I.heart], ['faq', '常见问题', I.feedback], ['tos', '用户协议', I.idcard], ['pri', '隐私政策', I.verify], ['acct', '账号管理', I.sos], ['log', '更新记录', I.feedback], ['about', '关于我们', I.more]];
    simplePage('更多', `<div class="pp-morelist">${L.map(([k, n, ic]) => `<button type="button" class="pp-ml-i" data-k="${k}">${ic}<span>${n}</span></button>`).join('')}</div>`, pg => pg.querySelectorAll('.pp-ml-i').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        if (k === 'acct') openSettings();
        else if (k === 'faq') openFaq();
        else if (k === 'share') copyText('https://github.com/chaiyawen978-dev/st-pickphone');
        else if (k === 'log') openChangelog();
        else if (k === 'about') toast(`捡手机 v${VERSION}`);
        else if (k === 'star') toast('谢谢你的好评', true);
        else simplePage(b.querySelector('span').textContent, `<div class="pp-card pp-st-text">${k === 'tos' ? '本插件仅供娱乐，手机里的一切内容均由AI根据角色卡生成，与现实无关。' : '本插件不收集任何个人信息，所有数据只保存在你的浏览器本地。'}</div>`, null, 'pp-gray');
    })));
}
function openFollow(t) {
    push(pg => {
        pg.classList.add('pp-white');
        const lists = [[], D.extra || [], D.contacts || []];
        const draw = () => {
            const l = lists[t];
            pg.innerHTML = `<header class="pp-hd"><button type="button" class="pp-ib pp-back" aria-label="返回">${I.back}</button><div class="pp-fl-tabs">${['互关', '关注', '粉丝'].map((n, i) => `<button type="button" data-t="${i}" class="${i === t ? 'pp-on' : ''}">${n}</button>`).join('')}</div><div class="pp-hd-r"></div></header><div class="pp-scroll">${l.length ? `<div class="pp-mplist">${l.map(x => `<button type="button" class="pp-mp" data-id="${x.id}">${avatarHTML(x, 'pp-av54')}<div class="pp-mp-m"><b>${esc(x.name)}${genderBadge(x.gender)}</b><span>${esc(x.intro || x.relation || '')}</span></div></button>`).join('')}</div>` : '<div class="pp-empty2">暂无用户</div>'}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-fl-tabs button').forEach(b => b.addEventListener('click', () => { t = +b.dataset.t; draw(); }));
            pg.querySelectorAll('.pp-mp').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
        };
        draw();
    });
}
function openMyHome() {
    push(pg => {
        pg.classList.add('pp-white');
        let tab = 1;
        const draw = () => {
            const pf = D.profile || {}; const heat = (D.posts || []).reduce((a, p) => a + p.likes, 0);
            const av = avatarHTML({ owner: true, name: ownerName() }, 'pp-av96 pp-round');
            const posts = D.posts || [];
            pg.innerHTML = `<div class="pp-scroll pp-mh"><div class="pp-mh-cover">${av}<button type="button" class="pp-ib pp-back pp-mh-b" aria-label="返回">${I.back}</button><button type="button" class="pp-ib pp-mh-m" aria-label="菜单">${I.menu}</button></div>
<div class="pp-mh-top"><div class="pp-mh-av">${av}</div><div class="pp-mh-row"><div><b>${esc(ownerName())}</b><span>ID: ${ownerId()}</span></div><div class="pp-mh-st"><div><b>${heat}</b><span>热度</span></div><div data-t="2"><b>${(D.contacts || []).length}</b><span>粉丝</span></div><div data-t="1"><b>${(D.extra || []).length}</b><span>关注</span></div></div></div><p class="pp-mh-intro">${esc(pf.intro || '点击这里，填写简介')}</p></div>
<div class="pp-mh-tabs">${['扩列角色', '香香饭', '收藏'].map((n, i) => `<button type="button" data-i="${i}" class="${i === tab ? 'pp-on' : ''}">${n}</button>`).join('')}</div>
<div class="pp-mh-body">${tab === 1 && posts.length ? posts.map((p, i) => `<button type="button" class="pp-mh-post" data-p="${i}"><b>${esc(p.title || '')}</b><span>${esc(clip(p.text || p.body || '', 60))}</span></button>`).join('') : '<div class="pp-empty2">暂无内容</div>'}</div></div>`;
            bindBack(pg);
            pg.querySelector('.pp-mh-intro').addEventListener('click', openEditProfile);
            pg.querySelector('.pp-mh-m').addEventListener('click', () => actionSheet([{ label: '编辑资料', fn: openEditProfile }, { label: '分享主页', fn: () => copyText(ownerId()) }]));
            pg.querySelectorAll('.pp-mh-st [data-t]').forEach(b => b.addEventListener('click', () => openFollow(+b.dataset.t)));
            pg.querySelectorAll('.pp-mh-tabs button').forEach(b => b.addEventListener('click', () => { tab = +b.dataset.i; draw(); }));
            pg.querySelectorAll('.pp-mh-post').forEach(b => b.addEventListener('click', () => openPost(posts[+b.dataset.p])));
        };
        draw();
    });
}
function openPersonas() {
    push(pg => {
        pg.classList.add('pp-white');
        const s = S();
        const pav = f => f ? `${stUrl('thumbnail')}?type=persona&file=${encodeURIComponent(f)}` : '';
        const draw = () => {
            const list = stPersonas(); const cur = personaSel();
            const stName = ctx().name1 || '用户';
            const items = [{ key: '', name: '跟随酒馆当前面具', desc: '酒馆里现在用的是「' + stName + '」', avatar: pav(personaMod && personaMod.user_avatar), av: stName }, ...list.map(p => ({ ...p, avatar: pav(p.key), av: p.name }))];
            pg.innerHTML = `${header('切换人设')}<div class="pp-scroll"><div class="pp-ps-tip">为「${esc((rawChar() || {}).name || '当前角色')}」选择酒馆里的用户人设，每个角色单独记住</div><div class="pp-ps-grid">${items.map((p, i) => `<button type="button" class="pp-ps-c ${(cur === p.key || (!cur && !p.key)) ? 'pp-on' : ''}${p.key ? '' : ' pp-ps-follow'}" data-i="${i}">${avatarHTML({ name: p.av, avatar: p.avatar }, 'pp-ps-av')}<b>${esc(p.name)}</b><small>${esc(clip(p.desc || '', 40)) || '（没有描述）'}</small><i class="pp-ps-ck">${I.verify}</i></button>`).join('')}</div>${list.length ? '' : '<div class="pp-ps-tip">酒馆里还没有用户人设，请先在酒馆的「用户设定」里创建</div>'}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ps-c').forEach(el => el.addEventListener('click', () => {
                const p = items[+el.dataset.i];
                if (!p.key) delete s.personaByChar[personaKey()]; else s.personaByChar[personaKey()] = p.key;
                saveSettings(); toast(`已切换为「${p.key ? p.name : stName}」`); draw(); refreshTab();
            }));
        };
        draw();
    });
}
function openEditProfile() {
    push((pg) => {
        pg.classList.add('pp-white');
        const pf = D.profile;
        let av = pf.avatar || '', gender = pf.gender || '无';
        pg.innerHTML = `${header('编辑资料', { right: '<button type="button" class="pp-hd-txt pp-done">完成</button>' })}<div class="pp-scroll pp-form">
<div class="pp-f-av pp-f-av2"><label class="pp-ep-av">${avatarHTML({ owner: true, name: ownerName() }, 'pp-av96 pp-round')}<input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-ep-n" value="${esc(ownerName())}"><em class="pp-cnt">${ownerName().length}字</em></div>
<div class="pp-f-row"><span>性别</span><div class="pp-chips pp-chips-in">${['男', '女', '无'].map(g => `<button type="button" class="pp-chip ${g === gender ? 'pp-on pp-dark' : ''}" data-g="${g}">${g}</button>`).join('')}</div></div>
<div class="pp-f-row pp-f-col"><span>简介</span><textarea class="pp-f-ta pp-ep-i" placeholder="简单介绍一下自己吧">${esc(pf.intro || '')}</textarea><em class="pp-cnt pp-cnt-b">${(pf.intro || '').length}字</em></div></div>`;
        bindBack(pg);
        const n = pg.querySelector('.pp-ep-n'), it = pg.querySelector('.pp-ep-i');
        n.addEventListener('input', () => { pg.querySelector('.pp-cnt').textContent = `${n.value.length}字`; });
        it.addEventListener('input', () => { pg.querySelector('.pp-cnt-b').textContent = `${it.value.length}字`; });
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
    return push((pg) => {
        pg.classList.add('pp-gray');
        const s = S();
        const seg = (k, opts) => `<div class="pp-seg" data-k="${k}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" class="${String(s[k]) === String(v) ? 'pp-on' : ''}">${n}</button>`).join('')}</div>`;
        pg.innerHTML = `${header('设置')}<div class="pp-scroll pp-set">
<div class="pp-set-h">登录账号</div>
<div class="pp-set-card"><div class="pp-seg pp-acct-seg">${[['char', '角色的号'], ['user', '我自己的号'], ['other', '其他角色']].map(([v, n]) => `<button type="button" data-v="${v}" class="${s.account.mode === v ? 'pp-on' : ''}">${n}</button>`).join('')}</div><small class="pp-acct-tip">${s.account.mode === 'user' ? '现在是你自己的手机，联系人里有当前角色' : s.account.mode === 'other' ? '登任意一个角色的号' : '捡到当前聊天角色的手机'}</small><div class="pp-acct-list ${s.account.mode === 'other' ? '' : 'pp-hide'}"></div></div>
<div class="pp-set-h">生成用的 API</div>
<div class="pp-set-card"><div class="pp-seg pp-api-mode"><button type="button" data-v="st" class="${s.api.mode === 'st' ? 'pp-on' : ''}">酒馆当前 API</button><button type="button" data-v="custom" class="${s.api.mode === 'custom' ? 'pp-on' : ''}">自定义 API</button></div><div class="pp-set-row"><span>使用酒馆预设</span><div class="pp-seg pp-preset-seg"><button type="button" data-v="0" class="${s.api.preset ? '' : 'pp-on'}">关</button><button type="button" data-v="1" class="${s.api.preset ? 'pp-on' : ''}">开</button></div></div><button type="button" class="pp-set-row pp-preset-go ${s.api.preset ? '' : 'pp-hide'}"><span>当前预设</span><span class="pp-set-v pp-preset-v"></span><span class="pp-chev">${I.chevR}</span></button><small class="pp-acct-tip">打开后只带上预设里开着的条目（点上面可开关条目）；思维链、状态栏不会显示</small>
<div class="pp-custom ${s.api.mode === 'custom' ? '' : 'pp-hide'}"><label>API 地址<input class="pp-set-in" data-a="url" placeholder="https://api.example.com/v1" value="${esc(s.api.url)}"></label><label>API Key<input class="pp-set-in" data-a="key" type="password" placeholder="sk-..." value="${esc(s.api.key)}"></label><div class="pp-mfield"><span class="pp-mlab">模型</span><div class="pp-model-row"><div class="pp-mbox"><input class="pp-set-in pp-model-in" data-a="model" placeholder="模型名" autocomplete="off" value="${esc(s.api.model)}"><button type="button" class="pp-mdd-t" aria-label="选择模型">${I.chevR}</button></div><button type="button" class="pp-pill pp-fetch">拉取模型</button></div><div class="pp-mdd pp-hide"><input type="search" class="pp-mdd-q pp-hide" placeholder="搜索模型" autocomplete="off"><div class="pp-mdd-list"></div></div></div><label>温度 <em class="pp-temp-v">${s.api.temp}</em><input type="range" class="pp-range" min="0" max="1.5" step="0.05" value="${s.api.temp}"></label><div class="pp-set-row"><span>输出方式</span><div class="pp-seg pp-stream-seg"><button type="button" data-v="0" class="${s.api.stream ? '' : 'pp-on'}">非流式</button><button type="button" data-v="1" class="${s.api.stream ? 'pp-on' : ''}">流式</button></div></div></div></div>
<div class="pp-set-h">世界书</div>
<div class="pp-set-card"><div class="pp-set-row"><span>使用世界书</span><label class="pp-switch"><input type="checkbox" class="pp-wi-t" ${s.wi.on ? 'checked' : ''}><i></i></label></div><div class="pp-wi-wrap ${s.wi.on ? '' : 'pp-hide'}"><input type="search" class="pp-wi-search pp-wi-bq" placeholder="搜索世界书"><div class="pp-wi-list"></div></div></div>
<div class="pp-set-h">条数</div>
<div class="pp-set-card"><div class="pp-set-row"><span>联系人数量</span>${seg('nContacts', [[4, '4'], [6, '6'], [8, '8'], [10, '10']])}</div><div class="pp-set-row"><span>群聊数量</span>${seg('nGroups', [[0, '0'], [1, '1'], [2, '2'], [3, '3']])}</div><div class="pp-set-row"><span>每段聊天消息数</span>${seg('nMsgs', [[20, '20'], [30, '30'], [45, '45'], [60, '60']])}</div><div class="pp-set-row"><span>参考酒馆聊天记录</span>${seg('nHistory', [[0, '不用'], [10, '10'], [20, '20'], [40, '40']])}</div><div class="pp-set-row"><span>线下剧情作背景（不搬运台词）</span><label class="pp-switch"><input type="checkbox" class="pp-follow-t" ${followOn() ? 'checked' : ''}><i></i></label></div></div>
<div class="pp-set-h">文风</div>
<div class="pp-set-card"><div class="pp-set-row pp-set-col"><span>纯线上程度</span>${seg('strict', [['strict', '严格'], ['normal', '标准'], ['loose', '宽松']])}<small>严格：提示词里加重禁令，并删掉疑似叙述的消息；宽松：只去掉括号和星号里的描写。</small></div></div>
<div class="pp-set-h">双语翻译</div>
<div class="pp-set-card"><div class="pp-set-row"><span>外国角色双语翻译</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-bi-t" ${s.bi ? 'checked' : ''}><i></i></label></div><small class="pp-acct-tip">开：母语不是中文的人物（打开时自动识别，也可以在「TA的设定 → 角色母语」里改）用母语发消息，气泡里原文下面带中文翻译，点气泡可收起单条翻译。关：所有人都说中文</small></div>
<div class="pp-set-h">时间</div>
${tzCardHTML()}
<div class="pp-set-h">记忆系统</div>
${memCardHTML()}
<div class="pp-set-h">聊天</div>
<div class="pp-set-card"><div class="pp-set-row"><span>消息提示音</span><label class="pp-switch"><input type="checkbox" class="pp-snd-t" ${s.sound !== false ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-tone-go">提示音音色<span class="pp-set-v">${esc(toneName(gTone()))}</span><span class="pp-chev">${I.chevR}</span></button><div class="pp-set-row"><span>线上线下剧情同步</span><label class="pp-switch"><input type="checkbox" class="pp-offs-t" ${s.offSync !== false ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>快速生成（精简发给模型的内容）</span><label class="pp-switch"><input type="checkbox" class="pp-fast-t" ${s.fast !== false ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>少思考（手机聊天出得更快）</span><label class="pp-switch"><input type="checkbox" class="pp-lt-t" ${s.lessThink !== false ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>通知栏</span><label class="pp-switch"><input type="checkbox" class="pp-shade-t" ${shadeOff() ? '' : 'checked'}><i></i></label></div><div class="pp-set-row"><span>通知栏同一人的消息合并显示</span><label class="pp-switch"><input type="checkbox" class="pp-ngrp-t" ${s.notifGroup ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-hs-go">消息弹窗样式<span class="pp-set-v">${esc(hsName(gHs()))}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-pat-sfx">拍一拍后缀<span class="pp-set-v">${esc(s.patSuffix || '未设置')}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-look-go">字体与气泡（大小 / 圆角 / 间距）<span class="pp-chev">${I.chevR}</span></button></div>
<div class="pp-set-h">其他</div>
<div class="pp-set-card"><button type="button" class="pp-set-link pp-mh-go">美化<span class="pp-set-v">${esc(mhName())}</span></button></div>
<div class="pp-set-card"><div class="pp-set-row"><span>夜间模式<small class="pp-set-sub">双指双击屏幕 / 长按顶部标题也能切换</small></span><label class="pp-switch"><input type="checkbox" class="pp-dark-t" ${s.dark ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>小窗模式（边玩酒馆边看）</span><label class="pp-switch"><input type="checkbox" class="pp-mini-t" ${s.mini ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>锁屏</span><label class="pp-switch"><input type="checkbox" class="pp-lock-t" ${s.lock ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>开屏动画</span><label class="pp-switch"><input type="checkbox" class="pp-splash-t" ${s.splash ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-p6-th">主题商店<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-p6-fav">收藏夹<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-p6-ach">成就<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-cl-show">更新记录<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-red pp-close-phone">放下手机</button></div>
<p class="pp-note">捡手机 v${VERSION}</p></div>`;
        bindBack(pg);
        const ap = s.api;
        pg.querySelectorAll('.pp-api-mode button').forEach(b => b.addEventListener('click', () => { ap.mode = b.dataset.v; saveSettings(); pg.querySelectorAll('.pp-api-mode button').forEach(x => x.classList.toggle('pp-on', x === b)); pg.querySelector('.pp-custom').classList.toggle('pp-hide', ap.mode !== 'custom'); }));
        pg.querySelectorAll('.pp-set-in').forEach(i => i.addEventListener('change', () => { ap[i.dataset.a] = i.value.trim(); saveSettings(); }));
        const rg = pg.querySelector('.pp-range');
        rg.addEventListener('input', () => { ap.temp = +rg.value; pg.querySelector('.pp-temp-v').textContent = rg.value; saveSettings(); });
        // 模型下拉：页面里的列表（不用系统原生下拉，安卓上原生下拉会错位、只显示一个）
        const mdd = pg.querySelector('.pp-mdd'), mList = mdd.querySelector('.pp-mdd-list'), mQ = mdd.querySelector('.pp-mdd-q'), mIn = pg.querySelector('.pp-model-in'), mT = pg.querySelector('.pp-mdd-t');
        const drawM = () => {
            const all = ap.models || []; const q = mQ.value.trim().toLowerCase();
            mQ.classList.toggle('pp-hide', all.length <= 10); mQ.placeholder = `搜索模型（共 ${all.length} 个）`;
            const list = q ? all.filter(m => m.toLowerCase().includes(q)) : all;
            mList.innerHTML = all.length ? (list.map(m => `<button type="button" class="pp-mdd-i ${m === ap.model ? 'pp-on' : ''}" data-m="${esc(m)}">${esc(m)}</button>`).join('') || '<div class="pp-mdd-empty">没有匹配的模型</div>') : '<div class="pp-mdd-empty">还没有模型列表，点「拉取模型」</div>';
        };
        const openM = on => {
            mdd.classList.toggle('pp-hide', !on); mT.classList.toggle('pp-on', on);
            if (on) { drawM(); const cur = mList.querySelector('.pp-on'); if (cur) mList.scrollTop = cur.offsetTop - mList.clientHeight / 2 + cur.offsetHeight / 2; }
        };
        mT.addEventListener('click', () => openM(mdd.classList.contains('pp-hide')));
        mQ.addEventListener('input', drawM);
        mList.addEventListener('click', e => {
            const b = e.target.closest('.pp-mdd-i'); if (!b) return;
            ap.model = b.dataset.m; mIn.value = ap.model; saveSettings(); openM(false); mQ.value = ''; toast('已选择 ' + ap.model);
        });
        pg.querySelector('.pp-fetch').addEventListener('click', async e => {
            const b = e.currentTarget; if (b.disabled) return; b.disabled = true; b.textContent = '拉取中…';
            try {
                if (!ap.url) throw new Error('请先填写 API 地址');
                const ms = await fetchModels(ap.url, ap.key);
                if (!ms.length) throw new Error('接口没有返回任何模型');
                ap.models = ms; saveSettings();
                if (!ap.model && ms[0]) { ap.model = ms[0]; mIn.value = ap.model; saveSettings(); }
                toast(`拉取到 ${ms.length} 个模型`); mQ.value = ''; openM(true);
            } catch (er) { toast('拉取失败：' + (er && er.message || er)); }
            b.disabled = false; b.textContent = '拉取模型';
        });
        pg.querySelectorAll('.pp-seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            const k = sg.dataset.k; s[k] = k === 'strict' ? b.dataset.v : +b.dataset.v; saveSettings();
            sg.querySelectorAll('button').forEach(x => x.classList.toggle('pp-on', x === b));
        })));
        const pgo = pg.querySelector('.pp-preset-go');
        const drawPV = () => { const its = presetItems(); pg.querySelector('.pp-preset-v').textContent = presetName() + (its.length ? ` · 开 ${its.filter(x => x.on).length}/${its.length}` : ' · 无条目'); };
        drawPV(); pgo.addEventListener('click', () => openPresetEntries(drawPV));
        pg.querySelectorAll('.pp-preset-seg button').forEach(b => b.addEventListener('click', () => { ap.preset = b.dataset.v === '1'; saveSettings(); pg.querySelectorAll('.pp-preset-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); pgo.classList.toggle('pp-hide', !ap.preset); drawPV(); }));
        pg.querySelectorAll('.pp-stream-seg button').forEach(b => b.addEventListener('click', () => { ap.stream = b.dataset.v === '1'; saveSettings(); pg.querySelectorAll('.pp-stream-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        const al = pg.querySelector('.pp-acct-list');
        const drawAcct = () => {
            const cs = (ctx().characters || []).filter(x => x && x.name);
            if (!cs.length) { al.innerHTML = '<p class="pp-wi-empty">酒馆里没有角色</p>'; return; }
            al.innerHTML = cs.map(x => { const av = x.avatar && x.avatar !== 'none' ? `${stUrl('thumbnail')}?type=avatar&file=${encodeURIComponent(x.avatar)}` : ''; return `<button type="button" class="pp-acct-i ${s.account.avatar === x.avatar ? 'pp-on' : ''}" data-a="${esc(x.avatar)}">${avatarHTML({ name: x.name, avatar: av }, 'pp-av38')}<span>${esc(x.name)}</span><i></i></button>`; }).join('');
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
        const bq = pg.querySelector('.pp-wi-bq');
        let wiAll = false;
        const bindMore = () => { const m = wl.querySelector('.pp-wi-more'); if (m) m.addEventListener('click', () => { wiAll = !wiAll; drawWI(); }); };
        const drawWI = () => {
            const q = (bq.value || '').trim().toLowerCase();
            const all = wiNames(); const use = stBooks().filter(n => all.includes(n) || s.wi.books.includes(n));
            // 1.4.5 默认只列出正在用的世界书（已勾选 + 酒馆里当前角色/聊天/全局绑定的），其它的搜索或点「显示全部」才出来
            const names = q ? all.filter(n => n.toLowerCase().includes(q)) : (wiAll ? all : use);
            const more = !q && all.length > names.length ? `<button type="button" class="pp-wi-more">${wiAll ? '只看正在用的' : '显示全部世界书（' + all.length + '）'}</button>` : (!q && wiAll && all.length > use.length ? '<button type="button" class="pp-wi-more">只看正在用的</button>' : '');
            const onN = b => (wiCache[b] || []).filter(e => wiOn(b, e)).length;
            const tip = '<p class="pp-wi-empty">手动开关：只发送勾选的世界书里开着的条目（用哪个开哪个）</p>';
            if (all.length && !names.length) { wl.innerHTML = (q ? '<p class="pp-wi-empty">没有匹配的世界书</p>' : '<p class="pp-wi-empty">当前没有正在用的世界书</p>') + more; bindMore(); return; }
            if (!names.length) { wl.innerHTML = '<p class="pp-wi-empty">没有找到世界书（请先在酒馆里创建或导入）</p>'; return; }
            wl.innerHTML = tip + names.map(n => { const on = s.wi.books.includes(n); const tot = (wiCache[n] || []).length; const hn = onN(n); return `<div class="pp-wi-row" data-b="${esc(n)}"><label class="pp-wi-ck"><input type="checkbox" ${on ? 'checked' : ''}><i></i><span>${esc(n)}</span></label>${on ? `<button type="button" class="pp-wi-ent">${tot ? '已开 ' + hn + '/' + tot + ' 条' : '条目'}<span class="pp-chev">${I.chevR}</span></button>` : ''}</div>`; }).join('') + more;
            bindMore();
            wl.querySelectorAll('.pp-wi-row').forEach(r => {
                const b = r.dataset.b;
                r.querySelector('input').addEventListener('change', async e => { if (e.target.checked) { if (!s.wi.books.includes(b)) s.wi.books.push(b); await wiEntries(b); } else s.wi.books = s.wi.books.filter(x => x !== b); saveSettings(); drawWI(); });
                const eb = r.querySelector('.pp-wi-ent'); if (eb) eb.addEventListener('click', () => openWIEntries(b, drawWI));
            });
        };
        drawWI(); bq.addEventListener('input', drawWI); wiPreload().then(drawWI).catch(() => { /* ignore */ });
        pg.querySelector('.pp-wi-t').addEventListener('change', async e => { s.wi.on = e.target.checked; saveSettings(); pg.querySelector('.pp-wi-wrap').classList.toggle('pp-hide', !s.wi.on); if (s.wi.on) await wiPreload(); });
        pg.querySelector('.pp-dark-t').addEventListener('change', e => setDark(e.target.checked));
        pg.querySelector('.pp-snd-t').addEventListener('change', e => { s.sound = e.target.checked; saveSettings(); if (s.sound) ppSnd('recv'); });
        pg.querySelector('.pp-look-go').addEventListener('click', openLookPage);
        { const g = pg.querySelector('.pp-mh-go'); if (g) g.addEventListener('click', () => openMhPage(() => { const v = pg.querySelector('.pp-mh-go .pp-set-v'); if (v) v.textContent = mhName(); const t = pg.querySelector('.pp-dark-t'); if (t) t.checked = !!S().dark; })); }
        pg.querySelector('.pp-tone-go').addEventListener('click', () => openTonePick(null, () => { pg.querySelector('.pp-tone-go .pp-set-v').textContent = toneName(gTone()); }));
        pg.querySelector('.pp-hs-go').addEventListener('click', () => openHsPick(null, () => { pg.querySelector('.pp-hs-go .pp-set-v').textContent = hsName(gHs()); }));
        pg.querySelector('.pp-pat-sfx').addEventListener('click', async () => {
            const r = await dialog({ title: '拍一拍后缀', text: '别人拍你时显示：「某某」拍了拍你 + 后缀', fields: [{ k: 'v', ph: '如：的小脑袋', val: s.patSuffix || '' }], ok: '保存' });
            if (!r) return; s.patSuffix = clip(r.v || '', 12).replace(/…$/, ''); saveSettings(); pg.querySelector('.pp-pat-sfx .pp-set-v').textContent = s.patSuffix || '未设置'; toast('已保存');
        });
        pg.querySelector('.pp-bi-t').addEventListener('change', e => { s.bi = e.target.checked; saveSettings(); if (s.bi) natBoot(); toast(s.bi ? '已开启双语翻译：外国角色会用母语聊天，附中文翻译' : '已关闭双语翻译：所有人都说中文'); });
        pg.querySelector('.pp-lt-t').addEventListener('change', e => { s.lessThink = e.target.checked; saveSettings(); toast(s.lessThink ? '已开启少思考：不带思维链条目，推理调到最低' : '已关闭少思考：按预设和酒馆设置思考'); });
        pg.querySelector('.pp-fast-t').addEventListener('change', e => { s.fast = e.target.checked; saveSettings(); toast(s.fast ? '已开启快速生成：只带最近的剧情，世界书和预设精简' : '已关闭快速生成：和以前一样全部带上'); });
        pg.querySelector('.pp-offs-t').addEventListener('change', e => { s.offSync = e.target.checked; saveSettings(); toast(s.offSync ? '已开启：线下有新剧情时，打开手机自动推送新消息' : '已关闭线上线下剧情同步'); if (s.offSync) { try { syncSoon('open'); } catch (er) { /* ignore */ } } });
        pg.querySelector('.pp-shade-t').addEventListener('change', e => { setShadeOff(!e.target.checked); toast(shadeOff() ? '通知栏已隐藏，无法下拉打开' : '通知栏已开启'); });
        pg.querySelector('.pp-ngrp-t').addEventListener('change', e => { s.notifGroup = e.target.checked; saveSettings(); toast(s.notifGroup ? '同一个人连发的消息会合并成一条通知' : '每条消息单独一条通知'); });
        pg.querySelector('.pp-mini-t').addEventListener('change', e => setMini(e.target.checked));
        pg.querySelector('.pp-lock-t').addEventListener('change', e => { s.lock = e.target.checked; saveSettings(); });
        pg.querySelector('.pp-splash-t').addEventListener('change', e => { s.splash = e.target.checked; saveSettings(); });
        bindTzCard(pg); bindMemCard(pg);
        pg.querySelector('.pp-follow-t').addEventListener('change', e => { s.follow = e.target.checked; saveSettings(); });
        pg.querySelector('.pp-cl-show').addEventListener('click', openChangelog);
        pg.querySelector('.pp-p6-th').addEventListener('click', openThemeShop); pg.querySelector('.pp-p6-fav').addEventListener('click', openFavorites); pg.querySelector('.pp-p6-ach').addEventListener('click', openAchievements);
        pg.querySelector('.pp-close-phone').addEventListener('click', close);
    });
}

/* 时间 / 记忆系统 卡片（设置页、TA的设定 共用，1.3.2） */
function tzCardHTML() { return `<div class="pp-set-card"><div class="pp-set-row"><span>时间模式</span><div class="pp-seg pp-tm-seg"><button type="button" data-v="real" class="${timeMode() === 'real' ? 'pp-on' : ''}">现实时间</button><button type="button" data-v="story" class="${timeMode() === 'story' ? 'pp-on' : ''}">跟剧情时间</button></div></div><small class="pp-acct-tip pp-tm-tip"></small><div class="pp-mfield pp-tz-f"><span class="pp-mlab">所在地区</span><button type="button" class="pp-tz-box"><span class="pp-tz-cur"></span><em class="pp-tz-now"></em><i class="pp-mdd-t">${I.chevR}</i></button><div class="pp-mdd pp-tz-dd pp-hide"><input type="search" class="pp-mdd-q pp-tz-q" placeholder="搜索国家 / 城市" autocomplete="off"><div class="pp-mdd-list pp-tz-list"></div></div></div></div>`; }
function memCardHTML() { const s = S(); return `<div class="pp-set-card"><div class="pp-set-row"><span>自动总结</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-mem-t" ${s.mem.on ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>每多少条总结</span><div class="pp-seg pp-mem-seg"><button type="button" data-v="30">30</button><button type="button" data-v="50">50</button><button type="button" data-v="c">自定义</button></div></div><label class="pp-mem-cw pp-hide">自定义条数（10-500）<input class="pp-set-in pp-mem-c" type="number" min="10" max="500" inputmode="numeric" value="${esc(s.mem.every)}"></label><small class="pp-acct-tip">手机聊天每到这么多条，用生成的 API 总结一次，之后的回复会带上「之前的聊天总结」，人物不会忘了以前的事</small><button type="button" class="pp-set-link pp-sum-open">查看 / 编辑聊天总结<span class="pp-chev">${I.chevR}</span></button></div>`; }
function bindTzCard(pg) {
    const s = S();
    // 时间模式
    const tmTip = pg.querySelector('.pp-tm-tip');
    const upTm = () => { tmTip.textContent = timeMode() === 'real' ? '按所在地区的真实时间走，不会跳到剧情里的时间' : '按酒馆剧情里写的时间走（状态栏 / 钟点），剧情往前走时插时间条'; };
    upTm();
    pg.querySelectorAll('.pp-tm-seg button').forEach(b => b.addEventListener('click', () => { s.timeMode = b.dataset.v; saveSettings(); pg.querySelectorAll('.pp-tm-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); upTm(); }));
    // 所在地区：页面里的下拉（搜索 + 高亮），每项显示那里现在的时间
    const tzDd = pg.querySelector('.pp-tz-dd'), tzL = pg.querySelector('.pp-tz-list'), tzQ = pg.querySelector('.pp-tz-q'), tzBox = pg.querySelector('.pp-tz-box');
    const tzAll = [['跟随手机', ''], ...TZ_LIST.filter(x => tzOk(x[1]))];
    const upTzBox = () => { pg.querySelector('.pp-tz-cur').textContent = tzLabel(); pg.querySelector('.pp-tz-now').textContent = `${zHM()} · ${tzOffset()}`; };
    const drawTz = () => {
        const q = tzQ.value.trim().toLowerCase(); const cur = tzZone();
        const list = q ? tzAll.filter(([n, z]) => (n + ' ' + z + ' ' + tzOffset(z)).toLowerCase().includes(q)) : tzAll;
        tzL.innerHTML = list.map(([n, z]) => `<button type="button" class="pp-mdd-i pp-tz-i ${z === cur ? 'pp-on' : ''}" data-z="${esc(z)}"><span>${esc(n)}</span><em>${zHM(z)} · ${tzOffset(z)}</em></button>`).join('') || '<div class="pp-mdd-empty">没有匹配的地区</div>';
    };
    const openTz = on => {
        tzDd.classList.toggle('pp-hide', !on); tzBox.classList.toggle('pp-on', on);
        if (on) { drawTz(); const c0 = tzL.querySelector('.pp-on'); if (c0) tzL.scrollTop = c0.offsetTop - tzL.clientHeight / 2 + c0.offsetHeight / 2; }
    };
    upTzBox();
    tzBox.addEventListener('click', () => openTz(tzDd.classList.contains('pp-hide')));
    tzQ.addEventListener('input', drawTz);
    tzL.addEventListener('click', e => {
        const b = e.target.closest('.pp-tz-i'); if (!b) return;
        s.tz = b.dataset.z; saveSettings(); openTz(false); tzQ.value = ''; upTzBox();
        const ck = root && root.querySelector('.pp-clock'); if (ck) ck.textContent = nowHM();
        toast(`已切换到 ${tzLabel()}，现在 ${nowHM()}`);
    });
    const tzTick = setInterval(() => { if (!pg.isConnected) return clearInterval(tzTick); upTzBox(); }, 20000);
}
function bindMemCard(pg) {
    const s = S();
    // 记忆系统
    const memSeg = pg.querySelectorAll('.pp-mem-seg button'), memCw = pg.querySelector('.pp-mem-cw'), memC = pg.querySelector('.pp-mem-c');
    let memCustom = ![30, 50].includes(+s.mem.every);
    const upMem = () => { memSeg.forEach(x => x.classList.toggle('pp-on', x.dataset.v === 'c' ? memCustom : !memCustom && +x.dataset.v === +s.mem.every)); memCw.classList.toggle('pp-hide', !memCustom); };
    upMem();
    memSeg.forEach(b => b.addEventListener('click', () => { memCustom = b.dataset.v === 'c'; if (!memCustom) { s.mem.every = +b.dataset.v; saveSettings(); } upMem(); if (memCustom) memC.focus(); }));
    memC.addEventListener('change', () => { const v = Math.round(+memC.value); if (!(v >= 10 && v <= 500)) { toast('请输入 10-500 之间的数字'); memC.value = s.mem.every; return; } s.mem.every = v; saveSettings(); toast(`每 ${v} 条总结一次`); });
    pg.querySelector('.pp-mem-t').addEventListener('change', e => { s.mem.on = e.target.checked; saveSettings(); });
    pg.querySelector('.pp-sum-open').addEventListener('click', openSummaries);
}
/* TA的设定 里的「所在地区」「记忆系统」：单独一页，和设置里同一套 */
function openTzPage(onDone) { push((pg, entry) => { entry.onPop = onDone; pg.classList.add('pp-gray'); pg.innerHTML = `${header('时间 · 所在地区')}<div class="pp-scroll pp-set"><div class="pp-set-h">时间</div>${tzCardHTML()}</div>`; bindBack(pg); bindTzCard(pg); pg.querySelector('.pp-tz-box').click(); }); }
function openMemPage(onDone) { push((pg, entry) => { entry.onPop = onDone; pg.classList.add('pp-gray'); pg.innerHTML = `${header('记忆系统')}<div class="pp-scroll pp-set"><div class="pp-set-h">记忆系统</div>${memCardHTML()}</div>`; bindBack(pg); bindMemCard(pg); }); }

/* 聊天总结：查看 / 编辑 / 删除 / 立即总结（当前这部手机的所有聊天） */
function openSummaries() {
    push(async (pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('聊天总结')}<div class="pp-scroll pp-set pp-sum"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sum');
        await loadData();
        const draw = () => {
            const chats = [...(D.contacts || []), ...(D.groups || [])].filter(c => c && ((c.log || []).length || (c.sums || []).length));
            if (!chats.length) { box.innerHTML = '<div class="pp-set-card"><p class="pp-wi-empty">还没有聊天记录</p></div>'; return; }
            box.innerHTML = (S().mem.on ? '' : '<small class="pp-acct-tip">记忆系统已关闭：不会自动总结，总结也不会带进回复</small>') + chats.map(c => {
                const sm = c.sums || []; const pn = sumPending(c).n;
                return `<div class="pp-set-h">${esc(chatLabel(c))}</div><div class="pp-set-card" data-c="${esc(c.id)}"><div class="pp-sum-top"><span>${sm.length ? `已总结 ${sm.length} 段` : '还没有总结'} · 待总结 ${pn} 条</span><button type="button" class="pp-pill pp-sum-now" ${SUM_BUSY.has(c.id) ? 'disabled' : ''}>${SUM_BUSY.has(c.id) ? '总结中…' : '立即总结'}</button></div>${sm.map((x, i) => `<div class="pp-sum-i" data-i="${i}"><small>第 ${i + 1} 段 · ${x.n || 0} 条消息</small><textarea class="pp-set-in pp-sum-tx" rows="5">${esc(x.text)}</textarea><div class="pp-sum-act"><button type="button" class="pp-pill pp-sum-save">保存</button><button type="button" class="pp-pill pp-sum-del">删除</button></div></div>`).join('')}</div>`;
            }).join('');
        };
        draw();
        box.addEventListener('click', async e => {
            const card = e.target.closest('[data-c]'); if (!card) return;
            const c = [...(D.contacts || []), ...(D.groups || [])].find(x => x && x.id === card.dataset.c); if (!c) return;
            const it = e.target.closest('.pp-sum-i'); const i = it ? +it.dataset.i : -1;
            if (e.target.closest('.pp-sum-save')) { const v = it.querySelector('textarea').value.trim(); if (!v) return toast('总结不能为空，可以点删除'); c.sums[i].text = v; saveData(); toast('已保存'); }
            else if (e.target.closest('.pp-sum-del')) { if (!(await dialog({ title: '删除总结', text: '删除这段总结？对应的聊天之后不会再被总结。', ok: '删除' }))) return; c.sums.splice(i, 1); saveData(); draw(); toast('已删除'); }
            else if (e.target.closest('.pp-sum-now')) {
                const p = summarize(c, true); draw();
                try { await p; toast('总结好了'); } catch (er) { toast('总结失败：' + (er && er.message || er)); }
                if (pg.isConnected) draw();
            }
        });
    });
}

/* 1.4.5 预设条目开关 */
function openPresetEntries(onDone) {
    push(async (pg, entry) => {
        pg.classList.add('pp-gray');
        entry.onPop = onDone;
        const s = S(); const pn = presetName();
        pg.innerHTML = `${header('预设：' + pn)}<div class="pp-scroll pp-set"><div class="pp-set-card"></div><small class="pp-acct-tip">只发送开着的条目；酒馆里开着的条目默认开，想关哪条自己关</small></div>`;
        bindBack(pg);
        const card = pg.querySelector('.pp-set-card');
        const draw = () => {
            const its = presetItems();
            if (!its.length) { card.innerHTML = '<p class="pp-wi-empty">当前预设没有可用条目（需要酒馆的 Chat Completion 预设）</p>'; return; }
            card.innerHTML = `<div class="pp-wi-tools"><button type="button" class="pp-pill" data-a="def">恢复默认</button><span>已开 ${its.filter(x => x.on).length}/${its.length} · 约 ${its.filter(x => x.on).reduce((n, x) => n + x.content.length, 0)} 字</span></div>` + its.map(e => `<label class="pp-wi-ck pp-wi-e"><input type="checkbox" data-u="${esc(e.id)}" ${e.on ? 'checked' : ''}><i></i><span><b>${esc(e.name)}${e.stOn ? '' : '（酒馆里关着）'}${e.skip ? '（思维链/状态栏类）' : ''}</b><small>${esc(clip(e.content.replace(/\s+/g, ' '), 50))}</small></span></label>`).join('');
            card.querySelectorAll('input[data-u]').forEach(i => i.addEventListener('change', () => { const o = s.api.pOv[pn] = s.api.pOv[pn] || {}; o[i.dataset.u] = i.checked; saveSettings(); draw(); }));
            card.querySelector('[data-a=def]').addEventListener('click', () => { delete s.api.pOv[pn]; saveSettings(); draw(); });
        };
        draw();
    });
}

/* 世界书条目选择 */
function openWIEntries(book, onDone) {
    push(async (pg, entry) => {
        pg.classList.add('pp-gray');
        entry.onPop = onDone;
        const s = S();
        pg.innerHTML = `${header(book)}<div class="pp-scroll pp-set"><input type="search" class="pp-wi-search pp-wi-eq" placeholder="搜索条目（名字或内容）"><div class="pp-set-card"><p class="pp-wi-empty">读取中…</p></div></div>`;
        bindBack(pg);
        const list = await wiEntries(book, true);
        const card = pg.querySelector('.pp-set-card');
        const eq = pg.querySelector('.pp-wi-eq');
        let onlyOn = false;
        const draw = () => {
            if (!list.length) { card.innerHTML = '<p class="pp-wi-empty">这本世界书没有条目</p>'; return; }
            const q = (eq.value || '').trim().toLowerCase();
            const shown = q ? list.filter(e => (e.name + ' ' + e.content).toLowerCase().includes(q)) : list.filter(e => !onlyOn || wiOn(book, e));
            const n = list.filter(e => wiOn(book, e)).length;
            card.innerHTML = `<div class="pp-wi-tools"><button type="button" class="pp-pill" data-a="all">全开</button><button type="button" class="pp-pill" data-a="none">全关</button><button type="button" class="pp-pill" data-a="st">跟酒馆一致</button><button type="button" class="pp-pill" data-a="on">${onlyOn ? '显示全部' : '只看开着的'}</button><span>已开 ${n}/${list.length}</span></div>` + (shown.length ? '' : '<p class="pp-wi-empty">' + (q ? '没有匹配的条目' : '没有开着的条目') + '</p>') + shown.map(e => `<label class="pp-wi-ck pp-wi-e"><input type="checkbox" data-u="${esc(e.uid)}" ${wiOn(book, e) ? 'checked' : ''}><i></i><span><b>${esc(e.name)}${e.constant ? '（常驻）' : ''}${e.disable ? '（酒馆里已禁用）' : ''}</b><small>${esc(clip(e.content.replace(/\s+/g, ' '), 50))}</small></span></label>`).join('');
            card.querySelectorAll('input[data-u]').forEach(i => i.addEventListener('change', () => { wiSet(book, i.dataset.u, i.checked); saveSettings(); draw(); }));
            card.querySelectorAll('.pp-wi-tools button').forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'on') { onlyOn = !onlyOn; draw(); return; } if (a === 'st') s.wi.ov[book] = {}; else list.forEach(e => wiSet(book, e.uid, a === 'all')); saveSettings(); draw(); }));
        };
        draw(); eq.addEventListener('input', draw);
    });
}
