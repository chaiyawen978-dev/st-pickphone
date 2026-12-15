/* ---------------- 1.4.0 朋友圈可见范围 / 群公告 ---------------- */
const VIS = [['all', '公开', '所有朋友可见'], ['self', '仅自己可见', '只有你自己能看到'], ['some', '部分可见', '选中的朋友可见'], ['hide', '不给谁看', '选中的朋友不可见']];
const LOCK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
function visNorm(v) { v = v && typeof v === 'object' ? v : {}; return { m: VIS.some(x => x[0] === v.m) ? v.m : 'all', names: Array.isArray(v.names) ? v.names.filter(Boolean) : [] }; }
function visText(v) { v = visNorm(v); const n = (VIS.find(x => x[0] === v.m) || VIS[0])[1]; return (v.m === 'some' || v.m === 'hide') && v.names.length ? `${n}（${v.names.map(dnName).join('、')}）` : n; }
// 能看到这条动态的联系人（真名）
function visNames(post) {
    const all = (D.contacts || []).map(c => c.name);
    const v = visNorm(post && post.vis);
    if (v.m === 'self') return [];
    if (v.m === 'some') return all.filter(n => v.names.includes(n));
    if (v.m === 'hide') return all.filter(n => !v.names.includes(n));
    return all;
}
function visTag(m) { const v = visNorm(m.vis); if (v.m === 'all') return ''; return `<span class="pp-mo-vis" title="${esc(visText(v))}">${LOCK_IC}${esc((VIS.find(x => x[0] === v.m) || VIS[0])[1])}</span>`; }
// 选可见范围：公开 / 仅自己可见 / 部分可见 / 不给谁看（后两项可以勾选联系人）
function openVisPick(cur, done) {
    let v = visNorm(cur); v = { m: v.m, names: v.names.slice() };
    push((pg, entry) => {
        pg.classList.add('pp-gray', 'pp-vispg');
        const people = (D.contacts || []);
        const draw = () => {
            pg.innerHTML = `${header('谁可以看', { right: '<button type="button" class="pp-hd-txt pp-vis-ok">完成</button>' })}<div class="pp-scroll pp-vis">${VIS.map(([k, n, sub]) => `<div class="pp-vis-g"><button type="button" class="pp-vis-r ${v.m === k ? 'pp-on' : ''}" data-m="${k}"><i class="pp-vis-dot"></i><span><b>${n}</b><small>${sub}</small></span></button>${(k === 'some' || k === 'hide') && v.m === k ? `<div class="pp-vis-list">${people.length ? people.map(p => `<label class="pp-vis-p"><input type="checkbox" data-n="${esc(p.name)}" ${v.names.includes(p.name) ? 'checked' : ''}><i></i>${avatarHTML(p, 'pp-av28')}<span>${esc(dn(p))}</span></label>`).join('') : '<p class="pp-wi-empty">还没有联系人</p>'}</div>` : ''}</div>`).join('')}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-vis-r').forEach(b => b.addEventListener('click', () => { if (v.m !== b.dataset.m) { v.m = b.dataset.m; v.names = []; } draw(); }));
            pg.querySelectorAll('.pp-vis-p input').forEach(i => i.addEventListener('change', () => { const n = i.dataset.n; v.names = v.names.filter(x => x !== n); if (i.checked) v.names.push(n); }));
            pg.querySelector('.pp-vis-ok').addEventListener('click', () => {
                if ((v.m === 'some' || v.m === 'hide') && !v.names.length) return toast(v.m === 'some' ? '请选择可以看的朋友' : '请选择不给谁看');
                pop(); done({ m: v.m, names: v.m === 'some' || v.m === 'hide' ? v.names.slice() : [] });
            });
        };
        draw();
        void entry;
    });
}

/* ---------------- 群公告 ---------------- */
const MEGA_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10"/></svg>';
function gNotice(g) { const n = g && g.notice; return n && n.text ? n : null; }
function gNoticeNote(g) { const n = gNotice(g); return n ? `群公告（大家都看得到，聊天要符合公告）：${clip(n.text, 300)}` : ''; }
function noticeCardHTML(x) { return `<div class="pp-gnc"><div class="pp-gnc-h"><i class="pp-gnc-ic">${MEGA_IC}</i><b>群公告</b><small>${esc(x.by || '')}</small></div><p>${esc(x.text || '')}</p></div>`; }
async function editNotice(g, after) {
    gInit(g);
    const cur = gNotice(g);
    const can = gRole(g, GME) !== 'member';
    if (!can) {
        if (!cur) return toast('还没有群公告，只有群主和管理员可以发布');
        return showNotice(g);
    }
    const r = await dialog({ title: '群公告', text: '发布后群成员进群时都会看到', fields: [{ k: 'v', type: 'textarea', ph: '填写群公告（留空 = 删除公告）', val: cur ? cur.text : '' }], ok: '发布' });
    if (!r) return;
    const v = String(r.v || '').trim().slice(0, 500);
    if (!v) { if (cur) { delete g.notice; delete g.noticeSeen; (g.log = g.log || []).push({ t: 'sys', text: '你删除了群公告' }); saveData(); toast('已删除群公告'); } if (after) after(); return; }
    if (cur && cur.text === v) { if (after) after(); return; }
    g.notice = { text: v, by: ownerName(), at: Date.now() };
    (g.log = g.log || []).push({ t: 'sys', k: 'notice', text: v, by: ownerName(), tm: phoneStamp(g) });
    delete g.rr; g.last = '[群公告] ' + clip(v, 30); g.time = nowHM();
    saveData(); toast('群公告已发布'); refreshTab(); if (after) after();
}
// 进群时弹出（每条公告只弹一次）；也可以从菜单随时看
function showNotice(g, auto) {
    const n = gNotice(g); if (!n) { if (!auto) toast('还没有群公告'); return false; }
    if (auto && g.noticeSeen === n.at) return false;
    g.noticeSeen = n.at; saveData();
    const d = new Date(n.at);
    dialog({ title: '群公告', html: true, text: `<div class="pp-gn-dlg"><div class="pp-gn-by">${esc(n.by || '')} · ${d.getMonth() + 1}月${d.getDate()}日 ${z2(d.getHours())}:${z2(d.getMinutes())}</div><div class="pp-gn-tx">${esc(n.text)}</div></div>`, ok: '我知道了', cancel: false });
    return true;
}
