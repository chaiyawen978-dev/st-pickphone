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

/* ---------------- 群聊管理（1.3.6 → 1.4.1）：群主 / 管理员 / 拉人 / 踢人 / 禁言 / 群黑名单 / 头衔 ---------------- */
const GME = '@me';   // 手机主人（“我”）在群里的 key；其他成员用名字
const MUTE_FOREVER = 9e15;
// 1.4.1：你永远是群主。以前由别人当群主的群，原群主改成管理员
function gInit(g) {
    if (!Array.isArray(g.admins)) g.admins = [];
    // 1.5.9：角色建的群（g.cown）群主可以是某个角色；其他群仍默认你是群主
    if (g.cown && g.owner && g.owner !== GME && !(g.members || []).includes(g.owner)) g.cown = false;
    if (g.owner !== GME && !g.cown) { const o = g.owner; g.owner = GME; if (o && (g.members || []).includes(o) && !g.admins.includes(o)) g.admins.push(o); }
    g.admins = g.admins.filter(a => a !== g.owner);
    if (!g.mute || typeof g.mute !== 'object') g.mute = {};
    if (!g.titles || typeof g.titles !== 'object') g.titles = {};
    if (!Array.isArray(g.ban)) g.ban = [];
    return g;
}
function gKeyOf(n, ch) { n = String(n || '').trim(); return !n || n === '我' || n === (ch || curChar() || {}).name ? GME : n; }
function gName(k) { return k === GME ? ownerName() : dnName(k); }
function gRole(g, k) { gInit(g); return g.owner === k ? 'owner' : g.admins.includes(k) ? 'admin' : 'member'; }
function gMutedUntil(g, k) { const t = ((g && g.mute) || {})[k]; return t && t > Date.now() ? t : 0; }
function gIsMuted(g, k) { gInit(g); if (gMutedUntil(g, k)) return true; return !!g.muteAll && gRole(g, k) === 'member'; }
function gIsBanned(g, k) { return !!(g && Array.isArray(g.ban) && g.ban.includes(k)); }
function gCan(g, actor, target, act) {
    const ra = gRole(g, actor);
    if (act === 'muteAll') return ra !== 'member';
    if (act === 'title') return ra === 'owner';          // 头衔：只有群主能设（也能给自己设）
    if (act === 'invite' || act === 'ban') return ra === 'owner';
    if (actor === target) return false;
    const rt = gRole(g, target);
    if (act === 'admin') return ra === 'owner';
    return ra === 'owner' || (ra === 'admin' && rt === 'member');   // kick / mute
}
function gSys(g, text) { (g.log = g.log || []).push({ t: 'sys', text }); g.last = text; saveData(); }
function gTitle(g, k) { return String(((g && g.titles) || {})[k] || '').trim(); }
// 名字旁边的小标签：群主 / 管理员 + QQ 式头衔（群主设置的自定义头衔）
function gBadge(g, k) {
    const r = gRole(g, k), t = gTitle(g, k);
    return (r === 'owner' ? '<em class="pp-gbadge pp-gb-o">群主</em>' : r === 'admin' ? '<em class="pp-gbadge pp-gb-a">管理员</em>' : '')
        + (t ? `<em class="pp-gbadge pp-gb-t">${esc(t)}</em>` : '');
}
function muteLeft(t) { if (t >= MUTE_FOREVER - 1) return '永久'; const m = Math.max(1, Math.ceil((t - Date.now()) / 60000)); return m < 60 ? m + '分钟' : m < 1440 ? Math.ceil(m / 60) + '小时' : Math.ceil(m / 1440) + '天'; }
const MUTE_OPTS = [['10分钟', 10], ['1小时', 60], ['1天', 1440]];
const MUTE_MAX = 30 * 1440;   // 自定义最长 30 天
function muteLabel(min) { const o = MUTE_OPTS.find(x => x[1] === min); if (o) return o[0]; return min % 1440 === 0 ? min / 1440 + '天' : min % 60 === 0 ? min / 60 + '小时' : min + '分钟'; }
// 「30」「30分钟」「2小时」「1.5h」「3天」→ 分钟
function parseMute(s) {
    const m = String(s || '').trim().match(/^(\d+(?:\.\d+)?)\s*(分钟|分|m|min|小时|时|h|天|日|d)?$/i); if (!m) return 0;
    const u = (m[2] || '分钟').toLowerCase(); const n = parseFloat(m[1]);
    const min = Math.round(/^(小时|时|h)$/.test(u) ? n * 60 : /^(天|日|d)$/.test(u) ? n * 1440 : n);
    return min > 0 ? Math.min(min, MUTE_MAX) : 0;
}
function gMute(g, k, min) { gInit(g); g.mute[k] = min ? Date.now() + min * 60000 : MUTE_FOREVER; gSys(g, `${gName(k)}被禁言${min ? muteLabel(min) : '（永久）'}`); }
function gUnmute(g, k) { gInit(g); delete g.mute[k]; gSys(g, `${gName(k)}被解除禁言`); }
function gSetAdmin(g, k, on, by) { gInit(g); if (k === g.owner) return; g.admins = g.admins.filter(x => x !== k); if (on) g.admins.push(k); gSys(g, by ? `${gName(by)} 将 ${gName(k)} ${on ? '设为管理员' : '取消管理员'}` : on ? `${gName(k)}被设为管理员` : `${gName(k)}被取消管理员`); }
function gKick(g, k) { gInit(g); const nm = gName(k); g.members = (g.members || []).filter(x => x !== k); g.admins = g.admins.filter(x => x !== k); delete g.mute[k]; delete g.titles[k]; g.kicked = [...new Set([...(g.kicked || []), k])]; gSys(g, `${nm}被移出群聊`); }
function gMuteAll(g, on) { gInit(g); g.muteAll = !!on; gSys(g, on ? '群主或管理员开启了全员禁言' : '全员禁言已关闭'); }
// 拉人：黑名单里的人拉不进来
function gInvite(g, keys) {
    gInit(g);
    const add = (keys || []).filter(k => k && k !== GME && !gIsBanned(g, k) && !(g.members || []).includes(k));
    if (!add.length) return [];
    g.members = [...(g.members || []), ...add];
    g.kicked = (g.kicked || []).filter(x => !add.includes(x));
    gSys(g, `你邀请了${add.map(gName).join('、')}加入群聊`);
    return add;
}
// 群黑名单：在群里的人会先被移出群聊；拉黑后不能再被邀请、不会在群里说话
function gBan(g, k) { gInit(g); if (!k || k === GME || gIsBanned(g, k)) return; if ((g.members || []).includes(k)) gKick(g, k); g.ban.push(k); saveData(); }
function gUnban(g, k) { gInit(g); g.ban = g.ban.filter(x => x !== k); saveData(); }
function gSetTitle(g, k, t) {
    gInit(g); t = clip(String(t || '').replace(/\s+/g, ''), 6);
    if (t === gTitle(g, k)) return false;
    if (t) { g.titles[k] = t; gSys(g, `${gName(k)}获得群主授予的「${t}」头衔`); } else { delete g.titles[k]; gSys(g, `${gName(k)}的头衔被取消`); }
    return true;
}
// 写进提示词：群主、管理员、头衔、谁被禁言 / 踢出 / 拉黑
function gPromptNote(g) {
    gInit(g); const ch = curChar() || { name: 'TA' };
    const nm = k => k === GME ? `${ch.name}（我）` : k;
    const out = [`群主：${nm(g.owner)}`];
    if (g.owner !== GME) out.push(`群主「${g.owner}」如果想设置 / 取消管理员，可以单独写一行「${g.owner}：[设为管理员:成员名]」或「${g.owner}：[取消管理员:成员名]」（只有群主能这样做，偶尔用，不要乱用）`);
    if (g.admins.length) out.push(`管理员：${g.admins.map(nm).join('、')}`);
    const tt = [GME, ...(g.members || [])].filter(k => gTitle(g, k)).map(k => `${nm(k)}「${gTitle(g, k)}」`);
    if (tt.length) out.push(`群头衔（群主给成员设的称号，显示在名字旁边，聊天时可以拿来调侃或称呼）：${tt.join('、')}`);
    const muted = (g.members || []).filter(m => gIsMuted(g, m));
    if (g.muteAll) out.push('现在开启了全员禁言，只有群主和管理员能发言');
    if (muted.length) out.push(`以下成员正在被禁言，不能发任何消息，绝对不要写他们说话：${muted.join('、')}`);
    try { const nt = gNoticeNote(g); if (nt) out.push(nt); } catch (e) { /* ignore */ }
    const gone = [...new Set([...(g.kicked || []), ...g.ban])].filter(x => x !== GME && !(g.members || []).includes(x));
    if (gone.length) out.push(`已被移出群聊或拉黑、不在群里的人（不要写他们说话）：${gone.join('、')}`);
    return out.join('；') + '。';
}
function gSpeakers(g) { gInit(g); return (g.members || []).filter(m => !gIsMuted(g, m) && !gIsBanned(g, m)); }
// 生成结果里去掉被禁言 / 被踢 / 被拉黑的人的消息
function gFilter(g, log) { if (!g || !g.group) return log; gInit(g); return log.filter(x => !(x.t === 'msg' && !x.me && (gIsMuted(g, x.from) || gIsBanned(g, x.from) || ((g.kicked || []).includes(x.from) && !(g.members || []).includes(x.from))))); }
function gMemberLine(g) { return (g.members || []).map(m => { const p = personByName(m); const r = p ? remarkOf(p) : ''; return r ? `${m}（用户给TA的备注：${r}）` : m; }).join('、'); }
function gKeysSorted(g) {
    const order = { owner: 0, admin: 1, member: 2 };
    return [GME, ...(g.members || [])].sort((a, b) => order[gRole(g, a)] - order[gRole(g, b)]);
}
function gMemberRowHTML(g, k) {
    const p = k === GME ? { owner: true, name: ownerName() } : personForName(k);
    const mu = gMutedUntil(g, k); const muteTxt = mu ? `禁言中 · ${muteLeft(mu)}` : (gIsMuted(g, k) ? '全员禁言中' : '');
    return `<button type="button" class="pp-gs-m" data-k="${esc(k)}">${avatarHTML(p, 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}${k === GME ? '（我）' : ''}</b>${gBadge(g, k)}</span>${muteTxt ? `<small class="pp-gs-mu">${esc(muteTxt)}</small>` : ''}</button>`;
}
// 点 / 长按一个成员：查看资料、头衔、管理员、禁言、踢人、拉黑
function gMemberSheet(g, k, after) {
    const items = [];
    const p = k === GME ? null : personByName(k);
    if (p) items.push({ label: '查看资料', fn: () => openPerson(p.id) });
    if (gCan(g, GME, k, 'title')) items.push({ label: gTitle(g, k) ? '修改头衔' : '设置头衔', fn: () => gEditTitle(g, k, after) });
    if (gCan(g, GME, k, 'admin')) items.push(gRole(g, k) === 'admin' ? { label: '取消管理员', fn: () => { gSetAdmin(g, k, false); after(); } } : { label: '设为管理员', fn: () => { gSetAdmin(g, k, true); after(); } });
    if (gCan(g, GME, k, 'mute')) items.push({ label: gMutedUntil(g, k) ? `禁言（剩余${muteLeft(gMutedUntil(g, k))}）` : '禁言', fn: () => gMuteSheet(g, k, after) });
    if (gCan(g, GME, k, 'kick')) items.push({ label: '踢出群聊', danger: true, fn: () => gKickAsk(g, k, after) });
    if (gCan(g, GME, k, 'ban') && k !== GME) items.push({ label: '加入群黑名单', danger: true, fn: async () => { const ok = await dialog({ title: '加入群黑名单', text: `「${gName(k)}」会被移出群聊，之后不能再被邀请进群。`, ok: '拉黑' }); if (ok) { gBan(g, k); toast('已加入群黑名单'); after(); } } });
    if (!items.length) return toast(k === GME ? '这是你自己' : '你没有管理这个成员的权限');
    actionSheet(items);
}
function gMuteSheet(g, k, after) {
    const its = MUTE_OPTS.map(([n, m]) => ({ label: '禁言 ' + n, fn: () => { gMute(g, k, m); after(); } }));
    its.push({ label: '自定义时长', fn: async () => {
        const r = await dialog({ title: '自定义禁言时长', text: '例如 30分钟、2小时、3天（最长 30 天，只写数字按分钟算）', fields: [{ k: 'v', ph: '30分钟' }], ok: '禁言' });
        if (!r) return; const min = parseMute(r.v); if (!min) return toast('没看懂这个时长');
        gMute(g, k, min); after();
    } });
    if (gMutedUntil(g, k)) its.push({ label: '解除禁言', fn: () => { gUnmute(g, k); after(); } });
    actionSheet(its);
}
async function gKickAsk(g, k, after) {
    const r = await dialog({ title: '踢出群聊', text: `确定把「${gName(k)}」移出群聊？`, ok: '踢出', alt: gCan(g, GME, k, 'ban') ? '踢出并拉黑' : '' });
    if (!r) return;
    if (r.__alt) { gBan(g, k); toast('已移出并加入群黑名单'); } else gKick(g, k);
    after();
}
async function gEditTitle(g, k, after) {
    const r = await dialog({ title: '专属头衔', text: `给「${gName(k)}」设置头衔，显示在群聊名字旁边（最多 6 个字，留空 = 取消头衔）`, fields: [{ k: 'v', ph: '如：干饭王', val: gTitle(g, k) }], ok: '保存' });
    if (!r) return;
    if (gSetTitle(g, k, r.v)) { toast(gTitle(g, k) ? '头衔已设置' : '头衔已取消'); after(); }
}
// 长按 + 点按都打开成员菜单
function bindMemberPress(box, fn) {
    let tm = 0, fired = false, sx = 0, sy = 0;
    box.addEventListener('touchstart', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; fired = false; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(tm); tm = setTimeout(() => { fired = true; b.classList.add('pp-press'); setTimeout(() => b.classList.remove('pp-press'), 260); try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } fn(b.dataset.k); }, 480); }, { passive: true });
    box.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) clearTimeout(tm); }, { passive: true });
    box.addEventListener('touchend', () => clearTimeout(tm));
    box.addEventListener('touchcancel', () => clearTimeout(tm));
    box.addEventListener('contextmenu', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; e.preventDefault(); if (!fired) fn(b.dataset.k); });
    box.addEventListener('click', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; if (fired) { fired = false; return; } fn(b.dataset.k); });
}
// 勾选人的通用页（拉人 / 拉黑）
function gPickPage(title, cands, okTxt, done, empty) {
    const sel = [];
    push(pg => {
        pg.classList.add('pp-gray', 'pp-vispg', 'pp-gpick');
        pg.innerHTML = `${header(title, { right: `<button type="button" class="pp-hd-txt pp-gp-ok">${esc(okTxt)}</button>` })}<div class="pp-scroll pp-vis"><div class="pp-vis-g"><div class="pp-vis-list pp-gp-list">${cands.length ? cands.map(c => `<label class="pp-vis-p ${c.dis ? 'pp-gp-dis' : ''}"><input type="checkbox" data-k="${esc(c.k)}" ${c.dis ? 'disabled' : ''}><i></i>${avatarHTML(personForName(c.k), 'pp-av28')}<span>${esc(gName(c.k))}</span>${c.sub ? `<small class="pp-gp-sub">${esc(c.sub)}</small>` : ''}</label>`).join('') : `<p class="pp-wi-empty">${esc(empty || '没有可以选择的人')}</p>`}</div></div></div>`;
        bindBack(pg);
        const okb = pg.querySelector('.pp-gp-ok');
        const upd = () => { okb.textContent = sel.length ? `${okTxt}(${sel.length})` : okTxt; };
        pg.querySelectorAll('.pp-vis-p input').forEach(i => i.addEventListener('change', () => { const k = i.dataset.k; const j = sel.indexOf(k); if (j >= 0) sel.splice(j, 1); if (i.checked) sel.push(k); upd(); }));
        okb.addEventListener('click', () => { if (!sel.length) return toast('请先选择'); pop(); done(sel.slice()); });
    });
}
// 拉人：联系人 + 以前在群里的人；已拉黑的显示但不能选
function gInviteCands(g) {
    gInit(g);
    const ms = g.members || [];
    const names = [...new Set([...(D.contacts || []).map(c => c.name), ...(g.kicked || []), ...g.ban])].filter(n => n && n !== GME && !ms.includes(n));
    return names.map(n => ({ k: n, dis: gIsBanned(g, n), sub: gIsBanned(g, n) ? '群黑名单' : (g.kicked || []).includes(n) ? '曾在群里' : '' }));
}
function gOpenInvite(g, after) {
    if (!gCan(g, GME, null, 'invite')) return toast('只有群主可以邀请成员');
    gPickPage('邀请成员', gInviteCands(g), '邀请', ks => { const a = gInvite(g, ks); if (a.length) toast('已邀请' + a.length + '人'); after(); }, '联系人都已经在群里了');
}
function openGroupBan(g, after) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-gban');
        const draw = () => {
            pg.innerHTML = `${header(`群黑名单(${g.ban.length})`, { right: '<button type="button" class="pp-hd-txt pp-gb-add">添加</button>' })}<div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list">${g.ban.length ? g.ban.map(k => `<div class="pp-gs-m pp-gb-row" data-k="${esc(k)}">${avatarHTML(personForName(k), 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}</b></span><button type="button" class="pp-pill pp-gb-rm" data-k="${esc(k)}">移出</button></div>`).join('') : '<p class="pp-wi-empty">群黑名单是空的</p>'}</div>
<small class="pp-acct-tip pp-gs-role">在群黑名单里的人会被移出群聊，不能再被邀请进群，也不会在群里说话。</small></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-gb-rm').forEach(b => b.addEventListener('click', () => { gUnban(g, b.dataset.k); toast('已移出群黑名单'); draw(); after(); }));
            pg.querySelector('.pp-gb-add').addEventListener('click', () => {
                const ms = (g.members || []).filter(m => gRole(g, m) !== 'owner');
                const others = [...new Set([...(D.contacts || []).map(c => c.name), ...(g.kicked || [])])].filter(n => n && !ms.includes(n) && !gIsBanned(g, n));
                const cands = [...ms.map(k => ({ k, sub: '群成员' })), ...others.map(k => ({ k, sub: '' }))].filter(c => !gIsBanned(g, c.k));
                gPickPage('加入群黑名单', cands, '拉黑', ks => { ks.forEach(k => gBan(g, k)); toast('已加入群黑名单'); draw(); after(); });
            });
        };
        draw();
    });
}
// 群成员页：全部成员（可搜索），点 / 长按成员管理；顶部「邀请」
function openGroupMembers(g, onChange) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-gmem');
        let q = '';
        const draw = () => {
            const keys = gKeysSorted(g).filter(k => !q || gName(k).indexOf(q) >= 0 || k.indexOf(q) >= 0 || gTitle(g, k).indexOf(q) >= 0);
            const st = pg.querySelector('.pp-scroll'); const top = st ? st.scrollTop : 0;
            pg.innerHTML = `${header(`群成员(${(g.members || []).length + 1})`, { right: gCan(g, GME, null, 'invite') ? '<button type="button" class="pp-hd-txt pp-gm-inv">邀请</button>' : '' })}<div class="pp-srch-top"><input type="search" class="pp-srch-in pp-gm-q" placeholder="搜索群成员 / 头衔" value="${esc(q)}"></div><div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list pp-gm-list">${keys.map(k => gMemberRowHTML(g, k)).join('') || '<p class="pp-wi-empty">没有找到</p>'}</div>
<small class="pp-acct-tip pp-gs-role">点一下或长按成员：设置头衔、设为管理员、禁言、踢出群聊、加入群黑名单</small></div>`;
            bindBack(pg);
            const sc = pg.querySelector('.pp-scroll'); if (sc) sc.scrollTop = top;
            const qi = pg.querySelector('.pp-gm-q');
            qi.addEventListener('input', () => { q = qi.value.trim(); const pos = qi.selectionStart; draw(); const n = pg.querySelector('.pp-gm-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* ignore */ } });
            const inv = pg.querySelector('.pp-gm-inv'); if (inv) inv.addEventListener('click', () => gOpenInvite(g, after));
            bindMemberPress(pg.querySelector('.pp-gm-list'), k => gMemberSheet(g, k, after));
        };
        const after = () => { if (pg.isConnected) draw(); refreshTab(); if (onChange) onChange(); };
        draw();
    });
}

function openGroupSettings(g, onChange) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const mine = gRole(g, GME);
            const keys = gKeysSorted(g);
            const roleTxt = { owner: '你是群主：可以邀请成员、设置管理员和头衔、禁言、踢人、管理群黑名单', admin: '你是管理员：可以禁言、踢出普通成员', member: '你是普通成员' }[mine] + (g.owner !== GME ? `（群主是「${gName(g.owner)}」，只有群主能设置管理员）` : '');
            const SHOW = 5;
            pg.innerHTML = `${header(`群聊信息(${keys.length})`)}<div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list"><button type="button" class="pp-set-link pp-gs-all-m">群成员<span class="pp-set-v">共${keys.length}人 · 查看全部</span><span class="pp-chev">${I.chevR}</span></button><div class="pp-gs-ms">${keys.slice(0, SHOW).map(k => gMemberRowHTML(g, k)).join('')}</div>${mine === 'owner' ? `<button type="button" class="pp-gs-m pp-gs-inv"><i class="pp-gs-plus">${I.plus}</i><span class="pp-gs-n"><b>邀请成员</b></span></button>` : ''}</div>
<div class="pp-set-card"><div class="pp-set-row"><span>群聊名称</span><em>${esc(g.name)}</em></div><label class="pp-set-link pp-gs-gav">群头像<span class="pp-set-v">${avatarHTML(g, 'pp-av28')}</span><input type="file" accept="image/*" hidden><span class="pp-chev">${I.chevR}</span></label>${g.avatar ? '<button type="button" class="pp-set-link pp-gs-gav0">恢复默认群头像<span class="pp-chev">' + I.chevR + '</span></button>' : ''}<button type="button" class="pp-set-link pp-gs-mav">成员头像<span class="pp-set-v">给群里的人换头像</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-gs-notice">群公告<span class="pp-set-v">${esc(gNotice(g) ? clip(gNotice(g).text, 14) : '未设置')}</span><span class="pp-chev">${I.chevR}</span></button>${mine === 'owner' ? `<button type="button" class="pp-set-link pp-gs-adm">群管理 · 设置管理员<span class="pp-set-v">${g.admins.length ? g.admins.length + '人' : '无'}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-gs-ban">群黑名单<span class="pp-set-v">${g.ban.length ? g.ban.length + '人' : '无'}</span><span class="pp-chev">${I.chevR}</span></button>` : ''}<div class="pp-set-row"><span>全员禁言</span><label class="pp-switch ${mine === 'member' ? 'pp-dis' : ''}"><input type="checkbox" class="pp-gs-all" ${g.muteAll ? 'checked' : ''} ${mine === 'member' ? 'disabled' : ''}><i></i></label></div><small class="pp-acct-tip pp-gs-role">${roleTxt}</small></div>
<div class="pp-set-card"><div class="pp-set-row"><span>已读回执<small class="pp-set-sub">你发的消息下面显示「N人已读」</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-read" ${readOn(g) ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>消息免打扰<small class="pp-set-sub">收到消息不响铃、不弹通知</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-dnd" ${isMuted(g) ? 'checked' : ''}><i></i></label></div></div>
</div>`;
            bindBack(pg);
            pg.querySelector('.pp-gs-all').addEventListener('change', e => { if (!gCan(g, GME, null, 'muteAll')) { e.target.checked = !!g.muteAll; return toast('只有群主和管理员可以全员禁言'); } gMuteAll(g, e.target.checked); after(); });
            pg.querySelector('.pp-gs-read').addEventListener('change', e => { csOf(g).read = e.target.checked; saveData(); toast(e.target.checked ? '已开启已读回执' : '已关闭已读回执'); if (onChange) onChange(); });
            bindMemberPress(pg.querySelector('.pp-gs-ms'), k => gMemberSheet(g, k, after));
            pg.querySelector('.pp-gs-all-m').addEventListener('click', () => openGroupMembers(g, after));
            const inv = pg.querySelector('.pp-gs-inv'); if (inv) inv.addEventListener('click', () => gOpenInvite(g, after));
            const adm = pg.querySelector('.pp-gs-adm'); if (adm) adm.addEventListener('click', () => gPickPage('设置管理员（勾选的人切换 设为 / 取消）', keys.filter(k => k !== g.owner).map(k => ({ k, sub: gRole(g, k) === 'admin' ? '管理员 · 勾选取消' : '' })), '确定', ks => { ks.forEach(k => gSetAdmin(g, k, gRole(g, k) !== 'admin')); after(); }));
            const ban = pg.querySelector('.pp-gs-ban'); if (ban) ban.addEventListener('click', () => openGroupBan(g, after));
            pg.querySelector('.pp-gs-dnd').addEventListener('change', e => { setFlag('dnd', g, e.target.checked); toast(e.target.checked ? '已开启消息免打扰' : '已关闭消息免打扰'); refreshTab(); });
            pg.querySelector('.pp-gs-notice').addEventListener('click', () => editNotice(g, after));
            const gav = pg.querySelector('.pp-gs-gav input'); if (gav) gav.addEventListener('change', () => readImg(gav.files[0], 240).then(d => { g.avatar = d; saveData(); toast('群头像已更换'); draw(); }).catch(() => toast('图片读取失败')));
            const gav0 = pg.querySelector('.pp-gs-gav0'); if (gav0) gav0.addEventListener('click', () => { delete g.avatar; saveData(); draw(); });
            pg.querySelector('.pp-gs-mav').addEventListener('click', () => openMemberAvatars(g, draw));
        };
        const after = () => { if (pg.isConnected) draw(); refreshTab(); if (onChange) onChange(); };
        draw();
    });
}

