/* ---------------- 备注（1.3.6）：只改显示名，提示词里仍用真名 ---------------- */
// 存在当前手机（账号）的数据里，所以登角色的号 / 自己的号各存各的
function remarkOf(p) { if (!p || p.group || isOwnerP(p) || !D) return ''; return String((D.remark || {})[p.id] || '').trim(); }
function setRemark(p, v) { D.remark = D.remark || {}; v = clip(String(v || '').trim(), 16); if (v && v !== p.name) D.remark[p.id] = v; else delete D.remark[p.id]; saveData(); }
function dn(p) { return remarkOf(p) || (p && p.name) || ''; }
function dnName(n) { const p = n ? personByName(n) : null; return p ? dn(p) : (n || ''); }
function remarkNote(p) { const r = remarkOf(p); return r ? `用户给TA的备注：${r}（只是手机上的显示名，TA的真名仍是「${p.name}」，说话人写真名）` : ''; }
// 群聊列表最后一条的「某人：」前缀也换成备注
function lastDisp(c) { const t = String(c.last || ''); if (!c.group) return t; const m = t.match(/^([^：:]{1,12})[：:]/); return m ? dnName(m[1]) + '：' + t.slice(m[0].length) : t; }
async function editRemark(p, after) {
    const r = await dialog({ title: '设置备注', text: `留空则显示原名「${p.name}」`, fields: [{ k: 'v', ph: p.name, val: remarkOf(p) }], ok: '保存' });
    if (!r) return;
    setRemark(p, r.v); toast(remarkOf(p) ? '备注已保存' : '已恢复原名'); refreshTab(); if (after) after();
    try { document.querySelectorAll('#pp-root .pp-chatpage').forEach(pg => { if (pg._chatId !== p.id) return; const t = pg.querySelector('.pp-hd-t'); if (t) t.textContent = dn(p); if (pg._refresh) pg._refresh(); }); } catch (e) { /* ignore */ }
}

