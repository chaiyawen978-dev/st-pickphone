/* ---------------- 聊天页扩展：重回 / 编辑 / 多选导出长图 ---------------- */
const jclone = o => JSON.parse(JSON.stringify(o));
// 重回：c.rr = { at: 这批回复在 log 里的起点, vers: [[消息…], …], i: 当前版本 }
function rrOk(c) {
    const r = c && c.rr; const log = (c && c.log) || [];
    if (!r || !Array.isArray(r.vers) || !r.vers.length || !(r.at > 0) || r.at >= log.length) return false;
    return log.slice(r.at).every(x => x.t === 'msg' && !x.me);
}
// 1.4.3 「重新生成聊天记录」能换掉的部分：最后一批自动生成的记录（每次生成一批，g = 批次号）的起点；
// 最后面是你发的消息 / 对方的回复 / 带入的剧情等（没有 g）就返回 -1，不覆盖。
// 没有标记的旧记录：整段里你一条都没发过（全是自动生成的）才能整段换，否则 -1
function regenFrom(c) {
    const log = c.log || []; if (!log.length) return 0;
    if (log.some(x => x.g)) {
        const last = log[log.length - 1].g; if (!last) return -1;
        let i = log.length; while (i > 0 && log[i - 1].g === last) i--;
        return log.slice(i).some(x => x.t === 'msg') ? i : -1;
    }
    if (personEdit(c).kind === 'manual') return -1;
    const mine = log.some(x => x.t === 'msg' && (x.u || x.st || x.hi || x.k === 'gift' || x.k === 'call' || (x.me && TAGK.indexOf(x.k) >= 0)));
    return mine ? -1 : 0;
}
function rrSet(c, batch) { c.rr = { at: c.log.length - batch.length, vers: [jclone(batch)], i: 0 }; }
function chatLast(c) {
    const m = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    if (m) c.last = (c.group && !m.me ? m.from + '：' : '') + previewOf(m);
}
function rrGo(c, i) {
    const r = c.rr; if (!rrOk(c)) return;
    r.vers[r.i] = jclone(c.log.slice(r.at));
    r.i = clamp(i, 0, r.vers.length - 1);
    c.log = c.log.slice(0, r.at).concat(jclone(r.vers[r.i]));
    chatLast(c); saveData();
}
function rrBarHTML(c) {
    return ''; // 重回已移到加号面板
    if (!rrOk(c)) return '';
    const r = c.rr, n = r.vers.length;
    return `<div class="pp-rr">${n > 1 ? `<button type="button" class="pp-rr-p" ${r.i ? '' : 'disabled'} aria-label="上一版">‹</button><span>${r.i + 1}/${n}</span><button type="button" class="pp-rr-n" ${r.i < n - 1 ? '' : 'disabled'} aria-label="下一版">›</button><i></i>` : ''}<button type="button" class="pp-rr-go">${I.refresh}<span>重回</span></button></div>`;
}

