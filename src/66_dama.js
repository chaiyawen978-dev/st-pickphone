/* ---------------- 1.7.8 名字打码：我的 → 名字打码。只给选中的人打码，只改显示 ---------------- */
const DM_MODES = [['role', '换成 char / user'], ['abc', '换成 A / B / C'], ['block', '方块 ██'], ['star', '星号 **'], ['first', '保留首字'], ['bar', '黑条'], ['blur', '模糊']];
function dmS() { const s = S(); if (!s.dama || typeof s.dama !== 'object') s.dama = {}; const d = s.dama; if (!Array.isArray(d.picks)) d.picks = []; if (!d.mode) d.mode = 'role'; return d; }
// 手机里的人：机主、你、联系人（备注名也算）
function dmPeople() {
    const out = []; const add = (n, role, extra) => { n = String(n || '').trim(); if (n && !out.some(x => x.n === n)) out.push({ n, role, alias: (extra || []).filter(a => a && a !== n) }); };
    try { add(ownerName(), 'char', [(curChar() || {}).name]); } catch (e) { /* ignore */ }
    try { add(realUserName(), 'user'); } catch (e) { /* ignore */ }
    try { (D && D.contacts || []).forEach(p => { if (p && !p.group && !isOwnerP(p)) add(p.name, 'other', [remarkOf(p)]); }); } catch (e) { /* ignore */ }
    return out;
}
function dmPicked() { const d = dmS(); return dmPeople().filter(p => d.picks.indexOf(p.n) >= 0); }
function dmLen(s) { return Array.from(s).length; }
function dmMaskText(p, idx) {
    const m = dmS().mode, a = Array.from(p.n);
    if (m === 'role') return p.role === 'char' ? 'char' : p.role === 'user' ? 'user' : String.fromCharCode(65 + (idx % 26));
    if (m === 'abc') return String.fromCharCode(65 + (idx % 26));
    if (m === 'block') return '█'.repeat(Math.min(Math.max(a.length, 2), 6));
    if (m === 'star') return '*'.repeat(Math.min(Math.max(a.length, 2), 6));
    if (m === 'first') return a[0] + '*'.repeat(Math.min(Math.max(a.length - 1, 1), 5));
    return null;
}
function dmSpan(raw, p, idx) {
    const t = dmMaskText(p, idx), m = dmS().mode;
    return t == null ? `<span class="pp-dm-m pp-dm-${m}" data-o="${esc(raw)}">${esc(raw)}</span>` : `<span class="pp-dm-m" data-o="${esc(raw)}">${esc(t)}</span>`;
}
let dmObs = null, dmBusy = false, dmRaf = 0, dmQ = new Set(), dmAll = false;
function dmMap() {
    const list = []; let k = 0; const role = dmS().mode === 'role'; dmPicked().forEach(p => { const i = role && p.role !== 'other' ? 0 : k++; [p.n, ...p.alias].forEach(n => list.push({ n, p, i })); });
    list.sort((a, b) => dmLen(b.n) - dmLen(a.n));
    const parts = list.filter(x => dmLen(x.n) >= 2).map(x => /^[A-Za-z0-9 ._-]+$/.test(x.n) ? `\\b${x.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b` : x.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return { list, re: parts.length ? new RegExp(parts.join('|'), 'gi') : null };
}
function dmSkip(el) { return !el || !!el.closest('.pp-dm-pg, .pp-dm-m, textarea, input, script, style, svg, [contenteditable="true"]'); }
function dmWalk(node, mp) {
    if (!node || !mp.list.length) return;
    const nodes = [];
    const test = tn => { const v = tn.nodeValue; if (!v || !v.trim()) return false; if (mp.list.some(x => x.n === v.trim())) return true; if (!mp.re) return false; mp.re.lastIndex = 0; return mp.re.test(v); };
    if (node.nodeType === 3) { if (!dmSkip(node.parentElement) && test(node)) nodes.push(node); }
    else if (node.nodeType === 1 && !dmSkip(node)) {
        const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode: n => dmSkip(n.parentElement) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
        let n; while ((n = w.nextNode())) if (test(n)) nodes.push(n);
    }
    nodes.forEach(tn => {
        const v = tn.nodeValue, whole = mp.list.find(x => x.n === v.trim());
        let html;
        if (whole) html = esc(v.slice(0, v.indexOf(whole.n))) + dmSpan(whole.n, whole.p, whole.i) + esc(v.slice(v.indexOf(whole.n) + whole.n.length));
        else html = esc(v).replace(new RegExp(mp.re.source, 'gi'), m0 => { const raw = m0.replace(/&amp;/g, '&'); const x = mp.list.find(y => y.n.toLowerCase() === raw.toLowerCase()); return x ? dmSpan(raw, x.p, x.i) : m0; });
        const sp = document.createElement('span'); sp.className = 'pp-dm-w'; sp.innerHTML = html;
        if (tn.parentNode) tn.parentNode.replaceChild(sp, tn);
    });
}
function dmUnmask() {
    if (!root) return;
    root.querySelectorAll('.pp-dm-w').forEach(w => { const t = document.createTextNode(Array.from(w.childNodes).map(c => c.nodeType === 3 ? c.nodeValue : (c.dataset && c.dataset.o != null ? c.dataset.o : c.textContent)).join('')); if (w.parentNode) w.parentNode.replaceChild(t, w); });
}
function dmRun() {
    dmRaf = 0; if (!root) return;
    dmBusy = true;
    try {
        const d = dmS();
        root.classList.toggle('pp-dm-av', !!(d.on && d.av));
        if (dmAll) { dmUnmask(); dmAll = false; dmQ.clear(); if (d.on) dmWalk(root, dmMap()); }
        else if (d.on && dmQ.size) { const mp = dmMap(); dmQ.forEach(n => { if (n.isConnected) dmWalk(n, mp); }); dmQ.clear(); }
        else dmQ.clear();
    } catch (e) { console.warn('[捡手机] 名字打码', e); } finally { if (dmObs) dmObs.takeRecords(); dmBusy = false; }
}
function dmSoon() { if (!dmRaf) dmRaf = requestAnimationFrame(dmRun); }
function damaApply() {
    if (!root) return;
    if (!dmObs) {
        dmObs = new MutationObserver(ms => {
            if (dmBusy || !dmS().on) return;
            ms.forEach(m => { if (m.type === 'characterData') dmQ.add(m.target); else m.addedNodes.forEach(n => dmQ.add(n)); });
            if (dmQ.size) dmSoon();
        });
        dmObs.observe(root, { childList: true, subtree: true, characterData: true });
    }
    dmAll = true; dmSoon();
}
function openDamaPage() {
    push((pg, entry) => {
        pg.classList.add('pp-gray', 'pp-dm-pg');
        const draw = () => {
            const d = dmS(), ppl = dmPeople();
            const roleTag = r => r === 'char' ? '机主' : r === 'user' ? '你' : '';
            pg.innerHTML = `${header('名字打码')}<div class="pp-scroll">
<div class="pp-set-card"><div class="pp-set-row"><span>打开名字打码</span><label class="pp-switch"><input type="checkbox" class="pp-dm-on" ${d.on ? 'checked' : ''}><i></i></label></div></div>
<p class="pp-mh-tip">只改屏幕上显示的，聊天记录不变。点名字选中，选中的才打码；聊天、列表、资料里都会盖住。</p>
<div class="pp-set-card pp-dm-card"><div class="pp-dm-t">选要打码的人</div><div class="pp-dm-chips">${ppl.map(p => `<button type="button" class="pp-dm-chip pp-dm-pk ${d.picks.indexOf(p.n) >= 0 ? 'pp-on' : ''}" data-n="${esc(p.n)}">${esc(p.n)}${roleTag(p.role) ? `<em>${roleTag(p.role)}</em>` : ''}</button>`).join('')}</div></div>
<div class="pp-set-card pp-dm-card"><div class="pp-dm-t">打码方式</div><div class="pp-dm-chips">${DM_MODES.map(([k, n]) => `<button type="button" class="pp-dm-chip pp-dm-md ${d.mode === k ? 'pp-on' : ''}" data-m="${k}">${n}</button>`).join('')}</div><div class="pp-dm-sub">换成 char / user：机主换成 char，你换成 user，其他人换成 A、B、C。</div></div>
<div class="pp-set-card"><div class="pp-set-row"><span>头像也模糊</span><label class="pp-switch"><input type="checkbox" class="pp-dm-avt" ${d.av ? 'checked' : ''}><i></i></label></div></div>
</div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('click', e => {
            const pk = e.target.closest('.pp-dm-pk'); if (pk) { const d = dmS(), n = pk.dataset.n, i = d.picks.indexOf(n); if (i >= 0) d.picks.splice(i, 1); else d.picks.push(n); saveSettings(); draw(); damaApply(); return; }
            const md = e.target.closest('.pp-dm-md'); if (md) { dmS().mode = md.dataset.m; saveSettings(); draw(); damaApply(); }
        });
        pg.addEventListener('change', e => {
            if (e.target.classList.contains('pp-dm-on')) { dmS().on = e.target.checked; saveSettings(); damaApply(); toast(e.target.checked ? '名字打码已打开' : '名字打码已关闭'); }
            if (e.target.classList.contains('pp-dm-avt')) { dmS().av = e.target.checked; saveSettings(); damaApply(); }
        });
    });
}
