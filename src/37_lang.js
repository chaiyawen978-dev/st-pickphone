/* ---------------- 角色母语 · 双语翻译（1.3.0，移植自 LUMI 的 v30「角色母语 + 双语翻译」） ----------------
   每个人物（机主 / 联系人）有自己的母语：personEdit(p).native = { k, name?, src: 'auto' | 'ai' | 'user' }。
   母语不是中文时：模型一次输出「原文|||中文」，不多调一次 API；气泡里原文下面一条细线 + 灰色小字翻译，
   人物层面不能关翻译，单条消息点一下可以收起 / 展开（x.trHide）。全局开关在「设置（账号管理）」里：S().bi。 */
const NATS = [
    { k: 'ko', lang: '韩语', who: '韩国人', ex: '뭐해? 보고 싶어|||在干嘛？想你了' },
    { k: 'ja', lang: '日语', who: '日本人', ex: 'まだ起きてるの?|||还没睡吗?' },
    { k: 'en-us', lang: '英语（美式）', who: '美国人', ex: 'you up? kinda miss you|||还醒着吗？有点想你' },
    { k: 'en-gb', lang: '英语（英式）', who: '英国人', ex: 'fancy a cuppa later?|||待会儿要不要喝杯茶？' },
    { k: 'fr', lang: '法语', who: '法国人', ex: 'tu dors déjà ?|||你已经睡了吗？' },
    { k: 'de', lang: '德语', who: '德国人', ex: 'schläfst du schon?|||你已经睡了吗？' },
    { k: 'es', lang: '西班牙语', who: '母语是西班牙语的人', ex: '¿todavía no duermes?|||还没睡吗？' },
    { k: 'ru', lang: '俄语', who: '俄罗斯人', ex: 'ты уже спишь?|||你已经睡了吗？' },
    { k: 'th', lang: '泰语', who: '泰国人', ex: 'นอนหรือยัง|||睡了吗？' },
    { k: 'vi', lang: '越南语', who: '越南人', ex: 'ngủ chưa?|||睡了吗？' },
];
// 设置里的选项：中文（不设置）+ 上面这些 + 自定义
const NAT_OPTS = [['zh', '中文'], ...NATS.map(n => [n.k, n.lang.replace('（', ' · ').replace('）', '')]), ['custom', '自定义']];
function biOn() { return S().bi !== false; }
function natRaw(p) { if (!p || p.group) return null; const n = personEdit(p).native; return n && n.k ? n : null; }
// 这个人是不是用户本人（用户的消息永远不动）
function natIsUser(p) { if (!p) return false; if (isOwnerP(p)) return !!(curChar() || {}).isMe; return !!p.isUser && !isUserAcct(); }
function natOf(p) {
    if (!biOn() || !p || p.group || natIsUser(p)) return null;
    natDetect(p);
    const n = natRaw(p); if (!n || n.k === 'zh') return null;
    if (n.k === 'custom') { const nm = String(n.name || '').trim(); if (!nm || /^(中文|汉语|普通话|简体中文)$/.test(nm)) return null; return { k: 'custom', lang: nm, who: '母语是' + nm + '的人', ex: '' }; }
    return NATS.find(x => x.k === n.k) || null;
}
function natLabel(p) { const n = natRaw(p); if (!n || n.k === 'zh') return '中文'; if (n.k === 'custom') return String(n.name || '').trim() || '中文'; const o = NAT_OPTS.find(x => x[0] === n.k); return o ? o[1] : '中文'; }

