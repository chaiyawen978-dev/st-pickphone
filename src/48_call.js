/* ---------------- 语音通话（1.3.7） ----------------
 * 加号面板第二页「语音通话」= 你打给TA；TA也会主动来电（亲密度越高几率越大，或模型写 [语音通话]）。
 * 通话中：计时、字幕、打字 / 按住说话；TA的话用浏览器自带朗读（speechSynthesis）念出来。
 * 挂断后在聊天里留一条通话记录（点开看通话内容），并简要进入后续提示词。
 * 只用浏览器标准接口，全部带判断：不支持朗读 / 语音识别 / 震动 / WebAudio 的环境照样能用（打字）。
 */
I.call = sv('<path d="M6.6 3.6h2.6l1.5 4-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2 4 1.5V17.4a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2z"/>');
const CALL_I = {
    hang: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 9c-3.3 0-6.3 1-8.6 2.8-.6.5-.7 1.3-.3 2l1.3 2c.4.6 1.2.8 1.9.5l2.4-1.1c.5-.2.8-.7.8-1.3v-1.6c1.6-.5 3.4-.5 5 0v1.6c0 .6.3 1.1.8 1.3l2.4 1.1c.7.3 1.5.1 1.9-.5l1.3-2c.4-.7.3-1.5-.3-2C18.3 10 15.3 9 12 9z"/></svg>',
    pick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 3.6h2.6l1.5 4-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2 4 1.5V17.4a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2z"/></svg>',
    mic: sv('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
    micOff: sv('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M4 4l16 16"/>'),
    spk: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    bell: sv('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>'),
    bellOff: sv('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4M4 4l16 16"/>'),
};
let callCur = null;
function callOn(c) { return !!c && !c.group && csOf(c).callIn !== false; }
function mmss(s) { s = Math.max(0, Math.round(s || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
// 记录上显示的字：me = 这通电话是“我”打出去的
function callLabel(x) {
    if (x.st === 'done') return '通话时长 ' + mmss(x.dur);
    if (x.st === 'cancel') return x.me ? '已取消' : '对方已取消';
    if (x.st === 'reject') return x.me ? '对方已拒绝' : '已拒绝';
    if (x.st === 'miss') return x.me ? '对方无应答' : '未接听';
    return '语音通话';
}
function callBubbleHTML(x) { return `<div class="pp-bb pp-mcall" role="button">${I.call}<span>${esc(callLabel(x))}</span></div>`; }
// 给提示词用：通话记录 + 简短通话内容
function callLogText(x, otherName) {
    const ls = (x.lines || []).map(l => (l.me ? '我' : otherName) + '：' + l.text).join('／');
    return `[语音通话·${callLabel(x)}]${ls ? `（通话内容：${clip(ls, 160)}）` : ''}`;
}
const CALL_TAG = /[\[【［]\s*(?:语音通话|打电话|语音电话|视频通话)[^\]】］]{0,24}[\]】］]/g;
const CALL_GO = /[\[【［]\s*(?:语音通话|打电话|语音电话|视频通话)\s*[\]】］]/;
// genReply 用：去掉回复里的 [语音通话] 标记，返回TA是否想打电话
function callTagStrip(log) {
    let want = false;
    const out = log.filter(x => {
        if (x.k !== 'text' || !x.text || String(x.text).indexOf('通话') < 0 && String(x.text).indexOf('电话') < 0) return true;
        if (CALL_GO.test(x.text)) want = true;
        CALL_TAG.lastIndex = 0;
        x.text = String(x.text).replace(CALL_TAG, '').trim();
        if (x.tr) x.tr = String(x.tr).replace(CALL_TAG, '').trim();
        return !!x.text;
    });
    return { log: out, want };
}
function callPromptRule(c) { return callOn(c) ? `如果「${c.name}」很想直接听到“我”的声音、或有事想在电话里说，可以单独写一行「${c.name}：[语音通话]」发起语音通话（很少用，大多数时候不用）。\n` : ''; }

/* ---------- 朗读 / 语音识别 / 铃声 ---------- */
const TTS_LANG = { ko: 'ko-KR', ja: 'ja-JP', 'en-us': 'en-US', 'en-gb': 'en-GB', 'en-au': 'en-AU', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', ru: 'ru-RU', th: 'th-TH', vi: 'vi-VN', yue: 'zh-HK', 'zh-tw': 'zh-TW', pt: 'pt-PT', 'pt-br': 'pt-BR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE', no: 'nb-NO', da: 'da-DK', fi: 'fi-FI', pl: 'pl-PL', cs: 'cs-CZ', el: 'el-GR', tr: 'tr-TR', ar: 'ar-SA', he: 'he-IL', fa: 'fa-IR', hi: 'hi-IN', id: 'id-ID', ms: 'ms-MY', fil: 'fil-PH', mn: 'mn-MN', uk: 'uk-UA', hu: 'hu-HU', ro: 'ro-RO', sw: 'sw-KE' };
function ttsOk() { try { return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); } catch (e) { return false; } }
function callLang(c) { const n = natOf(c); if (!n) return 'zh-CN'; return TTS_LANG[n.k] || (n.k && TTS_LANG[String(n.k).split('-')[0]]) || 'zh-CN'; }
function pickVoice(lang) {
    try {
        const vs = window.speechSynthesis.getVoices() || []; const L = lang.toLowerCase(), base = L.split('-')[0];
        const norm = v => String(v.lang || '').replace('_', '-').toLowerCase();
        return vs.find(v => norm(v) === L) || vs.find(v => norm(v).indexOf(base) === 0) || null;
    } catch (e) { return null; }
}
function callRate() { const r = +S().callRate; return r >= 0.5 && r <= 2 ? r : 1; }
function speakLine(st, text) {
    return new Promise(res => {
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        // 兜底：朗读不回调 onend 的环境（部分安卓 WebView）按字数估个时间
        const est = Math.min(15000, 600 + String(text).length * 230 / callRate());
        if (!ttsOk() || st.ended) { setTimeout(fin, ttsOk() ? 0 : Math.min(1500, 300 + String(text).length * 40)); return; }
        try {
            const u = new window.SpeechSynthesisUtterance(text);
            u.lang = st.lang; const v = pickVoice(st.lang); if (v) u.voice = v;
            u.rate = callRate(); u.volume = st.spk ? 1 : 0.55;
            u.onend = fin; u.onerror = fin;
            window.speechSynthesis.speak(u);
            setTimeout(fin, est + 1500);
        } catch (e) { fin(); }
    });
}
function ttsStop() { try { if (ttsOk()) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
function srClass() { try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; } catch (e) { return null; } }
function srOk() { return !!srClass() && window.isSecureContext !== false; }
function ringStart(st) {
    const vib = () => { try { if (navigator.vibrate) navigator.vibrate([500, 300, 500]); } catch (e) { /* ignore */ } };
    let beep = () => {};
    if (S().ring !== false) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
                const ac = new AC(); st.ac = ac;
                beep = () => {
                    try {
                        if (ac.state === 'suspended' && ac.resume) ac.resume().catch(() => {});
                        const t = ac.currentTime;
                        [0, 0.45].forEach(o => {
                            const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t + o);
                            g.gain.exponentialRampToValueAtTime(0.16, t + o + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + o + 0.38);
                            g.connect(ac.destination);
                            [660, 880].forEach(f => { const os = ac.createOscillator(); os.type = 'sine'; os.frequency.value = f; os.connect(g); os.start(t + o); os.stop(t + o + 0.4); });
                        });
                    } catch (e) { /* ignore */ }
                };
            }
        } catch (e) { /* ignore */ }
    }
    const tick = () => { if (S().ring !== false) beep(); vib(); };
    tick(); st.ringT = setInterval(tick, 2400);
}
function ringStop(st) {
    clearInterval(st.ringT); st.ringT = 0;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) { /* ignore */ }
    try { if (st.ac && st.ac.close) st.ac.close(); } catch (e) { /* ignore */ }
    st.ac = null;
}

