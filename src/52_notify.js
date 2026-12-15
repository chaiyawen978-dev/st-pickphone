/* ---------------- 1.4.0 通知栏下拉 / 黑名单 / 消息免打扰 / 特别关心 ---------------- */
// 都存在当前手机（账号）的数据里：D.block / D.dnd / D.care = { 联系人id: 设置的时间 }
function flagMap(k) { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; return D[k]; }
function isBlocked(c) { return !!(c && D && !c.group && (D.block || {})[c.id]); }
function isMuted(c) { return !!(c && D && (D.dnd || {})[c.id]); }
function isCare(c) { return !!(c && D && !c.group && (D.care || {})[c.id]); }
function setFlag(k, c, on) { if (!c || !c.id) return; const o = flagMap(k); if (on) o[c.id] = Date.now(); else delete o[c.id]; saveData(); }
// 聊天列表名字后面的小标记
function chatMarks(c) {
    let h = '';
    if (isCare(c)) h += '<i class="pp-mk pp-mk-care" title="特别关心">★</i>';
    if (typeof bdayToday === 'function' && !c.group && bdayToday(c.id)) h += '<i class="pp-mk pp-mk-bd" title="今天生日">🎂</i>';
    if (isBlocked(c)) h += '<i class="pp-mk pp-mk-blk" title="已加入黑名单">已屏蔽</i>';
    if (isMuted(c)) h += `<i class="pp-mk pp-mk-dnd" title="消息免打扰">${BELL_OFF}</i>`;
    return h;
}
const BELL_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5h12l-1.6-2.2V10a4.4 4.4 0 0 0-8.8 0v4.3z"/><path d="M10.3 19a1.9 1.9 0 0 0 3.4 0"/><path d="M4 4l16 16"/></svg>';
const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5h12l-1.6-2.2V10a4.4 4.4 0 0 0-8.8 0v4.3z"/><path d="M10.3 19a1.9 1.9 0 0 0 3.4 0"/></svg>';