/* ---------------- 1.5.9 建群：你或角色都能建群、当群主 ---------------- */
function gCreate(name, members, owner) {
    members = [...new Set((members || []).map(m => clip(String(m || '').trim(), 10)).filter(m => m && m !== GME))].slice(0, 20);
    owner = owner && owner !== GME && members.includes(owner) ? owner : GME;
    const g = { id: uid(), group: true, name: clip(String(name || '').trim(), 16) || members.slice(0, 3).join('、') + '的群', members, last: '', time: '', log: [], owner, cown: owner !== GME, admins: [], mute: {}, titles: {}, ban: [] };
    gSys(g, owner === GME ? `你创建了群聊「${g.name}」` : `${gName(owner)} 创建了群聊「${g.name}」`);
    try { g.time = phoneStamp(g); } catch (e) { /* ignore */ }
    D.groups = [g, ...(D.groups || [])]; saveData(); try { touchChat(g); } catch (e) { /* ignore */ }
    return g;
}
async function gNewGroupUI() {
    if (!D.contacts) return toast('联系人还在生成中');
    const r = await dialog({ title: '发起群聊', fields: [{ k: 'name', label: '群名', ph: '留空自动取名' }], ok: '选择成员' });
    if (!r) return;
    const cands = (D.contacts || []).map(c => ({ k: c.name, sub: c.isUser ? '你' : (c.relation || '') }));
    gPickPage('选择群成员', cands, '下一步', ks => {
        actionSheet([{ label: '我创建（我是群主）', fn: () => gNewDone(r.name, ks, GME) }, ...ks.filter(k => { const p = personByName(k); return !(p && p.isUser); }).map(k => ({ label: `由「${dnName(k)}」创建（TA是群主）`, fn: () => gNewDone(r.name, ks, k) }))], { title: '谁创建这个群？' });
    }, '还没有联系人');
}
function gNewDone(name, ks, owner) { const g = gCreate(name, ks, owner); toast('群聊已创建'); refreshTab(); openChat(g); }
// 模型回复里的群操作：建群 / 角色群主设置管理员。返回去掉操作行的文本
function gActStrip(t, c) {
    const acts = [];
    const out = String(t || '').split(/\r?\n/).map(line => {
        const m = line.match(/^\s*([^：:\[\]]{1,16})\s*[：:]\s*(.*)$/); if (!m) return line;
        const who = m[1].trim(); let rest = m[2];
        rest = rest.replace(/\[\s*(设为管理员|取消管理员)\s*[:：]\s*([^\]]+?)\s*\]/g, (_, a, n) => { acts.push({ k: a === '设为管理员' ? 'admin' : 'unadmin', who, n: n.trim() }); return ''; });
        rest = rest.replace(/\[\s*建群\s*[:：]\s*([^\]|｜]+?)\s*[|｜]\s*([^\]]+?)\s*\]/g, (_, gn, ms) => { acts.push({ k: 'create', who, gname: gn.trim(), ms: ms.split(/[、,，\s]+/).map(x => x.trim()).filter(Boolean) }); return ''; });
        if (rest === m[2]) return line;
        return rest.trim() ? `${m[1]}：${rest.trim()}` : null;
    }).filter(l => l !== null).join('\n');
    return { text: out, acts };
}
function gActApply(c, acts) {
    const ch = curChar() || {};
    (acts || []).forEach(a => {
        try {
            if ((a.k === 'admin' || a.k === 'unadmin') && c && c.group) {
                gInit(c); const by = gKeyOf(a.who); const k = gKeyOf(a.n);
                if (by === GME || by !== c.owner || k === c.owner) return;
                if (k !== GME && !(c.members || []).includes(k)) return;
                if ((a.k === 'admin') === c.admins.includes(k)) return;
                gSetAdmin(c, k, a.k === 'admin', by);
            } else if (a.k === 'create') {
                const who = c && !c.group ? c.name : a.who;
                if (!who || gKeyOf(who) === GME || (D.groups || []).some(g => g.name === a.gname)) return;
                const known = new Set((D.contacts || []).map(x => x.name));
                const ms = [who, ...a.ms.filter(n => n !== '我' && n !== ch.name && known.has(n))];
                gCreate(a.gname, ms, who); toast(`${dnName(who)} 创建了群聊「${clip(a.gname, 16)}」`);
            }
        } catch (e) { console.warn('[捡手机] 群操作', e); }
    });
}

