/* ---------------- 入口 ---------------- */
function addWandItem() {
    if (document.getElementById('pp-wand')) return;
    const menu = document.getElementById('extensionsMenu'); if (!menu) return;
    const it = el('<div id="pp-wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0" title="捡手机"><div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton"></div><span>捡手机</span></div>');
    it.addEventListener('click', () => { try { document.getElementById('extensionsMenu').style.display = 'none'; } catch (e) { /* ignore */ } safeOpen({ lock: true }); });
    menu.appendChild(it);
}
function addSettingsPanel() {
    if (document.getElementById('pp-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'); if (!host) return;
    const box = el(`<div id="pp-settings" class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>捡手机</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">捡到当前角色的手机，翻看 TA 的线上聊天记录。API、条数、文风在手机里「我的 → 更多」设置。</p><div class="menu_button pp-st-open" style="display:inline-flex">打开手机</div></div></div>`);
    box.querySelector('.pp-st-open').addEventListener('click', () => safeOpen({ lock: true }));
    host.appendChild(box);
}
// 切换聊天时不再关闭手机；只有换了角色才换手机
function onCharChanged() {
    const ch = curChar(); const key = 'phone:' + (ch ? ch.key : '_none');
    if (key === DKEY) return;
    D = null; DKEY = '';
    if (root && !root.classList.contains('pp-hidden')) safeOpen();
}
// 打开手机出错时弹提示，不会一直白屏
function safeOpen(opt) { try { const r = open(opt); if (r && r.catch) r.catch(e => ppErr('打开', e)); return r; } catch (e) { ppErr('打开', e); return null; } }
let ppInited = false, ppHooked = false;
function hookST() {
    if (ppHooked) return;
    try {
        const { eventSource, eventTypes: E } = ctx();
        if (eventSource && E) {
            ppHooked = true;
            if (E.APP_READY) eventSource.on(E.APP_READY, ppUI);
            if (E.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, () => { try { onCharChanged(); } catch (e) { ppErr('切换角色', e); } });
        }
    } catch (e) { /* 酒馆还没就绪，稍后再试 */ }
}
// 入口按钮各自 try，一个出错不影响另一个
function ppUI() {
    try { addWandItem(); } catch (e) { ppErr('魔棒入口', e); }
    try { addSettingsPanel(); } catch (e) { console.warn('[捡手机] 设置面板', e); }
    hookST();
}
function init() {
    if (ppInited) return; ppInited = true;
    window.PickPhone = { open: safeOpen, close, version: VERSION, base: PP_BASE, _parse: parseLog, _strip: stripNarr };
    try { S(); } catch (e) { ppErr('读取设置', e); }
    ppUI();
    let tries = 0;
    const t = setInterval(() => { ppUI(); if ((document.getElementById('pp-wand') && document.getElementById('pp-settings') && ppHooked) || ++tries > 60) clearInterval(t); }, 1000);
    try { if (window.jQuery) window.jQuery(ppUI); } catch (e) { /* ignore */ }
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); } catch (e) { ppErr('初始化', e); }
