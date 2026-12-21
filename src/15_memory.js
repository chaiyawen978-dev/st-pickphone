/* ---------------- 记忆系统：每 N 条手机聊天自动总结，总结带进之后的回复 ---------------- */
const SUM_BUSY = new Set();
function sumEvery() { const n = Math.round(+S().mem.every); return n >= 10 ? n : 30; }
function sumsOf(c) { if (!Array.isArray(c.sums)) c.sums = []; return c.sums; }
// 还没总结的部分（从上次总结的位置 / 重启AI的位置往后）
function sumPending(c) {
    const log = c.log || []; let from = Math.max(c.sumUpto || 0, c.memCut || 0);
    if (from > log.length) from = log.length;
    const list = log.slice(from);
    return { from, list, n: list.filter(x => x.t === 'msg').length };
}
// 写进提示词的总结（开着记忆系统才带；太长时保留最近的）
function sumText(c) {
    if (!c || !S().mem.on || !Array.isArray(c.sums) || !c.sums.length) return '';
    let t = c.sums.map(x => String(x.text || '').trim()).filter(Boolean).join('\n');
    if (t.length > 4000) t = '…' + t.slice(-4000);
    return t;
}
function chatLabel(c) { return c.group ? `群聊「${c.name}」` : `「${c.name}」`; }
async function summarize(c, force) {
    if (SUM_BUSY.has(c.id)) { if (force) throw new Error('正在总结中'); return false; }
    const { from, list, n } = sumPending(c);
    if (!n) { if (force) throw new Error('没有新的聊天可以总结'); return false; }
    SUM_BUSY.add(c.id);
    const g0 = lineGuard(c);   // 1.8.8 总结途中切换了剧情线：这段总结属于原来那条线，不写进切过去的线
    try {
        const ch = curChar() || { name: 'TA' };
        const prev = (c.sums || []).map(x => x.text).join('\n');
        const t = await llm('你是聊天记录总结助手。只输出总结正文，不要标题、不要任何其他文字。',
            `下面是手机聊天 App 里「${ch.name}」（记录里的“我”）和${chatLabel(c)}的聊天记录。请只总结【新的聊天记录】，写成一段中文，150-400 字：发生过的事、约定和计划、提到的重要信息（时间、地点、人名、喜好）、彼此关系和情绪的变化。第三人称，按时间顺序，只写记录里有的，不要编造。${prev ? '【之前的聊天总结】只用来衔接，不要重复里面的内容。' : ''}
${prev ? `【之前的聊天总结】\n${clip(prev, 3000)}\n\n` : ''}【新的聊天记录】
${logToText(list, ch.name, c.name)}`, 900, modelOf(c));
        if (!g0()) { if (force) throw new Error(LINE_GONE); return false; }
        const text = cleanAI(t).replace(/^(总结|聊天总结)[:：]\s*/, '').trim();
        if (!text) throw new Error('总结为空');
        sumsOf(c).push({ id: uid(), text: clip(text, 1500), n, at: Date.now() });
        c.sumUpto = from + list.length; delete c.sumFail;
        saveData();
        return true;
    } catch (e) {
        if (!g0()) { if (force) throw e; return false; }
        c.sumFail = Date.now(); saveData();   // 失败了过一会儿再试，不影响聊天
        console.warn('[捡手机] 聊天总结失败', e);
        if (force) throw e;
        return false;
    } finally { SUM_BUSY.delete(c.id); }
}
function maybeSummarize(c) {
    if (!c || !S().mem.on || SUM_BUSY.has(c.id)) return;
    if (c.sumFail && Date.now() - c.sumFail < 120000) return;
    if (sumPending(c).n < sumEvery()) return;
    summarize(c).catch(() => { /* 已记录 */ });
}