/* 绑定：长按菜单、多选、重回控件。h = { draw, body, scroller } */
function bindChatX(pg, c, h) {
    const { body, scroller } = h;
    const reroll = () => once('reply:' + c.id, async () => {
        if (!rrOk(c)) return;
        const r = c.rr; r.vers[r.i] = jclone(c.log.slice(r.at));
        if (busy.has('chat:' + c.id)) { toast('正在生成聊天记录，等生成完再重回'); return; }   // 1.8.8
        const keep = c.log; const tmp = c.log = c.log.slice(0, r.at), n0 = tmp.length; h.draw();
        const typing = el(typingOn(c) ? `<div class="pp-typing">对方正在输入…</div>` : '<div class="pp-typing pp-typing-off"></div>'); body.appendChild(typing); scroller.scrollTop = scroller.scrollHeight;
        try {
            const out = await genReply(c, '');   // genReply 里已经按剧情时间盖好时间（可能插了新的时间条）
            if (!out.length) throw new Error('对方这次没有回应，保留原来的回复');
            if (out.skipped && out.skipped.length) toast(`有消息的说话人写成了「${out.skipped.join('、')}」，不是对方，没有显示`);
            r.at = c.log.length - out.length;
            r.vers.push(jclone(out)); r.i = r.vers.length - 1; c.rr = r;
        } catch (e) { toast(e.message); if (c.log === tmp) c.log = keep.concat(tmp.slice(n0)); c.rr = r; chatLast(c); }   // 1.8.8 失败恢复原来的回复，生成期间新发的消息也保留
        typing.remove(); saveData(); h.draw(); refreshTab();
    });
    pg._reroll = () => { if (!rrOk(c)) { toast('对方回复后才能重回'); return; } reroll(); };
    // 长按（约 450ms，手指移动就取消）：触屏用 touch 事件，鼠标用 pointer
    let lpT = 0, lpXY = null, lpFired = false, lpTouch = 0;
    const target = e => e.target.closest && e.target.closest('.pp-chat-inner [data-i]');
    const cancel = () => { clearTimeout(lpT); lpT = 0; };
    const arm = (t, x, y) => { lpFired = false; cancel(); if (pg._sel || !t) return; lpXY = [x, y]; lpT = setTimeout(() => { lpT = 0; lpFired = true; try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } msgMenu(+t.dataset.i); }, 450); };
    const moved = (x, y) => { if (lpT && lpXY && Math.abs(x - lpXY[0]) + Math.abs(y - lpXY[1]) > 10) cancel(); };
    scroller.addEventListener('touchstart', e => { lpTouch = Date.now(); if (e.touches.length !== 1) return cancel(); const p = e.touches[0]; arm(target(e), p.clientX, p.clientY); }, { passive: true });
    scroller.addEventListener('touchmove', e => { const p = e.touches[0]; if (p) moved(p.clientX, p.clientY); }, { passive: true });
    scroller.addEventListener('touchend', e => { cancel(); if (lpFired && e.cancelable) e.preventDefault(); }, { passive: false });
    scroller.addEventListener('touchcancel', cancel, { passive: true });
    scroller.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || Date.now() - lpTouch < 800) return; arm(target(e), e.clientX, e.clientY); });
    scroller.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') moved(e.clientX, e.clientY); });
    ['pointerup', 'pointerleave'].forEach(t => scroller.addEventListener(t, e => { if (e.pointerType !== 'touch') cancel(); }));
    scroller.addEventListener('scroll', cancel, { passive: true });
    scroller.addEventListener('contextmenu', e => { const t = target(e); if (!t) return; e.preventDefault(); cancel(); if (!pg._sel && !lpFired) { lpFired = true; msgMenu(+t.dataset.i); } });
    scroller.addEventListener('click', e => {
        if (lpFired) { lpFired = false; e.stopPropagation(); return; }
        const rb = e.target.closest('.pp-rr button');
        if (rb && !rb.disabled) {
            if (rb.classList.contains('pp-rr-go')) reroll();
            else { rrGo(c, c.rr.i + (rb.classList.contains('pp-rr-n') ? 1 : -1)); h.draw(); refreshTab(); }
            return;
        }
        if (pg._sel) { const t = target(e); if (t) pick(+t.dataset.i); }
    }, true);
    function msgMenu(i) {
        const x = (c.log || [])[i]; if (!x) return;
        const items = [];
        const bubble = x.t === 'msg' && !isEvt(x);
        if (bubble && pg._quote) items.push({ label: '引用', fn: () => pg._quote(i) });
        if (bubble && x.k !== 'sticker' && x.k !== 'gift') items.push({ label: '复制', fn: () => copyText(x.k === 'tf' ? '¥' + x.amount + (x.text ? ' ' + x.text : '') : (x.text || previewOf(x))) });
        if (bubble && !x.tfact) items.push({ label: '转发', fn: () => openForward(x, c) });
        if (bubble) items.push(...ppMsgExtra(x, c, () => h.draw()));   // 1.6.0 翻译 / 朗读 / 收藏
        if (bubble) {
            const pinned = (c.pins || []).indexOf(x.id) >= 0 && !!x.id;
            items.push({ label: pinned ? '取消置顶' : '置顶', fn: () => { const id = msgId(x); c.pins = (c.pins || []).filter(v => v !== id); if (!pinned) c.pins.unshift(id); saveData(); if (pg._pins) pg._pins(); toast(pinned ? '已取消置顶' : '已置顶'); h.draw(); } });
        }
        if (bubble && x.me && !x.tfact && !(x.k === 'hb' && x.open) && !(x.k === 'tf' && x.st)) items.push({ label: '撤回', fn: () => {
            const o = jclone(x); delete o.orig; x.orig = o; msgId(x);
            ['text', 'tr', 'amount', 'n', 'price', 'words', 'sec', 'quote', 'fwd', 'u', 'rd'].forEach(k => delete x[k]); x.k = 'recall';
            c.pins = (c.pins || []).filter(v => v !== x.id);
            delete c.rr; chatLast(c); saveData(); h.draw(); refreshTab();
        } });
        if (x.k !== 'recall' && x.k !== 'call' && !isEvt(x) && !x.tfact) items.push({ label: '编辑', fn: () => editMsg(i) });
        if (rrOk(c) && i >= c.rr.at) {
            items.push({ label: '重回（重新生成这批回复）', fn: reroll });
            const r = c.rr, n = r.vers.length;
            if (r.i > 0) items.push({ label: `上一版（${r.i}/${n}）`, fn: () => { rrGo(c, r.i - 1); h.draw(); refreshTab(); } });
            if (r.i < n - 1) items.push({ label: `下一版（${r.i + 2}/${n}）`, fn: () => { rrGo(c, r.i + 1); h.draw(); refreshTab(); } });
        }
        items.push({ label: '多选 · 导出长图', fn: () => selMode(i) });
        actionSheet(items);
    }
    async function editMsg(i) {
        const x = c.log[i]; if (!x || x.t === 'sys') return;
        if (x.t === 'time') {
            const r = await dialog({ title: '编辑时间', fields: [{ k: 'v', label: '显示的时间', val: x.text }], ok: '保存' });
            if (r && r.v) { x.text = r.v; saveData(); h.draw(); }
            return;
        }
        const shown = stampTimes(c.log)[i].tm || '';
        const hasText = !['sticker', 'gift'].includes(x.k);
        const fields = [];
        if (hasText) fields.push({ k: 'text', label: { tf: '转账备注', img: '图片内容', voice: '语音转文字', hb: '红包祝福语', loc: '地点' }[x.k] || '消息内容', val: x.text || '', type: x.k === 'text' || !x.k ? 'textarea' : '' });
        if (x.k === 'tf') fields.push({ k: 'amount', label: '金额', val: x.amount || '' });
        if (x.tr) fields.push({ k: 'tr', label: '中文翻译', val: x.tr, type: 'textarea' });
        fields.push({ k: 'tm', label: '显示时间', ph: '如 21:30，留空自动', val: shown });
        const r = await dialog({ title: '编辑消息', fields, ok: '保存' });
        if (!r) return;
        if (hasText) { if (!r.text && (x.k === 'text' || !x.k)) return toast('内容不能为空'); x.text = r.text; }
        if (x.k === 'tf') x.amount = (r.amount || '').replace(/[^\d.]/g, '') || x.amount;
        if (x.tr) { if (r.tr && r.tr.trim()) x.tr = r.tr.trim(); else { delete x.tr; delete x.trHide; } }
        if (r.tm) x.tm = r.tm; else delete x.tm;
        chatLast(c); saveData(); h.draw(); refreshTab(); toast('已保存');
    }
    // 多选：只能选一段连续的消息
    const selbar = pg.querySelector('.pp-selbar');
    function selMode(i) { pg._sel = { a: i, b: i }; pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.classList.add('pp-selmode'); h.draw(); upBar(); }
    function selExit() { pg._sel = null; pg.classList.remove('pp-selmode'); h.draw(); }
    function pick(i) {
        const s = pg._sel;
        if (!s) return;
        if (s.a < 0) { s.a = s.b = i; }
        else if (i < s.a) s.a = i; else if (i > s.b) s.b = i;
        else if (i === s.a) s.a++; else if (i === s.b) s.b--; else s.b = i;
        if (s.a > s.b) s.a = s.b = -1;
        h.draw(); upBar();
    }
    function upBar() { const s = pg._sel; const n = s && s.a >= 0 ? (c.log || []).slice(s.a, s.b + 1).filter(x => x.t === 'msg').length : 0; selbar.querySelector('.pp-sb-n').textContent = n ? `已选 ${n} 条` : '点消息选择一段'; selbar.querySelector('.pp-sb-go').disabled = !n; }
    selbar.querySelector('.pp-sb-x').addEventListener('click', selExit);
    selbar.querySelector('.pp-sb-go').addEventListener('click', async e => {
        const s = pg._sel; if (!s || s.a < 0) return;
        const b = e.currentTarget; b.disabled = true; b.textContent = '生成中…';
        try { await exportLongImage(c, stampTimes(c.log).slice(s.a, s.b + 1)); toast('长图已导出', true); selExit(); }
        catch (er) { console.warn('[捡手机]', er); toast('导出失败：' + er.message); }
        b.disabled = false; b.textContent = '导出长图';
    });
    pg._selExit = selExit;
}
function markMsg(html, i, sel) {
    const on = sel && sel.a >= 0 && i >= sel.a && i <= sel.b;
    return html.replace(/^<div class="/, `<div data-i="${i}" class="${on ? 'pp-pick ' : ''}`);
}

/* ---------------- 长图：用 canvas 画出聊天界面 ---------------- */
const LI_FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';
function loadImg(src) {
    return new Promise(res => {
        if (!src) return res(null);
        const im = new Image(); let done = false;
        const fin = v => { if (!done) { done = true; res(v); } };
        im.onload = () => fin(im.naturalWidth ? im : null); im.onerror = () => fin(null);
        setTimeout(() => fin(null), 6000);
        im.src = src;
    });
}
function avSrc(p) { p = p || {}; return p.owner ? ownerAvatar() : p.isUser ? (curUser().avatar || '') : (p.avatar || ''); }
function rrect(g, x, y, w, h, r) {
    const [a, b, cc, d] = Array.isArray(r) ? r : [r, r, r, r];
    g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + w - b, y); g.quadraticCurveTo(x + w, y, x + w, y + b); g.lineTo(x + w, y + h - cc); g.quadraticCurveTo(x + w, y + h, x + w - cc, y + h); g.lineTo(x + d, y + h); g.quadraticCurveTo(x, y + h, x, y + h - d); g.lineTo(x, y + a); g.quadraticCurveTo(x, y, x + a, y); g.closePath();
}
function wrapText(g, text, maxW) {
    const out = [];
    String(text || '').split('\n').forEach(par => {
        let line = '';
        for (const ch of Array.from(par)) {
            if (line && g.measureText(line + ch).width > maxW) { out.push(line); line = ch.trim() ? ch : ''; }
            else line += ch;
        }
        out.push(line);
    });
    return out;
}
async function exportLongImage(c, items) {
    const W = 390;
    const personOf = x => x.me ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c);
    // 预载图片
    const srcs = new Set();
    items.forEach(x => { if (x.t === 'msg') { const s = avSrc(personOf(x)); if (s) srcs.add(s); } });
    const imgs = {}; await Promise.all([...srcs].map(async s => { imgs[s] = await loadImg(s); }));
    const stk = items.some(x => x.k === 'sticker') ? await loadImg(PP_BASE + 'assets/stickers.webp') : null;
    const gft = items.some(x => x.k === 'gift') ? await loadImg(PP_BASE + 'assets/gifts.webp') : null;
    const bgStr = String(D.chatBg || '');
    const bgImg = /^url\(/.test(bgStr) ? await loadImg(bgStr.replace(/^url\(["']?|["']?\)$/g, '')) : null;
    const title = c.group ? `${c.name}(${(c.members || []).length + 1})` : dn(c);
    const myAv = !!D.showMyAvatar;
    const big = !!D.fontBig;
    const F = (sz, w) => `${w || 400} ${sz}px ${LI_FONT}`;

    const paint = (g, real) => {
        let y = 52 + 8;
        const avatar = (p, x0, y0) => {
            if (!real) return;
            const im = imgs[avSrc(p)];
            g.save(); rrect(g, x0, y0, 38, 38, 14.4); g.clip();
            if (im) { const s = Math.min(im.naturalWidth, im.naturalHeight); g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x0, y0, 38, 38); }
            else { g.fillStyle = colorOf(p.name || '?'); g.fillRect(x0, y0, 38, 38); g.fillStyle = '#fff'; g.font = F(16, 600); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(initialOf(p.name), x0 + 19, y0 + 20); g.textAlign = 'left'; }
            g.restore();
        };
        const pill = (txt) => {
            g.font = F(12); const tw = Math.min(W * 0.8 - 20, g.measureText(txt).width); const pw = tw + 20, ph = 20;
            y += 10;
            if (real) { g.fillStyle = 'rgba(120,134,150,.4)'; rrect(g, (W - pw) / 2, y, pw, ph, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(txt, W / 2, y + ph / 2 + .5, tw); g.textAlign = 'left'; }
            y += ph + 12;
        };
        for (const x of items) {
            if (x.t === 'time' || x.t === 'sys') { pill(String(x.text || '')); continue; }
            if (x.k === 'recall') { pill(`${x.me ? '你' : (c.group ? dnName(x.from) : '对方')}撤回了一条消息`); continue; }
            if (x.k === 'pat') { pill(patText(x, c)); continue; }
            if (x.k === 'hbget') { pill(hbgetText(x, c)); continue; }
            const p = personOf(x);
            const showAv = !x.me || myAv;
            const name = x.me ? (showAv ? ownerName() : '') : (c.group ? dnName(x.from) : dn(c));
            const right = !!x.me;
            const colX = showAv ? (right ? W - 15 - 38 - 9 : 15 + 38 + 9) : (right ? W - 17 : 15);
            const maxW = 360 - 92;
            const y0 = y;
            let cy = y;
            if (name) {
                if (real) { g.font = F(12.5); g.fillStyle = 'rgba(40,50,60,.72)'; g.textBaseline = 'top'; g.textAlign = right ? 'right' : 'left'; g.fillText(name, colX, cy + 2, maxW); g.textAlign = 'left'; }
                cy += 2 + 15 + 9;
            } else cy += 2;
            // 主体
            let bw = 0, bh = 0;
            const bx = w => right ? colX - w : colX;
            const fs = big ? 17.5 : 15;
            const drawBubble = (txt, bg) => {
                g.font = F(fs); const lines = wrapText(g, txt, maxW - 20); const lh = fs * 1.3;
                bw = Math.min(maxW, Math.max(...lines.map(l => g.measureText(l).width)) + 20); bh = Math.max(36, lines.length * lh + 16);
                if (!real) return;
                const X = bx(bw);
                g.fillStyle = bg; rrect(g, X, cy, bw, bh, right ? [18, 6, 18, 18] : [6, 18, 18, 18]); g.fill();
                g.beginPath(); if (right) { g.moveTo(X + bw + 3, cy - 4); g.lineTo(X + bw - 8, cy + 1); g.lineTo(X + bw - 8, cy + 6); g.lineTo(X + bw, cy + 6); } else { g.moveTo(X - 2, cy - 4); g.lineTo(X + 9, cy + 1); g.lineTo(X + 9, cy + 6); g.lineTo(X + 1, cy + 6); } g.closePath(); g.fill();
                g.fillStyle = '#222'; g.textBaseline = 'middle';
                const top = cy + (bh - lines.length * lh) / 2;
                lines.forEach((l, k) => g.fillText(l, X + 10, top + lh * k + lh / 2 + .5));
            };
            const k = x.k || 'text';
            if (k === 'sticker') {
                bw = bh = 120;
                if (real && stk) { const n = ((x.n != null ? x.n : hash(x.text || 'x')) % STK_N + STK_N) % STK_N; const cw = stk.naturalWidth / STK_C, ch = stk.naturalHeight / STK_R; g.drawImage(stk, (n % STK_C) * cw, Math.floor(n / STK_C) * ch, cw, ch, bx(120), cy, 120, 120); }
            } else if (k === 'img') {
                bw = 150; bh = 112;
                if (real) { const X = bx(bw); const gr = g.createLinearGradient(X, cy, X + bw, cy + bh); gr.addColorStop(0, '#e9eef3'); gr.addColorStop(1, '#d4dde6'); g.fillStyle = gr; rrect(g, X, cy, bw, bh, 12); g.fill(); g.fillStyle = '#7a8796'; g.font = F(12); g.textBaseline = 'top'; g.fillText('[图片]', X + 10, cy + 10); wrapText(g, x.text || '图片', 130).slice(0, 4).forEach((l, j) => g.fillText(l, X + 10, cy + 30 + j * 17)); }
            } else if (k === 'voice') {
                const vw = Math.min(210, 76 + (x.sec || 5) * 4);
                bw = vw; bh = 36;
                if (real) { const X = bx(vw); g.fillStyle = right ? '#fbe54f' : '#fff'; rrect(g, X, cy, vw, 36, right ? [18, 6, 18, 18] : [6, 18, 18, 18]); g.fill(); g.fillStyle = '#222'; g.font = F(15); g.textBaseline = 'middle'; const t = `${x.sec || 5}''`; if (right) { g.textAlign = 'right'; g.fillText('))) ', X + vw - 10, cy + 18); g.fillText(t, X + vw - 36, cy + 18); g.textAlign = 'left'; } else { g.fillText('((( ', X + 10, cy + 18); g.fillText(t, X + 36, cy + 18); } }
                if (x.text) { g.font = F(13); const ls = wrapText(g, x.text, maxW - 20); const tw = Math.min(maxW, Math.max(...ls.map(l => g.measureText(l).width)) + 20), th = ls.length * 19.5 + 12; if (real) { const X = bx(tw); g.fillStyle = 'rgba(255,255,255,.7)'; rrect(g, X, cy + 41, tw, th, 10); g.fill(); g.fillStyle = '#555'; g.textBaseline = 'middle'; ls.forEach((l, j) => g.fillText(l, X + 10, cy + 41 + 6 + j * 19.5 + 10)); } bh = 41 + th; bw = Math.max(bw, tw); }
            } else if (k === 'hb' || k === 'tf') {
                bw = 218; bh = 82;
                if (real) {
                    const X = bx(bw); g.fillStyle = '#f79e3d'; rrect(g, X, cy, bw, bh, 10); g.fill();
                    if (k === 'hb') { g.fillStyle = '#f15a3b'; rrect(g, X + 12, cy + 12, 30, 36, 4); g.fill(); g.fillStyle = '#fcd26b'; g.beginPath(); g.arc(X + 27, cy + 30, 5.5, 0, 7); g.fill(); }
                    else { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X + 29, cy + 30, 16, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = F(15, 700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¥', X + 29, cy + 31); g.textAlign = 'left'; }
                    g.fillStyle = '#fff'; g.textBaseline = 'middle';
                    if (k === 'hb') { g.font = F(15, 500); g.fillText(x.text || '恭喜发财，大吉大利', X + 52, cy + 30, 155); }
                    else { g.font = F(15, 500); g.fillText('¥' + (x.amount || '0'), X + 56, cy + (x.text ? 22 : 30), 150); if (x.text) { g.font = F(12); g.fillText(x.text, X + 56, cy + 40, 150); } }
                    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X, cy + 60, bw, 1); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(11); g.fillText(k === 'hb' ? '红包' : '转账', X + 12, cy + 71);
                }
            } else if (k === 'loc') {
                bw = 210; bh = 104;
                if (real) { const X = bx(bw); g.save(); rrect(g, X, cy, bw, bh, 12); g.clip(); g.fillStyle = '#fff'; g.fillRect(X, cy, bw, bh); g.fillStyle = '#eaf0f1'; g.fillRect(X, cy + 34, bw, 70); g.restore(); g.fillStyle = '#222'; g.font = F(14, 600); g.textBaseline = 'middle'; g.fillText(x.text || '位置', X + 12, cy + 18, bw - 24); g.fillStyle = '#e75a4a'; g.beginPath(); g.arc(X + bw / 2, cy + 64, 7, 0, 7); g.fill(); }
            } else if (k === 'gift') {
                g.font = F(15, 600); const t1 = g.measureText(x.text || '').width; g.font = F(11.5); const sub = `${x.me ? '送出' : '收到'}礼物 · ${x.price || 0}金币`; const t2 = g.measureText(sub).width;
                g.font = F(13); const wl = x.words ? wrapText(g, x.words, 150) : [];
                bw = Math.min(maxW, 10 + 46 + 10 + Math.max(t1, t2, ...wl.map(l => g.measureText(l).width)) + 14); bh = Math.max(66, 20 + 20 + 16 + wl.length * 18);
                if (real) { const X = bx(bw); g.fillStyle = '#fff'; rrect(g, X, cy, bw, bh, 14); g.fill(); if (gft) { const n = x.n || 0; const cw = gft.naturalWidth / 8, ch = gft.naturalHeight / 12; g.drawImage(gft, (n % 8) * cw, Math.floor(n / 8) * ch, cw, ch, X + 10, cy + (bh - 46) / 2, 46, 46); } g.textBaseline = 'top'; g.fillStyle = '#222'; g.font = F(15, 600); g.fillText(x.text || '', X + 66, cy + 10); g.fillStyle = '#999'; g.font = F(11.5); g.fillText(sub, X + 66, cy + 31); g.fillStyle = '#444'; g.font = F(13); wl.forEach((l, j) => g.fillText(l, X + 66, cy + 50 + j * 18)); }
            } else drawBubble(k === 'call' ? '📞 ' + callLabel(x) : (x.text || ''), right ? '#fbe54f' : '#fff');
            // 时间
            if (x.tm && real) { g.font = F(10); g.fillStyle = 'rgba(40,50,60,.5)'; g.textBaseline = 'alphabetic'; g.textAlign = right ? 'right' : 'left'; g.fillText(x.tm, right ? bx(bw) - 6 : colX + bw + 6, cy + bh - 1); g.textAlign = 'left'; }
            if (showAv) avatar(p, right ? W - 15 - 38 : 15, y0);
            y = Math.max(cy + bh, showAv ? y0 + 38 : 0) + 13;
        }
        return y + 10;
    };
    const m = document.createElement('canvas').getContext('2d');
    const H = Math.ceil(paint(m, false));
    const sc = Math.max(1, Math.min(2, 30000 / H));
    const cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
    const g = cv.getContext('2d'); g.scale(sc, sc);
    // 背景
    if (bgImg) { const r = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight); g.drawImage(bgImg, (W - bgImg.naturalWidth * r) / 2, 0, bgImg.naturalWidth * r, bgImg.naturalHeight * r); }
    else {
        const cols = bgStr.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || ['#b2c3d3'];
        if (cols.length > 1 && /gradient/.test(bgStr)) { const gr = g.createLinearGradient(0, 0, 0, Math.min(H, 844)); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); g.fillStyle = gr; } else g.fillStyle = cols[0];
        g.fillRect(0, 0, W, H);
        if (cols.length > 1 && H > 844) { g.fillStyle = cols[cols.length - 1]; g.fillRect(0, 844, W, H - 844); }
    }
    // 顶栏
    g.strokeStyle = '#222'; g.lineWidth = 1.7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(26, 16); g.lineTo(18, 26); g.lineTo(26, 36); g.stroke();
    g.fillStyle = '#222'; g.font = F(17, 600); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, W / 2, 26, W - 140);
    g.fillStyle = 'rgba(40,50,60,.45)'; g.font = F(11); 
    paint(g, true);
    let blob;
    try { blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('图片太大')), 'image/png')); }
    catch (e) { throw new Error(/secur|taint/i.test(e.message) ? '头像图片跨域，无法导出' : e.message); }
    const a = document.createElement('a'); const url = URL.createObjectURL(blob);
    a.href = url; a.download = `${String(c.name || '聊天').replace(/[\\/:*?"<>|]/g, '')}-聊天记录.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return blob;
}
