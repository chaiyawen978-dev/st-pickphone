/* ---------------- 1.3.9 零钱：领TA的红包 / 收TA的转账 加钱，发红包 / 转账 扣钱，转账被退还退回；按账号分开保存 ---------------- */
// 金额一律按「分」存整数，避免小数误差
function walOf() {
    const w = D.wallet && typeof D.wallet === 'object' ? D.wallet : (D.wallet = {});
    w.bal = Math.round(+w.bal || 0);
    if (!Array.isArray(w.rec)) w.rec = [];
    return w;
}
function walTime() { const d = new Date(); return `${d.getMonth() + 1}月${d.getDate()}日 ${nowHM()}`; }
function fen(v) { const n = Math.round((+String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0) * 100); return n > 0 ? n : 0; }
function yuan(f) { return ((+f || 0) / 100).toFixed(2); }
// 记一笔（f 正 = 收入，负 = 支出）；ref 相同的只记一次
function walAdd(f, src, tm, ref) {
    const w = walOf(); f = Math.round(+f || 0); if (!f) return w.bal;
    if (ref && w.rec.some(r => r.ref === ref)) return w.bal;
    w.bal += f;
    w.rec.unshift({ amt: f, src: String(src || ''), tm: tm || walTime(), ts: Date.now(), ref: ref || '', bal: w.bal });
    if (w.rec.length > 300) w.rec.length = 300;
    saveData();
    return w.bal;
}
// 付款前检查：不够时提示「零钱不足」并给一个简单的充值框；够了返回 true
async function walEnsure(f) {
    const w = walOf(); if (w.bal >= f) return true;
    toast('零钱不足');
    const lack = f - w.bal;
    const r = await dialog({ title: '零钱不足', text: `当前零钱 ¥${yuan(w.bal)}，还差 ¥${yuan(lack)}。先充值一点？`, fields: [{ k: 'a', ph: '充值金额（元）', val: yuan(lack) }], ok: '充值' });
    if (!r) return false;
    const add = fen(r.a); if (!add) { toast('请输入充值金额'); return false; }
    walAdd(add, '充值');
    if (walOf().bal < f) { toast('零钱不足'); return false; }
    toast('已充值 ¥' + yuan(add), true);
    return true;
}
function openWallet() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-walpg');
        const draw = () => {
            const w = walOf();
            pg.innerHTML = `${header('零钱')}<div class="pp-scroll pp-wal"><div class="pp-wal-top"><span class="pp-wal-ic">${I.wallet}</span><p>我的零钱</p><div class="pp-wal-b">¥${yuan(w.bal)}</div><button type="button" class="pp-wal-in">充值</button></div>
<div class="pp-set-h">零钱明细</div><div class="pp-wal-list">${w.rec.length ? w.rec.map(r => `<div class="pp-wal-r"><div class="pp-wal-rm"><b>${esc(r.src)}</b><time>${esc(r.tm || '')}</time></div><em class="${r.amt > 0 ? 'pp-wal-p' : ''}">${r.amt > 0 ? '+' : '-'}${yuan(Math.abs(r.amt))}</em></div>`).join('') : '<p class="pp-wal-none">还没有零钱记录</p>'}</div></div>`;
            bindBack(pg);
            pg.querySelector('.pp-wal-in').addEventListener('click', async () => {
                const r = await dialog({ title: '充值', fields: [{ k: 'a', ph: '充值金额（元）' }], ok: '充值' });
                if (!r) return; const f = fen(r.a); if (!f) return toast('请输入充值金额');
                walAdd(f, '充值'); toast('已充值 ¥' + yuan(f), true); draw();
            });
        };
        draw();
    });
}
