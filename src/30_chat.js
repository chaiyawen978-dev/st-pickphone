/* ---------------- 聊天 tab ---------------- */
let recFold = false;
function tabChat(page) {
    page.innerHTML = `<div class="pp-tophd"><h1>聊天</h1><div class="pp-tophd-r"><button type="button" class="pp-ib pp-go-people" aria-label="人物">${I.card}</button><button type="button" class="pp-ib pp-chat-plus" aria-label="更多">${I.plus}</button></div></div><div class="pp-chatlist-wrap"></div>`;
    page.querySelector('.pp-go-people').addEventListener('click', () => { if (!D.contacts) return toast('联系人还在生成中'); openMyPeople(); });
    page.querySelector('.pp-chat-plus').addEventListener('click', () => actionSheet([
        { label: '发起群聊', fn: gNewGroupUI },
        { label: '推荐群聊（按人设推荐，一键创建）', fn: openGroupRec },
        { label: '再生成一个群聊', fn: () => once('group', async () => { toast('正在生成群聊…'); try { await genOneGroup(); refreshTab(); } catch (e) { toast(e.message); } }) },
        { label: '重新生成联系人和群聊', fn: regenContacts },
    ]));
    const box = page.querySelector('.pp-chatlist-wrap');
    lazy(box, () => !!D.contacts, () => once('contacts:' + DKEY, genContacts), () => drawChatList(box), 'list');
}
async function regenContacts() {
    const ok = await dialog({ title: '重新生成？', text: '会换一批新的联系人和群聊。已经有聊天记录的人和群会连同聊天记录一起保留，不会删除。', ok: '重新生成' });
    if (!ok) return;
    // 1.4.3 不删聊天记录：聊过的人 / 群原样留下，只换掉没聊过的
    const has = c => !!(c && Array.isArray(c.log) && c.log.some(x => x && x.t === 'msg'));
    const kc = (D.contacts || []).filter(has), kg = (D.groups || []).filter(has);
    const ids = new Set(kc.map(c => c.id)); const w = {}; Object.keys(D.world || {}).forEach(k => { if (ids.has(k) || k === 'owner') w[k] = D.world[k]; });
    D.keepChats = { c: kc, g: kg };
    D.contacts = null; D.groups = null; D.world = w; saveData();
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
<div class="pp-clist">${items.map(c => `<button type="button" class="pp-ci" data-id="${c.id}" data-g="${c.group ? 1 : ''}"><span class="pp-ci-av">${avatarHTML(c, 'pp-av54')}${c.unread ? (isMuted(c) ? '<em class="pp-badge pp-badge-dot"></em>' : `<em class="pp-badge">${c.unread > 99 ? '99+' : c.unread}</em>`) : ''}</span><div class="pp-ci-m"><div class="pp-ci-t"><b>${esc(dn(c))}${c.group ? '' : lineTagHTML(c)}${c.group ? `<em>(${(c.members || []).length + 1})</em>` : ''}${chatMarks(c)}</b><time>${esc(c.time || '')}</time></div><div class="pp-ci-p">${esc(lastDisp(c))}</div></div></button>`).join('')}</div>`;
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
    if (x.t === 'sys' && x.k === 'notice') return noticeCardHTML(x);
    if (x.t === 'sys') return `<div class="pp-tsep pp-gsys">${esc(x.text)}</div>`;
    if (x.k === 'recall') return `<div class="pp-tsep pp-recall">${esc(x.me ? '你' : (c.group ? dnName(x.from) : '对方'))}撤回了一条消息${x.me && x.orig && x.orig.k === 'text' && x.orig.text ? ' <span class="pp-reedit" role="button">重新编辑</span>' : ''}</div>`;
    if (x.k === 'pat' || x.k === 'hbget') return evtHTML(x, c);
    const p = x.me ? { owner: true, name: ownerName() } : (c.group || opt.story ? personForName(x.from) : c);
    let inner = '';
    switch (x.k) {
        case 'img': inner = `<div class="pp-mimg"><div class="pp-mimg-in">${I.photo}<span>${esc(x.text || '图片')}</span></div></div>`; break;
        case 'sticker': inner = `<div class="pp-mstk2" style="${stkStyle(x.n != null ? x.n : hash(x.text || 'x'))}" title="${esc(x.text || '表情')}"></div>`; break;
        case 'gift': inner = `<div class="pp-mgift"><span class="pp-gf-ic" style="${giftStyle(x.n || 0)}"></span><div><b>${esc(x.text)}</b><small>${x.me ? '送出' : '收到'}礼物 · ${x.price || 0}金币</small>${x.words ? `<p>${esc(x.words)}</p>` : ''}</div></div>`; break;
        case 'voice': inner = `<div class="pp-bb pp-mvoice" style="width:${Math.min(210, 76 + x.sec * 4)}px"><span class="pp-wave"><i></i><i></i><i></i></span><span>${x.sec}''</span></div>${x.text ? `<div class="pp-mv-txt">${esc(x.text)}</div>` : ''}`; break;
        case 'hb': inner = `<div class="pp-mpay pp-hb${x.open ? ' pp-paid' : ''}" role="button"><div class="pp-mpay-t"><span class="pp-hb-ic"></span><div><b>${esc(x.text || '恭喜发财，大吉大利')}</b>${x.open ? '<small>已领取</small>' : ''}</div></div><div class="pp-mpay-b">红包</div></div>`; break;
        case 'tf': inner = x.tfact ? `<div class="pp-mpay pp-tf pp-paid pp-tfact" role="button"><div class="pp-mpay-t"><span class="pp-tf-ic">${x.tfact === 'ok' ? '✓' : '↩'}</span><div><b>¥${esc(x.amount || '0')}</b><small>${x.tfact === 'ok' ? '已收款' : '已退还'}</small></div></div><div class="pp-mpay-b">转账</div></div>` : `<div class="pp-mpay pp-tf${x.st ? ' pp-paid' : ''}" role="button"><div class="pp-mpay-t"><span class="pp-tf-ic">${x.st === 'ok' ? '✓' : x.st === 'back' ? '↩' : '¥'}</span><div><b>¥${esc(x.amount || '0')}</b>${x.st ? `<small>${x.st === 'ok' ? '已被接收' : '已退还'}</small>` : x.text ? `<small>${esc(x.text)}</small>` : ''}</div></div><div class="pp-mpay-b">转账</div></div>`; break;
        case 'call': inner = callBubbleHTML(x); break;
        case 'loc': inner = `<div class="pp-mloc" role="button"><b>${esc(x.text || '位置')}</b><small>${esc(locAddr(x))}</small><div class="pp-mloc-map">${I.location}</div></div>`; break;
        default: inner = x.tr && biOn() ? trBubble(x) : `<div class="pp-bb">${atHTML(x.text, c)}</div>`;
    }
    if (x.fwd) inner = `<div class="pp-fwdw"><div class="pp-fwd">转发自「${esc(dnName(x.fwd.from))}」</div>${inner}</div>`;
    const rd = x.me && x.u && opt.i != null && opt.read ? rdHTML(x, c, opt.i < opt.readTo) : '';
    const qb = x.quote && x.quote.text ? quoteHTML(x.quote) : '';
    const showAv = !x.me || opt.myAv;
    const gb = k => c.group ? gBadge(c, k) : '';
    const nm = x.me ? (showAv || opt.story ? `<div class="pp-mn">${esc(ownerName())}${gb(GME)}</div>` : '') : `<div class="pp-mn">${esc(c.group || opt.story ? dnName(x.from) : dn(c))}${gb(x.from)}</div>`;
    return `<div class="pp-msg ${x.me ? 'pp-r' : 'pp-l'}${showAv ? '' : ' pp-noav'}"${x.id ? ` data-mid="${esc(x.id)}"` : ''}>${showAv ? avatarHTML(p, 'pp-av38') : ''}<div class="pp-mb">${nm}<div class="pp-mrow${inner.indexOf('pp-mv-txt') >= 0 ? ' pp-mrow-col' : ''}">${inner}${opt.noTime ? '' : `<time>${esc(x.tm || '')}</time>`}</div>${qb}${rd}</div></div>`;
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
    const out = log.map((x, i) => {
        if (x.t === 'time') { base = hmOfLine(x.text); return x; }
        if (base && !x.tm) { const mm = base.m + Math.floor(i / 3); const h = (base.h + Math.floor(mm / 60)) % 24; return { ...x, tm: String(h).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0') }; }
        return x;
    });
    // 1.8.0 还是没有时间的消息（生成的记录没写 #时间 行，或时间行没写几点）：借前后最近一条的时间，实在没有就用现在的手机时间
    let prev = '';
    const fill = out.map(x => { if (x.t === 'msg' && x.tm) prev = x.tm; return prev; });
    let next = '';
    for (let i = out.length - 1; i >= 0; i--) {
        const x = out[i]; if (x.t === 'time') continue;
        if (x.t === 'msg' && x.tm) { next = x.tm; continue; }
        if (x.t === 'msg') { let tm = fill[i] || next; if (!tm) { try { tm = msgHM(); } catch (e) { tm = ''; } } if (tm) out[i] = { ...x, tm }; }
    }
    return out;
}
// 时间行里的几点：21:30 / 9:05 / 晚上9点 / 9点半
function hmOfLine(t) {
    t = String(t || ''); let m = t.match(/(\d{1,2})[:：](\d{2})/), h, mi;
    if (m) { h = +m[1]; mi = +m[2]; } else { m = t.match(/(\d{1,2})\s*[点時时](半|(\d{1,2})\s*分?)?/); if (!m) return null; h = +m[1]; mi = m[2] === '半' ? 30 : m[3] ? +m[3] : 0; }
    if (/下午|晚上|傍晚|晚/.test(t) && h < 12) h += 12;
    return { h: h % 24, m: mi % 60 };
}
function openChat(c) {
    push((pg, entry) => {
        const title = c.group ? `${esc(c.name)}(${(c.members || []).length + 1})` : esc(dn(c)) + lineTagHTML(c);
        pg.classList.add('pp-chatpage');
        applyChatBg(pg, c);
        pg.innerHTML = `${header(title, { cls: 'pp-hd-chat', right: `${c.group ? '' : `<button type="button" class="pp-ib pp-chat-heart" aria-label="亲密度">${I.heart}</button>`}<button type="button" class="pp-ib pp-chat-menu" aria-label="菜单">${I.menu}</button><button type="button" class="pp-ib pp-bx-search" aria-label="搜索">${I.search}</button><button type="button" class="pp-ib pp-bx-more" aria-label="更多">${I.vdots}</button>` })}<div class="pp-bx-sub"><i>bubble</i>${c.group ? '' : '<button type="button" class="pp-bx-heart" aria-label="亲密度"><svg viewBox="0 0 24 24"><defs><linearGradient id="ppbxh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--bx-h1,#f7a8c8)"/><stop offset="1" stop-color="var(--bx-h2,#e07bb0)"/></linearGradient></defs><path fill="url(#ppbxh)" d="M12 21s-8-4.7-8-10.6A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 8 2.8C20 16.3 12 21 12 21z"/></svg></button>'}<b>+ ${c.group ? (c.members || []).length + 1 : Math.max(1, +(D.intim || {})[c.id] || 0)}</b></div><div class="pp-pinbar"></div>
<div class="pp-chat-body ${D.fontBig ? 'pp-big' : ''}"><div class="pp-chat-inner"></div></div>
<div class="pp-chat-input"><div class="pp-qbar"><div class="pp-qbar-t"></div><button type="button" class="pp-ib pp-qbar-x" aria-label="取消引用">✕</button></div><div class="pp-ci-bar"><button type="button" class="pp-ib pp-cplus" aria-label="更多">${I.plus}</button>${c.group ? '' : '<button type="button" class="pp-ci-who" aria-label="切换说话人"></button>'}<div class="pp-ci-field"><textarea class="pp-ci-in" rows="1" placeholder="" enterkeyhint="enter"></textarea><button type="button" class="pp-ib pp-ci-gift" aria-label="礼物">${I.gift}</button><button type="button" class="pp-ib pp-bx-smile" aria-label="表情">${I.smile}</button></div><button type="button" class="pp-ib pp-bx-send" aria-label="发送">${I.plane}</button><button type="button" class="pp-ib pp-ci-v" aria-label="括号">${I.voiceIn}</button><button type="button" class="pp-ci-reply" aria-label="让对方回复">回复</button><button type="button" class="pp-ib pp-ci-send" aria-label="发送">${I.smile}</button></div><div class="pp-cpanel"></div><div class="pp-spanel"></div><div class="pp-gpanel"></div><div class="pp-selbar"><button type="button" class="pp-sb-x">取消</button><span class="pp-sb-n"></span><button type="button" class="pp-sb-go">导出长图</button></div></div>`;
        bindBack(pg);
        const body = pg.querySelector('.pp-chat-inner');
        const scroller = pg.querySelector('.pp-chat-body');
        const intro = () => {
            const ch = curChar() || { name: 'TA' };
            const txt = c.group ? `这是「${ch.name}」所在的群聊「${c.name}」，成员：${(c.members || []).map(dnName).join('、')}。` : c.isUser ? `「${ch.name}」给你的备注是「${c.name}」。翻翻看，TA和你都聊了些什么。` : `${dn(c)}：${c.relation || '联系人'}${c.intro ? '。' + c.intro : ''}`;
            return `<div class="pp-intro">${esc(txt)}</div>${c.group ? '' : `<button type="button" class="pp-mode-pill">聊天模式：${isStory(c) ? '剧情模式' : '简洁模式'} <span>⇆</span></button>`}`;
        };
        const pinbar = pg.querySelector('.pp-pinbar');
        let pinK = 0;
        const drawPins = () => { const h = pinBarHTML(c, pinK); pinbar.innerHTML = h; pg.classList.toggle('pp-pinned', !!h); };
        const draw = () => {
            const sel = pg._sel, st = scroller.scrollTop;
            const lg = c.log || []; let readTo = -1; for (let j = lg.length - 1; j >= 0; j--) { if (lg[j].t === 'msg' && !lg[j].me) { readTo = j; break; } }
            const read = readOn(c);
            body.innerHTML = intro() + stampTimes(lg).map((x, i) => markMsg(bubbleHTML(x, c, { myAv: D.showMyAvatar, i, readTo, read }), i, sel)).join('') + (lineBlankNow(c) ? `<div class="pp-line-empty"><b>「${esc((curLine(c) || {}).name || '')}」是新的剧情线</b><span>这里还没有聊天记录，直接发消息从头开始；也可以按酒馆当前剧情生成这条线的聊天记录。</span><button type="button" class="pp-ypill pp-line-gen">根据酒馆生成聊天记录</button></div>` : '') + rrBarHTML(c) + (isBlocked(c) ? '<div class="pp-tsep pp-blk-tip">你已把对方加入黑名单，不会再收到TA的消息 <span class="pp-unblk" role="button">移出黑名单</span></div>' : '');
            scroller.scrollTop = sel ? st : scroller.scrollHeight;
            drawPins();
            // 1.5.3 外语行漏了中文翻译：一次批量补译后重画
            if (biOn() && !busy.has('ctr:' + c.id) && chatMissing(c).length) once('ctr:' + c.id, () => chatFillTr(c)).then(n => { if (n && pg.isConnected) draw(); }, () => {});
        };
        applyLook();
        const jump = i => {
            const t = body.querySelector(`[data-i="${i}"]`); if (!t) return toast('原消息找不到了');
            t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('pp-flash'); void t.offsetWidth; t.classList.add('pp-flash'); setTimeout(() => t.classList.remove('pp-flash'), 1300);
        };
        pg._jump = jump;
        pg._pins = () => { pinK = 0; drawPins(); };
        pinbar.addEventListener('click', e => {
            const ps = pinsOf(c); if (!ps.length) return;
            const k = ((pinK % ps.length) + ps.length) % ps.length;
            if (e.target.closest('.pp-pin-x')) { c.pins.splice(k, 1); saveData(); drawPins(); toast('已取消置顶'); return; }
            if (!e.target.closest('.pp-pin-m')) return;
            const i = (c.log || []).findIndex(m => m.id === ps[k]); if (i >= 0) jump(i);
            if (ps.length > 1) { pinK = k + 1; drawPins(); }
        });
        bindChatX(pg, c, { draw, body, scroller });
        bindTrToggle(pg, c, draw);
        bindCallRecords(pg, c, body);
        applySkin(pg, c);
        const manual = () => !c.group && personEdit(c).kind === 'manual';
        let asThem = false;
        const payMe = () => !(manual() && asThem);   // 以TA的身份发（手动模式）不动我的零钱
        const whoBtn = pg.querySelector('.pp-ci-who');
        const upWho = () => { if (!whoBtn) return; pg.classList.toggle('pp-manual', manual()); whoBtn.innerHTML = avatarHTML(asThem ? c : { owner: true, name: ownerName() }, 'pp-av28'); whoBtn.title = asThem ? `以「${c.name}」的身份发` : '以「我」的身份发'; };
        if (whoBtn) whoBtn.addEventListener('click', () => { asThem = !asThem; upWho(); toast(asThem ? `现在以「${c.name}」的身份发消息` : '现在以「我」的身份发消息'); });
        upWho();
        pg._refresh = () => { upWho(); draw(); };
        pg._chatId = c.id;
        if (c.unread) { c.unread = 0; saveData(); }
        if (!c.group) markMet(c.id);
        if (c.group) setTimeout(() => { if (pg.isConnected) showNotice(c, true); }, 450);
        const load = () => {
            if (manual() && !(c.log && c.log.length)) { const g = (personEdit(c).greet || '').trim(); c.log = []; if (g) { const tm = phoneStamp(c); c.log.push({ t: 'msg', me: false, from: c.name, k: 'text', text: g, tm }); } saveData(); draw(); return; }
            if (lineBlankNow(c)) { c.log = c.log || []; draw(); return; }   // 1.6.4 新剧情线：空白，不自动生成
            if (needLangPick(c)) { langPickFirst(c, body, intro()).then(() => { if (pg.isConnected) lazy(body, () => !!(c.log && c.log.length), () => once('chat:' + c.id, () => genChat(c)), draw, 'chat'); }); return; }
            lazy(body, () => !!(c.log && c.log.length), () => once('chat:' + c.id, () => genChat(c)), draw, 'chat');
        };
        load();
        // 1.6.4 空白剧情线：根据酒馆当前剧情生成这条线的聊天记录
        pg._lineGen = () => {
            if (!stMsgs().length) return toast('酒馆当前聊天是空的，没有剧情可以参考');
            if (!lineBlankNow(c)) return toast('这条线已经有聊天记录了，可以用「继续生成聊天记录」');
            body.innerHTML = intro() + skeleton('chat');
            once('chat:' + c.id, () => genChat(c)).then(() => { toast('已根据酒馆剧情生成聊天记录'); }).catch(e => toast(e.message)).finally(() => { if (pg.isConnected) { draw(); scroller.scrollTop = scroller.scrollHeight; } refreshTab(); });
        };
        body.addEventListener('click', e => { if (e.target.closest('.pp-line-gen')) pg._lineGen(); });
        body.addEventListener('click', e => { if (e.target.closest('.pp-mode-pill')) openChatMode(c, () => { if (pg.isConnected) draw(); }); });
        const hb = pg.querySelector('.pp-chat-heart'); if (hb) hb.addEventListener('click', () => openIntimacy(personById(c.id) || c));
        // 1.4.7 重新生成聊天记录：让用户自己选——删除聊天记录（确认一次）/ 续写生成（不删任何记录，接着往后生成）；
        // 最后一段是自动生成的记录时，仍可只重新生成最后一段（之前的记录保留）
        const regen = more => once('chat:' + c.id, async () => {
            delete c.rr; if (pg._selExit && pg._sel) pg._selExit();
            const cut = more ? -1 : regenFrom(c);
            const keep = c.log;
            if (!more) c.log = keep.slice(0, cut);
            const tip = el(`<div class="pp-gen-tip">${more ? '正在续写聊天记录…' : '正在重新生成最后一段…'}</div>`);
            if (more || c.log.length) { if (!more) draw(); body.appendChild(tip); } else body.innerHTML = intro() + skeleton('chat');
            scroller.scrollTop = scroller.scrollHeight;
            try {
                if (!more && c.log.length) await genChat(c, true); else await genChat(c, more);
                if (!more) toast(cut > 0 ? '已重新生成最后一段，之前的聊天记录都保留着' : '已重新生成');
            } catch (e) { if (!more) c.log = keep; toast(e.message); }
            tip.remove(); draw(); refreshTab();
        });
        const clearLog = async () => {
            const ok = await dialog({ title: '删除聊天记录', text: `确定删除和「${c.name}」的全部聊天记录吗？删除后不能恢复。`, ok: '删除' });
            if (!ok) return;
            delete c.rr; if (pg._selExit && pg._sel) pg._selExit();
            c.log = []; saveData(); toast('聊天记录已删除');
            draw(); refreshTab();
        };
        const regenMenu = () => actionSheet([
            ...(regenFrom(c) >= 0 ? [{ label: '重新生成最后一段', fn: () => regen(false) }] : []),
            { label: '续写生成（不删记录，接着往后生成）', fn: () => regen(true) },
            { label: '删除聊天记录', danger: true, fn: clearLog },
        ]);
        const gUpd = () => { if (pg.isConnected) { pg.querySelector('.pp-hd-t').textContent = `${c.name}(${(c.members || []).length + 1})`; upMute(); draw(); } };
        // 1.7.0 美化（仿星泡）：顶栏 搜索 / ⋮ / 心，底栏 笑脸 / 纸飞机；＋、礼物、括号、切换说话人收进 ⋮
        const qc = sel => { const b = pg.querySelector(sel); if (b) b.click(); };
        pg.querySelector('.pp-bx-search').addEventListener('click', () => openChatSearch(c, jump));
        pg.querySelector('.pp-bx-more').addEventListener('click', () => qc('.pp-chat-menu'));
        { const hb2 = pg.querySelector('.pp-bx-heart'); if (hb2) hb2.addEventListener('click', () => openIntimacy(personById(c.id) || c)); }
        const bxMenu = () => mhOf() ? [{ label: '＋ 功能面板', fn: () => qc('.pp-cplus') }, { label: '送礼物', fn: () => qc('.pp-ci-gift') }, { label: '插入括号（动作 / 心理）', fn: () => qc('.pp-ci-v') }, ...(pg.querySelector('.pp-ci-who') ? [{ label: '切换说话人', fn: () => qc('.pp-ci-who') }] : [])] : [];
        pg.querySelector('.pp-chat-menu').addEventListener('click', () => actionSheet([
            ...bxMenu(),
            ...(c.group ? [{ label: '群公告', fn: () => gNotice(c) ? showNotice(c) : editNotice(c, () => { if (pg.isConnected) draw(); }) }, { label: '群成员', fn: () => openGroupMembers(c, gUpd) }, { label: '群聊设置', fn: () => openGroupSettings(c, gUpd) }] : [{ label: '查看资料', fn: () => openPerson(c.id) }, { label: '剧情线' + (lineTag(c) ? '（当前：' + lineTag(c) + '）' : ''), fn: () => openLines(c, lineReopen('chat', c.id)) }, ...(lineBlankNow(c) ? [{ label: '根据酒馆生成聊天记录', fn: () => pg._lineGen() }] : []), { label: '聊天模式', fn: () => openChatMode(c, () => { if (pg.isConnected) draw(); }) }]),
            { label: '查找聊天记录', fn: () => openChatSearch(c, jump) },
            { label: shadeOff() ? '通知栏：已关闭（点击开启）' : '通知栏：已开启（点击关闭）', fn: () => { setShadeOff(!shadeOff()); toast(shadeOff() ? '通知栏已关闭，哪里都拉不出来' : '通知栏已开启'); } },
            { label: '继续生成聊天记录', fn: () => regen(true) },
            { label: '重新生成聊天记录', fn: regenMenu },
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
                c.log.push(asThem ? { t: 'msg', me: false, from: c.name, tm, ...item, u: 1 } : { t: 'msg', me: true, from: '我', tm, ...item, u: 1 });
                if (!asThem) { bumpIntim(c.id, 'chat'); touchChat(c); }
                c.last = previewOf(item); c.time = tm; saveData(); draw(); maybeSummarize(c); return;
            }
            const nm = { t: 'msg', me: true, from: '我', tm, ...item, u: 1 };
            c.log.push(nm);
            touchChat(c);
            if (!c.group) bumpIntim(c.id, 'chat');
            c.last = previewOf(item); c.time = tm; saveData(); draw(); ppSnd('send');
            armRead(nm);
            // 1.5.0：发送只发出自己的消息，不自动回复；点「回复」按钮才让对方回复（可以先连发几条，再一次回复）
            syncReply();
        };
        const hintOf = item => item.k === 'sticker' ? '[发了一个表情包]' : item.k === 'gift' ? `[送了你一个礼物：${item.text}，价值${item.price}金币]${item.words ? item.words : ''}` : (item.text || '');
        let replying = false;
        const pendingMine = () => { const lg = c.log || []; for (let j = lg.length - 1; j >= 0; j--) { const x = lg[j]; if (x.t !== 'msg') continue; return x.me && x.k !== 'pat' ? x : null; } return null; };
        const syncReply = () => { const b = pg.querySelector('.pp-ci-reply'); if (!b) return; const on = !manual() && !replying && !!pendingMine() && !(inp && inp.value.trim()); pg.classList.toggle('pp-can-reply', on); };
        const doReply = async () => {
            if (replying || manual()) return; const lm = pendingMine(); if (!lm) return toast('先发一条消息，再点「回复」');
            replying = true; syncReply();
            try { await askReply(hintOf(lm)); } finally { replying = false; syncReply(); }
        };
        pg.querySelector('.pp-ci-reply').addEventListener('click', doReply);
        // 已读：对方回复后自动已读；或者随机 2-6 秒后变成「已读」
        const armRead = m => {
            if (m.k === 'pat') return;
            const upd = () => { const i = (c.log || []).indexOf(m); const e = i >= 0 && pg.isConnected && body.querySelector(`[data-i="${i}"] .pp-rd`); if (e) { const t = rdText(m, c, false); e.textContent = t; e.classList.toggle('pp-rd-y', t !== '未读'); } };
            if (!c.group) { setTimeout(() => { if (m.rd) return; m.rd = 1; saveData(); upd(); }, 2000 + Math.random() * 4000); return; }
            // 群聊：先一部分人已读，过几秒全部已读
            const all = gReaders(c);
            setTimeout(() => { if ((+m.rd || 0) >= all) return; m.rd = Math.max(+m.rd || 0, Math.max(1, Math.ceil(all * (0.3 + Math.random() * 0.4)))); saveData(); upd(); }, 2000 + Math.random() * 3000);
            setTimeout(() => { m.rd = all; saveData(); upd(); }, 6000 + Math.random() * 5000);
        };
        const askReply = async (hint, quiet) => {
            if (manual()) return;
            if (isBlocked(c)) { draw(); return; }   // 1.4.0 黑名单：不再收到TA的消息
            const typing = el(!quiet && typingOn(c) ? `<div class="pp-typing">对方正在输入…</div>` : '<div class="pp-typing pp-typing-off"></div>'); body.appendChild(typing); scroller.scrollTop = scroller.scrollHeight;
            let r = null;
            try { r = await once('reply:' + c.id, () => genReply(c, hint)); if (r && r.length) rrSet(c, r); if (r && (r.length || r.call) && !c.group) setTimeout(() => maybeIncomingCall(c, !!r.call), 300); }
            catch (e) { toast(e.message); }
            typing.remove(); draw(); saveData();
            if (r && r.length) {
                if (!isMuted(c) && viewingChat(c.id)) ppSnd('recv', c);
                try { notifyMsgs(c, r); } catch (er) { /* ignore */ }
                if (r.some(x => atsMe(x, c))) toast('有人@你');
                if (r.some(x => x.k === 'pat' && !x.to)) { const av = body.querySelectorAll('.pp-msg.pp-r .pp-av'); const a = av[av.length - 1]; if (a) shakeAv(a); else navVib(); }
            }
        };
        const shakeAv = a => { a.classList.remove('pp-shake'); void a.offsetWidth; a.classList.add('pp-shake'); setTimeout(() => a.classList.remove('pp-shake'), 700); };
        const navVib = () => { try { navigator.vibrate && navigator.vibrate([20, 40, 20]); } catch (e) { /* ignore */ } };
        // 拍一拍：双击头像（两边都可以）
        let patT = 0, lastAv = null, lastAvT = 0;
        const doPat = (a, m) => {
            if (c.group && gIsMuted(c, GME)) { toast('你已被禁言'); return; }
            const to = m.me ? '@self' : (c.group ? m.from : c.name);
            const tm = phoneStamp(c);
            (c.log = c.log || []).push({ t: 'msg', me: true, from: '我', k: 'pat', to, tm, u: 1 });
            delete c.rr; c.last = to === '@self' ? '你拍了拍自己' : `你拍了拍「${dnName(to)}」`; c.time = tm; saveData(); draw();
            const i = c.log.length - 1; const nb = body.querySelectorAll(`.pp-msg.${m.me ? 'pp-r' : 'pp-l'} .pp-av`);
            // 抖动被拍的那个头像（找到最后一个同一人的）
            const all = [...body.querySelectorAll('.pp-msg[data-i]')].filter(e => { const x = c.log[+e.dataset.i]; return x && x.t === 'msg' && !!x.me === !!m.me && (m.me || !c.group || x.from === m.from); });
            const t = all.length && all[all.length - 1].querySelector('.pp-av'); if (t) shakeAv(t); else if (nb[0]) shakeAv(nb[nb.length - 1]);
            navVib(); void i;
            if (to === '@self' || manual()) return;
            clearTimeout(patT); patT = setTimeout(() => askReply('[拍一拍]', true), 1500);   // 1.3.9：TA按性格决定理不理（可能回 [无回应]）
        };
        body.addEventListener('click', e => {
            if (pg._sel) return;
            if (e.target.closest('.pp-unblk')) { setFlag('block', c, false); toast('已移出黑名单'); draw(); refreshTab(); return; }
            const re = e.target.closest('.pp-reedit');
            if (re) { const r0 = re.closest('[data-i]'); const x = r0 && c.log[+r0.dataset.i]; if (x && x.orig) { inp.value = x.orig.text || ''; inp.dispatchEvent(new Event('input')); try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (er) { /* ignore */ } } return; }
            const row = e.target.closest('.pp-msg[data-i]'); if (!row) return;
            const x = (c.log || [])[+row.dataset.i]; if (!x) return;
            const av = e.target.closest('.pp-av');
            if (av && row.contains(av)) {
                const now = Date.now();
                if (lastAv === row.dataset.i + (x.me ? 'r' : 'l') && now - lastAvT < 400) { lastAv = null; doPat(av, x); }
                else { lastAv = row.dataset.i + (x.me ? 'r' : 'l'); lastAvT = now; }
                return;
            }
            if (x.k === 'hb' && e.target.closest('.pp-hb')) return openHongbao(c, x, () => { if (pg.isConnected) draw(); refreshTab(); });
            if (x.k === 'tf' && e.target.closest('.pp-tf')) { const src = x.tfact ? (c.log || []).find(m => m.id === x.ref) : x; if (src) openTransfer(c, src, () => { if (pg.isConnected) draw(); refreshTab(); }); return; }
            if (x.k === 'loc' && e.target.closest('.pp-mloc')) return openLocMap(x);
        });
        pg._reedit = () => {};
        const upMute = () => {
            if (!c.group) return; const m = gIsMuted(c, GME);
            pg.classList.toggle('pp-gmuted', m); inp.disabled = m; inp.placeholder = m ? '你已被禁言' : '';
            if (m) pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on');
        };
        upMute();
        // 群聊 @：输入 @ 弹出成员列表（含「所有人」）
        let prevV = '';
        inp.addEventListener('input', e => {
            const v = inp.value, typedAt = c.group && (e.data === '@' || (v.length === prevV.length + 1 && v.charAt((inp.selectionStart || v.length) - 1) === '@'));
            prevV = v;
            if (!typedAt) return;
            const pos = inp.selectionStart != null ? inp.selectionStart : v.length;
            const ms = (c.members || []).filter(m => !(c.kicked || []).includes(m));
            const put = n => { const a = inp.value.slice(0, pos), b = inp.value.slice(pos); inp.value = a + n + ' ' + b; prevV = inp.value; const q = pos + n.length + 1; try { inp.focus(); inp.setSelectionRange(q, q); } catch (er) { /* ignore */ } };
            setTimeout(() => actionSheet([{ label: '所有人', fn: () => put('所有人') }, ...ms.map(m => ({ label: dnName(m), fn: () => put(m) }))]), 60);
        });
        // 1.4.4：回车 / 键盘换行键只换行，不发送；只有点发送按钮才发出去，对方也只在点了发送后才回复
        const sendBtn = pg.querySelector('.pp-ci-send');
        const fit = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 100) + 'px'; const has = !!inp.value.trim(); if (sendBtn.classList.contains('pp-ci-txt') !== has) { sendBtn.classList.toggle('pp-ci-txt', has); sendBtn.innerHTML = has ? '<span class="pp-ci-sendtx">发送</span>' : I.smile; sendBtn.setAttribute('aria-label', has ? '发送' : '表情'); } };
        inp.addEventListener('input', () => { fit(); syncReply(); });
        syncReply();
        const doSend = () => { const v = inp.value.replace(/^\s*\n+|\s+$/g, ''); if (!v.trim()) return; inp.value = ''; fit(); send({ k: 'text', text: v }); };
        const spanel = pg.querySelector('.pp-spanel'), gpanel = pg.querySelector('.pp-gpanel');
        const closeAll = () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); };
        const openP = cls => { const on = !pg.classList.contains(cls); closeAll(); if (on) { pg.classList.add(cls); inp.blur(); setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); } };
        pg.querySelector('.pp-ci-send').addEventListener('click', () => { if (inp.value.trim()) return doSend(); if (!spanel.firstChild) spanel.innerHTML = stickerPanelHTML(); openP('pp-stk-on'); });
        pg.querySelector('.pp-bx-smile').addEventListener('click', () => { if (!spanel.firstChild) spanel.innerHTML = stickerPanelHTML(); openP('pp-stk-on'); });
        pg.querySelector('.pp-bx-send').addEventListener('click', () => { if (inp.value.trim()) return doSend(); qc('.pp-ci-reply'); });
        spanel.addEventListener('click', e => { const b = e.target.closest('.pp-stk-i'); if (b) send({ k: 'sticker', n: +b.dataset.i, text: '表情包' }); });
        const drawGift = () => { gpanel.innerHTML = giftPanelHTML(); };
        gpanel.addEventListener('click', e => {
            if (e.target.closest('.pp-gf-coin')) return openBuyCoins(drawGift);
            const b = e.target.closest('.pp-gf-i'); if (!b) return;
            const g = GIFTS[+b.dataset.i];
            const add = g.p * 5;
            // 1.4.4：点礼物直接送给对方，不再每次弹确认框
            if (D.coins < g.p) { toast('金币余额不足'); return openBuyCoins(drawGift); }
            D.coins -= g.p; if (c.group) { saveData(); } else { bumpIntim(c.id, 'gift', add); if (!(manual() && asThem)) recordGift(c.id, +b.dataset.i); } drawGift(); closeAll();
            toast(`已送出${g.n}${c.group ? '' : '，亲密度+' + add}`, true);
            send({ k: 'gift', n: +b.dataset.i, price: g.p, text: g.n, words: '' });
        });
        scroller.addEventListener('click', () => { if (pg.classList.contains('pp-gift-on') || pg.classList.contains('pp-stk-on')) closeAll(); });
        pg.querySelector('.pp-ci-v').addEventListener('click', () => { const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a; inp.value = inp.value.slice(0, a) + '（' + inp.value.slice(a, b) + '）' + inp.value.slice(b); inp.focus(); const c = a + 1 + (b - a); inp.setSelectionRange(c, c); inp.dispatchEvent(new Event('input')); });
        pg.querySelector('.pp-ci-gift').addEventListener('click', () => { drawGift(); openP('pp-gift-on'); });
        // 加号面板
        const panel = pg.querySelector('.pp-cpanel');
        let pidx = 0;
        const P = [
            [['照片', I.photo, 'img'], ['红包', I.redpack, 'hb'], ['转账', I.transfer, 'tf'], ['位置', I.location, 'loc'], ['添加日期', I.calendar, 'date'], ['小剧场', I.theater, 'more'], ['发布香香饭', I.bowl, 'post'], ['快速截图', I.shot, 'shot']],
            [['重回', I.refresh, 'rr'], ['快速录屏', I.rec, 'rec'], ['字体大小', I.font, 'font'], ['头像显示', I.avatarShow, 'av'], ['语音通话', I.call, 'call'], ['共同相册', I.photo, 'album']],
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
            else if (k === 'hb') {
                const r = await dialog({ title: '发红包', text: `零钱余额 ¥${yuan(walOf().bal)}`, fields: [{ k: 'a', ph: '金额（选填，不填随机，如 6.66）' }, { k: 'v', ph: '恭喜发财，大吉大利' }], ok: '塞进红包' }); if (!r) return;
                const item = { k: 'hb', text: r.v || '恭喜发财，大吉大利', id: uid() };
                const f = fen(r.a) || fen(hbAmt(item)); item.amount = yuan(f);
                if (payMe()) { if (!(await walEnsure(f))) return; walAdd(-f, c.group ? `发红包到群「${c.name}」` : `发红包给${dn(c)}`, null, 'hb:' + item.id); }
                send(item);
            }
            else if (k === 'tf') {
                const r = await dialog({ title: '转账', text: `零钱余额 ¥${yuan(walOf().bal)}`, fields: [{ k: 'a', ph: '金额' }, { k: 'n', ph: '备注（选填）' }], ok: '转账' }); if (!r || !r.a) return;
                const f = fen(r.a); if (!f) { toast('请输入金额'); return; }
                const item = { k: 'tf', amount: r.a.replace(/[^\d.]/g, '') || '0', text: r.n, id: uid() };
                if (payMe()) { if (!(await walEnsure(f))) return; walAdd(-f, c.group ? `转账到群「${c.name}」` : `转账给${dn(c)}`, null, 'tf:' + item.id); }
                send(item);
            }
            else if (k === 'loc') { const r = await dialog({ title: '发送位置', fields: [{ k: 'v', ph: '地点名称' }], ok: '发送' }); if (r && r.v) send({ k: 'loc', text: r.v }); }
            else if (k === 'date') { const r = await dialog({ title: '添加日期', fields: [{ k: 'v', ph: '如：第二天 早上8:30', val: nowHM() }], ok: '添加' }); if (r && r.v) { (c.log = c.log || []).push({ t: 'time', text: r.v }); delete c.rr; saveData(); draw(); } }
            else if (k === 'rr') { pg.classList.remove('pp-panel-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); pg._reroll && pg._reroll(); }
            else if (k === 'more') regen(true);
            else if (k === 'post') { toast('正在把这段聊天改写成香香饭…'); try { const p = await once('post', () => genPost(`以「${c.name}」${c.group ? '这个群' : ''}和${ownerName()}的这段聊天为素材：\n${logToText((c.log || []).slice(-30), ownerName(), c.name)}`)); if (p) { toast('发布成功', true); openPost(p); } } catch (er) { toast(er.message); } }
            else if (k === 'shot' || k === 'rec') toast('请使用手机自带的截图 / 录屏');
            else if (k === 'font') { D.fontBig = !D.fontBig; saveData(); pg.querySelector('.pp-chat-body').classList.toggle('pp-big', D.fontBig); toast(D.fontBig ? '已切换为大字体' : '已切换为标准字体'); }
            else if (k === 'call') { if (c.group) { toast('群聊暂不支持语音通话'); return; } closeAll(); if (!openCall(c, 'out')) toast('正在通话中'); }
            else if (k === 'album') { if (c.group) { toast('群聊没有共同相册'); return; } closeAll(); openAlbum(personById(c.id) || c); }
            else if (k === 'av') { D.showMyAvatar = !D.showMyAvatar; saveData(); draw(); toast(D.showMyAvatar ? '已显示我的头像' : '已隐藏我的头像'); }
        });
        pg.querySelector('.pp-cplus').addEventListener('click', () => { pg.classList.remove('pp-stk-on', 'pp-gift-on'); const on = pg.classList.toggle('pp-panel-on'); pg.querySelector('.pp-cplus').classList.toggle('pp-rot', on); if (on) setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); });
        inp.addEventListener('focus', () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); });
    });
}