/* 通知记录（下拉通知栏里显示） */
function notifsOf() { if (!Array.isArray(D.notifs)) D.notifs = []; return D.notifs; }
// 现在是不是正看着这个聊天（看着就不弹横幅）
function viewingChat(id) {
    if (!root || root.classList.contains('pp-hidden') || !stack.length) return false;
    const top = stack[stack.length - 1]; return !!(top && top.el._chatId === id) && !root.querySelector('.pp-shade.pp-in');
}
// o: { cid, kind: 'msg' | 'call' | 'bday', title, text, care, mute, avp }
function ppNotify(o) {
    if (!D) return null;
    // 1.5.4 这个聊天关了通知栏：不进通知栏（横幅照常）
    if (o.cid && (o.kind === 'msg' || o.kind === 'call') && chatShadeOff(o.cid)) {
        const n0 = { id: uid(), cid: o.cid, kind: o.kind || 'msg', title: String(o.title || ''), text: clip(String(o.text || ''), 80), n: o.n || 1, at: Date.now(), tm: nowHM(), care: !!o.care, mute: !!o.mute };
        if (!n0.mute && !viewingChat(n0.cid) && o.banner !== false) headsUp(n0, o.sound !== false);
        return n0;
    }
    let n = { id: uid(), cid: o.cid || '', kind: o.kind || 'msg', title: String(o.title || ''), text: clip(String(o.text || ''), 80), n: o.n || 1, at: Date.now(), tm: nowHM(), care: !!o.care, mute: !!o.mute };
    const L = notifsOf();
    // 1.4.4 设置里开了「合并显示」：同一个人连着发的并到最上面那条里
    const top = L[0];
    if (o.merge && top && top.kind === 'msg' && n.kind === 'msg' && top.cid && top.cid === n.cid) { top.n = (top.n || 1) + n.n; top.text = n.text; top.tm = n.tm; top.at = n.at; top.mute = n.mute; top.care = n.care; n = top; }
    else { L.unshift(n); if (L.length > 60) L.length = 60; }
    if (!n.mute) D.notifNew = true;
    saveData(); shadeDot();
    if (!n.mute && !(n.cid && viewingChat(n.cid)) && o.banner !== false) headsUp(n, o.sound !== false);
    return n;
}
// 收到一批消息：拉黑的不记、免打扰的只记不响、特别关心单独提示
function notifyMsgs(c, log) {
    if (!c || !log || !log.length || isBlocked(c)) return;
    const tx = l => (c.group ? dnName(l.from) + '：' : '') + previewOf(l);
    const base = { cid: c.id, kind: 'msg', title: dn(c), care: isCare(c), mute: isMuted(c) };
    if (S().notifGroup) { const l = log[log.length - 1]; ppNotify({ ...base, text: tx(l), n: log.length, merge: true, sound: !viewingChat(c.id) }); return; }
    // 默认：每条消息单独一条通知，横幅一条一条弹
    const ms = log.filter(l => l && l.t !== 'time' && l.t !== 'sys');
    (ms.length ? ms : [log[log.length - 1]]).forEach((l, i) => {
        const go = () => { if (D) ppNotify({ ...base, text: tx(l), n: 1, sound: i === 0 && !viewingChat(c.id) }); };
        if (i === 0) go(); else setTimeout(go, i * 1300);
    });
}
function notifAv(n) {
    if (n.kind === 'bday') return '<span class="pp-av pp-av38 pp-av-txt pp-sh-ic">🎂</span>';
    const c = n.cid ? findChat(n.cid) || personById(n.cid) : null;
    return avatarHTML(c || { name: n.title }, 'pp-av38');
}
function notifTag(n) { return (n.care ? '<em class="pp-sh-care">★ 特别关心</em>' : '') + (n.mute ? `<em class="pp-sh-dnd">${BELL_OFF}</em>` : ''); }
// 顶部横幅（像手机系统的消息通知）；1.4.2 按 hsFor 选样式（人物单独设置 > 全局），hsKey 指定时用它（设置页预览）
function notifChat(n) { return n && n.cid ? findChat(n.cid) || personById(n.cid) : null; }
function headsUp(n, sound, hsKey) {
    if (!root || root.classList.contains('pp-hidden')) return;
    const scr = root.querySelector('.pp-screen'); if (!scr) return;
    const old = scr.querySelector('.pp-hu'); if (old) old.remove();
    const c = notifChat(n);
    const k = hsKey || hsFor(c);
    const b = el(huHTML(n, k, true));
    scr.appendChild(b);
    requestAnimationFrame(() => b.classList.add('pp-in'));
    const gone = () => { b.classList.remove('pp-in'); setTimeout(() => b.remove(), 260); };
    const t = setTimeout(gone, n.care ? 5200 : 3600);
    b.addEventListener('click', () => { clearTimeout(t); gone(); if (!n.demo) openNotif(n); });
    if (sound) { ppSnd('recv', c); if (n.care) { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch (e) { /* ignore */ } } }
}
function openNotif(n) {
    if (n.kind === 'bday') return openBirthdays();
    if (n.kind === 'mo') { D.moNew = false; saveData(); return openMoments(); }
    const c = n.cid && findChat(n.cid); if (!c) return;
    if (viewingChat(c.id)) return;
    if (D.contacts && !c.group && !(c.log && c.log.length)) return openPerson(c.id);
    openChat(c);
}

