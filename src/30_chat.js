/* ---------------- 聊天 tab ---------------- */
let recFold = false;
function tabChat(page) {
    page.innerHTML = `<div class="pp-tophd"><h1>聊天</h1><div class="pp-tophd-r"><button type="button" class="pp-ib pp-go-people" aria-label="人物">${I.card}</button><button type="button" class="pp-ib pp-chat-plus" aria-label="更多">${I.plus}</button></div></div><div class="pp-chatlist-wrap"></div>`;
    page.querySelector('.pp-go-people').addEventListener('click', () => { if (!D.contacts) return toast('联系人还在生成中'); openMyPeople(); });
    page.querySelector('.pp-chat-plus').addEventListener('click', () => actionSheet([
        { label: '再生成一个群聊', fn: () => once('group', async () => { toast('正在生成群聊…'); try { await genOneGroup(); refreshTab(); } catch (e) { toast(e.message); } }) },
        { label: '重新生成联系人和群聊', fn: regenContacts },
    ]));
    const box = page.querySelector('.pp-chatlist-wrap');
    lazy(box, () => !!D.contacts, () => once('contacts', genContacts), () => drawChatList(box), 'list');
}
async function regenContacts() {
    const ok = await dialog({ title: '重新生成？', text: '会清空现在的联系人、群聊和所有聊天记录，换一批新的。', ok: '重新生成' });
    if (!ok) return;
    D.contacts = null; D.groups = null; D.world = {}; saveData();
    switchTab('chat');
}
function drawChatList(box) {
    const cs = D.contacts || [], gs = D.groups || [];
    const rec = [...cs, ...(D.extra || [])].slice(0, 12);
    const items = [];
    // 群聊和私聊交错：按生成时的顺序，群聊插在第 2、4 位附近
    const rest = cs.slice(); gs.forEach((g, i) => rest.splice(Math.min(rest.length, 1 + i * 2), 0, g));
    // 有未读（主动打招呼）的排到最前面
    rest.filter(x => x.unread).concat(rest.filter(x => !x.unread)).forEach(x => items.push(x));
    box.innerHTML = `<section class="pp-rec ${recFold ? 'pp-fold' : ''}"><div class="pp-rec-hd"><span>推荐人物</span><button type="button" class="pp-ib pp-rec-t">${recFold ? I.expand : I.collapse}</button></div><div class="pp-rec-row">${rec.map(p => `<button type="button" class="pp-rec-i" data-id="${p.id}">${avatarHTML(p, 'pp-av54')}<span>${esc(p.name)}</span></button>`).join('')}</div></section>
<div class="pp-clist">${items.map(c => `<button type="button" class="pp-ci" data-id="${c.id}" data-g="${c.group ? 1 : ''}"><span class="pp-ci-av">${avatarHTML(c, 'pp-av54')}${c.unread ? `<em class="pp-badge">${c.unread > 99 ? '99+' : c.unread}</em>` : ''}</span><div class="pp-ci-m"><div class="pp-ci-t"><b>${esc(dn(c))}${c.group ? `<em>(${(c.members || []).length + 1})</em>` : ''}</b><time>${esc(c.time || '')}</time></div><div class="pp-ci-p">${esc(lastDisp(c))}</div></div></button>`).join('')}</div>`;
    box.querySelector('.pp-rec-t').addEventListener('click', () => { recFold = !recFold; drawChatList(box); });
    box.querySelectorAll('.pp-rec-i').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    box.querySelectorAll('.pp-ci').forEach(b => b.addEventListener('click', () => {
        const c = b.dataset.g ? gs.find(x => x.id === b.dataset.id) : (cs.find(x => x.id === b.dataset.id));
        if (c) { const bd = b.querySelector('.pp-badge'); if (bd) bd.remove(); openChat(c); }
    }));
    // 亲密度 100「主动打招呼」：好久没聊的人会主动发消息
    runGreetings(c => {
        stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { c.unread = 0; saveData(); try { e.el._refresh(); } catch (er) { /* ignore */ } } });
        if (box.isConnected && !stack.length) drawChatList(box);
    }).then(n => { if (n && box.isConnected && stack.length) drawChatList(box); });
}
function findChat(id) { return (D.contacts || []).find(x => x.id === id) || (D.groups || []).find(x => x.id === id) || (D.extra || []).find(x => x.id === id); }

