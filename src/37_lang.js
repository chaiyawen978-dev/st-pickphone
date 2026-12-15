/* ---------------- 角色母语 · 双语翻译（1.3.0，移植自 LUMI 的 v30「角色母语 + 双语翻译」） ----------------
   每个人物（机主 / 联系人）有自己的母语：personEdit(p).native = { k, name?, src: 'auto' | 'ai' | 'user' }。
   母语不是中文时：模型一次输出「原文|||中文」，不多调一次 API；气泡里原文下面一条细线 + 灰色小字翻译，
   人物层面不能关翻译，单条消息点一下可以收起 / 展开（x.trHide）。全局开关在「设置（账号管理）」里：S().bi。
   1.3.1：语言选项扩到 37 种（带国家 / 地区，可搜索）；新增「让角色说中文」开关 personEdit(p).sayZh：开了就直接说中文、不带翻译，优先于强制双语。 */
const NATS = [
    { k: 'ko', c: '韩国', lang: '韩语', who: '韩国人', ex: '뭐해? 보고 싶어|||在干嘛？想你了' },
    { k: 'ja', c: '日本', lang: '日语', who: '日本人', ex: 'まだ起きてるの?|||还没睡吗?' },
    { k: 'en-us', c: '美国', lang: '英语（美式）', who: '美国人', ex: 'you up? kinda miss you|||还醒着吗？有点想你' },
    { k: 'en-gb', c: '英国', lang: '英语（英式）', who: '英国人', ex: 'fancy a cuppa later?|||待会儿要不要喝杯茶？' },
    { k: 'fr', c: '法国', lang: '法语', who: '法国人', ex: 'tu dors déjà ?|||你已经睡了吗？' },
    { k: 'de', c: '德国', lang: '德语', who: '德国人', ex: 'schläfst du schon?|||你已经睡了吗？' },
    { k: 'es', c: '西班牙 / 拉美', lang: '西班牙语', who: '母语是西班牙语的人', ex: '¿todavía no duermes?|||还没睡吗？' },
    { k: 'ru', c: '俄罗斯', lang: '俄语', who: '俄罗斯人', ex: 'ты уже спишь?|||你已经睡了吗？' },
    { k: 'th', c: '泰国', lang: '泰语', who: '泰国人', ex: 'นอนหรือยัง|||睡了吗？' },
    { k: 'vi', c: '越南', lang: '越南语', who: '越南人', ex: 'ngủ chưa?|||睡了吗？' },
    { k: 'yue', c: '中国香港 / 澳门 / 广东', lang: '粤语', who: '香港人', ex: '你喺度做緊乜呀？|||你在干什么呀？' },
    { k: 'zh-tw', c: '中国台湾', lang: '繁体中文（台湾）', who: '台湾人', ex: '你還沒睡喔？|||你还没睡哦？' },
    { k: 'en-au', c: '澳大利亚', lang: '英语（澳洲）', who: '澳大利亚人', ex: 'how ya going, mate?|||最近怎么样，伙计？' },
    { k: 'pt', c: '葡萄牙', lang: '葡萄牙语', who: '葡萄牙人', ex: 'ainda estás acordado?|||你还醒着吗？' },
    { k: 'pt-br', c: '巴西', lang: '葡萄牙语（巴西）', who: '巴西人', ex: 'tá acordado ainda?|||你还醒着吗？' },
    { k: 'it', c: '意大利', lang: '意大利语', who: '意大利人', ex: 'sei ancora sveglio?|||你还醒着吗？' },
    { k: 'nl', c: '荷兰', lang: '荷兰语', who: '荷兰人', ex: 'slaap je al?|||你已经睡了吗？' },
    { k: 'sv', c: '瑞典', lang: '瑞典语', who: '瑞典人', ex: 'sover du redan?|||你已经睡了吗？' },
    { k: 'no', c: '挪威', lang: '挪威语', who: '挪威人', ex: 'sover du allerede?|||你已经睡了吗？' },
    { k: 'da', c: '丹麦', lang: '丹麦语', who: '丹麦人', ex: 'sover du allerede?|||你已经睡了吗？' },
    { k: 'fi', c: '芬兰', lang: '芬兰语', who: '芬兰人', ex: 'nukutko jo?|||你已经睡了吗？' },
    { k: 'pl', c: '波兰', lang: '波兰语', who: '波兰人', ex: 'już śpisz?|||你已经睡了吗？' },
    { k: 'cs', c: '捷克', lang: '捷克语', who: '捷克人', ex: 'už spíš?|||你已经睡了吗？' },
    { k: 'el', c: '希腊', lang: '希腊语', who: '希腊人', ex: 'κοιμάσαι ήδη;|||你已经睡了吗？' },
    { k: 'tr', c: '土耳其', lang: '土耳其语', who: '土耳其人', ex: 'uyudun mu?|||你睡了吗？' },
    { k: 'ar', c: '阿拉伯国家', lang: '阿拉伯语', who: '母语是阿拉伯语的人', ex: 'هل نمت؟|||你睡了吗？' },
    { k: 'he', c: '以色列', lang: '希伯来语', who: '以色列人', ex: 'אתה כבר ישן?|||你已经睡了吗？' },
    { k: 'fa', c: '伊朗', lang: '波斯语', who: '伊朗人', ex: 'خوابیدی؟|||你睡了吗？' },
    { k: 'hi', c: '印度', lang: '印地语', who: '印度人', ex: 'सो गए क्या?|||睡了吗？' },
    { k: 'id', c: '印度尼西亚', lang: '印尼语', who: '印度尼西亚人', ex: 'udah tidur belum?|||睡了没？' },
    { k: 'ms', c: '马来西亚', lang: '马来语', who: '马来西亚人', ex: 'dah tidur ke?|||睡了吗？' },
    { k: 'fil', c: '菲律宾', lang: '菲律宾语', who: '菲律宾人', ex: 'tulog ka na ba?|||你睡了吗？' },
    { k: 'mn', c: '蒙古国', lang: '蒙古语', who: '蒙古人', ex: 'унтсан уу?|||睡了吗？' },
    { k: 'uk', c: '乌克兰', lang: '乌克兰语', who: '乌克兰人', ex: 'ти вже спиш?|||你已经睡了吗？' },
    { k: 'hu', c: '匈牙利', lang: '匈牙利语', who: '匈牙利人', ex: 'alszol már?|||你已经睡了吗？' },
    { k: 'ro', c: '罗马尼亚', lang: '罗马尼亚语', who: '罗马尼亚人', ex: 'dormi deja?|||你已经睡了吗？' },
    { k: 'sw', c: '肯尼亚 / 坦桑尼亚', lang: '斯瓦希里语', who: '母语是斯瓦希里语的人', ex: 'umelala?|||你睡了吗？' },
];
// 设置里的选项：中文（不设置）+ 上面这些 + 自定义
const natShort = n => n.lang.replace('（', ' · ').replace('）', '');
const NAT_OPTS = [['zh', '中文'], ...NATS.map(n => [n.k, natShort(n)]), ['custom', '自定义']];
// 选项上显示的名字：语言 · 国家 / 地区
const natOptText = v => { const n = NATS.find(x => x.k === v); return n ? n.lang.replace(/（.*）/, '') + ' · ' + n.c : v === 'zh' ? '中文 · 中国' : '自定义'; };
const natOptHay = v => { const n = NATS.find(x => x.k === v); return n ? n.lang + n.c + n.who + v : v === 'zh' ? '中文中国普通话zh' : '自定义custom'; };
function sayZh(p) { return !!(p && !p.group && personEdit(p).sayZh); }
// TA的设定 一行的摘要：「韩语 · 双语」/「说中文」/「中文」
function natSum(p) { return sayZh(p) ? '说中文' : natLabel(p) + (natOf(p) ? ' · 双语' : ''); }
function biOn() { return S().bi !== false; }
function natRaw(p) { if (!p || p.group) return null; const n = personEdit(p).native; return n && n.k ? n : null; }
// 这个人是不是用户本人（用户的消息永远不动）
function natIsUser(p) { if (!p) return false; if (isOwnerP(p)) return !!(curChar() || {}).isMe; return !!p.isUser && !isUserAcct(); }
function natOf(p) {
    if (!biOn() || !p || p.group) return null;
    if (natIsUser(p) && !(natRaw(p) && natRaw(p).src === 'user')) return null;   // 1.5.3 用户在选语言页亲自选的照样生效
    natDetect(p);
    if (sayZh(p)) return null;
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
    if (/粤|廣東話|广东话|cantonese|^yue/i.test(s)) return 'yue';
    if (/繁体|繁體|台湾|台灣|taiwan|zh-tw/i.test(s)) return 'zh-tw';
    if (/澳洲|澳大利亚|australia|en-au/i.test(s)) return 'en-au';
    if (/巴西|brazil|pt-br/i.test(s)) return 'pt-br';
    if (/葡萄牙|portug|^pt/i.test(s)) return 'pt';
    if (/意大利|italian|^it\b/i.test(s)) return 'it';
    if (/荷兰|dutch|^nl/i.test(s)) return 'nl';
    if (/瑞典|swedish|^sv/i.test(s)) return 'sv';
    if (/挪威|norwegian|^no\b/i.test(s)) return 'no';
    if (/丹麦|danish|^da\b/i.test(s)) return 'da';
    if (/芬兰|finnish|^fi\b/i.test(s)) return 'fi';
    if (/波兰|polish|^pl/i.test(s)) return 'pl';
    if (/捷克|czech|^cs/i.test(s)) return 'cs';
    if (/希腊|greek|^el\b/i.test(s)) return 'el';
    if (/土耳其|turkish|^tr\b/i.test(s)) return 'tr';
    if (/阿拉伯|arabic|^ar\b/i.test(s)) return 'ar';
    if (/希伯来|hebrew|以色列|^he\b/i.test(s)) return 'he';
    if (/波斯|伊朗|persian|farsi|^fa\b/i.test(s)) return 'fa';
    if (/印地|印度语|hindi|^hi\b/i.test(s)) return 'hi';
    if (/印尼|印度尼西亚|indonesian|^id\b/i.test(s)) return 'id';
    if (/马来|malay|^ms\b/i.test(s)) return 'ms';
    if (/菲律宾|他加禄|filipino|tagalog|^fil/i.test(s)) return 'fil';
    if (/蒙古|mongolian|^mn\b/i.test(s)) return 'mn';
    if (/乌克兰|ukrain|^uk\b/i.test(s)) return 'uk';
    if (/匈牙利|hungarian|^hu\b/i.test(s)) return 'hu';
    if (/罗马尼亚|romanian|^ro\b/i.test(s)) return 'ro';
    if (/斯瓦希里|swahili|^sw\b/i.test(s)) return 'sw';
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
// 1.4.4 兜底：没识别出母语时也提醒模型——人物说什么语言看角色卡 / 世界书，外国人物别默认说中文
function langFallback() { return '【语言】每个人物说什么语言以角色卡、世界书和人物设定为准：设定里是外国人、母语不是中文的人物，就用TA自己的语言说话 / 写字（聊天、打电话、发帖、回帖都一样），不要默认改说中文；设定没写的照常说中文。'; }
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
// 1.3.5：选母语改成单独一页（和「所在地区」同款：顶部搜索 + 可滚动列表，当前项高亮）
const natTip = () => biOn() ? '母语不是中文时，TA会用母语发消息，每条带中文翻译（点气泡可收起单条翻译）；想让TA直接说中文就打开「让角色说中文」' : '「设置」里的双语翻译总开关已关闭，现在所有人都说中文';
const natValLabel = n => { if (!n || !n.k || n.k === 'zh') return '中文'; if (n.k === 'custom') return String(n.name || '').trim() || '中文'; return natOptText(n.k); };
// 编辑人物页：一行「角色母语 ›」+「让角色说中文」开关；点了才打开选择页，保存时一起存
function natRowHTML(p) {
    const n = natRaw(p) || { k: 'zh' };
    return `<div class="pp-f-row pp-ep-nat"><span>角色母语</span><button type="button" class="pp-nat-open"><b class="pp-nat-cur">${esc(natValLabel(n))}</b><i>${I.chevR}</i></button></div><small class="pp-nat-tip">${natTip()}</small>
<div class="pp-f-row pp-zh-row"><span>让角色说中文</span><label class="pp-switch"><input type="checkbox" class="pp-zh-t" ${sayZh(p) ? 'checked' : ''}><i></i></label></div>`;
}
function bindNatRow(pg, p) {
    let val = natRaw(p) || { k: 'zh' };
    const zt = pg.querySelector('.pp-zh-t');
    pg.querySelector('.pp-nat-open').addEventListener('click', () => openNatPage(p, { cur: val, pick: v => { val = v; pg.querySelector('.pp-nat-cur').textContent = natValLabel(v); } }));
    const f = () => ({ ...val, src: 'user' });
    f.zh = () => !!(zt && zt.checked);
    return f;
}
function setSayZh(p, on) { const pe = personEdit(p); if (!!pe.sayZh === !!on) return; pe.sayZh = !!on; saveData(); }
function setNative(p, val) {
    const pe = personEdit(p); const old = JSON.stringify(natRaw(p) || { k: 'zh' });
    pe.native = val; pe.natChk = 1; pe.langSet = 1; saveData();
    const now = JSON.stringify(natRaw(p));
    return old.replace(/,"src":"\w+"/, '') !== now.replace(/,"src":"\w+"/, '');
}
// TA的设定 里的「角色母语」：直接打开选择页，选了就保存
function openNatPick(p, after) { openNatPage(p, { after }); }
function openNatList(p, after) { openNatPage(p, { after }); }
/* 选择页。opt.pick(val)：编辑人物页用，只把选中的值交回去；没有 pick 就直接保存（并带「让角色说中文」开关） */
function openNatPage(p, opt = {}) {
    push((pg, entry) => {
        if (opt.after) entry.onPop = opt.after;
        const direct = !opt.pick;
        let cur = opt.cur || natRaw(p) || { k: 'zh' };
        pg.classList.add('pp-gray', 'pp-natpg');
        pg.innerHTML = `${header('角色母语')}<div class="pp-natpg-top">${direct ? `<div class="pp-set-card pp-natpg-zh"><div class="pp-set-row"><span>让角色说中文</span><label class="pp-switch"><input type="checkbox" class="pp-zh-t" ${sayZh(p) ? 'checked' : ''}><i></i></label></div></div>` : ''}<input type="search" class="pp-mdd-q pp-nat-q" placeholder="搜索语言 / 国家，比如：巴西、粤语" autocomplete="off"></div><div class="pp-scroll pp-nat-list"></div>`;
        bindBack(pg);
        const list = pg.querySelector('.pp-nat-list'), q = pg.querySelector('.pp-nat-q');
        const exOf = v => { const n = NATS.find(x => x.k === v); return n ? n.ex.split('|||')[0] : v === 'zh' ? '不翻译，直接说中文' : (cur.k === 'custom' && cur.name ? '当前：' + cur.name : '自己填语言名'); };
        const draw = () => {
            const t = q.value.trim().toLowerCase(); const k = cur.k || 'zh';
            const opts = NAT_OPTS.filter(([v]) => !t || natOptHay(v).toLowerCase().indexOf(t) >= 0);
            list.innerHTML = opts.map(([v]) => `<button type="button" class="pp-mdd-i pp-nat-i ${v === k ? 'pp-on' : ''}" data-v="${v}"><span>${esc(natOptText(v))}</span><em>${esc(exOf(v))}</em></button>`).join('') || '<div class="pp-mdd-empty">没有匹配的语言</div>';
        };
        draw();
        requestAnimationFrame(() => { const c0 = list.querySelector('.pp-on'); if (c0) list.scrollTop = c0.offsetTop - list.clientHeight / 2 + c0.offsetHeight / 2; });
        q.addEventListener('input', draw);
        const zt = pg.querySelector('.pp-zh-t');
        if (zt) zt.addEventListener('change', () => { setSayZh(p, zt.checked); toast(zt.checked ? '已开启：TA直接说中文，不带翻译' : '已关闭「让角色说中文」'); });
        list.addEventListener('click', async e => {
            const b = e.target.closest('.pp-nat-i'); if (!b) return;
            const v = b.dataset.v; let val = { k: v, src: 'user' };
            if (v === 'custom') { const r = await dialog({ title: '自定义母语', fields: [{ k: 'v', ph: '语言，比如：粤语 / 意大利语', val: cur.k === 'custom' ? cur.name || '' : '' }], ok: '确定' }); if (!r || !r.v.trim()) return; val = { k: 'custom', name: r.v.trim().slice(0, 10), src: 'user' }; }
            cur = val; draw();
            if (direct) { if (setNative(p, val)) { const n = natOf(p); toast(n ? `已设置：TA之后会说${n.lang}，附中文翻译` : biOn() ? '已改回中文' : '已保存（双语翻译总开关是关的）'); } }
            else opt.pick(val);
            setTimeout(() => { if (pg.isConnected && stack.length && stack[stack.length - 1].el === pg) pop(); }, 180);
        });
    });
}
// 空间里的文字：「原文|||中文」一行一行显示，翻译是原文下面的灰色小字
function spaceTextHTML(t) {
    t = String(t || '');
    if (!t.includes('|||')) return `<div class="pp-pre">${esc(t)}</div>`;
    return `<div class="pp-pre pp-sp-bi">${t.split('\n').map(l => { const [a, b] = l.split('|||'); return `<div>${esc(a)}</div>${b && biOn() ? `<div class="pp-sp-tr">${esc(b.trim())}</div>` : ''}`; }).join('')}</div>`;
}

/* ---------- 1.5.3 进聊天先选语言（没选过、还没生成聊天记录时），选完才生成 ---------- */
const LANG_FIRST = [['zh', '中文'], ['en-us', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'], ['ru', 'Русский'], ['custom', '其他（自己填）'], ['auto', 'AI按角色卡判断']];
function needLangPick(c) {
    if (!c || c.group || (c.log && c.log.length)) return false;
    const pe = personEdit(c); if (pe.langSet) return false;
    return !(pe.native && pe.native.src === 'user');
}
function langPickHTML(c) {
    return `<div class="pp-lpick"><div class="pp-lpick-t">「${esc(dn(c))}」用什么语言聊天？</div><div class="pp-lpick-s">选好后才会生成聊天记录；非中文会附中文翻译。之后可在「TA的设定 → 角色母语」里改</div><div class="pp-lpick-g">${LANG_FIRST.map(([k, t]) => `<button type="button" class="pp-lpick-b${k === 'auto' ? ' pp-lpick-ai' : ''}" data-k="${k}">${esc(t)}</button>`).join('')}</div></div>`;
}
// AI 按角色卡 / 人物资料判断语言（任何联系人都能用）
async function natAuto(p) {
    const pe = personEdit(p);
    const src = natSrcText(p);
    const g = natGuess(src);
    if (g && g.k && g.strong) { pe.native = { k: g.k, src: 'user' }; pe.natChk = 1; pe.langSet = 1; saveData(); return; }
    try {
        const ch = charCard() || {};
        const j = await llmJSON('你是角色设定分析助手，只根据给出的资料判断，不要编造。', `【语言判断】判断人物「${p.name}」平时聊天用什么语言。资料明确写了是外国人 / 外国国籍 / 母语是外语才算外语，否则算中文。
人物资料：${clip(src, 2000)}
角色卡：${clip([ch.name, ch.desc, ch.personality, ch.scenario, wiText(ch.name)].filter(Boolean).join('\n'), 2500)}
JSON：{"native":"中文 / 韩语 / 日语 / 英语（美式）/ 英语（英式）/ 法语 / 德语 / 西班牙语 / 俄语 / 其他语言名"}`, 200);
        const s = j && j.native; const k = natKey(s);
        if (k && k !== 'zh') pe.native = { k, src: 'user' };
        else if (!k && s && !/中/.test(s) && String(s).trim().length <= 10) pe.native = { k: 'custom', name: String(s).trim(), src: 'user' };
        else pe.native = { k: 'zh', src: 'user' };
    } catch (e) { pe.native = pe.native || { k: 'zh', src: 'user' }; }
    pe.natChk = 1; pe.langSet = 1; saveData();
}
// 返回 true = 已选好；用户点了才 resolve
function langPickFirst(c, body, introHTML) {
    return new Promise(res => {
        body.innerHTML = introHTML + langPickHTML(c);
        const box = body.querySelector('.pp-lpick');
        box.addEventListener('click', async e => {
            const b = e.target.closest('.pp-lpick-b'); if (!b || box._busy) return;
            const k = b.dataset.k; const pe = personEdit(c);
            if (k === 'custom') {
                const r = await dialog({ title: '自定义语言', fields: [{ k: 'v', ph: '比如：意大利语 / 粤语', val: '' }], ok: '确定' });
                if (!r || !r.v.trim()) return;
                pe.native = { k: 'custom', name: r.v.trim().slice(0, 10), src: 'user' };
            } else if (k === 'auto') { box._busy = 1; b.textContent = '判断中…'; await natAuto(c); }
            else pe.native = { k, src: 'user' };
            if (k !== 'zh' && pe.sayZh) pe.sayZh = false;
            pe.natChk = 1; pe.langSet = 1; saveData();
            if (k === 'auto') { const n = natOf(c); toast(n ? `AI判断：${n.lang}（附中文翻译）` : 'AI判断：中文'); }
            res(true);
        });
    });
}

/* ---------- 1.5.3 聊天兜底补译：外语行漏了翻译 → 一次批量补译，存进消息（缓存，不重复调） ---------- */
function chatTrWho(c, x) {
    if (!biOn() || !x || x.t !== 'msg' || x.k !== 'text' || x.tr || !x.text) return false;
    if (x.me) return !!natOf(personById('owner'));
    const p = c.group ? personByName(x.from) : c;
    if (p && !p.group && sayZh(p)) return false;
    return true;
}
function chatMissing(c) { const m = []; (c.log || []).forEach((x, i) => { if (chatTrWho(c, x) && fForeign(x.text) && x.trTry !== x.text.length) m.push(i); }); return m; }
async function chatFillTr(c) {
    const idx = chatMissing(c).slice(-40); if (!idx.length) return 0;
    const lg = c.log; const items = idx.map(i => lg[i]);
    items.forEach(x => { x.trTry = x.text.length; });
    let j; try { j = await llmJSON('你是翻译。把每一条外语聊天消息逐条翻成自然、口语的简体中文，条数和顺序不变，不要解释。', `${items.map((x, i) => `${i + 1}. ${String(x.text).replace(/\n+/g, ' / ')}`).join('\n')}\nJSON 数组（${items.length} 个字符串，按编号顺序）：["第1条的中文翻译", ...]`, Math.min(3000, 300 + items.reduce((a, x) => a + x.text.length, 0) * 2)); } catch (e) { items.forEach(x => { delete x.trTry; }); throw e; }
    const arr = Array.isArray(j) ? j : (j && (j.list || j.tr || j.items)) || [];
    let n = 0;
    items.forEach((x, i) => { const t = arr[i] && stripNarr(String(arr[i])).replace(/^\d+[.、]\s*/, ''); if (t && !x.tr) { x.tr = t; n++; } });
    saveData();
    return n;
}
