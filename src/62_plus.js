/* ---------------- 1.6.0：收藏夹 / 长按翻译朗读收藏 / 主题商店 / 成就 / 今日运势 / 在线状态 / 推荐群聊 / TA的通讯录 / 骚扰拦截 / 节日限定 ----------------
 * 所有 AI 生成都是「打开页面或点按钮时」才做，结果缓存在 D 里；不在后台自己生成。
 */
const P6_DAY = () => today();

/* ========== 成就 ========== */
const ACH = [
    ['msg1', '初次搭话', '第一次在手机上发出消息'],
    ['call1', '听见你的声音', '第一次语音通话'],
    ['hb1', '手气不错', '第一次拆红包'],
    ['gift1', '心意送达', '第一次送礼物'],
    ['group1', '拉个小群', '第一次发起群聊'],
    ['fav1', '收藏家', '第一次收藏消息'],
    ['tr1', '翻译官', '第一次用长按「翻译」'],
    ['tts1', '念给你听', '第一次用长按「朗读」'],
    ['theme1', '焕然一新', '第一次换手机主题'],
    ['fortune1', '今日宜心动', '第一次看角色的今日运势'],
    ['book1', '偷看通讯录', '第一次翻看TA的通讯录'],
    ['fest1', '节日快乐', '第一次收到节日 / 生日祝福'],
    ['intim100', '渐入佳境', '和某个人的亲密度达到 100'],
    ['intim520', '520', '和某个人的亲密度达到 520'],
    ['intimmax', '亲密度满分', '和某个人的亲密度达到 1000（满分）'],
];
const ACH_COIN = 5;
const INTIM_FULL = 1000;
function achOf() { if (!D.ach || typeof D.ach !== 'object') D.ach = {}; return D.ach; }
function achHas(k) { return !!(D && achOf()[k]); }
function achUnlock(k) {
    if (!D || achHas(k)) return false;
    const a = ACH.find(x => x[0] === k); if (!a) return false;
    achOf()[k] = Date.now(); D.coins = (+D.coins || 0) + ACH_COIN; saveData();
    try { if (root) { const t = el(`<div class="pp-toast pp-ach-toast"><span>🏆 解锁成就「${esc(a[1])}」 +${ACH_COIN}金币</span></div>`); root.querySelector('.pp-screen').appendChild(t); requestAnimationFrame(() => t.classList.add('pp-in')); setTimeout(() => t.classList.remove('pp-in'), 2600); setTimeout(() => t.remove(), 2900); } } catch (e) { /* ignore */ }
    return true;
}
function achIntim(id) { const v = intimOf(id); if (v >= 100) achUnlock('intim100'); if (v >= 520) achUnlock('intim520'); if (v >= INTIM_FULL) achUnlock('intimmax'); }
function achScan() { try { Object.keys(D.intim || {}).forEach(achIntim); if (Object.values(D.gifts || {}).some(o => o && Object.keys(o).length)) achUnlock('gift1'); } catch (e) { /* ignore */ } }
function openAchievements() {
    push(pg => {
        pg.classList.add('pp-gray');
        const n = ACH.filter(a => achHas(a[0])).length;
        pg.innerHTML = `${header('成就')}<div class="pp-scroll"><div class="pp-ach-top"><b>${n}</b><span>/ ${ACH.length} 已解锁 · 每个成就奖励 ${ACH_COIN} 金币</span></div><div class="pp-ach-list">${ACH.map(([k, nm, ds]) => { const t = achOf()[k]; return `<div class="pp-ach-i ${t ? 'pp-on' : ''}"><i>${t ? '🏆' : '🔒'}</i><div><b>${esc(nm)}</b><span>${esc(ds)}</span>${t ? `<small>${esc(tlDate(t))}</small>` : ''}</div></div>`; }).join('')}</div></div>`;
        bindBack(pg);
    });
}

