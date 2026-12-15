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
    const n = { id: uid(), cid: o.cid || '', kind: o.kind || 'msg', title: String(o.title || ''), text: clip(String(o.text || ''), 80), n: o.n || 1, at: Date.now(), tm: nowHM(), care: !!o.care, mute: !!o.mute };
    const L = notifsOf(); L.unshift(n); if (L.length > 60) L.length = 60;
    if (!n.mute) D.notifNew = true;
    saveData(); shadeDot();
    if (!n.mute && !(n.cid && viewingChat(n.cid))) headsUp(n, o.sound !== false);
    return n;
}
// 收到一批消息：拉黑的不记、免打扰的只记不响、特别关心单独提示
function notifyMsgs(c, log) {
    if (!c || !log || !log.length || isBlocked(c)) return;
    const l = log[log.length - 1];
    const txt = (c.group ? dnName(l.from) + '：' : '') + previewOf(l);
    ppNotify({ cid: c.id, kind: 'msg', title: dn(c), text: txt, n: log.length, care: isCare(c), mute: isMuted(c), sound: !viewingChat(c.id) });
}
function notifAv(n) {
    if (n.kind === 'bday') return '<span class="pp-av pp-av38 pp-av-txt pp-sh-ic">🎂</span>';
    const c = n.cid ? findChat(n.cid) || personById(n.cid) : null;
    return avatarHTML(c || { name: n.title }, 'pp-av38');
}
function notifTag(n) { return (n.care ? '<em class="pp-sh-care">★ 特别关心</em>' : '') + (n.mute ? `<em class="pp-sh-dnd">${BELL_OFF}</em>` : ''); }
// 顶部横幅（像手机系统的消息通知）
function headsUp(n, sound) {
    if (!root || root.classList.contains('pp-hidden')) return;
    const scr = root.querySelector('.pp-screen'); if (!scr) return;
    const old = scr.querySelector('.pp-hu'); if (old) old.remove();
    const b = el(`<div class="pp-hu ${n.care ? 'pp-hu-care' : ''}" role="button">${notifAv(n)}<div class="pp-hu-m"><div class="pp-hu-t"><b>${esc(n.title)}</b>${notifTag(n)}<time>${esc(n.kind === 'bday' ? '生日提醒' : '现在')}</time></div><p>${esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text)}</p></div></div>`);
    scr.appendChild(b);
    requestAnimationFrame(() => b.classList.add('pp-in'));
    const gone = () => { b.classList.remove('pp-in'); setTimeout(() => b.remove(), 260); };
    const t = setTimeout(gone, n.care ? 5200 : 3600);
    b.addEventListener('click', () => { clearTimeout(t); gone(); openNotif(n); });
    if (sound) { ppSnd(n.care ? 'care' : 'recv'); if (n.care) { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch (e) { /* ignore */ } } }
}
function openNotif(n) {
    if (n.kind === 'bday') return openBirthdays();
    const c = n.cid && findChat(n.cid); if (!c) return;
    if (viewingChat(c.id)) return;
    if (D.contacts && !c.group && !(c.log && c.log.length)) return openPerson(c.id);
    openChat(c);
}

/* 下拉通知栏 */
function shadeDot() { if (!root) return; const p = root.querySelector('.pp-shade-pull'); if (p) p.classList.toggle('pp-on', !!(D && D.notifNew)); }
function mountShade() {
    if (!root || root.querySelector('.pp-shade-pull')) return;
    const scr = root.querySelector('.pp-screen');
    const pull = el('<div class="pp-shade-pull" role="button" aria-label="下拉查看通知"><i></i></div>');
    scr.appendChild(pull);
    let sy = null, moved = false;
    pull.addEventListener('pointerdown', e => { if (root.classList.contains('pp-mini')) return; sy = e.clientY; moved = false; try { pull.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    pull.addEventListener('pointermove', e => { if (sy == null) return; if (e.clientY - sy > 36 && !moved) { moved = true; sy = null; openShade(); } });
    const end = () => { sy = null; };
    pull.addEventListener('pointerup', end); pull.addEventListener('pointercancel', end);
    pull.addEventListener('click', () => { if (!moved) openShade(); moved = false; });
    // 触摸：从屏幕最上沿往下拉（部分 WebView 不发 pointer 事件）
    let ty = null;
    scr.addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length !== 1 || root.classList.contains('pp-mini')) { ty = null; return; } const r = scr.getBoundingClientRect(); ty = t.clientY - r.top < 26 ? t.clientY : null; }, { passive: true });
    scr.addEventListener('touchmove', e => { if (ty == null) return; const t = e.touches[0]; if (t && t.clientY - ty > 50) { ty = null; openShade(); } }, { passive: true });
    shadeDot();
}
function openShade() {
    if (!root || !D) return;
    const scr = root.querySelector('.pp-screen'); if (scr.querySelector('.pp-shade')) return;
    D.notifNew = false; saveData(); shadeDot();
    const d = zParts();
    const sh = el(`<div class="pp-shade"><div class="pp-sh-p"><div class="pp-sh-top"><b class="pp-sh-clock">${nowHM()}</b><span>${d.mo}月${d.d}日 星期${'日一二三四五六'[d.wd] || ''}</span></div><div class="pp-sh-hd"><span>通知</span><button type="button" class="pp-sh-clr">清除</button></div><div class="pp-sh-list"></div><button type="button" class="pp-sh-grip" aria-label="收起"><i></i></button></div></div>`);
    scr.appendChild(sh);
    const list = sh.querySelector('.pp-sh-list');
    const draw = () => {
        const L = notifsOf();
        list.innerHTML = L.length ? L.map((n, i) => `<button type="button" class="pp-sh-i ${n.care ? 'pp-sh-ci' : ''} ${n.mute ? 'pp-sh-mi' : ''}" data-i="${i}">${notifAv(n)}<div class="pp-sh-m"><div class="pp-sh-t"><b>${esc(n.title)}</b>${notifTag(n)}<time>${esc(n.tm || '')}</time></div><p>${esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text)}</p></div></button>`).join('') : `<div class="pp-sh-empty">${BELL}<span>没有新通知</span></div>`;
    };
    draw();
    const shut = () => { sh.classList.remove('pp-in'); setTimeout(() => sh.remove(), 280); };
    sh.addEventListener('click', e => {
        if (e.target === sh || e.target.closest('.pp-sh-grip')) return shut();
        if (e.target.closest('.pp-sh-clr')) { D.notifs = []; saveData(); draw(); toast('通知已清除'); return; }
        const b = e.target.closest('.pp-sh-i'); if (!b) return;
        const n = notifsOf()[+b.dataset.i]; shut(); if (n) setTimeout(() => openNotif(n), 200);
    });
    // 在面板上往上滑收起
    let sy = null;
    const p = sh.querySelector('.pp-sh-p');
    p.addEventListener('touchstart', e => { sy = list.scrollTop <= 0 || !list.contains(e.target) ? e.touches[0].clientY : null; }, { passive: true });
    p.addEventListener('touchmove', e => { if (sy != null && sy - e.touches[0].clientY > 60) { sy = null; shut(); } }, { passive: true });
    requestAnimationFrame(() => sh.classList.add('pp-in'));
}
