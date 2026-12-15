/* ---------------- 亲密度解锁的 AI 技能：主动打招呼 / 主动发朋友圈 / 入驻空间 ---------------- */
const HI_GAP = 3 * 3600e3;      // 多久没聊算「好久没聊」（真实时间）
const MO_GAP = 24 * 3600e3;     // 同一个人两条自动朋友圈至少隔多久（1.4.3：12 小时 → 24 小时）
const MO_ANY_GAP = 6 * 3600e3;  // 所有人加起来，两条自动朋友圈至少隔多久（1.4.3：2 小时 → 6 小时，省额度）
// 1.4.3 省额度：TA 主动做的事（主动打招呼、主动发朋友圈）合起来每天最多 BG_DAY 次，两次之间至少隔 BG_GAP；手机没打开时不会自己生成
const BG_DAY = 6;
const BG_GAP = 20 * 60e3;
function bgUse() { const d = D.bgUse; if (d && d.day === dayStart()) return d; return (D.bgUse = { day: dayStart(), n: 0, at: (d && d.at) || 0 }); }
function bgAllow() { if (!root || root.classList.contains('pp-hidden')) return false; const u = bgUse(); return u.n < BG_DAY && Date.now() - u.at >= BG_GAP; }
function bgUsed() { const u = bgUse(); u.n++; u.at = Date.now(); saveData(); }
const RETRY_GAP = 30 * 60e3;    // 生成失败后多久再试
const SKILL_DESC = { hi: '好久没聊时，TA会主动发消息给你', moment: 'TA会不定时发新的朋友圈', space: 'TA的空间每天自动更新，不用点生成' };
function skillNeed(k) { const s = SKILLS.find(x => x[0] === k); return s ? s[2] : Infinity; }
function skillUnlocked(id, k) { return intimOf(id) >= skillNeed(k); }
function skillOff(id, k) { return !!(((D && D.skillOff) || {})[id] || {})[k]; }
function setSkillOff(id, k, off) { D.skillOff = D.skillOff || {}; const o = D.skillOff[id] || (D.skillOff[id] = {}); if (off) o[k] = true; else delete o[k]; saveData(); }
function skillOn(id, k) { return !!(id && D) && skillUnlocked(id, k) && !skillOff(id, k); }
// 这个人能不能「自己说话」：AI 人物（不是群、不是你本人、不是做饭模式、不是机主）
function aiSpeaker(c) { return !!(c && c.id && !c.group && !c.isUser && !isOwnerP(c) && personEdit(c).kind !== 'manual'); }
// 哪些技能对这个人有意义（你本人 / 机主只有「入驻空间」）
function skillsFor(p) { return SKILLS.filter(([k]) => k === 'space' || aiSpeaker(p)); }
function touchChat(c) { if (c && !c.group) c.lastAt = Date.now(); }
function lastAtOf(c) { if (!c.lastAt) { c.lastAt = Date.now(); saveData(); } return c.lastAt; }
function dayStart() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }

