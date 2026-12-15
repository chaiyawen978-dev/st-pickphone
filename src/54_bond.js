/* ---------------- 1.4.0 动态壁纸 / 亲密度解锁背景 / 记忆时间线 / 共同相册 / 生日提醒 ---------------- */
// 动态壁纸：值写成 'dyn:键'，聊天页挂 pp-dyn-键（纯 CSS 动画，系统开了“减少动态效果”时停住）
const DYN = [['aurora', '流光'], ['stars', '星空'], ['snow', '飘雪'], ['sakura', '樱花'], ['bubble', '泡泡']];
function dynKey(v) { const m = String(v || '').match(/^dyn:([a-z]+)$/); return m && DYN.some(x => x[0] === m[1]) ? m[1] : ''; }
function dynName(v) { const k = dynKey(v); return k ? (DYN.find(x => x[0] === k) || [])[1] : ''; }
// 和某个人的专属背景（亲密度解锁）：[键, 名字, 背景, 需要的亲密度]
const IBG = [
    ['mist', '雾蓝', 'linear-gradient(#dfe8f1,#c9d7e6)', 0],
    ['cream', '奶油', 'linear-gradient(#fff8e6,#fbecc8)', 0],
    ['peach', '蜜桃', 'linear-gradient(160deg,#ffe3e0,#ffc9cf 60%,#ffd9c9)', 10],
    ['mint', '薄荷', 'linear-gradient(160deg,#e3f7ee,#c6ecd9)', 30],
    ['lilac', '丁香', 'linear-gradient(160deg,#efe6fb,#d9cbf3)', 50],
    ['dusk', '黄昏', 'linear-gradient(#ffd7b0,#f6b5a6 55%,#b9a3d6)', 80],
    ['dyn:aurora', '流光', '', 100],
    ['dyn:bubble', '泡泡', '', 150],
    ['dyn:stars', '星空', '', 200],
    ['dyn:sakura', '樱花', '', 300],
    ['dyn:snow', '飘雪', '', 400],
];
function ibgVal(it) { return it[0].indexOf('dyn:') === 0 ? it[0] : it[2]; }
function bgOf(c) { const own = c && !c.group && (D.cbg || {})[c.id]; return own || D.chatBg || ''; }
// 给聊天页挂背景（专属背景 > 全局背景）
function applyChatBg(pg, c) {
    if (!pg) return;
    DYN.forEach(x => pg.classList.remove('pp-dyn-' + x[0])); pg.classList.remove('pp-dyn');
    const v = bgOf(c); const k = dynKey(v);
    if (k) { pg.style.removeProperty('--pp-chatbg'); pg.classList.add('pp-dyn', 'pp-dyn-' + k); }
    else if (v) pg.style.setProperty('--pp-chatbg', v);
    else pg.style.removeProperty('--pp-chatbg');
    // 1.4.3 设了背景：日间、夜间都显示（夜间只加一层暗色）；没设背景：夜间用纯深色底
    pg.classList.toggle('pp-hasbg', !!v);
}
function reBg(id) { stack.forEach(e => { if (e.el._chatId && (!id || e.el._chatId === id)) { const c = findChat(e.el._chatId); if (c) applyChatBg(e.el, c); } }); }
function bgThumb(v, extra) { const k = dynKey(v); return k ? `class="pp-bg-i pp-dyn pp-dyn-${k} ${extra || ''}"` : `class="pp-bg-i ${extra || ''}" style="background:${v}"`; }
function cbgName(p) { const v = (D.cbg || {})[p.id]; if (!v) return '跟随默认'; const it = IBG.find(x => ibgVal(x) === v); return it ? it[1] : '自定义'; }
function openIntimBg(p, after) {
    push((pg, entry) => {
        entry.onPop = () => { reBg(p.id); if (after) after(); };
        pg.classList.add('pp-white', 'pp-ibgpg');
        const draw = () => {
            const v = intimOf(p.id), cur = (D.cbg || {})[p.id] || '';
            pg.innerHTML = `${header('专属聊天背景')}<div class="pp-scroll"><p class="pp-skin-tip">只对和「${esc(dn(p))}」的聊天生效 · 当前亲密度 <b>${v}</b></p><div class="pp-bggrid pp-ibg-grid"><button type="button" class="pp-bg-i pp-ibg-def ${cur ? '' : 'pp-on'}" data-k=""><span>跟随默认</span></button>${IBG.map(it => {
                const lock = v < it[3], val = ibgVal(it);
                return `<button type="button" ${bgThumb(val, (cur === val ? 'pp-on ' : '') + (lock ? 'pp-ibg-lk' : ''))} data-k="${esc(it[0])}"><span class="pp-ibg-n">${lock ? '🔒 ' : ''}${esc(it[1])}${dynKey(val) ? '<em>动态</em>' : ''}</span>${lock ? `<small>亲密度${it[3]}解锁</small>` : ''}</button>`;
            }).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-bg-i[data-k]'); if (!b) return;
            D.cbg = D.cbg || {};
            if (!b.dataset.k) { delete D.cbg[p.id]; saveData(); draw(); reBg(p.id); return toast('已恢复默认背景'); }
            const it = IBG.find(x => x[0] === b.dataset.k); if (!it) return;
            if (intimOf(p.id) < it[3]) return toast(`亲密度达到${it[3]}解锁「${it[1]}」`);
            D.cbg[p.id] = ibgVal(it); saveData(); draw(); reBg(p.id);
            toast(`已换成「${it[1]}」背景`);
        });
    });
}

/* ---------------- 记忆时间线 ---------------- */
const TL_IC = { met: '👋', intim: '💗', gift: '🎁', call: '📞', album: '📷', bday: '🎂', care: '★', event: '📌', note: '✏️', hb: '🧧', st: '🍺' };
const INTIM_MARKS = [10, 50, 100, 200, 300, 520, 1000];
function tlOf(id) { D.tl = D.tl || {}; if (!Array.isArray(D.tl[id])) D.tl[id] = []; return D.tl[id]; }
function tlDate(at) { const p = zParts(at ? new Date(at) : null); return `${p.y}-${z2(p.mo)}-${z2(p.d)} ${z2(p.h)}:${z2(p.m)}`; }
function tlAdd(id, kind, title, text, key) {
    if (!id || !D) return null;
    const a = tlOf(id); if (key && a.some(x => x.key === key)) return null;
    const it = { id: uid(), kind, title: clip(title, 40), text: clip(text || '', 200), at: Date.now(), date: tlDate() };
    if (key) it.key = key;
    a.push(it); if (a.length > 300) a.splice(0, a.length - 300);
    saveData(); return it;
}
function tlIntim(id, before, after) { INTIM_MARKS.forEach(m => { if (before < m && after >= m) tlAdd(id, 'intim', `亲密度达到 ${m}`, '你们的关系又近了一步', 'intim:' + m); }); }
// 时间线 = 自动记下的 + 手动添加的 + 「事件」里生成的共同经历
function tlAll(p) {
    const a = tlOf(p.id).slice();
    ((D.events || {})[p.id] || []).forEach((e, i) => a.push({ id: 'ev' + i, kind: 'event', title: e.title || '共同经历', text: e.text || '', date: e.time || '', at: 0, ev: true }));
    return a.sort((x, y) => (y.at || 0) - (x.at || 0));
}
function tlPrompt(p) { const a = tlOf(p.id).filter(x => x.kind !== 'intim').slice(-8); return a.length ? '记忆时间线里的关键时刻：\n' + a.map(x => `· ${x.date} ${x.title}${x.text ? '：' + x.text : ''}`).join('\n') : ''; }
function openTimeline(p) {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-tlpg');
        const draw = () => {
            const a = tlAll(p);
            pg.innerHTML = `${header('记忆时间线', { right: `<button type="button" class="pp-ib pp-tl-add" aria-label="添加">${I.plus}</button>` })}<div class="pp-scroll"><p class="pp-skin-tip">你和「${esc(dn(p))}」之间的重要时刻，自动记录，也可以手动添加</p>${a.length ? `<div class="pp-mtl">${a.map(x => `<div class="pp-mtl-i" data-id="${esc(x.id)}" role="button"><i class="pp-mtl-dot">${TL_IC[x.kind] || '•'}</i><div class="pp-mtl-c"><small>${esc(x.date || '')}${x.ev ? ' · 共同经历' : ''}</small><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}</div></div>`).join('')}</div>` : `<div class="pp-wempty">${EMPTY_IC}<b>还没有记忆</b><span>和 TA 多聊聊天、送礼物、打电话，这里会慢慢记下你们的重要时刻</span></div>`}</div>`;
            bindBack(pg);
            pg.querySelector('.pp-tl-add').addEventListener('click', async () => {
                const r = await dialog({ title: '添加一个时刻', fields: [{ k: 't', ph: '标题，如：第一次一起看海' }, { k: 'x', type: 'textarea', ph: '发生了什么（选填）' }], ok: '添加' });
                if (!r || !r.t) return; tlAdd(p.id, 'note', r.t, r.x); draw(); toast('已添加到时间线');
            });
            pg.querySelectorAll('.pp-mtl-i').forEach(b => b.addEventListener('click', () => {
                const it = tlOf(p.id).find(x => x.id === b.dataset.id); if (!it) return;
                actionSheet([{ label: '删除这条记忆', danger: true, fn: () => { const a = tlOf(p.id); const i = a.indexOf(it); if (i >= 0) a.splice(i, 1); saveData(); draw(); toast('已删除'); } }]);
            }));
        };
        draw();
    });
}

/* ---------------- 共同相册 ---------------- */
function albumOf(id) { D.album = D.album || {}; if (!Array.isArray(D.album[id])) D.album[id] = []; return D.album[id]; }
// 聊天里你们互发的照片自动收进相册
function albumSync(p) {
    const a = albumOf(p.id); const c = chatOf(p); let n = 0;
    ((c && c.log) || []).forEach(x => {
        if (!x || x.t !== 'msg' || x.k !== 'img') return;
        if (!x.id) x.id = uid();
        if (a.some(y => y.mid === x.id) || (D.albumDel || {})[x.id]) return;
        a.push({ id: uid(), mid: x.id, src: '', cap: x.text || '照片', by: x.me ? 'me' : 'ta', at: Date.now(), date: x.tm || '', from: 'chat' }); n++;
    });
    if (n) saveData();
    return a;
}
function albumPrompt(p) { const a = ((D.album || {})[p.id] || []).filter(x => x.cap).slice(-6); return a.length ? `你们的共同相册里有这些照片：${a.map(x => x.cap).join('、')}` : ''; }
function photoHTML(x, cls) { return x.src ? `<span class="${cls} pp-ph-img"><img src="${esc(x.src)}" alt=""></span>` : `<span class="${cls} pp-ph-txt">${I.photo}<em>${esc(clip(x.cap || '照片', 18))}</em></span>`; }
function openAlbum(p) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-albpg');
        const who = x => x.by === 'me' ? ownerName() : dn(p);
        const draw = () => {
            const a = albumSync(p).slice().reverse();
            pg.innerHTML = `${header('共同相册', { right: `<button type="button" class="pp-ib pp-alb-add" aria-label="添加照片">${I.plus}</button>` })}<div class="pp-scroll"><div class="pp-alb-hd">${avatarHTML({ owner: true, name: ownerName() }, 'pp-av38')}<i>${I.heartF}</i>${avatarHTML(isOwnerP(p) ? { isUser: true, name: userName() } : p, 'pp-av38')}<span>和「${esc(dn(p))}」的共同相册 · ${a.length} 张</span></div>${a.length ? `<div class="pp-alb-grid">${a.map(x => `<button type="button" class="pp-alb-i" data-id="${esc(x.id)}">${photoHTML(x, 'pp-alb-ph')}</button>`).join('')}</div>` : `<div class="pp-wempty">${EMPTY_IC}<b>相册还是空的</b><span>聊天里互发的照片会自动收进来，也可以点右上角 + 上传</span></div>`}<input type="file" accept="image/*" class="pp-alb-file" hidden></div>`;
            bindBack(pg);
            const fi = pg.querySelector('.pp-alb-file');
            const add = (src, cap) => { albumOf(p.id).push({ id: uid(), src: src || '', cap: cap || '照片', by: 'me', at: Date.now(), date: tlDate(), from: 'up' }); tlAdd(p.id, 'album', '在共同相册里放了一张照片', cap || ''); saveData(); draw(); toast('已放进共同相册'); };
            fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (!f) return; readImg(f, 900).then(async d => { const r = await dialog({ title: '照片说明', fields: [{ k: 'v', ph: '写点什么（选填）' }], ok: '保存' }); add(d, (r && r.v) || ''); }).catch(() => toast('图片读取失败')); });
            pg.querySelector('.pp-alb-add').addEventListener('click', () => actionSheet([
                { label: '从手机相册上传', fn: () => fi.click() },
                { label: '描述一张照片', fn: async () => { const r = await dialog({ title: '描述一张照片', fields: [{ k: 'v', ph: '照片里拍的是什么' }], ok: '放进相册' }); if (r && r.v) add('', r.v); } },
            ]));
            pg.querySelectorAll('.pp-alb-i').forEach(b => b.addEventListener('click', () => {
                const x = albumOf(p.id).find(y => y.id === b.dataset.id); if (!x) return;
                const l = layer();
                const ov = el(`<div class="pp-ov pp-ov-c pp-alb-view"><div class="pp-alb-v">${photoHTML(x, 'pp-alb-big')}<p>${esc(x.cap || '')}</p><small>${esc(who(x))}${x.from === 'chat' ? ' · 来自聊天' : ''}${x.date ? ' · ' + esc(x.date) : ''}</small><div class="pp-dlg-b"><button type="button" class="pp-dlg-no pp-alb-del">删除</button><button type="button" class="pp-dlg-ok">关闭</button></div></div></div>`);
                l.innerHTML = ''; l.appendChild(ov);
                ov.addEventListener('click', e => {
                    if (e.target.closest('.pp-alb-del')) { const a = albumOf(p.id); const i = a.indexOf(x); if (i >= 0) { if (x.mid) { (D.albumDel = D.albumDel || {})[x.mid] = 1; } a.splice(i, 1); saveData(); } closeLayer(); draw(); toast('已从相册删除'); return; }
                    if (e.target === ov || e.target.closest('.pp-dlg-ok')) closeLayer();
                });
                requestAnimationFrame(() => ov.classList.add('pp-in'));
            }));
        };
        draw();
    });
}

/* ---------------- 生日提醒 ---------------- */
function bdayOf(id) { const v = ((D && D.bday) || {})[id]; return /^\d{2}-\d{2}$/.test(v || '') ? v : ''; }
function bdayParse(s) {
    const m = String(s || '').trim().match(/^(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/); if (!m) return '';
    const mo = +m[1], d = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]) return '';
    return z2(mo) + '-' + z2(d);
}
// 距离下一次生日还有几天（0 = 今天）；按「所在地区」的现实日期
function bdayLeft(md) {
    if (!md) return -1; const p = zParts(); const [mo, d] = md.split('-').map(Number);
    const t0 = Date.UTC(p.y, p.mo - 1, p.d);
    let t = Date.UTC(p.y, mo - 1, d); if (mo === 2 && d === 29 && new Date(t).getUTCMonth() !== 1) t = Date.UTC(p.y, 2, 1);
    if (t < t0) { t = Date.UTC(p.y + 1, mo - 1, d); }
    return Math.round((t - t0) / 864e5);
}
function bdayToday(id) { return bdayLeft(bdayOf(id)) === 0; }
function bdayPeople() { if (!D) return []; return [personById('owner'), ...(D.contacts || []), ...(D.extra || [])].filter(Boolean); }
function bdayWho(p) { return isOwnerP(p) ? `${ownerName()}（机主）` : p.isUser ? `${dn(p)}（你）` : dn(p); }
function bdayLine(md) { if (!md) return '未设置'; const [mo, d] = md.split('-').map(Number); return `${mo}月${d}日`; }
function bdayPromptNote(c) {
    const out = []; const ch = curChar() || { name: 'TA' };
    if (c && !c.group && bdayToday(c.id)) out.push(`今天是「${pName(c)}」的生日。`);
    if (bdayToday('owner')) out.push(`今天是「${ch.name}」的生日，对方知道的话可能会祝福。`);
    return out.join('');
}
async function editBday(p, after) {
    const r = await dialog({ title: `${bdayWho(p)}的生日`, text: '格式：月-日，如 03-15（留空 = 清除）', fields: [{ k: 'v', ph: '03-15', val: bdayOf(p.id) }], ok: '保存' });
    if (!r) return;
    D.bday = D.bday || {};
    if (!r.v) { delete D.bday[p.id]; saveData(); toast('已清除生日'); if (after) after(); return; }
    const v = bdayParse(r.v); if (!v) return toast('日期格式不对，例：03-15');
    D.bday[p.id] = v; saveData(); toast('生日已保存');
    bdayCheck(true); refreshTab(); if (after) after();
}
// 打开手机时检查：今天生日 / 3 天内生日，提醒一次（进通知栏）
function bdayCheck(quiet) {
    if (!D) return 0; D.bdayNoted = D.bdayNoted || {}; const y = zParts().y; let n = 0;
    bdayPeople().forEach(p => {
        const md = bdayOf(p.id); if (!md) return; const left = bdayLeft(md); if (left < 0 || left > 3) return;
        const key = y + ':' + md + ':' + left; if (D.bdayNoted[p.id] === key) return;
        D.bdayNoted[p.id] = key; n++;
        const who = isOwnerP(p) ? '你' : bdayWho(p).replace(/（你）$/, '');
        ppNotify({ kind: 'bday', cid: p.id, title: left === 0 ? `今天是${who}的生日` : `${who}的生日还有 ${left} 天`, text: left === 0 ? (isOwnerP(p) ? '生日快乐！' : '去聊天里跟TA说声生日快乐吧') : `${bdayLine(md)}，记得准备一下`, care: !isOwnerP(p) && isCare(p), sound: !quiet });
        if (left === 0 && !isOwnerP(p)) tlAdd(p.id, 'bday', `${y}年的生日`, `${bdayLine(md)}，${dn(p)}的生日`, 'bday:' + y);
    });
    return n;
}
function openBirthdays() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-bdpg');
        const draw = () => {
            const ps = bdayPeople().map(p => ({ p, md: bdayOf(p.id) })).map(x => ({ ...x, left: bdayLeft(x.md) }));
            ps.sort((a, b) => (a.md ? a.left : 9999) - (b.md ? b.left : 9999));
            pg.innerHTML = `${header('生日提醒')}<div class="pp-scroll"><p class="pp-skin-tip">生日当天和前 3 天会在通知栏提醒你，生日当天TA也会知道</p><div class="pp-set-card pp-bd-list">${ps.map(({ p, md, left }) => `<button type="button" class="pp-bd-r ${left === 0 ? 'pp-bd-today' : ''}" data-id="${esc(p.id)}">${avatarHTML(isOwnerP(p) ? { owner: true, name: ownerName() } : p, 'pp-av38')}<span class="pp-bd-n"><b>${esc(bdayWho(p))}</b><small>${esc(bdayLine(md))}</small></span><em>${!md ? '设置' : left === 0 ? '今天生日 🎂' : `还有 ${left} 天`}</em><span class="pp-chev">${I.chevR}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-bd-r').forEach(b => b.addEventListener('click', () => { const p = personById(b.dataset.id); if (p) editBday(p, draw); }));
        };
        draw();
    });
}
