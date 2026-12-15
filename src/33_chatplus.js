/* ---------------- 1.3.8 聊天增强：撤回重新编辑 / 复制转发 / 查找聊天记录 / 已读 / @ / 拍一拍 / 红包 / 转账 / 位置 / 提示音 / 置顶 / 外观细调 / 日夜手势 ---------------- */
// 事件型消息（不是普通气泡）
const EVK = ['recall', 'pat', 'hbget', 'call'];
function isEvt(x) { return !!x && x.t === 'msg' && EVK.indexOf(x.k) >= 0; }
function msgId(x) { if (!x.id) x.id = uid(); return x.id; }
function nmOf(x, c) { return x.me ? ownerName() : (c.group ? (x.from || '') : (x.from || c.name)); }
function meNames() { const ch = curChar() || {}; return ['我', ownerName(), ch.name].filter(Boolean); }

/* ---------- 拍一拍 ---------- */
function patText(x, c) {
    const to = x.to || '';
    if (x.me) return to === '@self' ? '你拍了拍自己' : `你拍了拍「${dnName(to || c.name)}」`;
    const who = c.group ? dnName(x.from) : dn(c);
    const me = !to || meNames().indexOf(to) >= 0;
    if (me) return `「${who}」拍了拍你${S().patSuffix || ''}`;
    return to === x.from ? `「${who}」拍了拍自己` : `「${who}」拍了拍「${dnName(to)}」`;
}
/* ---------- 已读（1.3.9：群聊也有，私聊 / 群聊各自可关） ---------- */
function readOn(c) { return !!c && csOf(c).read !== false; }
function gReaders(c) { return Math.max(1, (c.members || []).filter(m => !(c.kicked || []).includes(m)).length); }
function rdText(x, c, done) {
    if (!c.group) return done || x.rd ? '已读' : '未读';
    const all = gReaders(c), n = done ? all : Math.min(all, +x.rd || 0);
    return n >= all ? '全部已读' : n > 0 ? `${n}人已读` : '未读';
}
function rdHTML(x, c, done) { const t = rdText(x, c, done); return `<div class="pp-rd${t !== '未读' ? ' pp-rd-y' : ''}">${t}</div>`; }
/* ---------- 红包 ---------- */
function hbAmt(x) { if (x.amount && +x.amount > 0) return (+x.amount).toFixed(2); const h = hash(msgId(x)); return (1 + (h % 6600) / 100).toFixed(2); }
function hbgetText(x, c) {
    const owner = x.owner || '';
    if (x.me) return owner === '@self' ? '你领取了自己发的红包' : `你领取了${dnName(owner)}的红包`;
    const who = c.group ? dnName(x.from) : dn(c);
    return meNames().indexOf(owner) >= 0 || !owner ? `${who}领取了你的红包` : `${who}领取了${dnName(owner)}的红包`;
}
function evtHTML(x, c) {
    if (x.k === 'pat') return `<div class="pp-tsep pp-pat">${esc(patText(x, c))}</div>`;
    if (x.k === 'hbget') { const t = hbgetText(x, c); return `<div class="pp-tsep pp-hbget"><span class="pp-hbget-ic"></span>${esc(t.replace(/红包$/, ''))}<em>红包</em></div>`; }
    return '';
}
/* ---------- @ ---------- */
function atNames(c) { return c && c.group ? ['所有人', '全体成员', ...meNames(), ...(c.members || []), ...(c.members || []).map(dnName)] : []; }
function atHTML(t, c) {
    const s = esc(t);
    if (!c || !c.group || s.indexOf('@') < 0) return s;
    const ns = atNames(c), mine = meNames();
    return s.replace(/@([^\s@，,。！？!?：:；;、]{1,16})/g, (m, n) => {
        let k = ns.filter(v => n.indexOf(v) === 0).sort((a, b) => b.length - a.length)[0];
        if (!k) return m;
        const me = mine.indexOf(k) >= 0 || k === '所有人' || k === '全体成员';
        return `<span class="pp-at${me ? ' pp-at-me' : ''}">@${k}</span>${n.slice(k.length)}`;
    });
}
function atList(t, c) {
    const ns = atNames(c), out = [];
    String(t || '').replace(/@([^\s@，,。！？!?：:；;、]{1,16})/g, (m, n) => { const k = ns.filter(v => n.indexOf(v) === 0).sort((a, b) => b.length - a.length)[0]; if (k) out.push(k); return m; });
    return out;
}
function atsMe(x, c) { if (!c.group || x.me || x.k !== 'text') return false; return atList(x.text, c).some(k => meNames().indexOf(k) >= 0 || k === '所有人' || k === '全体成员'); }

