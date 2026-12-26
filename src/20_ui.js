/* ---------------- 图标（内联 SVG） ---------------- */
const sv = (body, vb = '0 0 24 24', extra = '') => `<svg viewBox="${vb}" ${extra} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
    back: sv('<path d="M15 4l-8 8 8 8"/>'),
    plus: sv('<path d="M12 4v16M4 12h16"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    card: sv('<rect x="5" y="3.5" width="14.5" height="17" rx="3.5"/><circle cx="12.3" cy="10" r="2.6"/><path d="M8.3 16.5c.8-2 2.3-3 4-3s3.2 1 4 3M3.5 8h2.5M3.5 12h2.5M3.5 16h2.5"/>'),
    collapse: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 13.5l3-3 3 3"/>'),
    expand: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 10.5l3 3 3-3"/>'),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    shareBox: sv('<path d="M12 4h-6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M14 4h6v6M20 4l-9 9"/>'),
    share: sv('<path d="M14 5l6 6-6 6M20 11h-8a7 7 0 0 0-7 7"/>'),
    addUser: sv('<circle cx="10" cy="8.5" r="3.8"/><path d="M3.5 20c.8-3.6 3.4-5.6 6.5-5.6 1.4 0 2.7.4 3.7 1.1M18 13.5v6M15 16.5h6"/>'),
    chevR: sv('<path d="M9 5l7 7-7 7"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    gift: sv('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1-3-5-4-5-1.5S11 8 12 8zM12 8c1-3 5-4 5-1.5S13 8 12 8z"/>'),
    smile: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.4 2.1 2 3.5 2s2.5-.6 3.5-2"/><path d="M9 9.8h.01M15 9.8h.01" stroke-width="2.6"/>'),
    voiceIn: sv('<path d="M9 4.5c-2.6 2-3.8 4.6-3.8 7.5s1.2 5.5 3.8 7.5M15 4.5c2.6 2 3.8 4.6 3.8 7.5s-1.2 5.5-3.8 7.5"/>'),
    vdots: sv('<path d="M12 5.5h.01M12 12h.01M12 18.5h.01" stroke-width="3"/>'),
    plane: sv('<path d="M20.5 3.5L3.5 10.5l7 2.6 2.6 7 7.4-16.6z"/><path d="M10.5 13.1l4.3-4.3"/>'),
    heart: sv('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>'),
    heartF: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" fill="currentColor"/></svg>',
    star: sv('<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>'),
    comment: sv('<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16h0a2.5 2.5 0 0 1-2-2.5z"/>'),
    edit: sv('<path d="M5 19h14M7 15l9-9 2.5 2.5-9 9H7z"/>'),
    refresh: sv('<path d="M19 12a7 7 0 1 1-2.1-5M19 4.5v4h-4"/>'),
    moon: sv('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><path d="M17 3.5v3M15.5 5h3"/>'),
    // 加号面板
    photo: sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8 8"/>'),
    redpack: sv('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M5 8.5c2.5 2 4.5 3 7 3s4.5-1 7-3"/><circle cx="12" cy="11.5" r="1.8"/>'),
    transfer: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8 10h8l-2.5-2.5M16 14H8l2.5 2.5"/>'),
    location: sv('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    calendar: sv('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4M12 13v4M10 15h4"/>'),
    theater: sv('<path d="M4 5h16v6a8 8 0 0 1-16 0z"/><path d="M8.5 10h.01M15.5 10h.01" stroke-width="2.6"/><path d="M9 14c1.8 1.3 4.2 1.3 6 0"/>'),
    bowl: sv('<path d="M4 11h16a8 8 0 0 1-16 0zM8 20h8M9 7c0-1 1-1.5 1-2.5M13 7c0-1 1-1.5 1-2.5"/>'),
    shot: sv('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/>'),
    rec: sv('<rect x="3.5" y="6" width="12.5" height="12" rx="3"/><path d="M16 10.5l4.5-2.5v8L16 13.5"/>'),
    font: sv('<path d="M4 19l5-13 5 13M6 14.5h6M15 19l3-8 3 8M16 16.5h4"/>'),
    avatarShow: sv('<circle cx="12" cy="9" r="3.5"/><path d="M5 19.5c1-3.5 3.8-5.3 7-5.3s6 1.8 7 5.3"/>'),
    // 我的
    idcard: sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.7 1.8-2.5 3.2-2.5s2.6.8 3.2 2.5M14.5 10h3.5M14.5 13.5h3.5"/>'),
    bg: sv('<rect x="5" y="4" width="14" height="14" rx="4" transform="rotate(-8 12 11)"/><path d="M8.5 20.5h9a3 3 0 0 0 3-3v-8"/><circle cx="10" cy="9" r="1.6"/>'),
    feedback: sv('<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v8a2.5 2.5 0 0 1-2.5 2.5H13l-3 3.5V16H7.5A2.5 2.5 0 0 1 5 13.5z"/><path d="M10.5 8a1.6 1.6 0 1 1 2.3 1.4c-.5.3-.8.7-.8 1.3M12 12.8h.01"/>'),
    verify: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.5 2.5 4.9-5"/>'),
    teen: sv('<path d="M12 3.5l7 2.8v5.2c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.3z"/><circle cx="12" cy="10.5" r="1.9"/><circle cx="12" cy="15" r="1.9"/>'),
    sos: sv('<path d="M12 3.5l7.5 4.3v8.4L12 20.5l-7.5-4.3V7.8z"/><circle cx="12" cy="10" r="2.3"/><path d="M8.3 16c.8-1.6 2.1-2.4 3.7-2.4s2.9.8 3.7 2.4"/>'),
    more: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/>'),
    // 陪伴
    book: sv('<path d="M12 6.5C10 5 7.5 4.5 4.5 5v13c3-.5 5.5 0 7.5 1.5 2-1.5 4.5-2 7.5-1.5V5c-3-.5-5.5 0-7.5 1.5zM12 6.5v13M7 9h2.5M7 12h2.5"/>'),
    mouse: sv('<rect x="6.5" y="3.5" width="11" height="17" rx="5.5"/><path d="M12 7v3"/>'),
    shoe: sv('<path d="M4 15.5c0-3 1-6.5 2.5-8.5l3 2 2 3.5c1.5 1.3 4 1.5 6.5 2.3 1.4.5 2 1.3 2 2.7v1H8.5"/><path d="M4 15.5l1 3h3.5M9.5 11l2-1M10.8 13l2-1"/>'),
    bulb: sv('<path d="M8.5 15.5a6.5 6.5 0 1 1 7 0V17h-7z"/><path d="M9.5 20h5"/>'),
    pencil: sv('<path d="M5 19l1-4.5L15.5 5 19 8.5 9.5 18z"/><path d="M13.5 7l3.5 3.5"/>'),
    trash: sv('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'),
    download: sv('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>'),
    wand: sv('<path d="M4 20L15 9M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M20 9.5v2M19 10.5h2M10 3.5v2M9 4.5h2"/>'),
    wallet: sv('<path d="M5 7.5h12.5a2.5 2.5 0 0 1 2.5 2.5v7.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V7a2.5 2.5 0 0 1 2.5-2.5H16v3"/><path d="M20 11.5h-3.5a1.75 1.75 0 0 0 0 3.5H20"/>'),
    upload: sv('<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>'),
};
// 底部栏（实心）
const TABI = {
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.6c5.2 0 9.2 3.2 9.2 7.3s-4 7.3-9.2 7.3c-.9 0-1.8-.1-2.6-.3l-4.2 2.3c-.6.3-1.2-.2-1-.8l.9-3C3.6 15 2.8 13 2.8 10.9c0-4.1 4-7.3 9.2-7.3z"/></svg>',
    people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.8" r="4.3" fill="currentColor"/><path fill="currentColor" d="M3.5 19.2c0-3.3 3.8-5.4 8.5-5.4s8.5 2.1 8.5 5.4c0 .8-.6 1.3-1.4 1.3H4.9c-.8 0-1.4-.5-1.4-1.3z"/></svg>',
    discover: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.3" fill="currentColor"/><path fill="#f7f7f7" d="M15.6 8.4c.4-.4.1-1.1-.5-.9l-5 1.7c-.3.1-.6.4-.7.7l-1.7 5c-.2.6.5.9.9.5zm-3.6 4.8a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4z"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.3" fill="currentColor"/><path fill="#f7f7f7" d="M7.6 12.6h8.8c.4 0 .6.3.5.7-.6 1.8-2.5 3.1-4.9 3.1s-4.3-1.3-4.9-3.1c-.1-.4.1-.7.5-.7z"/></svg>',
};
// 原创的小 logo：黄色圆角方块 + 白色对话框
const LOGO = (s = 120) => `<svg class="pp-logo" width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ppLg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="1" stop-color="#f7d433"/></linearGradient></defs><rect width="120" height="120" rx="34" fill="url(#ppLg)"/><path d="M34 34h52a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H56l-14 11v-11h-8a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" fill="#fff"/><circle cx="50" cy="57" r="4.2" fill="#2b2b2b"/><circle cx="70" cy="57" r="4.2" fill="#2b2b2b"/><path d="M53 66c4 3 10 3 14 0" stroke="#2b2b2b" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>`;
// 原创小吉祥物：一颗黄色软糖
const MASCOT = `<svg class="pp-mascot" viewBox="0 0 140 120" aria-hidden="true"><defs><radialGradient id="ppMg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff6b0"/><stop offset=".6" stop-color="#ffe35a"/><stop offset="1" stop-color="#f5c935"/></radialGradient></defs><path d="M30 92c-14-6-18-28-6-46C36 26 62 14 86 20c26 6 42 30 36 56-5 22-28 34-52 30-16-2-28-8-40-14z" fill="url(#ppMg)"/><ellipse cx="62" cy="56" rx="7" ry="8.5" fill="#3a3228"/><ellipse cx="90" cy="56" rx="7" ry="8.5" fill="#3a3228"/><circle cx="64" cy="53" r="2.2" fill="#fff"/><circle cx="92" cy="53" r="2.2" fill="#fff"/><path d="M68 72c5 5 13 5 18 0" stroke="#3a3228" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="70" r="5" fill="#ffb27a" fill-opacity=".7"/><circle cx="102" cy="70" r="5" fill="#ffb27a" fill-opacity=".7"/></svg>`;

/* ---------------- 头像 ---------------- */
function avatarHTML(p, cls = '') {
    p = p || {};
    const name = p.name || '?';
    if (p.group) return groupAvatar(p, cls);
    const src = p.owner ? ownerAvatar() : p.isUser ? (curUser().avatar || '') : (p.avatar || npcAvOf(name));
    if (src) return `<span class="pp-av ${cls}"><img src="${esc(src)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('pp-av-txt');this.parentNode.style.background='${colorOf(name)}';this.parentNode.textContent='${esc(initialOf(name))}'"></span>`;
    return `<span class="pp-av pp-av-txt ${cls}" style="background:${colorOf(name)}">${esc(initialOf(name))}</span>`;
}
function npcAvOf(n) { return (typeof D !== 'undefined' && D && D.npcAv && D.npcAv[n]) || ''; }
function groupAvatar(g, cls) {
    if (g.avatar) return `<span class="pp-av ${cls}"><img src="${esc(g.avatar)}" alt=""></span>`;
    const ms = (g.members || []).slice(0, 4);
    return `<span class="pp-av pp-av-grid pp-n${ms.length} ${cls}">${ms.map(n => { const p = personByName(n); const src = p && (p.owner ? ownerAvatar() : p.isUser ? curUser().avatar : p.avatar); const s2 = src || npcAvOf(n); return s2 ? `<i><img src="${esc(s2)}" alt=""></i>` : `<i style="background:${colorOf(n)}">${esc(initialOf(n))}</i>`; }).join('')}</span>`;
}
function personForName(n) { return personByName(n) || { name: n }; }

/* ---------------- 外壳 / 路由 ---------------- */
let root = null, screen = null, stackEl = null;
const stack = [];
let curTab = 'chat';
function mount() {
    if (root) return root;
    root = el(`<div id="pp-root" class="pp-hidden" role="dialog" aria-label="捡手机">
  <div class="pp-backdrop"></div>
  <div class="pp-phone">
    <div class="pp-status"><span class="pp-clock"></span><span class="pp-sicons"><i class="pp-sig"></i><i class="pp-wifi"></i><i class="pp-batt"></i></span></div>
    <div class="pp-screen">
      <div class="pp-tabsview"></div>
      <div class="pp-stack"></div>
      <div class="pp-layer"></div>
    </div>
    <div class="pp-homebar" title="返回 / 收成小窗"><i></i></div>
  </div>
  <div class="pp-minibar"><span class="pp-mb-grip"><i></i><i></i><i></i></span></div>
  <button type="button" class="pp-xbtn pp-tomini" title="小窗">▣</button>
  <div class="pp-mini-rs" title="拖动调整大小"></div>
  <button type="button" class="pp-xbtn pp-xclose" title="关闭">${I.close}</button>
