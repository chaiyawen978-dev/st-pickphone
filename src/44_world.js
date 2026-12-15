/* ---------------- 1.4.2 TA的世界：新卡片（日记 / 搜索记录 / 购物车 / 外卖订单 / 通话记录 / 运动步数 / 音乐歌单）+ 一键生成 ---------------- */
function wNum(v) { const m = String(v == null ? '' : v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; }
function worldItems142(k, arr) {
    const t = x => `<time>${esc(x.time || '')}</time>`;
    const gt = '<i class="pp-wgo">›</i>';
    const num = wNum;
    if (k === 'diary') return arr.map((x, i) => `<div class="pp-card pp-wdiary pp-wtap" data-i="${i}"><div class="pp-wdiary-h"><b>${esc(x.date || x.time || '')}</b>${x.weather ? `<span>${esc(x.weather)}</span>` : ''}</div>${x.title ? `<h4>${esc(x.title)}</h4>` : ''}<p class="pp-w2l">${esc(x.content || x.text || '')}</p><small class="pp-wmore">阅读全文 ›</small></div>`).join('');
    if (k === 'search') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><span class="pp-wl-ic">${I.search}</span><div class="pp-wl-m"><b>${esc(x.query || x.title || '')}</b>${x.app ? `<small>${esc(x.app)}</small>` : ''}</div>${t(x)}${gt}</div>`).join('')}</div>`;
    if (k === 'cart') {
        const sum = arr.reduce((a, x) => a + Math.abs(num(x.price)), 0);
        return `<div class="pp-card pp-wcart-sum"><span>共 ${arr.length} 件</span><b>合计 ¥${sum.toFixed(2)}</b></div><div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wcart pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.item || x.title || '')}</b><small>${esc([x.shop, x.time].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><span class="pp-amt">${esc(x.price || '')}</span></div>`).join('')}</div>`;
    }
    if (k === 'takeout') return arr.map((x, i) => { const st = String(x.status || ''); return `<div class="pp-card pp-wto pp-wtap" data-i="${i}"><div class="pp-wto-h"><b>${esc(x.shop || '')}</b><em class="${/取消/.test(st) ? 'pp-off' : /配送|制作/.test(st) ? 'pp-go' : ''}">${esc(st)}</em></div><p>${esc(x.items || x.item || '')}</p>${x.note ? `<small class="pp-wto-n">备注：${esc(x.note)}</small>` : ''}<div class="pp-wto-f">${t(x)}<span class="pp-amt">${esc(x.amount || '')}</span></div></div>`; }).join('');
    if (k === 'calls') return `<div class="pp-card">${arr.map((x, i) => { const ty = String(x.type || ''); const miss = /未接|拒接/.test(ty); const out = /呼出|拨出/.test(ty); return `<div class="pp-wl pp-wcall pp-wtap ${miss ? 'pp-miss' : ''}" data-i="${i}"><span class="pp-wcall-ic">${out ? '↗' : '↙'}</span><div class="pp-wl-m"><b>${esc(x.name || '')}</b><small>${esc([ty, x.duration].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div>${t(x)}</div>`; }).join('')}</div>`;
    if (k === 'steps') {
        const days = arr.slice(0, 7);
        const max = Math.max(1, ...days.map(x => num(x.steps)));
        const avg = Math.round(days.reduce((a, x) => a + num(x.steps), 0) / Math.max(1, days.length));
        return `<div class="pp-card pp-wsteps"><div class="pp-wsteps-h"><span>日均</span><b>${avg.toLocaleString()}</b><span>步</span></div><div class="pp-wsteps-ch">${days.map((x, i) => [x, i]).reverse().map(([x, i]) => `<div class="pp-wsteps-c pp-wtap" data-i="${i}"><i style="height:${Math.max(4, Math.round(num(x.steps) / max * 100))}%"></i><small>${esc(String(x.date || '').replace(/^\d{4}-/, ''))}</small></div>`).join('')}</div></div><div class="pp-card">${days.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${num(x.steps).toLocaleString()} 步${x.km ? `<em class="pp-wsteps-km">${esc(String(x.km).replace(/\s*(km|公里)$/i, ''))} 公里</em>` : ''}</b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><time>${esc(x.date || '')}</time></div>`).join('')}</div>`;
    }
    if (k === 'music') {
        const groups = []; arr.forEach((x, i) => { const n = x.playlist || '我喜欢的音乐'; let g = groups.find(y => y.n === n); if (!g) groups.push(g = { n, list: [] }); g.list.push([x, i]); });
        return groups.map(g => `<div class="pp-wmu-h">${esc(g.n)}<small>${g.list.length} 首</small></div><div class="pp-card">${g.list.map(([x, i], n) => `<div class="pp-wl pp-wmu pp-wtap" data-i="${i}"><span class="pp-wmu-n">${n + 1}</span><div class="pp-wl-m"><b>${esc(x.song || x.title || '')}<small class="pp-wmu-a">${esc(x.artist || '')}</small></b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div></div>`).join('')}</div>`).join('');
    }
    // 1.6.2 新卡片
    if (k === 'express') return arr.map((x, i) => { const st = String(x.status || ''); const tr = Array.isArray(x.track) ? x.track : []; return `<div class="pp-card pp-wex pp-wtap" data-i="${i}"><div class="pp-wex-h"><b>${esc(x.company || '快递')}</b><em class="${/签收/.test(st) ? 'pp-off' : 'pp-go'}">${esc(st)}</em></div><div class="pp-wex-it">${esc(x.item || '')}${wGift(x) ? '<span class="pp-wtag pp-wgift">🎁 给你的</span>' : ''}</div><small>${esc(tr[0] ? (tr[0].text || '') : (x.note || ''))}</small><div class="pp-wto-f">${t(x)}${gt}</div></div>`; }).join('');
    if (k === 'alarm') {
        const al = arr.map((x, i) => [x, i]).filter(([x]) => !/日程/.test(x.type || '')), sc = arr.map((x, i) => [x, i]).filter(([x]) => /日程/.test(x.type || ''));
        return `${al.length ? `<div class="pp-wmu-h">闹钟<small>${al.length} 个</small></div><div class="pp-card">${al.map(([x, i]) => `<div class="pp-wl pp-wal pp-wtap ${x.on === false ? 'pp-off' : ''}" data-i="${i}"><div class="pp-wl-m"><b class="pp-wal-t">${esc(x.time || '')}</b><small>${esc([x.label, x.repeat].filter(Boolean).join(' · '))}</small></div><span class="pp-wal-sw ${x.on === false ? '' : 'pp-on'}"><i></i></span></div>`).join('')}</div>` : ''}${sc.length ? `<div class="pp-wmu-h">日程<small>${sc.length} 项</small></div><div class="pp-card">${sc.map(([x, i]) => `<div class="pp-wl pp-wsc pp-wtap" data-i="${i}"><i class="pp-wsc-bar"></i><div class="pp-wl-m"><b>${esc(x.label || '')}</b><small>${esc([x.time, x.place].filter(Boolean).join(' · '))}</small></div>${gt}</div>`).join('')}</div>` : ''}`;
    }
    if (k === 'draft') return arr.map((x, i) => { const rc = /撤回/.test(x.kind || ''); return `<div class="pp-card pp-wdr pp-wtap" data-i="${i}"><div class="pp-wdr-h"><em class="pp-wtag ${rc ? 'pp-wrc' : ''}">${rc ? '已撤回' : '草稿'}</em><b>发给 ${esc(x.to || '')}</b>${t(x)}</div><p class="pp-w2l">${esc(x.text || '')}</p></div>`; }).join('');
    return '';
}
function wGift(x) { return x && (x.gift === true || /^(true|是)$/i.test(String(x.gift || ''))); }