/* ---------- 角色写的标签 → 事件（[拍一拍] [领红包] [收款] [退还]） ---------- */
function applyTags(c, log) {
    const all = c.log || [];
    const out = [];
    const findPending = (k, fromMe, ok) => { const pool = all.concat(out); for (let i = pool.length - 1; i >= 0; i--) { const m = pool[i]; if (m.t === 'msg' && m.k === k && !!m.me === fromMe && ok(m)) return m; } return null; };
    log.forEach(x => {
        if (x.t !== 'msg') { out.push(x); return; }
        if (x.k === 'pat') { const to = String(x.text || '').replace(/^[@「"“]|[」"”]$/g, '').replace(/^(了拍)?/, '').trim(); x.to = to && meNames().indexOf(to) < 0 ? to : ''; x.text = ''; out.push(x); return; }
        if (x.k === 'hbget') {
            const hb = findPending('hb', !x.me, m => !m.open); if (!hb) return;
            hb.open = { by: x.me ? '我' : x.from, amt: hbAmt(hb) }; x.ref = msgId(hb); x.amt = hb.open.amt; x.owner = hb.me ? ownerName() : (hb.from || c.name); x.text = ''; out.push(x); return;
        }
        if (x.k === 'tfok' || x.k === 'tfback') {
            const tf = findPending('tf', !x.me, m => !m.st && !m.tfact); if (!tf) return;
            const act = x.k === 'tfok' ? 'ok' : 'back'; tf.st = act;
            if (act === 'back' && tf.me) walAdd(fen(tf.amount), `${c.group ? dnName(x.from) : dn(c)}退还的转账`, null, 'tfback:' + msgId(tf));   // 1.3.9 退回零钱
            const words = String(x.text || '').trim();
            x.k = 'tf'; x.tfact = act; x.amount = tf.amount; x.ref = msgId(tf); x.text = '';
            out.push(x);
            if (words && !/^[¥￥\d.]+$/.test(words)) out.push({ t: 'msg', me: x.me, from: x.from, k: 'text', text: words });
            return;
        }
        out.push(x);
    });
    return out;
}
// 回复提示词里的事件规则（简短）
function evtRules(c) {
    const log = (c.log || []).slice(-30), ch = curChar() || { name: 'TA' };
    const who = c.group ? '群成员' : `「${c.name}」`, sp = c.group ? '成员名' : c.name;
    const r = [];
    const last = [...log].reverse().find(x => x.t === 'msg');
    if (last && last.me && last.k === 'pat') {
        let n = 0; for (let i = log.length - 1; i >= 0; i--) { const x = log[i]; if (x.t !== 'msg') continue; if (x.me && x.k === 'pat') n++; else break; }
        const who2 = c.group ? '被拍的人' : '对方';
        r.push(`“我”刚刚${last.to === '@self' ? '拍了拍自己' : `拍了拍「${last.to || c.name}」`}${n > 1 ? `（连着拍了${n}下）` : ''}（微信的「拍一拍」）。${who2}完全按自己的性格、和“我”的关系、此刻的心情决定怎么反应，不是每次都要理：可以吐槽或回一句；可以拍回去（单独一行写「${sp}：[拍一拍]」）；也可以不理——不想回应就只输出一行「[无回应]」，别的什么都不写。`);
    }
    const hb = log.filter(x => x.t === 'msg' && x.me && x.k === 'hb' && !x.open).pop();
    if (hb) r.push(`“我”发的红包（${hb.text || '恭喜发财'}）还没人领：${who}想领就单独写一行「${sp}：[领红包]」，可以顺便说句话。`);
    const tf = log.filter(x => x.t === 'msg' && x.me && x.k === 'tf' && !x.st && !x.tfact).pop();
    if (tf) r.push(`“我”给${c.group ? '群里' : '对方'}转了 ¥${tf.amount}${tf.text ? `（备注：${tf.text}）` : ''}，还没确认：${who}按性格决定，收下写「${sp}：[收款]」，不要就写「${sp}：[退还]」，再说句话。`);
    const done = log.slice(-8).filter(x => x.t === 'msg' && x.me && (x.k === 'hbget' || x.tfact));
    if (done.length) r.push('最近“我”' + done.map(x => x.k === 'hbget' ? `领了${x.owner || ''}的红包（¥${x.amt}）` : (x.tfact === 'ok' ? `收下了转账 ¥${x.amount}` : `退还了转账 ¥${x.amount}`)).join('、') + '，可以自然地提一句。');
    if (c.group && last && last.me && last.k === 'text') {
        const at = atList(last.text, c);
        if (at.some(k => k === '所有人' || k === '全体成员')) r.push('“我”刚刚 @所有人：每个能说话的成员都要回应一下。');
        else { const ms = at.filter(k => meNames().indexOf(k) < 0); if (ms.length) r.push(`“我”刚刚 @了${ms.join('、')}：被@的人必须回复。`); }
    }
    if (c.group) r.push(`群成员想点名“我”时可以写 @${ch.name}。`);
    r.push(`偶尔（不要常用）也可以拍一拍“我”：单独一行写「${sp}：[拍一拍]」。`);
    return '【互动】' + r.join('') + '\n';
}