</div>`);
    document.body.appendChild(root);
    screen = root.querySelector('.pp-screen');
    stackEl = root.querySelector('.pp-stack');
    // 底部横条：有二级页就返回，否则收成小窗（不再直接关闭）；点遮罩不关闭
    root.querySelector('.pp-homebar').addEventListener('click', () => { if (stack.length) pop(); else setMini(true); });
    root.querySelector('.pp-xclose').addEventListener('click', close);
    root.querySelector('.pp-tomini').addEventListener('click', () => setMini(true));
    root.querySelectorAll('.pp-minibar button').forEach(b => b.addEventListener('click', () => {
        const m = b.dataset.m, s = S();
        if (m === 'x') close(); else if (m === 'full') setMini(false);
    }));
    bindDrag(root.querySelector('.pp-mb-grip'));
    bindDrag(root.querySelector('.pp-status'));
    bindResize(root.querySelector('.pp-mini-rs'));
    bindPinch(root.querySelector('.pp-phone'));
    bindMiniHold();
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); if (stack.length) pop(); else close(); } });
    // 拦截点击，避免冒泡到酒馆（例如关闭抽屉的全局监听）
    // 触摸/点击只在手机里处理，不冒泡到酒馆（防止误触重新生成 / 侧边栏滑动等）；pointermove / pointerup 要给拖动用，不拦
    ['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'keydown', 'wheel'].forEach(t => root.addEventListener(t, e => e.stopPropagation(), t.indexOf('touch') === 0 || t === 'wheel' ? { passive: true } : false));
    bindTapFallback();
    try { mountShade(); } catch (e) { /* ignore */ }
    try { bindDarkGesture(); applyLook(); } catch (e) { /* ignore */ }
    const tick = () => { const c = root.querySelector('.pp-clock'); if (c) c.textContent = nowHM(); try { if (D && !root.classList.contains('pp-hidden') && moTick()) stack.forEach(e => { if (e.el._moDraw) e.el._moDraw(true); }); } catch (e) { /* ignore */ } };   // 1.4.3 到点的朋友圈互动进通知栏（不调用 API）
    tick(); setInterval(tick, 20000);
    window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 300));
    return root;
}
// 部分 WebView 会丢掉 touchend 之后的 click：手指没动、400ms 内没收到 click 就补一次（收到了就不补，不会触发两次）
function bindTapFallback() {
    let tap = null;
    root.addEventListener('touchstart', e => { const t = e.touches[0]; tap = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, el: e.target, t: Date.now() } : null; }, { passive: true, capture: true });
    root.addEventListener('touchmove', e => { const t = e.touches[0]; if (tap && t && Math.abs(t.clientX - tap.x) + Math.abs(t.clientY - tap.y) > 10) tap = null; }, { passive: true, capture: true });
    root.addEventListener('touchcancel', () => { tap = null; }, { passive: true, capture: true });
    root.addEventListener('touchend', () => {
        const tg = tap && Date.now() - tap.t < 450 && tap.el; const tp = tap; tap = null; if (!tg || !tg.closest) return;   // 长按不补发
        const b = tg.closest('button, [role="button"], .pp-tab, .pp-ci, .pp-pi'); if (!b || !root.contains(b) || b.disabled) return;
        let got = false; const on = () => { got = true; };
        root.addEventListener('click', on, true);
        setTimeout(() => { root.removeEventListener('click', on, true); if (!got && document.body.contains(b) && !root.classList.contains('pp-hidden')) { tapSent = { t: Date.now(), x: tp.x, y: tp.y }; try { b.click(); } catch (e) { /* ignore */ } } }, 400);
    }, { passive: true, capture: true });
    // 1.5.6 手机忙时原生点击会晚于 400ms 才到：补发过一次后，迟到的真点击要吞掉，否则同一下点击执行两次（页面推两遍/落到新页面上又点开一页 → 连续闪几秒）
    root.addEventListener('click', e => { if (e.isTrusted && tapSent && Date.now() - tapSent.t < 1500 && Math.abs(e.clientX - tapSent.x) + Math.abs(e.clientY - tapSent.y) < 30) { tapSent = null; e.stopPropagation(); e.preventDefault(); } }, true);
}
let tapSent = null;
function setVH() { try { document.documentElement.style.setProperty('--pp-vh', (window.innerHeight * 0.01) + 'px'); } catch (e) { /* ignore */ } }
function relogin() { try { flushData(); llmAbortAll(); } catch (e) { /* ignore */ } D = null; DKEY = ''; toast('正在切换账号…'); safeOpen(); }
function setDark(on) { const s = S(); s.dark = !!on; saveSettings(); if (root) root.classList.toggle('pp-dark', s.dark); toast(s.dark ? '已切换到夜间模式' : '已切换到日间模式'); }
function setMini(on) { const s = S(); s.mini = !!on; saveSettings(); fit(); if (!on && root) { root.focus({ preventScroll: true }); armBack(); } }
function bindDrag(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini') || e.target.closest('button')) return;
        e.preventDefault(); const s = S(); const sx = e.clientX, sy = e.clientY, ox = s.miniPos.x, oy = s.miniPos.y;
        let moved = false;
        const mv = ev => { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true; s.miniPos = { x: ox + ev.clientX - sx, y: oy + ev.clientY - sy }; fit(); };
        const up = ev => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); saveSettings(); if (!moved && ev.type === 'pointerup' && h.classList.contains('pp-mb-grip') && !root.classList.contains('pp-hidden')) setMini(false); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
// 小窗长按（约0.6秒不动）直接关闭，魔棒可再打开
function bindMiniHold() {
    let t = 0, sx = 0, sy = 0, fired = false;
    const cancel = () => { clearTimeout(t); t = 0; };
    root.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini') || e.target.closest('.pp-mini-rs')) return;
        fired = false; sx = e.clientX; sy = e.clientY; cancel();
        t = setTimeout(() => { t = 0; if (!root.classList.contains('pp-mini')) return; fired = true; try { navigator.vibrate && navigator.vibrate(20); } catch (er) { /* ignore */ } close(); try { window.toastr && window.toastr.info('小窗已关闭，点魔棒可重新打开'); } catch (er) { /* ignore */ } }, 600);
    }, true);
    root.addEventListener('pointermove', e => { if (t && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) cancel(); }, true);
    ['pointerup', 'pointercancel'].forEach(k => root.addEventListener(k, cancel, true));
    ['click', 'contextmenu'].forEach(k => root.addEventListener(k, e => { if (fired) { e.preventDefault(); e.stopPropagation(); if (k === 'click') fired = false; } }, true));
}
function bindResize(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini')) return;
        e.preventDefault(); e.stopPropagation(); const s = S(); const sx = e.clientX, sy = e.clientY, ow = s.miniW, oh = s.miniH;
        const mv = ev => { s.miniW = ow + ev.clientX - sx; s.miniH = oh + ev.clientY - sy; fit(); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); saveSettings(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
function bindPinch(el) {
    if (!el) return; const pts = new Map(); let d0 = 0, w0 = 0, h0 = 0;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    el.addEventListener('pointerdown', e => { if (!root.classList.contains('pp-mini')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const s = S(); d0 = dist(); w0 = s.miniW; h0 = s.miniH; } });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2 && d0 > 10) { e.preventDefault(); const k = dist() / d0, s = S(); s.miniW = w0 * k; s.miniH = h0 * k; fit(); } });
    const end = e => { if (pts.delete(e.pointerId) && pts.size < 2 && d0) { d0 = 0; saveSettings(); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    // 1.3.9：不能阻塞滚动的 touchmove 只在小窗模式下挂上（全屏时一直挂着会让所有页面滑动都要等 JS，卡顿）
    const tm = e => { if (root.classList.contains('pp-mini') && e.touches.length > 1) e.preventDefault(); };
    let on = false;
    pinchSync = () => { const m = root.classList.contains('pp-mini'); if (m === on) return; on = m; if (m) el.addEventListener('touchmove', tm, { passive: false }); else el.removeEventListener('touchmove', tm, { passive: false }); };
    pinchSync();
}
let pinchSync = () => {};
function fit() {
    if (!root) return;
    setVH(); try { document.documentElement.classList.toggle('pp-open-full', !root.classList.contains('pp-hidden') && !S().mini); } catch (e) { /* ignore */ }
    const w = window.innerWidth, h = window.innerHeight;
    const s = S(); const ph = root.querySelector('.pp-phone'); const bar = root.querySelector('.pp-minibar');
    root.classList.toggle('pp-mini', !!s.mini); root.classList.toggle('pp-dark', !!s.dark); try { mhApply(); } catch (e) { /* ignore */ }
    try { pinchSync(); } catch (e) { /* ignore */ }
    if (s.mini) {
        root.classList.add('pp-framed');
        const pw = Math.round(Math.max(180, Math.min(w - 8, s.miniW))), phh = Math.round(Math.max(240, Math.min(h - 40, s.miniH))); s.miniW = pw; s.miniH = phh;
        let x = s.miniPos.x, y = s.miniPos.y;
        if (x < 0 && y < 0) { x = w - pw - 12; y = 60; }
        x = Math.max(4 - pw * 0.7, Math.min(w - pw * 0.3, x)); y = Math.max(0, Math.min(h - 40, y));
        s.miniPos = { x, y };
        bar.style.cssText = `left:${x + pw / 2 - 30}px;top:${y + 4}px;width:60px`;
        ph.style.left = x + 'px'; ph.style.top = (y + 30) + 'px'; const z = Math.max(0.62, Math.min(1, pw / 360)); ph.style.width = (pw / z) + 'px'; ph.style.height = (phh / z) + 'px'; ph.style.transform = `scale(${z})`; ph.style.borderRadius = (22 / z) + 'px';
        const rs = root.querySelector('.pp-mini-rs'); if (rs) rs.style.cssText = `left:${x + pw - 26}px;top:${y + 30 + phh - 26}px`;
        return;
    }
    ph.style.left = ''; ph.style.top = ''; ph.style.width = ''; ph.style.height = ''; ph.style.borderRadius = '';
    const framed = w > 560;
    root.classList.toggle('pp-framed', framed);
    if (framed) { const sc = Math.min(1, (h - 40) / 844, (w - 40) / 390); ph.style.transform = `translate(-50%,-50%) scale(${sc})`; }
    else ph.style.transform = '';
}
async function open(opt) {
    const fresh = !root || root.classList.contains('pp-hidden');
    mount(); fit();
    root.classList.remove('pp-hidden'); fit();
    root.setAttribute('tabindex', '-1'); if (!S().mini) { root.focus({ preventScroll: true }); armBack(); }
    dropStack();
    stackEl.innerHTML = '';
    try { shadeApply(); } catch (er) { /* ignore */ }
    const lockP = opt && opt.lock === true && fresh && S().lock ? lockScreen() : null;
    const ch = curChar();
    try { await loadData(); } catch (e) { try { close(); } catch (x) { /* ignore */ } throw e; }   // 1.8.8 读不出手机数据：关掉，不显示空白手机
    try { syncSoon('open'); moTick(); moSchedule(); } catch (e) { /* ignore */ }   // 1.4.3 打开手机时补上没同步的酒馆剧情
    try { await wiPreload(); } catch (e) { /* ignore */ }
    try { await stWarm(); } catch (e) { /* ignore */ }
    natBoot();   // 第一次打开：识别机主是不是外国人（双语翻译）
    if (lockP) await lockP;
    if (!ch) { showTabs(); renderNoChar(); return; }
    if (S().splash) await splash();
    showTabs();
    switchTab('chat');
    try { acctRemember(); shadeDot(); } catch (e) { /* ignore */ }
    setTimeout(() => { try { bdayCheck(); } catch (e) { console.warn('[捡手机] 生日提醒', e); } }, 2600);
    setTimeout(showChangelog, 200);
}
function close() { if (root) root.classList.add('pp-hidden'); try { document.documentElement.classList.remove('pp-open-full'); } catch (e) { /* ignore */ } closeLayer(); if (histArmed) { histArmed = false; try { history.back(); } catch (e) { /* ignore */ } } }
// 全屏时按手机的「返回」：先关弹层 / 返回上一页；已在首页就退出全屏，收成小窗
let histArmed = false;
function armBack() { if (histArmed) return; try { history.pushState({ ppPhone: 1 }, ''); histArmed = true; } catch (e) { /* ignore */ } }
window.addEventListener('popstate', () => {
    if (!histArmed) return; histArmed = false;
    if (!root || root.classList.contains('pp-hidden') || S().mini) return;
    const l = layer(); if (l && l.firstElementChild) { closeLayer(); armBack(); return; }
    const sh = root.querySelector('.pp-shade'); if (sh) { sh.classList.remove('pp-in'); setTimeout(() => sh.remove(), 280); armBack(); return; }
    if (stack.length) { pop(); armBack(); return; }
    setMini(true);
});
// 锁屏：大号时间日期 + 滑块；拖动滑块或在屏幕上上滑解锁
function lockScreen() {
    if (screen.querySelector('.pp-lock')) return null;
    return new Promise(res => {
        const d = zParts();
        const lk = el(`<div class="pp-lock"><div class="pp-lk-top"><div class="pp-lk-t">${nowHM()}</div><div class="pp-lk-d">${d.mo}月${d.d}日 星期${'日一二三四五六'[d.wd]}</div></div><div class="pp-lk-up">${I.back}</div><div class="pp-lk-sl"><span class="pp-lk-tx">滑动解锁</span><i class="pp-lk-k">${I.chevR}</i></div></div>`);
        screen.appendChild(lk);
        const tk = setInterval(() => { const t = lk.querySelector('.pp-lk-t'); if (!lk.isConnected) return clearInterval(tk); t.textContent = nowHM(); }, 10000);
        let gone = false;
        const unlock = () => { if (gone) return; gone = true; clearInterval(tk); lk.classList.add('pp-out'); setTimeout(() => lk.remove(), 360); res(); };
        const sl = lk.querySelector('.pp-lk-sl'), kn = lk.querySelector('.pp-lk-k'), tx = lk.querySelector('.pp-lk-tx');
        kn.addEventListener('pointerdown', e => {
            e.preventDefault(); e.stopPropagation(); const sx = e.clientX; const z = sl.getBoundingClientRect().width / sl.offsetWidth || 1; const max = sl.clientWidth - kn.offsetWidth - 8; let dx = 0;
            kn.style.transition = 'none'; try { kn.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
            const mv = ev => { dx = clamp((ev.clientX - sx) / z, 0, max); kn.style.transform = `translateX(${dx}px)`; tx.style.opacity = String(1 - dx / max); };
            const up = () => { kn.removeEventListener('pointermove', mv); kn.removeEventListener('pointerup', up); kn.removeEventListener('pointercancel', up); kn.style.transition = ''; if (dx > max * 0.75) { kn.style.transform = `translateX(${max}px)`; unlock(); } else { kn.style.transform = ''; tx.style.opacity = ''; } };
            kn.addEventListener('pointermove', mv); kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up);
        });
        lk.addEventListener('pointerdown', e => {
            if (e.target.closest('.pp-lk-k')) return;
            const sy = e.clientY; let dy = 0; lk.style.transition = 'none'; try { lk.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
            const mv = ev => { dy = Math.min(0, ev.clientY - sy); lk.style.transform = `translateY(${dy}px)`; };
            const up = () => { lk.removeEventListener('pointermove', mv); lk.removeEventListener('pointerup', up); lk.removeEventListener('pointercancel', up); lk.style.transition = ''; if (dy < -90) unlock(); else lk.style.transform = ''; };
            lk.addEventListener('pointermove', mv); lk.addEventListener('pointerup', up); lk.addEventListener('pointercancel', up);
        });
    });
}
function splash() {
    return new Promise(res => {
        const sp = el(`<div class="pp-splash"><div class="pp-splash-logo">${LOGO(120)}</div><div class="pp-splash-txt">talkmaker</div></div>`);
        screen.appendChild(sp);
        setTimeout(() => { sp.classList.add('pp-out'); setTimeout(() => { sp.remove(); }, 300); res(); }, 1300);
    });
}
function renderNoChar() {
    const v = root.querySelector('.pp-tabsview');
    v.innerHTML = `<div class="pp-page pp-white"><div class="pp-empty pp-empty-full">${LOGO(72)}<b>还没有捡到手机</b><span>先在酒馆里打开一个角色的聊天，再来捡 TA 的手机。</span></div></div>`;
}

const TABS = [['chat', '聊天'], ['people', '人物'], ['discover', '发现'], ['me', '我的']];
function showTabs() {
    const v = root.querySelector('.pp-tabsview');
    v.innerHTML = `<div class="pp-tabpage"></div><nav class="pp-tabbar">${TABS.map(([k, n]) => `<button type="button" class="pp-tab" data-tab="${k}">${TABI[k]}<span>${n}</span></button>`).join('')}</nav>`;
    v.querySelectorAll('.pp-tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
}
function switchTab(k) {
    curTab = k;
    const v = root.querySelector('.pp-tabsview');
    v.querySelectorAll('.pp-tab').forEach(b => b.classList.toggle('pp-on', b.dataset.tab === k));
    const page = v.querySelector('.pp-tabpage');
    page.innerHTML = '';
    page.scrollTop = 0;
    ({ chat: tabChat, people: tabPeople, discover: tabDiscover, me: tabMe })[k](page);
}
function refreshTab() { if (root && !root.classList.contains('pp-hidden')) { const page = root.querySelector('.pp-tabpage'); if (page) { const st = page.scrollTop; switchTab(curTab); page.scrollTop = st; } } }

// 推入一个新页面
let lastPush = { k: '', t: 0, e: null };
function push(build, cls = '') {
    // 1.5.6 同一个页面 600ms 内只推一次（连点/重复点击不再叠两层页面来回闪）
    const pk = String(build) + '|' + cls, now = Date.now();
    // 1.6.3 在刚推出的新页面里点的（如「更多」→「常见问题」，两页用同一个 simplePage）不算重复
    let inNew = false; try { const ev = window.event; inNew = !!(ev && ev.target && ev.target.nodeType && lastPush.e && lastPush.e.el.contains(ev.target)); } catch (e) { /* ignore */ }
    if (!inNew && lastPush.k === pk && now - lastPush.t < 600 && lastPush.e && stack.includes(lastPush.e)) return lastPush.e;
    const pg = el(`<div class="pp-page pp-push ${cls}"></div>`);
    stackEl.appendChild(pg);
    const entry = { el: pg, onPop: null };
    stack.push(entry);
    build(pg, entry);
    requestAnimationFrame(() => pg.classList.add('pp-in'));
    lastPush = { k: pk, t: now, e: entry };
    return entry;
}
// 1.6.3 一次清空所有页面（重新打开手机 / 切换账号）：也执行各页的收尾（保存没点返回的编辑、停掉计时器）
function dropStack() { stack.splice(0).reverse().forEach(e => { if (e.onPop) try { e.onPop(); } catch (er) { /* ignore */ } e.el.remove(); }); }
function pop() {
    const e = stack.pop(); if (!e) return;
    if (e.onPop) try { e.onPop(); } catch (er) { /* ignore */ }
    e.el.classList.remove('pp-in');
    setTimeout(() => e.el.remove(), 260);
}
function header(title, opt = {}) {
    return `<header class="pp-hd ${opt.cls || ''}"><button type="button" class="pp-ib pp-back" aria-label="返回">${I.back}</button><div class="pp-hd-t">${title}</div><div class="pp-hd-r">${opt.right || ''}</div></header>`;
}
function bindBack(pg) { pg.querySelectorAll('.pp-back').forEach(b => b.addEventListener('click', pop)); }

/* ---------------- 浮层：动作面板 / 弹窗 / 提示 ---------------- */
function layer() { return root.querySelector('.pp-layer'); }
function closeLayer() { const l = root && layer(); if (!l) return; const k = l.firstElementChild; if (!k) return; k.classList.remove('pp-in'); setTimeout(() => { k.remove(); }, 220); }
function actionSheet(items, opt = {}) {
    const l = layer();
    const ov = el(`<div class="pp-ov"><div class="pp-sheet ${opt.noCancel ? 'pp-sheet-tall' : ''}">${items.map((it, i) => `<button type="button" class="pp-sheet-i ${it.danger ? 'pp-red' : ''}" data-i="${i}">${esc(it.label)}</button>`).join('')}${opt.noCancel ? '' : '<div class="pp-sheet-gap"></div><button type="button" class="pp-sheet-i pp-cancel">取消</button>'}</div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    const t0 = Date.now();   // 长按打开时，松手那一下的 click 不算（不会立刻点到选项或关掉）
    ov.addEventListener('click', e => {
        if (Date.now() - t0 < 350) return;
        const b = e.target.closest('.pp-sheet-i');
        if (e.target === ov || (b && b.classList.contains('pp-cancel'))) return closeLayer();
        if (b) { closeLayer(); const it = items[+b.dataset.i]; setTimeout(() => it.fn && it.fn(), 120); }
    });
    requestAnimationFrame(() => ov.classList.add('pp-in'));
}
function shareSheet(title, text) {
    const l = layer();
    const ov = el(`<div class="pp-ov"><div class="pp-share"><div class="pp-share-hd"><b>${esc(title)}</b><button type="button" class="pp-share-x">${I.close}</button></div><div class="pp-share-card"><div class="pp-share-txt">${esc(text)}</div><button type="button" class="pp-share-cp">${I.copy}</button></div></div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    ov.addEventListener('click', e => {
        if (e.target === ov || e.target.closest('.pp-share-x')) return closeLayer();
        if (e.target.closest('.pp-share-cp')) copyText(text);
    });
    requestAnimationFrame(() => ov.classList.add('pp-in'));
}
function dialog(opt) {
    // opt: {title, text, fields:[{k,label,ph,val,type}], ok, cancel}
    return new Promise(res => {
        const l = layer();
        const ov = el(`<div class="pp-ov pp-ov-c"><div class="pp-dlg"><b class="pp-dlg-t">${esc(opt.title || '')}</b>${opt.text ? `<div class="pp-dlg-x">${opt.html ? opt.text : esc(opt.text)}</div>` : ''}${(opt.fields || []).map(f => (f.label ? `<span class="pp-dlg-l">${esc(f.label)}</span>` : '') + (f.type === 'textarea' ? `<textarea class="pp-in" data-k="${f.k}" placeholder="${esc(f.ph || '')}">${esc(f.val || '')}</textarea>` : `<input class="pp-in" data-k="${f.k}" placeholder="${esc(f.ph || '')}" value="${esc(f.val || '')}">`)).join('')}<div class="pp-dlg-b">${opt.cancel === false ? '' : `<button type="button" class="pp-dlg-no">${esc(opt.cancel || '取消')}</button>`}${opt.alt ? `<button type="button" class="pp-dlg-alt">${esc(opt.alt)}</button>` : ''}<button type="button" class="pp-dlg-ok">${esc(opt.ok || '确定')}</button></div></div></div>`);
        l.innerHTML = ''; l.appendChild(ov);
        const done = v => { closeLayer(); res(v); };
        ov.querySelector('.pp-dlg-ok').addEventListener('click', () => { const o = {}; ov.querySelectorAll('.pp-in').forEach(i => { o[i.dataset.k] = i.value.trim(); }); done(o); });
        const no = ov.querySelector('.pp-dlg-no'); if (no) no.addEventListener('click', () => done(null));
        const alt = ov.querySelector('.pp-dlg-alt'); if (alt) alt.addEventListener('click', () => { const o = { __alt: true }; ov.querySelectorAll('.pp-in').forEach(i => { o[i.dataset.k] = i.value.trim(); }); done(o); });
        ov.addEventListener('click', e => { if (e.target === ov) done(null); });
        requestAnimationFrame(() => { ov.classList.add('pp-in'); const f = ov.querySelector('.pp-in'); if (f) f.focus(); });
    });
}
function toast(msg, logo) {
    if (!root) return;
    const t = el(`<div class="pp-toast">${logo ? LOGO(22) : ''}<span>${esc(msg)}</span></div>`);
    root.querySelector('.pp-screen').appendChild(t);
    requestAnimationFrame(() => t.classList.add('pp-in'));
    setTimeout(() => t.classList.remove('pp-in'), 1800);
    setTimeout(() => t.remove(), 2100);
}
async function copyText(t) {
    // http（非安全上下文，如局域网 IP 打开 Termux 酒馆）没有 navigator.clipboard，退回 execCommand
    try { if (!window.isSecureContext || !navigator.clipboard) throw new Error('no clipboard'); await navigator.clipboard.writeText(t); toast('已复制'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(ta); ta.setSelectionRange(0, t.length); ta.select(); try { document.execCommand('copy'); toast('已复制'); } catch (e2) { toast('复制失败'); } ta.remove(); }
}
function skeleton(kind, n = 6) {
    if (kind === 'list') return `<div class="pp-skel">${Array.from({ length: Math.min(n, 4) }, () => '<div class="pp-sk-row"><i class="pp-sk-av"></i><div><i class="pp-sk-l1"></i><i class="pp-sk-l2"></i></div></div>').join('')}<div class="pp-sk-tip">正在根据角色卡生成联系人…</div></div>`;
    if (kind === 'chat') return `<div class="pp-skel pp-skel-chat">${Array.from({ length: n }, (_, i) => `<div class="pp-sk-b ${i % 3 === 2 ? 'pp-r' : ''}"><i style="width:${90 + (i * 37) % 120}px"></i></div>`).join('')}<div class="pp-sk-tip">正在翻看聊天记录…</div></div>`;
    return `<div class="pp-skel pp-skel-text">${Array.from({ length: n }, (_, i) => `<i style="width:${60 + (i * 23) % 40}%"></i>`).join('')}</div>`;
}
function errBox(msg, retry) {
    const b = el(`<div class="pp-err"><span>${esc(msg || '生成失败')}</span><button type="button" class="pp-pill">重试</button></div>`);
    b.querySelector('button').addEventListener('click', retry);
    return b;
}
// 通用“懒生成”：有数据就画，没有就骨架 + 生成
async function lazy(box, has, gen, draw, kind) {
    if (has()) { draw(); return; }
    box.innerHTML = skeleton(kind || 'list');
    // 显示已等待秒数，避免看起来像卡死
    const tip = box.querySelector('.pp-sk-tip'); const base = tip ? tip.textContent.replace(/…$/, '') : '';
    const t0 = Date.now(); const tick = tip ? setInterval(() => { if (!tip.isConnected) return clearInterval(tick); tip.textContent = base + '… ' + Math.floor((Date.now() - t0) / 1000) + ' 秒'; }, 1000) : 0;
    try { await gen(); if (box.isConnected) { if (has()) draw(); else { box.innerHTML = ''; box.appendChild(errBox('没有生成出内容', () => lazy(box, has, gen, draw, kind))); } } }
    catch (e) { console.warn('[捡手机]', e); if (box.isConnected) { box.innerHTML = ''; box.appendChild(errBox(e.message, () => lazy(box, has, gen, draw, kind))); } }
    finally { if (tick) clearInterval(tick); }
}

/* ---------------- 更新说明（每个版本一次）+ 更新记录页 ---------------- */
// 弹窗只列这次更新；「查看全部更新记录」关掉弹窗、打开单独的「更新记录」页
function clCur() { return CHANGELOG.find(x => x.v === VERSION) || CHANGELOG[0] || { v: VERSION, items: [] }; }
function clList(it) { return `<ul class="pp-cl">${it.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
function changelogHTML() {
    const cur = clCur();
    return `<div class="pp-cl-v">v${esc(cur.v)}${cur.d ? `<small>${esc(cur.d)}</small>` : ''}</div>${clList(cur.items)}`
        + (CHANGELOG.length > 1 ? `<button type="button" class="pp-cl-more"><span>查看全部更新记录</span><i class="pp-cl-chev">${I.chevR}</i></button>` : '');
}
function showChangelog() {
    const s = S(); if (s.seenVersion === VERSION) return;
    const p = dialog({ title: '此次更新了什么', html: true, text: changelogHTML(), ok: '知道了', cancel: false });
    const mark = () => { s.seenVersion = VERSION; saveSettings(); };
    const more = root && layer() && layer().querySelector('.pp-dlg-x .pp-cl-more');
    if (more) more.addEventListener('click', () => { mark(); closeLayer(); openChangelog(); });
    return p.then(mark);
}
// 单独的「更新记录」页：最新版本在最上面，以前的版本是可折叠的卡片
function openChangelog() {
    const cur = clCur(); const past = CHANGELOG.filter(x => x !== cur);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-clpage');
        pg.innerHTML = `${header('更新记录')}<div class="pp-scroll pp-clp">
<div class="pp-clp-cur"><div class="pp-clp-ch"><b>v${esc(cur.v)}</b><span class="pp-clp-tag">当前版本</span>${cur.d ? `<small>${esc(cur.d)}</small>` : ''}</div>${clList(cur.items)}</div>
${past.length ? `<div class="pp-clp-h">以前的版本</div>${past.map(x => `<div class="pp-clp-ver"><button type="button" class="pp-clp-vh" aria-expanded="false"><b>v${esc(x.v)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}<em>${x.items.length} 项</em><i class="pp-cl-chev">${I.chevR}</i></button><div class="pp-clp-vb pp-hide">${clList(x.items)}</div></div>`).join('')}` : ''}
<p class="pp-note">捡手机 v${esc(VERSION)}</p></div>`;
        bindBack(pg);
        pg.querySelectorAll('.pp-clp-vh').forEach(b => b.addEventListener('click', () => {
            const open = b.nextElementSibling.classList.toggle('pp-hide') === false;
            b.classList.toggle('pp-open', open); b.setAttribute('aria-expanded', open);
        }));
    });
}