/* ---------- 识别：角色卡 / 世界书 / 人物介绍里写了外国国籍或语言 ---------- */
const NAT_RE = {
    ko: [/(韩国|韓國|南韩)(人|籍|裔|出身|出生|长大|偶像|练习生|男团|女团)|韩裔|国籍[:：\s]*(韩国|韓國|南韩)|母语[是为:：\s]*(韩语|韩文|朝鲜语)|\b(is|a|an)\s+(south\s+)?korean\b|\bkorean[- ](man|woman|boy|girl|idol|national|citizen|born|american)\b|nationality[:：\s]*(south\s+)?korean?\b/i],
    ja: [/日本(人|籍|裔|出身|出生|长大)|日裔|国籍[:：\s]*日本|母语[是为:：\s]*(日语|日文)|\b(is|a|an)\s+japanese\b|\bjapanese[- ](man|woman|boy|girl|national|citizen|born)\b|nationality[:：\s]*japan(ese)?\b/i],
    'en-us': [/美国(人|籍|出身|出生|长大)|美籍|国籍[:：\s]*美国|\b(is|a|an)\s+american\b|\bamerican[- ](man|woman|boy|girl|citizen|born)\b|nationality[:：\s]*(american|usa?|united states)\b/i],
    'en-gb': [/英国(人|籍|出身|出生|长大)|英籍|国籍[:：\s]*英国|母语[是为:：\s]*英语|\b(is|a|an)\s+british\b|\bbritish[- ](man|woman|boy|girl|citizen|born)\b|\benglish(man|woman)\b|nationality[:：\s]*(british|uk|united kingdom)\b/i],
    fr: [/法国(人|籍|裔|出身|出生|长大)|法籍|国籍[:：\s]*法国|母语[是为:：\s]*法语|\b(is|a|an)\s+french\b|\bfrench(man|woman)\b|nationality[:：\s]*french?\b/i],
    de: [/德国(人|籍|裔|出身|出生|长大)|德籍|国籍[:：\s]*德国|母语[是为:：\s]*德语|\b(is|a|an)\s+german\b|nationality[:：\s]*german(y)?\b/i],
    es: [/(西班牙|墨西哥|阿根廷|智利|哥伦比亚)(人|籍|裔)|国籍[:：\s]*(西班牙|墨西哥|阿根廷)|母语[是为:：\s]*西班牙语|\b(is|a|an)\s+(spanish|mexican|argentinian|colombian)\b|nationality[:：\s]*(spanish|mexican)\b/i],
    ru: [/(俄罗斯|俄国)(人|籍|裔)|俄籍|国籍[:：\s]*俄罗斯|母语[是为:：\s]*俄语|\b(is|a|an)\s+russian\b|nationality[:：\s]*russian?\b/i],
    th: [/泰国(人|籍|裔|出身|出生|长大)|泰籍|国籍[:：\s]*泰国|母语[是为:：\s]*泰语|\b(is|a|an)\s+thai\b|nationality[:：\s]*thai(land)?\b/i],
    vi: [/越南(人|籍|裔|出身|出生|长大)|越籍|国籍[:：\s]*越南|母语[是为:：\s]*越南语|\b(is|a|an)\s+vietnamese\b|nationality[:：\s]*vietnam(ese)?\b/i],
};
const NAT_ZH = /母语[是为:：\s]*(中文|汉语|普通话)|国籍[:：\s]*中国|华裔|华人|中国人|中.{0,2}混血/;
const NAT_WEAK = /首尔|釜山|东京|大阪|京都|纽约|洛杉矶|旧金山|伦敦|巴黎|柏林|马德里|莫斯科|曼谷|河内|胡志明|混血|外国人|外籍|留学生|移民|国籍|欧美|\b(korea|japan|usa|america|england|london|paris|seoul|tokyo|moscow|bangkok)\b/i;
// 名字或正文里有大段外文文字：韩文 / 日文假名 / 西里尔 / 泰文
function natScript(t) {
    const n = re => (String(t).match(re) || []).length;
    if (n(/[\uac00-\ud7af]/g) >= 6) return 'ko';
    if (n(/[\u3040-\u30ff]/g) >= 6) return 'ja';
    if (n(/[\u0400-\u04ff]/g) >= 8) return 'ru';
    if (n(/[\u0e00-\u0e7f]/g) >= 6) return 'th';
    return '';
}
// 返回 { k, strong } 或 null
function natGuess(text) {
    const t = String(text || ''); if (!t.trim()) return null;
    const hits = Object.keys(NAT_RE).filter(k => NAT_RE[k].some(re => re.test(t)));
    const sc = natScript(t);
    if (hits.length === 1 || (sc && (!hits.length || hits.includes(sc)))) {
        const k = hits.length === 1 ? hits[0] : sc;
        return { k, strong: !NAT_ZH.test(t) };   // 「韩国华裔」「中韩混血」这类拿不准：交给 AI 判断
    }
    if (hits.length > 1) return { k: hits[0], strong: false };
    if (NAT_WEAK.test(t)) return { k: '', strong: false };
    return null;
}
// 「韩语」「Korean」「法文」……→ NATS 的 k；中文 → 'zh'；认不出 → ''
function natKey(s) {
    s = String(s || '').trim(); if (!s) return '';
    if (/中文|汉语|普通话|国语|chinese|mandarin|^zh/i.test(s)) return 'zh';
    if (/韩|朝鲜|korean|^ko/i.test(s)) return 'ko';
    if (/日|japanese|^ja/i.test(s)) return 'ja';
    if (/英式|英国|british|en-gb/i.test(s)) return 'en-gb';
    if (/英|english|美|american|en-us|^en/i.test(s)) return 'en-us';
    if (/法|french|^fr/i.test(s)) return 'fr';
    if (/德|german|^de/i.test(s)) return 'de';
    if (/西班牙|spanish|^es/i.test(s)) return 'es';
    if (/俄|russian|^ru/i.test(s)) return 'ru';
    if (/泰|thai|^th/i.test(s)) return 'th';
    if (/越南|vietnam|^vi/i.test(s)) return 'vi';
    return '';
}
function natSrcText(p) {
    if (isOwnerP(p) || (p.isUser && isUserAcct())) {
        const ch = charCard() || {}; const pe = personEdit(p);
        return [ch.name, ch.desc, ch.personality, ch.scenario, ch.world, wiText(ch.name), pe.setting, pe.origin].filter(Boolean).join('\n');
    }
    return [p.name, p.relation, p.intro, (p.tags || []).join(' '), p.setting, p.origin].filter(Boolean).join('\n');
}
// 第一次打开时识别一次（正则，很轻）；拿不准的机主再用当前 API 问一句（只问一次）
function natDetect(p) {
    if (!p || p.group || natIsUser(p)) return;
    const pe = personEdit(p);
    if (pe.native || pe.natChk) return;
    const g = natGuess(natSrcText(p));
    pe.natChk = 1;
    if (g && g.k && g.strong) { pe.native = { k: g.k, src: 'auto' }; saveData(); return; }
    saveData();
    if (g && (isOwnerP(p) || (p.isUser && isUserAcct()))) natAskAI(p);
}
async function natAskAI(p) {
    const pe = personEdit(p); if (pe.natAi) return; pe.natAi = 1; saveData();
    try {
        const ch = charCard() || { name: 'TA' };
        const j = await llmJSON('你是角色设定分析助手，只根据给出的资料判断，不要编造。', `【母语识别】下面是角色「${ch.name}」的资料。判断TA的母语（平时说的语言）是不是中文。只有资料明确写了TA是外国人、外国国籍或母语是外语时才算外语；只是去过外国、喜欢外国文化、资料用英文写的，都算中文。
${clip(natSrcText(p), 3000)}
JSON：{"native":"中文 / 韩语 / 日语 / 英语（美式）/ 英语（英式）/ 法语 / 德语 / 西班牙语 / 俄语 / 泰语 / 越南语 / 其他语言名","sure":true或false}`, 200);
        const k = natKey(j && j.native);
        if (pe.native) return;   // 用户这期间自己设过了
        if (k && k !== 'zh' && j.sure !== false) { pe.native = { k, src: 'ai' }; saveData(); natRefresh(); }
        else if (!k && j && j.native && j.sure !== false && !/中/.test(j.native)) { pe.native = { k: 'custom', name: clip(String(j.native), 10).replace(/…$/, ''), src: 'ai' }; saveData(); natRefresh(); }
    } catch (e) { console.warn('[捡手机] 母语识别', e); }
}
function natRefresh() { try { stack.forEach(e => { if (e.el._refresh) e.el._refresh(); }); } catch (e) { /* ignore */ } }
// 打开手机时：识别机主（和登自己号时的当前角色）
function natBoot() { try { if (!D || !biOn()) return; natOf(personById('owner')); (D.contacts || []).forEach(c => { if (c.isUser) natOf(c); }); } catch (e) { console.warn('[捡手机] 母语', e); } }
// 生成联系人时模型给的 native 字段
function natFromGen(p, s) { if (!p || p.isUser) return; const k = natKey(s); p.natChk = 1; if (k && k !== 'zh') p.native = { k, src: 'ai' }; else if (!k && s && !/中/.test(s) && String(s).trim().length <= 10) p.native = { k: 'custom', name: String(s).trim(), src: 'ai' }; }

