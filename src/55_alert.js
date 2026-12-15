/* ---------------- 1.4.2 消息提示音（多种音色）/ 消息弹窗样式 ---------------- */
// 全局：S().tone / S().hs；单个人物：TA的设定 → 其他设置（csOf(c).tone / csOf(c).hs，空 = 跟随全局）
const TONES = [['def', '叮咚'], ['crisp', '清脆'], ['drop', '水滴'], ['xylo', '木琴'], ['bell', '风铃'], ['pop', '气泡'], ['chord', '和弦'], ['digi', '电子'], ['star', '星光']];
const HSTYLES = [['ios', 'iOS横幅'], ['android', '安卓通知'], ['wx', '微信式'], ['qq', 'QQ式'], ['island', '灵动岛'], ['bubble', '卡片气泡'], ['mini', '极简'], ['glass', '毛玻璃']];
function toneName(k) { if (k === 'none') return '无'; const t = TONES.find(x => x[0] === k); return t ? t[1] : ''; }
function hsName(k) { const t = HSTYLES.find(x => x[0] === k); return t ? t[1] : ''; }
function gTone() { const t = S().tone; return t === 'none' || TONES.some(x => x[0] === t) ? t : 'def'; }
function gHs() { const h = S().hs; return HSTYLES.some(x => x[0] === h) ? h : 'ios'; }
function perOf(c, k) { if (!c || c.group || !D || !D.cset || !D.cset[c.id]) return ''; return D.cset[c.id][k] || ''; }
// 收到某人消息时用哪种提示音：人物单独设置 > 特别关心的专属音（星光）> 全局
function toneFor(c) { const per = perOf(c, 'tone'); if (per) return per; const g = gTone(); if (g === 'none') return 'none'; return c && isCare(c) ? 'star' : g; }
function hsFor(c) { const per = perOf(c, 'hs'); return HSTYLES.some(x => x[0] === per) ? per : gHs(); }
function ppTone(k) {
    if (!k || k === 'none') return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ppAC = ppAC || new AC(); const a = ppAC; if (a.state === 'suspended' && a.resume) a.resume();
        const t0 = a.currentTime + 0.01;
        const tone = (f1, f2, at, d, v, type) => {
            const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine';
            o.frequency.setValueAtTime(f1, t0 + at); o.frequency.exponentialRampToValueAtTime(f2, t0 + at + d);
            g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
            o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02);
        };
        if (k === 'crisp') { tone(1760, 1760, 0, 0.08, 0.11, 'triangle'); tone(2349, 2349, 0.07, 0.14, 0.1, 'triangle'); }
        else if (k === 'drop') { tone(480, 1500, 0, 0.07, 0.15); tone(900, 1900, 0.1, 0.06, 0.06); }
        else if (k === 'xylo') { tone(1047, 1047, 0, 0.14, 0.14, 'triangle'); tone(1319, 1319, 0.09, 0.14, 0.13, 'triangle'); tone(1568, 1568, 0.18, 0.22, 0.12, 'triangle'); }
        else if (k === 'bell') { tone(2093, 2093, 0, 0.7, 0.07); tone(2637, 2637, 0.06, 0.6, 0.05); tone(3136, 3136, 0.12, 0.5, 0.04); tone(1568, 1568, 0.18, 0.6, 0.04); }
        else if (k === 'pop') { tone(280, 900, 0, 0.06, 0.18); tone(600, 1200, 0.09, 0.05, 0.08); }
        else if (k === 'chord') { [523, 659, 784].forEach(f => tone(f, f, 0, 0.32, 0.07)); [1047, 1319].forEach(f => tone(f, f, 0.16, 0.3, 0.05)); }
        else if (k === 'digi') { tone(1200, 1200, 0, 0.05, 0.05, 'square'); tone(1600, 1600, 0.08, 0.05, 0.05, 'square'); tone(1200, 1200, 0.16, 0.05, 0.04, 'square'); }
        else if (k === 'star') { tone(988, 988, 0, 0.12, 0.14); tone(1319, 1319, 0.12, 0.12, 0.13); tone(1760, 1760, 0.24, 0.22, 0.11); }
        else { tone(880, 880, 0, 0.12, 0.13); tone(1320, 1320, 0.1, 0.18, 0.1); }
        window.__ppSnd = (window.__ppSnd || 0) + 1; window.__ppTone = k;
    } catch (e) { /* ignore */ }
}

