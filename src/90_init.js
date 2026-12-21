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
    const imp = box.querySelector('.pp-st-imp'); if (imp) imp.addEventListener('click', importSTOpen);
    host.appendChild(box);
}
// 切换聊天时不再关闭手机；只有换了角色才换手机
function onCharChanged() {
    const ch = curChar(); const key = 'phone:' + (ch ? ch.key : '_none');
    if (key === DKEY) return;
    try { flushData(); } catch (e) { /* ignore */ }   // 1.8.8 先把上一部手机没写完的改动写进去
    try { llmAbortAll(); } catch (e) { /* ignore */ }  // 1.8.8 上一个角色还在进行的请求直接中止（结果本来也会丢弃）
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
            // 1.4.3 酒馆剧情往前走（收到 / 发出 / 重新生成 / 切换 / 编辑 / 删除）：自动同步进手机，不调用 API
            try { hookSync(eventSource, E); } catch (e) { console.warn('[捡手机] 剧情同步', e); }
        }
    } catch (e) { /* 酒馆还没就绪，稍后再试 */ }
}
// 入口按钮各自 try，一个出错不影响另一个
function ppUI() {
    try { addWandItem(); } catch (e) { ppErr('魔棒入口', e); }
    try { addSettingsPanel(); } catch (e) { console.warn('[捡手机] 设置面板', e); }
    hookST();
}
// 没有魔棒菜单时的浮动入口（可拖到别处，长按隐藏）
function addFab() {
    if (document.getElementById('pp-fab') || document.getElementById('pp-wand')) return;
    const b = el('<button type="button" id="pp-fab" title="捡手机" aria-label="捡手机">📱</button>');
    b.addEventListener('click', () => safeOpen({ lock: true }));
    let ht = 0; b.addEventListener('touchstart', () => { ht = setTimeout(() => { b.remove(); }, 1200); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(k => b.addEventListener(k, () => clearTimeout(ht), { passive: true }));
    document.body.appendChild(b);
}
// 拿不到酒馆事件（部分改版酒馆）时：每 3 秒看一下是不是换了角色
let pollT = 0;
function pollChar() { if (pollT) return; pollT = setInterval(() => { try { if (ppHooked) { clearInterval(pollT); pollT = 0; return; } hookST(); onCharChanged(); syncSoon('poll'); } catch (e) { /* ignore */ } }, 3000); }   // 1.4.3 没有酒馆事件时也定时对一下剧情（只比对文字，不调用 API）
function init() {
    if (ppInited) return; ppInited = true;
    window.PickPhone = { _theme: k => mhSet(k), open: safeOpen, close, version: VERSION, base: PP_BASE, importST: importSTOpen, _parse: parseLog, _strip: stripNarr, _wi: (cn, x) => ({ t: wiText(cn, x), hits: wiLast.hits }), _preset: () => ({ name: presetName(), items: presetItems(), text: presetText() }), _story: () => storyBlock(), _wiLoad: b => wiEntries(b, true), _D: () => D, _t: () => ({ parseJSON, sseParser, withTimeout, llm, llmJSON, llmCtl, KV, loadData, saveData, flushData, genChat, genReply, summarize, lineInit, lineSwitch, findChat, replyWho, dkey: () => DKEY, busy }) };   // _t：测试用（tests/t188.js）
    try { S(); } catch (e) { ppErr('读取设置', e); }
    ppUI();
    let tries = 0;
    const t = setInterval(() => {
        ppUI(); tries++;
        // 1.4.0 TT酒馆 / 精简版酒馆：没有扩展菜单（魔棒）时，8 秒后放一个小浮动按钮当入口
        if (tries === 8 && !document.getElementById('pp-wand')) { try { addFab(); } catch (e) { /* ignore */ } }
        if ((document.getElementById('pp-wand') && document.getElementById('pp-settings') && ppHooked) || tries > 60) { clearInterval(t); if (!ppHooked) pollChar(); }
    }, 1000);
    try { if (window.jQuery) window.jQuery(ppUI); } catch (e) { /* ignore */ }
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); } catch (e) { ppErr('初始化', e); }