/* ---------- 提示词 ---------- */
// 一段聊天里说话的人：私聊 = 对方 + 机主；群聊 = 群成员 + 机主
function natSpeakers(c) {
    const out = []; const add = (p, nm) => { const n = natOf(p); if (n) out.push({ name: nm, n }); };
    if (!c) return out;
    if (c.group) (c.members || []).forEach(m => { const p = personByName(m); if (p) add(p, m); });
    else add(c, c.name);
    add(personById('owner'), '我');
    return out;
}
function natLine(sp) {
    const { name, n } = sp; const who = name === '我' ? `“我”（${(curChar() || {}).name || '机主'}）` : `「${name}」`;
    const ex = n.ex ? `，例如：${name}：${n.ex}` : '';
    return `· ${who}是${n.who}，母语是${n.lang}，平时只说${n.lang}：TA的每一条文字消息都用${n.lang}写（口语、自然、符合人设和年龄，不要突然改说中文），并在同一行加「|||」再写这条的简体中文翻译，格式：说话人：原文|||中文翻译${ex}。`;
}
function natRule(c, opt) {
    let sps = natSpeakers(c);
    if (opt && opt.noMe) sps = sps.filter(x => x.name !== '我');
    if (!sps.length) return '';
    return `【语言｜最高优先级】\n${sps.map(natLine).join('\n')}\n· 每一条都要有「|||」和中文翻译，翻译要自然、像人话；其他人照常说中文，不加翻译。\n· 图片、表情包、红包、转账、位置这些特殊消息照旧用中文写，不用翻译。`;
}
// 朋友圈 / 评论：作者或评论人是外国人的，text 用母语，另给 tr
function natJSONRule(names) {
    const ps = [...new Set(names)].map(nm => { const p = nm === '我' ? personById('owner') : personByName(nm); const n = natOf(p); return n ? `「${nm}」→${n.lang}` : ''; }).filter(Boolean);
    if (!ps.length) return '';
    return `【语言｜最高优先级】这些人母语不是中文：${ps.join('、')}。他们写的 text（正文、评论）用自己的母语写，并多加一个 "tr" 字段写简体中文翻译；其他人照常用中文，不要 tr 字段。`;
}
// 把 {text, tr} 里的翻译理顺（模型也可能把「原文|||中文」塞在 text 里）
function natFixTr(o, who) {
    if (!o || typeof o.text !== 'string') return o;
    const p = who === '我' ? personById('owner') : personByName(who);
    if (!natOf(p)) { delete o.tr; o.text = o.text.replace(/\s*\|{3}.*$/, ''); return o; }
    const sp = splitNat(o.text);
    if (sp) { o.text = stripNarr(sp[0]); o.tr = o.tr || stripNarr(sp[1]); }
    if (o.tr) o.tr = stripNarr(String(o.tr)); if (!o.tr) delete o.tr;
    return o;
}

