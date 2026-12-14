/* ---------------- 气泡皮肤（1.3.7）：每个联系人单独设置，部分皮肤要亲密度解锁 ---------------- */
// [键, 名字, 需要的亲密度]
const SKINS = [
    ['def', '默认', 0], ['pink', '粉色', 0], ['blue', '蓝色', 0], ['green', '绿色', 10], ['purple', '紫色', 30], ['night', '黑夜', 60],
    ['round', '圆角大', 0], ['square', '方角', 20], ['line', '描边', 50], ['grad', '渐变', 100], ['note', '便签', 200],
];
function skinOf(p) { const k = p && (D.skin || {})[p.id]; return SKINS.some(s => s[0] === k) ? k : 'def'; }
function skinName(p) { const k = skinOf(p); return (SKINS.find(s => s[0] === k) || SKINS[0])[1]; }
// 聊天页挂上皮肤 class（只影响这个联系人的聊天页）
function applySkin(pg, c) {
    if (!pg) return;
    SKINS.forEach(s => pg.classList.remove('pp-skin-' + s[0]));
    if (c && !c.group) { const k = skinOf(c); if (k !== 'def') pg.classList.add('pp-skin-' + k); }
}
function skinPreview(k) {
    const b = (side, t) => `<div class="pp-msg ${side} pp-noav"><div class="pp-mb"><div class="pp-mrow"><div class="pp-bb">${t}</div></div></div></div>`;
    return `<div class="pp-skin-pv pp-skin-${k}">${b('pp-l', '在干嘛呀')}${b('pp-r', '想你了')}</div>`;
}
function openSkinPage(p, after) {
    push((pg, entry) => {
        entry.onPop = () => { stack.forEach(e => { if (e.el._chatId === p.id) applySkin(e.el, p); }); if (after) after(); };
        pg.classList.add('pp-gray', 'pp-skinpg');
        const draw = () => {
            const v = intimOf(p.id), cur = skinOf(p);
            pg.innerHTML = `${header('气泡皮肤')}<div class="pp-scroll pp-skin-sc"><p class="pp-skin-tip">只对和「${esc(dn(p))}」的聊天生效 · 当前亲密度 <b>${v}</b></p><div class="pp-skin-grid">${SKINS.map(([k, n, need]) => {
                const lock = v < need;
                return `<button type="button" class="pp-skin-i ${k === cur ? 'pp-on' : ''} ${lock ? 'pp-skin-lk' : ''}" data-k="${k}">${skinPreview(k)}<span class="pp-skin-n">${lock ? '🔒 ' : ''}${n}${k === cur ? '<em>使用中</em>' : ''}</span>${lock ? `<small>亲密度达到${need}解锁</small>` : ''}</button>`;
            }).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-skin-i'); if (!b) return;
            const s = SKINS.find(x => x[0] === b.dataset.k); if (!s) return;
            if (intimOf(p.id) < s[2]) { toast(`亲密度达到${s[2]}解锁「${s[1]}」`); return; }
            D.skin = D.skin || {};
            if (s[0] === 'def') delete D.skin[p.id]; else D.skin[p.id] = s[0];
            saveData(); draw();
            stack.forEach(x => { if (x.el._chatId === p.id) applySkin(x.el, p); });
            toast('已换成「' + s[1] + '」气泡');
        });
    });
}