/* ---------- 提示音（WebAudio，默认开） ---------- */
let ppAC = null;
function ppSnd(kind) {
    if (S().sound === false) return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ppAC = ppAC || new AC(); const a = ppAC; if (a.state === 'suspended' && a.resume) a.resume();
        const t0 = a.currentTime + 0.01;
        const tone = (f1, f2, at, d, v) => {
            const o = a.createOscillator(), g = a.createGain(); o.type = 'sine';
            o.frequency.setValueAtTime(f1, t0 + at); o.frequency.exponentialRampToValueAtTime(f2, t0 + at + d);
            g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
            o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02);
        };
        if (kind === 'send') tone(700, 1250, 0, 0.09, 0.12);
        else if (kind === 'care') { tone(988, 988, 0, 0.12, 0.14); tone(1319, 1319, 0.12, 0.12, 0.13); tone(1760, 1760, 0.24, 0.22, 0.11); }
        else { tone(880, 880, 0, 0.12, 0.13); tone(1320, 1320, 0.1, 0.18, 0.1); }
        window.__ppSnd = (window.__ppSnd || 0) + 1;
    } catch (e) { /* ignore */ }
}

/* ---------- 外观细调（全局：字号 / 气泡圆角 / 间距） ---------- */
function lookOf() { const s = S(); const l = s.look && typeof s.look === 'object' ? s.look : (s.look = {}); if (!(+l.fs >= 12)) l.fs = 15; if (!(+l.br >= 0)) l.br = 18; if (!(+l.gap >= 0)) l.gap = 13; return l; }
function applyLook(n) {
    const t = n || root; if (!t) return; const l = lookOf();
    t.style.setProperty('--pp-fs', l.fs + 'px'); t.style.setProperty('--pp-br', l.br + 'px'); t.style.setProperty('--pp-gap', l.gap + 'px');
}
function openLookPage() {
    push(pg => {
        pg.classList.add('pp-gray');
        const l = lookOf();
        const row = (k, n, min, max) => `<div class="pp-set-row pp-set-col"><span>${n}<em class="pp-lk-v" data-v="${k}">${l[k]}px</em></span><input type="range" class="pp-range pp-lk" data-k="${k}" min="${min}" max="${max}" step="1" value="${l[k]}"></div>`;
        pg.innerHTML = `${header('字体与气泡')}<div class="pp-scroll pp-set"><div class="pp-lk-pv pp-chatpage"><div class="pp-chat-body"><div class="pp-chat-inner">${['在干嘛呀', '刚下班，准备回家', '路上注意安全，到家说一声'].map((t, i) => `<div class="pp-msg ${i === 1 ? 'pp-r' : 'pp-l'} pp-noav"><div class="pp-mb"><div class="pp-mrow"><div class="pp-bb">${t}</div></div></div></div>`).join('')}</div></div></div>
<div class="pp-set-h">调整（所有聊天生效，联系人的气泡皮肤仍会叠加）</div><div class="pp-set-card">${row('fs', '字体大小', 12, 22)}${row('br', '气泡圆角', 0, 24)}${row('gap', '消息间距', 4, 28)}</div>
<button type="button" class="pp-lk-reset pp-set-btn">恢复默认</button></div>`;
        bindBack(pg); applyLook(pg);
        const sync = () => { pg.querySelectorAll('.pp-lk').forEach(i => { i.value = l[i.dataset.k]; }); pg.querySelectorAll('.pp-lk-v').forEach(e => { e.textContent = l[e.dataset.v] + 'px'; }); applyLook(pg); applyLook(); saveSettings(); };
        pg.querySelectorAll('.pp-lk').forEach(i => i.addEventListener('input', () => { l[i.dataset.k] = +i.value; sync(); }));
        pg.querySelector('.pp-lk-reset').addEventListener('click', () => { l.fs = 15; l.br = 18; l.gap = 13; sync(); toast('已恢复默认'); });
    });
}