/* ---------- 生成：通话模式 ---------- */
async function genCallLines(c, st) {
    const ch = curChar() || { name: 'TA' };
    const sumT = sumText(c), pc = personCtx(c);
    const recent = logToText(memLog(c).slice(-16), ch.name, c.name, true);
    const conv = st.lines.map(l => (l.me ? '我' : c.name) + '：' + l.text).join('\n');
    const n = natOf(c);
    const lang = n ? `「${c.name}」在电话里说${n.lang}：每句写成「${n.lang}原文|||中文翻译」。\n` : '';
    const t = await llm(baseSystem(c), `【语音通话】${chatTarget(c)}
此刻两个人正在打语音电话（${st.dir === 'in' ? `是「${c.name}」主动打过来的` : '是“我”打过去的'}），不是打字聊天。
${pc ? pc + '\n' : ''}${sumT ? `【之前的聊天总结】\n${sumT}\n` : ''}【打电话之前最近的文字聊天】
${recent || '（无）'}
【这通电话到现在说过的话】
${conv || `（刚接通，还没人说话，「${c.name}」先开口）`}
请写出「${c.name}」在电话里接下来说的话，1-3 句：口语、短句，像真人讲电话（可以有“喂”“嗯”“啊”之类的语气词）；只写说出口的话，不要动作、表情、旁白、括号、markdown，也不要图片、表情包、红包等特殊消息。
${lang}输出格式：每行一句，写成「${c.name}：说的话」，不要任何别的文字。`, 500, modelOf(c));
    let out = parseLog(t, [ch.name], { nat: natParseOpt(c) }).filter(x => x.t === 'msg' && !x.me && x.k === 'text' && x.text);
    if (!out.length) out = String(t || '').split(/\r?\n/).map(s => ({ text: stripNarr(s.replace(/^[^：:]{1,16}[：:]/, '')) })).filter(x => x.text);
    return out.slice(0, 3).map(x => ({ me: false, text: String(x.text).replace(CALL_TAG, '').trim(), tr: x.tr || '' })).filter(x => x.text);
}

