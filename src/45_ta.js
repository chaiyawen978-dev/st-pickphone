/* ---------------- TA 的资料：亲密度 / 记忆库 / 人物事件 / 聊天模式 / 切换大模型 / 编辑人物 / TA的空间列表 / 情绪 ---------------- */
const MEM_TAGS = ['兴趣爱好', '职业', '特殊经历', '性格', '身材外貌', '有哪些朋友', '我们的共同经历', '我们的关系', '特殊技能', '口头禅', '喜欢的事', '讨厌的事', '害怕的事', '擅长的事', 'MBTI'];
function isOwnerP(p) { return !!(p && (p.owner || p.id === 'owner')); }
function pName(p) { return isOwnerP(p) ? ((curChar() || {}).name || 'TA') : (p && p.name) || 'TA'; }
// 「我们」指谁
function pairOf(p) {
    const ch = curChar() || { name: 'TA' };
    if (isOwnerP(p)) return [ch.name, userName()];
    if (p.isUser) return [ch.name, userName()];
    return [p.name, ch.name];
}
function fitRule() {
    const ch = curChar() || { name: 'TA' };
    return `【必须贴合角色】一切内容都要从上面「${ch.name}」的人设、性格、情境、世界设定/世界书和最近剧情里长出来：用这个世界里真实存在的人名、地名、组织、物品和事件，身份、年代、口吻都要对得上；不要写换个角色也成立的泛泛内容。如果角色来自古代、仙侠、奇幻等非现代世界，就把内容换成这个世界里合理的对应物，保持人物原汁原味。`;
}

/* 每个人物的聊天设置 */
function csOf(c) {
    D.cset = D.cset || {};
    const id = (c && c.id) || '_';
    const o = D.cset[id] || (D.cset[id] = {});
    if (o.mode !== 'story') o.mode = 'simple';
    if (typeof o.style !== 'string') o.style = '';
    if (typeof o.emoji !== 'boolean') o.emoji = true;
    if (typeof o.timeAware !== 'boolean') o.timeAware = false;
    if (typeof o.typing !== 'boolean') o.typing = true;
    if (typeof o.read !== 'boolean') o.read = true;
    return o;
}
function isStory(c) { return !!(c && !c.group && csOf(c).mode === 'story'); }
function typingOn(c) { return !c || c.group || csOf(c).typing; }
function bjNow() {
    const d = new Date();
    try {
        const parts = {}; new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(x => { parts[x.type] = x.value; });
        const h = +parts.hour; const seg = h < 5 ? '凌晨' : h < 8 ? '早上' : h < 11 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : h < 23 ? '晚上' : '深夜';
        return `${parts.year}年${parts.month}月${parts.day}日 ${parts.weekday} ${seg} ${String(h).padStart(2, '0')}:${parts.minute}`;
    } catch (e) { return d.toLocaleString(); }
}
function modelOf(c) { const m = c && (D.model || {})[c.id]; return m && m.mode ? m : null; }
function personEdit(p) { if (isOwnerP(p)) return D.ownerEdit || (D.ownerEdit = {}); return p || {}; }
function memOf(p) { D.mem = D.mem || {}; const m = D.mem[p.id] || (D.mem[p.id] = { items: {}, extra: [] }); if (!m.items) m.items = {}; if (!Array.isArray(m.extra)) m.extra = []; return m; }
function litMem(p) { const m = (D.mem || {})[p.id]; if (!m || !m.items) return []; return [...MEM_TAGS, ...(m.extra || [])].filter(k => m.items[k] && String(m.items[k]).trim()).map(k => [k, String(m.items[k]).trim()]); }
function eventsOf(p) { D.events = D.events || {}; return D.events[p.id] || (D.events[p.id] = []); }
// 写进提示词的人物补充：设定、记忆库、事件、语言风格
function personCtx(c) {
    if (!c || c.group) return '';
    const nm = pName(c); const out = [];
    const pe = personEdit(c);
    const rn = remarkNote(c); if (rn) out.push(rn);
    const st = isOwnerP(c) ? pe.setting : settingOf(c); if (st) out.push(`人物设定：${st}`);
    if (pe.origin) out.push(`出处：${pe.origin}`);
    const mem = litMem(c); if (mem.length) out.push('记忆库（已点亮的记忆，必须保持一致）：\n' + mem.map(([k, v]) => `· ${k}：${v}`).join('\n'));
    const ev = (D.events || {})[c.id] || []; if (ev.length) out.push('共同经历过的重要事件：\n' + ev.slice(0, 15).map(e => `· ${e.time ? e.time + ' ' : ''}${e.title}${e.text ? '：' + e.text : ''}`).join('\n'));
    try { const tl = tlPrompt(c); if (tl) out.push(tl); const al = albumPrompt(c); if (al) out.push(al); const bd = bdayPromptNote(c); if (bd) out.push(bd); } catch (e) { /* ignore */ }
    const cs = csOf(c); if (cs.style) out.push(`「${nm}」的语言风格：${cs.style}`);
    if (pe.greet) out.push(`「${nm}」常用的开场白：${pe.greet}`);
    return out.length ? `【关于「${nm}」（必须遵守）】\n${out.join('\n')}` : '';
}
function replyRules(c) {
    if (!c || c.group) return '';
    const cs = csOf(c); const nm = pName(c); const r = [];
    r.push(cs.mode === 'story' ? `聊天模式：剧情模式——「${nm}」的消息里可以带简短的（）动作或表情，如（笑）（揉了揉眉心），一条消息最多一处、十个字以内，写在消息文字里；仍然全部是线上消息，不写旁白和叙述句。` : `聊天模式：简洁模式——只写纯台词，像真人在手机上打字，不要任何（）动作、表情或神态说明。`);
    r.push(cs.emoji ? `「${nm}」偶尔可以回一个表情包：单独一行写「${nm}：[表情包]描述」，不要把[表情包]写在文字中间或末尾。` : `「${nm}」不发表情包。`);
    const stt = storyTime();
    if (cs.timeAware && stt) r.push(`现在是酒馆剧情里的「${stt.text}」，回复要符合这个时间（以剧情时间为准，不看真实时间）。`);
    else if (cs.timeAware) r.push(`现在的真实时间是 ${nowStr()}，回复要符合这个时间（深夜、清晨、饭点、工作日或周末）。`);
    return r.join('\n');
}