/* 主动打招呼 */
function hiDue(c, now) {
    if (!aiSpeaker(c) || !skillOn(c.id, 'hi') || !(c.log && c.log.length) || isBlocked(c)) return false;
    if (busy.has('chat:' + c.id) || busy.has('reply:' + c.id)) return false;
    const last = lastAtOf(c);
    if (now - last < HI_GAP) return false;
    if (c.hiAt && c.hiAt >= last) return false;            // 这次空档已经打过招呼了
    if (c.hiFail && now - c.hiFail < RETRY_GAP) return false;
    return true;
}
async function genGreet(c) {
    const ch = curChar() || { name: 'TA' };
    const h = Math.max(1, Math.floor((Date.now() - (c.lastAt || Date.now())) / 3600e3));
    const gap = h >= 48 ? `${Math.floor(h / 24)} 天` : `${h} 个小时`;
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, { noMe: true }) || langFallback();
    const t = await llm(baseSystem(c), `【主动打招呼】${chatTarget(c)}
${pc ? pc + '\n' : ''}下面是你们最近的聊天记录：
${logToText(memLog(c).slice(-30), ch.name, c.name)}
距离上一次聊天已经过去了大约 ${gap}，${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」` : `现在是 ${nowStr()}`; })()}。「${c.name}」主动给「${ch.name}」发来消息。
写出「${c.name}」主动发来的 1-3 条消息：要像TA本人在这个时间点、隔了这么久之后真的会发的——可以接着上次没聊完的话、说说TA自己正在做的事、关心对方，或者找对方有事；内容从TA的人设、你们的关系、记忆库、共同经历和最近剧情里来，不要泛泛的“在吗”“好久不见”。
${fitRule()}
只写「${c.name}」的消息，不要写“我”的消息；不要发语音。
${rr ? rr + '\n' : ''}${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 900, modelOf(c));
    let log = parseLog(t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) }).filter(x => x.t === 'msg' && !x.me && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
    if (!csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
    log = log.slice(0, 3);
    if (!log.length) throw new Error('没有生成出消息');
    c.log = c.log || [];
    const tm = phoneStamp(c, { chip: true });   // 隔了很久：插一个剧情时间的时间条
    log.forEach(x => { x.from = c.name; x.tm = tm; x.hi = true; });
    c.log.push(...log);
    log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
    delete c.rr; delete c.hiFail;
    c.last = previewOf(log[log.length - 1]); c.time = tm;
    c.hiAt = Date.now(); c.unread = (c.unread || 0) + log.length;
    if (Array.isArray(D.contacts) && D.contacts.includes(c)) D.contacts = [c, ...D.contacts.filter(x => x !== c)];   // 新消息排到最前
    saveData();
    return log;
}
let hiRunning = false;
async function runGreetings(after) {
    if (hiRunning || !D || !Array.isArray(D.contacts)) return 0;
    const now = Date.now();
    const due = D.contacts.filter(c => hiDue(c, now)).sort((a, b) => lastAtOf(a) - lastAtOf(b)).slice(0, 1);   // 1.4.3 一次只一个人（以前一次最多 3 个）
    if (!due.length || !bgAllow()) return 0;
    bgUsed();
    hiRunning = true; const key = DKEY; let n = 0;
    try {
        for (const c of due) {
            if (DKEY !== key) break;
            try { const lg = await once('hi:' + c.id, () => genGreet(c)); n++; try { notifyMsgs(c, lg || []); } catch (er) { /* ignore */ } if (after) after(c); }
            catch (e) { console.warn('[捡手机] 主动打招呼', e); c.hiFail = Date.now(); saveData(); }
        }
    } finally { hiRunning = false; }
    return n;
}

/* 人物主动发朋友圈 */
function lastPostAt(p) {
    let t = (D.moLast || {})[p.id] || 0;
    (D.moments || []).forEach(m => { if (m.author === p.name && m.at) t = Math.max(t, m.at); });
    return t;
}
function moDue(p, now) {
    if (!aiSpeaker(p) || !skillOn(p.id, 'moment')) return false;
    if (now - lastPostAt(p) < MO_GAP) return false;
    return now - ((D.moFail || {})[p.id] || 0) >= RETRY_GAP;
}
function momentTime(d) { const p = d ? { mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), m: d.getMinutes() } : zParts(); return `${z2(p.mo)}-${z2(p.d)} ${z2(p.h)}:${z2(p.m)}`; }
async function genAutoMoment(p) {
    const ch = curChar() || { name: 'TA' };
    const others = (D.contacts || []).filter(x => x !== p && !x.isUser).map(x => x.name);
    const pc = personCtx(p);
    const j = await llmJSON(baseSystem(p), `【人物发朋友圈】${personBrief(p)}刚刚发了一条朋友圈，${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」` : `现在是 ${nowStr()}`; })()}。
${pc ? pc + '\n' : ''}${fitRule()}
写出这条朋友圈：是TA此刻真的会发的——TA自己的生活、正在忙的事、心情或见闻，口吻完全是TA的；可以隐约和「${ch.name}」或最近剧情有关，但别直白；正文 10-80 字；可以有一张配图（写配图里是什么），没有就写空字符串。
再写看到这条动态的人的点赞和 0-4 条评论${others.length ? `（点赞、评论的人只能从这些人里选：${others.join('、')}）` : '（没有其他人就都留空）'}；评论是线上文字，可以互相回复，「${p.name}」也可以回复评论。不要替「${ch.name}」点赞或评论。
${MO_REAL}
- 每个点赞和评论写上它在发布后第几分钟出现（min：0-180，大多数在 30 分钟内；回复要比被回复的那条晚）。
${(() => { const r = natJSONRule([p.name, ...others]); return r ? r + '\n' : ''; })()}JSON：{"text":"正文","image":"","likes":[{"name":"名字","min":3}],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论","min":6}]}`, 1200, modelOf(p));
    const o = Array.isArray(j) ? j[0] : j;
    const fx = natFixTr({ text: natNorm((o && o.text) || ''), tr: o && o.tr }, p.name);
    const text = stripNarr(fx.text);
    if (!text) throw new Error('没有生成出朋友圈');
    const ok = new Set([...others, p.name]);
    const post = {
        id: uid(), author: p.name, text, ...(fx.tr ? { tr: fx.tr } : {}), image: stripNarr((o && o.image) || ''), time: momentTime(timeMode() === 'story' ? storyDate() : null), at: Date.now(), auto: true,
        likes: [], comments: [],
    };
    // 1.4.3 互动按时间陆续出现
    const mf = moFx(post, o, n => ok.has(n), { t0: post.at });
    post.likes = mf.likes.filter(x => x !== p.name); post.likeAt = mf.likeAt; post.comments = mf.comments;
    D.moments = [post, ...(D.moments || [])];
    D.moLast = D.moLast || {}; D.moLast[p.id] = post.at;
    if (D.moFail) delete D.moFail[p.id];
    D.moNew = true; D.moAutoAt = post.at;
    saveData(); moSchedule();
    return post;
}
// 每次最多一个人发一条：挑最久没发的那位
async function runAutoMoments(after) {
    if (!D || !Array.isArray(D.contacts) || !Array.isArray(D.moments) || busy.has('automo') || busy.has('moments')) return null;
    const now = Date.now();
    if (now - (D.moAutoAt || 0) < MO_ANY_GAP) return null;
    const p = D.contacts.filter(x => moDue(x, now)).sort((a, b) => lastPostAt(a) - lastPostAt(b))[0];
    if (!p || !bgAllow()) return null;
    bgUsed();
    const key = DKEY;
    try { const post = await once('automo', () => genAutoMoment(p)); if (after && DKEY === key) after(post); return post; }
    catch (e) { console.warn('[捡手机] 自动朋友圈', e); D.moFail = D.moFail || {}; D.moFail[p.id] = Date.now(); saveData(); return null; }
}