/* ---------- 日/夜快速切换：双指双击屏幕 / 长按顶部标题 ---------- */
function bindDarkGesture() {
    const sc = root.querySelector('.pp-screen'), st = root.querySelector('.pp-status');
    let g = null, lastTap = 0;
    sc.addEventListener('touchstart', e => {
        if (e.touches.length === 2) { const a = e.touches[0], b = e.touches[1]; g = { t: Date.now(), p: [[a.clientX, a.clientY], [b.clientX, b.clientY]], bad: false }; }
        else if (e.touches.length > 2) g = null;
    }, { passive: true, capture: true });
    sc.addEventListener('touchmove', e => {
        if (!g) return; for (let i = 0; i < e.touches.length && i < 2; i++) { const t = e.touches[i], o = g.p[i]; if (Math.abs(t.clientX - o[0]) + Math.abs(t.clientY - o[1]) > 24) g.bad = true; }
    }, { passive: true, capture: true });
    sc.addEventListener('touchend', e => {
        if (!g || e.touches.length) return; const ok = !g.bad && Date.now() - g.t < 350; g = null;
        if (!ok) { lastTap = 0; return; }
        const now = Date.now(); if (now - lastTap < 500) { lastTap = 0; setDark(!S().dark); } else lastTap = now;
    }, { passive: true, capture: true });
    // 长按顶部标题（状态栏在嵌入时是隐藏的，所以用标题栏）
    let lp = 0, xy = null;
    const off = () => { clearTimeout(lp); lp = 0; };
    const HD = '.pp-hd, .pp-tophd, .pp-status';
    sc.addEventListener('touchstart', e => { off(); if (e.touches.length !== 1 || !e.target.closest || !e.target.closest(HD) || e.target.closest('button, input, a')) return; const t = e.touches[0]; xy = [t.clientX, t.clientY]; lp = setTimeout(() => { lp = 0; try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } setDark(!S().dark); }, 650); }, { passive: true });
    sc.addEventListener('touchmove', e => { const t = e.touches[0]; if (lp && t && xy && Math.abs(t.clientX - xy[0]) + Math.abs(t.clientY - xy[1]) > 10) off(); }, { passive: true });
    sc.addEventListener('touchend', off, { passive: true }); sc.addEventListener('touchcancel', off, { passive: true });
    void st;
}