/* 下拉通知栏 */
// 1.4.3 像真手机一样：手指从屏幕顶部往下拉，面板跟着手指走；松手时拉过一定距离（或往下甩）就展开，不够就弹回去；
// 展开后在面板上往上滑，面板跟着手指收回，松手时决定收起还是弹回。触屏用 touch 事件（安卓 WebView 都支持），鼠标用 pointer 事件。
function shadeDot() { if (!root) return; const p = root.querySelector('.pp-shade-pull'); if (p) p.classList.toggle('pp-on', !!(D && D.notifNew)); }
const SH_TOP = 24;           // 1.4.4：只有从屏幕最上沿 24px（状态栏）内按下才算下拉
const SH_TH = 18;            // 竖直往下拉超过这么多像素、且明显是竖直方向，才开始拉出通知栏
let shDrag = null;           // 正在拖动：{ sh, p, h, y0, last, t, v, mode: 'open' | 'close', moved }
// 1.5.1 设置 → 聊天 →「通知栏」隐藏时：完全不能打开（无下拉、无点击、无顶部小横条）
// 1.5.4 每个聊天自己的「通知栏」开关（TA的设定 / 群聊设置）：D.noshade = { 聊天id: 时间 }，默认开启
function chatShadeOff(c) { const id = c && typeof c === 'object' ? c.id : c; return !!(id && D && (D.noshade || {})[id]); }
function curChatId() { for (let i = stack.length - 1; i >= 0; i--) { if (stack[i].el._chatId) return stack[i].el._chatId; } return ''; }
function shadeGlobalOff() { try { return S().shadeOff === true; } catch (e) { return false; } }
// 全局隐藏 = 总开关，到处都打不开；当前在某个关了通知栏的聊天里，也打不开
function shadeOff() { if (shadeGlobalOff()) return true; try { return chatShadeOff(curChatId()); } catch (e) { return false; } }
function shadeApply() { if (!root) return; root.classList.toggle('pp-noshade', shadeOff()); if (shadeOff()) { const sh = root.querySelector('.pp-shade'); if (sh) sh.remove(); shDrag = null; } }
function shadeEl() { return root && root.querySelector('.pp-shade'); }
function shadeH(p) { return Math.max(120, p.getBoundingClientRect().height || p.offsetHeight || 300); }
// 按 0-1 的进度摆放面板和背后的暗层（拖动时不要动画）
function shadeSet(sh, p, h, prog) {
    prog = clamp(prog, 0, 1);
    p.style.transition = 'none'; sh.style.transition = 'none';
    p.style.transform = `translateY(${Math.round((prog - 1) * h - (prog < 1 ? 8 * (1 - prog) : 0))}px)`;
    sh.style.background = `rgba(0, 0, 0, ${(0.35 * prog).toFixed(3)})`;
    sh.dataset.prog = prog.toFixed(2);
}
// 松手：带动画走到展开 / 收起
function shadeSettle(sh, p, open) {
    p.style.transition = ''; sh.style.transition = '';
    void p.offsetHeight;   // 先让动画属性生效，再改位置，才会有过渡
    p.style.transform = ''; sh.style.background = '';
    delete sh.dataset.prog;
    if (open) { sh.classList.add('pp-in'); return; }
    sh.classList.remove('pp-in');
    setTimeout(() => { if (!sh.classList.contains('pp-in')) sh.remove(); }, 300);
}
function shadeBegin(y, mode) {
    let sh = shadeEl();
    if (mode === 'open' && shadeOff()) return false;
    if (mode === 'open') { if (sh) return false; sh = openShade({ drag: true }); if (!sh) return false; }
    else if (!sh || !sh.classList.contains('pp-in')) return false;
    const p = sh.querySelector('.pp-sh-p');
    shDrag = { sh, p, h: shadeH(p), y0: y, last: y, t: Date.now(), v: 0, mode, moved: false, pts: [[y, Date.now()]] };
    if (mode === 'open') shadeSet(sh, p, shDrag.h, 0);
    return true;
}
function shadeMove(y) {
    const d = shDrag; if (!d) return;
    const now = Date.now();
    d.pts.push([y, now]); while (d.pts.length > 2 && now - d.pts[0][1] > 100) d.pts.shift();   // 最近 0.1 秒的手指轨迹，用来算松手时的速度
    d.last = y; d.t = now;
    const dy = y - d.y0;
    if (Math.abs(dy) > 4) d.moved = true;
    d.cur = y;
    if (d.mode === 'open') shadeSet(d.sh, d.p, d.h, dy / d.h);
    else shadeSet(d.sh, d.p, d.h, 1 + Math.min(0, dy) / d.h);
}
function shadeEnd() {
    const d = shDrag; shDrag = null; if (!d) return false;
    const a = d.pts[0], b = d.pts[d.pts.length - 1];
    d.v = a && b && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;   // 像素/毫秒，往下为正
    if (Date.now() - d.t > 120) d.v = 0;   // 停住一会儿再松手：不算甩
    const dy = (d.cur == null ? d.last : d.cur) - d.y0;
    if (d.mode === 'open') {
        const open = d.v > 0.45 || (d.v > -0.3 && dy > Math.min(90, d.h * 0.3));
        shadeSettle(d.sh, d.p, open);
        if (open) shadeOpened();
    } else {
        if (!d.moved) { shadeSettle(d.sh, d.p, true); return false; }
        const close = d.v < -0.45 || (d.v < 0.3 && -dy > Math.min(80, d.h * 0.25));
        shadeSettle(d.sh, d.p, !close);
    }
    return d.moved;
}
function mountShade() {
    if (!root || root.querySelector('.pp-shade-pull')) return;
    const scr = root.querySelector('.pp-screen');
    const pull = el('<div class="pp-shade-pull" role="button" aria-label="下拉查看通知"><i></i></div>');
    scr.appendChild(pull);
    const mini = () => root.classList.contains('pp-mini');
    let lastTouch = 0, swallow = false;
    // 触摸：从顶部（或下拉把手）按下，手指往下走面板就跟着出来
    let ty = null, tx = 0, armed = false;
    scr.addEventListener('touchstart', e => {
        lastTouch = Date.now(); armed = false; ty = null;
        if (e.touches.length !== 1 || mini() || shadeEl() || shadeOff()) return;
        const t = e.touches[0]; const r = scr.getBoundingClientRect();
        if (e.target.closest && e.target.closest('input, textarea, .pp-hu')) return;
        if (t.clientY - r.top < SH_TOP || (pull.contains(e.target) && t.clientY - r.top < SH_TOP + 16)) { ty = t.clientY; tx = t.clientX; }
    }, { passive: true });
    scr.addEventListener('touchmove', e => {
        lastTouch = Date.now();
        const t = e.touches[0]; if (!t) return;
        if (shDrag && shDrag.mode === 'open') { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); return; }
        if (ty == null || armed) return;
        const dy = t.clientY - ty, dx = Math.abs(t.clientX - tx);
        if (dx > 12 && dx > dy) { ty = null; return; }   // 横着划：不是下拉
        if (dy > SH_TH && dy > dx * 2) { armed = true; if (shadeBegin(ty, 'open')) { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); } }
        else if (dy < -8) ty = null;   // 往上划：不是下拉
    }, { passive: false });
    const tEnd = () => { lastTouch = Date.now(); ty = null; if (shDrag && shDrag.mode === 'open') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    scr.addEventListener('touchend', tEnd, { passive: true });
    scr.addEventListener('touchcancel', tEnd, { passive: true });
    // 鼠标（电脑上）：按住下拉把手往下拖
    let my = null;
    pull.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || Date.now() - lastTouch < 800 || mini() || shadeEl()) return; my = e.clientY; try { pull.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    pull.addEventListener('pointermove', e => { if (my == null) return; if (!shDrag) { if (e.clientY - my > 4) shadeBegin(my, 'open'); else return; } shadeMove(e.clientY); });
    const pEnd = () => { if (my == null) return; my = null; if (shDrag && shDrag.mode === 'open') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    pull.addEventListener('pointerup', pEnd); pull.addEventListener('pointercancel', pEnd);
    // 轻点把手：直接展开
    pull.addEventListener('click', () => { if (shadeOff()) return; if (swallow || shadeEl()) { swallow = false; return; } openShade(); });
    shadeDot(); shadeApply();
}
// 展开以后：小红点清掉
function shadeOpened() { if (!D) return; D.notifNew = false; saveData(); shadeDot(); }
function openShade(opt) {
    opt = opt || {};
    if (!root || !D || shadeOff()) return null;
    const scr = root.querySelector('.pp-screen'); if (scr.querySelector('.pp-shade')) return null;
    const d = zParts();
    const sh = el(`<div class="pp-shade"><div class="pp-sh-p"><div class="pp-sh-top"><b class="pp-sh-clock">${nowHM()}</b><span>${d.mo}月${d.d}日 星期${'日一二三四五六'[d.wd] || ''}</span></div><div class="pp-sh-hd"><span>通知</span><button type="button" class="pp-sh-clr">清除</button></div><div class="pp-sh-list"></div><button type="button" class="pp-sh-grip" aria-label="收起"><i></i></button></div></div>`);
    scr.appendChild(sh);
    const list = sh.querySelector('.pp-sh-list');
    const draw = () => {
        const L = notifsOf();
        list.innerHTML = L.length ? L.map((n, i) => `<button type="button" class="pp-sh-i ${n.care ? 'pp-sh-ci' : ''} ${n.mute ? 'pp-sh-mi' : ''}" data-i="${i}">${notifAv(n)}<div class="pp-sh-m"><div class="pp-sh-t"><b>${esc(n.title)}</b>${notifTag(n)}<time>${esc(n.tm || '')}</time></div><p>${esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text)}</p></div></button>`).join('') : `<div class="pp-sh-empty">${BELL}<span>没有新通知</span></div>`;
    };
    draw();
    const p = sh.querySelector('.pp-sh-p');
    const shut = () => { if (shDrag) return; shadeSettle(sh, p, false); };
    let swallow = false;
    sh.addEventListener('click', e => {
        if (swallow) { swallow = false; return; }
        if (e.target === sh || e.target.closest('.pp-sh-grip')) return shut();
        if (e.target.closest('.pp-sh-clr')) { D.notifs = []; saveData(); draw(); toast('通知已清除'); return; }
        const b = e.target.closest('.pp-sh-i'); if (!b) return;
        const n = notifsOf()[+b.dataset.i]; shut(); if (n) setTimeout(() => openNotif(n), 200);
    });
    // 面板上往上滑：面板跟着手指收回去（列表能往下滚时先滚列表，滚到底再收）
    let sy = null, armed = false, lastTouch = 0;
    const canClose = tg => { if (!list.contains(tg)) return true; return list.scrollHeight - list.clientHeight - list.scrollTop <= 1; };
    sh.addEventListener('touchstart', e => { lastTouch = Date.now(); armed = false; sy = e.touches.length === 1 && sh.classList.contains('pp-in') && canClose(e.target) ? e.touches[0].clientY : null; }, { passive: true });
    sh.addEventListener('touchmove', e => {
        lastTouch = Date.now(); const t = e.touches[0]; if (!t) return;
        if (shDrag && shDrag.mode === 'close') { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); return; }
        if (sy == null || armed) return;
        if (sy - t.clientY > 6) { armed = true; if (shadeBegin(sy, 'close')) { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); } }
        else if (t.clientY - sy > 10) sy = null;
    }, { passive: false });
    const tEnd = () => { lastTouch = Date.now(); sy = null; if (shDrag && shDrag.mode === 'close') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    sh.addEventListener('touchend', tEnd, { passive: true });
    sh.addEventListener('touchcancel', tEnd, { passive: true });
    // 鼠标：按住面板往上拖
    let my = null;
    p.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || Date.now() - lastTouch < 800 || !canClose(e.target) || !sh.classList.contains('pp-in')) return; my = e.clientY; });
    p.addEventListener('pointermove', e => { if (my == null) return; if (!shDrag) { if (my - e.clientY > 6) { shadeBegin(my, 'close'); try { p.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } } else return; } shadeMove(e.clientY); });
    const pEnd = () => { if (my == null) return; my = null; if (shDrag && shDrag.mode === 'close') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    p.addEventListener('pointerup', pEnd); p.addEventListener('pointercancel', pEnd);
    if (!opt.drag) { requestAnimationFrame(() => sh.classList.add('pp-in')); shadeOpened(); }
    return sh;
}