/* ---------------- 聊天页 ---------------- */
function bubbleHTML(x, c, opt = {}) {
    if (x.t === 'time') return `<div class="pp-tsep">${esc(x.text)}</div>`;
    if (x.t === 'sys') return `<div class="pp-tsep pp-gsys">${esc(x.text)}</div>`;
    if (x.k === 'recall') return `<div class="pp-tsep pp-recall">${esc(x.me ? '你' : (c.group ? dnName(x.from) : '对方'))}撤回了一条消息</div>`;
    const p = x.me ? { owner: true, name: ownerName() } : (c.group || opt.story ? personForName(x.from) : c);
    let inner = '';
    switch (x.k) {
        case 'img': inner = `<div class="pp-mimg"><div class="pp-mimg-in">${I.photo}<span>${esc(x.text || '图片')}</span></div></div>`; break;
        case 'sticker': inner = `<div class="pp-mstk2" style="${stkStyle(x.n != null ? x.n : hash(x.text || 'x'))}" title="${esc(x.text || '表情')}"></div>`; break;
        case 'gift': inner = `<div class="pp-mgift"><span class="pp-gf-ic" style="${giftStyle(x.n || 0)}"></span><div><b>${esc(x.text)}</b><small>${x.me ? '送出' : '收到'}礼物 · ${x.price || 0}金币</small>${x.words ? `<p>${esc(x.words)}</p>` : ''}</div></div>`; break;
        case 'voice': inner = `<div class="pp-bb pp-mvoice" style="width:${Math.min(210, 76 + x.sec * 4)}px"><span class="pp-wave"><i></i><i></i><i></i></span><span>${x.sec}''</span></div>${x.text ? `<div class="pp-mv-txt">${esc(x.text)}</div>` : ''}`; break;
        case 'hb': inner = `<div class="pp-mpay pp-hb"><div class="pp-mpay-t"><span class="pp-hb-ic"></span><b>${esc(x.text || '恭喜发财，大吉大利')}</b></div><div class="pp-mpay-b">红包</div></div>`; break;
        case 'tf': inner = `<div class="pp-mpay pp-tf"><div class="pp-mpay-t"><span class="pp-tf-ic">¥</span><div><b>¥${esc(x.amount || '0')}</b>${x.text ? `<small>${esc(x.text)}</small>` : ''}</div></div><div class="pp-mpay-b">转账</div></div>`; break;
        case 'call': inner = callBubbleHTML(x); break;
        case 'loc': inner = `<div class="pp-mloc"><b>${esc(x.text || '位置')}</b><div class="pp-mloc-map">${I.location}</div></div>`; break;
        default: inner = x.tr && biOn() ? trBubble(x) : `<div class="pp-bb">${esc(x.text)}</div>`;
    }
    const qb = x.quote && x.quote.text ? quoteHTML(x.quote) : '';
    const showAv = !x.me || opt.myAv;
    const gb = k => c.group ? gBadge(c, k) : '';
    const nm = x.me ? (showAv || opt.story ? `<div class="pp-mn">${esc(ownerName())}${gb(GME)}</div>` : '') : `<div class="pp-mn">${esc(c.group || opt.story ? dnName(x.from) : dn(c))}${gb(x.from)}</div>`;
    return `<div class="pp-msg ${x.me ? 'pp-r' : 'pp-l'}${showAv ? '' : ' pp-noav'}"${x.id ? ` data-mid="${esc(x.id)}"` : ''}>${showAv ? avatarHTML(p, 'pp-av38') : ''}<div class="pp-mb">${nm}${qb}<div class="pp-mrow${inner.indexOf('pp-mv-txt') >= 0 ? ' pp-mrow-col' : ''}">${inner}${opt.noTime ? '' : `<time>${esc(x.tm || '')}</time>`}</div></div></div>`;
}
// 引用：灰色小块，点一下跳到原消息
function quoteHTML(q) { return `<div class="pp-quote" role="button" data-qid="${esc(q.id || '')}"><b>${esc(dnName(q.from || ''))}</b>：<span>${esc(clip(q.text, 60))}</span></div>`; }
function quoteOf(x, c) {
    if (!x.id) x.id = uid();
    return { id: x.id, from: x.me ? ownerName() : (x.from || c.name), text: clip(String(previewOf(x) || '').replace(/\s+/g, ' '), 200) };
}
function stickerFace(t) {
    const h = hash(t || 'x') % 4;
    const mouths = ['<path d="M22 34c4 4 12 4 16 0" stroke="#3a3228" stroke-width="3" fill="none" stroke-linecap="round"/>', '<ellipse cx="30" cy="36" rx="5" ry="4" fill="#3a3228"/>', '<path d="M23 37c4-4 10-4 14 0" stroke="#3a3228" stroke-width="3" fill="none" stroke-linecap="round"/>', '<path d="M22 35h16" stroke="#3a3228" stroke-width="3" stroke-linecap="round"/>'];
    const cols = ['#ffe27a', '#ffd0c2', '#cfe6ff', '#d9f2c7'];
    return `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="${cols[h]}"/><circle cx="22" cy="25" r="3.2" fill="#3a3228"/><circle cx="38" cy="25" r="3.2" fill="#3a3228"/>${mouths[h]}</svg>`;
}
// 给没有具体时间的消息补上小时间（按最近的 #时间 行）
function stampTimes(log) {
    let base = null;
    return log.map((x, i) => {
        if (x.t === 'time') { const m = String(x.text).match(/(\d{1,2})[:：](\d{2})/); base = m ? { h: +m[1] + (/下午|晚上|晚/.test(x.text) && +m[1] < 12 ? 12 : 0), m: +m[2] } : null; return x; }
        if (base && !x.tm) { const mm = base.m + Math.floor(i / 3); const h = (base.h + Math.floor(mm / 60)) % 24; return { ...x, tm: String(h).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0') }; }
        return x;
    });
}
function openChat(c) {
    push((pg, entry) => {
        const title = c.group ? `${esc(c.name)}(${(c.members || []).length + 1})` : esc(dn(c));
        pg.classList.add('pp-chatpage');
        if (D.chatBg) pg.style.setProperty('--pp-chatbg', D.chatBg);
        pg.innerHTML = `${header(title, { cls: 'pp-hd-chat', right: `${c.group ? '' : `<button type="button" class="pp-ib pp-chat-heart" aria-label="亲密度">${I.heart}</button>`}<button type="button" class="pp-ib pp-chat-menu" aria-label="菜单">${I.menu}</button>` })}
<div class="pp-chat-body ${D.fontBig ? 'pp-big' : ''}"><div class="pp-chat-inner"></div></div>
<div class="pp-chat-input"><div class="pp-qbar"><div class="pp-qbar-t"></div><button type="button" class="pp-ib pp-qbar-x" aria-label="取消引用">✕</button></div><div class="pp-ci-bar"><button type="button" class="pp-ib pp-cplus" aria-label="更多">${I.plus}</button>${c.group ? '' : '<button type="button" class="pp-ci-who" aria-label="切换说话人"></button>'}<div class="pp-ci-field"><input type="text" class="pp-ci-in" placeholder="" maxlength="300"><button type="button" class="pp-ib pp-ci-gift" aria-label="礼物">${I.gift}</button></div><button type="button" class="pp-ib pp-ci-v" aria-label="括号">${I.voiceIn}</button><button type="button" class="pp-ib pp-ci-send" aria-label="发送">${I.smile}</button></div><div class="pp-cpanel"></div><div class="pp-spanel"></div><div class="pp-gpanel"></div><div class="pp-selbar"><button type="button" class="pp-sb-x">取消</button><span class="pp-sb-n"></span><button type="button" class="pp-sb-go">导出长图</button></div></div>`;
        bindBack(pg);
        const body = pg.querySelector('.pp-chat-inner');
        const scroller = pg.querySelector('.pp-chat-body');
        const intro = () => {
            const ch = curChar() || { name: 'TA' };
            const txt = c.group ? `这是「${ch.name}」所在的群聊「${c.name}」，成员：${(c.members || []).map(dnName).join('、')}。` : c.isUser ? `「${ch.name}」给你的备注是「${c.name}」。翻翻看，TA和你都聊了些什么。` : `${dn(c)}：${c.relation || '联系人'}${c.intro ? '。' + c.intro : ''}`;
            return `<div class="pp-intro">${esc(txt)}</div>${c.group ? '' : `<button type="button" class="pp-mode-pill">聊天模式：${isStory(c) ? '剧情模式' : '简洁模式'} <span>⇆</span></button>`}`;
        };
        const draw = () => {
            const sel = pg._sel, st = scroller.scrollTop;
            body.innerHTML = intro() + stampTimes(c.log || []).map((x, i) => markMsg(bubbleHTML(x, c, { myAv: D.showMyAvatar }), i, sel)).join('') + rrBarHTML(c);
            scroller.scrollTop = sel ? st : scroller.scrollHeight;
        };
        bindChatX(pg, c, { draw, body, scroller });
        bindTrToggle(pg, c, draw);
        bindCallRecords(pg, c, body);
        applySkin(pg, c);
        const manual = () => !c.group && personEdit(c).kind === 'manual';
        let asThem = false;
        const whoBtn = pg.querySelector('.pp-ci-who');
        const upWho = () => { if (!whoBtn) return; pg.classList.toggle('pp-manual', manual()); whoBtn.innerHTML = avatarHTML(asThem ? c : { owner: true, name: ownerName() }, 'pp-av28'); whoBtn.title = asThem ? `以「${c.name}」的身份发` : '以「我」的身份发'; };
        if (whoBtn) whoBtn.addEventListener('click', () => { asThem = !asThem; upWho(); toast(asThem ? `现在以「${c.name}」的身份发消息` : '现在以「我」的身份发消息'); });
        upWho();
        pg._refresh = () => { upWho(); draw(); };
        pg._chatId = c.id;
        if (c.unread) { c.unread = 0; saveData(); }
        if (!c.group) markMet(c.id);
        const load = () => {
            if (manual() && !(c.log && c.log.length)) { const g = (personEdit(c).greet || '').trim(); c.log = []; if (g) { const tm = phoneStamp(c); c.log.push({ t: 'msg', me: false, from: c.name, k: 'text', text: g, tm }); } saveData(); draw(); return; }
            lazy(body, () => !!(c.log && c.log.length), () => once('chat:' + c.id, () => genChat(c)), draw, 'chat');
        };
        load();
        body.addEventListener('click', e => { if (e.target.closest('.pp-mode-pill')) openChatMode(c, () => { if (pg.isConnected) draw(); }); });
        const hb = pg.querySelector('.pp-chat-heart'); if (hb) hb.addEventListener('click', () => openIntimacy(personById(c.id) || c));
        const regen = more => once('chat:' + c.id, async () => {
            delete c.rr; if (pg._selExit && pg._sel) pg._selExit();
            if (!more) { c.log = null; }
            const tip = el(`<div class="pp-gen-tip">${more ? '正在加载更多聊天记录…' : '正在重新生成…'}</div>`);
            if (more) body.appendChild(tip); else body.innerHTML = intro() + skeleton('chat');
            scroller.scrollTop = scroller.scrollHeight;
            try { await genChat(c, more); } catch (e) { toast(e.message); }
            tip.remove(); draw(); refreshTab();
        });
        pg.querySelector('.pp-chat-menu').addEventListener('click', () => actionSheet([
            ...(c.group ? [{ label: '群聊设置', fn: () => openGroupSettings(c, () => { if (pg.isConnected) { pg.querySelector('.pp-hd-t').textContent = `${c.name}(${(c.members || []).length + 1})`; upMute(); draw(); } }) }] : [{ label: '查看资料', fn: () => openPerson(c.id) }, { label: '聊天模式', fn: () => openChatMode(c, () => { if (pg.isConnected) draw(); }) }]),
            { label: '继续生成聊天记录', fn: () => regen(true) },
            { label: '重新生成聊天记录', fn: () => regen(false) },
            { label: '分享文本', fn: () => shareSheet('分享文本', logToText(c.log || [], ownerName(), c.name, true).replace(/^我：/gm, ownerName() + '：')) },
        ]));
        // 输入：捡到手机的人冒充机主发消息
        const inp = pg.querySelector('.pp-ci-in');
        // 引用（长按消息 → 引用）：输入框上面显示预览条
        let quoting = null;
        const qbar = pg.querySelector('.pp-qbar');
        const setQuote = q => { quoting = q; pg.classList.toggle('pp-quoting', !!q); qbar.querySelector('.pp-qbar-t').innerHTML = q ? `<b>${esc(q.from)}</b>：${esc(clip(q.text, 40))}` : ''; };
        qbar.querySelector('.pp-qbar-x').addEventListener('click', () => setQuote(null));
        pg._quote = i => { const x = (c.log || [])[i]; if (!x || x.t !== 'msg') return; setQuote(quoteOf(x, c)); saveData(); try { inp.focus(); } catch (e) { /* ignore */ } };
        body.addEventListener('click', e => {
            const q = e.target.closest('.pp-quote'); if (!q || pg._sel) return;
            const id = q.dataset.qid; const t = id && body.querySelector(`[data-mid="${id.replace(/"/g, '')}"]`);
            if (!t) return toast('原消息找不到了');
            e.stopPropagation(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('pp-flash'); void t.offsetWidth; t.classList.add('pp-flash'); setTimeout(() => t.classList.remove('pp-flash'), 1300);
        });
        const send = async (item) => {
            if (c.group && gIsMuted(c, GME)) { toast('你已被禁言'); return; }
            if (!c.log) c.log = [];
            if (quoting) { item = { ...item, quote: quoting }; setQuote(null); }
            delete c.rr;
            const tm = phoneStamp(c);   // 酒馆剧情往前走了会先插一个新的日期/时间条
            if (manual()) {
                c.log.push(asThem ? { t: 'msg', me: false, from: c.name, tm, ...item } : { t: 'msg', me: true, from: '我', tm, ...item });
                if (!asThem) { bumpIntim(c.id, 'chat'); touchChat(c); }
                c.last = previewOf(item); c.time = tm; saveData(); draw(); maybeSummarize(c); return;
            }
            c.log.push({ t: 'msg', me: true, from: '我', tm, ...item });
            touchChat(c);
            if (!c.group) bumpIntim(c.id, 'chat');
            c.last = previewOf(item); c.time = tm; saveData(); draw();
            const typing = el(typingOn(c) ? `<div class="pp-typing">对方正在输入…</div>` : '<div class="pp-typing pp-typing-off"></div>'); body.appendChild(typing); scroller.scrollTop = scroller.scrollHeight;
            try { const r = await once('reply:' + c.id, () => genReply(c, item.k === 'sticker' ? '[发了一个表情包]' : item.k === 'gift' ? `[送了你一个礼物：${item.text}，价值${item.price}金币]${item.words ? item.words : ''}` : (item.text || ''))); if (r && r.length) rrSet(c, r); if (r && !c.group) setTimeout(() => maybeIncomingCall(c, !!r.call), 300); }
            catch (e) { toast(e.message); }
            typing.remove(); draw(); saveData();
        };
        const upMute = () => {
            if (!c.group) return; const m = gIsMuted(c, GME);
            pg.classList.toggle('pp-gmuted', m); inp.disabled = m; inp.placeholder = m ? '你已被禁言' : '';
            if (m) pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on');
        };
        upMute();
        const doSend = () => { const v = inp.value.trim(); if (!v) return; inp.value = ''; send({ k: 'text', text: v }); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); doSend(); } });
        const spanel = pg.querySelector('.pp-spanel'), gpanel = pg.querySelector('.pp-gpanel');
        const closeAll = () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); };
        const openP = cls => { const on = !pg.classList.contains(cls); closeAll(); if (on) { pg.classList.add(cls); inp.blur(); setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); } };
        pg.querySelector('.pp-ci-send').addEventListener('click', () => { if (inp.value.trim()) return doSend(); if (!spanel.firstChild) spanel.innerHTML = stickerPanelHTML(); openP('pp-stk-on'); });
        spanel.addEventListener('click', e => { const b = e.target.closest('.pp-stk-i'); if (b) send({ k: 'sticker', n: +b.dataset.i, text: '表情包' }); });
        const drawGift = () => { gpanel.innerHTML = giftPanelHTML(); };
        gpanel.addEventListener('click', e => {
            if (e.target.closest('.pp-gf-coin')) return openBuyCoins(drawGift);
            const b = e.target.closest('.pp-gf-i'); if (!b) return;
            const g = GIFTS[+b.dataset.i];
            const add = g.p * 5;
            dialog({ title: '送礼', text: `送出${g.n}礼物，亲密度+${add}`, fields: [{ k: 'w', ph: '说点什么（选填）' }], ok: '赠送' }).then(r => {
                if (!r) return;
                if (D.coins < g.p) { toast('金币余额不足'); return openBuyCoins(drawGift); }
                D.coins -= g.p; if (c.group) { saveData(); } else { bumpIntim(c.id, 'gift', add); if (!(manual() && asThem)) recordGift(c.id, +b.dataset.i); } drawGift(); closeAll();
                send({ k: 'gift', n: +b.dataset.i, price: g.p, text: g.n, words: r.w || '' });
            });
        });
        scroller.addEventListener('click', () => { if (pg.classList.contains('pp-gift-on') || pg.classList.contains('pp-stk-on')) closeAll(); });
        pg.querySelector('.pp-ci-v').addEventListener('click', () => { const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a; inp.value = inp.value.slice(0, a) + '（' + inp.value.slice(a, b) + '）' + inp.value.slice(b); inp.focus(); const c = a + 1 + (b - a); inp.setSelectionRange(c, c); inp.dispatchEvent(new Event('input')); });
        pg.querySelector('.pp-ci-gift').addEventListener('click', () => { drawGift(); openP('pp-gift-on'); });
        // 加号面板
        const panel = pg.querySelector('.pp-cpanel');
        let pidx = 0;
        const P = [
            [['照片', I.photo, 'img'], ['红包', I.redpack, 'hb'], ['转账', I.transfer, 'tf'], ['位置', I.location, 'loc'], ['添加日期', I.calendar, 'date'], ['小剧场', I.theater, 'more'], ['发布香香饭', I.bowl, 'post'], ['快速截图', I.shot, 'shot']],
            [['重回', I.refresh, 'rr'], ['快速录屏', I.rec, 'rec'], ['字体大小', I.font, 'font'], ['头像显示', I.avatarShow, 'av'], ['语音通话', I.call, 'call']],
        ];
        const drawPanel = () => {
            panel.innerHTML = `<div class="pp-cp-grid">${P[pidx].map(([n, ic, k]) => `<button type="button" class="pp-cp-i" data-k="${k}"><span class="pp-cp-c">${ic}</span><span>${n}</span></button>`).join('')}</div><div class="pp-cp-dots"><i class="${pidx === 0 ? 'pp-on' : ''}"></i><i class="${pidx === 1 ? 'pp-on' : ''}"></i></div>`;
        };
        drawPanel();
        let sx = 0;
        panel.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
        panel.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { pidx = dx < 0 ? 1 : 0; drawPanel(); } });
        panel.addEventListener('click', async e => {
            const d = e.target.closest('.pp-cp-dots i'); if (d) { pidx = [...d.parentNode.children].indexOf(d); drawPanel(); return; }
            const b = e.target.closest('.pp-cp-i'); if (!b) return;
            const k = b.dataset.k;
            if (k === 'img') { const r = await dialog({ title: '发送照片', fields: [{ k: 'v', ph: '照片里拍的是什么' }], ok: '发送' }); if (r && r.v) send({ k: 'img', text: r.v }); }
            else if (k === 'hb') { const r = await dialog({ title: '发红包', fields: [{ k: 'v', ph: '恭喜发财，大吉大利' }], ok: '塞进红包' }); if (r) send({ k: 'hb', text: r.v || '恭喜发财，大吉大利' }); }
            else if (k === 'tf') { const r = await dialog({ title: '转账', fields: [{ k: 'a', ph: '金额' }, { k: 'n', ph: '备注（选填）' }], ok: '转账' }); if (r && r.a) send({ k: 'tf', amount: r.a.replace(/[^\d.]/g, '') || '0', text: r.n }); }
            else if (k === 'loc') { const r = await dialog({ title: '发送位置', fields: [{ k: 'v', ph: '地点名称' }], ok: '发送' }); if (r && r.v) send({ k: 'loc', text: r.v }); }
            else if (k === 'date') { const r = await dialog({ title: '添加日期', fields: [{ k: 'v', ph: '如：第二天 早上8:30', val: nowHM() }], ok: '添加' }); if (r && r.v) { (c.log = c.log || []).push({ t: 'time', text: r.v }); delete c.rr; saveData(); draw(); } }
            else if (k === 'rr') { pg.classList.remove('pp-panel-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); pg._reroll && pg._reroll(); }
            else if (k === 'more') regen(true);
            else if (k === 'post') { toast('正在把这段聊天改写成香香饭…'); try { const p = await once('post', () => genPost(`以「${c.name}」${c.group ? '这个群' : ''}和${ownerName()}的这段聊天为素材：\n${logToText((c.log || []).slice(-30), ownerName(), c.name)}`)); if (p) { toast('发布成功', true); openPost(p); } } catch (er) { toast(er.message); } }
            else if (k === 'shot' || k === 'rec') toast('请使用手机自带的截图 / 录屏');
            else if (k === 'font') { D.fontBig = !D.fontBig; saveData(); pg.querySelector('.pp-chat-body').classList.toggle('pp-big', D.fontBig); toast(D.fontBig ? '已切换为大字体' : '已切换为标准字体'); }
            else if (k === 'call') { if (c.group) { toast('群聊暂不支持语音通话'); return; } closeAll(); if (!openCall(c, 'out')) toast('正在通话中'); }
            else if (k === 'av') { D.showMyAvatar = !D.showMyAvatar; saveData(); draw(); toast(D.showMyAvatar ? '已显示我的头像' : '已隐藏我的头像'); }
        });
        pg.querySelector('.pp-cplus').addEventListener('click', () => { pg.classList.remove('pp-stk-on', 'pp-gift-on'); const on = pg.classList.toggle('pp-panel-on'); pg.querySelector('.pp-cplus').classList.toggle('pp-rot', on); if (on) setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); });
        inp.addEventListener('focus', () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); });
    });
}