/* ---------------- 群聊管理（1.3.6）：群主 / 管理员 / 踢人 / 禁言 ---------------- */
const GME = '@me';   // 手机主人（“我”）在群里的 key；其他成员用名字
const MUTE_FOREVER = 9e15;
function gInit(g) {
    if (!g.owner) g.owner = GME;
    if (!Array.isArray(g.admins)) g.admins = [];
    if (!g.mute || typeof g.mute !== 'object') g.mute = {};
    return g;
}
function gKeyOf(n, ch) { n = String(n || '').trim(); return !n || n === '我' || n === (ch || curChar() || {}).name ? GME : n; }
function gName(k) { return k === GME ? ownerName() : dnName(k); }
function gRole(g, k) { gInit(g); return g.owner === k ? 'owner' : g.admins.includes(k) ? 'admin' : 'member'; }
function gMutedUntil(g, k) { const t = ((g && g.mute) || {})[k]; return t && t > Date.now() ? t : 0; }
function gIsMuted(g, k) { gInit(g); if (gMutedUntil(g, k)) return true; return !!g.muteAll && gRole(g, k) === 'member'; }
function gCan(g, actor, target, act) {
    const ra = gRole(g, actor);
    if (act === 'muteAll') return ra !== 'member';
    if (actor === target) return false;
    const rt = gRole(g, target);
    if (act === 'admin') return ra === 'owner';
    return ra === 'owner' || (ra === 'admin' && rt === 'member');   // kick / mute
}
function gSys(g, text) { (g.log = g.log || []).push({ t: 'sys', text }); g.last = text; saveData(); }
function gBadge(g, k) { const r = gRole(g, k); return r === 'owner' ? '<em class="pp-gbadge pp-gb-o">群主</em>' : r === 'admin' ? '<em class="pp-gbadge pp-gb-a">管理员</em>' : ''; }
function muteLeft(t) { if (t >= MUTE_FOREVER - 1) return '永久'; const m = Math.max(1, Math.ceil((t - Date.now()) / 60000)); return m < 60 ? m + '分钟' : m < 1440 ? Math.ceil(m / 60) + '小时' : Math.ceil(m / 1440) + '天'; }
const MUTE_OPTS = [['10分钟', 10], ['1小时', 60], ['12小时', 720], ['1天', 1440], ['永久', 0]];
function gMute(g, k, min) { gInit(g); g.mute[k] = min ? Date.now() + min * 60000 : MUTE_FOREVER; gSys(g, `${gName(k)}被禁言${min ? MUTE_OPTS.find(o => o[1] === min)[0] : '（永久）'}`); }
function gUnmute(g, k) { gInit(g); delete g.mute[k]; gSys(g, `${gName(k)}被解除禁言`); }
function gSetAdmin(g, k, on) { gInit(g); g.admins = g.admins.filter(x => x !== k); if (on) g.admins.push(k); gSys(g, on ? `${gName(k)}被设为管理员` : `${gName(k)}被取消管理员`); }
function gKick(g, k) { gInit(g); const nm = gName(k); g.members = (g.members || []).filter(x => x !== k); g.admins = g.admins.filter(x => x !== k); delete g.mute[k]; g.kicked = [...new Set([...(g.kicked || []), k])]; gSys(g, `${nm}被移出群聊`); }
function gMuteAll(g, on) { gInit(g); g.muteAll = !!on; gSys(g, on ? '群主或管理员开启了全员禁言' : '全员禁言已关闭'); }
// 写进提示词：群主、管理员、谁被禁言
function gPromptNote(g) {
    gInit(g); const ch = curChar() || { name: 'TA' };
    const nm = k => k === GME ? `${ch.name}（我）` : k;
    const out = [`群主：${nm(g.owner)}`];
    if (g.admins.length) out.push(`管理员：${g.admins.map(nm).join('、')}`);
    const muted = (g.members || []).filter(m => gIsMuted(g, m));
    if (g.muteAll) out.push('现在开启了全员禁言，只有群主和管理员能发言');
    if (muted.length) out.push(`以下成员正在被禁言，不能发任何消息，绝对不要写他们说话：${muted.join('、')}`);
    try { const nt = gNoticeNote(g); if (nt) out.push(nt); } catch (e) { /* ignore */ }
    if ((g.kicked || []).length) out.push(`已被移出群聊、不在群里的人（不要写他们说话）：${g.kicked.filter(x => x !== GME).join('、')}`);
    return out.join('；') + '。';
}
function gSpeakers(g) { gInit(g); return (g.members || []).filter(m => !gIsMuted(g, m)); }
// 生成结果里去掉被禁言 / 被踢的人的消息
function gFilter(g, log) { if (!g || !g.group) return log; gInit(g); return log.filter(x => !(x.t === 'msg' && !x.me && (gIsMuted(g, x.from) || (g.kicked || []).includes(x.from)))); }
function gMemberLine(g) { return (g.members || []).map(m => { const p = personByName(m); const r = p ? remarkOf(p) : ''; return r ? `${m}（用户给TA的备注：${r}）` : m; }).join('、'); }