/* 弹窗（横幅）的样子：live = 真正弹出的横幅，否则是设置页里的静态预览 */
const HU_APP = '<svg viewBox="0 0 24 24"><path d="M4 7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v6a3.5 3.5 0 0 1-3.5 3.5H11l-4 3v-3h0A3 3 0 0 1 4 14z" fill="currentColor"/></svg>';
function huHTML(n, k, live) {
    const cls = `${live ? 'pp-hu' : 'pp-hud'} pp-hs-${k} ${n.care ? 'pp-hu-care' : ''}`;
    const body = esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text);
    const when = esc(n.kind === 'bday' ? '生日提醒' : '现在');
    const av = notifAv(n), tag = notifTag(n), title = esc(n.title);
    if (k === 'android') return `<div class="${cls}" role="button"><div class="pp-hu-app"><i class="pp-hu-ai">${HU_APP}</i><span>捡手机</span><span class="pp-hu-dot">·</span><time>${when}</time>${tag}</div><div class="pp-hu-row">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b></div><p>${body}</p></div></div></div>`;
    if (k === 'wx') return `<div class="${cls}" role="button"><div class="pp-hu-app"><i class="pp-hu-ai">${HU_APP}</i><span>消息</span><time>${when}</time></div><div class="pp-hu-row">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div></div></div>`;
    if (k === 'island') return `<div class="${cls}" role="button">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div><i class="pp-hu-wave"><b></b><b></b><b></b></i></div>`;
    if (k === 'mini') return `<div class="${cls}" role="button"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div>`;
    return `<div class="${cls}" role="button">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}<time>${when}</time></div><p>${body}</p></div></div>`;
}
function demoNotif(p) { return { id: 'demo', cid: p ? p.id : '', kind: 'msg', title: p ? dn(p) : '小夏', text: '在吗？今晚一起吃饭吧', n: 1, care: !!(p && isCare(p)), mute: false }; }

/* 选提示音：p 为空 = 全局（设置页），否则是这个人物 */
function openTonePick(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const cur = p ? perOf(p, 'tone') : gTone();
            const opts = [...(p ? [['', `跟随全局（${toneName(gTone())}）`]] : []), ...TONES, ['none', '无']];
            pg.innerHTML = `${header('消息提示音')}<div class="pp-scroll pp-pick"><p class="pp-skin-tip">${p ? `只对「${esc(dn(p))}」的消息生效 · 点一下试听` : '收到消息时的提示音 · 点一下试听'}${!p && S().sound === false ? '<br>「消息提示音」开关现在是关的，打开后才会响' : ''}</p><div class="pp-pick-card">${opts.map(([k, n]) => `<button type="button" class="pp-pick-r pp-tn-r ${k === cur ? 'pp-on' : ''}" data-k="${k}"><span>${esc(n)}${k === 'star' ? '<small>特别关心默认用这个</small>' : ''}</span><i class="pp-pick-ck">${k === cur ? '✓' : ''}</i></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-tn-r').forEach(b => b.addEventListener('click', () => {
                const k = b.dataset.k;
                if (p) { csOf(p).tone = k; saveData(); } else { S().tone = k; saveSettings(); }
                ppTone(k || toneFor(p)); draw();
                if (k === 'none') toast('已设为无提示音');
            }));
        };
        draw();
    });
    if (after) entry.onPop = after;
    return entry;
}
/* 选弹窗样式：每种样式都有预览，点一下在屏幕顶部真的弹一次 */
function openHsPick(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-gray');
        const dn0 = demoNotif(p);
        const draw = () => {
            const cur = p ? perOf(p, 'hs') : gHs();
            const opts = [...(p ? [['', `跟随全局（${hsName(gHs())}）`]] : []), ...HSTYLES];
            pg.innerHTML = `${header('消息弹窗样式')}<div class="pp-scroll pp-pick"><p class="pp-skin-tip">${p ? `只对「${esc(dn(p))}」的消息生效` : '不在聊天页时收到消息，顶部弹出的通知'} · 点一下预览 · 免打扰不弹，特别关心带 ★</p><div class="pp-hs-grid">${opts.map(([k, n]) => `<button type="button" class="pp-hs-i ${k === cur ? 'pp-on' : ''}" data-k="${k}"><div class="pp-hs-pv">${huHTML(dn0, k || gHs(), false)}</div><span>${esc(n)}${k === cur ? '<i class="pp-pick-ck">✓</i>' : ''}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-hs-i').forEach(b => b.addEventListener('click', () => {
                const k = b.dataset.k;
                if (p) { csOf(p).hs = k; saveData(); } else { S().hs = k; saveSettings(); }
                draw(); headsUp(Object.assign({}, dn0, { demo: true }), false, k || gHs());
            }));
        };
        draw();
    });
    if (after) entry.onPop = after;
    return entry;
}