/* ---------- 通话界面 ---------- */
// dir: 'out' 我打给TA；'in' TA打给我
function openCall(c, dir) {
    if (callCur || !c || c.group || !root) return null;
    const scr = root.querySelector('.pp-screen'); if (!scr) return null;
    const st = { c, dir, phase: 'ring', t0: 0, lines: [], muted: false, spk: false, busy: false, pend: false, ended: false, lang: callLang(c), timers: [] };
    callCur = st;
    const ov = el(`<div class="pp-call pp-call-ring">
<div class="pp-call-bg">${avatarHTML(c, 'pp-call-bgav')}</div>
<div class="pp-call-top"><span class="pp-call-tm"></span><button type="button" class="pp-call-x pp-call-bell" aria-label="铃声"></button><button type="button" class="pp-call-x pp-call-rate" aria-label="语速"></button></div>
<div class="pp-call-who">${avatarHTML(c, 'pp-call-av')}<b>${esc(dn(c))}</b><span class="pp-call-st">${dir === 'out' ? '正在呼叫…' : '邀请你语音通话…'}</span></div>
<div class="pp-call-tr"></div>
<div class="pp-call-in"><div class="pp-call-bar">${srOk() ? '<button type="button" class="pp-call-ptt">按住 说话</button>' : ''}<input type="text" class="pp-call-txt" maxlength="200" placeholder="${srOk() ? '或者打字说…' : '打字说话…'}"><button type="button" class="pp-call-send">发送</button></div><small class="pp-call-hint">${srOk() ? '' : '当前浏览器不支持语音输入，只能打字'}${ttsOk() ? '' : (srOk() ? '' : '；') + '不支持朗读，只显示字幕'}</small></div>
<div class="pp-call-btns"></div></div>`);
    scr.appendChild(ov); st.el = ov;
    requestAnimationFrame(() => ov.classList.add('pp-in'));
    const $ = s => ov.querySelector(s);
    const tr = $('.pp-call-tr'), inp = $('.pp-call-txt');
    const later = (fn, ms) => { const t = setTimeout(fn, ms); st.timers.push(t); return t; };
    const upTop = () => {
        $('.pp-call-bell').innerHTML = S().ring === false ? CALL_I.bellOff : CALL_I.bell;
        $('.pp-call-bell').style.display = st.phase === 'ring' && dir === 'in' ? '' : 'none';
        $('.pp-call-rate').textContent = '语速 ' + callRate() + 'x';
        $('.pp-call-rate').style.display = st.phase === 'live' && ttsOk() ? '' : 'none';
    };
    const btn = (k, ic, n, on) => `<button type="button" class="pp-call-b pp-cb-${k}${on ? ' pp-on' : ''}" data-k="${k}"><i>${ic}</i><span>${n}</span></button>`;
    const drawBtns = () => {
        let h = '';
        if (st.phase === 'ring') h = dir === 'in' ? btn('hang', CALL_I.hang, '挂断') + btn('pick', CALL_I.pick, '接听') : btn('hang', CALL_I.hang, '挂断');
        else h = btn('mute', st.muted ? CALL_I.micOff : CALL_I.mic, st.muted ? '已静音' : '静音', st.muted) + btn('hang', CALL_I.hang, '挂断') + btn('spk', CALL_I.spk, st.spk ? '免提已开' : '免提', st.spk);
        $('.pp-call-btns').innerHTML = h; upTop();
    };
    const addLine = l => {
        st.lines.push(l);
        const d = el(`<div class="pp-call-l ${l.me ? 'pp-me' : ''}"><b>${esc(l.me ? '我' : dn(c))}</b><span>${esc(l.text)}</span>${l.tr && biOn() ? `<small>${esc(l.tr)}</small>` : ''}</div>`);
        tr.appendChild(d); tr.scrollTop = tr.scrollHeight;
    };
    // TA说话：一句一句出字幕并朗读；说话期间你说的会排队，说完再回
    const talk = async () => {
        if (st.busy || st.ended) { st.pend = true; return; }
        st.busy = true; st.pend = false; ov.classList.add('pp-call-think');
        try {
            const ls = await genCallLines(c, st);
            ov.classList.remove('pp-call-think');
            for (const l of ls) { if (st.ended) break; addLine(l); await speakLine(st, l.text); }
        } catch (e) { if (!st.ended) toast(e.message || '对方没听清'); }
        ov.classList.remove('pp-call-think');
        st.busy = false;
        if (st.pend && !st.ended) talk();
    };
    const say = t => { t = String(t || '').trim(); if (!t || st.ended || st.phase !== 'live') return; addLine({ me: true, text: t }); talk(); };
    const connect = () => {
        if (st.ended || st.phase === 'live') return;
        ringStop(st); st.phase = 'live'; st.t0 = Date.now();
        ov.classList.remove('pp-call-ring'); ov.classList.add('pp-call-live');
        const tm = $('.pp-call-tm'), stx = $('.pp-call-st');
        const tick = () => { const s = (Date.now() - st.t0) / 1000; tm.textContent = mmss(s); stx.textContent = mmss(s); };
        tick(); st.tickT = setInterval(tick, 1000);
        drawBtns();
        talk();
    };
    const end = (how) => {
        if (st.ended) return; st.ended = true;
        ringStop(st); ttsStop(); clearInterval(st.tickT); st.timers.forEach(clearTimeout); srStop();
        const dur = st.phase === 'live' ? Math.round((Date.now() - st.t0) / 1000) : 0;
        const stt = st.phase === 'live' ? 'done' : how;
        callRecord(c, { st: stt, dur, me: dir === 'out', lines: st.lines });
        ov.classList.remove('pp-in'); ov.classList.add('pp-out');
        setTimeout(() => ov.remove(), 260);
        callCur = null;
        toast(stt === 'done' ? '通话结束 ' + mmss(dur) : callLabel({ st: stt, me: dir === 'out' }));
    };
    st.end = end;
    // 按住说话（SpeechRecognition）；静音时不能说
    let rec = null, heard = '';
    function srStop() { if (rec) { try { rec.stop(); } catch (e) { /* ignore */ } } }
    const srStart = () => {
        if (st.muted) { toast('已静音，先关闭静音再说话'); return; }
        const SR = srClass(); if (!SR || rec) return;
        try {
            rec = new SR(); heard = '';
            rec.lang = 'zh-CN'; rec.interimResults = true; rec.continuous = true;
            rec.onresult = e => { let f = '', it = ''; for (let i = 0; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) f += r[0].transcript; else it += r[0].transcript; } heard = f + it; inp.placeholder = heard || '正在听…'; };
            rec.onerror = e => { const er = e && e.error; if (er === 'not-allowed' || er === 'service-not-allowed') { $('.pp-call-hint').textContent = '没有麦克风权限，只能打字'; } else if (er && er !== 'no-speech' && er !== 'aborted') toast('语音识别出错：' + er); };
            rec.onend = () => { const t = heard; rec = null; heard = ''; ov.classList.remove('pp-call-rec'); inp.placeholder = '或者打字说…'; if (t.trim()) say(t); };
            rec.start(); ov.classList.add('pp-call-rec'); inp.placeholder = '正在听…';
        } catch (e) { rec = null; toast('无法启动语音输入'); }
    };
    const ptt = $('.pp-call-ptt');
    if (ptt) {
        ptt.addEventListener('touchstart', e => { e.preventDefault(); srStart(); }, { passive: false });
        ptt.addEventListener('touchend', e => { e.preventDefault(); srStop(); }, { passive: false });
        ptt.addEventListener('touchcancel', srStop);
        ptt.addEventListener('mousedown', srStart);
        ptt.addEventListener('mouseup', srStop);
        ptt.addEventListener('mouseleave', () => { if (rec) srStop(); });
        ptt.addEventListener('contextmenu', e => e.preventDefault());
    }
    const doSend = () => { const v = inp.value.trim(); if (!v) return; inp.value = ''; say(v); };
    $('.pp-call-send').addEventListener('click', doSend);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); doSend(); } });
    $('.pp-call-btns').addEventListener('click', e => {
        const b = e.target.closest('.pp-call-b'); if (!b) return;
        const k = b.dataset.k;
        if (k === 'hang') end(dir === 'out' ? 'cancel' : 'reject');
        else if (k === 'pick') connect();
        else if (k === 'mute') { st.muted = !st.muted; if (st.muted) srStop(); drawBtns(); toast(st.muted ? '已静音（麦克风关闭）' : '已取消静音'); }
        else if (k === 'spk') { st.spk = !st.spk; drawBtns(); toast(st.spk ? '免提已开（音量调大）' : '免提已关'); }
    });
    $('.pp-call-bell').addEventListener('click', () => { const s = S(); s.ring = s.ring === false; saveSettings(); if (s.ring === false) { ringStop(st); } else if (st.phase === 'ring') ringStart(st); upTop(); toast(s.ring === false ? '来电铃声已关闭' : '来电铃声已打开'); });
    $('.pp-call-rate').addEventListener('click', () => { const R = [0.8, 1, 1.2, 1.5]; const i = R.indexOf(callRate()); S().callRate = R[(i + 1) % R.length]; saveSettings(); upTop(); });
    drawBtns();
    if (dir === 'out') later(connect, 1000 + Math.floor(Math.random() * 2000));
    else { ringStart(st); later(() => end('miss'), 30000); }
    return st;
}
// 挂断后写进聊天记录
function callRecord(c, r) {
    if (!c.log) c.log = [];
    delete c.rr;
    const tm = phoneStamp(c);
    const x = { t: 'msg', me: !!r.me, from: r.me ? '我' : c.name, k: 'call', st: r.st, dur: r.dur || 0, lines: (r.lines || []).map(l => ({ me: !!l.me, text: l.text, tr: l.tr || '' })), tm, id: uid() };
    c.log.push(x);
    c.last = '[语音通话]'; c.time = tm; touchChat(c);
    if (r.st === 'done' && r.dur > 0) bumpIntim(c.id, 'chat');
    saveData();
    let shown = false;
    stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { shown = true; try { e.el._refresh(); } catch (er) { /* ignore */ } } });
    if (!shown && !stack.length) refreshTab();
    if (x.lines.length) maybeSummarize(c);
}
// 对方回复之后：小几率主动来电（亲密度越高越容易）；模型写了 [语音通话] 就一定来电
function maybeIncomingCall(c, want) {
    if (!callOn(c) || callCur) return false;
    const p = Math.min(0.08, 0.015 + intimOf(c.id) / 4000);
    if (!want && Math.random() >= p) return false;
    setTimeout(() => { if (!callCur && root && !root.classList.contains('pp-hidden')) openCall(c, 'in'); }, 1400);
    return true;
}
// 点通话记录：看这通电话说了什么
function openCallDetail(c, x) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('通话记录')}<div class="pp-scroll"><div class="pp-card pp-cd"><div class="pp-cd-hd">${avatarHTML(c, 'pp-av54')}<div><b>${esc(dn(c))}</b><span>${x.me ? '我打给TA' : 'TA打给我'} · ${esc(callLabel(x))}${x.tm ? ' · ' + esc(x.tm) : ''}</span></div></div>
${(x.lines || []).length ? `<div class="pp-cd-ls">${x.lines.map(l => `<div class="pp-call-l ${l.me ? 'pp-me' : ''}"><b>${esc(l.me ? '我' : dn(c))}</b><span>${esc(l.text)}</span>${l.tr && biOn() ? `<small>${esc(l.tr)}</small>` : ''}</div>`).join('')}</div>` : '<p class="pp-cd-empty">这通电话没有说话内容</p>'}</div></div>`;
        bindBack(pg);
    });
}
// 聊天页：点通话记录打开详情
function bindCallRecords(pg, c, body) {
    body.addEventListener('click', e => {
        if (pg._sel) return;
        const b = e.target.closest('.pp-mcall'); if (!b) return;
        const row = b.closest('[data-i]'); const x = row && (c.log || [])[+row.dataset.i];
        if (x && x.k === 'call') openCallDetail(c, x);
    });
}