/* ---------- 解析：各种分隔写法都认 ---------- */
const NAT_SEP = /\s*(?:\|{2,}|｜{2,}|\|｜|｜\|)\s*/g;
function natNorm(t) { return String(t || '').replace(NAT_SEP, '|||'); }
function hanN(s) { return (String(s).match(/[\u4e00-\u9fff]/g) || []).length; }
function isZh(s) {
    s = String(s || ''); const h = hanN(s); if (h < 1) return false;
    if (/[\u3040-\u30ff\uac00-\ud7af\u1100-\u11ff\u0e00-\u0e7f\u0400-\u04ff]/.test(s)) return false;
    return (s.match(/[A-Za-z]/g) || []).length <= Math.max(2, h * 0.6);
}
function splitNat(txt) {
    const t = natNorm(txt).trim();
    const i = t.indexOf('|||');
    if (i >= 0) { const a = t.slice(0, i).trim(), b = t.slice(i + 3).replace(/\|{3}/g, ' ').trim(); if (a && b) return [a, b]; return null; }
    const m = /^(.*\S)\s*[（(]([^（）()]{1,200})[）)]\s*$/.exec(t); if (m && isZh(m[2]) && !isZh(m[1])) return [m[1].trim(), m[2].trim()];
    const m2 = /^(.*\S)\s+[|｜/／]\s+(.+)$/.exec(t); if (m2 && isZh(m2[2]) && !isZh(m2[1])) return [m2[1].trim(), m2[2].trim()];
    return null;
}
// parseLog 用：这一行的说话人要不要按双语拆
function natParseOpt(c) {
    if (!biOn() || !c) return null;
    const owner = natOf(personById('owner'));
    const one = !c.group ? natOf(c) : null;
    const memo = {};
    const f = (who, isMe) => {
        if (isMe) return !!owner;
        if (!c.group) return !!one || !!natOf(personByName(who));
        if (!(who in memo)) memo[who] = !!natOf(personByName(who));
        return memo[who];
    };
    return (owner || one || (c.group && (c.members || []).some(m => f(m, false)))) ? f : null;
}
const TR_WHO = /^(翻译|中文|译文|中文翻译|译|translation|中译)$/i;

