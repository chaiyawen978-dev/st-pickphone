/* ---------------- 1.4.2 TA的世界：新卡片（日记 / 搜索记录 / 购物车 / 外卖订单 / 通话记录 / 运动步数 / 音乐歌单）+ 一键生成 ---------------- */
function worldItems142(k, arr) {
    const t = x => `<time>${esc(x.time || '')}</time>`;
    const num = v => { const m = String(v == null ? '' : v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; };
    if (k === 'diary') return arr.map(x => `<div class="pp-card pp-wdiary"><div class="pp-wdiary-h"><b>${esc(x.date || x.time || '')}</b>${x.weather ? `<span>${esc(x.weather)}</span>` : ''}</div>${x.title ? `<h4>${esc(x.title)}</h4>` : ''}<p>${esc(x.content || x.text || '')}</p></div>`).join('');
    if (k === 'search') return `<div class="pp-card">${arr.map(x => `<div class="pp-wl"><span class="pp-wl-ic">${I.search}</span><div class="pp-wl-m"><b>${esc(x.query || x.title || '')}</b>${x.app ? `<small>${esc(x.app)}</small>` : ''}</div>${t(x)}</div>`).join('')}</div>`;
    if (k === 'cart') {
        const sum = arr.reduce((a, x) => a + Math.abs(num(x.price)), 0);
        return `<div class="pp-card pp-wcart-sum"><span>共 ${arr.length} 件</span><b>合计 ¥${sum.toFixed(2)}</b></div><div class="pp-card">${arr.map(x => `<div class="pp-wl pp-wcart"><div class="pp-wl-m"><b>${esc(x.item || x.title || '')}</b><small>${esc([x.shop, x.time].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><span class="pp-amt">${esc(x.price || '')}</span></div>`).join('')}</div>`;
    }
    if (k === 'takeout') return arr.map(x => { const st = String(x.status || ''); return `<div class="pp-card pp-wto"><div class="pp-wto-h"><b>${esc(x.shop || '')}</b><em class="${/取消/.test(st) ? 'pp-off' : /配送|制作/.test(st) ? 'pp-go' : ''}">${esc(st)}</em></div><p>${esc(x.items || x.item || '')}</p>${x.note ? `<small class="pp-wto-n">备注：${esc(x.note)}</small>` : ''}<div class="pp-wto-f">${t(x)}<span class="pp-amt">${esc(x.amount || '')}</span></div></div>`; }).join('');
    if (k === 'calls') return `<div class="pp-card">${arr.map(x => { const ty = String(x.type || ''); const miss = /未接|拒接/.test(ty); const out = /呼出|拨出/.test(ty); return `<div class="pp-wl pp-wcall ${miss ? 'pp-miss' : ''}"><span class="pp-wcall-ic">${out ? '↗' : miss ? '↙' : '↙'}</span><div class="pp-wl-m"><b>${esc(x.name || '')}</b><small>${esc([ty, x.duration].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div>${t(x)}</div>`; }).join('')}</div>`;
    if (k === 'steps') {
        const max = Math.max(1, ...arr.map(x => num(x.steps)));
        const days = arr.slice(0, 7);
        const avg = Math.round(days.reduce((a, x) => a + num(x.steps), 0) / Math.max(1, days.length));
        return `<div class="pp-card pp-wsteps"><div class="pp-wsteps-h"><span>日均</span><b>${avg.toLocaleString()}</b><span>步</span></div><div class="pp-wsteps-ch">${days.slice().reverse().map(x => `<div class="pp-wsteps-c"><i style="height:${Math.max(4, Math.round(num(x.steps) / max * 100))}%"></i><small>${esc(String(x.date || '').replace(/^\d{4}-/, ''))}</small></div>`).join('')}</div></div><div class="pp-card">${days.map(x => `<div class="pp-wl"><div class="pp-wl-m"><b>${num(x.steps).toLocaleString()} 步${x.km ? `<em class="pp-wsteps-km">${esc(String(x.km).replace(/\s*(km|公里)$/i, ''))} 公里</em>` : ''}</b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><time>${esc(x.date || '')}</time></div>`).join('')}</div>`;
    }
    if (k === 'music') {
        const groups = []; arr.forEach(x => { const n = x.playlist || '我喜欢的音乐'; let g = groups.find(y => y.n === n); if (!g) groups.push(g = { n, list: [] }); g.list.push(x); });
        return groups.map(g => `<div class="pp-wmu-h">${esc(g.n)}<small>${g.list.length} 首</small></div><div class="pp-card">${g.list.map((x, i) => `<div class="pp-wl pp-wmu"><span class="pp-wmu-n">${i + 1}</span><div class="pp-wl-m"><b>${esc(x.song || x.title || '')}<small class="pp-wmu-a">${esc(x.artist || '')}</small></b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div></div>`).join('')}</div>`).join('');
    }
    return '';
}

/* 一键生成：这个人的「TA的世界」全部卡片（旧的 + 新的），两项同时生成，某一项失败不影响其他 */
const WGEN = {};   // personId -> { total, done, fail, st: { 卡片: busy|ok|fail }, run, subs }
function worldHas(p, k) { if (k === 'mood') return !!moodOf(p); const v = D.world[p.id] && D.world[p.id][k]; return Array.isArray(v) && v.length > 0; }
function genAllWorld(p) {
    const g0 = WGEN[p.id]; if (g0 && g0.run) return g0.promise;
    const ks = WORLD_CARDS.map(w => w.k); const key = DKEY;
    const g = WGEN[p.id] = { total: ks.length, done: 0, fail: 0, st: {}, run: true, subs: g0 ? g0.subs : new Set() };
    const notify = () => g.subs.forEach(f => { try { f(g); } catch (e) { /* ignore */ } });
    const q = ks.slice();
    const one = async k => {
        g.st[k] = 'busy'; notify();
        try {
            if (DKEY !== key) throw new Error('已切换账号');
            if (k === 'mood') await once('mood:' + p.id, () => genMood(p)); else await once('world:' + p.id + k, () => genWorld(p, k));
            g.st[k] = 'ok';
        } catch (e) { console.warn('[捡手机] 一键生成', k, e); g.st[k] = 'fail'; g.fail++; }
        g.done++; notify();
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