/* ---------------- 亲密度 ---------------- */
const DAY_CAP = { chat: 10, mo: 2, gift: 10 };
function dailyOf(id) { const t = today(); if (!D.daily || D.daily.d !== t) D.daily = { d: t, m: {} }; return D.daily.m[id] || (D.daily.m[id] = { chat: 0, mo: 0, gift: 0 }); }
function bumpIntim(id, k, n = 1) {
    if (!id) return false;
    const d = dailyOf(id); D.intim = D.intim || {};
    const b0 = D.intim[id] || 0;
    if (k === 'gift') { d.gift += n; D.intim[id] = b0 + n; tlIntim(id, b0, D.intim[id]); saveData(); return true; }
    if (d[k] >= DAY_CAP[k]) return false;
    d[k] += 1; D.intim[id] = b0 + 1; tlIntim(id, b0, D.intim[id]); saveData(); return true;
}
function intimOf(id) { return (D.intim || {})[id] || 0; }
function markMet(id) { D.met = D.met || {}; if (id && !D.met[id]) { D.met[id] = Date.now(); tlAdd(id, 'met', '第一次在手机上聊天', '从这一天开始，你们的聊天都记在这里', 'met'); saveData(); } }
function metDays(id) { const t = (D.met || {})[id]; return t ? Math.max(1, Math.floor((Date.now() - t) / 864e5) + 1) : 0; }
const SKI = {
    hi: '<svg viewBox="0 0 24 24"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12l-4 3.5V16h-.5A2.5 2.5 0 0 1 5 13.5z" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8v5M9 10.5h3M12 8v5M15 9.5v3.5" stroke="#222" stroke-width="1.7" stroke-linecap="round"/><circle cx="15" cy="7.6" r=".9" fill="#222"/></svg>',
    moment: '<svg viewBox="0 0 24 24"><circle cx="11" cy="13" r="7" fill="none" stroke="#222" stroke-width="1.8"/><path d="M18 3.5v5M15.5 6h5" stroke="#222" stroke-width="1.8" stroke-linecap="round"/></svg>',
    space: '<svg viewBox="0 0 24 24"><path d="M4.5 11L12 4.5l7.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 14.5c1.4 1.3 3.6 1.3 5 0" stroke="#222" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
};
const SKILLS = [['hi', '主动打招呼', 100], ['moment', '人物主动发朋友圈', 200], ['space', '人物入驻空间', 400]];
function openIntimacy(p) {
    if (!p) return;
    push(pg => {
        pg.classList.add('pp-gray');
        // 1.4.3 一边是TA，另一边是你：看机主时另一边是「你」（酒馆里的用户），其余联系人另一边都是机主（登自己的号时机主就是你）
        const me = isOwnerP(p) ? { isUser: true, name: userName() } : { owner: true, name: ownerName() };
        const left = isOwnerP(p) ? { owner: true, name: pName(p) } : p;
        const task = (n, sub, x, max) => `<div class="pp-it-task"><b>${n}</b><small>${sub}</small><div class="pp-it-row"><div class="pp-it-bar"><i style="width:${Math.min(100, x / max * 100)}%"></i></div><em>${Math.min(x, max)} / ${max}</em></div></div>`;
        const draw = () => {
            const v = intimOf(p.id), d = dailyOf(p.id);
            pg.innerHTML = `${header(`你和${esc(pName(p))}的亲密度`)}<div class="pp-scroll pp-it">
<div class="pp-it-avs">${avatarHTML(left, 'pp-it-av')}<span class="pp-it-heart">${I.heartF}</span>${avatarHTML(me, 'pp-it-av')}</div>
<section class="pp-it-card"><div class="pp-it-num"><b>${v}</b><span>亲密度</span></div><p>你们一共聊了${metDays(p.id)}天</p></section>
<section class="pp-it-card"><h3>今日亲密度</h3>${task('聊天', '每对话1次+1', d.chat, DAY_CAP.chat)}${task('朋友圈互动', '每评论\\点赞1次+1', d.mo, DAY_CAP.mo)}${task('送礼物', '加对应礼物的亲密度', d.gift, DAY_CAP.gift)}</section>
${giftWallCard(p)}
<section class="pp-it-card"><h3>解锁AI技能</h3>${skillsFor(p).map(([k, n, need]) => { const un = v >= need; return `<div class="pp-it-sk ${un ? 'pp-un' : ''}"><i class="pp-it-ic">${SKI[k]}</i><div><b>${n}<em class="${un ? 'pp-on' : ''}">${un ? '已解锁' : '待解锁'}</em></b><small>${un ? SKILL_DESC[k] : `亲密度${need}可解锁该技能，还差${need - v}`}</small></div>${un ? `<label class="pp-switch"><input type="checkbox" data-sk="${k}" ${skillOff(p.id, k) ? '' : 'checked'}><i></i></label>` : ''}</div>`; }).join('')}</section></div>`;
            bindBack(pg);
            pg.querySelector('.pp-gw-hd').addEventListener('click', () => openGiftWall(p));
            pg.querySelectorAll('input[data-sk]').forEach(i => i.addEventListener('change', () => {
                const k = i.dataset.sk; setSkillOff(p.id, k, !i.checked);
                toast(`已${i.checked ? '开启' : '关闭'}「${(SKILLS.find(x => x[0] === k) || [])[1]}」`);
            }));
        };
        draw();
    });
}

