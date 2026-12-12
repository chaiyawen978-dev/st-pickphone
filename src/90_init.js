/* ---------------- 入口 ---------------- */
function addWandItem() {
    if (document.getElementById('pp-wand')) return;
    const menu = document.getElementById('extensionsMenu'); if (!menu) return;
    const it = el('<div id="pp-wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0" title="捡手机"><div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton"></div><span>捡手机</span></div>');
    it.addEventListener('click', () => { try { document.getElementById('extensionsMenu').style.display = 'none'; } catch (e) { /* ignore */ } open({ lock: true }); });
    menu.appendChild(it);
}
function addSettingsPanel() {
    if (document.getElementById('pp-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'); if (!host) return;
    const box = el(`<div id="pp-settings" class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>捡手机</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">捡到当前角色的手机，翻看 TA 的线上聊天记录。API、条数、文风在手机里「我的 → 更多」设置。</p><div class="menu_button pp-st-open" style="display:inline-flex">打开手机</div></div></div>`);
    box.querySelector('.pp-st-open').addEventListener('click', () => open({ lock: true }));
    host.appendChild(box);
}
// 切换聊天时不再关闭手机；只有换了角色才换手机
function onCharChanged() {
    const ch = curChar(); const key = 'phone:' + (ch ? ch.key : '_none');
    if (key === DKEY) return;
    D = null; DKEY = '';
    if (root && !root.classList.contains('pp-hidden')) open();
}
function init() {
    S();
    const ui = () => { addWandItem(); addSettingsPanel(); };
    ui();
    let tries = 0;
    const t = setInterval(() => { ui(); if ((document.getElementById('pp-wand') && document.getElementById('pp-settings')) || ++tries > 30) clearInterval(t); }, 1000);
    try {
        const { eventSource, eventTypes: E } = ctx();
        if (eventSource && E) {
            if (E.APP_READY) eventSource.on(E.APP_READY, ui);
            if (E.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, onCharChanged);
        }
    } catch (e) { /* ignore */ }
    window.PickPhone = { open, close, version: VERSION, _parse: parseLog, _strip: stripNarr };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