/* 1.6.2 TA的世界：每一项的详情页 */
function worldDetail(p, k, x) {
    const e = v => esc(String(v == null ? '' : v));
    const row = (a, b) => b ? `<div class="pp-wd-r"><span>${a}</span><b>${e(b)}</b></div>` : '';
    const para = v => e(v).replace(/\n/g, '<br>');
    switch (k) {
        case 'browse': return { t: x.site || '网页', h: `<article class="pp-wd-page"><div class="pp-wd-url">🔒 ${e(x.site || '')}</div><h2>${e(x.title)}</h2><p class="pp-wd-meta">浏览于 ${e(x.time)}</p><p>${para(x.summary || '页面内容加载中断，只留下了标题……')}</p></article>` };
        case 'spend': { const a = String(x.amount || ''); return { t: '账单详情', h: `<div class="pp-wd-bill"><small>${e(x.item)}</small><b class="${/^\+/.test(a) ? 'pp-plus' : ''}">${e(a)}</b><span>交易成功</span></div><div class="pp-card">${row('商品说明', x.item)}${row('分类', x.category)}${row('支付方式', x.method)}${row('交易时间', x.time)}${row('备注', x.note)}${row('账单号', '20' + String(hash(p.id + (x.item || '') + (x.time || ''))).padStart(10, '0'))}</div>` }; }
        case 'loc': return { t: '足迹详情', h: `<div class="pp-wd-map"><i></i><span>📍</span></div><div class="pp-card"><h3 class="pp-wd-h">${e(x.place)}</h3>${row('到达时间', x.time)}${row('停留', x.stay)}${row('定位备注', x.note)}${x.detail ? `<p class="pp-wd-p">${para(x.detail)}</p>` : ''}</div>` };
        case 'note': return { t: '备忘录', h: `<article class="pp-wd-memo"><time>${e(x.time)}</time><h2>${e(x.title)}</h2>${x.tag ? `<em class="pp-wtag">${e(x.tag)}</em>` : ''}<p>${para(x.content)}</p></article>` };
        case 'mail': return { t: '信件', h: `<article class="pp-wd-page"><h2>${e(x.subject)}</h2><div class="pp-wd-from"><b>${e(x.from)}</b><small>${e(x.time)}</small></div><p>${para(x.content)}</p></article>` };
        case 'mood': return { t: '情绪', h: `<div class="pp-card"><h3 class="pp-wd-h">${e(x.mood)} ${e(x.score)}</h3>${row('时间', x.time)}<p class="pp-wd-p">${para(x.text)}</p></div>` };
        case 'diary': return { t: '日记', h: `<article class="pp-wd-memo pp-wd-diary"><time>${e(x.date || x.time)}${x.weather ? ' · ' + e(x.weather) : ''}</time>${x.title ? `<h2>${e(x.title)}</h2>` : ''}<p>${para(x.content || x.text)}</p></article>` };
        case 'search': { const rs = Array.isArray(x.results) ? x.results : []; return { t: '搜索', h: `<div class="pp-wd-sbar">${I.search}<span>${e(x.query)}</span></div><div class="pp-wd-stabs"><b>综合</b><span>资讯</span><span>视频</span><span>图片</span></div><p class="pp-wd-meta">在 ${e(x.app || '浏览器')} 搜索 · ${e(x.time)}</p>${rs.length ? rs.map(r => `<div class="pp-card pp-wd-res"><small>${e(r.site)}</small><b>${e(r.title)}</b><p>${e(r.snippet)}</p></div>`).join('') : `<div class="pp-card pp-wd-res"><b>${e(x.query)} - 相关问答</b><p>为你找到相关结果约 ${(hash(x.query || '') % 900 + 100)} 万个</p></div>`}<p class="pp-wd-meta">大家还在搜：${e(x.query)} 怎么办 · ${e(x.query)} 技巧</p>` }; }
        case 'cart': return { t: '商品详情', h: `<div class="pp-wd-prod">🛍️</div><div class="pp-card"><b class="pp-wd-price">${e(x.price)}</b><h3 class="pp-wd-h">${e(x.item || x.title)}</h3>${row('店铺', x.shop)}${row('加入时间', x.time)}${x.note ? `<p class="pp-wd-p">💭 ${para(x.note)}</p>` : ''}</div><div class="pp-wd-bar"><span>已加入购物车</span><b>还没下单</b></div>` };
        case 'takeout': { const its = String(x.items || x.item || '').split(/[、,，]/).map(s => s.trim()).filter(Boolean); return { t: '订单详情', h: `<div class="pp-wd-bill"><small>${e(x.shop)}</small><b>${e(x.status)}</b><span>${e(x.time)}</span></div><div class="pp-card">${its.map(s => `<div class="pp-wd-r"><span>${e(s)}</span></div>`).join('')}<div class="pp-wd-r pp-wd-sum"><span>实付</span><b>${e(x.amount)}</b></div></div><div class="pp-card">${row('送达地址', x.addr)}${row('订单备注', x.note)}${row('下单时间', x.time)}${row('订单号', '3' + String(hash(p.id + (x.shop || '') + (x.time || ''))).padStart(12, '0'))}</div>` }; }
        case 'calls': return { t: '通话详情', h: `<div class="pp-wd-bill"><small>${e(x.type)}</small><b>${e(x.name)}</b><span>${e(x.time)}</span></div><div class="pp-card">${row('类型', x.type)}${row('时长', x.duration || '未接通')}${row('时间', x.time)}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'steps': return { t: '步数详情', h: `<div class="pp-wd-bill"><small>${e(x.date)}</small><b>${wNum(x.steps).toLocaleString()}</b><span>步${x.km ? ' · ' + e(String(x.km).replace(/\s*(km|公里)$/i, '')) + ' 公里' : ''}</span></div><div class="pp-card"><div class="pp-bar"><i style="width:${clamp(wNum(x.steps) / 100, 0, 100)}%"></i></div><p class="pp-wd-meta">目标 10,000 步</p>${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'music': return { t: '正在播放', h: `<div class="pp-wd-disc"><i>♪</i></div><div class="pp-wd-song"><b>${e(x.song || x.title)}</b><span>${e(x.artist)}</span><small>来自歌单「${e(x.playlist || '我喜欢的音乐')}」</small></div><div class="pp-wd-play"><span>⏮</span><b>▶</b><span>⏭</span></div>${x.note ? `<div class="pp-card"><p class="pp-wd-p">💬 ${para(x.note)}</p></div>` : ''}` };
        case 'express': { const tr = Array.isArray(x.track) ? x.track : []; return { t: '物流详情', h: `<div class="pp-wd-bill"><small>${e(x.company)} ${e(x.no)}</small><b>${e(x.status)}</b><span>${e(x.item)}</span></div>${wGift(x) ? `<div class="pp-card pp-wd-gift">🎁 这是 TA 偷偷买给你的${x.note ? '：' + e(x.note) : ''}</div>` : (x.note ? `<div class="pp-card"><p class="pp-wd-p">${para(x.note)}</p></div>` : '')}<div class="pp-card"><div class="pp-tl pp-wd-tl">${(tr.length ? tr : [{ time: x.time, text: x.status }]).map(s => `<div class="pp-tl-i"><i></i><div><b>${e(s.text)}</b><small>${e(s.time)}</small></div></div>`).join('')}</div></div><div class="pp-card">${row('寄件方', x.from)}${row('运单号', x.no)}</div>` }; }
        case 'alarm': return /日程/.test(x.type || '') ? { t: '日程详情', h: `<div class="pp-card"><h3 class="pp-wd-h">${e(x.label)}</h3>${row('时间', x.time)}${row('地点', x.place)}${row('提醒', '提前 15 分钟')}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` } : { t: '闹钟', h: `<div class="pp-wd-bill"><small>${x.on === false ? '已关闭' : '已开启'}</small><b>${e(x.time)}</b><span>${e(x.repeat || '仅一次')}</span></div><div class="pp-card">${row('标签', x.label)}${row('重复', x.repeat)}${row('铃声', '默认铃声')}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'draft': { const rc = /撤回/.test(x.kind || ''); return { t: rc ? '已撤回的消息' : '草稿', h: `<p class="pp-wd-meta pp-wd-c">${e(x.time)} · 发给 ${e(x.to)}</p><div class="pp-wd-bub">${para(x.text)}</div><p class="pp-wd-meta pp-wd-c">${rc ? 'TA 撤回了一条消息' : '[草稿] 未发送'}</p>${x.why ? `<div class="pp-card"><p class="pp-wd-p">${para(x.why)}</p></div>` : ''}` }; }
    }
    return { t: '详情', h: `<div class="pp-card">${Object.keys(x).filter(n => typeof x[n] !== 'object').map(n => row(e(n), x[n])).join('')}</div>` };
}
function openWorldDetail(p, k, x) {
    if (!x) return;
    const d = worldDetail(p, k, x);
    push(pg => { pg.classList.add('pp-gray'); pg.innerHTML = `${header(esc(d.t))}<div class="pp-scroll pp-wd pp-wd-${k}">${d.h}</div>`; bindBack(pg); });
}

/* 一键生成：这个人的「TA的世界」全部卡片（旧的 + 新的），两项同时生成，某一项失败不影响其他 */
const WGEN = {};   // personId -> { total, done, fail, st: { 卡片: busy|ok|fail }, run, subs }
function worldHas(p, k) { if (k === 'mood') return !!moodOf(p); const v = D.world[p.id] && D.world[p.id][k]; return Array.isArray(v) && v.length > 0; }
function genAllWorld(p) {
    const g0 = WGEN[p.id]; if (g0 && g0.run) return g0.promise;
    const ks = WORLD_CARDS.map(w => w.k); const key = DKEY;
    const g = WGEN[p.id] = { total: ks.length, done: 0, fail: 0, st: {}, run: true, subs: g0 ? g0.subs : new Set() };
    const notify = () => g.subs.forEach(f => { try { f(g); } catch (e) { /* ignore */ } });
    // 1.6.2 合批：每 3 张卡片一次请求（情绪日历单独一次），批里没生成出来的卡片再单独补一次
    const wk = ks.filter(k => k !== 'mood'); const q = ks.includes('mood') ? [['mood']] : [];
    for (let i = 0; i < wk.length; i += 3) q.push(wk.slice(i, i + 3));
    const fin = (k, okv, e) => { if (okv) g.st[k] = 'ok'; else { console.warn('[捡手机] 一键生成', k, e); g.st[k] = 'fail'; g.fail++; } g.done++; };
    const one = async grp => {
        grp.forEach(k => { g.st[k] = 'busy'; }); notify();
        if (DKEY !== key) { grp.forEach(k => fin(k, false, '已切换账号')); notify(); return; }
        if (grp[0] === 'mood') { try { await once('mood:' + p.id, () => genMood(p)); fin('mood', true); } catch (e) { fin('mood', false, e); } notify(); return; }
        let got = [];
        try { got = await once('wbatch:' + p.id + grp.join(','), () => genWorldBatch(p, grp)); } catch (e) { console.warn('[捡手机] 合批失败，改为逐项', e); }
        for (const k of grp) {
            if (got.includes(k)) { fin(k, true); continue; }
            try { if (DKEY !== key) throw new Error('已切换账号'); await once('world:' + p.id + k, () => genWorld(p, k)); fin(k, true); } catch (e) { fin(k, false, e); }
        }
        notify();
    };
    const worker = async () => { while (q.length) await one(q.shift()); };
    g.promise = Promise.all([worker(), worker()]).then(() => { g.run = false; notify(); return g; });
    notify();
    return g.promise;
}
function bindWorldAll(p, body) {
    const btn = body.querySelector('.pp-wgen-all'), prog = body.querySelector('.pp-wprog');
    const paint = g => {
        if (g && !g.st) g = null;
        if (!body.isConnected || !body.querySelector('.pp-wgrid')) return;
        const on = !!(g && g.run);
        btn.disabled = on; btn.textContent = on ? '生成中…' : '一键生成';
        prog.classList.toggle('pp-hide', !g || (!on && !g.fail));
        if (g) {
            prog.querySelector('i').style.width = Math.round(g.done / g.total * 100) + '%';
            prog.querySelector('span').textContent = on ? `正在生成 ${g.done}/${g.total}…` : g.fail ? `已生成 ${g.total - g.fail} 项，${g.fail} 项失败（点开卡片可单独重新生成）` : '';
            prog.classList.toggle('pp-fail', !on && g.fail > 0);
        }
        body.querySelectorAll('.pp-wc').forEach(c => {
            const s = g && g.st[c.dataset.k]; const em = c.querySelector('.pp-wc-st');
            c.classList.toggle('pp-wc-busy', s === 'busy');
            em.className = 'pp-wc-st' + (s ? ' pp-' + s : '');
            em.textContent = s === 'busy' ? '生成中…' : s === 'ok' ? '✓ 已生成' : s === 'fail' ? '生成失败' : '';
        });
    };
    const g0 = WGEN[p.id];
    const sub = g => { if (!body.isConnected) { g.subs.delete(sub); return; } paint(g); };
    if (g0) { g0.subs.add(sub); paint(g0); }
    btn.addEventListener('click', async () => {
        if (WGEN[p.id] && WGEN[p.id].run) return;
        if (WORLD_CARDS.some(w => worldHas(p, w.k))) {
            const ok = await dialog({ title: '一键生成', text: `会按「${pName(p)}」的人设重新生成「TA的世界」全部 ${WORLD_CARDS.length} 项，已有的内容会被替换。`, ok: '生成' });
            if (!ok) return;
        }
        if (!WGEN[p.id]) WGEN[p.id] = { subs: new Set() };
        WGEN[p.id].subs.add(sub);
        const g = await genAllWorld(p);
        if (!body.isConnected) return;
        toast(g.fail ? `已生成 ${g.total - g.fail} 项，${g.fail} 项失败` : `已生成全部 ${g.total} 项`, !g.fail);
    });
}