/* ---------------- TA 的空间：浏览记录 / 消费记录 / 记事本 / 位置 / 信箱 ---------------- */
const WORLD_EMPTY = { browse: ['还没有浏览记录', '看过的东西'], spend: ['还没有消费记录', '的日常开销'], note: ['备忘录是空的', '记下的关于你的小事'], loc: ['还没有位置记录', '去过的地方'], mail: ['还没有信件', '的来信'], mood: ['还没有情绪记录', '的情绪变化'], diary: ['还没有日记', '写下的心事'], search: ['还没有搜索记录', '搜过的东西'], cart: ['购物车是空的', '想买的东西'], takeout: ['还没有外卖订单', '点过的外卖'], calls: ['还没有通话记录', '的通话记录'], steps: ['还没有步数记录', '每天走了多少路'], music: ['歌单还是空的', '最近在听的歌'], express: ['还没有快递', '的包裹'], alarm: ['还没有闹钟和日程', '的作息和安排'], draft: ['草稿箱是空的', '没发出去的话'] };
const EMPTY_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.6"/><path d="M3.5 10h17M9.5 7.8h5"/></svg>';
function emptyHTML(k, btn) { const [a, b] = WORLD_EMPTY[k] || ['还没有内容', '的生活']; return `<div class="pp-wempty">${EMPTY_IC}<b>${a}</b><span>和 TA 多聊聊天,这里会慢慢出现 TA ${b}</span>${btn ? '<button type="button" class="pp-ypill pp-w-gen">根据角色生成</button>' : ''}</div>`; }
function openWorldCard(p, k) { if (k === 'mood') return openMood(p); return openWorld(p, k); }
function openWorld(p, k) {
    const def = WORLD_CARDS.find(x => x.k === k);
    push((pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header(esc(def.name), { right: `<button type="button" class="pp-ib pp-w-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll"><div class="pp-w-list"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-w-list');
        box.addEventListener('click', ev => { const it = ev.target.closest('[data-i]'); const arr = get(); if (it && arr) openWorldDetail(p, k, arr[+it.dataset.i]); });   // 1.6.2 每项可点开
        const auto = spaceAuto(p);   // 亲密度 400「人物入驻空间」：每天自动更新，不用点生成
        const get = () => { const v = D.world[p.id] && D.world[p.id][k]; return Array.isArray(v) && v.length ? v : null; };
        let upd = false;
        const draw = () => { box.innerHTML = get() ? (upd ? '<div class="pp-w-upd">TA 正在更新…</div>' : '') + worldItems(k, get()) : emptyHTML(k, !auto); const g = box.querySelector('.pp-w-gen'); if (g) g.addEventListener('click', run); };
        const run = () => lazy(box, () => !!get(), () => once('world:' + p.id + k, () => genWorld(p, k)), draw, 'text');
        const refresh = () => { upd = true; draw(); once('world:' + p.id + k, () => genWorld(p, k)).catch(e => { console.warn('[捡手机]', e); }).then(() => { upd = false; if (box.isConnected) draw(); }); };
        if (auto && !get()) run(); else if (auto && worldStale(p, k) && !busy.has('world:' + p.id + k)) refresh(); else draw();
        pg.querySelector('.pp-w-re').addEventListener('click', () => { if (busy.has('world:' + p.id + k)) return; if (D.world[p.id]) delete D.world[p.id][k]; run(); });
    });
}

/* ---------------- 情绪日历 ---------------- */
function moodOf(p) { const w = D.world[p.id] || {}; const m = w.moodcal; const n = new Date(); const ym = n.getFullYear() + '-' + (n.getMonth() + 1); return m && m.ym === ym ? m : null; }
async function genMood(p) {
    const n = new Date(); const y = n.getFullYear(), mo = n.getMonth() + 1, dd = n.getDate();
    const j = await llmJSON(baseSystem(p), `【情绪日历】生成${personBrief(p)}在 ${y}年${mo}月1日 到 ${mo}月${dd}日 每天的情绪记录（「${worldOwn(p)}」自己记在手机情绪App里的）。\n${worldPov(p)}
${fitRule()}
情绪的起伏要符合TA的性格、处境、和身边人的关系以及最近剧情；可以有 1-3 天没记录（直接跳过）。
每天：day 日期数字；emoji 一个表情符号；mood 两个字的情绪词；color 代表这种情绪的浅色十六进制颜色；text TA当天在情绪App里写下的一句话（第一人称，20-50字，具体到当天发生的事，口吻符合TA）。
再写 summary：本月情绪总结，50-90字，第三人称，点出情绪的主线和原因。
JSON：{"days":[{"day":1,"emoji":"😶","mood":"平静","color":"#cfe3ff","text":"……"}],"summary":"……"}`, 3200);
    const days = {};
    (Array.isArray(j && j.days) ? j.days : Array.isArray(j) ? j : []).forEach(x => {
        const d = parseInt(x && x.day, 10); if (!(d >= 1 && d <= dd)) return;
        const c = /^#[0-9a-f]{3,8}$/i.test(String(x.color || '').trim()) ? String(x.color).trim() : '#ffe9a8';
        days[d] = { e: Array.from(String(x.emoji || '🙂').trim())[0] || '🙂', m: clip(stripNarr(x.mood || ''), 6).replace(/…$/, ''), c, t: stripNarr(x.text || '') };
    });
    if (!Object.keys(days).length) throw new Error('没有生成出情绪记录');
    if (!D.world[p.id]) D.world[p.id] = {};
    D.world[p.id].moodcal = { ym: y + '-' + mo, days, sum: stripNarr((j && j.summary) || ''), at: Date.now() };
    saveData();
}
function openMood(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('情绪', { right: `<button type="button" class="pp-ib pp-w-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll pp-md"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-md');
        const draw = () => {
            const n = new Date(); const y = n.getFullYear(), mo = n.getMonth(), td = n.getDate();
            const first = (new Date(y, mo, 1).getDay() + 6) % 7; const nd = new Date(y, mo + 1, 0).getDate();
            const m = moodOf(p); const days = (m && m.days) || {};
            const cells = Array.from({ length: first }, () => '<span class="pp-md-d pp-md-blank"></span>').join('') + Array.from({ length: nd }, (_, i) => {
                const d = i + 1, x = days[d];
                return `<button type="button" class="pp-md-d ${d === td ? 'pp-today' : ''}" data-d="${d}"><span class="pp-md-n">${d}</span><i class="pp-md-o ${x ? 'pp-on' : ''}" ${x ? `style="background:${esc(x.c)}"` : ''}>${x ? esc(x.e) : ''}</i></button>`;
            }).join('');
            const keys = Object.keys(days).map(Number).sort((a, b) => b - a);
            const cnt = {}; keys.forEach(d => { const k = days[d].e + ' ' + days[d].m; cnt[k] = (cnt[k] || 0) + 1; });
            const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4);
            box.innerHTML = `<div class="pp-md-cal"><div class="pp-md-ym">${y}年${mo + 1}月</div><div class="pp-md-wk">${'一二三四五六日'.split('').map(w => `<span>${w}</span>`).join('')}</div><div class="pp-md-grid">${cells}</div></div>
<section class="pp-md-card"><h3>本月情绪</h3>${m ? `${top.length ? `<div class="pp-md-top">${top.map(([k, v]) => `<span>${esc(k)}<em>×${v}</em></span>`).join('')}</div>` : ''}<p>${esc(m.sum || '')}</p>` : '<p class="pp-md-none">本月还没有记录</p>'}</section>
<section class="pp-md-card"><h3>最近记录</h3>${keys.length ? keys.slice(0, 8).map(d => `<div class="pp-md-rec pp-wtap" data-d="${d}"><i class="pp-md-o pp-on" style="background:${esc(days[d].c)}">${esc(days[d].e)}</i><div><b>${esc(days[d].m)}<time>${mo + 1}月${d}日</time></b><p>${esc(days[d].t)}</p></div></div>`).join('') : `<div class="pp-md-empty"><span>还没有情绪记录</span><small>和 TA 多聊聊天,这里会慢慢出现 TA 的情绪变化</small>${spaceAuto(p) ? '' : '<button type="button" class="pp-ypill pp-w-gen">根据角色生成</button>'}</div>`}</section>`;
            box.querySelectorAll('.pp-md-d[data-d], .pp-md-rec[data-d]').forEach(b => b.addEventListener('click', () => { const x = days[+b.dataset.d]; if (x) openMoodDay(p, `${mo + 1}月${b.dataset.d}日`, x); }));
            const g = box.querySelector('.pp-w-gen'); if (g) g.addEventListener('click', run);
        };
        const run = () => {
            if (busy.has('mood:' + p.id)) return;
            const sec = box.querySelectorAll('.pp-md-card')[1]; if (sec) sec.innerHTML = `<h3>最近记录</h3>${skeleton('text', 4)}<div class="pp-md-wait">正在根据角色生成情绪记录…</div>`;
            once('mood:' + p.id, () => genMood(p)).then(() => { if (box.isConnected) draw(); }).catch(e => { if (!box.isConnected) return; draw(); toast(e.message); });
        };
        draw();
        if (spaceAuto(p)) { const m = moodOf(p); if (!m || !m.at || m.at < dayStart()) run(); }
        pg.querySelector('.pp-w-re').addEventListener('click', run);
    });
}

function openMoodDay(p, date, x) {
    push(pg => { pg.classList.add('pp-gray'); pg.innerHTML = `${header('情绪日记')}<div class="pp-scroll pp-wd"><div class="pp-wd-bill pp-wd-mood" style="background:${esc(x.c)}"><small>${esc(date)}</small><b>${esc(x.e)}</b><span>${esc(x.m)}</span></div><div class="pp-card"><p class="pp-wd-p">${esc(x.t).replace(/\n/g, '<br>')}</p></div></div>`; bindBack(pg); });
}

/* ---------------- 记忆库 ---------------- */
async function genMemory(p) {
    const [a, b] = pairOf(p);
    const j = await llmJSON(baseSystem(p), `【记忆库】为${personBrief(p)}整理一份“记忆库”，让这个人物在聊天里更真实。标签里的“我们”指「${a}」和「${b}」。
逐项填写下面每个标签，每项 15-60 字，具体、带细节（人名、地名、物件、事件、习惯），客观陈述：
${MEM_TAGS.map(t => `「${t}」`).join(' ')}
${fitRule()}
人设、世界书和剧情里能找到、或能合理推出来的才写；完全没有依据的项写空字符串 ""，不要编泛泛的内容。MBTI 只写四个字母加一句理由。
JSON：{${MEM_TAGS.map(t => `"${t}":"…"`).join(',')}}`, 2400);
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('没有生成出记忆');
    const m = memOf(p); let n = 0;
    MEM_TAGS.forEach(t => { const v = j[t]; if (typeof v === 'string') { m.items[t] = clip(v.trim(), 200).replace(/…$/, ''); if (m.items[t]) n++; } });
    if (!n) throw new Error('没有生成出记忆');
    m.gen = Date.now(); saveData();
}
async function genMemOne(p, k) {
    const [a, b] = pairOf(p);
    const t = await llm(baseSystem(p), `【单项记忆】写出${personBrief(p)}记忆库里「${k}」这一项（“我们”指「${a}」和「${b}」），15-60 字，具体带细节，客观陈述。
${fitRule()}
只输出这一项的内容本身，不要标签名，不要引号。`, 400);
    const v = clip(t.split(/\r?\n/).filter(Boolean).join(' ').replace(/^「?[^」：:]{1,8}」?[：:]\s*/, '').trim(), 200).replace(/…$/, '');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openMemory(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('记忆库', { right: '<button type="button" class="pp-hd-txt pp-mem-add">+添加</button>' })}<div class="pp-scroll pp-mem"><div class="pp-mem-tip">点亮的记忆越多,人物越真实哦!</div><div class="pp-mem-chips"></div><div class="pp-mem-st"></div></div>`;
        bindBack(pg);
        const m = memOf(p);
        const chips = pg.querySelector('.pp-mem-chips'), st = pg.querySelector('.pp-mem-st');
        const draw = () => {
            chips.innerHTML = [...MEM_TAGS, ...m.extra].map(k => `<button type="button" class="pp-mem-c ${m.items[k] && String(m.items[k]).trim() ? 'pp-on' : ''}" data-k="${esc(k)}">${esc(k)}</button>`).join('');
            if (busy.has('mem:' + p.id)) return;
            const lit = litMem(p).length;
            st.innerHTML = `<span>已点亮 ${lit} 条记忆</span><button type="button" class="pp-mem-re">${I.refresh}<span>${m.gen ? '根据角色卡重新生成' : '根据角色卡点亮记忆'}</span></button>`;
            st.querySelector('.pp-mem-re').addEventListener('click', async () => {
                if (m.gen) { const ok = await dialog({ title: '重新生成记忆', text: '会按角色卡重新填写所有固定标签，你改过的内容会被覆盖。', ok: '重新生成' }); if (!ok) return; }
                run();
            });
        };
        const run = () => {
            const t0 = Date.now();
            st.innerHTML = '<span class="pp-mem-wait">正在根据角色卡点亮记忆…</span>';
            const tk = setInterval(() => { const w = st.querySelector('.pp-mem-wait'); if (!w || !w.isConnected) return clearInterval(tk); w.textContent = `正在根据角色卡点亮记忆… ${Math.floor((Date.now() - t0) / 1000)} 秒`; }, 1000);
            once('mem:' + p.id, () => genMemory(p)).then(() => { clearInterval(tk); if (pg.isConnected) { draw(); toast(`已点亮 ${litMem(p).length} 条记忆`, true); } }).catch(e => { clearInterval(tk); if (pg.isConnected) { draw(); toast(e.message); } });
        };
        const edit = async (k, val) => {
            const custom = m.extra.includes(k);
            const r = await dialog({ title: k, fields: [{ k: 'v', type: 'textarea', val: val != null ? val : (m.items[k] || ''), ph: `还没有点亮。写下TA的「${k}」，或者让AI根据角色卡生成` }], ok: '保存', alt: 'AI生成' });
            if (!r) return;
            if (r.__alt) {
                toast('正在根据角色卡生成…');
                try { const v = await once('mem1:' + p.id + k, () => genMemOne(p, k)); if (pg.isConnected) edit(k, v); } catch (e) { toast(e.message); }
                return;
            }
            if (!r.v && custom) { m.extra = m.extra.filter(x => x !== k); delete m.items[k]; }
            else m.items[k] = r.v;
            saveData(); draw(); toast(r.v ? '已点亮' : '已清空');
        };
        chips.addEventListener('click', e => { const b = e.target.closest('.pp-mem-c'); if (b) edit(b.dataset.k); });
        pg.querySelector('.pp-mem-add').addEventListener('click', async () => {
            const r = await dialog({ title: '添加记忆', fields: [{ k: 'n', label: '标签', ph: '如：小时候的事、最近在忙的事' }, { k: 'v', label: '内容', type: 'textarea', ph: '写下这条记忆' }], ok: '添加' });
            if (!r) return;
            const n = clip(r.n, 10).replace(/…$/, '');
            if (!n) return toast('请填写标签');
            if (!MEM_TAGS.includes(n) && !m.extra.includes(n)) m.extra.push(n);
            if (r.v) m.items[n] = r.v;
            saveData(); draw(); toast('添加成功');
        });
        draw();
        if (!m.gen && !litMem(p).length) run();
        else if (busy.has('mem:' + p.id)) run();
    });
}

/* ---------------- 人物事件 ---------------- */
async function genEvents(p) {
    const ch = curChar() || { name: 'TA' };
    const [a, b] = pairOf(p);
    const chat = chatOf(p);
    const phone = chat && chat.log && chat.log.length ? logToText(chat.log.filter(x => x.t === 'time' || x.t === 'msg').slice(-60), ch.name, chat.name).replace(/^我：/gm, ch.name + '：') : '';
    const st = recentHistory(60);
    const have = eventsOf(p).map(e => e.title).join('、');
    const j = await llmJSON(baseSystem(p), `【人物事件】根据下面的聊天记录，整理出「${a}」和「${b}」之间共同经历过的重要事件，3-6 件，按时间先后。
每件：title 标题 4-12 字；time 时间（用剧情里的说法，如“初遇那天”“上周五夜里”）；text 经过 30-80 字，客观陈述，带具体细节。
只写记录里真实发生过、或人设里明确写到的过往；不要编造；${have ? '已经记下的不要重复：' + have + '；' : ''}
${fitRule()}
${st ? '【酒馆聊天记录】\n' + st + '\n' : ''}${phone ? '【手机里「' + a + '」和「' + b + '」的聊天】\n' + phone + '\n' : ''}
JSON 数组：[{"title":"","time":"","text":""}]`, 2000);
    const arr = (Array.isArray(j) ? j : (j && (j.events || j.items)) || []).filter(x => x && x.title).map(x => ({ id: uid(), title: clip(stripNarr(x.title), 20).replace(/…$/, ''), time: clip(stripNarr(x.time || ''), 16).replace(/…$/, ''), text: stripNarr(x.text || ''), ai: true }));
    const list = eventsOf(p); const seen = new Set(list.map(e => e.title));
    const add = arr.filter(e => e.title && !seen.has(e.title));
    if (!add.length) throw new Error(arr.length ? '没有新的事件' : '没有整理出事件');
    list.push(...add); saveData();
    return add.length;
}
function openEvents(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('人物事件', { right: '<button type="button" class="pp-hd-txt pp-ev-add">+添加</button>' })}<div class="pp-scroll pp-ev"><div class="pp-ev-tip">记录你们共同经历的重要事件</div><div class="pp-ev-list"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-ev-list');
        const draw = () => {
            const list = eventsOf(p);
            box.innerHTML = list.map((e, i) => `<button type="button" class="pp-ev-i" data-i="${i}"><div class="pp-ev-h"><b>${esc(e.title)}</b>${e.time ? `<time>${esc(e.time)}</time>` : ''}</div>${e.text ? `<p>${esc(e.text)}</p>` : ''}</button>`).join('');
        };
        const manual = async (e) => {
            const r = await dialog({ title: e ? '编辑事件' : '添加事件', fields: [{ k: 'title', label: '事件', ph: '如：第一次一起看雪', val: e ? e.title : '' }, { k: 'time', label: '时间', ph: '如：去年冬天', val: e ? e.time : '' }, { k: 'text', label: '经过', type: 'textarea', ph: '发生了什么', val: e ? e.text : '' }], ok: '保存' });
            if (!r) return; if (!r.title) return toast('请填写事件');
            if (e) Object.assign(e, { title: r.title, time: r.time, text: r.text }); else eventsOf(p).push({ id: uid(), title: r.title, time: r.time, text: r.text });
            saveData(); draw(); toast('已保存');
        };
        const gen = async () => {
            const tip = el(`<div class="pp-gen-card">${skeleton('text', 3)}<span>正在从聊天记录里整理事件…</span></div>`);
            box.appendChild(tip);
            try { const n = await once('ev:' + p.id, () => genEvents(p)); toast(`整理出 ${n} 件事`, true); } catch (er) { toast(er.message); }
            if (pg.isConnected) draw();
        };
        box.addEventListener('click', ev => {
            const b = ev.target.closest('.pp-ev-i'); if (!b) return;
            const list = eventsOf(p); const e = list[+b.dataset.i]; if (!e) return;
            actionSheet([{ label: '编辑', fn: () => manual(e) }, { label: '删除', danger: true, fn: () => { D.events[p.id] = list.filter(x => x !== e); saveData(); draw(); } }]);
        });
        pg.querySelector('.pp-ev-add').addEventListener('click', () => actionSheet([{ label: '手动添加', fn: () => manual(null) }, { label: '根据聊天记录生成', fn: gen }]));
        draw();
    });
}

/* ---------------- 聊天模式 ---------------- */
const STYLE_TAGS = ['冷酷', '傲娇', '强势', '奶狗', 'AI生成'];
async function genStyle(p, tag) {
    const nm = pName(p);
    const t = await llm(baseSystem(p), `【语言风格】写出「${nm}」在手机上打字聊天时的语言风格说明，120-180 字。${tag && tag !== 'AI生成' ? `以「${tag}」为基调，但必须和${nm}本来的人设、身份、性格对得上，是${nm}式的${tag}，不是模板化的${tag}。` : `完全根据${nm}的人设、性格和最近剧情来总结。`}
从口头禅、常用词、句子长短、标点和语气词习惯、对不同人的态度、会不会用表情这些角度写，最好举一两句${nm}会发的原话。
${fitRule()}
只输出说明正文，不要标题。`, 600);
    const v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).join('\n');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openChatMode(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-white');
        const cs = csOf(p);
        const sw = (k, n, sub, on) => `<div class="pp-cm-r"><div><b>${n}</b><small>${sub}</small></div><label class="pp-switch"><input type="checkbox" data-s="${k}" ${on ? 'checked' : ''}><i></i></label></div>`;
        pg.innerHTML = `${header('聊天模式')}<div class="pp-scroll pp-cm">
<h3><span>模式选择</span></h3>${sw('story', '剧情模式', '消息里会带简短的（）动作、表情,适合剧情推进', cs.mode === 'story')}${sw('simple', '简洁模式', '活人感MAX,没有()动作、表情说明', cs.mode !== 'story')}
<h3><span>语言风格</span></h3><div class="pp-cm-tags">${STYLE_TAGS.map(t => `<button type="button" class="pp-cm-tag" data-t="${t}">${t}</button>`).join('')}</div>
<div class="pp-cm-ta"><textarea placeholder="1.输入或点击人设标签自动生成语言风格&#10;2.可从口头禅、人物性格,如高傲、谦逊等角度入手">${esc(cs.style)}</textarea><em class="pp-cnt">${cs.style.length}字</em></div>
<h3><span>聊天功能</span></h3>${sw('emoji', '表情回复', '开启后人物有一定几率回复表情包', cs.emoji)}${sw('timeAware', '时间感知', '开启后人物能感知当前的真实时间(按设置里的所在地区)', cs.timeAware)}${sw('typing', '输入状态', '开启后会展示人物的正在输入...的状态', cs.typing)}${sw('read', '已读回执', '开启后你发出的消息下面显示「未读 / 已读」', cs.read)}</div>`;
        bindBack(pg);
        const ta = pg.querySelector('textarea'), cnt = pg.querySelector('.pp-cm-ta .pp-cnt');
        let st = 0;
        ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}字`; clearTimeout(st); st = setTimeout(() => { cs.style = ta.value.trim(); saveData(); }, 300); });
        ta.addEventListener('change', () => { cs.style = ta.value.trim(); saveData(); });
        pg.querySelectorAll('input[data-s]').forEach(i => i.addEventListener('change', () => {
            const k = i.dataset.s;
            if (k === 'story' || k === 'simple') {
                cs.mode = (k === 'story') === i.checked ? 'story' : 'simple';
                pg.querySelector('[data-s=story]').checked = cs.mode === 'story';
                pg.querySelector('[data-s=simple]').checked = cs.mode !== 'story';
                toast(cs.mode === 'story' ? '已切换为剧情模式' : '已切换为简洁模式');
            } else { cs[k] = i.checked; toast(`已${i.checked ? '开启' : '关闭'}${i.closest('.pp-cm-r').querySelector('b').textContent}`); }
            saveData();
        }));
        pg.querySelectorAll('.pp-cm-tag').forEach(b => b.addEventListener('click', async () => {
            if (busy.has('style:' + p.id)) return;
            pg.querySelectorAll('.pp-cm-tag').forEach(x => x.classList.toggle('pp-on', x === b));
            const old = ta.value; ta.value = ''; ta.placeholder = '正在根据人设生成语言风格…'; ta.disabled = true;
            try { const v = await once('style:' + p.id, () => genStyle(p, b.dataset.t)); ta.value = v; cs.style = v; saveData(); }
            catch (e) { ta.value = old; toast(e.message); }
            ta.disabled = false; ta.placeholder = '1.输入或点击人设标签自动生成语言风格\n2.可从口头禅、人物性格,如高傲、谦逊等角度入手'; cnt.textContent = `${ta.value.length}字`;
        }));
    });
    entry.onPop = () => { const t = entry.el.querySelector('textarea'); if (t && !t.disabled) { csOf(p).style = t.value.trim(); saveData(); } if (after) after(); stack.forEach(e => { if (e.el._refresh && e !== entry) try { e.el._refresh(); } catch (er) { /* ignore */ } }); };
    return entry;
}