/* ---------- 显示 ---------- */
function trBubble(x) {
    return `<div class="pp-bb pp-bi${x.trHide ? ' pp-trh' : ''}">${esc(x.text)}${x.trHide ? '<em class="pp-trf">译</em>' : ''}<div class="pp-tr">${esc(x.tr)}</div></div>`;
}
// 点气泡：收起 / 展开这一条的翻译
function bindTrToggle(pg, c, draw) {
    pg.querySelector('.pp-chat-inner').addEventListener('click', e => {
        if (pg._sel) return;
        const b = e.target.closest('.pp-bi'); if (!b) return;
        const row = b.closest('[data-i]'); if (!row) return;
        const x = (c.log || [])[+row.dataset.i]; if (!x || !x.tr) return;
        x.trHide = !x.trHide; saveData(); draw();
    });
}

/* ---------- 设置：TA的设定 / 编辑人物 ---------- */
function natChipsHTML(p) {
    const n = natRaw(p) || { k: 'zh' }; const cur = n.k || 'zh';
    return `<div class="pp-f-row pp-f-col pp-ep-nat"><div class="pp-ep-lh"><span>角色母语</span></div><div class="pp-chips-in pp-nat-ch">${NAT_OPTS.map(([v, t]) => `<button type="button" class="pp-chip ${v === cur ? 'pp-on pp-dark' : ''}" data-v="${v}">${t}</button>`).join('')}</div><input class="pp-f-in pp-nat-in ${cur === 'custom' ? '' : 'pp-hide'}" maxlength="10" placeholder="语言，比如：粤语 / 意大利语" value="${esc(cur === 'custom' ? n.name || '' : '')}"><small class="pp-nat-tip">${biOn() ? '母语不是中文时，TA会用母语发消息，每条带中文翻译（不能关闭，点气泡可收起单条翻译）' : '「设置」里的双语翻译总开关已关闭，现在所有人都说中文'}</small></div>`;
}
function bindNatChips(pg) {
    let v = (pg.querySelector('.pp-nat-ch .pp-on') || {}).dataset; v = v ? v.v : 'zh';
    const box = pg.querySelector('.pp-nat-ch'), inp = pg.querySelector('.pp-nat-in');
    box.addEventListener('click', e => {
        const b = e.target.closest('.pp-chip'); if (!b) return;
        box.querySelectorAll('.pp-chip').forEach(x => { x.classList.toggle('pp-on', x === b); x.classList.toggle('pp-dark', x === b); });
        v = b.dataset.v; inp.classList.toggle('pp-hide', v !== 'custom'); if (v === 'custom') inp.focus();
    });
    return () => { if (v === 'custom') { const nm = inp.value.trim(); return nm ? { k: 'custom', name: nm, src: 'user' } : { k: 'zh', src: 'user' }; } return { k: v, src: 'user' }; };
}
function setNative(p, val) {
    const pe = personEdit(p); const old = JSON.stringify(natRaw(p) || { k: 'zh' });
    pe.native = val; pe.natChk = 1; saveData();
    const now = JSON.stringify(natRaw(p));
    return old.replace(/,"src":"\w+"/, '') !== now.replace(/,"src":"\w+"/, '');
}
// TA的设定 里的「角色母语」：小面板选
function openNatPick(p, after) {
    const items = NAT_OPTS.map(([v, t]) => ({ label: (natLabel(p) === t || (v === 'zh' && natLabel(p) === '中文') ? '✓ ' : '') + t, fn: async () => {
        let val = { k: v, src: 'user' };
        if (v === 'custom') { const r = await dialog({ title: '自定义母语', fields: [{ k: 'v', ph: '语言，比如：粤语 / 意大利语', val: (natRaw(p) || {}).name || '' }], ok: '确定' }); if (!r || !r.v.trim()) return; val = { k: 'custom', name: r.v.trim().slice(0, 10), src: 'user' }; }
        if (setNative(p, val)) { const n = natOf(p); toast(n ? `已设置：TA之后会说${n.lang}，附中文翻译` : biOn() ? '已改回中文' : '已保存（双语翻译总开关是关的）'); }
        if (after) after();
    } }));
    actionSheet(items, { noCancel: false });
}
// 空间里的文字：「原文|||中文」一行一行显示，翻译是原文下面的灰色小字
function spaceTextHTML(t) {
    t = String(t || '');
    if (!t.includes('|||')) return `<div class="pp-pre">${esc(t)}</div>`;
    return `<div class="pp-pre pp-sp-bi">${t.split('\n').map(l => { const [a, b] = l.split('|||'); return `<div>${esc(a)}</div>${b && biOn() ? `<div class="pp-sp-tr">${esc(b.trim())}</div>` : ''}`; }).join('')}</div>`;
}