/* 换头像：群成员 / NPC（只有名字的人也能换） */
function setAvatarFor(name, d) {
    const p = personByName(name);
    if (p && !p.owner && !p.isUser && p.id) { if (d) p.avatar = d; else delete p.avatar; }
    D.npcAv = D.npcAv || {}; if (d) D.npcAv[name] = d; else delete D.npcAv[name];
    saveData();
}
function openMemberAvatars(g, after) {
    push((pg, entry) => {
        pg.classList.add('pp-gray'); entry.onPop = () => { if (after) try { after(); } catch (e) { /* ignore */ } };
        const draw = () => {
            const ks = gKeysSorted(g).filter(k => k !== GME);
            pg.innerHTML = `${header('成员头像')}<div class="pp-scroll"><div class="pp-set-card pp-gs-list">${ks.map(k => { const p = personForName(gName(k)); const fixed = p.owner || p.isUser; return `<div class="pp-gs-m pp-mav-row">${avatarHTML(p, 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}</b></span>${fixed ? '<small class="pp-gs-mu">在「我」里改</small>' : `<label class="pp-pill">换头像<input type="file" accept="image/*" hidden data-n="${esc(gName(k))}"></label>${(p.avatar || npcAvOf(gName(k))) ? `<button type="button" class="pp-pill pp-mav-rm" data-n="${esc(gName(k))}">默认</button>` : ''}`}</div>`; }).join('')}</div><small class="pp-acct-tip">只有名字的路人 / NPC 也能换，聊天、群聊、朋友圈里都会用这个头像。</small></div>`;
            pg.querySelectorAll('input[data-n]').forEach(i => i.addEventListener('change', () => readImg(i.files[0], 240).then(d => { setAvatarFor(i.dataset.n, d); toast('已更换'); draw(); }).catch(() => toast('图片读取失败'))));
            pg.querySelectorAll('.pp-mav-rm').forEach(b => b.addEventListener('click', () => { setAvatarFor(b.dataset.n, ''); draw(); }));
        };
        draw();
    });
}
