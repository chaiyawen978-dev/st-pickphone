/* ---------------- 1.7.4 美化：只换聊天页，1:1 仿 bubble 聊天室；十四种配色，夜间模式一律纯黑，设置 / 我的 里随时切换 ---------------- */
// [键, 名字, 预览{bg 页面, room 聊天底, them 对方气泡, me 我的气泡, acc 主色}]
const MHS = [
    ['', '默认', { bg: '#f6f6f6', room: '#b2c3d3', them: '#fff', me: '#fbe54f', acc: '#fde55b' }],
    ['xb', '星泡蓝', { bg: '#fff', room: '#eeeeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#6b8cf7,#5bc2f5)' }],
    ['xp', '星泡紫', { bg: '#fff', room: '#eeeeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8a5cf6,#b784f2)' }],
    ['white', '白色', { bg: '#fff', room: '#f2f2f2', them: '#fff', me: '#fff', acc: '#222' }],
    ['black', '黑色', { bg: '#111113', room: '#000', them: '#1c1c1e', me: '#1c1c1e', acc: '#ededed' }],
    ['pink', '淡粉', { bg: '#fff', room: '#fdf0f3', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#f28cab,#f7b6ca)' }],
    ['green', '淡绿', { bg: '#fff', room: '#eef6f1', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#5db47e,#93d3aa)' }],
    ['haze', '雾蓝', { bg: '#fff', room: '#eef1f5', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8aa2bd,#b4c6d8)' }],
    ['ouhe', '藕荷', { bg: '#fff', room: '#f3eef5', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#a98bbd,#cbb6d8)' }],
    ['oat', '燕麦', { bg: '#fff', room: '#f4f1ec', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#b9a183,#d8c8b0)' }],
    ['sage', '鼠尾草', { bg: '#fff', room: '#eef2ee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8ea98d,#b9cdb8)' }],
    ['apricot', '奶杏', { bg: '#fff', room: '#f8f0ea', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#e5a27c,#f1c6a8)' }],
    ['glacier', '冰川', { bg: '#fff', room: '#ecf5f6', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#74b6bf,#a8d6dc)' }],
    ['bean', '豆沙', { bg: '#fff', room: '#f5eeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#bf8c8c,#d9b3b3)' }],
    ['smoke', '烟灰', { bg: '#fff', room: '#f0f0f0', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8e8e93,#b8b8bd)' }],
];
function mhOf() { const k = S().mh || ''; return MHS.some(m => m[0] === k) ? k : ''; }
function mhName() { return (MHS.find(m => m[0] === mhOf()) || MHS[0])[1]; }
function mhApply() {
    if (!root) return;
    MHS.forEach(m => { if (m[0]) root.classList.remove('pp-mh-' + m[0]); });
    const k = mhOf(); if (k) root.classList.add('pp-mh-' + k);
    root.classList.toggle('pp-notime', !!S().noTime);
    try { damaApply(); } catch (e) { /* ignore */ }
    try { themeApply(); } catch (e) { /* ignore */ }
}
function mhSet(k) { const s = S(); s.mh = k || ''; saveSettings(); mhApply(); }
function mhPreview(v) {
    return `<span class="pp-mh-pv" style="background:${v.bg}"><i class="pp-mh-hd" style="background:${v.bg === '#111113' ? '#1b1b1e' : '#fff'}"></i><span class="pp-mh-room" style="background:${v.room}"><em class="pp-mh-l" style="background:${v.them}"></em><em class="pp-mh-r" style="background:${v.me}"></em></span><i class="pp-mh-bar" style="background:${v.acc}"></i></span>`;
}
function openMhPage(after) {
    push((pg, entry) => {
        entry.onPop = () => { if (after) after(); };
        pg.classList.add('pp-gray');
        const draw = () => {
            const cur = mhOf();
            pg.innerHTML = `${header('美化')}<div class="pp-scroll"><p class="pp-mh-tip">只换聊天页：照星泡（bubble）的聊天室做，顶栏、头像框、ARTIST 标、两边气泡、底栏都一样。点一下就换，随时换回默认。开夜间模式时，任何颜色都会变成纯黑。＋、礼物、括号在聊天右上角 ⋮ 里。</p><div class="pp-set-card pp-mh-tcard"><div class="pp-set-row"><span>聊天里显示时间</span><label class="pp-switch"><input type="checkbox" class="pp-mh-time" ${S().noTime ? '' : 'checked'}><i></i></label></div></div><div class="pp-mh-grid">${MHS.map(([k, n, v]) => `<button type="button" class="pp-mh-i ${k === cur ? 'pp-on' : ''}" data-k="${k}">${mhPreview(v)}<span class="pp-mh-n">${n}${k === cur ? '<em>使用中</em>' : ''}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('change', e => { if (!e.target.classList.contains('pp-mh-time')) return; const s = S(); s.noTime = !e.target.checked; saveSettings(); mhApply(); toast(s.noTime ? '聊天里不显示时间' : '聊天里显示时间'); });
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-mh-i'); if (!b) return;
            const k = b.dataset.k || ''; if (k === mhOf()) return;
            mhSet(k); draw(); toast('已换成「' + mhName() + '」');
        });
    });
}