/* ========== 收藏夹 ========== */
function favOf() { if (!Array.isArray(D.fav)) D.fav = []; return D.fav; }
function favHas(x) { return !!(x && x.id && favOf().some(f => f.mid === x.id)); }
function favToggle(x, c) {
    const id = msgId(x);
    if (favHas(x)) { D.fav = favOf().filter(f => f.mid !== id); saveData(); toast('已取消收藏'); return; }
    favOf().unshift({ id: uid(), mid: id, cid: c.id, chat: c.group ? c.name : dn(c), from: nmOf(x, c), k: x.k || 'text', text: x.text || previewOf(x), tr: x.tr || '', src: x.src || '', tm: x.tm || '', at: Date.now() });
    saveData(); toast('已收藏'); achUnlock('fav1');
}
function openFavorites() {
    push(pg => {
        pg.classList.add('pp-gray');
        let f = 'all';
        const draw = () => {
            const all = favOf(); const ls = all.filter(x => f === 'all' || (f === 'img' ? x.k === 'img' : x.k !== 'img'));
            pg.innerHTML = `${header('收藏夹')}<div class="pp-fav-tabs">${[['all', '全部'], ['text', '消息'], ['img', '图片']].map(([k, n]) => `<button type="button" class="pp-fav-t ${f === k ? 'pp-on' : ''}" data-k="${k}">${n}</button>`).join('')}</div><div class="pp-scroll"><div class="pp-fav-list">${ls.map(x => `<div class="pp-fav-i" data-id="${x.id}" role="button"><div class="pp-fav-h"><b>${esc(x.from || '')}</b><small>${esc(x.chat || '')} · ${esc(tlDate(x.at))}</small><button type="button" class="pp-ib pp-fav-x" aria-label="移除">✕</button></div>${x.k === 'img' ? (x.src ? `<div class="pp-fav-img"><img src="${esc(x.src)}" alt=""></div>` : `<div class="pp-fav-img pp-fav-ph">📷 ${esc(x.text || '图片')}</div>`) : `<p>${esc(x.k === 'text' || !x.k ? x.text : previewOf(x) + (x.text && previewOf(x) !== x.text ? ' ' + x.text : ''))}</p>`}${x.tr ? `<p class="pp-fav-tr">${esc(x.tr)}</p>` : ''}</div>`).join('') || '<div class="pp-empty2">还没有收藏<br>聊天里长按气泡 →「收藏」</div>'}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-fav-t').forEach(b => b.addEventListener('click', () => { f = b.dataset.k; draw(); }));
            pg.querySelectorAll('.pp-fav-i').forEach(b => b.addEventListener('click', e => {
                const it = favOf().find(x => x.id === b.dataset.id); if (!it) return;
                if (e.target.closest('.pp-fav-x')) { D.fav = favOf().filter(x => x !== it); saveData(); toast('已移除'); draw(); return; }
                const c = findChat(it.cid); if (!c) return toast('这个聊天已经不在了');
                openChat(c);
                setTimeout(() => { const top = stack[stack.length - 1]; const i = (c.log || []).findIndex(m => m.id === it.mid); if (top && top.el._jump && i >= 0) top.el._jump(i); else if (i < 0) toast('原消息已经不在了'); }, 450);
            }));
        };
        draw();
    });
}

/* ========== 长按：翻译 / 朗读 / 收藏 ========== */
function msgSpeaker(x, c) { if (x.me) return personById('owner'); if (c.group) return personByName(x.from) || null; return c; }
const TTS_LANG = { 'ko': 'ko-KR', 'ja': 'ja-JP', 'en-us': 'en-US', 'en-gb': 'en-GB', 'en-au': 'en-AU', 'fr': 'fr-FR', 'de': 'de-DE', 'es': 'es-ES', 'ru': 'ru-RU', 'th': 'th-TH', 'vi': 'vi-VN', 'it': 'it-IT', 'pt': 'pt-PT', 'pt-br': 'pt-BR', 'yue': 'zh-HK', 'zh-tw': 'zh-TW' };
function ttsLang(x, c) {
    const n = natOf(msgSpeaker(x, c));
    if (n && n.k && n.k !== 'custom') return TTS_LANG[n.k] || n.k;
    const t = String(x.text || '');
    if (/[\uac00-\ud7af]/.test(t)) return 'ko-KR'; if (/[\u3040-\u30ff]/.test(t)) return 'ja-JP'; if (/[\u0400-\u04ff]/.test(t)) return 'ru-RU';
    if (!isZh(t) && /[A-Za-z]/.test(t)) return 'en-US';
    return 'zh-CN';
}
function msgSpeak(x, c) {
    const ss = window.speechSynthesis; if (!ss || typeof SpeechSynthesisUtterance === 'undefined') return toast('这个浏览器不支持朗读');
    const t = String(x.text || '').trim(); if (!t) return toast('这条没有可以朗读的文字');
    try {
        ss.cancel();
        const u = new SpeechSynthesisUtterance(t); u.lang = ttsLang(x, c); u.rate = 1;
        const v = (ss.getVoices() || []).find(v => v.lang && v.lang.toLowerCase().indexOf(u.lang.toLowerCase().slice(0, 2)) === 0); if (v) u.voice = v;
        ss.speak(u); toast('正在朗读…'); achUnlock('tts1');
    } catch (e) { toast('朗读失败'); }
}
async function msgTranslate(x, c, redraw) {
    if (x.tr) { if (x.trHide) { delete x.trHide; saveData(); } if (biOn()) redraw(); else dialog({ title: '翻译', text: x.tr, cancel: false, ok: '好的' }); achUnlock('tr1'); return; }
    const t = String(x.text || '').trim(); if (!t) return toast('这条没有可以翻译的文字');
    const n = natOf(msgSpeaker(x, c)) || (c.group ? null : natOf(c));
    const to = isZh(t) ? (n ? n.lang : '') : '简体中文';
    if (!to) return toast('这条已经是中文了');
    toast('翻译中…');
    try {
        const r = await once('tr:' + msgId(x), () => llm('你是专业翻译。只输出译文本身，不要解释、不要引号、不要任何其他文字。', `把下面这条聊天消息翻译成${to}，保持口语和原来的语气：\n${t}`, 400));
        const tr = String(r || '').replace(/^["“「]|["”」]$/g, '').trim(); if (!tr) throw new Error('没有翻译出来');
        x.tr = tr; delete x.trHide; saveData(); achUnlock('tr1');
        if (biOn()) redraw(); else dialog({ title: '翻译', text: tr, cancel: false, ok: '好的' });
    } catch (e) { toast('翻译失败：' + (e.message || e)); }
}
function ppMsgExtra(x, c, redraw) {
    const it = [];
    const txt = !!x.text && ['text', 'img', 'voice', undefined, ''].indexOf(x.k) >= 0;
    if (txt) it.push({ label: x.tr ? '翻译（显示译文）' : '翻译', fn: () => msgTranslate(x, c, redraw) });
    if (txt) it.push({ label: '朗读', fn: () => msgSpeak(x, c) });
    it.push({ label: favHas(x) ? '取消收藏' : '收藏', fn: () => favToggle(x, c) });
    return it;
}

/* ========== 主题商店 ========== */
// [键, 名字, 金币价, 亲密度（任一人物达到即可免费兑换）, 日间{bg 页面底, bar 标签栏, acc 主色, on 选中字色, chat 聊天底}, 夜间{...}]
const THEMES = [
    ['def', '柠檬黄（默认）', 0, 0, null, null],
    ['sakura', '樱花粉', 30, 0, { bg: '#fff3f6', bar: '#ffe8ee', acc: '#ffc2d1', on: '#d9587e', chat: '#f6d9e1' }, { bg: '#2a1f24', bar: '#30232a', acc: '#f4b3c4', on: '#ff9fbb', chat: '#3a2a31' }],
    ['ocean', '海盐蓝', 30, 0, { bg: '#f1f7fc', bar: '#e3eef8', acc: '#b9dcf5', on: '#2f7fc1', chat: '#c9dcec' }, { bg: '#1b232c', bar: '#1f2a35', acc: '#9fcbea', on: '#7cc0f2', chat: '#22303d' }],
    ['mint', '薄荷绿', 40, 0, { bg: '#f0faf5', bar: '#e0f3ea', acc: '#bfe8d3', on: '#2e9a6a', chat: '#cfe6da' }, { bg: '#1a2621', bar: '#1e2c26', acc: '#a6dcc1', on: '#6fd3a4', chat: '#21332b' }],
    ['caramel', '焦糖奶茶', 50, 0, { bg: '#faf4ec', bar: '#f2e7d8', acc: '#ecd2ae', on: '#a8743c', chat: '#e3d3bf' }, { bg: '#28211b', bar: '#2f261e', acc: '#dcbf95', on: '#e2b07a', chat: '#352b22' }],
    ['lav', '薰衣草', 60, 100, { bg: '#f6f3fc', bar: '#ece6f8', acc: '#d6c8f2', on: '#7a5cc4', chat: '#dcd3ee' }, { bg: '#221f2b', bar: '#282433', acc: '#c4b3ea', on: '#b39cf0', chat: '#2c2838' }],
    ['ink', '墨夜', 80, 200, { bg: '#eef0f4', bar: '#e2e5ec', acc: '#b9c6de', on: '#3c4f78', chat: '#c3cad8' }, { bg: '#121418', bar: '#16191e', acc: '#93a6cc', on: '#a9bdf0', chat: '#181c23' }],
];
function themeOf() { if (!D.theme || typeof D.theme !== 'object') D.theme = { own: ['def'], cur: 'def' }; if (!Array.isArray(D.theme.own)) D.theme.own = ['def']; return D.theme; }
function themeCSS() {
    const acc = ['.pp-ypill', '.pp-ybtn', '.pp-dlg-ok', '.pp-buy-b', '.pp-btn2.pp-yellow', '.pp-selbar .pp-sb-go', '.pp-follow', '.pp-ci-reply', '.pp-switch input:checked + i', '.pp-th-buy'];
    return THEMES.filter(t => t[4]).map(([k, , , , L, N]) => {
        const r = (dark, sel) => sel.split(',').map(s => `#pp-root${dark ? '.pp-dark' : ''}.pp-th-${k} ${s.trim()}`).join(', ');
        const one = (dk, v) => `${r(dk, '.pp-tabpage, .pp-page.pp-gray')} { background-color: ${v.bg} !important; }
${r(dk, '.pp-tabbar')} { background-color: ${v.bar} !important; }
${r(dk, '.pp-tab.pp-on, .pp-tab.pp-on span')} { color: ${v.on} !important; }
${r(dk, '.pp-chatpage:not(.pp-hasbg):not(.pp-dyn)')} { background: ${v.chat} !important; }
${r(dk, '.pp-chatpage:not([class*="pp-skin-"]) .pp-msg.pp-r .pp-bb')} { background: ${v.acc} !important; }
${r(dk, acc.join(','))} { background-color: ${v.acc} !important; border-color: ${v.acc} !important; }`;
        return one(false, L) + '\n' + one(true, N);
    }).join('\n');
}
function themeApply() {
    if (!root || !D) return;
    if (!document.getElementById('pp-theme-css')) { const s = document.createElement('style'); s.id = 'pp-theme-css'; s.textContent = themeCSS(); document.head.appendChild(s); }
    THEMES.forEach(t => root.classList.remove('pp-th-' + t[0]));
    if (S().mh) return;   // 1.7.0 用了「美化」时，主题商店的配色不叠到聊天页上
    const k = themeOf().cur; if (k && k !== 'def' && THEMES.some(t => t[0] === k)) root.classList.add('pp-th-' + k);
}
function maxIntim() { return Math.max(0, ...Object.values(D.intim || {}).map(v => +v || 0)); }
function openThemeShop() {
    push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const th = themeOf(), mi = maxIntim();
            const sw = t => { const L = t[4] || { bg: '#f6f6f6', bar: '#f7f7f7', acc: '#fde55b', chat: '#b2c3d3' }, N = t[5] || { bg: '#1c1c1e', acc: '#fde55b', chat: '#2a2a2c' }; return `<div class="pp-th-sw"><span style="background:${L.bg}"><i style="background:${L.chat}"></i><em style="background:${L.acc}"></em></span><span style="background:${N.bg}"><i style="background:${N.chat}"></i><em style="background:${N.acc}"></em></span></div>`; };
            pg.innerHTML = `${header('主题商店', { right: `<span class="pp-coin-pill">${coinSvg()}<b>${D.coins}</b></span>` })}<div class="pp-scroll"><p class="pp-th-tip">整套手机配色（页面、标签栏、聊天底色、自己的气泡、按钮）。每款都有日间 / 夜间两套。用金币买，或任一人物亲密度达到要求免费兑换。联系人单独设的气泡皮肤和聊天背景优先。</p><div class="pp-th-list">${THEMES.map(t => {
                const [k, nm, price, need] = t; const own = th.own.includes(k) || k === 'def'; const cur = th.cur === k || (!th.cur && k === 'def');
                const btn = cur ? '<button type="button" class="pp-th-b pp-th-cur" disabled>使用中</button>' : own ? `<button type="button" class="pp-th-b pp-th-use" data-k="${k}">使用</button>` : `<button type="button" class="pp-th-b pp-th-buy" data-k="${k}">${price}金币</button>${need ? `<button type="button" class="pp-th-b pp-th-int ${mi >= need ? '' : 'pp-dis'}" data-k="${k}">亲密度${need}兑换</button>` : ''}`;
                return `<div class="pp-th-i ${cur ? 'pp-on' : ''}">${sw(t)}<div class="pp-th-m"><b>${esc(nm)}</b><span>${own ? '已拥有' : need ? `${price} 金币 · 或亲密度 ${need}` : `${price} 金币`}</span></div><div class="pp-th-bs">${btn}</div></div>`;
            }).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-th-use').forEach(b => b.addEventListener('click', () => { themeOf().cur = b.dataset.k; saveData(); themeApply(); achUnlock('theme1'); toast('已换上主题'); draw(); }));
            pg.querySelectorAll('.pp-th-buy').forEach(b => b.addEventListener('click', async () => {
                const t = THEMES.find(x => x[0] === b.dataset.k); if (!t) return;
                if ((+D.coins || 0) < t[2]) { toast('金币不足，去福利屋打卡或充值'); return openBuyCoins(draw); }
                const ok = await dialog({ title: '购买主题', text: `花 ${t[2]} 金币购买「${t[1]}」并立即使用？`, ok: '购买' }); if (!ok) return;
                D.coins -= t[2]; const th = themeOf(); if (!th.own.includes(t[0])) th.own.push(t[0]); th.cur = t[0]; saveData(); themeApply(); achUnlock('theme1'); toast('购买成功，已换上'); draw(); refreshTab();
            }));
            pg.querySelectorAll('.pp-th-int').forEach(b => b.addEventListener('click', () => {
                const t = THEMES.find(x => x[0] === b.dataset.k); if (!t) return;
                if (maxIntim() < t[3]) return toast(`需要和某个人物的亲密度达到 ${t[3]}（现在最高 ${maxIntim()}）`);
                const th = themeOf(); if (!th.own.includes(t[0])) th.own.push(t[0]); th.cur = t[0]; saveData(); themeApply(); achUnlock('theme1'); toast('兑换成功，已换上'); draw();
            }));
        };
        draw();
    });
}

/* ========== 今日运势（每人每天最多 AI 生成一次；没生成前显示模板） ========== */
const FT_SAY = ['今天适合主动一点，憋着的话说出来会有好结果', '小心说错话，回消息前多看一眼', '会有一个意外的小惊喜，留意手机', '状态在线，做什么都顺', '有点累，记得早点休息', '适合和重要的人好好聊聊', '财运小涨，可以奖励自己一杯奶茶', '容易想太多，别把小事放心上', '今天的好运藏在一句晚安里', '适合整理心情，也适合整理房间'];
const FT_DO = ['发消息', '早睡', '散步', '喝热水', '听歌', '吃甜食', '打电话', '拍照', '收拾房间', '看电影'];
const FT_DONT = ['熬夜', '冲动消费', '已读不回', '吵架', '喝冰的', '翻旧账', '赖床', '乱发脾气'];
const FT_COLOR = ['樱花粉', '天空蓝', '薄荷绿', '奶油白', '雾霾紫', '柠檬黄', '焦糖棕', '酒红'];
function ftTemplate(p) {
    const h = hash(p.id + '|' + P6_DAY()), g = i => 1 + (Math.floor(h / Math.pow(5, i)) % 5);
    return { d: P6_DAY(), ai: 0, all: Math.max(2, g(0)), love: g(1), work: g(2), money: g(3), color: FT_COLOR[h % FT_COLOR.length], num: String(1 + h % 9), item: '', say: FT_SAY[h % FT_SAY.length], do: FT_DO[(h >> 3) % FT_DO.length], dont: FT_DONT[(h >> 5) % FT_DONT.length] };
}
function ftOf(p) { const f = (D.fortune || {})[p.id]; return f && f.d === P6_DAY() ? f : ftTemplate(p); }
async function genFortune(p) {
    const j = await llmJSON(baseSystem(p), `为${personBrief(p)}写今天（${P6_DAY()}）的「今日运势」小卡片：要完全贴合TA的人设、身份、性格和最近的处境（比如TA最近在忙的事、和身边人的关系），解读可以带一点TA自己会有的口吻。这张卡片在「${worldOwn(p)}」自己的手机上，是${worldOwn(p)}今天的运势（不是别人的），提到「${worldTgt(p)}」时用第三人称。
JSON：{"all":1到5的整数(综合),"love":1到5,"work":1到5,"money":1到5,"color":"幸运色","num":"幸运数字","item":"幸运物(贴合人设)","say":"运势解读，40字以内","do":"宜（几个字）","dont":"忌（几个字）"}`, 600, modelOf(p));
    const n = v => clamp(Math.round(+v || 3), 1, 5);
    const f = { d: P6_DAY(), ai: 1, all: n(j.all), love: n(j.love), work: n(j.work), money: n(j.money), color: clip(j.color || '', 8), num: clip(String(j.num || ''), 4), item: clip(j.item || '', 12), say: clip(stripNarr(j.say || ''), 60), do: clip(j.do || '', 10), dont: clip(j.dont || '', 10) };
    D.fortune = D.fortune || {}; D.fortune[p.id] = f; saveData();
    return f;
}
function ftStars(n) { return '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i>'; }
function fortuneHTML(p) {
    const f = ftOf(p);
    return `<div class="pp-ft"><div class="pp-ft-h"><b>今日运势</b><small>${esc(P6_DAY())}${f.ai ? ' · 专属解读' : ''}</small>${f.ai ? '' : '<button type="button" class="pp-ft-go">✨ 专属解读</button>'}</div><div class="pp-ft-r"><span>综合 <em>${ftStars(f.all)}</em></span><span>爱情 <em>${ftStars(f.love)}</em></span><span>事业 <em>${ftStars(f.work)}</em></span><span>财运 <em>${ftStars(f.money)}</em></span></div><p class="pp-ft-say">${esc(f.say)}</p><div class="pp-ft-t"><span>幸运色 ${esc(f.color)}</span><span>幸运数字 ${esc(f.num)}</span>${f.item ? `<span>幸运物 ${esc(f.item)}</span>` : ''}<span>宜 ${esc(f.do)}</span><span>忌 ${esc(f.dont)}</span></div></div>`;
}
function fortuneMount(p, body) {
    if (!p || p.group) return;
    const box = el(`<div class="pp-ft-wrap">${fortuneHTML(p)}</div>`);
    const anchor = body.querySelector('.pp-wbar'); if (anchor) anchor.parentNode.insertBefore(box, anchor); else body.prepend(box);
    achUnlock('fortune1');
    const bind = () => { const b = box.querySelector('.pp-ft-go'); if (!b) return; b.addEventListener('click', async () => {
        b.disabled = true; b.textContent = '生成中…';
        try { await once('ft:' + p.id, () => genFortune(p)); } catch (e) { toast('生成失败：' + (e.message || e)); }
        if (box.isConnected) { box.innerHTML = fortuneHTML(p); bind(); }
    }); };
    bind();
}

/* ========== 在线状态（不调用 API：按时间 / 最近聊天 / 线下剧情自动变化） ========== */
const ST_K = { on: '在线', busy: '忙碌', away: '离开', inv: '隐身' };
function ppStatus(c) {
    if (!c || c.group || c.isUser || isOwnerP(c) || !D) return null;
    if (isBlocked(c)) return { k: 'inv', why: '你把TA拉黑了，看不到TA的状态' };
    const now = Date.now(), p = zParts(), h = p.h;
    const lastThem = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    if (c.lastAt && now - c.lastAt < 10 * 60e3 && lastThem && !lastThem.me) return { k: 'on', why: '刚刚还在和你聊天' };
    try { if (followOn() && String(c.name || '').length >= 2) { const tx = stMsgs().slice(-3).map(m => m.mes).join('\n'); if (tx.indexOf(c.name) >= 0) return { k: 'on', why: '线下剧情里刚出现过' }; } } catch (e) { /* ignore */ }
    const r = hash(c.id + '|' + P6_DAY() + '|' + Math.floor(h / 3)) % 100;
    const wd = new Date().getDay(), work = wd >= 1 && wd <= 5 && ((h >= 9 && h < 12) || (h >= 14 && h < 18));
    if (h < 7) return r < 55 ? { k: 'away', why: '夜深了，TA可能已经睡了' } : r < 80 ? { k: 'inv', why: '深夜隐身中' } : { k: 'on', why: '还在熬夜' };
    if (work) return r < 45 ? { k: 'busy', why: '工作 / 上课时间' } : r < 80 ? { k: 'on', why: '摸鱼看手机中' } : r < 92 ? { k: 'away', why: '暂时离开了' } : { k: 'inv', why: '隐身中' };
    return r < 62 ? { k: 'on', why: '正在刷手机' } : r < 80 ? { k: 'away', why: '暂时离开了' } : r < 90 ? { k: 'busy', why: '在忙自己的事' } : { k: 'inv', why: '隐身中' };
}
const ST_DELAY = { on: 0, busy: 1500, away: 2500, inv: 800 };
function stTagHTML(s) { return s ? `<span class="pp-sttag pp-sd-${s.k}" role="button"><i></i>${ST_K[s.k]}</span>` : ''; }
function stShow(c) { const s = ppStatus(c); if (!s) return; dialog({ title: `${dn(c)} · ${ST_K[s.k]}`, text: `${s.why}。\n状态会按时间、最近的聊天和线下剧情自动变化；忙碌 / 离开时TA回复会稍慢一点。`, cancel: false, ok: '知道了' }); }

/* ========== 推荐群聊（点开才生成，一键创建） ========== */
async function genGroupRec() {
    const cs = (D.contacts || []).filter(c => !c.group);
    if (cs.length < 2) throw new Error('联系人太少，没法推荐群聊');
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(null), `${ch.name}的联系人：\n${cs.map(c => `- ${c.name}（${c.isUser ? '就是' + userName() + '本人' : (c.relation || '联系人')}${c.intro ? '，' + clip(c.intro, 30) : ''}）`).join('\n')}
已有的群：${(D.groups || []).map(g => g.name).join('、') || '无'}
根据这些人的人设和彼此的关系，推荐 3-4 个「${ch.name}」手机里很可能会有、但还没有的群聊（不要和已有的群重复），每个群 2-6 个成员（只能从上面的联系人里选，写名字）。owner 是群主：写“我”表示${ch.name}自己建，或写某个成员的名字。
JSON 数组：[{"name":"群名","members":["成员名"],"owner":"我或成员名","why":"为什么会有这个群，20字以内"}]`, 900);
    const names = new Set(cs.map(c => c.name));
    const list = (Array.isArray(j) ? j : (j.list || j.items || [])).map(x => ({ name: clip(String(x.name || '').trim(), 16), members: [...new Set((x.members || []).map(m => String(m).trim()).filter(m => names.has(m)))], owner: String(x.owner || '我').trim(), why: clip(String(x.why || ''), 30) })).filter(x => x.name && x.members.length >= 2);
    if (!list.length) throw new Error('没有推荐出合适的群聊');
    D.gRec = { at: Date.now(), list }; saveData();
    return list;
}
function openGroupRec() {
    if (!D.contacts) return toast('联系人还在生成中');
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('推荐群聊', { right: '<button type="button" class="pp-ib pp-grec-re" aria-label="换一批">' + I.refresh + '</button>' })}<div class="pp-scroll"><div class="pp-grec"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-grec');
        const draw = () => {
            const ls = (D.gRec && D.gRec.list) || [];
            box.innerHTML = `<p class="pp-th-tip">按联系人的人设和关系推荐，点「一键创建」直接建群（右上角换一批会重新生成）。</p>` + ls.map((x, i) => { const made = (D.groups || []).some(g => g.name === x.name); const own = x.owner && x.owner !== '我' && x.members.includes(x.owner) ? x.owner : ''; return `<div class="pp-grec-i"><div class="pp-grec-h"><b>${esc(x.name)}</b><small>${own ? `群主：${esc(dnName(own))}` : '群主：我'}</small></div><p>${esc(x.why)}</p><div class="pp-grec-m">${x.members.map(m => `<span>${avatarHTML(personForName(m), 'pp-av20')}${esc(dnName(m))}</span>`).join('')}</div><button type="button" class="pp-ypill pp-grec-go" data-i="${i}" ${made ? 'disabled' : ''}>${made ? '已创建' : '一键创建'}</button></div>`; }).join('');
            box.querySelectorAll('.pp-grec-go').forEach(b => b.addEventListener('click', () => {
                const x = ls[+b.dataset.i]; if (!x) return;
                const own = x.owner && x.owner !== '我' && x.members.includes(x.owner) && !(personByName(x.owner) || {}).isUser ? x.owner : GME;
                pop(); setTimeout(() => { gNewDone(x.name, x.members, own); }, 280);
            }));
        };
        pg.querySelector('.pp-grec-re').addEventListener('click', () => { D.gRec = null; lazy(box, () => !!(D.gRec && D.gRec.list && D.gRec.list.length), () => once('grec', genGroupRec), draw, 'text'); });
        lazy(box, () => !!(D.gRec && D.gRec.list && D.gRec.list.length), () => once('grec', genGroupRec), draw, 'text');
    });
}

/* ========== TA的通讯录：TA给每个人的备注 + 分组；骚扰拦截 ========== */
const BOOK_G = ['特殊', '家人', '同事', '同学', '朋友'];
function bookOf() { if (!D.taBook || typeof D.taBook !== 'object') D.taBook = { rm: {}, grp: {} }; const b = D.taBook; b.rm = b.rm || {}; b.grp = b.grp || {}; return b; }
function bookGuess(c) {
    if (c.isUser) return '特殊';
    const r = (c.relation || '') + ' ' + (c.intro || '');
    if (/妈|爸|母亲|父亲|哥|姐|弟|妹|家人|叔|姨|舅|姑|奶奶|爷爷|外婆|外公|表|堂/.test(r)) return '家人';
    if (/同事|老板|上司|领导|经理|下属|助理|客户|队长|队友|搭档|总监|主管/.test(r)) return '同事';
    if (/同学|室友|学长|学姐|学弟|学妹|老师|班|校友|导师/.test(r)) return '同学';
    return '朋友';
}
function bookRemark(c) { const b = bookOf(); return b.rm[c.name] || (c.isUser ? c.name : c.name); }
function bookGroup(c) { const g = bookOf().grp[c.name]; return BOOK_G.includes(g) ? g : bookGuess(c); }
async function genBook() {
    const cs = (D.contacts || []).filter(c => !c.group); if (!cs.length) throw new Error('还没有联系人');
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(null), `下面是「${ch.name}」手机通讯录里的人：\n${cs.map(c => `- ${c.name}（${c.isUser ? `就是${userName()}本人，${ch.name}给TA的备注已经定好是「${c.name}」` : (c.relation || '联系人')}${c.intro ? '，' + clip(c.intro, 30) : ''}）`).join('\n')}
写出「${ch.name}」在自己手机通讯录里给每个人存的备注名（要像真人存的：可以是昵称、外号、带emoji、带职务、阴阳怪气或很亲昵，完全符合${ch.name}的性格和与对方的关系），并把每个人分到一个分组：特殊（特别在意的人）/ 家人 / 同事 / 同学 / 朋友。
JSON 数组：[{"name":"原名","remark":"备注名(12字以内)","group":"分组"}]`, 1200);
    const b = bookOf(); const names = new Set(cs.map(c => c.name));
    (Array.isArray(j) ? j : (j.list || j.items || [])).forEach(x => { const n = String((x && x.name) || '').trim(); if (!names.has(n)) return; const p = cs.find(c => c.name === n); if (x.remark && !(p && p.isUser) && !(b.rmEdit || {})[n]) b.rm[n] = clip(String(x.remark).trim(), 12); if (BOOK_G.includes(x.group) && !(b.grpEdit || {})[n]) b.grp[n] = x.group; });
    b.at = Date.now(); saveData();
}
function openTaBook() {
    if (!D.contacts) return toast('联系人还在生成中');
    achUnlock('book1');
    push(pg => {
        pg.classList.add('pp-gray');
        const ch = curChar() || { name: 'TA' };
        pg.innerHTML = `${header(`${esc(ch.name)}的通讯录`, { right: `<button type="button" class="pp-ib pp-bk-menu" aria-label="菜单">${I.menu}</button>` })}<div class="pp-scroll"><div class="pp-bk"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-bk');
        const draw = () => {
            const cs = (D.contacts || []).filter(c => !c.group);
            const spam = D.taSpam ? (D.taSpam.calls || []).length + (D.taSpam.sms || []).length : 0;
            box.innerHTML = `<p class="pp-th-tip">这是${esc(ch.name)}手机里存的备注和分组${bookOf().at ? '' : '（还没生成专属备注，先按关系自动分组）'}。点一个人可以改备注、换分组。</p><button type="button" class="pp-bk-spam">🛡️ 骚扰拦截<span>${spam ? spam + ' 条' : '查看'}</span></button>` + BOOK_G.map(g => { const ls = cs.filter(c => bookGroup(c) === g); return ls.length ? `<div class="pp-bk-g"><h4>${g}<small>${ls.length}</small></h4>${ls.map(c => `<button type="button" class="pp-bk-i" data-n="${esc(c.name)}">${avatarHTML(c, 'pp-av38')}<div><b>${esc(bookRemark(c))}</b><span>${c.isUser ? '就是你' : esc(c.name + (c.relation ? ' · ' + c.relation : ''))}</span></div>${(() => { const s = ppStatus(c); return s ? `<i class="pp-sdot pp-sd-${s.k}"></i>` : ''; })()}</button>`).join('')}</div>` : ''; }).join('');
            box.querySelector('.pp-bk-spam').addEventListener('click', openTaSpam);
            box.querySelectorAll('.pp-bk-i').forEach(b => b.addEventListener('click', () => {
                const c = cs.find(x => x.name === b.dataset.n); if (!c) return;
                const bk = bookOf();
                actionSheet([
                    { label: '修改备注', fn: async () => { const r = await dialog({ title: `${ch.name}给「${c.name}」的备注`, fields: [{ k: 'v', val: bookRemark(c), ph: '留空恢复原名' }], ok: '保存' }); if (!r) return; if (c.isUser) { toast('给你的备注就是聊天里的名字，在聊天里改'); return; } if (r.v) bk.rm[c.name] = clip(r.v, 12); else delete bk.rm[c.name]; (bk.rmEdit = bk.rmEdit || {})[c.name] = 1; saveData(); draw(); } },
                    ...BOOK_G.filter(g => g !== bookGroup(c)).map(g => ({ label: `移到「${g}」`, fn: () => { bk.grp[c.name] = g; (bk.grpEdit = bk.grpEdit || {})[c.name] = 1; saveData(); draw(); } })),
                    { label: '打开聊天', fn: () => openChat(c) },
                ]);
            }));
        };
        pg.querySelector('.pp-bk-menu').addEventListener('click', () => actionSheet([
            { label: bookOf().at ? '重新生成备注和分组' : '生成专属备注和分组', fn: async () => { toast('正在生成…'); try { await once('book', genBook); toast('已生成'); } catch (e) { toast('生成失败：' + (e.message || e)); } if (pg.isConnected) draw(); } },
            { label: '骚扰拦截', fn: openTaSpam },
        ]));
        draw();
        // 第一次打开时生成一次（之后一直用缓存）
        if (!bookOf().at && !bookOf().fail) once('book', genBook).then(() => { if (pg.isConnected) draw(); }, e => { bookOf().fail = Date.now(); saveData(); console.warn('[捡手机] 通讯录', e); });
    });
}
function spamTemplate() {
    const h = hash((curChar() || {}).key || 'x'), num = i => `1${[3, 5, 7, 8, 9][(h + i) % 5]}${String((h * (i + 7)) % 1e9).padStart(9, '0')}`;
    return { calls: [['房产中介', 6], ['贷款推销', 3], ['疑似诈骗', 1], ['快递外卖', 2], ['广告推销', 4]].map(([tag, n], i) => ({ num: num(i), tag, n, time: i === 0 ? '今天' : `${i + 1}天前` })), sms: [{ num: '1069' + String(h % 1e8).padStart(8, '0'), text: '【某某贷】尊敬的用户，您有一笔5万元额度待领取，回T退订', time: '昨天' }, { num: num(9), text: '您的快递因地址不详无法派送，请点击链接补充信息', time: '3天前' }], tpl: 1 };
}
async function genSpam() {
    const ch = curChar() || { name: 'TA', desc: '' };
    const j = await llmJSON(`你在为「${ch.name}」的手机生成被手机管家拦截的骚扰电话和垃圾短信，要真实、生活化、符合TA的身份、所在城市和最近处境。\n【${ch.name}】${ch.desc || ''}`, `生成拦截记录。JSON：{"calls":[{"num":"号码","tag":"标记(如 房产中介/疑似诈骗/广告推销/骚扰电话/快递外卖，也可以是和TA身份有关的)","n":被拦截次数,"time":"如 今天 10:24 / 昨天 / 3天前"}](5-7条),"sms":[{"num":"号码","text":"短信内容","time":"时间"}](3-5条)}`, 900);
    const calls = (j.calls || []).slice(0, 8).map(x => ({ num: clip(String(x.num || ''), 16), tag: clip(String(x.tag || '骚扰电话'), 8), n: Math.max(1, +x.n || 1), time: clip(String(x.time || ''), 12) })).filter(x => x.num);
    const sms = (j.sms || []).slice(0, 6).map(x => ({ num: clip(String(x.num || ''), 16), text: clip(String(x.text || ''), 120), time: clip(String(x.time || ''), 12) })).filter(x => x.text);
    if (!calls.length && !sms.length) throw new Error('没有生成出内容');
    D.taSpam = { calls, sms, at: Date.now() }; saveData();
}
function openTaSpam() {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('骚扰拦截', { right: '<button type="button" class="pp-ib pp-sp-re" aria-label="重新生成">' + I.refresh + '</button>' })}<div class="pp-scroll"><div class="pp-sp"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sp');
        const draw = () => { const s = D.taSpam || { calls: [], sms: [] }; box.innerHTML = `<div class="pp-sp-sum">已为你拦截 <b>${(s.calls || []).reduce((a, x) => a + (+x.n || 1), 0)}</b> 个骚扰电话、<b>${(s.sms || []).length}</b> 条垃圾短信${s.tpl ? '<small>（未连上 API，先显示示例）</small>' : ''}</div><h4 class="pp-sp-h">拦截电话</h4><div class="pp-sp-list">${(s.calls || []).map(x => `<div class="pp-sp-i"><i>📵</i><div><b>${esc(x.num)}</b><span class="pp-sp-tag">${esc(x.tag)}</span><small>被拦截 ${x.n} 次 · ${esc(x.time)}</small></div></div>`).join('')}</div><h4 class="pp-sp-h">拦截短信</h4><div class="pp-sp-list">${(s.sms || []).map(x => `<div class="pp-sp-i pp-sp-sms"><i>✉️</i><div><b>${esc(x.num)}<small>${esc(x.time)}</small></b><p>${esc(x.text)}</p></div></div>`).join('')}</div>`; };
        const run = () => lazy(box, () => !!D.taSpam, () => once('spam', genSpam).catch(e => { D.taSpam = spamTemplate(); saveData(); toast('生成失败，先显示示例：' + (e.message || e)); }), draw, 'text');
        pg.querySelector('.pp-sp-re').addEventListener('click', () => { D.taSpam = null; run(); });
        if (D.taSpam) draw(); else run();
    });
}