/* ---------------- 切换大模型 ---------------- */
function openModelSwitch(p) {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            const s = S(); D.model = D.model || {};
            const cur = D.model[p.id] || null;
            const opts = [{ mode: '', model: '', name: '跟随全局设置', sub: '使用「我的 → 更多」里选的 API' }, { mode: 'st', model: '', name: '酒馆当前 API', sub: '酒馆里正在连接的 API 和模型' }];
            const models = [...new Set([s.api.model, ...(s.api.models || [])].filter(Boolean))];
            if (s.api.url && models.length) models.forEach(m => opts.push({ mode: 'custom', model: m, name: m, sub: '自定义 API' + (m === s.api.model ? ' · 全局默认模型' : '') }));
            else opts.push({ mode: 'custom', model: '', name: '自定义 API', sub: '还没填好地址和模型,点这里去设置', off: true });
            const isOn = o => cur ? (o.mode === cur.mode && (o.mode !== 'custom' || o.model === cur.model)) : o.mode === '';
            pg.innerHTML = `${header('切换大模型')}<div class="pp-scroll pp-ms"><div class="pp-ms-tip">若对当前人物的回复不满意,可切换该人物所使用的AI大模型</div>${opts.map((o, i) => `<div class="pp-ms-r" data-i="${i}"><div><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></div><label class="pp-switch"><input type="checkbox" ${isOn(o) ? 'checked' : ''} ${o.off ? 'disabled' : ''}><i></i></label></div>`).join('')}<button type="button" class="pp-ms-set">管理 API / 拉取模型<span class="pp-chev">${I.chevR}</span></button></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ms-r').forEach(r => {
                const o = opts[+r.dataset.i];
                if (o.off) { r.addEventListener('click', () => openSettings()); return; }
                r.querySelector('input').addEventListener('change', e => {
                    if (!e.target.checked && isOn(o)) { delete D.model[p.id]; }
                    else if (o.mode) D.model[p.id] = { mode: o.mode, model: o.model }; else delete D.model[p.id];
                    saveData(); draw(); toast(`「${pName(p)}」将使用：${D.model[p.id] ? (D.model[p.id].mode === 'st' ? '酒馆当前 API' : D.model[p.id].model) : '全局设置'}`);
                });
            });
            pg.querySelector('.pp-ms-set').addEventListener('click', () => { const e = openSettings(); if (e) e.onPop = draw; });
        };
        draw();
    });
}

/* ---------------- 编辑人物 ---------------- */
// v1.3.3 人物设定直接取酒馆里的原文：主人=角色卡，联系人=世界书条目；1.3.5 不再限制字数（不截断）
// 1.6.4 角色卡完整人设：描述全文 + 性格 + 场景（有就带，带标签），不截断、不按关键词筛
function cardPersonaFull() {
    const ch = rawChar(); if (!ch) return '';
    const d = ch.data || {}; const nm = ch.name || 'TA';
    const da = String(ch.description || ''), db = String(d.description || ''); const desc = String(sub(db.length > da.length ? db : da, nm) || '').trim(), per = String(sub(ch.personality || d.personality, nm) || '').trim(), sc = String(sub(ch.scenario || d.scenario, nm) || '').trim();
    void per; void sc;   // 1.6.6 只要角色描述（人设），不带性格/场景/开场白
    return desc;
}
// 这个联系人就是酒馆角色卡本人（「我自己的号」里的角色，或和角色卡同名的联系人）
function isCardCharP(p) {
    if (!p || p.group || isOwnerP(p)) return false;
    const ch = rawChar(); if (!ch) return false;
    if (p.stChar && p.stChar === (ch.avatar || ch.name)) return true;
    if (isUserAcct() && p.isUser) return true;
    return !!ch.name && String(p.name || '').trim() === String(ch.name).trim();
}
function ownerDefaultSetting() {
    if (isUserAcct()) { const u = realUser(); return u.descFull || (curChar() || {}).desc || ''; }
    return cardPersonaFull();
}
function stBooks() {
    const c = ctx(); const ch = rawChar() || {}; const ex = (ch.data && ch.data.extensions) || {}; const out = [...(S().wi.books || [])];
    try { out.push((c.chatMetadata || c.chat_metadata || {}).world_info); } catch (e) { /* ignore */ }
    out.push(ex.world);
    try { const cl = (wiMod && wiMod.world_info && wiMod.world_info.charLore) || []; const f = cl.find(x => x && x.name && ch.avatar && x.name.replace(/\.[^.]+$/, '') === ch.avatar.replace(/\.[^.]+$/, '')); if (f) out.push(...(f.extraBooks || [])); } catch (e) { /* ignore */ }
    try { out.push(...((wiMod && wiMod.selected_world_info) || [])); } catch (e) { /* ignore */ }
    return [...new Set(out.filter(x => typeof x === 'string' && x))];
}
// 1.6.7 酒馆开了「懒加载角色」时，角色列表里只是简版卡（没有完整描述），按酒馆卡格式（V2/V3）向酒馆要整张卡再读 description
async function stFullChar() {
    const ch = rawChar(); if (!ch || !ch.avatar) return;
    const c = ctx();
    try { if (ch.shallow && typeof c.unshallowCharacter === 'function') { const i = (c.characters || []).indexOf(ch); if (i >= 0) await c.unshallowCharacter(i); } } catch (e) { /* ignore */ }
    const cur = rawChar() || ch;
    try {
        const hd = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
        const r = await fetch('/api/characters/get', { method: 'POST', headers: hd, body: JSON.stringify({ avatar_url: cur.avatar }) });
        if (!r.ok) return;
        const full = await r.json(); if (!full || typeof full !== 'object') return;
        const fd = full.data || {}; const fdesc = String(fd.description || full.description || '');
        if (fdesc.length >= String(cur.description || (cur.data || {}).description || '').length) { cur.description = fdesc; cur.data = Object.assign({}, cur.data || {}, fd, { description: fdesc }); delete cur.shallow; }
    } catch (e) { /* ignore */ }
}
async function stWarm() { await stFullChar(); for (const b of stBooks()) await wiEntries(b); }
function nameHit(nm, comment, keys) { return !!nm && (String(comment || '').includes(nm) || (keys || []).some(k => { k = String(k || '').trim(); return k && (k.includes(nm) || (k.length >= 2 && nm.includes(k))); })); }
function stNpcSetting(p) {
    const nm = String(p.name || '').trim(); if (!nm) return '';
    const ch = rawChar() || {}; const cn = ch.name || 'TA'; const out = [];
    if (isCardCharP(p)) { const full = cardPersonaFull(); if (full) return full; }   // 1.6.4 角色本人：整张卡，不再只挑含名字的句子
    if (p.isUser && !isUserAcct()) { const u = realUser().descFull; if (u) out.push(u); }   // 联系人里的用户本人：酒馆人设（完整）
    const cb = ch.data && ch.data.character_book && Array.isArray(ch.data.character_book.entries) ? ch.data.character_book.entries : [];
    cb.forEach(e => { if (e && e.enabled !== false && e.content && nameHit(nm, e.comment || e.name, e.keys || e.key)) out.push(sub(e.content, cn)); });
    stBooks().forEach(b => (wiCache[b] || []).forEach(e => { if (!e.disable && nameHit(nm, e.comment, e.keys)) out.push(sub(e.content, cn)); }));
    if (!out.length) { const desc = sub(ch.description || (ch.data || {}).description, cn); desc.split(/\r?\n/).filter(l => l.includes(nm)).forEach(l => out.push(l.trim())); }
    return [...new Set(out)].join('\n').trim();
}
function stSetting(p) { try { return isOwnerP(p) ? ownerDefaultSetting() : (p.group ? '' : stNpcSetting(p)); } catch (e) { return ''; } }
function oldSummary(p) { const ch = curChar() || { name: 'TA' }; return clip([p.relation && ('和' + ch.name + '的关系：' + p.relation), p.intro, p.tags && p.tags.length && ('标签：' + p.tags.join(' / '))].filter(Boolean).join('\n'), 500).replace(/…$/, ''); }
function settingOf(p) { const pe = personEdit(p); return pe.setting || stSetting(p); }
async function genPersonSetting(p) {
    const ch = curChar() || { name: 'TA' }; const nm = pName(p); const [a, b] = pairOf(p);
    const t = await llm(baseSystem(p), `【人物设定】为${personBrief(p)}写一段人物设定，200-400 字：身份来历、性格、说话方式、和「${a === nm ? b : a}」的关系、最近的处境，写成第三人称的设定说明。${isOwnerP(p) ? '' : `TA是「${ch.name}」手机里的联系人，要和${ch.name}的人设、世界和剧情严丝合缝。`}
${fitRule()}
只输出设定正文，不要标题，不要分点编号。`, 1200);
    const v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).join('\n');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
async function genGreeting(p, story) {
    const nm = pName(p); const [a, b] = pairOf(p);
    const to = a === nm ? b : a;
    const t = await llm(baseSystem(p), `【开场白】写「${nm}」在聊天App里主动发给「${to}」的一句开场白，不超过 40 字，完全是${nm}会说的话，符合TA的性格、两人的关系和最近剧情。
${story ? '可以在开头带一个简短的（）动作或表情，十字以内。' : '只写台词本身，不要任何（）动作、表情或说明。'}
${fitRule()}
只输出这一句话，不要说话人，不要引号。`, 300);
    let v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean)[0] || '';
    v = v.replace(/^[^：:（(]{1,12}[：:]\s*/, '').replace(/^["“「](.*)["”」]$/, '$1');
    if (!story) v = stripNarr(v);

    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openEditPerson(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-white');
        const own = isOwnerP(p); const ch = curChar() || { name: 'TA' };
        const pe = personEdit(p);
        let defSet = stSetting(p) || (own ? '' : oldSummary(p));
        let av = own ? (D.profile.avatar || '') : (p.avatar || '');
        let gender = (own ? D.profile.gender : p.gender) || '无';
        let kind = pe.kind === 'manual' ? 'manual' : 'ai';
        let pub = !!pe.pub;
        const name0 = own ? ownerName() : p.name;
        const chips = (k, list, cur) => `<div class="pp-chips-in pp-ep-ch" data-c="${k}">${list.map(([v, n, sub]) => `<button type="button" class="pp-chip ${v === cur ? 'pp-on pp-dark' : ''} ${sub ? 'pp-chip2' : ''}" data-v="${v}">${n}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
        pg.innerHTML = `${header('编辑人物', { right: '<button type="button" class="pp-hd-txt pp-done">完成</button>' })}<div class="pp-scroll pp-form pp-ep">
<div class="pp-f-av"><label class="pp-ep-av">${avatarHTML(own ? { owner: true, name: name0 } : p, 'pp-av96 pp-round')}<input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-ep-n" value="${esc(name0)}"><em class="pp-cnt">${Array.from(name0).length}字</em></div>
<div class="pp-f-row"><span>性别</span>${chips('g', [['男', '男'], ['女', '女'], ['无', '无']], gender)}</div>
<div class="pp-f-row"><span>类型</span>${chips('k', [['ai', 'AI互动', '智能回复'], ['manual', '做饭', '自定义回复']], kind)}</div>
<div class="pp-f-row"><span>出处</span><input class="pp-f-in pp-ep-o" placeholder="输入人物出处,没有则不用输入" value="${esc(pe.origin || '')}"><em class="pp-cnt">${(pe.origin || '').length}字</em></div>
<div class="pp-f-row pp-f-col"><div class="pp-ep-lh"><span>人物设定</span><button type="button" class="pp-ep-ai" data-g="set">${I.wand}AI生成</button><button type="button" class="pp-ep-ai pp-ep-sync">从酒馆同步</button></div><textarea class="pp-f-ta pp-ep-s" placeholder="介绍一下TA的身份、性格、说话方式">${esc(pe.setting || defSet)}</textarea><em class="pp-cnt pp-cnt-b">0字</em></div>
<div class="pp-f-row pp-f-col"><div class="pp-ep-lh"><span>开场白</span><button type="button" class="pp-ep-ai" data-g="greet">${I.wand}AI生成</button></div><textarea class="pp-f-ta pp-ep-g" placeholder="TA开口说的第一句话">${esc(pe.greet || '')}</textarea><em class="pp-cnt pp-cnt-b">0字</em></div>
${natIsUser(p) ? '' : natRowHTML(p)}
<div class="pp-f-row"><span>人物状态</span>${chips('pub', [['0', '私密'], ['1', '公开']], pub ? '1' : '0')}</div></div>`;
        bindBack(pg);
        const natVal = pg.querySelector('.pp-nat-open') ? bindNatRow(pg, p) : null;
        const n = pg.querySelector('.pp-ep-n'), o = pg.querySelector('.pp-ep-o'), s = pg.querySelector('.pp-ep-s'), g = pg.querySelector('.pp-ep-g');
        const cnt = (inp, max) => { const c = inp.closest('.pp-f-row').querySelector('.pp-cnt'); const up = () => { const l = Array.from(inp.value).length; c.textContent = max ? `${l}/${max}` : `${l}字`; }; inp.addEventListener('input', up); up(); };
        cnt(n, 0); cnt(o, 0); cnt(s, 0); cnt(g, 0);
        const fit = () => { s.style.height = 'auto'; s.style.height = Math.min(Math.max(s.scrollHeight, 110), 380) + 'px'; }; s.addEventListener('input', fit); requestAnimationFrame(fit);
        let touched = false; s.addEventListener('input', e => { if (e.isTrusted) touched = true; });
        const pull = async () => { try { await stWarm(); } catch (e) { /* ignore */ } return stSetting(p); };
        if (!pe.setting) pull().then(v => { if (v && !touched && v !== s.value) { defSet = v; s.value = v; s.dispatchEvent(new Event('input')); } });
        pg.querySelector('.pp-ep-sync').addEventListener('click', async () => { const v = await pull(); if (!v) return toast('酒馆里没找到TA的设定（角色卡 / 世界书）'); defSet = v; s.value = v; touched = false; s.dispatchEvent(new Event('input')); toast('已从酒馆同步', true); });
        pg.querySelectorAll('.pp-ep-ch').forEach(box => box.addEventListener('click', e => {
            const b = e.target.closest('.pp-chip'); if (!b) return;
            box.querySelectorAll('.pp-chip').forEach(x => { x.classList.toggle('pp-on', x === b); x.classList.toggle('pp-dark', x === b); });
            const v = b.dataset.v, k = box.dataset.c;
            if (k === 'g') gender = v; else if (k === 'k') { kind = v; if (v === 'manual') toast('做饭：聊天时你自己写双方的消息，TA不会自动回复'); } else pub = v === '1';
        }));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 320).then(d => { av = d; pg.querySelector('.pp-ep-av .pp-av').outerHTML = `<span class="pp-av pp-av96 pp-round"><img src="${d}" alt=""></span>`; }).catch(() => toast('图片读取失败')));
        pg.querySelectorAll('.pp-ep-ai').forEach(b => b.addEventListener('click', async () => {
            const k = b.dataset.g; const ta = k === 'set' ? s : g;
            if (b.disabled) return; b.disabled = true; const old = b.innerHTML; b.innerHTML = '生成中…';
            try { const v = await once(k + ':' + p.id, () => k === 'set' ? genPersonSetting(p) : genGreeting(p, isStory(p))); ta.value = v; ta.dispatchEvent(new Event('input')); }
            catch (e) { toast(e.message); }
            b.disabled = false; b.innerHTML = old;
        }));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const nm = n.value.trim(); if (!nm) return toast('请输入昵称');
            const set = s.value.trim();
            const vals = { origin: o.value.trim(), setting: set && set !== defSet ? set : '', greet: g.value.trim(), kind, pub };
            if (own) { D.profile.nick = nm !== ch.name ? nm : ''; D.profile.gender = gender; D.profile.avatar = av; Object.assign(D.ownerEdit || (D.ownerEdit = {}), vals); }
            else { p.name = nm; p.gender = gender === '无' ? '' : gender; p.avatar = av; Object.assign(p, vals); }
            if (natVal) { setNative(p, natVal()); setSayZh(p, natVal.zh()); }
            saveData(); pop(); refreshTab(); stack.forEach(e => { if (e.el._refresh) try { e.el._refresh(); } catch (er) { /* ignore */ } }); toast('保存成功');
        });
    });
    if (after) entry.onPop = after;
    return entry;
}