/* 人物入驻空间：TA的空间每天自动更新 */
function spaceAuto(p) { return !!p && skillOn(p.id, 'space'); }
function worldAt(p, k) { return ((((D.world || {})[p.id] || {})._at) || {})[k] || 0; }
function stampWorld(p, k) { D.world = D.world || {}; const w = D.world[p.id] || (D.world[p.id] = {}); (w._at || (w._at = {}))[k] = Date.now(); }
function worldStale(p, k) { return worldAt(p, k) < dayStart(); }

/* ---------------- 礼物墙 ---------------- */
// 送给某个人的礼物：{ 礼物序号: 次数 }；第一次读取时从聊天记录里补上以前送过的
function giftsOf(id) {
    D.gifts = D.gifts || {};
    if (!D.gifts[id]) {
        const o = {}; const c = findChat(id);
        ((c && c.log) || []).forEach(x => { if (x && x.t === 'msg' && x.me && x.k === 'gift' && GIFTS[x.n]) o[x.n] = (o[x.n] || 0) + 1; });
        D.gifts[id] = o;
        if (Object.keys(o).length) saveData();
    }
    return D.gifts[id];
}
function recordGift(id, n) { if (!id || !GIFTS[n]) return; const o = giftsOf(id); o[n] = (o[n] || 0) + 1; if (o[n] === 1) tlAdd(id, 'gift', `第一次送TA「${GIFTS[n].n}」`, '', 'gift:' + n); saveData(); }
function giftList(id) { return Object.entries(giftsOf(id)).map(([n, cnt]) => ({ n: +n, cnt: +cnt || 0, g: GIFTS[+n] })).filter(x => x.g && x.cnt > 0).sort((a, b) => b.cnt - a.cnt || b.g.p - a.g.p || a.n - b.n); }
function giftItemHTML(x) { return `<div class="pp-gw-i"><span class="pp-gf-ic" style="${giftStyle(x.n)}"></span><b>${esc(x.g.n)}</b><small>×${x.cnt}</small></div>`; }
function giftWallCard(p) {
    const list = giftList(p.id); const total = list.reduce((s, x) => s + x.cnt, 0);
    return `<section class="pp-it-card pp-gw"><button type="button" class="pp-gw-hd"><h3>礼物墙</h3><span>${total ? `共${total}件` : ''}<i class="pp-chev">${I.chevR}</i></span></button>${list.length ? `<div class="pp-gw-grid">${list.slice(0, 4).map(giftItemHTML).join('')}</div>` : `<div class="pp-gw-empty"><b>还没有送过礼物</b><small>在聊天里点输入框旁的礼物，送TA第一份礼物吧</small></div>`}</section>`;
}
function openGiftWall(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        const list = giftList(p.id); const total = list.reduce((s, x) => s + x.cnt, 0);
        pg.innerHTML = `${header('礼物墙')}<div class="pp-scroll pp-it">${list.length ? `<section class="pp-it-card pp-gw-sum"><b>${total}</b><span>件礼物 · ${list.length}种</span><p>你送给${esc(pName(p))}的礼物都在这里</p></section><section class="pp-it-card"><div class="pp-gw-grid pp-gw-all">${list.map(giftItemHTML).join('')}</div></section>` : `<div class="pp-gw-none">${EMPTY_IC}<b>还没有送过礼物</b><span>在聊天里点输入框旁的礼物，送TA第一份礼物吧</span></div>`}</div>`;
        bindBack(pg);
    });
}