function openGroupSettings(g, onChange) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const mine = gRole(g, GME);
            const keys = [GME, ...(g.members || [])];
            const order = { owner: 0, admin: 1, member: 2 };
            keys.sort((a, b) => order[gRole(g, a)] - order[gRole(g, b)]);
            const roleTxt = { owner: '你是群主：可以设置管理员、踢人、禁言', admin: '你是管理员：可以禁言、踢出普通成员', member: '你是普通成员' }[mine];
            pg.innerHTML = `${header(`群聊信息(${keys.length})`)}<div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list">${keys.map(k => { const p = k === GME ? { owner: true, name: ownerName() } : personForName(k); const mu = gMutedUntil(g, k); const muteTxt = mu ? `禁言中 · ${muteLeft(mu)}` : (gIsMuted(g, k) ? '全员禁言中' : ''); return `<button type="button" class="pp-gs-m" data-k="${esc(k)}">${avatarHTML(p, 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}${k === GME ? '（我）' : ''}</b>${gBadge(g, k)}</span>${muteTxt ? `<small class="pp-gs-mu">${esc(muteTxt)}</small>` : ''}</button>`; }).join('')}</div>
<div class="pp-set-card"><div class="pp-set-row"><span>群聊名称</span><em>${esc(g.name)}</em></div><button type="button" class="pp-set-link pp-gs-notice">群公告<span class="pp-set-v">${esc(gNotice(g) ? clip(gNotice(g).text, 14) : '未设置')}</span><span class="pp-chev">${I.chevR}</span></button><div class="pp-set-row"><span>全员禁言</span><label class="pp-switch ${mine === 'member' ? 'pp-dis' : ''}"><input type="checkbox" class="pp-gs-all" ${g.muteAll ? 'checked' : ''} ${mine === 'member' ? 'disabled' : ''}><i></i></label></div><small class="pp-acct-tip pp-gs-role">${roleTxt}</small></div>
<div class="pp-set-card"><div class="pp-set-row"><span>已读回执<small class="pp-set-sub">你发的消息下面显示「N人已读」</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-read" ${readOn(g) ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>消息免打扰<small class="pp-set-sub">收到消息不响铃、不弹通知</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-dnd" ${isMuted(g) ? 'checked' : ''}><i></i></label></div></div>
</div>`;
            bindBack(pg);
            pg.querySelector('.pp-gs-all').addEventListener('change', e => { if (!gCan(g, GME, null, 'muteAll')) { e.target.checked = !!g.muteAll; return toast('只有群主和管理员可以全员禁言'); } gMuteAll(g, e.target.checked); after(); });
            pg.querySelector('.pp-gs-read').addEventListener('change', e => { csOf(g).read = e.target.checked; saveData(); toast(e.target.checked ? '已开启已读回执' : '已关闭已读回执'); if (onChange) onChange(); });
            pg.querySelectorAll('.pp-gs-m').forEach(b => b.addEventListener('click', () => memberSheet(b.dataset.k)));
            pg.querySelector('.pp-gs-dnd').addEventListener('change', e => { setFlag('dnd', g, e.target.checked); toast(e.target.checked ? '已开启消息免打扰' : '已关闭消息免打扰'); refreshTab(); });
            pg.querySelector('.pp-gs-notice').addEventListener('click', () => editNotice(g, after));
        };
        const after = () => { draw(); refreshTab(); if (onChange) onChange(); };
        const memberSheet = k => {
            const items = [];
            const p = k === GME ? null : personByName(k);
            if (p) items.push({ label: '查看资料', fn: () => openPerson(p.id) });
            if (gCan(g, GME, k, 'admin')) items.push(gRole(g, k) === 'admin' ? { label: '取消管理员', fn: () => { gSetAdmin(g, k, false); after(); } } : { label: '设为管理员', fn: () => { gSetAdmin(g, k, true); after(); } });
            if (gCan(g, GME, k, 'mute')) {
                if (gMutedUntil(g, k)) items.push({ label: '解除禁言', fn: () => { gUnmute(g, k); after(); } });
                else items.push({ label: '禁言', fn: () => actionSheet(MUTE_OPTS.map(([n, m]) => ({ label: '禁言 ' + n, fn: () => { gMute(g, k, m); after(); } }))) });
            }
            if (gCan(g, GME, k, 'kick')) items.push({ label: '踢出群聊', danger: true, fn: async () => { const ok = await dialog({ title: '踢出群聊', text: `确定把「${gName(k)}」移出群聊？`, ok: '踢出' }); if (ok) { gKick(g, k); after(); } } });
            if (!items.length) return toast(k === GME ? '这是你自己' : '你没有管理这个成员的权限');
            actionSheet(items);
        };
        draw();
    });
}