/* ---------- 查找聊天记录 ---------- */
function searchText(x) { return [x.text, x.tr, x.k === 'tf' ? '¥' + x.amount : ''].filter(Boolean).join(' '); }
function openChatSearch(c, jump) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-srch');
        let tab = 'all';
        const TABS = [['all', '全部'], ['img', '图片'], ['hb', '红包'], ['tf', '转账']];
        pg.innerHTML = `${header('查找聊天记录')}<div class="pp-srch-top"><input type="search" class="pp-srch-in" placeholder="搜索"></div><div class="pp-srch-tabs">${TABS.map(([k, n]) => `<button type="button" data-k="${k}" class="${k === tab ? 'pp-on' : ''}">${n}</button>`).join('')}</div><div class="pp-scroll pp-srch-list"></div>`;
        bindBack(pg);
        const inp = pg.querySelector('.pp-srch-in'), list = pg.querySelector('.pp-srch-list');
        const times = stampTimes(c.log || []);
        const hl = (t, q) => { const s = String(t || ''); if (!q) return esc(clip(s, 60)); const i = s.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return esc(clip(s, 60)); const a = Math.max(0, i - 12); return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(clip(s.slice(i + q.length), 40)); };
        const draw = () => {
            const q = inp.value.trim();
            if (tab === 'all' && !q) { list.innerHTML = '<p class="pp-srch-tip">输入关键词搜索，或点上面的「图片 / 红包 / 转账」</p>'; return; }
            const res = [];
            (c.log || []).forEach((x, i) => {
                if (x.t !== 'msg' || isEvt(x)) return;
                if (tab === 'img' && x.k !== 'img') return;
                if (tab === 'hb' && x.k !== 'hb') return;
                if (tab === 'tf' && (x.k !== 'tf' || x.tfact)) return;
                const st = searchText(x);
                if (q && st.toLowerCase().indexOf(q.toLowerCase()) < 0) return;
                res.push([x, i]);
            });
            res.reverse();
            if (!res.length) { list.innerHTML = `<p class="pp-srch-tip">${q ? `没有找到「${esc(q)}」相关的聊天记录` : '没有这类消息'}</p>`; return; }
            const tag = x => ({ img: '[图片] ', hb: '[红包] ', tf: '[转账] ', loc: '[位置] ', sticker: '[表情包] ', gift: '[礼物] ' }[x.k] || '');
            list.innerHTML = res.map(([x, i]) => { const p = x.me ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c); const tm = times[i].tm || ''; return `<button type="button" class="pp-srch-i" data-i="${i}">${avatarHTML(p, 'pp-av38')}<div><div class="pp-srch-h"><b>${esc(x.me ? ownerName() : (c.group ? dnName(x.from) : dn(c)))}</b><time>${esc(tm)}</time></div><p>${esc(tag(x))}${hl(x.k === 'tf' ? '¥' + x.amount + (x.text ? ' ' + x.text : '') : x.text || previewOf(x), q)}</p></div></button>`; }).join('');
        };
        inp.addEventListener('input', draw);
        pg.querySelectorAll('.pp-srch-tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.k; pg.querySelectorAll('.pp-srch-tabs button').forEach(x => x.classList.toggle('pp-on', x === b)); draw(); }));
        list.addEventListener('click', e => { const b = e.target.closest('.pp-srch-i'); if (!b) return; const i = +b.dataset.i; pop(); setTimeout(() => jump(i), 300); });
        draw();
        setTimeout(() => { try { inp.focus(); } catch (e) { /* ignore */ } }, 300);
    });
}

/* ---------- 转发 ---------- */
function fwdCopy(x) { const o = jclone(x); ['id', 'tm', 'quote', 'u', 'rd', 'open', 'st', 'tfact', 'ref', 'fwd', 'orig', 'trHide'].forEach(k => delete o[k]); return o; }
function openForward(x, c, after) {
    push(pg => {
        pg.classList.add('pp-white');
        const all = [...(D.contacts || []), ...(D.groups || []), ...(D.extra || [])].filter(t => t && t.id !== c.id);
        pg.innerHTML = `${header('选择一个聊天')}<div class="pp-scroll"><div class="pp-fw-pv">转发：${esc(clip(x.k === 'text' ? x.text : previewOf(x), 40))}</div><div class="pp-fw-list">${all.map(t => { const has = !!(t.log && t.log.length); return `<button type="button" class="pp-fw-i ${has ? '' : 'pp-dis'}" data-id="${esc(t.id)}">${avatarHTML(t, 'pp-av38')}<span>${esc(t.group ? t.name : dn(t))}${t.group ? `<em>(${(t.members || []).length + 1})</em>` : ''}</span>${has ? '' : '<small>还没有聊天记录</small>'}</button>`; }).join('')}</div></div>`;
        bindBack(pg);
        pg.querySelector('.pp-fw-list').addEventListener('click', async e => {
            const b = e.target.closest('.pp-fw-i'); if (!b) return;
            const t = all.find(v => v.id === b.dataset.id); if (!t) return;
            if (!(t.log && t.log.length)) { toast('先打开和TA的聊天，有了聊天记录再转发'); return; }
            if (t.group && gIsMuted(t, GME)) { toast('你在这个群里被禁言了'); return; }
            const ok = await dialog({ title: '发送给：' + (t.group ? t.name : dn(t)), text: clip(x.k === 'text' ? x.text : previewOf(x), 60), ok: '发送' });
            if (!ok) return;
            const tm = phoneStamp(t);
            const m = Object.assign({ t: 'msg', me: true, from: '我', tm }, fwdCopy(x), { fwd: { from: nmOf(x, c), chat: c.group ? c.name : '' }, u: 1 });
            t.log.push(m); delete t.rr; t.last = previewOf(m); t.time = tm; touchChat(t); saveData();
            pop(); toast('已转发'); ppSnd('send'); if (after) after(); refreshTab();
        });
    });
}