/* ========== 季节 / 节日 / 生日 ========== */
const FEST_SOLAR = { '1-1': '元旦', '2-14': '情人节', '3-8': '妇女节', '4-1': '愚人节', '5-1': '劳动节', '5-20': '520', '6-1': '儿童节', '10-1': '国庆节', '10-31': '万圣节前夜', '12-24': '平安夜', '12-25': '圣诞节', '12-31': '跨年夜' };
const FEST_LUNAR = { '1-1': '春节', '1-15': '元宵节', '5-5': '端午节', '7-7': '七夕', '8-15': '中秋节', '9-9': '重阳节' };
function lunarMD(y, mo, d) {
    try { const ps = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { timeZone: 'UTC', month: 'numeric', day: 'numeric' }).formatToParts(new Date(Date.UTC(y, mo - 1, d, 12))); const m = ps.find(x => x.type === 'month'), dd = ps.find(x => x.type === 'day'); if (!m || !dd || /闰|bis/i.test(m.value)) return ''; return parseInt(m.value, 10) + '-' + parseInt(dd.value, 10); } catch (e) { return ''; }
}
function festToday() {
    const p = zParts(), out = [];
    const s = FEST_SOLAR[p.mo + '-' + p.d]; if (s) out.push(s);
    const l = lunarMD(p.y, p.mo, p.d); if (l && FEST_LUNAR[l]) out.push(FEST_LUNAR[l]);
    const t = new Date(Date.UTC(p.y, p.mo - 1, p.d + 1, 12)); if (lunarMD(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()) === '1-1') out.push('除夕');
    return out;
}
function seasonNow() { const m = zParts().mo; return m >= 3 && m <= 5 ? '春天' : m >= 6 && m <= 8 ? '夏天' : m >= 9 && m <= 11 ? '秋天' : '冬天'; }
function bdayNames(c) {
    if (!D) return [];
    const r = [];
    try {
        if (bdayToday('owner')) r.push(`今天是「${(curChar() || {}).name || '机主'}」（这部手机的主人）的生日`);
        const u = (D.contacts || []).find(x => x.isUser); if (u && bdayToday(u.id)) r.push(`今天是${userName()}的生日`);
        if (c && !c.group && !c.isUser && !isOwnerP(c) && bdayToday(c.id)) r.push(`今天是「${c.name}」自己的生日`);
    } catch (e) { /* ignore */ }
    return r;
}
function festHint(c) {
    const f = festToday(), b = bdayNames(c);
    const parts = [`现在是${seasonNow()}`];
    if (f.length) parts.push(`今天是${f.join('、')}`);
    return `【季节·节日】${parts.concat(b).join('；')}。${f.length || b.length ? '聊天里可以自然地提到、送上祝福或聊相关的事（符合人设），不用每条都提。' : ''}`;
}
let festRunning = false;
async function festRun() {
    if (festRunning || !D || !Array.isArray(D.contacts) || !root || root.classList.contains('pp-hidden')) return;
    const fest = festToday(), day = P6_DAY();
    const st = D.festG && D.festG.d === day ? D.festG : (D.festG = { d: day, ids: [], fail: 0 });
    if (st.fail && Date.now() - st.fail < 30 * 60e3) return;
    const ownerB = bdayNames(null).length > 0;
    const pool = D.contacts.filter(c => aiSpeaker(c) && !isBlocked(c) && !st.ids.includes(c.id) && (c.log || []).length);
    const tg = pool.filter(c => fest.length || ownerB || bdayToday(c.id)).sort((a, b) => (bdayToday(b.id) - bdayToday(a.id)) || (intimOf(b.id) - intimOf(a.id))).slice(0, 3);
    if (!tg.length) return;
    festRunning = true; const key = DKEY; const gs = new Map(tg.map(c => [c, lineGuard(c)]));
    try {
        const ch = curChar() || { name: 'TA' };
        const pseudo = { group: true, name: '', members: tg.map(c => c.name) };
        const nr = natRule(pseudo, { noMe: true }) || langFallback();
        const t = await llm(baseSystem(null), `【节日 / 生日限定】${festHint(null)}
下面这些人今天会主动给「${ch.name}」发来一句特别的问候（各自私聊，互相看不到）：
${tg.map(c => `- 「${c.name}」（${c.relation || '联系人'}${c.intro ? '，' + clip(c.intro, 30) : ''}）${bdayToday(c.id) ? '，今天是TA自己的生日' : ''}；你们最近聊到：${clip(logToText(memLog(c).slice(-4), ch.name, c.name).replace(/\n/g, ' / '), 120)}`).join('\n')}
每人写 1-2 条消息，符合各自的人设、和${ch.name}的关系和最近剧情；说话人写各自的名字，不要写“我”的消息，不要发语音。
${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 900);
        if (DKEY !== key) return;
        const log = parseLog(t, [ch.name], { nat: natParseOpt(pseudo) }).filter(x => x.t === 'msg' && !x.me && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
        let got = 0;
        for (const c of tg) {
            const mine = log.filter(x => x.from === c.name).slice(0, 2);
            if (!gs.get(c)()) continue;   // 1.8.8 途中切换了剧情线：不写进新线，下次再发
            st.ids.push(c.id);
            if (!mine.length) continue;
            const tm = phoneStamp(c);
            mine.forEach(x => { x.from = c.name; x.tm = tm; x.fest = 1; });
            c.log = c.log || []; c.log.push(...mine); delete c.rr;
            c.last = previewOf(mine[mine.length - 1]); c.time = tm; c.unread = (c.unread || 0) + mine.length;
            try { notifyMsgs(c, mine); } catch (e) { /* ignore */ }
            stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { c.unread = 0; try { e.el._refresh(); } catch (er) { /* ignore */ } } });
            got++;
        }
        saveData();
        if (got) { achUnlock('fest1'); if (!stack.length) refreshTab(); }
    } catch (e) { st.fail = Date.now(); saveData(); console.warn('[捡手机] 节日问候', e); }
    finally { festRunning = false; }
}

/* ========== 挂到已有功能上（包一层，不改原逻辑） ========== */
(() => {
    const _bump = bumpIntim;
    bumpIntim = function (id, k, n) { const r = _bump.apply(this, arguments); try { if (r && k === 'chat') achUnlock('msg1'); if (r) achIntim(id); } catch (e) { /* ignore */ } return r; };
    const _call = callRecord;
    callRecord = function (c, r) { const v = _call.apply(this, arguments); try { if (r && r.st === 'done') achUnlock('call1'); } catch (e) { /* ignore */ } return v; };
    const _wal = walAdd;
    walAdd = function (f, src, tm, ref) { const v = _wal.apply(this, arguments); try { if (String(ref || '').indexOf('hbget:') === 0) achUnlock('hb1'); } catch (e) { /* ignore */ } return v; };
    const _gift = recordGift;
    recordGift = function () { const v = _gift.apply(this, arguments); try { achUnlock('gift1'); } catch (e) { /* ignore */ } return v; };
    const _gc = gCreate;
    gCreate = function () { const g = _gc.apply(this, arguments); try { achUnlock('group1'); } catch (e) { /* ignore */ } return g; };
    const _base = baseSystem;
    baseSystem = function (c) { const s = _base.apply(this, arguments); try { return s + '\n\n' + festHint(c); } catch (e) { return s; } };
    const _reply = genReply;
    genReply = async function (c) { try { const s = !c.group && ppStatus(c); const ms = s ? ST_DELAY[s.k] || 0 : 0; if (ms) await sleep(ms); } catch (e) { /* ignore */ } return _reply.apply(this, arguments); };
    const _open = open;
    open = async function () { const r = await _open.apply(this, arguments); try { themeApply(); achScan(); setTimeout(() => { festRun().catch(() => {}); }, 3500); } catch (e) { /* ignore */ } return r; };
    const _oc = openChat;
    openChat = function (c) {
        const r = _oc.apply(this, arguments);
        try { const s = ppStatus(c); const top = stack[stack.length - 1]; const t = top && top.el.querySelector('.pp-hd-t'); if (s && t && !t.querySelector('.pp-sttag')) { t.insertAdjacentHTML('beforeend', stTagHTML(s)); t.querySelector('.pp-sttag').addEventListener('click', () => stShow(c)); } } catch (e) { /* ignore */ }
        return r;
    };
    const _dcl = drawChatList;
    drawChatList = function (box) {
        const r = _dcl.apply(this, arguments);
        try { box.querySelectorAll('.pp-ci[data-id]').forEach(b => { if (b.dataset.g) return; const c = (D.contacts || []).find(x => x.id === b.dataset.id); const s = ppStatus(c); const av = b.querySelector('.pp-ci-av'); if (s && av && !av.querySelector('.pp-sdot')) av.insertAdjacentHTML('beforeend', `<i class="pp-sdot pp-sd-${s.k}" title="${ST_K[s.k]}"></i>`); }); } catch (e) { /* ignore */ }
        return r;
    };
})();