/* ---------- 红包：拆开 ---------- */
function openHongbao(c, x, done) {
    const l = layer(); const mine = !!x.me;
    const sender = mine ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c);
    const sname = mine ? ownerName() : (c.group ? dnName(x.from) : dn(c));
    const detail = () => `<div class="pp-hbo-d"><div class="pp-hbo-dh">${avatarHTML(sender, 'pp-av38')}<b>${esc(sname)}的红包</b></div><p class="pp-hbo-w">${esc(x.text || '恭喜发财，大吉大利')}</p>${x.open ? `<div class="pp-hbo-amt"><span>${esc(x.open.amt)}</span><small>元</small></div><p class="pp-hbo-s">${x.open.by === '我' ? '已存入零钱' : `已被「${esc(dnName(x.open.by))}」领取`}</p>` : `<p class="pp-hbo-s">红包金额 ${esc(hbAmt(x))} 元，等待对方领取</p>`}<button type="button" class="pp-hbo-x">关闭</button></div>`;
    const canOpen = !mine && !x.open;
    const ov = el(`<div class="pp-ov pp-ov-c pp-hbo-ov"><div class="pp-hbo ${canOpen ? '' : 'pp-hbo-done'}">${canOpen ? `<div class="pp-hbo-c"><div class="pp-hbo-top">${avatarHTML(sender, 'pp-av38')}<b>${esc(sname)}发出的红包</b><p>${esc(x.text || '恭喜发财，大吉大利')}</p></div><button type="button" class="pp-hbo-open" aria-label="开">開</button><button type="button" class="pp-hbo-close" aria-label="关闭">✕</button></div>` : detail()}</div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('pp-in'));
    let busy = false;
    ov.addEventListener('click', e => {
        if (e.target === ov || e.target.closest('.pp-hbo-close') || e.target.closest('.pp-hbo-x')) { closeLayer(); return; }
        const ob = e.target.closest('.pp-hbo-open'); if (!ob || busy) return;
        busy = true; ob.classList.add('pp-spin');
        setTimeout(() => {
            const amt = hbAmt(x); x.open = { by: '我', amt };
            const tm = phoneStamp(c);
            c.log.push({ t: 'msg', me: true, from: '我', k: 'hbget', ref: msgId(x), amt, owner: x.from || c.name, tm, u: 1 });
            delete c.rr; c.last = '你领取了' + sname + '的红包'; c.time = tm; saveData();
            walAdd(fen(amt), `${sname}的红包`, null, 'hbget:' + msgId(x));   // 1.3.9 存入零钱
            const box = ov.querySelector('.pp-hbo'); box.classList.add('pp-hbo-done'); box.innerHTML = detail();
            if (done) done();
        }, 900);
    });
}

/* ---------- 转账：收款 / 退还 ---------- */
function openTransfer(c, x, done) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-tfp');
        const mine = !!x.me; const other = mine ? (c.group ? '对方' : dn(c)) : (c.group ? dnName(x.from) : dn(c));
        const draw = () => {
            const st = x.st || '';
            const ic = st === 'ok' ? '✓' : st === 'back' ? '↩' : '…';
            const msg = st === 'ok' ? (mine ? `${other}已收款` : '你已收款') : st === 'back' ? (mine ? `${other}已退还` : '你已退还') : (mine ? `待${other}确认收款` : '待你收款');
            pg.innerHTML = `${header('')}<div class="pp-scroll"><div class="pp-tfp-c"><span class="pp-tfp-ic pp-tfp-${st || 'wait'}">${ic}</span><p class="pp-tfp-m">${esc(msg)}</p><div class="pp-tfp-a">¥${esc((+x.amount || 0).toFixed(2))}</div>${x.text ? `<p class="pp-tfp-n">${esc(x.text)}</p>` : ''}
${!mine && !st ? '<button type="button" class="pp-tfp-ok">收款</button><p class="pp-tfp-tip">1天内未确认，将退还给对方。<a role="button" class="pp-tfp-back">退还</a></p>' : ''}
${mine && !st ? '<p class="pp-tfp-tip">对方确认收款前，转账不会到账。</p>' : ''}
${st === 'ok' && !mine ? '<p class="pp-tfp-tip">已存入零钱</p>' : ''}<div class="pp-tfp-t">转账时间：${esc(x.tm || '')}</div></div></div>`;
            bindBack(pg);
            const act = async a => {
                if (a === 'back') { const ok = await dialog({ title: '退还转账', text: `退还 ¥${x.amount} 给 ${other}？`, ok: '退还' }); if (!ok) return; }
                x.st = a; const tm = phoneStamp(c);
                c.log.push({ t: 'msg', me: true, from: '我', k: 'tf', tfact: a, amount: x.amount, ref: msgId(x), tm, u: 1 });
                delete c.rr; c.last = a === 'ok' ? '[已收款]' : '[已退还]'; c.time = tm; saveData();
                if (a === 'ok') walAdd(fen(x.amount), `${other}的转账`, null, 'tfok:' + msgId(x));   // 1.3.9 存入零钱
                toast(a === 'ok' ? '已收款' : '已退还'); draw(); if (done) done();
            };
            const ok = pg.querySelector('.pp-tfp-ok'); if (ok) ok.addEventListener('click', () => act('ok'));
            const bk = pg.querySelector('.pp-tfp-back'); if (bk) bk.addEventListener('click', () => act('back'));
        };
        draw();
    });
}

/* ---------- 位置：模拟地图 ---------- */
function locAddr(x) {
    if (x.addr) return x.addr;
    const h = hash(x.text || 'x');
    return `${['中山', '人民', '建设', '解放', '和平', '长江', '滨江', '文化'][h % 8]}${['路', '大道', '街'][h % 3]}${h % 380 + 1}号`;
}
function openLocMap(x) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-locp');
        const h = hash(x.text || 'x');
        const blocks = Array.from({ length: 9 }, (v, i) => `<i style="left:${(i % 3) * 33 + 4 + (h >> i) % 6}%;top:${Math.floor(i / 3) * 30 + 6 + (h >> (i + 3)) % 8}%;width:${18 + (h >> (i + 5)) % 10}%;height:${12 + (h >> (i + 7)) % 9}%"></i>`).join('');
        pg.innerHTML = `${header('位置')}<div class="pp-loc-map"><div class="pp-loc-grid">${blocks}<b class="pp-loc-road pp-lr1"></b><b class="pp-loc-road pp-lr2"></b><b class="pp-loc-road pp-lr3"></b></div><span class="pp-loc-pin">${I.location}</span></div><div class="pp-loc-card"><div><b>${esc(x.text || '位置')}</b><p>${esc(locAddr(x))}</p><small>距你 ${(1 + h % 120) / 10} 公里</small></div><button type="button" class="pp-loc-go">导航</button></div>`;
        bindBack(pg);
        pg.querySelector('.pp-loc-go').addEventListener('click', () => toast('导航是模拟的，无法真的出发哦'));
    });
}

/* ---------- 置顶条 ---------- */
function pinsOf(c) { const ids = new Set((c.log || []).map(x => x.id).filter(Boolean)); c.pins = (c.pins || []).filter(id => ids.has(id)); return c.pins; }
function pinBarHTML(c, k) {
    const ps = pinsOf(c); if (!ps.length) return '';
    const i = ((k % ps.length) + ps.length) % ps.length;
    const x = (c.log || []).find(m => m.id === ps[i]); if (!x) return '';
    return `<div class="pp-pin-m" role="button"><span class="pp-pin-ic">${I.pin || '📌'}</span><div class="pp-pin-t"><b>${esc(x.me ? ownerName() : (c.group ? dnName(x.from) : dn(c)))}</b>：${esc(clip(x.k === 'text' ? x.text : previewOf(x), 40))}</div>${ps.length > 1 ? `<em class="pp-pin-n">${i + 1}/${ps.length}</em>` : ''}</div><button type="button" class="pp-pin-x" aria-label="取消置顶">✕</button>`;
}
